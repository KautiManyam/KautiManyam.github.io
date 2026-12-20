"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { ArrowUpRight, X, Search, Copy, Check, ChevronDown, ArrowDown, Mail } from "lucide-react";
import { contact, experience, projects, technicalStack, type Discipline } from "../app/profile";
import { TypingIntro } from "./TypingIntro";
import { SnowflakeDiagram, OrderDiagram, RootsDiagram, NFLDiagram, SimplePipeline } from "./Architecture";
import { CommandPalette, type Command } from "./CommandPalette";
import { ProjectTelemetry } from "./Telemetry";
import { LapHud } from "./LapHud";
import { LightsOut } from "./LightsOut";
import { StintChart } from "./StintChart";
import { TeamRadio } from "./TeamRadio";
import { TrackTelemetry } from "./TrackTelemetry";

const slides = [
  { id: "top", title: "Overview" },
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
  { index: 0, name: "Delta Air Lines", metric: "Spring 2027", measure: "Innovation team", pipeline: ["Personal AI agent protocols", "Prototype research"], planned: true },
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
    <div className="inspect-header"><p className="section-index">{project.field}</p><h2 id="dialog-title">{project.title}</h2><div className="inspect-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div><p className="inspect-description">{project.description}</p><Tags items={project.stack}/><ProjectLinks index={index}/></div>
    {Diagram ? <Diagram/> : <SimplePipeline label="Architecture" steps={system.pipeline!}/>}
  </>;
}
function ExperienceContent({ index }: { index: number }) {
  const job = experience[index];
  const role = roles.find(role=>role.index===index)!;
  return <>
    <div className="inspect-header"><p className="section-index">{job.date}</p><h2 id="dialog-title">{job.company}</h2><p className="inspect-role">{job.role}</p><div className="inspect-metric"><strong>{role.metric}</strong><span>{role.measure}</span></div>
      <ul className="inspect-points">{job.points.map(point=><li key={point}>{point}</li>)}</ul>{job.href && <a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}</div>
    <SimplePipeline label={role.planned ? "Planned research focus" : "Architecture"} steps={role.pipeline}/>
  </>;
}

function spotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--spot-x", `${event.clientX-bounds.left}px`);
  event.currentTarget.style.setProperty("--spot-y", `${event.clientY-bounds.top}px`);
}

function SectorHeading({ number, tag, title, children }: {number:string;tag:string;title:string;children?:ReactNode}) {
  return <div className="sector-heading reveal">
    <div className="sector-title"><span className="sector-index"><b>S{number}</b> // {tag}</span><h2><span className="mask"><span>{title}</span></span></h2></div>
    <span className="sector-rule" aria-hidden="true"/>{children}
  </div>;
}

const views: { id: Discipline | null; label: string; short: string }[] = [
  { id: null, label: "All work", short: "All" },
  { id: "swe", label: "Software Engineering", short: "SWE" },
  { id: "ml", label: "Machine Learning", short: "ML" },
];
function EngineerView({ focus, onChange, compact = false }: { focus: Discipline | null; onChange: (d: Discipline | null) => void; compact?: boolean }) {
  return <div className={`engineer-view ${compact ? "compact" : ""}`} role="group" aria-label="Highlight work by discipline">
    {!compact && <span className="ev-label">Engineer view</span>}
    <div className="ev-options">{views.map(v => <button type="button" key={v.short} aria-pressed={focus === v.id} onClick={() => onChange(v.id)}>
      {compact ? v.short : v.label}
    </button>)}</div>
  </div>;
}
const disciplineName: Record<Discipline, string> = { swe: "SWE", ml: "ML" };

