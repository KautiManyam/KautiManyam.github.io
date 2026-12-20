"use client";

import { useEffect, useRef } from "react";
import { TRACK_PATH, TRACK_VIEWBOX, onScrollFrame, trackProgress } from "./track";

// A faint circuit behind the page. The cyan-to-purple racing line draws one lap
// over the length of the page as the reader scrolls (updated in rAF, outside React).
export function CircuitBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lines = root.current?.querySelectorAll<SVGPathElement>(".cb-line");
    if (!lines) return;
    return onScrollFrame(() => {
      const p = .012 + .988 * trackProgress().f;
      lines.forEach(l => { l.style.strokeDashoffset = String(1 - p); });
    });
  }, []);
  return <div className="circuit-backdrop" ref={root} aria-hidden="true">
    <svg viewBox={TRACK_VIEWBOX} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="cb-grad" x1="40" y1="0" x2="370" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06B6D4"/>
          <stop offset="1" stopColor="#A855F7"/>
        </linearGradient>
      </defs>
      <path d={TRACK_PATH} className="cb-kerb"/>
      <path d={TRACK_PATH} className="cb-road"/>
      <path d="M80 196 V212" className="cb-start"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line cb-line-glow"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line"/>
    </svg>
  </div>;
}
