// _zk.js — Crypto Path shared engine, part 3: zero-knowledge, scaling and post-quantum math (pure JS, zero dependencies, synchronous).
// Everything computes FOR REAL (on small teaching fields and on the real ones) and is checked by tools/test_zk.mjs
// (run: node tools/test_zk.mjs). API reference with worked numbers: _research/api-zk.md.
//
//  • finite fields: F_97, BN254 r, Goldilocks, BabyBear, M31; sqrt, roots of unity   • small elliptic curves you can draw, dlog brute force
//  • polynomials: Horner, division, Lagrange, vanishing polys, LaTeX, Schwartz–Zippel  • R1CS → QAP (x³ + x + 5 = 35), PLONK gates, tiny compiler
//  • Merkle commitments to evaluations, FRI folding + queries, sum-check, Fiat–Shamir  • Reed–Solomon erasure coding, data-availability sampling
//  • privacy toys: Zcash-style notes + nullifiers, Tornado-style mixer                 • hash-based signatures: Lamport, WOTS; Grover / Shor
//
// Conventions: field elements are BigInt in 0..p−1 (inputs may be numbers or BigInt of any sign; F.norm reduces them). A polynomial is
// a coefficient array low → high ([5, 2, 3] = 3x² + 2x + 5); the zero polynomial is []. Small-curve coordinates are plain numbers so
// they plot directly; the point at infinity is the string "∞". Hashes shown to people are 0x-hex. Randomness always comes from rng(seed)
// of _eth.js, so every demo is reproducible. Each toy says next to it what production systems do differently.
import { sha256, keccak256, hex, unhex, utf8, concat, bigToBytes, bytesToBig, mod, modInv, modPow, merkleBuild, merkleProofFor, merkleVerify, rng, u32be, equalBytes } from "./_eth.js";
export { rng };                                            // re-exported so demos can import everything from one file

const DEFAULT_RNG = rng(20260927);                          // used when a caller passes no rng (still deterministic per page load)
const toBig = (x) => (typeof x === "bigint" ? x : BigInt(x));
const hex0x = (b) => "0x" + hex(b);

/* ============================== A. finite fields ============================== */
export const P97 = 97n;                                     // teaching prime: small enough to draw, big enough to be interesting
export const BN254_R = 21888242871839275222246405745257275088548364400416034343698204186575808495617n; // BN254 scalar field (Ethereum's SNARK precompiles)
export const GOLDILOCKS = (1n << 64n) - (1n << 32n) + 1n;  // 2^64 − 2^32 + 1 (Plonky2 and several STARK VMs)
export const BABYBEAR = (1n << 31n) - (1n << 27n) + 1n;    // 2^31 − 2^27 + 1 (RISC Zero, Plonky3)
export const M31 = (1n << 31n) - 1n;                       // Mersenne-31, 2^31 − 1 (Circle STARKs / Stwo)
// Multiplicative generators (primitive roots) used by rootOfUnity; the tests prove each has order p − 1.
export const GENERATORS = new Map([[P97, 5n], [BN254_R, 5n], [GOLDILOCKS, 7n], [BABYBEAR, 31n], [M31, 7n]]);
const FIELD_NAMES = new Map([[P97, "F_97"], [BN254_R, "BN254 r"], [GOLDILOCKS, "Goldilocks"], [BABYBEAR, "BabyBear"], [M31, "M31"]]);
// p − 1 for BN254 r is too big for trial division, so its (standard) factorisation is listed here; the tests re-multiply and re-check it.
const KNOWN_FACTORS = new Map([[BN254_R - 1n, [[2n, 28], [3n, 2], [13n, 1], [29n, 1], [983n, 1], [11003n, 1], [237073n, 1], [405928799n, 1], [1670836401704629n, 1], [13818364434197438864469338081n, 1]]]]);

const MR_BASES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
// Miller–Rabin with the first 12 primes as bases (deterministic below 3.3·10^24, overwhelmingly reliable above)
export function isProbablePrime(n) {
  n = toBig(n);
  if (n < 2n) return false;
  for (const q of MR_BASES) { if (n === q) return true; if (n % q === 0n) return false; }
  let d = n - 1n, s = 0;
  while (!(d & 1n)) { d >>= 1n; s++; }
  outer: for (const a of MR_BASES) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < s; i++) { x = (x * x) % n; if (x === n - 1n) continue outer; }
    return false;
  }
  return true;
}
// n → [[prime, exponent], …] by trial division up to 2^20 (plus the BN254 table); throws if a big composite is left over
export function factorize(n) {
  n = toBig(n);
  if (KNOWN_FACTORS.has(n)) return KNOWN_FACTORS.get(n).map(([q, e]) => [q, e]);
  const out = [];
  for (let q = 2n; q * q <= n && q < 1048576n; q += q === 2n ? 1n : 2n) {
    let e = 0; while (n % q === 0n) { n /= q; e++; }
    if (e) out.push([q, e]);
  }
  if (n > 1n) { if (!isProbablePrime(n)) throw new Error(`cannot factor ${n} with trial division`); out.push([n, 1]); }
  return out;
}

const NONRESIDUE = new Map();
function tonelliShanks(a, p) { // a square root of a mod p, or null if a is not a square
  if (a === 0n || p === 2n) return a;
  if (modPow(a, (p - 1n) / 2n, p) !== 1n) return null;          // Euler's criterion: a^((p−1)/2) = 1 iff a is a square
  let q = p - 1n, s = 0n;
  while (!(q & 1n)) { q >>= 1n; s++; }                             // p − 1 = q · 2^s with q odd
  if (!NONRESIDUE.has(p)) { let z = 2n; while (modPow(z, (p - 1n) / 2n, p) !== p - 1n) z++; NONRESIDUE.set(p, z); }
  let m = s, c = modPow(NONRESIDUE.get(p), q, p), t = modPow(a, q, p), r = modPow(a, (q + 1n) / 2n, p);
  while (t !== 1n) {                                               // invariant: r² = a·t, t has order 2^i < 2^m
    let i = 0n, t2 = t;
    while (t2 !== 1n) { t2 = (t2 * t2) % p; i++; }
    const b = modPow(c, 1n << (m - i - 1n), p);
    m = i; c = (b * b) % p; t = (t * c) % p; r = (r * b) % p;
  }
  return r <= p - r ? r : p - r;                                   // the smaller root; the other one is p − r
}

// Field(p) → an object of operations on F_p; every result is a BigInt in 0..p−1
export function Field(p) {
  p = toBig(p);
  const norm = (a) => { const r = toBig(a) % p; return r < 0n ? r + p : r; };
  const F = {
    p, bits: p.toString(2).length, name: FIELD_NAMES.get(p) ?? `F_${p}`, generator: GENERATORS.get(p) ?? null,
    norm,
    add: (a, b) => norm(toBig(a) + toBig(b)),
    sub: (a, b) => norm(toBig(a) - toBig(b)),
    mul: (a, b) => norm(toBig(a) * toBig(b)),
    neg: (a) => norm(-toBig(a)),
    inv: (a) => { const x = norm(a); if (x === 0n) throw new Error("0 has no inverse"); return modInv(x, p); },
    div: (a, b) => F.mul(a, F.inv(b)),
    pow: (a, e) => { e = toBig(e); return e < 0n ? modPow(F.inv(a), -e, p) : modPow(norm(a), e, p); },
    sqrt: (a) => tonelliShanks(norm(a), p),                        // Tonelli–Shanks; returns the smaller root or null
    legendre: (a) => { const x = norm(a); return x === 0n ? 0 : modPow(x, (p - 1n) / 2n, p) === 1n ? 1 : -1; },
    eq: (a, b) => norm(a) === norm(b),
    signed: (a) => { const x = norm(a); return x > p / 2n ? x - p : x; },   // show 96 in F_97 as −1
    rand: (r = DEFAULT_RNG) => { let v = 0n; for (let i = 0; i < Math.ceil(F.bits / 32) + 2; i++) v = (v << 32n) | BigInt(Math.floor(r() * 4294967296)); return v % p; }, // 64 spare bits ⇒ no visible bias
    toString: () => (FIELD_NAMES.get(p) ? `${FIELD_NAMES.get(p)} (p = ${p})` : `F_${p}`),
  };
  return F;
}
export const F97 = Field(P97);                              // the teaching field (everything small enough to print)
export const Fbn = Field(BN254_R);                          // the field Groth16/PLONK proofs on Ethereum live in
export const Fgl = Field(GOLDILOCKS), Fbb = Field(BABYBEAR), Fm31 = Field(M31); // STARK-friendly fields
export const FIELDS = { F97, Fbn, Fgl, Fbb, Fm31 };         // all five, for demo pickers

