// hyperliquid-adl — auto-deleveraging (ADL), the last rung of Hyperliquid's liquidation ladder (simulated toy market).
// A large short on a thin token is squeezed and goes bankrupt. If neither the order book nor the liquidator vault
// can absorb it, the protocol closes profitable positions on the other side, ranked by
//   key = (mark / entry) × (notional / equity)      (docs, read 2026-09-27; shown here for longs)
// Highest key first: the most profitable, most leveraged winners are closed first. Accounts with no position never pay.
import { slider, bindSliders, seg, onSeg, stats, mathLine } from "./_viz.js";

export const LONGS = [
  { who: "Sam", entry: 1.0, size: 20000, margin: 4000 },
  { who: "W", entry: 0.8, size: 100000, margin: 80000 },
  { who: "D", entry: 1.1, size: 50000, margin: 2750 },
  { who: "MM", entry: 1.0, size: 30000, margin: 10000 },
  { who: "E", entry: 0.5, size: 40000, margin: 4000 },
];

export function adlRank(longs, mark) {
  return longs.map((p) => {
    const pnl = (mark - p.entry) * p.size, equity = p.margin + pnl, notional = p.size * mark;
    const key = equity > 0 ? (mark / p.entry) * (notional / equity) : -Infinity;
    return { ...p, pnl, equity, notional, key };
  }).sort((a, b) => b.key - a.key);
}

export function runAdl(longs, mark, bankruptSize) {
  const ranked = adlRank(longs, mark).filter((p) => p.pnl > 0);
  let left = bankruptSize;
  for (const p of ranked) { p.closed = Math.min(p.size, left); left -= p.closed; }
  return { ranked, uncovered: Math.max(0, left) };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vault = "no", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("自动减仓（ADL）：谁的盈利仓位先被平掉", "Auto-deleveraging (ADL): whose winning position is closed first")}</div>
    <p class="demo-meta">${T("玩具市场，模拟：一个冷门代币从 1.00 美元被拉升，一个大空单爆仓且保证金不够赔。", "A simulated toy market: a thin token is squeezed up from $1.00 and a large short goes bankrupt with too little margin to cover its loss.")}</p>
    <div class="demo-grid">
      ${slider("ad-m", T("标记价格（美元）", "Mark price (USD)"), 1.05, 3, 0.05, 2)}
      ${slider("ad-q", T("爆仓空单的数量（枚）", "Size of the bankrupt short (tokens)"), 10000, 240000, 10000, 120000)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("清算金库（HLP）能否接手？", "Can the liquidator vault (HLP) take the position?")}</span>
      ${seg("ad-v", [["no", T("不能：走到 ADL", "no: go to ADL")], ["yes", T("能：金库接手，不触发 ADL", "yes: the vault absorbs it, no ADL")]], vault)}</div>
    <div class="ad-stats"></div>
    <div class="ad-math"></div>
    <div class="ad-table"></div>
    <p class="demo-tip">${T("看什么：排序键把“赚了多少倍”（mark/entry）和“杠杆多高”（notional/equity）乘在一起——早早进场的 E 和 20 倍杠杆的 D 最先被平。他们保住已实现的利润，但仓位在最不想离场的时刻被强制关闭；没有仓位的人一分钱也不用分摊。", "What to notice: the key multiplies how far a position is up (mark/entry) by how leveraged it is (notional/equity) — early entrant E and 20× trader D are closed first. They keep the realized profit but lose the position exactly when they least want to exit; accounts with no position share nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const mark = vals["ad-m"], q = vals["ad-q"];
    const r = runAdl(LONGS, mark, vault === "yes" ? 0 : q);
    const closedN = r.ranked.filter((p) => p.closed > 0).length;
    $(".ad-stats").innerHTML = stats([
      [T("爆仓空单的名义价值", "Bankrupt short, notional"), "$" + Math.round(q * mark).toLocaleString("en-US")],
      [T("被减仓的账户数", "Accounts deleveraged"), vault === "yes" ? "0" : String(closedN), closedN && vault !== "yes" ? "neg" : "pos"],
      [T("无人承接的剩余", "Left uncovered"), vault === "yes" ? "—" : Math.round(r.uncovered).toLocaleString("en-US"), r.uncovered > 0 ? "neg" : ""],
    ]);
    const top = r.ranked[0];
    const tx = (zh, e) => String.raw`\text{${T(zh, e)}}`;
    $(".ad-math").innerHTML = mathLine(String.raw`\begin{aligned} ${tx("排序键", "key")} &= \frac{${tx("标记价", "mark")}}{${tx("开仓价", "entry")}} \times \frac{${tx("名义价值", "notional")}}{${tx("权益", "equity")}} \\[6pt] &= \frac{${mark.toFixed(2)}}{${top.entry.toFixed(2)}} \times \frac{${Math.round(top.notional).toLocaleString("en-US").replace(/,/g, "{,}")}}{${Math.round(top.equity).toLocaleString("en-US").replace(/,/g, "{,}")}} = ${top.key.toFixed(2)}\ \ (${top.who === "Sam" ? tx("萨姆", "Sam") : tx(top.who, top.who)}) \end{aligned}`);
    const name = (w) => (w === "Sam" ? T("萨姆", "Sam") : w);
    // six compact columns so the table fits a phone; it also scrolls sideways if needed
    $(".ad-table").innerHTML = `<div style="overflow-x:auto"><table><thead><tr><th>#</th><th>${T("多头", "Long")}</th><th>${T("数量 @ 开仓价", "Size @ entry")}</th><th>${T("权益", "Equity")}</th><th>${T("排序键", "Key")}</th><th>${T("被 ADL 平掉（实现利润）", "Closed by ADL (profit)")}</th></tr></thead><tbody>${r.ranked.map((p, i) => {
      const c = vault === "yes" ? 0 : p.closed || 0;
      return `<tr class="${c > 0 ? "hl" : ""}"><td>${i + 1}</td><td>${name(p.who)}</td><td>${p.size.toLocaleString("en-US")} @ ${p.entry.toFixed(2)}</td><td>$${Math.round(p.equity).toLocaleString("en-US")}</td><td>${p.key.toFixed(2)}</td><td>${c ? `${c.toLocaleString("en-US")} · +$${Math.round((mark - p.entry) * c).toLocaleString("en-US")}` : "—"}</td></tr>`;
    }).join("")}</tbody></table></div><p class="demo-out-sm">${T("MM＝做市商。简化：按标记价格平仓；实际的 ADL 成交价与被清算仓位的破产价有关。", "MM = a market maker. Simplified: positions are closed at the mark price; the real ADL price is tied to the liquidated position's bankruptcy price.")}</p>`;
  };
  bindSliders(root, { "ad-m": (v) => "$" + (+v).toFixed(2), "ad-q": (v) => (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
  onSeg(root, "ad-v", (v) => { vault = v; draw(); });
}
