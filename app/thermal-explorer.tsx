'use client';

import { useEffect, useRef, useState } from 'react';
import { thermal, type Run } from './thermal-data';
import { travel, useScrollTrack } from './scroll';
import { useWidth } from './use-width';

const MINE = '#2b4ca6';
const THEIRS = '#9e2f2f';
const INK = '#181c22';
const betas = [0.2, 0.4, 0.8, 1.2];
const cuts = [10, 11, 12, 13, 14];
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';

const pow2 = (k: number) => `2⁻${[...String(k)].map((c) => superscripts[Number(c)]).join('')}`;
const minus = (s: string) => s.replace('-', '−');
const at = (run: Run, beta: number) => run.p.find((p) => p[0] === beta);
const miss = (beta: number, energy: number) => Math.abs(energy - thermal.nlce[String(beta)]);
const pairFor = (beta: number, cut: number) => thermal.matched.find((m) => m.b === beta && m.cut === cut);
const closer = (f: number) => (f >= 9.95 ? String(Math.round(f)) : f.toFixed(1));
const pretty = (v: number) => v.toFixed(v < 0.01 ? 4 : v < 0.1 ? 3 : 2);

function count(n: number) {
  if (n >= 1e6) return `${n >= 1e7 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1)} million`;
  return `${Math.round(n / 1e3)} thousand`;
}

type Frame = { left: number; right: number; top: number; bottom: number };