// largest s with 2^s | p − 1 (how big a power-of-two FFT domain the field has: BN254 28, Goldilocks 32, BabyBear 27, M31 only 1)
export function twoAdicity(F) { let q = F.p - 1n, s = 0; while (!(q & 1n)) { q >>= 1n; s++; } return s; }
// smallest k > 0 with a^k = 1 (divides p − 1)
export function multiplicativeOrder(F, a) {
  a = F.norm(a);
  if (a === 0n) throw new Error("0 has no multiplicative order");
  let n = F.p - 1n;
  for (const [q, e] of factorize(F.p - 1n)) for (let i = 0; i < e && F.pow(a, n / q) === 1n; i++) n /= q;
  return n;
}
const hasExactOrder = (F, w, n) => F.pow(w, n) === 1n && factorize(n).every(([q]) => F.pow(w, n / q) !== 1n);
// a primitive n-th root of unity ω = g^((p−1)/n), g = GENERATORS (97: 5, BN254 r: 5, Goldilocks: 7, BabyBear: 31, M31: 7)
export function rootOfUnity(F, n) {
  n = toBig(n);
  if (n < 1n || (F.p - 1n) % n) throw new Error(`no primitive ${n}-th root of unity in ${F.name}: n must divide p − 1 = ${F.p - 1n}`);
  const candidates = F.generator ? [F.generator] : [];
  for (let g = 2n; g < 500n; g++) candidates.push(g);
  for (const g of candidates) { const w = F.pow(g, (F.p - 1n) / n); if (hasExactOrder(F, w, n)) return w; }
  throw new Error("no root of unity found");
}
// the domain {1, ω, ω², …, ω^(n−1)} used by FFTs, FRI and KZG
export function rootsOfUnityDomain(F, n) { const w = rootOfUnity(F, n), out = [1n]; for (let i = 1; i < Number(n); i++) out.push(F.mul(out[i - 1], w)); return out; }

/* ============================== B. small elliptic curves (for pictures) ============================== */
const modN = (x, p) => ((x % p) + p) % p;
function invSmall(x, p) { // extended Euclid on plain numbers
  let r0 = p, r1 = modN(x, p), t0 = 0, t1 = 1;
  if (r1 === 0) throw new Error("no inverse of 0");
  while (r1 !== 0) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1]; }
  return modN(t0, p);
}
const INF = "∞";

// smallCurve({p, a, b}) → the curve y² = x³ + ax + b over F_p with every point listed (plain numbers, p < 2^20).
// Cost: building is O(p) (p = 5000 → ~5 ms); generator() is instant for cyclic groups, up to ~0.1 s at p ≈ 5000 when not cyclic.
export function smallCurve({ p = 97, a = 0, b = 7 } = {}) {
  p = Number(p); a = modN(Number(a), p); b = modN(Number(b), p);
  if (!(p > 2 && p < 1 << 20)) throw new Error("smallCurve needs 2 < p < 2^20");
  const md = (x) => modN(x, p), cube = (x) => md(md(x * x) * x);
  if (md(4 * cube(a) + 27 * md(b * b)) === 0) throw new Error("singular curve: 4a³ + 27b² = 0 (mod p)");
  const isInf = (P) => P === INF || P == null;
  const norm = (P) => (isInf(P) ? INF : { x: md(Number(P.x)), y: md(Number(P.y)) });
  const eqP = (P, Q) => (isInf(P) || isInf(Q) ? isInf(P) && isInf(Q) : P.x === Q.x && P.y === Q.y);
  const isOn = (P) => { if (isInf(P)) return true; const { x, y } = norm(P); return md(y * y) === md(cube(x) + md(a * x) + b); };
  const neg = (P) => (isInf(P) ? INF : { x: md(Number(P.x)), y: md(-Number(P.y)) });
  function addSteps(P, Q) { // P + Q with every intermediate value, for step-by-step demos
    P = norm(P); Q = norm(Q);
    const mk = (kind, R, extra = {}) => ({ kind, P, Q, ...extra, R, steps: extra.steps || [`${kind}: result ${isInf(R) ? INF : `(${R.x}, ${R.y})`}`] });
    if (isInf(P)) return mk("∞ + Q = Q", Q);
    if (isInf(Q)) return mk("P + ∞ = P", P);
    if (P.x === Q.x && md(P.y + Q.y) === 0) return mk("P + (−P) = ∞ (vertical line)", INF);
    const dbl = P.x === Q.x;                                       // same x and not opposite ⇒ same point
    const num = dbl ? md(3 * md(P.x * P.x) + a) : md(Q.y - P.y), den = dbl ? md(2 * P.y) : md(Q.x - P.x);
    const denInv = invSmall(den, p), lambda = md(num * denInv);
    const x3 = md(md(lambda * lambda) - P.x - Q.x), y3 = md(md(lambda * md(P.x - x3)) - P.y);
    const steps = [
      dbl ? `λ = (3x₁² + a)/(2y₁) = (3·${P.x}² + ${a})/(2·${P.y}) = ${num}/${den} = ${num}·${denInv} = ${lambda}  (mod ${p})`
          : `λ = (y₂ − y₁)/(x₂ − x₁) = (${Q.y} − ${P.y})/(${Q.x} − ${P.x}) = ${num}/${den} = ${num}·${denInv} = ${lambda}  (mod ${p})`,
      `x₃ = λ² − x₁ − x₂ = ${lambda}² − ${P.x} − ${Q.x} = ${x3}  (mod ${p})`,
      `y₃ = λ(x₁ − x₃) − y₁ = ${lambda}·(${P.x} − ${x3}) − ${P.y} = ${y3}  (mod ${p})`,
    ];
    return mk(dbl ? "doubling (tangent line)" : "addition (chord)", { x: x3, y: y3 }, { num, den, denInv, lambda, x3, y3, steps });
  }
  const add = (P, Q) => addSteps(P, Q).R;
  function mul(k, P) { // double-and-add; k may be negative or BigInt
    k = toBig(k); P = norm(P);
    if (k < 0n) { k = -k; P = neg(P); }
    let R = INF;
    for (; k > 0n; k >>= 1n) { if (k & 1n) R = add(R, P); P = add(P, P); }
    return R;
  }
  let divisors = null;                                              // divisors of #E, ascending (Lagrange: every order is one of them)
  const order = (P) => { // smallest n with n·P = ∞
    if (!isOn(P)) throw new Error("point not on the curve");
    divisors ??= Array.from({ length: points.length }, (_, i) => i + 1).filter((d) => points.length % d === 0);
    return divisors.find((d) => isInf(mul(d, P)));
  };
  const roots = Array.from({ length: p }, () => []);
  for (let y = 0; y < p; y++) roots[md(y * y)].push(y);
  const points = [];
  for (let x = 0; x < p; x++) for (const y of roots[md(cube(x) + md(a * x) + b)]) points.push({ x, y });
  points.push(INF);
  let gen = null;
  const C = {
    p, a, b, INF, points, count: points.length, isOn, isInf, eq: eqP, neg, add, double: (P) => add(P, P), mul, order, addSteps,
    equation: `y² = x³${a ? ` + ${a}x` : ""}${b ? ` + ${b}` : ""} over F_${p}`,
    hasse: { low: p + 1 - 2 * Math.sqrt(p), high: p + 1 + 2 * Math.sqrt(p) },
    generator() { // first point (by x, then y) of the largest order; {G, order, cyclic}
      if (!gen) for (const P of points) {
        if (isInf(P)) continue;
        const o = order(P);
        if (!gen || o > gen.order) gen = { G: P, order: o, cyclic: o === points.length };
        if (gen.cyclic) break;
      }
      return gen;
    },
    multiples(P) { const out = [norm(P)]; while (!isInf(out[out.length - 1])) out.push(add(out[out.length - 1], P)); return out; }, // [P, 2P, …, ∞]
  };
  return C;
}
let DEFAULT_CURVE = null;
const defaultCurve = () => (DEFAULT_CURVE ??= smallCurve());
// ecAddSteps(P, Q, curve = y² = x³ + 7 over F_97) → {kind, lambda, num, den, denInv, x3, y3, R, steps[]} for a step-by-step demo
export const ecAddSteps = (P, Q, curve = defaultCurve()) => curve.addSteps(P, Q);
// k·P by repeated addition, one addSteps record per step (k ≤ a few hundred; for "3·G step by step")
export function ecMulSteps(k, P, curve = defaultCurve()) {
  if (k < 2) return [];
  const out = [curve.addSteps(P, P)];                              // 2P by doubling, then (i−1)P + P
  for (let i = 3; i <= k; i++) out.push(curve.addSteps(out[out.length - 1].R, P));
  return out;
}
// find k with k·G = Q by trying 0, 1, 2, … (what an attacker must do; steps = additions tried)
export function dlogBruteForce(curve, G, Q) {
  let R = INF, k = 0;
  const n = curve.order(G);
  while (k < n) { if (curve.eq(R, Q)) return { found: true, k, steps: k, order: n }; R = curve.add(R, G); k++; }
  return { found: false, k: null, steps: n, order: n };
}
// how long 2^bits operations take at opsPerSecond (2^128 at 10^18/s ≈ 1.08·10^13 years ≈ 780 ages of the universe)
export function bruteForceYears(bits, opsPerSecond = 1e18) {
  const ops = 2 ** bits, seconds = ops / opsPerSecond, years = seconds / 31557600;
  return { bits, ops, opsPerSecond, seconds, years, universeAges: years / 13.8e9 };
}

