"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// F1 start sequence: five lights illuminate one by one, then all go out together.
// The `intro` class on <html> (set by an inline script before paint) holds hero content
// back until lights out. Without JS, or with reduced motion, nothing is hidden.
// About 1.3 s in total: lights at 170 ms intervals, a short hold, then out.
const STEP = 170;
const HOLD = 300;

export function LightsOut() {
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<"idle" | "running" | "out">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const release = () => document.documentElement.classList.remove("intro");

  const run = useCallback((replay: boolean) => {
    clear();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { release(); setPhase("out"); return; }
    if (replay) document.documentElement.classList.add("intro", "intro-replay");
    setPhase("running");
    setLit(0);
    for (let i = 1; i <= 5; i++) timers.current.push(setTimeout(() => setLit(i), 60 + STEP * i));
    timers.current.push(setTimeout(() => {
      setLit(0);
      setPhase("out");
      release();
      try { sessionStorage.setItem("km-lights", "1"); } catch {}
      timers.current.push(setTimeout(() => document.documentElement.classList.remove("intro-replay"), 1200));
    }, 60 + STEP * 5 + HOLD));
  }, []);

  const skip = useCallback(() => {
    clear(); setLit(0); setPhase("out"); release();
    document.documentElement.classList.remove("intro-replay");
    try { sessionStorage.setItem("km-lights", "1"); } catch {}
  }, []);

  useEffect(() => {
    if (document.documentElement.classList.contains("intro")) run(false);
    else setPhase("out");
    return clear;
  }, [run]);

  // The nav's "00 Start" button replays the sequence from anywhere on the page.
  useEffect(() => {
    const onReplay = () => run(true);
    addEventListener("km:replay", onReplay);
    return () => removeEventListener("km:replay", onReplay);
  }, [run]);

  // Any key skips while the lights are showing.
  useEffect(() => {
    if (phase !== "running") return;
    const onKey = () => skip();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [phase, skip]);

  return <>
  <div className="lights-stage" onClick={skip} role="presentation">
    <div className="lights-rig">
      <div className="lights-row" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => <span key={i} className="light-pod"><i className={i < lit ? "on" : ""}/><i className={i < lit ? "on" : ""}/></span>)}
      </div>
      <button type="button" className="lights-skip" onClick={skip}>Click or press any key to skip</button>
    </div>
  </div>
  <button type="button" className={`gantry gantry-${phase}`} onClick={() => run(true)}
    aria-label="Replay the race start sequence" title="Replay start">
    {Array.from({ length: 5 }, (_, i) => <span key={i} className="gantry-pod" aria-hidden="true">
      <i className={i < lit ? "on" : ""}/><i className={i < lit ? "on" : ""}/>
    </span>)}
    <span className="gantry-label" aria-hidden="true">{phase === "running" ? (lit < 5 ? "STANDBY" : "HOLD") : "LIGHTS OUT"}</span>
  </button>
  </>;
}
