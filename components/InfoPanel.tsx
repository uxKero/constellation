"use client";

import { CATEGORY_LABELS, type EcoNode } from "@/data/ecosystem";
import InstallWidget from "./InstallWidget";
import DitheringWave from "./DitheringWave";

interface InfoPanelProps {
  node: EcoNode | null;
  neighbors: EcoNode[];
  onClose: () => void;
  onSelectNeighbor: (id: string) => void;
}

export default function InfoPanel({
  node,
  neighbors,
  onClose,
  onSelectNeighbor,
}: InfoPanelProps) {
  const open = node !== null;

  return (
    <aside
      aria-hidden={!open}
      className={[
        "fixed z-30 flex flex-col overflow-hidden border-[var(--border)] bg-[var(--panel-blur)] backdrop-blur-xl",
        "transition-[transform,opacity] duration-[260ms] ease-[var(--ease)]",
        // mobile: bottom sheet, covers only the lower part so the node stays visible
        "inset-x-0 bottom-0 top-auto max-h-[56vh] rounded-t-[var(--radius-md)] border-t",
        // desktop: right-anchored sidebar (reset the mobile sheet)
        "sm:inset-x-auto sm:right-4 sm:top-4 sm:bottom-4 sm:left-auto sm:max-h-none sm:w-[460px] sm:rounded-[var(--radius-md)] sm:border",
        open
          ? "translate-x-0 translate-y-0 opacity-100"
          : "pointer-events-none translate-y-full opacity-0 sm:translate-y-0 sm:translate-x-[calc(100%+1.5rem)]",
      ].join(" ")}
    >
      {node && (
        <>
          {/* Dithering wave, subtle animated backdrop at the panel's bottom */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-52 overflow-hidden opacity-60 [mask-image:linear-gradient(to_top,#000_18%,transparent)]"
          >
            <DitheringWave />
          </div>

          <header className="relative z-10 flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
            <div className="min-w-0">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                {CATEGORY_LABELS[node.category]}
              </span>
              <h2 className="mt-1 truncate text-[19px] font-semibold leading-tight text-[var(--fg)]">
                {node.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 rounded-[var(--radius-sm)] border border-[var(--border)] px-2 py-1 font-mono text-[12px] text-[var(--fg-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            >
              esc
            </button>
          </header>

          <div className="scroll-thin relative z-10 flex-1 overflow-y-auto px-5 py-4">
            <p className="text-[14px] leading-relaxed text-[var(--fg-secondary)]">
              {node.description}
            </p>

            {(node.docs || node.web) && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                {node.docs && (
                  <a
                    href={node.docs}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--fg)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-150 hover:decoration-[var(--fg)]"
                  >
                    docs
                    <span aria-hidden>↗</span>
                  </a>
                )}
                {node.web && (
                  <a
                    href={node.web}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--fg-secondary)] underline decoration-[var(--border)] underline-offset-4 transition-colors duration-150 hover:text-[var(--fg)] hover:decoration-[var(--fg)]"
                  >
                    site
                    <span aria-hidden>↗</span>
                  </a>
                )}
              </div>
            )}

            {node.install && <InstallWidget install={node.install} />}

            {neighbors.length > 0 && (
              <div className="mt-7">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                  Connected · {neighbors.length}
                </h3>
                <ul className="mt-2 flex flex-col gap-px">
                  {neighbors.map((n) => (
                    <li key={n.id}>
                      <button
                        onClick={() => onSelectNeighbor(n.id)}
                        className="group flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2 py-2 text-left transition-colors duration-150 hover:bg-white/[0.04]"
                      >
                        <span className="truncate text-[13.5px] text-[var(--fg-secondary)] transition-colors duration-150 group-hover:text-[var(--fg)]">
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
            )}
          </div>
        </>
      )}
    </aside>
  );
}
