import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check, ChevronRight, Command, Copy, Cpu, Database, FileDown, Flag, FlaskConical, Github, Home, Linkedin, Mail, Moon, Plus, School, Search, Sprout, Sun, Volume2, VolumeX, Wrench, X, Pickaxe, Monitor } from 'lucide-react';
import { content, visibleLinks, type Project } from './content';
import s from './App.module.css';

const World = lazy(() => import('./World'));
const icons = [Home, FlaskConical, Sprout, Cpu, Database, Flag, School, Wrench, Mail];
const linkIcons = [FileDown, Github, Linkedin, Mail];
const readPreference = () => {
  if (new URLSearchParams(window.location.search).get('view') === 'classic') return true;
  if (new URLSearchParams(window.location.search).get('view') === 'world') return false;
  try { const saved = localStorage.getItem('kauti-view'); if (saved) return saved === 'classic'; } catch { /* Private browsing still works. */ }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function CubeLogo() {
  return <svg width="34" height="37" viewBox="0 0 34 37" aria-hidden="true"><path fill="#8eaf66" d="m17 1 16 9-16 9L1 10z"/><path fill="#416b48" d="m1 10 16 9v17L1 27z"/><path fill="#284e3a" d="m17 19 16-9v17l-16 9z"/><path fill="#d8e8ad" d="m8 9 9-5 9 5-9 5z"/><path fill="#a2bd79" d="M4 14v6l5 3v-6zm17 8v6l4-3v-6z"/></svg>;
}

function ProjectPanel({ project }: { project: Project }) {
  const [customImage, setCustomImage] = useState(true);
  return <>
    <div className={s.projectPreview} aria-hidden="true">
      <img src={`./projects/${project.image}${customImage ? '.png' : '-voxel.svg'}`} onError={() => setCustomImage(false)} alt="" loading="lazy" />
      <span className={s.previewLabel}>FIELD NOTES / {project.id.toUpperCase()}</span>
    </div>
    <p className={s.eyebrow}>{project.eyebrow}</p>
    <h3 className={s.projectTitle}>{project.title}</h3>
    <p className={s.lead}>{project.summary}</p>
    <div className={s.projectMetric}><strong>{project.metric}</strong><span>{project.metricLabel}</span></div>
    <ul className={s.bullets}>{project.bullets.map(b => <li key={b}>{b}</li>)}</ul>
    {project.role && <p className={s.role}><strong>My part</strong> {project.role}</p>}
    {project.caveat && <p className={s.caveat}>{project.caveat}</p>}
    <ul className={s.chips} aria-label="Technologies">{project.stack.map(t => <li key={t}>{t}</li>)}</ul>
    <div className={s.projectLinks}>{visibleLinks(project.links).map(l => <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}<ArrowUpRight size={16} /></a>)}</div>
  </>;
}