function EnergyPlot({ beta, cut, chi }: { beta: number; cut: number; chi: number }) {
  const [ref, W] = useWidth<HTMLDivElement>(520);
  const H = W < 420 ? 330 : 390;
  const f: Frame = { left: 44, right: W - 12, top: 34, bottom: H - 48 };
  const x = (v: number) => f.left + (v / 2) * (f.right - f.left);
  const y = (v: number) => f.top + (-v / 2.75) * (f.bottom - f.top);
  const line = (run: Run) => [[0, 0], ...run.p].map(([b, e], i) => `${i ? 'L' : 'M'}${x(b).toFixed(1)} ${y(e).toFixed(1)}`).join('');
  const list = thermal.julia[cut];
  const mps = thermal.mps[chi];
  const stop = list.p[list.p.length - 1];
  const clip = useRef<SVGRectElement>(null);
  const front = useRef<SVGGElement>(null);

  // Scrolling the plot into view cools both runs from β = 0 to 2. The thin lines behind show all runs at any time.
  useScrollTrack(ref, (box, height) => travel(box.top + box.height / 2, 0.98 * height, 0.56 * height), (p) => {
    const b = 2 * p;
    const energyAt = (run: Run) => {
      const points = [[0, 0], ...run.p];
      const k = points.findIndex((q) => q[0] >= b);
      if (k < 1) return k ? points[points.length - 1] : points[0];
      const t = (b - points[k - 1][0]) / (points[k][0] - points[k - 1][0]);
      return [b, points[k - 1][1] + t * (points[k][1] - points[k - 1][1])];
    };
    clip.current?.setAttribute('width', String(p === 1 ? W : x(b)));
    const g = front.current;
    if (!g) return;
    g.style.opacity = p > 0 && p < 1 ? '1' : '0';
    g.children[0].setAttribute('transform', `translate(${x(b).toFixed(1)} 0)`);
    g.children[0].children[1].textContent = `β = ${b.toFixed(2)}`;
    [list, mps].forEach((run, i) => { const [u, e] = energyAt(run); g.children[i + 1].setAttribute('transform', `translate(${x(u).toFixed(1)} ${y(e).toFixed(1)})`); });
    ref.current?.querySelectorAll<SVGElement>('[data-from]').forEach((name) => { name.style.opacity = b >= Number(name.dataset.from) - 0.001 ? '1' : '0'; });
  }, { deps: [W, cut, chi] });

  return (
    <div ref={ref} className="plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Energy per site against inverse temperature. The matrix product state follows the reference points; the Rudolph et al. runs drift away or stop early.">
        <text className="plot-title" x={0} y={16}>Energy per site (units of t)</text>
        {[0, -0.5, -1, -1.5, -2, -2.5].map((v) => (
          <g key={v}>
            <line className="plot-grid" x1={f.left} x2={f.right} y1={y(v)} y2={y(v)} />
            <text className="plot-tick" x={f.left - 8} y={y(v) + 5} textAnchor="end">{minus(v.toFixed(1))}</text>
          </g>
        ))}
        {[0, 0.4, 0.8, 1.2, 1.6, 2].map((v) => <text key={v} className="plot-tick" x={x(v)} y={f.bottom + 20} textAnchor="middle">{v}</text>)}
        <line className="plot-axis" x1={f.left} x2={f.right} y1={f.bottom} y2={f.bottom} />
        <text className="plot-label" x={f.right} y={f.bottom + 41} textAnchor="end">inverse temperature β (colder →)</text>
        <rect className="plot-marker" x={x(beta) - 9} y={f.top} width={18} height={f.bottom - f.top} />
        {Object.entries(thermal.julia).map(([k, run]) => <path key={k} className="plot-faint" d={line(run)} stroke={THEIRS} />)}
        {Object.entries(thermal.mps).map(([k, run]) => <path key={k} className="plot-faint" d={line(run)} stroke={MINE} />)}
        <clipPath id="cooled"><rect ref={clip} x={0} y={0} width={W} height={H} /></clipPath>
        <g clipPath="url(#cooled)">
          <path className="plot-line" d={line(list)} stroke={THEIRS} />
          <path className="plot-line" d={line(mps)} stroke={MINE} />
        </g>
        {!list.done && <path className="plot-line cooled" data-from={stop[0]} d={`M${x(stop[0])} ${y(stop[1]) - 8}v16`} stroke={THEIRS} />}
        <text className="plot-name cooled" data-from={stop[0]} x={stop[0] > 1.1 ? f.right : x(stop[0]) + 9} y={stop[0] > 1.1 ? y(stop[1]) - 13 : y(stop[1]) + 5} textAnchor={stop[0] > 1.1 ? 'end' : 'start'} fill={THEIRS}>Rudolph et al.{list.done ? '' : ', stopped'}</text>
        <text className="plot-name cooled" data-from={2} x={f.right} y={y(mps.p[49][1]) + 23} textAnchor="end" fill={MINE}>our MPS</text>
        {Object.entries(thermal.nlce).map(([b, e]) => <path key={b} className="plot-cross" d={`M${x(Number(b)) - 6} ${y(e) - 6}l12 12m0 -12l-12 12`} />)}
        <text className="plot-label" x={x(0.8)} y={y(thermal.nlce['0.8']) + 24} textAnchor="middle">reference ×</text>
        <g ref={front} className="plot-front" aria-hidden="true">
          <g><line y1={f.top} y2={f.bottom} /><text className="plot-label" x={8} y={f.top + 12} /></g>
          <circle r={6} fill={THEIRS} />
          <circle r={6} fill={MINE} />
        </g>
      </svg>
    </div>
  );
}

