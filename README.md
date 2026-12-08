# Watchpicker

Pick a movie or series from the streaming services you subscribe to (Netflix, HBO Max, Disney+, …).
Data comes from the TMDB API; streaming availability is provided to TMDB by JustWatch.

## Setup

1. Create a free TMDB account and request an API key: https://www.themoviedb.org/settings/api
2. Copy the **API Read Access Token** (the long v4 token, not the short v3 key).
3. `cp .env.example .env.local` and paste the token in.
4. `npm install`
5. `npm run dev` and open http://localhost:3000

## How it works

- `lib/tmdb.ts`: server-only fetch wrapper. The token never reaches the browser; responses are cached with `next.revalidate`.
- `app/api/providers`: streaming services available in a country, sorted by local popularity.
- `app/api/genres`: genre list per media type.
- `app/api/discover`: titles that are on ANY of the selected services (`with_watch_providers` joined by `|`),
  included in the subscription (`with_watch_monetization_types=flatrate`), in the chosen country.
- `app/api/suggest`: AI suggestions. Builds a pool of unwatched titles on your services (TMDB discover),
  then an LLM picks the 5 that best fit your watch history. `lib/ai.ts` switches provider via `AI_PROVIDER`
  (default `gemini`, free key at https://aistudio.google.com/apikey; also `groq`, `openrouter`, `ollama`, `claude`).
- `lib/history.ts`: watch history (liked / ok / not for me) in localStorage. Entries carry a `source`
  so other sources (Letterboxd import, TMDB account) can be merged in later.
- `app/page.tsx`: the UI. Selected services and country persist in localStorage.

## Notes

- Availability is per country (`watch_region`); a title on Netflix in one country may not be in another.
- TMDB requires attribution (shown in the footer) and its free tier is for non-commercial use. Check their terms before launching commercially.

## Ideas for next steps

- "Where to watch" deep links per title (`/movie/{id}/watch/providers`)
- Runtime filter ("under 2 hours") via `with_runtime.lte`
- Watchlist / "seen it" list with a database and auth
- Mood presets that map to genre + rating combos