export default function App() {
  const [classic, setClassic] = useState(readPreference);
  const [night, setNight] = useState(false);
  const [sound, setSound] = useState(false);
  const [place, setPlace] = useState(false);
  const [easter, setEaster] = useState(false);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCommand, setSelectedCommand] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [canRender, setCanRender] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [toast, setToast] = useState('');
  const [loadingTip, setLoadingTip] = useState(0);
  const [skill, setSkill] = useState<string>(content.skills[0].items[0].name);
  const progressRef = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const commandInput = useRef<HTMLInputElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const visited = useRef(new Set([0]));

  const changeView = useCallback((value: boolean) => {
    setClassic(value);
    try { localStorage.setItem('kauti-view', value ? 'classic' : 'world'); } catch { /* Preference is optional. */ }
  }, []);
  const jump = useCallback((id: string) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    setPalette(false);
  }, []);
  const playSound = useCallback(() => {
    if (!sound) return;
    try {
      audio.current ??= new AudioContext();
      void audio.current.resume();
      const osc = audio.current.createOscillator(), gain = audio.current.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(420, audio.current.currentTime);
      osc.frequency.exponentialRampToValueAtTime(210, audio.current.currentTime + .12);
      gain.gain.setValueAtTime(.04, audio.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audio.current.currentTime + .16);
      osc.connect(gain).connect(audio.current.destination); osc.start(); osc.stop(audio.current.currentTime + .18);
    } catch { /* Sound never gates navigation. */ }
  }, [sound]);
  useEffect(() => { window.addEventListener('kauti-block', playSound); return () => window.removeEventListener('kauti-block', playSound); }, [playSound]);
  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    if (classic) return;
    const timer = window.setTimeout(() => {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const lowPower = (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2;
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      if (!gl || lowPower) { setFallback(true); return; }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      setCanRender(true);
    }, 120);
    return () => clearTimeout(timer);
  }, [classic]);
  useEffect(() => {
    if (sceneReady || classic || fallback) return;
    const timer = setInterval(() => setLoadingTip(t => (t + 1) % content.ui.loading.length), 1800);
    return () => clearInterval(timer);
  }, [sceneReady, classic, fallback]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const nodes = content.biomes.map(b => document.getElementById(b.id)!);
      const y = window.scrollY + window.innerHeight * .34;
      let index = 0;
      nodes.forEach((node, i) => { if (node.offsetTop <= y) index = i; });
      const top = nodes[index].offsetTop;
      const next = nodes[index + 1]?.offsetTop ?? (document.documentElement.scrollHeight - window.innerHeight);
      const fraction = Math.max(0, Math.min(1, (window.scrollY - top) / Math.max(1, next - top)));
      progressRef.current = Math.min(8, index + fraction);
      setActive(index);
      setProgress(Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule); update();
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, [classic]);
  useEffect(() => {
    if (!visited.current.has(active) && !classic) {
      visited.current.add(active);
      setToast(`Advancement made: ${active === 1 ? content.research.title : content.biomes[active].name}`);
    }
  }, [active, classic]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3200); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const editing = event.target instanceof HTMLElement && (event.target.matches('input, textarea, select') || event.target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPalette(p => !p); return; }
      if (editing || event.metaKey || event.ctrlKey || event.altKey || palette) return;
      if (event.key === '/') { event.preventDefault(); setPalette(true); }
      if (event.key.toLowerCase() === 's') changeView(!classic);
      if (event.key.toLowerCase() === 'b') { setEaster(e => !e); setToast('A little signature, one block at a time.'); }
      if (/^[1-9]$/.test(event.key)) jump(content.biomes[Number(event.key) - 1].id);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [classic, palette, changeView, jump]);
  useEffect(() => {
    if (palette) { previousFocus.current = document.activeElement as HTMLElement; dialog.current?.showModal(); commandInput.current?.focus(); }
    else { dialog.current?.close(); previousFocus.current?.focus(); setQuery(''); setSelectedCommand(0); }
  }, [palette]);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(content.email); setToast(content.ui.copied); }
    catch { setToast(content.ui.copyFailed); }
  };
  const commands = [
    ...content.biomes.map(b => ({ command: `/tp ${b.id}`, title: b.name, run: () => jump(b.id) })),
    { command: '/tp projects', title: 'Selected projects', run: () => jump('roots') },
    { command: '/resume', title: 'Open resume PDF', run: () => { window.open('./resume.pdf', '_blank', 'noopener,noreferrer'); setPalette(false); } },
    { command: '/time day', title: 'Let the sunshine in', run: () => { setNight(false); setPalette(false); } },
    { command: '/time night', title: 'A little after-hours building', run: () => { setNight(true); setPalette(false); } },
    { command: '/classic', title: 'Just the essentials', run: () => { changeView(true); setPalette(false); } },
    { command: '/world', title: 'Back to the world', run: () => { changeView(false); setPalette(false); } },
  ].filter(c => `${c.command} ${c.title}`.toLowerCase().includes(query.toLowerCase()));
  const selectedSkill = content.skills.flatMap(g => [...g.items]).find(i => i.name === skill);

  return <div className={`${s.app} ${classic ? s.classic : ''} ${night && !classic ? s.night : ''}`}>
    <a className={s.skip} href="#main">Skip to content</a>
    {!classic && <div className={s.scene} aria-hidden="true">
      <img className={s.fallback} src="./world-fallback.png" alt="" style={{ opacity: !sceneReady || fallback ? 1 : 0 }} />
      {canRender && !fallback && <SceneBoundary onFail={() => setFallback(true)}><Suspense fallback={null}><World progress={progressRef} night={night} place={place} easter={easter} onReady={() => setSceneReady(true)} onFail={() => setFallback(true)} /></Suspense></SceneBoundary>}
    </div>}
    <header className={s.header}>
      <a href="#home" className={s.brand} onClick={e => { e.preventDefault(); jump('home'); }}><CubeLogo /><span>{content.brand}<small>KAUTILYA MANYAM</small></span></a>
      <nav className={s.topNav} aria-label="Main navigation"><a href="#roots">Work</a><a href="#campus">About</a><a href="#contact">Contact <ArrowUpRight size={14} /></a></nav>
      <div className={s.headerControls}>
        <button className={s.viewToggle} onClick={() => changeView(!classic)}><Monitor size={15} /><span>{classic ? content.ui.world : content.ui.classic}</span><kbd>S</kbd></button>
        {!classic && <button className={s.iconButton} aria-label={night ? 'Switch to day' : 'Switch to night'} onClick={() => setNight(n => !n)}>{night ? <Sun size={18} /> : <Moon size={18} />}</button>}
        <button className={`${s.iconButton} ${s.searchButton}`} aria-label="Open command palette" onClick={() => setPalette(true)}><Search size={18} /></button>
      </div>
    </header>

    <main id="main">
      <section id="home" className={s.hero} aria-labelledby="hero-title">
        <div className={s.heroContent}>
          <span className={s.available}><i />{content.ui.availability}</span>
          <p className={s.hello}>{content.ui.greeting}</p>
          <h1 id="hero-title">{content.name.split(' ')[0]}<br /><span>{' '}{content.name.split(' ').slice(1).join(' ')}<span className={s.titleDot}>.</span></span></h1>
          <p className={s.pitch}>{content.pitch}</p>
          <div className={s.heroLinks}>{visibleLinks(content.links).map((link, i) => { const Icon = linkIcons[i]; return <a href={link.href} key={link.label} className={i === 0 ? s.primaryButton : s.secondaryButton} target={link.href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer"><Icon size={16} />{link.label}{i === 0 && <ArrowUpRight size={14} />}</a>; })}</div>
          <p className={s.heroMeta}>{content.education.location}<span>✦</span>{content.ui.shortSchool}<span>✦</span>{content.education.citizenship}</p>
          <a href="#research" className={s.exploreLink}>{content.ui.explore}<ArrowDown size={16} /></a>
        </div>
        {!classic && <div className={s.worldNote}><span className={s.pixelStar}>✧</span><span>{content.ui.worldLabel}<small>DESIGNED TO BE EXPLORED. BUILT TO BE USEFUL.</small></span></div>}
        <div className={s.heroBottom}>
          <div className={s.stats} aria-label="Portfolio highlights">{content.stats.map(stat => <a href={`#${stat.target}`} key={stat.value}><strong>{stat.value}</strong><span>{stat.label}</span></a>)}</div>
          <p className={s.scrollHint}><ArrowDown size={13} />{content.ui.scroll}</p>
        </div>
      </section>

      {content.biomes.slice(1).map((biome, i) => {
        const index = i + 1;
        const project = content.projects.find(p => p.id === biome.id);
        return <section key={biome.id} id={biome.id} className={`${s.section} ${index % 2 === 0 ? s.rightSection : ''} ${biome.id === 'campus' ? s.campusSection : ''}`} aria-labelledby={`${biome.id}-heading`}>
          <div className={s.panel}>
            <div className={s.panelTop}><span className={s.sectionNumber}>{String(index + 1).padStart(2, '0')} / 09</span><span>{biome.name}</span><span className={s.panelDots}>▪ ▪ ▪</span></div>
            <div className={s.panelBody}>
              <h2 id={`${biome.id}-heading`}>{biome.title}</h2>
              {project && <ProjectPanel project={project as unknown as Project} />}
              {biome.id === 'research' && <>
                <p className={s.eyebrow}>{content.research.organization}</p>
                <h3>{content.research.title}</h3><p className={s.meta}>{content.research.date} · {content.research.location}</p>
                <div className={s.projectMetric}><strong>{content.ui.researchMetric}</strong><span>{content.ui.researchMetricLabel}</span></div>
                <ul className={s.bullets}>{content.research.bullets.map(b => <li key={b}>{b}</li>)}</ul>
                <div className={s.researchCallout}><FlaskConical size={22} /><div><strong>{content.ui.researchSecondary}</strong><small>{content.ui.researchBaseline}</small></div></div>
                <p className={s.caveat}>{content.research.note}</p>
                <a className={s.textLink} href={content.research.link.href} target="_blank" rel="noreferrer">{content.research.link.label}<ArrowUpRight size={17} /></a>
              </>}
              {biome.id === 'campus' && <>
                <p className={s.lead}>{content.about}</p>
                <div className={s.education}><School size={23} /><div><h3>{content.education.school}</h3><p>{content.education.degree} · GPA {content.education.gpa}<br />{content.education.graduation} · {content.education.location}</p></div></div>
                <ul className={s.chips} aria-label="Coursework">{content.education.coursework.map(c => <li key={c}>{c}</li>)}</ul>
                <div className={s.campusCards}>{content.campus.map((c, idx) => <article key={c.title}><span className={s.cardIndex}>0{idx + 1}</span><div><h3>{c.title}</h3><p className={s.eyebrow}>{c.subtitle}</p><p>{c.body}</p></div></article>)}</div>
                <h3 className={s.experienceHeading}>{content.ui.experience}</h3>
                {content.experience.map(e => <article className={s.experience} key={e.title}><h4>{e.title}</h4><p className={s.organization}>{e.organization}</p><p className={s.meta}>{e.date} · {e.location}</p><ul className={s.bullets}>{e.bullets.map(b => <li key={b}>{b}</li>)}</ul></article>)}
              </>}
              {biome.id === 'skills' && <>
                <p className={s.lead}>{content.ui.skillsIntro}</p>
                {content.skills.map(g => <div className={s.skillGroup} key={g.group}><h3>{g.group}</h3><div className={s.inventory}>{g.items.map((item, j) => <button key={item.name} onClick={() => setSkill(item.name)} aria-pressed={skill === item.name} aria-describedby={skill === item.name ? 'skill-detail' : undefined} title={item.use}><svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true"><path fill={['#548b64', '#668ba5', '#a379b6', '#bf9256'][j % 4]} d={['M8 2h8v4h4v8h-4v6H8v-6H4V6h4z','M8 2h8v4h4v4h-4v4h-4v8H8V14H4v-4h4z','M4 4h16v4h-4v8h4v4H4v-4h4V8H4z','M10 2h4v8h8v4h-8v8h-4v-8H2v-4h8z'][j % 4]} /><path fill="#fff" opacity=".4" d="M9 4h4v3H9z"/></svg><span>{item.name}</span></button>)}</div></div>)}
                <div id="skill-detail" className={s.skillDetail} aria-live="polite"><Wrench size={18} /><p><strong>{selectedSkill?.name}</strong><br />{selectedSkill?.use}</p></div>
              </>}
              {biome.id === 'contact' && <>
                <p className={s.lead}>{content.ui.contactIntro}</p><span className={s.available}><i />{content.ui.availability}</span>
                <a className={s.contactEmail} href={`mailto:${content.email}`}>{content.email}<ArrowUpRight size={22} /></a>
                <div className={s.contactButtons}><a className={s.primaryButton} href={`mailto:${content.email}`}><Mail size={17} />Say hello</a><button className={s.secondaryButton} onClick={() => void copyEmail()}><Copy size={16} />{content.ui.copy}</button></div>
                <p className={s.meta}>{content.lookingFor}</p><div className={s.contactLinks}>{content.links.slice(0, 3).map(l => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}<ArrowUpRight size={15} /></a>)}</div>
                <div className={s.endNote}><CubeLogo /><p>{content.ui.footer}<small>© {new Date().getFullYear()} {content.name}</small></p></div>
              </>}
            </div>
          </div>
        </section>;
      })}
    </main>

    {!classic && <>
      <div className={s.coordinates} aria-hidden="true"><span><i />{night ? 'NIGHTFALL' : 'SUNRISE'}</span><span>X {(progressRef.current * 44).toFixed(0)} / Y 18 / Z 24</span><span>{String(active + 1).padStart(2, '0')} · {content.biomes[active].name}</span></div>
      <div className={s.worldControls}>
        <button aria-label={sound ? 'Mute sound' : 'Enable sound'} aria-pressed={sound} onClick={() => setSound(v => !v)}>{sound ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <button aria-label={place ? 'Switch to break blocks' : 'Switch to place blocks'} aria-pressed={place} onClick={() => setPlace(v => !v)}>{place ? <Plus size={17} /> : <Pickaxe size={17} />}<span>{place ? 'Place' : 'Break'}</span></button>
        <button aria-label="Open command palette" onClick={() => setPalette(true)}><Command size={15} /><span>K</span></button>
      </div>
      {!sceneReady && !fallback && <div className={s.loading} role="status"><span>{content.ui.loading[loadingTip]}</span><i /></div>}
      {fallback && <div className={s.fallbackNote}>Scenic mode · <button onClick={() => changeView(true)}>Switch to classic</button></div>}
    </>}
    <nav className={s.hotbar} aria-label="Section navigation">{content.biomes.map((b, i) => { const Icon = icons[i]; return <a href={`#${b.id}`} key={b.id} title={`${i + 1} · ${b.label}`} aria-label={`${i + 1} ${b.label}`} aria-keyshortcuts={String(i + 1)} aria-current={active === i ? 'location' : undefined} onClick={e => { e.preventDefault(); jump(b.id); playSound(); }}><span className={s.slotNumber} aria-hidden="true">{i + 1}</span><Icon size={20} strokeWidth={1.6} /><span className={s.slotLabel}>{b.label}</span></a>; })}</nav>
    <div className={s.xp} role="progressbar" aria-label="Exploration progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><i style={{ width: `${progress * 100}%` }} /></div>
    <AnimatePresence>{toast && <motion.div className={s.toast} role="status" initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}><Check size={20} /><span>{toast}</span></motion.div>}</AnimatePresence>

    <dialog ref={dialog} className={s.commandDialog} onCancel={() => setPalette(false)} onClick={e => { if (e.target === dialog.current) setPalette(false); }}>
      <div className={s.commandHeader}><Command size={18} /><h2>{content.ui.commandTitle}</h2><button aria-label="Close command palette" onClick={() => setPalette(false)}><X size={20} /></button></div>
      <label className={s.commandInput}><Search size={19} /><span className={s.srOnly}>Search commands</span><input ref={commandInput} value={query} placeholder={content.ui.commandPlaceholder} onChange={e => { setQuery(e.target.value); setSelectedCommand(0); }} aria-controls="command-results" onKeyDown={e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedCommand(c => Math.min(c + 1, commands.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedCommand(c => Math.max(0, c - 1)); }
        if (e.key === 'Enter') { e.preventDefault(); commands[selectedCommand]?.run(); }
      }} /></label>
      <div id="command-results" className={s.commandResults}>{commands.map((c, i) => <button className={i === selectedCommand ? s.selectedCommand : ''} onClick={c.run} key={c.command}><code>{c.command}</code><span>{c.title}</span><ChevronRight size={16} /></button>)}{!commands.length && <p>{content.ui.commandEmpty}</p>}</div>
      <p className={s.commandFooter}>↑ ↓ to choose · Enter to travel · Esc to close</p>
    </dialog>
  </div>;
}