/** Sweeps from the Rudolph et al. point to the MPS point, and draws itself again on each new choice. */
function CloserArrow({ from, to, limit, times, small }: { from: number[]; to: number[]; limit: number; times: string; small: boolean }) {
  const [ax, ay] = from;
  const [bx, by] = to;
  const top = ay + 13;
  const tip = bx + 14;
  const drop = by - top;
  const bulge = small ? 18 : 34;
  const c1 = [ax + bulge, top + drop * 0.42];
  const c2 = [tip + (ax - bx) * 0.55 + bulge, by];
  // The number sits right of the curve, or under it when the curve ends near the edge of the plot.
  const y = by - 5 - Math.max(0, drop - 60) * 0.35;
  const edge = Math.max(...Array.from({ length: 41 }, (_, k) => {
    const t = k / 40, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    const py = w[0] * top + w[1] * c1[1] + (w[2] + w[3]) * by;
    return py > y - 28 && py < y + 22 ? w[0] * ax + w[1] * c1[0] + w[2] * c2[0] + w[3] * tip : 0;
  }));
  const size = small ? 24 : 30;
  const beside = edge + 10 + times.length * size * 0.62 < limit;
  const at = beside ? { x: edge + 10, y } : { x: Math.max(bx + 26, (ax + bx) / 2 - 24), y: by + size + 4 };
  return (
    <g className="closer">
      <path className="closer-line" pathLength={1} d={`M${ax} ${top}C${c1} ${c2} ${tip + 2} ${by}`} />
      <path className="closer-head" d={`M${tip + 11} ${by - 7}L${tip} ${by}l11 7`} />
      <text className={`plot-factor${small ? ' small' : ''}`} {...at}>{times}×</text>
      <text className="plot-label closer-word" x={at.x} y={at.y + 18}>closer</text>
    </g>
  );
}

