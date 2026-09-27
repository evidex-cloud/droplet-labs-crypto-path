// prediction-markets — trade the Harbor Cup final ("Will team Gull win?") on a small order book: implied probability,
// expected value, Kelly sizing (kellyFraction / expectedValue / impliedProbability from _defi.js), a fill that walks the
// book, and the payout at resolution. The book is illustrative; no network.
import * as D from "./_defi.js";
import { barChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

// YES side of the book (price, shares). Buying NO at q is the same as selling YES at 1 − q.
const ASKS = [[0.63, 400], [0.64, 600], [0.66, 1000], [0.70, 2000]];
const BIDS = [[0.61, 500], [0.60, 800], [0.58, 1200], [0.55, 2000]];
const NO_ASKS = BIDS.map(([p, s]) => [+(1 - p).toFixed(2), s]);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let kellyMult = 1, vals = {}, pos = null;
  const usd = (x) => D.fmtUsd(x);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("交易 Harbor 杯决赛：“海鸥队会夺冠吗？”", "Trade the Harbor Cup final: “Will team Gull win?”")}</div>
    <div class="demo-grid">
      ${slider("pm-p", T("你认为海鸥队夺冠的概率", "Your probability that Gull wins"), 1, 99, 1, 70)}
      ${slider("pm-bank", T("资金（USDC）", "Bankroll (USDC)"), 100, 2000, 50, 500)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("下注比例", "Stake size")}</span>
      ${seg("pm-k", [["1", T("完整凯利", "full Kelly")], ["0.5", T("半凯利", "half Kelly")], ["0.25", T("四分之一凯利", "quarter Kelly")]], "1")}</div>
    <div class="pm-book"></div>
    <div class="pm-stats"></div>
    <div class="pm-math"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on pm-buy">${T("按凯利下单", "Place the Kelly-sized order")}</button>
      <button type="button" class="demo-btn pm-win">${T("结算：海鸥队赢", "Resolve: Gull wins")}</button>
      <button type="button" class="demo-btn pm-lose">${T("结算：海鸥队输", "Resolve: Gull loses")}</button>
      <button type="button" class="demo-btn pm-reset">${T("重来", "Reset")}</button>
    </div>
    <div class="pm-chart"></div>
    <div class="demo-log pm-log"></div>
    <p class="demo-tip">${T("看什么：中间价 0.62 就是市场的 62%；YES 卖价加 NO 卖价等于 1.02，多出的 0.02 是买卖价差。你的概率高于卖价才有正期望，凯利告诉你押多少；把概率拖到 60% 到 64% 之间，凯利会说“别交易”。", "What to notice: the mid-price 0.62 is the market's 62%; the YES ask plus the NO ask is 1.02, and the extra 0.02 is the spread. You only have positive expected value when your probability beats the ask, and Kelly tells you how much to stake; drag your probability between 60% and 64% and Kelly says “don't trade”.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".pm-log");

  const plan = () => {
    const p = vals["pm-p"] / 100, bank = vals["pm-bank"];
    const yesAsk = ASKS[0][0], noAsk = NO_ASKS[0][0];
    const fy = D.kellyFraction(p, yesAsk), fn = D.kellyFraction(1 - p, noAsk);
    if (fy > 0) return { side: "YES", p, price: yesAsk, f: fy, stake: fy * kellyMult * bank, book: ASKS };
    if (fn > 0) return { side: "NO", p: 1 - p, price: noAsk, f: fn, stake: fn * kellyMult * bank, book: NO_ASKS };
    return { side: null, p, price: yesAsk, f: Math.max(fy, fn), stake: 0, book: ASKS };
  };
  const fill = (book, dollars) => { // walk the book, spending `dollars`
    let left = dollars, shares = 0;
    for (const [price, size] of book) {
      if (left <= 1e-9) break;
      const take = Math.min(size, left / price);
      shares += take; left -= take * price;
    }
    return { shares, spent: dollars - left, avg: shares ? (dollars - left) / shares : 0 };
  };

  const draw = () => {
    const mid = (ASKS[0][0] + BIDS[0][0]) / 2, ip = D.impliedProbability(ASKS[0][0], NO_ASKS[0][0]);
    $(".pm-book").innerHTML = `<table><tr><th>${T("YES 买价（出价）", "YES bid")}</th><th>${T("数量", "size")}</th><th>${T("YES 卖价（要价）", "YES ask")}</th><th>${T("数量", "size")}</th></tr>${BIDS.map((b, i) => `<tr${i === 0 ? ' class="hl"' : ""}><td>${b[0].toFixed(2)}</td><td>${D.fmtNum(b[1])}</td><td>${ASKS[i][0].toFixed(2)}</td><td>${D.fmtNum(ASKS[i][1])}</td></tr>`).join("")}</table>
      <p class="demo-meta">${T(`中间价 ${mid.toFixed(2)} → 市场隐含概率约 ${(mid * 100).toFixed(0)}%。NO 的最低卖价 = 1 − YES 最高买价 = ${NO_ASKS[0][0].toFixed(2)}。`, `Mid ${mid.toFixed(2)} → market-implied probability about ${(mid * 100).toFixed(0)}%. Best NO ask = 1 − best YES bid = ${NO_ASKS[0][0].toFixed(2)}.`)}</p>`;
    const pl = plan();
    const f = pl.side ? fill(pl.book, pl.stake) : { shares: 0, spent: 0, avg: 0 };
    const ev = D.expectedValue(pl.p, pl.price);
    const winPnl = f.shares * 1 - f.spent, losePnl = -f.spent;
    $(".pm-stats").innerHTML = stats([
      [T("方向", "Side"), pl.side ? T(`买 ${pl.side}`, `buy ${pl.side}`) : T("不交易", "no trade"), pl.side ? "acc" : ""],
      [T("凯利比例 f*", "Kelly f*"), pl.side ? D.fmtPct(pl.f, 1) : "≤ 0"],
      [T("下注金额", "Stake"), usd(f.spent)],
      [T("成交份数 · 均价", "Shares · avg price"), pl.side ? `${f.shares.toFixed(2)} · ${f.avg.toFixed(4)}` : "—"],
      [T("期望盈亏", "Expected P&L"), usd(f.shares * pl.p - f.spent), f.shares * pl.p - f.spent >= 0 ? "pos" : "neg"],
    ]);
    $(".pm-math").innerHTML = mathLine(String.raw`\begin{aligned} \hat p &= \frac{${ASKS[0][0].toFixed(2)}}{${ASKS[0][0].toFixed(2)} + ${NO_ASKS[0][0].toFixed(2)}} = ${(ip.yes * 100).toFixed(1)}\% \\ f^* &= \frac{p - \pi}{1 - \pi} = \frac{${pl.p.toFixed(2)} - ${pl.price.toFixed(2)}}{1 - ${pl.price.toFixed(2)}} = ${pl.f.toFixed(4)} \end{aligned}`) +
      mathLine(String.raw`\begin{aligned} \E[\text{${T("每份", "per share")}}] &= p - \pi = ${ev.perShare.toFixed(2)} \\ \text{${T("每美元", "per dollar")}} &= ${(ev.perDollar * 100).toFixed(1)}\% \end{aligned}`);
    $(".pm-chart").innerHTML = barChart({
      bars: [
        { label: T("若海鸥赢", "if Gull wins"), value: pl.side === "NO" ? losePnl : winPnl, cls: 3 },
        { label: T("若海鸥输", "if Gull loses"), value: pl.side === "NO" ? winPnl : losePnl, cls: 2 },
        { label: T("期望", "expected"), value: f.shares * pl.p - f.spent, cls: 0 },
      ],
      yfmt: (v) => (v < 0 ? "−$" : "$") + fmt(Math.abs(v), 3),
    });
  };
  const hint = () => logLine(log, T("先按凯利下单，再选一个结算结果。", "Place the Kelly-sized order, then resolve the market either way."));
  hint();

  $(".pm-buy").addEventListener("click", () => {
    const pl = plan();
    if (!pl.side) { logLine(log, T("你的概率落在买卖价之间：没有正期望的交易。", "Your probability sits inside the spread: no positive-EV trade."), "warn"); return; }
    const f = fill(pl.book, pl.stake);
    pos = { side: pl.side, shares: f.shares, cost: f.spent };
    logLine(log, `${T("买入", "Bought")} ${f.shares.toFixed(2)} ${pl.side} @ ${f.avg.toFixed(4)} = ${usd(f.spent)}`, "ok");
  });
  const resolve = (gullWins) => {
    if (!pos) { logLine(log, T("还没有持仓。先下单。", "No position yet. Place an order first."), "warn"); return; }
    const won = (pos.side === "YES") === gullWins;
    const payout = won ? pos.shares : 0;
    logLine(log, `${gullWins ? T("海鸥队夺冠", "Gull wins") : T("海鸥队落败", "Gull loses")} → ${T("每份", "each")} ${pos.side} ${T("兑付", "pays")} ${won ? "$1" : "$0"}: ${usd(payout)} − ${usd(pos.cost)} = ${usd(payout - pos.cost)}`, won ? "ok" : "bad");
    pos = null;
  };
  $(".pm-win").addEventListener("click", () => resolve(true));
  $(".pm-lose").addEventListener("click", () => resolve(false));
  $(".pm-reset").addEventListener("click", () => { pos = null; log.innerHTML = ""; hint(); });
  bindSliders(root, { "pm-p": (v) => v + "%", "pm-bank": (v) => "$" + v }, (v) => { vals = v; draw(); });
  onSeg(root, "pm-k", (v) => { kellyMult = +v; draw(); });
}
