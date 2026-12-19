"use client";

import { useEffect, useState } from "react";

const phrases = [
  "CS at Georgia Tech · AI Engineering Intern at Delta Air Lines, Spring 2027.",
  "building low-latency C++ systems.",
  "scaling distributed data pipelines.",
  "shipping real-time AI agent workflows.",
  "writing sensor telemetry for driverless race cars.",
];

export function TypingIntro({ active = true }: { active?: boolean }) {
  const [text, setText] = useState(phrases[0]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout>;
    let phrase = 0;
    let length = phrases[0].length;
    let deleting = false;

    function tick() {
      const current = phrases[phrase];
      length += deleting ? -1 : 1;
      setText(current.slice(0, length));
      if (deleting && length === 0) {
        phrase = (phrase + 1) % phrases.length;
        deleting = false;
        timer = setTimeout(tick, 260);
      } else if (!deleting && length === current.length) {
        deleting = true;
        timer = setTimeout(tick, phrase === 0 ? 3600 : 2400);
      } else {
        timer = setTimeout(tick, deleting ? 28 : 46);
      }
    }

    function start() {
      clearTimeout(timer);
      phrase = 0;
      length = 0;
      deleting = false;
      setText(motion.matches ? phrases[0] : "");
      if (active && !motion.matches) timer = setTimeout(tick, 90);
    }
    start();
    motion.addEventListener("change", start);
    return () => { clearTimeout(timer); motion.removeEventListener("change", start); };
  }, [active]);

  return <div className="type-line">
    <span className="sr-only">CS at Georgia Tech · AI Engineering Intern at Delta Air Lines, Spring 2027. Building low-latency C++ systems, scaling distributed data pipelines, shipping real-time AI agent workflows, and writing sensor telemetry for driverless race cars.</span>
    <span aria-hidden="true">{text}<span className="typing-cursor">|</span></span>
  </div>;
}
