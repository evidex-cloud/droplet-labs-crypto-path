// staking-economics-slashing — how much a slashed validator loses (Electra rules, slashingLoss() in _defi.js):
// initial penalty = effective balance / 4096, plus a correlation penalty = min(3 × share of stake slashed in the same
// ~36-day window, 1) × effective balance, charged about 18 days later. Missed rewards during the forced exit are not included.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("罚没计算器：同一个错误，账单为什么差这么多？", "Slashing explorer: why the same mistake can cost 0.02% or 100%")}</div>
    <div class="demo-grid">
      ${slider("ses-b", T("验证者有效余额（ETH）", "Validator's effective balance (ETH)"), 32, 2048, 1, 32)}
      ${slider("ses-f", T("同一窗口内一起被罚没的质押占比", "Share of all stake slashed in the same window"), 0, 40, 0.1, 1)}
    </div>
    <div class="ses-stats"></div>
    <div class="ses-math"></div>
    <div class="ses-chart"></div>
    <p class="demo-tip">${T("试试：0% 表示只有你一个人出错——几乎不花钱；拖到 10%，32 ETH 里要赔掉约 9.6 ETH；到 33.3%，关联惩罚封顶，全部余额归零。罚款按“一起出错的人有多少”缩放，这就是反关联原则。", "Try it: at 0% you are the only one who erred, and it costs almost nothing; at 10% a 32-ETH validator loses about 9.6 ETH; at 33.3% the correlation penalty hits its cap and the whole balance is gone. The fine scales with how many failed together: the anti-correlation principle.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "ses-b": (v) => v + " ETH", "ses-f": (v) => (+v).toFixed(1) + "%" }, (v) => {
    const b = v["ses-b"], f = v["ses-f"] / 100;
    const r = D.slashingLoss({ balance: b, correlatedFraction: f });
    $(".ses-stats").innerHTML = stats([
      [T("立即扣除（b / 4096）", "Immediate (b / 4096)"), r.initial.toFixed(4) + " ETH"],
      [T("约 18 天后的关联惩罚", "Correlation penalty (~18 days later)"), r.correlation.toFixed(3) + " ETH", r.correlation > 1 ? "neg" : ""],
      [T("合计", "Total"), `${r.total.toFixed(3)} ETH · ${((r.total / b) * 100).toFixed(2)}%`, "neg"],
      [T("举报者奖励", "Whistleblower reward"), r.whistleblowerReward.toFixed(4) + " ETH"],
    ]);
    $(".ses-math").innerHTML = mathLine(String.raw`\begin{aligned} L &= \frac{${b}}{4096} + \min(3 \times ${f.toFixed(3)},\, 1) \times ${b} \\ &= ${r.initial.toFixed(4)} + ${r.correlation.toFixed(3)} = ${r.total.toFixed(3)}\ \text{ETH} \end{aligned}`);
    const pts = Array.from({ length: 81 }, (_, k) => { const x = k / 2; return [x, (D.slashingLoss({ balance: b, correlatedFraction: x / 100 }).total / b) * 100]; });
    $(".ses-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 2, label: T("损失占余额的比例", "loss as a share of the balance"), area: true }],
      xmin: 0, xmax: 40, ymin: 0, ymax: 125, H: 230, yfmt: (y) => (y <= 100 ? String(y) : ""),
      xlabel: T("一起被罚没的质押占比（%）", "share of stake slashed together (%)"), ylabel: "%",
      markers: [{ x: 100 / 3, label: T("1/3：攻击最终性", "1/3: attack on finality") }],
      points: [{ x: f * 100, y: (r.total / b) * 100, cls: 2 }],
    });
  });
}
