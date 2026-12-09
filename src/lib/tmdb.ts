// Server-only TMDB helper. Never import this from a client component.
import { DEFAULT_REGION, DEFAULT_MEDIA_TYPE, type MediaType } from "./config";

const BASE = "https://api.themoviedb.org/3";

export type { MediaType };

export async function tmdb<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidate = 60 * 60 * 6
): Promise<T> {
  const token = process.env.TMDB_READ_TOKEN;
  if (!token) throw new Error("TMDB_READ_TOKEN is not set. Copy .env.example to .env.local.");

  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, accept: "application/json" },
    next: { revalidate }, // cache TMDB responses on the server
  });
  if (!res.ok) throw new Error(`TMDB ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

export function parseMediaType(v: string | null): MediaType {
  return v === "tv" || v === "movie" ? v : DEFAULT_MEDIA_TYPE;
}


export function region(v: string | null): string {
  const r = (v ?? DEFAULT_REGION).toUpperCase();
  return /^[A-Z]{2}$/.test(r) ? r : DEFAULT_REGION;
}
