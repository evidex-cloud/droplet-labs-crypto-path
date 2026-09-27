// daos-quorum — turnout vs quorum in Harbor DAO. Quorum is 4% of TOTAL supply (4,000,000 HBR), but only delegated,
// circulating tokens can vote; the treasury (held by the timelock) and the pool's liquidity never vote.
// Votable supply by month comes from the HBR vesting schedule (circulatingSupply in _defi.js).
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const QUORUM = 4_000_000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let month = 12, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("投票率够不够法定人数？", "Is turnout enough to reach quorum?")}</div>
    <div class="demo-row"><span class="demo-label">${T("时间点（HBR 解锁进度）", "When (HBR unlock schedule)")}</span>
      ${seg("dq-m", [["0", T("上线当天", "TGE")], ["12", T("第 12 个月", "month 12")], ["48", T("第 48 个月", "month 48")]], "12")}</div>
    <div class="demo-grid">
      ${slider("dq-t", T("投票率（可投票代币中去投票的比例）", "Turnout (share of votable HBR that votes)"), 0, 100, 1, 20)}
      ${slider("dq-f", T("投票中“赞成”的比例", "Share of votes For"), 0, 100, 1, 70)}
      ${slider("dq-a", T("投票中“弃权”的比例", "Share of votes Abstain"), 0, 30, 1, 5)}
    </div>
    <div class="dq-stats"></div>
    <div class="dq-math"></div>
    <div class="dq-chart"></div>
    <p class="demo-tip">${T("看什么：法定人数按总量 1 亿算，是固定的 400 万；但上线当天真正能投票的只有空投给玩家的 1,000 万，要四成都来投赞成或弃权才够。到第 12 个月，团队和早期投资人解锁的 850 万自己就超过了法定人数。", "What to notice: quorum is computed on the full 100M supply, so it is a fixed 4M; but at TGE only the 10M airdropped to players can vote, so 40% of them must vote For or Abstain. By month 12, the 8.5M unlocked by the team and early backers alone exceed the quorum.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const votable = (m) => {
    const c = D.circulatingSupply(D.HARBOR.allocations, m);
    return c.total - (c.byName["DAO treasury"] || 0) - (c.byName["Liquidity"] || 0);
  };
  const draw = () => {
    const V = votable(month), t = vals["dq-t"] / 100, sf = vals["dq-f"] / 100, sa = Math.min(vals["dq-a"] / 100, 1 - sf);
    const cast = V * t, f = cast * sf, ab = cast * sa, ag = Math.max(cast - f - ab, 0);
    const q = D.quorumReached({ forVotes: f, againstVotes: ag, abstain: ab, supply: D.HARBOR.totalSupply, quorumPct: 0.04 });
    const need = sf + sa > 0 ? QUORUM / (V * (sf + sa)) : Infinity;
    $(".dq-stats").innerHTML = stats([
      [T("可投票 HBR", "Votable HBR"), fmt(V, 4), "acc"],
      [T("赞成 + 弃权", "For + Abstain"), fmt(q.counted, 3)],
      [T("法定人数", "Quorum"), "4M"],
      [T("结果", "Result"), q.passed ? T("通过", "passes") : !q.reached ? T("人数不足", "no quorum") : T("反对占优", "Against wins"), q.passed ? "pos" : "neg"],
    ]);
    $(".dq-math").innerHTML = mathLine(String.raw`\begin{aligned} t_{\min} &= \frac{Q}{V \times (s_{\text{for}} + s_{\text{abs}})} \\ &= \frac{4\text{M}}{${fmt(V, 4).replace("M", String.raw`\text{M}`)} \times ${(sf + sa).toFixed(2)}} = ${isFinite(need) ? (need > 1 ? String.raw`${(need * 100).toFixed(0)}\%\ (${T(String.raw`\text{不可能}`, String.raw`\text{impossible}`)})` : (need * 100).toFixed(1) + String.raw`\%`) : String.raw`\infty`} \end{aligned}`);
    const pts = Array.from({ length: 101 }, (_, i) => [i, (V * (i / 100) * (sf + sa)) / 1e6]);
    $(".dq-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("赞成 + 弃权（百万）", "For + Abstain (millions)"), area: true }],
      xmin: 0, xmax: 100, ymin: 0, ymax: Math.max(8, (V * (sf + sa)) / 1e6 * 1.05),
      hlines: [{ y: 4, label: T("法定人数 4M", "quorum 4M") }],
      markers: isFinite(need) && need <= 1 ? [{ x: need * 100, label: T("最低投票率", "min turnout") }] : [],
      points: [{ x: vals["dq-t"], y: q.counted / 1e6, cls: q.reached ? 3 : 2 }],
      xlabel: T("投票率（%）", "turnout (%)"), ylabel: T("百万 HBR", "million HBR"),
      xfmt: (v) => v + "%", yfmt: (v) => fmt(v, 3),
    });
  };
  bindSliders(root, { "dq-t": (v) => v + "%", "dq-f": (v) => v + "%", "dq-a": (v) => v + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "dq-m", (v) => { month = +v; draw(); });
}
