// Shared circuit geometry: an original, stylized closed loop (not a real circuit).
// Used by the scroll-driven backdrop and the floating minimap.
export const TRACK_VIEWBOX = "0 0 400 220";
export const TRACK_PATH =
  "M80 204 H280 C330 204 360 184 360 150 C360 122 340 108 312 108 H268 C244 108 236 92 244 74 C254 52 286 50 318 42 C348 34 352 16 326 14 H150 C120 14 104 30 100 54 C96 80 120 92 140 104 C162 118 160 140 136 148 C108 158 70 150 52 168 C38 184 50 204 80 204 Z";

// Each page section owns a stretch of the lap. `at` is the fraction of the path
// where that section begins; the reader reaches it as the section reaches the top.
export const SECTORS = [
  { id: "projects", label: "Projects", short: "S1", at: .03 },
  { id: "experience", label: "Experience", short: "S2", at: .34 },
  { id: "skills", label: "Stack", short: "S3", at: .68 },
  { id: "contact", label: "Contact", short: "FIN", at: .94 },
] as const;

// Piecewise-linear map from scroll offset to lap fraction, through each sector start.
export function trackProgress(): { f: number; sector: number } {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const y = scrollY;
  if (y >= max - 2) return { f: 1, sector: SECTORS.length - 1 };
  const stops: [number, number][] = [[0, 0]];
  for (const s of SECTORS) {
    const el = document.getElementById(s.id);
    const top = el ? Math.min(max, el.getBoundingClientRect().top + y - 100) : max;
    stops.push([Math.max(top, stops[stops.length - 1][0]), s.at]);
  }
  stops.push([max, 1]);
  let f = 1;
  for (let i = 1; i < stops.length; i++) {
    const [y0, f0] = stops[i - 1], [y1, f1] = stops[i];
    if (y <= y1) { f = y1 > y0 ? f0 + (f1 - f0) * (y - y0) / (y1 - y0) : f1; break; }
  }
  let sector = -1;
  SECTORS.forEach((s, i) => { if (f >= s.at - .001) sector = i; });
  return { f: Math.max(0, Math.min(1, f)), sector };
}

// Calls `fn` at most once per animation frame while the page scrolls or resizes.
export function onScrollFrame(fn: () => void) {
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; fn(); }); };
  schedule();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  const ro = new ResizeObserver(schedule);
  ro.observe(document.body);
  return () => {
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
    ro.disconnect();
    if (frame) cancelAnimationFrame(frame);
  };
}
