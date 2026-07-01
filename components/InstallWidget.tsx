"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  INSTALL_TOOL_ICON,
  INSTALL_TOOL_LABELS,
  INSTALL_TOOL_ORDER,
  type InstallTool,
} from "@/data/ecosystem";

interface InstallWidgetProps {
  install: Partial<Record<InstallTool, string>>;
}

function ToolIcon({ tool }: { tool: InstallTool }) {
  const slug = INSTALL_TOOL_ICON[tool];
  if (!slug) {
    return <span aria-hidden className="font-mono text-[10px] text-[var(--fg-muted)]">▸</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://cdn.simpleicons.org/${slug}/d4d4d4`}
      onError={(e) => {
        e.currentTarget.style.visibility = "hidden";
      }}
      alt=""
      aria-hidden
      className="object-contain"
      style={{ height: 13, width: 13 }}
    />
  );
}

function CopyIcon({ done }: { done: boolean }) {
  return done ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

/**
 * The install snippet from vercel.com/home's "Built by you, or your agents":
 * a dark pill, [ agent ▾ ] | $ command … [copy]. Picking an agent swaps the
 * command in place.
 */
export default function InstallWidget({ install }: InstallWidgetProps) {
  const tools = useMemo(
    () => INSTALL_TOOL_ORDER.filter((t) => install[t]),
    [install],
  );
  const [tool, setTool] = useState<InstallTool>(tools[0]);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open]);

  if (tools.length === 0) return null;
  const active = install[tool] ? tool : tools[0];
  const command = install[active] ?? "";
  const showPrompt = !command.startsWith("/");
  const hasDropdown = tools.length > 1;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mt-6">
      <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--fg-muted)]">
        Install
      </h3>

      <div
        ref={rootRef}
        className="relative mt-2 flex h-10 items-center rounded-full border border-[var(--border)] bg-[#0a0a0a]"
      >
        {hasDropdown && (
          <>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={open}
              className="flex h-full shrink-0 items-center gap-1.5 rounded-l-full pl-3.5 pr-2.5 text-[var(--fg-secondary)] transition-colors duration-150 hover:text-[var(--fg)]"
            >
              <ToolIcon tool={active} />
              <span className="text-[12.5px]">{INSTALL_TOOL_LABELS[active]}</span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={[
                  "text-[var(--fg-muted)] transition-transform duration-150",
                  open ? "rotate-180" : "",
                ].join(" ")}
                aria-hidden
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <span className="h-5 w-px shrink-0 bg-[var(--border)]" aria-hidden />
          </>
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden px-3">
          {showPrompt && (
            <span className="shrink-0 font-mono text-[12.5px] text-[var(--fg-muted)]">
              $
            </span>
          )}
          <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-[var(--fg)]">
            {command}
          </code>
        </div>

        <button
          onClick={copy}
          aria-label="Copy install command"
          className="grid h-full shrink-0 place-items-center rounded-r-full pl-2 pr-3.5 text-[var(--fg-muted)] transition-colors duration-150 hover:text-[var(--fg)]"
        >
          <CopyIcon done={copied} />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute left-0 top-[calc(100%+6px)] z-10 min-w-[190px] overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-[#0a0a0a] py-1 shadow-2xl"
          >
            {tools.map((t) => (
              <li key={t}>
                <button
                  role="option"
                  aria-selected={t === active}
                  onClick={() => {
                    setTool(t);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors duration-100 hover:bg-white/[0.05]"
                >
                  <ToolIcon tool={t} />
                  <span
                    className={[
                      "text-[12.5px]",
                      t === active
                        ? "text-[var(--fg)]"
                        : "text-[var(--fg-secondary)]",
                    ].join(" ")}
                  >
                    {INSTALL_TOOL_LABELS[t]}
                  </span>
                  {t === active && (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="ml-auto text-[var(--fg-muted)]"
                      aria-hidden
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
