"""Write public/thermal-mps.bin and app/mps-data.ts, the thermal state behind the figure of the charge blocks.

    python3 tools/build-mps.py <MPO-Compressed-MP folder> [saved state]

The state is exp(-beta H) at beta = 0.4 for the 19-site Hubbard hexagon (t = 1, U = 8, half filling), computed with
the code of arXiv:2612.23522: one tensor per mode, bond dimension 32, second-order steps of 0.02, cutoff 2^-30, the
settings of benchmarks/large_hexagons. Nothing in that folder is written. The run takes about a minute and can be
kept in [saved state].

The tensors are stored right-canonical, with every bond in its Schmidt basis, sorted inside each charge sector. This
changes the gauge, not the operator, which the end of this script checks on several hundred strings.

thermal-mps.bin, little endian: float32 Schmidt values of bonds 0..37, even sector first; then the tensor blocks as
int16 pairs (real, imaginary) in the order (q_L, p) = 00, 01, 10, 11, each of shape (d_L, 2, d_R), to be multiplied
by the scale of their tensor. The label order inside a block is 1, gg' (p = 0) or g, g' (p = 1).
"""
import json, pickle, sys
from pathlib import Path
import numpy as np

sys.dont_write_bytecode = True
root, site = sys.argv[1], Path(__file__).resolve().parent.parent
saved = Path(sys.argv[2]) if len(sys.argv) > 2 else None
sys.path.insert(0, root)
from benchmarks.large_hexagons.code.study import spec_for, build
from benchmarks.long_range.triangular.code import study as anchor
from mpo_compressed_mp.utils import raw_majorana_to_global_phase

BETA, CAP, N = 0.4, 32, 38
spec = spec_for(2, CAP); model, lattice = build(spec)
prop = anchor.Propagator(spec, model)
if saved and saved.exists():
    prop.state.sites, prop.state.bond_dims = pickle.loads(saved.read_bytes())["states"][BETA]
else:
    for _ in range(round(BETA / spec["step"])): prop.step()
    if saved: saved.write_bytes(pickle.dumps(dict(states={BETA: (prop.state.sites, prop.state.bond_dims)})))
state = prop.state
dims = [[b.get(0, 0), b.get(1, 0)] for b in state.bond_dims]
KEYS = [(0, 0), (0, 1), (1, 0), (1, 1)]            # (q_L, p); then q_R = q_L ^ p
A = [{(l, p): v.copy() for (l, p, r), v in s.items()} for s in state.sites]

def block(k, l, p): return A[k].get((l, p), np.zeros((dims[k][l], 2, dims[k + 1][l ^ p]), complex))

# left to right: isometries, so that the singular values met on the way back are Schmidt values
for k in range(N - 1):
    new, carry, size = {}, {}, [0, 0]
    for q in (0, 1):
        if not dims[k + 1][q]: continue
        B = np.concatenate([block(k, l, l ^ q).reshape(2 * dims[k][l], dims[k + 1][q]) for l in (0, 1)])
        Q, carry[q] = np.linalg.qr(B); size[q], cut = Q.shape[1], 2 * dims[k][0]
        new[0, q], new[1, 1 ^ q] = Q[:cut].reshape(dims[k][0], 2, size[q]), Q[cut:].reshape(dims[k][1], 2, size[q])
    A[k], A[k + 1] = new, {(l, p): np.tensordot(carry[l], v, 1) for (l, p), v in A[k + 1].items()}
    dims[k + 1] = size

# right to left: Schmidt bases and right-canonical tensors
schmidt = [None] * N
for k in range(N - 1, -1, -1):
    new, left, size = {}, {}, [0, 0]
    schmidt[k] = [np.zeros(0), np.zeros(0)]
    for q in (0, 1):
        if not dims[k][q]: continue
        B = np.concatenate([block(k, q, p).reshape(dims[k][q], 2 * dims[k + 1][q ^ p]) for p in (0, 1)], 1)
        U, s, V = np.linalg.svd(B, full_matrices=False); w = 2 * dims[k + 1][q]
        left[q], schmidt[k][q], size[q] = U * s, s, len(s)
        new[q, 0], new[q, 1] = V[:, :w].reshape(len(s), 2, dims[k + 1][q]), V[:, w:].reshape(len(s), 2, dims[k + 1][q ^ 1])
    A[k], dims[k] = new, size
    if k: A[k - 1] = {(l, p): v @ left[l ^ p] for (l, p), v in A[k - 1].items()}