/* ============================== C. polynomials over a field (coefficients low → high) ============================== */
const trim = (c) => { let n = c.length; while (n && toBig(c[n - 1]) === 0n) n--; return c.slice(0, n); };
export const polyNorm = (F, c) => trim(c.map(F.norm));      // reduce every coefficient and drop leading zeros
export const polyDegree = (c) => trim(c).length - 1;         // degree (−1 for the zero polynomial)
// f(x) by Horner's rule: ((c_n·x + c_{n−1})·x + …)·x + c_0
export function polyEval(F, c, x) { x = F.norm(x); let acc = 0n; for (let i = c.length - 1; i >= 0; i--) acc = F.norm(acc * x + toBig(c[i])); return acc; }
export const polyEvalMany = (F, c, xs) => xs.map((x) => polyEval(F, c, x)); // f at many points
export function polyAdd(F, a, b) { const n = Math.max(a.length, b.length); return trim(Array.from({ length: n }, (_, i) => F.add(a[i] ?? 0n, b[i] ?? 0n))); } // a + b
export function polySub(F, a, b) { const n = Math.max(a.length, b.length); return trim(Array.from({ length: n }, (_, i) => F.sub(a[i] ?? 0n, b[i] ?? 0n))); } // a − b
export const polyScale = (F, a, k) => trim(a.map((c) => F.mul(c, k)));  // k · a
export function polyMul(F, a, b) { // schoolbook product a · b
  a = polyNorm(F, a); b = polyNorm(F, b);
  if (!a.length || !b.length) return [];
  const out = new Array(a.length + b.length - 1).fill(0n);
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  return polyNorm(F, out);
}
// long division → {q, r} with a = q·b + r and deg r < deg b
export function polyDivRem(F, a, b) {
  const r = polyNorm(F, a); b = polyNorm(F, b);
  if (!b.length) throw new Error("division by the zero polynomial");
  const db = b.length - 1, leadInv = F.inv(b[db]), q = new Array(Math.max(0, r.length - db)).fill(0n);
  for (let i = r.length - 1; i >= db; i--) {
    const coef = F.mul(r[i], leadInv);
    if (coef === 0n) continue;
    q[i - db] = coef;
    for (let j = 0; j <= db; j++) r[i - db + j] = F.sub(r[i - db + j], F.mul(coef, b[j]));
  }
  return { q: trim(q), r: trim(r) };
}
// Π (x − r_i): the monic polynomial with exactly these roots
export function polyFromRoots(F, roots) { let out = [1n]; for (const r of roots) out = polyMul(F, out, [F.neg(r), 1n]); return out; }
export const vanishingPoly = (F, xs) => polyFromRoots(F, xs); // Z(x) = Π (x − x_i): zero exactly on the domain
// L_i(x) = Π_{j≠i} (x − x_j)/(x_i − x_j): 1 at x_i, 0 at every other x_j
export function lagrangeBasis(F, xs, i) {
  const others = xs.filter((_, j) => j !== i);
  const den = others.reduce((acc, xj) => F.mul(acc, F.sub(xs[i], xj)), 1n);
  return polyScale(F, polyFromRoots(F, others), F.inv(den));
}
function divByLinear(F, c, r) { // synthetic division of c by (x − r); c must vanish at r
  const out = new Array(c.length - 1); let carry = 0n;
  for (let i = c.length - 1; i >= 1; i--) { carry = F.add(c[i], F.mul(carry, r)); out[i - 1] = carry; }
  return out;
}
// the unique polynomial of degree < n through n points [[x, y], …] (O(n²))
export function lagrangeInterpolate(F, points) {
  const xs = points.map(([x]) => F.norm(x)), ys = points.map(([, y]) => F.norm(y));
  if (new Set(xs.map(String)).size !== xs.length) throw new Error("interpolation points need distinct x");
  const Z = polyFromRoots(F, xs);
  let acc = [];
  xs.forEach((xi, i) => {
    if (ys[i] === 0n) return;
    const q = divByLinear(F, Z, xi);                          // Π_{j≠i} (x − x_j)
    acc = polyAdd(F, acc, polyScale(F, q, F.div(ys[i], polyEval(F, q, xi))));
  });
  return acc;
}
// polyTex([5, 2, 3]) = "3x^{2} + 2x + 5"; opts.p reduces mod p, opts.signed prints values > p/2 as negatives, opts.maxDigits shortens
export function polyTex(c, varName = "x", opts = {}) {
  const p = opts.p != null ? toBig(opts.p) : null, terms = [];
  for (let i = c.length - 1; i >= 0; i--) {
    let v = toBig(c[i]);
    if (p != null) { v = mod(v, p); if (opts.signed && v > p / 2n) v -= p; }
    if (v === 0n) continue;
    let s = (v < 0n ? -v : v).toString();
    if (opts.maxDigits && s.length > opts.maxDigits) s = `${s.slice(0, 4)}\\ldots{}${s.slice(-4)}`;
    const mono = i === 0 ? "" : i === 1 ? varName : `${varName}^{${i}}`;
    terms.push({ neg: v < 0n, body: (s === "1" && i > 0 ? "" : s) + mono });
  }
  if (!terms.length) return "0";
  return terms.map((t, j) => (j === 0 ? (t.neg ? "-" : "") : t.neg ? " - " : " + ") + t.body).join("");
}
// Schwartz–Zippel: two different degree-≤d polynomials agree at a random point with probability ≤ d/|F|
export const schwartzZippel = (degree, fieldSize) => Number(degree) / Number(fieldSize);
// compare f and g at `trials` random points → {equalEverywhere, differAt, falseAcceptBound}
export function randomEvalTest(F, f, g, trials = 1, r = DEFAULT_RNG) {
  const points = [];
  for (let t = 0; t < trials; t++) { const x = F.rand(r), fx = polyEval(F, f, x), gx = polyEval(F, g, x); points.push({ x, fx, gx, equal: fx === gx }); }
  const d = Math.max(polyDegree(f), polyDegree(g), 0), differAt = points.filter((q) => !q.equal).map((q) => q.x);
  return { trials, points, equalEverywhere: !differAt.length, differAt, identical: polySub(F, f, g).length === 0, falseAcceptBound: schwartzZippel(d, F.p) ** trials };
}

