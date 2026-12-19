"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X, GraduationCap, BriefcaseBusiness, Code2, Search, Copy, Check } from "lucide-react";
import { contact, experience, projects, technicalStack } from "../app/profile";
import { TypingIntro } from "./TypingIntro";
import { SnowflakeDiagram, OrderDiagram, RootsDiagram, NFLDiagram, SimplePipeline } from "./Architecture";
import { CommandPalette, type Command } from "./CommandPalette";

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
  { index: 0, name: "Delta Air Lines", metric: "Incoming", measure: "Innovation team", pipeline: ["Personal AI agent protocols", "Prototype research"], planned: true },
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
function SlideTitle({ index }: { index: number }) {
  return <div className="slide-heading"><h2><span className="section-index">0{index+1} //</span> {slides[index].title}</h2></div>;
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
    <div className="inspect-header"><p className="section-index">{job.date}{job.incoming && " · Incoming"}</p><h2 id="dialog-title">{job.company}</h2><p className="inspect-role">{job.role}</p><div className="inspect-metric"><strong>{role.metric}</strong><span>{role.measure}</span></div>
      <ul className="inspect-points">{job.points.map(point=><li key={point}>{point}</li>)}</ul>{job.href && <a href={job.href} className="project-link">Source <ArrowUpRight size={14}/></a>}</div>
    <SimplePipeline label={role.planned ? "Planned research focus" : "Architecture"} steps={role.pipeline}/>
  </>;
}

