"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, ArrowDown, ChevronDown, MapPin, GraduationCap, CheckCircle2, CornerDownRight } from "lucide-react";
import { contact, experience, projects, technicalStack } from "../app/profile";
import { CopyEmail } from "./CopyEmail";
import { TypingIntro } from "./TypingIntro";
import { SnowflakeDiagram, OrderDiagram, RootsDiagram, NFLDiagram } from "./Architecture";

const systems = [
  { index: 0, diagram: SnowflakeDiagram, technologies: ["Python", "FastAPI", "LangGraph", "Redis", "SQL", "Snowflake", "REST APIs"], key: "snowflake" },
  { index: 3, diagram: OrderDiagram, technologies: ["C++", "TCP", "CMake", "ThreadSanitizer", "Linux"], key: "matching" },
  { index: 1, diagram: RootsDiagram, technologies: ["Python", "PyTorch", "WebSockets", "IndicTrans2", "Hugging Face"], key: "roots" },
  { index: 2, diagram: NFLDiagram, technologies: ["Kafka", "PySpark", "Python", "pandas"], key: "nfl" },
  { index: 4, technologies: ["Java", "Spring Boot", "React", "pgvector", "PostgreSQL", "TypeScript", "SQL", "REST APIs"], key: "staylens" },
  { index: 5, technologies: ["Python", "Streamlit", "pandas"], key: "dengue" },
];
const experienceHighlights = [
  "Incoming · Innovation team",
  "200+ students · 30% lower load time",
  "C++ sensor driver & live telemetry",
  "325K+ forecasts · 125 models benchmarked",
  "6-person team · 30% better volatility detection",
];
const experienceOrder = [0, 2, 3, 4, 1];
const experienceArchitecture: Record<number, string> = {
  2: "Coolant flow sensor → capture thread → synchronized queue → processing thread → MCAP / Foxglove telemetry.",
  3: "Python forecasting pipelines → rolling-origin evaluation → comparisons across forecasting methods and time horizons.",
};
const stackGroups = [
  ["Languages", technicalStack[0][1]],
  ["ML & AI", technicalStack[1][1]],
  ["Backend & systems", [...technicalStack[2][1], "Linux", "CMake"]],
  ["Cloud & data", technicalStack[3][1]],
  ["Developer tools", technicalStack[4][1].filter(x => x !== "Linux" && x !== "CMake")],
] as const;

function ProjectLinks({ index }: { index: number }) {
  return projects[index].links?.map(link => <a className="project-link" href={link.href} key={link.href}>{link.label}<ArrowUpRight size={14}/></a>);
}
function Tags({ items }: { items: readonly string[] }) {
  return <div className="tags">{items.map(item => <span key={item} className="tag">{item}</span>)}</div>;
}

