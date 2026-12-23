import { mps } from './mps-data';

// Reads public/thermal-mps.bin, a block-sparse matrix product state, and contracts single coefficients of it.
// Tensor k has the blocks (q_L, p) = 00, 01, 10, 11 of shape (d_L[q_L], 2, d_R[q_L ⊕ p]); every other entry is zero.
// Labels: 0 is 1, 1 and 2 are the Majoranas γ₂ₖ and γ₂ₖ₊₁, 3 is their product.
export const N = mps.dims.length - 1;
export const parity = (label: number) => (label === 1 || label === 2 ? 1 : 0);
const slot = (label: number) => (label > 1 ? 1 : 0);

export type State = { schmidt: Float32Array[][]; blocks: { at: number; l: number; r: number }[][]; data: Int16Array };

export function parse(buffer: ArrayBuffer): State {
  const schmidt: Float32Array[][] = [];
  let byte = 0;
  for (let k = 0; k < N; k++) {
    schmidt.push(mps.dims[k].map((d) => {
      const part = new Float32Array(buffer, byte, d);
      byte += 4 * d;
      return part;
    }));
  }
  const data = new Int16Array(buffer, byte);
  const blocks: State['blocks'] = [];
  let at = 0;
  for (let k = 0; k < N; k++) {
    blocks.push([0, 1, 2, 3].map((key) => {
      const l = mps.dims[k][key >> 1];
      const r = mps.dims[k + 1][(key >> 1) ^ (key & 1)];
      const block = { at, l, r };
      at += 4 * l * r;
      return block;
    }));
  }
  if (at !== data.length) throw new Error('thermal-mps.bin does not match its layout');
  return { schmidt, blocks, data };
}

/** Charge on every bond: the parity of all labels to its left. */
export function charges(labels: number[]) {
  const q = [0];
  labels.forEach((s, k) => q.push(q[k] ^ parity(s)));
  return q;
}

/** Row a, label, column b of one block, as an offset into the data. */
export const entry = (block: { at: number; r: number }, a: number, label: number, b: number) => block.at + 2 * ((2 * a + slot(label)) * block.r + b);

/** One raw coefficient: a vector passes from left to right and touches one block of every tensor. */
function contract(state: State, labels: number[]) {
  const q = charges(labels);
  if (q[N]) return [0, 0];
  let re = new Float64Array([1]);
  let im = new Float64Array([0]);
  for (let k = 0; k < N; k++) {
    const block = state.blocks[k][2 * q[k] + parity(labels[k])];
    const nre = new Float64Array(block.r);
    const nim = new Float64Array(block.r);
    for (let a = 0; a < block.l; a++) {
      let i = entry(block, a, labels[k], 0);
      for (let b = 0; b < block.r; b++, i += 2) {
        const x = state.data[i] * mps.scales[k];
        const y = state.data[i + 1] * mps.scales[k];
        nre[b] += re[a] * x - im[a] * y;
        nim[b] += re[a] * y + im[a] * x;
      }
    }
    re = nre;
    im = nim;
  }
  return [re[0], im[0]];
}

export const weight = (labels: number[]) => labels.reduce((w, s) => w + (s === 3 ? 2 : s ? 1 : 0), 0);

/** ⟨M⟩ = c_M / c_1 for the Hermitian string M: the raw string, times i if it has 2, 6, 10 … Majoranas. */
export function expectation(state: State, labels: number[]) {
  const [x, y] = contract(state, labels);
  const [nx, ny] = contract(state, labels.map(() => 0));
  const [a, b] = weight(labels) % 4 === 2 ? [y, -x] : [x, y];
  return (a * nx + b * ny) / (nx * nx + ny * ny);
}

/** Energy per site from every string of H = −t Σ (c†c + h.c.) + U Σ (n↑ − ½)(n↓ − ½), with t = 1 and U = 8. */
export function energy(state: State) {
  const one = (entries: [number, number][]) => {
    const labels = Array<number>(N).fill(0);
    entries.forEach(([k, s]) => (labels[k] = s));
    return expectation(state, labels);
  };
  let sum = 0;
  for (const [i, j] of mps.edges) for (const s of [0, 1]) sum += (one([[2 * i + s, 2], [2 * j + s, 1]]) - one([[2 * i + s, 1], [2 * j + s, 2]])) / 2;
  for (let j = 0; j < N / 2; j++) sum -= 2 * one([[2 * j, 3], [2 * j + 1, 3]]);
  return sum / (N / 2);
}
