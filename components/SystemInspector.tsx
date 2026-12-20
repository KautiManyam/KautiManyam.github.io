"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";

// Featured System Inspector: an on-page architecture view with packets flowing between
// components, and a two-state toggle that animates the measured latency change.
// Every number shown here is a reported measurement from the project write-ups.

type FlowNode = { name: string; tag: string; note: string };
type Mode = { label: string; values: number[]; context: string; speed: number; packets: number; off?: number[]; warn?: number[]; hit?: number };
type Scale = { min: number; max: number; ticks: [number, string][]; x: string; format: (v: number) => string };
type Stat = { label: string; value: number; sub: string; format: (v: number) => string };
export type InspectorSystem = {
  key: string; tab: string; index: number; title: string; summary: string;
  nodes: FlowNode[]; modes: [Mode, Mode]; scale?: Scale; stats?: [Stat, Stat];
};

const ms = (v: number) => v < 100 ? `${v.toFixed(1)} ms` : `${Math.round(v).toLocaleString("en-US")} ms`;
const sec = (v: number) => `${v < 1 ? v.toFixed(1) : v < 10 ? v.toFixed(1) : Math.round(v)} s`;
const hrs = (v: number) => `${v.toFixed(1).replace(/\.0$/, "")} h`;
const flat = (v: number) => Array(8).fill(v) as number[];

export const inspectorSystems: InspectorSystem[] = [
  {
    key: "matching", tab: "Matching Engine", index: 3, title: "Price-Time Matching Engine",
    summary: "A lock-free single-producer, single-consumer ring buffer keeps TCP ingestion off the matching thread.",
    nodes: [
      { name: "TCP ingestion", tag: "PRODUCER", note: "Orders arrive over TCP on the ingestion thread, which only parses and enqueues." },
      { name: "SPSC ring buffer", tag: "LOCK-FREE", note: "A lock-free single-producer, single-consumer ring buffer hands orders across threads without locks." },
      { name: "Matching thread", tag: "CONSUMER", note: "The matching thread drains the buffer and owns the order book exclusively." },
      { name: "Price-time book", tag: "C++ · MATCH", note: "Orders fill by best price, then arrival time. 40+ concurrency tests run under ThreadSanitizer." },
    ],
    modes: [
      { label: "Single order", values: [], context: "p99 latency through the matching path", speed: 1.7, packets: 1 },
      { label: "Burst load", values: [], context: "Sustained throughput at 8.3 µs p99", speed: .55, packets: 4 },
    ],
    stats: [
      { label: "p99 latency", value: 8.3, sub: "99th-percentile latency, as reported", format: v => `${v.toFixed(1)} µs` },
      { label: "Throughput", value: 185, sub: "Orders per second, sustained", format: v => `${Math.round(v)}K+ /s` },
    ],
  },
  {
    key: "snowflake", tab: "Snowflake Agent", index: 0, title: "Snowflake Query Agent",
    summary: "Plain-English questions become governed, read-only SQL. Only authorized results are cached.",
    nodes: [
      { name: "Prompt", tag: "INPUT", note: "A plain-English question enters the FastAPI service." },
      { name: "LangGraph", tag: "WORKFLOW", note: "Retrieve schema, draft SQL with an LLM, then validate it in plain Python: SELECT-only, one statement, table allowlist." },
      { name: "Redis cache", tag: "AUTHORIZED", note: "A repeat question returns an already-authorized result straight from Redis." },
      { name: "Snowflake", tag: "SQL ENGINE", note: "On a cache miss, validated read-only SQL runs on Snowflake and the result is summarized." },
    ],
    modes: [
      { label: "Cold path", values: flat(2257), context: "Every query drafts SQL and runs on Snowflake", speed: 1.9, packets: 1 },
      { label: "Cached", values: [2257, ...Array(7).fill(19.9)], context: "Repeat queries served from Redis · 99.1% lower", speed: .8, packets: 2, off: [3], hit: 2 },
    ],
    scale: { min: 8, max: 6000, ticks: [[10, "10 ms"], [100, "100 ms"], [1000, "1 s"]], x: "Repeat queries", format: ms },
  },
  {
    key: "roots", tab: "Roots Translation", index: 1, title: "Roots Speech Translation",
    summary: "Streaming Telugu–English speech translation built at HackGT 13.",
    nodes: [
      { name: "Speech audio", tag: "CAPTURE", note: "Spoken audio is captured in chunks during the conversation." },
      { name: "WebSockets", tag: "STREAM", note: "Audio streams to the Python backend over WebSockets." },
      { name: "Translation pool", tag: "3 WORKERS · MPS", note: "Three workers run IndicTrans2 on the Mac GPU (PyTorch, MPS)." },
      { name: "Voice + playback", tag: "IN ORDER", note: "ElevenLabs synthesizes the translation and playback stays in sentence order." },
    ],
    modes: [
      { label: "Uncapped GPU cache", values: Array.from({ length: 8 }, (_, i) => .5 * 20 ** (i / 7)), context: "MLX GPU cache grew to ~2 GB; latency reached 10 s", speed: 2.4, packets: 1, warn: [2] },
      { label: "Capped at 256 MB", values: flat(.5), context: "Post-sentence latency restored on an M4 Mac", speed: .9, packets: 2 },
    ],
    scale: { min: .3, max: 16, ticks: [[.5, "0.5 s"], [2, "2 s"], [10, "10 s"]], x: "Sentences in a session", format: sec },
  },
  {
    key: "nfl", tab: "NFL Pipeline", index: 2, title: "NFL DraftKings Data Pipeline",
    summary: "Kafka ingestion and PySpark feature pipelines over 17.9M DraftKings entries.",
    nodes: [
      { name: "DraftKings data", tag: "16 WEEKS", note: "17.9M contest entries across 16 NFL weeks." },
      { name: "Kafka", tag: "INGEST", note: "Kafka ingests each slate's entries." },
      { name: "PySpark ETL", tag: "DISTRIBUTED", note: "Distributed ETL and feature extraction run across the cluster." },
      { name: "Player scoring", tag: "700+ / SLATE", note: "Scores and risk metrics for 700+ players per slate." },
    ],
    modes: [
      { label: "Before", values: flat(5), context: "About 5 hours per weekly slate", speed: 2.4, packets: 1 },
      { label: "Distributed", values: flat(1), context: "About 1 hour per slate · 80% faster", speed: .8, packets: 3 },
    ],
    scale: { min: .6, max: 8, ticks: [[1, "1 h"], [2, "2 h"], [5, "5 h"]], x: "Weekly slates", format: hrs },
  },
];

