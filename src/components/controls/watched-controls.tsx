"use client"

import type { Title } from "@/lib/types";
import { type MediaType } from "@/lib/config";
import { type Reaction, historyKey } from "@/lib/history";
import { usePicker } from "@/store/picker";

export default function WatchedControls({ mediaType, t}: {
  mediaType: MediaType;
  t: Title;
}) {
  // Only re-renders when this title's entry changes, not on every history update.
  const entry = usePicker((s) =>
    s.history.find((h) => historyKey(h) === historyKey({ id: t.id, type: mediaType })));
  const mark = usePicker((s) => s.mark);
  const unmark = usePicker((s) => s.unmark);

  const onMark = (reaction: Reaction) => mark({
    id: t.id, type: mediaType, title: t.title, year: t.year,
    reaction, watchedAt: Date.now(), source: "app",
  });

  if (entry) {
    const label = entry.reaction === "liked" ? "liked it" : entry.reaction === "disliked" ? "not for you" : "watched";
    return (
      <p className="watched hint">
        In your history ({label}). <button className="link" onClick={() => unmark({ id: t.id, type: mediaType })}>Undo</button>
      </p>
    );
  }

  return (
    <fieldset className="group watched" role="group" aria-label="Already watched?">
      <legend className="hint">Seen it?</legend>
      <button className="chip" onClick={() => onMark("liked")}>Liked it</button>
      <button className="chip" onClick={() => onMark("neutral")}>It was ok</button>
      <button className="chip" onClick={() => onMark("disliked")}>Not for me</button>
    </fieldset>
  );
}
