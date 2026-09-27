// stablecoins — the mint/redeem arbitrage that holds a fiat-backed stablecoin near $1.
// A stablecoin trades against another dollar token in a Curve-style StableSwap pool (_defi.stableswap*, A = 100, $120M a side).
// Whitelisted arbitrageurs redeem at the issuer when the pool price falls below the band and mint when it rises above it.
// Order-flow noise is seeded (rng); sell waves, closed redemption windows and a reserve scare are scripted. Simulated, no network.
import * as D from "./_defi.js";
import { normal } from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

const AMP = 100, SIDE = 120e6, HOURS = 120, CARRY = 0.04 / 365; // one day of capital at an illustrative 4% a year
const POOL_FEE = 0; // pool fee set to zero so the band is exactly the issuer-side costs (real Curve pools charge ~1–4 bps)
const priceOf = (b) => D.stableswapPrice(b, AMP, 0, 1); // dollars per stablecoin

// largest trade (≤ cap) that moves the pool price to `target`: "buy" adds dollars (coin 1) and takes stablecoins, "sell" the reverse
function sizeTo(b, dir, target, cap) {
  const i = dir === "buy" ? 1 : 0, j = 1 - i;
  const after = (dx) => priceOf(D.stableswapSwap(b, AMP, i, j, dx, POOL_FEE).newBalances);
  if (cap <= 0) return 0;
  if (dir === "buy" ? after(cap) <= target : after(cap) >= target) return cap;
  let lo = 0, hi = cap;
  for (let k = 0; k < 36; k++) { const m = (lo + hi) / 2; if (dir === "buy" ? after(m) < target : after(m) > target) lo = m; else hi = m; }
  return lo;
}

