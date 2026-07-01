"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_LABELS, type EcoNode } from "@/data/ecosystem";

interface SearchBarProps {
  open: boolean;
  nodes: EcoNode[];
  onClose: () => void;
  onPick: (id: string) => void;
}

export default function SearchBar({
  open,
  nodes,
  onClose,
  onPick,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return nodes.slice(0, 8);
    return nodes
      .filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          CATEGORY_LABELS[n.category].toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [query, nodes]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      // focus on next tick so the transition can start
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  const choose = (id: string | undefined) => {
    if (!id) return;
    onPick(id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center px-4 pt-[16vh]"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      <div
        className="relative w-full max-w-[520px] overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--panel-blur)] shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
          <span className="font-mono text-[13px] text-[var(--fg-muted)]">⌘K</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(results[active]?.id);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Search the ecosystem…"
            className="h-12 flex-1 bg-transparent text-[15px] text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:outline-none"
            aria-label="Search node"
          />
        </div>

        <ul className="scroll-thin max-h-[46vh] overflow-y-auto p-1.5">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center font-mono text-[12px] text-[var(--fg-muted)]">
              no results
            </li>
          )}
          {results.map((n, i) => (
            <li key={n.id}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(n.id)}
                className={[
                  "flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-left transition-colors duration-100",
                  i === active ? "bg-white/[0.06]" : "",
                ].join(" ")}
              >
                <span className="truncate text-[14px] text-[var(--fg)]">
                  {n.name}
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                  {CATEGORY_LABELS[n.category]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