function StoragePlot({ beta, cut, onPick }: { beta: number; cut: number; onPick: (cut: number) => void }) {
  const [ref, W] = useWidth<HTMLDivElement>(520);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); watch.disconnect(); } }, { threshold: 0.4 });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  const H = W < 420 ? 330 : 390;
  const f: Frame = { left: 50, right: W - 14, top: 34, bottom: H - 48 };
  const x = (n: number) => f.left + ((Math.log10(n) - 3.9) / 5.2) * (f.right - f.left);
  const y = (e: number) => f.top + ((0.1 - Math.log10(e)) / 3.5) * (f.bottom - f.top);
  const pair = pairFor(beta, cut)!;
  const list = Object.entries(thermal.julia).flatMap(([k, run]) => { const p = at(run, beta); return p ? [{ k: Number(k), n: p[2], e: miss(beta, p[1]) }] : []; });
  const mps = Object.entries(thermal.mps).map(([k, run]) => { const p = at(run, beta)!; return { k: Number(k), n: p[2], e: miss(beta, p[1]) }; });
  const a = list.find((p) => p.k === cut)!;
  const b = mps.find((p) => p.k === pair.chi)!;
  const path = (points: { n: number; e: number }[]) => points.map((p, i) => `${i ? 'L' : 'M'}${x(p.n).toFixed(1)} ${y(p.e).toFixed(1)}`).join('');
  return (
    <div ref={ref} className="plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Energy error against stored numbers at beta ${beta}. At matched storage the matrix product state is ${closer(pair.f)} times closer.`}>
        <text className="plot-title" x={0} y={16}>Energy error per site at β = {beta}</text>
        {[1, 0.1, 0.01, 0.001].map((v) => (
          <g key={v}>
            <line className="plot-grid" x1={f.left} x2={f.right} y1={y(v)} y2={y(v)} />
            <text className="plot-tick" x={f.left - 8} y={y(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        {[4, 5, 6, 7, 8, 9].map((v) => <text key={v} className="plot-tick" x={x(10 ** v)} y={f.bottom + 20} textAnchor="middle">10{superscripts[v]}</text>)}
        <line className="plot-axis" x1={f.left} x2={f.right} y1={f.bottom} y2={f.bottom} />
        <text className="plot-label" x={f.right} y={f.bottom + 41} textAnchor="end">stored numbers (more →)</text>
        <path className="plot-thin" d={path(list)} stroke={THEIRS} />
        <path className="plot-thin" d={path(mps)} stroke={MINE} />
        {mps.map((p) => (
          <g key={p.k}>
            <rect x={x(p.n) - (p.k === pair.chi ? 8 : 5)} y={y(p.e) - (p.k === pair.chi ? 8 : 5)} width={p.k === pair.chi ? 16 : 10} height={p.k === pair.chi ? 16 : 10} fill={MINE} stroke="#fff" strokeWidth={2} />
            <text className="plot-tick" x={x(p.n)} y={y(p.e) + 24} textAnchor="middle">{p.k === 16 ? 'χ = 16' : p.k}</text>
          </g>
        ))}
        {list.map((p, i) => {
          const usable = pairFor(beta, p.k) !== undefined;
          const hidden = list.some((o, j) => j !== i && Math.abs(x(o.n) - x(p.n)) < 20 && (o.k === cut || (p.k !== cut && j < i))); // its label would sit on another one
          return (
            <g key={p.k} className={usable ? 'plot-pick' : undefined} onClick={usable ? () => onPick(p.k) : undefined}>
              <circle cx={x(p.n)} cy={y(p.e)} r={20} fill="transparent" />
              <circle cx={x(p.n)} cy={y(p.e)} r={p.k === cut ? 9 : 5.5} fill={THEIRS} stroke="#fff" strokeWidth={2} />
              {!hidden && <text className="plot-tick" x={x(p.n)} y={y(p.e) - 14} textAnchor="middle">{pow2(p.k)}</text>}
            </g>
          );
        })}
        {seen && <CloserArrow key={`${beta}-${cut}`} from={[x(a.n), y(a.e)]} to={[x(b.n), y(b.e)]} limit={f.right} times={closer(pair.f)} small={W < 420} />}
      </svg>
    </div>
  );
}

function MemoryPlot({ beta, cut, chi }: { beta: number; cut: number; chi: number }) {
  const [ref, W] = useWidth<HTMLDivElement>(520);
  const H = W < 420 ? 330 : 390;
  const f: Frame = { left: 50, right: W - 14, top: 34, bottom: H - 48 };
  const x = (v: number) => f.left + (v / 2) * (f.right - f.left);
  const y = (gib: number) => f.top + ((2.3 - Math.log10(gib)) / 3.6) * (f.bottom - f.top);
  const line = (run: Run) => run.p.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${y(p[3]).toFixed(1)}`).join('');
  const theirs = thermal.julia[cut];
  const mps = thermal.mps[chi];
  const stop = theirs.p[theirs.p.length - 1];
  return (
    <div ref={ref} className="plot">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Peak process memory against inverse temperature. The Rudolph et al. runs climb to the memory limit, except the loosest threshold; the matrix product states stay below one GiB.">
        <text className="plot-title" x={0} y={16}>Peak process memory (GiB)</text>
        {[100, 10, 1, 0.1].map((v) => (
          <g key={v}>
            <line className="plot-grid" x1={f.left} x2={f.right} y1={y(v)} y2={y(v)} />
            <text className="plot-tick" x={f.left - 8} y={y(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        {[0, 0.4, 0.8, 1.2, 1.6, 2].map((v) => <text key={v} className="plot-tick" x={x(v)} y={f.bottom + 20} textAnchor="middle">{v}</text>)}
        <line className="plot-axis" x1={f.left} x2={f.right} y1={f.bottom} y2={f.bottom} />
        <text className="plot-label" x={f.right} y={f.bottom + 41} textAnchor="end">inverse temperature β (colder →)</text>
        <rect className="plot-marker" x={x(beta) - 9} y={f.top} width={18} height={f.bottom - f.top} />
        {Object.entries(thermal.julia).map(([k, run]) => <path key={k} className="plot-faint" d={line(run)} stroke={THEIRS} />)}
        {Object.entries(thermal.mps).map(([k, run]) => <path key={k} className="plot-faint" d={line(run)} stroke={MINE} />)}
        <path className="plot-line" d={line(theirs)} stroke={THEIRS} />
        <path className="plot-line" d={line(mps)} stroke={MINE} />
        {!theirs.done && <path className="plot-line" d={`M${x(stop[0]) - 8} ${y(stop[3])}h16`} stroke={THEIRS} />}
        <text className="plot-name" x={stop[0] > 1.1 ? f.right : x(stop[0]) + 14} y={stop[0] > 1.1 ? y(stop[3]) - 14 : y(stop[3]) + 5} textAnchor={stop[0] > 1.1 ? 'end' : 'start'} fill={THEIRS}>Rudolph et al.{theirs.done ? '' : ', stopped'}</text>
        <text className="plot-name" x={f.right} y={y(mps.p[49][3]) - 12} textAnchor="end" fill={MINE}>our MPS, χ = {chi}</text>
      </svg>
    </div>
  );
}

export function ThermalExplorer() {
  const [beta, setBeta] = useState(0.4);
  const [cut, setCut] = useState(12);
  const [view, setView] = useState<'error' | 'memory'>('error');
  const pair = pairFor(beta, cut)!;
  const list = at(thermal.julia[cut], beta)!;
  const mps = at(thermal.mps[pair.chi], beta)!;

  function chooseBeta(value: number) {
    setBeta(value);
    if (!pairFor(value, cut)) setCut(Math.max(...cuts.filter((c) => pairFor(value, c))));
  }

  return (
    <figure className="explorer">
      <div className="explorer-controls">
        <div className="segmented" role="group" aria-label="Inverse temperature">
          <span>Temperature, β</span>
          <div>{betas.map((b) => <button key={b} type="button" aria-pressed={beta === b} onClick={() => chooseBeta(b)}>{b}</button>)}</div>
        </div>
        <div className="segmented list" role="group" aria-label="Coefficient threshold of the Rudolph et al. run">
          <span>Rudolph et al., threshold</span>
          <div>{cuts.map((c) => <button key={c} type="button" aria-pressed={cut === c} disabled={!pairFor(beta, c)} title={pairFor(beta, c) ? undefined : 'This run did not get this cold'} onClick={() => setCut(c)}>{pow2(c)}</button>)}</div>
        </div>
        <div className="segmented" role="group" aria-label="Second plot">
          <span>Second plot</span>
          <div>
            <button type="button" aria-pressed={view === 'error'} onClick={() => setView('error')}>Error</button>
            <button type="button" aria-pressed={view === 'memory'} onClick={() => setView('memory')}>Memory</button>
          </div>
        </div>
      </div>
      <p className="explorer-verdict" aria-live="polite">
        At β = {beta} the Rudolph et al. run keeps <strong className="list-ink">{count(list[2])} strings</strong> and misses the reference
        by {pretty(miss(beta, list[1]))}. Our MPS with bond dimension {pair.chi} stores <strong className="mine-ink">{count(mps[2])} numbers</strong> and
        misses it by {pretty(miss(beta, mps[1]))}. That is <mark key={`${beta}-${cut}`} className="text-highlight">{closer(pair.f)} times closer</mark>.
      </p>
      <div className="explorer-plots">
        <EnergyPlot beta={beta} cut={cut} chi={pair.chi} />
        {view === 'error' ? <StoragePlot beta={beta} cut={cut} onPick={setCut} /> : <MemoryPlot beta={beta} cut={cut} chi={pair.chi} />}
      </div>
      <figcaption>
        Measured runs from <a href="https://arxiv.org/abs/2612.23522">our paper</a>: spinful Hubbard model on a 19-site triangular hexagon
        (t = 1, U = 8, half filling), the same first-order Trotter product for both methods.
        “Rudolph et al.” marks our own runs of <a href="https://github.com/SparqleSim/MajoranaPropagation.jl">MajoranaPropagation.jl</a>, the
        library used in <a href="https://arxiv.org/abs/2602.04878">their paper</a>, with their gates and thresholds: strings with smaller coefficients
        are dropped. A run stopped once its memory passed 40 % of a 200 GB job, and a crossed-out threshold means it stopped before this
        temperature. The reference is a numerical linked-cluster expansion (NLCE). Each run is compared with the largest tested MPS that stores
        no more numbers. This matches the count of coefficients, not bytes. Our paper quotes β = 0.4 and 0.8. Their paper plots β/2 where we write β.
      </figcaption>
    </figure>
  );
}
