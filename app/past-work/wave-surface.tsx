'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { travel, useScrollTrack } from '../scroll';
import { ex2Surface, qocData } from './data';
import { psi, solveExample1 } from './solver';

type Surface = {
  xs: number[];
  ts: number[];
  z: number[][]; // z[timeIndex][xIndex], normalised to max 1
  path: { t: number; x: number; z: number; u: number }[];
  label: string;
  caption: React.ReactNode;
};

function example1Surface(): Surface {
  const hw = 0.1;
  const sol = solveExample1({ n: 4, hw });
  const xs = Array.from({ length: 61 }, (_, i) => -2 + (4 * i) / 60);
  const ts = Array.from({ length: 41 }, (_, i) => i / 40);
  const raw = ts.map((t) => xs.map((x) => psi(sol.modes, x, t, hw).value));
  const max = Math.max(...raw.flat());
  const path = ts.map((t) => {
    const i = Math.round(t * (sol.t.length - 1));
    const x = sol.x[i];
    return { t, x, z: psi(sol.modes, x, t, hw).value / max, u: sol.u[i] };
  });
  return {
    xs,
    ts,
    z: raw.map((row) => row.map((v) => v / max)),
    path,
    label: 'Example 1',
    caption: <>Ψ(x, t) for ẋ = u with N = 4 sinusoidal basis functions and h<sub>w</sub> = 0.1</>,
  };
}

function gridSurface(
  xs: readonly number[],
  ts: readonly number[],
  raw: readonly (readonly number[])[],
  traj: { x: readonly number[]; u: readonly number[] },
  label: string,
  caption: React.ReactNode,
): Surface {
  const max = Math.max(...raw.flat());
  const z = raw.map((row) => row.map((v) => v / max));
  const path = ts.map((t, i) => {
    const x = traj.x[i];
    const j = Math.min(xs.length - 2, Math.max(0, Math.floor(((x + 2) / 4) * (xs.length - 1))));
    const f = (x - xs[j]) / (xs[j + 1] - xs[j]);
    return { t, x, z: z[i][j] * (1 - f) + z[i][j + 1] * f, u: traj.u[i] };
  });
  return { xs: [...xs], ts: [...ts], z, path, label, caption };
}

function example2Surface(): Surface {
  const { x, t, raw, path } = ex2Surface;
  return gridSurface(x, t, raw, path, 'Example 2', <>|Ψ(x, t)| for ẋ = 2x + u/2 with N = 16 sinusoidal basis functions and h<sub>w</sub> = 2</>);
}

function example3Surface(): Surface {
  const { x, t, raw } = qocData.ex3psi;
  return gridSurface(x, t, raw, qocData.ex3.sin16, 'Example 3', <>|Ψ(x, t)| for ẋ = −2x + u/2 with N = 32 sinusoidal basis functions and h<sub>w</sub> = 0.1</>);
}

const views = { ex1: example1Surface, ex2: example2Surface, ex3: example3Surface } as const;
type ViewKey = keyof typeof views;

function shade(z: number, alpha: number) {
  const a = [33, 54, 139];
  const b = [173, 196, 255];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, z * 1.05)));
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

