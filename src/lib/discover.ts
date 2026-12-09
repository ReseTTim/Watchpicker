// Server-only: shared TMDB /discover query used by /api/discover and /api/suggest.
import { tmdb, type MediaType } from "./tmdb";
import type { Title, TitleDetail, Genre } from "./types";

export type RawTitle = {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  overview: string;
  poster_path: string | null;
  vote_average: number;
  genre_ids?: number[];
};

export type DiscoverOptions = {
  type: MediaType;
  region: string;
  providers: string[];
  genres?: string[];
  minRating?: string | number;
  maxRuntime?: number;
  sortBy?: string;
  minVotes?: number;
  page?: number;
};

export async function discoverRaw(o: DiscoverOptions) {
  return tmdb<{ results: RawTitle[]; total_pages: number; total_results: number }>(
    `/discover/${o.type}`,
    {
      watch_region: o.region,
      with_watch_providers: o.providers.join("|"), // "|" = available on ANY of them
      with_watch_monetization_types: "flatrate",   // included in subscription, not rent/buy
      with_genres: (o.genres ?? []).join(","),     // "," = must match ALL selected genres
      "vote_average.gte": o.minRating,
      "vote_count.gte": o.minVotes ?? 100,         // skips obscure titles with a handful of votes
      "with_runtime.lte": o.maxRuntime,
      "with_runtime.gte": o.maxRuntime ? 1 : undefined, // skip titles with unknown (0) runtime
      sort_by: o.sortBy ?? "popularity.desc",
      page: o.page ?? 1,
    },
    60 * 60
  );
}

export function toTitle(r: RawTitle): Title {
  return {
    id: r.id,
    title: r.title ?? r.name ?? "Untitled",
    year: (r.release_date ?? r.first_air_date ?? "").slice(0, 4),
    overview: r.overview,
    poster: r.poster_path ? `https://image.tmdb.org/t/p/w342${r.poster_path}` : null,
    rating: Math.round(r.vote_average * 10) / 10,
  };
}

// /movie/{id} and /tv/{id} return full genre objects and a backdrop instead of genre_ids.
export type RawDetail = RawTitle & {
  backdrop_path: string | null;
  genres: Genre[];
};

export function toTitleDetail(r: RawDetail): TitleDetail {
  return {
    ...toTitle(r),
    backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/w1280${r.backdrop_path}` : null,
    genres: r.genres ?? [],
  };
}
