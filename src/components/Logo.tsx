/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Premium, minimalist intellectual platform logo representing the "Compass of Ideas" or "Lighthouse of Reflection":
 * Combines an open geometric book base, interconnected thinking nodes, and a guiding lighthouse beacon at the center.
 */
export default function Logo({ className = '', size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-500 ease-in-out hover:scale-[1.03] ${className}`}
    >
      <defs>
        {/* Metallic Bronze/Gold gradients for a premium editorial dark aesthetic */}
        <linearGradient id="logo-copper-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fca5a5" /> {/* light rose */}
          <stop offset="40%" stopColor="#f97316" /> {/* warm orange */}
          <stop offset="100%" stopColor="#b45309" /> {/* amber-700 */}
        </linearGradient>
        <linearGradient id="logo-gold-glow" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#fef3c7" /> {/* amber-100 */}
          <stop offset="50%" stopColor="#fbbf24" /> {/* amber-400 */}
          <stop offset="100%" stopColor="#d97706" /> {/* amber-600 */}
        </linearGradient>
        <radialGradient id="beacon-glow" cx="50%" cy="40%" r="40%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Beacon Light Glow Aura */}
      <circle cx="50%" cy="40%" r="32" fill="url(#beacon-glow)" />

      {/* Background Outer Circle Layer with precise dash patterns resembling a navigational compass or orbit */}
      <circle
        cx="50"
        cy="50"
        r="44"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.2"
        strokeDasharray="4 6"
        className="text-stone-300 dark:text-stone-600 animate-[spin_120s_linear_infinite]"
      />

      {/* The Compass Lines (Cardinal Cross-section) */}
      <line x1="50" y1="2" x2="50" y2="98" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.1" className="text-stone-300 dark:text-stone-600" />
      <line x1="2" y1="50" x2="98" y2="50" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.1" className="text-stone-300 dark:text-stone-600" />

      {/* Outer Pentagonal / Geometric Thinking Rings */}
      <polygon
        points="50,14 83,38 70,78 30,78 17,38"
        stroke="url(#logo-copper-grad)"
        strokeWidth="1.5"
        strokeOpacity="0.3"
        fill="transparent"
      />

      {/* Interconnected Neural Nodes - Circle Layers */}
      {/* Node 1: Left Exploration node */}
      <circle cx="21" cy="42" r="3.5" fill="url(#logo-copper-grad)" className="animate-pulse" />
      <line x1="21" y1="42" x2="35" y2="40" stroke="url(#logo-copper-grad)" strokeWidth="1.5" strokeOpacity="0.8" />
      
      {/* Node 2: Right Insight node */}
      <circle cx="79" cy="42" r="3.5" fill="url(#logo-copper-grad)" className="delay-300 animate-pulse" />
      <line x1="79" y1="42" x2="65" y2="40" stroke="url(#logo-copper-grad)" strokeWidth="1.5" strokeOpacity="0.8" />

      {/* Node 3: Deep Reflection bottom node */}
      <ellipse cx="50" cy="80" r="3.5" stroke="url(#logo-copper-grad)" strokeWidth="1.5" fill="#12110f" />
      <line x1="50" y1="80" x2="50" y2="60" stroke="url(#logo-copper-grad)" strokeWidth="1.5" strokeOpacity="0.8" />

      {/* The Central Arch: An Open Book combined with a Rising Flame / Lighthouse column */}
      {/* Left page arch */}
      <path
        d="M50,60 C40,58 28,62 25,66 L25,38 C28,34 40,30 50,34"
        stroke="url(#logo-gold-glow)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Right page arch */}
      <path
        d="M50,60 C60,58 72,62 75,66 L75,38 C72,34 60,30 50,34"
        stroke="url(#logo-gold-glow)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Central Pillar of Light/Lighthouse Cylinder */}
      <line x1="50" y1="34" x2="50" y2="60" stroke="#fbbf24" strokeWidth="1.5" />

      {/* The Guiding Star Node - Radiant focal cell atop the lighthouse */}
      <path
        d="M50,18 L52,24 L58,25 L52,26 L50,32 L48,26 L42,25 L48,24 Z"
        fill="url(#logo-gold-glow)"
        className="animate-pulse"
      />

      {/* Tiny shimmering micro-nodes inside */}
      <circle cx="35" cy="40" r="1.5" fill="#fef08a" />
      <circle cx="65" cy="40" r="1.5" fill="#fef08a" />
      <circle cx="50" cy="60" r="2" fill="#fbbf24" />
    </svg>
  );
}
