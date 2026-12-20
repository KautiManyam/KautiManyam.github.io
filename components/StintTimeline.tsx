"use client";

import { experience } from "../app/profile";

// F1-style stint chart: one lane per role, laid out on a shared month axis.
// Hovering a stint highlights its card below; clicking scrolls to it.
const AXIS_START = { y: 2025, m: 6 };
const AXIS_END = { y: 2027, m: 4 };
const month = (s: string) => { const [y, m] = s.split("-").map(Number); return (y - AXIS_START.y) * 12 + (m - AXIS_START.m); };
const SPAN = (AXIS_END.y - AXIS_START.y) * 12 + (AXIS_END.m - AXIS_START.m) + 1;
const TICKS = [["Jul ’25", "2025-07"], ["Jan ’26", "2026-01"], ["Jul ’26", "2026-07"], ["Jan ’27", "2027-01"]] as const;

export function StintTimeline({ roles, focused, onHover, onSelect }: {
  roles: { index: number; name: string }[];
  focused: number | null;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
}) {
  const lanes = [...roles].sort((a, b) => experience[a.index].start.localeCompare(experience[b.index].start));
  const current = focused === null ? null : experience[focused];
  return <div className="stints reveal" onMouseLeave={() => onHover(null)}>
    <div className="stints-head">
      <span className="stints-title">Stint chart</span>
      <span className="stints-legend"><i className="lg-swe"/>SWE <i className="lg-ml"/>ML</span>
    </div>
    <div className="stints-grid">
      <div className="stints-axis" aria-hidden="true">
        {TICKS.map(([label, at]) => <span key={label} style={{ left: `${(month(at) / SPAN) * 100}%` }}>{label}</span>)}
      </div>
      {lanes.map((role, lap) => {
        const job = experience[role.index];
        const start = month(job.start);
        const end = job.end ? month(job.end) + 1 : SPAN;
        const kind = job.tracks.includes("swe") && job.tracks.includes("ml") ? "both" : job.tracks[0];
        return <div className={`stint-lane${focused === role.index ? " is-focus" : ""}`} key={role.index}>
          <span className="stint-name"><em>L{lap + 1}</em><span>{role.name}</span></span>
          <span className="stint-track">
            {TICKS.map(([label, at]) => <i key={label} className="stint-grid" style={{ left: `${(month(at) / SPAN) * 100}%` }} aria-hidden="true"/>)}
            <button type="button" className={`stint-bar stint-${kind}${job.end ? "" : " is-ongoing"}`}
              style={{ left: `${(start / SPAN) * 100}%`, width: `${((end - start) / SPAN) * 100}%`, animationDelay: `${lap * 90}ms` }}
              onMouseEnter={() => onHover(role.index)} onFocus={() => onHover(role.index)} onBlur={() => onHover(null)}
              onClick={() => onSelect(role.index)} aria-label={`${role.name}, ${job.role}, ${job.date}. Jump to role.`}/>
          </span>
        </div>;
      })}
    </div>
    <p className="stints-read" aria-hidden="true">
      {current ? <><b>{current.company}</b><span>{current.role}</span><span>{current.date}</span></> : <span>Hover a stint to focus the role · click to jump</span>}
    </p>
  </div>;
}
