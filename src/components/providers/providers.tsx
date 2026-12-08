"use client"

const LOGO = "https://image.tmdb.org/t/p/w92";

import type { Provider } from "@/lib/types";
import { toggle } from "@/lib/utils";

export default function Providers ({ providers, selected, onChange, children }: {
    providers: Provider[];
    selected: number[];
    onChange: (selected: number[]) => void;
    children?: React.ReactNode; // extra grid cells after the providers, e.g. a "Show all" button
  }) {

  return (
    <div className="providers">
      {providers.map((p) => (
        <button
          type="button"
          key={p.provider_id}
          className="provider"
          aria-pressed={selected.includes(p.provider_id)}
          title={p.provider_name}
          aria-label={p.provider_name}
          onClick={() => onChange(toggle(selected, p.provider_id))}
        >
          {p.logo_path && <img src={LOGO + p.logo_path} alt="" />}
        </button>
      ))}
      {children}
    </div>
  )
}