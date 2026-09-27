// launch-mechanisms-dutch — a descending-price (Dutch) auction with a uniform clearing price, for a hypothetical HBR sale.
// Bids are illustrative. The clock price falls linearly; the auction clears at the highest price where demand ≥ supply.
import { lineChart, slider, bindSliders, stats, mathLine, fmt, esc } from "./_viz.js";

const P0 = 0.06, PMIN = 0.005, MINUTES = 60;
const BIDS = [ // [name zh, name en, max price USD, HBR wanted]
  ["基金 A", "Fund A", 0.045, 1_000_000], ["基金 B", "Fund B", 0.035, 1_500_000], ["萨姆", "Sam", 0.03, 50_000],
  ["公会", "Guild", 0.028, 800_000], ["玩家们", "Players", 0.025, 1_200_000], ["机器人", "Bot", 0.022, 2_000_000],
  ["晚到者", "Latecomers", 0.018, 1_500_000], ["马洛里", "Mallory", 0.012, 3_000_000],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("荷兰式拍卖：价格往下走，直到需求吃下全部供应", "Dutch auction: the price falls until demand absorbs the supply")}</div>
    <div class="demo-grid">
      ${slider("du-t", T("时钟（分钟）", "Clock (minutes)"), 0, MINUTES, 1, 20)}
      ${slider("du-q", T("出售的 HBR", "HBR for sale"), 1000000, 9000000, 250000, 5000000)}
    </div>
    <div class="du-stats"></div>
    <div class="du-math"></div>
    <div class="du-chart"></div>
    <div class="du-table"></div>
    <p class="demo-tip">${T("试试：拨动时钟，看价格每降一格就有更多出价者加入；再把出售量调大，成交价会被推到更低的出价者那里。所有中标者付同一个价格——出价最高的基金 A 也只付成交价，所以没人需要“抢跑”。这是示意出价，不是 Harbor 的真实方案。", "Try it: move the clock and watch more bidders join as the price steps down; raise the supply and the clearing price falls to a lower bidder. Every winner pays the same price — even Fund A, the highest bidder, pays only the clearing price, so nobody needs to race. Bids are illustrative; this is not Harbor's actual plan.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "du-t": (v) => `${v} min`, "du-q": (v) => fmt(v, 3) }, (v) => {
    const t = v["du-t"], Q = v["du-q"], clock = P0 - ((P0 - PMIN) * t) / MINUTES;
    const sorted = BIDS.slice().sort((a, b) => b[2] - a[2]);
    let cum = 0, clear = null;
    for (const b of sorted) { cum += b[3]; if (cum >= Q) { clear = b[2]; break; } }
    if (clear === null) clear = PMIN; // not enough demand: clears at the floor with tokens left over
    const clearT = ((P0 - clear) / (P0 - PMIN)) * MINUTES;
    const demandAt = (p) => BIDS.filter((b) => b[2] >= p).reduce((a, b) => a + b[3], 0);
    let left = Q; const alloc = sorted.map((b) => { const got = b[2] >= clear ? Math.min(b[3], left) : 0; left -= got; return [b, got]; });
    const sold = Q - left, raise = sold * clear, payAsBid = alloc.reduce((a, [b, got]) => a + got * b[2], 0);
    const done = clock <= clear;
    $(".du-stats").innerHTML = stats([
      [T("时钟价格", "Clock price"), "$" + clock.toFixed(4)],
      [T("此价位的需求", "Demand at this price"), `${fmt(demandAt(clock), 3)} / ${fmt(Q, 3)}`, done ? "pos" : ""],
      [T("成交价（统一价）", "Clearing price (uniform)"), "$" + clear.toFixed(3) + ` · ${T("第", "minute ")}${clearT.toFixed(1)}${T(" 分钟", "")}`, "acc"],
      [T("募集金额", "Raised"), "$" + fmt(raise, 4)],
      [T("若按各自出价付", "If each paid their bid"), "$" + fmt(payAsBid, 4)],
    ]);
    $(".du-math").innerHTML = mathLine(String.raw`p(t) = p_0 - (p_0 - p_{\min})\frac{t}{T} = ${clock.toFixed(4)}`) + mathLine(String.raw`p^{*} = \max\{\,p : D(p) \ge Q\,\} = ${clear.toFixed(3)}`);
    const pts = []; let c2 = 0; pts.push([0, sorted[0][2] + 0.005]);
    for (const b of sorted) { pts.push([c2 / 1e6, b[2]]); c2 += b[3]; pts.push([c2 / 1e6, b[2]]); }
    pts.push([c2 / 1e6, 0]);
    $(".du-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 1, label: T("需求曲线（累计出价）", "demand curve (cumulative bids)") }],
      xmin: 0, xmax: 11.5, ymin: 0, ymax: 0.065,
      markers: [{ x: Q / 1e6, label: T("供应", "supply") }], hlines: [{ y: clock, label: T("时钟价", "clock") }],
      points: [{ x: Q / 1e6, y: clear, cls: 2, label: "p*" }],
      xlabel: T("HBR（百万）", "HBR (millions)"), ylabel: T("美元/HBR", "USD per HBR"), yfmt: (y) => "$" + y.toFixed(3),
    });
    $(".du-table").innerHTML = `<table><tr><th>${T("出价者", "Bidder")}</th><th>${T("最高价", "Max price")}</th><th>${T("想要", "Wants")}</th><th>${T("分到", "Gets")}</th></tr>${alloc.map(([b, got]) => `<tr${got > 0 ? ' class="hl"' : ""}><td>${esc(T(b[0], b[1]))}</td><td>$${b[2].toFixed(3)}</td><td>${fmt(b[3], 3)}</td><td>${got > 0 ? fmt(got, 3) : "—"}</td></tr>`).join("")}</table>`;
  });
}
