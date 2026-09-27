// intents-dutch — a UniswapX-style Dutch auction for Sam's 10,000 USDC order: the ask decays block by block from a start
// amount to the floor; fillers with different limits decide when to fill. Simulated (no network); Base blocks are 2 s.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const FLOOR = 448_772;
// what a filler routing through the launch pool can deliver: 453,305.45 HBR from the engine, minus ~5 HBR of gas → 453,300
const ROUTER = Math.floor(D.cpSwap(D.HARBOR.pool, 10_000, "yToX").out / 100) * 100;
const texN = (v, d = 0) => D.fmtNum(v, d).replace(/,/g, "{,}"); // thousands separators inside LaTeX

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let set = "both", strat = "eager", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("荷兰式拍卖：要价一路下降，谁先接手？", "Dutch auction: the ask falls — who fills first?")}</div>
    <div class="demo-grid">
      ${slider("du-start", T("起始要价（HBR）", "Start amount (HBR)"), 455000, 490000, 1000, 472000)}
      ${slider("du-n", T("衰减时长（区块，每块 2 秒）", "Decay length (blocks, 2 s each)"), 10, 150, 5, 60)}
      ${slider("du-b", T("库存公司最多能给（HBR）", "Inventory firm can give up to (HBR)"), 440000, 485000, 500, 466000)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("在场的填单方", "Fillers present")}</span>
      ${seg("du-set", [["both", T("路由器 + 库存公司", "router + inventory firm")], ["one", T("只有库存公司", "inventory firm only")], ["router", T("只有路由器", "router only")]], set)}</div>
    <div class="demo-row"><span class="demo-label">${T("胜者的策略", "Winner's strategy")}</span>
      ${seg("du-st", [["eager", T("一有利润就成交", "fill as soon as profitable")], ["wait", T("拖到对手出手前一刻", "wait until just before the rival")]], strat)}</div>
    <div class="du-stats"></div>
    <div class="du-math"></div>
    <div class="du-chart"></div>
    <p class="demo-meta">${T("模拟拍卖，无网络；Base 每 2 秒一个区块，路由器的上限来自发行池的真实兑换数学。", "Simulated auction, no network; Base makes a block every 2 s, and the router's limit comes from the launch pool's real swap math.")}</p>
    <p class="demo-tip">${T("试试：选“拖到对手出手前一刻”，再把路由器去掉——只剩一家时，它会一直等到底线 448,772。竞争，而不是拍卖形式本身，决定了萨姆能拿多少。", "Try it: pick “wait until just before the rival”, then remove the router — alone, the firm waits all the way to the 448,772 floor. Competition, not the auction format itself, decides what Sam gets.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const start = vals["du-start"], N = vals["du-n"], rB = vals["du-b"];
    const out = (b) => (b <= 0 ? start : b >= N ? FLOOR : start - ((start - FLOOR) * b) / N);
    const firstBlock = (r) => { if (r < FLOOR) return null; for (let b = 0; b <= N; b++) if (out(b) <= r + 1e-9) return b; return null; };
    const fillers = [];
    if (set !== "one") fillers.push({ name: T("路由器", "router"), r: ROUTER, cls: 1 });
    if (set !== "router") fillers.push({ name: T("库存公司", "inventory firm"), r: rB, cls: 3 });
    fillers.sort((a, b) => b.r - a.r);
    const W = fillers[0], R2 = fillers[1];
    const b1 = W ? firstBlock(W.r) : null;
    let fillBlock = null;
    if (b1 != null) {
      if (strat === "eager") fillBlock = b1;
      else {
        const b2 = R2 ? firstBlock(R2.r) : null;
        fillBlock = b2 == null ? N : Math.max(b1, b2 - 1);
      }
    }
    const step = (start - FLOOR) / N;
    const got = fillBlock != null ? out(fillBlock) : null;
    const p = 10_000 / (got || FLOOR);
    $(".du-stats").innerHTML = stats(fillBlock == null
      ? [[T("结果", "Result"), T("无人成交，订单过期", "no fill — the order expires"), "neg"], [T("每块降价", "Drop per block"), `${fmt(step, 4)} HBR`]]
      : [
        [T("成交区块", "Fill block"), `${fillBlock} (${fillBlock * 2} s)`, "acc"],
        [T("萨姆收到", "Sam receives"), `${D.fmtNum(got, 2)} HBR`, "pos"],
        [T("高于底线的盈余", "Surplus over floor"), `${D.fmtNum(got - FLOOR, 2)} HBR ≈ ${D.fmtUsd((got - FLOOR) * p)}`],
        [T("胜者利润", "Winner's margin"), `${D.fmtNum(W.r - got, 2)} HBR`],
        [T("胜者", "Winner"), W.name],
      ]);
    const bShow = fillBlock ?? N;
    $(".du-math").innerHTML = mathLine(String.raw`\text{out}(${bShow}) = ${texN(start)} - (${texN(start)} - ${texN(FLOOR)}) \cdot \frac{${bShow}}{${N}} = ${texN(out(bShow), 2)}`);
    const pts = []; for (let b = 0; b <= N; b++) { pts.push([b, out(b)]); if (b < N) pts.push([b + 1, out(b)]); }
    $(".du-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("要价 out(t)", "ask out(t)") }],
      xmin: 0, xmax: N, ymin: Math.min(FLOOR, ...fillers.map((f) => f.r)) - 3000, ymax: Math.max(start, ...fillers.map((f) => f.r)) + 3000,
      hlines: [{ y: FLOOR, label: T("底线 448,772", "floor 448,772") }, ...fillers.map((f) => ({ y: f.r, label: `${f.name} ${D.fmtNum(f.r)}` }))],
      points: got != null ? [{ x: fillBlock, y: got, cls: 2, label: T("成交", "fill") }] : [],
      xlabel: T("区块（从衰减开始算）", "block since the decay started"), ylabel: "HBR", yfmt: (v) => fmt(v, 4),
    });
  };
  bindSliders(root, { "du-start": (v) => D.fmtNum(+v), "du-n": (v) => `${v} (${v * 2} s)`, "du-b": (v) => D.fmtNum(+v) }, (v) => { vals = v; draw(); });
  onSeg(root, "du-set", (v) => { set = v; draw(); });
  onSeg(root, "du-st", (v) => { strat = v; draw(); });
}
