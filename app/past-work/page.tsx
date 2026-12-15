import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, FileText, GraduationCap, Mail } from 'lucide-react';
import { DiracSteps } from './dirac-steps';
import { WaveSurface } from './wave-surface';
import { ConvergenceExplorer } from './convergence-explorer';
import { BasisComparison, NonlinearComparison } from './basis-comparison';

export const metadata: Metadata = {
  title: 'A quantum approach for optimal control | Hirmay Sandesara',
  description:
    'How a class of nonlinear optimal control problems becomes a linear Schrödinger wave equation: Dirac quantization, a spectral solution, and a variational quantum eigensolver for non-Hermitian Hamiltonians.',
};

const paper = 'https://link.springer.com/article/10.1007/s11128-025-04710-z';
const arxiv = 'https://arxiv.org/abs/2407.02864';
const email = 'mailto:hirmaysandesara@gmail.com';

// Exact backward solution of Example 1 for the hero sketch:
// Ψ(x, t) = (1 + τ)^(-1/2) exp(−x² / (2 h_w (1 + τ))), τ = t_f − t, and x*(t) = 1 − t/2.
function HeroRidges() {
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

function Kicker({ n, label, light = false }: { n: string; label: string; light?: boolean }) {
  return (
    <div className={`section-kicker${light ? ' light-kicker' : ''}`}>
      <span>{n}</span>
      <p>{label}</p>
    </div>
  );
}

const hw = (v: string) => <>h<sub>w</sub> = {v}</>;

const results: React.ReactNode[][] = [
  ['1', 'ẋ = u', <>Sinusoidal, N = 8, {hw('0.1')}</>, '0.25098', '0.25 (analytic)', '0.39 %'],
  ['2', 'ẋ = 2x + u/2', <>Sinusoidal, N = 16, {hw('2')}</>, '7.913042', '7.913041 (analytic)', '< 10⁻⁴ %'],
  ['3', 'ẋ = −2x + u/2', <>Legendre, N = 20, {hw('0.5')}</>, '—', 'analytic', '7.4 × 10⁻⁵ %'],
  ['4', 'ẋ = −x³ + u', <>Sinusoidal, N = 32, {hw('0.1')}</>, '0.110739', '0.11067 (MPOPT)', '0.06 %'],
  ['5', 'ẋ₁ = x₁ + u₁, ẋ₂ = u₂', <>Product basis, 100 functions, {hw('0.25')}</>, '0.31564', '0.3154 (analytic)', '0.07 %'],
  ['6', 'Example 2 with VQE', <>Non-Hermitian VQE, 16 × 16 H<sub>w</sub></>, '7.9451', '7.91304 (analytic)', '0.4 %'],
];

export default function PastWork() {
  return (
    <main className="qoc-page">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Hirmay Sandesara, home">
          HS<span>.</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="/#research">Research</a>
          <a href="/#work">Selected work</a>
          <a href="/past-work" aria-current="page">Past work</a>
          <a href="/#background">Background</a>
        </nav>
        <a className="header-cv" href="/cv.pdf" target="_blank" rel="noreferrer" aria-label="View academic CV (PDF)">
          <FileText size={18} strokeWidth={1.7} aria-hidden="true" /> CV
        </a>
      </header>

      <section className="qoc-hero">
        <div>
          <a className="qoc-back" href="/#work"><ArrowLeft size={16} aria-hidden="true" /> Selected work</a>
          <p className="eyebrow">Past work · Ahmedabad University · 2022–2025</p>
          <h1>A quantum approach for optimal control<span>.</span></h1>
          <p className="intro">
            It is remarkable that a class of nonlinear optimal control problems can be formulated as a{' '}
            <mark className="text-highlight">linear Schrödinger wave equation</mark>. In my B.Tech thesis and the
            research assistantship that followed, we built that bridge with Dirac’s canonical quantization, solved the
            wave equation with spectral methods, and computed the eigenstates of the resulting non-Hermitian
            Hamiltonian with a variational quantum eigensolver.
          </p>
          <p className="qoc-citation">
            H. Sandesara, A. Shukla and P. Vedula, <em>Quantum Information Processing</em> <strong>24</strong>, 95 (2025)
          </p>
          <div className="hero-actions">
            <a className="primary-action" href={paper} target="_blank" rel="noreferrer">
              Read the paper <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="text-action" href={arxiv} target="_blank" rel="noreferrer">
              arXiv:2407.02864 <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <HeroRidges />
      </section>

      <section className="interests-band">
        <p>The pipeline</p>
        <div className="interest-list">
          {['Constrained Hamiltonian', 'Dirac quantization', 'Spectral solution', 'Non-Hermitian VQE'].map((step, index) => (
            <span key={step}>
              <small>0{index + 1}</small>
              {step}
            </span>
          ))}
        </div>
      </section>

      <section className="qoc-section night">
        <Kicker n="01" label="The problem" />
        <div className="qoc-grid">
          <h2>Steering a system at the least cost.</h2>
          <div className="qoc-body">
            <p>
              Consider a dynamical system ẋ = f(x, u, t) with state x and control input u. The objective is to find a
              control u*(t) that minimizes a performance index: a terminal cost plus an instantaneous cost, accumulated
              from a fixed initial state.
            </p>
            <p>
              Pontryagin’s minimum principle gives necessary conditions for optimality through an adjoint variable λ(t)
              and the Hamiltonian H = L + λ<sup>T</sup>f. Equivalently, one integrates a Hamilton–Jacobi equation
              backward in time from the terminal cost. Nonlinearity makes analytical solutions rare, and approximate
              solutions are often time-intensive.
            </p>
            <p>So we asked a different question: what if the problem were a <mark className="text-highlight">quantum mechanical eigenvalue problem</mark>?</p>
          </div>
        </div>
        <div className="qoc-equation-card">
          <p className="method-label">Performance index</p>
          <p className="equation">J = Φ(x(t<sub>f</sub>)) + ∫<sub>t₀</sub><sup>t<sub>f</sub></sup> L(x, u) dt</p>
          <p className="qoc-eq-note">subject to ẋ = f(x, u), &nbsp;x(t₀) = x₀, &nbsp;x(t<sub>f</sub>) free</p>
        </div>
      </section>

      <section className="qoc-section tinted">
        <Kicker n="02" label="Constraints, the Dirac way" />
        <div className="qoc-grid">
          <h2>Treat the control as a constrained coordinate.</h2>
          <div className="qoc-body">
            <p>
              We regard x and u as coordinates of a constrained Hamiltonian system and follow Dirac’s original
              quantization programme, accounting for primary, secondary, first-class and second-class constraints.
            </p>
            <p>
              For this class of problems the Dirac brackets need <mark className="text-highlight">only a 2 × 2 matrix</mark>, and its structure gives a new,
              convenient definition of the Dirac bracket for optimal control.
            </p>
          </div>
        </div>
        <DiracSteps />
      </section>

      <section className="qoc-section">
        <Kicker n="03" label="From commutators to a wave equation" />
        <div className="qoc-grid">
          <h2>Make Planck’s constant imaginary, and the control appears.</h2>
          <div className="qoc-body">
            <p>
              With L = m u²/2 + V(x) and ẋ = a(x) + b(x) u, quantization gives a Hamiltonian operator and a
              Schrödinger equation i h<sub>r</sub> ∂<sub>t</sub>Ψ = ĤΨ, where h<sub>r</sub> plays the role of ħ.
              Writing Ψ = R e<sup>iS/h<sub>r</sub></sup> returns a generalized Hamilton–Jacobi equation for S, with an
              additional cost term of order h<sub>r</sub>².
            </p>
            <p>
              Then comes the crucial step: substitute h<sub>r</sub> = i h<sub>w</sub> with h<sub>w</sub> real. The
              equation becomes h<sub>w</sub> ∂<sub>t</sub>Ψ = Ĥ<sub>w</sub>Ψ, solved backward from the terminal
              condition. As h<sub>w</sub> → 0, <mark className="text-highlight">the optimal control is read off the wave function itself</mark>.
            </p>
          </div>
        </div>
        <div className="qoc-equation-row">
          <div className="qoc-equation-card">
            <p className="method-label">Modified Schrödinger equation</p>
            <p className="equation small">h<sub>w</sub> ∂<sub>t</sub>Ψ = Ĥ<sub>w</sub> Ψ</p>
            <p className="qoc-eq-note">Ĥ<sub>w</sub> = −Ĥ |<sub>h<sub>r</sub> = i h<sub>w</sub></sub></p>
          </div>
          <div className="qoc-equation-card">
            <p className="method-label">Terminal condition</p>
            <p className="equation small">Ψ(x, t<sub>f</sub>) = e<sup>−Φ(x)/h<sub>w</sub></sup></p>
            <p className="qoc-eq-note">the terminal cost becomes a wave function (R = 1)</p>
          </div>
          <div className="qoc-equation-card accent">
            <p className="method-label">Optimal control</p>
            <p className="equation small">u* = (b/m) h<sub>w</sub> ∂<sub>x</sub> ln Ψ</p>
            <p className="qoc-eq-note">then integrate ẋ = a(x) + b(x) u* forward from x₀</p>
          </div>
        </div>
      </section>

      <section className="qoc-section night">
        <Kicker n="04" label="The wave function" />
        <div className="qoc-grid">
          <h2>The optimal path rides on Ψ.</h2>
          <div className="qoc-body">
            <p>
              For Example 1 (ẋ = u, J = ½x(1)² + ½∫u² dt, x(0) = 1) with four basis functions, the entire solution is
              two decaying modes:
            </p>
            <p className="qoc-inline-eq">
              Ψ(x, t) = 0.384295 e<sup>0.0308425(t−1)</sup> cos(πx/4) + 0.300267 e<sup>0.277583(t−1)</sup> cos(3πx/4)
            </p>
            <p>
              The surface shows Ψ spreading backward from the terminal Gaussian. The gold curve is the state x*(t),
              obtained by integrating ẋ = u with u = h<sub>w</sub> ∂<sub>x</sub> ln Ψ: <mark className="text-highlight">the control is the slope of
              ln Ψ at the current state</mark>.
            </p>
          </div>
        </div>
        <WaveSurface />
      </section>

      <section className="qoc-section tinted">
        <Kicker n="05" label="Spectral solution" />
        <div className="qoc-grid">
          <h2>Expand, diagonalise, evolve backward.</h2>
          <div className="qoc-body">
            <p>
              We expand Ψ(x, t) = Σ c<sub>n</sub>(t) ψ<sub>n</sub>(x) in orthonormal functions: sines and cosines, or
              Legendre, Chebyshev and Jacobi polynomials. Ĥ<sub>w</sub> becomes an N × N matrix, and with its
              eigenpairs (λ<sub>n</sub>, v<sub>n</sub>)
            </p>
            <p className="qoc-inline-eq dark">
              Ψ(x, t) = Σ d<sub>n</sub> e<sup>λ<sub>n</sub>(t − t<sub>f</sub>)/h<sub>w</sub></sup> v<sub>n</sub>(x), &nbsp; d = 𝒱<sup>−1</sup>c(t<sub>f</sub>)
            </p>
            <p>
              We expect the classical optimum as h<sub>w</sub> → 0 and N → ∞. At fixed h<sub>w</sub>, though, the
              <mark className="text-highlight">nature of the eigenvalues decides whether a larger N helps</mark>. Try it below.
            </p>
          </div>
        </div>
        <ConvergenceExplorer />
      </section>

      <section className="qoc-section">
        <Kicker n="06" label="When the basis matters" />
        <div className="qoc-grid">
          <h2>Gibbs oscillations, and how to remove them.</h2>
          <div className="qoc-body">
            <p>
              For ẋ = −2x + u/2 the sinusoidal expansion converges slowly in the control, which oscillates in a way akin
              to the Gibbs phenomenon. Replacing it with <mark className="text-highlight">Legendre polynomials</mark> on [−1, 1] yields a PI error of about
              10<sup>−4</sup> % with only 16 to 20 functions.
            </p>
            <table className="qoc-table compact">
              <caption>Published PI errors for Example 3</caption>
              <thead>
                <tr><th>Basis</th><th>h<sub>w</sub></th><th>N</th><th>PI error</th></tr>
              </thead>
              <tbody>
                <tr><td>Sinusoidal, L<sub>x</sub> = 2</td><td>0.1</td><td>8</td><td>36.7 %</td></tr>
                <tr><td>Sinusoidal, L<sub>x</sub> = 2</td><td>0.1</td><td>16</td><td>7.91 %</td></tr>
                <tr><td>Sinusoidal, L<sub>x</sub> = 2</td><td>0.1</td><td>32</td><td>0.072 %</td></tr>
                <tr><td>Legendre, L<sub>x</sub> = 1</td><td>0.5</td><td>16</td><td>6.9 × 10<sup>−4</sup> %</td></tr>
                <tr><td>Legendre, L<sub>x</sub> = 1</td><td>0.5</td><td>20</td><td>7.4 × 10<sup>−5</sup> %</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <BasisComparison />
      </section>

      <section className="qoc-section tinted">
        <Kicker n="07" label="Nonlinear dynamics" />
        <div className="qoc-grid">
          <h2>A cubic drift, and still a linear wave equation.</h2>
          <div className="qoc-body">
            <p>
              For ẋ = −x³ + u with J = ½x(2)² + ½∫(x² + u²) dt, the drift a(x) = −x³ and the cost V(x) = x²/2 enter
              Ĥ<sub>w</sub> directly; <mark className="text-highlight">nothing in the method is linearised</mark>.
            </p>
            <p>
              The framework extends to several dimensions through product bases. A two-dimensional example with
              100 basis functions reaches a PI of 0.31564 against the correct 0.3154, an error of 0.07 %.
            </p>
          </div>
        </div>
        <NonlinearComparison />
      </section>

      <section className="qoc-section night">
        <Kicker n="08" label="On a quantum computer" />
        <div className="qoc-grid">
          <h2>Eigenstates of a non-Hermitian Hamiltonian, variationally.</h2>
          <div className="qoc-body">
            <p>
              H<sub>w</sub> is in general non-Hermitian: its eigenvalues may be complex, and the conventional VQE does
              not apply. Following Xie et al., we construct the Hermitian operator
            </p>
            <p className="qoc-inline-eq">Â(E) = (Ĥ<sup>†</sup> − Ē)(Ĥ − E),</p>
            <p>
              which <mark className="text-highlight">vanishes exactly on an eigenstate</mark>, and minimise ⟨ψ(θ)|Â(E)|ψ(θ)⟩ over the circuit parameters θ and
              E. We used an ansatz similar to EfficientSU2 with fewer entangling layers, and restricted the spectrum scan
              to eigenvalues whose real part exceeds a fixed negative value.
            </p>
            <p>
              On Example 2 the VQE-based solution gives a PI of 7.9451 against 7.91304, an error of 0.4 %.
            </p>
          </div>
        </div>
        <AnsatzSketch />
      </section>

      <section className="qoc-section">
        <Kicker n="09" label="Results at a glance" />
        <div className="qoc-table-wrap">
          <table className="qoc-table">
            <thead>
              <tr><th>Example</th><th>Dynamics</th><th>Setup</th><th>Our PI</th><th>Reference PI</th><th>Error</th></tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={String(row[0])}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="qoc-footnote">
          Values as published. Examples 1–5 assume access to an ideal eigensolver; Example 6 uses the VQE. The curves on
          this page were recomputed from the paper’s formulation and reproduce these numbers.
        </p>
      </section>

      <section className="qoc-section tinted">
        <Kicker n="10" label="Limits, stated plainly" />
        <div className="qoc-grid">
          <h2>What the method does not yet show.</h2>
          <div className="qoc-body">
            <ul className="qoc-limits">
              <li>Variational algorithms have no clear advantage on today’s noisy hardware, and reading out a full wave function would need many measurements.</li>
              <li>The examples are low-dimensional, where Pontryagin’s principle and pseudo-spectral collocation already work well.</li>
              <li>At fixed h<sub>w</sub>, more basis functions can increase the error; the eigenvalues of H<sub>w</sub> have to be watched.</li>
              <li>Only the state-evolution constraint is treated, not constraints on the trajectory, the control or the terminal state.</li>
            </ul>
            <p>
              A product basis grows as N<sup>d</sup> with the dimension d. That is the curse of dimensionality that
              <mark className="text-highlight">tensor-network methods</mark>, the subject of my current research, are built to tame.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="/#research">See my current research</a>
              <a className="text-action" href={email}><Mail size={18} strokeWidth={1.7} aria-hidden="true" /> Get in touch</a>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <p>© 2026 Hirmay Sandesara · Work with Alok Shukla (Ahmedabad University) and Prakash Vedula (University of Oklahoma)</p>
        <div className="social-links">
          <a href="https://github.com/hirmay" target="_blank" rel="noreferrer" aria-label="GitHub">GitHub</a>
          <a href="https://scholar.google.com/citations?user=NhJzdIsAAAAJ&hl=en" target="_blank" rel="noreferrer" aria-label="Google Scholar">
            <GraduationCap size={20} />
          </a>
          <a href={email} aria-label="Email"><Mail size={19} /></a>
        </div>
      </footer>
    </main>
  );
}

function AnsatzSketch() {
  const wires = [0, 1, 2, 3];
  const y = (q: number) => 40 + q * 44;
  return (
    <figure className="qoc-ansatz">
      <svg viewBox="0 0 690 230" role="img" aria-labelledby="ansatz-title">
        <title id="ansatz-title">A four-qubit ansatz similar to EfficientSU2: rotation layers and a chain of CNOT gates</title>
        {wires.map((q) => (
          <g key={q}>
            <text x={14} y={y(q) + 5}>|0⟩</text>
            <line className="qoc-wire" x1={44} x2={676} y1={y(q)} y2={y(q)} />
          </g>
        ))}
        {[70, 330].map((x0, layer) =>
          wires.map((q) => (
            <g key={`${layer}-${q}`} className="qoc-gate" style={{ animationDelay: `${layer * 1.4 + q * 0.12}s` }}>
              <rect x={x0} y={y(q) - 14} width={46} height={28} rx={2} />
              <text x={x0 + 23} y={y(q) + 5} textAnchor="middle">R<tspan baselineShift="sub" fontSize="9">Y</tspan>(θ)</text>
              <rect x={x0 + 56} y={y(q) - 14} width={46} height={28} rx={2} />
              <text x={x0 + 79} y={y(q) + 5} textAnchor="middle">R<tspan baselineShift="sub" fontSize="9">Z</tspan>(θ)</text>
            </g>
          )),
        )}
        {[0, 1, 2].map((q) => (
          <g key={q} className="qoc-cnot" style={{ animationDelay: `${0.7 + q * 0.2}s` }}>
            <line x1={210 + q * 34} x2={210 + q * 34} y1={y(q)} y2={y(q + 1)} />
            <circle cx={210 + q * 34} cy={y(q)} r={4} className="control" />
            <circle cx={210 + q * 34} cy={y(q + 1)} r={9} className="target" />
            <line x1={201 + q * 34} x2={219 + q * 34} y1={y(q + 1)} y2={y(q + 1)} />
            <line x1={210 + q * 34} x2={210 + q * 34} y1={y(q + 1) - 9} y2={y(q + 1) + 9} />
          </g>
        ))}
        <g className="qoc-measure">
          <rect x={510} y={20} width={158} height={160} rx={2} />
          <text x={589} y={95} textAnchor="middle">⟨Â(E)⟩</text>
          <text x={589} y={115} textAnchor="middle" className="small">→ min over θ, E</text>
        </g>
      </svg>
      <figcaption>
        Schematic of an EfficientSU2-like ansatz: layers of single-qubit rotations around a chain of CNOT gates. The
        paper uses fewer entangling layers than the standard EfficientSU2.
      </figcaption>
    </figure>
  );
}
