"use client";

import { useEffect, useRef } from "react";
import { TRACK_PATH, TRACK_VIEWBOX } from "./track";

// A low-opacity shaded circuit behind the page. The racing line draws along the
// track as the reader scrolls; geometry updates happen in rAF, outside React.
export function CircuitBackdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const line = el.querySelectorAll<SVGPathElement>(".cb-line");
    const ref = el.querySelector<SVGPathElement>(".cb-road")!;
    const head = el.querySelector<SVGGElement>(".cb-head")!;
    const length = ref.getTotalLength();
    let frame = 0;
    function render() {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      // Start with a short stub drawn so the line is visible on load.
      const p = .04 + .96 * Math.max(0, Math.min(1, scrollY / max));
      line.forEach(l => { l.style.strokeDashoffset = String(1 - p); });
      const pt = ref.getPointAtLength(p * length);
      head.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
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

  return <div className="circuit-backdrop" ref={root} aria-hidden="true">
    <svg viewBox={TRACK_VIEWBOX} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="cb-grad" x1="40" y1="0" x2="370" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06B6D4"/>
          <stop offset="1" stopColor="#A855F7"/>
        </linearGradient>
        <radialGradient id="cb-head-glow">
          <stop offset="0" stopColor="#06B6D4" stopOpacity=".55"/>
          <stop offset="1" stopColor="#06B6D4" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <path d={TRACK_PATH} className="cb-verge"/>
      <path d={TRACK_PATH} className="cb-road"/>
      <path d={TRACK_PATH} className="cb-center"/>
      <path d="M80 196 V212" className="cb-start"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line cb-line-glow"/>
      <path d={TRACK_PATH} pathLength={1} className="cb-line"/>
      <g className="cb-head"><circle r="6" fill="url(#cb-head-glow)"/><circle r="1.4" className="cb-dot"/></g>
    </svg>
  </div>;
}
