// rwa — tokenized T-bill fund simulator: daily NAV accrual, an on-chain NAV oracle that only updates on business days,
// primary mint/redeem that keeps the secondary price near NAV, and a redemption gate that opens a discount.
// Harbor's treasury puts 100,000 USDC in on day 0. All numbers illustrative; no network.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const DAYS = 60, START = 100_000;
const isBusinessDay = (d) => d % 7 < 5; // day 0 is a Monday

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let gate = "none", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("代币化国库券基金：净值、预言机与赎回闸门", "Tokenized T-bill fund: NAV, oracle and redemption gate")}</div>
    <div class="demo-grid">
      ${slider("rw-y", T("净收益率（年化 %）", "Net yield (annual %)"), 0, 6, 0.1, 3.6)}
      ${slider("rw-c", T("申购 / 赎回成本（基点）", "Mint / redeem cost (bps)"), 0, 50, 1, 5)}
      ${slider("rw-g", T("闸门时长（天）", "Gate length (days)"), 5, 90, 5, 30)}
      ${slider("rw-r", T("买家要求的回报（年化 %）", "Buyer's required return (annual %)"), 4, 40, 1, 15)}
      ${slider("rw-q", T("出事概率 q（%）", "Probability of trouble q (%)"), 0, 20, 1, 0)}
      ${slider("rw-R", T("出事时收回比例 R（%）", "Recovery if trouble R (%)"), 0, 100, 5, 50)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("事件", "Event")}</span>
      ${seg("rw-ev", [["none", T("一切正常", "business as usual")], ["gate", T("第 20 天起暂停赎回", "redemptions gated from day 20")]], gate)}</div>
    <div class="rw-stats"></div>
    <div class="rw-math"></div>
    <div class="rw-chart"></div>
    <p class="demo-meta">${T("示意数字，模拟的基金与市场，无网络。", "Illustrative numbers; the fund and the market are simulated, no network.")}</p>
    <p class="demo-tip">${T("看什么：周末链上 NAV 停在周五的值，周一跳一格；平时申购赎回的套利把二级价格夹在 NAV 附近；一旦暂停赎回，价格立刻跌到 NAV 之下，折价随剩余天数、要求回报和出事概率变化，闸门结束时再收敛回来。", "What to notice: on weekends the on-chain NAV freezes at Friday's value and jumps on Monday; normally mint/redeem arbitrage pins the secondary price near NAV; once redemptions are gated the price drops below NAV, the discount scales with the days left, the required return and the chance of trouble, and it converges back as the gate ends.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const y = vals["rw-y"] / 100, c = vals["rw-c"] / 10_000, G = vals["rw-g"], r = vals["rw-r"] / 100, q = vals["rw-q"] / 100, R = vals["rw-R"] / 100;
    const g0 = 20, g1 = g0 + G;
    const nav = [], oracle = [], price = [], lo = [], hi = [];
    let lastPosted = 1, maxDisc = 0, worstDay = null, maxStale = 0, stale = 0;
    for (let d = 0; d <= DAYS; d++) {
      const n = (1 + y / 365) ** d;
      if (isBusinessDay(d)) { lastPosted = n; stale = 0; } else stale++;
      maxStale = Math.max(maxStale, stale);
      const gated = gate === "gate" && d >= g0 && d < g1;
      let p;
      if (gated) {
        const left = g1 - d;
        p = (n * (1 + (y * left) / 365) * (1 - q * (1 - R))) / (1 + (r * left) / 365);
      } else p = lastPosted; // arbitrageurs mint/redeem at the posted NAV, so the market trades there (within the band)
      nav.push([d, n]); oracle.push([d, lastPosted]); price.push([d, p]);
      lo.push([d, lastPosted * (1 - c)]); hi.push([d, lastPosted * (1 + c)]);
      const disc = 1 - p / n;
      if (disc > maxDisc) { maxDisc = disc; worstDay = d; }
    }
    const endNav = nav[DAYS][1];
    const tokens = START / 1; // bought at NAV 1.0000 on day 0
    const worstValue = worstDay != null ? tokens * price[worstDay][1] : tokens * endNav;
    $(".rw-stats").innerHTML = stats([
      [T(`第 ${DAYS} 天的 NAV`, `NAV on day ${DAYS}`), `$${endNav.toFixed(6)}`, "acc"],
      [T("金库的收益（持有到期）", "Treasury's gain (held)"), D.fmtUsd(tokens * (endNav - 1)), "pos"],
      [T("同期若放在 USDC", "Same days in USDC"), "$0.00"],
      [T("链上 NAV 最长过期", "Longest oracle staleness"), T(`${maxStale} 天`, `${maxStale} days`)],
      [T("最大折价", "Largest discount"), `${(maxDisc * 100).toFixed(2)}%`, maxDisc > 0.001 ? "neg" : ""],
      [T("最差一天被迫卖出的价值", "Forced sale on the worst day"), D.fmtUsd(worstValue, 0), maxDisc > 0.001 ? "neg" : ""],
    ]);
    if (gate === "gate") {
      const left = G, n = (1 + y / 365) ** g0;
      $(".rw-math").innerHTML = mathLine(String.raw`P_{${g0}} = ${n.toFixed(5)} \cdot \frac{(1 + ${y.toFixed(3)} \cdot \tfrac{${left}}{365})(1 - ${q.toFixed(2)} \cdot ${(1 - R).toFixed(2)})}{1 + ${r.toFixed(2)} \cdot \tfrac{${left}}{365}} = ${price[g0][1].toFixed(5)}`);
    } else {
      $(".rw-math").innerHTML = mathLine(String.raw`\text{NAV}_{${DAYS}} = \left(1 + \frac{${y.toFixed(3)}}{365}\right)^{${DAYS}} = ${endNav.toFixed(6)}`);
    }
    const all = [...nav, ...price, ...lo].map((p) => p[1]);
    $(".rw-chart").innerHTML = lineChart({
      series: [
        { points: hi, cls: 5, label: T("申购上沿", "mint bound"), dashed: true },
        { points: lo, cls: 5, label: T("赎回下沿", "redeem bound"), dashed: true },
        { points: nav, cls: 0, label: T("真实 NAV（每日累积）", "true NAV (accrues daily)") },
        { points: oracle, cls: 1, label: T("链上 NAV 预言机", "on-chain NAV oracle") },
        { points: price, cls: 2, label: T("二级市场价格", "secondary price") },
      ],
      bands: gate === "gate" ? [{ x0: g0, x1: Math.min(g1, DAYS), cls: 1, label: T("赎回暂停", "gate") }] : [],
      xmin: 0, xmax: DAYS, ymin: Math.min(...all) - 0.001, ymax: Math.max(...all) + 0.001,
      xlabel: T("天（第 0 天是周一）", "day (day 0 is a Monday)"), ylabel: T("每枚代币（美元）", "USD per token"), yfmt: (v) => fmt(v, 5),
    });
  };
  bindSliders(root, {
    "rw-y": (v) => (+v).toFixed(1) + "%", "rw-c": (v) => v + " bps", "rw-g": (v) => T(`${v} 天`, `${v} days`),
    "rw-r": (v) => v + "%", "rw-q": (v) => v + "%", "rw-R": (v) => v + "%",
  }, (v) => { vals = v; draw(); });
  onSeg(root, "rw-ev", (v) => { gate = v; draw(); });
}
