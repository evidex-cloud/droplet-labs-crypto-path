// _defi.js — Crypto Path shared engine, part 3: DeFi and crypto-economics math (pure JS, synchronous, deterministic, no DOM).
// Every lesson demo and every worked example computes with THIS file, so numbers agree across the course.
// Self-test: node tools/test_defi.mjs (hand-computed values, Uniswap v2/v3 contract vectors, invariants). API: _research/api-defi.md
//
//  • A. AMMs: Uniswap v2 constant product (floats + exact Solidity BigInt), LP shares, impermanent loss; Uniswap v3/v4 ticks,
//       exact TickMath sqrtPriceX96, liquidity ⇄ amounts, in-range swaps, capital efficiency; Curve StableSwap; LVR
//  • B. Lending (health factor, liquidation price, kinked rates, APR ⇄ APY, liquidations) and oracles (median, TWAPs, updates)
//  • C. Perps (PnL, liquidation price, Hyperliquid funding)   • D. Staking & consensus economics (ETH issuance, BFT, slashing)
//  • E. MEV (sandwich, two-pool arbitrage, builder auction)    • F. Tokenomics (vesting, supply, emissions, bonding curves, pump.fun)
//  • G. Prediction markets (LMSR, FPMM, scoring, Kelly) and governance (quadratic voting/funding, quorum, flash-loan votes)
//  • H. HARBOR — the course's running example (token HBR) and harborNumbers(), the "standard numbers" writers quote
//
// Conventions: amounts are Numbers in human units (1.5 = 1.5 tokens) unless the function name ends in "Exact" or the inputs are
// BigInt — then they are integer base units, exactly like the contract. Rates and fractions are decimals (0.05 = 5%); fees are basis
// points (30 bps = 0.30%). A constant-product pool {x, y} holds x BASE tokens and y QUOTE tokens; its spot price is y / x (quote
// per base; for the HBR/USDC pool: USDC per HBR). Scalar results are Numbers; results with several parts are plain objects.
import { clamp } from "./_eth.js";
export { clamp, rng, fmtUsd, fmtPct, fmtNum } from "./_eth.js";

const BPS = 10_000;
const gammaOf = (feeBps) => 1 - feeBps / BPS; // share of the input that is actually swapped
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const isBig = (v) => typeof v === "bigint";

/* =============================== A1. Constant product (Uniswap v2) =============================== */
// out = a·γ·R_out / (R_in + a·γ),  γ = 1 − fee  (x·y = k on the fee-adjusted input; the fee stays in the pool)
export function cpGetAmountOut(amountIn, reserveIn, reserveOut, feeBps = 30) {
  const a = amountIn * gammaOf(feeBps);
  return (a * reserveOut) / (reserveIn + a);
}
// exact UniswapV2Library.getAmountOut (BigInt, rounds down): a·997·R_out / (R_in·1000 + a·997); feeBps generalises 997/1000
export function cpGetAmountOutExact(amountIn, reserveIn, reserveOut, feeBps = 30n) {
  const a = BigInt(amountIn), rIn = BigInt(reserveIn), rOut = BigInt(reserveOut);
  if (a <= 0n) throw new Error("UniswapV2Library: INSUFFICIENT_INPUT_AMOUNT");
  if (rIn <= 0n || rOut <= 0n) throw new Error("UniswapV2Library: INSUFFICIENT_LIQUIDITY");
  const aWithFee = a * (10000n - BigInt(feeBps)); // 30 bps → a·9970 / (R_in·10000 + a·9970) ≡ the 997/1000 form (same floor)
  return (aWithFee * rOut) / (rIn * 10000n + aWithFee);
}
// input needed for a given output: a = R_in·out / ((R_out − out)·γ)
export function cpGetAmountIn(amountOut, reserveIn, reserveOut, feeBps = 30) {
  if (amountOut >= reserveOut) return Infinity;
  return (reserveIn * amountOut) / ((reserveOut - amountOut) * gammaOf(feeBps));
}
// exact UniswapV2Library.getAmountIn (BigInt, rounds up): R_in·out·1000 / ((R_out − out)·997) + 1
export function cpGetAmountInExact(amountOut, reserveIn, reserveOut, feeBps = 30n) {
  const o = BigInt(amountOut), rIn = BigInt(reserveIn), rOut = BigInt(reserveOut);
  if (o <= 0n) throw new Error("UniswapV2Library: INSUFFICIENT_OUTPUT_AMOUNT");
  if (o >= rOut) throw new Error("UniswapV2Library: INSUFFICIENT_LIQUIDITY");
  return (rIn * o * 10000n) / ((rOut - o) * (10000n - BigInt(feeBps))) + 1n;
}
// one swap on pool {x, y, feeBps}; dir "xToY" sells x (base) for y, "yToX" buys x with y. Prices are quote per base (y/x).
//   priceImpact = execution vs spot with the fee excluded = a·γ / (R_in + a·γ); effectiveCost includes the fee
export function cpSwap(pool, amountIn, dir = "xToY") {
  const { x, y, feeBps = 30 } = pool, sellX = dir === "xToY";
  const [rIn, rOut] = sellX ? [x, y] : [y, x];
  const eff = amountIn * gammaOf(feeBps), out = (eff * rOut) / (rIn + eff);
  const newPool = sellX ? { ...pool, x: x + amountIn, y: y - out } : { ...pool, x: x - out, y: y + amountIn };
  const spotBefore = y / x, spotAfter = newPool.y / newPool.x;
  return {
    dir, amountIn, out, newPool, spotBefore, spotAfter,
    execPrice: sellX ? out / amountIn : amountIn / out,       // quote per base actually paid / received
    priceImpact: eff / (rIn + eff),                           // fee excluded
    effectiveCost: 1 - out / ((amountIn * rOut) / rIn),       // shortfall vs spot, fee included
    spotChange: spotAfter / spotBefore - 1,
    feePaid: amountIn - eff,                                  // in the input token; it stays in the pool (k grows)
    kBefore: x * y, kAfter: newPool.x * newPool.y,
  };
}
// Babylonian integer square root, as in Uniswap v2 Math.sqrt
export function isqrt(n) {
  n = BigInt(n);
  if (n < 0n) throw new Error("negative");
  if (n < 4n) return n === 0n ? 0n : 1n;
  let z = n, x = n / 2n + 1n;
  while (x < z) { z = x; x = (n / x + x) / 2n; }
  return z;
}
// add liquidity to {x, y, totalSupply}. First deposit: shares = √(dx·dy) − MINIMUM_LIQUIDITY (locked forever at address 0);
// later deposits: router tops up at the pool ratio, shares = min(dx·T/x, dy·T/y), the excess is refunded.
// MINIMUM_LIQUIDITY is 1000 base units: 1000n for BigInt inputs, 1e-15 LP tokens (1000 wei of an 18-decimal token) for Numbers.
export function cpAddLiquidity(pool, dx, dy, { minimumLiquidity } = {}) {
  const big = isBig(dx), Z = big ? 0n : 0, T = pool.totalSupply ?? Z, minL = minimumLiquidity ?? (big ? 1000n : 1e-15);
  let shares, locked = Z, usedX = dx, usedY = dy, newT;
  if (!T) {
    const root = big ? isqrt(dx * dy) : Math.sqrt(dx * dy);
    if (root <= minL) throw new Error("UniswapV2: INSUFFICIENT_LIQUIDITY_MINTED");
    shares = root - minL; locked = minL; newT = root;
  } else {
    const dyOpt = (dx * pool.y) / pool.x; // UniswapV2Library.quote
    if (dyOpt <= dy) usedY = dyOpt; else usedX = (dy * pool.x) / pool.y;
    const s1 = (usedX * T) / pool.x, s2 = (usedY * T) / pool.y;
    shares = s1 < s2 ? s1 : s2; newT = T + shares;
  }
  return {
    shares, locked, usedX, usedY, refundX: dx - usedX, refundY: dy - usedY,
    poolShare: big ? Number(shares) / Number(newT) : shares / newT, // the depositor's fraction of the pool afterwards
    newPool: { ...pool, x: pool.x + usedX, y: pool.y + usedY, totalSupply: newT },
  };
}
// burn LP shares: dx = shares·x / T, dy = shares·y / T (rounded down for BigInt)
export function cpRemoveLiquidity(pool, shares) {
  const T = pool.totalSupply, dx = (shares * pool.x) / T, dy = (shares * pool.y) / T;
  return { dx, dy, newPool: { ...pool, x: pool.x - dx, y: pool.y - dy, totalSupply: T - shares } };
}
// impermanent loss of a full-range constant-product LP vs holding, r = P_new / P_old:  IL = 2√r / (1 + r) − 1  (≤ 0)
export const impermanentLoss = (r) => (2 * Math.sqrt(r)) / (1 + r) - 1;
// LP position that started as x base + y quote, after the price moves to `price` (no fees): x' = √(k/P), y' = √(kP), value = 2√(kP)
export function lpValue({ x, y, price }) {
  const k = x * y;
  return { x: Math.sqrt(k / price), y: Math.sqrt(k * price), value: 2 * Math.sqrt(k * price) };
}
// value of simply holding the same x and y: x·P + y
export const holdValue = ({ x, y, price }) => x * price + y;

