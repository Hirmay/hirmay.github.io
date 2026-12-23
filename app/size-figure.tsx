'use client';

import { useMemo, useRef, useState } from 'react';
import { travel, useScrollTrack } from './scroll';
import { sizes } from './thermal-data';
import { useWidth } from './use-width';

const MINE = '#2b4ca6';
const shades: Record<string, string> = { '0.2': '#6f8acb', '0.4': '#3f5fb5', '0.8': '#1c2f6b' };
const rings: Record<number, number> = { 37: 3, 91: 5, 217: 8, 469: 12, 1027: 18 };
const R = 18;
const gib = (mib: number) => mib / 1024;
const percent = (v: number) => (100 * v).toFixed(1);

/** Every site of the largest hexagon, one path of round dots per ring around the centre. */
function useRings() {
  return useMemo(() => {
    const d: string[] = Array(R + 1).fill('');
    for (let r = -R; r <= R; r++) {
      const width = 2 * R + 1 - Math.abs(r);
      for (let c = 0; c < width; c++) {
        const q = c - (width - 1) / 2;
        d[Math.round(Math.max(Math.abs(r), Math.abs(q) + Math.abs(r) / 2))] += `M${10 * q} ${Math.round(86.6 * r) / 10}h0`;
      }
    }
    return d;
  }, []);
}

type PlotProps = { pick: number; onPick: (i: number) => void };

function useFrame(right: number) {
  const [ref, W] = useWidth<HTMLDivElement>(520);
  const H = W < 420 ? 310 : 350;
  const f = { left: 50, right: W - right, top: 40, bottom: H - 48 };
  const x = (n: number) => f.left + 14 + (Math.log(n / 37) / Math.log(1027 / 37)) * (f.right - f.left - 28);
  return { ref, W, H, f, x };
}

/** Axis, the band behind the chosen size, and one wide click area per size. */
function SizeAxis({ f, x, pick, onPick }: PlotProps & Pick<ReturnType<typeof useFrame>, 'f' | 'x'>) {
  const cut = (i: number) => (i < 0 ? f.left : i >= sizes.length - 1 ? f.right : (x(sizes[i].n) + x(sizes[i + 1].n)) / 2);
  return (
    <>
      <rect className="plot-marker" x={x(sizes[pick].n) - 9} y={f.top} width={18} height={f.bottom - f.top} />
      {sizes.map((s) => <text key={s.n} className="plot-tick" x={x(s.n)} y={f.bottom + 20} textAnchor="middle">{s.n}</text>)}
      <line className="plot-axis" x1={f.left} x2={f.right} y1={f.bottom} y2={f.bottom} />
      <text className="plot-label" x={f.right} y={f.bottom + 41} textAnchor="end">sites (larger →)</text>
      {sizes.map((s, i) => <rect key={s.n} className="plot-pick" x={cut(i - 1)} y={f.top} width={cut(i) - cut(i - 1)} height={f.bottom - f.top + 26} fill="transparent" onClick={() => onPick(i)} />)}
    </>
  );
}

