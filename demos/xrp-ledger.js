// xrp-ledger — XRPL consensus round simulator (simulated, no network).
// Two groups of servers trust two Unique Node Lists (UNLs) that share m validators. A disputed transaction T:
// side A saw it in time, side B did not (or, on a "normal day", everyone saw it). Faulty validators (run by Mallory)
// tell side A "yes, include T" and side B "no". Each round an honest validator includes T only if at least the
// round's threshold of its UNL does; thresholds rise (simplified schedule 50 → 65 → 70 → 80 %). Finally a server
// accepts a ledger only when ≥ 80 % of its UNL signed the same one (quorum Q = ⌈0.8 n⌉; 28 of 35 live, Sept 2026).
import { slider, bindSliders, seg, onSeg, stats, mathLine, esc } from "./_viz.js";

export const XRPL_THRESHOLDS = [0.5, 0.65, 0.7, 0.8]; // simplified proposal thresholds per round

// Pure simulation (exported for tests). n = UNL size, m = shared validators, f = faulty validators, scenario "split" | "normal"
export function simulateXrpl({ n, m, f, scenario = "split", q = 0.8, thresholds = XRPL_THRESHOLDS }) {
  m = Math.max(0, Math.min(n, m));
  const Q = Math.ceil(q * n - 1e-9);
  const total = 2 * n - m;
  // ids: shared 0..m-1, A-only m..n-1, B-only n..2n-m-1
  const group = (i) => (i < m ? "S" : i < n ? "A" : "B");
  const unlA = [], unlB = [];
  for (let i = 0; i < total; i++) { if (group(i) !== "B") unlA.push(i); if (group(i) !== "A") unlB.push(i); }
  // faulty: shared first (worst case), then alternate A-only / B-only
  const faulty = new Set();
  for (let i = 0; i < Math.min(f, m); i++) faulty.add(i);
  let extra = f - Math.min(f, m), ia = n - 1, ib = total - 1;
  while (extra > 0 && (ia >= m || ib >= n)) {
    if (ia >= m) { faulty.add(ia--); extra--; }
    if (extra > 0 && ib >= n) { faulty.add(ib--); extra--; }
  }
  // which UNL each honest validator listens to (shared honest ones alternate A, B)
  let alt = 0;
  const side = [];
  for (let i = 0; i < total; i++) side[i] = group(i) === "A" ? "A" : group(i) === "B" ? "B" : (alt++ % 2 === 0 ? "A" : "B");
  // initial votes on T
  let vote = [];
  for (let i = 0; i < total; i++) vote[i] = scenario === "normal" ? true : side[i] === "A";
  const seen = (v, s, votes) => (faulty.has(v) ? s === "A" : votes[v]); // what a validator on side s hears from v
  const share = (s, votes) => { const U = s === "A" ? unlA : unlB; return U.filter((v) => seen(v, s, votes)).length / n; };
  const rounds = [];
  for (const t of thresholds) {
    const sA = share("A", vote), sB = share("B", vote);
    const next = vote.map((_, i) => (faulty.has(i) ? null : (side[i] === "A" ? sA : sB) >= t - 1e-12));
    rounds.push({ t, sA, sB, yesA: sA >= t - 1e-12, yesB: sB >= t - 1e-12 });
    vote = next;
  }
  // validations: honest sign X (with T) if their last vote is yes, else Y; faulty sign X towards A, Y towards B
  const tally = (s) => {
    const U = s === "A" ? unlA : unlB;
    let x = 0, y = 0;
    for (const v of U) { const yes = faulty.has(v) ? s === "A" : vote[v]; if (yes) x++; else y++; }
    return { x, y, result: x >= Q ? "X" : y >= Q ? "Y" : null };
  };
  const A = tally("A"), B = tally("B");
  let outcome;
  if (A.result && B.result) outcome = A.result === B.result ? "agree" : "fork";
  else if (A.result || B.result) outcome = "partial";
  else outcome = "stall";
  const needM = 2 * n - 2 * Q + f + 1; // counting bound for safety
  return { n, m, f, Q, total, unlA, unlB, faulty, side, finalVote: vote, rounds, A, B, outcome, needM, liveOK: f <= n - Q };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let scenario = "split", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("XRPL 共识回合模拟器：UNL 重叠与 80% 门槛", "XRPL consensus rounds: UNL overlap and the 80% bar")}</div>
    <p class="demo-meta">${T("模拟，不连网络。阈值序列 50% → 65% → 70% → 80% 为简化示意；验证法定人数 Q = ⌈0.8n⌉（n = 35 时为 28，与 2026 年 9 月实测一致）。", "Simulated, no network. The 50% → 65% → 70% → 80% threshold schedule is simplified; the validation quorum is Q = ⌈0.8n⌉ (28 when n = 35, matching the live value in September 2026).")}</p>
    <div class="demo-row"><span class="demo-label">${T("情景", "Scenario")}</span>
      ${seg("xr-sc", [["split", T("网络分裂：A 侧看到交易 T，B 侧没看到", "split: side A saw transaction T, side B did not")], ["normal", T("平常日：所有人都看到 T", "normal day: everyone saw T")]], scenario)}</div>
    <div class="demo-grid-3">
      ${slider("xr-n", T("每份 UNL 的验证者数 n", "Validators per UNL, n"), 10, 60, 1, 35)}
      ${slider("xr-o", T("两份 UNL 的重叠比例", "Overlap of the two UNLs"), 0, 100, 1, 100)}
      ${slider("xr-f", T("马洛里控制的故障验证者 f", "Faulty validators run by Mallory, f"), 0, 20, 1, 0)}
    </div>
    <div class="xr-pic"></div>
    <div class="xr-stats"></div>
    <div class="xr-math"></div>
    <div class="xr-table"></div>
    <p class="demo-tip">${T("试试：重叠 100%、f = 5 → 两边都跳过 T，账本一致；把重叠拉到 30%、f = 0 → 分叉；重叠 100%、f = 8（超过 20%）→ 有一侧卡住，但不会分叉。安全靠重叠，活性靠诚实验证者至少 80%。", "Try it: 100% overlap with f = 5 → both sides drop T and agree; overlap 30% with f = 0 → a fork; 100% overlap with f = 8 (over 20%) → one side stalls but never forks. Safety comes from overlap; liveness needs at least 80% of each UNL honest.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const picture = (r) => {
    const cols = (k) => Math.max(1, Math.ceil(k / 5));
    const nA = r.n - r.m, nS = r.m, nB = r.n - r.m, step = 13, pad = 14;
    const wA = cols(nA) * step, wS = nS ? cols(nS) * step : 0, wB = cols(nB) * step;
    // the viewBox hugs the dots (min 360 wide) so the picture stays legible on a phone; the legend is HTML below
    const inner = wA + wS + wB + 4 * pad, W = Math.max(360, inner + 40), x0 = (W - inner) / 2;
    const xA = x0 + pad, xS = xA + wA + pad, xB = xS + wS + pad;
    let g = "";
    const unlAx = x0, unlAw = xS + wS + pad / 2 - x0, unlBx = nS ? xS - pad / 2 : xB - pad, unlBw = xB + wB + pad - unlBx;
    g += `<rect x="${unlAx}" y="26" width="${unlAw}" height="${5 * step + 22}" rx="12" class="fx-area-hl"/>`;
    g += `<rect x="${unlBx}" y="34" width="${unlBw}" height="${5 * step + 22}" rx="12" class="fx-area-ok"/>`;
    g += `<text x="${unlAx + 6}" y="20" class="fx-t-hl">${T("UNL A（A 侧服务器信任）", "UNL A (trusted by side A)")}</text>`;
    g += `<text x="${Math.max(unlBx + unlBw - 6, 190)}" y="${5 * step + 80}" text-anchor="end" class="fx-t-ok">${T("UNL B（B 侧服务器信任）", "UNL B (trusted by side B)")}</text>`;
    const dot = (id, x, y) => {
      const bad = r.faulty.has(id), yes = r.finalVote[id];
      const cls = bad ? "fx-fill-red" : yes ? "fx-fill-orange" : "fx-fill-muted";
      return `<circle cx="${x}" cy="${y}" r="5" class="${cls}"/>`;
    };
    const place = (from, count, x) => { for (let k = 0; k < count; k++) g += dot(from + k, x + Math.floor(k / 5) * step + 6, 44 + (k % 5) * step); };
    place(r.m, nA, xA); place(0, nS, xS); place(r.n, nB, xB);
    if (nS) g += `<text x="${xS + wS / 2}" y="${5 * step + 64}" text-anchor="middle" class="fx-t-sm">${T("共享", "shared")} m = ${r.m}</text>`;
    const H = 5 * step + 88;
    const dotKey = (c) => `<i class="${c}" style="width:10px;height:10px;border-radius:50%"></i>`;
    const legend = `<div class="chart-legend"><span>${dotKey("c0")}${T("诚实：签含 T 的账本 X", "honest, signs ledger X (with T)")}</span><span>${dotKey("c5")}${T("诚实：签不含 T 的账本 Y", "honest, signs ledger Y (without T)")}</span><span>${dotKey("c2")}${T("故障：两面说话", "faulty, two-faced")}</span></div>`;
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.3)}px;margin:0 auto" role="img" aria-label="${T("两份 UNL 与验证者", "two UNLs and their validators")}">${g}</svg>${legend}</div>`;
  };

  const draw = () => {
    const n = vals["xr-n"], m = Math.round((vals["xr-o"] / 100) * n), f = Math.min(vals["xr-f"], n);
    const r = simulateXrpl({ n, m, f, scenario });
    $(".xr-pic").innerHTML = picture(r);
    const label = { agree: T("一致：两侧确认同一账本", "agree: both sides validate the same ledger"), fork: T("分叉：A 侧确认 X，B 侧确认 Y", "FORK: side A validates X, side B validates Y"), partial: T("一侧确认，另一侧卡住（安全，但停顿）", "one side validates, the other stalls (safe, but stuck)"), stall: T("两侧都卡住（安全，但停顿）", "both sides stall (safe, but stuck)") }[r.outcome];
    const res = (x) => (x.result === "X" ? T("账本 X（含 T）", "ledger X (with T)") : x.result === "Y" ? T("账本 Y（不含 T）", "ledger Y (without T)") : T("无法确认", "cannot validate"));
    $(".xr-stats").innerHTML = stats([
      [T("法定人数 Q", "Quorum Q"), `${r.Q} / ${n}`],
      [T("A 侧结果", "Side A"), `${res(r.A)} · X ${r.A.x} / Y ${r.A.y}`, r.A.result ? "pos" : "neg"],
      [T("B 侧结果", "Side B"), `${res(r.B)} · X ${r.B.x} / Y ${r.B.y}`, r.B.result ? "pos" : "neg"],
      [T("结论", "Outcome"), label, r.outcome === "fork" ? "neg" : r.outcome === "agree" ? "pos" : "acc"],
    ]);
    const ok = m >= r.needM;
    $(".xr-math").innerHTML = mathLine(String.raw`\begin{aligned} 2n - 2Q + f + 1 &= 2(${n}) - 2(${r.Q}) + ${f} + 1 = ${r.needM} \\ m = ${m} &${ok ? String.raw`\ge ${r.needM} \;\; \checkmark\ \text{${T("按计数必然安全", "safe by counting")}}` : String.raw`< ${r.needM} \;\; \times\ \text{${T("可能分叉", "a fork is possible")}}`} \end{aligned}`)
      + mathLine(String.raw`f \le n - Q \;\Rightarrow\; ${f} \le ${n - r.Q} \quad ${r.liveOK ? String.raw`\checkmark\ \text{${T("活性有保证", "liveness holds")}}` : String.raw`\times\ \text{${T("可能停顿", "may stall")}}`}`);
    const rows = r.rounds.map((x, i) => `<tr><td>${i + 1}</td><td>${Math.round(x.t * 100)}%</td><td>${(x.sA * 100).toFixed(0)}%</td><td>${x.yesA ? T("纳入", "include T") : T("剔除", "drop T")}</td><td>${(x.sB * 100).toFixed(0)}%</td><td>${x.yesB ? T("纳入", "include T") : T("剔除", "drop T")}</td></tr>`).join("");
    $(".xr-table").innerHTML = `<table><thead><tr><th>${T("轮次", "Round")}</th><th>${T("阈值", "Threshold")}</th><th>${T("A 侧听到的支持率", "Support heard by A")}</th><th>${T("A 侧决定", "A decides")}</th><th>${T("B 侧听到的支持率", "Support heard by B")}</th><th>${T("B 侧决定", "B decides")}</th></tr></thead><tbody>${rows}</tbody></table>`;
  };
  // every slider input re-runs all formatters, so the overlap label follows n as well
  bindSliders(root, { "xr-n": (v) => String(v), "xr-o": (v) => `${v}% (m = ${Math.round((v / 100) * +root.querySelector("#xr-n").value)})`, "xr-f": (v) => esc(String(v)) }, (v) => { vals = v; draw(); });
  onSeg(root, "xr-sc", (v) => { scenario = v; draw(); });
}