/* =============================== A2. Concentrated liquidity (Uniswap v3/v4) =============================== */
export const MIN_TICK = -887272, MAX_TICK = 887272;
export const MIN_SQRT_RATIO = 4295128739n, MAX_SQRT_RATIO = 1461446703485210103287273052203988822378723970342n;
export const Q96 = 1n << 96n;
// price at a tick: P = 1.0001^t (raw token1-per-token0 units)
export const tickToPrice = (t) => 1.0001 ** t;
// tick below a price: ⌊log_1.0001 P⌋ (a 1e-9-tick tolerance absorbs float error, so priceToTick(tickToPrice(t)) = t)
export const priceToTick = (p) => Math.floor(Math.log(p) / Math.log(1.0001) + 1e-9);
// TickMath.getSqrtRatioAtTick, bit for bit: √(1.0001^t)·2^96 as Q64.96, rounded up. Each constant is 2^128 / 1.0001^(2^(k−1)).
const TICK_RATIOS = [
  0xfff97272373d413259a46990580e213an, 0xfff2e50f5f656932ef12357cf3c7fdccn, 0xffe5caca7e10e4e61c3624eaa0941cd0n,
  0xffcb9843d60f6159c9db58835c926644n, 0xff973b41fa98c081472e6896dfb254c0n, 0xff2ea16466c96a3843ec78b326b52861n,
  0xfe5dee046a99a2a811c461f1969c3053n, 0xfcbe86c7900a88aedcffc83b479aa3a4n, 0xf987a7253ac413176f2b074cf7815e54n,
  0xf3392b0822b70005940c7a398e4b70f3n, 0xe7159475a2c29b7443b29c7fa6e889d9n, 0xd097f3bdfd2022b8845ad8f792aa5825n,
  0xa9f746462d870fdf8a65dc1f90e061e5n, 0x70d869a156d2a1b890bb3df62baf32f7n, 0x31be135f97d08fd981231505542fcfa6n,
  0x9aa508b5b7a84e1c677de54f3e99bc9n, 0x5d6af8dedb81196699c329225ee604n, 0x2216e584f5fa1ea926041bedfe98n, 0x48a170391f7dc42444e8fa2n,
];
// sqrtPriceX96 at a tick: start from 2^128 (or bit 0), multiply in one constant per set bit of |t|, invert for t > 0, Q128.128 → Q64.96
export function tickToSqrtPriceX96(tick) {
  const abs = BigInt(Math.abs(tick));
  if (!Number.isInteger(tick) || abs > BigInt(MAX_TICK)) throw new Error("TickMath: T");
  let ratio = abs & 1n ? 0xfffcb933bd6fad37aa2d162d1a594001n : 1n << 128n;
  TICK_RATIOS.forEach((m, k) => { if (abs & (1n << BigInt(k + 1))) ratio = (ratio * m) >> 128n; });
  if (tick > 0) ratio = ((1n << 256n) - 1n) / ratio;
  return (ratio >> 32n) + (ratio % (1n << 32n) === 0n ? 0n : 1n);
}
// TickMath.getTickAtSqrtRatio: the greatest tick with getSqrtRatioAtTick(tick) ≤ sqrtPriceX96 (exact, by binary search)
export function sqrtPriceX96ToTick(sqrtPriceX96) {
  const s = BigInt(sqrtPriceX96);
  if (s < MIN_SQRT_RATIO || s >= MAX_SQRT_RATIO) throw new Error("TickMath: R");
  let lo = MIN_TICK, hi = MAX_TICK; // ratio(lo) ≤ s < ratio(hi)
  while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (tickToSqrtPriceX96(mid) <= s) lo = mid; else hi = mid; }
  return lo;
}
// human price of token0 in token1: (sqrtPriceX96 / 2^96)² · 10^(dec0 − dec1)
export const sqrtPriceX96ToPrice = (sqrtPriceX96, dec0 = 18, dec1 = 18) => (Number(sqrtPriceX96) / 2 ** 96) ** 2 * 10 ** (dec0 - dec1);
// inverse (float precision, ~15 digits): sqrtPriceX96 = √(P · 10^(dec1 − dec0)) · 2^96
export const priceToSqrtPriceX96 = (price, dec0 = 18, dec1 = 18) => BigInt(Math.round(Math.sqrt(price * 10 ** (dec1 - dec0)) * 2 ** 96));
// liquidity from amounts (x = token0, y = token1, real prices): below range L = x·√Pa√Pb/(√Pb−√Pa); above L = y/(√Pb−√Pa);
// in range L = min(x·√P√Pb/(√Pb−√P), y/(√P−√Pa)) — the scarcer token limits L
export function liquidityForAmounts(P, Pa, Pb, x, y) {
  const s = Math.sqrt(P), sa = Math.sqrt(Pa), sb = Math.sqrt(Pb);
  let L, limitedBy;
  if (P <= Pa) { L = (x * sa * sb) / (sb - sa); limitedBy = "x"; }
  else if (P >= Pb) { L = y / (sb - sa); limitedBy = "y"; }
  else { const Lx = (x * s * sb) / (sb - s), Ly = y / (s - sa); L = Math.min(Lx, Ly); limitedBy = Lx <= Ly ? "x" : "y"; }
  return { L, limitedBy, ...amountsForLiquidity(L, P, Pa, Pb) };
}
// amounts held by liquidity L: in range x = L(1/√P − 1/√Pb), y = L(√P − √Pa); below range all x; above range all y
export function amountsForLiquidity(L, P, Pa, Pb) {
  const s = clamp(Math.sqrt(P), Math.sqrt(Pa), Math.sqrt(Pb)), sa = Math.sqrt(Pa), sb = Math.sqrt(Pb);
  return { x: L * (1 / s - 1 / sb), y: L * (s - sa) };
}
// capital efficiency vs a full-range (v2) position with the same liquidity: 2√P / (2√P − √Pa − P/√Pb);
// for a range centred geometrically on P (P = √(Pa·Pb)) this is 1 / (1 − (Pa/Pb)^¼)
export function capitalEfficiency(Pa, Pb, P = Math.sqrt(Pa * Pb)) {
  const s = Math.sqrt(P);
  return (2 * s) / (2 * s - Math.sqrt(Pa) - P / Math.sqrt(Pb));
}
// a v3 position worth `deposit` (in token1) at P0 on [Pa, Pb]; value curve helpers for charts. L = deposit / value-per-unit-L.
export function v3Position({ Pa, Pb, P0, deposit }) {
  const unit = amountsForLiquidity(1, P0, Pa, Pb), L = deposit / (unit.x * P0 + unit.y);
  const x0 = unit.x * L, y0 = unit.y * L;
  const amountsAt = (P) => amountsForLiquidity(L, P, Pa, Pb);
  const valueAt = (P) => { const a = amountsAt(P); return a.x * P + a.y; };
  const holdAt = (P) => x0 * P + y0;
  const v2ValueAt = (P) => deposit * Math.sqrt(P / P0); // full-range LP with the same deposit
  const ilAt = (P) => valueAt(P) / holdAt(P) - 1;
  const curve = (prices) => prices.map((P) => ({ P, value: valueAt(P), hold: holdAt(P), v2: v2ValueAt(P), il: ilAt(P) }));
  return { L, x0, y0, Pa, Pb, P0, deposit, efficiency: capitalEfficiency(Pa, Pb, P0), amountsAt, valueAt, holdAt, v2ValueAt, ilAt, curve };
}
// swap inside one range (no tick crossed): y in → √P' = √P + Δy·γ/L, x out = L(1/√P − 1/√P');
// x in → 1/√P' = 1/√P + Δx·γ/L, y out = L(√P − √P'). crossesRange warns when P' leaves [Pa, Pb].
export function v3SwapInRange(L, P, { dx, dy, feeBps = 0, Pa, Pb } = {}) {
  const g = gammaOf(feeBps), s = Math.sqrt(P), yIn = dy != null, amountIn = yIn ? dy : dx, e = amountIn * g;
  const s1 = yIn ? s + e / L : (L * s) / (L + e * s);
  const out = yIn ? L * (1 / s - 1 / s1) : L * (s - s1), P1 = s1 * s1;
  return {
    dir: yIn ? "yToX" : "xToY", amountIn, out, P0: P, P1, sqrtP0: s, sqrtP1: s1,
    execPrice: yIn ? amountIn / out : out / amountIn,        // token1 per token0
    priceImpact: 1 - Math.min(s, s1) / Math.max(s, s1),      // fee excluded; equals cpSwap's on the virtual reserves
    feePaid: amountIn - e,
    crossesRange: (Pa != null && P1 < Pa) || (Pb != null && P1 > Pb), // then the real swap would cross a tick: result invalid
  };
}

