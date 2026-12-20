"use client";

import { useEffect, useRef } from "react";

// A soft glow that trails the mouse pointer (eased in rAF). Mouse/trackpad only;
// hidden for touch and for reduced motion. Sits behind content, never captures clicks.
export function CursorAura() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, frame = 0;
    function tick() {
      x += (tx - x) * .14; y += (ty - y) * .14;
      node!.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(tick) : 0;
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      node!.dataset.on = "true";
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const leave = () => { node!.dataset.on = "false"; };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); if (frame) cancelAnimationFrame(frame); };
  }, []);
  return <div className="cursor-aura" ref={el} aria-hidden="true"><i/></div>;
}
