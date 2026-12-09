"use client"

import type { Title } from "@/lib/types";
import type { MediaType } from "@/lib/config";
import { usePicker } from "@/store/picker";
import { useUi } from "@/store/ui";
import { titlePath } from "@/lib/utils";

import { useRouter } from "next/navigation";

import WatchedControls from "@/components/controls/watched-controls";

export default function ResultItem ({ title, mediaType }: {
  title : Title;
  mediaType: MediaType;
}) {
  const router = useRouter();
  const repick = usePicker((s) => s.repick);
  const picking = useUi((s) => s.isLoading("pick"));

  const visit = () => {
    router.push(titlePath(title, mediaType));
    return;
  }

  return (
    <article className="pick reveal">
      {title.poster
        ? <img className="poster" src={title.poster} alt={`Poster for ${title.title}`} />
        : <div className="poster" />}
      <div>
        <h2>{title.title}</h2>
        <p className="meta">{title.year || "Year unknown"}, rated {title.rating}<span className="sr-only">/ 10</span> on TMDB</p>
        <p className="overview">{title.overview || "No description available."}</p>
        <WatchedControls mediaType={mediaType} t={title} />

        <div role="group">
          <button className="read-more" onClick={visit} disabled={picking}>Read more</button>
          <button className="again" onClick={repick} disabled={picking}>Pick again</button>
        </div>
      </div>
    </article>
  )
}
