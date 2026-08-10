import React from 'react';

export default function HeroLogo({ className = "" }) {
  return (
    <svg 
      className={`w-full h-full ${className}`} 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="needleGrad" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="var(--accent-pressed)" />
          <stop offset="100%" stopColor="var(--accent)" />
        </linearGradient>
      </defs>

      {/* Hexagon Frame */}
      <g>
        <polygon 
          points="100,20 169.28,60 169.28,140 100,180 30.72,140 30.72,60" 
          stroke="var(--accent)" 
          strokeWidth="1.5" 
          fill="none"
          opacity="0.6"
        />
        <polygon 
          points="100,32 158.89,66 158.89,134 100,168 41.11,134 41.11,66" 
          stroke="var(--accent-pressed)" 
          strokeWidth="1" 
          strokeDasharray="6 4"
          fill="none"
          opacity="0.4"
        />
      </g>

      {/* Background Circuit Lines (Static) */}
      <g stroke="var(--accent-pressed)" strokeWidth="1" opacity="0.35" fill="none">
        <path d="M 100 100 L 125 75 L 155 75" />
        <path d="M 100 100 L 75 125 L 45 125" />
        <path d="M 100 100 L 140 115 L 140 145" />
        <path d="M 100 100 L 60 85 L 60 55" />
        <path d="M 100 100 L 100 55 L 125 30" />
        <path d="M 100 100 L 100 145 L 75 170" />
        
        {/* Extra web lines */}
        <path d="M 125 75 L 140 115" strokeDasharray="2 3" opacity="0.3" />
        <path d="M 75 125 L 60 85" strokeDasharray="2 3" opacity="0.3" />
        <path d="M 100 55 L 60 55" strokeDasharray="2 3" opacity="0.3" />
        <path d="M 100 145 L 140 145" strokeDasharray="2 3" opacity="0.3" />
      </g>

      {/* Circuit Dots (Animated) */}
      <g fill="var(--accent-hover)">
        <circle cx="155" cy="75" r="2.5" className="circuit-dot delay-100" />
        <circle cx="45" cy="125" r="2.5" className="circuit-dot delay-200" />
        <circle cx="140" cy="145" r="2.5" className="circuit-dot delay-300" />
        <circle cx="60" cy="55" r="2.5" className="circuit-dot delay-400" />
        <circle cx="125" cy="30" r="2.5" className="circuit-dot delay-500" />
        <circle cx="75" cy="170" r="2.5" className="circuit-dot delay-600" />
      </g>

      {/* Compass Needle (Animated rotate) */}
      <g className="compass-needle" style={{ transformOrigin: "100px 100px" }}>
        <path d="M 100 35 L 115 100 L 100 165 L 85 100 Z" fill="url(#needleGrad)" />
        {/* Inner detail (makes it look 3D/layered) */}
        <path d="M 100 35 L 115 100 L 100 100 Z" fill="#ffffff" opacity="0.25" />
        <path d="M 100 165 L 85 100 L 100 100 Z" fill="#ffffff" opacity="0.08" />
      </g>

      {/* Center Ring (Animated pulse) */}
      <circle cx="100" cy="100" r="14" stroke="var(--accent)" strokeWidth="1.5" fill="#0B1220" className="center-ring" style={{ transformOrigin: "100px 100px" }} />
      <circle cx="100" cy="100" r="4" fill="#ffffff" />
    </svg>
  );
}
