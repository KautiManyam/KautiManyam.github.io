"use client";

import { useState } from "react";
import { ArrowRight, AudioLines, Database, GitBranch, Layers3, Network, Terminal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NodeInfo = { name: string; label: string; description: string; icon: LucideIcon };
const snowNodes: NodeInfo[] = [
  { name: "Prompt", label: "INPUT", description: "A plain-English question enters the query service.", icon: Terminal },
  { name: "LangGraph", label: "WORKFLOW", description: "Retrieve schema, draft SQL and enforce the table allowlist in code before execution.", icon: GitBranch },
  { name: "Redis cache", label: "AUTHORIZED RESULTS", description: "A repeat query can return an already authorized result from Redis.", icon: Layers3 },
  { name: "Snowflake", label: "SQL ENGINE", description: "On a cache miss, validated read-only SQL runs against Snowflake.", icon: Database },
];
const orderNodes: NodeInfo[] = [
  { name: "TCP ingestion", label: "RECEIVE", description: "Receive incoming stock orders over TCP.", icon: Network },
  { name: "Ring buffer", label: "LOCK-FREE", description: "A lock-free ring buffer separates ingestion from the matching thread.", icon: Layers3 },
  { name: "Order book", label: "MATCH", description: "Match orders by price priority and then arrival time.", icon: GitBranch },
];
const rootsNodes: NodeInfo[] = [
  { name: "Audio chunk", label: "CAPTURE", description: "Capture chunks of spoken audio for translation.", icon: AudioLines },
  { name: "WebSockets", label: "TRANSPORT", description: "Stream audio to the Python backend for speech recognition and translation.", icon: Network },
  { name: "IndicTrans2", label: "M4 GPU", description: "Translate the recognized speech using IndicTrans2 on the Mac GPU.", icon: Layers3 },
  { name: "Streamed output", label: "VOICE", description: "Synthesize translated speech and return it to the conversation.", icon: AudioLines },
];

function Switch({ labels, mode, onChange }: { labels: readonly string[]; mode: number; onChange: (mode: number) => void }) {
  return <div className="segmented" role="group" aria-label="Architecture view">
    {labels.map((label, i) => <button type="button" key={label} aria-pressed={i === mode} onClick={() => onChange(i)}>{label}</button>)}
  </div>;
}
function Flow({ nodes, enabled, selected, onSelect }: { nodes: NodeInfo[]; enabled: number[]; selected: number | null; onSelect: (i: number) => void }) {
  return <div className="flow" style={{ "--nodes": nodes.length } as React.CSSProperties}>
    {nodes.map((node, i) => <div className="flow-step" key={node.name}>
      <button type="button" className={`flow-node ${enabled.includes(i) ? "path-active" : "path-muted"} ${selected === i ? "node-selected" : ""}`}
        onMouseEnter={() => onSelect(i)} onFocus={() => onSelect(i)} onClick={() => onSelect(i)}
        aria-pressed={selected === i} aria-label={`Inspect ${node.name}`}>
        <node.icon size={19} aria-hidden="true"/><span>{node.name}</span><small>{node.label}</small>
      </button>
      {i < nodes.length - 1 && <ArrowRight size={15} className={`connector ${enabled.includes(i + 1) ? "connector-active" : ""}`} aria-hidden="true"/>}
    </div>)}
  </div>;
}
function NodeNote({ children }: { children: React.ReactNode }) {
  return <div className="node-note"><span className="signal-dot"/><p>{children}</p></div>;
}
export function SnowflakeDiagram() {
  const [mode, setMode] = useState(1);
  const [node, setNode] = useState<number | null>(null);
  const cached = mode === 1;
  return <div className="diagram" aria-label="Snowflake architecture">
    <div className="diagram-head"><span className="diagram-label">Query execution</span><Switch labels={["Cold path", "Cached hit"]} mode={mode} onChange={m => {setMode(m);setNode(null)}}/></div>
    <Flow nodes={snowNodes} enabled={cached ? [0,1,2] : [0,1,2,3]} selected={node} onSelect={setNode}/>
    <div className="diagram-proof"><span>{cached ? "Cached response" : "Uncached query"}</span><strong>{cached ? "19.9 ms" : "2,257 ms"}</strong><span className="proof-context">{cached ? "99.1% lower repeat-query latency" : "Reported baseline"}</span></div>
    <NodeNote>{node === null ? (cached ? "Redis returns the authorized result directly. Snowflake execution is skipped on a cache hit." : "A cache miss proceeds through read-only SQL validation and Snowflake execution.") : snowNodes[node].description}</NodeNote>
  </div>;
}
export function OrderDiagram() {
  const [mode, setMode] = useState(0);
  const [node, setNode] = useState<number | null>(null);
  return <div className={`diagram ${mode ? "burst-mode" : ""}`} aria-label="Order matching architecture">
    <div className="diagram-head"><span className="diagram-label">Latency & throughput</span><Switch labels={["Execution path", "Burst load"]} mode={mode} onChange={m=>{setMode(m);setNode(null)}}/></div>
    <Flow nodes={orderNodes} enabled={[0,1,2]} selected={node} onSelect={setNode}/>
    <div className="percentiles" aria-label="Reported latency distribution">
      <div><span>p50</span><strong>—</strong><span className="unknown-bar" aria-hidden="true"/><small>Not reported</small></div>
      <div><span>p95</span><strong>—</strong><span className="unknown-bar" aria-hidden="true"/><small>Not reported</small></div>
      <div className="known"><span>p99</span><strong>8.3 µs</strong><span className="measured-bar" aria-hidden="true"/><small>Reported latency</small></div>
      <div className="known"><span>Throughput</span><strong>185K+</strong><span className="measured-bar" aria-hidden="true"/><small>orders/s</small></div>
    </div>
    <NodeNote>{node === null ? (mode ? "Inspect the burst execution path: the ring buffer decouples TCP ingestion from price-time matching under load." : "The producer and matching thread communicate through a lock-free queue. Select a node to inspect its role.") : orderNodes[node].description}</NodeNote>
  </div>;
}
export function RootsDiagram() {
  const [mode,setMode] = useState(0);
  const [node,setNode] = useState<number | null>(null);
  return <div className="diagram" aria-label="Streaming translation architecture">
    <div className="diagram-head"><span className="diagram-label">Speech pipeline</span><Switch labels={["Streaming", "Batch comparison"]} mode={mode} onChange={m=>{setMode(m);setNode(null)}}/></div>
    <Flow nodes={rootsNodes} enabled={mode === 0 ? [0,1,2,3] : [0,2,3]} selected={node} onSelect={setNode}/>
    <div className={`stream-visual ${mode ? "batch" : ""}`} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{height: `${12+(i*13%29)}px`,animationDelay:`${i*65}ms`}}/>)}</div>
    <div className="diagram-proof"><span>{mode ? "Batch comparison" : "Streaming path"}</span><strong>{mode ? "—" : "~0.5 s"}</strong><span className="proof-context">{mode ? "No measured batch baseline" : "Post-sentence latency · M4 Mac"}</span></div>
    <NodeNote>{node === null ? (mode ? "A batch workflow waits for accumulated audio before processing. This comparison illustrates the difference in execution models." : "Chunks stream through the backend while the pipeline handles speech recognition, translation and voice synthesis.") : rootsNodes[node].description}</NodeNote>
  </div>;
}
export function NFLDiagram() {
  const [mode,setMode] = useState(1);
  return <div className="diagram" aria-label="Data pipeline runtime comparison">
    <div className="diagram-head"><span className="diagram-label">Weekly processing</span><Switch labels={["Before · Batch", "After · Distributed"]} mode={mode} onChange={setMode}/></div>
    <div className="runtime-bars">
      <button className={mode === 0 ? "runtime selected" : "runtime"} onClick={()=>setMode(0)} aria-pressed={mode===0}><span>Batch processing</span><span className="bar-track"><i style={{width:"100%"}}/></span><strong>5 h</strong></button>
      <button className={mode === 1 ? "runtime selected" : "runtime"} onClick={()=>setMode(1)} aria-pressed={mode===1}><span>Kafka + PySpark</span><span className="bar-track"><i style={{width:"20%"}}/></span><strong>1 h</strong></button>
    </div>
    <div className="pipeline-inline"><Network size={15}/> Kafka <ArrowRight size={14}/> <Layers3 size={15}/> PySpark ETL <ArrowRight size={14}/> <Database size={15}/> Player scoring</div>
    <div className="diagram-proof"><span>{mode ? "Distributed runtime" : "Original runtime"}</span><strong>{mode ? "1 h" : "5 h"}</strong><span className="proof-context">{mode ? "80% reduction · 17.9M entries" : "Reported baseline"}</span></div>
    <NodeNote>{mode ? "Kafka ingestion and distributed PySpark feature extraction shorten the weekly processing cycle." : "The original weekly batch took about five hours per slate."}</NodeNote>
  </div>;
}

export function SimplePipeline({ label, steps }: { label: string; steps: string[] }) {
  const [selected, setSelected] = useState(0);
  return <div className="diagram simple-pipeline">
    <div className="diagram-head"><span className="diagram-label">{label}</span></div>
    <div className="flow" style={{"--nodes":steps.length} as React.CSSProperties}>
      {steps.map((step,i)=><div className="flow-step" key={step}><button className={`flow-node ${i===selected?"node-selected":"path-active"}`} aria-pressed={i===selected} onClick={()=>setSelected(i)} onFocus={()=>setSelected(i)}><span>{step}</span></button>{i<steps.length-1&&<ArrowRight size={15} className="connector connector-active"/>}</div>)}
    </div>
  </div>;
}
