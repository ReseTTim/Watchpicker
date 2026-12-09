"use client"

import type { Chip } from "@/lib/types";
import { toggle } from "@/lib/utils";

// With onChange: toggle buttons (filters). Without onChange: read-only labels, e.g. genres on a detail page.
export default function Chips ({ chips, selected = [], onChange, children} : {
    chips: Chip[];
    selected?: number[];
    onChange?: (selected: number[]) => void;
    children?: React.ReactNode; // extra grid cells after the chips, e.g. a "Show all" button
  }) {

  if (!onChange) {
    return (
      <ul className="chips">
        {chips.map((c) => <li key={c.id} className="chip">{c.name}</li>)}
        {children}
      </ul>
    )
  }

  return (
    <div className="chips">
      {chips.map((c) => (
        <button type="button" key={c.id} className="chip" aria-pressed={selected.includes(c.id)}
          onClick={() => onChange(toggle(selected, c.id))}>
          {c.name}
        </button>
      ))}
      {children}
    </div>
  )
}