/* ============================== D. R1CS → QAP (Vitalik's "x³ + x + 5 = 35"), PLONK gates ============================== */
const bigRows = (M) => M.map((row) => row.map(BigInt));
// the classic flattened circuit: sym_1 = x·x, y = sym_1·x, sym_2 = y + x, ~out = sym_2 + 5 (4 constraints, 6 variables)
export function cubicR1CS() {
  return {
    vars: ["~one", "x", "~out", "sym_1", "y", "sym_2"],
    A: bigRows([[0, 1, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 1, 0, 0, 1, 0], [5, 0, 0, 0, 0, 1]]),
    B: bigRows([[0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0]]),
    C: bigRows([[0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1], [0, 0, 1, 0, 0, 0]]),
    gates: ["sym_1 = x * x", "y = sym_1 * x", "sym_2 = y + x", "~out = sym_2 + 5"],
  };
}
// witness [1, x, out, x², x³, x³ + x]; out defaults to the public claim 35 (pass null for the honest x³ + x + 5)
export function cubicWitness(x, out = 35n) {
  x = toBig(x); const s1 = x * x, y = s1 * x, s2 = y + x;
  return [1n, x, out == null ? s2 + 5n : toBig(out), s1, y, s2];
}
const dot = (F, row, w) => row.reduce((acc, a, j) => F.add(acc, F.mul(a, w[j])), 0n);
// check (A·w)(B·w) = C·w row by row → {ok, rows: [{i, aw, bw, cw, ok}], failing}; also accepts (F, {A, B, C}, w)
export function r1csCheck(F, A, B, C, w) {
  if (!Array.isArray(A)) { w = B; ({ A, B, C } = A); }
  const rows = A.map((_, i) => { const aw = dot(F, A[i], w), bw = dot(F, B[i], w), cw = dot(F, C[i], w); return { i: i + 1, aw, bw, cw, ab: F.mul(aw, bw), ok: F.mul(aw, bw) === cw }; });
  return { ok: rows.every((r) => r.ok), rows, failing: rows.filter((r) => !r.ok).map((r) => r.i) };
}
// interpolate every column over x = 1..m → {Ap, Bp, Cp (one polynomial per variable), Z = (x−1)…(x−m), xs}
export function r1csToQap(F, A, B, C, xs = null) {
  if (!Array.isArray(A)) { xs = B ?? null; ({ A, B, C } = A); }
  const m = A.length, nv = A[0].length;
  xs = (xs ?? Array.from({ length: m }, (_, i) => i + 1)).map(F.norm);
  const basis = xs.map((_, i) => lagrangeBasis(F, xs, i));
  const column = (M, j) => basis.reduce((acc, L, i) => polyAdd(F, acc, polyScale(F, L, M[i][j])), []);
  const cols = (M) => Array.from({ length: nv }, (_, j) => column(M, j));
  return { Ap: cols(A), Bp: cols(B), Cp: cols(C), Z: vanishingPoly(F, xs), xs, m, nv };
}
// combine with the witness: T = A·B − C must be a multiple of Z → {Apoly, Bpoly, Cpoly, T, H, remainder, ok}
export function qapCheck(F, qap, w) {
  const combine = (Ps) => Ps.reduce((acc, P, j) => polyAdd(F, acc, polyScale(F, P, w[j])), []);
  const Apoly = combine(qap.Ap), Bpoly = combine(qap.Bp), Cpoly = combine(qap.Cp);
  const T = polySub(F, polyMul(F, Apoly, Bpoly), Cpoly), { q: H, r: remainder } = polyDivRem(F, T, qap.Z);
  return { Apoly, Bpoly, Cpoly, T, H, remainder, ok: remainder.length === 0 };
}
// the SNARK idea: check A(τ)·B(τ) − C(τ) = H(τ)·Z(τ) at one secret point τ instead of comparing whole polynomials
export function qapCheckAt(F, qap, check, tau) {
  const at = (P) => polyEval(F, P, tau), A = at(check.Apoly), B = at(check.Bpoly), C = at(check.Cpoly), H = at(check.H), Z = at(qap.Z);
  const lhs = F.sub(F.mul(A, B), C), rhs = F.mul(H, Z);
  return { tau: F.norm(tau), A, B, C, H, Z, lhs, rhs, ok: lhs === rhs };
}
// PLONK gate qL·a + qR·b + qO·c + qM·a·b + qC → BigInt (0 = satisfied)
export function plonkGate({ qL = 0, qR = 0, qO = 0, qM = 0, qC = 0 }, a, b, c, F = F97) {
  [qL, qR, qO, qM, qC, a, b, c] = [qL, qR, qO, qM, qC, a, b, c].map(toBig);
  return F.norm(qL * a + qR * b + qO * c + qM * a * b + qC);
}
// selector presets: addition, multiplication, add-a-constant k, fix a public value k, boolean (a = b copy: a² − a = 0)
export const PLONK_GATES = { add: { qL: 1, qR: 1, qO: -1 }, mul: { qM: 1, qO: -1 }, addConst: (k) => ({ qL: 1, qO: -1, qC: k }), publicValue: (k) => ({ qL: 1, qC: -k }), boolean: { qL: -1, qM: 1 } };
// x³ + x + 5 = 35 as 5 PLONK rows + copy constraints (the "wiring") → {rows: [{gate, a, b, c, value, ok}], copies, ok}
export function cubicPlonk(x, out = 35n, F = F97) {
  x = toBig(x); out = toBig(out);
  const s1 = x * x, y = s1 * x, s2 = y + x, G = PLONK_GATES;
  const spec = [["mul", G.mul, x, x, s1], ["mul", G.mul, s1, x, y], ["add", G.add, y, x, s2], ["addConst 5", G.addConst(5), s2, 0n, out], ["public out = 35", G.publicValue(35), out, 0n, 0n]];
  const rows = spec.map(([gate, sel, a, b, c], i) => { const value = plonkGate(sel, a, b, c, F); return { row: i + 1, gate, sel, a: F.norm(a), b: F.norm(b), c: F.norm(c), value, ok: value === 0n }; });
  const wire = (r, k) => rows[r][k];
  const copies = [[[0, "a"], [0, "b"]], [[0, "a"], [1, "b"]], [[0, "a"], [2, "b"]], [[0, "c"], [1, "a"]], [[1, "c"], [2, "a"]], [[2, "c"], [3, "a"]], [[3, "c"], [4, "a"]]]
    .map(([[r1, k1], [r2, k2]]) => ({ from: `${k1}${r1 + 1}`, to: `${k2}${r2 + 1}`, ok: wire(r1, k1) === wire(r2, k2) }));
  return { rows, copies, ok: rows.every((r) => r.ok) && copies.every((c) => c.ok) };
}
// tiny compiler: "x*x*x + x + 5" → flattened gates + R1CS {vars, A, B, C, gates, witness(inputs, F?)} (+ − * ^int, parentheses)
export function compileExpr(src, outName = "~out") {
  const toks = String(src).match(/\d+|[A-Za-z_]\w*|[-+*^()]/g) || [];
  let pos = 0;
  const peek = () => toks[pos], next = () => toks[pos++];
  const inputs = [], gates = [];
  const lc = (entries) => new Map(entries);                   // linear combination: variable → coefficient
  const lcAdd = (l, r, s = 1n) => { const m = new Map(l); for (const [k, v] of r) m.set(k, (m.get(k) ?? 0n) + s * v); return m; };
  const gate = (op, A, B, text) => { const out = `sym_${gates.length + 1}`; gates.push({ out, op, A, B, text: `${out} = ${text}` }); return lc([[out, 1n]]); };
  const name = (l) => [...l].map(([k, v]) => (k === "~one" ? `${v}` : v === 1n ? k : `${v}·${k}`)).join(" + ") || "0";
  const one = lc([["~one", 1n]]);
  function base() {
    const t = next();
    if (t === "(") { const e = expr(); if (next() !== ")") throw new Error("missing )"); return e; }
    if (t === "-") return lcAdd(new Map(), base(), -1n);
    if (/^\d+$/.test(t ?? "")) return lc([["~one", BigInt(t)]]);
    if (/^[A-Za-z_]\w*$/.test(t ?? "")) { if (!inputs.includes(t)) inputs.push(t); return lc([[t, 1n]]); }
    throw new Error(`unexpected token ${t ?? "end of input"}`);
  }
  function factor() {
    const b = base();
    if (peek() !== "^") return b;
    next(); const e = Number(next());
    if (!(Number.isInteger(e) && e >= 1 && e <= 64)) throw new Error("exponent must be an integer from 1 to 64");
    let acc = b; for (let i = 1; i < e; i++) acc = gate("mul", acc, b, `${name(acc)} * ${name(b)}`);
    return acc;
  }
  function term() { let l = factor(); while (peek() === "*") { next(); const r = factor(); l = gate("mul", l, r, `${name(l)} * ${name(r)}`); } return l; }
  function expr() {
    let l = term();
    while (peek() === "+" || peek() === "-") { const op = next(), r = term(); l = gate("add", lcAdd(l, r, op === "+" ? 1n : -1n), one, `${name(l)} ${op} ${name(r)}`); }
    return l;
  }
  const result = expr();
  if (pos !== toks.length) throw new Error(`unexpected token ${toks[pos]}`);
  const last = gates[gates.length - 1];
  if (last && result.size === 1 && result.get(last.out) === 1n) { last.text = last.text.replace(last.out, outName); last.out = outName; } // write the last gate straight to the output
  else gates.push({ out: outName, op: "add", A: result, B: one, text: `${outName} = ${name(result)}` });
  const vars = ["~one", ...inputs, outName, ...gates.map((g) => g.out).filter((v) => v !== outName)];
  const row = (m) => vars.map((v) => m.get(v) ?? 0n);
  return {
    vars, gates: gates.map((g) => g.text),
    A: gates.map((g) => row(g.A)), B: gates.map((g) => row(g.B)), C: gates.map((g) => row(lc([[g.out, 1n]]))),
    witness(values, F = null) { // run the gates in order: {x: 3} → w
      const env = new Map([["~one", 1n], ...inputs.map((k) => [k, toBig(values[k])])]);
      const ev = (m) => [...m].reduce((acc, [k, v]) => acc + v * env.get(k), 0n);
      for (const g of gates) env.set(g.out, g.op === "mul" ? ev(g.A) * ev(g.B) : ev(g.A));
      return vars.map((v) => (F ? F.norm(env.get(v)) : env.get(v)));
    },
  };
}