export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [modal,setModal] = useState<Modal|null>(null);
  const [tech,setTech] = useState<string|null>(null);
  const [hoverTech,setHoverTech] = useState<string|null>(null);
  const [toast,setToast] = useState("");
  const [focus,setFocus] = useState<Discipline|null>(null);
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
    try{await navigator.clipboard.writeText(contact.email);notify("Copied email");}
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
    return()=>{window.removeEventListener("keydown",onKey);window.removeEventListener("hashchange",hash);if(toastTimer.current)clearTimeout(toastTimer.current);};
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

  function jump(id:string){closeModal();location.hash=id;}
  const inspect=(detail:Detail)=>openModal(detail);
  const commands:Command[]=[
    ...slides.map(slide=>({id:slide.id,title:slide.title,category:"Navigate",run:()=>jump(slide.id)})),
    {id:"resume",title:"Open Resume.pdf",category:"Action",keywords:"CV download",run:()=>{closeModal();location.href=contact.resume;}},
    {id:"email",title:"Copy email",category:"Action",keywords:contact.email,run:()=>{closeModal();void copyEmail();}},
    {id:"github",title:"GitHub",category:"Link",run:()=>{location.href=contact.github;}},
    {id:"linkedin",title:"LinkedIn",category:"Link",run:()=>{location.href=contact.linkedin;}},
    {id:"view-swe",title:"Show software engineering work",category:"Engineer view",keywords:"swe backend systems c++",run:()=>{setFocus("swe");jump("projects");}},
    {id:"view-ml",title:"Show machine learning work",category:"Engineer view",keywords:"ml ai models research",run:()=>{setFocus("ml");jump("projects");}},
    ...systems.map(system=>({id:`project-${system.key}`,title:projects[system.index].title,category:"Project",keywords:system.technologies.join(" "),run:()=>inspect({kind:"project",index:system.index})})),
    ...roles.map(role=>({id:`role-${role.index}`,title:role.name,category:"Experience",keywords:experience[role.index].role,run:()=>inspect({kind:"experience",index:role.index})})),
    ...Array.from(new Set(stackGroups.flatMap(([,items])=>[...items]))).map((item,i)=>({id:`skill-${i}`,title:item,category:"Skill",run:()=>{setTech(item);jump("skills");}})),
  ];
  const selected=hoverTech??tech;
  const linked=selected?systems.filter(system=>system.technologies.includes(selected)):[];
  const copyButton=<button type="button" className="text-action" onClick={()=>void copyEmail()}>{toast==="Copied email"?<Check size={15}/>:<Copy size={15}/>} Copy Email</button>;
  const paletteButton=<button type="button" className="shortcut" aria-label="Open command palette" onClick={()=>openModal({kind:"command"})}><Search size={14}/><kbd>⌘ K</kbd></button>;

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top"><span className="brand-mark">K</span><span className="brand-name">Kautilya Manyam</span></a>
      <nav className="section-nav" aria-label="Sections">{slides.map(slide=><a href={`#${slide.id}`} key={slide.id}>{slide.title}</a>)}</nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}{paletteButton}</nav>
    </div></header>
    <LapHud/>
    <main id="main">
      <section className="hero" id="top">
        <div className="shell hero-grid">
          <div className="hero-content">
            <div className="hero-kicker"><LightsOut/><span className="sector-index"><b>S01</b> // OVERVIEW</span></div>
            <h1 className="launch"><span className="mask"><span>Kautilya</span></span> <span className="mask"><span>Manyam</span></span></h1>
            <p className="discipline launch">Software Engineering <span>&amp;</span> Machine Learning</p>
            <p className="hero-role launch"><span>CS at Georgia Tech</span><i aria-hidden="true"/><span>Incoming AI Engineering Intern at Delta Air Lines</span></p>
            <div className="launch"><TypingIntro/></div>
            <div className="quick-actions launch">{resume}{socials}{copyButton}{paletteButton}</div>
          </div>
          <div className="hero-telemetry launch"><TrackTelemetry/></div>
        </div>
        <div className="shell">
          <div className="status-strip launch">
            <div><span>LOC</span><strong>Atlanta, GA</strong></div>
            <div><span>GPA</span><strong>3.89 / 4.00 <em>· Georgia Tech CS ’28</em></strong></div>
            <div><span><i className="dot amber"/>NEXT</span><strong>Delta Air Lines <em>· Jan–Apr 2027</em></strong></div>
            <div><span><i className="dot green"/>SEEKING</span><strong>Summer 2027 <em>· SWE &amp; ML internships</em></strong></div>
          </div>
          <div className="hero-foot launch">
            <EngineerView focus={focus} onChange={setFocus}/>
            <a className="hero-scroll" href="#projects">Start lap <ArrowDown size={15}/></a>
          </div>
        </div>
      </section>

      <div className="shell">
      <section id="projects" className="page-section">
        <SectorHeading number="02" tag="PROJECTS" title="Selected work"><EngineerView compact focus={focus} onChange={setFocus}/></SectorHeading>
        <div className="project-grid">{systems.map((system,i)=>{
          const project=projects[system.index];
          const dim=focus!==null&&!project.tracks.includes(focus);
          return <article className={`project-card reveal ${i<2?"flagship":""} ${linked.includes(system)?"system-highlight":""} ${dim?"is-dim":""} ${focus&&!dim?"is-focus":""}`} key={system.key} id={`system-${system.key}`} onPointerMove={spotlight} onClick={event=>{if(event.target instanceof Element && !event.target.closest("button,a,input,select"))inspect({kind:"project",index:system.index})}}>
            <span className="corner tl" aria-hidden="true"/><span className="corner br" aria-hidden="true"/>
            <div className="project-top"><span className="position">P{i+1}</span><span className="system-category">{project.field}</span><span className="disciplines">{project.tracks.map(t=><span key={t} className={`disc disc-${t}`}>{disciplineName[t]}</span>)}</span></div>
            <h3>{project.title==="Roots"?"Roots Speech Translation":project.title}</h3>
            <div className="project-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
            <p className="card-summary">{system.summary}</p>
            <ProjectTelemetry index={system.index}/>
            <div className="project-bottom"><Tags items={project.stack}/><button className="inspect-link" aria-label={`Inspect ${project.title}`} onClick={()=>inspect({kind:"project",index:system.index})}>Inspect <ArrowUpRight size={13}/></button></div>
          </article>;
        })}</div>
      </section>

      <section id="experience" className="page-section">
        <SectorHeading number="03" tag="EXPERIENCE" title="Experience"/>
        <div className="reveal"><StintChart order={roles.map(r=>r.index)} focus={focus} onInspect={index=>inspect({kind:"experience",index})}/></div>
        <div className="experience-list">{roles.map(role=>{
          const job=experience[role.index];
          const dim=focus!==null&&!job.tracks.includes(focus);
          return <details className={`experience-item reveal ${dim?"is-dim":""}`} key={role.index}>
            <summary><span className="experience-date">{job.date}{job.planned&&<em className="pill-incoming">Incoming</em>}{!job.end&&<em className="pill-live">Live</em>}</span><span className="experience-place"><strong>{job.company}</strong><span>{job.role}</span></span><span className="experience-metric"><strong>{role.metric}</strong><span>{role.measure}</span></span><ChevronDown size={17}/></summary>
            <div className="experience-details"><ul>{job.points.map(point=><li key={point}>{point}</li>)}</ul><div className="experience-actions">{job.href&&<a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}<button className="inspect-link" onClick={()=>inspect({kind:"experience",index:role.index})}>Inspect architecture <ArrowUpRight size={14}/></button></div></div>
          </details>;
        })}</div>
      </section>

      <div className="reveal"><TeamRadio/></div>

      <section id="skills" className="page-section stack-section">
        <SectorHeading number="04" tag="CAR SETUP" title="Technical stack"/>
        <p className="stack-hint">Hover or select a technology to light up the projects that use it.</p>
        <div className="stack-contact"><div className="stack-grid">{stackGroups.map(([group,items])=><article className="stack-card" key={group}><h3>{group}</h3><div className="tags">{items.map(item=><button className="tag tech-button" key={item} aria-pressed={tech===item} onMouseEnter={()=>setHoverTech(item)} onMouseLeave={()=>setHoverTech(null)} onFocus={()=>setHoverTech(item)} onBlur={()=>setHoverTech(null)} onClick={()=>setTech(current=>current===item?null:item)}>{item}</button>)}</div></article>)}</div>
          <article className="connections" aria-live="polite"><p className="connections-title">{selected?<>Projects using <b>{selected}</b></>:"Project connections"}</p>{selected ? (linked.length?linked.map(system=><button key={system.key} className="linked-system" onClick={()=>inspect({kind:"project",index:system.index})}><span>{projects[system.index].title}</span><ArrowUpRight size={14}/></button>):<span className="connections-empty">No featured project lists {selected} yet.</span>):<span className="connections-empty">Select a technology to see where it ships.</span>}</article>
        </div>
      </section>

      <section id="contact" className="contact reveal">
        <span className="sector-index"><b>PIT</b> // CONTACT</span>
        <h2>Box, box.</h2>
        <p>I’m looking for Summer 2027 internships in software engineering and machine learning. If you’re hiring, I’d like to hear about the team.</p>
        <div className="contact-actions"><a className="resume primary-mail" href={`mailto:${contact.email}`}><Mail size={15}/> {contact.email}</a>{copyButton}{resume}{socials}</div>
      </section>
      <footer className="site-footer"><span>© 2026 Kautilya Manyam · Designed and built in Atlanta with Next.js and TypeScript.</span><a href="#top">Back to grid ↑</a></footer>
      </div>
    </main>

    <dialog ref={dialog} className={modal?.kind==="command"?"dialog command-dialog":"dialog inspect-dialog"} aria-label={modal?.kind==="command"?"Command palette":undefined} aria-labelledby={modal?.kind==="command"?undefined:"dialog-title"} onCancel={event=>{event.preventDefault();closeModal()}} onClick={event=>{if(event.target===event.currentTarget)closeModal()}} onClose={()=>{if(!dialog.current?.open){setModal(null);document.documentElement.classList.remove("modal-open")}}}>
      {modal&&(modal.kind==="command"?<CommandPalette commands={commands}/>:<div className="dialog-panel"><button className="close-dialog" aria-label="Close details" autoFocus onClick={closeModal}><X size={20}/></button>{modal.kind==="project"?<ProjectContent key={modal.index} index={modal.index}/>:<ExperienceContent key={modal.index} index={modal.index}/>}</div>)}
    </dialog>
    <div className={`toast ${toast?"visible":""}`} role="status">{toast&&<><Check size={16}/>{toast}</>}</div>
  </>;
}
