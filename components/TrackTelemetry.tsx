"use client";

import { useEffect, useRef, useState } from "react";
import { SECTOR_STARTS, TIMING, TRACK_PATH, TRACK_VIEWBOX } from "./track";
import "./track-telemetry.css";

/* ------------------------------------------------------------------ */
/* Simulation model (pure; only ever called from effects, never render) */
/* ------------------------------------------------------------------ */

const N = 600; // samples along the path
const TARGET_LAP = 84.6; // seconds of simulated lap time for the base profile
const REAL_LAP = 16; // real seconds a lap should take on screen
const TIME_SCALE = TARGET_LAP / REAL_LAP;
const V_MAX = 316; // km/h
const V_MIN = 88; // km/h
const A_LAT = 14; // m/s^2 lateral grip used for corner speed
const A_BRAKE = 36; // m/s^2 peak deceleration
const TRACE_WINDOW = 4; // real seconds of speed trace
const TRACE_POINTS = 120;
const TRAIL = 60; // trail length in pathLength=1000 units (6%)
const GEAR_UP = [0, 92, 124, 156, 186, 216, 246, 276]; // km/h where gear n+1 starts
const SECTOR_IDX = SECTOR_STARTS.map((f) => Math.round(f * N));

type Profile = {
  x: Float32Array;
  y: Float32Array;
  v: Float32Array; // km/h
  thr: Float32Array; // 0..1
  brk: Float32Array; // 0..1
  dt: Float64Array; // sim seconds from sample i to i+1
  sector: Uint8Array;
  lapTime: number;
};

function wrapAngle(a: number) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

function smooth(src: Float32Array, radius: number) {
  const out = new Float32Array(src.length);
  const n = src.length;
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += src[(i + k + n) % n];
    out[i] = sum / (2 * radius + 1);
  }
  return out;
}

function buildProfile(path: SVGPathElement): Profile {
  const L = path.getTotalLength();
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const p = path.getPointAtLength((L * i) / N);
    x[i] = p.x;
    y[i] = p.y;
  }
  const dsU = L / N;
  const head = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = (i - 1 + N) % N;
    const b = (i + 1) % N;
    head[i] = Math.atan2(y[b] - y[a], x[b] - x[a]);
  }
  const rawK = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    rawK[i] = Math.abs(wrapAngle(head[(i + 1) % N] - head[(i - 1 + N) % N])) / (2 * dsU);
  }
  const kU = smooth(rawK, 4); // curvature per path unit

  const sector = new Uint8Array(N);
  for (let i = 0; i < N; i++) sector[i] = i >= SECTOR_IDX[2] ? 2 : i >= SECTOR_IDX[1] ? 1 : 0;

  // Speed profile for a given metres-per-unit scale.
  const solve = (mpu: number) => {
    const ds = dsU * mpu;
    const vmax = V_MAX / 3.6;
    const vmin = V_MIN / 3.6;
    const v = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const k = kU[i] / mpu;
      v[i] = Math.min(vmax, Math.max(vmin, k > 1e-6 ? Math.sqrt(A_LAT / k) : vmax));
    }
    // Two laps of forward (traction) and backward (braking) limits, so the loop wraps.
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 1; j <= N; j++) {
        const i = j % N;
        const prev = v[j - 1];
        const aAcc = 2 + 11 * Math.max(0, 1 - prev / vmax);
        v[i] = Math.min(v[i], Math.sqrt(prev * prev + 2 * aAcc * ds));
      }
      for (let j = N - 1; j >= 0; j--) {
        const next = v[(j + 1) % N];
        v[j] = Math.min(v[j], Math.sqrt(next * next + 2 * A_BRAKE * ds));
      }
    }
    const dt = new Float64Array(N);
    let lap = 0;
    for (let i = 0; i < N; i++) {
      dt[i] = (2 * ds) / (v[i] + v[(i + 1) % N]);
      lap += dt[i];
    }
    return { v, dt, lap, ds };
  };

  // Find the track scale that yields a realistic lap time.
  let lo = 1;
  let hi = 20;
  let sol = solve(6);
  for (let it = 0; it < 30; it++) {
    const mid = (lo + hi) / 2;
    sol = solve(mid);
    if (sol.lap > TARGET_LAP) hi = mid;
    else lo = mid;
  }

  const { v, dt, ds } = sol;
  const thrRaw = new Float32Array(N);
  const brkRaw = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = v[i];
    const b = v[(i + 1) % N];
    const acc = (b * b - a * a) / (2 * ds);
    if (acc < -1.5) {
      brkRaw[i] = Math.min(1, -acc / A_BRAKE);
      thrRaw[i] = 0;
    } else if (acc > 0.4 || a * 3.6 > V_MAX - 2) {
      thrRaw[i] = 1;
    } else {
      thrRaw[i] = 0.3 + 0.6 * ((a * 3.6 - V_MIN) / (V_MAX - V_MIN));
    }
  }
  const kmh = new Float32Array(N);
  for (let i = 0; i < N; i++) kmh[i] = v[i] * 3.6;

  return {
    x,
    y,
    v: kmh,
    thr: smooth(thrRaw, 3),
    brk: smooth(brkRaw, 2),
    dt,
    sector,
    lapTime: sol.lap,
  };
}

