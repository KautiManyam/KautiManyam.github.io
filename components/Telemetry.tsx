"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import "./telemetry.css";

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

type Sample = { label: string; value: string; ratio: number; accent?: boolean; unknown?: boolean };

function Comparison({ title, samples, note }: { title: string; samples: Sample[]; note?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        element.dataset.revealed = "true";
        observer.disconnect();
      }
    }, { threshold: .15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div className="telemetry-comparison" ref={root} aria-label={title}>
    <p className="telemetry-caption">{title}</p>
    <div className="telemetry-rows">
      {samples.map(sample => <div className="telemetry-row" key={sample.label}>
        <span>{sample.label}</span>
        <span className={`telemetry-bar ${sample.unknown ? "telemetry-unknown" : ""}`} aria-hidden="true">
          {!sample.unknown && <i className={sample.accent ? "telemetry-accent" : ""} style={{ "--bar-ratio": sample.ratio } as CSSProperties}/>}
        </span>
        <strong>{sample.value}</strong>
      </div>)}
    </div>
    {note && <p className="telemetry-note">{note}</p>}
  </div>;
}

function SnowflakeTelemetry() {
  const [cached,setCached] = useState(true);
  return <div className="telemetry-mini snowflake-mini">
    <div className="telemetry-mini-head">
      <p className="telemetry-caption">Query latency</p>
      <div className="telemetry-switch" role="group" aria-label="Query execution mode">
        <button type="button" aria-pressed={!cached} onClick={() => setCached(false)} aria-label="Cold path">Cold</button>
        <button type="button" aria-pressed={cached} onClick={() => setCached(true)} aria-label="Cached hit">Cached</button>
      </div>
    </div>
    <div className="telemetry-cache-value" aria-live="polite">
      <strong>{cached ? "19.9 ms" : "2,257 ms"}</strong><span>{cached ? "99.1% lower" : "Cold baseline"}</span>
    </div>
    <div className="telemetry-cache-track" aria-hidden="true">
      <i style={{ transform: `scaleX(${cached ? 19.9/2257 : 1})` }}/>
    </div>
    <div className="telemetry-scale" aria-hidden="true"><span>0</span><span>2,257 ms</span></div>
  </div>;
}

function tracePath(time: number, strength: number) {
  const count = 80;
  return Array.from({ length: count }, (_, i) => {
    const x = i / (count - 1);
    const carrier = Math.sin(i * .72 + time * .045) * 1.8 + Math.sin(i * 2.1 - time * .018) * 1.1;
    const pulse = Math.exp(-Math.pow((x - .4 - Math.sin(time * .004) * .12) / .075, 2));
    const second = Math.exp(-Math.pow((x - .67) / .10, 2));
    const amplitude = clamp(strength);
    const y = 37 + carrier - 23 * pulse * amplitude + 8 * second * amplitude;
    return `${i === 0 ? "M" : "L"}${(x*300).toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");
}

function MatchingTelemetry() {
  const line = useRef<SVGPathElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const visible = useRef(true);
  const [running,setRunning] = useState(false);

  function stop() {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => {
    const element = widget.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      visible.current = entries.some(entry => entry.isIntersecting);
      if (!visible.current) {
        stop();
        setRunning(false);
      }
    }, { threshold: .1 });
    observer.observe(element);
    function visibility() {
      if (document.hidden) {
        stop();
        setRunning(false);
      }
    }
    document.addEventListener("visibilitychange", visibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  function burst() {
    stop();
    if (document.hidden || !visible.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      line.current?.setAttribute("d", tracePath(100, .85));
      setRunning(false);
      return;
    }
    setRunning(true);
    const start = performance.now();
    const duration = 1400;
    function tick(now: number) {
      const elapsed = now - start;
      const t = clamp(elapsed / duration);
      const strength = Math.sin(Math.PI * Math.pow(t, .65));
      line.current?.setAttribute("d", tracePath(elapsed, strength));
      if (t < 1 && visible.current && !document.hidden) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = 0;
        setRunning(false);
      }
    }
    frame.current = requestAnimationFrame(tick);
  }

  function hover(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && !frame.current) burst();
  }

  return <div className="telemetry-mini matching-mini" ref={widget} onPointerEnter={hover}>
    <div className="telemetry-mini-head">
      <p className="telemetry-caption">Illustrative load trace</p>
      <button type="button" className="telemetry-trigger" onClick={burst}>Simulate burst</button>
    </div>
    <svg className="telemetry-scope" viewBox="0 0 300 57" preserveAspectRatio="none" role="img" aria-label="Illustrative response to a simulated order burst; no live market data">
      {[12,24,36,48].map(y => <path key={y} className="scope-grid" d={`M0 ${y} H300`}/>)}
      {[50,100,150,200,250].map(x => <path key={x} className="scope-grid" d={`M${x} 0 V57`}/>)}
      <path className="scope-reference" d="M0 36 H300"/>
      <path ref={line} className="scope-trace" d={tracePath(0,0)}/>
    </svg>
    <div className="telemetry-scale"><span>Measured p99: 8.3 µs</span><span aria-live="polite">{running ? "SIMULATING" : "ILLUSTRATIVE"}</span></div>
  </div>;
}

export function ProjectTelemetry({ index }: { index: number }) {
  function preserveCard(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
  }
  switch (index) {
    case 0: return <div className="project-telemetry" onClick={preserveCard}><SnowflakeTelemetry/></div>;
    case 3: return <div className="project-telemetry" onClick={preserveCard}><MatchingTelemetry/></div>;
    case 1: return <div className="project-telemetry"><Comparison title="Post-sentence latency" samples={[
      { label:"Streaming", value:"~0.5 s", ratio:.5, accent:true },
      { label:"Batch", value:"Not measured", ratio:0, unknown:true },
    ]} note="1-second reference scale · M4 Mac"/></div>;
    case 2: return <div className="project-telemetry"><Comparison title="Weekly processing" samples={[
      { label:"Before", value:"5 h", ratio:1 },
      { label:"After", value:"1 h", ratio:.2, accent:true },
    ]} note="80% runtime reduction"/></div>;
    case 4: return <div className="project-telemetry"><Comparison title="Search relevance · nDCG@10" samples={[
      { label:"Baseline", value:"0.52", ratio:.52 },
      { label:"Rank fusion", value:"0.68", ratio:.68, accent:true },
    ]}/></div>;
    case 5: return <div className="project-telemetry"><Comparison title="RMSE · normalized comparison" samples={[
      { label:"Seasonal", value:"100%", ratio:1 },
      { label:"Best result", value:"8%", ratio:.08, accent:true },
    ]} note="Up to 92% lower RMSE"/></div>;
    default: return null;
  }
}
