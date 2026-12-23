'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { mps } from './mps-data';
import { charges, energy, entry, expectation, N, parity, parse, weight, type State } from './mps-reader';
import { useScrollTrack, travel, clamp } from './scroll';
import { useWidth } from './use-width';

// The thermal state of the 19-site hexagon as its code stores it. Tensor 2j holds spin up and 2j + 1 spin down of site j.
// White is even charge and gold is odd charge, as everywhere on this page.
const EVEN = '#f7f5ee';
const ODD = '#dfb650';
const lane = (q: number) => (q ? ODD : EVEN);
const order = [0, 3, 1, 2]; // the two even labels, then the two odd ones
const most = Math.max(...mps.dims.flat());

type Pick = { labels: number[]; tensor: number };
const string = (...entries: [number, number][]) => entries.reduce((labels, [k, s]) => { labels[k] = s; return labels; }, Array<number>(N).fill(0));
const hop = (i: number, j: number, spin: number): Pick => ({ labels: string([2 * i + spin, 1], [2 * j + spin, 2]), tensor: 2 * j + spin });
const presets: [string, Pick][] = [
  ['Hop to the next row', hop(5, 10, 0)],
  ['Hop along a row', hop(8, 9, 0)],
  ['One site', { labels: string([18, 3], [19, 3]), tensor: 18 }],
];
const first = presets[0][1];
const saved = mps.tests[String(2 ** 20 + 2 ** 41)]; // the same string, shown until the state has loaded

/** The operator with label s on tensor k. */
function Operator({ k, s }: { k: number; s: number }) {
  if (!s) return <>1</>;
  return <>{s !== 2 && <>γ<sub>{2 * k}</sub></>}{s !== 1 && <>γ<sub>{2 * k + 1}</sub></>}</>;
}
const signed = (v: number) => (Math.abs(v) < 5e-5 ? '0' : v.toFixed(4).replace('-', '−'));
const spin = (k: number) => (k % 2 ? 'down' : 'up');

function Meaning({ labels }: { labels: number[] }) {
  const at = labels.flatMap((s, k) => (s ? [k] : []));
  const [a, b] = at;
  const w = weight(labels);
  if (!w) return <>The identity. Its coefficient sets the scale, so this is 1 by definition, and the path never leaves the white lane.</>;
  if (w % 2) return <>An odd number of Majoranas. The path ends on gold, where the state has no block at all: the parity of the state makes this exactly zero.</>;
  if (at.length === 2 && a % 2 === 0 && b === a + 1 && w === 4) return <>Site {a / 2}, both spins. This is −4⟨(n<sub>↑</sub> − ½)(n<sub>↓</sub> − ½)⟩, which would be 1 if the site always held exactly one electron. Both labels are even, so the path stays white.</>;
  if (w === 2 && at.length === 2 && a % 2 === b % 2 && mps.edges.some(([i, j]) => 2 * i + (a % 2) === a && 2 * j + (a % 2) === b)) {
    return <>Half of a hop between neighbouring sites {(a - (a % 2)) / 2} and {(b - (b % 2)) / 2}, spin {spin(a)}. The first Majorana opens it and the path turns gold; {b - a} tensors later the second one closes it.</>;
  }
  return <>{w} Majoranas on {at.length} {at.length === 1 ? 'tensor' : 'tensors'}. The path changes lane at every odd label, and each tensor needs only the block it passes through.</>;
}

