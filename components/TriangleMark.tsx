/**
 * Constellation's brand mark, styled after Vercel's "dark glow" hero: a solid
 * black triangle whose luminous edges glow, with a soft halo behind it and a
 * bead of light travelling around the perimeter. Pure SVG/CSS.
 */
export default function TriangleMark({
  size = 150,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const d = "M100 34 L176 158 L24 158 Z";
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <defs>
        {/* soft ambient halo behind the mark */}
        <radialGradient id="tri-halo" cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        {/* black body with a hint of dimension */}
        <linearGradient id="tri-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141414" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
        {/* luminous edge: bright at the apex, dimmer at the base */}
        <linearGradient id="tri-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.35)" />
        </linearGradient>
        <filter id="tri-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="tri-blur-soft" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* ambient glow */}
      <ellipse cx="100" cy="112" rx="96" ry="96" fill="url(#tri-halo)" />

      {/* black body with a crisp luminous edge */}
      <path
        d={d}
        fill="url(#tri-body)"
        stroke="url(#tri-edge)"
        strokeWidth="1.75"
        strokeLinejoin="miter"
        strokeMiterlimit="10"
      />

      {/* travelling light, leading spark */}
      <path
        className="tri-spark"
        d={d}
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        strokeDasharray="12 88"
        filter="url(#tri-blur)"
      />
      {/* trailing, dimmer spark */}
      <path
        className="tri-spark-2"
        d={d}
        fill="none"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        strokeDasharray="5 95"
      />
    </svg>
  );
}
