// Shared circuit geometry: an original, stylized closed loop (not a real circuit).
// Used by the hero telemetry panel and the scroll-driven lap HUD.
export const TRACK_VIEWBOX = "0 0 400 220";
export const TRACK_PATH =
  "M80 204 H280 C330 204 360 184 360 150 C360 122 340 108 312 108 H268 C244 108 236 92 244 74 C254 52 286 50 318 42 C348 34 352 16 326 14 H150 C120 14 104 30 100 54 C96 80 120 92 140 104 C162 118 160 140 136 148 C108 158 70 150 52 168 C38 184 50 204 80 204 Z";
// Fractions of total path length where sectors 2 and 3 begin.
export const SECTOR_STARTS = [0, 0.34, 0.68] as const;
// F1 timing colors: purple = fastest overall, green = personal best, yellow = slower.
export const TIMING = { purple: "#B46CFF", green: "#2BD576", yellow: "#F5C542" } as const;