export function WaveSurface() {
  const [view, setView] = useState<ViewKey>('ex1');
  const surfaces = useMemo(() => ({ ex1: views.ex1(), ex2: views.ex2(), ex3: views.ex3() }), []);
  const surface = surfaces[view];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const [, setTurn] = useState(0);
  const dragged = useRef(false);
  const [time, setTime] = useState(0.35);
  const angle = useRef({ az: -0.32, el: 0.62, drag: null as null | { x: number; y: number; az: number; el: number } });
  const reduced = useRef(false);

  const [, setSize] = useState(0);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced.current) setPlaying(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => setSize(canvas.clientWidth));
    observer.observe(canvas);
    // The sweep rests while the surface is off screen.
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(canvas);
    return () => {
      observer.disconnect();
      watch.disconnect();
    };
  }, []);

  // Scrolling past turns the surface, until somebody turns it by hand.
  useScrollTrack(canvasRef, (box, height) => travel(box.top, height, -box.height), (p) => {
    if (dragged.current) return;
    angle.current.az = -0.95 + 1.1 * p;
    setTurn(p);
  }, { keep: false });

  useEffect(() => {
    if (!playing || !seen) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((t) => (t + dt * 0.14) % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, seen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { az, el } = angle.current;
    // Fit the projected box: depth extent ≈ 1.26 s sin(el), height 0.55 s cos(el).
    const reach = 1.26;
    const up = reach * Math.sin(el) + 0.55 * Math.cos(el);
    const down = reach * Math.sin(el);
    const scale = Math.min((w * 0.46) / reach, (h * 0.9) / (up + down));
    const cx = w / 2;
    const cy = h * 0.05 + scale * up;
    const project = (x: number, t: number, z: number) => {
      const X = x / 2;
      const Y = t * 2 - 1;
      const xr = X * Math.cos(az) - Y * Math.sin(az);
      const yr = X * Math.sin(az) + Y * Math.cos(az);
      return { sx: cx + scale * xr, sy: cy - scale * yr * Math.sin(el) - scale * 0.55 * z * Math.cos(el), depth: yr };
    };

    const { xs, ts, z } = surface;
    // Floor frame
    ctx.strokeStyle = 'rgba(174,185,213,0.35)';
    ctx.lineWidth = 1;
    const corners = [project(-2, 0, 0), project(2, 0, 0), project(2, 1, 0), project(-2, 1, 0)];
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy)));
    ctx.closePath();
    ctx.stroke();

    const quads: { pts: ReturnType<typeof project>[]; depth: number; zm: number; row: number }[] = [];
    for (let i = 0; i < ts.length - 1; i += 1) {
      for (let j = 0; j < xs.length - 1; j += 1) {
        const pts = [
          project(xs[j], ts[i], z[i][j]),
          project(xs[j + 1], ts[i], z[i][j + 1]),
          project(xs[j + 1], ts[i + 1], z[i + 1][j + 1]),
          project(xs[j], ts[i + 1], z[i + 1][j]),
        ];
        quads.push({ pts, depth: pts.reduce((s, p) => s + p.depth, 0) / 4, zm: (z[i][j] + z[i][j + 1] + z[i + 1][j] + z[i + 1][j + 1]) / 4, row: i });
      }
    }
    quads.sort((a, b) => b.depth - a.depth);
    for (const q of quads) {
      ctx.beginPath();
      q.pts.forEach((p, k) => (k ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = shade(q.zm, 0.92);
      ctx.fill();
      ctx.strokeStyle = q.row % 4 === 0 ? 'rgba(15,24,48,0.32)' : 'rgba(15,24,48,0.1)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    // Time slice at the current t
    const ti = Math.min(ts.length - 1, Math.round(time * (ts.length - 1)));
    ctx.beginPath();
    xs.forEach((x, j) => {
      const p = project(x, ts[ti], z[ti][j]);
      if (j) ctx.lineTo(p.sx, p.sy);
      else ctx.moveTo(p.sx, p.sy);
    });
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Optimal path riding on the wave function
    ctx.beginPath();
    surface.path.forEach((p, k) => {
      const q = project(p.x, p.t, p.z);
      if (k) ctx.lineTo(q.sx, q.sy);
      else ctx.moveTo(q.sx, q.sy);
    });
    ctx.strokeStyle = '#dfb650';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([]);
    ctx.stroke();
    const here = surface.path[ti];
    const hp = project(here.x, here.t, here.z);
    ctx.beginPath();
    ctx.arc(hp.sx, hp.sy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#dfb650';
    ctx.fill();
    ctx.strokeStyle = '#0f1830';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = '#aeb9d5';
    ctx.font = '15px "HS Sans", sans-serif';
    const lx = project(2.2, -0.08, 0);
    ctx.fillText('x →', lx.sx, lx.sy + 14);
    const l0 = project(-2.15, 0, 0);
    ctx.textAlign = 'right';
    ctx.fillText('t = 0', l0.sx - 6, l0.sy + 4);
    const l1 = project(-2.15, 1, 0);
    ctx.fillText('t = 1', l1.sx - 6, l1.sy + 4);
    ctx.textAlign = 'left';
  });

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragged.current = true;
    angle.current.drag = { x: e.clientX, y: e.clientY, az: angle.current.az, el: angle.current.el };
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const d = angle.current.drag;
    if (!d) return;
    angle.current.az = d.az + (e.clientX - d.x) * 0.01;
    angle.current.el = Math.min(1.25, Math.max(0.15, d.el + (e.clientY - d.y) * 0.006));
    if (!playing) setTime((t) => t + 1e-9);
  }
  function onPointerUp() {
    angle.current.drag = null;
  }

  const ti = Math.min(surface.ts.length - 1, Math.round(time * (surface.ts.length - 1)));
  const here = surface.path[ti];

  return (
    <figure className="qoc-surface">
      <div className="qoc-surface-toolbar">
        <div className="qoc-tabs" role="tablist" aria-label="Choose example">
          {(['ex1', 'ex2', 'ex3'] as ViewKey[]).map((key) => (
            <button key={key} role="tab" type="button" aria-selected={view === key} onClick={() => setView(key)}>
              {surfaces[key].label}
            </button>
          ))}
        </div>
        <button className="play-update" type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause time sweep' : 'Play time sweep'}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="qoc-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="img"
        aria-label={`Wave function surface for ${surface.label}; drag to rotate`}
      />
      <div className="qoc-surface-readout">
        <label>
          <span>t</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.025}
            value={time}
            onChange={(e) => {
              setPlaying(false);
              setTime(Number(e.target.value));
            }}
            aria-label="Time"
          />
        </label>
        <p><span>t</span><strong>{here.t.toFixed(2)}</strong></p>
        <p><span>x*(t)</span><strong>{here.x.toFixed(3)}</strong></p>
        <p><span>u = h<sub>w</sub> ∂<sub>x</sub> ln Ψ</span><strong>{here.u.toFixed(3)}</strong></p>
      </div>
      <figcaption>
        <i className="qoc-swatch path" /> optimal path x*(t) on the surface &nbsp; <i className="qoc-swatch slice" /> current time slice.
        &nbsp;{surface.caption}. Drag to rotate.
      </figcaption>
    </figure>
  );
}
