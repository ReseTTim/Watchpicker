"use client"

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from 'next/navigation';

import type { Title } from "@/lib/types";
import type { MediaType } from "@/lib/config";
import { pickTitle } from "@/lib/pick";
import { usePicker } from "@/store/picker";
import { useUi } from "@/store/ui";

import ResultItem from "./result-item";
import Results from "./results";

const SEEN_LIMIT = 50; // remember this many recent picks to avoid repeats

// Runs a pick whenever the form is submitted (or "Pick again" is pressed) and shows the result.
export default function ResultsIndex () {
  const router = useRouter();
  const searchParams = useSearchParams();

  const criteria = usePicker((s) => s.criteria);
  const pickRequest = usePicker((s) => s.pickRequest);
  const track = useUi((s) => s.track);
  const picking = useUi((s) => s.isLoading("pick"));

  const [pool, setPool] = useState<Title[]>([]);
  // The media type the pool was picked for; the form may have changed since.
  const [poolMediaType, setPoolMediaType] = useState<MediaType>("movie");
  const [error, setError] = useState<string | null>(null);
  // A ref, not state: it's only read when a pick starts, and shouldn't trigger a render or a new pick.
  const seen = useRef<number[]>([]);

  useEffect(() => {
    if (!criteria || pickRequest === 0) return;
    let cancelled = false;
    setError(null);

    track("pick", pickTitle(criteria, seen.current))
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          setPool([]);
          setError("Nothing matches. Try fewer genres or a lower minimum rating.");
          router.push("/");
          return;
        }
        seen.current = [...seen.current.slice(-SEEN_LIMIT), result.chosen.id];
        setPool(result.pool);
        setPoolMediaType(criteria.mediaType);
        router.push(`?id=${result.chosen.id}`);
      })
      .catch((e) => { if (!cancelled) setError((e as Error).message); });

    return () => { cancelled = true; };
  }, [criteria, pickRequest, track, router]);

  // The shown title follows the URL, so clicking an alternative (or going back) swaps it.
  const id = searchParams.get("id");
  const title = pool.find((t) => `${t.id}` === id) ?? null;
  
  /*
  if (id && !title) {
    router.push("/");
    return;
  }
  */

  return (
    // While picking, only this section is blocked: inert stops clicks and keyboard focus here.
    <section aria-live="polite" aria-label="Your pick" aria-busy={picking} inert={picking}>
      {error && <p className="error" role="alert">{error}</p>}

      {title && (<ResultItem key={title.id} title={title} mediaType={poolMediaType} />)}

      {
        pool.length > 0
          ? (<Results list={pool} t={title} />)
          : (<div className="empty">
              <p>Your pick shows up here. Select at least one service, then press “Pick for me”.</p>
            </div>)
      }
    </section>
  )
}
