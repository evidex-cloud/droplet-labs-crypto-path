// verifiable-ai — verification strategy chooser: model size, output length, value at stake and latency budget → which rung of
// the ladder (reputation, TEE, re-execution, ZKML) is feasible, what it costs and what you must trust. Order-of-magnitude
// model, anchored on dated figures: ZK proving ≈ 174 tokens/min for GPT-2 (124M params, DeepProve, ePrint 2026/1112) scaled
// linearly with parameters; native ≈ 3,000 tokens/s at that size, falling with the square root of size (bigger models run on
// bigger multi-GPU servers; illustrative: 70B ≈ 126 tokens/s); tuned GPU-TEE overhead ≈ 5% (range 1–30%);
// re-execution by m = 3 watchers checking q = 5% each (detection P = 1 − (1 − q)^m, via _eth.fraudUndetected); on-chain
// Groth16 verification ≈ 270k gas (SP1 docs). No network; not a benchmark.
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const GPT2 = 1.24e8, ZK_TPM = 174, NATIVE_TPS = 3000, Q = 0.05, M = 3, WINDOW = 3600;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = {
    cls: { p: 6, tok: 1, label: T("Harbor 杯反机器人分类器（约 100 万参数，示意）", "Harbor Cup bot classifier (~1M params, illustrative)") },
    gpt2: { p: Math.log10(GPT2), tok: 300, label: T("GPT-2 级（1.24 亿参数）", "GPT-2 class (124M params)") },
    m13: { p: Math.log10(1.3e10), tok: 300, label: T("130 亿参数", "13B params") },
    route: { p: Math.log10(7e10), tok: 300, label: T("港务长航线模型（700 亿参数，示意）", "Harbourmaster route model (70B, illustrative)") },
  };
  let preset = "route", hw = true, bond = true, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("验证策略选择器：这个答案该用哪一级台阶？", "Verification strategy chooser: which rung fits this answer?")}</div>
    <div class="demo-row"><span class="demo-label">${T("模型", "Model")}</span>${seg("va-pre", Object.entries(PRESETS).map(([k, v]) => [k, v.label]), preset)}</div>
    <div class="demo-grid">
      ${slider("va-p", T("参数量（对数刻度）", "Parameters (log scale)"), 6, 11.6, 0.001, PRESETS.route.p)}
      ${slider("va-t", T("输出 token 数", "Output tokens"), 1, 2000, 1, 300)}
      ${slider("va-v", T("每个答案关系到的价值（对数刻度）", "Value at stake per answer (log scale)"), -3, 5, 0.1, -2)}
      ${slider("va-l", T("可接受的延迟（对数刻度）", "Latency you can accept (log scale)"), -1, 5, 0.1, 1)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("可以信任芯片厂商和托管方吗？", "OK to trust the chip vendor and host?")}</span>${seg("va-hw", [["yes", T("可以", "yes")], ["no", T("不行", "no")]], "yes")}</div>
    <div class="demo-row"><span class="demo-label">${T("运营方能交押金吗？", "Can the operator post a bond?")}</span>${seg("va-bond", [["yes", T("能", "yes")], ["no", T("不能", "no")]], "yes")}</div>
    <div class="va-rec demo-block"></div>
    <div class="va-table"></div>
    <div class="va-math"></div>
    <div class="va-chart"></div>
    <p class="demo-tip">${T("试试：先选港务长的航线模型——只有 TEE 和重新执行可行；再选 Harbor 杯分类器，ZK 证明一瞬间就能完成。把“关系到的价值”拖到 1,000 美元以上，看重新执行需要的押金怎样涨上去。数字是数量级估算，不是基准测试。", "Try it: pick the harbourmaster's route model — only TEE and re-execution fit; then pick the Harbor Cup classifier and the ZK proof takes a blink. Drag the value at stake above $1,000 and watch the bond that re-execution needs climb. Numbers are orders of magnitude, not benchmarks.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const dur = (s) => (s < 1 ? (s * 1000).toFixed(s < 0.01 ? 2 : 0) + " ms" : s < 120 ? s.toFixed(s < 10 ? 1 : 0) + " s" : s < 7200 ? (s / 60).toFixed(0) + " min" : s < 172800 ? (s / 3600).toFixed(1) + " h" : (s / 86400).toFixed(1) + (en ? " days" : " 天"));

  const tick = (s) => {
    const [x, u] = s < 1 ? [s * 1000, "ms"] : s < 120 ? [s, "s"] : s < 7200 ? [s / 60, "min"] : s < 172800 ? [s / 3600, "h"]
      : s < 6.3e7 ? [s / 86400, en ? "days" : "天"] : [s / 3.1536e7, en ? "yr" : "年"];
    return (x >= 10 ? Math.round(x).toLocaleString("en-US") : x >= 1 ? x.toFixed(1).replace(/\.0$/, "") : String(+x.toPrecision(1))) + " " + u;
  };

  const draw = () => {
    const P = 10 ** vals["va-p"], tok = vals["va-t"], V = 10 ** vals["va-v"], L = 10 ** vals["va-l"];
    const tNative = tok * Math.sqrt(P / GPT2) / NATIVE_TPS;
    const tZk = tok * (P / GPT2) * (60 / ZK_TPM);
    const kappa = tZk / tNative;
    const pDetect = 1 - E.fraudUndetected(M, Q);
    const bondNeeded = V * (1 - pDetect) / pDetect; // cheating gain up to the value at stake
    const rows = [
      { k: "rep", name: T("声誉", "Reputation"), ok: true, why: T("总是可用；作弊可能事后才发现", "always available; cheating may surface only later"), cost: "≈ 0", lat: dur(tNative), trust: T("运营方", "the operator") },
      { k: "tee", name: "TEE", ok: hw, why: hw ? T("任何尺寸都能在 GPU 机密计算上跑", "any size runs on confidential GPUs") : T("你不接受硬件信任假设", "you reject the hardware trust assumption"), cost: "+5% (1–30%)", lat: dur(tNative * 1.05), trust: T("芯片厂商 + 托管方", "chip vendor + host") },
      { k: "rex", name: T("重新执行", "Re-execution"), ok: bond && L >= WINDOW, why: !bond ? T("没有押金，作弊没有代价", "no bond, so cheating costs nothing") : L < WINDOW ? T(`要等挑战窗口（示意 1 小时）才定局`, `finality waits for a challenge window (1 h, illustrative)`) : T(`押金需 > ${E.fmtUsd(bondNeeded, bondNeeded < 10 ? 2 : 0)}`, `bond must exceed ${E.fmtUsd(bondNeeded, bondNeeded < 10 ? 2 : 0)}`), cost: `+${(Q * M * 100).toFixed(0)}% ${T("重跑", "re-runs")}`, lat: `${dur(tNative)} + ${T("窗口", "window")}`, trust: T("一个诚实观察者", "one honest watcher") },
      { k: "zk", name: "ZKML", ok: tZk <= L && P <= 2e10, why: P > 2e10 ? T("超出 2026 年任何证明系统的规模", "beyond any 2026 proof system's reach") : tZk > L ? T(`证明需 ${dur(tZk)}，超过预算`, `proof takes ${dur(tZk)}, over budget`) : T(`证明约 ${dur(tZk)}，链上验证约 27 万 gas`, `proof ≈ ${dur(tZk)}, on-chain verify ≈ 270k gas`), cost: `×${fmt(kappa, 3)}`, lat: dur(tZk), trust: T("数学", "mathematics") },
    ];
    // recommendation: the cheapest rung whose trust assumption fits the stakes
    let rec;
    const zk = rows[3], tee = rows[1], rex = rows[2];
    if (V < 1 && tee.ok) rec = T("价值很低：声誉就够了；如果 TEE 已经在用，签名回执几乎免费。", "Low stakes: reputation is enough; if a TEE is already in use, a signed receipt comes almost free.");
    else if (zk.ok) rec = T("ZK 证明在预算内：只信任数学，就选它。", "A ZK proof fits the budget: trust only mathematics — choose it.");
    else if (tee.ok && V < 1e4) rec = T("选 TEE：接近原生速度，信任硬件；关键结果可以再加抽查式重新执行。", "Choose a TEE: near-native speed, trust the hardware; add spot-check re-execution for the important results.");
    else if (rex.ok) rec = T("选重新执行加押金；如果也能用 TEE，两者叠加（EigenAI 就是这样做的）。", "Choose re-execution with a bond; if a TEE is also acceptable, stack both (as EigenAI does).");
    else if (tee.ok) rec = T("只剩 TEE 可行，但关系到的价值很高：考虑再加押金或降低风险敞口。", "Only a TEE fits, yet the stakes are high: add a bond or reduce the exposure.");
    else rec = T("没有一级台阶合适：降低风险、接受某种信任假设，或者等更长时间。", "No rung fits: lower the stakes, accept a trust assumption, or wait longer.");
    $(".va-rec").innerHTML = `<p><b>${T("建议", "Suggestion")}:</b> ${rec}</p>`;
    $(".va-table").innerHTML = `<table><thead><tr><th>${T("方法", "Method")}</th><th>${T("可行？", "Feasible?")}</th><th>${T("额外计算", "Extra compute")}</th><th>${T("延迟", "Latency")}</th><th>${T("信任", "Trust")}</th></tr></thead><tbody>${rows.map((r) => `<tr${r.ok ? "" : ""}><td><b>${r.name}</b></td><td>${r.ok ? "✓" : "✗"} <small>${r.why}</small></td><td>${r.cost}</td><td>${r.lat}</td><td>${r.trust}</td></tr>`).join("")}</tbody></table>`;
    $(".va-math").innerHTML = mathLine(String.raw`\kappa = \frac{T_{\text{prove}}}{T_{\text{native}}} \approx ${fmt(kappa, 3)}, \qquad P = 1 - (1 - ${Q})^{${M}} = ${pDetect.toFixed(3)}`);
    const xs = E.range(6, 11.6, 57);
    $(".va-chart").innerHTML = lineChart({
      series: [
        { points: xs.map((x) => [x, tok * (10 ** x / GPT2) * (60 / ZK_TPM)]), cls: 1, label: T("ZK 证明时间", "ZK proving time") },
        { points: xs.map((x) => [x, Math.max(tok * Math.sqrt(10 ** x / GPT2) / NATIVE_TPS, 1e-5)]), cls: 0, label: T("原生生成时间", "native generation time") },
      ],
      logY: true, xmin: 6, xmax: 11.6, ymin: 1e-5, ymax: 1e8,
      xfmt: (x) => fmt(10 ** x, 2), yfmt: (s) => tick(s),
      xlabel: T("参数量", "parameters"), ylabel: T("时间（对数刻度）", "time (log scale)"),
      hlines: [{ y: L, label: T("你的延迟预算", "your latency budget") }],
      markers: [{ x: vals["va-p"], label: fmt(P, 2) }],
    });
  };
  const applyPreset = (k) => {
    const pr = PRESETS[k];
    const ps = $("#va-p"), ts = $("#va-t");
    ps.value = pr.p; ts.value = pr.tok;
    rerun();
  };
  const rerun = bindSliders(root, {
    "va-p": (v) => fmt(10 ** v, 3), "va-t": (v) => String(v),
    "va-v": (v) => E.fmtUsd(10 ** v, 10 ** v < 1 ? 3 : 0), "va-l": (v) => dur(10 ** v),
  }, (v) => { vals = v; draw(); });
  onSeg(root, "va-pre", (k) => { preset = k; applyPreset(k); });
  onSeg(root, "va-hw", (v) => { hw = v === "yes"; draw(); });
  onSeg(root, "va-bond", (v) => { bond = v === "yes"; draw(); });
}
