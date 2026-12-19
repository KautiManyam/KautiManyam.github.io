import { FileText, Mail } from "lucide-react";
import { contact } from "./profile";
import { Deck } from "../components/Deck";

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
  return social.filter(item => !compact || item.label !== "Email").map(({label,href,icon}) => <a key={label} className={compact ? "icon-link" : "text-action"} href={href} aria-label={label} title={label}>{icon}{!compact && label}</a>);
}
function ResumeLink() {
  return <a href={contact.resume} className="resume"><FileText size={15}/> Resume.pdf</a>;
}

export default function Page() {
  return <Deck resume={<ResumeLink/>} socials={<SocialLinks/>} compactSocials={<SocialLinks compact/>}/>;
}
