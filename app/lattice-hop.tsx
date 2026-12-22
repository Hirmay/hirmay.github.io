'use client';

import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useWidth } from './use-width';

// Exact bookkeeping, not simulation data: site k has an even or odd label, and the bond to its left carries
// q_k, the parity of all labels before k. A hop between i < j has the sign (−1)^(q_i ⊕ q_j) and then flips
// the labels at i and j and every bond between them. One fermionic mode is drawn per site.
const rows = [3, 4, 5, 4, 3];
const A = 100;
const N = 19;
const sites = rows.flatMap((width, r) => Array.from({ length: width }, (_, c) => ({ r, x: (c - (width - 1) / 2) * A + 2 * A + 32, y: Number(((r * A * Math.sqrt(3)) / 2 + 32).toFixed(2)) })));
const edges = sites.flatMap((p, i) => sites.flatMap((q, j) => (j > i && Math.abs((p.x - q.x) ** 2 + (p.y - q.y) ** 2 - A * A) < 40 ? [[i, j] as const] : [])));
const start = [...'0110010011010011000'].map(Number);
const tour: [number, number][] = [[8, 13], [1, 4], [13, 16], [6, 11], [2, 5], [10, 15], [3, 7], [14, 18], [9, 14], [0, 4], [11, 15], [5, 10]];
const neighbours = (k: number) => edges.filter((e) => e.includes(k)).map(([i, j]) => (i === k ? j : i));
const color = (bit: number) => (bit ? 'gold' : 'white');

function charges(labels: number[]) {
  const q = [0];
  labels.forEach((p, k) => q.push(q[k] ^ p));
  return q;
}

