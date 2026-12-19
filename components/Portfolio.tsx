"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { ArrowUpRight, X, Search, Copy, Check, ChevronDown, ArrowDown } from "lucide-react";
import { contact, experience, projects, technicalStack } from "../app/profile";
import { TypingIntro } from "./TypingIntro";
import { SnowflakeDiagram, OrderDiagram, RootsDiagram, NFLDiagram, SimplePipeline } from "./Architecture";
import { CommandPalette, type Command } from "./CommandPalette";
import { CircuitProgress, ProjectTelemetry } from "./Telemetry";

const slides = [
  { id: "top", title: "Overview" },
  { id: "projects", title: "Projects" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Stack & Contact" },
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

function SectorHeading({ number, title }: {number:string;title:string}) {
  return <div className="sector-heading reveal"><span className="sector-index">SECTOR {number}</span><h2>{title}</h2><span className="sector-rule" aria-hidden="true"/></div>;
}

export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [modal,setModal] = useState<Modal|null>(null);
  const [tech,setTech] = useState<string|null>(null);
  const [hoverTech,setHoverTech] = useState<string|null>(null);
  const [toast,setToast] = useState("");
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
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("revealed");observer.unobserve(entry.target);}});
    },{threshold:.1});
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
      <a className="brand" href="#top"><span className="brand-mark">K</span> Kautilya Manyam</a>
      <nav className="section-nav" aria-label="Sections">{slides.map(slide=><a href={`#${slide.id}`} key={slide.id}>{slide.id==="skills"?"Stack":slide.title}</a>)}</nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}{paletteButton}</nav>
    </div></header>
    <CircuitProgress/>
    <main className="shell" id="main">
      <section className="hero" id="top">
        <div className="hero-content">
          <p className="sector-index"><i/> SECTOR 01 // OVERVIEW</p>
          <h1>Kautilya<br className="mobile-break"/> Manyam<span>.</span></h1>
          <TypingIntro/>
          <div className="quick-actions">{resume}{socials}{copyButton}{paletteButton}</div>
        </div>
        <div className="status-strip">
          <div><span>LOCATION</span><strong>Atlanta, GA</strong></div>
          <div><span>EDUCATION</span><strong>Georgia Tech CS ’28 · 3.89 / 4.00 GPA</strong></div>
          <div><span><i className="amber-dot"/> SPRING 2027</span><strong>AI Engineering Intern · Delta Air Lines</strong></div>
        </div>
        <a className="hero-scroll" href="#projects">Projects <ArrowDown size={16}/></a>
      </section>

      <section id="projects" className="page-section">
        <SectorHeading number="02" title="Projects"/>
        <div className="project-grid">{systems.map((system,i)=>{
          const project=projects[system.index];
          return <article className={`project-card reveal ${i<2?"flagship":""} ${linked.includes(system)?"system-highlight":""}`} key={system.key} id={`system-${system.key}`} onPointerMove={spotlight} onClick={event=>{if(event.target instanceof Element && !event.target.closest("button,a,input,select"))inspect({kind:"project",index:system.index})}}>
            <div className="project-top"><span className="system-category">{project.field}</span><span className="project-corner" aria-hidden="true">+</span></div>
            <h3>{project.title==="Roots"?"Roots Speech Translation":project.title}</h3>
            <div className="project-metric"><strong>{project.metric}</strong><span>{project.measure}</span></div>
            <p className="card-summary">{system.summary}</p>
            <ProjectTelemetry index={system.index}/>
            <div className="project-bottom"><Tags items={project.stack}/><button className="inspect-link" aria-label={`Inspect ${project.title}`} onClick={()=>inspect({kind:"project",index:system.index})}>Details <ArrowUpRight size={13}/></button></div>
          </article>;
        })}</div>
      </section>

      <section id="experience" className="page-section">
        <SectorHeading number="03" title="Experience"/>
        <div className="experience-list">{roles.map(role=>{
          const job=experience[role.index];
          return <details className="experience-item reveal" key={role.index}>
            <summary><span className="experience-date">{job.date}</span><span className="experience-place"><strong>{job.company}</strong><span>{job.role}</span></span><span className="experience-metric"><strong>{role.metric}</strong><span>{role.measure}</span></span><ChevronDown size={17}/></summary>
            <div className="experience-details"><ul>{job.points.map(point=><li key={point}>{point}</li>)}</ul><div className="experience-actions">{job.href&&<a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}<button className="inspect-link" onClick={()=>inspect({kind:"experience",index:role.index})}>Inspect architecture <ArrowUpRight size={14}/></button></div></div>
          </details>;
        })}</div>
      </section>

      <section id="skills" className="page-section stack-section">
        <h2>Technical stack</h2>
        <div className="stack-contact"><div className="stack-grid">{stackGroups.map(([group,items])=><article className="stack-card" key={group}><h3>{group}</h3><div className="tags">{items.map(item=><button className="tag tech-button" key={item} aria-pressed={tech===item} onMouseEnter={()=>setHoverTech(item)} onMouseLeave={()=>setHoverTech(null)} onFocus={()=>setHoverTech(item)} onBlur={()=>setHoverTech(null)} onClick={()=>setTech(current=>current===item?null:item)}>{item}</button>)}</div></article>)}</div><div className="stack-side">
          <article className="contact-card"><p className="section-index">Contact</p><a href={`mailto:${contact.email}`}>{contact.email}</a><div className="contact-actions">{socials}{copyButton}{resume}</div></article>
          <article className="connections"><p>{selected?`Projects using ${selected}`:"Project connections"}</p>{selected ? (linked.length?linked.map(system=><button key={system.key} className="linked-system" onClick={()=>inspect({kind:"project",index:system.index})}>{projects[system.index].title}<ArrowUpRight size={14}/></button>):<span>No featured project listed for this skill.</span>):<span>Select a technology to view associated projects.</span>}</article>
        </div></div>
      </section>
      <footer className="site-footer"><a href={`mailto:${contact.email}`}>{contact.email}</a><a href="#top">Back to top ↑</a></footer>
    </main>

    <dialog ref={dialog} className={modal?.kind==="command"?"dialog command-dialog":"dialog inspect-dialog"} aria-label={modal?.kind==="command"?"Command palette":undefined} aria-labelledby={modal?.kind==="command"?undefined:"dialog-title"} onCancel={event=>{event.preventDefault();closeModal()}} onClick={event=>{if(event.target===event.currentTarget)closeModal()}} onClose={()=>{if(!dialog.current?.open){setModal(null);document.documentElement.classList.remove("modal-open")}}}>
      {modal&&(modal.kind==="command"?<CommandPalette commands={commands}/>:<div className="dialog-panel"><button className="close-dialog" aria-label="Close details" autoFocus onClick={closeModal}><X size={20}/></button>{modal.kind==="project"?<ProjectContent key={modal.index} index={modal.index}/>:<ExperienceContent key={modal.index} index={modal.index}/>}</div>)}
    </dialog>
    <div className={`toast ${toast?"visible":""}`} role="status">{toast&&<><Check size={16}/>{toast}</>}</div>
  </>;
}
