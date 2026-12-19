"use client";

import type { ReactNode, PointerEvent, TouchEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X, MapPin } from "lucide-react";
import { contact, experience, loadout, projects } from "../app/profile";
import { CopyEmail } from "./CopyEmail";

const slides = [
  { id: "top", label: "Overview" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
] as const;

const highlights = [
  ["Incoming", "Innovation team"],
  ["200+ students", "30% lower load time"],
  ["Driverless Formula SAE", "C++ sensor & telemetry"],
  ["325K+ forecasts", "125 models benchmarked"],
  ["6-person team", "30% better volatility detection"],
];

type Detail = { kind: "experience" | "project"; index: number };

function spotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - bounds.top}px`);
}

function Tags({ items }: { items: readonly string[] }) {
  return <div className="tags">{items.map(item => <span className="tag" key={item}>{item}</span>)}</div>;
}

function Card({ title, children, onClick }: { title: string; children: ReactNode; onClick: () => void }) {
  return <button type="button" className="glass detail-card" aria-label={`View ${title}`} aria-haspopup="dialog" onClick={onClick} onPointerMove={spotlight}>
    {children}<ArrowUpRight className="card-arrow" size={19} aria-hidden="true"/>
  </button>;
}

function DetailDialog({ detail, dialog, onClose }: {
  detail: Detail | null; dialog: React.RefObject<HTMLDialogElement | null>; onClose: () => void;
}) {
  const job = detail?.kind === "experience" ? experience[detail.index] : undefined;
  const project = detail?.kind === "project" ? projects[detail.index] : undefined;
  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="detail-title" onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
    <div className="dialog-panel">
      <button type="button" className="close-dialog" aria-label="Close details" autoFocus onClick={() => dialog.current?.close()}><X size={20}/></button>
      {job && <>
        <p className="metadata">{job.date}{job.incoming && " · Incoming"}</p>
        <h2 id="detail-title">{job.company}</h2>
        <p className="dialog-subtitle">{job.role}</p>
        <ul className="detail-points">{job.points.map(point => <li key={point}>{point}</li>)}</ul>
        {job.href && <a className="external" href={job.href}>Source <ArrowUpRight size={15}/></a>}
      </>}
      {project && <>
        <p className="metadata">{project.field}</p>
        <h2 id="detail-title">{project.title}</h2>
        <p className="dialog-description">{project.description}</p>
        <div className="dialog-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
        <Tags items={project.stack}/>
        {project.links && <div className="external-links">{project.links.map(link => <a className="external" href={link.href} key={link.href}>{link.label}<ArrowUpRight size={15}/></a>)}</div>}
      </>}
    </div>
  </dialog>;
}

const mobileQuery = "(max-width: 760px), (max-height: 600px)";

export function Deck({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const stage = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const index = useRef(0);
  const mobileRef = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const wheel = useRef({ last: 0, total: 0, consumed: false, moved: 0 });
  const scrollTarget = useRef<number | null>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = useCallback((requested: number, smooth = true) => {
    const next = Math.max(0, Math.min(slides.length - 1, requested));
    const previous = index.current;
    if (next !== previous && stage.current?.contains(document.activeElement)) {
      const focusedSlide = document.activeElement?.closest(".slide");
      if (focusedSlide) document.querySelector<HTMLAnchorElement>(`.section-nav a[href="#${slides[next].id}"]`)?.focus({ preventScroll: true });
    }
    index.current = next;
    setActive(next);
    history.replaceState(null, "", `#${slides[next].id}`);
    if (mobileRef.current) {
      scrollTarget.current = next;
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
      scrollTimer.current = setTimeout(() => { scrollTarget.current = null; }, 650);
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(slides[next].id)?.scrollIntoView({ behavior: smooth && !reduced ? "smooth" : "instant", block: "start" });
    }
  }, []);

  useEffect(() => {
    const query = matchMedia(mobileQuery);
    const readHash = () => {
      const found = slides.findIndex(slide => location.hash === `#${slide.id}`);
      if (found >= 0) go(found, false);
    };
    const changeMode = () => {
      mobileRef.current = query.matches;
      setMobile(query.matches);
      go(index.current, false);
      if (!query.matches) window.scrollTo(0, 0);
    };
    mobileRef.current = query.matches;
    setMobile(query.matches);
    readHash();
    query.addEventListener("change", changeMode);
    window.addEventListener("hashchange", readHash);
    function updateMobile() {
      if (!mobileRef.current || scrollTarget.current !== null || dialog.current?.open) return;
      const line = window.innerHeight * .36;
      let next = 0;
      for (let i = 0; i < slides.length; i++) {
        if ((document.getElementById(slides[i].id)?.getBoundingClientRect().top ?? Infinity) <= line) next = i;
      }
      if (next !== index.current) {
        index.current = next;
        setActive(next);
        history.replaceState(null, "", `#${slides[next].id}`);
      }
    }
    window.addEventListener("scroll", updateMobile, { passive: true });
    function onKey(event: KeyboardEvent) {
      if (dialog.current?.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        go(index.current + (event.key === "ArrowRight" ? 1 : -1));
      }
    }
    function onWheel(event: WheelEvent) {
      if (mobileRef.current || dialog.current?.open || event.ctrlKey) return;
      const slide = document.getElementById(slides[index.current].id);
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (!delta) return;
      if (!horizontal && slide && slide.scrollHeight > slide.clientHeight + 1 &&
          (delta > 0 ? slide.scrollTop + slide.clientHeight < slide.scrollHeight - 1 : slide.scrollTop > 1)) {
        if (!(event.target instanceof Node && slide.contains(event.target))) {
          event.preventDefault();
          slide.scrollTop += delta;
        }
        return;
      }
      event.preventDefault();
      const now = performance.now();
      const state = wheel.current;
      if (now - state.last > 170) { state.total = 0; state.consumed = false; }
      state.last = now;
      if (state.consumed || now - state.moved < 420) return;
      state.total += delta;
      if (Math.abs(state.total) >= 36) {
        state.consumed = true;
        state.moved = now;
        go(index.current + Math.sign(state.total));
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      query.removeEventListener("change", changeMode);
      window.removeEventListener("hashchange", readHash);
      window.removeEventListener("scroll", updateMobile);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    };
  }, [go]);

  function touchEnd(event: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start || dialog.current?.open || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index.current + (dx < 0 ? 1 : -1));
  }

  function open(detail: Detail) {
    setDetail(detail);
    dialog.current?.showModal();
    document.documentElement.classList.add("modal-open");
  }

  function navLink(event: React.MouseEvent<HTMLAnchorElement>, next: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(next);
  }

  return <div className="deck">
    <a className="skip" href="#main" onClick={() => document.getElementById("main")?.focus()}>Skip to content</a>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top" onClick={event => navLink(event, 0)}>Kautilya<span> Manyam</span></a>
      <nav className="section-nav" aria-label="Sections">
        {slides.map((slide, i) => <a key={slide.id} href={`#${slide.id}`} aria-current={active === i ? "page" : undefined} onClick={event => navLink(event, i)}>{slide.label}</a>)}
      </nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}</nav>
    </div></header>
    <main id="main" className="stage" ref={stage} tabIndex={-1} onTouchStart={event => {
      touch.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }} onTouchEnd={touchEnd} onTouchCancel={() => { touch.current = null; }}>
      <div className="track" style={{ "--slide": active } as React.CSSProperties}>
        <section className="slide" id="top" aria-labelledby="name" inert={!mobile && active !== 0}>
          <div className="slide-inner overview">
            <div className="glass introduction">
              <h1 id="name">Kautilya<br/>Manyam<span>.</span></h1>
              <p className="role">Software Engineer <span>/</span> Machine Learning Engineer</p>
              <p className="intro">I study computer science at Georgia Tech, where I build forecasting tools for hospitals and sensor software for a driverless race car. In spring 2027, I’m joining Delta Air Lines to research AI agent protocols.</p>
              <div className="quick-actions">{resume}{socials}</div>
            </div>
            <dl className="overview-facts">
              <div className="glass education"><dt>Education</dt><dd>Georgia Tech</dd><span>B.S. Computer Science</span></div>
              <div className="glass"><dt>Graduation</dt><dd>May 2028</dd></div>
              <div className="glass"><dt>GPA</dt><dd>3.89 <span>/ 4.00</span></dd></div>
              <div className="glass location"><dt>Based in</dt><dd><MapPin size={18}/> Atlanta, GA</dd></div>
            </dl>
          </div>
        </section>
        <section className="slide" id="experience" aria-labelledby="experience-title" inert={!mobile && active !== 1}>
          <div className="slide-inner">
            <h2 className="slide-title" id="experience-title">Experience<span>.</span></h2>
            <div className="experience-grid">
              {experience.map((job, i) => <Card key={job.company} title={job.company} onClick={() => open({ kind: "experience", index: i })}>
                <span className="metadata">{job.date}</span>
                <span className="card-title">{job.company}</span>
                <span className="card-subtitle">{job.role}</span>
                <span className="card-metric">{highlights[i][0]}</span>
                <span className="measure">{highlights[i][1]}</span>
              </Card>)}
            </div>
          </div>
        </section>
        <section className="slide" id="projects" aria-labelledby="projects-title" inert={!mobile && active !== 2}>
          <div className="slide-inner">
            <h2 className="slide-title" id="projects-title">Selected projects<span>.</span></h2>
            <div className="project-grid">
              {projects.map((project, i) => <Card key={project.title} title={project.title} onClick={() => open({ kind: "project", index: i })}>
                <span className="metadata">{project.field}</span>
                <span className="card-title">{project.title}</span>
                <span className="card-metric">{project.metric}</span>
                <span className="measure">{project.measure}</span>
                <Tags items={project.stack}/>
              </Card>)}
            </div>
          </div>
        </section>
        <section className="slide" id="skills" aria-labelledby="skills-title" inert={!mobile && active !== 3}>
          <div className="slide-inner">
            <h2 className="slide-title" id="skills-title">Technical skills<span>.</span></h2>
            <div className="skill-grid">
              {loadout.map(([group, items]) => <article className="glass skill-card" key={group} onPointerMove={spotlight}>
                <h3>{group}</h3><Tags items={items}/>
              </article>)}
              <article className="glass skill-card contact-card"><h3>Contact</h3><a href={`mailto:${contact.email}`}>{contact.email}</a><CopyEmail/><div className="contact-links">{compactSocials}</div></article>
            </div>
          </div>
        </section>
      </div>
    </main>
    <footer className="progress-bar"><div className="progress-shell">
      <button className="step" type="button" aria-label="Previous slide" disabled={active === 0} onClick={() => go(active - 1)}><ArrowLeft size={19}/><span>Previous</span></button>
      <div className="progress-center"><div className="dots" aria-label="Slide selection">{slides.map((slide, i) => <button key={slide.id} aria-label={`Go to ${slide.label}`} aria-current={active === i ? "step" : undefined} onClick={() => go(i)}><span/></button>)}</div><span className="counter" aria-live="polite">0{active + 1} / 04</span></div>
      <button className="step next" type="button" aria-label="Next slide" disabled={active === slides.length - 1} onClick={() => go(active + 1)}><span>Next</span><ArrowRight size={19}/></button>
    </div></footer>
    <DetailDialog detail={detail} dialog={dialog} onClose={() => document.documentElement.classList.remove("modal-open")}/>
  </div>;
}
