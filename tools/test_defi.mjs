// Engine self-test for demos/_defi.js: Uniswap v2-core swap vectors, Uniswap v3-core TickMath vectors, hand-computed values and
// invariants (2026-09-27). Run: node tools/test_defi.mjs  (or node tools/test_engine.mjs for every engine). Must stay green.
import * as D from "../demos/_defi.js";
import { rng } from "../demos/_eth.js";

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const g = typeof got === "bigint" ? got.toString() : String(got), w = typeof want === "bigint" ? want.toString() : String(want);
  if (g.toLowerCase() === w.toLowerCase()) pass++; else { fail++; console.log(`FAIL ${name}\n   got  ${g}\n   want ${w}`); }
};
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}`); } };
const near = (name, got, want, tol = 1e-9) => ok(`${name} (${got} ≈ ${want})`, Math.abs(got - want) <= tol);
const rel = (name, got, want, tol = 1e-9) => ok(`${name} (${got} ≈ ${want})`, Math.abs(got - want) <= tol * Math.abs(want));
const throws = (name, fn) => { try { fn(); fail++; console.log(`FAIL ${name} (did not throw)`); } catch { pass++; } };

// --- A1. Uniswap v2: exact integer math (v2-core UniswapV2Pair.spec swapTestCases, 18-decimal tokens) ---
const e18 = 10n ** 18n;
for (const [a, r0, r1, want] of [[1, 5, 10, "1662497915624478906"], [1, 10, 5, "453305446940074565"], [2, 5, 10, "2851015155847869602"],
  [2, 10, 5, "831248957812239453"], [1, 10, 10, "906610893880149131"], [1, 100, 100, "987158034397061298"], [1, 1000, 1000, "996006981039903216"]])
  eq(`v2 getAmountOut(${a}, ${r0}, ${r1})`, D.cpGetAmountOutExact(BigInt(a) * e18, BigInt(r0) * e18, BigInt(r1) * e18), want);
eq("v2 getAmountOut hand: 1000·997·1e6/(1e6·1000 + 997000) = 996", D.cpGetAmountOutExact(1000n, 1_000_000n, 1_000_000n), 996n);
eq("v2 getAmountIn rounds up: out 996 needs 1000", D.cpGetAmountInExact(996n, 1_000_000n, 1_000_000n), 1000n);
throws("v2 rejects zero input", () => D.cpGetAmountOutExact(0n, 1n, 1n));
rel("float getAmountOut agrees with exact", D.cpGetAmountOut(1, 5, 10) * 1e18, 1662497915624478906, 1e-12);
rel("float getAmountIn inverts getAmountOut", D.cpGetAmountIn(D.cpGetAmountOut(123, 1000, 5000), 1000, 5000), 123, 1e-12);
{ // k never decreases after fee swaps (exact integers, 300 random swaps both ways)
  const R = rng(7); let x = 1000n * e18, y = 50_000n * e18, kOk = true;
  for (let i = 0; i < 300; i++) {
    const k = x * y, amt = BigInt(Math.floor(R() * 1e6)) * 10n ** 14n + 1n;
    if (i % 2) { const o = D.cpGetAmountOutExact(amt, x, y); x += amt; y -= o; } else { const o = D.cpGetAmountOutExact(amt, y, x); y += amt; x -= o; }
    if (x * y < k) kOk = false;
  }
  ok("k never decreases (BigInt, 300 swaps)", kOk);
  const s = D.cpSwap({ x: 100, y: 200, feeBps: 30 }, 10, "xToY");
  ok("k grows by the fee (float)", s.kAfter > s.kBefore);
  rel("no fee → k constant", D.cpSwap({ x: 100, y: 200, feeBps: 0 }, 10, "xToY").kAfter, 20000, 1e-12);
}
{ const s = D.cpSwap(D.HARBOR.pool, 1_000, "yToX");
  rel("HBR: 1,000 USDC buys 997·5e6/100,997 HBR", s.out, (997 * 5e6) / 100_997, 1e-12);
  rel("HBR: price impact = 997/100,997", s.priceImpact, 997 / 100_997, 1e-12);
  ok("exec price above spot", s.execPrice > s.spotBefore && s.spotAfter > s.execPrice); }
{ // LP shares (BigInt, exactly like UniswapV2Pair.mint)
  const first = D.cpAddLiquidity({ x: 0n, y: 0n, totalSupply: 0n }, e18, 4n * e18);
  eq("first deposit: √(1e18·4e18) − 1000", first.shares, 2n * e18 - 1000n);
  const second = D.cpAddLiquidity(first.newPool, e18 / 2n, 2n * e18);
  eq("proportional deposit mints proportional shares", second.shares, e18);
  const back = D.cpRemoveLiquidity(second.newPool, e18);
  ok("burn returns the deposit", back.dx === e18 / 2n && back.dy === 2n * e18);
  const extra = D.cpAddLiquidity({ x: 15n * 10n ** 17n, y: 6n * e18, totalSupply: 3n * e18 }, e18, e18);
  eq("router refunds the excess token", extra.refundX, 75n * 10n ** 16n);
  near("float first deposit locks 1e-15 LP", D.cpAddLiquidity({ x: 0, y: 0 }, 5e6, 1e5).locked, 1e-15, 0); }
// impermanent loss
near("IL(r = 4) = −20%", D.impermanentLoss(4), -0.2, 1e-15);
near("IL(r = 2) = −5.72%", D.impermanentLoss(2), -0.0571909584179365, 1e-12);
near("IL(½) = IL(2)", D.impermanentLoss(0.5), D.impermanentLoss(2), 1e-15);
eq("IL(1) = 0", D.impermanentLoss(1), 0);
{ const lp = D.lpValue({ x: 10, y: 20_000, price: 8_000 }), hold = D.holdValue({ x: 10, y: 20_000, price: 8_000 });
  near("lpValue/holdValue − 1 = IL(4)", lp.value / hold - 1, -0.2, 1e-12);
  rel("LP rebalances: x' = √(k/P)", lp.x, 5, 1e-12); }

// --- A2. Uniswap v3 TickMath (v3-core TickMath.spec) ---
eq("tick 0 → 2^96", D.tickToSqrtPriceX96(0), D.Q96);
eq("MIN_TICK → MIN_SQRT_RATIO", D.tickToSqrtPriceX96(D.MIN_TICK), 4295128739n);
eq("MAX_TICK → MAX_SQRT_RATIO", D.tickToSqrtPriceX96(D.MAX_TICK), 1461446703485210103287273052203988822378723970342n);
eq("MIN_TICK + 1", D.tickToSqrtPriceX96(D.MIN_TICK + 1), 4295343490n);
eq("MAX_TICK − 1", D.tickToSqrtPriceX96(D.MAX_TICK - 1), 1461373636630004318706518188784493106690254656249n);
eq("tick 1", D.tickToSqrtPriceX96(1), 79232123823359799118286999568n);
eq("tick −1", D.tickToSqrtPriceX96(-1), 79224201403219477170569942574n);
throws("tick beyond MAX_TICK throws", () => D.tickToSqrtPriceX96(D.MAX_TICK + 1));
{ // every magic constant: tick −2^k equals the 256-bit reference √(1.0001)^(−2^k)·2^96, rounded up (diff exactly 1)
  const S = 1n << 256n, inv = D.isqrt((10000n * S * S) / 10001n);
  const pow = (b, e) => { let r = S; while (e > 0) { if (e & 1) r = (r * b) / S; b = (b * b) / S; e >>= 1; } return r; };
  let good = true;
  for (let k = 0; k < 20; k++) if (D.tickToSqrtPriceX96(-(2 ** k)) - (pow(inv, 2 ** k) >> 160n) !== 1n) good = false;
  ok("all 20 TickMath constants match a 256-bit reference", good); }
{ let rt = true; const R = rng(3);
  for (let i = 0; i < 60; i++) {
    const t = Math.floor((R() * 2 - 1) * 887000), s = D.tickToSqrtPriceX96(t);
    if (D.sqrtPriceX96ToTick(s) !== t || D.sqrtPriceX96ToTick(s - 1n) !== t - 1) rt = false;
  }
  ok("getTickAtSqrtRatio round-trips 60 random ticks (and s − 1 → t − 1)", rt);
  eq("getTickAtSqrtRatio(MIN_SQRT_RATIO) = MIN_TICK", D.sqrtPriceX96ToTick(D.MIN_SQRT_RATIO), D.MIN_TICK);
  eq("getTickAtSqrtRatio(MAX_SQRT_RATIO − 1) = MAX_TICK − 1", D.sqrtPriceX96ToTick(D.MAX_SQRT_RATIO - 1n), D.MAX_TICK - 1);
  ok("priceToTick(tickToPrice(t)) = t", [-200000, -12345, -1, 0, 1, 7, 69080, 200000].every((t) => D.priceToTick(D.tickToPrice(t)) === t)); }
{ // USDC (token0, 6 dp) / WETH (token1, 18 dp) at $2,700
  const p = 1 / 2700, s = D.priceToSqrtPriceX96(p, 6, 18);
  rel("sqrtPriceX96 → price round trip (decimals 6/18)", D.sqrtPriceX96ToPrice(s, 6, 18), p, 1e-12);
  eq("exact tick agrees with float priceToTick", D.sqrtPriceX96ToTick(s), D.priceToTick(p * 1e12));
  eq("2^96 with equal decimals = price 1", D.sqrtPriceX96ToPrice(D.Q96), 1); }
{ // liquidity ⇄ amounts
  const L = D.liquidityForAmounts(2000, 1500, 2500, 1, 2000), a = D.amountsForLiquidity(L.L, 2000, 1500, 2500);
  ok("in range: the scarce token is used fully, the other ≤ deposit", (L.limitedBy === "x" ? Math.abs(a.x - 1) < 1e-12 && a.y <= 2000 + 1e-9 : Math.abs(a.y - 2000) < 1e-9 && a.x <= 1 + 1e-12));
  const below = D.liquidityForAmounts(1000, 1500, 2500, 3, 0), ab = D.amountsForLiquidity(below.L, 1000, 1500, 2500);
  ok("below range: all token0", Math.abs(ab.x - 3) < 1e-12 && ab.y === 0);
  const above = D.liquidityForAmounts(3000, 1500, 2500, 0, 500), aa = D.amountsForLiquidity(above.L, 3000, 1500, 2500);
  ok("above range: all token1", Math.abs(aa.y - 500) < 1e-9 && aa.x === 0); }
{ const v3 = D.v3SwapInRange(1000, 4, { dy: 100, feeBps: 30 }), v2 = D.cpGetAmountOut(100, 2000, 500, 30);
  rel("v3 in-range swap = v2 on virtual reserves (y in)", v3.out, v2, 1e-12);
  rel("v3 in-range swap = v2 on virtual reserves (x in)", D.v3SwapInRange(1000, 4, { dx: 50, feeBps: 30 }).out, D.cpGetAmountOut(50, 500, 2000, 30), 1e-12);
  ok("v3 swap flags leaving the range", D.v3SwapInRange(1000, 4, { dy: 1000, Pa: 3, Pb: 5 }).crossesRange); }
near("capital efficiency [1, 16] around 4 = 2", D.capitalEfficiency(1, 16), 2, 1e-12);
near("capital efficiency ±10% (geometric) = 1/(1 − 1.21^−¼)", D.capitalEfficiency(1 / 1.1, 1.1, 1), 1 / (1 - 1.21 ** -0.25), 1e-9);
{ const pos = D.v3Position({ Pa: 1800, Pb: 3600, P0: 2700, deposit: 10_000 });
  rel("v3 position is worth the deposit at P0", pos.valueAt(2700), 10_000, 1e-12);
  ok("v3 IL ≤ 0 everywhere", [1000, 1800, 2200, 2700, 3000, 3600, 5000].every((P) => pos.ilAt(P) <= 1e-12));
  ok("v3 below range holds only token0", pos.amountsAt(1500).y === 0); }

// --- A3. StableSwap ---
rel("D(balanced 2-pool) = sum", D.stableswapD([1000, 1000], 100), 2000, 1e-12);
rel("D(balanced 3-pool) = sum", D.stableswapD([1e6, 1e6, 1e6], 2000), 3e6, 1e-12);
{ const d = D.stableswapD([1500, 500], 100); ok("imbalanced D between CP (2√xy) and constant sum", d < 2000 && d > 2 * Math.sqrt(1500 * 500)); }
{ const b = [1000, 1200], s = D.stableswapSwap(b, 50, 0, 1, 10, 0);
  rel("swap keeps D (no fee)", D.stableswapD(s.newBalances, 50), D.stableswapD(b, 50), 1e-11);
  rel("marginal price = finite difference", D.stableswapSwap(b, 50, 0, 1, 1e-4, 0).dyBeforeFee / 1e-4, D.stableswapPrice(b, 50, 0, 1), 1e-6); }
{ const c = D.stableswapVsCp([1e6, 1e6], 100, 10_000, 4);
  ok("near peg: StableSwap slippage < constant product", c.stable.priceImpact < c.cp.priceImpact / 10 && c.stable.out > c.cp.out); }
rel("A → ∞ behaves like constant sum", D.stableswapSwap([1e6, 1e6], 1e9, 0, 1, 1e4, 0).out, 1e4, 1e-6);
rel("A → 0 behaves like constant product", D.stableswapSwap([1e6, 1e6], 1e-7, 0, 1, 1e4, 0).out, D.cpGetAmountOut(1e4, 1e6, 1e6, 0), 1e-4);
// LVR
near("LVR at σ = 80%: 8% of value per year", D.lvrPerYear(0.8, 1_000_000), 80_000, 1e-6);
near("LP net APR = fees − σ²/8", D.lpNetAPR({ feeAPR: 0.1, sigma: 0.6 }).netAPR, 0.1 - 0.045, 1e-15);

// --- B1. Lending ---
{ const L = D.HARBOR.lending, coll = [{ valueUSD: L.collateralETH * L.ethPrice, liqThreshold: L.liqThreshold }];
  near("HF: 10 ETH × $2,700 × 82.5% / 15,000 = 1.485", D.healthFactor(coll, L.debtUSD), 1.485, 1e-12);
  const lp = D.liquidationPrice({ collateralAmount: 10, liqThreshold: 0.825, debtUSD: 15_000 });
  near("liquidation price = 15,000 / 8.25", lp, 1818.181818181818, 1e-9);
  near("HF = 1 at the liquidation price", D.healthFactor([{ valueUSD: 10 * lp, liqThreshold: 0.825 }], 15_000), 1, 1e-12); }
eq("health factor with no debt = ∞", D.healthFactor([{ valueUSD: 1, liqThreshold: 0.8 }], 0), Infinity);
near("max borrow = Σ value·LTV − debt", D.maxBorrow([{ valueUSD: 27_000, ltv: 0.8 }], 15_000), 6_600, 1e-9);
{ const m = D.HARBOR.rateModel;
  near("kinked rate U = 50%", D.kinkedRate(0.5, m), 0.04 * 0.5 / 0.9, 1e-15);
  near("kinked rate U = 90%", D.kinkedRate(0.9, m), 0.04, 1e-15);
  near("kinked rate U = 95%", D.kinkedRate(0.95, m), 0.34, 1e-12);
  near("kinked rate continuous at the kink", D.kinkedRate(0.9 - 1e-9, m), D.kinkedRate(0.9 + 1e-9, m), 1e-6);
  near("kinked rate U = 100% = base + slope1 + slope2", D.kinkedRate(1, m), 0.64, 1e-12); }
near("supply rate = borrow·U·(1 − rf)", D.supplyRate(0.04, 0.9, 0.1), 0.0324, 1e-15);
near("aprToApy(5%, 365) ≈ 5.127%", D.aprToApy(0.05, 365), 0.05126749646744733, 1e-12);
near("apyToApr inverts aprToApy", D.apyToApr(D.aprToApy(0.08, 12), 12), 0.08, 1e-12);
near("continuous compounding: e^r − 1", D.aprToApy(0.05, Infinity), Math.exp(0.05) - 1, 1e-15);
{ const q = D.liquidate({ debtUSD: 20_000, collateralUSD: 23_000, liqThreshold: 0.825 });
  ok("liquidation: repay 50%, seize +5%, profit 500", q.liquidatable && q.repay === 10_000 && Math.abs(q.seized - 10_500) < 1e-9 && Math.abs(q.liquidatorProfit - 500) < 1e-9);
  near("liquidation improves HF to 1.03125", q.newHF, 1.03125, 1e-12);
  ok("healthy position is not liquidatable", !D.liquidate({ debtUSD: 15_000, collateralUSD: 27_000, liqThreshold: 0.825 }).liquidatable);
  const cap = D.liquidate({ debtUSD: 20_000, collateralUSD: 10_000, liqThreshold: 0.825, closeFactor: 1 });
  ok("seizure capped at the collateral", cap.seized === 10_000 && Math.abs(cap.repay - 10_000 / 1.05) < 1e-9); }
eq("utilization", D.utilization(90, 100), 0.9);

// --- B2. Oracles ---
eq("median odd", D.median([3, 1, 2]), 2);
eq("median even", D.median([4, 1, 3, 2]), 2.5);
eq("median ignores one crazy reporter", D.median([100, 101, 99, 1e9, 100]), 100);
{ const s = [{ t: 0, price: 100 }, { t: 60, price: 110 }, { t: 90, price: 120 }];
  near("TWAP over 120 s", D.twap(s, 120, 120), 107.5, 1e-12);
  near("TWAP over the last 60 s", D.twap(s, 60, 120), 115, 1e-12);
  const g = D.geometricTwap(s, 120, 120);
  ok("geometric TWAP ≤ arithmetic TWAP", g.price <= D.twap(s, 120, 120) && g.geometricMean <= D.twap(s, 120, 120));
  ok("v3 oracle price within one tick below the geometric mean", g.price <= g.geometricMean * (1 + 1e-12) && g.price * 1.0001 > g.geometricMean); }
ok("oracle updates on 0.6% deviation", D.shouldUpdate({ last: 100, current: 100.6, deviationBps: 50, lastTime: 0, now: 10, heartbeat: 3600 }).reason === "deviation");
ok("oracle waits on small move", !D.shouldUpdate({ last: 100, current: 100.2, deviationBps: 50, lastTime: 0, now: 100, heartbeat: 3600 }).update);
ok("oracle updates on heartbeat", D.shouldUpdate({ last: 100, current: 100.2, deviationBps: 50, lastTime: 0, now: 3600, heartbeat: 3600 }).reason === "heartbeat");
{ const m0 = D.cpManipulationCost({ x: 5e6, y: 1e5, targetPriceMultiple: 4, feeBps: 0 });
  rel("no fee: 4× the price costs y·(√4 − 1) = y", m0.amountIn, 1e5, 1e-12);
  const m1 = D.cpManipulationCost({ ...D.HARBOR.pool, targetPriceMultiple: 2 });
  rel("with fee: reaches exactly 2×", m1.priceMultiple, 2, 1e-12);
  rel("sell side reaches exactly ½×", D.cpManipulationCost({ ...D.HARBOR.pool, targetPriceMultiple: 0.5 }).priceMultiple, 0.5, 1e-12);
  ok("undoing a manipulation loses money", m1.roundTripLoss > 0); }

// --- C. Perps ---
near("long PnL", D.perpPnl({ entry: 2700, mark: 2970, size: 2, side: "long" }).pnl, 540, 1e-9);
near("short PnL", D.perpPnl({ entry: 2700, mark: 2970, size: 2, side: "short" }).pnl, -540, 1e-9);
near("10× ROE on a 10% move = 100%", D.perpPnl({ entry: 2700, mark: 2970, size: 2, leverage: 10 }).roe, 1, 1e-12);
near("liq price, 10× long, no maintenance = entry·0.9", D.perpLiqPrice({ entry: 2700, leverage: 10, mmr: 0 }), 2430, 1e-9);
{ const Pl = D.perpLiqPrice({ entry: 2700, leverage: 10, mmr: 0.005 }), Ps = D.perpLiqPrice({ entry: 2700, leverage: 10, mmr: 0.005, side: "short" });
  near("long: equity = maintenance at the liq price", 270 + (Pl - 2700), 0.005 * Pl, 1e-9);
  near("short: equity = maintenance at the liq price", 270 - (Ps - 2700), 0.005 * Ps, 1e-9); }
near("funding payment", D.fundingPayment(100_000, 0.0001), 10, 1e-12);
near("HL funding, zero premium = interest 0.00125%/h", D.hlFundingRate({ premium: 0 }).hourly, 0.0000125, 1e-18);
near("HL funding, premium 0.1% → (0.1% − 0.05%)/8", D.hlFundingRate({ premium: 0.001 }).hourly, 0.0000625, 1e-15);
near("HL funding, premium −0.1% → −0.0000625", D.hlFundingRate({ premium: -0.001 }).hourly, -0.0000625, 1e-15);
ok("HL funding capped at 4%/h", D.hlFundingRate({ premium: 1 }).hourly === 0.04 && D.hlFundingRate({ premium: 1 }).capped);
near("HL baseline 11.6% APR (compounded hourly)", D.aprToApy(D.hlFundingRate({ premium: 0 }).apr, 8760), 0.1157, 1e-4);
near("funding APR, 8-hour venue", D.fundingAPR(0.0001, 3), 0.1095, 1e-15);
throws("funding APR needs intervalsPerDay", () => D.fundingAPR(0.0001));

// --- D. Staking & consensus ---
near("issuance constant ≈ 166.3", D.ETH_ISSUANCE_K, 166.3, 0.1);
near("issuance constant, derived exactly", D.ETH_ISSUANCE_K, 64 * 225 * 365.25 / Math.sqrt(1e9), 1e-9);
near("APR at 43.4M staked", D.ethStakingAPR(43_400_000), 0.0252469, 1e-6);
rel("issuance = APR · N", D.ethAnnualIssuance(36e6), D.ethStakingAPR(36e6) * 36e6, 1e-12);
rel("32-ETH validator reward", D.validatorYearlyReward(32.7, 36e6), 32 * D.ethStakingAPR(36e6), 1e-12);
rel("effective balance capped at 2048 ETH", D.validatorYearlyReward(5000, 36e6), 2048 * D.ethStakingAPR(36e6), 1e-12);
{ const b4 = D.bftQuorum(4), b100 = D.bftQuorum(100);
  ok("bftQuorum(4): f 1, quorum 3", b4.f === 1 && b4.quorum === 3);
  ok("bftQuorum(100): f 33, quorum 67", b100.f === 33 && b100.quorum === 67);
  ok("any two quorums overlap in ≥ f + 1 (n = 1..300)", Array.from({ length: 300 }, (_, k) => D.bftQuorum(k + 1)).every((b) => b.overlap >= b.f + 1)); }
near("finality = 2 epochs = 12.8 min", D.finalityMinutes(), 12.8, 1e-12);
near("cost to halt finality (>⅓ of 43.4M ETH)", D.costToAttack({ totalStake: 43.4e6, price: 2700 }).stake, 43.4e6 / 3, 1e-6);
eq("Nakamoto coefficient (⅓)", D.nakamotoCoefficient([30, 25, 20, 15, 10]), 2);
eq("Nakamoto coefficient (>⅓ needs 2 of 3 equal)", D.nakamotoCoefficient([1, 1, 1]), 2);
eq("Nakamoto coefficient (60%)", D.nakamotoCoefficient([30, 25, 20, 15, 10], 0.6), 3);
{ const h = D.hhi([25, 25, 25, 25]); ok("HHI of 4 equal = 2500, effective N = 4", Math.abs(h.hhi - 2500) < 1e-9 && Math.abs(h.effectiveN - 4) < 1e-9); }
near("LST exchange rate", D.lstExchangeRate({ pooledETH: 1_210_000, shares: 1_000_000 }), 1.21, 1e-15);
{ const s0 = D.slashingLoss({ balance: 32 }), s1 = D.slashingLoss({ balance: 2048, correlatedFraction: 0.01 }), s2 = D.slashingLoss({ balance: 32, correlatedFraction: 0.34 });
  eq("Electra initial penalty 32/4096 ETH", s0.initial, 0.0078125);
  near("correlation penalty ≈ 3 × 1% × 2048", s1.correlation, 61.44, 1e-9);
  ok("≥ ⅓ slashed together → lose everything, never more", s2.total === 32 && s2.remaining === 0); }

// --- E. MEV ---
{ const H = D.HARBOR.pool, sw = D.sandwich({ ...H, victimIn: 10_000, slippage: 0.01 });
  ok("sandwich: victim still gets ≥ minOut", sw.victimOut >= sw.minOut * (1 - 1e-12));
  ok("sandwich: attacker profit ≥ 0", sw.attackerProfit >= 0 && sw.profitable);
  { const F = sw.frontrunIn * 1.001, a = D.cpGetAmountOut(F, H.y, H.x, 30);
    ok("sandwich: front-run is maximal (0.1% more breaks the victim's limit)", D.cpGetAmountOut(10_000, H.y + F, H.x - a, 30) < sw.minOut); }
  near("sandwich: victim loses exactly the 1% tolerance", sw.victimLossPct, 0.01, 1e-9);
  ok("sandwich price path: up, up, down", sw.priceSteps[1].price > sw.priceSteps[0].price && sw.priceSteps[2].price > sw.priceSteps[1].price && sw.priceSteps[3].price < sw.priceSteps[2].price);
  eq("zero slippage → no room to sandwich", D.sandwich({ ...H, victimIn: 10_000, slippage: 0 }).frontrunIn, 0); }
{ const A = { x: 1000, y: 2000 }, B = { x: 1000, y: 2500 };
  const a0 = D.optimalArb(A, B, 0);
  rel("fee-free arb equalises the two prices", a0.priceAfter.A, a0.priceAfter.B, 1e-12);
  const a1 = D.optimalArb(A, B, 30), prof = (d) => D.cpGetAmountOut(D.cpGetAmountOut(d, A.y, A.x, 30), B.x, B.y, 30) - d;
  ok("closed-form Δ* beats Δ*·(1 ± 1%)", a1.profit > prof(a1.amountIn * 0.99) && a1.profit > prof(a1.amountIn * 1.01));
  near("marginal profit at Δ* is zero", (prof(a1.amountIn + 1e-4) - prof(a1.amountIn - 1e-4)) / 2e-4, 0, 1e-6);
  near("after the arb no profitable trade is left", D.optimalArb(a1.newPoolA, a1.newPoolB, 30).profit, 0, 1e-9);
  eq("prices inside the fee band → no trade", D.optimalArb({ x: 1000, y: 2000 }, { x: 1000, y: 2005 }, 30).amountIn, 0);
  ok("reverse direction handled", D.optimalArb(B, A, 30).buyOn === "B"); }
{ const au = D.mevAuction({ bids: [{ builder: "a", bid: 0.05 }, { builder: "b", bid: 0.08, blockValue: 0.09 }, { builder: "c", bid: 0.07 }] });
  ok("builder auction: highest bid wins and is paid", au.winner === "b" && au.proposerPayment === 0.08 && Math.abs(au.builderMargin - 0.01) < 1e-15); }

// --- F. Tokenomics ---
ok("every HBR allocation is fully vested at month 48", D.HARBOR.allocations.every((a) => Math.abs(D.vestingSchedule({ ...a, months: 48 })[48] - a.total) < 1e-6));
ok("allocations add up to the supply", Math.abs(D.HARBOR.allocations.reduce((s, a) => s + a.total, 0) - D.HARBOR.totalSupply) < 1e-6);
{ const team = D.vestingSchedule({ total: 18e6, cliffMonths: 12, vestMonths: 48, months: 48 });
  ok("cliff: nothing at month 11, 12/48 at month 12, +1/48 at 13", team[11] === 0 && team[12] === 4.5e6 && team[13] === 4.875e6);
  ok("vesting never decreases", team.every((v, k) => k === 0 || v >= team[k - 1])); }
for (const [m, want] of [[0, 20e6], [12, 41e6], [13, 42.75e6], [24, 62e6], [36, 83e6], [48, 100e6]])
  near(`HBR circulating at month ${m}`, D.circulatingSupply(D.HARBOR.allocations, m).total, want, 1e-6);
near("HBR FDV at $0.02", D.fdv(0.02, 1e8), 2e6, 1e-9);
near("HBR market cap at TGE", D.marketCap(0.02, 2e7), 4e5, 1e-9);
near("float ratio", D.floatRatio(2e7, 1e8), 0.2, 1e-15);
near("inflation rate", D.inflationRate(5e6, 1e8), 0.05, 1e-15);
near("geometric emissions sum to initial/decay", D.emissionSchedule({ initial: 100, decay: 0.5, years: 60 }).at(-1).cumulative, 200, 1e-9);
near("buyback yield", D.buybackYield({ revenue: 1e6, share: 0.5, marketCap: 1e7 }), 0.05, 1e-15);
{ const s = D.stakingDilution({ inflation: 0.05, stakedShare: 0.5 });
  ok("staking dilution: 10% nominal, +4.76% real for stakers, −4.76% for holders", Math.abs(s.nominalYield - 0.1) < 1e-15 && Math.abs(s.stakerRealYield - 0.05 / 1.05) < 1e-12 && Math.abs(s.holderRealYield + 0.05 / 1.05) < 1e-12);
  near("everyone stakes → real yield 0", D.stakingDilution({ inflation: 0.05, stakedShare: 1 }).stakerRealYield, 0, 1e-15); }
near("linear bonding curve integral", D.linearCurveCost(0, 100, 0.01, 1), 150, 1e-12);
{ let mid = 0; const n = 10000; for (let k = 0; k < n; k++) mid += 0.001 * Math.exp(0.02 * (10 + (k + 0.5) * (90 / n))) * (90 / n);
  rel("exponential curve cost = numerical integral", D.exponentialCurveCost(10, 100, 0.001, 0.02), mid, 1e-7); }
{ const c = D.pumpCurve();
  rel("pump curve: start price = 30 / 1.073B SOL", c.price(), 30 / 1_073_000_000, 1e-12);
  const r = c.buy(1), back = c.sell(r.tokensOut);
  rel("pump curve: buy then sell (no fee) returns the SOL", back.solOut, 1, 1e-9);
  const g = D.pumpCurve(), fill = g.buy(1000);
  ok("pump curve: completes when 793.1M tokens are sold", g.complete && Math.abs(g.progress() - 1) < 1e-12 && Math.abs(fill.tokensOut - 793_100_000) < 1e-3);
  rel("pump curve: ≈ 85 real SOL raised at graduation", g.realSol, (30 * 1_073_000_000) / 279_900_000 - 30, 1e-9);
  ok("pump curve: excess SOL refunded", fill.refund > 900);
  rel("pump curve: 1% fee → 99% of SOL hits the curve", D.pumpCurve({ feeBps: 100 }).buy(1).net, 0.99, 1e-12); }
{ const s = D.sybilFarmProfit({ accounts: 1000, costPerAccount: 5, rewardPerAccount: 20, detectionRate: 0.5 });
  ok("sybil farm: profit 5,000, break-even at 75% detection", s.profit === 5000 && s.breakEvenDetectionRate === 0.75); }

// --- G. Prediction markets & governance ---
near("LMSR prices sum to 1", D.lmsrPrices([30, -10, 55], 100).reduce((a, b) => a + b, 0), 1, 1e-15);
{ const q = [120, 40], c1 = D.lmsrTradeCost(q, 0, 300, 1000), c2 = D.lmsrTradeCost([420, 40], 0, -300, 1000);
  near("LMSR round trip costs 0", c1 + c2, 0, 1e-9); }
{ const b = 1000, cost = D.lmsrTradeCost([0, 0], 0, 5000, b);
  ok("LMSR loss when YES wins ≤ b·ln 2", 5000 - cost <= D.lmsrMaxLoss(b, 2) + 1e-9);
  near("LMSR max loss b·ln 2", D.lmsrMaxLoss(b, 2), 693.1471805599453, 1e-9);
  const cost3 = D.lmsrTradeCost([0, 0, 0], 2, 1e5, 100);
  ok("LMSR loss bound, 3 outcomes", 1e5 - cost3 <= D.lmsrMaxLoss(100, 3) + 1e-9); }
ok("LMSR stable for huge q", Number.isFinite(D.lmsrCost([1e6, 0], 100)) && Math.abs(D.lmsrCost([1e6, 0], 100) - 1e6) < 1e-6);
{ const m = D.lmsrSharesForPrice([0, 0], 0, 0.7, 1000);
  near("LMSR 50% → 70%: b·ln(7/3) shares", m.shares, 1000 * Math.log(7 / 3), 1e-9);
  near("LMSR 50% → 70%: costs b·ln(5/3)", m.cost, 1000 * Math.log(5 / 3), 1e-9);
  near("LMSR price after = 70%", D.lmsrPrices([m.shares, 0], 1000)[0], 0.7, 1e-12); }
{ const f = D.fpmmBuy({ yes: 1000, no: 1000, amount: 100, outcome: "yes" });
  near("FPMM: 100 USDC buys 190.909 YES", f.shares, 1100 - 1e6 / 1100, 1e-9);
  near("FPMM invariant yes·no preserved", f.invariantAfter, f.invariantBefore, 1e-6);
  ok("FPMM prices sum to 1 and YES rises", Math.abs(f.pricesAfter.yes + f.pricesAfter.no - 1) < 1e-12 && f.pricesAfter.yes > 0.5);
  ok("FPMM fee buys fewer shares", D.fpmmBuy({ yes: 1000, no: 1000, amount: 100, feeBps: 200 }).shares < f.shares);
  ok("FPMM buying NO lowers YES", D.fpmmBuy({ yes: 1000, no: 1000, amount: 100, outcome: "no" }).pricesAfter.yes < 0.5); }
{ const ip = D.impliedProbability(0.55, 0.5);
  ok("overround 5%, normalised YES = 0.55/1.05", Math.abs(ip.overround - 0.05) < 1e-12 && Math.abs(ip.yes - 0.55 / 1.05) < 1e-12);
  near("multi-outcome book normalises", D.impliedProbability([0.5, 0.3, 0.3]).probabilities[0], 0.5 / 1.1, 1e-12); }
eq("Kelly = 0 when p = price", D.kellyFraction(0.6, 0.6), 0);
near("Kelly(p 0.6, price 0.5) = 20%", D.kellyFraction(0.6, 0.5), 0.2, 1e-15);
near("EV per dollar", D.expectedValue(0.6, 0.5).perDollar, 0.2, 1e-15);
ok("Brier: perfect 0, coin-flip 0.25", D.brierScore([1, 0], [1, 0]) === 0 && D.brierScore([0.5, 0.5], [1, 0]) === 0.25);
near("log score of a 50% forecast = ln ½", D.logScore([0.5], [1]), Math.log(0.5), 1e-15);
eq("quadratic vote cost", D.quadraticVoteCost(10), 100);
{ const qf = D.quadraticFunding(D.HARBOR.qf.projects, 10_000);
  near("QF matches add up to the pool", qf.projects.reduce((a, p) => a + p.match, 0), 10_000, 1e-9);
  ok("QF favours many small donors (100×$1 ≫ 10×$10 ≫ 1×$100)", qf.projects[0].match > qf.projects[2].match && qf.projects[2].match > qf.projects[1].match && qf.projects[1].match === 0);
  near("QF 100 × $1: 9,900/10,800 of the pool", qf.projects[0].match, 10_000 * 9900 / 10_800, 1e-9); }
{ const q = D.quorumReached({ forVotes: 30, againstVotes: 10, abstain: 5, supply: 1000, quorumPct: 0.035 });
  ok("quorum: FOR + ABSTAIN counts, passes", q.reached && q.passed && q.counted === 35);
  ok("quorum: AGAINST never counts toward quorum", !D.quorumReached({ forVotes: 10, againstVotes: 100, supply: 1000, quorumPct: 0.04 }).reached); }
near("flash-loan vote cost = votes · fee", D.flashLoanVoteCost({ votesNeeded: 1e6, feeBps: 5, price: 2 }).feeUSD, 1000, 1e-9);

// --- H. Harbor standard numbers (api-defi.md quotes these) ---
{ const H = D.harborNumbers();
  near("HBR 1,000 USDC buy → 49,357.90 HBR", H.buys[0].hbrOut, 49357.90, 0.005);
  near("HBR 10,000 USDC buy → 453,305.45 HBR", H.buys[1].hbrOut, 453305.45, 0.005);
  near("HBR sandwich front-run ≈ 528.54 USDC", H.sandwich.frontrunIn, 528.54, 0.005);
  near("HBR sandwich profit ≈ 106.07 USDC", H.sandwich.attackerProfit, 106.07, 0.005);
  near("staking APR at 36M", H.staking[1].apr, 0.0277205, 1e-6);
  near("FPMM YES price after 100 USDC", H.fpmm.pricesAfter.yes, 1100 / 2009.0909090909, 1e-9); }

console.log(`_defi.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
