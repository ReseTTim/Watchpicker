import { getJSON } from './index';
import { cached , ONE_DAY } from "@/lib/cache";

import type { Provider, Genre, Title, TitleDetail, Criteria } from "@/lib/types";

import { DEFAULT_REGION, type MediaType } from "@/lib/config";

export const fetchProviders = async (region:string = DEFAULT_REGION) => {
  return cached(`providers:${region}`, region, () =>
    getJSON<{ providers: Provider[] }>(`/api/providers?region=${region}`).then((d) => d.providers)
  );
};

export const fetchGenres = async (type:MediaType) => {
  return cached(`genres:${type}`, type, () =>
    getJSON<{ genres: Genre[] }>(`/api/genres?type=${type}`).then((d) => d.genres)
  )
}

// Discover results change with popularity/availability, so they're kept for a day (not a month).
type DiscoverPage = { results: Title[]; totalPages: number };

const discoverQuery = (c: Criteria) => {
  const p = new URLSearchParams({
    type: c.mediaType,
    region: c.region,
    providers: c.providers.join(","),
    genres: c.genres.join(","),
    minRating: String(c.minRating),
  });
  if (c.maxRuntime !== null) p.set("maxRuntime", String(c.maxRuntime));
  return p.toString();
};

export const fetchTitles = async (criteria: Criteria, page: number) => {
  const query = discoverQuery(criteria);
  return cached(`discover:${query}&page=${page}`, "", () =>
    getJSON<DiscoverPage>(`/api/discover?${query}&page=${page}`), ONE_DAY);
}

export const fetchDetail = async (mediaType: MediaType, id: number) => {
  return getJSON<TitleDetail>(`/api/detail?type=${mediaType}&id=${id}`);
}
