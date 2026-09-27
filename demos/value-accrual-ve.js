// value-accrual-ve — vote-escrow (ve) power: power = amount × remaining lock / max lock (Curve-style, max lock 4 years = 208 weeks).
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const MAXW = 208; // 4 years in weeks

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("ve 锁仓计算器：锁得越久，票越多，但每周都在衰减", "ve lock calculator: lock longer for more votes — but they decay every week")}</div>
    <div class="demo-grid">
      ${slider("ve-a", T("锁定数量（HBR）", "Amount locked (HBR)"), 1000, 100000, 1000, 10000)}
      ${slider("ve-l", T("锁定时长（周，最长 208 周 = 4 年）", "Lock length (weeks, max 208 = 4 years)"), 1, MAXW, 1, MAXW)}
      ${slider("ve-t", T("已经过去（周）", "Weeks elapsed"), 0, MAXW, 1, 52)}
    </div>
    <div class="ve-stats"></div>
    <div class="ve-math"></div>
    <div class="ve-chart"></div>
    <p class="demo-tip">${T("试试：锁 4 年、过去 52 周，投票权只剩四分之三；再把锁定时长改成 52 周——一开始就只有四分之一的票。想一直保持满额投票权，就得不断续锁：这正是 ve 设计想要的长期绑定。", "Try it: lock for 4 years and let 52 weeks pass — three quarters of the voting power remains; now set the lock to 52 weeks — it starts at only a quarter. To keep full power you must keep re-locking: exactly the long-term commitment ve designs want.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "ve-a": (v) => fmt(v, 3), "ve-l": (v) => `${v} (${(v / 52).toFixed(2)} ${T("年", "yr")})`, "ve-t": (v) => `${v}` }, (v) => {
    const a = v["ve-a"], L = v["ve-l"], t = v["ve-t"], rem = Math.max(0, L - t), w = (a * rem) / MAXW;
    $(".ve-stats").innerHTML = stats([
      [T("初始投票权", "Initial voting power"), fmt((a * L) / MAXW, 4), "acc"],
      [T("现在的投票权", "Voting power now"), fmt(w, 4), w > 0 ? "" : "neg"],
      [T("剩余锁定", "Lock remaining"), `${rem} ${T("周", "weeks")}`],
      [T("代币何时解锁", "Tokens unlock at"), `${T("第", "week ")}${L}${T(" 周", "")}`],
    ]);
    $(".ve-math").innerHTML = mathLine(String.raw`\begin{aligned} w(t) &= a \cdot \frac{\max(0,\; t_{\text{end}} - t)}{t_{\max}} \\ &= ${fx(a, 3)} \times \frac{${rem}}{${MAXW}} = ${fx(w, 4)} \end{aligned}`);
    const line = (len) => { const p = []; for (let x = 0; x <= MAXW; x += 2) p.push([x, (a * Math.max(0, len - x)) / MAXW]); return p; };
    $(".ve-chart").innerHTML = lineChart({
      series: [
        { points: line(L), cls: 0, label: T("你的锁仓", "your lock"), area: true },
        { points: line(MAXW), cls: 1, label: T("锁满 4 年（对照）", "full 4-year lock (reference)"), dashed: true },
      ],
      xmin: 0, xmax: MAXW, ymin: 0, ymax: a * 1.05, points: [{ x: t, y: w, cls: 2, label: fmt(w, 3) }],
      xlabel: T("周", "weeks"), ylabel: T("投票权", "voting power"),
    });
  });
}
