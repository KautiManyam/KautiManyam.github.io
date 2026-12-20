"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { ArrowUpRight, ArrowRight, X, Search, Copy, Check, Mail } from "lucide-react";
import { contact, experience, projects, technicalStack } from "../app/profile";
import { TypingLine } from "./TypingLine";
import { ArchFlow, type Step } from "./Architecture";
import { CommandPalette, type Command } from "./CommandPalette";
import { LightsOut } from "./LightsOut";
import { CircuitBackdrop } from "./CircuitBackdrop";
import { CursorAura } from "./CursorAura";
import { onScrollFrame } from "./track";

const sections = [
  { id: "experience", title: "Experience" },
  { id: "projects", title: "Projects" },
  { id: "skills", title: "Stack" },
  { id: "contact", title: "Contact" },
] as const;

// Project index in profile.ts → architecture shown in its detail view.
const systems: { index: number; key: string; featured: boolean; steps: Step[]; note?: string }[] = [
  { index: 0, key: "snowflake", featured: true, steps: [
    { name: "Prompt", label: "Input" }, { name: "LangGraph", label: "Draft + validate SQL" },
    { name: "Redis", label: "Authorized cache" }, { name: "Snowflake", label: "Read-only SQL" }],
    note: "Validation is plain Python: SELECT-only, single statement, table allowlist. Repeat questions return the cached authorized result." },
  { index: 3, key: "matching", featured: true, steps: [
    { name: "TCP ingestion", label: "Producer" }, { name: "SPSC ring buffer", label: "Lock-free" },
    { name: "Matching thread", label: "Consumer" }, { name: "Price-time book", label: "Match" }] },
  { index: 1, key: "roots", featured: true, steps: [
    { name: "Speech audio", label: "Capture" }, { name: "WebSockets", label: "Stream" },
    { name: "IndicTrans2 pool", label: "3 workers · MPS" }, { name: "Voice playback", label: "In order" }] },
  { index: 2, key: "nfl", featured: true, steps: [
    { name: "DraftKings data", label: "17.9M entries" }, { name: "Kafka", label: "Ingest" },
    { name: "PySpark ETL", label: "Distributed" }, { name: "Player scoring", label: "700+ / slate" }] },
  { index: 4, key: "staylens", featured: false, steps: [
    { name: "Spring Boot API", label: "REST" }, { name: "Full-text + pgvector", label: "Retrieve" },
    { name: "Rank fusion", label: "RRF" }, { name: "Cited answers", label: "React" }] },
  { index: 5, key: "dengue", featured: false, steps: [
    { name: "Case + search data", label: "Sources" }, { name: "Python ETL", label: "Pipeline" },
    { name: "Forecast model", label: "Team model" }, { name: "Streamlit", label: "App" }] },
];
const featured = systems.filter(s => s.featured);
const more = systems.filter(s => !s.featured);

// Hero timing tower.
const tower: { label: string; name: string; detail: string; value: string; unit: string; tone?: string; className?: string }[] = [
  { label: "Education", name: "Georgia Tech CS", detail: "Class of ’28", value: "3.89", unit: "GPA", tone: "purple" },
  { label: "Internship", name: "Delta Air Lines", detail: "AI Engineering", value: "AI ENG", unit: "Spring ’27" },
  { label: "Research", name: "GT ML research", detail: "Forecasting", value: "125", unit: "Models" },
  { label: "SWE Intern", name: "LearnerSnapshot", detail: "React · Jest", value: "200+", unit: "Students" },
];

// Experience order: most notable first.
const roleOrder = [0, 3, 2, 4, 1];

type Modal = { kind: "project"; index: number } | { kind: "command" };

function Tags({ items }: { items: readonly string[] }) {
  return <div className="tags">{items.map(item => <span key={item} className="tag">{item}</span>)}</div>;
}
function linkLabel(link: { label: string; href: string }) {
  if (link.href.includes("github.com")) return "GitHub";
  if (link.href.includes("devpost.com")) return "Demo";
  return link.label;
}
function RepoLinks({ index }: { index: number }) {
  return <>{projects[index].links?.map(link => <a key={link.href} className="repo-link" href={link.href} target="_blank" rel="noreferrer">{linkLabel(link)} <ArrowUpRight size={13}/></a>)}</>;
}
function ProjectContent({ index }: { index: number }) {
  const system = systems.find(s => s.index === index)!;
  const project = projects[index];
  return <>
    <div className="inspect-header">
      <p className="section-index">{project.domain} · {project.field}</p>
      <h2 id="dialog-title">{project.title}</h2>
      <div className="inspect-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
      <ul className="inspect-points">{project.bullets.map(b => <li key={b}>{b}</li>)}</ul>
      <Tags items={project.stack}/>
      <div className="project-links"><RepoLinks index={index}/></div>
    </div>
    <ArchFlow steps={system.steps} note={system.note}/>
  </>;
}

function spotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return <div className="section-heading reveal">
    <h2><span className="section-num">{number}</span><span className="mask"><span>{title}</span></span></h2>
    <span className="section-rule" aria-hidden="true"/>
  </div>;
}

export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [modal, setModal] = useState<Modal | null>(null);
  const [toast, setToast] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openModal = useCallback((next: Modal) => {
    setModal(next);
    if (!dialog.current?.open) dialog.current?.showModal();
    document.documentElement.classList.add("modal-open");
  }, []);
  const closeModal = () => {
    dialog.current?.close(); setModal(null); document.documentElement.classList.remove("modal-open");
  };
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };
  async function copyEmail() {
    try { await navigator.clipboard.writeText(contact.email); notify("Email copied"); }
    catch { notify(contact.email); }
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openModal({ kind: "command" }); }
    }
    function hash() {
      const system = systems.find(item => location.hash === `#system-${item.key}`);
      if (system) openModal({ kind: "project", index: system.index });
    }
    window.addEventListener("keydown", onKey); window.addEventListener("hashchange", hash); hash();
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("hashchange", hash); if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, [openModal]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vh = innerHeight;
    document.querySelectorAll(".reveal").forEach(element => { if (element.getBoundingClientRect().top < vh) (element as HTMLElement).dataset.revealed = "true"; });
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.revealed = "true"; observer.unobserve(entry.target); } });
    }, { threshold: .08, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // Mark the nav link for the section in view.
  useEffect(() => onScrollFrame(() => {
    let current = -1;
    sections.forEach((s, i) => { const el = document.getElementById(s.id); if (el && el.getBoundingClientRect().top < 160) current = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    document.querySelectorAll<HTMLAnchorElement>(".section-nav a").forEach((a, i) => {
      if (i === current) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }), []);

  function replayLights() {
    scrollTo({ top: 0, behavior: "instant" });
    dispatchEvent(new Event("km:replay"));
  }
  function jump(id: string) { closeModal(); location.hash = id; }
  const inspect = (index: number) => openModal({ kind: "project", index });
  const commands: Command[] = [
    { id: "top", title: "Top", category: "Navigate", run: () => jump("top") },
    ...sections.map(s => ({ id: s.id, title: s.title, category: "Navigate", run: () => jump(s.id) })),
    { id: "resume", title: "Open Resume.pdf", category: "Action", keywords: "CV download", run: () => { closeModal(); location.href = contact.resume; } },
    { id: "email", title: "Copy email", category: "Action", keywords: contact.email, run: () => { closeModal(); void copyEmail(); } },
    { id: "github", title: "GitHub", category: "Link", run: () => { location.href = contact.github; } },
    { id: "linkedin", title: "LinkedIn", category: "Link", run: () => { location.href = contact.linkedin; } },
    ...systems.map(s => ({ id: `project-${s.key}`, title: projects[s.index].title, category: "Project", keywords: projects[s.index].stack.join(" "), run: () => inspect(s.index) })),
  ];
  const copyButton = <button type="button" className="text-action" onClick={() => void copyEmail()}>{toast === "Email copied" ? <Check size={15}/> : <Copy size={15}/>}<span className="copy-label">Copy email</span></button>;
  const paletteButton = <button type="button" className="shortcut" aria-label="Open command palette" onClick={() => openModal({ kind: "command" })}><Search size={14}/><kbd>⌘ K</kbd></button>;

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <CircuitBackdrop/>
    <CursorAura/>
    <LightsOut/>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top"><span className="brand-mark">K</span><span className="brand-name">Kautilya Manyam</span></a>
      <nav className="section-nav" aria-label="Sections">
        <button type="button" className="nav-start" onClick={replayLights} title="Replay the start lights"><span>00</span>Start<i aria-hidden="true"/></button>
        {sections.map((s, i) => <a href={`#${s.id}`} key={s.id}><span>0{i + 1}</span>{s.title}</a>)}
      </nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}{paletteButton}</nav>
    </div></header>

    <main id="main">
      <section className="hero shell" id="top">
        <div className="hero-content">
          <h1 className="launch">Kautilya Manyam</h1>
          <p className="hero-role launch">CS at Georgia Tech <span aria-hidden="true">·</span> AI Engineering Intern at Delta Air Lines, Spring ’27</p>
          <div className="launch"><TypingLine/></div>
          <div className="quick-actions launch">{resume}{socials}{copyButton}</div>
        </div>
        <div className="timing-strip launch">
          <p className="tt-head" aria-hidden="true"><span>Timing</span><span>Atlanta, GA</span></p>
          <dl>{tower.map((row, i) => <div key={row.label} className={row.className}>
            <span className="tt-pos" aria-hidden="true">{i + 1}</span>
            <dt>{row.label}</dt><dd><b>{row.name}</b> · {row.detail}</dd>
            <span className={`tt-gap ${row.tone ?? ""}`}><b>{row.value}</b><small>{row.unit}</small></span>
          </div>)}</dl>
        </div>
      </section>

      <div className="shell">
        <section id="experience" className="page-section">
          <SectionHeading number="01" title="Experience"/>
          <ol className="timeline">{roleOrder.map(index => {
            const job = experience[index];
            return <li className={`timeline-item reveal ${job.featured || !job.end ? "is-current" : ""}`} key={index}>
              <span className="timeline-dot" aria-hidden="true"/>
              <div className="timeline-card">
                <div className="timeline-meta"><span className="timeline-date">{job.date}</span>{!job.end && <em className="pill pill-current">Current</em>}</div>
                <div className="timeline-body">
                  <h3>{job.role}</h3>
                  <p className="timeline-role">{job.company}</p>
                  <ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul>
                  {job.href && <a href={job.href} className="repo-link timeline-link" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a>}
                </div>
              </div>
            </li>;
          })}</ol>
        </section>

        <section id="projects" className="page-section">
          <SectionHeading number="02" title="Projects"/>
          <div className="project-grid">{featured.map(system => {
            const project = projects[system.index];
            return <article className="project-card spot reveal" key={system.key} id={`system-${system.key}`} onPointerMove={spotlight}>
              <p className="domain-tag">{project.domain}</p>
              <h3>{project.title}</h3>
              <div className="project-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
              <p className="card-summary">{project.impact}</p>
              <Tags items={project.stack}/>
              <div className="project-bottom">
                <button className="inspect-link" onClick={() => inspect(system.index)}>Architecture <ArrowRight size={13}/></button>
                <RepoLinks index={system.index}/>
              </div>
            </article>;
          })}</div>
          <div className="more-projects reveal">
            <p className="more-title">More projects</p>
            {more.map(system => {
              const project = projects[system.index];
              return <div className="more-row" key={system.key} id={`system-${system.key}`}>
                <button className="more-main" onClick={() => inspect(system.index)}>
                  <strong>{project.title}</strong><span className="more-metric">{project.metric} <small>{project.measure}</small></span>
                </button>
                <div className="more-links"><RepoLinks index={system.index}/></div>
              </div>;
            })}
          </div>
        </section>

        <section id="skills" className="page-section">
          <SectionHeading number="03" title="Stack"/>
          <dl className="stack-list reveal">{technicalStack.map(([group, items]) => <div key={group}><dt>{group}</dt><dd>{items.join(" · ")}</dd></div>)}</dl>
        </section>

        <section id="contact" className="page-section contact-section">
          <SectionHeading number="04" title="Contact"/>
          <div className="contact reveal">
            <h3>Get in touch.</h3>
            <p>I build backend systems, data pipelines and ML tooling. Happy to talk about any of the work here.</p>
            <div className="contact-actions"><a className="resume primary-mail" href={`mailto:${contact.email}`}><Mail size={15}/> {contact.email}</a>{resume}{socials}</div>
          </div>
        </section>
        <footer className="site-footer"><span>© 2026 Kautilya Manyam · Built with Next.js and TypeScript.</span><a href="#top">Back to top ↑</a></footer>
      </div>
    </main>

    <dialog ref={dialog} className={modal?.kind === "command" ? "dialog command-dialog" : "dialog inspect-dialog"} aria-label={modal?.kind === "command" ? "Command palette" : undefined} aria-labelledby={modal?.kind === "command" ? undefined : "dialog-title"} onCancel={event => { event.preventDefault(); closeModal(); }} onClick={event => { if (event.target === event.currentTarget) closeModal(); }} onClose={() => { if (!dialog.current?.open) { setModal(null); document.documentElement.classList.remove("modal-open"); } }}>
      {modal && (modal.kind === "command" ? <CommandPalette commands={commands}/> : <div className="dialog-panel"><button className="close-dialog" aria-label="Close details" autoFocus onClick={closeModal}><X size={20}/></button><ProjectContent key={modal.index} index={modal.index}/></div>)}
    </dialog>
    <div className={`toast ${toast ? "visible" : ""}`} role="status">{toast && <><Check size={16}/>{toast}</>}</div>
  </>;
}
