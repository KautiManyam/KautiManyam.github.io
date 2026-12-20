"use client";

import { useEffect, useState } from "react";
import { experience, type Discipline } from "../app/profile";

// Each role is a "stint" on a shared timeline, like a race strategy chart.
const START = { y: 2025, m: 6 };
const MONTHS = 24; // Jun 2025 through May 2027
const toIndex = (ym: string) => { const [y, m] = ym.split("-").map(Number); return (y - START.y) * 12 + (m - START.m); };
const pct = (i: number) => `${(Math.max(0, Math.min(MONTHS, i)) / MONTHS) * 100}%`;
const short: Record<string, string> = {
  "Georgia Institute of Technology": "GT ML Research",
  "Sports Valuation & Analytics VIP": "Sports Analytics VIP",
};

export function StintChart({ order, focus, onInspect }: { order: number[]; focus: Discipline | null; onInspect: (index: number) => void }) {
  const [now, setNow] = useState(toIndex("2026-12") + .6);
  useEffect(() => { const d = new Date(); setNow(toIndex(`${d.getFullYear()}-${d.getMonth() + 1}`) + d.getDate() / 31); }, []);
  const years = [{ label: "2026", i: toIndex("2026-01") }, { label: "2027", i: toIndex("2027-01") }];

  return <figure className="stint" aria-label="Timeline of roles from June 2025 to April 2027">
    <div className="stint-head">
      <span className="stint-title">Stint chart</span>
      <span className="stint-legend"><i className="lg-swe"/>Software <i className="lg-ml"/>Machine learning <i className="lg-plan"/>Incoming</span>
    </div>
    <div className="stint-grid">
      <div className="stint-axis" aria-hidden="true">
        <span style={{ left: 0 }}>Jun ’25</span>
        {years.map(y => <span key={y.label} style={{ left: pct(y.i) }} className="stint-year">{y.label}</span>)}
        <span style={{ right: 0 }}>May ’27</span>
      </div>
      {order.map(index => {
        const job = experience[index];
        const s = toIndex(job.start);
        const e = job.end ? toIndex(job.end) + 1 : now;
        const kind = job.tracks.length > 1 ? "both" : job.tracks[0];
        const dim = focus && !job.tracks.includes(focus);
        return <div className={`stint-row ${dim ? "is-dim" : ""}`} key={job.company}>
          <span className="stint-name">{short[job.company] ?? job.company}</span>
          <div className="stint-lane">
            {years.map(y => <i key={y.label} className="stint-tick" style={{ left: pct(y.i) }} aria-hidden="true"/>)}
            <button type="button" className={`stint-bar stint-${kind} ${job.planned ? "stint-planned" : ""} ${job.end ? "" : "stint-live"}`}
              style={{ left: pct(s), width: `calc(${pct(e)} - ${pct(s)})` }}
              onClick={() => onInspect(index)} aria-label={`${job.company}, ${job.role}, ${job.date}. Open details`}>
              <span>{job.date}</span>
            </button>
          </div>
        </div>;
      })}
      <div className="stint-now" style={{ left: `calc(var(--stint-label) + (100% - var(--stint-label)) * ${Math.min(now, MONTHS) / MONTHS})` }} aria-hidden="true"><span>NOW</span></div>
    </div>
  </figure>;
}
