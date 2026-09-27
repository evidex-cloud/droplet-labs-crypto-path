// lp-economics-il — impermanent loss calculator: full range (Uniswap v2) vs a concentrated range (v3) on the Harbor pool.
// IL(r) = 2√r/(1+r) − 1 for the full range; the v3 curve comes from _defi.v3Position with the same $200,000 deposit.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const P0 = 0.02, DEPOSIT = 200_000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let width = "full", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("无常损失计算器：HBR 涨跌之后，LP 比“拿着不动”少了多少？", "Impermanent-loss calculator: after HBR moves, how far is the LP behind simply holding?")}</div>
    ${slider("lpil-r", T("价格比 r = 新价格 / 0.02 美元（对数刻度）", "Price ratio r = new price / $0.02 (log scale)"), -1, 1, 0.001, Math.log10(2))}
    <div class="demo-row"><span class="demo-label">${T("区间", "Range")}</span>
      ${seg("lpil-w", [["full", T("全区间（v2）", "full range (v2)")], ["2", "$0.01–$0.04"], ["1.25", "$0.016–$0.025"]], width)}</div>
    <div class="lpil-stats"></div>
    <div class="lpil-math"></div>
    <div class="lpil-chart"></div>
    <p class="demo-tip">${T("试试：r = 2 和 r = 0.5 的无常损失一样大（−5.72%），方向无所谓，只看偏离多远。再切到窄区间：在区间内，损失约放大“资本效率”倍；价格一出区间，头寸就全部变成跌的那一边，损失继续扩大，也不再赚手续费。", "Try it: r = 2 and r = 0.5 give the same loss (−5.72%) — direction doesn't matter, only distance. Then switch to a narrow range: inside the range the loss is roughly multiplied by the capital efficiency; once the price leaves the range the position is all in the losing token, the loss keeps growing and fees stop.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const r = Math.round(10 ** vals["lpil-r"] * 100) / 100, P = P0 * r, il = D.impermanentLoss(r); // r as displayed (2 decimals)
    const hold = D.holdValue({ x: 5_000_000, y: 100_000, price: P }), lp = D.lpValue({ x: 5_000_000, y: 100_000, price: P }).value;
    let pos = null, ilR = il, eff = 1;
    if (width !== "full") {
      const k = +width;
      pos = D.v3Position({ Pa: P0 / k, Pb: P0 * k, P0, deposit: DEPOSIT });
      ilR = pos.ilAt(P); eff = pos.efficiency;
    }
    const rows = [
      [T("新价格", "New price"), `$${P.toFixed(4)}`, "acc"],
      [T("价格比 r", "Price ratio r"), `${r.toFixed(2)}×`],
      [T("HODL 价值", "HODL value"), E.fmtUsd(hold, 0)],
      [T("全区间 LP 价值", "Full-range LP value"), E.fmtUsd(lp, 0)],
      [T("全区间无常损失", "Full-range IL"), E.fmtPct(il, 2), "neg"],
    ];
    if (pos) {
      const out = P < pos.Pa || P > pos.Pb;
      rows.push([T("区间 LP 无常损失", "Range LP IL"), E.fmtPct(ilR, 2) + (out ? T("（已出区间）", " (out of range)") : ""), "neg"]);
      rows.push([T("资本效率", "Capital efficiency"), eff.toFixed(2) + "×"]);
    }
    $(".lpil-stats").innerHTML = stats(rows);
    $(".lpil-math").innerHTML = mathLine(String.raw`\mathrm{IL}(r) = \frac{2\sqrt{r}}{1+r} - 1 = \frac{2\sqrt{${r.toFixed(2)}}}{1 + ${r.toFixed(2)}} - 1 = ${(il * 100).toFixed(2)}\%`);
    const xs = E.range(-1, 1, 161);
    const series = [{ points: xs.map((l) => [l, D.impermanentLoss(10 ** l) * 100]), cls: 0, label: T("全区间（v2）", "full range (v2)") }];
    if (pos) series.push({ points: xs.map((l) => [l, pos.ilAt(P0 * 10 ** l) * 100]), cls: 2, label: T("集中区间（v3）", "concentrated range (v3)") });
    $(".lpil-chart").innerHTML = lineChart({
      series, xmin: -1, xmax: 1, ymin: pos ? -100 : -60, ymax: 2,
      xfmt: (l) => fmt(10 ** l, 2) + "×", yfmt: (v) => fmt(v, 3) + "%", xlabel: T("价格比 r", "price ratio r"), ylabel: T("相对 HODL", "vs HODL"),
      points: [{ x: vals["lpil-r"], y: il * 100, cls: 0 }, ...(pos ? [{ x: vals["lpil-r"], y: ilR * 100, cls: 2 }] : [])],
      markers: pos ? [{ x: Math.log10(pos.Pa / P0), label: T("下沿", "lower") }, { x: Math.log10(pos.Pb / P0), label: T("上沿", "upper") }] : [],
    });
  };
  bindSliders(root, { "lpil-r": (v) => (10 ** v).toFixed(2) + "×" }, (v) => { vals = v; draw(); });
  onSeg(root, "lpil-w", (v) => { width = v; draw(); });
}
