// chainlink — DON aggregation simulator. n nodes observe ETH/USD; some are faulty; the OCR leader builds a report of
// ≥ 2f+1 observations, f+1 nodes sign it, the aggregator stores the median. The network is simulated (no real nodes);
// the fault budget (bftQuorum), the median and the deviation/heartbeat rule (shouldUpdate) come from _defi.js.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

const TRUE_PRICE = 2700, LAST_ONCHAIN = 2700;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let attack = "zero", leader = "honest", round = 1, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("DON 聚合模拟器：一群节点如何得出一个链上价格（模拟，无网络）", "DON aggregation: how a set of nodes produces one on-chain price (simulated, no network)")}</div>
    <div class="demo-grid">
      ${slider("cl-n", T("节点数 n", "Nodes n"), 4, 31, 1, 31)}
      ${slider("cl-k", T("作恶节点数", "Faulty nodes"), 0, 20, 1, 8)}
      ${slider("cl-sd", T("诚实节点之间的报价差异（%）", "Spread among honest nodes (%)"), 0.01, 0.5, 0.01, 0.05)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("作恶方式", "Faulty behavior")}</span>
      ${seg("cl-att", [["zero", T("报 $0", "report $0")], ["high", T("报高 20%", "report +20%")], ["nudge", T("合谋报高 3%", "collude on +3%")], ["silent", T("不回应", "go silent")]], attack)}</div>
    <div class="demo-row"><span class="demo-label">${T("本轮领导者", "This round's leader")}</span>
      ${seg("cl-lead", [["honest", T("诚实（按到达顺序取值）", "honest (takes values as they arrive)")], ["evil", T("作恶（优先塞入作恶值）", "faulty (packs faulty values first)")]], leader)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on cl-new">${T("新一轮（重新抽样）", "New round (resample)")}</button></div>
    <div class="cl-stats"></div>
    <div class="cl-math"></div>
    <div class="cl-chart"></div>
    <div class="demo-log cl-log"></div>
    <p class="demo-tip">${T("试试：n = 31 时把作恶节点加到 10，再把领导者设为作恶——中位数纹丝不动；加到 11，攻击者就占住了报告的正中间，而且自己就凑齐了合约要的 11 个签名。再切到“不回应”：超过 10 个节点沉默时凑不出 21 个观测值，安全问题变成了活性问题，链上价格停在旧值上。", "Try it: with n = 31, raise the faulty nodes to 10 and make the leader faulty — the median does not move. At 11 the attacker owns the middle of the report and holds the 11 signatures the contract needs by itself. Then pick “go silent”: with more than 10 silent nodes no 21-value report can be formed, so the failure turns from safety into liveness and the on-chain price stays at its old value.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".cl-log");
  const usd = (x) => E.fmtUsd(x, 2);

  const run = () => {
    log.innerHTML = "";
    const n = vals["cl-n"], k = Math.min(vals["cl-k"], n), sd = vals["cl-sd"] / 100;
    const { f } = D.bftQuorum(n), need = 2 * f + 1, sigs = f + 1;
    const r = E.rng(round * 7919 + n * 131 + k * 17 + Math.round(sd * 1e4));
    const nodes = [];
    for (let i = 0; i < n; i++) {
      const bad = i < k;
      let v = TRUE_PRICE * (1 + sd * Math.max(-3, Math.min(3, E.normal(r))));
      if (bad) v = attack === "zero" ? 0 : attack === "high" ? TRUE_PRICE * 1.2 : attack === "nudge" ? TRUE_PRICE * 1.03 : null;
      nodes.push({ id: i + 1, bad, v });
    }
    for (let i = nodes.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [nodes[i], nodes[j]] = [nodes[j], nodes[i]]; } // arrival order
    const responding = nodes.filter((x) => x.v !== null);
    const evil = leader === "evil" && k > 0 && attack !== "silent";
    let report = null;
    if (responding.length >= need) {
      report = evil ? [...responding.filter((x) => x.bad), ...responding.filter((x) => !x.bad)].slice(0, need) : responding.slice(0, need);
    }
    const within = k <= f;
    let med = null, mean = null, badIn = 0;
    if (report) {
      const vs = report.map((x) => x.v);
      med = D.median(vs); mean = vs.reduce((a, b) => a + b, 0) / vs.length; badIn = report.filter((x) => x.bad).length;
    }
    const upd = med != null ? D.shouldUpdate({ last: LAST_ONCHAIN, current: med, deviationBps: 50, lastTime: 0, now: 600, heartbeat: 3600 }) : null;
    const errBps = med != null ? ((med - TRUE_PRICE) / TRUE_PRICE) * 1e4 : null;
    $(".cl-stats").innerHTML = stats([
      [T("容错上限 f", "Fault budget f"), `${f}`, "acc"],
      [T("报告需含观测值", "Observations needed"), `${need}`],
      [T("合约需要签名", "Signatures needed"), `${sigs}`],
      [T("作恶节点", "Faulty nodes"), `${k} ${within ? "≤" : ">"} f`, within ? "pos" : "neg"],
      [T("报告中位数", "Report median"), med != null ? usd(med) : T("无报告", "no report"), med == null ? "neg" : Math.abs(errBps) < 50 ? "pos" : "neg"],
      [T("若取平均数", "If it used the mean"), mean != null ? usd(mean) : "—", mean != null && Math.abs(mean - TRUE_PRICE) / TRUE_PRICE > 0.005 ? "neg" : ""],
    ]);
    const medTex = med != null ? String.raw`\operatorname{median} = \$${med.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, "{,}")}` : String.raw`\text{${T("凑不齐观测值：本轮无报告", "not enough observations: no report")}}`;
    $(".cl-math").innerHTML = mathLine(String.raw`n = ${n} \ge 3f+1 \Rightarrow f = ${f},\quad |\text{obs}| \ge ${need},\quad |\text{sigs}| = ${sigs}`) + mathLine(medTex);
    const shown = report || responding;
    const sorted = shown.slice().sort((a, b) => a.v - b.v).map((x, i) => ({ ...x, rank: i + 1 }));
    const hl = [{ y: TRUE_PRICE, label: T("真实价格 $2,700", "true price $2,700") }];
    if (med != null && Math.abs(med - TRUE_PRICE) > 1) hl.push({ y: med, label: T("中位数", "median") });
    $(".cl-chart").innerHTML = lineChart({
      series: [
        { points: sorted.filter((x) => !x.bad).map((x) => [x.rank, x.v]), cls: 0, dotsOnly: true, r: 4, label: T("诚实节点", "honest nodes") },
        { points: sorted.filter((x) => x.bad).map((x) => [x.rank, x.v]), cls: 2, dotsOnly: true, r: 4, label: T("作恶节点", "faulty nodes") },
      ],
      xmin: 0, xmax: Math.max(sorted.length + 1, 2), hlines: hl,
      points: med != null ? [{ x: (sorted.length + 1) / 2, y: med, cls: 3, label: T("中位数", "value #" + ((sorted.length + 1) / 2) + " = median") }] : [],
      xlabel: report ? T("报告里的观测值（从低到高排序）", "observations in the report (sorted low → high)") : T("所有回应的节点（未成报告）", "all responding nodes (no report formed)"),
      ylabel: "USD", yfmt: (v) => "$" + Math.round(v).toLocaleString("en-US"),
    });
    logLine(log, `${T("第", "Round")} ${round}${T(" 轮 · 回应节点", " · responding nodes")} ${responding.length}/${n} · ${T("领导者", "leader")}: ${evil ? T("作恶", "faulty") : T("诚实", "honest")}`);
    if (!report) {
      logLine(log, T(`只有 ${responding.length} 个观测值，少于 ${need}：凑不成报告。链上继续显示旧价格 ${usd(LAST_ONCHAIN)}，一小时心跳到期也写不进新值——这是活性故障。`, `Only ${responding.length} observations, fewer than ${need}: no report can be formed. The chain keeps showing the old ${usd(LAST_ONCHAIN)}, and even the one-hour heartbeat cannot be met — a liveness failure.`), "bad");
      return;
    }
    logLine(log, T(`报告含 ${need} 个观测值，其中作恶 ${badIn} 个。`, `The report holds ${need} observations, ${badIn} of them faulty.`), badIn > f ? "bad" : "");
    if (k >= sigs) logLine(log, T(`作恶节点有 ${k} 个 ≥ f + 1 = ${sigs}：它们自己就能凑齐合约要求的签名，甚至可以伪造整份报告。`, `There are ${k} faulty nodes ≥ f + 1 = ${sigs}: they can supply the signatures the contract demands by themselves, and could even forge a whole report.`), "bad");
    else logLine(log, T(`作恶节点只有 ${k} 个 < f + 1 = ${sigs}：合约要求的签名里至少有一个来自诚实节点。`, `Only ${k} faulty nodes < f + 1 = ${sigs}: at least one of the signatures the contract checks comes from an honest node.`), "ok");
    const devPct = (upd.deviationBps / 100).toFixed(2);
    if (upd.update) logLine(log, T(`中位数 ${usd(med)} 与链上旧值 ${usd(LAST_ONCHAIN)} 相差 ${devPct}% ≥ 0.5%：立即上链。${Math.abs(errBps) > 50 ? "错误价格被写进了合约！" : ""}`, `Median ${usd(med)} differs from the on-chain ${usd(LAST_ONCHAIN)} by ${devPct}% ≥ 0.5%: posted at once.${Math.abs(errBps) > 50 ? " A wrong price just reached the contract!" : ""}`), Math.abs(errBps) > 50 ? "bad" : "warn");
    else logLine(log, T(`中位数 ${usd(med)} 与链上旧值只差 ${devPct}% < 0.5%：这一轮不必写链，等心跳（1 小时）到期再写。`, `Median ${usd(med)} is only ${devPct}% away from the on-chain value (< 0.5%): nothing is written this round; the next write comes at the one-hour heartbeat.`), "ok");
  };

  bindSliders(root, { "cl-n": (v) => String(v), "cl-k": (v) => String(v), "cl-sd": (v) => (+v).toFixed(2) + "%" }, (v) => { vals = v; run(); });
  onSeg(root, "cl-att", (v) => { attack = v; run(); });
  onSeg(root, "cl-lead", (v) => { leader = v; run(); });
  $(".cl-new").addEventListener("click", () => { round++; run(); });
}
