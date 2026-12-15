'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const steps = [
  {
    label: 'Primary constraint',
    title: 'The control has no velocity of its own.',
    equation: (
      <>H<sub>T</sub> = −L + f p<sub>x</sub> + v<sup>1</sup> φ<sub>1</sub>, &nbsp;&nbsp; φ<sub>1</sub> ≡ p<sub>u</sub> ≈ 0</>
    ),
    text: 'The Legendre transform of L(x, u) with ẋ = f(x, u) leaves the momentum conjugate to u identically zero. It enters the total Hamiltonian with an arbitrary multiplier v¹.',
  },
  {
    label: 'Consistency',
    title: 'Preserving φ₁ in time produces a second constraint.',
    equation: (
      <>φ̇<sub>1</sub> ≈ 0 ⟹ φ<sub>2</sub> ≡ θ<sub>u</sub> ≈ 0, &nbsp;&nbsp; θ = L − f p<sub>x</sub></>
    ),
    text: 'The consistency condition {p_u, H_T} ≈ 0 is the stationarity condition of optimal control. No further constraints appear, and v¹, v² are fixed by θ_uu ≠ 0.',
  },
  {
    label: 'Second class',
    title: 'Both constraints are second class: a 2 × 2 matrix suffices.',
    equation: (
      <>M = [ 0 &nbsp; −θ<sub>uu</sub> ; θ<sub>uu</sub> &nbsp; 0 ], &nbsp;&nbsp; {'{'}x, u{'}'}* = f<sub>u</sub>/θ<sub>uu</sub>, &nbsp; {'{'}p<sub>x</sub>, u{'}'}* = θ<sub>ux</sub>/θ<sub>uu</sub></>
    ),
    text: 'The Dirac brackets follow from the inverse of M. An analogous earlier construction needs a 4 × 4 matrix; following Dirac’s programme closely keeps it at 2 × 2.',
  },
  {
    label: 'Quantize',
    title: 'Brackets become commutators, and u becomes an operator.',
    equation: (
      <>[x̂, û] = i h<sub>r</sub> f<sub>u</sub>/θ<sub>uu</sub> &nbsp; ⟹ &nbsp; û = −(i h<sub>r</sub>/m)(b ∂<sub>x</sub> + b′/2)</>
    ),
    text: 'For L = m u²/2 + V(x) and ẋ = a(x) + b(x) u, the symmetrised commutator relations fix the control operator, and with it a Schrödinger equation i h_r ∂ₜΨ = ĤΨ.',
  },
];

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
    }, 3200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const current = steps[step];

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
        <div className="qoc-dirac-chain" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.label} className={i <= step ? 'on' : ''}>
              {['p_u ≈ 0', 'θ_u ≈ 0', '{·,·}*', 'Ĥ, û'][i]}
            </span>
          ))}
        </div>
        <h4>{current.title}</h4>
        <p className="qoc-eq">{current.equation}</p>
        <p>{current.text}</p>
      </div>
    </figure>
  );
}
