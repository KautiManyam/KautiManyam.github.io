import type { ReactNode } from "react";

export function HudCard({ children }: { children: ReactNode }) {
  return <article className="hud-card"><div className="card-content">{children}</div></article>;
}

export function SectionHeader({ index, label, title }: { index: string; label: string; title: string }) {
  return <div className="section-head"><div><p className="eyebrow"><span>{index}</span> // {label}</p><h2>{title}</h2></div><i aria-hidden="true" /></div>;
}

export function TechBadge({ children }: { children: ReactNode }) {
  return <span className="tech">{children}</span>;
}
