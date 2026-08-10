/**
 * components/ui/RadarLogo.jsx
 * ---------------------------
 * Dönen radar SVG animasyonlu logo bileşeni.
 */

import React from "react";

export default function RadarLogo() {
  return (
    <div className="radar-logo-wrapper">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
        className="animate-[spin_10s_linear_infinite]"
      >
        {/* Outer circle */}
        <circle cx="20" cy="20" r="18" stroke="var(--accent)" strokeWidth="1.5" opacity="0.5" />
        {/* Mid circle */}
        <circle cx="20" cy="20" r="12" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
        {/* Inner circle */}
        <circle cx="20" cy="20" r="6" stroke="var(--accent)" strokeWidth="1" opacity="0.2" />
        {/* Ping ring */}
        <circle cx="20" cy="20" r="18" stroke="var(--accent-hover)" strokeWidth="1" opacity="0" className="radar-ping" />
        {/* Scan sector */}
        <path
          d="M20 20 L38 20 A18 18 0 0 0 20 2 Z"
          fill="url(#radarGrad)"
          opacity="0.4"
          className="radar-spin"
        />
        {/* Center dot */}
        <circle cx="20" cy="20" r="2" fill="var(--accent-hover)" />
        {/* Scan line */}
        <line
          x1="20" y1="20" x2="38" y2="20"
          stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round"
          className="radar-spin"
        />
        <defs>
          <radialGradient id="radarGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}