/** Cumulative lap-clock table for one lap, with per-sector pace factors. */
function lapTable(p: Profile, factors: readonly number[]) {
  const T = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) T[i + 1] = T[i] + p.dt[i] * factors[p.sector[i]];
  return T;
}

function locate(T: Float64Array, t: number) {
  let lo = 0;
  let hi = N - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (T[mid] <= t) lo = mid;
    else hi = mid - 1;
  }
  const span = T[lo + 1] - T[lo];
  const u = span > 0 ? Math.min(1, Math.max(0, (t - T[lo]) / span)) : 0;
  return { i: lo, u };
}

function gearFor(kmh: number) {
  let g = 1;
  for (let k = 1; k < GEAR_UP.length; k++) if (kmh >= GEAR_UP[k]) g = k + 1;
  return g;
}

function fmtLap(t: number) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function randomFactors(): number[] {
  return [0, 1, 2].map(() => 1 + (Math.random() - 0.45) * 0.009);
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type Controls = { sync: () => void; redraw: () => void };

export function TrackTelemetry() {
  const rootRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const controls = useRef<Controls | null>(null);
  const pausedRef = useRef(false);
  const ghostRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [ghost, setGhost] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    controls.current?.sync();
  }, [paused]);

  useEffect(() => {
    ghostRef.current = ghost;
    controls.current?.redraw();
  }, [ghost]);

  useEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    if (!root || !path) return;
    const q = <T extends Element>(sel: string) => root.querySelector<T>(sel)!;
    const qa = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));

    const el = {
      car: q<SVGGElement>(".tt-car"),
      ghost: q<SVGCircleElement>(".tt-ghost"),
      trail: q<SVGPathElement>(".tt-trail"),
      trailHot: q<SVGPathElement>(".tt-trail-hot"),
      sectorPaths: qa<SVGPathElement>(".tt-sector-path"),
      ticks: qa<SVGGElement>(".tt-tick"),
      speed: q<HTMLElement>(".tt-speed-val"),
      gear: q<HTMLElement>(".tt-gear-val"),
      thrBar: q<HTMLElement>(".tt-thr .tt-bar-fill"),
      brkBar: q<HTMLElement>(".tt-brk .tt-bar-fill"),
      thrVal: q<HTMLElement>(".tt-thr .tt-bar-val"),
      brkVal: q<HTMLElement>(".tt-brk .tt-bar-val"),
      lapTime: q<HTMLElement>(".tt-laptime-val"),
      best: q<HTMLElement>(".tt-best-val"),
      lapNo: q<HTMLElement>(".tt-lapno"),
      sectorCells: qa<HTMLElement>(".tt-sector"),
      sectorTimes: qa<HTMLElement>(".tt-sector-time"),
      line: q<SVGPolylineElement>(".tt-trace-line"),
      brakeZones: q<SVGPathElement>(".tt-trace-brake"),
    };

    const P = buildProfile(path);
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Position sector ticks + labels now that the path can be measured.
    const L = path.getTotalLength();
    const cx = 200;
    const cy = 110;
    SECTOR_STARTS.slice(1).forEach((f, k) => {
      const tick = el.ticks[k];
      if (!tick) return;
      const s = f * L;
      const a = path.getPointAtLength(s);
      const b = path.getPointAtLength((s + 2) % L);
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      let nx = -(b.y - a.y) / len;
      let ny = (b.x - a.x) / len;
      if (nx * (a.x - cx) + ny * (a.y - cy) < 0) {
        nx = -nx;
        ny = -ny;
      }
      const line = tick.querySelector("line")!;
      line.setAttribute("x1", (a.x - nx * 7).toFixed(1));
      line.setAttribute("y1", (a.y - ny * 7).toFixed(1));
      line.setAttribute("x2", (a.x + nx * 7).toFixed(1));
      line.setAttribute("y2", (a.y + ny * 7).toFixed(1));
      const text = tick.querySelector("text")!;
      text.setAttribute("x", (a.x + nx * 15).toFixed(1));
      text.setAttribute("y", (a.y + ny * 15 + 3).toFixed(1));
      tick.style.opacity = "1";
    });

    // Session state.
    const baseSector = [0, 0, 0];
    for (let i = 0; i < N; i++) baseSector[P.sector[i]] += P.dt[i];
    const fieldBest = baseSector.map((t) => t * 0.9975); // "overall best" to beat for purple
    const personalBest: (number | null)[] = [null, null, null];
    let bestLap: number | null = null;
    let bestTable: Float64Array | null = null;
    const refTable = lapTable(P, [0.997, 0.997, 0.997]);

    let lap = 1;
    let factors = randomFactors();
    let table = lapTable(P, factors);
    let clock = 0; // sim seconds into the current lap
    let lastSector = 0; // sector the car was last seen in
    let clearAt = -1; // real time to clear lit map sectors
    const trace: { t: number; v: number; b: number }[] = [];
    const cache = new Map<Element, string>();
    const setText = (node: Element, s: string) => {
      if (cache.get(node) !== s) {
        cache.set(node, s);
        node.textContent = s;
      }
    };

    const sample = (T: Float64Array, t: number, f: readonly number[]) => {
      const { i, u } = locate(T, t);
      const j = (i + 1) % N;
      const sec = P.sector[i];
      return {
        pos: (i + u) / N,
        sec,
        x: P.x[i] + (P.x[j] - P.x[i]) * u,
        y: P.y[i] + (P.y[j] - P.y[i]) * u,
        v: (P.v[i] + (P.v[j] - P.v[i]) * u) / f[sec],
        thr: P.thr[i] + (P.thr[j] - P.thr[i]) * u,
        brk: P.brk[i] + (P.brk[j] - P.brk[i]) * u,
      };
    };

    const lightSector = (k: number, color: string | null) => {
      const p = el.sectorPaths[k];
      if (!p) return;
      if (color) {
        p.style.stroke = color;
        p.style.opacity = "0.95";
      } else {
        p.style.opacity = "0";
      }
    };

    const completeSector = (k: number, T: Float64Array, now: number) => {
      const t0 = T[SECTOR_IDX[k]];
      const t1 = k === 2 ? T[N] : T[SECTOR_IDX[k + 1]];
      const st = t1 - t0;
      let color: string;
      let cls: string;
      if (st < fieldBest[k]) {
        fieldBest[k] = st;
        personalBest[k] = st;
        color = TIMING.purple;
        cls = "is-purple";
      } else if (personalBest[k] === null || st < (personalBest[k] as number)) {
        personalBest[k] = st;
        color = TIMING.green;
        cls = "is-green";
      } else {
        color = TIMING.yellow;
        cls = "is-yellow";
      }
      const cell = el.sectorCells[k];
      cell.classList.remove("is-purple", "is-green", "is-yellow", "is-stale");
      cell.classList.add(cls);
      setText(el.sectorTimes[k], st.toFixed(3));
      lightSector(k, color);
      if (k === 2) clearAt = now + 1.4;
    };

    const completeLap = () => {
      const lt = table[N];
      if (bestLap === null || lt < bestLap) {
        bestLap = lt;
        bestTable = table;
        setText(el.best, fmtLap(lt));
      }
      lap += 1;
      setText(el.lapNo, String(lap).padStart(2, "0"));
      el.sectorCells.forEach((c) => c.classList.add("is-stale"));
      factors = randomFactors();
      table = lapTable(P, factors);
      lastSector = 0;
    };

    const pushTrace = (t: number, v: number, b: number) => {
      trace.push({ t, v, b });
      while (trace.length > 2 && trace[1].t < t - TRACE_WINDOW - 0.2) trace.shift();
    };

    // Fill the trace with the seconds leading up to the current clock.
    const prefill = (now: number) => {
      trace.length = 0;
      for (let k = TRACE_POINTS; k >= 0; k--) {
        const back = (k * TRACE_WINDOW) / TRACE_POINTS;
        let t = clock - back * TIME_SCALE;
        let T = table;
        let f = factors;
        if (t < 0) {
          T = refTable;
          f = [0.997, 0.997, 0.997];
          t += refTable[N];
        }
        const s = sample(T, t, f);
        pushTrace(now - back, s.v, s.brk);
      }
    };

    const drawTrace = (now: number) => {
      const t0 = now - TRACE_WINDOW;
      const yOf = (v: number) => (45 - ((v - 60) / (330 - 60)) * 29).toFixed(1);
      let pts = "";
      let zones = "";
      let zoneStart = -1;
      for (let i = 0; i < trace.length; i++) {
        const p = trace[i];
        const x = ((p.t - t0) / TRACE_WINDOW) * 400;
        pts += `${x.toFixed(1)},${yOf(p.v)} `;
        const braking = p.b > 0.08;
        if (braking && zoneStart < 0) zoneStart = x;
        if ((!braking || i === trace.length - 1) && zoneStart >= 0) {
          const x0 = Math.max(0, zoneStart);
          if (x > x0) zones += `M${x0.toFixed(1)} 0H${x.toFixed(1)}V48H${x0.toFixed(1)}Z`;
          zoneStart = -1;
        }
      }
      el.line.setAttribute("points", pts);
      el.brakeZones.setAttribute("d", zones);
    };

    const render = (now: number) => {
      const s = sample(table, clock, factors);
      el.car.setAttribute("transform", `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`);
      const head = s.pos * 1000;
      const off = (d: number) => String(-((((head - d) % 1000) + 1000) % 1000));
      el.trail.style.strokeDashoffset = off(TRAIL);
      el.trailHot.style.strokeDashoffset = off(TRAIL / 3);

      if (ghostRef.current) {
        const G = bestTable ?? refTable;
        const gf = bestTable ? [1, 1, 1] : [0.997, 0.997, 0.997];
        const g = sample(G, clock % G[N], gf);
        el.ghost.setAttribute("transform", `translate(${g.x.toFixed(2)} ${g.y.toFixed(2)})`);
      }

      const kmh = Math.round(s.v);
      setText(el.speed, String(kmh));
      setText(el.gear, String(gearFor(s.v)));
      const thr = Math.round(s.brk > 0.05 ? 0 : s.thr * 100);
      const brk = Math.round(s.brk * 100);
      el.thrBar.style.transform = `scaleX(${(thr / 100).toFixed(3)})`;
      el.brkBar.style.transform = `scaleX(${(brk / 100).toFixed(3)})`;
      setText(el.thrVal, String(thr));
      setText(el.brkVal, String(brk));
      setText(el.lapTime, fmtLap(clock));

      if (clearAt > 0 && now >= clearAt) {
        clearAt = -1;
        for (let k = 0; k < 3; k++) lightSector(k, null);
      }
      drawTrace(now);
    };

    const step = (dtReal: number, now: number) => {
      clock += Math.min(dtReal, 0.1) * TIME_SCALE;
      // Sector crossings inside the lap.
      let s = sample(table, Math.min(clock, table[N] - 1e-6), factors);
      while (lastSector < s.sec) {
        completeSector(lastSector, table, now);
        lastSector++;
      }
      while (clock >= table[N]) {
        while (lastSector < 3) {
          completeSector(lastSector, table, now);
          lastSector++;
        }
        clock -= table[N];
        completeLap();
        s = sample(table, clock, factors);
      }
      s = sample(table, clock, factors);
      pushTrace(now, s.v, s.brk);
    };

    // --- loop control ---
    let raf = 0;
    let last = 0;
    let visible = true;
    let userResumed = false; // under reduced motion, playback only on explicit request

    const frame = (ts: number) => {
      const now = ts / 1000;
      const dt = last ? now - last : 0;
      last = now;
      step(dt, now);
      render(now);
      raf = requestAnimationFrame(frame);
    };

    const shouldRun = () =>
      !pausedRef.current && visible && !document.hidden && (!reducedMq.matches || userResumed);

    const sync = () => {
      if (reducedMq.matches && !pausedRef.current) userResumed = true;
      const run = shouldRun();
      root.classList.toggle("tt-running", run);
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const redraw = () => {
      el.ghost.style.opacity = ghostRef.current ? "1" : "0";
      render(performance.now() / 1000);
    };

    // Initial frame.
    const now0 = performance.now() / 1000;
    if (reducedMq.matches) {
      // Static frame: parked mid-lap with S1 complete.
      clock = table[N] * 0.46;
      const sec = sample(table, clock, factors).sec;
      while (lastSector < sec) {
        completeSector(lastSector, table, now0);
        lastSector++;
      }
      pausedRef.current = true;
      setPaused(true);
    }
    prefill(now0);
    redraw();
    setText(el.lapNo, String(lap).padStart(2, "0"));

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        sync();
      },
      { threshold: 0 },
    );
    io.observe(root);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    const onMotion = () => {
      if (reducedMq.matches) {
        userResumed = false;
        pausedRef.current = true;
        setPaused(true);
      }
      sync();
    };
    reducedMq.addEventListener("change", onMotion);

    controls.current = { sync, redraw };
    sync();

    return () => {
      controls.current = null;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reducedMq.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <figure
      ref={rootRef}
      className="tt-panel"
      aria-label="Simulated lap telemetry: a car marker laps a stylized circuit while speed, gear, throttle, brake and sector times update. Visualization only."
    >
      <div className="tt-head">
        <span className="tt-live">
          <span className="tt-dot" aria-hidden="true" />
          LIVE TELEMETRY
        </span>
        <span className="tt-lap">
          SIM · LAP <span className="tt-lapno">01</span>
        </span>
      </div>

      <div className="tt-map">
        <svg viewBox={TRACK_VIEWBOX} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
          <path className="tt-road" d={TRACK_PATH} />
          <path ref={pathRef} className="tt-centre" d={TRACK_PATH} />
          {SECTOR_STARTS.map((f, k) => {
            const start = f * 1000;
            const end = (k < 2 ? SECTOR_STARTS[k + 1] : 1) * 1000;
            const len = end - start;
            return (
              <path
                key={k}
                className="tt-sector-path"
                d={TRACK_PATH}
                pathLength={1000}
                strokeDasharray={`${len} ${1000 - len}`}
                strokeDashoffset={-start}
              />
            );
          })}
          <path className="tt-trail" d={TRACK_PATH} pathLength={1000} strokeDasharray={`${TRAIL} ${1000 - TRAIL}`} strokeDashoffset={TRAIL} />
          <path
            className="tt-trail-hot"
            d={TRACK_PATH}
            pathLength={1000}
            strokeDasharray={`${TRAIL / 3} ${1000 - TRAIL / 3}`}
            strokeDashoffset={TRAIL / 3}
          />
          <g className="tt-sf">
            <line x1="80" y1="196" x2="80" y2="212" />
            <text x="80" y="191">S/F</text>
            <text x="80" y="222">S1</text>
          </g>
          {SECTOR_STARTS.slice(1).map((_, k) => (
            <g key={k} className="tt-tick">
              <line />
              <text>{`S${k + 2}`}</text>
            </g>
          ))}
          <g className="tt-car" transform="translate(80 204)">
            <circle className="tt-car-halo" r="7" />
            <circle className="tt-car-dot" r="4" />
          </g>
          <circle className="tt-ghost" r="4.5" transform="translate(80 204)" />
        </svg>
      </div>

      <div className="tt-readouts">
        <div className="tt-cell tt-speed">
          <span className="tt-label">SPEED</span>
          <span className="tt-big">
            <span className="tt-speed-val">000</span>
            <span className="tt-unit">km/h</span>
          </span>
        </div>
        <div className="tt-cell tt-gear">
          <span className="tt-label">GEAR</span>
          <span className="tt-big tt-gear-val">–</span>
        </div>
        <div className="tt-cell tt-laptime">
          <span className="tt-label">LAP TIME</span>
          <span className="tt-mid tt-laptime-val">0:00.000</span>
          <span className="tt-best">
            BEST <span className="tt-best-val">–:––.–––</span>
          </span>
        </div>

        <div className="tt-bars">
          <div className="tt-bar tt-thr">
            <span className="tt-label">THR</span>
            <span className="tt-bar-track">
              <span className="tt-bar-fill" />
            </span>
            <span className="tt-bar-val">0</span>
          </div>
          <div className="tt-bar tt-brk">
            <span className="tt-label">BRK</span>
            <span className="tt-bar-track">
              <span className="tt-bar-fill" />
            </span>
            <span className="tt-bar-val">0</span>
          </div>
        </div>

        <div className="tt-sectors">
          {[1, 2, 3].map((n) => (
            <div key={n} className="tt-sector is-stale">
              <span className="tt-label">{`S${n}`}</span>
              <span className="tt-sector-time">––.–––</span>
            </div>
          ))}
        </div>
      </div>

      <div className="tt-trace">
        <span className="tt-trace-label">SPEED · LAST 4 S</span>
        <svg viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path className="tt-trace-brake" d="" />
          <line className="tt-trace-grid" x1="0" x2="400" y1="16" y2="16" />
          <line className="tt-trace-grid" x1="0" x2="400" y1="30.5" y2="30.5" />
          <polyline className="tt-trace-line" points="" />
        </svg>
      </div>

      <div className="tt-foot">
        <div className="tt-controls">
          <button type="button" className="tt-pill" onClick={() => setPaused((p) => !p)}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button type="button" className="tt-pill" aria-pressed={ghost} onClick={() => setGhost((g) => !g)}>
            <span className="tt-pill-dot" aria-hidden="true" />
            Ghost
          </button>
        </div>
        <figcaption className="tt-caption">
          Simulated in your browser. Inspired by the sensor telemetry I write for HyTech Racing&apos;s driverless car.
        </figcaption>
      </div>
    </figure>
  );
}
