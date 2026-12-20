"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { radio } from "../app/profile";

const BARS = 28;

export function TeamRadio() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const visible = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; el.dataset.visible = String(e.isIntersecting); }, { threshold: .3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (visible.current && !document.hidden) setI(n => (n + 1) % radio.length); }, 6500);
    return () => clearInterval(t);
  }, [paused]);

  const go = (d: number) => { setPaused(true); setI(n => (n + d + radio.length) % radio.length); };
  const item = radio[i];

  return <section className="radio" ref={root} aria-label="Team radio: engineering principles" aria-roledescription="carousel"
    onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
    <div className="radio-head">
      <span className="radio-tag"><i/>TEAM RADIO</span>
      <span className="radio-route">KAUTI → PIT WALL</span>
      <span className="radio-count">{String(i + 1).padStart(2, "0")} / {String(radio.length).padStart(2, "0")}</span>
    </div>
    <div className="radio-body">
      <div className="radio-wave" aria-hidden="true" key={`w${i}`}>
        {Array.from({ length: BARS }, (_, b) => <i key={b} style={{ "--h": `${20 + ((b * 37 + i * 13) % 70)}%`, "--d": `${(b % 7) * 70}ms` } as React.CSSProperties}/>)}
      </div>
      <blockquote key={i} className="radio-quote" aria-live="polite">
        <p>“{item.quote}”</p>
        <footer>{item.context}</footer>
      </blockquote>
    </div>
    <div className="radio-controls">
      <button type="button" onClick={() => go(-1)} aria-label="Previous message"><ChevronLeft size={16}/></button>
      <div className="radio-dots">{radio.map((r, n) => <button type="button" key={r.quote} aria-label={`Message ${n + 1}`} aria-current={n === i} onClick={() => { setPaused(true); setI(n); }}/>)}</div>
      <button type="button" onClick={() => go(1)} aria-label="Next message"><ChevronRight size={16}/></button>
    </div>
  </section>;
}
