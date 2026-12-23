// Runs the page's reader on public/thermal-mps.bin and compares it with the values saved by build-mps.py.
//   node tools/check-mps.mjs        (Node 22.18 or later, which reads TypeScript)
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
const root = new URL('..', import.meta.url), copy = new URL('app/.reader-check.ts', root);
writeFileSync(copy, readFileSync(new URL('app/mps-reader.ts', root), 'utf8').replace("'./mps-data'", "'./mps-data.ts'"));
const { mps } = await import(new URL('app/mps-data.ts', root)), { parse, expectation, energy, N } = await import(copy).finally(() => rmSync(copy));
const file = readFileSync(new URL('public/thermal-mps.bin', root)), state = parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
let worst = 0;
for (const [mask, value] of Object.entries(mps.tests)) {
  const labels = Array.from({ length: N }, (_, k) => Number((BigInt(mask) >> BigInt(2 * k)) & 3n));
  worst = Math.max(worst, Math.abs(expectation(state, labels) - value));
}
const start = performance.now(), e = energy(state);
console.log(`${Object.keys(mps.tests).length} strings, largest difference ${worst.toExponential(1)}; energy ${e.toFixed(5)}, saved ${mps.energy}, in ${(performance.now() - start).toFixed(0)} ms`);
if (worst > 2e-6 || Math.abs(e - mps.energy) > 1.1e-5) process.exit(1);