/* =============================== A3. StableSwap (Curve) =============================== */
// A is Curve's on-chain `A` (code: Ann = A·n; the whitepaper's χ-form uses A·n^n, so A_code = A_paper·n^(n−1)).
// Invariant: Ann·Σx + D = Ann·D + D^(n+1) / (n^n·Πx).  get_D: Newton, D ← (Ann·S + n·D_P)·D / ((Ann − 1)·D + (n + 1)·D_P)
export function stableswapD(balances, A) {
  const n = balances.length, S = sum(balances), Ann = A * n;
  if (S === 0) return 0;
  let D = S;
  for (let it = 0; it < 255; it++) {
    let DP = D;
    for (const x of balances) DP = (DP * D) / (x * n);
    const prev = D;
    D = ((Ann * S + DP * n) * D) / ((Ann - 1) * D + (n + 1) * DP);
    if (Math.abs(D - prev) <= 1e-13 * D) break; // Curve stops at |ΔD| ≤ 1 wei; floats use a relative tolerance
  }
  return D;
}
// get_y: the new balance of coin j after coin i is set to xNew, holding D fixed. Newton on y² + (b − D)·y = c
export function stableswapGetY(i, j, xNew, balances, A) {
  const n = balances.length, D = stableswapD(balances, A), Ann = A * n;
  let c = D, S = 0;
  for (let k = 0; k < n; k++) {
    if (k === j) continue;
    const x = k === i ? xNew : balances[k];
    S += x; c = (c * D) / (x * n);
  }
  c = (c * D) / (Ann * n);
  const b = S + D / Ann;
  let y = D;
  for (let it = 0; it < 255; it++) { const prev = y; y = (y * y + c) / (2 * y + b - D); if (Math.abs(y - prev) <= 1e-13 * y) break; }
  return y;
}
// marginal price of coin i in coin j (j received per i sold): (Ann + D_P/x_i) / (Ann + D_P/x_j), D_P = D^(n+1)/(n^n·Πx)
export function stableswapPrice(balances, A, i = 0, j = 1) {
  const n = balances.length, D = stableswapD(balances, A), Ann = A * n;
  let DP = D;
  for (const x of balances) DP = (DP * D) / (x * n);
  return (Ann + DP / balances[i]) / (Ann + DP / balances[j]);
}
// exchange(i, j, dx): dy = x_j − get_y(...), fee = dy·fee (taken from the output, stays in the pool; admin share ignored)
export function stableswapSwap(balances, A, i, j, dx, feeBps = 4) {
  const xNew = balances[i] + dx, y = stableswapGetY(i, j, xNew, balances, A);
  const dyRaw = balances[j] - y, fee = (dyRaw * feeBps) / BPS, out = dyRaw - fee;
  const newBalances = balances.slice();
  newBalances[i] = xNew; newBalances[j] = balances[j] - out;
  const spotBefore = stableswapPrice(balances, A, i, j);
  return {
    out, fee, dyBeforeFee: dyRaw, newBalances, spotBefore, spotAfter: stableswapPrice(newBalances, A, i, j),
    execPrice: out / dx, priceImpact: 1 - dyRaw / dx / spotBefore, // price impact excludes the fee, like cpSwap
  };
}
// the same trade (sell dx of coin 0 for coin 1) on StableSwap vs constant product with the same reserves and fee
export function stableswapVsCp(balances, A, dx, feeBps = 4) {
  const stable = stableswapSwap(balances, A, 0, 1, dx, feeBps), cp = cpSwap({ x: balances[0], y: balances[1], feeBps }, dx, "xToY");
  return { stable, cp, extraOutStable: stable.out - cp.out };
}

/* =============================== A4. Loss-versus-rebalancing (LVR) =============================== */
// Milionis–Moallemi–Roughgarden–Zhang (2022): a full-range constant-product LP loses σ²/8 of pool value per year to arbitrageurs
export const lvrPerYear = (sigma, V) => ((sigma * sigma) / 8) * V;
// LP net APR ≈ fee APR − σ²/8 (fees must beat LVR)
export const lpNetAPR = ({ feeAPR, sigma }) => ({ feeAPR, lvrAPR: (sigma * sigma) / 8, netAPR: feeAPR - (sigma * sigma) / 8 });

