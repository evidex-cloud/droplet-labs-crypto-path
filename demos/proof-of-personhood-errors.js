// proof-of-personhood-errors — one "humanness" score, one threshold: false accepts α vs false rejects β.
// Humans' and bots' scores are modelled as normal distributions (illustrative, not measurements of any product).
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const SIGMA = 12, MU_H = 72, H = 5000, K = 400, ATTEMPT = 3, BREAK_EVEN = 24;
// standard normal CDF via the Abramowitz–Stegun 7.1.26 erf approximation (|error| < 1.5e-7)
function Phi(z) {
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}
const pdf = (x, mu) => Math.exp(-0.5 * ((x - mu) / SIGMA) ** 2) / (SIGMA * Math.sqrt(2 * Math.PI));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一个分数、一个门槛：误纳与误拒", "One score, one threshold: false accepts vs false rejects")}</div>
    <div class="demo-grid">
      ${slider("pe-t", T("通过门槛（分数）", "Pass threshold (score)"), 20, 100, 0.5, 55)}
      ${slider("pe-b", T("机器人有多像人（机器人平均分）", "How human the bots look (bots' mean score)"), 25, 72, 1, 40)}
    </div>
    <div class="pe-stats"></div>
    <div class="pe-math"></div>
    <div class="pe-chart1"></div>
    <div class="pe-chart2"></div>
    <p class="demo-meta">${T("假设（示意）：真人分数 ~ N(72, 12²)，机器人分数 ~ N(滑块所设均值, 12²)；5,000 名真实玩家，马洛里尝试 400 次，每次 3 美元；马洛里的盈亏平衡点是每个混入的机器人 24 美元（正文 ①）。", "Assumptions (illustrative): humans' scores ~ N(72, 12²), bots' scores ~ N(the slider's mean, 12²); 5,000 real players; Mallory tries 400 times at $3 each; Mallory breaks even at $24 per admitted bot (section ①).")}</p>
    <p class="demo-tip">${T("试试：把门槛往右拖，误纳下降、误拒上升——没有两全其美的位置。再把“机器人有多像人”往右拖（AI 让机器人越来越像人）：两座山峰重叠，任何门槛要么放进机器人，要么挡住真人。", "Try it: drag the threshold right — false accepts fall, false rejects rise; there is no setting that wins both. Then drag “how human the bots look” to the right (AI makes bots look more human): the two humps overlap and every threshold either lets bots in or shuts people out.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = (v) => {
    const t = v["pe-t"], mb = v["pe-b"];
    const alpha = 1 - Phi((t - mb) / SIGMA), beta = Phi((t - MU_H) / SIGMA);
    const perBot = alpha > 1e-9 ? ATTEMPT / alpha : Infinity;
    $(".pe-stats").innerHTML = stats([
      [T("误纳率 α（机器人通过）", "False accept α (bots pass)"), (100 * alpha).toFixed(1) + "%", alpha > 0.1 ? "neg" : "pos"],
      [T("误拒率 β（真人被拒）", "False reject β (humans refused)"), (100 * beta).toFixed(1) + "%", beta > 0.1 ? "neg" : "pos"],
      [T("混进来的机器人（共 400）", "Bots admitted (of 400)"), fmt(alpha * K, 3)],
      [T("被挡住的真人（共 5,000）", "Humans excluded (of 5,000)"), fmt(beta * H, 3)],
      [T("每混入一个机器人的成本", "Cost per admitted bot"), isFinite(perBot) ? "$" + fmt(perBot, 3) : "∞", perBot > BREAK_EVEN ? "pos" : "neg"],
    ]);
    $(".pe-math").innerHTML = mathLine(String.raw`\alpha k = ${alpha.toFixed(3)} \times 400 = ${(alpha * K).toFixed(1)}, \qquad \beta H = ${beta.toFixed(3)} \times 5{,}000 = ${(beta * H).toFixed(0)}, \qquad \frac{c_{\text{id}}}{\alpha} = \frac{3}{${alpha.toFixed(3)}} = ${isFinite(perBot) ? perBot.toFixed(1) : "\\infty"}`);
    $(".pe-chart1").innerHTML = lineChart({
      series: [
        { f: (x) => pdf(x, MU_H), cls: 3, label: T("真人的分数", "humans' scores") },
        { f: (x) => pdf(x, mb), cls: 2, label: T("机器人的分数", "bots' scores") },
      ],
      xmin: 0, xmax: 110, ymin: 0, H: 220, markers: [{ x: t, label: T("门槛", "threshold") }],
      xlabel: T("“像人”分数", "humanness score"), yfmt: () => "",
    });
    const ts = []; for (let x = 20; x <= 100; x += 1) ts.push(x);
    $(".pe-chart2").innerHTML = lineChart({
      series: [
        { points: ts.map((x) => [x, 100 * (1 - Phi((x - mb) / SIGMA))]), cls: 2, label: T("误纳率 α", "false accept α") },
        { points: ts.map((x) => [x, 100 * Phi((x - MU_H) / SIGMA)]), cls: 0, label: T("误拒率 β", "false reject β") },
      ],
      xmin: 20, xmax: 100, ymin: 0, ymax: 100, H: 220, markers: [{ x: t }],
      points: [{ x: t, y: 100 * alpha, cls: 2 }, { x: t, y: 100 * beta, cls: 0 }],
      xlabel: T("门槛", "threshold"), yfmt: (y) => y + "%",
    });
  };
  bindSliders(root, { "pe-t": (v) => String(v), "pe-b": (v) => String(v) }, draw);
}
