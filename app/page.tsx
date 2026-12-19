import { ArrowUp, ArrowUpRight, FileText, Mail, MapPin } from "lucide-react";
import { contact, experience, loadout, projects } from "./profile";
import { HudCard, SectionHeader, TechBadge } from "../components/Hud";
import { CopyEmail } from "../components/CopyEmail";
import { Processor } from "../components/Processor";

function LinkedInIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h3v12H4zM5.5 3a1.9 1.9 0 1 0 0 3.8A1.9 1.9 0 0 0 5.5 3ZM10 9h3v1.7c.8-1.2 2-2 3.9-2 3 0 4.1 1.9 4.1 5.2V21h-3v-6.6c0-1.9-.5-3-2.1-3-1.9 0-2.8 1.4-2.8 3.3V21H10Z"/></svg>;
}
function GitHubIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.36-1.18-3.36-1.18-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.9.83.09-.65.35-1.1.63-1.35-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-2 1.03-2.7-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.61 1.03 2.7 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>;
}
const social = [
  { label: "GitHub", href: contact.github, icon: <GitHubIcon/> },
  { label: "LinkedIn", href: contact.linkedin, icon: <LinkedInIcon/> },
  { label: "Email", href: "mailto:" + contact.email, icon: <Mail size={17}/> },
];
function SocialLinks({ compact = false }: { compact?: boolean }) {
  return social.map(({label,href,icon}) => <a key={label} className={compact ? "icon-link" : "text-action"} href={href} aria-label={label} title={label}>{icon}{!compact && label}</a>);
}
function ResumeLink() {
  return <a href={contact.resume} className="resume"><FileText size={15}/> Resume.pdf</a>;
}

export default function Page() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header><div className="shell nav">
      <a className="brand" href="#top"><span className="brand-mark" aria-hidden="true">K</span><span>Kautilya Manyam</span></a>
      <span className="online mono"><i/> SYS.ONLINE</span>
      <nav className="anchors" aria-label="Sections"><a href="#experience">// Exp</a><a href="#projects">// Projects</a><a href="#skills">// Skills</a></nav>
      <nav className="nav-actions" aria-label="Contact and résumé"><SocialLinks compact/><ResumeLink/></nav>
    </div></header>
    <main id="main" className="shell">
      <section className="hero" id="top" aria-labelledby="name">
        <div className="hero-copy">
          <p className="eyebrow availability"><i/> Open to summer 2027 internships</p>
          <h1 id="name">Kautilya Manyam<span>.</span></h1>
          <p className="role">Software Engineer <span>/</span> Machine Learning Engineer</p>
          <p className="intro">I study computer science at Georgia Tech, where I build forecasting tools for hospitals and sensor software for a driverless race car. In spring 2027, I’m joining Delta Air Lines to research AI agent protocols.</p>
          <div className="quick-actions"><ResumeLink/><SocialLinks/></div>
        </div>
        <Processor/>
      </section>
      <dl className="telemetry">
        <div><dt>Education</dt><dd>Georgia Tech · B.S. CS</dd></div>
        <div><dt>Graduation</dt><dd>May 2028</dd></div>
        <div><dt>GPA</dt><dd>3.89 / 4.00</dd></div>
        <div><dt>Based in</dt><dd><MapPin size={14}/> Atlanta, GA</dd></div>
      </dl>
      <section className="block-section" id="experience"><SectionHeader index="01" label="Experience" title="Experience"/>
        <ol className="timeline">{experience.map(job => <li key={job.company}>
          <div className="when">{job.incoming && <span className="incoming">Incoming</span>}<span>{job.date}</span></div>
          <article><h3>{job.href ? <a className="company-link" href={job.href}>{job.company}<ArrowUpRight size={16}/></a> : job.company}</h3><p className="job-role">{job.role}</p>
            <ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul>
          </article>
        </li>)}</ol>
      </section>
      <section className="block-section" id="projects"><SectionHeader index="02" label="Projects" title="Selected projects"/>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{projects.map((p,i) => <HudCard key={p.title}>
          <div className="project-id"><span>PRJ–0{i+1}</span><span>{p.field}</span></div>
          <h3>{p.title}</h3><p className="description">{p.description}</p>
          <div className="measurement"><strong>{p.metric}</strong><span>{p.measure}</span></div>
          <div className="tags">{p.stack.map(s => <TechBadge key={s}>{s}</TechBadge>)}</div>
          {p.links && <div className="sources">{p.links.map(link => <a href={link.href} key={link.href}>{link.label}<ArrowUpRight size={14}/></a>)}</div>}
        </HudCard>)}</div>
      </section>
      <section className="block-section" id="skills"><SectionHeader index="03" label="Loadout" title="Technical skills"/>
        <div className="skills">{loadout.map(([group,items]) => <div className="skill-row" key={group}><h3>{group}</h3><div className="tags">{items.map(skill => <TechBadge key={skill}>{skill}</TechBadge>)}</div></div>)}</div>
      </section>
    </main>
    <footer><div className="shell footer"><div><p className="eyebrow"><span>04</span> // Contact</p><a className="email" href={"mailto:"+contact.email}>{contact.email}</a><CopyEmail/></div>
      <div className="footer-links"><SocialLinks compact/><a className="icon-link" href="#top" aria-label="Back to top" title="Back to top"><ArrowUp size={17}/></a></div>
    </div></footer>
  </>;
}