/** The two charge sectors of every bond, as wide as they are, and the path of the chosen string through them. */
function Lanes({ labels, tensor, W, clip }: { labels: number[]; tensor: number; W: number; clip: React.RefObject<SVGRectElement | null> }) {
  const small = W < 700;
  const unit = small ? 2 : 3;
  const mid = [8 + (20 * unit) / 2, 8 + 20 * unit + (small ? 26 : 34) + (most * unit) / 2];
  const legs = mid[1] + (most * unit) / 2 + (small ? 16 : 20);
  const H = legs + (small ? 26 : 32);
  const gap = W / (N + 1);
  const x = (bond: number) => gap * (bond + 0.5);
  const half = (bond: number, q: number) => (mps.dims[bond][q] * unit) / 2;
  const q = charges(labels);
  const bend = (k: number, y0: number, y1: number) => `C${(x(k) + gap * 0.5).toFixed(1)} ${y0.toFixed(1)} ${(x(k) + gap * 0.5).toFixed(1)} ${y1.toFixed(1)} ${x(k + 1).toFixed(1)} ${y1.toFixed(1)}`;
  const back = (k: number, y0: number, y1: number) => `C${(x(k) + gap * 0.5).toFixed(1)} ${y1.toFixed(1)} ${(x(k) + gap * 0.5).toFixed(1)} ${y0.toFixed(1)} ${x(k).toFixed(1)} ${y0.toFixed(1)}`;
  const band = (k: number, l: number, r: number) => {
    const [a, b] = [half(k, l), half(k + 1, r)];
    if (!a || !b) return '';
    return `M${x(k).toFixed(1)} ${(mid[l] - a).toFixed(1)}${bend(k, mid[l] - a, mid[r] - b)}V${(mid[r] + b).toFixed(1)}${back(k, mid[l] + a, mid[r] + b)}Z`;
  };
  const bands = useMemo(() => [[0, 0], [1, 1], [0, 1], [1, 0]].map(([l, r]) => mps.dims.slice(1).map((_, k) => band(k, l, r)).join('')), [W]); // eslint-disable-line react-hooks/exhaustive-deps
  const path = `M${x(0).toFixed(1)} ${mid[0]}${labels.map((_, k) => bend(k, mid[q[k]], mid[q[k + 1]])).join('')}`;
  return (
    <svg className="lanes" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <clipPath id="lanes-read"><rect ref={clip} x={0} y={0} width={W} height={legs - 6} /></clipPath>
        <linearGradient id="lanes-ink" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={mid[0]} y2={mid[1]}><stop offset="0.35" stopColor={EVEN} /><stop offset="0.65" stopColor={ODD} /></linearGradient>
      </defs>
      <path d={bands[2] + bands[3]} fill="url(#lanes-ink)" opacity={0.055} />
      <path d={bands[0]} fill={EVEN} opacity={0.2} />
      <path d={bands[1]} fill={ODD} opacity={0.3} />
      {mps.dims.map((d, k) => d.map((n, s) => n > 0 && <line key={`${k}${s}`} x1={x(k)} x2={x(k)} y1={mid[s] - half(k, s)} y2={mid[s] + half(k, s)} stroke={lane(s)} strokeWidth={small ? 1 : 1.6} opacity={0.6} />))}
      <rect className="lanes-lens" x={x(tensor)} y={2} width={gap} height={legs + (small ? 5 : 8)} />
      <g clipPath="url(#lanes-read)">
        <path className="lanes-halo" d={path} />
        <path className="lanes-path" d={path} stroke="url(#lanes-ink)" />
      </g>
      {!small && <text className="lanes-name" x={x(0) - 6} y={mid[0] - 23} fill={EVEN}>even</text>}
      {!small && <text className="lanes-name" x={x(0) - 6} y={mid[1] + 6} fill={ODD}>odd</text>}
      {labels.map((s, k) => {
        const r = s ? (small ? 4 : 7) : small ? 1.6 : 2.6;
        return <rect key={k} x={x(k) + gap / 2 - r} y={legs - r} width={2 * r} height={2 * r} rx={s ? 1.5 : 1} fill={s ? lane(parity(s)) : '#6f7da8'} />;
      })}
      {Array.from({ length: N / 2 }, (_, j) => (small && j % 3 ? null : <text key={j} className="lanes-site" x={x(2 * j + 1)} y={legs + (small ? 20 : 24)}>{j}</text>))}
    </svg>
  );
}

