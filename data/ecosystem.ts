/**
 * The Vercel ecosystem as a typed graph, state of the world as of 2026-07-01.
 *
 * Single source of truth: feeds both the 3D graph and the info panel.
 * Descriptions are honest and direct, what the thing actually is, no marketing.
 * Compiled from vercel.com/docs + the 2025→2026 changelog (incl. Ship 2026).
 *
 * `docs` → the product's real documentation. `web` → its landing/home.
 */

export type EcoCategory =
  | "core"
  | "framework"
  | "ai"
  | "infra"
  | "storage"
  | "devtools"
  | "observability";

/** Install targets, mirroring vercel.com/home's "Built by you, or your agents". */
export type InstallTool =
  | "cli"
  | "plugin"
  | "claude-code"
  | "codex"
  | "grok"
  | "cursor"
  | "copilot";

export const INSTALL_TOOL_LABELS: Record<InstallTool, string> = {
  cli: "Terminal",
  plugin: "Plugin",
  "claude-code": "Claude Code",
  codex: "OpenAI Codex",
  grok: "Grok Build",
  cursor: "Cursor",
  copilot: "GitHub Copilot",
};

/** Simple Icons slug per tool ("" = no brand icon). */
export const INSTALL_TOOL_ICON: Record<InstallTool, string> = {
  cli: "",
  plugin: "vercel",
  "claude-code": "claude",
  codex: "openai",
  grok: "x",
  cursor: "",
  copilot: "githubcopilot",
};

export const INSTALL_TOOL_ORDER: InstallTool[] = [
  "plugin",
  "claude-code",
  "codex",
  "grok",
  "cursor",
  "copilot",
  "cli",
];

export interface EcoNode {
  id: string;
  name: string;
  category: EcoCategory;
  /** 1–2 sentences: what this product is, plainly. */
  description: string;
  /** Real documentation URL. */
  docs?: string;
  /** Product landing / homepage. */
  web?: string;
  /** Copy-paste install commands, keyed by target tool. */
  install?: Partial<Record<InstallTool, string>>;
  /** 1–5. Drives node size + brightness. */
  importance: number;
  /**
   * Future seam: real popularity metric (e.g. GitHub stars) fetched via a
   * cached API route. When present, `graph-utils.sizeFor()` can prefer this
   * over `importance`. Intentionally not populated in v1 (static data only).
   */
  stars?: number;
}

export interface EcoLink {
  source: string;
  target: string;
}

export const CATEGORY_LABELS: Record<EcoCategory, string> = {
  core: "Core",
  framework: "Framework",
  ai: "AI",
  infra: "Infrastructure",
  storage: "Storage",
  devtools: "Devtools",
  observability: "Observability",
};

/** Stable display / legend ordering. */
export const CATEGORY_ORDER: EcoCategory[] = [
  "core",
  "framework",
  "ai",
  "infra",
  "storage",
  "devtools",
  "observability",
];

