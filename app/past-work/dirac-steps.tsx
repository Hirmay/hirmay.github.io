'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

const Sub = ({ children }: { children: ReactNode }) => <tspan baselineShift="sub" fontSize="0.72em">{children}</tspan>;

const steps: { label: string; chip: ReactNode; title: ReactNode; equation: ReactNode; text: ReactNode }[] = [
  {
    label: 'Primary constraint',
    chip: <>p<sub>u</sub> ≈ 0</>,
    title: 'The control has no velocity of its own.',
    equation: <>H<sub>T</sub> = −L + f p<sub>x</sub> + v<sup>1</sup> φ<sub>1</sub>, &nbsp;&nbsp; φ<sub>1</sub> ≡ p<sub>u</sub> ≈ 0</>,
    text: (
      <>
        L(x, u) contains no u̇, so the momentum conjugate to u vanishes identically. Phase space is confined to the
        constraint surface p<sub>u</sub> = 0, which enters the total Hamiltonian with an arbitrary multiplier v<sup>1</sup>.
      </>
    ),
  },
  {
    label: 'Consistency',
    chip: <>θ<sub>u</sub> ≈ 0</>,
    title: <>Preserving φ<sub>1</sub> in time produces a second constraint.</>,
    equation: <>φ̇<sub>1</sub> = {'{'}p<sub>u</sub>, H<sub>T</sub>{'}'} ≈ 0 ⟹ φ<sub>2</sub> ≡ θ<sub>u</sub> ≈ 0, &nbsp;&nbsp; θ = L − f p<sub>x</sub></>,
    text: (
      <>
        Keeping p<sub>u</sub> = 0 for all time requires θ to be stationary in u, the stationarity condition of
        optimal control. For L = m u²/2 + V and f = a + b u, θ is a parabola in u and the constraint picks its vertex,
        u = b p<sub>x</sub>/m. No further constraints appear.
      </>
    ),
  },
  {
    label: 'Second class',
    chip: <>{'{'}·, ·{'}'}*</>,
    title: 'Both constraints are second class: a 2 × 2 matrix suffices.',
    equation: (
      <>
        {'{'}x, u{'}'}* = f<sub>u</sub>/θ<sub>uu</sub>, &nbsp; {'{'}p<sub>x</sub>, u{'}'}* = θ<sub>ux</sub>/θ<sub>uu</sub>, &nbsp; {'{'}x, p<sub>x</sub>{'}'}* = 1
      </>
    ),
    text: (
      <>
        {'{'}φ<sub>1</sub>, φ<sub>2</sub>{'}'} = −θ<sub>uu</sub> ≠ 0, so the constraint matrix M is invertible and the
        Dirac brackets follow from M<sup>−1</sup>. An analogous earlier construction needs a 4 × 4 matrix; following
        Dirac’s programme closely keeps it at 2 × 2.
      </>
    ),
  },
  {
    label: 'Quantize',
    chip: <>Ĥ, û</>,
    title: 'Brackets become commutators, and u becomes an operator.',
    equation: <>[x̂, û] = i h<sub>r</sub> f<sub>u</sub>/θ<sub>uu</sub> &nbsp; ⟹ &nbsp; û = −(i h<sub>r</sub>/m)(b ∂<sub>x</sub> + b′/2)</>,
    text: (
      <>
        Each Dirac bracket becomes a symmetrised commutator with h<sub>r</sub> in the role of ħ. With p̂<sub>x</sub> =
        (h<sub>r</sub>/i) ∂<sub>x</sub>, the relations fix the control operator, and with it the Schrödinger equation
        i h<sub>r</sub> ∂<sub>t</sub>Ψ = ĤΨ.
      </>
    ),
  },
];

function useProgress(duration: number) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start - 250) / duration);
      setP(Math.max(0, t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration]);
  return p;
}

