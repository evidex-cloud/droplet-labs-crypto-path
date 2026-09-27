// market-design — an LMSR market maker for the Harbor Cup final ("Will team Gull win?"), run side by side with a Gnosis-style
// FPMM seeded with 1,000 YES / 1,000 NO. Every trade's USDC cost on the LMSR is spent on the FPMM too, so you can compare.
// All maths from _defi.js: lmsrCost, lmsrPrices, lmsrTradeCost, lmsrMaxLoss, lmsrSharesForPrice, fpmmBuy.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let b = 1000, q = [0, 0], collected = 0, fp = { yes: 1000, no: 1000 }, fpShares = { yes: 0, no: 0 }, vals = {};
  const usd = (x) => D.fmtUsd(x);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("LMSR 做市商：Harbor 杯决赛", "An LMSR market maker for the Harbor Cup final")}</div>
    <div class="demo-grid">
      ${slider("md-b", T("流动性参数 b（改变即开新市场）", "Liquidity parameter b (changing it opens a new market)"), 100, 5000, 100, 1000)}
      ${slider("md-n", T("这一笔买多少份", "Shares in this trade"), 10, 3000, 10, 500)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on md-yes">${T("买 YES", "Buy YES")}</button>
      <button type="button" class="demo-btn md-no">${T("买 NO", "Buy NO")}</button>
      <button type="button" class="demo-btn md-70">${T("把 YES 推到 70%", "Push YES to 70%")}</button>
      <button type="button" class="demo-btn md-reset">${T("重开市场", "Reset market")}</button>
    </div>
    <div class="md-stats"></div>
    <div class="md-math"></div>
    <div class="md-chart"></div>
    <div class="demo-log md-log"></div>
    <p class="demo-tip">${T("看什么：从 50% 出发，“把 YES 推到 70%”要买 847.30 份、花 510.83 美元，均价 0.603。做市商不管怎样最多亏 b ln 2（b = 1,000 时是 693.15 美元）。把 b 调大十倍，同样的推动要花十倍的钱，但补贴上限也涨十倍。“YES 价格（FPMM）”那一格是把同样的钱投进 1,000/1,000 的 FPMM 的结果：在 50% 附近两者几乎一样。", "What to notice: from 50%, “push YES to 70%” buys 847.30 shares for $510.83, an average of 0.603. Whatever happens, the market maker loses at most b ln 2 ($693.15 at b = 1,000). Make b ten times larger and the same move costs ten times more, but so does the subsidy cap. The “YES price (FPMM)” tile spends the same dollars in a 1,000/1,000 FPMM: near 50% the two behave almost identically.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".md-log");

  const trade = (i, shares) => {
    const cost = D.lmsrTradeCost(q, i, shares, b);
    q = q.slice(); q[i] += shares; collected += cost;
    const f = D.fpmmBuy({ ...fp, amount: cost, outcome: i === 0 ? "yes" : "no" });
    fp = f.newPool; fpShares[i === 0 ? "yes" : "no"] += f.shares;
    const side = i === 0 ? "YES" : "NO";
    logLine(log, `${T("买入", "Bought")} ${shares.toFixed(2)} ${side} ${T("花", "for")} ${usd(cost)}${T("（均价 ", " (avg ")}${(cost / shares).toFixed(4)}${T("）", ")")} → YES ${D.fmtPct(D.lmsrPrices(q, b)[0], 2)} · ${T("同样的钱在 FPMM 买到", "same money in the FPMM buys")} ${f.shares.toFixed(2)} ${side}`, "ok");
    draw();
  };
  const hint = () => logLine(log, T(`新市场开盘：YES 50%，b = ${b}。点“买 YES”或“把 YES 推到 70%”开始交易。`, `New market: YES at 50%, b = ${b}. Press “Buy YES” or “Push YES to 70%” to trade.`));
  const reset = () => { q = [0, 0]; collected = 0; fp = { yes: 1000, no: 1000 }; fpShares = { yes: 0, no: 0 }; log.innerHTML = ""; hint(); draw(); };
  hint();

  const draw = () => {
    const [py, pn] = D.lmsrPrices(q, b), maxLoss = D.lmsrMaxLoss(b, 2);
    const pnlYes = collected - q[0], pnlNo = collected - q[1];
    const fpP = D.fpmmPrices(fp);
    $(".md-stats").innerHTML = stats([
      [T("YES 价格（LMSR）", "YES price (LMSR)"), D.fmtPct(py, 2), "acc"],
      [T("已收款 C(q) − C(0)", "Collected C(q) − C(0)"), usd(collected)],
      [T("若海鸥赢，做市商盈亏", "MM P&L if Gull wins"), usd(pnlYes), pnlYes < 0 ? "neg" : "pos"],
      [T("若海鸥输，做市商盈亏", "MM P&L if Gull loses"), usd(pnlNo), pnlNo < 0 ? "neg" : "pos"],
      [T("最坏亏损上限 b ln 2", "Worst-case loss b ln 2"), usd(maxLoss)],
      [T("YES 价格（FPMM）", "YES price (FPMM)"), D.fmtPct(fpP.yes, 2)],
    ]);
    const tq = (x) => (+x.toFixed(2)).toLocaleString("en-US").replace(/,/g, "{,}"); // 1,203.97 → 1{,}203.97 for KaTeX
    $(".md-math").innerHTML = mathLine(String.raw`\begin{aligned} C(\mathbf{q}) &= ${tq(b)} \ln\!\big(e^{${tq(q[0])}/${tq(b)}} + e^{${tq(q[1])}/${tq(b)}}\big) = ${tq(D.lmsrCost(q, b))} \\ p_{\text{YES}} &= \frac{e^{q_{\text{YES}}/b}}{e^{q_{\text{YES}}/b} + e^{q_{\text{NO}}/b}} = ${py.toFixed(4)} \end{aligned}`) +
      mathLine(String.raw`\begin{aligned} \min(\text{P\&L}) &\ge -\,b \ln 2 = -${tq(maxLoss)} \\ \text{${T("现在最坏", "worst now")}} &= ${tq(Math.min(pnlYes, pnlNo))} \end{aligned}`);
    const span = 3 * b, net = q[0] - q[1];
    $(".md-chart").innerHTML = lineChart({
      series: [
        { f: (x) => 1 / (1 + Math.exp(-x / b)), cls: 0, label: T(`LMSR，b = ${b}`, `LMSR, b = ${b}`) },
        { f: (x) => 1 / (1 + Math.exp(-x / (b * 2))), cls: 5, dashed: true, label: `b = ${b * 2}` },
      ],
      xmin: -span, xmax: span, ymin: 0, ymax: 1,
      points: [{ x: Math.max(-span, Math.min(span, net)), y: py, cls: 0, label: "YES " + (py * 100).toFixed(1) + "%" }],
      hlines: [{ y: 0.7, label: "70%" }],
      xlabel: T("净 YES 份数（YES 份数 − NO 份数）", "net YES shares (YES − NO)"), ylabel: T("YES 价格", "YES price"),
      yfmt: (v) => Math.round(v * 100) + "%", xfmt: (v) => fmt(v, 3),
    });
  };

  $(".md-yes").addEventListener("click", () => trade(0, vals["md-n"]));
  $(".md-no").addEventListener("click", () => trade(1, vals["md-n"]));
  $(".md-70").addEventListener("click", () => {
    const need = D.lmsrSharesForPrice(q, 0, 0.7, b);
    if (need.shares <= 0) { logLine(log, T("YES 已经不低于 70%。", "YES is already at or above 70%."), "warn"); return; }
    trade(0, need.shares);
  });
  $(".md-reset").addEventListener("click", reset);
  bindSliders(root, { "md-b": (v) => String(v), "md-n": (v) => String(v) }, (v) => {
    vals = v;
    if (v["md-b"] !== b) { b = v["md-b"]; reset(); } else draw();
  });
}
