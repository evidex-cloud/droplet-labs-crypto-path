// zkvms — the real-time proving budget: gas per block → RISC-V cycles → GPU-seconds → GPUs needed for a latency target,
// checked against the EF's real-time definition (≤ 10 s, ≤ $100k capex, ≤ 10 kW). A back-of-the-envelope model, not a benchmark:
//   cycles = gas × c;  GPU-seconds = cycles / (r · η);  GPUs = ⌈GPU-seconds / (T − t₀)⌉;  cost = GPU-seconds × price / 3600.
// Anchors from the course fact sheets (Sept 2026): Airbender ≈ 21.8M cycles/s on one H100 and < 35 s per average block (mid-2025);
// 16 RTX 5090s ≈ $100k of hardware (≈ $6,250 per GPU incl. host share); Ethproofs cluster costs imply ≈ $0.75 per GPU-hour;
// mean L1 block ≈ 50% of the 60M gas limit. Cycles per gas and power per GPU are illustrative assumptions (sliders).
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const GPU_USD = 6250, GPU_HOUR_USD = 0.75, BLOCKS_PER_DAY = 7200;
const PRESETS = {
  avg: { "zv-gas": 30, "zv-c": 25, "zv-r": 21.8, "zv-t": 10, "zv-t0": 1.5, "zv-eta": 0.8 },
  full: { "zv-gas": 60, "zv-c": 25, "zv-r": 21.8, "zv-t": 10, "zv-t0": 1.5, "zv-eta": 0.8 },
  future: { "zv-gas": 200, "zv-c": 25, "zv-r": 21.8, "zv-t": 10, "zv-t0": 1.5, "zv-eta": 0.8 },
  air: { "zv-gas": 18, "zv-c": 40, "zv-r": 21.8, "zv-t": 35, "zv-t0": 0.5, "zv-eta": 1 },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {}, kw = 0.6;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("实时证明的预算：一个区块要多少块 GPU？", "The real-time proving budget: how many GPUs per block?")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Presets")}</span>
      ${seg("zv-pre", [["avg", T("平均 L1 区块（3,000 万 Gas）", "average L1 block (30M gas)")], ["full", T("满块（6,000 万）", "full block (60M)")], ["future", T("2 亿 Gas 上限（目标）", "200M gas limit (target)")], ["air", T("Airbender 单 GPU（2025 年中）", "Airbender, one GPU (mid-2025)")]], "avg")}</div>
    <div class="demo-grid">
      ${slider("zv-gas", T("区块 Gas（百万）", "Block gas (millions)"), 1, 200, 1, 30)}
      ${slider("zv-c", T("每单位 Gas 的 RISC-V 周期数 c（假设）", "RISC-V cycles per gas c (assumption)"), 5, 100, 1, 25)}
      ${slider("zv-r", T("每块 GPU 每秒证明的周期 r（百万）", "Cycles proven per GPU-second r (millions)"), 5, 60, 0.1, 21.8)}
      ${slider("zv-t", T("延迟目标 T（秒）", "Latency target T (s)"), 4, 40, 0.5, 10)}
      ${slider("zv-t0", T("固定开销 t₀：聚合 + 包装（秒）", "Fixed overhead t₀: aggregation + wrap (s)"), 0.5, 5, 0.1, 1.5)}
      ${slider("zv-eta", T("并行效率 η", "Parallel efficiency η"), 0.5, 1, 0.05, 0.8)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("每块 GPU 功耗（含主机分摊，假设）", "Power per GPU incl. host share (assumption)")}</span>
      ${seg("zv-kw", [["0.45", "0.45 kW"], ["0.6", "0.6 kW"], ["0.8", "0.8 kW"]], "0.6")}</div>
    <div class="zv-stats"></div>
    <div class="zv-math"></div>
    <div class="zv-chart"></div>
    <p class="demo-meta">${T("粗略模型，不是基准测试：c 和功耗是假设；r 取 Airbender 在一块 H100 上约 2,180 万周期/秒的公开数字；每块 GPU 6,250 美元来自“16 块 RTX 5090 约 10 万美元”；每 GPU 小时 0.75 美元由 Ethproofs 的单证明成本反推（2026 年 9 月）。", "A rough model, not a benchmark: c and power are assumptions; r is Airbender's published ~21.8M cycles/s on one H100; $6,250 per GPU comes from “16 RTX 5090s ≈ $100k”; $0.75 per GPU-hour is implied by Ethproofs' per-proof costs (Sept 2026).")}</p>
    <p class="demo-tip">${T("试试：平均区块只要 6 块左右的 GPU，满块约 11 块——和 2026 年 16 块 GPU 的真实集群同一个数量级。再点“2 亿 Gas”：GPU 数和硬件成本都超出以太坊基金会的 10 万美元、10 kW 上限——这就是为什么提高 Gas 上限要等证明器再快几倍。", "Try it: an average block needs about 6 GPUs and a full one about 11 — the same order as the real 16-GPU clusters of 2026. Then pick “200M gas”: GPUs and hardware cost blow past the EF's $100k and 10 kW limits — which is why raising the gas limit waits on provers getting several times faster.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const gas = vals["zv-gas"] * 1e6, c = vals["zv-c"], r = vals["zv-r"] * 1e6, Tt = vals["zv-t"], t0 = vals["zv-t0"], eta = vals["zv-eta"];
    const cycles = gas * c, gpuSec = cycles / (r * eta), budget = Math.max(Tt - t0, 0.1);
    const G = Math.max(1, Math.ceil(gpuSec / budget - 1e-9));
    const capex = G * GPU_USD, power = G * kw, cost = (gpuSec * GPU_HOUR_USD) / 3600;
    const lat16 = gpuSec / 16 + t0;
    const ok = capex <= 100000 && power <= 10;
    $(".zv-stats").innerHTML = stats([
      [T("每块周期数", "Cycles per block"), fmt(cycles, 3), "acc"],
      [T("GPU 秒", "GPU-seconds"), fmt(gpuSec, 3)],
      [T(`${Tt} 秒内需要的 GPU`, `GPUs for ${Tt} s`), String(G), ok ? "pos" : "neg"],
      [T("硬件成本", "Hardware"), "$" + fmt(capex, 3) + (capex <= 100000 ? " ≤ $100k" : " > $100k"), capex <= 100000 ? "pos" : "neg"],
      [T("功耗", "Power"), fmt(power, 3) + " kW" + (power <= 10 ? " ≤ 10" : " > 10"), power <= 10 ? "pos" : "neg"],
      [T("每个证明的成本", "Cost per proof"), "$" + cost.toFixed(4)],
      [T("每天（7,200 个区块）", "Per day (7,200 blocks)"), "$" + fmt(cost * BLOCKS_PER_DAY, 3)],
      [T("16 块 GPU 时的延迟", "Latency on 16 GPUs"), lat16.toFixed(1) + " s", lat16 <= 10 ? "pos" : "neg"],
    ]);
    $(".zv-math").innerHTML = mathLine(String.raw`\begin{aligned} G &= \left\lceil \frac{g \cdot c}{r\,\eta\,(T - t_0)} \right\rceil = \left\lceil \frac{${fmt(gas, 3)} \times ${c}}{${fmt(r, 3)} \times ${eta} \times ${budget.toFixed(1)}} \right\rceil = ${G} \\ \text{${T("成本", "cost")}} &= \frac{g\,c}{r\,\eta} \times \frac{\$${GPU_HOUR_USD}}{3{,}600\,\text{s}} = ${fmt(gpuSec, 3)} \times ${(GPU_HOUR_USD / 3600).toExponential(2).replace("e", String.raw`\times 10^{`) + "}"} \approx \$${cost.toFixed(4)} \end{aligned}`);
    const pts = [];
    for (let m = 1; m <= 200; m += 1) pts.push([m, Math.max(1, Math.ceil((m * 1e6 * c) / (r * eta) / budget - 1e-9))]);
    $(".zv-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("所需 GPU 数", "GPUs needed") }],
      xmin: 1, xmax: 200, ymin: 0, xlabel: T("区块 Gas（百万）", "block gas (millions)"), ylabel: "GPUs",
      hlines: [{ y: 100000 / GPU_USD, label: T("10 万美元 ≈ 16 块 GPU", "$100k ≈ 16 GPUs") }],
      markers: [{ x: 30, label: T("平均", "avg") }, { x: 60, label: T("上限", "limit") }, { x: 200, label: "200M" }],
      points: [{ x: vals["zv-gas"], y: G, cls: ok ? 3 : 2 }], H: 230,
    });
  };

  const run = bindSliders(root, { "zv-gas": (v) => v + "M", "zv-c": (v) => String(v), "zv-r": (v) => (+v).toFixed(1) + "M", "zv-t": (v) => v + " s", "zv-t0": (v) => (+v).toFixed(1) + " s", "zv-eta": (v) => (+v).toFixed(2) }, (v) => { vals = v; draw(); });
  onSeg(root, "zv-pre", (k) => { const p = PRESETS[k]; for (const id of Object.keys(p)) { const el = root.querySelector("#" + id); if (el) el.value = String(p[id]); } run(); });
  onSeg(root, "zv-kw", (v) => { kw = +v; draw(); });
}
