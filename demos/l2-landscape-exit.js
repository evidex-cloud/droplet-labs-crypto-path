// l2-landscape-exit — the exit-window race: an unwanted upgrade is queued; can Sam get out first?
// Exit window W = upgrade delay − forced-inclusion delay (L2BEAT's rule of thumb); a cautious user also wants the
// withdrawal finalised before the upgrade executes. Timeline drawn with fx-* classes; pure arithmetic, no network.
import { slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("退出窗口赛跑：升级生效之前，萨姆来得及离场吗？", "The exit-window race: can Sam leave before the upgrade lands?")}</div>
    <div class="demo-grid-3">
      ${slider("l2x-u", T("升级延迟（天）", "Upgrade delay (days)"), 0, 40, 0.5, 7)}
      ${slider("l2x-f", T("强制包含延迟（小时）", "Forced-inclusion delay (hours)"), 0, 168, 1, 24)}
      ${slider("l2x-w", T("提现最终化（天）", "Withdrawal finality (days)"), 0, 10, 0.5, 5)}
    </div>
    <div class="l2x-fig"></div>
    <div class="l2x-stats"></div>
    <div class="l2x-math"></div>
    <p class="demo-tip">${T("试试：把升级延迟设成 6 天、强制包含设成 48 小时——退出窗口只剩 4 天，不够第 1 阶段要求的 5 天。再把提现最终化拉到 7 天：交易虽然进去了，钱却要等升级生效之后才能取出。", "Try it: set the upgrade delay to 6 days and forced inclusion to 48 hours — the exit window is only 4 days, short of the 5 days Stage 1 requires. Then drag withdrawal finality to 7 days: the exit transaction gets in, but the money is only claimable after the upgrade executes.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);

  const draw = () => {
    const U = vals["l2x-u"], F = vals["l2x-f"] / 24, Wd = vals["l2x-w"];
    const W = U - F;
    const span = Math.max(U, F + Wd, 1) * 1.08;
    const X = (d) => 108 + (d / span) * 356; // compact 480-wide figure so its labels stay readable on phones
    const bar = (y, d0, d1, cls, label) => `<rect x="${X(d0).toFixed(1)}" y="${y}" width="${Math.max(2, X(d1) - X(d0)).toFixed(1)}" height="20" rx="4" class="${cls}"/><text x="${(X(d0) + 6).toFixed(1)}" y="${y + 14}" class="fx-t-sm">${label}</text>`;
    const tickStep = span > 20 ? 5 : span > 8 ? 2 : 1;
    let ticks = "";
    for (let d = 0; d <= span; d += tickStep) ticks += `<line x1="${X(d).toFixed(1)}" y1="112" x2="${X(d).toFixed(1)}" y2="118" class="fx-line"/><text x="${X(d).toFixed(1)}" y="132" text-anchor="middle" class="fx-t-sm">${d}${T("天", "d")}</text>`;
    $(".l2x-fig").innerHTML = `<div class="chart"><svg viewBox="0 0 480 142" role="img" aria-label="${T("退出时间线", "exit timeline")}">
      <text x="8" y="24" class="fx-t-sm">${T("升级排队", "upgrade queued")}</text>${bar(10, 0, U, "fx-bad", T(`${U} 天后生效`, `executes at day ${U}`))}
      <text x="8" y="56" class="fx-t-sm">${T("强制包含", "forced inclusion")}</text>${bar(42, 0, F, "fx-box2", "")}
      <text x="8" y="88" class="fx-t-sm">${T("提现最终化", "withdrawal final")}</text>${bar(74, F, F + Wd, W >= 0 && F + Wd <= U ? "fx-ok" : "fx-btc", "")}
      <line x1="${X(0)}" y1="115" x2="${X(span).toFixed(1)}" y2="115" class="fx-axis"/>${ticks}
      <line x1="${X(U).toFixed(1)}" y1="6" x2="${X(U).toFixed(1)}" y2="112" class="fx-line-bad fx-dash"/>
    </svg></div>`;
    const stage = W >= 30 ? T("满足第 2 阶段（≥ 30 天）", "meets Stage 2 (≥ 30 days)") : W >= 5 ? T("满足第 1 阶段（≥ 5 天）", "meets Stage 1 (≥ 5 days)") : T("不满足第 1 阶段", "fails Stage 1");
    $(".l2x-stats").innerHTML = stats([
      [T("退出窗口 W", "Exit window W"), `${W.toFixed(1)} ${T("天", "days")}`, W >= 5 ? "pos" : "neg"],
      [T("阶段门槛", "Stage threshold"), stage, W >= 5 ? "pos" : "neg"],
      [T("升级前能否完全取回", "Fully out before the upgrade?"), F + Wd <= U ? T("能", "yes") : T("不能：要等到升级之后", "no: only after the upgrade"), F + Wd <= U ? "pos" : "neg"],
    ]);
    $(".l2x-math").innerHTML = mathLine(String.raw`W = D_{\text{${T("升级", "upgrade")}}} - D_{\text{${T("强制", "force")}}} = ${U} - ${F.toFixed(2)} = ${W.toFixed(2)}\ \text{${T("天", "days")}}`);
  };
  bindSliders(root, { "l2x-u": (v) => `${v} ${T("天", "d")}`, "l2x-f": (v) => `${v} ${T("小时", "h")}`, "l2x-w": (v) => `${v} ${T("天", "d")}` }, (v) => { vals = v; draw(); });
}
