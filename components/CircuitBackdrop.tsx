"use client";

import { useEffect, useRef, useState } from "react";
import { SECTORS, TRACK_PATH, TRACK_VIEWBOX, onScrollFrame, trackProgress } from "./track";

type Mark = { x: number; y: number; lx: number; ly: number; angle: number };

// Sector stretches of the lap: [start, end) as path fractions.
const SPANS = SECTORS.map((s, i) => [s.at, i + 1 < SECTORS.length ? SECTORS[i + 1].at : 1 + SECTORS[0].at] as const);

// Finds the corners of the circuit from its geometry: local peaks of heading change.
function findApexes(path: SVGPathElement): Mark[] {
  const length = path.getTotalLength();
  const N = 640, W = 4;
  const pts = Array.from({ length: N }, (_, i) => path.getPointAtLength((i / N) * length));
  const heading = (i: number) => {
    const a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N];
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  const turn = pts.map((_, i) => {
    let d = heading((i + W) % N) - heading((i - W + N) % N);
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d;
  });
  const marks: Mark[] = [];
  for (let i = 0; i < N; i++) {
    const k = Math.abs(turn[i]);
    if (k < .2) continue;
    let peak = true;
    for (let j = -14; j <= 14 && peak; j++) if (j && Math.abs(turn[(i + j + N) % N]) > k) peak = false;
    if (!peak) continue;
    const th = heading(i), side = Math.sign(turn[i]);
    const nx = -Math.sin(th) * side, ny = Math.cos(th) * side;
    marks.push({ x: pts[i].x + nx * 9, y: pts[i].y + ny * 9, lx: pts[i].x + nx * 15, ly: pts[i].y + ny * 15, angle: th });
  }
  return marks;
}

// Shaded circuit behind the page. The racing line draws along the lap as the reader
// scrolls and the active sector lights up; geometry updates run in rAF, outside React.
export function CircuitBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const [apexes, setApexes] = useState<Mark[]>([]);
  const [labels, setLabels] = useState<{ x: number; y: number }[]>([]);
  const [ticks, setTicks] = useState<Mark[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ref = el.querySelector<SVGPathElement>(".cb-road")!;
    const lines = el.querySelectorAll<SVGPathElement>(".cb-line");
    const head = el.querySelector<SVGGElement>(".cb-head")!;
    const length = ref.getTotalLength();
    const at = (f: number) => ref.getPointAtLength((((f % 1) + 1) % 1) * length);

    setApexes(findApexes(ref));
    setLabels(SPANS.map(([a, b]) => { const p = at((a + b) / 2); return { x: p.x, y: p.y }; }));
    setTicks(SECTORS.map(s => {
      const p = at(s.at), q = at(s.at + .002);
      return { x: p.x, y: p.y, lx: 0, ly: 0, angle: Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI };
    }));

    let last = -2;
    return onScrollFrame(() => {
      const { f, sector } = trackProgress();
      const p = .012 + .988 * f;
      lines.forEach(l => { l.style.strokeDashoffset = String(1 - p); });
      const pt = at(p);
      head.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      if (sector !== last) { last = sector; el.dataset.sector = String(sector); }
    });
  }, []);

  return <div className="circuit-backdrop" ref={root} aria-hidden="true" data-sector="-1">
    <svg viewBox={TRACK_VIEWBOX} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="cb-grad" x1="40" y1="0" x2="370" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06B6D4"/>
          <stop offset="1" stopColor="#A855F7"/>
        </linearGradient>
        <radialGradient id="cb-head-glow">
          <stop offset="0" stopColor="#06B6D4" stopOpacity=".6"/>
          <stop offset="1" stopColor="#06B6D4" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-depth" cx="50%" cy="50%" r="55%">
          <stop offset="0" stopColor="#0f1a22" stopOpacity=".9"/>
          <stop offset="1" stopColor="#0f1a22" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="205" cy="110" rx="230" ry="140" fill="url(#cb-depth)"/>
      <path d={TRACK_PATH} className="cb-runoff"/>
      <path d={TRACK_PATH} className="cb-kerb"/>
      <path d={TRACK_PATH} className="cb-road"/>
      <path d={TRACK_PATH} className="cb-center"/>
      {SPANS.map(([a, b], i) => <path key={i} d={TRACK_PATH} pathLength={1} className={`cb-sector cb-sector-${i}`}
        style={{ strokeDasharray: `${b - a} ${1 - (b - a)}`, strokeDashoffset: -a }}/>)}
      <path d="M80 196 V212" className="cb-start"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line cb-line-glow"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line"/>
      {ticks.map((t, i) => <path key={i} d="M0 -8 V8" className={`cb-tick cb-tick-${i}`} transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.angle.toFixed(1)})`}/>)}
      {apexes.map((m, i) => <g key={i} className="cb-apex">
        <circle cx={m.x} cy={m.y} r=".9"/>
        <text x={m.lx} y={m.ly}>T{i + 1}</text>
      </g>)}
      {labels.map((l, i) => <text key={i} x={l.x} y={l.y + (l.y > 110 ? 20 : -14)} className={`cb-label cb-label-${i}`}>
        {SECTORS[i].short} · {i < 3 ? `0${i + 1} ` : ""}{SECTORS[i].label.toUpperCase()}
      </text>)}
      <g className="cb-head"><circle r="7" fill="url(#cb-head-glow)"/><circle r="1.5" className="cb-dot"/></g>
    </svg>
  </div>;
}
