"use client";

import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type EcoCategory,
} from "@/data/ecosystem";

interface CategoryFilterProps {
  active: Set<EcoCategory>;
  counts: Record<EcoCategory, number>;
  onToggle: (category: EcoCategory) => void;
}

export default function CategoryFilter({
  active,
  counts,
  onToggle,
}: CategoryFilterProps) {
  return (
    <div className="pointer-events-auto flex flex-col gap-px">
      {CATEGORY_ORDER.map((cat) => {
        const on = active.has(cat);
        return (
          <button
            key={cat}
            onClick={() => onToggle(cat)}
            aria-pressed={on}
            className="group flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1 transition-colors duration-150 hover:bg-white/[0.04]"
          >
            <span
              className={[
                "h-1.5 w-1.5 rounded-full transition-all duration-150",
                on ? "bg-white" : "bg-transparent ring-1 ring-inset ring-[var(--fg-faint)]",
              ].join(" ")}
            />
            <span
              className={[
                "font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-150",
                on ? "text-[var(--fg-secondary)]" : "text-[var(--fg-faint)]",
              ].join(" ")}
            >
              {CATEGORY_LABELS[cat]}
            </span>
            <span className="ml-auto font-mono text-[10px] text-[var(--fg-faint)]">
              {counts[cat] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
