"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  baseX: number;
  baseY: number;
  color: string;
}

interface TextParticleProps {
  text: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  particleSize?: number;
  particleColor?: string;
  particleDensity?: number;
  className?: string;
}

/**
 * Text rendered as an interactive particle field, the particles scatter away
 * from the cursor and ease back. Adapted from the 21st.dev / shadcn
 * "text-particle" recipe, restyled for Constellation's monochrome tokens.
 */
export function TextParticle({
  text,
  fontSize = 30,
  fontFamily = "var(--font-geist-mono), ui-monospace, monospace",
  fontWeight = 600,
  particleSize = 1.15,
  particleColor = "#ffffff",
  particleDensity = 4,
  className = "",
}: TextParticleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const mouseRef = useRef<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });
  const animationRef = useRef<number | null>(null);
  const dpr = useRef(1);

  // Build the particle set from the rasterized text.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const build = () => {
      dpr.current = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width = w * dpr.current;
      canvas.height = h * dpr.current;
      ctx.setTransform(dpr.current, 0, 0, dpr.current, 0, 0);

      ctx.clearRect(0, 0, w, h);
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 2, h / 2);

      const img = ctx.getImageData(0, 0, w * dpr.current, h * dpr.current);
      const next: Particle[] = [];
      const step = particleDensity * dpr.current;
      for (let y = 0; y < img.height; y += step) {
        for (let x = 0; x < img.width; x += step) {
          const alpha = img.data[(y * img.width + x) * 4 + 3];
          if (alpha > 128) {
            const px = x / dpr.current;
            const py = y / dpr.current;
            next.push({
              x: px,
              y: py,
              baseX: px,
              baseY: py,
              size: particleSize,
              color: particleColor,
            });
          }
        }
      }
      ctx.clearRect(0, 0, w, h);
      setParticles(next);
    };

    build();
    window.addEventListener("resize", build);
    return () => window.removeEventListener("resize", build);
  }, [text, fontSize, fontFamily, fontWeight, particleSize, particleColor, particleDensity]);

  // Animate.
  useEffect(() => {
    if (particles.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const animate = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      const { x: mx, y: my } = mouseRef.current;

      for (const p of particles) {
        if (!reduced && mx !== null && my !== null) {
          const dx = mx - p.x;
          const dy = my - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 60 && dist > 0) {
            const force = (60 - dist) / 60;
            p.x -= (dx / dist) * force * 4;
            p.y -= (dy / dist) * force * 4;
          }
        }
        p.x += (p.baseX - p.x) * 0.08;
        p.y += (p.baseY - p.y) * 0.08;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [particles]);

  const onMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const onLeave = () => {
    mouseRef.current = { x: null, y: null };
  };

  return (
    <canvas
      ref={canvasRef}
      className={className}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    />
  );
}
