"use client";

import { useEffect, useRef } from "react";
import { SECTOR_STARTS, TRACK_PATH, TRACK_VIEWBOX } from "./track";

const sectors = [
  { id: "top", name: "Overview" },
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
] as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));

// Scroll position is mapped onto one lap of the circuit: each page sector covers
// its matching track sector, so the car crosses a sector line as a section begins.
export function LapHud() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const path = el.querySelector<SVGPathElement>(".hud-track-base")!;
    const progress = el.querySelector<SVGPathElement>(".hud-track-progress")!;
    const car = el.querySelector<SVGCircleElement>(".hud-car")!;
    const label = el.querySelector<HTMLElement>(".hud-sector")!;
    const pct = el.querySelector<HTMLElement>(".hud-pct")!;
    const fills = Array.from(el.querySelectorAll<HTMLElement>(".hud-split i"));
    const splits = Array.from(el.querySelectorAll<HTMLElement>(".hud-split"));
    const length = path.getTotalLength();
    let frame = 0;

    function render() {
      frame = 0;
      const vh = innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const y = scrollY;
      const starts = sectors.map((s, i) => {
        if (i === 0) return 0;
        const node = document.getElementById(s.id);
        return node ? Math.min(max, node.getBoundingClientRect().top + y - vh * .35) : max;
      });
      let active = 0;
      starts.forEach((s, i) => { if (i > 0 && y >= s) active = i; });
      const local = sectors.map((_, i) => {
        const end = i === 2 ? max : starts[i + 1];
        return end > starts[i] ? clamp((y - starts[i]) / (end - starts[i])) : Number(y >= end);
      });
      const trackEnd = [SECTOR_STARTS[1], SECTOR_STARTS[2], 1];
      const lap = SECTOR_STARTS[active] + (trackEnd[active] - SECTOR_STARTS[active]) * local[active];
      const p = path.getPointAtLength(lap * length);
      car.setAttribute("cx", p.x.toFixed(1));
      car.setAttribute("cy", p.y.toFixed(1));
      progress.style.strokeDashoffset = String(1 - lap);
      fills.forEach((f, i) => { f.style.transform = `scaleX(${local[i]})`; });
      splits.forEach((s, i) => { s.dataset.state = i < active ? "done" : i === active ? "live" : "idle"; });
      const done = y >= max - 2;
      label.textContent = done ? "Lap complete" : `S${active + 1} · ${sectors[active].name}`;
      pct.textContent = `${Math.round(clamp(y / max) * 100)}%`;
      el!.dataset.top = String(y < 40);
      el!.style.setProperty("--lap", String(clamp(y / max)));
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

  return <aside className="lap-hud" ref={root} aria-label="Page progress">
    <div className="hud-mobile-bar" aria-hidden="true"><span/></div>
    <div className="hud-card">
      <svg className="hud-map" viewBox={TRACK_VIEWBOX} aria-hidden="true">
        <path d={TRACK_PATH} className="hud-track-base"/>
        <path d={TRACK_PATH} pathLength={1} className="hud-track-progress"/>
        <circle className="hud-car" r="9" cx="80" cy="204"/>
      </svg>
      <div className="hud-read">
        <div className="hud-row"><span className="hud-lap">LAP 1/1</span><span className="hud-pct">0%</span></div>
        <span className="hud-sector">S1 · Overview</span>
        <div className="hud-splits">
          {sectors.map((s, i) => <a key={s.id} href={`#${s.id}`} className="hud-split" data-state={i === 0 ? "live" : "idle"} aria-label={`Jump to sector ${i + 1}, ${s.name}`}>
            <i/>
          </a>)}
        </div>
      </div>
    </div>
  </aside>;
}
