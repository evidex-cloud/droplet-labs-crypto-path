// ai-x-crypto-fees — what a day of per-call purchases costs on four rails: a card charge per call (2.9% + $0.30),
// one monthly card invoice, one on-chain stablecoin payment per call (gas g + facilitator fee φ), and one on-chain
// settlement per day. Gas default ≈ $0.0013 (a transferWithAuthorization on Base, late Sept 2026). Fee maths via _eth.cardFee.
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let fac = "free", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("按次付费，四种通道各要多少手续费？", "Paying per call: what does each rail charge?")}</div>
    <div class="demo-grid">
      ${slider("aixf-p", T("每次调用价格（对数刻度）", "Price per call (log scale)"), -3, 1, 0.01, -2)}
      ${slider("aixf-n", T("每天调用次数", "Calls per day"), 10, 5000, 10, 800)}
      ${slider("aixf-g", T("每笔链上转账的 gas（美元）", "Gas per on-chain transfer (USD)"), 0.0001, 0.01, 0.0001, 0.0013)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("结算服务商收费 φ", "Facilitator fee φ")}</span>
      ${seg("aixf-fac", [["free", T("免费额度内", "within free tier")], ["paid", T("每笔 0.001 美元", "$0.001 per transfer")]], fac)}</div>
    <div class="aixf-stats"></div>
    <div class="aixf-table"></div>
    <div class="aixf-math"></div>
    <div class="aixf-chart"></div>
    <p class="demo-tip">${T("看什么：把价格停在 1 美分、次数停在 800，就是港务长的夜晚。每次刷卡的手续费是数据的几十倍；月结账单很便宜，但前提是先有账户关系；每次链上付款在 1 美分时 gas 仍占一成多；每天结算一次几乎免费——代价是卖家要先赊一天的账。", "What to notice: price at one cent and 800 calls is the harbourmaster's evening. Card-per-call fees are dozens of times the data; a monthly invoice is cheap but needs an account first; paying on chain per call still loses over a tenth to gas at one cent; one settlement a day is nearly free — at the price of the seller extending a day of credit.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const p = 10 ** vals["aixf-p"], n = vals["aixf-n"], g = vals["aixf-g"], phi = fac === "paid" ? 0.001 : 0;
    const spend = n * p;
    const rails = [
      { key: "card", label: T("每次刷卡", "card per call"), fee: n * E.cardFee(p), acct: true, cls: 2 },
      { key: "inv", label: T("月结卡账单", "monthly card invoice"), fee: E.cardFee(30 * spend) / 30, acct: true, cls: 1 },
      { key: "chain", label: T("每次链上付款", "on-chain per call"), fee: n * (g + phi), acct: false, cls: 0 },
      { key: "batch", label: T("每天链上结算一次", "one on-chain settlement a day"), fee: g + phi, acct: false, cls: 3 },
    ];
    const pctTxt = (x) => (x >= 10 ? Math.round(x * 100).toLocaleString("en-US") + "%" : x * 100 >= 1e-6 ? (x * 100).toPrecision(3) + "%" : "< 0.000001%");
    $(".aixf-stats").innerHTML = stats([
      [T("每次价格", "Price per call"), E.fmtUsd(p, p < 0.1 ? 3 : 2), "acc"],
      [T("每天花在数据上", "Spent on data per day"), E.fmtUsd(spend)],
      [T("每次刷卡的日手续费", "Card-per-call fees per day"), E.fmtUsd(rails[0].fee), "neg"],
      [T("每日结算的日手续费", "Daily-settlement fees per day"), E.fmtUsd(rails[3].fee, 4), "pos"],
    ]);
    $(".aixf-table").innerHTML = `<table><thead><tr><th>${T("通道", "Rail")}</th><th>${T("每天手续费", "Fees per day")}</th><th>${T("占数据花费", "Share of spend")}</th><th>${T("需要事先开户？", "Needs an account first?")}</th></tr></thead><tbody>${rails.map((r) => `<tr${r.key === "batch" ? ' class="hl"' : ""}><td>${r.label}</td><td>${E.fmtUsd(r.fee, r.fee < 1 ? 4 : 2)}</td><td>${pctTxt(r.fee / spend)}</td><td>${r.acct ? T("是", "yes") : T("否，一个地址即可", "no — an address is enough")}</td></tr>`).join("")}</tbody></table>`;
    $(".aixf-math").innerHTML = mathLine(String.raw`\begin{aligned} \frac{f_{\text{card}}(a)}{a} &= \frac{0.029 \times ${fmt(p, 3)} + 0.30}{${fmt(p, 3)}} = ${(E.cardFee(p) / p * 100).toFixed(1)}\% \\[4pt] \frac{f_{\text{chain}}(a)}{a} &= \frac{${fmt(g + phi, 3)}}{${fmt(p, 3)}} = ${((g + phi) / p * 100).toFixed(2)}\% \end{aligned}`);
    const pts = (f) => E.range(-3, 1, 81).map((l) => { const a = 10 ** l; return [l, Math.max(f(a) / (n * a), 1e-7)]; });
    $(".aixf-chart").innerHTML = lineChart({
      series: [
        { points: pts((a) => n * E.cardFee(a)), cls: 2, label: rails[0].label },
        { points: pts((a) => E.cardFee(30 * n * a) / 30), cls: 1, label: rails[1].label },
        { points: pts(() => n * (g + phi)), cls: 0, label: rails[2].label },
        { points: pts(() => g + phi), cls: 3, label: rails[3].label },
      ],
      logY: true, xmin: -3, xmax: 1, ymin: 1e-7, ymax: 1e3,
      xfmt: (l) => "$" + fmt(10 ** l, 2), yfmt: (v) => (v >= 1 ? fmt(v * 100, 3) + "%" : +(v * 100).toPrecision(2) + "%"),
      xlabel: T("每次调用价格", "price per call"), ylabel: T("手续费占数据花费", "fees as share of spend"),
      markers: [{ x: -2, label: "Chartroom $0.01" }],
      hlines: [{ y: 0.05, label: T("5% 线", "5% line") }],
    });
  };
  bindSliders(root, {
    "aixf-p": (v) => E.fmtUsd(10 ** v, 10 ** v < 0.1 ? 3 : 2), "aixf-n": (v) => Number(v).toLocaleString("en-US"),
    "aixf-g": (v) => "$" + (+v).toFixed(4),
  }, (v) => { vals = v; draw(); });
  onSeg(root, "aixf-fac", (v) => { fac = v; draw(); });
}
