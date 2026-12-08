import { NextRequest, NextResponse } from "next/server";
import { tmdb, parseMediaType, region } from "@/lib/tmdb";
import type { Provider } from "@/lib/types";

// GET /api/providers?type=movie&region=NL
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const type = parseMediaType(sp.get("type"));
  const watch_region = region(sp.get("region"));
  try {
    const data = await tmdb<{ results: (Provider & { display_priorities?: Record<string, number> })[] }>(
      `/watch/providers/${type}`,
      { watch_region },
      60 * 60 * 24
    );
    const providers = data.results
      .map((p) => ({
        provider_id: p.provider_id,
        provider_name: p.provider_name,
        logo_path: p.logo_path,
        display_priority: p.display_priorities?.[watch_region] ?? p.display_priority,
      }))
      .sort((a, b) => a.display_priority - b.display_priority)
      .slice(0, 30);
    return NextResponse.json({ region: watch_region, providers });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
