"use client"

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";

import Chips from "@/components/chips/chips";

import type { TitleDetail } from "@/lib/types";
import { parseMediaTypeParam, parseTitleId } from "@/lib/utils";
import { fetchDetail } from "@/http-common/tmdb";

// /<mediaType>/<id> or /<mediaType>/<id>/<slug>, e.g. /tv/1234/demon-slayer.
// mediaType and id identify the title; the slug is only there to make the URL readable.
export default function DetailPage () {
  const params = useParams<{ mediaType: string; id: string; slug?: string[] }>();
  const mediaType = parseMediaTypeParam(params.mediaType);
  const id = parseTitleId(params.id);

  // This route sits at the top level, so any "/<something>/<something>" lands here: only movie/tv are real.
  if (!mediaType || !id) notFound();

  const [detail, setDetail] = useState<TitleDetail | null>(null);

  useEffect(() => {
    fetchDetail(mediaType, id)
      .then(setDetail)
      .catch((e) => console.log("error", e));
  }, [mediaType, id]);

  if (!detail) return null;

  return (
    <main className="detail">
      {/* Header: backdrop image with the title centred on top of it */}
      <header className="detail-header"
        style={detail.backdrop ? { backgroundImage: `url(${detail.backdrop})` } : undefined}>
        <h1>
          {detail.title}
          <span className="detail-rating">
            ★ {detail.rating}<span className="sr-only">/ 10 on TMDB</span>
          </span>
        </h1>
      </header>

      <div className="detail-body">
        <section>
          {detail.genres.length > 0 && <Chips chips={detail.genres} />}
          <p className="overview">{detail.overview || "No description available."}</p>
        </section>
        <aside>{/* right column: still empty */}</aside>
      </div>
    </main>
  )
}
