// Exact backward solution of Example 1 for the hero sketch:
// Ψ(x, t) = (1 + τ)^(-1/2) exp(−x² / (2 h_w (1 + τ))), τ = t_f − t, and x*(t) = 1 − t/2.
export function HeroRidges() {
  const hw = 0.5;
  const slices = [1, 0.8, 0.6, 0.4, 0.2, 0];
  const W = 560;
  const xToS = (x: number) => 40 + ((x + 2.6) / 5.2) * (W - 80);
  const base = (k: number) => 92 + k * 38;
  const amp = 92;
  return (
    <figure className="micro-motif qoc-hero-figure">
      <div className="micro-motif-heading">
        <span>Ψ(x, t), solved backward</span>
        <small>from the terminal cost</small>
      </div>
      <svg viewBox={`0 0 ${W} 350`} role="img" aria-labelledby="ridge-title ridge-desc">
        <title id="ridge-title">The wave function solved backward from the terminal cost</title>
        <desc id="ridge-desc">
          Slices of the wave function for Example 1 at t equals 1 down to 0, each wider than the last. A gold path marks
          the optimal state x star of t, which moves from 1 to one half.
        </desc>
        {slices.map((t, k) => {
          const tau = 1 - t;
          const pts = Array.from({ length: 121 }, (_, i) => {
            const x = -2.6 + (5.2 * i) / 120;
            const v = Math.exp((-x * x) / (2 * hw * (1 + tau))) / Math.sqrt(1 + tau);
            return `${i ? 'L' : 'M'}${xToS(x).toFixed(1)} ${(base(k) - amp * v).toFixed(1)}`;
          }).join(' ');
          return (
            <g key={t} className="qoc-ridge" style={{ animationDelay: `${k * 0.32}s` }}>
              <path className="qoc-ridge-fill" d={`${pts} L${xToS(2.6)} ${base(k)} L${xToS(-2.6)} ${base(k)} Z`} />
              <path className="qoc-ridge-line" d={pts} pathLength={1} />
              <text x={xToS(-2.6) - 6} y={base(k) - 4} textAnchor="end">{t.toFixed(1)}</text>
            </g>
          );
        })}
        <path
          className="qoc-ridge-path"
          pathLength={1}
          d={slices
            .map((t, k) => {
              const x = 1 - t / 2;
              const tau = 1 - t;
              const v = Math.exp((-x * x) / (2 * hw * (1 + tau))) / Math.sqrt(1 + tau);
              return `${k ? 'L' : 'M'}${xToS(x).toFixed(1)} ${(base(k) - amp * v).toFixed(1)}`;
            })
            .join(' ')}
        />
        {slices.map((t, k) => {
          const x = 1 - t / 2;
          const tau = 1 - t;
          const v = Math.exp((-x * x) / (2 * hw * (1 + tau))) / Math.sqrt(1 + tau);
          return <circle key={t} className="qoc-ridge-dot" cx={xToS(x)} cy={base(k) - amp * v} r={4.5} style={{ animationDelay: `${2.2 + (5 - k) * 0.18}s` }} />;
        })}
        <text className="qoc-ridge-label" x={xToS(-2.6) - 6} y={64} textAnchor="end">t</text>
        <text className="qoc-ridge-label" x={xToS(2.6)} y={base(5) + 22} textAnchor="end">x →</text>
        <text className="qoc-ridge-note" x={xToS(-2.6)} y={base(5) + 22}>u = h<tspan baselineShift="sub" fontSize="9">w</tspan> ∂ₓ ln Ψ = −x/(2 − t)</text>
      </svg>
      <figcaption>
        Example 1, solved backward from the terminal cost Ψ(x, 1) = e<sup>−x²/2h<sub>w</sub></sup>. The gold path is the
        optimal state x*(t) = 1 − t/2.
      </figcaption>
    </figure>
  );
}
