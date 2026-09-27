// pow-pos-catchup — Nakamoto's catch-up race. An attacker with hash share q starts z blocks behind.
// Simple gambler's-ruin formula (q/p)^z, and the whitepaper's refined version (section 11: Poisson count of the attacker's
// secret blocks while the victim waits). The engines have no function for this, so the two formulas are written out here.
import { lineChart, slider, bindSliders, stats, mathLine, texNum } from "./_viz.js";

// simple: probability of ever closing a z-block gap
const simple = (q, z) => (q >= 0.5 ? 1 : Math.pow(q / (1 - q), z));
// Nakamoto (2008) §11: 1 − Σ_{k=0..z} Poisson(k; λ = z·q/p) · (1 − (q/p)^(z−k))
function whitepaper(q, z) {
  if (q >= 0.5) return 1;
  const p = 1 - q, lam = (z * q) / p;
  let sum = 1, poisson = Math.exp(-lam);
  for (let k = 0; k <= z; k++) {
    if (k > 0) poisson *= lam / k;
    sum -= poisson * (1 - Math.pow(q / p, z - k));
  }
  return Math.max(sum, 0);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("追赶赛跑：攻击者多久能追上诚实链？", "The catch-up race: can the attacker overtake the honest chain?")}</div>
    <div class="demo-grid">
      ${slider("ppc-q", T("攻击者算力占比 q", "Attacker's hash share q"), 1, 49, 1, 10)}
      ${slider("ppc-z", T("确认数 z", "Confirmations z"), 0, 30, 1, 6)}
    </div>
    <div class="ppc-stats"></div>
    <div class="ppc-math"></div>
    <div class="ppc-chart"></div>
    <p class="demo-tip">${T("试试：q = 10% 时等 5 个区块，概率就降到 0.1% 以下；把 q 拉到 40%，要等 89 个区块；超过 50% 时等多久都没用。白皮书版本总比简单公式高，因为受害者等待期间攻击者也在偷偷挖。", "Try it: at q = 10%, five blocks push the odds below 0.1%; at q = 40% you need 89 blocks; above 50% no wait is long enough. The whitepaper version is always higher than the simple one, because the attacker keeps mining in secret while the victim waits.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "ppc-q": (v) => v + "%", "ppc-z": (v) => String(v) }, (v) => {
    const q = v["ppc-q"] / 100, z = v["ppc-z"];
    const ps = simple(q, z), pw = whitepaper(q, z);
    let need = 0; while (need < 5000 && whitepaper(q, need) >= 0.001) need++;
    const pct = (x) => (x >= 0.001 ? (x * 100).toPrecision(3) + "%" : x.toExponential(2));
    $(".ppc-stats").innerHTML = stats([
      [T("简单公式 (q/p)^z", "Simple (q/p)^z"), pct(ps)],
      [T("白皮书（含泊松项）", "Whitepaper (with Poisson term)"), pct(pw), pw > 0.01 ? "neg" : "pos"],
      [T("降到 0.1% 以下需要的确认数", "Confirmations for < 0.1%"), need >= 5000 ? "—" : String(need), "acc"],
      [T("按每块 10 分钟，需等待", "Wait at 10 min per block"), need >= 5000 ? "—" : T(`约 ${Math.round(need * 10)} 分钟`, `about ${Math.round(need * 10)} min`)],
    ]);
    $(".ppc-math").innerHTML = mathLine(String.raw`\begin{gathered} \left(\frac{q}{p}\right)^{z} = \left(\frac{${q.toFixed(2)}}{${(1 - q).toFixed(2)}}\right)^{${z}} = ${texNum(ps, 3)} \\ \text{${T("白皮书（含泊松项）：", "whitepaper (with Poisson term): ")}} ${texNum(pw, 3)} \end{gathered}`);
    // points down to the first one below the chart floor; the plot clips the rest, so curves leave the chart instead of flattening on it
    const FLOOR = 1e-10;
    const pts = (f) => { const out = []; for (let k = 0; k <= 30; k++) { const y = f(q, k); out.push([k, Math.max(y, 1e-300)]); if (y < FLOOR) break; } return out; };
    $(".ppc-chart").innerHTML = lineChart({
      series: [
        { points: pts(whitepaper), cls: 2, label: T("白皮书（泊松）", "whitepaper (Poisson)"), dots: true },
        { points: pts(simple), cls: 0, label: T("简单 (q/p)^z", "simple (q/p)^z"), dashed: true },
      ],
      logY: true, xmin: 0, xmax: 30, ymin: FLOOR, ymax: 1, H: 300,
      xlabel: T("确认数 z", "confirmations z"), ylabel: T("追上的概率", "P(catch up)"),
      yfmt: (y) => (y >= 0.01 ? (y * 100).toFixed(0) + "%" : y.toExponential(0)),
      hlines: [{ y: 0.001, label: "0.1%" }], markers: [{ x: z, label: `z = ${z}` }],
    });
  });
}
