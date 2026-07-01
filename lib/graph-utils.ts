/**
 * The single place node/link styling is decided.
 *
 * Design rule (strict): categories are NEVER encoded as saturated color.
 * A node's meaning is read from its SIZE (importance) and GRAY TONE (brightness),
 * plus interaction state (selected / neighbor / hover / dimmed). The one accent
 * lives in the DOM UI (focus rings, badges), not in the 3D scene.
 */

import type { EcoLink, EcoNode } from "@/data/ecosystem";

/** react-force-graph mutates node objects with x/y/z/vx… at runtime. */
export type GraphNode = EcoNode & {
  x?: number;
  y?: number;
  z?: number;
};

export type GraphLink = {
  source: string | GraphNode;
  target: string | GraphNode;
};

/** Visual state of a single node for the current frame's selection/hover. */
export type NodeVisualState =
  | "root" // the Vercel platform node
  | "selected" // the actively selected node
  | "neighbor" // directly connected to the selected node
  | "hover" // hovered (no selection, or hovered non-selected)
  | "normal" // default, nothing selected
  | "dimmed"; // something is selected and this isn't related

/**
 * Node radius in world units. Prefers a real popularity metric (`stars`) when
 * present, the future seam, otherwise falls back to curated `importance`.
 */
export function sizeFor(node: EcoNode): number {
  if (typeof node.stars === "number" && node.stars > 0) {
    // log-scaled stars → ~4..11, so a viral repo never dwarfs the scene.
    return 4 + Math.min(7, Math.log10(node.stars + 1) * 1.6);
  }
  // importance 1..5 → radius 4..11
  return 4 + (clamp(node.importance, 1, 5) - 1) * 1.75;
}

/**
 * Monochrome color (as an rgba string, alpha baked in) for a node given its
 * state. Brightness + alpha carry the whole hierarchy, no hue, ever.
 * react-force-graph reads the alpha channel from this string per node.
 */
export function toneFor(state: NodeVisualState): string {
  switch (state) {
    case "root":
      return "rgba(255,255,255,1)";
    case "selected":
      return "rgba(255,255,255,1)";
    case "neighbor":
      return "rgba(135,135,135,0.62)";
    case "hover":
      return "rgba(255,255,255,1)";
    case "normal":
      return "rgba(168,168,168,0.9)";
    case "dimmed":
      return "rgba(120,120,120,0.12)";
  }
}

/** Link stroke tuned to the same three-state logic as nodes. */
export function linkTone(state: "active" | "normal" | "dimmed"): {
  color: string;
  width: number;
} {
  switch (state) {
    case "active":
      return { color: "rgba(255,255,255,0.22)", width: 0.9 };
    case "normal":
      return { color: "rgba(255,255,255,0.1)", width: 0.6 };
    case "dimmed":
      return { color: "rgba(255,255,255,0.02)", width: 0.5 };
  }
}

/**
 * Adjacency map: id → Set of directly connected ids. Built once from the link
 * list; used for neighbor highlighting and the info panel's "connected to" list.
 */
export function buildAdjacency(links: EcoLink[]): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  const add = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };
  for (const { source, target } of links) {
    add(source, target);
    add(target, source);
  }
  return adj;
}

/** Resolve a react-force-graph link end (id string or hydrated node) to an id. */
export function endpointId(end: string | GraphNode): string {
  return typeof end === "string" ? end : end.id;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * Official brand-logo mapping via Simple Icons slugs. Most nodes are Vercel's
 * own products, so they fall back to the Vercel mark; only distinct third-party
 * brands get their own slug. A wrong/missing slug 404s and the caller falls
 * back to the Vercel mark, so this is self-healing.
 */
const LOGO_OVERRIDES: Record<string, string> = {
  nextjs: "nextdotjs",
  turbopack: "nextdotjs",
  turborepo: "turborepo",
  "shadcn-ui": "shadcnui",
  supabase: "supabase",
  upstash: "upstash",
  "neon-postgres": "neon",
  opentelemetry: "opentelemetry",
};

export function logoSlugFor(id: string): string {
  return LOGO_OVERRIDES[id] ?? "vercel";
}

/** White monochrome logo from the Simple Icons CDN. */
export function logoUrl(slug: string): string {
  return `https://cdn.simpleicons.org/${slug}/ffffff`;
}

export const VERCEL_LOGO_URL = logoUrl("vercel");