// Step 1: points in the (u, p_u) plane collapse onto the constraint surface p_u = 0.
function ConstraintSurface() {
  const dots = [
    [86, -62], [112, 48], [138, -30], [160, 70], [184, -74], [206, 26], [230, -44], [252, 58], [276, -20], [298, 40], [320, -56],
  ];
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label="Points in the u, p_u plane fall onto the line p_u = 0">
      <rect className="dirac-band dirac-late" x="52" y="113" width="292" height="14" rx="2" />
      <line className="dirac-axis" x1="52" x2="344" y1="120" y2="120" />
      <line className="dirac-axis" x1="62" x2="62" y1="22" y2="206" />
      <text className="dirac-math" x="348" y="124">u</text>
      <text className="dirac-math" x="68" y="28">p<Sub>u</Sub></text>
      {dots.map(([x, dy], i) => (
        <circle key={x} className="dirac-dot" cx={x} cy={120} r={5} style={{ '--dy': `${dy}px`, animationDelay: `${0.25 + i * 0.07}s` } as React.CSSProperties} />
      ))}
      <text className="dirac-note dirac-late" x="200" y="150" textAnchor="middle">constraint surface p<Sub>u</Sub> = 0</text>
      <text className="dirac-small" x="200" y="200" textAnchor="middle">p<Sub>u</Sub> = ∂L/∂u̇ = 0, since L(x, u) has no u̇</text>
    </svg>
  );
}

