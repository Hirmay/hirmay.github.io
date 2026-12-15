// Spectral solution of Example 1 in Sandesara, Shukla & Vedula (2025):
//   minimise J = ½ C x(t_f)² + ½ ∫ u² dt  subject to  ẋ = B u,  x(0) = x₀.
// With A = 0 the Hamiltonian matrix H_w is diagonal in the sinusoidal basis,
// so Ψ(x, t) = Σ cₖ exp(λₖ (t − t_f) / h_w) ψₖ(x) with λₖ = ½ h_w² B² κₖ².

export type Example1Options = { n: number; hw: number; L?: number; B?: number; C?: number; x0?: number; tf?: number; steps?: number };

export type Mode = { kappa: number; kind: 'cos' | 'sin'; coeff: number; lambda: number };

export type Example1Solution = {
  modes: Mode[];
  t: number[];
  x: number[];
  u: number[];
  pi: number;
  piExact: number;
  xExact: number[];
  uExact: number[];
  valid: boolean;
};

const simpson = (f: (x: number) => number, a: number, b: number, n = 2000) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
};

export function buildModes({ n, hw, L = 2, B = 1, C = 1 }: Example1Options): Mode[] {
  const half = n / 2;
  const norm = 1 / Math.sqrt(L);
  const terminal = (x: number) => Math.exp((-C * x * x) / (2 * hw));
  const modes: Mode[] = [];
  for (let k = 1; k <= half; k += 1) {
    const kappa = ((2 * k - 1) * Math.PI) / (2 * L);
    modes.push({ kind: 'cos', kappa, coeff: simpson((x) => norm * Math.cos(kappa * x) * terminal(x), -L, L), lambda: 0.5 * hw * hw * B * B * kappa * kappa });
  }
  for (let k = 1; k <= half; k += 1) {
    const kappa = (k * Math.PI) / L;
    modes.push({ kind: 'sin', kappa, coeff: simpson((x) => norm * Math.sin(kappa * x) * terminal(x), -L, L), lambda: 0.5 * hw * hw * B * B * kappa * kappa });
  }
  return modes;
}

export function psi(modes: Mode[], x: number, t: number, hw: number, L = 2, tf = 1) {
  const norm = 1 / Math.sqrt(L);
  let value = 0;
  let slope = 0;
  for (const m of modes) {
    const g = m.coeff * Math.exp((m.lambda * (t - tf)) / hw) * norm;
    if (m.kind === 'cos') {
      value += g * Math.cos(m.kappa * x);
      slope -= g * m.kappa * Math.sin(m.kappa * x);
    } else {
      value += g * Math.sin(m.kappa * x);
      slope += g * m.kappa * Math.cos(m.kappa * x);
    }
  }
  return { value, slope };
}

export function solveExample1(options: Example1Options): Example1Solution {
  const { hw, L = 2, B = 1, C = 1, x0 = 1, tf = 1, steps = 1000 } = options;
  const modes = buildModes(options);
  let valid = true;
  // Optimal control from the wave function: u* = (b/m) h_w ∂ₓ ln Ψ (R = 1).
  const control = (x: number, t: number) => {
    const { value, slope } = psi(modes, x, t, hw, L, tf);
    if (!(value > 0)) valid = false;
    return (B * hw * slope) / value;
  };
  const dt = tf / steps;
  const t: number[] = [0];
  const x: number[] = [x0];
  const u: number[] = [control(x0, 0)];
  let state = x0;
  for (let i = 0; i < steps; i += 1) {
    const time = i * dt;
    const f = (xx: number, tt: number) => B * control(xx, tt);
    const k1 = f(state, time);
    const k2 = f(state + (dt / 2) * k1, time + dt / 2);
    const k3 = f(state + (dt / 2) * k2, time + dt / 2);
    const k4 = f(state + dt * k3, time + dt);
    state += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t.push(time + dt);
    x.push(state);
    u.push(control(state, time + dt));
  }
  let running = 0;
  for (let i = 0; i < steps; i += 1) running += 0.25 * dt * (u[i] * u[i] + u[i + 1] * u[i + 1]);
  const pi = 0.5 * C * state * state + running;
  // Analytic optimum for A = 0: u* = −B C x₀ / (1 + B² C t_f).
  const uStar = (-B * C * x0) / (1 + B * B * C * tf);
  const xExact = t.map((time) => x0 + B * uStar * time);
  const uExact = t.map(() => uStar);
  const piExact = 0.5 * C * xExact[xExact.length - 1] ** 2 + 0.5 * uStar * uStar * tf;
  return { modes, t, x, u, pi, piExact, xExact, uExact, valid: valid && Number.isFinite(pi) };
}
