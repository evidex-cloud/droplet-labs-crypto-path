// launch-mechanisms — a pump.fun-style bonding curve (constant product on virtual reserves: 30 SOL / 1.073B tokens, 793.1M sold on
// the curve), from pumpCurve in _defi.js. Buy and sell as “you”, let a crowd and a whale arrive, watch graduation. Simulated, no network.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, stats, mathLine, logLine, fmt, texNum } from "./_viz.js";

const SOL_USD = 125; // illustrative SOL price (late Sept 2026 level) — not a forecast
const FOR_SALE = 793_100_000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let fee = "0", c, me, trades;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("meme 发射台曲线：谁先买，谁便宜", "A memecoin launchpad curve: first in, cheapest")}</div>
    <div class="demo-row"><span class="demo-label">${T("协议手续费", "Protocol fee")}</span>
      ${seg("lm-fee", [["0", T("0（纯曲线）", "0 (pure curve)")], ["100", T("100 基点（文档值）", "100 bps (docs)")]], fee)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on lm-b1">${T("你买 1 SOL", "You buy 1 SOL")}</button>
      <button type="button" class="demo-btn lm-b5">${T("你买 5 SOL", "You buy 5 SOL")}</button>
      <button type="button" class="demo-btn lm-crowd">${T("人群买入 10 SOL", "Crowd buys 10 SOL")}</button>
      <button type="button" class="demo-btn lm-whale">${T("巨鲸买入 40 SOL", "Whale buys 40 SOL")}</button>
      <button type="button" class="demo-btn lm-sh">${T("你卖出一半", "You sell half")}</button>
      <button type="button" class="demo-btn lm-sa">${T("你全部卖出", "You sell all")}</button>
      <button type="button" class="demo-btn lm-reset">${T("重新开始", "Start over")}</button>
    </div>
    <div class="lm-stats"></div>
    <div class="lm-math"></div>
    <div class="lm-chart"></div>
    <div class="demo-log lm-log"></div>
    <p class="demo-tip">${T("试试：先“你买 1 SOL”，再让巨鲸买 40 SOL，然后“你全部卖出”——你从巨鲸身上赚到的，正是巨鲸多付的。反过来先让人群和巨鲸买，你再买 1 SOL，只能拿到约五分之一的代币。曲线本身不创造价值，它只按先后顺序分配价格。USD 数字按示意价 1 SOL = 125 美元。", "Try it: “You buy 1 SOL”, let the whale buy 40 SOL, then “You sell all” — what you make is exactly what the whale overpaid. Reverse the order — crowd and whale first, then your 1 SOL — and you get about a fifth of the tokens. The curve creates no value; it only prices by order of arrival. USD figures use an illustrative 1 SOL = $125.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".lm-log");

  const reset = () => {
    c = D.pumpCurve({ feeBps: +fee }); me = { tokens: 0, cost: 0, proceeds: 0 }; trades = []; log.innerHTML = "";
    logLine(log, `${T("新币上线", "New coin")}: k = 30 × 1,073,000,000 · ${T("起始价", "start price")} ${c.price().toExponential(3)} SOL · ${T("市值", "market cap")} ${c.marketCapSol().toFixed(2)} SOL`);
    draw();
  };
  const buy = (who, sol) => {
    if (c.complete) { logLine(log, T("曲线已毕业，只能去 AMM 池交易", "The curve has graduated — trade on the AMM pool now"), "warn"); return; }
    const q = c.buy(sol);
    if (who === "me") { me.tokens += q.tokensOut; me.cost += q.solIn; }
    trades.push({ x: c.sold, y: c.price(), who });
    logLine(log, `${who === "me" ? T("你花", "You pay") : who === "whale" ? T("巨鲸花", "The whale pays") : T("人群花", "The crowd pays")} ${q.solIn.toFixed(3)} SOL → ${fmt(q.tokensOut, 4)} ${T("枚", "tokens")} · ${T("均价", "avg")} ${q.avgPrice.toExponential(3)}${q.refund > 0 ? ` · ${T("退回", "refund")} ${q.refund.toFixed(3)} SOL` : ""}`, who === "me" ? "ok" : "");
    if (c.complete) logLine(log, `${T("毕业！", "Graduated!")} ${c.realSol.toFixed(3)} SOL ${T("与预留的 2.069 亿枚代币进入 PumpSwap 池，LP 代币被销毁", "and the 206.9M tokens held back seed a PumpSwap pool; the LP tokens are burned")}`, "ok");
    draw();
  };
  const sell = (frac) => {
    if (me.tokens <= 0) { logLine(log, T("你手里没有代币", "You hold no tokens"), "warn"); return; }
    if (c.complete) { logLine(log, T("曲线已毕业：卖出要去 AMM 池", "Graduated: selling now happens on the AMM pool"), "warn"); return; }
    const amt = me.tokens * frac, q = c.sell(amt);
    me.tokens -= q.tokensIn; me.proceeds += q.solOut;
    trades.push({ x: c.sold, y: c.price(), who: "me" });
    logLine(log, `${T("你卖出", "You sell")} ${fmt(q.tokensIn, 4)} → ${q.solOut.toFixed(3)} SOL · ${T("均价", "avg")} ${q.avgPrice.toExponential(3)}`, "ok");
    draw();
  };

  const draw = () => {
    const now1 = c.complete ? 0 : c.quoteBuy(1).tokensOut, start1 = D.pumpCurve({ feeBps: +fee }).quoteBuy(1).tokensOut;
    const exit = me.tokens > 0 && !c.complete ? c.quoteSell(me.tokens).solOut : 0;
    const pnl = me.proceeds + exit - me.cost;
    $(".lm-stats").innerHTML = stats([
      [T("毕业进度", "Progress to graduation"), `${(100 * c.progress()).toFixed(1)}%`, "acc"],
      [T("已募集 SOL", "Real SOL raised"), c.realSol.toFixed(3)],
      [T("市值", "Market cap"), `${fmt(c.marketCapSol(), 4)} SOL ≈ $${fmt(c.marketCapSol() * SOL_USD, 3)}`],
      [T("现在 1 SOL 能买", "1 SOL buys now"), c.complete ? "—" : `${fmt(now1, 4)} (${(100 * now1 / start1).toFixed(0)}% ${T("于开盘", "of launch")})`],
      [T("你的代币", "Your tokens"), fmt(me.tokens, 4)],
      [T("你的盈亏（按现在卖出）", "Your P&L (if you sold now)"), `${pnl >= 0 ? "+" : "−"}${Math.abs(pnl).toFixed(3)} SOL`, pnl >= 0 ? "pos" : "neg"],
    ]);
    $(".lm-math").innerHTML = mathLine(String.raw`p = \frac{v_S}{v_T} = \frac{${c.vSol.toFixed(3)}}{${texNum(c.vTokens, 4)}} = ${texNum(c.price(), 4)}\ \text{SOL}`) + mathLine(String.raw`\Delta T = v_T - \frac{k}{v_S + \Delta S}`);
    const k = c.k;
    $(".lm-chart").innerHTML = lineChart({
      series: [{ f: (s) => (k / (1.073e9 - s * 1e6) ** 2) * 1e8, cls: 0, label: T("曲线上的价格（10⁻⁸ SOL/枚）", "price on the curve (10⁻⁸ SOL per token)") },
        { points: trades.map((t) => [t.x / 1e6, t.y * 1e8]), cls: 2, dotsOnly: true, label: T("成交", "trades") }],
      xmin: 0, xmax: FOR_SALE / 1e6, ymin: 0, markers: [{ x: FOR_SALE / 1e6 }],
      points: [{ x: c.sold / 1e6, y: c.price() * 1e8, cls: 3, label: T("现在", "now") }],
      xlabel: T("曲线上已卖出的代币（百万；虚线 = 毕业）", "tokens sold on the curve (millions; dotted line = graduation)"), ylabel: "×10⁻⁸ SOL",
    });
  };

  $(".lm-b1").addEventListener("click", () => buy("me", 1));
  $(".lm-b5").addEventListener("click", () => buy("me", 5));
  $(".lm-crowd").addEventListener("click", () => buy("crowd", 10));
  $(".lm-whale").addEventListener("click", () => buy("whale", 40));
  $(".lm-sh").addEventListener("click", () => sell(0.5));
  $(".lm-sa").addEventListener("click", () => sell(1));
  $(".lm-reset").addEventListener("click", reset);
  onSeg(root, "lm-fee", (v) => { fee = v; reset(); });
  reset();
}
