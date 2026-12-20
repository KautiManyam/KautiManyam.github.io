"use client";

import { useEffect, useState } from "react";

const PHRASES = [
  "low-latency C++ systems.",
  "distributed data pipelines.",
  "real-time AI agent workflows.",
  "telemetry software for driverless race cars.",
];

// The one animated line in the hero: a "Building …" typewriter loop.
export function TypingLine() {
  const [text, setText] = useState(PHRASES[0]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let phrase = 0, length = PHRASES[0].length, deleting = true;
    function tick() {
      const current = PHRASES[phrase];
      length += deleting ? -1 : 1;
      setText(current.slice(0, length));
      if (deleting && length === 0) { phrase = (phrase + 1) % PHRASES.length; deleting = false; timer = setTimeout(tick, 280); }
      else if (!deleting && length === current.length) { deleting = true; timer = setTimeout(tick, 2400); }
      else timer = setTimeout(tick, deleting ? 24 : 44);
    }
    timer = setTimeout(tick, 3200);
    return () => clearTimeout(timer);
  }, []);
  return <p className="type-line" aria-hidden="true">
    <span className="type-prefix">Building</span>{" "}
    <span className="type-text">{text}<span className="type-cursor"/></span>
  </p>;
}