export function simulate({ scen, costBps, capM, waveM, seed }) {
  const r = D.rng(seed), f = costBps / 1e4, cap = capM * 1e6;
  let bal = [SIDE, SIDE], supplyChange = 0, redeemed = 0, minted = 0, profit = 0, outside = 0, minP = 1, maxP = 1;
  const scare = scen === "svb" || scen === "loss", shut = scen === "weekend" || scare;
  const start = scare ? 8 : 24, waveH = 6, wave = scen === "calm" ? 0 : waveM * 1e6;
  const closed = (h) => shut && h >= start && h < start + 48;
  // 8.25% of reserves in doubt: until the rescue news (svb, hour start + 40) or for good (loss)
  const scared = (h) => scare && h >= start && (scen === "loss" || h < start + 40);
  const value = (h) => (scared(h) ? 1 - 0.0825 : 1); // what one coin redeems for, in the market's eyes
  const events = [], path = [[0, 1]];
  for (let h = 1; h <= HOURS; h++) {
    // 1) ordinary order flow (seeded noise): + buys the stablecoin, − sells it
    const flow = normal(r) * 1.5e6;
    if (flow > 0) bal = D.stableswapSwap(bal, AMP, 1, 0, flow, POOL_FEE).newBalances;
    else bal = D.stableswapSwap(bal, AMP, 0, 1, -flow, POOL_FEE).newBalances;
    // 2) scripted shocks: the sell wave; informed sellers while the coin trades above what it is worth; the rescue bid
    if (wave && h >= start && h < start + waveH) { bal = D.stableswapSwap(bal, AMP, 0, 1, wave / waveH, POOL_FEE).newBalances; if (h === start) events.push([h, "wave"]); }
    if (scared(h) && priceOf(bal) > value(h) + 0.002) bal = D.stableswapSwap(bal, AMP, 0, 1, 2e6, POOL_FEE).newBalances;
    if (scen === "svb" && h >= start + 40 && h < start + 46) { bal = D.stableswapSwap(bal, AMP, 1, 0, (wave * 0.5) / 6, POOL_FEE).newBalances; if (h === start + 40) events.push([h, "rescue"]); }
    // 3) arbitrage through the issuer, only while redemptions and mints are open
    const floor = value(h) - f - CARRY, ceil = 1 + f + CARRY;
    if (!closed(h)) {
      const p = priceOf(bal);
      if (p < floor) {
        const dx = sizeTo(bal, "buy", floor, cap);
        if (dx > 0) {
          const s = D.stableswapSwap(bal, AMP, 1, 0, dx, POOL_FEE); bal = s.newBalances;
          const proceeds = s.out * (value(h) - f - CARRY);
          profit += proceeds - dx; redeemed += s.out; supplyChange -= s.out;
        }
      } else if (p > ceil) {
        const q = sizeTo(bal, "sell", ceil, cap);
        if (q > 0) {
          const s = D.stableswapSwap(bal, AMP, 0, 1, q, POOL_FEE); bal = s.newBalances;
          profit += s.out - q * (1 + f + CARRY); minted += q; supplyChange += q;
        }
      }
    }
    if (h === start && closed(h)) events.push([h, "closed"]);
    if (h === start && scare) events.push([h, "scare"]);
    if (h === start + 48 && shut) events.push([h, "open"]);
    const p = priceOf(bal);
    path.push([h, p]); minP = Math.min(minP, p); maxP = Math.max(maxP, p);
    if (p < 1 - f - CARRY - 1e-6 || p > 1 + f + CARRY + 1e-6) outside++;
  }
  return { path, minP, maxP, outside, redeemed, minted, profit, supplyChange, events, band: [1 - f - CARRY, 1 + f + CARRY], start };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let scen = "wave", seed = 7, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("守住 1 美元：铸造 / 赎回套利（模拟，无网络）", "Holding $1: the mint/redeem arbitrage (simulated, no network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("情景", "Scenario")}</span>
      ${seg("sc-scen", [["calm", T("平静", "calm")], ["wave", T("抛售潮", "sell wave")], ["weekend", T("周末抛售潮", "weekend wave")], ["svb", T("储备恐慌 + 兜底（类似 2023）", "reserve scare + rescue (2023-style)")], ["loss", T("储备恐慌、无兜底", "reserve scare, no rescue")]], scen)}</div>
    <div class="demo-grid">
      ${slider("sc-cost", T("铸造 / 赎回成本（基点）", "Mint / redeem cost (bps)"), 0, 100, 1, 10)}
      ${slider("sc-cap", T("套利资金（每小时，百万美元）", "Arbitrage capital per hour ($M)"), 0, 50, 1, 15)}
      ${slider("sc-wave", T("抛售潮规模（百万美元）", "Sell-wave size ($M)"), 10, 200, 5, 90)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn sc-reseed">${T("换一组随机订单流", "New random order flow")}</button></div>
    <div class="sc-math"></div>
    <div class="sc-stats"></div>
    <div class="sc-chart"></div>
    <div class="demo-log sc-log"></div>
    <p class="demo-meta">${T("池子：StableSwap，A = 100，每边 1.2 亿美元，池内手续费设为 0，好让价格带正好等于发行方一侧的成本；资金占用按年化 4% 计一天（示意）。", "Pool: StableSwap, A = 100, $120M a side, pool fee set to 0 so the band equals the issuer-side costs exactly; one day of capital at an illustrative 4% a year.")}</p>
    <p class="demo-tip">${T("试试：先看“抛售潮”——套利者一赎回，价格就被拉回带内；再切到“周末抛售潮”，同样的抛售在通道关闭时把价格砸得更深；然后对比两个“储备恐慌”：有兜底时价格回到 1 美元，无兜底时套利只能把价格托在打折后的赎回价附近。把套利资金拖到 0，锚就只剩订单流在撑。", "Try it: start with the sell wave — once arbitrageurs redeem, the price snaps back into the band. Switch to the weekend wave: the same selling sinks the price much deeper while the channel is shut. Then compare the two reserve scares: with a rescue the price returns to $1; without one, arbitrage only holds it near the impaired redemption value. Drag arbitrage capital to 0 and nothing but order flow holds the peg.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const res = simulate({ scen, costBps: vals["sc-cost"], capM: vals["sc-cap"], waveM: vals["sc-wave"], seed });
    const [lo, hi] = res.band, f = vals["sc-cost"] / 1e4;
    $(".sc-math").innerHTML = mathLine(String.raw`\begin{aligned} \underbrace{1 - ${fmt(f, 3)} - \tfrac{0.04}{365}}_{\text{${T("低于此价：买入并赎回", "below: buy and redeem")}}} &= ${lo.toFixed(5)} \;\le\; p \\ \underbrace{1 + ${fmt(f, 3)} + \tfrac{0.04}{365}}_{\text{${T("高于此价：铸造并卖出", "above: mint and sell")}}} &= ${hi.toFixed(5)} \;\ge\; p \end{aligned}`);
    $(".sc-stats").innerHTML = stats([
      [T("最低价", "Lowest price"), "$" + res.minP.toFixed(4), res.minP < lo - 0.001 ? "neg" : "pos"],
      [T("带外小时数", "Hours outside band"), `${res.outside} / ${HOURS}`, res.outside > 12 ? "neg" : ""],
      [T("被赎回（销毁）", "Redeemed (burned)"), "$" + fmt(res.redeemed, 3)],
      [T("被铸造", "Minted"), "$" + fmt(res.minted, 3)],
      [T("套利者利润", "Arbitrage profit"), D.fmtUsd(res.profit, 0), res.profit >= 0 ? "acc" : "neg"],
    ]);
    const bands = [];
    if (scen === "weekend" || scen === "svb" || scen === "loss") bands.push({ x0: res.start, x1: res.start + 48, cls: 2, label: T("赎回关闭", "redemptions shut") });
    // one label for the pair: the two band lines are only ~0.2 cents apart and their labels would collide
    const hlines = [{ y: hi, label: T("价格带：上线铸造、下线赎回", "band: mint above, redeem below") }, { y: lo }];
    if (scen === "loss") hlines.push({ y: 1 - 0.0825 - f - 0.04 / 365, label: T("打折后的赎回线", "impaired redeem line") });
    const ymin = Math.min(0.99, Math.floor((res.minP - 0.005) * 200) / 200), ymax = Math.max(1.006, res.maxP + 0.002);
    $(".sc-chart").innerHTML = lineChart({
      series: [{ points: res.path, cls: 0, label: T("池内价格（美元 / 枚）", "pool price ($ per coin)") }],
      xmin: 0, xmax: HOURS, ymin, ymax, bands, hlines,
      xlabel: T("小时", "hour"), ylabel: T("价格", "price"), yfmt: (v) => "$" + v.toFixed(3),
    });
    const log = $(".sc-log"); log.innerHTML = "";
    for (const [h, k] of res.events) {
      const msg = {
        wave: T(`第 ${h} 小时：${vals["sc-wave"]} 百万美元的稳定币被分 6 小时砸进池子`, `hour ${h}: $${vals["sc-wave"]}M of the coin is dumped into the pool over 6 hours`),
        closed: T(`第 ${h} 小时：银行和发行方的赎回通道关闭（周末 / 银行出事）`, `hour ${h}: the issuer's redemption channel closes (weekend / bank failure)`),
        scare: T(`第 ${h} 小时：消息传出——8.25% 的储备困在一家出事的银行里`, `hour ${h}: news — 8.25% of the reserves are stuck in a failed bank`),
        rescue: T(`第 ${h} 小时：消息传来——被困储备有兜底，抄底买盘进场`, `hour ${h}: news — the stuck reserves are backstopped; bargain hunters buy`),
        open: T(`第 ${h} 小时：赎回重新开放，套利者开始工作`, `hour ${h}: redemptions reopen and arbitrageurs go to work`),
      }[k];
      logLine(log, msg, k === "open" || k === "rescue" ? "ok" : k === "wave" ? "warn" : "bad");
    }
    const last = res.path[res.path.length - 1][1];
    if (scen === "loss") logLine(log, T(`无兜底：每枚只能赎回约 0.9175 美元，套利者把价格托在这附近（期末 $${last.toFixed(4)}），而不是 1 美元。`, `No rescue: a coin redeems for only about $0.9175, so arbitrage holds the price near there (end: $${last.toFixed(4)}), not at $1.`), "bad");
    else logLine(log, res.redeemed > 0
      ? T(`套利者买入并赎回了 ${fmt(res.redeemed, 3)} 枚：供应收缩，价格回到带内（期末 $${last.toFixed(4)}）。`, `Arbitrageurs bought and redeemed ${fmt(res.redeemed, 3)} coins: supply shrank and the price came back into the band (end: $${last.toFixed(4)}).`)
      : T("这一轮没有人需要赎回：价格一直在带内或上方。", "No redemptions were needed this run: the price stayed inside or above the band."), res.redeemed > 0 ? "ok" : "");
  };
  bindSliders(root, { "sc-cost": (v) => `${v} bps`, "sc-cap": (v) => `$${v}M`, "sc-wave": (v) => `$${v}M` }, (v) => { vals = v; draw(); });
  onSeg(root, "sc-scen", (v) => { scen = v; draw(); });
  $(".sc-reseed").addEventListener("click", () => { seed = (seed * 48271) % 2147483647; draw(); });
}
