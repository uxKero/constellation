"use client";

import { Dithering } from "@paper-design/shaders-react";
import { useEffect, useState } from "react";

/**
 * The 21st.dev "wave-1" dithering shader (paper-design), kept monochrome to fit
 * Constellation's Geist palette. `scale` is modulated so most waves stay small
 * and, every so often, a larger swell rolls through, not all of them.
 */
export default function DitheringWave() {
  const [scale, setScale] = useState(1.35);

  useEffect(() => {
    let t = 0;
    const id = window.setInterval(() => {
      t += 0.09;
      // pow() keeps it mostly calm, with occasional pronounced swells
      const swell = Math.pow(0.5 + 0.5 * Math.sin(t * 0.5), 6);
      setScale(1.3 + swell * 1.2);
    }, 90);
    return () => clearInterval(id);
  }, []);

  return (
    <Dithering
      shape="wave"
      type="8x8"
      colorBack="#0a0a0a"
      colorFront="#6b6b6b"
      pxSize={3}
      speed={0.5}
      scale={scale}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