/** One label of the chosen tensor: rows are the left bond, columns the right bond, both sorted by charge. */
function Slice({ state, tensor, label, active, left, onPick }: { state: State | null; tensor: number; label: number; active: boolean; left: number; onPick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [dl, dr] = [mps.dims[tensor], mps.dims[tensor + 1]];
  const p = parity(label);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const S = 384; // drawn large and scaled by the browser
    canvas.width = canvas.height = S;
    const [w, h] = [S / (dr[0] + dr[1]), S / (dl[0] + dl[1])];
    ctx.clearRect(0, 0, S, S);
    for (const l of [0, 1]) for (const r of [0, 1]) {
      const [x0, y0] = [r ? dr[0] * w : 0, l ? dl[0] * h : 0];
      const [bw, bh] = [dr[r] * w, dl[l] * h];
      if (!bw || !bh) continue;
      if ((l ^ p) !== r) {
        // Forbidden by the charge rule: no numbers exist here.
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, y0, bw, bh);
        ctx.clip();
        ctx.strokeStyle = '#41528a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let d = -S; d < 2 * S; d += 24) { ctx.moveTo(d, S); ctx.lineTo(d + S, 0); }
        ctx.stroke();
        ctx.restore();
        continue;
      }
      ctx.fillStyle = '#22305c';
      ctx.fillRect(x0, y0, bw, bh);
      if (!state) continue;
      const block = state.blocks[tensor][2 * l + p];
      for (let a = 0; a < block.l; a++) for (let b = 0; b < block.r; b++) {
        // Schmidt value of the row times the right-canonical entry: its square is a share of the squared norm.
        const i = entry(block, a, label, b);
        const v = state.schmidt[tensor][l][a] * mps.scales[tensor] * Math.hypot(state.data[i], state.data[i + 1]);
        const t = clamp((Math.log10(v + 1e-9) + 4) / 4);
        ctx.fillStyle = `rgb(${Math.round(34 + 213 * t)} ${Math.round(48 + 197 * t)} ${Math.round(92 + 146 * t)})`;
        ctx.fillRect(x0 + b * w, y0 + a * h, w + 0.6, h + 0.6);
      }
    }
    if (active) {
      const r = left ^ p;
      const [x0, y0] = [r ? dr[0] * w : 0, left ? dl[0] * h : 0];
      const [x1, y1] = [Math.max(4, x0 - 4), Math.max(4, y0 - 4)];
      ctx.lineWidth = 8;
      ctx.strokeStyle = lane(r);
      if (dr[r] && dl[left]) ctx.strokeRect(x1, y1, Math.min(S - 4, x0 + dr[r] * w + 4) - x1, Math.min(S - 4, y0 + dl[left] * h + 4) - y1);
    }
  }, [state, tensor, label, active, left, p, dl, dr]);
  const share = (d: number[]) => `${(100 * d[0]) / (d[0] + d[1])}%`;
  return (
    <button type="button" className="slice" aria-pressed={active} onClick={onPick} aria-label={`Put ${['the identity', 'the first Majorana', 'the second Majorana', 'both Majoranas'][label]} on tensor ${tensor}, ${p ? 'odd: the charge flips' : 'even: the charge passes through'}`}>
      <span className="slice-name"><Operator k={tensor} s={label} /></span>
      <span className="slice-box">
        <i style={{ background: `linear-gradient(${EVEN} ${share(dl)}, ${ODD} ${share(dl)})` }} />
        <i style={{ background: `linear-gradient(90deg, ${EVEN} ${share(dr)}, ${ODD} ${share(dr)})` }} />
        <canvas ref={ref} />
      </span>
    </button>
  );
}

