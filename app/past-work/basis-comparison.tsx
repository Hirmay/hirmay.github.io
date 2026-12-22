'use client';

import { useState } from 'react';
import { LinePlot, PlotLegend } from './line-plot';
import { qocData } from './data';
import { basisData } from './basis-data';

const cases = {
  s8: { label: 'Sinusoidal, N = 8', note: <>h<sub>w</sub> = 0.1, L<sub>x</sub> = 2</>, color: '#2b4ca6' },
  s16: { label: 'Sinusoidal, N = 16', note: <>h<sub>w</sub> = 0.1, L<sub>x</sub> = 2</>, color: '#2b4ca6' },
  s32: { label: 'Sinusoidal, N = 32', note: <>h<sub>w</sub> = 0.1, L<sub>x</sub> = 2</>, color: '#2b4ca6' },
  l20: { label: 'Legendre, N = 20', note: <>h<sub>w</sub> = 0.5, L<sub>x</sub> = 1</>, color: '#2b4ca6' },
} as const;
type CaseKey = keyof typeof cases;

const EXACT = '#181c22';

const superscript: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

// Magnitude only: a tiny negative value is numerical-integration noise, not a PI below the optimum.
function formatError(err: number) {
  const a = Math.abs(err);
  if (a >= 0.01) return `${a.toFixed(a < 1 ? 3 : 2)} %`;
  const [mantissa, exponent] = a.toExponential(1).split('e');
  return `${mantissa} × 10${[...String(Number(exponent))].map((c) => superscript[c] ?? c).join('')} %`;
}

export function BasisComparison() {
  const [active, setActive] = useState<CaseKey>('s16');
  const data = basisData;
  const run = data.runs[active];
  const c = cases[active];
  const legend = [
    { label: <>{c.label} ({c.note})</>, color: c.color },
    { label: 'Analytic optimum', color: EXACT, dash: '6 5' },
  ];

  return (
    <figure className="qoc-card">
      <div className="qoc-card-heading">
        <span>Example 3, basis choice</span>
        <small>ẋ = −2x + u/2, &nbsp;J = 5 x(1)² + ½ ∫ u² dt, &nbsp;x(0) = 1</small>
      </div>
      <div className="qoc-controls">
        <div className="qoc-tabs light" role="tablist" aria-label="Basis functions">
          {(Object.keys(cases) as CaseKey[]).map((key) => (
            <button key={key} type="button" role="tab" aria-selected={active === key} onClick={() => setActive(key)}>
              {cases[key].label}
            </button>
          ))}
        </div>
        <div className="qoc-readout">
          <span>Published PI error</span>
          <strong>{formatError(run.err)}</strong>
          <small>optimum {data.best.toFixed(6)}</small>
        </div>
      </div>
      <div className="qoc-plot-pair">
        <div>
          <p className="qoc-plot-title">Control u(t)</p>
          <LinePlot
            title={`Control for Example 3 with ${c.label}`}
            xLabel="t"
            yLabel="u(t)"
            yDomain={[-0.45, 0.02]}
            animateKey={active}
            series={[
              { label: 'analytic', x: data.t, y: data.exact.u, color: EXACT, dash: '6 5', width: 1.6 },
              { label: active, x: data.t, y: run.u, color: c.color, width: 2.6 },
            ]}
          />
        </div>
        <div>
          <p className="qoc-plot-title">State x(t)</p>
          <LinePlot
            title={`State for Example 3 with ${c.label}`}
            xLabel="t"
            yLabel="x(t)"
            yDomain={[0, 1.05]}
            animateKey={active}
            series={[
              { label: 'analytic', x: data.t, y: data.exact.x, color: EXACT, dash: '6 5', width: 1.6 },
              { label: active, x: data.t, y: run.x, color: c.color, width: 2.6 },
            ]}
          />
        </div>
      </div>
      <PlotLegend series={legend} />
      <figcaption>
        Curves recomputed from the paper’s formulation; the errors are the published ones. With sinusoidal functions the control oscillates, akin
        to the Gibbs phenomenon; Legendre polynomials remove the oscillation with fewer functions.
      </figcaption>
    </figure>
  );
}

export function NonlinearComparison() {
  const d = qocData.ex4;
  const legend = [
    { label: <>Wave-function solution, N = 32, h<sub>w</sub> = 0.1</>, color: '#2b4ca6' },
    { label: 'Pontryagin boundary-value solution', color: EXACT, dash: '6 5' },
  ];
  return (
    <figure className="qoc-card">
      <div className="qoc-card-heading">
        <span>Example 4, nonlinear dynamics</span>
        <small>ẋ = −x³ + u, &nbsp;J = ½ x(2)² + ½ ∫ (x² + u²) dt, &nbsp;x(0) = ½</small>
      </div>
      <div className="qoc-plot-pair">
        <div>
          <p className="qoc-plot-title">State x(t)</p>
          <LinePlot
            title="State variable for the nonlinear Example 4"
            xLabel="t"
            yLabel="x(t)"
            series={[
              { label: 'bvp', x: d.t, y: d.pontryagin.x, color: EXACT, dash: '6 5', width: 1.6 },
              { label: 'wave', x: d.t, y: d.quantum.x, color: '#2b4ca6', width: 2.6 },
            ]}
          />
        </div>
        <div>
          <p className="qoc-plot-title">Control u(t)</p>
          <LinePlot
            title="Control variable for the nonlinear Example 4"
            xLabel="t"
            yLabel="u(t)"
            series={[
              { label: 'bvp', x: d.t, y: d.pontryagin.u, color: EXACT, dash: '6 5', width: 1.6 },
              { label: 'wave', x: d.t, y: d.quantum.u, color: '#2b4ca6', width: 2.6 },
            ]}
          />
        </div>
      </div>
      <PlotLegend series={legend} />
      <figcaption>
        PI {d.quantum.PI.toFixed(5)} from the wave function against {d.pontryagin.PI.toFixed(5)} from a classical
        two-point boundary-value solve of Pontryagin’s conditions. The paper compares with MPOPT (0.11067).
      </figcaption>
    </figure>
  );
}