export function LatticeHop() {
  const [labels, setLabels] = useState(start);
  const [hop, setHop] = useState<[number, number]>([5, 10]);
  const [applied, setApplied] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const [stop, setStop] = useState(0);
  const [ref, W] = useWidth<HTMLDivElement>(1100);

  // `labels` are the labels before the hop; what is drawn may already include it.
  const shown = useMemo(() => (applied ? labels.map((p, k) => (hop.includes(k) ? p ^ 1 : p)) : labels), [labels, hop, applied]);
  const before = charges(labels);
  const q = charges(shown);
  const [i, j] = hop;
  const near = picked === null ? [] : neighbours(picked);
  const minusSign = before[i] !== before[j];

  function choose(next: [number, number]) {
    setLabels(shown);
    setHop(next);
    setApplied(false);
    setPicked(null);
  }
  function tap(k: number) {
    setFocus(k);
    if (picked !== null && near.includes(k)) choose([Math.min(picked, k), Math.max(picked, k)]);
    else setPicked(picked === k ? null : k);
  }
  function onKey(event: KeyboardEvent<SVGGElement>, k: number) {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: rows[sites[k].r], ArrowUp: -(rows[sites[k].r - 1] ?? 0) }[event.key];
    if (step) {
      event.preventDefault();
      const next = Math.max(0, Math.min(N - 1, k + step));
      setFocus(next);
      event.currentTarget.parentElement?.querySelector<SVGGElement>(`[data-site="${next}"]`)?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      tap(k);
    }
  }

  const gap = W / (N + 1);
  const cx = (k: number) => Number((gap * (k + 1)).toFixed(2));
  const base = Number((gap * 2.39 + 14).toFixed(2));
  const wide = W > 700;
  const active = picked === null;

  return (
    <figure className="lattice-figure">
      <div className="lattice-grid">
        <svg className="lattice" viewBox={`0 0 ${4 * A + 64} ${(2 * A * Math.sqrt(3) + 64).toFixed(0)}`} role="group" aria-label="Triangular lattice of 19 sites. Pick two neighbouring sites to hop between them.">
          {edges.map(([a, b]) => <line key={`${a}-${b}`} className="lattice-edge" x1={sites[a].x} y1={sites[a].y} x2={sites[b].x} y2={sites[b].y} />)}
          {active && <polyline className="lattice-walk" points={sites.slice(i, j + 1).map((s) => `${s.x},${s.y}`).join(' ')} />}
          {active && <line className="lattice-hop" x1={sites[i].x} y1={sites[i].y} x2={sites[j].x} y2={sites[j].y} />}
          {sites.map((s, k) => {
            const end = active ? hop.includes(k) : picked === k;
            return (
              <g key={k} data-site={k} className={`lattice-site${shown[k] ? ' odd' : ''}${end ? ' end' : ''}${near.includes(k) ? ' near' : ''}`} transform={`translate(${s.x} ${s.y})`} role="button" tabIndex={focus === k ? 0 : -1} aria-label={`Site ${k}, ${shown[k] ? 'odd' : 'even'} label`} onClick={() => tap(k)} onKeyDown={(event) => onKey(event, k)}>
                <circle className="lattice-hit" r={49} />
                <rect className="lattice-dot" x={-23} y={-23} width={46} height={46} rx={4} />
                <text y={6}>{k}</text>
              </g>
            );
          })}
        </svg>
        <div className="lattice-copy">
          <p aria-live="polite">
            {picked !== null ? <>Site {picked} picked. Now tap one of its {near.length} neighbours.</> : j - i === 1 ? (
              <><strong>Sites {i} and {j} are neighbours in both pictures.</strong> Only the label on site {i} sets the sign of this hop, and it is {minusSign ? '−1' : '+1'}. Try two sites in different rows.</>
            ) : (
              <><strong>Sites {i} and {j} touch on the lattice, but sit {j - i} steps apart in the chain.</strong> The sign of a hop between them depends on {j - i} labels. Our method reads two bonds instead: {color(before[i])} before site {i}, {color(before[j])} before site {j}, so the sign is <strong>{minusSign ? '−1' : '+1'}</strong>.</>
            )}
          </p>
          <p className="lattice-after">{applied ? 'The hop has flipped both labels and every bond between them. The tensors in between kept their numbers.' : 'Then the hop flips the bonds in between.'}</p>
          <div className="lattice-actions">
            <button className="play-update" type="button" disabled={!active} onClick={() => setApplied(!applied)}>{applied ? 'Undo the hop' : 'Apply the hop'}</button>
            <button className="quiet-button" type="button" onClick={() => { choose(tour[stop % tour.length]); setStop(stop + 1); }}>Another pair <ArrowRight size={16} aria-hidden="true" /></button>
          </div>
          <p className="lattice-key"><i /> even <i className="odd" /> odd parity. Bookkeeping you can check by hand, not simulation data, with one fermionic mode drawn per site. Tap two neighbouring sites to try your own hop.</p>
        </div>
      </div>
      <div ref={ref} className="chain">
        <svg width={W} height={base + 36} viewBox={`0 0 ${W} ${base + 36}`} role="img" aria-label="The same 19 sites in the order the matrix product state stores them, with the lattice bonds drawn as arcs">
          {edges.map(([a, b]) => <path key={`${a}-${b}`} className={`chain-arc${active && a === i && b === j ? ' on' : ''}`} d={`M${cx(a)} ${base}A${((cx(b) - cx(a)) / 2).toFixed(2)} ${((cx(b) - cx(a)) / 2.1).toFixed(2)} 0 0 1 ${cx(b)} ${base}`} />)}
          {q.map((bit, k) => <line key={k} className={`chain-bond${bit ? ' odd' : ''}`} strokeWidth={wide ? 7 : 5} style={{ transitionDelay: k > i && k <= j ? `${(k - i) * 60}ms` : '0ms' }} x1={k ? cx(k - 1) : 0} x2={k < N ? cx(k) : W} y1={base} y2={base} />)}
          {shown.map((bit, k) => { const r = Math.max(3.2, Math.min(10, gap * 0.27)); return <rect key={k} className={`chain-site${bit ? ' odd' : ''}${active && hop.includes(k) ? ' end' : ''}`} x={cx(k) - r} y={base - r} width={2 * r} height={2 * r} rx={1.5} />; })}
          {active && hop.map((k, n) => (
            <g key={n}>
              <path className="chain-read" d={`M${cx(k) - gap / 2} ${base + 7}l6 10h-12z`} />
              {wide && j - i > 1 && <text className="chain-note" x={cx(k) - gap / 2} y={base + 33}>{n ? 'and here' : 'read here'}</text>}
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
