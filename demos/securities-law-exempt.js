// securities-law-exempt — the arithmetic of the SEC's PROPOSED crypto offering exemptions (Aug 18, 2026):
// up to $5M over four years (small) and up to $75M per 12 months (larger, with financial statements and reports).
// Simplified window counting; a proposal, not law; not legal advice. Pure arithmetic, no network.
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const SMALL = 5e6, SMALL_M = 48, LARGE = 75e6, LARGE_M = 12, SUPPLY = 100e6;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const usd = (x) => (en ? "$" + fmt(x, 3) : fmt(x, 3) + " 美元");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("豁免上限计算器（SEC 2026 年 8 月草案，简化）", "Exemption-cap calculator (SEC proposal of Aug 2026, simplified)")}</div>
    <div class="demo-grid">
      ${slider("sle-p", T("每枚 HBR 价格（美元）", "Price per HBR (USD)"), 0.005, 0.5, 0.005, 0.02)}
      ${slider("sle-q", T("每批出售（百万 HBR）", "Sold per tranche (million HBR)"), 0.5, 20, 0.5, 5)}
      ${slider("sle-n", T("批次数", "Number of tranches"), 1, 8, 1, 1)}
      ${slider("sle-g", T("批次间隔（月）", "Months between tranches"), 1, 24, 1, 6)}
    </div>
    <div class="sle-stats"></div>
    <div class="sle-math"></div>
    <div class="sle-verdict detail"></div>
    <div class="sle-chart"></div>
    <p class="demo-tip">${T("试试：保持 0.02 美元，把每批调到 2,000 万枚、批次加到 8 批——代币总量早早超过 HBR 的供应，而美元金额仍远低于 500 万。再把价格拉到 0.5 美元：小额豁免很快就不够用了。这些豁免只是草案，窗口计算做了简化，不构成法律意见。", "Try it: keep $0.02, set 20M HBR per tranche and 8 tranches — you run out of HBR long before the dollars reach $5M. Then drag the price to $0.50: the small exemption runs out quickly. These exemptions are only proposed, the window counting is simplified, and this is not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, {
    "sle-p": (v) => "$" + (+v).toFixed(3),
    "sle-q": (v) => fmt(v, 3) + "M",
    "sle-n": (v) => String(v),
    "sle-g": (v) => String(v),
  }, (v) => {
    const p = v["sle-p"], q = v["sle-q"] * 1e6, n = v["sle-n"], g = v["sle-g"];
    const per = q * p, times = Array.from({ length: n }, (_, i) => i * g);
    const windowMax = (len) => Math.max(...times.map((t0) => times.filter((t) => t >= t0 && t < t0 + len).length)) * per;
    const w48 = windowMax(SMALL_M), w12 = windowMax(LARGE_M), total = n * per, sold = n * q;
    $(".sle-stats").innerHTML = stats([
      [T("每批募资", "Raised per tranche"), usd(per), "acc"],
      [T("任一 48 个月内最多", "Max in any 48 months"), usd(w48), w48 <= SMALL ? "pos" : "neg"],
      [T("任一 12 个月内最多", "Max in any 12 months"), usd(w12), w12 <= LARGE ? "pos" : "neg"],
      [T("售出 HBR 占总量", "HBR sold / supply"), (sold / SUPPLY * 100).toFixed(1) + "%", sold > SUPPLY ? "neg" : ""],
      [T("500 万美元可覆盖的 HBR", "HBR the $5M cap covers"), fmt(SMALL / p, 3), ""],
    ]);
    $(".sle-math").innerHTML = mathLine(String.raw`\text{${T("募资", "raised")}} = q \times p = ${fmt(q, 3).replace("M", "\\text{M}")} \times \$${p.toFixed(3)} = \$${fmt(per, 3).replace(/([kMB])$/, "\\text{$1}")} \quad \text{${T("每批", "per tranche")}}`);
    let verdict;
    if (sold > SUPPLY) verdict = T(`这个计划要卖 ${fmt(sold, 3)} 枚 HBR，超过 1 亿枚的总供应——在触到美元上限之前，代币就先卖光了。`, `This plan sells ${fmt(sold, 3)} HBR, more than the 100,000,000 supply — you would run out of tokens before hitting any dollar cap.`);
    else if (w48 <= SMALL) verdict = T(`在拟议小额豁免的上限之内（任一 48 个月不超过 500 万美元，已用 ${(w48 / SMALL * 100).toFixed(1)}%）。约束你的不是金额，而是披露等条件——而且这只是草案。`, `Within the proposed small exemption's cap (no more than $5M in any 48 months; ${(w48 / SMALL * 100).toFixed(1)}% used). The binding constraints are the conditions, such as disclosure — and it is only a proposal.`);
    else if (w12 <= LARGE) verdict = T("超过小额上限；拟议的大额豁免（每 12 个月不超过 7,500 万美元）需要财务报表和持续报告。", "Above the small cap; the proposed larger exemption (up to $75M per 12 months) would require financial statements and ongoing reports.");
    else verdict = T("两个拟议上限都超过了：需要注册，或走只面向合格投资人的私募（Reg D 式）等现有途径。", "Above both proposed caps: registration, or existing routes such as private sales to accredited investors (Reg D-style).");
    $(".sle-verdict").innerHTML = verdict;
    const end = Math.max(48, times[times.length - 1] + 12), pts = [[0, 0]];
    let cum = 0;
    for (let m = 0; m <= end; m++) { const k = times.filter((t) => t === m).length; if (k) { pts.push([m, cum]); cum += k * per; } pts.push([m, cum]); }
    const ymax = Math.max(total * 1.15, SMALL * 1.1);
    $(".sle-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, area: true, label: T("累计募资", "cumulative raised") }],
      xmin: 0, xmax: end, ymin: 0, ymax,
      hlines: [ymax >= SMALL ? { y: SMALL, label: T("500 万美元（小额，4 年）", "$5M (small, 4 years)") } : null, ymax >= LARGE ? { y: LARGE, label: T("7,500 万美元（每 12 个月）", "$75M (per 12 months)") } : null].filter(Boolean),
      xlabel: T("月份", "month"), ylabel: "USD", yfmt: (y) => "$" + fmt(y, 3),
    });
  });
}
