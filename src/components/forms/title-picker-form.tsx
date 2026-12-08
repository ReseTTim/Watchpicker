"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react";

// components
import ProviderFilter from "@/components/providers/provider-filter";
import ChipFilter from "@/components/chips/chips-filter";
import Switch from "@/components/switch/switch";

import type { Genre, Provider } from "@/lib/types";
import { DEFAULT_REGION, DEFAULT_MEDIA_TYPE, type MediaType } from "@/lib/config";
import { TIME_OPTIONS, MEDIA_TYPE_OPTIONS, SERIES_ONLY_UNDER } from "@/lib/options";
import { fetchProviders, fetchGenres } from "@/http-common/tmdb";
import { usePicker } from "@/store/picker";
import { useUi } from "@/store/ui";

const REGIONS = Array.from(new Set([DEFAULT_REGION, "NL", "BE", "DE", "FR", "GB", "IE", "ES", "IT", "US", "CA", "AU"]));
const STORE_KEY = "watchpicker:v1";

export default function TitlePickerForm () {
  const [mediaType, setMediaType] = useState<MediaType>(DEFAULT_MEDIA_TYPE);
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [providers, setProviders] = useState<Provider[]>([]);
  // Selected services are remembered per region, so switching country and back keeps your picks.
  const [selectedByRegion, setSelectedByRegion] = useState<Record<string, number[]>>({});
  const providersSelected = useMemo(() => selectedByRegion[region] ?? [], [selectedByRegion, region]);
  // <Providers> hands back the full new list, so store it under the current region.
  const setProvidersSelected = (ids: number[]) =>
    setSelectedByRegion((all) => ({ ...all, [region]: ids }));
  const [genres, setGenres] = useState<Genre[]>([]);
  // Selected genres are remembered per media type, because movie and TV have different genre lists.
  const [genresByMediaType, setGenresByMediaType] = useState<Record<string, number[]>>({});
  const selectedGenres = useMemo(() => genresByMediaType[mediaType] ?? [], [genresByMediaType, mediaType]);
  const setSelectedGenres = (ids: number[]) =>
    setGenresByMediaType((all) => ({ ...all, [mediaType]: ids }));
  const [minRating, setMinRating] = useState(6.5);
  const [maxMinutes, setMaxMinutes] = useState<number | null>(null);
  const seriesOnly = maxMinutes !== null && maxMinutes < SERIES_ONLY_UNDER;

  const [restored, setRestored] = useState(false);
  // Errors loading providers/genres; pick errors are shown with the results.
  const [error, setError] = useState<string | null>(null);

  const submit = usePicker((s) => s.submit);
  const track = useUi((s) => s.track);
  const picking = useUi((s) => s.isLoading("pick"));

  // Restore saved region, services and genres
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
      if (saved.region) setRegion(saved.region);
      if (saved.selectedByRegion && typeof saved.selectedByRegion === "object") {
        setSelectedByRegion(saved.selectedByRegion);
      } else if (Array.isArray(saved.providersSelected)) {
        // Older saves had one list; attach it to the saved region.
        setSelectedByRegion({ [saved.region ?? DEFAULT_REGION]: saved.providersSelected });
      }
      if (saved.genresByMediaType && typeof saved.genresByMediaType === "object") setGenresByMediaType(saved.genresByMediaType);
    } catch {}
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ region, selectedByRegion, genresByMediaType })); } catch {}
  }, [restored, region, selectedByRegion, genresByMediaType]);

  useEffect(() => {
    if (!restored) return; // wait for the saved region, so we don't fetch/cache the default one first
    let cancelled = false;
    // Fetched at most once a month; changing region refetches and overwrites the stored list.
    // `cancelled` drops a late response when the region changed in the meantime.
    track("providers", fetchProviders(region))
      .then((d) => { if (!cancelled) setProviders(d); })
      .catch((e) => { if (!cancelled) setError((e as Error).message); });
    return () => { cancelled = true; };
  }, [restored, region, track]);

  useEffect(() => {
    if (!restored) return;
    let cancelled = false;
    // Fetched at most once a month; changing media type refetches and overwrites the stored list.
    track("genres", fetchGenres(mediaType))
      .then((d) => { if (!cancelled) setGenres(d); })
      .catch((e) => { if (!cancelled) setError((e as Error).message); });
    return () => { cancelled = true; };
  }, [restored, mediaType, track]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault(); // a <form> submit would otherwise reload the page
    setError(null);
    submit({
      mediaType,
      region,
      providers: providersSelected,
      genres: selectedGenres,
      minRating,
      maxRuntime: maxMinutes,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="group">
        <legend>How much time do you have?</legend>
        <Switch options={TIME_OPTIONS} value={maxMinutes} onChange={(minutes) => {
          setMaxMinutes(minutes);
          if (minutes !== null && minutes < SERIES_ONLY_UNDER) setMediaType("tv");
        }} />
        {seriesOnly && <p className="hint">Only time for an episode, so we’ll pick a series.</p>}
      </fieldset>

      {!seriesOnly &&
        <fieldset className="group">
          <legend>What are you in the mood for?</legend>
          <Switch options={MEDIA_TYPE_OPTIONS} value={mediaType} onChange={setMediaType} />
        </fieldset>
      }

      <fieldset className="group">
        <div className="row">
          <legend>Your services</legend>
          <label className="hint">
            <span className="sr-only">Country </span>
            <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Country">
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        </div>
        <ProviderFilter providers={providers} selected={providersSelected} onChange={setProvidersSelected} />
        {providersSelected.length === 0 && <p className="hint">Select the services you subscribe to.</p>}
      </fieldset>

      <fieldset className="group">
        <legend>Genres <span className="hint">(optional)</span></legend>
        <ChipFilter chips={genres} selected={selectedGenres} onChange={setSelectedGenres} />
      </fieldset>

      <div className="group">
        <div className="row">
          <label className="label" htmlFor="rating">Minimum rating</label>
          <span className="hint">{minRating.toFixed(1)} / 10</span>
        </div>
        <input id="rating" type="range" min={4} max={9} step={0.5}
          value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} />
      </div>

      <button type="submit" className="go" disabled={picking || providersSelected.length === 0}>
        {picking ? "Picking…" : "Pick for me"}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  )
}
