"use client"

import { useState } from "react";

import type { Chip } from "@/lib/types";

import Chips from "./chips";

// Shows only your selected genres. The full list stays open while you pick, and collapses
// to your selection once the mouse leaves or focus moves outside it.
export default function ChipFilter ({ chips, selected, onChange }: {
    chips: Chip[];
    selected: number[];
    onChange: (selected: number[]) => void;
  }) {
    const [collapsed, setCollapsed] = useState(true);

    // Nothing selected yet: always show everything, so there is something to pick from.
    const showSelectedOnly = collapsed && selected.length > 0;
    const visible = showSelectedOnly
      ? chips.filter((c) => selected.includes(c.id))
      : chips;

    // Picking keeps the list open; it only collapses when you leave it.
    const handleChange = (ids: number[]) => {
      setCollapsed(false);
      onChange(ids);
    };

    // Keyboard users: collapse once focus moves to something outside this box.
    const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setCollapsed(true);
    };

    return (
      <div onMouseLeave={() => setCollapsed(true)} onBlur={handleBlur}>
        <Chips chips={visible} selected={selected} onChange={handleChange}>
          {showSelectedOnly && visible.length < chips.length &&
            <button type="button" className="chip show-all" onClick={() => setCollapsed(false)}>
              Show all
            </button>
          }
        </Chips>
      </div>
    )
}
