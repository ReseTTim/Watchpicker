import { NextRequest, NextResponse } from "next/server";
import { parseMediaType, region } from "@/lib/tmdb";
import { discoverRaw, toTitle } from "@/lib/discover";

// GET /api/discover?type=movie&region=NL&providers=8,1899&genres=28&minRating=6.5&maxRuntime=90&page=1
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const providers = (sp.get("providers") ?? "").split(",").filter((s) => /^\d+$/.test(s));
  if (providers.length === 0) {
    return NextResponse.json({ error: "Choose at least one streaming service." }, { status: 400 });
  }
  const page = Math.min(Math.max(Number(sp.get("page")) || 1, 1), 500);

  try {
    const data = await discoverRaw({
      type: parseMediaType(sp.get("type")),
      region: region(sp.get("region")),
      providers,
      genres: (sp.get("genres") ?? "").split(",").filter((s) => /^\d+$/.test(s)),
      minRating: sp.get("minRating") ?? undefined,
      // For movies this is the film length, for series the episode length.
      maxRuntime: Number(sp.get("maxRuntime")) || undefined,
      page,
    });
    return NextResponse.json({
      results: data.results.map(toTitle),
      page,
      totalPages: Math.min(data.total_pages, 500),
      totalResults: data.total_results,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
