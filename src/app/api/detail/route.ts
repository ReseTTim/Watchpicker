import { NextRequest, NextResponse } from "next/server";
import { tmdb, parseMediaType } from "@/lib/tmdb";
import { parseTitleId } from "@/lib/utils";
import { toTitleDetail, type RawDetail } from "@/lib/discover";

// GET /api/detail?type=tv&id=1337
export async function GET(req: NextRequest) {
  const mediaType = parseMediaType(req.nextUrl.searchParams.get("type"));
  const id = parseTitleId(req.nextUrl.searchParams.get("id"));

  if (!id) {
    return NextResponse.json({ error: "Missing or invalid id" }, { status: 400 });
  }

  try {
    const raw = await tmdb<RawDetail>(`/${mediaType}/${id}`, {}, 60 * 60 * 24 * 7);
    return NextResponse.json(toTitleDetail(raw));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
