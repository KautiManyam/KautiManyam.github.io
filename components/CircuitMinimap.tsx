"use client";

import { useEffect, useRef, useState } from "react";
import { SECTORS, TRACK_PATH, TRACK_VIEWBOX, onScrollFrame, trackProgress } from "./track";

const VB = { w: 400, h: 220 };

// Floating minimap + telemetry HUD: scroll drives a dot around the circuit, and each
// sector node jumps to its section. Lap % and track coordinates update every frame.
export function CircuitMinimap() {
  const root = useRef<HTMLElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const xy = useRef<HTMLSpanElement>(null);
  const [nodes, setNodes] = useState<{ x: number; y: number }[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const path = el.querySelector<SVGPathElement>(".mm-base")!;
    const trail = el.querySelector<SVGPathElement>(".mm-trail")!;
    const dot = el.querySelector<SVGGElement>(".mm-dot")!;
    const length = path.getTotalLength();
    setNodes(SECTORS.map(s => { const p = path.getPointAtLength(s.at * length); return { x: p.x, y: p.y }; }));
    let last = -2;
    return onScrollFrame(() => {
      const { f, sector } = trackProgress();
      const pt = path.getPointAtLength(f * length);
      dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      trail.style.strokeDashoffset = String(1 - f);
      if (pct.current) pct.current.textContent = `${(f * 100).toFixed(1)}%`;
      if (xy.current) xy.current.textContent = `X${pt.x.toFixed(0).padStart(3, "0")} Y${pt.y.toFixed(0).padStart(3, "0")}`;
      el.dataset.top = String(scrollY < 120);
      if (sector !== last) { last = sector; setActive(sector); }
    });
  }, []);

  function go(id: string) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }

  const sector = active >= 0 ? SECTORS[active] : null;
  return <nav className="minimap" ref={root} aria-label="Section minimap">
    <div className="mm-hud" aria-hidden="true">
      <span className="mm-sec">{sector ? sector.short : "GRID"}</span>
      <strong>{sector ? sector.label : "Start"}</strong>
      <span className="mm-pct" ref={pct}>0.0%</span>
    </div>
    <div className="mm-map">
      <svg viewBox={TRACK_VIEWBOX} aria-hidden="true">
        <path d={TRACK_PATH} className="mm-base"/>
        <path d={TRACK_PATH} pathLength={1} className="mm-trail"/>
        <g className="mm-dot"><circle r="16" className="mm-glow"/><circle r="6.5" className="mm-core"/></g>
      </svg>
      {nodes.map((n, i) => <button type="button" key={SECTORS[i].id} className="mm-node" data-active={i === active} data-passed={i < active}
        style={{ left: `${(n.x / VB.w) * 100}%`, top: `${(n.y / VB.h) * 100}%` }}
        onClick={() => go(SECTORS[i].id)} aria-label={`Go to ${SECTORS[i].label}`}>
        <span className="mm-tip">0{i + 1} {SECTORS[i].label}</span>
      </button>)}
    </div>
    <div className="mm-coords" aria-hidden="true"><span>LAP</span><span ref={xy}>X080 Y204</span></div>
  </nav>;
}
