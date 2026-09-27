// value-accrual — value-flow simulator for Harbor: split yearly revenue between buyback-and-burn, USDC to stakers and the DAO
// treasury; add emissions to stakers → buyback yield (MC vs FDV basis), burn rate, net supply growth and who gains ownership.
// Price is held fixed on purpose: this isolates the flows and is not a price forecast.
import * as D from "./_defi.js";
import { flowDiagram, barChart, slider, bindSliders, seg, onSeg, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  let month = "12";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("价值流向模拟器：Harbor 的收入流到哪里？", "Value-flow simulator: where does Harbor's revenue go?")}</div>
    <div class="demo-row"><span class="demo-label">${T("流通量取自", "Circulating supply at")}</span>
      ${seg("va-m", [["0", "TGE"], ["12", T("第 12 月", "month 12")], ["24", T("第 24 月", "month 24")], ["48", T("第 48 月", "month 48")]], month)}</div>
    <div class="demo-grid">
      ${slider("va-r", T("年收入 R（美元，示意）", "Yearly revenue R (USD, illustrative)"), 10000, 2000000, 10000, 120000)}
      ${slider("va-bb", T("用于回购并销毁的比例", "Share used to buy back and burn"), 0, 1, 0.05, 0.5)}
      ${slider("va-st", T("以 USDC 付给质押者的比例", "Share paid to stakers in USDC"), 0, 1, 0.05, 0)}
      ${slider("va-e", T("每年增发给质押者（占流通量）", "Yearly emissions to stakers (of circulating)"), 0, 0.3, 0.01, 0)}
      ${slider("va-s", T("质押比例", "Staked share"), 0.05, 1, 0.05, 0.4)}
      ${slider("va-p", T("示意价格（固定，不是预测）", "Illustrative price (held fixed, not a forecast)"), 0.005, 0.1, 0.001, 0.02)}
    </div>
    <div class="va-flow"></div>
    <div class="va-stats"></div>
    <div class="va-math"></div>
    <div class="va-bars"></div>
    <p class="demo-tip">${T("试试：默认是 Harbor 的方案（一半收入回购销毁、一半进金库、不给质押者增发）。先在第 12 月看：计划解锁让流通量一年涨 51%，回购只抵掉一小截；切到第 48 月，解锁结束，回购第一次让流通量净减少。再把增发调到 20%、回购调到 0——质押者的名义收益很好看，但那是从不质押的人身上转过去的。同一笔回购，按流通市值和按 FDV 算出的收益率差好几倍。", "Try it: the defaults are Harbor's plan (half of revenue buys back and burns, half goes to the treasury, no emissions to stakers). At month 12 the scheduled unlocks grow the float 51% in a year and the buyback offsets only a sliver; switch to month 48 — unlocks are over and the buyback shrinks the float for the first time. Then set emissions to 20% and buybacks to 0: stakers' nominal yield looks great, but it is transferred from everyone who does not stake. The same buyback gives very different yields on a market-cap basis and an FDV basis.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const draw = () => {
    const v = vals, R = v["va-r"], P = v["va-p"], s = v["va-s"], e = v["va-e"];
    const bb = v["va-bb"], st = Math.min(v["va-st"], 1 - bb), tr = Math.max(0, 1 - bb - st);
    const S = D.circulatingSupply(D.HARBOR.allocations, +month).total, MC = D.marketCap(P, S), FDV = D.fdv(P, D.HARBOR.totalSupply);
    // scheduled unlocks over the next 12 months (HBR standard calendar) also dilute the float
    const u = (D.circulatingSupply(D.HARBOR.allocations, +month + 12).total - S) / S;
    const burned = Math.min((R * bb) / P, S * 0.99), beta = burned / S, i = u + e - beta;
    const yFee = (R * st) / (P * s * S), yEm = e / s;
    const stakerOwn = (1 + yEm) / (1 + i) - 1, holderOwn = 1 / (1 + i) - 1;
    $(".va-flow").innerHTML = flowDiagram({
      W: 640, H: 272,
      nodes: [
        { id: "u", label: T("玩家交易手续费", "Players' trading fees"), sub: `R = $${fmt(R, 3)}`, x: 95, y: 70, w: 160, cls: "box2" },
        { id: "bb", label: T("回购并销毁", "Buy back & burn"), sub: `$${fmt(R * bb, 3)} → ${fmt(burned, 3)} HBR`, x: 330, y: 32, w: 190, cls: "bad" },
        { id: "st", label: T("质押者（USDC）", "Stakers (USDC)"), sub: `$${fmt(R * st, 3)}`, x: 330, y: 105, w: 190, cls: "ok" },
        { id: "tr", label: T("DAO 金库", "DAO treasury"), sub: `$${fmt(R * tr, 3)}`, x: 330, y: 178, w: 190, cls: "blue" },
        { id: "em", label: T("新增发 HBR", "New HBR emissions"), sub: `${fmt(e * S, 3)} HBR`, x: 95, y: 240, w: 160, cls: "btc" },
        { id: "sk", label: T("质押者", "Stakers"), sub: `${Math.round(s * 100)}% ${T("的流通量", "of circulating")}`, x: 555, y: 196, w: 150, cls: "hl" },
      ],
      edges: [
        { from: "u", to: "bb" }, { from: "u", to: "st" }, { from: "u", to: "tr" },
        { from: "st", to: "sk" }, { from: "em", to: "sk", dashed: true, label: T("稀释所有人", "dilutes everyone") },
      ],
    });
    $(".va-stats").innerHTML = stats([
      [T("回购收益率（按流通市值）", "Buyback yield (on market cap)"), `${(100 * D.buybackYield({ revenue: R, share: bb, marketCap: MC })).toFixed(2)}%`, "acc"],
      [T("回购收益率（按 FDV）", "Buyback yield (on FDV)"), `${(100 * D.buybackYield({ revenue: R, share: bb, marketCap: FDV })).toFixed(2)}%`],
      [T("未来 12 个月的计划解锁 u", "Scheduled unlocks, next 12 months u"), `${(100 * u).toFixed(1)}%`, u > 0 ? "neg" : ""],
      [T("流通量净增长 i = u + e − β", "Net float growth i = u + e − β"), `${(100 * i).toFixed(2)}%`, i > 0 ? "neg" : "pos"],
      [T("质押者名义收益", "Stakers' nominal yield"), `${(100 * (yFee + yEm)).toFixed(2)}%`],
      [T("其中真实收益（来自收入）", "of which real (from revenue)"), `${(100 * yFee).toFixed(2)}%`, yFee > 0 ? "pos" : ""],
      [T("不质押者的份额变化/年", "Non-stakers' share change / yr"), `${(100 * holderOwn).toFixed(2)}%`, holderOwn < 0 ? "neg" : "pos"],
    ]);
    $(".va-math").innerHTML = mathLine(String.raw`y_{\text{bb}} = \frac{R \cdot s_{\text{bb}}}{\mathrm{MC}} = \frac{${fx(R, 3)} \times ${bb.toFixed(2)}}{${fx(MC, 3)}} = ${(100 * R * bb / MC).toFixed(2)}\%`) + mathLine(String.raw`\beta = \frac{${fx(burned, 3)}}{${fx(S, 3)}} = ${(100 * beta).toFixed(2)}\%`);
    $(".va-bars").innerHTML = barChart({
      bars: [
        { label: T("真实收益", "real yield"), value: 100 * yFee, cls: 3 },
        { label: T("增发收益", "emission yield"), value: 100 * yEm, cls: 4 },
        { label: T("流通量净增长", "net float growth"), value: 100 * i, cls: i > 0 ? 2 : 3 },
        { label: T("质押者份额", "staker share Δ"), value: 100 * stakerOwn, cls: 0 },
        { label: T("非质押者份额", "holder share Δ"), value: 100 * holderOwn, cls: holderOwn < 0 ? 2 : 3 },
      ],
      yfmt: (y) => fmt(y, 3) + "%",
    });
  };
  bindSliders(root, { "va-r": (x) => "$" + fmt(x, 3), "va-bb": (x) => `${Math.round(x * 100)}%`, "va-st": (x) => `${Math.round(x * 100)}%`, "va-e": (x) => `${Math.round(x * 100)}%`, "va-s": (x) => `${Math.round(x * 100)}%`, "va-p": (x) => "$" + (+x).toFixed(3) }, (v) => { vals = v; draw(); });
  onSeg(root, "va-m", (m) => { month = m; draw(); });
}