const W = 360, H = 150, PL = 46, PR = 12, PT = 14, PB = 24;
const ease = (t: number) => 1 - (1 - t) ** 3;

function chartGeometry(scale: Scale, values: number[]) {
  const lo = Math.log10(scale.min), hi = Math.log10(scale.max);
  const y = (v: number) => PT + (1 - (Math.log10(v) - lo) / (hi - lo)) * (H - PT - PB);
  const x = (i: number) => PL + (i / (values.length - 1)) * (W - PL - PR);
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const area = `${line} L${(W - PR).toFixed(1)} ${H - PB} L${PL} ${H - PB} Z`;
  return { pts, line, area, y };
}

function LatencyChart({ system, mode }: { system: InspectorSystem; mode: number }) {
  const scale = system.scale!;
  const svg = useRef<SVGSVGElement>(null);
  const readout = useRef<HTMLElement>(null);
  const current = useRef<{ key: string; values: number[] } | null>(null);

  useEffect(() => {
    const target = system.modes[mode].values;
    const from = current.current?.key === system.key ? current.current.values : target;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now(), DUR = 900;
    let frame = 0;
    function draw(values: number[]) {
      const g = chartGeometry(scale, values);
      const el = svg.current;
      if (!el) return;
      el.querySelector(".lc-line")!.setAttribute("d", g.line);
      el.querySelector(".lc-area")!.setAttribute("d", g.area);
      el.querySelectorAll(".lc-pt").forEach((c, i) => { c.setAttribute("cx", g.pts[i][0].toFixed(1)); c.setAttribute("cy", g.pts[i][1].toFixed(1)); });
      const lastPt = g.pts[g.pts.length - 1];
      el.querySelector(".lc-head")!.setAttribute("transform", `translate(${lastPt[0].toFixed(1)} ${lastPt[1].toFixed(1)})`);
      if (readout.current) readout.current.textContent = scale.format(values[values.length - 1]);
      current.current = { key: system.key, values };
    }
    function step(now: number) {
      const t = reduce ? 1 : Math.min(1, (now - start) / DUR);
      const k = ease(t);
      draw(target.map((v, i) => 10 ** (Math.log10(from[i]) + (Math.log10(v) - Math.log10(from[i])) * k)));
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [system, mode, scale]);

  const initial = chartGeometry(scale, system.modes[mode].values);
  return <div className="si-chart">
    <div className="si-readout"><span>{system.modes[mode].label}</span><strong ref={readout}>{scale.format(system.modes[mode].values.at(-1)!)}</strong></div>
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="lc" role="img" aria-label={`${system.title}: ${system.modes[0].label} ${scale.format(system.modes[0].values.at(-1)!)}, ${system.modes[1].label} ${scale.format(system.modes[1].values.at(-1)!)}`}>
      <defs>
        <linearGradient id="lc-stroke" x1="0" x2="1"><stop offset="0" stopColor="#06B6D4"/><stop offset="1" stopColor="#A855F7"/></linearGradient>
        <linearGradient id="lc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#06B6D4" stopOpacity=".22"/><stop offset="1" stopColor="#06B6D4" stopOpacity="0"/></linearGradient>
      </defs>
      {scale.ticks.map(([v, label]) => <g key={label} className="lc-grid">
        <line x1={PL} x2={W - PR} y1={initial.y(v)} y2={initial.y(v)}/>
        <text x={PL - 8} y={initial.y(v) + 3}>{label}</text>
      </g>)}
      <line className="lc-axis" x1={PL} x2={W - PR} y1={H - PB} y2={H - PB}/>
      <text className="lc-x" x={W - PR} y={H - 7}>{scale.x} →</text>
      <path className="lc-area" d={initial.area} fill="url(#lc-fill)"/>
      <path className="lc-line" d={initial.line}/>
      {initial.pts.map(([px, py], i) => <circle key={i} className="lc-pt" cx={px} cy={py} r="2.2"/>)}
      <g className="lc-head"><circle r="8" className="lc-head-glow"/><circle r="3.2" className="lc-head-dot"/></g>
    </svg>
  </div>;
}

function StatChart({ system, mode }: { system: InspectorSystem; mode: number }) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    function step(now: number) {
      const k = reduce ? 1 : ease(Math.min(1, (now - start) / 1100));
      system.stats!.forEach((s, i) => { const el = refs.current[i]; if (el) el.textContent = s.format(s.value * (i === mode ? k : 1)); });
      if (k < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [system, mode]);
  return <div className="si-chart si-stats">
    {system.stats!.map((s, i) => <div key={s.label} className={i === mode ? "si-stat is-on" : "si-stat"}>
      <span>{s.label}</span>
      <strong ref={el => { refs.current[i] = el; }}>{s.format(s.value)}</strong>
      <i className="si-meter" aria-hidden="true"><b/></i>
      <p>{s.sub}</p>
    </div>)}
  </div>;
}

export function SystemInspector({ onInspect }: { onInspect: (index: number) => void }) {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState(0);
  const [node, setNode] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const auto = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const system = inspectorSystems[active];
  const m = system.modes[mode];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // When a system comes into view, play its before → after change once.
  useEffect(() => {
    if (!seen) return;
    if (auto.current) clearTimeout(auto.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode(1); return; }
    setMode(0);
    auto.current = setTimeout(() => setMode(1), 1100);
    return () => { if (auto.current) clearTimeout(auto.current); };
  }, [active, seen]);

  function choose(i: number) { setActive(i); setNode(null); }
  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    event.preventDefault();
    const next = (active + dir + inspectorSystems.length) % inspectorSystems.length;
    choose(next);
    tabs.current[next]?.focus();
  }
  function pickMode(i: number) { if (auto.current) clearTimeout(auto.current); setMode(i); }

  return <section ref={root} className="si reveal" aria-label="Featured system inspector">
    <div className="si-head">
      <div className="si-kicker"><i/>System inspector</div>
      <div className="si-tabs" role="tablist" aria-label="Featured systems" onKeyDown={onTabKey}>
        {inspectorSystems.map((s, i) => <button key={s.key} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`si-tab-${s.key}`}
          aria-selected={i === active} aria-controls="si-panel" tabIndex={i === active ? 0 : -1} onClick={() => choose(i)}>
          <span>0{i + 1}</span>{s.tab}
        </button>)}
      </div>
    </div>

    <div id="si-panel" role="tabpanel" aria-labelledby={`si-tab-${system.key}`} className="si-body" key={system.key}>
      <div className="si-flow" style={{ "--dur": `${m.speed}s` } as CSSProperties}>
        {system.nodes.map((n, i) => {
          const off = m.off?.includes(i);
          const linkOff = m.off?.includes(i + 1);
          return <div className="si-step" key={n.name}>
            <button type="button" className={`si-node${off ? " is-off" : ""}${m.warn?.includes(i) ? " is-warn" : ""}${node === i ? " is-selected" : ""}`}
              onMouseEnter={() => setNode(i)} onFocus={() => setNode(i)} onClick={() => setNode(i)} aria-pressed={node === i}>
              <small>{n.tag}</small><span>{n.name}</span>
              {m.hit === i && <em className="si-hit">HIT</em>}
              {off && <em className="si-skip">SKIPPED</em>}
            </button>
            {i < system.nodes.length - 1 && <span className={`si-link${linkOff ? " is-off" : ""}`} aria-hidden="true">
              {!linkOff && Array.from({ length: m.packets }, (_, k) => <i key={`${mode}-${k}`} style={{ animationDelay: `${(-k * m.speed) / m.packets - i * .18}s` }}/>)}
            </span>}
          </div>;
        })}
      </div>

      <div className="si-bottom">
        <div className="si-info">
          <h3>{system.title}</h3>
          <p className="si-note" aria-live="polite">{node === null ? system.summary : system.nodes[node].note}</p>
          <div className="si-toggle" role="group" aria-label="Compare states">
            {system.modes.map((mo, i) => <button key={mo.label} type="button" aria-pressed={mode === i} onClick={() => pickMode(i)}>{mo.label}</button>)}
          </div>
          <p className="si-context">{m.context}</p>
          <button type="button" className="inspect-link" onClick={() => onInspect(system.index)}>Full architecture <ArrowRight size={13}/></button>
        </div>
        {system.scale ? <LatencyChart system={system} mode={mode}/> : <StatChart system={system} mode={mode}/>}
      </div>
    </div>
  </section>;
}
