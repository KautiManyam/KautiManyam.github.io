"use client";

import { useEffect, useRef, useState } from "react";
import { TRACK_PATH, TRACK_VIEWBOX, onScrollFrame, trackProgress } from "./track";

// Faint circuit behind the page on a carbon/telemetry-grid ground. The racing line
// draws one lap over the page as the reader scrolls, led by a glowing car marker;
// geometry updates run in rAF, outside React.
export function CircuitBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const [ticks, setTicks] = useState<{ x: number; y: number; a: number }[]>([]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const lines = el.querySelectorAll<SVGPathElement>(".cb-line");
    const road = el.querySelector<SVGPathElement>(".cb-road")!;
    const head = el.querySelector<SVGGElement>(".cb-head")!;
    const length = road.getTotalLength();
    // Small sector boundary ticks at one and two thirds of the lap.
    setTicks([1 / 3, 2 / 3].map(f => {
      const p = road.getPointAtLength(f * length), q = road.getPointAtLength(f * length + 1);
      return { x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI };
    }));
    return onScrollFrame(() => {
      const p = .012 + .988 * trackProgress().f;
      lines.forEach(l => { l.style.strokeDashoffset = String(1 - p); });
      const pt = road.getPointAtLength(p * length);
      head.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
    });
  }, []);
  return <div className="circuit-backdrop" ref={root} aria-hidden="true">
    <svg viewBox={TRACK_VIEWBOX} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="cb-grad" x1="40" y1="0" x2="370" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="stop-a"/>
          <stop offset="1" className="stop-b"/>
        </linearGradient>
        <radialGradient id="cb-glow"><stop offset="0" className="stop-a" stopOpacity=".7"/><stop offset="1" className="stop-a" stopOpacity="0"/></radialGradient>
        <pattern id="cb-chequer" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill="#fff"/><rect x="1" y="1" width="1" height="1" fill="#fff"/>
        </pattern>
      </defs>
      <path d={TRACK_PATH} className="cb-runoff"/>
      <path d={TRACK_PATH} className="cb-kerb"/>
      <path d={TRACK_PATH} className="cb-road"/>
      <path d={TRACK_PATH} className="cb-center"/>
      <rect x="78" y="197.3" width="4" height="13.4" fill="url(#cb-chequer)" className="cb-start"/>
      {ticks.map((t, i) => <path key={i} d="M0 -9 V9" className="cb-tick" transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.a.toFixed(1)})`}/>)}
      <path d={TRACK_PATH} pathLength={1} className="cb-line cb-line-glow"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line"/>
      <g className="cb-head"><circle r="8" fill="url(#cb-glow)"/><circle r="1.3" className="cb-dot"/></g>
    </svg>
  </div>;
}
