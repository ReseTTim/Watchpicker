// Small helpers that aren't tied to one feature.
import type { MediaType } from "@/lib/config";

export const pickRandom = <T,>(arr: T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

// Add `item` if it's missing, remove it if it's present. Returns a new array.
export const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

// "Demon Slayer: Kimetsu no Yaiba – Infinity Castle" → "demon-slayer-kimetsu-no-yaiba-infinity-castle"
export const slugify = (text: string): string =>
  text
    .normalize("NFKD")                 // split accented letters: "é" → "e" + accent mark
    .replace(/[̀-ͯ]/g, "")   // drop the accent marks
    .toLowerCase()
    .replace(/['’]/g, "")              // "don't" → "dont", not "don-t"
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")       // anything else (spaces, ":", "–", "'") becomes one dash
    .replace(/^-+|-+$/g, "");          // no dashes at the start or end

// Path to a title page: "/<mediaType>/<id>/<slug>", e.g. "/tv/1234/demon-slayer".
// The media type is needed because TMDB ids are only unique per type (movie 1234 ≠ tv 1234).
// The slug is only for readability; titles without Latin letters (e.g. Japanese) get "/tv/1234".
export const titlePath = (t: { id: number; title: string }, mediaType: MediaType): string => {
  const slug = slugify(t.title);
  return slug ? `/${mediaType}/${t.id}/${slug}` : `/${mediaType}/${t.id}`;
};

// Strict media type check for URL segments: "movie" | "tv", otherwise null (so the page can 404).
// The API routes use parseMediaType from lib/tmdb instead, which falls back to the default type.
export const parseMediaTypeParam = (value: string | null): MediaType | null =>
  value === "movie" || value === "tv" ? value : null;

// "1234" → 1234. Null when missing or not a positive whole number.
export const parseTitleId = (id: string | null): number | null => {
  if (!id) return null;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
};
