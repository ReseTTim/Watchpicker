"use client";

import { Suspense, useEffect } from "react";
import { historyKey } from "@/lib/history";
import { pruneCache } from "@/lib/cache";
import { ONE_DAY } from "@/lib/cache";
import { usePicker } from "@/store/picker";

// components
import TitlePickerForm from "@/components/forms/title-picker-form";
import Results from "@/components/results";
import SuggestionsForMe from "@/components/suggestions/suggestions-for-me";

export default function Home() {
  const history = usePicker((s) => s.history);
  const loadHistory = usePicker((s) => s.loadHistory);
  const unmark = usePicker((s) => s.unmark);

  // On first load: drop expired search results and restore the watch history.
  useEffect(() => {
    pruneCache(ONE_DAY, "discover:");
    loadHistory();
  }, [loadHistory]);

  return (
    <main className="shell">
      <section aria-label="Your preferences">
        <h1 className="brand">Watchpicker</h1>
        <p className="lede">Choose your streaming services, set the mood, and get one thing to watch tonight.</p>

        <TitlePickerForm />

        <details className="history group">
          <summary>Watch history ({history.length})</summary>
          {history.length === 0 ? (
            <p className="hint">Mark titles as watched to get AI suggestions.</p>
          ) : (
            <ul>
              {history.map((h) => (
                <li key={historyKey(h)}>
                  <span>{h.title}{h.year && <span className="hint"> {h.year}</span>}</span>
                  <span className="hint">{h.reaction === "liked" ? "liked" : h.reaction === "disliked" ? "not for me" : "watched"}</span>
                  <button className="link" onClick={() => unmark(h)} aria-label={`Remove ${h.title}`}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </details>

        <p className="credit">
          Data from <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a>.
          Streaming availability by JustWatch. This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </section>

      <div className="stage">
        {/* Results reads ?id= from the URL; Next.js requires a Suspense boundary around useSearchParams. */}
        <Suspense>
          <Results />
        </Suspense>

        <SuggestionsForMe />
      </div>
    </main>
  );
}