/* ============================== E. commitments & interactive proofs ============================== */
const leafOf = (i, v) => keccak256(concat(bigToBytes(BigInt(i)), bigToBytes(mod(toBig(v), 1n << 256n))));
// Merkle-commit to a list of evaluations: leaf_i = keccak256(i ‖ value), 32-byte big-endian each → {root, tree, leaves, values}
export function commitEvals(evals) {
  const leaves = evals.map((v, i) => leafOf(i, v)), tree = merkleBuild(leaves);
  return { root: hex0x(tree.root), tree, leaves, values: evals.map(toBig), size: evals.length };
}
// open position i of a commitment → {index, value, proof (0x-hex siblings)}
export const openEval = (commitment, i) => ({ index: i, value: commitment.values[i], proof: merkleProofFor(commitment.tree, i).map(hex0x) });
// check an opening against a root (sorted-pair keccak Merkle of _eth.js; the index is bound inside the leaf)
export const verifyEval = (root, i, value, proof) => merkleVerify(leafOf(i, value), proof.map((h) => (typeof h === "string" ? unhex(h) : h)), typeof root === "string" ? unhex(root) : root);

const nextPow2 = (n) => { let d = 1; while (d < n) d *= 2; return d; };
// one FRI fold: f(x) = fe(x²) + x·fo(x²)  →  fe + β·fo  (half the degree) → {even, odd, beta, folded}
export function friFold(F, coeffs, beta) {
  const c = coeffs.map(F.norm), even = trim(c.filter((_, i) => i % 2 === 0)), odd = trim(c.filter((_, i) => i % 2 === 1));
  return { even, odd, beta: F.norm(beta), folded: polyAdd(F, even, polyScale(F, odd, beta)) };
}
const betaAt = (F, betas, i, ...transcript) => F.norm(Array.isArray(betas) ? betas[i] ?? fiatShamir(F, "fri", i, ...transcript) : betas ?? fiatShamir(F, "fri", i, ...transcript));
// fold log2(bound) times (coefficient view); honest ⇒ ends in a constant. betas: array, one number reused, or null (Fiat–Shamir)
export function friProtocol(F, coeffs, betas = null, { bound = null } = {}) {
  let c = polyNorm(F, coeffs);
  const D = bound ?? nextPow2(Math.max(1, c.length));          // claim: deg f < D
  if (D & (D - 1)) throw new Error("the degree bound must be a power of two");
  const rounds = Math.log2(D), layers = [{ round: 0, coeffs: c, degree: polyDegree(c), bound: D, withinBound: c.length <= D }];
  for (let i = 0; i < rounds; i++) {
    const b = betaAt(F, betas, i, ...c);
    c = friFold(F, c, b).folded;
    layers.push({ round: i + 1, beta: b, coeffs: c, degree: polyDegree(c), bound: D >> (i + 1), withinBound: c.length <= D >> (i + 1) });
  }
  const finalOk = polyDegree(c) <= 0;
  return { claimedBound: D, actualDegree: layers[0].degree, rounds, layers, finalPoly: c, finalConstant: finalOk ? c[0] ?? 0n : null, finalOk, ok: finalOk };
}
// FRI on evaluations, the way it really runs: commit every layer on a shrinking domain (size = blowup·bound), then answer queries
export function friCommit(F, coeffs, { blowup = 4, betas = null, bound = null, evals = null } = {}) {
  const D = bound ?? nextPow2(Math.max(1, polyNorm(F, coeffs).length)), N = D * blowup, rounds = Math.log2(D);
  let omega = rootOfUnity(F, N), size = N;
  let ev = evals ? evals.map(F.norm) : rootsOfUnityDomain(F, N).map((x) => polyEval(F, coeffs, x));
  const layers = [];
  for (let i = 0; ; i++) {
    const commitment = commitEvals(ev);
    layers.push({ round: i, size, omega, evals: ev, root: commitment.root, commitment });
    if (i === rounds) break;
    const beta = betaAt(F, betas, i, commitment.root), half = size / 2, inv2 = F.inv(2n), nextEv = [];
    let x = 1n;
    for (let j = 0; j < half; j++) {                          // f'(x²) = (f(x) + f(−x))/2 + β·(f(x) − f(−x))/(2x);  −x = ω^(j + N/2)
      const fx = ev[j], fnx = ev[j + half];
      nextEv.push(F.add(F.mul(F.add(fx, fnx), inv2), F.mul(beta, F.div(F.sub(fx, fnx), F.mul(2n, x)))));
      x = F.mul(x, omega);
    }
    layers[i].beta = beta;
    ev = nextEv; omega = F.mul(omega, omega); size = half;
  }
  const last = layers[layers.length - 1].evals, finalOk = last.every((v) => v === last[0]);
  return { claimedBound: D, blowup, domainSize: N, rounds, layers, finalConstant: finalOk ? last[0] : null, finalOk };
}
// verifier query at position `index`: Merkle-check the pair (x, −x) in each layer and the fold into the next → {checks, ok}
export function friQuery(F, fc, index) {
  const checks = [];
  let i = index % fc.domainSize;
  for (let l = 0; l < fc.rounds; l++) {
    const L = fc.layers[l], half = L.size / 2, j = i % half, x = F.pow(L.omega, j);
    const a = openEval(L.commitment, j), b = openEval(L.commitment, j + half), nxt = openEval(fc.layers[l + 1].commitment, j);
    const merkleOk = verifyEval(L.root, j, a.value, a.proof) && verifyEval(L.root, j + half, b.value, b.proof) && verifyEval(fc.layers[l + 1].root, j, nxt.value, nxt.proof);
    const expected = F.add(F.mul(F.add(a.value, b.value), F.inv(2n)), F.mul(L.beta, F.div(F.sub(a.value, b.value), F.mul(2n, x))));
    checks.push({ layer: l, position: j, x, fx: a.value, fminusx: b.value, expected, got: nxt.value, merkleOk, ok: merkleOk && expected === nxt.value });
    i = j;
  }
  return { index, checks, finalOk: fc.finalOk, ok: checks.every((c) => c.ok) && fc.finalOk };
}