/* =============================== B1. Lending =============================== */
// health factor HF = Σ value·LT / debt (Aave); HF < 1 → liquidatable
export function healthFactor(collaterals, debtUSD) {
  const weighted = sum(collaterals.map((c) => c.valueUSD * c.liqThreshold)); // "liquidation-adjusted" collateral
  return debtUSD > 0 ? weighted / debtUSD : Infinity;
}
// borrowing power Σ value·LTV, minus existing debt
export const maxBorrow = (collaterals, debtUSD = 0) => Math.max(0, sum(collaterals.map((c) => c.valueUSD * c.ltv)) - debtUSD);
// collateral price at which HF = 1: P_liq = debt / (amount · LT)
export const liquidationPrice = ({ collateralAmount, liqThreshold, debtUSD }) => debtUSD / (collateralAmount * liqThreshold);
// U = borrowed / supplied
export const utilization = (borrowed, supplied) => (supplied > 0 ? borrowed / supplied : 0);
// kinked (piecewise-linear) borrow rate: U ≤ U* → base + slope1·U/U*;  U > U* → base + slope1 + slope2·(U − U*)/(1 − U*)
export function kinkedRate(U, { base = 0, slope1, slope2, optimal }) {
  return U <= optimal ? base + (slope1 * U) / optimal : base + slope1 + (slope2 * (U - optimal)) / (1 - optimal);
}
// what suppliers earn: borrowRate · U · (1 − reserveFactor)
export const supplyRate = (borrowRate, U, reserveFactor = 0) => borrowRate * U * (1 - reserveFactor);
// APY = (1 + APR/n)^n − 1  (n = Infinity → e^APR − 1)
export function aprToApy(apr, periodsPerYear = 365) {
  if (periodsPerYear === Infinity) return Math.expm1(apr);
  return (1 + apr / periodsPerYear) ** periodsPerYear - 1;
}
// APR = n·((1 + APY)^(1/n) − 1)  (n = Infinity → ln(1 + APY))
export function apyToApr(apy, periodsPerYear = 365) {
  if (periodsPerYear === Infinity) return Math.log1p(apy);
  return periodsPerYear * ((1 + apy) ** (1 / periodsPerYear) - 1);
}
// one liquidation call: repay closeFactor·debt, seize repay·(1 + bonus) of collateral (capped at the collateral).
// Aave v3 lets 100% be closed when HF < 0.95 — pass closeFactor: 1 to model that.
export function liquidate({ debtUSD, collateralUSD, closeFactor = 0.5, bonus = 0.05, liqThreshold }) {
  const hfBefore = (collateralUSD * liqThreshold) / debtUSD;
  if (!(hfBefore < 1)) {
    return { liquidatable: false, hfBefore, repay: 0, seized: 0, liquidatorProfit: 0,
      newDebt: debtUSD, newCollateral: collateralUSD, newHF: hfBefore };
  }
  let repay = debtUSD * closeFactor, seized = repay * (1 + bonus);
  if (seized > collateralUSD) { seized = collateralUSD; repay = seized / (1 + bonus); } // not enough collateral left
  const newDebt = debtUSD - repay, newCollateral = collateralUSD - seized;
  return {
    liquidatable: true, hfBefore, repay, seized, liquidatorProfit: seized - repay, newDebt, newCollateral,
    newHF: newDebt > 0 ? (newCollateral * liqThreshold) / newDebt : Infinity,
  };
}