norm = schmidt[0][0][0]

scales, parts, stored = [], [(np.concatenate([np.concatenate(s) for s in schmidt]) / norm).astype("<f4")], 0
for k in range(N):
    top = max(max(abs(v.real).max(), abs(v.imag).max()) for v in A[k].values() if v.size)
    scales.append(float(f"{top / 32767:.9g}"))
    for key in KEYS:
        v = block(k, *key); stored += v.size
        parts.append(np.round(np.stack([v.real, v.imag], -1) / scales[-1]).astype("<i2"))
(site / "public/thermal-mps.bin").write_bytes(b"".join(p.tobytes() for p in parts))

# read the file back as the browser does, and compare with the code of the paper
raw = (site / "public/thermal-mps.bin").read_bytes(); at = 4 * sum(sum(d) for d in dims[:N]); T = []
for k in range(N):
    t = {}
    for l, p in KEYS:
        shape = (dims[k][l], 2, dims[k + 1][l ^ p], 2); n = int(np.prod(shape))
        v = np.frombuffer(raw, "<i2", n, at).reshape(shape) * scales[k]; t[l, p] = v[..., 0] + 1j * v[..., 1]; at += 2 * n
    T.append(t)
assert at == len(raw)
def read(mask):
    v, q = np.ones(1, complex), 0
    for k in range(N):
        s = mask >> 2 * k & 3; p = int(s in (1, 2)); v = v @ T[k][q, p][:, int(s > 1), :]; q ^= p
    return (-1j if mask.bit_count() % 4 == 2 else 1) * v[0] if q == 0 else 0j       # Hermitian strings, even length
rng = np.random.default_rng(0)
some = [sum(1 << int(b) for b in rng.choice(2 * N, 2 * int(rng.integers(1, 6)), replace=False)) for _ in range(300)]
for m in some: assert abs(raw_majorana_to_global_phase(m) - (-1j if m.bit_count() % 4 == 2 else 1)) < 1e-12
c0, C0 = read(0), state.coefficient_global(0)
check = [m for m, _ in model.terms()] + some
off = max(abs(read(m) / c0 - state.coefficient_global(m) / C0) for m in check)
energy = sum(h * (read(m) / c0).real for m, h in model.terms()) / 19
theirs = sum(h * (state.coefficient_global(m) / C0).real for m, h in model.terms()) / 19
print("largest difference over", len(check), "strings:", off, "| energy per site", energy, theirs, "| stored", stored, state.stored_entries, "| bytes", len(raw))
assert off < 1e-4 and abs(energy - theirs) < 2e-5 and stored == state.stored_entries       # what 16-bit rounding costs
nlce = json.loads((Path(root) / "benchmarks/long_range/triangular/figures/fig5_julia_v1/summary.json").read_text())["nlce_energy_per_site"]["0.4"]
dense = sum(4 * sum(dims[k]) * sum(dims[k + 1]) for k in range(N))
tests = {str(m): round(float((read(m) / c0).real), 6) for m in [1 << 20 | 1 << 41, 1 << 32 | 1 << 37, 15 << 36, 1 << 20 | 1 << 22 | 1 << 41 | 1 << 43] + [model.terms()[i][0] ^ model.terms()[j][0] for i, j in rng.integers(0, len(model.terms()), (12, 2))]}
data = dict(dims=dims, scales=scales, stored=stored, dense=dense, terms=len(model.terms()), energy=round(energy, 5), reference=round(nlce, 5), edges=[[i, j] for i, j, _ in lattice.edges], tests=tests)
(site / "app/mps-data.ts").write_text(f"""// Layout of public/thermal-mps.bin: exp(-beta H) of the 19-site Hubbard hexagon at beta = 0.4 and bond dimension 32,
// computed with the code of arXiv:2612.23522. Written by tools/build-mps.py; do not edit by hand.
// dims: sizes of the even and odd sector on every bond. stored, dense: complex numbers kept with and without charge blocks.
// energy: per site, from all {len(model.terms())} strings of H. reference: the NLCE value. tests: coefficients to compare a reader with.
export const mps: {{ dims: number[][]; scales: number[]; stored: number; dense: number; terms: number; energy: number; reference: number; edges: number[][]; tests: Record<string, number> }} = {json.dumps(data, separators=(",", ":"))};
""")
print("stored", stored, "dense", dense); print("dims", dims); print("odd share of the squared norm", [round(float((s[1] ** 2).sum() / norm ** 2), 3) for s in schmidt]); print(tests)