// multilinear extension of a table over {0,1}^v at a point (x₁ = the highest index bit)
export function multilinearEval(F, table, point) {
  let t = table.map(F.norm);
  for (const r of point) { const h = t.length / 2; t = Array.from({ length: h }, (_, i) => F.add(t[i], F.mul(r, F.sub(t[i + h], t[i])))); }
  return t[0];
}
// sum-check for Σ_{x∈{0,1}^v} g(x): each round the prover sends g_j(0), g_j(1); a false opts.claimedSum makes the prover lie consistently
export function sumcheck(F, table, challenges = [], { claimedSum = null } = {}) {
  const v = Math.log2(table.length);
  if (!Number.isInteger(v)) throw new Error("table length must be a power of two");
  let t = table.map(F.norm);
  const trueSum = t.reduce((a, b) => F.add(a, b), 0n);
  let claim = claimedSum == null ? trueSum : F.norm(claimedSum);
  const rounds = [], point = [], start = claim;
  for (let j = 0; j < v; j++) {
    const h = t.length / 2;
    let g0 = t.slice(0, h).reduce((a, b) => F.add(a, b), 0n);
    const g1 = t.slice(h).reduce((a, b) => F.add(a, b), 0n);
    const lie = F.sub(claim, F.add(g0, g1));                        // 0 for an honest prover
    g0 = F.add(g0, lie);                                             // a cheater shifts g_j(0) so the local check still passes
    const ok = F.add(g0, g1) === claim;
    const r = F.norm(challenges[j] ?? fiatShamir(F, "sumcheck", j, g0, g1));
    const nextClaim = F.add(g0, F.mul(r, F.sub(g1, g0)));           // g_j(r) for the degree-1 polynomial through (0, g0), (1, g1)
    rounds.push({ round: j + 1, g0, g1, sum: F.add(g0, g1), expected: claim, ok, r, nextClaim, lying: lie !== 0n });
    t = Array.from({ length: h }, (_, i) => F.add(t[i], F.mul(r, F.sub(t[i + h], t[i]))));
    point.push(r); claim = nextClaim;
  }
  const oracleValue = t[0], finalCheck = claim === oracleValue;      // one query to the real polynomial at the random point
  return { v, claimedSum: start, trueSum, honest: start === trueSum, rounds, point, finalValue: claim, oracleValue, finalCheck, ok: rounds.every((r) => r.ok) && finalCheck };
}
// the lying prover: claims fakeSum, survives every round's local check, is caught by the final oracle check (unless some r_j = 1)
export const sumcheckLie = (F, table, challenges, fakeSum) => sumcheck(F, table, challenges, { claimedSum: fakeSum });

function encodePart(x) { // transcript encoding: 4-byte length ‖ bytes (numbers as 32-byte big-endian, strings as UTF-8)
  let b;
  if (x instanceof Uint8Array) b = x;
  else if (typeof x === "bigint" || typeof x === "number") b = bigToBytes(mod(toBig(x), 1n << 256n));
  else if (typeof x === "string") b = /^0x[0-9a-f]*$/i.test(x) && x.length % 2 === 0 ? unhex(x) : utf8(x);
  else if (Array.isArray(x)) b = concat(...x.map(encodePart));
  else b = utf8(JSON.stringify(x, (_, v) => (typeof v === "bigint" ? v.toString() : v)));
  return concat(u32be(b.length), b);
}
const isField = (x) => x && typeof x === "object" && typeof x.p === "bigint" && typeof x.mul === "function";
// Fiat–Shamir: challenge = sha256(transcript) mod p; first argument may be a Field (default BN254 r)
export function fiatShamir(...parts) {
  const F = isField(parts[0]) ? parts.shift() : Fbn;
  return mod(bytesToBig(sha256(concat(...parts.map(encodePart)))), F.p);
}
// chance a cheater survives every round: perRound^rounds
export const soundnessError = ({ rounds, perRound }) => perRound ** rounds;
// −log2(probability): 2^−40 → 40 bits of security
export const bitsOfSecurity = (prob) => -Math.log2(prob);

/* ============================== F. data availability: Reed–Solomon + sampling ============================== */
// data = evaluations at x = 0..k−1 of a degree-<k polynomial; extend to x = 0..n−1 (the first k chunks ARE the data)
export function rsEncode(F, data, n) {
  const k = data.length;
  if (n < k) throw new Error("n must be at least k");
  if (BigInt(n) > F.p) throw new Error("the field needs at least n distinct points");
  const coeffs = lagrangeInterpolate(F, data.map((y, x) => [x, y]));
  const codeword = Array.from({ length: n }, (_, x) => polyEval(F, coeffs, x));
  return { k, n, rate: k / n, coeffs, data: codeword.slice(0, k), codeword, extension: codeword.slice(k) };
}
// rebuild everything from any k chunks [[x, y], …]; fewer → {ok: false, reason}; extra chunks are checked for consistency
export function rsRecover(F, knownPoints, k, n) {
  const seen = new Map();
  for (const [x, y] of knownPoints) seen.set(Number(x), F.norm(y));
  if (seen.size < k) return { ok: false, have: seen.size, need: k, reason: `need any ${k} of the ${n} chunks, have only ${seen.size}: a degree-<${k} polynomial is not pinned down` };
  const pts = [...seen], used = pts.slice(0, k), coeffs = lagrangeInterpolate(F, used);
  const bad = pts.slice(k).filter(([x, y]) => polyEval(F, coeffs, x) !== y).map(([x]) => x);
  const codeword = Array.from({ length: n }, (_, x) => polyEval(F, coeffs, x));
  return { ok: bad.length === 0, coeffs, data: codeword.slice(0, k), codeword, used: used.map(([x]) => x), inconsistent: bad, reason: bad.length ? `chunks ${bad.join(", ")} do not lie on the polynomial` : null };
}
// 1-D code (k data → n chunks): the most an attacker can publish while the data stays unrecoverable is k − 1 of n (just under ½ for n = 2k)
export const das1dMaxAvailable = (k, n = 2 * k) => (k - 1) / n;
// 2-D code (k×k → 2k×2k): withholding a (k+1)×(k+1) block blocks recovery, so up to 1 − (k+1)²/(4k²) ≈ ¾ of cells stay visible
export const das2dMaxAvailable = (k) => 1 - (k + 1) ** 2 / (4 * k * k);
// chance that s random samples catch withholding when at most a fraction f is available: 1 − f^s (1-D: f ≈ 0.5, 2-D: f ≈ 0.75)
export const dasConfidence = (samples, availableFraction = 0.5) => 1 - availableFraction ** samples;
// fewest samples with dasConfidence ≥ target (1 − 10⁻⁹ at f = 0.5 → 30; at f = 0.75 → 73)
export const samplesForConfidence = (target, f = 0.5) => Math.ceil(Math.log(1 - target) / Math.log(f) - 1e-9); // −1e-9 absorbs float noise
// EIP-4844 blob shape: 4096 field elements × 32 bytes (each element must be below the BLS12-381 scalar modulus, so rollups pack 31 bytes)
export const BLOB_4844 = { fieldElements: 4096, bytesPerElement: 32, bytes: 131072 };

