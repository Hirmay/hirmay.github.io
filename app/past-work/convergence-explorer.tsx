'use client';

import { useMemo, useState } from 'react';
import { LinePlot, PlotLegend } from './line-plot';
import { solveExample1 } from './solver';

const basisSizes = [2, 4, 8, 16];
const planckValues = [0.2, 0.1, 0.05];

const WAVE = '#3157d5';
const EXACT = '#181c22';

export function ConvergenceExplorer() {
  const [n, setN] = useState(4);
  const [hw, setHw] = useState(0.1);
  const solution = useMemo(() => solveExample1({ n, hw }), [n, hw]);
  const error = (100 * (solution.pi - solution.piExact)) / solution.piExact;
  const key = `${n}-${hw}`;
  const legend = [
    { label: <>Wave-function solution · N = {n}, h<sub>w</sub> = {hw}</>, color: WAVE },
    { label: 'Analytic optimum', color: EXACT, dash: '6 5' },
  ];

  return (
    <figure className="qoc-card qoc-explorer">
      <div className="qoc-card-heading">
        <span>Example 1 · live</span>
        <small>ẋ = u, &nbsp;J = ½ x(1)² + ½ ∫ u² dt, &nbsp;x(0) = 1</small>
      </div>

      <div className="qoc-controls">
        <div className="qoc-control" role="group" aria-label="Number of basis functions">
          <p>Basis functions <i>N</i> = N<sub>c</sub> + N<sub>s</sub></p>
          <div>
            {basisSizes.map((value) => (
              <button key={value} type="button" aria-pressed={n === value} onClick={() => setN(value)}>{value}</button>
            ))}
          </div>
        </div>
        <div className="qoc-control" role="group" aria-label="Value of h_w">
          <p><i>h<sub>w</sub></i>, the role of Planck’s constant</p>
          <div>
            {planckValues.map((value) => (
              <button key={value} type="button" aria-pressed={hw === value} onClick={() => setHw(value)}>{value}</button>
            ))}
          </div>
        </div>
        <div className={`qoc-readout${solution.valid ? '' : ' warning'}`} aria-live="polite">
          {solution.valid ? (
            <>
              <span>Performance index</span>
              <strong>{solution.pi.toFixed(6)}</strong>
              <small>optimum 0.25 · error {error < 0.001 ? '< 0.001' : error.toFixed(error < 1 ? 3 : 1)} %</small>
            </>
          ) : (
            <>
              <span>Ψ changes sign</span>
              <strong>ln Ψ undefined</strong>
              <small>more basis functions are needed at this h<sub>w</sub></small>
            </>
          )}
        </div>
      </div>

      <div className="qoc-plot-pair">
        <div>
          <p className="qoc-plot-title">State x(t)</p>
          <LinePlot
            title="State variable versus time for Example 1"
            xLabel="t"
            yLabel="x(t)"
            yDomain={[0.4, 1.05]}
            animateKey={key}
            series={[
              { label: 'analytic', x: solution.t, y: solution.xExact, color: EXACT, dash: '6 5', width: 1.6 },
              { label: 'wave', x: solution.t, y: solution.x, color: WAVE, width: 2.6 },
            ]}
          />
        </div>
        <div>
          <p className="qoc-plot-title">Control u(t)</p>
          <LinePlot
            title="Control variable versus time for Example 1"
            xLabel="t"
            yLabel="u(t)"
            yDomain={[-0.85, 0]}
            animateKey={key}
            series={[
              { label: 'analytic', x: solution.t, y: solution.uExact, color: EXACT, dash: '6 5', width: 1.6 },
              { label: 'wave', x: solution.t, y: solution.u, color: WAVE, width: 2.6 },
            ]}
          />
        </div>
      </div>
      <PlotLegend series={legend} />
      <figcaption>
        Recomputed in your browser: the terminal condition Ψ(x, 1) = e<sup>−x²/2h<sub>w</sub></sup> is projected on
        N sinusoidal basis functions on [−2, 2], evolved backward through the eigenvalues of H<sub>w</sub>, and the
        control u = h<sub>w</sub> ∂<sub>x</sub> ln Ψ is integrated with RK4. N = 4 and N = 8 at h<sub>w</sub> = 0.1
        reproduce the paper’s PI values of 0.275925 and 0.25098.
      </figcaption>
    </figure>
  );
}
