// Watch history, stored in localStorage (client only).
// `source` records where an entry came from, so other sources (Letterboxd import, TMDB account, …)
// can be added later and merged into the same list without changing the AI side.
import type { MediaType } from "./config";

export type Reaction = "liked" | "disliked" | "neutral";
export type HistorySource = "app"; // later: | "letterboxd" | "tmdb"

export type HistoryEntry = {
  id: number;          // TMDB id
  type: MediaType;     // TMDB ids are only unique per type
  title: string;
  year: string;
  reaction: Reaction;
  watchedAt: number;   // ms timestamp
  source: HistorySource;
};

// What is sent to the server for suggestions (no timestamps/source needed there).
export type HistoryItem = Pick<HistoryEntry, "id" | "type" | "title" | "year" | "reaction">;

const KEY = "watchpicker:history:v1";

export const historyKey = (e: { id: number; type: MediaType }) => `${e.type}:${e.id}`;

export function loadHistory(): HistoryEntry[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveHistory(list: HistoryEntry[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
}

// Add or update an entry (newest first).
export function upsert(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const k = historyKey(entry);
  return [entry, ...list.filter((e) => historyKey(e) !== k)];
}

export function removeEntry(list: HistoryEntry[], e: { id: number; type: MediaType }): HistoryEntry[] {
  const k = historyKey(e);
  return list.filter((x) => historyKey(x) !== k);
}