// Step 2: θ(u) = L − f p_x is a parabola in u; the consistency condition θ_u = 0 picks its vertex.
function StationaryPoint() {
  const p = useProgress(1700);
  const k = 0.0052;
  const vx = 214;
  const vy = 158;
  const y = (x: number) => vy - k * (x - vx) * (x - vx);
  const curve = Array.from({ length: 61 }, (_, i) => {
    const x = 48 + (i * (340 - 48)) / 60;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y(x).toFixed(1)}`;
  }).join(' ');
  const ease = 1 - (1 - p) ** 3;
  const x0 = 64 + (vx - 64) * ease;
  const slope = -2 * k * (x0 - vx);
  const half = 44 / Math.sqrt(1 + slope * slope);
  const done = p >= 1;
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label="A point slides down the parabola theta of u until the tangent is flat at the vertex">
      <line className="dirac-axis" x1="40" x2="348" y1="190" y2="190" />
      <line className="dirac-axis" x1="48" x2="48" y1="20" y2="198" />
      <text className="dirac-math" x="350" y="194">u</text>
      <text className="dirac-math" x="54" y="26">θ(u)</text>
      <path className="dirac-curve" d={curve} />
      <line className={`dirac-tangent${done ? ' flat' : ''}`} x1={x0 - half} x2={x0 + half} y1={y(x0) - slope * half} y2={y(x0) + slope * half} />
      <circle className="dirac-glider" cx={x0} cy={y(x0)} r={6} />
      <line className="dirac-guide" x1={vx} x2={vx} y1={vy + 8} y2={190} style={{ opacity: done ? 1 : 0 }} />
      <text className="dirac-note" x={vx} y={208} textAnchor="middle" style={{ opacity: done ? 1 : 0 }}>u* = b p<Sub>x</Sub>/m</text>
      <text className="dirac-small" x={vx + 12} y={vy + 22} style={{ opacity: done ? 1 : 0 }}>θ<Sub>u</Sub> = 0</text>
      <text className="dirac-small" x="300" y="60" textAnchor="middle">slope θ<Sub>u</Sub> = {slope.toFixed(2)}</text>
    </svg>
  );
}

// Step 3: the 2 × 2 constraint matrix replaces a 4 × 4 construction.
function ConstraintMatrix() {
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label="A faded four by four grid beside the two by two constraint matrix M">
      <g className="dirac-ghost">
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={26 + (i % 4) * 26} y={46 + Math.floor(i / 4) * 26} width="22" height="22" rx="2" />
        ))}
        <text className="dirac-small" x="78" y="170" textAnchor="middle">earlier: 4 × 4</text>
      </g>
      <path className="dirac-arrow" d="M140 98 L176 98 M170 92 L177 98 L170 104" />
      <text className="dirac-math big" x="190" y="106">M =</text>
      <path className="dirac-bracket" d="M236 58 L230 58 L230 140 L236 140 M330 58 L336 58 L336 140 L330 140" />
      {[0, 1, 2, 3].map((i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        const x = 258 + col * 50;
        const yy = 88 + row * 40;
        const diag = row === col;
        return (
          <g key={i} className="dirac-entry" style={{ animationDelay: `${0.5 + i * 0.22}s` }}>
            {!diag && <rect className="dirac-band" x={x - 24} y={yy - 19} width="48" height="31" rx="2" />}
            <text className="dirac-math" x={x} y={yy} textAnchor="middle">
              {diag ? '0' : row === 0 ? <>−θ<Sub>uu</Sub></> : <>θ<Sub>uu</Sub></>}
            </text>
          </g>
        );
      })}
      <text className="dirac-small dirac-late" x="283" y="176" textAnchor="middle">det M = θ<Sub>uu</Sub>² ≠ 0 ⟹ invertible</text>
      <text className="dirac-small dirac-late" x="283" y="198" textAnchor="middle">two constraints, both second class</text>
    </svg>
  );
}

// Step 4: Dirac brackets map onto commutators.
function BracketsToCommutators() {
  const rows: [ReactNode, ReactNode][] = [
    [<>{'{'}x, p<Sub>x</Sub>{'}'}* = 1</>, <>[x̂, p̂<Sub>x</Sub>] = i h<Sub>r</Sub></>],
    [<>{'{'}x, u{'}'}* = f<Sub>u</Sub>/θ<Sub>uu</Sub></>, <>[x̂, û] = i h<Sub>r</Sub> f<Sub>u</Sub>/θ<Sub>uu</Sub></>],
    [<>{'{'}p<Sub>x</Sub>, u{'}'}* = θ<Sub>ux</Sub>/θ<Sub>uu</Sub></>, <>[p̂<Sub>x</Sub>, û] = i h<Sub>r</Sub> θ̃<Sub>ux</Sub>/θ<Sub>uu</Sub></>],
  ];
  return (
    <svg viewBox="0 0 360 220" role="img" aria-label="Three Dirac brackets mapped to commutators, ending with the control operator">
      <text className="dirac-small" x="78" y="22" textAnchor="middle">classical</text>
      <text className="dirac-small" x="276" y="22" textAnchor="middle">quantum</text>
      {rows.map(([left, right], i) => (
        <g key={i} className="dirac-row" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
          <text className="dirac-math" x="78" y={56 + i * 36} textAnchor="middle">{left}</text>
          <path className="dirac-arrow" d={`M160 ${51 + i * 36} L190 ${51 + i * 36} M184 ${46 + i * 36} L191 ${51 + i * 36} L184 ${56 + i * 36}`} />
          <text className="dirac-math" x="276" y={56 + i * 36} textAnchor="middle">{right}</text>
        </g>
      ))}
      <g className="dirac-row" style={{ animationDelay: '1.5s' }}>
        <rect className="dirac-band" x="54" y="160" width="252" height="34" rx="3" />
        <text className="dirac-math" x="180" y="183" textAnchor="middle">û = −(i h<Sub>r</Sub>/m)(b ∂<Sub>x</Sub> + b′/2)</text>
      </g>
    </svg>
  );
}

const figures = [ConstraintSurface, StationaryPoint, ConstraintMatrix, BracketsToCommutators];

export function DiracSteps() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep((s) => {
        if (s >= steps.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = steps[step];
  const Figure = figures[step];

  return (
    <figure className="method-card qoc-dirac">
      <div className="diagram-heading">
        <span>Dirac’s programme, applied to a control problem</span>
        <small>step {step + 1} of {steps.length}</small>
      </div>
      <div className="diagram-toolbar">
        <button
          className="play-update"
          type="button"
          onClick={() => {
            if (playing) return setPlaying(false);
            if (step === steps.length - 1) setStep(0);
            setPlaying(true);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? 'Pause' : step === steps.length - 1 ? 'Replay' : 'Play steps'}
        </button>
        <div className="diagram-steps" role="tablist" aria-label="Constraint steps">
          {steps.map((s, i) => (
            <button
              key={s.label}
              type="button"
              role="tab"
              aria-selected={i === step}
              className={i === step ? 'active' : i < step ? 'done' : ''}
              onClick={() => {
                setPlaying(false);
                setStep(i);
              }}
            >
              <b>0{i + 1}</b> {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="qoc-dirac-body" key={step}>
        <div className="qoc-dirac-copy">
          <div className="qoc-dirac-chain" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.label} className={i <= step ? 'on' : ''}>{s.chip}</span>
            ))}
          </div>
          <h4>{current.title}</h4>
          <p className="qoc-eq">{current.equation}</p>
          <p>{current.text}</p>
        </div>
        <div className="qoc-dirac-figure">
          <Figure />
        </div>
      </div>
    </figure>
  );
}
