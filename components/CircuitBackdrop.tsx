"use client";

import { useEffect, useRef, useState } from "react";
import { TRACK_PATH, TRACK_VIEWBOX, onScrollFrame, trackProgress } from "./track";

const N = 320; // samples around the lap for the speed trace

// A virtual lap behind the page. As the reader scrolls, a top-down F1 car drives the
// circuit (racing line drawn behind it) past the grid, pit lane and DRS zone, and a
// broadcast-style speed trace follows the car. All geometry updates run in rAF.
export function CircuitBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<{ x: number; y: number; a: number; lx: number; ly: number }[]>([]);
  const [trace, setTrace] = useState("");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const lines = el.querySelectorAll<SVGPathElement>(".cb-line");
    const road = el.querySelector<SVGPathElement>(".cb-road")!;
    const car = el.querySelector<SVGGElement>(".cb-car")!;
    const dot = el.querySelector<SVGCircleElement>(".tr-dot")!;
    const speedEl = el.querySelector<HTMLElement>(".tr-speed")!;
    const length = road.getTotalLength();
    const at = (f: number) => road.getPointAtLength((((f % 1) + 1) % 1) * length);

    setMarks([1 / 3, 2 / 3].map(f => {
      const p = at(f), q = at(f + .002);
      const th = Math.atan2(q.y - p.y, q.x - p.x);
      return { x: p.x, y: p.y, a: th * 180 / Math.PI, lx: p.x - Math.sin(th) * 13, ly: p.y + Math.cos(th) * 13 + 1 };
    }));

    // Speed profile from the track's curvature: fast on straights, slow in corners.
    const pts = Array.from({ length: N }, (_, i) => at(i / N));
    const head = (i: number) => { const a = pts[(i - 2 + N) % N], b = pts[(i + 2) % N]; return Math.atan2(b.y - a.y, b.x - a.x); };
    const bend = pts.map((_, i) => { let d = head((i + 3) % N) - head((i - 3 + N) % N); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); });
    // Braking/acceleration zones: a car slows before a corner and builds speed after it.
    let speed = bend.map(b => 330 - Math.min(1, b / .7) * 240);
    for (let pass = 0; pass < 40; pass++) speed = speed.map((_, i) => (speed[(i - 1 + N) % N] + speed[i] * 2 + speed[(i + 1) % N]) / 4);
    setTrace(speed.map((v, i) => `${i ? "L" : "M"}${(i / (N - 1) * 300).toFixed(1)} ${(52 - (v - 60) / 280 * 48).toFixed(1)}`).join(" "));

    return onScrollFrame(() => {
      const p = .012 + .988 * trackProgress().f;
      lines.forEach(l => { l.style.strokeDashoffset = String(1 - p); });
      const pt = at(p), nx = at(p + .003);
      const angle = Math.atan2(nx.y - pt.y, nx.x - pt.x) * 180 / Math.PI;
      car.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${angle.toFixed(1)})`);
      const v = speed[Math.min(N - 1, Math.floor(p * N))];
      dot.setAttribute("cx", (p * 300).toFixed(1));
      dot.setAttribute("cy", (52 - (v - 60) / 280 * 48).toFixed(1));
      speedEl.textContent = String(Math.round(v));
    });
  }, []);

  return <div className="circuit-backdrop" ref={root} aria-hidden="true">
    <div className="cb-field">
    <svg viewBox={TRACK_VIEWBOX} preserveAspectRatio="xMidYMid meet" className="cb-map">
      <defs>
        <linearGradient id="cb-grad" x1="40" y1="0" x2="370" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="stop-a"/><stop offset="1" className="stop-b"/>
        </linearGradient>
        <radialGradient id="cb-glow"><stop offset="0" className="stop-a" stopOpacity=".65"/><stop offset="1" className="stop-a" stopOpacity="0"/></radialGradient>
        <pattern id="cb-chequer" width="1.6" height="1.6" patternUnits="userSpaceOnUse">
          <rect width=".8" height=".8" fill="#fff"/><rect x=".8" y=".8" width=".8" height=".8" fill="#fff"/>
        </pattern>
      </defs>
      <path d={TRACK_PATH} className="cb-runoff"/>
      <path d={TRACK_PATH} className="cb-kerb"/>
      <path d={TRACK_PATH} className="cb-road"/>
      <path d={TRACK_PATH} className="cb-center"/>

      {/* Pit lane alongside the main straight, with garage boxes */}
      <path d="M96 202 C104 191 110 189 120 189 H246 C256 189 262 191 270 202" className="cb-pit"/>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={126 + i * 11.5} y={182.4} width={8} height={4} className="cb-garage"/>)}
      <text x="183" y="179" className="cb-text">PIT LANE</text>

      {/* Starting grid (staggered boxes) behind the chequered start/finish line */}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${160 - i * 9} ${i % 2 ? 206.5 : 201.5} h-3.2 v-2.2 M${160 - i * 9} ${i % 2 ? 206.5 : 201.5} v-2.2`} className="cb-grid" transform={`translate(0 ${i % 2 ? 0 : 0})`}/>)}
      <rect x="166" y="197.3" width="3.2" height="13.4" fill="url(#cb-chequer)" className="cb-start"/>
      <text x="167.6" y="216.5" className="cb-text">START / FINISH</text>

      {/* DRS zone on the back straight */}
      <path d="M300 9.6 H176" className="cb-drs"/>
      <path d="M306 8 V20" className="cb-drs-line"/>
      <text x="238" y="28" className="cb-text cb-text-drs">DRS ZONE</text>

      {/* Sector boundaries */}
      {marks.map((m, i) => <g key={i}>
        <path d="M0 -8.5 V8.5" className="cb-tick" transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.a.toFixed(1)})`}/>
        <text x={m.lx.toFixed(1)} y={m.ly.toFixed(1)} className="cb-text cb-text-sector">S{i + 2}</text>
      </g>)}

      <path d={TRACK_PATH} pathLength={1} className="cb-line cb-line-glow"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line"/>

      {/* Top-down F1 car, nose pointing along +x */}
      <g className="cb-car">
        <circle r="9" fill="url(#cb-glow)"/>
        <rect x="-4.3" y="-1.6" width=".8" height="3.2" rx=".2" className="car-wing"/>
        <rect x="-3.4" y="-1.85" width="1.5" height=".8" rx=".25" className="car-tyre"/>
        <rect x="-3.4" y="1.05" width="1.5" height=".8" rx=".25" className="car-tyre"/>
        <rect x="1.7" y="-1.7" width="1.3" height=".7" rx=".25" className="car-tyre"/>
        <rect x="1.7" y="1" width="1.3" height=".7" rx=".25" className="car-tyre"/>
        <ellipse cx="-1.3" cy="0" rx="1.6" ry="1" className="car-body"/>
        <path d="M-3.5 -.5 L-.8 -.75 L.8 -.45 L3.6 -.22 L4.1 0 L3.6 .22 L.8 .45 L-.8 .75 L-3.5 .5 Z" className="car-body"/>
        <ellipse cx="-.2" cy="0" rx=".6" ry=".32" className="car-cockpit"/>
        <rect x="3.8" y="-1.65" width=".55" height="3.3" rx=".2" className="car-wing"/>
      </g>
    </svg>
    </div>

    {/* Broadcast-style speed trace for the car on the map */}
    <div className="trace">
      <div className="trace-head"><span>Speed</span><span><b className="tr-speed">0</b> km/h</span></div>
      <svg viewBox="0 0 300 56" preserveAspectRatio="none">
        <path d={trace} className="tr-line"/>
        <circle r="2.6" className="tr-dot"/>
      </svg>
    </div>
  </div>;
}