/* =============================== B2. Oracles =============================== */
// median (even count → mean of the two middle values); robust to < 50% bad reporters
export function median(xs) {
  const s = xs.slice().sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
// walk a step function: each sample's value holds from its t until the next sample (or `now`); calls f(value, seconds) in the window
function stepWindow(samples, win, now, f) {
  const s = samples.slice().sort((a, b) => a.t - b.t), start = now - win;
  let covered = 0;
  s.forEach((p, k) => {
    const t0 = Math.max(p.t, start), t1 = Math.min(k + 1 < s.length ? s[k + 1].t : now, now);
    if (t1 > t0) { f(p.price, t1 - t0); covered += t1 - t0; }
  });
  return covered;
}
// time-weighted average price over [now − window, now]: Σ price·Δt / Σ Δt (like Uniswap v2's cumulative-price oracle)
export function twap(samples, win, now = samples[samples.length - 1].t) {
  let area = 0;
  const covered = stepWindow(samples, win, now, (p, dt) => { area += p * dt; });
  return covered ? area / covered : NaN;
}
// Uniswap v3 oracle: time-weighted mean TICK, rounded toward −∞, then price = 1.0001^tick (a geometric mean, ≤ the arithmetic TWAP)
export function geometricTwap(samples, win, now = samples[samples.length - 1].t) {
  let tickArea = 0, logArea = 0;
  const covered = stepWindow(samples, win, now, (p, dt) => { tickArea += priceToTick(p) * dt; logArea += Math.log(p) * dt; });
  const tick = Math.floor(tickArea / covered);
  return { tick, price: tickToPrice(tick), geometricMean: Math.exp(logArea / covered) };
}
// push-oracle rule (Chainlink style): update when |Δ| ≥ deviation threshold OR the heartbeat has elapsed
// (defaults 0.5% / 1 hour are illustrative; every feed sets its own)
export function shouldUpdate({ last, current, deviationBps = 50, lastTime, now, heartbeat = 3600 }) {
  const dev = (Math.abs(current - last) / last) * BPS, moved = dev >= deviationBps, stale = now - lastTime >= heartbeat;
  return { update: moved || stale, reason: moved ? "deviation" : stale ? "heartbeat" : null, deviationBps: dev, age: now - lastTime };
}
// capital to move a CP pool's spot by a factor m in one swap (fee stays in the pool). Buy side (m > 1), spend quote d:
//   (y + d)(y + γd) = m·y²  →  d = y·(−(1+γ) + √((1+γ)² + 4γ(m − 1))) / (2γ);  sell side (m < 1) is the mirror image in x
export function cpManipulationCost({ x, y, targetPriceMultiple: m, feeBps = 30 }) {
  const g = gammaOf(feeBps), buy = m >= 1, R = buy ? y : x, t = buy ? m : 1 / m;
  const amountIn = (R * (-(1 + g) + Math.sqrt((1 + g) ** 2 + 4 * g * (t - 1)))) / (2 * g);
  const sw = cpSwap({ x, y, feeBps }, amountIn, buy ? "yToX" : "xToY");
  const back = cpSwap(sw.newPool, sw.out, buy ? "xToY" : "yToX"); // undo it at once: what the round trip really costs
  return {
    side: buy ? "buy" : "sell", tokenIn: buy ? "y" : "x", amountIn, amountOut: sw.out,
    newPool: sw.newPool, newPrice: sw.spotAfter, priceMultiple: sw.spotAfter / (y / x),
    roundTripLoss: amountIn - back.out, // in the input token: fees + curvature, if nobody arbitrages in between
  };
}

/* =============================== C. Perpetual futures =============================== */
// linear perp PnL = (mark − entry)·size·(+1 long / −1 short); roe = PnL / initial margin (needs leverage)
export function perpPnl({ entry, mark, size, side = "long", leverage }) {
  const pnl = (side === "long" ? 1 : -1) * (mark - entry) * size, entryNotional = entry * size;
  return { pnl, pnlPct: pnl / entryNotional, roe: leverage ? (pnl * leverage) / entryNotional : undefined, notional: mark * size };
}
// isolated liquidation price, maintenance margin on MARK notional (Hyperliquid's formula):
//   long: entry·(1 − 1/lev)/(1 − mmr);  short: entry·(1 + 1/lev)/(1 + mmr)
export const perpLiqPrice = ({ entry, leverage, mmr = 0.005, side = "long" }) =>
  side === "long" ? (entry * (1 - 1 / leverage)) / (1 - mmr) : (entry * (1 + 1 / leverage)) / (1 + mmr);
// funding paid by longs to shorts (negative = shorts pay longs): notional · rate
export const fundingPayment = (notional, rate) => notional * rate;
// Hyperliquid premium sample: (max(impactBid − oracle, 0) − max(oracle − impactAsk, 0)) / oracle
export const hlPremium = ({ impactBid, impactAsk, oracle }) =>
  (Math.max(impactBid - oracle, 0) - Math.max(oracle - impactAsk, 0)) / oracle;
// Hyperliquid funding (docs, read 2026-09-27): 8-hour rate F = P + clamp(I − P, −0.05%, +0.05%), I = 0.01% per 8 h;
// paid every hour at F/8 (so the interest part is 0.00125%/h), capped at ±4% per hour. premium P = the hour's average premium.
// So |P − I| ≤ 0.05% → funding is just the interest; beyond that the premium passes through (minus the 0.05% band).
// apr is simple (hourly·24·365 = 10.95% at P = 0); the docs' "11.6% APR" is that compounded: aprToApy(0.1095, 8760).
export function hlFundingRate({ premium, interestHourly = 0.0000125, capHourly = 0.04, clampC = 0.0005 }) {
  const I8 = interestHourly * 8, rate8h = premium + clamp(I8 - premium, -clampC, clampC);
  const hourly = clamp(rate8h / 8, -capHourly, capHourly);
  return { rate8h, hourly, apr: hourly * 24 * 365, capped: Math.abs(rate8h / 8) > capHourly };
}
// annualised funding: rate per interval · intervals per day · 365 (hourly venues: 24, 8-hour venues: 3 — no default on purpose)
export function fundingAPR(ratePerInterval, intervalsPerDay) {
  if (!intervalsPerDay) throw new Error("fundingAPR: pass intervalsPerDay (24 for hourly funding, 3 for 8-hour)");
  return ratePerInterval * intervalsPerDay * 365;
}

/* =============================== D. Staking & consensus economics =============================== */
// consensus-spec constants (phase0/Altair/Electra, read 2026-09-27); balances in ETH
export const ETH_SPEC = {
  BASE_REWARD_FACTOR: 64, EFFECTIVE_BALANCE_INCREMENT: 1, GWEI_PER_ETH: 1e9, SECONDS_PER_SLOT: 12, SLOTS_PER_EPOCH: 32,
  EPOCHS_PER_DAY: 225, DAYS_PER_YEAR: 365.25, MIN_ACTIVATION_BALANCE: 32, MAX_EFFECTIVE_BALANCE_ELECTRA: 2048,
  MIN_SLASHING_PENALTY_QUOTIENT_ELECTRA: 4096, WHISTLEBLOWER_REWARD_QUOTIENT_ELECTRA: 4096,
  PROPORTIONAL_SLASHING_MULTIPLIER_BELLATRIX: 3, EPOCHS_PER_SLASHINGS_VECTOR: 8192,
};
// Altair: base_reward_per_increment = 10^9·64 / √(total Gwei). At ideal participation every increment earns it once per epoch,
// so issuance/epoch = 64·√(N·10^9) Gwei = 64·√N/√10^9 ETH;  × 225 × 365.25 epochs/year  →  K·√N,  K ≈ 166.32
const S = ETH_SPEC;
export const ETH_ISSUANCE_K = ((S.BASE_REWARD_FACTOR * Math.sqrt(S.GWEI_PER_ETH)) / S.GWEI_PER_ETH) * S.EPOCHS_PER_DAY * S.DAYS_PER_YEAR;
// ideal annual consensus issuance (ETH) with N ETH staked: K·√N (ignores integer rounding, missed duties, MEV and tips)
export const ethAnnualIssuance = (N) => ETH_ISSUANCE_K * Math.sqrt(N);
// ideal consensus-layer staking APR = issuance / N = K/√N (real APR: lower with imperfect participation, higher with MEV/tips)
export const ethStakingAPR = (N) => ETH_ISSUANCE_K / Math.sqrt(N);
// effective balance: whole ETH, capped at 2048 after Pectra (hysteresis ignored)
const effectiveBalance = (balance) => Math.min(Math.floor(balance), S.MAX_EFFECTIVE_BALANCE_ELECTRA);
// one validator's yearly reward: effective balance · APR
export const validatorYearlyReward = (balance, N) => effectiveBalance(balance) * ethStakingAPR(N);
// BFT with n validators: tolerates f = ⌊(n−1)/3⌋ faults; quorum = ⌊2n/3⌋ + 1 (= 2f+1 when n = 3f+1); any two quorums overlap in ≥ f+1
export function bftQuorum(n) {
  const f = Math.floor((n - 1) / 3), quorum = Math.floor((2 * n) / 3) + 1;
  return { n, f, quorum, haltWith: n - quorum + 1, overlap: 2 * quorum - n };
}
// Ethereum finality ≈ epochs · slotsPerEpoch · slotSeconds (2 epochs = 12.8 min)
export const finalityMinutes = ({ slotSeconds = 12, slotsPerEpoch = 32, epochs = 2 } = {}) => (slotSeconds * slotsPerEpoch * epochs) / 60;
// stake an attacker needs: > 1/3 halts finality, > 2/3 can finalize anything (and ≥ 1/3 of it gets slashed if it equivocates)
export function costToAttack({ totalStake, fraction = 1 / 3, price = 1 }) {
  const stake = totalStake * fraction;
  return { stake, usd: stake * price };
}
// Nakamoto coefficient: fewest entities whose combined share exceeds `threshold`
export function nakamotoCoefficient(shares, threshold = 1 / 3) {
  const tot = sum(shares), s = shares.map((v) => v / tot).sort((a, b) => b - a);
  let acc = 0;
  for (let k = 0; k < s.length; k++) { acc += s[k]; if (acc > threshold + 1e-12) return k + 1; }
  return Infinity;
}
// Herfindahl–Hirschman index: Σ(share in %)² (0–10,000); effectiveN = 1/Σs² ("equivalent number of equal-sized players")
export function hhi(shares) {
  const tot = sum(shares), n2 = sum(shares.map((v) => (v / tot) ** 2));
  return { hhi: n2 * 10_000, normalized: n2, effectiveN: 1 / n2 };
}
// liquid-staking token exchange rate = pooled ETH / shares (e.g. stETH per wstETH); rises as rewards accrue
export const lstExchangeRate = ({ pooledETH, shares }) => pooledETH / shares;
// slashing (Electra/Pectra): initial penalty = effBal/4096; correlation penalty ≈ min(3 × fraction of stake slashed in the 36-day
// window, 1) × effBal, applied ~18 days later; whistleblower gets effBal/4096. Missed-duty penalties while exiting are not included.
// (spec: penalty_per_increment = min(3·Σslashed, total) // (total // 1 ETH), times the validator's increments.)
export function slashingLoss({ balance, correlatedFraction = 0 }) {
  const eff = effectiveBalance(balance);
  const initial = eff / S.MIN_SLASHING_PENALTY_QUOTIENT_ELECTRA;
  const correlation = Math.min(S.PROPORTIONAL_SLASHING_MULTIPLIER_BELLATRIX * correlatedFraction, 1) * eff;
  const total = Math.min(initial + correlation, balance);
  return { effectiveBalance: eff, initial, correlation, total, remaining: balance - total,
    whistleblowerReward: eff / S.WHISTLEBLOWER_REWARD_QUOTIENT_ELECTRA };
}

/* =============================== E. MEV =============================== */
// sandwich a victim who buys base (x) with `victimIn` quote (y) and accepts ≥ victimMinOut (or out·(1 − slippage)).
// frontrunIn = the LARGEST front-run that still leaves the victim within slippage (bisection); profit = back-run proceeds − front-run
export function sandwich({ x, y, feeBps = 30, victimIn, victimMinOut, slippage = 0.01 }) {
  const out = (a, rIn, rOut) => cpGetAmountOut(a, rIn, rOut, feeBps);
  const victimOutNoAttack = out(victimIn, y, x), minOut = victimMinOut ?? victimOutNoAttack * (1 - slippage);
  const victimOutAfter = (F) => { const a = out(F, y, x); return out(victimIn, y + F, x - a); };
  let lo = 0, hi = y;
  if (victimOutNoAttack >= minOut) {
    while (victimOutAfter(hi) >= minOut) hi *= 2;
    for (let it = 0; it < 200; it++) { const mid = (lo + hi) / 2; if (victimOutAfter(mid) >= minOut) lo = mid; else hi = mid; }
    if (lo < y * 1e-12) lo = 0; // float noise: no real room to front-run
  }
  const F = lo, a = F > 0 ? out(F, y, x) : 0;                            // 1. attacker buys a base with F quote
  const x1 = x - a, y1 = y + F, v = out(victimIn, y1, x1);                // 2. victim buys at the worse price
  const x2 = x1 - v, y2 = y1 + victimIn, b = a > 0 ? out(a, x2, y2) : 0; // 3. attacker sells the a base back
  const x3 = x2 + a, y3 = y2 - b;
  return {
    frontrunIn: F, frontrunBaseOut: a, victimOut: v, victimOutNoAttack, minOut,
    victimLoss: victimOutNoAttack - v,                        // in base tokens
    victimLossPct: 1 - v / victimOutNoAttack,
    victimLossQuote: victimIn * (1 - v / victimOutNoAttack), // valued at the victim's own no-attack price
    backrunOut: b, attackerProfit: b - F, profitable: b - F > 0, // profit before gas and builder tips
    priceSteps: [
      { step: "start", price: y / x }, { step: "front-run", price: y1 / x1 },
      { step: "victim", price: y2 / x2 }, { step: "back-run", price: y3 / x3 },
    ],
    finalPool: { x: x3, y: y3, feeBps },
  };
}
// optimal arbitrage between two CP pools of the same pair: buy base where it is cheap (lo), sell where it is dear (hi).
// Two hops compose to out = γ²·Δ·x_lo·y_hi / (x_hi·y_lo + γΔ(x_hi + γ·x_lo)); d(out − Δ)/dΔ = 0 gives
//   Δ* = (γ·√(x_lo·y_lo·x_hi·y_hi) − x_hi·y_lo) / (γ·(x_hi + γ·x_lo))   (0 if the price gap is inside the fee band)
export function optimalArb(poolA, poolB, feeBps = 30) {
  const g = gammaOf(feeBps), pA = poolA.y / poolA.x, pB = poolB.y / poolB.x, aCheap = pA <= pB;
  const lo = aCheap ? poolA : poolB, hi = aCheap ? poolB : poolA;
  const amountIn = Math.max(0, (g * Math.sqrt(lo.x * lo.y * hi.x * hi.y) - hi.x * lo.y) / (g * (hi.x + g * lo.x)));
  if (amountIn === 0) {
    return { buyOn: null, sellOn: null, amountIn: 0, baseMoved: 0, amountOut: 0, profit: 0,
      priceBefore: { A: pA, B: pB }, priceAfter: { A: pA, B: pB }, newPoolA: poolA, newPoolB: poolB };
  }
  const buy = cpSwap({ ...lo, feeBps }, amountIn, "yToX"), sell = cpSwap({ ...hi, feeBps }, buy.out, "xToY");
  const [newA, newB] = aCheap ? [buy.newPool, sell.newPool] : [sell.newPool, buy.newPool];
  return {
    buyOn: aCheap ? "A" : "B", sellOn: aCheap ? "B" : "A", amountIn, baseMoved: buy.out, amountOut: sell.out,
    profit: sell.out - amountIn, priceBefore: { A: pA, B: pB }, priceAfter: { A: newA.y / newA.x, B: newB.y / newB.x },
    newPoolA: newA, newPoolB: newB,
  };
}
// MEV-Boost style sealed-bid first-price auction: the highest bid wins and that bid is paid to the proposer.
// bids: [{builder, bid, blockValue?}] → builderMargin = blockValue − bid when blockValue is given
export function mevAuction({ bids }) {
  const r = bids.slice().sort((a, b) => b.bid - a.bid), w = r[0];
  if (!w) return null;
  return { winner: w.builder ?? w.who, proposerPayment: w.bid, secondBid: r[1] ? r[1].bid : 0,
    builderMargin: w.blockValue != null ? w.blockValue - w.bid : undefined, ranking: r };
}

/* =============================== F. Tokenomics & launches =============================== */
// Vesting convention (monthly steps; month 0 = TGE): tgePct·total unlocks at TGE; the rest accrues linearly from TGE to month
// vestMonths but nothing is released before cliffMonths — at the cliff month the accrued amount unlocks at once.
//   unlocked(m) = tge + rest·min(m, vest)/vest for m ≥ cliff, tge for m < cliff  (vestMonths = 0 → rest unlocks at the cliff)
export function unlockedAt({ total, tgePct = 0, cliffMonths = 0, vestMonths = 0 }, month) {
  const m = Math.floor(month), tge = total * tgePct, rest = total - tge;
  if (m < 0) return 0;
  if (m < cliffMonths) return tge;
  return vestMonths > 0 ? tge + (rest * Math.min(m, vestMonths)) / vestMonths : total;
}
// cumulative unlocked amount at months 0..months (index = months since TGE)
export const vestingSchedule = ({ total, tgePct = 0, cliffMonths = 0, vestMonths = 0, months = Math.max(vestMonths, cliffMonths) }) =>
  Array.from({ length: months + 1 }, (_, m) => unlockedAt({ total, tgePct, cliffMonths, vestMonths }, m));
// circulating supply at a month = Σ unlocked over allocations [{name, total, tgePct, cliffMonths, vestMonths}]
export function circulatingSupply(allocations, month) {
  const byName = {};
  for (const a of allocations) byName[a.name] = unlockedAt(a, month);
  return { total: sum(Object.values(byName)), byName };
}
// fully diluted valuation = price · max supply
export const fdv = (price, maxSupply) => price * maxSupply;
// market cap = price · circulating supply
export const marketCap = (price, circ) => price * circ;
// float ratio = circulating / max supply (low float + high FDV = big future unlocks)
export const floatRatio = (circ, maxSupply) => circ / maxSupply;
// inflation = new tokens per year / current supply
export const inflationRate = (newTokensPerYear, supply) => newTokensPerYear / supply;
// geometric emissions: year t emits initial·(1 − decay)^(t−1); cumulative → initial/decay
export function emissionSchedule({ initial, decay, years }) {
  let cumulative = 0;
  return Array.from({ length: years }, (_, k) => {
    const emitted = initial * (1 - decay) ** k;
    cumulative += emitted;
    return { year: k + 1, emitted, cumulative };
  });
}
// buyback yield = revenue · share used for buybacks / market cap
export const buybackYield = ({ revenue, share, marketCap: mc }) => (revenue * share) / mc;
// staking dilution when all issuance goes to stakers: nominal = i/s; stakers' real = (1 + i/s)/(1 + i) − 1; holders' real = 1/(1+i) − 1
export function stakingDilution({ inflation: i, stakedShare: s }) {
  const nominalYield = i / s;
  return { nominalYield, stakerRealYield: (1 + nominalYield) / (1 + i) - 1, holderRealYield: 1 / (1 + i) - 1 };
}
// linear bonding curve price(s) = base + slope·s; cost from s0 to s1 = base·(s1 − s0) + slope·(s1² − s0²)/2
export const linearCurveCost = (s0, s1, slope, base = 0) => base * (s1 - s0) + (slope * (s1 * s1 - s0 * s0)) / 2;
// exponential curve price(s) = a·e^(b·s); cost = (a/b)·(e^(b·s1) − e^(b·s0))
export const exponentialCurveCost = (s0, s1, a, b) => (a / b) * (Math.exp(b * s1) - Math.exp(b * s0));
// pump.fun-style curve: constant product on VIRTUAL reserves, k = vSol·vTokens, price = vSol/vTokens (SOL per token).
// Defaults from pump.fun's public program README (read 2026-09-27): 30 virtual SOL, 1,073,000,000 virtual tokens, 793,100,000 real
// tokens for sale, 1B supply; the curve completes when the real tokens are sold (then liquidity migrates to an AMM). Many write-ups
// quote 1,073,000,191 virtual tokens instead (pass it to compare). The program charged a 100 bps fee; default feeBps = 0 shows
// the pure curve. All parameters are illustrative and overridable. buy/sell MUTATE the curve; quoteBuy/quoteSell do not.
export function pumpCurve({ virtualSol = 30, virtualTokens = 1_073_000_000, realTokensForSale = 793_100_000, totalSupply = 1e9, feeBps = 0 } = {}) {
  const f = feeBps / BPS, k = virtualSol * virtualTokens;
  return {
    vSol: virtualSol, vTokens: virtualTokens, k, realSol: 0, realTokens: realTokensForSale, sold: 0, complete: false,
    price() { return this.vSol / this.vTokens; },
    marketCapSol(supply = totalSupply) { return this.price() * supply; },
    progress() { return this.sold / realTokensForSale; },
    // spend solIn (fee taken first); tokens out = vTokens − k/(vSol + net), capped at the real tokens left (excess SOL refunded)
    quoteBuy(solIn) {
      let net = solIn * (1 - f), tokensOut = this.vTokens - k / (this.vSol + net), refund = 0;
      if (tokensOut > this.realTokens) {
        tokensOut = this.realTokens;
        const need = k / (this.vTokens - tokensOut) - this.vSol;
        refund = (net - need) / (1 - f); net = need;
      }
      return { solIn: solIn - refund, fee: (net * f) / (1 - f), net, tokensOut, refund, avgPrice: net / tokensOut,
        priceBefore: this.price(), priceAfter: (this.vSol + net) / (this.vTokens - tokensOut) };
    },
    buy(solIn) {
      const q = this.quoteBuy(solIn);
      this.vSol += q.net; this.vTokens -= q.tokensOut;
      this.realSol += q.net; this.realTokens -= q.tokensOut; this.sold += q.tokensOut;
      this.complete = this.realTokens <= 1e-9;
      return q;
    },
    // sell tokens back: gross SOL = vSol − k/(vTokens + t), fee taken from the SOL
    quoteSell(tokensIn) {
      const t = Math.min(tokensIn, this.sold), gross = this.vSol - k / (this.vTokens + t);
      return { tokensIn: t, gross, fee: gross * f, solOut: gross * (1 - f), avgPrice: gross / t,
        priceBefore: this.price(), priceAfter: (this.vSol - gross) / (this.vTokens + t) };
    },
    sell(tokensIn) {
      const q = this.quoteSell(tokensIn);
      this.vSol -= q.gross; this.vTokens += q.tokensIn;
      this.realSol -= q.gross; this.realTokens += q.tokensIn; this.sold -= q.tokensIn;
      return q;
    },
  };
}
// airdrop farming: expected profit = accounts·(reward·(1 − detection) − cost); break-even detection = 1 − cost/reward
export function sybilFarmProfit({ accounts, costPerAccount, rewardPerAccount, detectionRate }) {
  const revenue = accounts * rewardPerAccount * (1 - detectionRate), cost = accounts * costPerAccount;
  return { revenue, cost, profit: revenue - cost, profitable: revenue > cost,
    breakEvenDetectionRate: 1 - costPerAccount / rewardPerAccount };
}

/* =============================== G1. Prediction markets =============================== */
const logSumExp = (zs) => { const m = Math.max(...zs); return m + Math.log(sum(zs.map((z) => Math.exp(z - m)))); };
// LMSR (Hanson 2002/2003) cost function C(q) = b·ln Σ e^(q_i/b), computed as a stable log-sum-exp
export const lmsrCost = (q, b) => b * logSumExp(q.map((v) => v / b));
// LMSR prices = softmax(q/b); they sum to 1
export function lmsrPrices(q, b) {
  const z = q.map((v) => v / b), m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = sum(e);
  return e.map((v) => v / s);
}
// cost of buying `shares` of outcome i (negative = selling): C(q + shares·e_i) − C(q)
export function lmsrTradeCost(q, i, shares, b) {
  const q1 = q.slice(); q1[i] += shares;
  return lmsrCost(q1, b) - lmsrCost(q, b);
}
// worst-case market-maker loss = b·ln n (n outcomes, starting from equal prices)
export const lmsrMaxLoss = (b, n) => b * Math.log(n);
// shares of outcome i that move its price to p: q_i' = b·(ln(p/(1−p)) + ln Σ_{j≠i} e^(q_j/b))
export function lmsrSharesForPrice(q, i, targetPrice, b) {
  const others = q.filter((_, k) => k !== i).map((v) => v / b);
  const shares = b * (Math.log(targetPrice / (1 - targetPrice)) + logSumExp(others)) - q[i];
  const cost = lmsrTradeCost(q, i, shares, b);
  return { shares, cost, avgPrice: cost / shares };
}
// Gnosis FPMM binary prices: P(yes) = no/(yes + no), P(no) = yes/(yes + no)
export const fpmmPrices = ({ yes, no }) => ({ yes: no / (yes + no), no: yes / (yes + no) });
// FPMM buy (calcBuyAmount): collateral minus fee mints complete sets into the pool, then outcome tokens are paid out so that
// yes·no stays constant: shares = b_i + inv − b_i·b_o/(b_o + inv). Each share pays 1 if that outcome wins.
export function fpmmBuy({ yes, no, amount, outcome = "yes", feeBps = 0 }) {
  const inv = amount * gammaOf(feeBps), buyYes = outcome === "yes";
  const [bi, bo] = buyYes ? [yes, no] : [no, yes], ending = (bi * bo) / (bo + inv), shares = bi + inv - ending;
  const newPool = buyYes ? { yes: ending, no: no + inv } : { yes: yes + inv, no: ending };
  return { shares, avgPrice: amount / shares, fee: amount - inv, pricesBefore: fpmmPrices({ yes, no }), pricesAfter: fpmmPrices(newPool),
    newPool, invariantBefore: yes * no, invariantAfter: newPool.yes * newPool.no };
}
// implied probability from prices; YES + NO − 1 = the overround (vig), normalised away. An array = multi-outcome book.
export function impliedProbability(yes, no) {
  if (Array.isArray(yes)) { const s = sum(yes); return { probabilities: yes.map((p) => p / s), overround: s - 1 }; }
  if (no == null) no = 1 - yes;
  return { yes: yes / (yes + no), no: no / (yes + no), overround: yes + no - 1 };
}
// Kelly stake (fraction of bankroll) on a contract costing `price` that pays 1: f* = (p − price)/(1 − price); < 0 → bet the other side
export const kellyFraction = (p, price) => (p - price) / (1 - price);
// expected value of one contract: p·1 − price per share, (p − price)/price per dollar
export const expectedValue = (p, price) => ({ perShare: p - price, perDollar: (p - price) / price });
// Brier score = mean (f − o)², 0 is perfect, always guessing 50% scores 0.25
export const brierScore = (forecasts, outcomes) => sum(forecasts.map((f, k) => (f - outcomes[k]) ** 2)) / forecasts.length;
// log score = mean ln(probability given to what happened), ≤ 0, higher is better (forecasts clamped to [1e-15, 1 − 1e-15])
export const logScore = (forecasts, outcomes) =>
  sum(forecasts.map((f, k) => { const p = clamp(f, 1e-15, 1 - 1e-15); return Math.log(outcomes[k] ? p : 1 - p); })) / forecasts.length;

/* =============================== G2. Governance =============================== */
// quadratic voting: n votes cost n² credits
export const quadraticVoteCost = (votes) => votes * votes;
// quadratic funding (CLR): ideal match_p = (Σ√c)² − Σc, then scaled so the matches add up to the matching pool
// (projects = one array of contribution amounts per project)
export function quadraticFunding(projects, matchingPool) {
  const rows = projects.map((cs, k) => {
    const contributed = sum(cs), root = sum(cs.map(Math.sqrt));
    return { project: k, donors: cs.length, contributed, ideal: root * root - contributed };
  });
  const totalIdeal = sum(rows.map((r) => r.ideal)), scale = totalIdeal > 0 ? matchingPool / totalIdeal : 0;
  for (const r of rows) { r.match = r.ideal * scale; r.total = r.contributed + r.match; }
  return { projects: rows, totalIdeal, scale, matchingPool };
}
// quorum (OpenZeppelin GovernorCountingSimple): FOR (+ ABSTAIN if countsAbstain) ≥ quorumPct·supply; AGAINST never counts toward
// quorum; passes when the quorum is reached and FOR > AGAINST
export function quorumReached({ forVotes, againstVotes = 0, abstain = 0, supply, quorumPct, countsAbstain = true }) {
  const counted = forVotes + (countsAbstain ? abstain : 0), needed = supply * quorumPct, reached = counted >= needed;
  return { counted, needed, reached, majority: forVotes > againstVotes, passed: reached && forVotes > againstVotes };
}
// flash-loan governance attack (works only where votes are read at the current block, e.g. Beanstalk 2022; snapshot-based
// ERC20Votes defeats it): cost = votesNeeded · flash-loan fee (fee default illustrative)
export function flashLoanVoteCost({ votesNeeded, feeBps = 5, price = 1 }) {
  const feeTokens = (votesNeeded * feeBps) / BPS;
  return { borrowed: votesNeeded, feeTokens, feeUSD: feeTokens * price };
}

/* =============================== H. Harbor (HBR) — the course's running example =============================== */
// Harbor is a small indie game studio; its token HBR. All figures illustrative. x = HBR (base), y = USDC (quote).
export const HARBOR = {
  symbol: "HBR", totalSupply: 100_000_000, price: 0.02,
  allocations: [
    { name: "Community rewards", total: 35_000_000, tgePct: 0, cliffMonths: 0, vestMonths: 48 },
    { name: "Airdrop", total: 10_000_000, tgePct: 1, cliffMonths: 0, vestMonths: 0 },
    { name: "Team", total: 18_000_000, tgePct: 0, cliffMonths: 12, vestMonths: 48 },
    { name: "Early backers", total: 12_000_000, tgePct: 0, cliffMonths: 12, vestMonths: 36 },
    { name: "DAO treasury", total: 20_000_000, tgePct: 0.25, cliffMonths: 0, vestMonths: 48 }, // 5M (5% of supply) at TGE
    { name: "Liquidity", total: 5_000_000, tgePct: 1, cliffMonths: 0, vestMonths: 0 },
  ],
  pool: { x: 5_000_000, y: 100_000, feeBps: 30 },
  lending: { ethPrice: 2_700, collateralETH: 10, liqThreshold: 0.825, debtUSD: 15_000 },
  rateModel: { base: 0, slope1: 0.04, slope2: 0.6, optimal: 0.9 },
  stakedETH: [43_400_000, 36_000_000],
  market: { question: "Will team Gull win the Harbor Cup?", b: 1_000, fpmm: { yes: 1_000, no: 1_000 } },
  qf: { projects: [Array(100).fill(1), [100], Array(10).fill(10)], matchingPool: 10_000 },
};
// every standard number in one object (api-defi.md lists them; tools/test_defi.mjs pins them)
export function harborNumbers(H = HARBOR) {
  const supply = [0, 12, 13, 24, 36, 48].map((m) => {
    const c = circulatingSupply(H.allocations, m);
    return { month: m, circulating: c.total, byName: c.byName, marketCap: marketCap(H.price, c.total), float: floatRatio(c.total, H.totalSupply) };
  });
  const pool = { ...H.pool, spot: H.pool.y / H.pool.x, k: H.pool.x * H.pool.y };
  const buy = (usdc) => {
    const s = cpSwap(H.pool, usdc, "yToX");
    return { usdcIn: usdc, hbrOut: s.out, execPrice: s.execPrice, priceImpact: s.priceImpact, effectiveCost: s.effectiveCost, spotAfter: s.spotAfter };
  };
  const L = H.lending, collateralUSD = L.collateralETH * L.ethPrice;
  const move = lmsrSharesForPrice([0, 0], 0, 0.7, H.market.b);
  return {
    supply, fdv: fdv(H.price, H.totalSupply), pool, buys: [buy(1_000), buy(10_000)],
    il: [2, 5, 0.5].map((r) => ({ r, il: impermanentLoss(r) })),
    sandwich: sandwich({ ...H.pool, victimIn: 10_000, slippage: 0.01 }),
    lending: {
      collateralUSD,
      hf: healthFactor([{ valueUSD: collateralUSD, liqThreshold: L.liqThreshold }], L.debtUSD),
      liqPrice: liquidationPrice({ collateralAmount: L.collateralETH, liqThreshold: L.liqThreshold, debtUSD: L.debtUSD }),
    },
    rates: [0.5, 0.9, 0.95].map((U) => ({ U, borrowRate: kinkedRate(U, H.rateModel) })),
    staking: H.stakedETH.map((N) => ({ N, apr: ethStakingAPR(N), issuance: ethAnnualIssuance(N) })),
    lmsr: { b: H.market.b, sharesTo70: move.shares, costTo70: move.cost, maxLoss: lmsrMaxLoss(H.market.b, 2) },
    fpmm: fpmmBuy({ ...H.market.fpmm, amount: 100, outcome: "yes" }),
    qf: quadraticFunding(H.qf.projects, H.qf.matchingPool),
  };
}
