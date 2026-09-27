// mev — Mallory sandwiches Sam's HBR buy on the Harbor pool (5,000,000 HBR + 100,000 USDC, 0.30%). The front-run is the
// largest one that still lets Sam's trade pass its slippage check (_defi.sandwich, bisection). Route, gas and the share Mallory
// must bid to the builder decide whether the attack happens. The mempool, bundle and block are simulated (no network).
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const POOL = D.HARBOR.pool;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let route = "public", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("夹子攻击模拟器：马洛里夹击萨姆的 HBR 买单", "Sandwich simulator: Mallory sandwiches Sam's HBR buy")}</div>
    <div class="demo-grid">
      ${slider("mv-in", T("萨姆买入金额（USDC）", "Sam's buy (USDC)"), 1000, 50000, 500, 10000)}
      ${slider("mv-s", T("滑点容忍度", "Slippage tolerance"), 0.001, 0.05, 0.001, 0.01)}
      ${slider("mv-gas", T("马洛里两笔交易的 Gas（美元）", "Mallory's gas for two swaps (USD)"), 0, 20, 0.5, 2)}
      ${slider("mv-bid", T("为进块付给构建者的比例", "Share bid to the builder to get in"), 0, 0.99, 0.01, 0.8)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("萨姆的交易路径", "Sam's route")}</span>
      ${seg("mv-route", [["public", T("公开内存池", "public mempool")], ["private", T("私有 RPC / 订单流拍卖", "private RPC / order-flow auction")]], route)}</div>
    <div class="mv-stats"></div>
    <div class="mv-math"></div>
    <div class="mv-chart"></div>
    <div class="demo-log mv-log"></div>
    <p class="demo-tip">${T("看什么：马洛里最多只能拿走萨姆的滑点容忍度——1% 的容忍度就是 1% 的损失。把容忍度调到 0.1%，利润扣掉 Gas 和给构建者的出价后几乎不剩什么；把出价比例调高，就能看到竞争怎样把 MEV 从搜索者手里转给构建者和验证者。切到私有路径：没人能在萨姆之前看见这笔交易。", "What to notice: Mallory can take at most Sam's slippage tolerance — a 1% tolerance is a 1% loss. Drop it to 0.1% and almost nothing is left after gas and the builder bid; raise the bid share to see competition move MEV from the searcher to builders and validators. Switch to the private route: nobody sees the trade before it lands.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".mv-log");
  const draw = () => {
    const v = vals["mv-in"], s = vals["mv-s"], gas = vals["mv-gas"], bid = vals["mv-bid"];
    const w = D.sandwich({ ...POOL, victimIn: v, slippage: s });
    const gross = w.attackerProfit, toBuilder = gross * bid, net = gross - toBuilder - gas;
    const attack = route === "public" && net > 0 && w.frontrunIn > 0;
    const samOut = attack ? w.victimOut : w.victimOutNoAttack;
    const lostHbr = w.victimOutNoAttack - samOut;
    $(".mv-stats").innerHTML = stats([
      [T("萨姆收到的 HBR", "HBR Sam receives"), E.fmtNum(samOut, 2), "acc"],
      [T("萨姆少拿的 HBR", "HBR Sam loses"), E.fmtNum(lostHbr, 2) + (attack ? ` (${E.fmtUsd(w.victimLossQuote)})` : ""), lostHbr > 0 ? "neg" : "pos"],
      [T("马洛里的抢跑（USDC）", "Mallory's front-run (USDC)"), attack ? E.fmtNum(w.frontrunIn, 2) : "—"],
      [T("毛利润（未扣 Gas 与出价）", "Gross profit (before gas & bid)"), E.fmtUsd(gross), ""],
      [T("付给构建者 → 验证者", "To builder → validator"), attack ? E.fmtUsd(toBuilder) : "—"],
      [T("马洛里净赚", "Mallory's net"), attack ? E.fmtUsd(net) : T("不动手", "no attack"), attack ? "neg" : "pos"],
    ]);
    $(".mv-math").innerHTML = mathLine(String.raw`\begin{aligned}
      \text{${T("最低成交量", "min out")}} &= (1 - ${s.toFixed(3)}) \times ${fmt(w.victimOutNoAttack, 6)} = ${fmt(w.minOut, 6)}\ \text{HBR} \\
      \Pi &= \underbrace{${w.backrunOut.toFixed(2)}}_{\text{${T("尾随卖出", "back-run")}}} - \underbrace{${w.frontrunIn.toFixed(2)}}_{\text{${T("抢跑", "front-run")}}} - \underbrace{${(toBuilder + gas).toFixed(2)}}_{\text{${T("Gas + 出价", "gas + bid")}}} = ${net.toFixed(2)}\ \text{USDC}
    \end{aligned}`);
    const steps = attack ? w.priceSteps.map((p) => p.price) : [POOL.y / POOL.x, POOL.y / POOL.x, D.cpSwap(POOL, v, "yToX").spotAfter, D.cpSwap(POOL, v, "yToX").spotAfter];
    const names = [T("开始", "start"), T("抢跑", "front-run"), T("萨姆", "Sam"), T("尾随卖出", "back-run")];
    $(".mv-chart").innerHTML = lineChart({
      series: [{ points: steps.map((p, i) => [i, p]), cls: attack ? 2 : 0, dots: true, label: T("池子现价（USDC/HBR）", "pool spot price (USDC per HBR)") }],
      xmin: 0, xmax: 3, xstep: 1, xfmt: (i) => names[Math.round(i)] || "", yfmt: (p) => "$" + p.toFixed(4), H: 220,
      points: steps.map((p, i) => ({ x: i, y: p, cls: attack ? 2 : 0, label: "$" + p.toFixed(5) })),
    });
    log.innerHTML = "";
    if (attack) {
      log.insertAdjacentHTML("beforeend", `<div class="bad">① ${T("马洛里", "Mallory")}: ${E.fmtUsd(w.frontrunIn)} → ${E.fmtNum(w.frontrunBaseOut, 2)} HBR</div>`);
      log.insertAdjacentHTML("beforeend", `<div>② ${T("萨姆", "Sam")}: ${E.fmtUsd(v, 0)} → ${E.fmtNum(w.victimOut, 2)} HBR (${T("最低", "min")} ${E.fmtNum(w.minOut, 2)}) ✓</div>`);
      log.insertAdjacentHTML("beforeend", `<div class="bad">③ ${T("马洛里", "Mallory")}: ${E.fmtNum(w.frontrunBaseOut, 2)} HBR → ${E.fmtUsd(w.backrunOut)}</div>`);
    } else if (route === "private") {
      log.insertAdjacentHTML("beforeend", `<div class="ok">${T("交易直接送到构建者，区块上链前不公开：没人能插到前面。在订单流拍卖里，搜索者只能在它后面做套利，并把大部分利润返还给萨姆。", "The transaction goes straight to builders and stays private until the block lands: nobody can get in front. In an order-flow auction, searchers may only back-run it and must return most of that profit to Sam.")}</div>`);
    } else {
      log.insertAdjacentHTML("beforeend", `<div class="warn">${T("交易在公开内存池里可见，但扣掉 Gas 和出价后夹击无利可图：马洛里放过了这一笔。", "The transaction is visible in the public mempool, but after gas and the bid a sandwich doesn't pay: Mallory lets this one go.")}</div>`);
    }
  };
  bindSliders(root, {
    "mv-in": (x) => E.fmtUsd(+x, 0), "mv-s": (x) => (x * 100).toFixed(1) + "%", "mv-gas": (x) => E.fmtUsd(+x), "mv-bid": (x) => (x * 100).toFixed(0) + "%",
  }, (x) => { vals = x; draw(); });
  onSeg(root, "mv-route", (r) => { route = r; draw(); });
}
