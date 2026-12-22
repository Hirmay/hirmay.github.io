// Writes the data modules of this site from the data files of ../site-v2, and checks them.
//   node tools/build-data.mjs
// site-v2/tools/build_thermal.py documents how the thermal data was taken from the saved results of arXiv:2612.23522.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url), v2 = new URL('../site-v2/assets/js/', root), window = {};
for (const f of ['data-thermal.js', 'data-control.js']) new Function('window', readFileSync(new URL(f, v2), 'utf8'))(window);
const { nlce, julia, mps, matched, sizes } = window.THERMAL;
const run = (r) => ({ done: r.done, p: r.p.map(([b, e, n, gib]) => [b, e, n, gib]) });
const each = (o) => Object.fromEntries(Object.entries(o).map(([k, r]) => [k, run(r)]));
for (const m of matched) {
  const at = (r) => r.p.find((p) => p[0] === m.b), d = at(julia[m.cut]), c = at(mps[m.chi]);
  const f = Math.abs(d[1] - nlce[m.b]) / Math.abs(c[1] - nlce[m.b]);
  if (c[2] > d[2] || Math.abs(f - m.f) > 0.06 * m.f) throw new Error(`matched pair does not check out: ${JSON.stringify(m)} ${f}`);
  console.log(`beta ${m.b}: 2^-${m.cut} with ${d[2]} strings, chi ${m.chi} with ${c[2]} numbers, ratio ${f.toFixed(1)}`);
}
writeFileSync(new URL('app/thermal-data.ts', root), `// Saved results behind the 19-site thermal comparison of arXiv:2612.23522. Written by tools/build-data.mjs; do not edit by hand.
// Run points: [beta, energy per site, stored numbers, peak process memory in GiB].
// julia: our runs of MajoranaPropagation.jl, the library Rudolph et al. used, with their gates and thresholds.
export type Run = { done: boolean; p: number[][] };
export const thermal: { nlce: Record<string, number>; julia: Record<string, Run>; mps: Record<string, Run>; matched: { b: number; cut: number; chi: number; f: number }[] } = ${JSON.stringify({ nlce, julia: each(julia), mps: each(mps), matched })};
// Thermal runs at bond dimension 32 on larger hexagons: peak process memory in GiB, stored state in MiB, relative energy error by beta.
export const sizes: { n: number; peak: number; mib: number; err: Record<string, number> }[] = ${JSON.stringify(sizes.map(({ n, peak, mib, err }) => ({ n, peak, mib, err })))};
`);
// Example 3 of the control paper: dx/dt = -2x + u/2, x(0) = 1. The state follows from the control by RK4.
const C = window.CONTROL, h = C.t[1] - C.t[0];
const state = (u) => { const x = [1]; for (let i = 0; i + 1 < u.length; i++) { const f = (y, v) => -2 * y + v / 2, m = (u[i] + u[i + 1]) / 2, y = x[i], a = f(y, u[i]), b = f(y + h * a / 2, m), c = f(y + h * b / 2, m), d = f(y + h * c, u[i + 1]); x.push(y + h * (a + 2 * b + 2 * c + d) / 6); } return x.map((v) => +v.toFixed(4)); };
const old = new Function(readFileSync(new URL('app/past-work/data.ts', root), 'utf8').replace(/export const (\w+)[^=]*=/g, 'var $1 =').replace(/ as const/g, '') + '; return qocData;')();
const worst = Math.max(...state(C.s16.u).map((v, i) => Math.abs(v - old.ex3.sin8.x[i])), ...state(C.exact).map((v, i) => Math.abs(v - old.ex3.analytic.x[i])));
console.log('largest state difference from the curves already on the site:', worst.toFixed(5)); if (worst > 2e-3) throw new Error('states differ');
const cost = (u, x) => { let s = 0; for (let i = 0; i + 1 < u.length; i++) s += h * (u[i] ** 2 + u[i + 1] ** 2) / 4; return 5 * x.at(-1) ** 2 + s; };
for (const k of ['s8', 's16', 's32', 'l20']) { const x = state(C[k].u); console.log(k, 'cost', cost(C[k].u, x).toFixed(5), 'best', C.best, 'error', (100 * (cost(C[k].u, x) / C.best - 1)).toFixed(3), '% published', C[k].err); }
writeFileSync(new URL('app/past-work/basis-data.ts', root), `// Example 3 for the basis sizes of the published table. Written by tools/build-data.mjs; err is the published error in per cent.
export const basisData = ${JSON.stringify({ t: C.t, best: C.best, exact: { u: C.exact, x: state(C.exact) }, runs: Object.fromEntries(['s8', 's16', 's32', 'l20'].map((k) => [k, { err: C[k].err, u: C[k].u, x: state(C[k].u) }])) })};
`);
