"use client"

import type { Chip } from "@/lib/types";
import { toggle } from "@/lib/utils";

export default function Chips ({ chips, selected, onChange, children} : {
    chips: Chip[];
    selected: number[];
    onChange: Function;
    children?: React.ReactNode; // extra grid cells after the chips, e.g. a "Show all" button
  }) {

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