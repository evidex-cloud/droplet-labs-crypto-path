// supply-emissions — HBR vesting designer: edit cliffs and vesting lengths → stacked unlock chart, circulating supply, float,
// market cap vs FDV, and the biggest single-month unlock. Uses circulatingSupply / unlockedAt from _defi.js (monthly steps).
import * as D from "./_defi.js";
import { slider, bindSliders, stats, mathLine, fmt, esc } from "./_viz.js";

const ORDER = [ // bottom → top of the stack; chart fill classes f0–f5
  ["Airdrop", "空投", "Airdrop", 3],
  ["Liquidity", "流动性", "Liquidity", 5],
  ["DAO treasury", "DAO 金库", "DAO treasury", 1],
  ["Community rewards", "社区奖励", "Community rewards", 0],
  ["Early backers", "早期支持者", "Early backers", 4],
  ["Team", "团队", "Team", 2],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HBR 归属设计器：锁定期、线性释放与流通量", "HBR vesting designer: cliffs, linear release and the float")}</div>
    <div class="demo-grid">
      ${slider("se-tc", T("团队锁定期（月）", "Team cliff (months)"), 0, 24, 1, 12)}
      ${slider("se-te", T("团队释放完毕（第几个月）", "Team fully vested at month"), 12, 72, 1, 48)}
      ${slider("se-bc", T("早期支持者锁定期（月）", "Backers cliff (months)"), 0, 24, 1, 12)}
      ${slider("se-be", T("早期支持者释放完毕（第几个月）", "Backers fully vested at month"), 6, 72, 1, 36)}
      ${slider("se-ce", T("社区奖励排放期（月）", "Community rewards emitted over (months)"), 12, 96, 1, 48)}
      ${slider("se-p", T("示意价格（美元/HBR，不是预测）", "Illustrative price (USD/HBR, not a forecast)"), 0.005, 0.1, 0.001, 0.02)}
    </div>
    ${slider("se-m", T("看第几个月", "Look at month"), 0, 72, 1, 12)}
    <div class="demo-btns"><button type="button" class="demo-btn se-reset">${T("恢复 HBR 标准方案", "Reset to the HBR standard plan")}</button></div>
    <div class="se-stats"></div>
    <div class="se-math"></div>
    <div class="se-chart"></div>
    <div class="se-table"></div>
    <p class="demo-tip">${T("试试：把团队和早期支持者的锁定期都设成 0，看第 1 个月的流通量；再把两者都设成 12 个月并把释放期缩短，看“单月最大解锁”怎样变成一次集中冲击。最大供应量始终是 1 亿枚——变的只是它进入市场的时间表。", "Try it: set both the team and backer cliffs to 0 and look at month 1; then set both cliffs to 12 and shorten the vesting — watch the “largest single-month unlock” turn into one concentrated shock. Max supply stays 100,000,000 throughout — only the calendar changes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = (v) => {
    const al = D.HARBOR.allocations.map((a) => ({ ...a }));
    const get = (n) => al.find((a) => a.name === n);
    get("Team").cliffMonths = v["se-tc"]; get("Team").vestMonths = Math.max(v["se-te"], v["se-tc"]);
    get("Early backers").cliffMonths = v["se-bc"]; get("Early backers").vestMonths = Math.max(v["se-be"], v["se-bc"]);
    get("Community rewards").vestMonths = v["se-ce"];
    const P = v["se-p"], S = D.HARBOR.totalSupply;
    const horizon = Math.min(96, Math.max(48, ...al.map((a) => Math.max(a.vestMonths, a.cliffMonths))));
    const m = Math.min(v["se-m"], horizon);
    const circ = (k) => D.circulatingSupply(al, k);
    // biggest single-month unlock
    let big = { month: 1, amount: -1 };
    for (let k = 1; k <= horizon; k++) { const d = circ(k).total - circ(k - 1).total; if (d > big.amount) big = { month: k, amount: d }; }
    const c = circ(m), prev = m > 0 ? circ(m - 1).total : 0, mc = D.marketCap(P, c.total), fdv = D.fdv(P, S);
    $(".se-stats").innerHTML = stats([
      [T(`第 ${m} 个月流通量`, `Circulating at month ${m}`), `${fmt(c.total, 4)} HBR`, "acc"],
      [T("流通比例（float）", "Float"), `${(100 * D.floatRatio(c.total, S)).toFixed(1)}%`],
      [T("流通市值 MC", "Market cap MC"), "$" + fmt(mc, 3)],
      [T("FDV / MC", "FDV / MC"), `${(fdv / mc).toFixed(2)}×`, fdv / mc > 3 ? "neg" : ""],
      [T("本月新增", "New this month"), m === 0 ? `${fmt(c.total, 3)} (TGE)` : `+${fmt(c.total - prev, 3)} (${(100 * (c.total - prev) / prev).toFixed(1)}%)`],
      [T("TGE 之后单月最大解锁", "Largest monthly unlock after TGE"), `${fmt(big.amount, 3)} · ${T("第", "month ")}${big.month}${T(" 月", "")}`, "neg"],
    ]);
    $(".se-math").innerHTML = mathLine(String.raw`\mathrm{MC} = P \cdot S_{\text{circ}} = ${P.toFixed(3)} \times ${fx(c.total, 4)} = \$${fx(mc, 3)}`) + mathLine(String.raw`\mathrm{FDV} = P \cdot S_{\max} = ${P.toFixed(3)} \times 100\text{M} = \$${fx(fdv, 3)}`);
    // stacked chart
    const W = 600, H = 280, mL = 56, mR = 14, mT = 16, mB = 40;
    const X = (k) => mL + (k / horizon) * (W - mL - mR), Y = (y) => H - mB - (y / S) * (H - mT - mB);
    let g = "";
    for (const t of [0, 25e6, 50e6, 75e6, 100e6]) g += `<line class="grid" x1="${mL}" y1="${Y(t)}" x2="${W - mR}" y2="${Y(t)}"/><text class="lbl-axis" x="${mL - 6}" y="${Y(t) + 4}" text-anchor="end">${t / 1e6}M</text>`;
    const step = horizon > 60 ? 12 : 6;
    for (let k = 0; k <= horizon; k += step) g += `<text class="lbl-axis" x="${X(k)}" y="${H - mB + 15}" text-anchor="middle">${k}</text>`;
    const series = Array.from({ length: horizon + 1 }, (_, k) => circ(k).byName);
    let lower = series.map(() => 0);
    for (const [name, , , cls] of ORDER) {
      const upper = series.map((b, k) => lower[k] + b[name]);
      const pts = upper.map((y, k) => `${X(k).toFixed(1)},${Y(y).toFixed(1)}`).concat(lower.map((y, k) => `${X(k).toFixed(1)},${Y(y).toFixed(1)}`).reverse());
      g += `<polygon class="f${cls}" fill-opacity="0.72" points="${pts.join(" ")}"/>`;
      lower = upper;
    }
    g += `<line class="axis" x1="${mL}" y1="${H - mB}" x2="${W - mR}" y2="${H - mB}"/><line class="axis" x1="${mL}" y1="${mT}" x2="${mL}" y2="${H - mB}"/>`;
    g += `<line class="marker" x1="${X(m)}" y1="${mT}" x2="${X(m)}" y2="${H - mB}"/><text class="lbl" x="${Math.min(X(m) + 4, W - 120)}" y="${mT + 12}">${esc(T(`第 ${m} 月`, `month ${m}`))}</text>`;
    g += `<text class="lbl-axis" x="${(mL + W - mR) / 2}" y="${H - 6}" text-anchor="middle">${esc(T("距 TGE 的月数", "months since TGE"))}</text>`;
    const legend = ORDER.slice().reverse().map(([, z, e, cls]) => `<span><i class="c${cls}"></i>${esc(T(z, e))}</span>`).join("");
    $(".se-chart").innerHTML = `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg><div class="chart-legend">${legend}</div></div>`;
    $(".se-table").innerHTML = `<table><tr><th>${T("分配", "Allocation")}</th><th>${T("总量", "Total")}</th><th>${T("已解锁", "Unlocked")}</th><th>%</th></tr>${ORDER.slice().reverse().map(([name, z, e]) => {
      const a = get(name), u = c.byName[name];
      return `<tr${u > 0 && u < a.total ? ' class="hl"' : ""}><td>${esc(T(z, e))}</td><td>${fmt(a.total, 3)}</td><td>${fmt(u, 4)}</td><td>${(100 * u / a.total).toFixed(0)}%</td></tr>`;
    }).join("")}</table>`;
  };

  const spec = { "se-tc": (x) => x, "se-te": (x) => x, "se-bc": (x) => x, "se-be": (x) => x, "se-ce": (x) => x, "se-p": (x) => "$" + (+x).toFixed(3), "se-m": (x) => x };
  const rerun = bindSliders(root, spec, draw);
  $(".se-reset").addEventListener("click", () => {
    const def = { "se-tc": 12, "se-te": 48, "se-bc": 12, "se-be": 36, "se-ce": 48, "se-p": 0.02, "se-m": 12 };
    for (const [id, val] of Object.entries(def)) root.querySelector("#" + id).value = val;
    rerun();
  });
}
