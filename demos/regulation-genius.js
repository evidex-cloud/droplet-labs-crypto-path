// regulation-genius — the GENIUS Act's effective-date formula: t_eff = min(t_rules + 120 days, Jan 18, 2027).
// Drag the date of the final rules and see which branch wins. Dates per _research/facts-governance-regulation.md. Not legal advice.
import { lineChart, slider, bindSliders, stats, mathLine } from "./_viz.js";

const DAY = 864e5, BASE = Date.UTC(2026, 0, 1);
const dayOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - BASE) / DAY);
const CAP = dayOf(2027, 1, 18), TODAY = dayOf(2026, 9, 27), DEADLINE = dayOf(2026, 7, 18), SWITCH = CAP - 120;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fmtD = (n, short = false) => {
    const d = new Date(BASE + n * DAY), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dd = d.getUTCDate();
    if (!en) return short ? `${y}/${m}` : `${y} 年 ${m} 月 ${dd} 日`;
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
    return short ? `${M} ${y}` : `${M} ${dd}, ${y}`;
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("GENIUS 法案哪天生效？", "When does the GENIUS Act take effect?")}</div>
    ${slider("rgg-t", T("最终实施细则发布日", "Date final rules are issued"), dayOf(2026, 3, 1), dayOf(2027, 9, 30), 1, dayOf(2026, 11, 30))}
    <div class="rgg-stats"></div>
    <div class="rgg-math"></div>
    <div class="rgg-chart"></div>
    <p class="demo-tip">${T("试试：把日期拖到 2026 年 9 月 20 日之前，再拖到之后。只有在 9 月 20 日前定稿，“120 天”那条路才会更早；到 2026 年 9 月 27 日为止只有草案，所以生效日已被 2027 年 1 月 18 日锁定（除非国会修法）。仅供教学，不构成法律意见。", "Try it: drag the date before September 20, 2026, then after it. Only rules final before September 20 could make the 120-day branch earlier; by September 27, 2026 only proposals existed, so the date is pinned to January 18, 2027 (unless Congress changes the law). Educational, not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "rgg-t": (v) => fmtD(v) }, (v) => {
    const t = v["rgg-t"], plus = t + 120, eff = Math.min(plus, CAP), capWins = CAP <= plus;
    const past = t <= TODAY;
    $(".rgg-stats").innerHTML = stats([
      [T("细则 + 120 天", "Rules + 120 days"), fmtD(plus), capWins ? "" : "pos"],
      [T("法定最晚日", "Statutory cap"), fmtD(CAP), capWins ? "pos" : ""],
      [T("生效日", "Takes effect"), fmtD(eff), "acc"],
      [T("胜出的分支", "Winning branch"), capWins ? T("2027 年 1 月 18 日", "Jan 18, 2027") : T("细则 + 120 天", "rules + 120 days")],
      [T("这个日期", "This date"), past ? (t < DEADLINE ? T("早于法定期限", "before the deadline") : T("已过去（只有草案）", "in the past (only drafts)")) : T("未来", "future"), past && t >= DEADLINE ? "neg" : ""],
    ]);
    const dN = (n) => { const d = new Date(BASE + n * DAY); return en ? fmtD(n) : `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`; };
    $(".rgg-math").innerHTML = mathLine(String.raw`\begin{aligned} t_{\text{rules}} + 120 &= \text{${dN(t)}} + 120 = \text{${dN(plus)}} \\ t_{\text{eff}} &= \min\big(\text{${dN(plus)}},\ \text{${dN(CAP)}}\big) \\ &= \text{${dN(eff)}} \end{aligned}`);
    $(".rgg-chart").innerHTML = lineChart({
      series: [
        { f: (x) => x + 120, cls: 5, dashed: true, label: T("细则 + 120 天", "rules + 120 days") },
        { f: () => CAP, cls: 1, dashed: true, label: T("最晚：2027 年 1 月 18 日", "cap: Jan 18, 2027") },
        { f: (x) => Math.min(x + 120, CAP), cls: 0, label: T("实际生效日 = 两者较早者", "effective date = the earlier one") },
      ],
      xmin: dayOf(2026, 3, 1), xmax: dayOf(2027, 9, 30), ymin: dayOf(2026, 6, 1), ymax: dayOf(2028, 2, 1),
      xfmt: (x) => fmtD(Math.round(x), true), yfmt: (y) => fmtD(Math.round(y), true), xstep: 122,
      xlabel: T("最终细则发布日", "date final rules are issued"), ylabel: T("生效日", "takes effect"),
      markers: [{ x: SWITCH, label: T("9 月 20 日分界（一周后就是今天）", "Sep 20 switch (today is a week later)") }],
      points: [{ x: t, y: eff, cls: 0 }],
    });
  });
}
