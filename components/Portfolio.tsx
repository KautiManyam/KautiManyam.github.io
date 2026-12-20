"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent, type CSSProperties } from "react";
import { ArrowUpRight, ArrowRight, X, Search, Copy, Check, Mail } from "lucide-react";
import { contact, experience, projects, technicalStack, type Discipline } from "../app/profile";
import { HeroType } from "./HeroType";
import { SystemInspector } from "./SystemInspector";
import { StintTimeline } from "./StintTimeline";
import { SnowflakeDiagram, OrderDiagram, RootsDiagram, NFLDiagram, SimplePipeline } from "./Architecture";
import { CommandPalette, type Command } from "./CommandPalette";
import { LightsOut } from "./LightsOut";
import { CircuitBackdrop } from "./CircuitBackdrop";
import { CircuitMinimap } from "./CircuitMinimap";

const slides = [
  { id: "projects", title: "Projects" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Stack" },
  { id: "contact", title: "Contact" },
] as const;

const systems = [
  { index: 0, diagram: SnowflakeDiagram, technologies: ["Python", "FastAPI", "LangGraph", "Redis", "SQL", "Snowflake", "REST APIs"], key: "snowflake", summary: "Governed natural-language SQL with authorized caching." },
  { index: 3, diagram: OrderDiagram, technologies: ["C++", "TCP", "CMake", "ThreadSanitizer", "Linux"], key: "matching", summary: "Lock-free order ingestion and price-time matching." },
  { index: 1, diagram: RootsDiagram, technologies: ["Python", "PyTorch", "WebSockets", "IndicTrans2", "Hugging Face"], key: "roots", summary: "Streaming Telugu–English speech translation." },
  { index: 2, diagram: NFLDiagram, technologies: ["Kafka", "PySpark", "Python", "pandas"], key: "nfl", summary: "Distributed scoring pipeline for 17.9M entries." },
  { index: 4, technologies: ["Java", "Spring Boot", "React", "pgvector", "PostgreSQL", "TypeScript", "SQL", "REST APIs"], key: "staylens", summary: "Hybrid search across 12,000 Airbnb reviews.", pipeline: ["Spring Boot API", "Full-text + pgvector", "Rank fusion", "Cited answers"] },
  { index: 5, technologies: ["Python", "Streamlit", "pandas"], key: "dengue", summary: "Nowcasting disease trends from online signals.", pipeline: ["Case + search data", "Python ETL", "Forecast model", "Streamlit"] },
];

const roles = [
  { index: 0, name: "Delta Air Lines", metric: "Spring 2027", measure: "Innovation team", pipeline: ["Personal AI agent protocols", "Agentic AI prototype platform"] },
  { index: 2, name: "HyTech Racing", metric: "C++ telemetry", measure: "Driverless Formula SAE", pipeline: ["Coolant flow sensor", "Capture thread", "Synchronized queue", "MCAP / Foxglove"] },
  { index: 3, name: "GT ML Research", metric: "325K+ forecasts", measure: "125 models benchmarked", pipeline: ["Python forecasting", "Rolling-origin evaluation", "Compare forecast horizons"] },
  { index: 4, name: "Sports Analytics VIP", metric: "6-person team", measure: "30% better volatility detection", pipeline: ["Kafka ingestion", "PySpark ETL", "Player scoring", "Risk analysis"] },
  { index: 1, name: "LearnerSnapshot", metric: "200+ students", measure: "30% lower load time", pipeline: ["Game assessment", "Predictive analytics", "React components", "Parent dashboard"] },
];

const stackGroups = [
  ["Languages", technicalStack[0][1]],
  ["ML & AI", technicalStack[1][1]],
  ["Backend & systems", [...technicalStack[2][1], "Linux", "CMake"]],
  ["Cloud & data", technicalStack[3][1]],
  ["Developer tools", technicalStack[4][1].filter(x => x !== "Linux" && x !== "CMake")],
] as const;

type Detail = { kind: "project" | "experience"; index: number };
type Modal = Detail | { kind: "command" };

function Tags({ items }: { items: readonly string[] }) {
  return <div className="tags">{items.map(item => <span key={item} className="tag">{item}</span>)}</div>;
}
function ProjectLinks({ index }: { index: number }) {
  return <div className="project-links">{projects[index].links?.map(link => <a className="project-link" href={link.href} key={link.href}>{link.label}<ArrowUpRight size={14}/></a>)}</div>;
}
function ProjectContent({ index }: { index: number }) {
  const system = systems.find(system=>system.index===index)!;
  const project = projects[index];
  const Diagram = system.diagram;
  return <>
    <div className="inspect-header"><p className="section-index">{project.domain} · {project.field}</p><h2 id="dialog-title">{project.title}</h2><div className="inspect-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div><p className="inspect-description">{project.description}</p><ul className="inspect-points">{project.bullets.map(b=><li key={b}>{b}</li>)}</ul><Tags items={project.stack}/><ProjectLinks index={index}/></div>
    {Diagram ? <Diagram/> : <SimplePipeline label="Architecture" steps={system.pipeline!}/>}
  </>;
}
function ExperienceContent({ index }: { index: number }) {
  const job = experience[index];
  const role = roles.find(role=>role.index===index)!;
  return <>
    <div className="inspect-header"><p className="section-index">{job.date}</p><h2 id="dialog-title">{job.company}</h2><p className="inspect-role">{job.role}</p><div className="inspect-metric"><strong>{role.metric}</strong><span>{role.measure}</span></div>
      <ul className="inspect-points">{job.points.map(point=><li key={point}>{point}</li>)}</ul>{job.href && <a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}</div>
    <SimplePipeline label={index === 0 ? "Research focus" : "Architecture"} steps={role.pipeline}/>
  </>;
}

function linkLabel(link: { label: string; href: string }) {
  if (link.href.includes("github.com")) return "GitHub";
  if (link.href.includes("devpost.com")) return "Demo";
  return link.label;
}

function spotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX-bounds.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY-bounds.top}px`);
}
// Spotlight plus a slight 3D tilt toward the cursor (max ~3°).
function tilt(event: PointerEvent<HTMLElement>) {
  spotlight(event);
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const b = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX-b.left)/b.width-.5, y = (event.clientY-b.top)/b.height-.5;
  event.currentTarget.style.setProperty("--rx", `${(-y*4).toFixed(2)}deg`);
  event.currentTarget.style.setProperty("--ry", `${(x*5).toFixed(2)}deg`);
}
function untilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}
function Crosshairs() {
  return <span className="xh" aria-hidden="true"><i/><i/><i/><i/></span>;
}

function SectionHeading({ number, title, children }: {number:string;title:string;children?:ReactNode}) {
  return <div className="section-heading reveal">
    <h2><span className="section-num">{number}</span><span className="mask"><span>{title}</span></span></h2>
    <span className="section-rule" aria-hidden="true"/>{children}
  </div>;
}

const views: { id: Discipline | null; label: string }[] = [
  { id: null, label: "All" },
  { id: "swe", label: "SWE" },
  { id: "ml", label: "ML" },
];
function FilterTabs({ focus, onChange }: { focus: Discipline | null; onChange: (d: Discipline | null) => void }) {
  return <div className="filter-tabs" role="group" aria-label="Filter projects by discipline">
    {views.map(v => <button type="button" key={v.label} aria-pressed={focus === v.id} onClick={() => onChange(v.id)}>{v.label}</button>)}
  </div>;
}

export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [modal,setModal] = useState<Modal|null>(null);
  const [tech,setTech] = useState<string|null>(null);
  const [hoverTech,setHoverTech] = useState<string|null>(null);
  const [toast,setToast] = useState("");
  const [focus,setFocus] = useState<Discipline|null>(null);
  const [hoverStint,setHoverStint] = useState<number|null>(null);
  const [pinStint,setPinStint] = useState<number|null>(null);
  const pinTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const stint=hoverStint??pinStint;
  const dialog=useRef<HTMLDialogElement>(null);
  const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);

  const openModal = useCallback((next: Modal)=>{
    setModal(next);
    if(!dialog.current?.open)dialog.current?.showModal();
    document.documentElement.classList.add("modal-open");
  },[]);
  const closeModal=()=>{
    dialog.current?.close();setModal(null);document.documentElement.classList.remove("modal-open");
  };
  const notify=(message:string)=>{
    setToast(message);
    if(toastTimer.current)clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(""),2200);
  };
  async function copyEmail(){
    try{await navigator.clipboard.writeText(contact.email);notify("Email copied");}
    catch{notify(contact.email);}
  }
  useEffect(()=>{
    function onKey(event:KeyboardEvent){
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();openModal({kind:"command"});}
    }
    function hash(){
      const system=systems.find(item=>location.hash===`#system-${item.key}`);
      if(system)openModal({kind:"project",index:system.index});
    }
    window.addEventListener("keydown",onKey);window.addEventListener("hashchange",hash);hash();
    return()=>{window.removeEventListener("keydown",onKey);window.removeEventListener("hashchange",hash);if(toastTimer.current)clearTimeout(toastTimer.current);if(pinTimer.current)clearTimeout(pinTimer.current);};
  },[openModal]);

  useEffect(()=>{
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const vh=innerHeight;
    document.querySelectorAll(".reveal").forEach(element=>{if(element.getBoundingClientRect().top<vh)(element as HTMLElement).dataset.revealed="true";});
    document.documentElement.classList.add("js-reveal");
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){(entry.target as HTMLElement).dataset.revealed="true";observer.unobserve(entry.target);}});
    },{threshold:.08,rootMargin:"0px 0px -6% 0px"});
    document.querySelectorAll(".reveal").forEach(element=>observer.observe(element));
    return()=>observer.disconnect();
  },[]);

  function replayLights(){
    scrollTo({top:0,behavior:"instant"});
    dispatchEvent(new Event("km:replay"));
  }
  function focusRole(index:number){
    setPinStint(index);
    if(pinTimer.current)clearTimeout(pinTimer.current);
    pinTimer.current=setTimeout(()=>setPinStint(null),2600);
    const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`role-${index}`)?.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});
  }
  function jump(id:string){closeModal();location.hash=id;}
  const inspect=(detail:Detail)=>openModal(detail);
  const commands:Command[]=[
    {id:"top",title:"Top",category:"Navigate",run:()=>jump("top")},
    ...slides.map(slide=>({id:slide.id,title:slide.title,category:"Navigate",run:()=>jump(slide.id)})),
    {id:"resume",title:"Open Resume.pdf",category:"Action",keywords:"CV download",run:()=>{closeModal();location.href=contact.resume;}},
    {id:"email",title:"Copy email",category:"Action",keywords:contact.email,run:()=>{closeModal();void copyEmail();}},
    {id:"github",title:"GitHub",category:"Link",run:()=>{location.href=contact.github;}},
    {id:"linkedin",title:"LinkedIn",category:"Link",run:()=>{location.href=contact.linkedin;}},
    {id:"view-swe",title:"Filter projects: software engineering",category:"Filter",keywords:"swe backend systems c++",run:()=>{setFocus("swe");jump("projects");}},
    {id:"view-ml",title:"Filter projects: machine learning",category:"Filter",keywords:"ml ai models research",run:()=>{setFocus("ml");jump("projects");}},
    ...systems.map(system=>({id:`project-${system.key}`,title:projects[system.index].title,category:"Project",keywords:system.technologies.join(" "),run:()=>inspect({kind:"project",index:system.index})})),
    ...roles.map(role=>({id:`role-${role.index}`,title:role.name,category:"Experience",keywords:experience[role.index].role,run:()=>inspect({kind:"experience",index:role.index})})),
    ...Array.from(new Set(stackGroups.flatMap(([,items])=>[...items]))).map((item,i)=>({id:`skill-${i}`,title:item,category:"Skill",run:()=>{setTech(item);jump("skills");}})),
  ];
  const selected=hoverTech??tech;
  const usage=(item:string)=>systems.filter(system=>system.technologies.includes(item)).length;
  const linked=selected?systems.filter(system=>system.technologies.includes(selected)):[];
  const copyButton=<button type="button" className="text-action" onClick={()=>void copyEmail()}>{toast==="Email copied"?<Check size={15}/>:<Copy size={15}/>} Copy Email</button>;
  const paletteButton=<button type="button" className="shortcut" aria-label="Open command palette" onClick={()=>openModal({kind:"command"})}><Search size={14}/><kbd>⌘ K</kbd></button>;

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <CircuitBackdrop/>
    <CircuitMinimap/>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top"><span className="brand-mark">K</span><span className="brand-name">Kautilya Manyam</span></a>
      <nav className="section-nav" aria-label="Sections"><button type="button" className="nav-start" onClick={replayLights} title="Replay the start lights"><span>00</span>Start<i aria-hidden="true"/></button>{slides.map((slide,i)=><a href={`#${slide.id}`} key={slide.id}><span>0{i+1}</span>{slide.title}</a>)}</nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}{paletteButton}</nav>
    </div></header>
    <main id="main">
      <section className="hero shell" id="top">
        <div className="hero-content">
          <div className="hero-kicker"><LightsOut/></div>
          <HeroType/>
          <div className="quick-actions launch">{resume}{socials}{copyButton}{paletteButton}</div>
        </div>
        <dl className="timing-strip launch">
          <div><dt>Location</dt><dd>Atlanta, GA</dd></div>
          <div><dt>Academics</dt><dd><b>3.89 / 4.00 GPA</b> · Georgia Tech CS ’28</dd></div>
          <div><dt>Internship</dt><dd><b>Delta Air Lines</b> · AI Engineering, Spring ’27</dd></div>
          <div><dt>Interests</dt><dd><b>Software engineering &amp; ML</b></dd></div>
        </dl>
      </section>

      <div className="shell">
      <section id="projects" className="page-section">
        <SectionHeading number="01" title="Projects"/>
        <SystemInspector onInspect={index=>inspect({kind:"project",index})}/>
        <div className="grid-head"><p>All projects</p><FilterTabs focus={focus} onChange={setFocus}/></div>
        <div className="project-grid">{systems.map(system=>{
          const project=projects[system.index];
          const dim=focus!==null&&!project.tracks.includes(focus);
          return <article className={`project-card spot reveal ${linked.includes(system)?"system-highlight":""} ${dim?"is-dim":""}`} key={system.key} id={`system-${system.key}`} onPointerMove={tilt} onPointerLeave={untilt} onClick={event=>{if(event.target instanceof Element && !event.target.closest("button,a,input,select"))inspect({kind:"project",index:system.index})}}>
            <Crosshairs/>
            <div className="card-top"><span className="domain-tag">{project.domain}</span>{selected&&linked.includes(system)&&<span className="tech-badge"><i/>{selected}</span>}</div>
            <h3>{project.title==="Roots"?"Roots Speech Translation":project.title}</h3>
            <div className="project-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
            <p className="card-summary">{project.impact}</p>
            <Tags items={project.stack}/>
            <div className="project-bottom"><button className="inspect-link" aria-label={`Inspect ${project.title} architecture`} onClick={()=>inspect({kind:"project",index:system.index})}>Inspect architecture <ArrowRight size={13}/></button>{project.links?.map(link=><a key={link.href} className="repo-link" href={link.href} target="_blank" rel="noreferrer">{linkLabel(link)} <ArrowUpRight size={13}/></a>)}</div>
          </article>;
        })}</div>
      </section>

      <section id="experience" className="page-section">
        <SectionHeading number="02" title="Experience"/>
        <StintTimeline roles={roles} focused={stint} onHover={setHoverStint} onSelect={focusRole}/>
        <ol className="timeline">{roles.map(role=>{
          const job=experience[role.index];
          const state=job.featured||!job.end?"current":"past";
          return <li className={`timeline-item reveal is-${state}${stint===role.index?" is-focus":""}`} key={role.index} id={`role-${role.index}`}>
            <span className="timeline-dot" aria-hidden="true"/>
            <div className="timeline-card spot" onPointerMove={spotlight}>
            <div className="timeline-meta"><span className="timeline-date">{job.date}</span>{!job.end&&<em className="pill pill-current">Current</em>}</div>
            <div className="timeline-body">
              <h3>{job.company}</h3>
              <p className="timeline-role">{job.role}</p>
              <ul>{job.points.map(point=><li key={point}>{point}</li>)}</ul>
              <div className="timeline-actions">{job.href&&<a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}<button className="inspect-link" onClick={()=>inspect({kind:"experience",index:role.index})}>Inspect architecture <ArrowRight size={13}/></button></div>
            </div>
            </div>
          </li>;
        })}</ol>
      </section>

      <section id="skills" className="page-section stack-section">
        <SectionHeading number="03" title="Technical Stack"/>
        <p className="stack-hint">Hover or select a technology to highlight the projects that use it.</p>
        <div className="stack-contact"><div className="stack-grid">{stackGroups.map(([group,items])=><article className="stack-card" key={group}><h3>{group}</h3><div className="tags">{items.map(item=><button className="tag tech-button" key={item} aria-pressed={tech===item} onMouseEnter={()=>setHoverTech(item)} onMouseLeave={()=>setHoverTech(null)} onFocus={()=>setHoverTech(item)} onBlur={()=>setHoverTech(null)} onClick={()=>setTech(current=>current===item?null:item)}>{item}{usage(item)>0&&<span className="tech-count" aria-label={`used in ${usage(item)} featured projects`}>{usage(item)}</span>}</button>)}</div></article>)}</div>
          <article className="connections" aria-live="polite"><p className="connections-title"><span>{selected?<>Projects using <b>{selected}</b></>:"Connected projects"}</span>{selected&&<span className="live-badge" key={selected}><i/>{linked.length} {linked.length===1?"system":"systems"}</span>}</p>{selected ? (linked.length?linked.map((system,i)=><button key={`${selected}-${system.key}`} style={{"--i":i} as CSSProperties} className="linked-system" onClick={()=>inspect({kind:"project",index:system.index})}><span>{projects[system.index].title}</span><ArrowUpRight size={14}/></button>):<span className="connections-empty">No featured project lists {selected} yet.</span>):<span className="connections-empty">Select a technology to see where it’s used.</span>}</article>
        </div>
      </section>

      <section id="contact" className="page-section contact-section">
        <SectionHeading number="04" title="Contact"/>
        <div className="contact reveal">
          <h3>Get in touch.</h3>
          <p>I’m interested in software engineering and machine learning: low-latency systems, data infrastructure and AI agents. The fastest way to reach me is email.</p>
          <div className="contact-actions"><a className="resume primary-mail" href={`mailto:${contact.email}`}><Mail size={15}/> {contact.email}</a>{copyButton}{resume}{socials}</div>
        </div>
      </section>
      <footer className="site-footer"><span>© 2026 Kautilya Manyam · Built with Next.js and TypeScript.</span><a href="#top">Back to top ↑</a></footer>
      </div>
    </main>

    <dialog ref={dialog} className={modal?.kind==="command"?"dialog command-dialog":"dialog inspect-dialog"} aria-label={modal?.kind==="command"?"Command palette":undefined} aria-labelledby={modal?.kind==="command"?undefined:"dialog-title"} onCancel={event=>{event.preventDefault();closeModal()}} onClick={event=>{if(event.target===event.currentTarget)closeModal()}} onClose={()=>{if(!dialog.current?.open){setModal(null);document.documentElement.classList.remove("modal-open")}}}>
      {modal&&(modal.kind==="command"?<CommandPalette commands={commands}/>:<div className="dialog-panel"><button className="close-dialog" aria-label="Close details" autoFocus onClick={closeModal}><X size={20}/></button>{modal.kind==="project"?<ProjectContent key={modal.index} index={modal.index}/>:<ExperienceContent key={modal.index} index={modal.index}/>}</div>)}
    </dialog>
    <div className={`toast ${toast?"visible":""}`} role="status">{toast&&<><Check size={16}/>{toast}</>}</div>
  </>;
}