export const nodes: EcoNode[] = [
  // ── Core ──────────────────────────────────────────────────────────────
  {
    id: "vercel-platform",
    name: "Vercel Platform",
    category: "core",
    description:
      "The managed cloud that builds, deploys and scales frontend/full-stack apps and agents straight from a Git repo. Everything else hangs off it.",
    docs: "https://vercel.com/docs",
    web: "https://vercel.com",
    install: {
      plugin: "npx plugins add vercel/vercel-plugin",
      "claude-code": "npx plugins add vercel/vercel-plugin",
      codex: "npx plugins add vercel/vercel-plugin",
      grok: "npx plugins add vercel/vercel-plugin",
      cursor: "/add-plugin vercel",
      copilot: "npx plugins add vercel/vercel-plugin",
    },
    importance: 5,
  },
  {
    id: "git-deployments",
    name: "Git Deployments",
    category: "core",
    description:
      "Deploy on every push: immutable production and preview builds tied to each commit, with rollback and history.",
    docs: "https://vercel.com/docs/deployments",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "preview-deployments",
    name: "Preview Deployments",
    category: "core",
    description:
      "An automatic, isolated preview environment for every branch and commit, so changes can be reviewed before production.",
    docs: "https://vercel.com/docs/deployments/environments",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "domains",
    name: "Domains & DNS",
    category: "core",
    description:
      "Register, manage and route custom domains and DNS records for your projects, with automatic TLS.",
    docs: "https://vercel.com/docs/domains",
    web: "https://vercel.com/domains",
    importance: 3,
  },

  // ── Framework ─────────────────────────────────────────────────────────
  {
    id: "nextjs",
    name: "Next.js 16",
    category: "framework",
    description:
      "Vercel's flagship React framework. App Router, server components, streaming and caching, with Turbopack now the default bundler.",
    docs: "https://nextjs.org/docs",
    web: "https://nextjs.org",
    install: { cli: "npx create-next-app@latest" },
    importance: 5,
  },
  {
    id: "turbopack",
    name: "Turbopack",
    category: "framework",
    description:
      "The Rust-based bundler powering Next.js. Stable and the default for both dev and production builds in Next.js 16.",
    docs: "https://nextjs.org/docs/architecture/turbopack",
    web: "https://nextjs.org",
    importance: 4,
  },
  {
    id: "turborepo",
    name: "Turborepo",
    category: "framework",
    description:
      "High-performance build system for JS/TS monorepos, with remote caching and task orchestration so you never rebuild the same thing twice.",
    docs: "https://turborepo.com/docs",
    web: "https://turborepo.com",
    install: { cli: "npx create-turbo@latest" },
    importance: 3,
  },
  {
    id: "framework-support",
    name: "Framework Support",
    category: "framework",
    description:
      "First-class deploy adapters beyond Next.js, SvelteKit, Nuxt, Astro, Remix, Vite, Angular, plus backend frameworks like FastAPI, Flask, Express and Hono.",
    docs: "https://vercel.com/docs/frameworks",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "partial-prerendering",
    name: "Partial Prerendering",
    category: "framework",
    description:
      "Serve a static shell instantly and stream in the dynamic parts of the same page in one response.",
    docs: "https://vercel.com/docs/incremental-static-regeneration/partial-prerendering",
    web: "https://vercel.com",
    importance: 2,
  },

  // ── AI / Agent stack ──────────────────────────────────────────────────
  {
    id: "ai-sdk",
    name: "AI SDK v7",
    category: "ai",
    description:
      "The open-source TypeScript toolkit for AI apps and agents: one API over 25+ providers, streaming, tool calling, typed tool context, approvals, durability and realtime voice.",
    docs: "https://ai-sdk.dev/docs",
    web: "https://ai-sdk.dev",
    install: { cli: "npm i ai" },
    importance: 5,
  },
  {
    id: "ai-elements",
    name: "AI Elements",
    category: "ai",
    description:
      "Open-source React components (built on shadcn/ui) for AI chat UIs, messages, reasoning and tool calls. Drop-in front end for the AI SDK.",
    docs: "https://ai-sdk.dev/elements/overview",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "ai-gateway",
    name: "AI Gateway",
    category: "ai",
    description:
      "A single endpoint to hundreds of models with unified billing, budgets, failover and monitoring, and embeddings, so your app needs no per-provider keys.",
    docs: "https://vercel.com/docs/ai-gateway",
    web: "https://vercel.com/ai-gateway",
    importance: 5,
  },
  {
    id: "chat-sdk",
    name: "Chat SDK",
    category: "ai",
    description:
      "Open-source toolkit/template for shipping chat agents across channels like Slack, Discord, GitHub and iMessage.",
    docs: "https://chat-sdk.dev/docs",
    web: "https://chat-sdk.dev",
    importance: 3,
  },
  {
    id: "v0",
    name: "v0",
    category: "ai",
    description:
      "Vercel's AI app builder: describe what you want and it generates production React/Next.js + shadcn/ui code you can deploy straight away.",
    docs: "https://v0.app/docs",
    web: "https://v0.app",
    importance: 5,
  },
  {
    id: "workflow-sdk",
    name: "Workflow SDK",
    category: "ai",
    description:
      "Durable execution engine for long-running code: automatic retries, checkpointed state and resumable steps. Underpins eve and the AI SDK's durable agents.",
    docs: "https://vercel.com/docs/workflow",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "vercel-agent",
    name: "Vercel Agent",
    category: "ai",
    description:
      "Vercel's own agent that reviews PRs, investigates production anomalies and opens fixes, now with chat and approved actions.",
    docs: "https://vercel.com/docs/agent",
    web: "https://vercel.com/agent",
    importance: 4,
  },
  {
    id: "eve",
    name: "eve",
    category: "ai",
    description:
      "Open-source, filesystem-first TypeScript agent framework, 'Next.js for agents'. An agent is a directory of files; durable execution, sandboxed compute, human-in-the-loop, subagents and evals are built in.",
    docs: "https://eve.dev/docs",
    web: "https://eve.dev",
    install: { cli: "npm create eve@latest" },
    importance: 5,
  },
  {
    id: "vercel-sandbox",
    name: "Vercel Sandbox",
    category: "ai",
    description:
      "Ephemeral, isolated microVMs for running untrusted or AI-generated code safely, spin one up, execute, tear it down. Supports custom images.",
    docs: "https://vercel.com/docs/vercel-sandbox",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "mcp-support",
    name: "MCP Support",
    category: "ai",
    description:
      "First-class Model Context Protocol server and client support, for exposing tools to agents over a standard interface.",
    docs: "https://vercel.com/docs/mcp",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "vercel-connect",
    name: "Vercel Connect",
    category: "ai",
    description:
      "A credential broker that issues short-lived, task-scoped tokens so agents reach tools (Slack, GitHub, Linear, Notion, Salesforce) without stored long-lived secrets.",
    docs: "https://vercel.com/docs/connect",
    web: "https://vercel.com",
    importance: 3,
  },

  // ── Infrastructure ────────────────────────────────────────────────────
  {
    id: "vercel-delivery-network",
    name: "Vercel Delivery Network",
    category: "infra",
    description:
      "The globally distributed edge network that serves deployments, caches assets and runs compute close to every user.",
    docs: "https://vercel.com/docs/edge-network",
    web: "https://vercel.com",
    importance: 5,
  },
  {
    id: "vercel-functions",
    name: "Vercel Functions",
    category: "infra",
    description:
      "Serverless and edge functions for APIs and SSR, tuned for AI workloads with active-CPU billing and provisioned memory.",
    docs: "https://vercel.com/docs/functions",
    web: "https://vercel.com/functions",
    importance: 5,
  },
  {
    id: "fluid-compute",
    name: "Fluid Compute",
    category: "infra",
    description:
      "The compute model behind Functions: many concurrent requests share an instance and you pay by active CPU time, cutting cold starts and cost. Default for new projects.",
    docs: "https://vercel.com/docs/fluid-compute",
    web: "https://vercel.com/fluid-compute",
    importance: 4,
  },
  {
    id: "routing-middleware",
    name: "Routing Middleware",
    category: "infra",
    description:
      "Code that runs before a request finishes routing, rewrites, redirects, auth checks and personalization at the edge, close to the user.",
    docs: "https://vercel.com/docs/routing-middleware",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "runtime-cache",
    name: "Runtime Cache",
    category: "infra",
    description:
      "A programmable cache (including the Data Cache) that stores and reuses expensive fetches and computations across function invocations and regions.",
    docs: "https://vercel.com/docs/runtime-cache",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "vercel-queues",
    name: "Vercel Queues",
    category: "infra",
    description:
      "Durable message queues built on Fluid Compute for offloading work from the request path, enqueue a job, process it reliably in the background.",
    docs: "https://vercel.com/docs/queues",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "cron-jobs",
    name: "Cron Jobs",
    category: "infra",
    description:
      "Scheduled invocations of your functions on a cron expression, recurring digests, cleanups and syncs, no extra infra.",
    docs: "https://vercel.com/docs/cron-jobs",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "isr",
    name: "Incremental Static Regeneration",
    category: "infra",
    description:
      "Regenerate individual static pages on demand or on a schedule, without rebuilding the whole site.",
    docs: "https://vercel.com/docs/incremental-static-regeneration",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "image-optimization",
    name: "Image Optimization",
    category: "infra",
    description:
      "On-demand resizing, format conversion and edge caching of images, the engine behind Next.js's <Image> component.",
    docs: "https://vercel.com/docs/image-optimization",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "skew-protection",
    name: "Skew Protection",
    category: "infra",
    description:
      "Pins each client to the deployment version it first loaded, avoiding errors when a new version ships mid-session.",
    docs: "https://vercel.com/docs/skew-protection",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "rolling-releases",
    name: "Rolling Releases",
    category: "infra",
    description:
      "Roll a new deployment out gradually to a growing percentage of traffic, watching metrics before going all in.",
    docs: "https://vercel.com/docs/rolling-releases",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "instant-rollback",
    name: "Instant Rollback",
    category: "infra",
    description:
      "One click reverts production to a previous deployment for fast incident recovery.",
    docs: "https://vercel.com/docs/instant-rollback",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "microfrontends",
    name: "Microfrontends",
    category: "infra",
    description:
      "Split one app into independently deployable units that are served together under a single shared domain.",
    docs: "https://vercel.com/docs/microfrontends",
    web: "https://vercel.com/microfrontends",
    importance: 3,
  },
  {
    id: "vercel-services",
    name: "Vercel Services",
    category: "infra",
    description:
      "Deploy multiple frontends and backends across frameworks in one project, with private inter-service routing and one preview URL per commit.",
    docs: "https://vercel.com/docs/services",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "container-registry",
    name: "Container Registry",
    category: "infra",
    description:
      "An OCI-compliant registry to push, pull and manage Docker images for use by Functions and Sandboxes.",
    docs: "https://vercel.com/docs/container-registry",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "dockerfile-support",
    name: "Dockerfile Support",
    category: "infra",
    description:
      "Build, store and run Docker images natively on Vercel Functions and Sandboxes.",
    docs: "https://vercel.com/docs",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "byoc",
    name: "Bring Your Own Cloud",
    category: "infra",
    description:
      "Run Vercel inside your own AWS tenant for data-residency and compliance needs (private beta).",
    docs: "https://vercel.com/docs",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "vercel-firewall",
    name: "Vercel Firewall",
    category: "infra",
    description:
      "Platform-level firewall combining a WAF, rate limiting and DDoS defense, managed per project from the dashboard.",
    docs: "https://vercel.com/docs/vercel-firewall",
    web: "https://vercel.com/security",
    importance: 4,
  },
  {
    id: "vercel-waf",
    name: "Configurable WAF",
    category: "infra",
    description:
      "Custom rules to block attacks, scrapers and unwanted traffic before it reaches your app.",
    docs: "https://vercel.com/docs/vercel-firewall/vercel-waf",
    web: "https://vercel.com/security",
    importance: 4,
  },
  {
    id: "botid",
    name: "BotID",
    category: "infra",
    description:
      "Invisible bot detection that tells real users from sophisticated automated traffic, protecting sensitive routes without CAPTCHAs.",
    docs: "https://vercel.com/docs/botid",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "bot-management",
    name: "Bot Management",
    category: "infra",
    description:
      "Detect, classify and control automated traffic to your applications.",
    docs: "https://vercel.com/docs/bot-management",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "ddos-mitigation",
    name: "DDoS Mitigation",
    category: "infra",
    description:
      "Always-on, platform-level protection that absorbs and deflects distributed denial-of-service attacks.",
    docs: "https://vercel.com/docs/vercel-firewall/ddos-mitigation",
    web: "https://vercel.com/security",
    importance: 3,
  },
  {
    id: "deployment-protection",
    name: "Deployment Protection",
    category: "infra",
    description:
      "Gate deployments behind passwords, Vercel authentication, trusted IPs and protected source maps.",
    docs: "https://vercel.com/docs/deployment-protection",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "secure-compute",
    name: "Secure Compute",
    category: "infra",
    description:
      "Private, isolated networking between your Vercel functions and backend resources (Enterprise).",
    docs: "https://vercel.com/docs/secure-compute",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "vercel-passport",
    name: "Vercel Passport",
    category: "infra",
    description:
      "Keeps internal apps and agents private by default behind an identity provider (public beta).",
    docs: "https://vercel.com/docs/passport",
    web: "https://vercel.com",
    importance: 3,
  },

  // ── Storage ───────────────────────────────────────────────────────────
  {
    id: "vercel-blob",
    name: "Vercel Blob",
    category: "storage",
    description:
      "First-party object storage for files and media, served over a fast CDN with a simple upload API. Private Blob is now GA.",
    docs: "https://vercel.com/docs/vercel-blob",
    web: "https://vercel.com/storage/blob",
    importance: 4,
  },
  {
    id: "edge-config",
    name: "Edge Config",
    category: "storage",
    description:
      "Ultra-low-latency global key–value store for small, read-heavy config (flags, redirects, allowlists) readable from middleware in under a millisecond.",
    docs: "https://vercel.com/docs/edge-config",
    web: "https://vercel.com/storage/edge-config",
    importance: 3,
  },
  {
    id: "marketplace-storage",
    name: "Marketplace Storage",
    category: "storage",
    description:
      "Provision third-party databases and stores through Vercel with unified billing and automatic env-var sync.",
    docs: "https://vercel.com/docs/storage",
    web: "https://vercel.com/marketplace?category=storage",
    importance: 3,
  },
  {
    id: "neon-postgres",
    name: "Neon Postgres",
    category: "storage",
    description:
      "Serverless Postgres with branching, provisioned through the Marketplace and billed on your Vercel invoice.",
    docs: "https://neon.tech/docs",
    web: "https://neon.tech",
    importance: 3,
  },
  {
    id: "upstash",
    name: "Upstash",
    category: "storage",
    description:
      "Serverless Redis, a vector database and QStash messaging, available via the Marketplace with pay-per-request pricing.",
    docs: "https://upstash.com/docs",
    web: "https://upstash.com",
    importance: 3,
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "storage",
    description:
      "Postgres with auth, storage and realtime, provisioned as a Vercel Marketplace integration.",
    docs: "https://supabase.com/docs",
    web: "https://supabase.com",
    importance: 3,
  },

  // ── Devtools ──────────────────────────────────────────────────────────
  {
    id: "vercel-cli",
    name: "Vercel CLI",
    category: "devtools",
    description:
      "The command-line tool to develop, preview and deploy from your terminal, pull env vars and manage projects, domains and resources.",
    docs: "https://vercel.com/docs/cli",
    web: "https://vercel.com",
    install: { cli: "npm i -g vercel" },
    importance: 4,
  },
  {
    id: "vercel-rest-api",
    name: "Vercel REST API",
    category: "devtools",
    description:
      "HTTP API for programmatic control of deployments, projects, domains and more.",
    docs: "https://vercel.com/docs/rest-api",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "vercel-marketplace",
    name: "Vercel Marketplace",
    category: "devtools",
    description:
      "One catalog of native integrations, storage, auth, AI, observability, added to a project with unified provisioning and billing.",
    docs: "https://vercel.com/docs/integrations",
    web: "https://vercel.com/marketplace",
    importance: 4,
  },
  {
    id: "shadcn-ui",
    name: "shadcn/ui",
    category: "devtools",
    description:
      "Copy-paste React components you own and restyle, built on Radix and Tailwind. The de-facto UI layer for Next.js apps, v0 output and AI Elements.",
    docs: "https://ui.shadcn.com/docs",
    web: "https://ui.shadcn.com",
    install: { cli: "npx shadcn@latest init" },
    importance: 4,
  },
  {
    id: "vercel-toolbar",
    name: "Vercel Toolbar",
    category: "devtools",
    description:
      "An in-browser toolbar for leaving feedback, toggling flags, previewing drafts and inspecting performance on deployments.",
    docs: "https://vercel.com/docs/vercel-toolbar",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "comments",
    name: "Comments",
    category: "devtools",
    description:
      "Contextual commenting on preview and production deployments, for team review right on the page.",
    docs: "https://vercel.com/docs/comments",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "deploy-hooks",
    name: "Deploy Hooks",
    category: "devtools",
    description:
      "URLs that trigger a deployment from external events, such as a CMS publish.",
    docs: "https://vercel.com/docs/deploy-hooks",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "feature-flags",
    name: "Flags",
    category: "devtools",
    description:
      "Feature flags as code with the Flags SDK: gate features, run experiments and roll out gradually, evaluated fast at the edge.",
    docs: "https://flags-sdk.dev",
    web: "https://vercel.com/docs/feature-flags",
    importance: 3,
  },
  {
    id: "draft-mode",
    name: "Draft Mode",
    category: "devtools",
    description:
      "Preview unpublished headless-CMS content on the live site before it goes out.",
    docs: "https://vercel.com/docs/draft-mode",
    web: "https://vercel.com",
    importance: 2,
  },
  {
    id: "sign-in-with-vercel",
    name: "Sign in with Vercel & Auth",
    category: "devtools",
    description:
      "Vercel-based sign-in plus Marketplace auth partners (Clerk, Auth0, Descope, Better Auth) for adding identity to your app.",
    docs: "https://vercel.com/docs/security/access-control",
    web: "https://vercel.com/marketplace?category=devtools",
    importance: 2,
  },
  {
    id: "agent-browser",
    name: "Agent Browser",
    category: "devtools",
    description:
      "An experimental vercel-labs CLI that lets AI agents drive a browser from natural-language instructions.",
    docs: "https://github.com/vercel-labs/agent-browser",
    web: "https://github.com/vercel-labs/agent-browser",
    importance: 2,
  },

  // ── Observability ─────────────────────────────────────────────────────
  {
    id: "observability-suite",
    name: "Observability Suite",
    category: "observability",
    description:
      "Unified dashboards for monitoring performance and debugging apps and AI workflows across your projects.",
    docs: "https://vercel.com/docs/observability",
    web: "https://vercel.com/observability",
    importance: 4,
  },
  {
    id: "web-analytics",
    name: "Web Analytics",
    category: "observability",
    description:
      "Privacy-friendly first-party analytics, page views, visitors, custom events and audiences, with zero-config wiring in Next.js.",
    docs: "https://vercel.com/docs/analytics",
    web: "https://vercel.com/analytics",
    importance: 4,
  },
  {
    id: "speed-insights",
    name: "Speed Insights",
    category: "observability",
    description:
      "Real-user Core Web Vitals collected per route from your visitors, so you see actual field performance, not just lab scores.",
    docs: "https://vercel.com/docs/speed-insights",
    web: "https://vercel.com",
    importance: 4,
  },
  {
    id: "log-drains",
    name: "Drains",
    category: "observability",
    description:
      "Stream runtime logs, traces and other telemetry out to external destinations like Datadog or an OTel collector.",
    docs: "https://vercel.com/docs/log-drains",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "runtime-logs",
    name: "Runtime Logs",
    category: "observability",
    description:
      "Live and historical logs from your functions and runtime, searchable in the dashboard.",
    docs: "https://vercel.com/docs/runtime-logs",
    web: "https://vercel.com",
    importance: 3,
  },
  {
    id: "opentelemetry",
    name: "OpenTelemetry",
    category: "observability",
    description:
      "Export traces and spans, including agent runs, to tools like Datadog, Honeycomb and Braintrust.",
    docs: "https://vercel.com/docs/otel",
    web: "https://opentelemetry.io",
    importance: 3,
  },

  // ── Marketplace integrations (third-party, provisioned via the Marketplace) ─
  {
    id: "resend",
    name: "Resend",
    category: "devtools",
    description:
      "The email API for developers, send transactional and marketing email from your app. Available via the Vercel Marketplace (Messaging).",
    docs: "https://resend.com/docs",
    web: "https://resend.com",
    importance: 3,
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "devtools",
    description:
      "Payments and financial infrastructure, accept payments, manage subscriptions and billing, provisioned through the Marketplace.",
    docs: "https://stripe.com/docs",
    web: "https://stripe.com",
    importance: 3,
  },
  {
    id: "inngest",
    name: "Inngest",
    category: "devtools",
    description:
      "Durable workflows and background jobs for AI agents and event-driven apps, with retries and step functions.",
    docs: "https://www.inngest.com/docs",
    web: "https://www.inngest.com",
    importance: 2,
  },
  {
    id: "sentry",
    name: "Sentry",
    category: "observability",
    description:
      "Error tracking and performance monitoring, capture exceptions and traces across your app.",
    docs: "https://docs.sentry.io",
    web: "https://sentry.io",
    importance: 3,
  },
  {
    id: "braintrust",
    name: "Braintrust",
    category: "observability",
    description:
      "Evaluation, monitoring and observability for AI applications, score prompts and track agent runs.",
    docs: "https://www.braintrust.dev/docs",
    web: "https://www.braintrust.dev",
    importance: 2,
  },
  {
    id: "fal",
    name: "fal",
    category: "ai",
    description:
      "Generative media platform, run image, video and audio models over a fast API, provisioned via the Marketplace.",
    docs: "https://docs.fal.ai",
    web: "https://fal.ai",
    importance: 2,
  },
  {
    id: "prisma-postgres",
    name: "Prisma Postgres",
    category: "storage",
    description:
      "Instant serverless Postgres paired with the Prisma ORM, provisioned through the Marketplace.",
    docs: "https://www.prisma.io/docs",
    web: "https://www.prisma.io/postgres",
    importance: 2,
  },
  {
    id: "mongodb",
    name: "MongoDB Atlas",
    category: "storage",
    description:
      "Fully-managed document database with a flexible schema, available as a Marketplace integration.",
    docs: "https://www.mongodb.com/docs/atlas",
    web: "https://www.mongodb.com/atlas",
    importance: 2,
  },
  {
    id: "turso",
    name: "Turso",
    category: "storage",
    description:
      "Edge-hosted libSQL (SQLite) built for the age of AI, provisioned through the Marketplace.",
    docs: "https://docs.turso.tech",
    web: "https://turso.tech",
    importance: 2,
  },
  {
    id: "convex",
    name: "Convex",
    category: "storage",
    description:
      "Open-source reactive backend with a realtime database and server functions, available via the Marketplace.",
    docs: "https://docs.convex.dev",
    web: "https://convex.dev",
    importance: 2,
  },
];