function MemoryBySize({ pick, onPick }: PlotProps) {
  const { ref, W, H, f, x } = useFrame(88);
  const y = (v: number) => f.top + (-Math.log10(v) / 3) * (f.bottom - f.top);
  const path = (value: (i: number) => number) => sizes.map((s, i) => `${i ? 'L' : 'M'}${x(s.n).toFixed(1)} ${y(value(i)).toFixed(1)}`).join('');
  const run = (i: number) => sizes[i].peak;
  const state = (i: number) => gib(sizes[i].mib);
  const last = sizes.length - 1;
  // Values sit at their point, and beside the name of the line for the largest lattice.
  const place = (first: number, middle: number) => (pick === last ? { x: f.right + 2, textAnchor: 'start' as const } : pick ? { x: x(sizes[pick].n) + middle, textAnchor: 'middle' as const } : { x: x(sizes[0].n) + first, textAnchor: 'start' as const });
  return (
    <div ref={ref} className="plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Memory against the number of sites at bond dimension 32. Peak memory of the whole run rises from 0.05 GiB on 37 sites to 0.22 GiB on 1027 sites; the stored matrix product state rises from 2.2 to 64 MiB.">
        <text className="plot-title" x={0} y={16}>Memory (GiB)</text>
        {[1, 0.1, 0.01, 0.001].map((v) => (
          <g key={v}>
            <line className="plot-grid" x1={f.left} x2={f.right} y1={y(v)} y2={y(v)} />
            <text className="plot-tick" x={f.left - 8} y={y(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        <SizeAxis f={f} x={x} pick={pick} onPick={onPick} />
        <g pointerEvents="none">
          <path className="plot-line" d={path(run)} stroke={MINE} />
          <path className="plot-line size-state" d={path(state)} stroke={MINE} />
          {sizes.map((s, i) => (
            <g key={s.n}>
              <circle cx={x(s.n)} cy={y(run(i))} r={i === pick ? 8 : 5} fill={MINE} stroke="#fff" strokeWidth={2} />
              <circle cx={x(s.n)} cy={y(state(i))} r={i === pick ? 7 : 4.5} fill="#fff" stroke={MINE} strokeWidth={2.5} />
            </g>
          ))}
          <text className="plot-name" {...place(-9, 0)} y={y(run(pick)) - (pick === last ? 14 : 17)}>{run(pick).toFixed(2)} GiB</text>
          <text className="plot-name" {...place(13, 10)} y={y(state(pick)) + (pick === last ? 25 : pick ? 27 : 13)}>{sizes[pick].mib.toFixed(sizes[pick].mib < 10 ? 1 : 0)} MiB</text>
          <text className="plot-label" x={f.right + 2} y={y(run(last)) + 5}>whole run</text>
          <text className="plot-label" x={f.right + 2} y={y(state(last)) + 5}>MPS alone</text>
        </g>
      </svg>
    </div>
  );
}

function ErrorBySize({ pick, onPick }: PlotProps) {
  const { ref, W, H, f, x } = useFrame(66);
  const y = (v: number) => f.bottom - (v / 0.3) * (f.bottom - f.top);
  return (
    <div ref={ref} className="plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Relative energy error against the number of sites at bond dimension 32. It grows with the size of the lattice at each of three temperatures, to between 13.8 and 24.6 per cent on 1027 sites.">
        <text className="plot-title" x={0} y={16}>Energy error, relative to the reference</text>
        {[0, 0.1, 0.2, 0.3].map((v) => (
          <g key={v}>
            <line className="plot-grid" x1={f.left} x2={f.right} y1={y(v)} y2={y(v)} />
            <text className="plot-tick" x={f.left - 8} y={y(v) + 5} textAnchor="end">{Math.round(100 * v)} %</text>
          </g>
        ))}
        <SizeAxis f={f} x={x} pick={pick} onPick={onPick} />
        <g pointerEvents="none">
          {Object.entries(shades).map(([b, color]) => (
            <g key={b}>
              <path className="plot-line" d={sizes.map((s, i) => `${i ? 'L' : 'M'}${x(s.n).toFixed(1)} ${y(s.err[b]).toFixed(1)}`).join('')} stroke={color} />
              {sizes.map((s, i) => <circle key={s.n} cx={x(s.n)} cy={y(s.err[b])} r={i === pick ? 7 : 4.5} fill={color} stroke="#fff" strokeWidth={2} />)}
              <text className="plot-label" x={f.right + 2} y={y(sizes[sizes.length - 1].err[b]) + 5}>β = {b}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export function SizeFigure() {
  const [pick, setPick] = useState(sizes.length - 1);
  const [touched, setTouched] = useState(false);
  const drawing = useRef<SVGSVGElement>(null);
  const choose = (i: number) => { setTouched(true); setPick(i); };
  // The hexagon grows from 37 to 1027 sites as it comes up, unless a size has been chosen.
  useScrollTrack(drawing, (box, height) => travel(box.top + box.height / 2, 0.95 * height, 0.5 * height), (p) => {
    if (!touched) setPick(Math.min(sizes.length - 1, Math.floor(p * sizes.length)));
  }, { deps: [touched] });
  const lattice = useRings();
  const s = sizes[pick];
  const errors = Object.keys(shades).map((b) => s.err[b]);
  return (
    <figure className="explorer size-figure" id="large-lattices">
      <div className="size-top">
        <div>
          <h3>1027 sites in 0.22 GiB</h3>
          <p>
            With bond dimension 32, the thermal MPS cooled 1027 sites to β = 1 using 0.22 GiB at its peak. The energy error
            at a fixed bond dimension grows as the lattice gets wider, so size is not yet the same as accuracy.
          </p>
          <div className="segmented" role="group" aria-label="Number of sites">
            <span>Sites</span>
            <div>{sizes.map((o, i) => <button key={o.n} type="button" aria-pressed={i === pick} onClick={() => choose(i)}>{o.n}</button>)}</div>
          </div>
          <p className="size-readout" aria-live={touched ? 'polite' : 'off'}>
            <strong className="mine-ink">{s.n} sites</strong> need {s.peak.toFixed(2)} GiB, and the energy is {percent(Math.min(...errors))} to {percent(Math.max(...errors))} %
            off at the three temperatures shown.
          </p>
        </div>
        <svg ref={drawing} className="size-lattice" viewBox="-186 -162 372 324" role="img" aria-label={`Triangular hexagon of ${s.n} sites, drawn inside the one of 1027 sites`}>
          {lattice.map((d, r) => <path key={r} d={d} className={r <= rings[s.n] ? 'on' : undefined} style={{ transitionDelay: `${r * 22}ms` }} />)}
        </svg>
      </div>
      <div className="explorer-plots">
        <MemoryBySize pick={pick} onPick={choose} />
        <ErrorBySize pick={pick} onPick={choose} />
      </div>
      <figcaption>
        Measured runs from <a href="https://arxiv.org/abs/2612.23522">our paper</a>: the Hubbard model at U = 8 on triangular hexagons, bond
        dimension 32, second-order steps of 0.02 down to β = 1, one run per size on one thread. “Whole run” is the peak memory of the
        process, “MPS alone” the stored state. The reference is an NLCE energy at order 7 on the same hexagon.
      </figcaption>
    </figure>
  );
}
