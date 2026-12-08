// Client-side localStorage cache.
// An entry is reused only while it is younger than `ttl` AND was stored for the same `scope`
// (e.g. the region). A different scope or an expired entry triggers a fresh fetch, which overwrites it.
const PREFIX = "watchpicker:cache:";
export const ONE_DAY = 24 * 60 * 60 * 1000;
export const ONE_MONTH = 30 * ONE_DAY;

type Entry<T> = { at: number; scope: string; data: T };

export function readCache<T>(key: string, scope: string, ttl = ONE_MONTH): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Entry<T>;
    if (entry?.scope !== scope) return null;
    if (typeof entry.at !== "number" || Date.now() - entry.at > ttl) return null;
    return entry.data;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, scope: string, data: T): void {
  const value = JSON.stringify({ at: Date.now(), scope, data } satisfies Entry<T>);
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    // Storage full: drop the oldest cache entries (never other app data) and retry once.
    try {
      evictOldest(0.5);
      localStorage.setItem(PREFIX + key, value);
    } catch {}
  }
}

// Remove cache entries older than `maxAge`, e.g. on startup to keep storage tidy.
export function pruneCache(maxAge: number, keyPrefix = ""): void {
  try {
    for (const [k, at] of cacheEntries()) {
      if (k.startsWith(PREFIX + keyPrefix) && Date.now() - at > maxAge) localStorage.removeItem(k);
    }
  } catch {}
}

function cacheEntries(): [string, number][] {
  const out: [string, number][] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k?.startsWith(PREFIX)) continue;
    let at = 0;
    try { at = JSON.parse(localStorage.getItem(k) ?? "{}").at ?? 0; } catch {}
    out.push([k, at]);
  }
  return out;
}

function evictOldest(fraction: number): void {
  const entries = cacheEntries().sort((a, b) => a[1] - b[1]);
  const n = Math.max(1, Math.ceil(entries.length * fraction));
  for (const [k] of entries.slice(0, n)) localStorage.removeItem(k);
}

// Return cached data if fresh and for the same scope; otherwise fetch, store and return it.
export async function cached<T>(
  key: string,
  scope: string,
  fetcher: () => Promise<T>,
  ttl = ONE_MONTH
): Promise<T> {
  const hit = readCache<T>(key, scope, ttl);
  if (hit !== null) return hit;
  const data = await fetcher();
  writeCache(key, scope, data);
  return data;
}
