"use client";

import { Activity, ArrowUpRight, Layers3, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const scenarios = {
  orders: {
    title: "Order matching", baseline: 8.3, start: 13.8, unit: "µs", metric: "p99 latency",
    reference: "185K+ orders/s · 8.3 µs p99",
    steps: ["Receive order burst", "Match price-time priority", "Burst complete"],
  },
  cache: {
    title: "Query cache", baseline: 19.9, start: 2257, unit: "ms", metric: "cache hit",
    reference: "2,257 ms → 19.9 ms",
    steps: ["Receive repeat query", "Retrieve cached result", "Cache hit complete"],
  },
};
type Mode = keyof typeof scenarios;
const pointsCount = 48;

export function Arena() {
  const [mode, setMode] = useState<Mode>("orders");
  const [run, setRun] = useState(0);
  const [frame, setFrame] = useState(0);
  const [running, setRunning] = useState(false);
  const [samples, setSamples] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const scenario = scenarios[mode];

  useEffect(() => {
    if (!run) return;
    const spec = scenarios[mode];
    let i = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSamples([spec.baseline]); setFrame(pointsCount); setRunning(false);
      return;
    }
    timer.current = setInterval(() => {
      i++;
      const decay = Math.pow(1 - i / pointsCount, 4);
      const value = i === pointsCount ? spec.baseline :
        spec.baseline + (spec.start - spec.baseline) * decay * (1 + .12 * Math.sin(i * 1.8));
      setSamples(previous => [...previous, value]);
      setFrame(i);
      if (i === pointsCount) {
        if (timer.current) clearInterval(timer.current);
        setRunning(false);
      }
    }, 45);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [run, mode]);

  function deploy(next: Mode) {
    if (timer.current) clearInterval(timer.current);
    setMode(next); setSamples([]); setFrame(0); setRunning(true); setRun(value => value + 1);
  }

  const current = samples.at(-1) ?? (running ? scenario.start : scenario.baseline);
  // Log scaling keeps the cache's full latency range visible.
  const y = (value: number) => 105 - Math.log(value / scenario.baseline) / Math.log(scenario.start * 1.15 / scenario.baseline) * 87;
  const trace = samples.length > 1 ? samples.map((value, i) => `${(i / (pointsCount - 1)) * 470 + 10},${y(value)}`).join(" ") : "";
  const status = !run ? "Ready" : !running ? scenario.steps[2] : frame < 15 ? scenario.steps[0] : scenario.steps[1];

  return <div className="page-section">
    <div className="section-heading"><div><h2>Arena telemetry<span>.</span></h2><p>Try either system in a browser-based simulation.</p></div><span className="arena-label"><Activity size={15}/> Live sandbox</span></div>
    <div className="arena glass">
      <div className="arena-controls">
        <button className={`deploy ${mode === "orders" ? "chosen" : ""}`} onClick={() => deploy("orders")}><span className="deploy-icon"><Layers3 size={20}/></span><span><strong>Deploy Order Burst</strong><small>Price-time matching engine</small></span><ArrowUpRight size={17}/></button>
        <button className={`deploy ${mode === "cache" ? "chosen" : ""}`} onClick={() => deploy("cache")}><span className="deploy-icon"><Zap size={20}/></span><span><strong>Test Cache Hit</strong><small>Snowflake query agent</small></span><ArrowUpRight size={17}/></button>
        <p className="simulation-note">Illustrative telemetry anchored to reported project benchmarks. Runs locally in your browser.</p>
      </div>
      <div className="arena-monitor">
        <div className="monitor-top"><div><span className="metadata">{scenario.title} · Simulated {scenario.metric}</span><div className="latency">{current.toFixed(1)} <small>{scenario.unit}</small></div></div><span className={`run-state ${running ? "running" : ""}`}><i/>{status}</span></div>
        <svg className="sparkline" viewBox="0 0 490 120" role="img" aria-label={`Simulated ${scenario.title.toLowerCase()} latency chart`} preserveAspectRatio="none">
          <defs><linearGradient id="trace-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop stopColor="#c084fc" stopOpacity=".22"/><stop offset="1" stopColor="#c084fc" stopOpacity="0"/></linearGradient></defs>
          {[18,47,76,105].map(line => <line key={line} x1="10" x2="480" y1={line} y2={line} stroke="#ffffff10" strokeDasharray="4 5"/>)}
          {Array.from({length:8}, (_,i) => <line key={i} x1={10+i*67} x2={10+i*67} y1="8" y2="112" stroke="#ffffff08"/>)}
          <line x1="10" x2="480" y1="105" y2="105" stroke="#c084fc55" strokeDasharray="4 4"/>
          {trace && <><polygon points={`10,112 ${trace} ${(samples.length-1)/(pointsCount-1)*470+10},112`} fill="url(#trace-fill)"/><polyline points={trace} fill="none" stroke="#d5a6ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/><circle cx={(samples.length-1)/(pointsCount-1)*470+10} cy={y(current)} r="3" fill="#e1bdff"/></>}
        </svg>
        <div className="monitor-bottom"><span>Reported benchmark</span><strong>{scenario.reference}</strong></div>
        <span className="sr-only" role="status">{running ? "Simulation running" : run ? `Simulation complete: ${scenario.baseline} ${scenario.unit}.` : "Ready to run a simulation."}</span>
      </div>
    </div>
  </div>;
}
