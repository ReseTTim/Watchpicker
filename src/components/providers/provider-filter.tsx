"use client"

import { useState } from "react";

import type { Provider } from "@/lib/types";

import Providers from "./providers";

// Shows only your selected services. The full list stays open while you pick, and collapses
// to your selection once the mouse leaves or focus moves outside it.
export default function ProviderFilter ({ providers, selected, onChange }: {
    providers: Provider[];
    selected: number[];
    onChange: (selected: number[]) => void;
  }) {
    const [collapsed, setCollapsed] = useState(true);

    // Nothing selected yet: always show everything, so there is something to pick from.
    const showSelectedOnly = collapsed && selected.length > 0;
    const visible = showSelectedOnly
      ? providers.filter((p) => selected.includes(p.provider_id))
      : providers;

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
        <Providers providers={visible} selected={selected} onChange={handleChange}>
          {showSelectedOnly && visible.length < providers.length &&
            <button type="button" className="provider show-all" onClick={() => setCollapsed(false)}>
              Show all
            </button>
          }
        </Providers>
      </div>
    )
}
