// Picks one title for the given criteria, plus a few alternatives from the same batch.
import type { Criteria, Title } from "@/lib/types";
import { fetchTitles } from "@/http-common/tmdb";
import { pickRandom } from "@/lib/utils";

const MAX_PAGES = 10;  // only pick from the most popular pages
const POOL_SIZE = 6;   // the pick + alternatives shown below it

export type PickResult = { chosen: Title; pool: Title[] };

// `seen` holds recently picked ids, so "Pick again" doesn't repeat itself. Null = nothing matches.
export async function pickTitle(criteria: Criteria, seen: number[]): Promise<PickResult | null> {
  // The first request tells us how many pages exist, then we jump to a random page
  // among the most popular ones so picks don't always repeat.
  const first = await fetchTitles(criteria, 1);
  if (first.results.length === 0) return null;

  const page = Math.ceil(Math.random() * Math.min(first.totalPages, MAX_PAGES));
  const batch = page === 1 ? first : await fetchTitles(criteria, page);
  const fresh = batch.results.filter((t) => !seen.includes(t.id));
  const pool = (fresh.length ? fresh : batch.results).slice(0, POOL_SIZE);

  return { chosen: pickRandom(pool), pool };
}
