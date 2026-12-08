"use client"

import type { SwitchOption } from "@/lib/types";

export default function Switch<T extends string | number | null>({ options, value, onChange }: {
  options: SwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="group">
      {options.map((option) => (
        <button
          type="button"
          key={option.label}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