function SystemCard({ system, highlighted }: { system: typeof systems[number]; highlighted: boolean }) {
  const project = projects[system.index];
  const Diagram = system.diagram;
  return <article className={`system-card ${highlighted ? "system-highlight" : ""}`} id={`system-${system.key}`}>
    <div className="system-summary">
      <div className="system-heading"><div><p className="system-category">{project.field}</p><h3>{project.title === "Roots" ? "Roots Speech Translation" : project.title}</h3></div><div className="system-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div></div>
      <p className="system-description">{project.description}</p>
      <div className="system-bottom"><Tags items={project.stack}/><div className="project-links"><ProjectLinks index={system.index}/></div></div>
    </div>
    {Diagram && <Diagram/>}
  </article>;
}
export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const tech = hoveredTech ?? selectedTech;
  const matching = tech ? systems.filter(system => system.technologies.includes(tech)) : [];

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top" aria-label="Kautilya Manyam, overview"><span className="brand-mark">K</span> Kautilya Manyam</a>
      <nav className="section-nav" aria-label="Sections"><a href="#top">Overview</a><a href="#projects">Selected Systems</a><a href="#experience">Experience</a><a href="#skills">Stack</a></nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}<CopyEmail compact/>{resume}</nav>
    </div></header>
    <main id="main" className="shell">
      <section className="hero" id="top">
        <div className="hero-content">
          <h1>Kautilya Manyam<span>.</span></h1>
          <p className="role">Software &amp; Machine Learning Engineer · Georgia Tech CS</p>
          <p className="identity">Incoming AI Engineering Intern at Delta Air Lines</p>
          <TypingIntro/>
          <p className="intro">I study computer science at Georgia Tech, where I build forecasting tools for hospitals and sensor software for a driverless race car. In spring 2027, I’m joining Delta Air Lines to research AI agent protocols.</p>
          <div className="quick-actions">{resume}{socials}<CopyEmail/></div>
        </div>
        <dl className="credentials">
          <div><GraduationCap size={19}/><div><dt>Education</dt><dd>Georgia Tech · B.S. CS &apos;28</dd></div></div>
          <div><CheckCircle2 size={18}/><div><dt>GPA</dt><dd>3.89 / 4.00</dd></div></div>
          <div><MapPin size={18}/><div><dt>Location</dt><dd>Atlanta, GA</dd></div></div>
        </dl>
        <a className="explore" href="#projects">Selected systems <ArrowDown size={15}/></a>
      </section>
      <section id="projects" className="page-section">
        <div className="section-heading"><div><h2>Selected systems</h2><p>Architecture, implementation, and measured results.</p></div><span className="count">06 projects</span></div>
        {selectedTech && <div className="filter-note"><span>Highlighting systems using <strong>{selectedTech}</strong></span><button onClick={()=>{setSelectedTech(null);setHoveredTech(null)}}>Clear</button></div>}
        <div className="systems">{systems.slice(0,4).map(system => <SystemCard key={system.key} system={system} highlighted={matching.includes(system)}/>)}</div>
        <h3 className="additional-title">Additional projects</h3>
        <div className="additional-grid">{systems.slice(4).map(system => {
          const project = projects[system.index];
          return <details className={`additional-card ${matching.includes(system) ? "system-highlight" : ""}`} id={`system-${system.key}`} key={system.key}>
            <summary><span className="system-category">{project.field}</span><span className="additional-name">{project.title}<ChevronDown size={18}/></span><strong>{project.metric}</strong><span className="measure">{project.measure}</span><Tags items={project.stack}/><span className="detail-label">View details</span></summary>
            <div className="additional-details"><p>{project.description}</p><div className="project-links"><ProjectLinks index={system.index}/></div></div>
          </details>;
        })}</div>
      </section>
      <section id="experience" className="page-section">
        <div className="section-heading"><div><h2>Experience</h2><p>Engineering, research, and technical leadership.</p></div></div>
        <div className="experience-list">{experienceOrder.map(index=>{
          const job = experience[index];
          return <details className="experience-item" key={job.company}>
            <summary><span className="experience-date">{job.date}</span><div><h3>{job.company}</h3><p className="experience-role">{job.role}</p><p className="experience-impact">{experienceHighlights[index]}</p></div><span className="detail-label">View details <ChevronDown size={15}/></span></summary>
            <div className="experience-details"><ul>{job.points.map(point=><li key={point}>{point}</li>)}</ul>{experienceArchitecture[index] && <p className="experience-architecture">{experienceArchitecture[index]}</p>}{job.href && <a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}</div>
          </details>;
        })}</div>
      </section>
      <section id="skills" className="page-section">
        <div className="section-heading"><div><h2>Technical stack</h2><p>Select a tool to find the systems that use it.</p></div></div>
        <div className="stack-grid">{stackGroups.map(([group,items])=><div className="stack-card" key={group}><h3>{group}</h3><div className="tags">{items.map(item=>{
          const hasSystems = systems.some(system=>system.technologies.includes(item));
          return hasSystems ? <button key={item} type="button" className="tag tech-button" aria-pressed={selectedTech===item} onMouseEnter={()=>setHoveredTech(item)} onMouseLeave={()=>setHoveredTech(null)} onFocus={()=>setHoveredTech(item)} onBlur={()=>setHoveredTech(null)} onClick={()=>setSelectedTech(current=>current===item?null:item)}>{item}</button> : <span className="tag" key={item}>{item}</span>;
        })}</div></div>)}</div>
        <div className="related-systems" aria-live="polite">
          <span className="related-label"><CornerDownRight size={16}/> {tech ? `Systems using ${tech}` : "System connections"}</span>
          {tech ? <div className="related-links">{matching.map(system=><a href={`#system-${system.key}`} key={system.key} onClick={()=>setSelectedTech(tech)}>{projects[system.index].title} <ArrowUpRight size={13}/></a>)}</div> : <span className="muted">Hover or select a linked technology to see related projects.</span>}
          {selectedTech && <button className="clear-tech" onClick={()=>{setSelectedTech(null);setHoveredTech(null)}}>Clear selection</button>}
        </div>
      </section>
      <footer className="footer"><div><a href={`mailto:${contact.email}`}>{contact.email}</a><p>Atlanta, Georgia</p></div><div className="footer-actions">{compactSocials}<CopyEmail compact/>{resume}</div></footer>
    </main>
  </>;
}