/* ============================== G. privacy toys (hash-based; the real systems prove these checks in zero knowledge) ============================== */
function b32(x) { // anything → 32 bytes: bytes as-is (padded), 0x-hex, numbers big-endian, other strings hashed
  if (x instanceof Uint8Array) { if (x.length > 32) return sha256(x); const o = new Uint8Array(32); o.set(x, 32 - x.length); return o; }
  if (typeof x === "bigint" || typeof x === "number") return bigToBytes(mod(toBig(x), 1n << 256n));
  if (typeof x === "string" && /^0x[0-9a-f]{1,64}$/i.test(x)) return b32(unhex(x.length % 2 ? "0x0" + x.slice(2) : x));
  return sha256(utf8(String(x)));
}
const H = (tag, ...parts) => hex0x(sha256(concat(utf8(tag), ...parts.map(b32))));
// a spending key and its public "address" pk = H(nsk) (Zcash derives these with elliptic curves; a hash keeps the toy honest)
export function shieldedKey(name) { const nsk = H("cp:nsk", name); return { name, nsk, pk: H("cp:pk", nsk) }; }
// a note {value, ownerPk, rho, r}; rho and r come from `tag` so demos are reproducible
export const makeNote = ({ value, ownerPk, tag = "note" }) => ({ value: toBig(value), ownerPk, rho: H("cp:rho", tag), r: H("cp:rcm", tag) });
// commitment cm = sha256("cp:note" ‖ value ‖ ownerPk ‖ rho ‖ r): hides everything, binds everything
export const noteCommit = ({ value, ownerPk, rho, r }) => H("cp:note", toBig(value), ownerPk, rho, r);
// nullifier nf = sha256("cp:nf" ‖ nsk ‖ rho): only the owner can compute it; it cannot be linked to cm without nsk
export const nullifier = ({ nsk, rho }) => H("cp:nf", nsk, rho);
// a Zcash-style shielded pool: Merkle tree of note commitments + a set of spent nullifiers
export function shieldedPool() {
  const leaves = [], cms = [], nfs = new Set(), roots = [];
  let tree = null;
  const add = (cm) => { leaves.push(unhex(cm)); cms.push(cm); tree = merkleBuild(leaves, sha256); roots.push(hex0x(tree.root)); return cms.length - 1; };
  return {
    deposit(note) { const commitment = noteCommit(note), index = add(commitment); return { index, commitment, root: roots[roots.length - 1] }; }, // shield a note
    spend({ note, nsk, outputs = [], fee = 0 }) { // checks what the zk proof would prove; returns what the chain sees vs what stays private
      const ins = Array.isArray(note) ? note : [note], fee_ = toBig(fee);
      const inCms = ins.map(noteCommit), idx = inCms.map((cm) => cms.indexOf(cm));
      const proofs = idx.map((i) => (i < 0 ? null : merkleProofFor(tree, i)));
      const nfList = ins.map((n) => nullifier({ nsk, rho: n.rho }));
      const outNotes = outputs.map((o, i) => ({ value: toBig(o.value), ownerPk: o.ownerPk, rho: o.rho ?? H("cp:rho", nfList[0], i), r: o.r ?? H("cp:rcm", nfList[0], i) }));
      const sumIn = ins.reduce((s, n) => s + toBig(n.value), 0n), sumOut = outNotes.reduce((s, n) => s + n.value, 0n);
      const checks = {
        inTree: idx.every((i, j) => i >= 0 && merkleVerify(unhex(inCms[j]), proofs[j], tree.root, sha256)),
        ownerOk: ins.every((n) => n.ownerPk === H("cp:pk", nsk)),
        fresh: nfList.every((nf) => !nfs.has(nf)) && new Set(nfList).size === nfList.length,
        nonNegative: outNotes.every((n) => n.value >= 0n) && fee_ >= 0n,
        balanced: sumIn === sumOut + fee_,
      };
      const reasons = { inTree: "note commitment is not in the tree", ownerOk: "spending key does not own the note", fresh: "nullifier already seen: double spend", nonNegative: "negative output value", balanced: `value does not balance: in ${sumIn} ≠ out ${sumOut} + fee ${fee_}` };
      const failed = Object.keys(checks).filter((k) => !checks[k]);
      if (failed.length) return { ok: false, reason: reasons[failed[0]], checks };
      const root = hex0x(tree.root);
      nfList.forEach((nf) => nfs.add(nf));
      const newCommitments = outNotes.map((n) => { const cm = noteCommit(n); add(cm); return cm; });
      return {
        ok: true, checks,
        publicView: { nullifiers: nfList, nullifier: nfList[0], newCommitments, fee: fee_, root },
        hiddenView: { inputValues: ins.map((n) => n.value), owner: ins[0].ownerPk, inputIndexes: idx, merklePaths: proofs.map((p) => p.map(hex0x)), outputs: outNotes },
      };
    },
    root: () => (tree ? hex0x(tree.root) : null),
    commitments: () => cms.slice(),
    nullifiers: () => [...nfs],
    ledger: () => ({ commitments: cms.slice(), nullifiers: [...nfs], roots: roots.slice() }), // everything public
  };
}

const randHex = (r, n) => hex0x(Uint8Array.from({ length: n }, () => Math.floor(r() * 256)));
// Tornado-style mixer: equal deposits, commitment = H(nullifier ‖ secret), withdraw by revealing H(nullifier) + a membership proof
export function mixer({ denomination = 1n, seed = 1 } = {}) {
  const r = rng(seed), leaves = [], cms = [], spent = new Set();
  let tree = null, balance = 0n;
  const commit = (note) => H("cp:mix", note.nullifier, note.secret), nfHash = (note) => H("cp:mixnf", note.nullifier);
  return {
    denomination: toBig(denomination),
    deposit() { // → {note (keep secret!), commitment, index}
      const note = { secret: randHex(r, 31), nullifier: randHex(r, 31) }, commitment = commit(note);
      leaves.push(unhex(commitment)); cms.push(commitment); tree = merkleBuild(leaves, sha256); balance += toBig(denomination);
      return { note, commitment, index: cms.length - 1, root: hex0x(tree.root) };
    },
    withdraw(note, recipient, { relayerFee = 0n } = {}) { // checks membership + unused nullifierHash
      const commitment = commit(note), index = cms.indexOf(commitment), nullifierHash = nfHash(note);
      if (index < 0) return { ok: false, reason: "no deposit with this note (commitment not in the tree)" };
      const proof = merkleProofFor(tree, index);
      if (!merkleVerify(unhex(commitment), proof, tree.root, sha256)) return { ok: false, reason: "bad Merkle proof" };
      if (spent.has(nullifierHash)) return { ok: false, reason: "nullifierHash already used: this note was withdrawn" };
      spent.add(nullifierHash); balance -= toBig(denomination);
      return { ok: true, publicView: { root: hex0x(tree.root), nullifierHash, recipient, amount: toBig(denomination) - toBig(relayerFee), relayerFee: toBig(relayerFee) }, hiddenView: { commitment, depositIndex: index, merkleProof: proof.map(hex0x) } };
    },
    anonymitySet: () => ({ size: cms.length, commitments: cms.slice(), withdrawn: spent.size }), // every deposit is a candidate
    balance: () => balance,
  };
}
// log2(n): 100 deposits ≈ 6.64 bits, 10,000 ≈ 13.29 bits
export const anonymityEntropyBits = (n) => Math.log2(n);
// heuristics (timing, amounts, gas, address reuse) cut the candidates from setSize to heuristicMatches → {probability, bits, before}
export function linkProbability(heuristicMatches, setSize) {
  const candidates = Math.max(1, Math.min(heuristicMatches, setSize));
  return { candidates, probability: 1 / candidates, bits: Math.log2(candidates), before: { candidates: setSize, probability: 1 / setSize, bits: Math.log2(setSize) } };
}

