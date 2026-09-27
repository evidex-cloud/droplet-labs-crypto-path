// Engine self-test for demos/_zk.js: field axioms, curve point counts cross-checked two independent ways, polynomial identities,
// R1CS/QAP against the numbers in Vitalik Buterin's "Quadratic Arithmetic Programs: from Zero to Hero" (2016), FRI, sum-check,
// Reed–Solomon, privacy toys and hash-based signatures (2026-09-27). Run: node tools/test_zk.mjs. Must stay green.
import * as Z from "../demos/_zk.js";
import { rng } from "../demos/_eth.js";

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const g = typeof got === "bigint" ? got.toString() : String(got), w = typeof want === "bigint" ? want.toString() : String(want);
  if (g.toLowerCase() === w.toLowerCase()) pass++; else { fail++; console.log(`FAIL ${name}\n   got  ${g}\n   want ${w}`); }
};
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}`); } };
const near = (name, got, want, tol = 1e-9) => ok(`${name} (${got} ≈ ${want})`, Math.abs(got - want) <= tol);
const throws = (name, f) => { try { f(); fail++; console.log(`FAIL ${name} (did not throw)`); } catch { pass++; } };
const S = (xs) => xs.map(String).join(",");

// --- A. finite fields ---
const r = rng(42);
for (const F of Object.values(Z.FIELDS)) {
  let add = true, mul = true, dist = true, inv = true, ids = true, sq = true;
  for (let i = 0; i < 25; i++) {
    const a = F.rand(r), b = F.rand(r), c = F.rand(r);
    add &&= F.add(a, b) === F.add(b, a) && F.add(F.add(a, b), c) === F.add(a, F.add(b, c)) && F.add(a, F.neg(a)) === 0n;
    mul &&= F.mul(a, b) === F.mul(b, a) && F.mul(F.mul(a, b), c) === F.mul(a, F.mul(b, c));
    dist &&= F.mul(a, F.add(b, c)) === F.add(F.mul(a, b), F.mul(a, c));
    inv &&= a === 0n || (F.mul(a, F.inv(a)) === 1n && F.mul(F.div(b, a), a) === b);
    ids &&= F.add(a, 0n) === a && F.mul(a, 1n) === a && F.sub(a, b) === F.add(a, F.neg(b)) && a < F.p;
    const s = F.sqrt(F.mul(a, a)); sq &&= s !== null && F.mul(s, s) === F.mul(a, a);
  }
  ok(`${F.name}: + commutative, associative, has inverses`, add);
  ok(`${F.name}: × commutative, associative`, mul);
  ok(`${F.name}: distributive`, dist);
  ok(`${F.name}: a·a⁻¹ = 1 and (b/a)·a = b`, inv);
  ok(`${F.name}: identities, results reduced`, ids);
  ok(`${F.name}: Fermat a^(p−1) = 1`, F.pow(F.rand(r) || 1n, F.p - 1n) === 1n);
  ok(`${F.name}: sqrt of 25 random squares (Tonelli–Shanks)`, sq);
  ok(`${F.name}: generator ${F.generator} has order p − 1`, Z.multiplicativeOrder(F, F.generator) === F.p - 1n);
  ok(`${F.name}: a generator is a non-square → sqrt null`, F.sqrt(F.generator) === null && F.legendre(F.generator) === -1);
  const n = 1n << BigInt(Math.min(Z.twoAdicity(F), 32)), w = Z.rootOfUnity(F, n);
  ok(`${F.name}: ω of order 2^${Z.twoAdicity(F)}: ω^n = 1, ω^(n/2) = −1`, F.pow(w, n) === 1n && F.pow(w, n / 2n) === F.p - 1n);
}
eq("2-adicity of the five fields", Object.values(Z.FIELDS).map(Z.twoAdicity).join(","), "5,28,32,27,1");
ok("all five moduli are prime; 91 is not", Object.values(Z.FIELDS).every((F) => Z.isProbablePrime(F.p)) && !Z.isProbablePrime(91));
const fbn = Z.factorize(Z.BN254_R - 1n);
ok("BN254 r − 1 factorisation multiplies back and every factor is prime", fbn.reduce((acc, [q, e]) => acc * q ** BigInt(e), 1n) === Z.BN254_R - 1n && fbn.every(([q]) => Z.isProbablePrime(q)));
eq("Goldilocks p − 1 = 2^32·3·5·17·257·65537", Z.factorize(Z.GOLDILOCKS - 1n).map(([q, e]) => (e > 1 ? `${q}^${e}` : q)).join("·"), "2^32·3·5·17·257·65537");
eq("rootOfUnity(F97, 32) = 5^3", Z.rootOfUnity(Z.F97, 32), 28);
eq("order of the 3rd root of unity in F97", Z.multiplicativeOrder(Z.F97, Z.rootOfUnity(Z.F97, 3)), 3);
eq("8-point domain in F97 has 8 distinct elements", new Set(Z.rootsOfUnityDomain(Z.F97, 8).map(String)).size, 8);
throws("no 5th roots of unity in F97 (5 ∤ 96)", () => Z.rootOfUnity(Z.F97, 5));
throws("M31 has no 4th roots of unity (2-adicity 1)", () => Z.rootOfUnity(Z.Fm31, 4));
throws("inverse of 0", () => Z.F97.inv(0));
ok("pow with negative exponent = inverse; signed(96) = −1", Z.F97.pow(3, -1) === Z.F97.inv(3) && Z.F97.signed(96) === -1n);

// --- B. small elliptic curves ---
const legendreCount = (p, a, b) => { const F = Z.Field(p); let n = 1; for (let x = 0n; x < BigInt(p); x++) n += 1 + F.legendre(x * x * x + BigInt(a) * x + BigInt(b)); return n; };
const C = Z.smallCurve(), C2 = Z.smallCurve({ p: 101, a: 1, b: 1 });
eq("#E: y² = x³ + 7 over F_97 (brute force, incl. ∞)", C.count, 79);
eq("#E over F_97 via Legendre symbols", legendreCount(97, 0, 7), C.count);
eq("#E: y² = x³ + x + 1 over F_101, both ways", C2.count, legendreCount(101, 1, 1));
ok("Hasse bound |#E − (p+1)| ≤ 2√p", Math.abs(C.count - 98) <= 2 * Math.sqrt(97) && Math.abs(C2.count - 102) <= 2 * Math.sqrt(101));
ok("every listed point is on the curve, ∞ listed once", C.points.every(C.isOn) && C.points.filter((P) => P === "∞").length === 1);
const G = C.generator().G;
ok("generator (1, 28) of order 79, group is cyclic", G.x === 1 && G.y === 28 && C.generator().order === 79 && C.generator().cyclic);
ok("79·G = ∞ and k·G ≠ ∞ for 0 < k < 79", C.mul(79, G) === "∞" && Array.from({ length: 78 }, (_, k) => C.mul(k + 1, G)).every((P) => P !== "∞"));
const rp = (Cv) => Cv.points[Math.floor(r() * Cv.points.length)];
let assoc = true, comm = true, distr = true;
for (let i = 0; i < 60; i++) {
  for (const Cv of [C, C2]) {
    const P = rp(Cv), Q = rp(Cv), R = rp(Cv), a = Math.floor(r() * 200) - 100, b = Math.floor(r() * 200);
    assoc &&= Cv.eq(Cv.add(Cv.add(P, Q), R), Cv.add(P, Cv.add(Q, R)));
    comm &&= Cv.eq(Cv.add(P, Q), Cv.add(Q, P)) && Cv.isOn(Cv.add(P, Q));
    distr &&= Cv.eq(Cv.mul(a + b, P), Cv.add(Cv.mul(a, P), Cv.mul(b, P)));
  }
}
ok("associativity on 120 random triples", assoc);
ok("commutativity + closure", comm);
ok("(a + b)·P = a·P + b·P (incl. negative a)", distr);
ok("P + (−P) = ∞ and P + ∞ = P", C.points.every((P) => C.add(P, C.neg(P)) === "∞" && C.eq(C.add(P, "∞"), P)));
ok("order(P) divides #E for every point of F_101 curve", C2.points.every((P) => C2.count % C2.order(P) === 0));
const C3 = Z.smallCurve({ p: 4999, a: 0, b: 7 }), g3 = C3.generator();
ok("non-cyclic y² = x³ + 7 over F_4999: #E = 5047 = 7²·103, largest order 721", C3.count === 5047 && !g3.cyclic && g3.order === 721 && C3.mul(721, g3.G) === "∞");
const steps = Z.ecMulSteps(3, G);
ok("2G = (68, 81) with λ = 78 (tangent)", steps[0].R.x === 68 && steps[0].R.y === 81 && steps[0].lambda === 78 && steps[0].kind.startsWith("doubling"));
ok("3G = (53, 38) with λ = 92 (chord)", steps[1].R.x === 53 && steps[1].R.y === 38 && steps[1].lambda === 92 && C.eq(C.mul(3, G), steps[1].R));
ok("ecAddSteps agrees with add", C.points.slice(0, 20).every((P) => C.eq(Z.ecAddSteps(P, G).R, C.add(P, G))));
const dl = Z.dlogBruteForce(C, G, C.mul(13, G));
ok("dlog brute force finds k = 13 in 13 steps", dl.found && dl.k === 13 && dl.steps === 13);
near("2^128 ops at 10^18/s ≈ 1.078·10^13 years", Z.bruteForceYears(128, 1e18).years / 1e13, 1.0783, 1e-3);
throws("singular curve y² = x³ rejected", () => Z.smallCurve({ p: 97, a: 0, b: 0 }));

// --- C. polynomials ---
const F = Z.F97, Fb = Z.Fbn;
const rpoly = (Fx, d) => Array.from({ length: d + 1 }, () => Fx.rand(r));
let divOk = true, interpOk = true, mulOk = true;
for (let i = 0; i < 20; i++) {
  for (const Fx of [F, Fb]) {
    const a = rpoly(Fx, 3 + (i % 7)), b = rpoly(Fx, 1 + (i % 4)), { q, r: rem } = Z.polyDivRem(Fx, a, b);
    divOk &&= Z.polySub(Fx, a, Z.polyAdd(Fx, Z.polyMul(Fx, q, b), rem)).length === 0 && Z.polyDegree(rem) < Z.polyDegree(b);
    const xs = Array.from({ length: a.length }, (_, j) => BigInt(j * 3 + 1)), back = Z.lagrangeInterpolate(Fx, xs.map((x) => [x, Z.polyEval(Fx, a, x)]));
    interpOk &&= S(back) === S(Z.polyNorm(Fx, a));
    const x = Fx.rand(r); mulOk &&= Z.polyEval(Fx, Z.polyMul(Fx, a, b), x) === Fx.mul(Z.polyEval(Fx, a, x), Z.polyEval(Fx, b, x));
  }
}
ok("division identity a = q·b + r, deg r < deg b (F97 + BN254)", divOk);
ok("interpolation round-trip recovers the coefficients", interpOk);
ok("(a·b)(x) = a(x)·b(x)", mulOk);
const dom = [2n, 5n, 11n, 30n];
ok("lagrangeBasis: L_i(x_j) = δ_ij", dom.every((_, i) => dom.every((xj, j) => Z.polyEval(F, Z.lagrangeBasis(F, dom, i), xj) === (i === j ? 1n : 0n))));
const Zp = Z.vanishingPoly(F, dom);
ok("vanishing poly is 0 on the domain, non-zero elsewhere", dom.every((x) => Z.polyEval(F, Zp, x) === 0n) && [0n, 1n, 3n, 96n].every((x) => Z.polyEval(F, Zp, x) !== 0n) && Z.polyDegree(Zp) === 4);
eq("polyFromRoots([1,2]) = x² − 3x + 2", S(Z.polyFromRoots(F, [1n, 2n])), "2,94,1");
eq("Horner: 3x² + 2x + 5 at x = 10", Z.polyEval(F, [5n, 2n, 3n], 10n), 325n % 97n);
eq("polyTex basic", Z.polyTex([5n, 2n, 3n]), "3x^{2} + 2x + 5");
eq("polyTex skips zeros and 1s", Z.polyTex([0n, 1n, 0n, 1n], "t"), "t^{3} + t");
eq("polyTex signed mod 97", Z.polyTex([96n, 0n, 1n], "x", { p: 97n, signed: true }), "x^{2} - 1");
eq("polyTex zero polynomial", Z.polyTex([]), "0");
near("Schwartz–Zippel d = 10^6 over BN254 r", Z.schwartzZippel(1e6, Z.BN254_R) / 4.5687e-71, 1, 1e-4);
const f1 = [1n, 2n, 3n], f2 = [1n, 2n, 4n];
ok("random evaluation: equal polys agree, different ones are caught", Z.randomEvalTest(F, f1, f1, 5, r).equalEverywhere && !Z.randomEvalTest(Fb, f1, f2, 1, r).equalEverywhere);

// --- D. R1CS → QAP, PLONK, compiler ---
const R1 = Z.cubicR1CS(), w3 = Z.cubicWitness(3), w4 = Z.cubicWitness(4);
eq("witness for x = 3", S(w3), "1,3,35,9,27,30");
ok("R1CS satisfied for x = 3 over F97 and BN254", Z.r1csCheck(F, R1.A, R1.B, R1.C, w3).ok && Z.r1csCheck(Fb, R1.A, R1.B, R1.C, w3).ok);
eq("x = 4 (claiming 35) breaks constraint 4 only", S(Z.r1csCheck(F, R1.A, R1.B, R1.C, w4).failing), "4");
const Q97 = Z.r1csToQap(F, R1.A, R1.B, R1.C), Qbn = Z.r1csToQap(Fb, R1.A, R1.B, R1.C);
const vit = (Fx, fr) => fr.map(([n, d]) => Fx.div(n, d));  // Vitalik's rational numbers mapped into the field
eq("A-polynomial of ~one = [−5, 55/6, −5, 5/6] (Vitalik: −5, 9.166, −5, 0.833)", S(Q97.Ap[0]), S(vit(F, [[-5, 1], [55, 6], [-5, 1], [5, 6]])));
const c97 = Z.qapCheck(F, Q97, w3), cbn = Z.qapCheck(Fb, Qbn, w3);
ok("QAP: remainder 0 for x = 3 (F97 and BN254)", c97.ok && cbn.ok);
const VA = [[43, 1], [-220, 3], [77, 2], [-31, 6]], VB = [[-3, 1], [31, 3], [-5, 1], [2, 3]], VC = [[-41, 1], [215, 3], [-49, 2], [17, 6]];
ok("A·s, B·s, C·s = Vitalik's [43, −73.333, 38.5, −5.166], [−3, 10.333, −5, 0.666], [−41, 71.666, −24.5, 2.833] (F97)", S(c97.Apoly) === S(vit(F, VA)) && S(c97.Bpoly) === S(vit(F, VB)) && S(c97.Cpoly) === S(vit(F, VC)));
ok("… and the same rationals over BN254", S(cbn.Apoly) === S(vit(Fb, VA)) && S(cbn.Bpoly) === S(vit(Fb, VB)) && S(cbn.Cpoly) === S(vit(Fb, VC)));
eq("T = A·B − C starts with Vitalik's −88", c97.T[0], F.norm(-88));
eq("H over F97 = [61, 44, 72] = Vitalik's [−11/3, 307/18, −31/9]", S(c97.H), S(vit(F, [[-11, 3], [307, 18], [-31, 9]])));
eq("H over BN254 = the same rationals mod r", S(cbn.H), S(vit(Fb, [[-11, 3], [307, 18], [-31, 9]])));
ok("QAP: remainder ≠ 0 for x = 4", !Z.qapCheck(F, Q97, w4).ok && Z.qapCheck(F, Q97, w4).remainder.length > 0);
let iff = true;
for (let i = 0; i < 40; i++) { const w = w3.slice(); if (i) w[1 + (i % 5)] = F.rand(r); iff &&= Z.qapCheck(F, Q97, w).ok === Z.r1csCheck(F, R1.A, R1.B, R1.C, w).ok; }
ok("QAP remainder zero ⇔ R1CS satisfied (40 witnesses)", iff);
const tau = Fb.rand(r);
ok("one-point check at secret τ: A·B − C = H·Z (honest), fails for x = 4", Z.qapCheckAt(Fb, Qbn, cbn, tau).ok && !Z.qapCheckAt(Fb, Qbn, Z.qapCheck(Fb, Qbn, w4), tau).ok);
ok("PLONK mul gate: 3·4 − 12 = 0, 3·4 − 13 ≠ 0", Z.plonkGate(Z.PLONK_GATES.mul, 3, 4, 12, F) === 0n && Z.plonkGate(Z.PLONK_GATES.mul, 3, 4, 13, F) !== 0n);
ok("PLONK circuit + wiring: x = 3 passes, x = 4 fails", Z.cubicPlonk(3).ok && !Z.cubicPlonk(4).ok);
const ce = Z.compileExpr("x*x*x + x + 5");
ok("compileExpr reproduces Vitalik's A, B, C exactly", ["A", "B", "C"].every((k) => JSON.stringify(ce[k].map(S)) === JSON.stringify(R1[k].map(S))));
eq("compiled witness for x = 3", S(ce.witness({ x: 3 })), "1,3,35,9,27,30");
eq("x^3 + x + 5 compiles the same", JSON.stringify(Z.compileExpr("x^3 + x + 5").A.map(S)), JSON.stringify(ce.A.map(S)));
const c2 = Z.compileExpr("(x + y) * (x - y)"), wc2 = c2.witness({ x: 5, y: 3 }, F);
ok("two-input circuit: 5² − 3² = 16, R1CS ok, tampered output fails", wc2[c2.vars.indexOf("~out")] === 16n && Z.r1csCheck(F, c2, wc2).ok && !Z.r1csCheck(F, c2, wc2.map((v, i) => (c2.vars[i] === "~out" ? 17n : v))).ok);

// --- E. commitments, FRI, sum-check, Fiat–Shamir ---
const ce8 = Z.commitEvals([5n, 7n, 5n, 9n]), op = Z.openEval(ce8, 2);
ok("Merkle opening verifies; same value at another index does not", Z.verifyEval(ce8.root, 2, 5n, op.proof) && !Z.verifyEval(ce8.root, 0, 5n, op.proof) && !Z.verifyEval(ce8.root, 2, 6n, op.proof));
const f7 = [3n, 1n, 4n, 1n, 5n, 9n, 2n, 6n];
const fri = Z.friProtocol(F, f7, 5n);
eq("FRI degree-7 over F97, β = 5: layer degrees", fri.layers.map((l) => l.degree).join(","), "7,3,1,0");
ok("FRI honest ends in constant 36", fri.ok && fri.finalConstant === 36n);
const fo = Z.friFold(F, f7, 5n), xr = F.rand(r) || 1n, fx = Z.polyEval(F, f7, xr), fnx = Z.polyEval(F, f7, F.neg(xr));
ok("fold identity: f'(x²) = (f(x)+f(−x))/2 + β(f(x)−f(−x))/(2x)", Z.polyEval(F, fo.folded, F.mul(xr, xr)) === F.add(F.div(F.add(fx, fnx), 2n), F.mul(5n, F.div(F.sub(fx, fnx), F.mul(2n, xr)))));
const cheat = [...f7, 1n, 1n, 1n, 7n];
const fch = Z.friProtocol(F, cheat, 5n, { bound: 8 });
ok("FRI cheater (degree 11, claims < 8) fails the final check", !fch.ok && fch.layers[3].degree > 0);
const fc = Z.friCommit(F, f7, { betas: 5n });
ok("FRI on evaluations: final layer = same constant 36", fc.finalOk && fc.finalConstant === 36n);
ok("FRI: all 32 queries pass for the honest prover", Array.from({ length: 32 }, (_, i) => Z.friQuery(F, fc, i).ok).every(Boolean));
const bad = Z.friCommit(F, f7, { betas: 5n });
bad.layers[1].evals = bad.layers[1].evals.slice(); bad.layers[1].evals[3] = F.add(bad.layers[1].evals[3], 1n);
bad.layers[1].commitment = Z.commitEvals(bad.layers[1].evals); bad.layers[1].root = bad.layers[1].commitment.root;
ok("FRI: a lie in layer 1 is caught by a query that lands on it, missed by one that does not", !Z.friQuery(F, bad, 3).ok && Z.friQuery(F, bad, 4).ok);
ok("FRI on evaluations: cheater's last layer is not constant", !Z.friCommit(F, cheat, { betas: 5n, bound: 8 }).finalOk);
const tbl = [1n, 2n, 3n, 4n, 5n, 6n, 7n, 8n];
const sc = Z.sumcheck(F, tbl, [11n, 22n, 33n]);
ok("sum-check honest: claim 36, every round and final check pass", sc.ok && sc.claimedSum === 36n && sc.finalValue === sc.oracleValue);
ok("multilinear extension matches the table on {0,1}³ (x₁ = high bit)", Z.multilinearEval(F, tbl, [1n, 0n, 1n]) === 6n && Z.multilinearEval(F, tbl, [0n, 1n, 1n]) === 4n);
const sl = Z.sumcheck(F, tbl, [11n, 22n, 33n], { claimedSum: 40n });
ok("sum-check lie (40): every round passes locally, final oracle check fails", sl.rounds.every((x) => x.ok) && !sl.finalCheck && !sl.ok);
ok("sumcheckLie is the same lying prover", !Z.sumcheckLie(F, tbl, [11n, 22n, 33n], 40n).ok && Z.sumcheckLie(F, tbl, [11n, 22n, 33n], 40n).oracleValue === sc.oracleValue);
ok("sum-check with Fiat–Shamir challenges (BN254)", Z.sumcheck(Fb, tbl).ok && !Z.sumcheck(Fb, tbl, [], { claimedSum: 37n }).ok);
const ch1 = Z.fiatShamir(F, "round", 1n, [2n, 3n]);
ok("Fiat–Shamir: deterministic, in range, transcript-sensitive", ch1 === Z.fiatShamir(F, "round", 1n, [2n, 3n]) && ch1 < 97n && Z.fiatShamir("a") !== Z.fiatShamir("b") && Z.fiatShamir("a") < Z.BN254_R);
eq("soundnessError 40 rounds at ½", Z.soundnessError({ rounds: 40, perRound: 0.5 }), 2 ** -40);
eq("bitsOfSecurity(2^−40)", Z.bitsOfSecurity(2 ** -40), 40);

// --- F. Reed–Solomon + DAS ---
const rs = Z.rsEncode(F, [7n, 42n, 13n, 88n], 8);
eq("RS 4 → 8 is systematic, extension", S(rs.codeword), "7,42,13,88,47,58,95,35");
let allSubsets = true, subsets = 0;
for (let m = 0; m < 256; m++) {
  const idx = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => (m >> i) & 1);
  if (idx.length !== 4) continue;
  subsets++; allSubsets &&= S(Z.rsRecover(F, idx.map((i) => [i, rs.codeword[i]]), 4, 8).codeword) === S(rs.codeword);
}
ok(`RS: every one of the ${subsets} four-chunk subsets rebuilds all 8`, allSubsets && subsets === 70);
ok("RS: 3 of 8 chunks is not enough", !Z.rsRecover(F, [[5, rs.codeword[5]], [6, rs.codeword[6]], [7, rs.codeword[7]]], 4, 8).ok);
ok("RS: a corrupted extra chunk is detected", !Z.rsRecover(F, [0, 2, 4, 6, 7].map((i) => [i, i === 7 ? 1n : rs.codeword[i]]), 4, 8).ok);
const data16 = Array.from({ length: 16 }, () => Z.Fgl.rand(r)), rs16 = Z.rsEncode(Z.Fgl, data16, 32);
eq("RS over Goldilocks: 16 → 32, rebuilt from the 16 extension chunks only", S(Z.rsRecover(Z.Fgl, rs16.extension.map((y, i) => [16 + i, y]), 16, 32).data), S(data16));
near("DAS: 30 samples at f = ½", Z.dasConfidence(30, 0.5), 1 - 2 ** -30, 1e-15);
eq("samples for 1 − 10⁻⁹ at f = ½", Z.samplesForConfidence(1 - 1e-9, 0.5), 30);
eq("samples for 1 − 10⁻⁹ at f = ¾ (2-D)", Z.samplesForConfidence(1 - 1e-9, 0.75), 73);
ok("1-D max hidden-yet-unrecoverable availability just under ½", Z.das1dMaxAvailable(64) < 0.5 && Z.das1dMaxAvailable(64) > 0.49);
near("2-D (k = 64) max availability ≈ 0.742", Z.das2dMaxAvailable(64), 0.74212646484375);

// --- G. privacy toys ---
const alice = Z.shieldedKey("alice"), bob = Z.shieldedKey("bob"), pool = Z.shieldedPool();
const nA = Z.makeNote({ value: 10, ownerPk: alice.pk, tag: "alice-1" });
pool.deposit(Z.makeNote({ value: 3, ownerPk: bob.pk, tag: "bob-0" }));
pool.deposit(nA);
const outs = [{ value: 7, ownerPk: bob.pk }, { value: 2, ownerPk: alice.pk }];
ok("imbalanced spend (10 ≠ 7 + 2 + 2) rejected", !pool.spend({ note: nA, nsk: alice.nsk, outputs: outs, fee: 2 }).ok);
ok("negative output rejected", !pool.spend({ note: nA, nsk: alice.nsk, outputs: [{ value: 12, ownerPk: bob.pk }, { value: -3, ownerPk: alice.pk }], fee: 1 }).ok);
ok("wrong spending key rejected", !pool.spend({ note: nA, nsk: bob.nsk, outputs: outs, fee: 1 }).ok);
ok("note that was never deposited rejected", !pool.spend({ note: Z.makeNote({ value: 10, ownerPk: alice.pk, tag: "fake" }), nsk: alice.nsk, outputs: outs, fee: 1 }).ok);
const sp = pool.spend({ note: nA, nsk: alice.nsk, outputs: outs, fee: 1 });
ok("valid spend 10 = 7 + 2 + fee 1", sp.ok && sp.publicView.newCommitments.length === 2 && pool.commitments().length === 4);
ok("public view carries no values or owners", !/"(value|ownerPk|inputValues)"/.test(JSON.stringify(sp.publicView, (_, v) => (typeof v === "bigint" ? v.toString() : v))));
ok("nullifier is unlinkable to the commitment without the key", sp.publicView.nullifier !== Z.noteCommit(nA) && sp.publicView.nullifier === Z.nullifier({ nsk: alice.nsk, rho: nA.rho }));
const ds = pool.spend({ note: nA, nsk: alice.nsk, outputs: outs, fee: 1 });
ok("double spend rejected (nullifier seen)", !ds.ok && /double spend/.test(ds.reason));
ok("recipient can spend the note they received", pool.spend({ note: sp.hiddenView.outputs[0], nsk: bob.nsk, outputs: [{ value: 7, ownerPk: alice.pk }], fee: 0 }).ok);
const mx = Z.mixer({ denomination: 10n ** 17n, seed: 7 }), deps = Array.from({ length: 5 }, () => mx.deposit());
const wd = mx.withdraw(deps[2].note, "0xfresh");
ok("mixer withdraw ok; public view shows only nullifierHash + recipient", wd.ok && wd.publicView.recipient === "0xfresh" && !JSON.stringify(wd.publicView, (_, v) => (typeof v === "bigint" ? v.toString() : v)).includes(deps[2].commitment));
ok("mixer double withdraw rejected", !mx.withdraw(deps[2].note, "0xother").ok);
ok("mixer rejects a note that was never deposited", !mx.withdraw({ secret: "0x01", nullifier: "0x02" }, "0xfresh").ok);
ok("anonymity set = 5 deposits, 1 withdrawn, balance 4 × 0.1 ETH", mx.anonymitySet().size === 5 && mx.anonymitySet().withdrawn === 1 && mx.balance() === 4n * 10n ** 17n);
near("entropy of 100 deposits", Z.anonymityEntropyBits(100), 6.643856189774724);
near("entropy of 10,000 deposits", Z.anonymityEntropyBits(10000), 13.287712379549449);
near("heuristics cut 10,000 to 4 → 25%", Z.linkProbability(4, 10000).probability, 0.25);

// --- H. hash-based signatures ---
const L = Z.lamportKeygen("crypto-path:remi"), ls = Z.lamportSign(L, "pay sam 1 ETH");
ok("Lamport sizes: pk 16 KB, sig 8 KB", L.sizes.pk === 16384 && L.sizes.sig === 8192 && ls.bytes === 8192);
ok("Lamport round-trip", Z.lamportVerify(L, "pay sam 1 ETH", ls));
ok("Lamport: tampered message fails", !Z.lamportVerify(L, "pay sam 9 ETH", ls));
const lsBad = ls.sig.slice(); lsBad[17] = new Uint8Array(32);
ok("Lamport: tampered signature fails", !Z.lamportVerify(L, "pay sam 1 ETH", lsBad));
const fg = Z.lamportForgeryAfterTwo(L, "pay sam 1 ETH", "pay remi 2 ETH");
ok("Lamport reuse: ~half the positions leak both secrets; forged digest verifies", fg.knownBoth > 100 && fg.knownBoth + fg.constrained === 256 && fg.digestForgeryVerifies);
const L16 = Z.lamportKeygen("crypto-path:toy", 16), fg16 = Z.lamportForgeryAfterTwo(L16, "pay sam 1 ETH", "pay remi 2 ETH");
ok("16-bit toy Lamport: two signatures → a real forged message", fg16.messageForgeryVerifies && !["pay sam 1 ETH", "pay remi 2 ETH"].includes(fg16.forgedMessage));
const W = Z.wotsKeygen("crypto-path:remi"), wsig = Z.wotsSign(W, "pay sam 1 ETH");
ok("WOTS w = 16: 67 chains, pk/sig 2144 bytes", Z.WOTS.len === 67 && W.sizes.pk === 2144 && W.sizes.sig === 2144 && wsig.sig.length === 67);
ok("WOTS checksum = Σ(15 − d_i) fits 3 hex digits", Z.wotsDigits("x").checksum === Z.wotsDigits("x").msgDigits.reduce((s, d) => s + 15 - d, 0) && Z.wotsDigits("x").digits.length === 67);
ok("WOTS round-trip", Z.wotsVerify(W, "pay sam 1 ETH", wsig));
ok("WOTS: tampered message fails", !Z.wotsVerify(W, "pay sam 2 ETH", wsig));
const wBad = wsig.sig.slice(); wBad[5] = new Uint8Array(32);
ok("WOTS: tampered signature fails", !Z.wotsVerify(W, "pay sam 1 ETH", wBad));
const bump = Z.wotsBumpAttack(W, "pay sam 1 ETH", wsig);
ok("WOTS without checksum is forgeable by hashing forward; with checksum it is not", bump.withoutChecksumVerifies && !bump.withChecksumVerifies);
ok("Grover halves 256 → 128 bits", Z.groverSpeedup(256).quantumSecurityBits === 128);
ok("Shor breaks ECDSA/Schnorr/BLS/RSA, not hash-based", ["ECDSA", "Schnorr", "BLS", "RSA"].every(Z.shorBreaks) && ["Lamport", "WOTS", "hash-based", "SPHINCS+"].every((s) => Z.shorBreaks(s) === false));

console.log(`_zk.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
