// App defaults from .env.local. NEXT_PUBLIC_ vars are inlined at build time, so they work in
// both client components and API routes. Restart `next dev` after changing them.
export type MediaType = "movie" | "tv";

const envRegion = (process.env.NEXT_PUBLIC_DEFAULT_REGION ?? "").toUpperCase();
export const DEFAULT_REGION = /^[A-Z]{2}$/.test(envRegion) ? envRegion : "US";

export const DEFAULT_MEDIA_TYPE: MediaType = process.env.NEXT_PUBLIC_DEFAULT_MEDIA_TYPE === "tv" ? "tv" : "movie";
