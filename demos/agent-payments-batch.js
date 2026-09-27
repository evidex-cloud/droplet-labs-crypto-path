// agent-payments-batch — batch settlement for per-call payments: n calls share one on-chain settlement of cost F, so the
// payment overhead per call is c(n) = F/n + v (_eth.amortized), while the seller extends X = n × p of credit before the
// batch settles. An escrow deposit D makes that credit safe up to D. Default F ≈ $0.004 (three transfers at ≈ $0.0013,
// Base, late Sept 2026 — illustrative); per-call on-chain payment ≈ $0.0013 for comparison.
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, meters, fmt } from "./_viz.js";

const PER_CALL_GAS = 0.0013;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("批量结算：手续费换信用风险", "Batch settlement: trading fees for credit risk")}</div>
    <div class="demo-grid">
      ${slider("apb-n", T("每批调用次数 n（对数刻度）", "Calls per batch n (log scale)"), 0, 4, 0.001, Math.log10(800))}
      ${slider("apb-f", T("一批结算的链上成本 F（美元）", "On-chain cost of one settlement F (USD)"), 0.001, 0.02, 0.001, 0.004)}
      ${slider("apb-p", T("每次价格 p（美分）", "Price per call p (cents)"), 0.1, 10, 0.1, 1)}
      ${slider("apb-d", T("买方托管押金 D（美元）", "Buyer's escrow deposit D (USD)"), 1, 100, 1, 10)}
    </div>
    <div class="apb-stats"></div>
    <div class="apb-math"></div>
    <div class="apb-meters"></div>
    <div class="apb-chart"></div>
    <p class="demo-tip">${T("看什么：n = 800 时，每次调用的支付开销只剩几百万分之一美元，远低于每次单独上链的约 0.0013 美元；可是卖家在结算前先赊出了 8 美元。把 n 拖大，手续费继续下降，赊账却超过押金 D——那一段就是没有担保的信用。", "What to notice: at n = 800 the payment overhead per call is a few millionths of a dollar, far below ≈ $0.0013 for paying each call on chain — but the seller has extended $8 of credit before settling. Drag n higher and fees keep falling while the credit outgrows the deposit D: that part is unsecured.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const n = Math.round(10 ** vals["apb-n"]), F = vals["apb-f"], p = vals["apb-p"] / 100, D = vals["apb-d"], v = 0;
    const c = E.amortized(F, n, v), share = c / p, X = n * p, perCallShare = PER_CALL_GAS / p;
    $(".apb-stats").innerHTML = stats([
      [T("每批调用 n", "Calls per batch n"), n.toLocaleString("en-US"), "acc"],
      [T("每次开销 c(n)", "Overhead per call c(n)"), "$" + (c < 0.0001 ? (c >= 1e-6 ? String(+c.toPrecision(2)) : c.toExponential(1)) : c.toFixed(5)), "pos"],
      [T("占价格", "Share of price"), (share * 100 < 0.01 ? (share * 100 >= 1e-6 ? (share * 100).toPrecision(2) : (share * 100).toExponential(1)) : (share * 100).toFixed(share * 100 < 1 ? 3 : 1)) + "%"],
      [T("每次单独上链时", "If each call settled on chain"), (perCallShare * 100).toFixed(1) + "%", "neg"],
      [T("结算前的赊账 X", "Credit before settlement X"), E.fmtUsd(X), X > D ? "neg" : "pos"],
    ]);
    $(".apb-math").innerHTML = mathLine(String.raw`c(n) = \frac{F}{n} + v = \frac{${F.toFixed(3)}}{${n.toLocaleString("en-US").replace(/,/g, "{,}")}} + 0 = ${c < 0.0001 ? c.toExponential(2).replace("e", String.raw` \times 10^{`) + "}" : c.toFixed(5)}, \qquad X = n \times p = ${n.toLocaleString("en-US").replace(/,/g, "{,}")} \times ${p.toFixed(3)} = ${X.toFixed(2)}`);
    $(".apb-meters").innerHTML = meters([
      [T("赊账 X", "credit X"), X, Math.max(X, D) * 1.1, X > D ? 2 : 0, E.fmtUsd(X)],
      [T("押金 D", "deposit D"), D, Math.max(X, D) * 1.1, 3, E.fmtUsd(D, 0)],
    ]);
    const pts = E.range(0, 4, 81).map((l) => [l, Math.max(E.amortized(F, 10 ** l, v) / p, 1e-7)]);
    $(".apb-chart").innerHTML = lineChart({
      series: [
        { points: pts, cls: 0, label: T("批量结算：c(n) / p", "batch settlement: c(n) / p") },
        { points: [[0, perCallShare], [4, perCallShare]], cls: 2, dashed: true, label: T("每次单独上链", "each call on chain") },
      ],
      logY: true, xmin: 0, xmax: 4, ymin: 1e-6, ymax: 10,
      xfmt: (l) => fmt(10 ** l, 2), yfmt: (y) => +(y * 100).toPrecision(2) + "%",
      xlabel: T("每批调用次数 n", "calls per batch n"), ylabel: T("支付开销占价格", "payment overhead / price"),
      markers: [{ x: vals["apb-n"], label: "n = " + n.toLocaleString("en-US") }],
    });
  };
  bindSliders(root, {
    "apb-n": (v) => Math.round(10 ** v).toLocaleString("en-US"), "apb-f": (v) => "$" + (+v).toFixed(3),
    "apb-p": (v) => (+v).toFixed(1) + "¢", "apb-d": (v) => E.fmtUsd(+v, 0),
  }, (v) => { vals = v; draw(); });
}
