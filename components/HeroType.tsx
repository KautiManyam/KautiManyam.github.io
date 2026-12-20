"use client";

import { useEffect, useState } from "react";

// Hero typewriter: after lights out, the name types in, then the role line, then a
// looping "Building …" line. Each typed line sits over a transparent copy of its full
// text, so layout never shifts and the real text stays in the accessibility tree.
// Typed characters are drawn with CSS `content: attr(data-t)`, so the page's text
// (copy, reader mode, search snippets) holds each line only once.
const FIRST = "Kautilya";
const LAST = "Manyam";
const NAME = FIRST.length + LAST.length;
const ROLE: { text: string; className?: string }[] = [
  { text: "CS at Georgia Tech" },
  { text: " · ", className: "role-dot" },
  { text: "AI Engineering Intern at Delta Air Lines, Spring ’27" },
];
const ROLE_LEN = ROLE.reduce((n, s) => n + s.text.length, 0);
const PHRASES = [
  "low-latency C++ systems.",
  "distributed data pipelines.",
  "real-time AI agent workflows.",
  "telemetry software for driverless race cars.",
];

type Stage = "wait" | "name" | "role" | "loop";

function Cursor({ big = false }: { big?: boolean }) {
  return <span className={big ? "type-cursor type-cursor-big" : "type-cursor"} aria-hidden="true"/>;
}

function typedRole(count: number) {
  let left = count;
  return ROLE.map((seg, i) => {
    const part = seg.text.slice(0, Math.max(0, left));
    left -= seg.text.length;
    return part ? <span key={i} className={seg.className} data-t={part}/> : null;
  });
}

export function HeroType() {
  const [stage, setStage] = useState<Stage>("wait");
  const [name, setName] = useState(0);
  const [role, setRole] = useState(0);
  const [loop, setLoop] = useState("");

  // Name and role, restarted on every lights-out (including replays).
  useEffect(() => {
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));

    function start() {
      clear();
      if (reduce) { setName(NAME); setRole(ROLE_LEN); setStage("loop"); return; }
      setName(0); setRole(0); setLoop(""); setStage("name");
      let t = 140;
      for (let i = 1; i <= NAME; i++) {
        t += i === FIRST.length + 1 ? 150 : 58 + (i * 37 % 5) * 7;
        at(t, () => setName(i));
      }
      t += 260;
      at(t, () => setStage("role"));
      for (let i = 1; i <= ROLE_LEN; i++) { t += 14; at(t, () => setRole(i)); }
      t += 220;
      at(t, () => setStage("loop"));
    }

    let intro = html.classList.contains("intro");
    if (!intro) start();
    const observer = new MutationObserver(() => {
      const now = html.classList.contains("intro");
      if (now === intro) return;
      intro = now;
      if (now) { clear(); setStage("wait"); setName(0); setRole(0); setLoop(""); }
      else start();
    });
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => { clear(); observer.disconnect(); };
  }, []);

  // The "Building …" loop.
  useEffect(() => {
    if (stage !== "loop") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setLoop(PHRASES[0]); return; }
    let timer: ReturnType<typeof setTimeout>;
    let phrase = 0, length = 0, deleting = false;
    function tick() {
      const current = PHRASES[phrase];
      length += deleting ? -1 : 1;
      setLoop(current.slice(0, length));
      if (deleting && length === 0) {
        phrase = (phrase + 1) % PHRASES.length;
        deleting = false;
        timer = setTimeout(tick, 280);
      } else if (!deleting && length === current.length) {
        deleting = true;
        timer = setTimeout(tick, 2400);
      } else timer = setTimeout(tick, deleting ? 24 : 44);
    }
    timer = setTimeout(tick, 120);
    return () => clearTimeout(timer);
  }, [stage]);

  const first = FIRST.slice(0, name);
  const last = LAST.slice(0, Math.max(0, name - FIRST.length));
  const onLast = name > FIRST.length;

  return <div className="hero-type" data-stage={stage}>
    <noscript><style>{".type-ghost{color:inherit!important}.type-line{opacity:1!important}"}</style></noscript>
    <h1 className="hero-name">
      <span className="type-stack">
        <span className="type-ghost"><span>{FIRST}</span> <span>{LAST}</span></span>
        <span className="typed" aria-hidden="true">
          <span><span data-t={first}/>{stage === "name" && !onLast && <Cursor big/>}</span>
          <span><span data-t={last}/>{stage === "name" && onLast && <Cursor big/>}</span>
        </span>
      </span>
    </h1>
    <p className="hero-role">
      <span className="type-stack">
        <span className="type-ghost">{ROLE.map((s, i) => <span key={i} className={s.className}>{s.text}</span>)}</span>
        <span className="typed" aria-hidden="true">{typedRole(role)}{stage === "role" && <Cursor/>}</span>
      </span>
    </p>
    <p className="type-line" aria-hidden="true">
      <span className="type-prefix">Building</span>{" "}
      <span className="type-text">{loop}{stage === "loop" && <Cursor/>}</span>
    </p>
  </div>;
}