export function BlockMps() {
  const [state, setState] = useState<State | null>(null);
  const [labels, setLabels] = useState(first.labels);
  const [tensor, setTensor] = useState(first.tensor);
  const [touched, setTouched] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const [ref, W] = useWidth<HTMLDivElement>(1180);

  // The state is 270 kB, so it is fetched when the figure comes near.
  useEffect(() => {
    const watch = new IntersectionObserver(([seen]) => {
      if (!seen.isIntersecting) return;
      watch.disconnect();
      fetch('/thermal-mps.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => setState(parse(b))).catch(() => undefined);
    }, { rootMargin: '1200px' });
    if (figure.current) watch.observe(figure.current);
    return () => watch.disconnect();
  }, []);

  const value = useMemo(() => (state ? expectation(state, labels) : labels === first.labels ? saved : null), [state, labels]);
  const total = useMemo(() => (state ? energy(state) : mps.energy), [state]);
  const q = charges(labels);

  // Scrolling reads the first string from left to right. The lens travels with it and stops where the hop closes.
  useScrollTrack(ref, (box, height) => (W < 700 ? travel(box.top, 0.88 * height, 0.62 * height) : travel(box.top, 0.82 * height, 0.42 * height)), (p) => {
    const at = touched ? N + 1 : p * (N + 1);
    clip.current?.setAttribute('width', String((at / (N + 1)) * W));
    result.current?.classList.toggle('reading', at < N);
    if (!touched) setTensor(Math.max(0, Math.min(first.tensor, Math.floor(at - 0.5))));
  }, { deps: [W, touched] });

  function choose({ labels: next, tensor: at }: Pick) {
    setTouched(true);
    setLabels(next);
    setTensor(at);
  }
  const look = (k: number) => { setTouched(true); setTensor(Math.max(0, Math.min(N - 1, k))); };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === 'pointermove' && !event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    look(Math.floor(((event.clientX - box.left) / box.width) * (N + 1) - 0.5));
  };
  const keys = (event: KeyboardEvent) => {
    const to = { ArrowRight: tensor + 1, ArrowUp: tensor + 1, ArrowLeft: tensor - 1, ArrowDown: tensor - 1, Home: 0, End: N - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    look(to);
  };
  const another = () => {
    const now = mps.edges.findIndex(([i, j]) => labels[2 * i] === 1 && labels[2 * j] === 2);
    const [i, j] = mps.edges[(now + 11) % mps.edges.length];
    choose(hop(i, j, 0));
  };

  const site = Math.floor(tensor / 2);
  const [l, r] = [mps.dims[tensor], mps.dims[tensor + 1]];
  const size = 2 * (l[0] + l[1]) * (r[0] + r[1]);
  return (
    <figure ref={figure} className="block-mps" id="state">
      <div className="block-top">
        <div>
          <h3>Read a real thermal state</h3>
          <p>
            This is e<sup>−βH</sup> of 19 Hubbard sites at β = 0.4, computed with the code of the paper and loaded into your browser: 38 tensors
            with {mps.stored.toLocaleString('en-GB')} numbers, for <span className="keep">4<sup>38</sup> ≈ 8 × 10<sup>22</sup></span> coefficients. Every bond splits into an
            even sector (white) and an odd one (gold), drawn to scale. Gold means an odd number of Majoranas to the left, such as one hop that is
            still open. In the middle of the lattice up to {most} of the 32 states are gold.
          </p>
        </div>
        <div>
          <div className="block-presets" role="group" aria-label="Choose an operator string">
            {presets.map(([text, pick]) => <button key={text} type="button" aria-pressed={pick.labels.every((s, k) => s === labels[k])} onClick={() => choose(pick)}>{text}</button>)}
            <button type="button" onClick={another}>Another hop <ArrowRight size={15} aria-hidden="true" /></button>
          </div>
          <p ref={result} className="block-value" aria-live={touched ? 'polite' : 'off'}>
            <span>⟨{weight(labels) % 4 === 2 && <i>i </i>}{weight(labels) ? labels.map((s, k) => (s ? <Operator key={k} k={k} s={s} /> : null)) : 1}⟩ =</span> <strong>{value === null ? '…' : signed(value)}</strong>
          </p>
          <p className="block-meaning"><Meaning labels={labels} /></p>
        </div>
      </div>
      <div ref={ref} className="block-lanes" role="slider" tabIndex={0} aria-label="Tensor to look into" aria-valuemin={0} aria-valuemax={N - 1} aria-valuenow={tensor} aria-valuetext={`Tensor ${tensor}: site ${site}, spin ${spin(tensor)}`} onPointerDown={drag} onPointerMove={drag} onKeyDown={keys}>
        <Lanes labels={labels} tensor={tensor} W={W} clip={clip} />
      </div>
      <div className="block-lens">
        <div>
          <p><strong>Tensor {tensor}: site {site}, spin {spin(tensor)}</strong></p>
          <p>
            Left bond {l[0]} + {l[1]}, right bond {r[0]} + {r[1]}. It stores {size.toLocaleString('en-GB')} numbers. The {size.toLocaleString('en-GB')} hatched ones would
            break the charge rule, so they do not exist. The string reads the outlined block. Tap a square to put its operator here, or slide along the chain.
          </p>
        </div>
        <div className="slices">
          {order.map((s) => (
            <Slice key={s} state={state} tensor={tensor} label={s} active={labels[tensor] === s} left={q[tensor]} onPick={() => { setTouched(true); setLabels(labels.map((o, k) => (k === tensor ? s : o))); }} />
          ))}
        </div>
      </div>
      <figcaption>
        Brighter entries carry more of the norm (logarithmic, over four decades). All {mps.terms} strings of H, read this way in your browser, give an energy
        of {total.toFixed(3).replace('-', '−')} per site; the NLCE reference is {mps.reference.toFixed(3).replace('-', '−')}. This state has bond dimension 32, chosen small enough to send
        with the page.
      </figcaption>
    </figure>
  );
}
