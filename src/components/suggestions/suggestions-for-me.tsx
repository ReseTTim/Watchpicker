"use client"

import { useState } from "react";

import WatchedControls from "@/components/controls/watched-controls";

import type { Suggestion } from "@/lib/types";
import { type MediaType } from "@/lib/config";
import { usePicker } from "@/store/picker";
import { useUi } from "@/store/ui";

// AI suggestions based on your watch history, using the criteria of the last "Pick for me".
export default function SuggestionsForMe() {
  const criteria = usePicker((s) => s.criteria);
  const history = usePicker((s) => s.history);
  const track = useUi((s) => s.track);
  const suggesting = useUi((s) => s.isLoading("suggest"));

  const [suggestions, setSuggestions] = useState<{ type: MediaType; items: Suggestion[] } | null>(null);
  const [suggestError, setSuggestError] = useState<string | null>(null);

  const mediaType = criteria?.mediaType ?? "movie";

  const suggestForMe = async () => {
    if (!criteria) return;
    setSuggestError(null);
    try {
      const items = await track("suggest", requestSuggestions());
      setSuggestions({ type: criteria.mediaType, items });
    } catch (e) {
      setSuggestError((e as Error).message);
    }
  };

  const requestSuggestions = async (): Promise<Suggestion[]> => {
    const { mediaType, region, providers, minRating, maxRuntime } = criteria!;
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: mediaType, region, providers, minRating, maxRuntime,
        history: history.map(({ id, type, title, year, reaction }) => ({ id, type, title, year, reaction })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
    return data.suggestions;
  };

  return (
    <section className="ai" aria-live="polite" aria-label="AI suggestions">
    <div className="row">
      <h3>Suggested for you</h3>
      <span className="hint">based on {history.length} watched</span>
    </div>
    <button className="again" onClick={suggestForMe}
      disabled={suggesting || history.length === 0 || !criteria || criteria.providers.length === 0}>
      {suggesting ? "Thinking…" : `Suggest 5 ${mediaType === "tv" ? "series" : "movies"}`}
    </button>
    {history.length === 0 && <p className="hint">Mark a few titles as watched (liked or not) to get suggestions.</p>}
    {history.length > 0 && !criteria && <p className="hint">Press “Pick for me” first, so suggestions use your services.</p>}
    {suggestError && <p className="error" role="alert">{suggestError}</p>}
    {suggestions && (
      <ol className="suggestions">
        {suggestions.items.map((t) => (
          <li key={t.id} className="suggestion">
            {t.poster ? <img src={t.poster} alt="" /> : <div className="noposter" />}
            <div>
              <strong>{t.title}</strong> <span className="hint">{t.year} · {t.rating}</span>
              <p>{t.reason}</p>
              <WatchedControls mediaType={suggestions.type} t={t} />
            </div>
          </li>
        ))}
      </ol>
    )}
  </section>)
}
