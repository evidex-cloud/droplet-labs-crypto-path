// why-crypto-cost — what share of a cross-border payment disappears in fees: card (2.9% + $0.30), an international wire
// (a fixed fee you choose: banks vary) and a USDC transfer on an L2 such as Base (gas ≈ $0.0005–0.005, Sept 2026).
// Pure arithmetic; the wire fee is the reader's own assumption, not a quoted price.
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

// the slider is logarithmic; snap its value to two significant figures so $25 really is $25 (not $25.12)
const nice = (x) => { const q = 10 ** (Math.floor(Math.log10(x)) - 1); return +(Math.round(x / q) * q).toPrecision(2); };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆付钱给雷米：手续费吃掉多少？", "Sam pays Remi: how much do fees eat?")}</div>
    <div class="demo-grid">
      ${slider("wcc-a", T("付款金额（对数刻度）", "Payment size (log scale)"), 0, 4, 0.01, Math.log10(25).toFixed(3))}
      ${slider("wcc-w", T("电汇固定费（你的假设，因银行而异）", "Wire fixed fee (your assumption; banks vary)"), 0, 60, 1, 30)}
      ${slider("wcc-g", T("L2 上一笔 USDC 转账的 Gas（美元）", "Gas for one USDC transfer on an L2 (USD)"), 0.0005, 0.005, 0.0001, 0.001)}
    </div>
    <div class="wcc-stats"></div>
    <div class="wcc-math"></div>
    <div class="wcc-chart"></div>
    <div class="cmp-3">
      <div class="cmp-cell"><h5>${T("银行卡", "Card")}</h5>${T("几秒授权，资金几天后到账；买家可在数月内争议扣款。", "Authorized in seconds, funds arrive days later; the buyer can dispute for months.")}</div>
      <div class="cmp-cell"><h5>${T("国际电汇", "International wire")}</h5>${T("按工作日处理，常需一到数天；另有汇率差价（此处未计）。", "Processed on business days, often one to several; plus an FX spread (not counted here).")}</div>
      <div class="cmp-cell hl"><h5>${T("L2 上的 USDC", "USDC on an L2")}</h5>${T("约 2 秒进块，周末照常；进块后无法撤销，也没有拒付。", "In a block in about 2 seconds, weekends too; once included it cannot be reversed, and there are no chargebacks.")}</div>
    </div>
    <p class="demo-tip">${T("试试：把金额拖到 25 美元（萨姆的通行证），再拖到 1 美元和 5,000 美元。刷卡的固定 30 美分让小额付款很不划算；电汇的固定费更重；稳定币的成本几乎只剩 Gas，但它也拿掉了拒付和反欺诈保护。", "Try it: drag to $25 (Sam's pass), then to $1 and to $5,000. The card's fixed 30 cents crushes small payments, a wire's fixed fee is heavier still, and the stablecoin's cost is almost only gas, but it also removes chargebacks and fraud protection.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const draw = () => {
    const a = nice(10 ** vals["wcc-a"]), wire = vals["wcc-w"], gas = vals["wcc-g"];
    const card = E.cardFee(a), sc = card / a, sw = wire / a, sg = gas / a;
    const pct = (x) => (x >= 10 ? (x * 100).toFixed(0) : x >= 0.001 ? (x * 100).toFixed(2) : (x * 100).toPrecision(2)) + "%";
    $(".wcc-stats").innerHTML = stats([
      [T("付款", "Payment"), E.fmtUsd(a, a < 10 ? 2 : 0), "acc"],
      [T("银行卡手续费", "Card fee"), `${E.fmtUsd(card, 3)} · ${pct(sc)}`, sc > 0.05 ? "neg" : ""],
      [T("电汇手续费", "Wire fee"), `${E.fmtUsd(wire, 0)} · ${pct(sw)}`, sw > 0.05 ? "neg" : ""],
      [T("L2 上的 USDC", "USDC on an L2"), `${E.fmtUsd(gas, 4)} · ${pct(sg)}`, "pos"],
    ]);
    const fa = fmt(a, 4).replace(/,/g, "{,}");
    $(".wcc-math").innerHTML = mathLine(String.raw`\begin{gathered} s_{\text{${T("卡", "card")}}} = \frac{0.029 \times ${fa} + 0.30}{${fa}} = ${(sc * 100).toFixed(2)}\% \\ s_{\text{USDC}} = \frac{${gas}}{${fa}} = ${(sg * 100).toPrecision(2)}\% \end{gathered}`);
    const pts = (f) => E.range(0, 4, 121).map((l) => [l, Math.max(f(10 ** l) / 10 ** l, 1e-8)]);
    $(".wcc-chart").innerHTML = lineChart({
      series: [
        { points: pts((v) => E.cardFee(v)), cls: 2, label: T("银行卡 2.9% + $0.30", "Card 2.9% + $0.30") },
        { points: pts(() => wire), cls: 4, label: T(`电汇 $${wire}（假设）`, `Wire $${wire} (assumed)`), dashed: true },
        { points: pts(() => gas), cls: 0, label: T("L2 上的 USDC", "USDC on an L2") },
      ],
      logY: true, xmin: 0, xmax: 4, ymin: 1e-7, ymax: 100,
      xfmt: (l) => "$" + fmt(10 ** l, 2),
      yfmt: (v) => (v >= 1 ? fmt(v * 100, 3) + "%" : +(v * 100).toPrecision(2) + "%"),
      xlabel: T("付款金额", "payment size"), ylabel: T("手续费占比", "fee as share of payment"),
      markers: [{ x: Math.log10(25), label: T("萨姆的通行证 $25", "Sam's pass $25") }],
      points: [{ x: vals["wcc-a"], y: sc, cls: 2 }, { x: vals["wcc-a"], y: Math.max(sg, 1e-8), cls: 0 }],
    });
  };
  bindSliders(root, {
    "wcc-a": (v) => E.fmtUsd(nice(10 ** v), nice(10 ** v) < 10 ? 2 : 0),
    "wcc-w": (v) => "$" + v,
    "wcc-g": (v) => "$" + (+v).toFixed(4),
  }, (v) => { vals = v; draw(); });
}
