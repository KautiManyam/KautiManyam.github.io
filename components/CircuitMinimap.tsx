"use client";

import { useEffect, useRef, useState } from "react";
import { TRACK_PATH, TRACK_VIEWBOX } from "./track";

const sectors = [
  { id: "projects", label: "Projects", at: .14 },
  { id: "experience", label: "Experience", at: .4 },
  { id: "skills", label: "Stack", at: .66 },
  { id: "contact", label: "Contact", at: .88 },
] as const;
const VB = { w: 400, h: 220 };

// Floating minimap: scroll position drives a dot along the circuit. Each sector node
// sits on the path; the dot reaches a node as its section reaches the top of the view.
export function CircuitMinimap() {
  const root = useRef<HTMLElement>(null);
  const [nodes, setNodes] = useState<{ x: number; y: number }[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const path = el.querySelector<SVGPathElement>(".mm-base")!;
    const trail = el.querySelector<SVGPathElement>(".mm-trail")!;
    const dot = el.querySelector<SVGGElement>(".mm-dot")!;
    const length = path.getTotalLength();
    setNodes(sectors.map(s => { const p = path.getPointAtLength(s.at * length); return { x: p.x, y: p.y }; }));
    let frame = 0;
    let last = -2;

    function render() {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const y = scrollY;
      // Piecewise-linear map from scroll offset to path fraction, through each node.
      const stops: [number, number][] = [[0, 0]];
      sectors.forEach(s => {
        const sec = document.getElementById(s.id);
        const top = sec ? Math.min(max, sec.getBoundingClientRect().top + y - 100) : max;
        stops.push([Math.max(top, stops[stops.length - 1][0]), s.at]);
      });
      stops.push([max, 1]);
      let f = 1;
      let current = -1;
      for (let i = 1; i < stops.length; i++) {
        const [y0, f0] = stops[i - 1], [y1, f1] = stops[i];
        if (y <= y1) { f = y1 > y0 ? f0 + (f1 - f0) * (y - y0) / (y1 - y0) : f1; break; }
      }
      sectors.forEach((_, i) => { if (f >= sectors[i].at - .001) current = i; });
      const pt = path.getPointAtLength(Math.min(1, f) * length);
      dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      trail.style.strokeDashoffset = String(1 - f);
      el!.dataset.top = String(y < 120);
      if (current !== last) { last = current; setActive(current); }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function go(id: string) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }

  return <nav className="minimap" ref={root} aria-label="Section minimap">
    <div className="mm-map">
      <svg viewBox={TRACK_VIEWBOX} aria-hidden="true">
        <path d={TRACK_PATH} className="mm-base"/>
        <path d={TRACK_PATH} pathLength={1} className="mm-trail"/>
        <g className="mm-dot"><circle r="16" className="mm-glow"/><circle r="6.5" className="mm-core"/></g>
      </svg>
      {nodes.map((n, i) => <button type="button" key={sectors[i].id} className="mm-node" data-active={i === active} data-passed={i < active}
        style={{ left: `${(n.x / VB.w) * 100}%`, top: `${(n.y / VB.h) * 100}%` }}
        onClick={() => go(sectors[i].id)} aria-label={`Go to ${sectors[i].label}`}>
        <span className="mm-tip">0{i + 1} {sectors[i].label}</span>
      </button>)}
    </div>
    <div className="mm-read" aria-hidden="true">
      <span>{active >= 0 ? `0${active + 1}` : "00"}</span>
      <strong>{active >= 0 ? sectors[active].label : "Start"}</strong>
    </div>
  </nav>;
}
