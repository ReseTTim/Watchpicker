import { NextRequest, NextResponse } from "next/server";
import { tmdb, parseMediaType, region as parseRegion } from "@/lib/tmdb";
import { discoverRaw, toTitle, type RawTitle } from "@/lib/discover";
import { aiJSON } from "@/lib/ai";
import type { Genre, Suggestion } from "@/lib/types";
import type { HistoryItem } from "@/lib/history";

const COUNT = 5;
const MAX_HISTORY = 100;
const MAX_CANDIDATES = 150;

type Body = {
  type?: string;
  region?: string;
  providers?: number[];
  minRating?: number;
  maxRuntime?: number | null;
  history?: HistoryItem[];
};

// POST /api/suggest  → { suggestions: Suggestion[] }
// Builds a pool of titles that are streamable on the user's services, then lets the AI
// choose the 5 that best fit the watch history (AI provider set by AI_PROVIDER, see lib/ai.ts).
// The AI can only pick ids from the pool,
// so every suggestion is watchable tonight.
export async function POST(req: NextRequest) {
  let body: Body;
  try { body = await req.json(); } catch { return bad("Invalid JSON body."); }

  const type = parseMediaType(body.type ?? null);
  const region = parseRegion(body.region ?? null);
  const providers = (body.providers ?? []).filter((n) => Number.isInteger(n)).map(String);
  if (providers.length === 0) return bad("Choose at least one streaming service.");

  const history = (body.history ?? [])
    .filter((h) => h && Number.isInteger(h.id) && typeof h.title === "string")
    .slice(0, MAX_HISTORY);
  if (history.length === 0) return bad("Mark a few titles as watched first.");

  const maxRuntime = Number(body.maxRuntime) || undefined;
  const minRating = Number.isFinite(body.minRating) ? body.minRating : undefined;

  try {
    // Candidate pool: popular + highly rated titles on the user's services.
    const base = { type, region, providers, maxRuntime, minRating };
    const pages = await Promise.all([
      discoverRaw({ ...base, page: 1 }),
      discoverRaw({ ...base, page: 2 }),
      discoverRaw({ ...base, page: 3 }),
      discoverRaw({ ...base, sortBy: "vote_average.desc", minVotes: 500, page: 1 }),
      discoverRaw({ ...base, sortBy: "vote_average.desc", minVotes: 500, page: 2 }),
      discoverRaw({ ...base, sortBy: type === "tv" ? "first_air_date.desc" : "primary_release_date.desc", minVotes: 200, page: 1 }),
    ]);
    const watched = new Set(history.filter((h) => h.type === type).map((h) => h.id));
    const pool = new Map<number, RawTitle>();
    for (const p of pages) for (const r of p.results) {
      if (!watched.has(r.id) && !pool.has(r.id)) pool.set(r.id, r);
    }
    const candidates = [...pool.values()].slice(0, MAX_CANDIDATES);
    if (candidates.length === 0) return bad("No unwatched titles found on your services with these filters.", 404);

    const { genres } = await tmdb<{ genres: Genre[] }>(`/genre/${type}/list`, {}, 60 * 60 * 24 * 7);
    const genreName = new Map(genres.map((g) => [g.id, g.name]));

    const historyLines = history.map((h) =>
      `- ${h.title}${h.year ? ` (${h.year})` : ""} [${h.type === "tv" ? "series" : "movie"}] — ${h.reaction}`
    ).join("\n");
    const candidateLines = candidates.map((c) => {
      const t = toTitle(c);
      const g = (c.genre_ids ?? []).map((id) => genreName.get(id)).filter(Boolean).join(", ");
      return `${t.id} | ${t.title}${t.year ? ` (${t.year})` : ""} | ${g || "?"} | ${t.rating} | ${t.overview.slice(0, 160)}`;
    }).join("\n");

    const kind = type === "tv" ? "series" : "movies";
    const result = await aiJSON<{ suggestions: { id: number; reason: string }[] }>({
      system:
        `You are a film and TV recommender. Choose exactly ${COUNT} ${kind} from the candidate list ` +
        `that best match the user's taste, judging from their watch history. Titles they liked count ` +
        `strongly, disliked titles are things to steer away from, neutral ones are weak signals. ` +
        `Prefer some variety over ${COUNT} near-identical picks. Only use ids from the candidate list. ` +
        `Each reason is one short sentence addressed to the user, referring to titles they watched.`,
      prompt:
        `Watch history (newest first):\n${historyLines}\n\n` +
        `Candidates (id | title (year) | genres | TMDB rating | overview):\n${candidateLines}`,
      schema: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "integer", description: "Candidate id" },
                reason: { type: "string", description: "Why this fits, max ~20 words" },
              },
              required: ["id", "reason"],
            },
          },
        },
        required: ["suggestions"],
      },
    });

    // Keep only valid, unique ids from the pool.
    const seen = new Set<number>();
    const suggestions: Suggestion[] = [];
    for (const s of result.suggestions ?? []) {
      const raw = pool.get(Number(s.id));
      if (!raw || seen.has(raw.id)) continue;
      seen.add(raw.id);
      suggestions.push({ ...toTitle(raw), reason: String(s.reason ?? "") });
      if (suggestions.length === COUNT) break;
    }
    if (suggestions.length === 0) return bad("The AI didn't return usable suggestions. Try again.", 502);

    return NextResponse.json({ suggestions });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}