/* ============================== H. post-quantum: hash-based signatures ============================== */
const digestBits = (msg, bits) => { const d = sha256(typeof msg === "string" ? utf8(msg) : msg); return Array.from({ length: bits }, (_, i) => (d[i >> 3] >> (7 - (i & 7))) & 1); };
const seedBytes = (seed) => (seed instanceof Uint8Array ? seed : utf8(String(seed)));
// Lamport keys: 2 secrets per digest bit; pk = their hashes (bits = 256 → sk 16 KB, pk 16 KB, sig 8 KB). bits < 256 = a toy digest
export function lamportKeygen(seed = "crypto-path:lamport", bits = 256) {
  const s = seedBytes(seed);
  const sk = Array.from({ length: bits }, (_, i) => [0, 1].map((b) => sha256(concat(utf8("cp:lamport"), s, u32be(i), Uint8Array.of(b)))));
  const pk = sk.map((pair) => pair.map((x) => sha256(x)));
  return { bits, sk, pk, pkHash: hex0x(sha256(concat(...pk.flat()))), sizes: { sk: bits * 64, pk: bits * 64, sig: bits * 32 } };
}
// reveal sk[i][bit_i] for each bit of sha256(msg) → {digestBits, sig, bytes}
export function lamportSign(sk, msg) {
  if (sk.sk) sk = sk.sk;
  const bitsArr = digestBits(msg, sk.length);
  return { digestBits: bitsArr.join(""), sig: bitsArr.map((b, i) => sk[i][b]), bytes: sk.length * 32 };
}
// check a signature on an explicit bit string (what a forger targets)
export function lamportVerifyBits(pk, bitsArr, sig) {
  if (pk.pk) pk = pk.pk;
  if (sig.sig) sig = sig.sig;
  return sig.length === pk.length && bitsArr.every((b, i) => equalBytes(sha256(sig[i]), pk[i][b]));
}
// hash each revealed secret and compare with the public key
export const lamportVerify = (pk, msg, sig) => lamportVerifyBits(pk, digestBits(msg, (pk.pk ?? pk).length), sig);
// sign m1 and m2 with ONE key: where their digests differ both secrets leak → forge a third digest; with a short toy digest, a real message
export function lamportForgeryAfterTwo(keys, m1, m2, { maxTries = 1 << 16, prefix = "pay mallory 1000 ETH #" } = {}) {
  const bits = keys.bits, s1 = lamportSign(keys, m1), s2 = lamportSign(keys, m2), d1 = digestBits(m1, bits), d2 = digestBits(m2, bits);
  const known = d1.map((b, i) => (d1[i] === d2[i] ? [b] : [0, 1]));   // secrets the attacker now holds, per position
  const secretFor = (i, b) => (d1[i] === b ? s1.sig[i] : s2.sig[i]);
  const knownBoth = known.filter((k) => k.length === 2).length, constrained = bits - knownBoth;
  let flip = 0;                                                  // take m2's bit at every other doubly-known position: a digest nobody signed
  const forgedBits = d1.map((b, i) => (known[i].length === 2 && flip++ % 2 === 0 ? d2[i] : b));
  const digestSig = forgedBits.map((b, i) => secretFor(i, b));
  let forgedMessage = null, forgedSig = null, tries = 0;
  if (constrained <= 24) for (; tries < maxTries; tries++) {   // only a toy-size search: expected 2^constrained tries
    const m = prefix + tries, d = digestBits(m, bits);
    if (d.every((b, i) => known[i].includes(b))) { forgedMessage = m; forgedSig = d.map((b, i) => secretFor(i, b)); tries++; break; }
  }
  return {
    bits, knownBoth, constrained, expectedTries: 2 ** constrained,
    forgedDigestBits: forgedBits.join(""), digestForgeryVerifies: lamportVerifyBits(keys.pk, forgedBits, digestSig),
    forgedMessage, forgedSig, tries, messageForgeryVerifies: forgedMessage ? lamportVerify(keys.pk, forgedMessage, forgedSig) : false,
  };
}

// WOTS with w = 16 over sha256: 64 message digits + 3 checksum digits = 67 hash chains of length 15
export const WOTS = { w: 16, n: 32, len1: 64, len2: 3, len: 67 };
const chain = (x, steps) => { for (let i = 0; i < steps; i++) x = sha256(x); return x; };  // plain sha256 chain (WOTS+ adds keys + bitmasks)
// base-16 digits of sha256(msg) plus the checksum Σ(15 − d_i) written in 3 more digits → {msgDigits, checksum, digits}
export function wotsDigits(msg) {
  const d = sha256(typeof msg === "string" ? utf8(msg) : msg), msgDigits = [];
  for (const byte of d) msgDigits.push(byte >> 4, byte & 15);
  const checksum = msgDigits.reduce((s, x) => s + (WOTS.w - 1 - x), 0);
  return { msgDigits, checksum, digits: [...msgDigits, (checksum >> 8) & 15, (checksum >> 4) & 15, checksum & 15] };
}
// 67 secret chain starts; pk_i = H^15(sk_i); sizes: sk 2144 B, pk 2144 B (32 B if hashed), sig 2144 B
export function wotsKeygen(seed = "crypto-path:wots") {
  const s = seedBytes(seed), sk = Array.from({ length: WOTS.len }, (_, i) => sha256(concat(utf8("cp:wots"), s, u32be(i))));
  const pk = sk.map((x) => chain(x, WOTS.w - 1));
  return { sk, pk, pkHash: hex0x(sha256(concat(...pk))), sizes: { sk: WOTS.len * 32, pk: WOTS.len * 32, pkCompressed: 32, sig: WOTS.len * 32 } };
}
// sig_i = H^{d_i}(sk_i) → {digits, sig, bytes}
export function wotsSign(sk, msg) { if (sk.sk) sk = sk.sk; const { digits } = wotsDigits(msg); return { digits, sig: digits.map((d, i) => chain(sk[i], d)), bytes: WOTS.len * 32 }; }
// finish every chain: H^{15 − d_i}(sig_i) must equal pk_i (checksum chains included unless useChecksum = false)
export function wotsVerifyDigits(pk, digits, sig, { useChecksum = true } = {}) {
  if (pk.pk) pk = pk.pk;
  if (sig.sig) sig = sig.sig;
  const n = useChecksum ? WOTS.len : WOTS.len1;
  return sig.length === WOTS.len && digits.slice(0, n).every((d, i) => d >= 0 && d < WOTS.w && equalBytes(chain(sig[i], WOTS.w - 1 - d), pk[i]));
}
// verify a WOTS signature on a message
export const wotsVerify = (pk, msg, sig) => wotsVerifyDigits(pk, wotsDigits(msg).digits, sig);
// why the checksum exists: hashing chain i once more raises digit i (anyone can do that) — the message chains still verify, the checksum chains cannot
export function wotsBumpAttack(pk, msg, sig) {
  const s = (sig.sig ?? sig).slice(), { msgDigits } = wotsDigits(msg), i = msgDigits.findIndex((d) => d < WOTS.w - 1);
  const forged = msgDigits.slice(); forged[i]++; s[i] = sha256(s[i]);
  const cs = forged.reduce((acc, x) => acc + (WOTS.w - 1 - x), 0), digits = [...forged, (cs >> 8) & 15, (cs >> 4) & 15, cs & 15];
  return { bumpedDigit: i, forgedDigits: digits, withoutChecksumVerifies: wotsVerifyDigits(pk, digits, s, { useChecksum: false }), withChecksumVerifies: wotsVerifyDigits(pk, digits, s) };
}
// Grover: brute-forcing an n-bit preimage takes ~2^(n/2) quantum steps, so security bits halve (256-bit hash → 128)
export const groverSpeedup = (bits) => ({ bits, classicalOps: 2 ** bits, quantumOps: 2 ** (bits / 2), quantumSecurityBits: bits / 2 });
// Shor breaks schemes built on factoring or discrete logs (incl. elliptic curves and pairings); hash- and lattice-based ones survive
export const SHOR = { ECDSA: true, Schnorr: true, EdDSA: true, BLS: true, RSA: true, ECDH: true, "KZG commitments": true, "Groth16 (pairings)": true, Lamport: false, WOTS: false, XMSS: false, "SPHINCS+ / SLH-DSA": false, "ML-DSA (Dilithium)": false, "Falcon": false, "STARKs (hash-based)": false, "SHA-256 / Keccak": false };
// shorBreaks("ECDSA") → true, shorBreaks("Lamport") → false, unknown → null
export function shorBreaks(scheme) {
  const k = Object.keys(SHOR).find((name) => name.toLowerCase().split(/[\s/()]+/).includes(String(scheme).toLowerCase()) || name.toLowerCase() === String(scheme).toLowerCase());
  if (k) return SHOR[k];
  return /hash|lamport|wots|xmss|sphincs|slh|stark|lattice|dilithium|kyber/i.test(scheme) ? false : null;
}