export const links: EcoLink[] = [
  // Framework / build
  { source: "nextjs", target: "turbopack" },
  { source: "nextjs", target: "vercel-platform" },
  { source: "turborepo", target: "nextjs" },
  { source: "framework-support", target: "vercel-platform" },
  { source: "partial-prerendering", target: "nextjs" },
  { source: "nextjs", target: "isr" },
  { source: "nextjs", target: "image-optimization" },
  { source: "nextjs", target: "routing-middleware" },

  // Core platform / delivery
  { source: "vercel-platform", target: "git-deployments" },
  { source: "git-deployments", target: "preview-deployments" },
  { source: "vercel-platform", target: "vercel-delivery-network" },
  { source: "vercel-platform", target: "domains" },
  { source: "vercel-delivery-network", target: "vercel-functions" },
  { source: "vercel-delivery-network", target: "image-optimization" },
  { source: "preview-deployments", target: "comments" },
  { source: "preview-deployments", target: "vercel-toolbar" },

  // Compute
  { source: "vercel-functions", target: "fluid-compute" },
  { source: "vercel-functions", target: "routing-middleware" },
  { source: "vercel-functions", target: "runtime-cache" },
  { source: "vercel-functions", target: "cron-jobs" },
  { source: "vercel-queues", target: "fluid-compute" },
  { source: "vercel-functions", target: "vercel-queues" },
  { source: "vercel-functions", target: "dockerfile-support" },
  { source: "dockerfile-support", target: "container-registry" },
  { source: "vercel-sandbox", target: "dockerfile-support" },
  { source: "vercel-sandbox", target: "container-registry" },
  { source: "vercel-services", target: "vercel-functions" },
  { source: "vercel-services", target: "microfrontends" },
  { source: "vercel-platform", target: "byoc" },
  { source: "isr", target: "runtime-cache" },

  // Deployment safety
  { source: "rolling-releases", target: "skew-protection" },
  { source: "rolling-releases", target: "git-deployments" },
  { source: "instant-rollback", target: "git-deployments" },
  { source: "skew-protection", target: "nextjs" },

  // Security
  { source: "vercel-firewall", target: "vercel-waf" },
  { source: "vercel-firewall", target: "ddos-mitigation" },
  { source: "vercel-firewall", target: "bot-management" },
  { source: "bot-management", target: "botid" },
  { source: "vercel-delivery-network", target: "vercel-firewall" },
  { source: "deployment-protection", target: "preview-deployments" },
  { source: "vercel-passport", target: "deployment-protection" },
  { source: "secure-compute", target: "vercel-functions" },

  // AI / Agent stack
  { source: "ai-sdk", target: "ai-gateway" },
  { source: "ai-elements", target: "ai-sdk" },
  { source: "ai-elements", target: "shadcn-ui" },
  { source: "chat-sdk", target: "ai-sdk" },
  { source: "v0", target: "nextjs" },
  { source: "v0", target: "ai-sdk" },
  { source: "v0", target: "shadcn-ui" },
  { source: "workflow-sdk", target: "vercel-functions" },
  { source: "ai-sdk", target: "workflow-sdk" },
  { source: "ai-sdk", target: "mcp-support" },
  { source: "vercel-agent", target: "ai-sdk" },
  { source: "vercel-agent", target: "git-deployments" },
  { source: "vercel-sandbox", target: "vercel-functions" },
  { source: "eve", target: "ai-sdk" },
  { source: "eve", target: "workflow-sdk" },
  { source: "eve", target: "vercel-sandbox" },
  { source: "eve", target: "vercel-functions" },
  { source: "eve", target: "ai-gateway" },
  { source: "eve", target: "mcp-support" },
  { source: "eve", target: "vercel-connect" },
  { source: "eve", target: "opentelemetry" },
  { source: "eve", target: "chat-sdk" },
  { source: "eve", target: "vercel-cli" },
  { source: "ai-gateway", target: "vercel-platform" },
  { source: "vercel-connect", target: "vercel-agent" },
  { source: "agent-browser", target: "vercel-sandbox" },
  { source: "vercel-agent", target: "observability-suite" },

  // Storage / data
  { source: "vercel-platform", target: "vercel-blob" },
  { source: "vercel-platform", target: "edge-config" },
  { source: "vercel-marketplace", target: "marketplace-storage" },
  { source: "marketplace-storage", target: "neon-postgres" },
  { source: "marketplace-storage", target: "upstash" },
  { source: "marketplace-storage", target: "supabase" },
  // Marketplace as the integration hub, third-party platforms attach here.
  { source: "vercel-marketplace", target: "neon-postgres" },
  { source: "vercel-marketplace", target: "upstash" },
  { source: "vercel-marketplace", target: "supabase" },
  { source: "vercel-marketplace", target: "sign-in-with-vercel" },
  // Marketplace integrations (current, incl. Resend added 2026-07-01)
  { source: "vercel-marketplace", target: "resend" },
  { source: "vercel-marketplace", target: "stripe" },
  { source: "vercel-marketplace", target: "inngest" },
  { source: "vercel-marketplace", target: "sentry" },
  { source: "vercel-marketplace", target: "braintrust" },
  { source: "vercel-marketplace", target: "fal" },
  { source: "marketplace-storage", target: "prisma-postgres" },
  { source: "marketplace-storage", target: "mongodb" },
  { source: "marketplace-storage", target: "turso" },
  { source: "marketplace-storage", target: "convex" },
  // functional relationships
  { source: "resend", target: "vercel-functions" },
  { source: "stripe", target: "vercel-functions" },
  { source: "inngest", target: "workflow-sdk" },
  { source: "sentry", target: "observability-suite" },
  { source: "braintrust", target: "opentelemetry" },
  { source: "fal", target: "ai-sdk" },
  { source: "edge-config", target: "feature-flags" },
  { source: "ai-gateway", target: "upstash" },
  { source: "v0", target: "marketplace-storage" },
  { source: "vercel-blob", target: "vercel-functions" },

  // Devtools
  { source: "vercel-cli", target: "vercel-platform" },
  { source: "vercel-rest-api", target: "vercel-platform" },
  { source: "vercel-marketplace", target: "vercel-platform" },
  { source: "vercel-toolbar", target: "feature-flags" },
  { source: "vercel-toolbar", target: "comments" },
  { source: "deploy-hooks", target: "git-deployments" },
  { source: "draft-mode", target: "preview-deployments" },
  { source: "sign-in-with-vercel", target: "vercel-marketplace" },
  { source: "vercel-cli", target: "vercel-sandbox" },
  { source: "shadcn-ui", target: "nextjs" },

  // Observability
  { source: "observability-suite", target: "web-analytics" },
  { source: "observability-suite", target: "speed-insights" },
  { source: "observability-suite", target: "runtime-logs" },
  { source: "observability-suite", target: "log-drains" },
  { source: "observability-suite", target: "opentelemetry" },
  { source: "log-drains", target: "runtime-logs" },
  { source: "web-analytics", target: "vercel-platform" },
  { source: "speed-insights", target: "nextjs" },
];
