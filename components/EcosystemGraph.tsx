"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph3D from "react-force-graph-3d";
import {
  CATEGORY_ORDER,
  type EcoCategory,
  links as rawLinks,
  nodes as rawNodes,
} from "@/data/ecosystem";
import {
  buildAdjacency,
  endpointId,
  type GraphLink,
  type GraphNode,
  linkTone,
  sizeFor,
  toneFor,
} from "@/lib/graph-utils";
import CategoryFilter from "./CategoryFilter";
import InfoPanel from "./InfoPanel";
import SearchBar from "./SearchBar";

type THREEmod = typeof import("three");

// Canvas-space triangle that maps EXACTLY onto the 3D body when its sprite is
// scaled to base*7 (verified: apex→(0,R), BR→(R*0.9,-R*0.58), BL→(-R*0.9,-R*0.58)).
// Canvas triangle mapping onto the 3D body at sprite scale base*7 (apex up).
const TRI_APEX: [number, number] = [128, 37];
const TRI_BR: [number, number] = [210, 181];
const TRI_BL: [number, number] = [46, 181];

/**
 * The bright light SOURCE (vercel-logo-glow "hotspot"): a radial white gradient.
 * It orbits INSIDE the triangle; the black body eclipses its core so only the
 * bleed past the nearest edge escapes, the lit edge that travels around.
 */
function makeHotspotTexture(THREE: THREEmod) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.09, "rgba(255,255,255,0.75)");
  g.addColorStop(0.2, "rgba(255,255,255,0.32)");
  g.addColorStop(0.36, "rgba(255,255,255,0.1)");
  g.addColorStop(0.58, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** A small mono text label texture (for always-on mobile node names). */
function makeLabelTexture(THREE: THREEmod, text: string) {
  const font = "44px ui-monospace, 'Geist Mono', monospace";
  const m = document.createElement("canvas").getContext("2d")!;
  m.font = font;
  const pad = 10;
  const w = Math.ceil(m.measureText(text).width) + pad * 2;
  const h = 44 + pad * 2;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  x.font = font;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.shadowColor = "rgba(0,0,0,0.95)";
  x.shadowBlur = 7;
  x.fillStyle = "rgba(255,255,255,0.9)";
  x.fillText(text, w / 2, h / 2);
  const tex = new THREE.CanvasTexture(c);
  return { tex, aspect: w / h };
}

/** Faint blurred white triangle: the baseline rim so edges never go fully black. */
function makeSoftRimTexture(THREE: THREEmod) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.filter = "blur(9px)";
  x.fillStyle = "rgba(255,255,255,0.9)";
  x.beginPath();
  x.moveTo(...TRI_APEX);
  x.lineTo(...TRI_BR);
  x.lineTo(...TRI_BL);
  x.closePath();
  x.fill();
  x.filter = "none";
  return new THREE.CanvasTexture(c);
}

