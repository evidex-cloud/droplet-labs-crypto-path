// consensus-problem — a one-round BFT voting simulator (simulated, no network). n validators, f of them Mallory's.
// Byzantine nodes either EQUIVOCATE (sign both "Gull" and "Tern") or go SILENT. Mallory also controls message timing, so the
// honest nodes split as evenly as possible between the two blocks (the worst case). A block is final with q signatures.
// Safety breaks when both blocks reach q; liveness breaks when neither does. Quorum sizes come from bftQuorum() in _defi.js.
import * as D from "./_defi.js";
import { slider, bindSliders, seg, onSeg, stats, mathLine, meters, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let rule = "bft", mode = "equiv", vals = {}, round = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("拜占庭投票模拟器：一致性在什么时候破裂？（模拟，无网络）", "BFT voting simulator: when does agreement break? (simulated, no network)")}</div>
    <div class="demo-grid">
      ${slider("cp-n", T("验证者数 n", "Validators n"), 4, 40, 1, 10)}
      ${slider("cp-f", T("马洛里控制的节点 f", "Nodes Mallory controls f"), 0, 40, 1, 3)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("法定人数规则", "Quorum rule")}</span>
      ${seg("cp-rule", [["bft", T("超过 2/3（BFT）", "more than 2/3 (BFT)")], ["maj", T("超过 1/2（简单多数）", "more than 1/2 (simple majority)")]], rule)}</div>
    <div class="demo-row"><span class="demo-label">${T("马洛里的节点", "Mallory's nodes")}</span>
      ${seg("cp-mode", [["equiv", T("两边都签（双重投票）", "sign both blocks (equivocate)")], ["silent", T("保持沉默", "stay silent")]], mode)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on cp-run">${T("跑一轮投票", "Run one voting round")}</button></div>
    <div class="cp-pic"></div>
    <div class="cp-meters"></div>
    <div class="cp-verdict"></div>
    <div class="cp-stats"></div>
    <div class="cp-math"></div>
    <div class="demo-label">${T("这一 n 和规则下，f = 0 … n 的结果，假设马洛里总选破坏性更大的做法（绿 = 安全且活跃，蓝 = 安全但可能停摆，红 = 安全性可能被破坏）", "Outcome for f = 0 … n under this n and rule, if Mallory picks the more damaging behaviour (green = safe and live, blue = safe but can be halted, red = safety can be broken)")}</div>
    <div class="strip cp-strip"></div>
    <div class="demo-log cp-log"></div>
    <p class="demo-tip">${T("试试：n = 10、f = 3 时只有一个区块能拿到 7 票；把 f 调到 4，两个互相冲突的区块同时最终确定。换成“简单多数”，一个叛徒就够了；换成“保持沉默”，安全性不会破，但链会停下来。", "Try n = 10 with f = 3: only one block can reach 7 signatures. Move f to 4 and two conflicting blocks are both finalized. Switch to “simple majority” and a single liar is enough; switch to “stay silent” and safety holds, but the chain halts instead.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".cp-log");

  const quorumOf = (n) => (rule === "bft" ? D.bftQuorum(n).quorum : Math.floor(n / 2) + 1);
  // one round: returns votes for each block and which nodes are where
  const simulate = (n, f) => {
    const q = quorumOf(n), h = n - f;
    const a = mode === "equiv" ? Math.ceil(h / 2) : h, b = mode === "equiv" ? Math.floor(h / 2) : 0;
    const votesA = a + (mode === "equiv" ? f : 0), votesB = b + (mode === "equiv" ? f : 0);
    return { q, h, a, b, votesA, votesB, certA: votesA >= q, certB: votesB >= q };
  };

  const picture = (n, f, r) => {
    const narrow = (root.clientWidth || 700) < 520; // phones: 5 per row so the labels stay readable
    const cols = narrow ? 5 : 10, rows = Math.ceil(n / cols), W = narrow ? 320 : 640, H = 34 + rows * 44;
    const x0 = narrow ? 36 : 50, step = narrow ? 62 : 60;
    let g = "";
    for (let i = 0; i < n; i++) {
      const cx = x0 + (i % cols) * step, cy = 30 + Math.floor(i / cols) * 44;
      let cls = "fx-box", lab = "";
      if (i < f) { cls = mode === "equiv" ? "fx-bad" : "fx-box2"; lab = mode === "equiv" ? "G+T" : "…"; }
      else if (i - f < r.a) { cls = "fx-hl"; lab = "G"; }
      else { cls = "fx-blue"; lab = "T"; }
      g += `<circle cx="${cx}" cy="${cy}" r="17" class="${cls}${i < f && mode === "silent" ? " fx-dash" : ""}"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="fx-t-sm">${lab}</text>`;
    }
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T("验证者和它们的投票", "validators and their votes")}">${g}</svg></div>
      <p class="demo-meta">${T("G = 签了 Gull，T = 签了 Tern，红色 = 马洛里的节点（G+T 表示两边都签），虚线 = 沉默。", "G = signed Gull, T = signed Tern, red = Mallory's nodes (G+T signs both), dashed = silent.")}</p>`;
  };

  const verdict = (r) => {
    if (r.certA && r.certB) return { cls: "bad", text: T("安全性被破坏：Gull 和 Tern 都拿到了法定人数，两个互相冲突的区块同时被最终确定。", "Safety broken: Gull and Tern both reached a quorum, so two conflicting blocks are finalized.") };
    if (r.certA || r.certB) return { cls: "ok", text: T(`已最终确定：${r.certA ? "Gull" : "Tern"}。另一个区块凑不够票。`, `Finalized: ${r.certA ? "Gull" : "Tern"}. The other block cannot collect enough signatures.`) };
    return { cls: "warn", text: T("这一轮没有区块拿到法定人数：链停摆（安全，但不活跃），等超时后进入下一轮。", "No block reached a quorum this round: the chain halts (safe, not live) and times out to the next round.") };
  };

  const draw = (fromButton) => {
    const n = vals["cp-n"], f = Math.min(vals["cp-f"], n);
    const fEl = $("#cp-f"), fOut = $("#cp-f-v");
    if (fEl) fEl.setAttribute("max", String(n));
    if (fOut) fOut.textContent = String(f);
    const r = simulate(n, f), q = r.q;
    const fSafe = Math.max(2 * q - n - 1, 0), fLive = n - q;
    $(".cp-pic").innerHTML = picture(n, f, r);
    $(".cp-meters").innerHTML = meters([
      [T("Gull 的签名", "Signatures for Gull"), r.votesA, n, 0, `${r.votesA} / ${T("需要", "need")} ${q}`],
      [T("Tern 的签名", "Signatures for Tern"), r.votesB, n, 1, `${r.votesB} / ${T("需要", "need")} ${q}`],
    ]);
    const v = verdict(r);
    $(".cp-verdict").innerHTML = `<div class="demo-log"><div class="${v.cls}">${v.text}</div></div>`;
    $(".cp-stats").innerHTML = stats([
      [T("法定人数 q", "Quorum q"), String(q), "acc"],
      [T("交集 2q − n", "Overlap 2q − n"), String(2 * q - n)],
      [T("安全可容忍的说谎者", "Liars tolerated (safety)"), String(fSafe), f > fSafe ? "neg" : "pos"],
      [T("活性可容忍的沉默者", "Silent nodes tolerated (liveness)"), String(fLive), f > fLive ? "neg" : "pos"],
    ]);
    $(".cp-math").innerHTML = mathLine(String.raw`\underbrace{f = ${f} \;${f <= fSafe ? "<" : String.raw`\ge`}\; 2q - n = ${2 * q - n}}_{\text{${T("安全", "safety")} } ${f <= fSafe ? String.raw`\checkmark` : String.raw`\times`}} \qquad \underbrace{f = ${f} \;${f <= fLive ? String.raw`\le` : ">"}\; n - q = ${fLive}}_{\text{${T("活性", "liveness")} } ${f <= fLive ? String.raw`\checkmark` : String.raw`\times`}}`);
    let strip = "";
    for (let k = 0; k <= n; k++) {
      const cls = k > fSafe ? "lose" : k > fLive ? "on" : "win";
      strip += `<span class="strip-cell ${cls}" title="f = ${k}"${k === f ? ' style="outline:2px solid var(--ink)"' : ""}></span>`;
    }
    $(".cp-strip").innerHTML = strip;
    if (fromButton) {
      round++;
      logLine(log, `${T("第", "Round ")}${round}${T(" 轮", "")} · n = ${n}, f = ${f}, q = ${q} · Gull ${r.votesA}, Tern ${r.votesB} → ${v.text}`, v.cls);
      if (r.certA && r.certB && mode === "equiv") logLine(log, T(`证据：${f} 个节点在两个冲突区块上都签了名——任何人都能核对这些签名，这就是“可追责的安全性”。`, `Evidence: ${f} nodes signed both conflicting blocks. Anyone can check those signatures; this is “accountable safety”.`), "warn");
    }
  };

  bindSliders(root, { "cp-n": (v) => String(v), "cp-f": (v) => String(v) }, (v) => { vals = v; draw(false); });
  onSeg(root, "cp-rule", (v) => { rule = v; draw(false); });
  onSeg(root, "cp-mode", (v) => { mode = v; draw(false); });
  $(".cp-run").addEventListener("click", () => draw(true));
  logLine(log, T("模拟：一轮投票，马洛里掌控网络时序，让诚实节点尽量平均地分成两半（对马洛里最有利的情况）。", "Simulated: one voting round. Mallory controls message timing and splits the honest nodes as evenly as possible (the best case for Mallory)."), "");
}
