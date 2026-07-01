"use client";

import dynamic from "next/dynamic";
import TriangleMark from "./TriangleMark";

/**
 * react-force-graph-3d uses WebGL and cannot render on the server, so the graph
 * is loaded client-only. `ssr: false` in dynamic() is only legal inside a
 * Client Component, hence this thin mount wrapper.
 */
const EcosystemGraph = dynamic(() => import("./EcosystemGraph"), {
  ssr: false,
  loading: () => <LoadingState />,
});

function LoadingState() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-background">
      <div className="dot-grid absolute inset-0" aria-hidden />
      <div className="relative flex flex-col items-center gap-6">
        <TriangleMark size={104} />
        <span
          className="font-mono text-[12px] tracking-[0.14em] uppercase"
          style={{ color: "var(--fg-muted)" }}
        >
          loading ecosystem…
        </span>
      </div>
    </div>
  );
}

export default function GraphMount() {
  return <EcosystemGraph />;
}