export default function EcosystemGraph() {
  // Stable, mutable copies, react-force-graph writes x/y/z onto these in place,
  // so we must keep the SAME references across filter changes to preserve layout.
  const masterNodes = useMemo<GraphNode[]>(
    () => rawNodes.map((n) => ({ ...n })),
    [],
  );
  const masterLinks = useMemo<GraphLink[]>(
    () => rawLinks.map((l) => ({ ...l })),
    [],
  );
  const adjacency = useMemo(() => buildAdjacency(rawLinks), []);
  const nodeById = useMemo(
    () => new Map(masterNodes.map((n) => [n.id, n])),
    [masterNodes],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeCategories, setActiveCategories] = useState<Set<EcoCategory>>(
    () => new Set(CATEGORY_ORDER),
  );
  const [dim, setDim] = useState({ w: 0, h: 0 });
  const [threeReady, setThreeReady] = useState(false);
  const [particlesOn, setParticlesOn] = useState(false);
  // On touch/mobile there is no hover, so we show subtle always-on node labels
  // and turn the info panel into a bottom sheet (never covers the whole view).
  const [isMobile, setIsMobile] = useState(false);
  const isMobileRef = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px), (pointer: coarse)");
    const on = () => {
      setIsMobile(mq.matches);
      isMobileRef.current = mq.matches;
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const fgRef = useRef<any>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | undefined>(undefined);
  const flightRaf = useRef<number>(0);
  const selRef = useRef<string | null>(null);
  const threeRef = useRef<THREEmod | null>(null);
  const hotspotTexRef = useRef<import("three").Texture | null>(null);
  const rimTexRef = useRef<import("three").Texture | null>(null);
  const labelTexRef = useRef<
    Map<string, { tex: import("three").Texture; aspect: number }>
  >(new Map());
  const orbitRef = useRef<{
    hotspot: import("three").Sprite;
    rim: import("three").Sprite;
    group: import("three").Group;
    orbitR: number;
    cy: number;
  } | null>(null);
  useEffect(() => {
    selRef.current = selectedId;
  }, [selectedId]);

  // ── Filtered data (category toggles) ──────────────────────────────────
  const graphData = useMemo(() => {
    const activeIds = new Set(
      masterNodes.filter((n) => activeCategories.has(n.category)).map((n) => n.id),
    );
    return {
      nodes: masterNodes.filter((n) => activeCategories.has(n.category)),
      links: masterLinks.filter(
        (l) =>
          activeIds.has(endpointId(l.source)) &&
          activeIds.has(endpointId(l.target)),
      ),
    };
  }, [masterNodes, masterLinks, activeCategories]);

  const counts = useMemo(() => {
    const c = {} as Record<EcoCategory, number>;
    for (const cat of CATEGORY_ORDER) c[cat] = 0;
    for (const n of masterNodes) c[n.category]++;
    return c;
  }, [masterNodes]);

  const selectedNode = selectedId ? nodeById.get(selectedId) ?? null : null;
  const neighbors = useMemo(() => {
    if (!selectedId) return [];
    const ids = adjacency.get(selectedId);
    if (!ids) return [];
    return [...ids]
      .map((id) => nodeById.get(id))
      .filter((n): n is GraphNode => Boolean(n))
      .sort((a, b) => b.importance - a.importance);
  }, [selectedId, adjacency, nodeById]);

  // ── Idle auto-rotate (OrbitControls built-in) ─────────────────────────
  const stopRotate = useCallback(() => {
    const c = fgRef.current?.controls?.();
    if (c) c.autoRotate = false;
    if (idleTimer.current) {
      clearTimeout(idleTimer.current);
      idleTimer.current = undefined;
    }
  }, []);

  const scheduleRotate = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      const c = fgRef.current?.controls?.();
      if (c && !selRef.current) c.autoRotate = true;
    }, 3500);
  }, []);

  // ── Camera focus, a smooth "travel": glide position + target together,
  //    keeping the current viewing angle & distance so it never swings wildly.
  const focusNode = useCallback((node: GraphNode) => {
    const fg = fgRef.current;
    const THREE = threeRef.current;
    if (!fg || !THREE || node.x == null || node.y == null || node.z == null)
      return;
    const cam = fg.camera?.();
    const controls = fg.controls?.();
    if (!cam || !controls) return;

    const startPos = cam.position.clone();
    const startTgt = controls.target.clone();
    const nodePos = new THREE.Vector3(node.x, node.y, node.z);
    // preserve the viewing direction; clamp to a comfortable distance
    const offset = startPos.clone().sub(startTgt);
    const dist = Math.min(Math.max(offset.length() || 260, 150), 340);
    offset.normalize().multiplyScalar(dist);
    const endPos = nodePos.clone().add(offset);
    // On mobile the bottom sheet covers the lower half, so aim below the node ,
    // it then renders in the upper, still-visible part of the screen.
    const endTgt = nodePos.clone();
    if (isMobileRef.current) endTgt.y -= dist * 0.42;

    const DURATION = 1700;
    const ease = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; // easeInOutCubic

    cancelAnimationFrame(flightRaf.current);
    let start = -1;
    const step = (ts: number) => {
      if (start < 0) start = ts;
      const k = Math.min((ts - start) / DURATION, 1);
      const e = ease(k);
      cam.position.lerpVectors(startPos, endPos, e);
      controls.target.lerpVectors(startTgt, endTgt, e);
      controls.update?.();
      if (k < 1) flightRaf.current = requestAnimationFrame(step);
    };
    flightRaf.current = requestAnimationFrame(step);
  }, []);

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      stopRotate();
      if (id) {
        const n = nodeById.get(id);
        if (n) focusNode(n);
      } else {
        scheduleRotate();
      }
    },
    [nodeById, focusNode, stopRotate, scheduleRotate],
  );

  const reshuffle = useCallback(() => {
    const fg = fgRef.current;
    if (!fg) return;
    for (const n of masterNodes) {
      const m = n as GraphNode & {
        fx?: number;
        fy?: number;
        fz?: number;
        vx?: number;
        vy?: number;
        vz?: number;
      };
      m.fx = undefined;
      m.fy = undefined;
      m.fz = undefined;
      m.vx = (Math.random() - 0.5) * 40;
      m.vy = (Math.random() - 0.5) * 40;
      m.vz = (Math.random() - 0.5) * 40;
    }
    fg.d3ReheatSimulation?.();
  }, [masterNodes]);

  // Clear selection if its category gets filtered out.
  useEffect(() => {
    if (selectedId) {
      const n = nodeById.get(selectedId);
      if (n && !activeCategories.has(n.category)) setSelectedId(null);
    }
  }, [activeCategories, selectedId, nodeById]);

  // ── Graph engine + OrbitControls setup ────────────────────────────────
  useEffect(() => {
    let tries = 0;
    let cleanup: (() => void) | undefined;
    const setup = () => {
      const fg = fgRef.current;
      const controls = fg?.controls?.();
      if (!fg || !controls) {
        if (tries++ < 60) requestAnimationFrame(setup);
        return;
      }
      try {
        fg.d3Force("charge")?.strength(-170);
        fg.d3Force("link")?.distance(46);
        fg.d3AlphaTarget?.(0.008);
      } catch {}
      try {
        // Upright, intuitive orbit (no roll/tumble) → drag matches the mouse.
        controls.enableDamping = true;
        controls.dampingFactor = 0.14;
        controls.rotateSpeed = 0.85;
        controls.zoomSpeed = 0.9;
        controls.enablePan = false;
        controls.minDistance = 60;
        controls.maxDistance = 780;
        controls.autoRotateSpeed = 0.35;
      } catch {}
      // Node-drag (DragControls) toggles OrbitControls.enabled mid-gesture, which
      // desyncs its pointer bookkeeping and makes onPointerUp read `.x` off an
      // undefined pointer. Wrap the handler so that benign desync can't crash.
      try {
        const dom = controls.domElement as HTMLElement;
        const orig = controls._onPointerUp as (e: PointerEvent) => void;
        if (dom && typeof orig === "function") {
          const safe = (e: PointerEvent) => {
            try {
              orig(e);
            } catch {
              /* benign OrbitControls pointer desync, ignore */
            }
          };
          dom.removeEventListener("pointercancel", orig as EventListener);
          dom.addEventListener("pointercancel", safe as EventListener);
          controls._onPointerUp = safe;
        }
      } catch {}
      const onStart = () => stopRotate();
      const onEnd = () => {
        if (!selRef.current) scheduleRotate();
      };
      controls.addEventListener("start", onStart);
      controls.addEventListener("end", onEnd);
      scheduleRotate();

      cleanup = () => {
        controls.removeEventListener("start", onStart);
        controls.removeEventListener("end", onEnd);
        if (idleTimer.current) clearTimeout(idleTimer.current);
        cancelAnimationFrame(flightRaf.current);
      };
    };
    setup();
    return () => cleanup?.();
  }, [stopRotate, scheduleRotate]);

  // ── Load three once (for bloom, starfield and node meshes) ────────────
  useEffect(() => {
    let cancelled = false;
    import("three").then((THREE) => {
      if (cancelled) return;
      threeRef.current = THREE;
      setThreeReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Enable link particles once the graph has had time to lay out.
  useEffect(() => {
    const t = window.setTimeout(() => setParticlesOn(true), 800);
    return () => clearTimeout(t);
  }, []);

  // ── Subtle bloom for the "neural" glow (graceful if unavailable) ──────
  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    const addBloom = async () => {
      const fg = fgRef.current;
      const composer = fg?.postProcessingComposer?.();
      if (!composer) {
        if (tries++ < 60) requestAnimationFrame(addBloom);
        return;
      }
      try {
        const [{ UnrealBloomPass }, THREE] = await Promise.all([
          import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
          import("three"),
        ]);
        if (cancelled) return;
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          0.5, // strength, calmer, so connected nodes don't blow out
          0.65, // radius
          0.3, // threshold, only near-white (selected/backlight) really blooms
        );
        composer.addPass(bloom);
      } catch {
        /* no bloom, scene still looks correct */
      }
    };
    addBloom();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Ambient particle field (depth + "space" feel) ─────────────────────
  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    let raf = 0;
    let dispose: (() => void) | undefined;
    const addStars = async () => {
      const fg = fgRef.current;
      const scene = fg?.scene?.();
      if (!scene) {
        if (tries++ < 60) requestAnimationFrame(addStars);
        return;
      }
      const THREE = await import("three");
      if (cancelled) return;
      const COUNT = 380;
      const positions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        const t = i / COUNT;
        const theta = t * Math.PI * 2 * 97.13;
        const phi = Math.acos(1 - 2 * ((i * 0.61803398875) % 1));
        const radius = 380 + ((i * 137) % 1100);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 1.4,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
      const stars = new THREE.Points(geom, mat);
      scene.add(stars);
      const drift = () => {
        stars.rotation.y += 0.0001;
        stars.rotation.x += 0.00004;
        raf = requestAnimationFrame(drift);
      };
      drift();
      dispose = () => {
        cancelAnimationFrame(raf);
        scene.remove(stars);
        geom.dispose();
        mat.dispose();
      };
    };
    addStars();
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  // ── Billboard + orbit the hotspot inside the triangle (edge light travels) ─
  useEffect(() => {
    if (!selectedId) return;
    let raf = 0;
    let t = 0;
    let pulse = 0;
    let flick = 0;
    const loop = () => {
      const b = orbitRef.current;
      const cam = fgRef.current?.camera?.();
      if (b) {
        if (cam) b.group.quaternion.copy(cam.quaternion);
        t += 0.0075; // ~14s orbit
        pulse += 0.021;
        flick += 0.017;
        b.hotspot.position.set(
          Math.cos(t) * b.orbitR,
          b.cy + Math.sin(t) * b.orbitR,
          0,
        );
        (b.hotspot.material as import("three").SpriteMaterial).opacity =
          0.48 + 0.12 * Math.sin(pulse);
        (b.rim.material as import("three").SpriteMaterial).opacity =
          0.4 + 0.08 * Math.sin(flick);
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      orbitRef.current = null;
    };
  }, [selectedId, threeReady]);

  // ── Responsive dimensions ─────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setDim({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── ⌘K / Escape ───────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        if (selRef.current) select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  // ── Cursor feedback on hover ──────────────────────────────────────────
  useEffect(() => {
    document.body.style.cursor = hoverId ? "pointer" : "default";
    return () => {
      document.body.style.cursor = "default";
    };
  }, [hoverId]);

  // ── Memoized visual accessors (recompute only on selection/hover) ─────
  const nodeColor = useCallback(
    (node: object) => {
      const n = node as GraphNode;
      if (!selectedId) {
        if (n.id === hoverId) return toneFor("hover");
        if (n.id === "vercel-platform") return toneFor("root");
        return toneFor("normal");
      }
      if (n.id === selectedId) return toneFor("selected");
      if (adjacency.get(selectedId)?.has(n.id)) return toneFor("neighbor");
      return toneFor("dimmed");
    },
    [selectedId, hoverId, adjacency],
  );

  const nodeVal = useCallback(
    (node: object) => {
      const n = node as GraphNode;
      let r = sizeFor(n);
      if (n.id === selectedId || n.id === hoverId) r *= 1.16;
      return r * r * r; // radius → nodeVal (radius = cbrt(val) with nodeRelSize=1)
    },
    [selectedId, hoverId],
  );

  const nodeLabel = useCallback((node: object) => {
    const n = node as GraphNode;
    // Plain floating text, no chip/background (that wrapper is reset in CSS).
    return `<span style="font-family:var(--font-geist-mono),ui-monospace,monospace;font-size:12px;letter-spacing:0.03em;color:#ffffff;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,0.95),0 0 10px rgba(0,0,0,0.7)">${n.name}</span>`;
  }, []);

  // Selected node becomes an opaque black triangle (occludes the links behind
  // it) with a luminous edge and a small light orbiting behind it.
  const nodeThreeObject = useCallback(
    (node: object) => {
      const n = node as GraphNode;
      const THREE = threeRef.current;
      if (!THREE) return undefined;
      if (n.id !== selectedId) {
        // Non-selected: on mobile add a subtle always-on name label (extends the
        // default sphere); on desktop keep the plain sphere (hover shows names).
        if (!isMobile) return undefined;
        let entry = labelTexRef.current.get(n.name);
        if (!entry) {
          entry = makeLabelTexture(THREE, n.name);
          labelTexRef.current.set(n.name, entry);
        }
        const spr = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: entry.tex,
            transparent: true,
            depthWrite: false,
            depthTest: false,
            opacity: 0.9,
          }),
        );
        const hgt = 5.5;
        spr.scale.set(hgt * entry.aspect, hgt, 1);
        spr.position.set(0, sizeFor(n) + hgt * 0.85, 0);
        spr.renderOrder = 5;
        return spr;
      }
      if (!hotspotTexRef.current) hotspotTexRef.current = makeHotspotTexture(THREE);
      if (!rimTexRef.current) rimTexRef.current = makeSoftRimTexture(THREE);
      const base = sizeFor(n);
      const R = base * 2.5;

      const shape = new THREE.Shape();
      shape.moveTo(0, R);
      shape.lineTo(R * 0.9, -R * 0.58);
      shape.lineTo(-R * 0.9, -R * 0.58);
      shape.closePath();
      const geo = new THREE.ShapeGeometry(shape);

      // (1) baseline rim, blurred white triangle, aligned to the body
      const rim = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: rimTexRef.current,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
        }),
      );
      rim.scale.set(base * 7, base * 7, 1);
      rim.renderOrder = 18;

      // (2) orbiting hotspot, its core rides INSIDE the silhouette
      const hotspot = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: hotspotTexRef.current,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
        }),
      );
      hotspot.scale.set(base * 4.3, base * 4.3, 1);
      hotspot.renderOrder = 19;

      // (3) black body, eclipses the hotspot core; only edge-bleed escapes
      const body = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          depthTest: false,
        }),
      );
      body.renderOrder = 20;

      const group = new THREE.Group();
      group.add(rim);
      group.add(hotspot);
      group.add(body);
      // orbit inside the triangle: radius < inradius (~1.3*base), around centroid
      orbitRef.current = { hotspot, rim, group, orbitR: base * 0.6, cy: -base * 0.13 };
      return group;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedId, threeReady, isMobile],
  );

  const linkColor = useCallback(
    (link: object) => {
      const l = link as GraphLink;
      if (!selectedId) return linkTone("normal").color;
      const s = endpointId(l.source);
      const t = endpointId(l.target);
      return s === selectedId || t === selectedId
        ? linkTone("active").color
        : linkTone("dimmed").color;
    },
    [selectedId],
  );

  const linkWidth = useCallback(
    (link: object) => {
      const l = link as GraphLink;
      if (!selectedId) return linkTone("normal").width;
      const s = endpointId(l.source);
      const t = endpointId(l.target);
      return s === selectedId || t === selectedId
        ? linkTone("active").width
        : linkTone("dimmed").width;
    },
    [selectedId],
  );

  const linkParticles = useCallback(
    (link: object) => {
      if (!particlesOn) return 0;
      const l = link as GraphLink;
      if (!selectedId) return 2;
      const s = endpointId(l.source);
      const t = endpointId(l.target);
      return s === selectedId || t === selectedId ? 4 : 0;
    },
    [selectedId, particlesOn],
  );

  const linkParticleColor = useCallback(
    (link: object) => {
      const l = link as GraphLink;
      if (!selectedId) return "rgba(255,255,255,0.5)";
      const s = endpointId(l.source);
      const t = endpointId(l.target);
      return s === selectedId || t === selectedId
        ? "rgba(255,255,255,0.85)"
        : "rgba(255,255,255,0)";
    },
    [selectedId],
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden bg-background"
    >
      {/* dot-grid sits behind the transparent WebGL canvas */}
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />

      {dim.w > 0 && (
        <ForceGraph3D
          ref={fgRef}
          width={dim.w}
          height={dim.h}
          graphData={graphData}
          backgroundColor="rgba(0,0,0,0)"
          showNavInfo={false}
          enableNodeDrag={true}
          controlType="orbit"
          cooldownTicks={Infinity}
          d3VelocityDecay={0.6}
          nodeRelSize={1}
          nodeResolution={16}
          nodeOpacity={1}
          nodeColor={nodeColor}
          nodeVal={nodeVal}
          nodeLabel={nodeLabel}
          nodeThreeObject={nodeThreeObject as never}
          nodeThreeObjectExtend={
            ((node: object) =>
              (node as GraphNode).id !== selectedId) as never
          }
          linkOpacity={1}
          linkColor={linkColor}
          linkWidth={linkWidth}
          linkDirectionalParticles={linkParticles}
          linkDirectionalParticleColor={linkParticleColor}
          linkDirectionalParticleWidth={0.8}
          linkDirectionalParticleSpeed={0.0014}
          warmupTicks={60}
          onNodeClick={(node: object) => select((node as GraphNode).id)}
          onNodeHover={(node: object | null) =>
            setHoverId(node ? (node as GraphNode).id : null)
          }
          onBackgroundClick={() => select(null)}
        />
      )}

      {/* ── Overlay UI (discreet, never competes with the graph) ── */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {/* Header wordmark */}
        <header className="absolute left-5 top-5 select-none">
          <h1 className="text-[18px] font-semibold leading-none tracking-tight text-[var(--fg)]">
            Constellation
          </h1>
          <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
            the vercel ecosystem
          </p>
        </header>

        {/* Search trigger */}
        <button
          onClick={() => setSearchOpen(true)}
          className="pointer-events-auto absolute right-5 top-5 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--panel-blur)] px-3 py-1.5 backdrop-blur-md transition-colors duration-150 hover:border-[var(--border-strong)]"
        >
          <span className="text-[13px] text-[var(--fg-secondary)]">Search</span>
          <kbd className="font-mono text-[10px] text-[var(--fg-muted)]">⌘K</kbd>
        </button>

        {/* Category filter, toggle button opens/closes the menu */}
        <div className="absolute bottom-5 left-5 flex flex-col items-start gap-2">
          <div
            className={[
              "origin-bottom-left rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--panel-blur)] p-2 backdrop-blur-md transition-[opacity,transform] duration-200 ease-[var(--ease)]",
              filterOpen
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none translate-y-2 opacity-0",
            ].join(" ")}
          >
            <CategoryFilter
              active={activeCategories}
              counts={counts}
              onToggle={(cat) =>
                setActiveCategories((prev) => {
                  const next = new Set(prev);
                  if (next.has(cat)) next.delete(cat);
                  else next.add(cat);
                  return next;
                })
              }
            />
          </div>

          <button
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
            aria-label="Toggle categories"
            title="Categories"
            className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--panel-blur)] text-[var(--fg-secondary)] backdrop-blur-md transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
          >
            {/* Same geometry as the favicon so it reads optically centred; the
                Vercel mark doubles as the open/close arrow (flips when open). */}
            <svg
              viewBox="0 0 64 64"
              width="17"
              height="17"
              fill="currentColor"
              className={[
                "block transition-transform duration-200",
                filterOpen ? "rotate-180" : "",
              ].join(" ")}
              aria-hidden
            >
              <path d="M32 21 L48 47 H16 L32 21 Z" />
            </svg>
          </button>
        </div>

        {/* Reshuffle, subtle, bottom-right */}
        <button
          onClick={reshuffle}
          title="Reshuffle layout"
          aria-label="Reshuffle layout"
          className="pointer-events-auto absolute bottom-5 right-5 grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--panel-blur)] text-[var(--fg-muted)] backdrop-blur-md transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
        >
          <span className="text-[14px] leading-none">↻</span>
        </button>
      </div>

      <SearchBar
        open={searchOpen}
        nodes={masterNodes}
        onClose={() => setSearchOpen(false)}
        onPick={(id) => select(id)}
      />

      <InfoPanel
        node={selectedNode}
        neighbors={neighbors}
        onClose={() => select(null)}
        onSelectNeighbor={(id) => select(id)}
      />
    </div>
  );
}