export function Portfolio({ resume, socials, compactSocials }: { resume: ReactNode; socials: ReactNode; compactSocials: ReactNode }) {
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [tech, setTech] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const index = useRef(0);
  const mobileRef = useRef(false);
  const wheel = useRef({ last:0, accumulated:0, consumed:false, moved:0 });
  const touch = useRef<{x:number;y:number} | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = useCallback((requested: number) => {
    const next = Math.max(0, Math.min(slides.length-1,requested));
    if(next!==index.current && document.activeElement?.closest(".slide")) {
      document.querySelector<HTMLAnchorElement>(`.section-nav a[href="#${slides[next].id}"]`)?.focus({preventScroll:true});
    }
    index.current=next;
    setActive(next);
    history.replaceState(null,"",`#${slides[next].id}`);
    if(mobileRef.current) window.scrollTo({top:0,behavior:"instant"});
  },[]);

  function openModal(next: Modal) {
    setModal(next);
    if (!dialog.current?.open) dialog.current?.showModal();
    document.documentElement.classList.add("modal-open");
  }

  const closeModal = () => {
    dialog.current?.close();
    setModal(null);
    document.documentElement.classList.remove("modal-open");
  };

  const notify = useCallback((message: string) => {
    setToast(message);
    if(toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(""),2200);
  },[]);

  async function copyEmail() {
    try {await navigator.clipboard.writeText(contact.email);notify("Copied email");}
    catch {notify(contact.email);}
  }

  useEffect(()=>{
    const media=matchMedia("(max-width: 760px), (max-height: 600px)");
    function mode(){mobileRef.current=media.matches;setMobile(media.matches);}
    function hash(){
      const value=location.hash.slice(1);
      const found=slides.findIndex(slide=>slide.id===value);
      if(found>=0) go(found);
      else if(value.startsWith("system-")){
        const system=systems.find(item=>`system-${item.key}`===value);
        go(1);
        if(system){setModal({kind:"project",index:system.index});dialog.current?.showModal();document.documentElement.classList.add("modal-open");}
      }
    }
    mode();hash();
    media.addEventListener("change",mode);
    window.addEventListener("hashchange",hash);
    function onKey(event:KeyboardEvent) {
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();
        setModal({kind:"command"});
        if(!dialog.current?.open)dialog.current?.showModal();
        document.documentElement.classList.add("modal-open");
        return;
      }
      if(dialog.current?.open||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.repeat)return;
      if(event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)))return;
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();go(index.current+(event.key==="ArrowRight"?1:-1));}
    }
    function onWheel(event:WheelEvent){
      if(mobileRef.current||dialog.current?.open||event.ctrlKey)return;
      const horizontal=Math.abs(event.deltaX)>Math.abs(event.deltaY);
      const delta=(horizontal?event.deltaX:event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?window.innerHeight:1);
      if(!delta)return;
      const slide=document.getElementById(slides[index.current].id);
      if(!horizontal&&slide&&slide.scrollHeight>slide.clientHeight+1&&(delta>0?slide.scrollTop+slide.clientHeight<slide.scrollHeight-1:slide.scrollTop>1)){
        if(!(event.target instanceof Node&&slide.contains(event.target))){event.preventDefault();slide.scrollTop+=delta;}
        return;
      }
      event.preventDefault();
      const now=performance.now(),state=wheel.current;
      if(now-state.last>170){state.accumulated=0;state.consumed=false;}
      state.last=now;
      if(state.consumed||now-state.moved<420)return;
      state.accumulated+=delta;
      if(Math.abs(state.accumulated)>=38){state.consumed=true;state.moved=now;go(index.current+Math.sign(state.accumulated));}
    }
    window.addEventListener("keydown",onKey);
    window.addEventListener("wheel",onWheel,{passive:false});
    return()=>{media.removeEventListener("change",mode);window.removeEventListener("hashchange",hash);window.removeEventListener("keydown",onKey);window.removeEventListener("wheel",onWheel);if(toastTimer.current)clearTimeout(toastTimer.current);};
  },[go]);

  function jump(i:number) {closeModal();go(i);}
  function inspect(detail:Detail){go(detail.kind==="project"?1:2);openModal(detail);}
  const commands: Command[] = [
    ...slides.map((slide,i)=>({id:`slide-${i}`,title:slide.title,category:"Navigate",run:()=>jump(i)})),
    {id:"resume",title:"Open Resume.pdf",category:"Action",keywords:"CV download",run:()=>{closeModal();window.location.href=contact.resume;}},
    {id:"email",title:"Copy email",category:"Action",keywords:contact.email,run:()=>{closeModal();void copyEmail();}},
    {id:"github",title:"GitHub",category:"Link",run:()=>{window.location.href=contact.github;}},
    {id:"linkedin",title:"LinkedIn",category:"Link",run:()=>{window.location.href=contact.linkedin;}},
    ...systems.map(system=>({id:`project-${system.key}`,title:projects[system.index].title,category:"Project",keywords:system.technologies.join(" "),run:()=>inspect({kind:"project",index:system.index})})),
    ...roles.map(role=>({id:`role-${role.index}`,title:role.name,category:"Experience",keywords:experience[role.index].role,run:()=>inspect({kind:"experience",index:role.index})})),
    ...Array.from(new Set(stackGroups.flatMap(([,items])=>[...items]))).map((item,i)=>({id:`skill-${i}`,title:item,category:"Skill",run:()=>{setTech(item);jump(3);}})),
  ];

  const linked=tech?systems.filter(system=>system.technologies.includes(tech)):[];
  const copyButton=<button className="text-action" type="button" onClick={()=>void copyEmail()}>{toast==="Copied email"?<Check size={15}/>:<Copy size={15}/>} Copy Email</button>;
  const paletteButton=<button className="shortcut" type="button" aria-label="Open command palette" onClick={()=>openModal({kind:"command"})}><Search size={14}/><kbd>⌘ K</kbd></button>;

  return <div className="deck">
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar"><div className="nav-shell">
      <a className="brand" href="#top" onClick={e=>{e.preventDefault();go(0)}}><span className="brand-mark">K</span> Kautilya Manyam</a>
      <nav className="section-nav" aria-label="Sections">{slides.map((slide,i)=><a key={slide.id} href={`#${slide.id}`} aria-current={active===i?"page":undefined} onClick={e=>{e.preventDefault();go(i)}}>{i===3?"Stack":slide.title}</a>)}</nav>
      <nav className="nav-actions" aria-label="Contact and résumé">{compactSocials}{resume}{paletteButton}</nav>
    </div></header>
    <main id="main" className="stage" onTouchStart={event=>{touch.current=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;}} onTouchCancel={()=>{touch.current=null}} onTouchEnd={event=>{
      const start=touch.current;touch.current=null;if(!start||!event.changedTouches.length)return;
      const dx=event.changedTouches[0].clientX-start.x,dy=event.changedTouches[0].clientY-start.y;
      if(Math.abs(dx)>75&&Math.abs(dx)>Math.abs(dy)*1.7)go(index.current+(dx<0?1:-1));
    }}>
      <div className="track" style={{"--slide":active} as React.CSSProperties}>
        <section className="slide" id="top" aria-label="Overview" aria-hidden={active!==0} inert={active!==0} hidden={mobile&&active!==0}>
          <div className="slide-inner overview">
            <div className="hero-content"><h1>Kautilya Manyam</h1><p className="identity">CS at Georgia Tech · Incoming AI Engineering Intern at Delta Air Lines</p><TypingIntro active={active===0}/><div className="quick-actions">{resume}{socials}{copyButton}{paletteButton}</div></div>
            <div className="credentials-bento">
              <article className="proof-tile"><GraduationCap size={22}/><div><p>Education</p><h3>Georgia Tech CS &apos;28</h3><span>3.89 / 4.00 GPA</span></div></article>
              <article className="proof-tile"><BriefcaseBusiness size={21}/><div><p>Incoming · Jan–Apr 2027</p><h3>Delta Air Lines</h3><span>AI Engineering Intern</span></div></article>
              <article className="proof-tile"><Code2 size={21}/><div><p><i className="status-dot"/> Currently building</p><h3>Sensor telemetry</h3><span>HyTech Racing · Driverless Formula SAE</span></div></article>
            </div>
          </div>
        </section>
        <section className="slide" id="projects" aria-label="Projects" aria-hidden={active!==1} inert={active!==1} hidden={mobile&&active!==1}>
          <div className="slide-inner"><SlideTitle index={1}/><div className="project-grid">{systems.map(system=>{
            const project=projects[system.index];
            return <button className={`bento-card project-card ${linked.includes(system)?"system-highlight":""}`} key={system.key} aria-label={`Inspect ${project.title}`} aria-haspopup="dialog" onClick={()=>inspect({kind:"project",index:system.index})}>
              <span className="card-header"><span className="system-category">{project.field}</span><ArrowUpRight size={17}/></span>
              <h3>{project.title==="Roots"?"Roots Speech Translation":project.title}</h3><strong className="card-metric">{project.metric}</strong><span className="measure">{project.measure}</span><p className="card-summary">{system.summary}</p><Tags items={project.stack}/>
            </button>;
          })}</div></div>
        </section>
        <section className="slide" id="experience" aria-label="Experience" aria-hidden={active!==2} inert={active!==2} hidden={mobile&&active!==2}>
          <div className="slide-inner"><SlideTitle index={2}/><div className="experience-grid">{roles.map(role=>{
            const job=experience[role.index];
            return <button className="bento-card experience-card" key={role.index} aria-label={`Inspect ${job.company}`} aria-haspopup="dialog" onClick={()=>inspect({kind:"experience",index:role.index})}>
              <span className="card-header"><span className="system-category">{job.date}</span><ArrowUpRight size={17}/></span><h3>{role.name}</h3><span className="card-role">{job.role}</span><strong className="card-metric">{role.metric}</strong><span className="measure">{role.measure}</span>
            </button>;
          })}</div></div>
        </section>
        <section className="slide" id="skills" aria-label="Stack and Contact" aria-hidden={active!==3} inert={active!==3} hidden={mobile&&active!==3}>
          <div className="slide-inner"><SlideTitle index={3}/><div className="stack-contact"><div className="stack-grid">{stackGroups.map(([group,items])=><article key={group} className="stack-card"><h3>{group}</h3><div className="tags">{items.map(item=><button key={item} className="tag tech-button" aria-pressed={tech===item} onClick={()=>setTech(value=>value===item?null:item)}>{item}</button>)}</div></article>)}</div><div className="stack-side">
            <article className="proof-tile contact-card"><p>Contact</p><h3>Atlanta, GA</h3><a href={`mailto:${contact.email}`}>{contact.email}</a><div className="contact-actions">{socials}{copyButton}{resume}</div></article>
            <article className="proof-tile connections"><p>{tech?`Projects using ${tech}`:"Project connections"}</p>{tech ? (linked.length ? linked.map(system=><button key={system.key} className="linked-system" onClick={()=>inspect({kind:"project",index:system.index})}>{projects[system.index].title}<ArrowUpRight size={14}/></button>) : <span>No featured project listed for this skill.</span>) : <span>Select a technology to view related projects.</span>}</article>
          </div></div></div>
        </section>
      </div>
    </main>
    <footer className="progress-bar"><div className="progress-shell"><button className="step" aria-label="Previous slide" disabled={active===0} onClick={()=>go(active-1)}><ArrowLeft size={18}/><span>Previous</span></button><div className="progress-center"><div className="dots">{slides.map((slide,i)=><button key={slide.id} aria-label={`Go to ${slide.title}`} aria-current={active===i?"step":undefined} onClick={()=>go(i)}><i/></button>)}</div><span className="counter" aria-live="polite">0{active+1} / 04</span></div><button className="step next" aria-label="Next slide" disabled={active===3} onClick={()=>go(active+1)}><span>Next</span><ArrowRight size={18}/></button></div></footer>
    <dialog ref={dialog} className={modal?.kind==="command"?"dialog command-dialog":"dialog inspect-dialog"} aria-label={modal?.kind==="command"?"Command palette":undefined} aria-labelledby={modal?.kind==="command"?undefined:"dialog-title"} onCancel={event=>{event.preventDefault();closeModal()}} onClick={event=>{if(event.target===event.currentTarget)closeModal()}} onClose={()=>{if(!dialog.current?.open){setModal(null);document.documentElement.classList.remove("modal-open")}}}>
      {modal && (modal.kind==="command"?<CommandPalette commands={commands}/>:<div className="dialog-panel"><button className="close-dialog" aria-label="Close details" autoFocus onClick={closeModal}><X size={20}/></button>{modal.kind==="project"?<ProjectContent key={modal.index} index={modal.index}/>:<ExperienceContent key={modal.index} index={modal.index}/>}</div>)}
    </dialog>
    <div className={`toast ${toast?"visible":""}`} role="status">{toast&&<><Check size={16}/>{toast}</>}</div>
  </div>;
}
