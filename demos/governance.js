// governance — Harbor's community grants: a quadratic-funding round (with Mallory's Sybil split and a personhood filter)
// and a quadratic-voting ballot. Matching uses quadraticFunding() and quadraticVoteCost() from _defi.js.
import * as D from "./_defi.js";
import { barChart, seg, onSeg, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "qf", pop = "off", vals = {};
  const usd = (x) => "$" + E2(x);
  const E2 = (x) => Number(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ISSUES = [T("决赛奖池翻倍", "Double the Cup prize pool"), T("夜航模式", "Night-sailing mode"), T("上 Solana", "Launch on Solana"), T("第二季空投", "Season-2 airdrop")];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 社区资助：二次方资助与二次方投票", "Harbor community grants: quadratic funding and quadratic voting")}</div>
    <div class="demo-row">${seg("gv-mode", [["qf", T("二次方资助轮", "Quadratic funding round")], ["qv", T("二次方投票选票", "Quadratic voting ballot")]], mode)}</div>
    <div class="gv-qf">
      <div class="demo-grid">
        ${slider("gv-pool", T("配捐池（USDC）", "Matching pool (USDC)"), 2000, 20000, 500, 10000)}
        ${slider("gv-k", T("马洛里把 100 美元拆成几个账户", "Mallory splits $100 into k accounts"), 1, 100, 1, 1)}
      </div>
      <div class="demo-row"><span class="demo-label">${T("人格证明过滤", "Proof-of-personhood filter")}</span>${seg("gv-pop", [["off", T("关", "off")], ["on", T("开：同一个人只算一次", "on: one human counts once")]], pop)}</div>
      <div class="gv-qf-stats"></div>
      <div class="gv-qf-chart"></div>
      <div class="gv-qf-table"></div>
      <div class="gv-qf-math"></div>
    </div>
    <div class="gv-qv" style="display:none">
      <p class="demo-meta">${T("萨姆有 100 个投票点数（voice credits）。在一个议题上投 v 票花 v² 点；负数表示反对。", "Sam has 100 voice credits. Casting v votes on one issue costs v² credits; negative means against.")}</p>
      <div class="demo-grid">
        ${ISSUES.map((n, i) => slider("gv-v" + i, n, -10, 10, 1, [6, 5, 3, -5][i])).join("")}
      </div>
      ${slider("gv-sy", T("如果点数用代币买：把预算拆到 k 个钱包", "If credits are bought with tokens: split the budget over k wallets"), 1, 16, 1, 1)}
      <div class="gv-qv-stats"></div>
      <div class="gv-qv-math"></div>
    </div>
    <p class="demo-tip">${T("看什么：A 有 100 位小额捐赠者，拿走大部分配捐；B 只有一位大额捐赠者，配捐为零。把马洛里的拆分拖到 100：B 的配捐从 0 飙到和 A 一样高，因为算法只看账户数。打开人格证明过滤，攻击就失效。切到二次方投票：第 10 票要花 19 个点数，所以你只会把票投在真正在乎的事上。", "What to notice: A has 100 small donors and takes most of the match; B has one big donor and gets nothing. Drag Mallory's split to 100: B's match jumps from $0 to A's level, because the formula only sees accounts. Turn on the personhood filter and the attack stops working. Switch to quadratic voting: the 10th vote costs 19 credits, so you only pile votes onto what you really care about.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawQF = () => {
    const k = vals["gv-k"], pool = vals["gv-pool"];
    const bDonations = pop === "on" || k === 1 ? [100] : Array(k).fill(100 / k);
    const projects = [Array(100).fill(1), bDonations, Array(10).fill(10)];
    const r = D.quadraticFunding(projects, pool);
    const names = [T("A · 同人百科（100 × $1）", "A · fan wiki (100 × $1)"), T(`B · 马洛里的项目（${bDonations.length} 个账户）`, `B · Mallory's project (${bDonations.length} account${bDonations.length === 1 ? "" : "s"})`), T("C · 杯赛直播（10 × $10）", "C · Cup live stream (10 × $10)")];
    $(".gv-qf-stats").innerHTML = stats([
      [T("理想配捐合计", "Ideal matches total"), usd(r.totalIdeal)],
      [T("缩放系数", "Scale factor"), r.scale.toFixed(4), "acc"],
      [T("B 拿到的配捐", "B's match"), usd(r.projects[1].match), r.projects[1].match > 1 ? "neg" : "pos"],
    ]);
    $(".gv-qf-chart").innerHTML = barChart({
      bars: r.projects.map((p, i) => ({ label: ["A", "B", "C"][i], value: p.match, cls: i === 1 ? 2 : i === 0 ? 0 : 3 })),
      yfmt: (v) => "$" + fmt(v, 3), ymin: 0, ymax: Math.max(pool, 1),
    });
    $(".gv-qf-table").innerHTML = `<table><tr><th>${T("项目", "Project")}</th><th>${T("捐款", "Donated")}</th><th>(Σ√c)² − Σc</th><th>${T("配捐", "Match")}</th></tr>${r.projects.map((p, i) => `<tr${i === 1 ? ' class="hl"' : ""}><td>${names[i]}</td><td>${usd(p.contributed)}</td><td>${E2(p.ideal)}</td><td>${usd(p.match)}</td></tr>`).join("")}</table>`;
    const n = bDonations.length, c = 100 / n;
    $(".gv-qf-math").innerHTML = mathLine(String.raw`\begin{aligned} M_B^{\text{ideal}} &= \Big(${n} \times \sqrt{${fmt(c, 3)}}\Big)^2 - 100 = ${E2(r.projects[1].ideal).replace(/,/g, "{,}")} \\ M_B &= ${E2(r.projects[1].ideal).replace(/,/g, "{,}")} \times ${r.scale.toFixed(4)} = ${E2(r.projects[1].match).replace(/,/g, "{,}")} \end{aligned}`);
  };

  const drawQV = () => {
    const vs = ISSUES.map((_, i) => vals["gv-v" + i]);
    const cost = vs.reduce((a, v) => a + D.quadraticVoteCost(v), 0);
    const k = vals["gv-sy"];
    $(".gv-qv-stats").innerHTML = stats([
      [T("已用点数", "Credits used"), `${cost} / 100`, cost <= 100 ? "pos" : "neg"],
      [T("结果", "Ballot"), cost <= 100 ? T("有效", "valid") : T("超预算，被拒", "over budget: rejected"), cost <= 100 ? "pos" : "neg"],
      [T("单议题最多票数", "Max votes on one issue"), `${Math.floor(Math.sqrt(100))}`],
      [T(`预算拆到 ${k} 个钱包`, k === 1 ? "budget in one wallet" : `budget split over ${k} wallets`), `${fmt(k * Math.sqrt(100 / k), 3)} ${T("票", "votes")}`, k > 1 ? "neg" : ""],
    ]);
    const terms = vs.map((v) => (v < 0 ? `(${v})^2` : `${v}^2`)).join(" + ");
    $(".gv-qv-math").innerHTML = mathLine(String.raw`${terms} = ${cost} \;${cost <= 100 ? String.raw`\le` : ">"}\; 100`) +
      mathLine(String.raw`k \sqrt{\tfrac{B}{k}} = \sqrt{k B} = \sqrt{${k} \times 100} = ${fmt(Math.sqrt(k * 100), 3)} \;(\times ${fmt(Math.sqrt(k), 3)})`);
  };

  const draw = () => { $(".gv-qf").style.display = mode === "qf" ? "" : "none"; $(".gv-qv").style.display = mode === "qv" ? "" : "none"; drawQF(); drawQV(); };
  const spec = { "gv-pool": (v) => "$" + Number(v).toLocaleString("en-US"), "gv-k": (v) => String(v), "gv-sy": (v) => String(v) };
  ISSUES.forEach((_, i) => { spec["gv-v" + i] = (v) => (v > 0 ? "+" : "") + v; });
  bindSliders(root, spec, (v) => { vals = v; draw(); });
  onSeg(root, "gv-mode", (v) => { mode = v; draw(); });
  onSeg(root, "gv-pop", (v) => { pop = v; draw(); });
}
