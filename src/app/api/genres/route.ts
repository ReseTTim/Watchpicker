import { NextRequest, NextResponse } from "next/server";
import { tmdb, parseMediaType } from "@/lib/tmdb";
import type { Genre } from "@/lib/types";

// GET /api/genres?type=tv
export async function GET(req: NextRequest) {
  const type = parseMediaType(req.nextUrl.searchParams.get("type"));
  try {
    const data = await tmdb<{ genres: Genre[] }>(`/genre/${type}/list`, {}, 60 * 60 * 24 * 7);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
