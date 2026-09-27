// token-types-dcf — value a fee-sharing token like a growing perpetuity: V = CF1 / (r − g). Illustrative Harbor numbers.
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";
import { fmtUsd } from "./_defi.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  const SUPPLY = 100_000_000, PRICE = 0.02;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("给“分红型”代币估值：增长永续年金", "Valuing a fee-sharing token as a growing perpetuity")}</div>
    <div class="demo-grid">
      ${slider("tcf-r", T("市场收入 R（美元/年，示意）", "Marketplace revenue R (USD/yr, illustrative)"), 20000, 1000000, 10000, 120000)}
      ${slider("tcf-s", T("分给持有人的比例 s", "Share paid to holders, s"), 0, 1, 0.05, 0.5)}
      ${slider("tcf-k", T("折现率 r（风险越大越高）", "Discount rate r (higher for riskier)"), 0.1, 0.6, 0.01, 0.3)}
      ${slider("tcf-g", T("长期增长率 g", "Long-run growth g"), 0, 0.3, 0.01, 0.1)}
    </div>
    <div class="tcf-stats"></div>
    <div class="tcf-math"></div>
    <div class="tcf-chart"></div>
    <p class="demo-tip">${T("试试：把 g 拉近 r，价值会爆炸——公式在 g 接近 r 时极其敏感，这正是“高估值靠假设撑着”的来源。再把 s 调成 0：没有分红管道，这个模型给出的价值就是 0。", "Try it: push g close to r and the value explodes — the formula is extremely sensitive there, which is where lofty valuations hide their assumptions. Then set s to 0: with no pipe to holders, this model says the value is zero.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "tcf-r": (v) => fmtUsd(v, 0), "tcf-s": (v) => `${Math.round(v * 100)}%`, "tcf-k": (v) => `${Math.round(v * 100)}%`, "tcf-g": (v) => `${Math.round(v * 100)}%` }, (v) => {
    const R = v["tcf-r"], s = v["tcf-s"], r = v["tcf-k"], g = Math.min(v["tcf-g"], r - 0.01);
    const cf = R * s, val = cf / (r - g), per = val / SUPPLY;
    $(".tcf-stats").innerHTML = stats([
      [T("给持有人的现金 CF₁", "Cash to holders CF₁"), fmtUsd(cf, 0)],
      [T("现值 V", "Present value V"), fmtUsd(val, 0), "acc"],
      [T("每枚（按 1 亿枚）", "Per token (100M supply)"), "$" + per.toFixed(5)],
      [T("相当于示意价 0.02 美元的", "As a share of the $0.02 illustrative price"), `${(100 * per / PRICE).toFixed(1)}%`, per < PRICE ? "neg" : "pos"],
    ]);
    $(".tcf-math").innerHTML = mathLine(String.raw`V = \frac{\mathrm{CF}_1}{r - g} = \frac{${fx(R, 3)} \times ${s.toFixed(2)}}{${r.toFixed(2)} - ${g.toFixed(2)}} = \$${fx(val, 3)}` + (g < v["tcf-g"] ? String.raw`\quad (g \text{ ${T("被限制在", "capped at")} } r - 0.01)` : ""));
    const pts = []; for (let rr = 0.1; rr <= 0.6001; rr += 0.01) { const gg = Math.min(g, rr - 0.01); pts.push([rr * 100, (cf / (rr - gg)) / SUPPLY]); }
    $(".tcf-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("每枚价值 vs 折现率", "value per token vs discount rate") }],
      xmin: 10, xmax: 60, ymin: 0, ymax: Math.max(PRICE * 1.3, per * 1.3),
      hlines: [{ y: PRICE, label: T("示意价 0.02 美元", "illustrative $0.02") }],
      points: [{ x: r * 100, y: per, cls: 2 }],
      xlabel: T("折现率 r（%）", "discount rate r (%)"), ylabel: T("美元/枚", "USD per token"), yfmt: (y) => "$" + fmt(y, 2),
    });
  });
}
