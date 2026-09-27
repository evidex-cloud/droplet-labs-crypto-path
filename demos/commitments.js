// commitments — Harbor's loot-box raffle with and without commit–reveal. Three parties (the Harbor server, Sam, Mallory) each
// contribute a 32-byte random value; the winning ticket is keccak256(v_server ‖ v_sam ‖ v_mallory) mod 100, and Mallory holds
// tickets 0–4 (a fair 5% chance). Without commitments the last revealer picks their value after seeing the others. With
// commit–reveal they are bound, and can only withhold their reveal (forfeiting a deposit), which re-draws without it.
// All hashes are real Keccak-256; the "network" is simulated.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, esc } from "./_viz.js";

const P_WIN = 0.05;
const val = (tag) => E.keccak256("crypto-path:lootbox:" + tag);            // a party's random 32-byte value
const commitOf = (v, salt) => E.keccak256(E.concat(v, salt));               // c = keccak256(v ‖ salt)
const ticket = (...vs) => Number(E.bytesToBig(E.keccak256(E.concat(...vs))) % 100n);
const s4 = (b) => { const h = E.hex(b); return `0x${h.slice(0, 6)}…${h.slice(-4)}`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "commit", round = 0, V = 200, D = 0, lastRound = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 抽奖箱：先承诺，再揭示", "Harbor's loot-box raffle: commit first, reveal later")}</div>
    <div class="demo-row"><span class="demo-label">${T("规则", "Rules")}</span>
      ${seg("cm-mode", [["naive", T("轮流公布（无承诺）", "reveal in turn (no commitments)")], ["commit", T("先承诺再揭示", "commit, then reveal")]], mode)}</div>
    <div class="demo-grid">
      ${slider("cm-v", T("传奇船的价值 V（示意，美元）", "Value of the legendary boat V (illustrative, $)"), 10, 500, 10, V)}
      ${slider("cm-d", T("不揭示就罚没的押金 D（美元）", "Deposit D forfeited if you don't reveal ($)"), 0, 30, 1, D)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on cm-one">${T("开一轮", "Play one round")}</button>
      <button type="button" class="demo-btn cm-many">${T("连开 1,000 轮", "Play 1,000 rounds")}</button>
      <button type="button" class="demo-btn cm-lie">${T("马洛里揭示一个不同的值", "Mallory reveals a different value")}</button>
    </div>
    <div class="demo-log cm-log"></div>
    <div class="cm-stats"></div>
    <div class="cm-math"></div>
    <p class="demo-tip">${T("看什么：没有承诺时，最后公布的马洛里能挑自己的值，每轮都中奖。有了承诺，马洛里被绑定，只剩“不揭示、重抽一次”这一招：押金 D 小于 p·V 时这一招仍然划算（中奖率约 9.75%），押金 D ≥ p·V 时这一招就不再划算，回到公平的 5%。", "What to notice: without commitments Mallory, revealing last, picks a value and wins every round. With commitments Mallory is bound, and the only move left is “don't reveal, force a re-draw”: while D < p·V that still pays (about a 9.75% win rate); once D ≥ p·V it stops paying and Mallory is back to a fair 5%.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".cm-log");
  const line = (html, cls = "") => log.insertAdjacentHTML("beforeend", `<div class="${cls}">${html}</div>`);

  // play one round; returns {win, withheld, tries, ...}
  const play = (r) => {
    const vS = val(`${r}:server`), vSam = val(`${r}:sam`);
    if (mode === "naive") {
      let m = 0, t;
      for (;; m++) { t = ticket(vS, vSam, E.bigToBytes(BigInt(m))); if (t < 5) break; }
      return { r, vS, vSam, vM: E.bigToBytes(BigInt(m)), tries: m + 1, t, win: true, withheld: false };
    }
    const vM = val(`${r}:mallory`), salt = val(`${r}:mallory-salt`);
    const c = { s: commitOf(vS, val(`${r}:server-salt`)), sam: commitOf(vSam, val(`${r}:sam-salt`)), m: commitOf(vM, salt) };
    const t = ticket(vS, vSam, vM);
    const withhold = t >= 5 && P_WIN * V > D; // rational Mallory: withhold only when losing and the re-draw is worth the deposit
    const t2 = withhold ? ticket(vS, vSam) : null;
    const win = withhold ? t2 < 5 : t < 5;
    return { r, vS, vSam, vM, salt, c, t, t2, withheld: withhold, win };
  };
  const one = () => {
    round++; const g = play(round); lastRound = g; log.innerHTML = "";
    if (mode === "naive") {
      line(`${T("服务器公布", "Server reveals")} v = <code>${s4(g.vS)}</code> · ${T("萨姆公布", "Sam reveals")} v = <code>${s4(g.vSam)}</code>`);
      line(T(`马洛里最后公布：先在本地试了 ${g.tries} 个值，挑中一个让中奖号落在 0–4 的。`, `Mallory reveals last, after trying ${g.tries} values locally, and picks one that lands the winning ticket in 0–4.`), "warn");
      line(`${T("中奖号", "Winning ticket")} = keccak256(v₁ ‖ v₂ ‖ v₃) mod 100 = <b>${g.t}</b> → ${T("马洛里中奖（又一次）", "Mallory wins (again)")}`, "bad");
    } else {
      line(`${T("第 1 阶段 · 三方各自公布承诺 c = keccak256(v ‖ salt)：", "Phase 1 · all three post a commitment c = keccak256(v ‖ salt):")} <code>${s4(g.c.s)}</code> · <code>${s4(g.c.sam)}</code> · <code>${s4(g.c.m)}</code>`);
      line(`${T("第 2 阶段 · 服务器和萨姆揭示，合约核对 keccak256(v ‖ salt) = c ✓", "Phase 2 · the server and Sam reveal; the contract checks keccak256(v ‖ salt) = c ✓")}`, "ok");
      line(`${T("马洛里若揭示，中奖号", "If Mallory reveals, the ticket is")} <b>${g.t}</b>${g.t < 5 ? T("——中了，照常揭示。", " — a win, so Mallory reveals.") : T("——没中。", " — no win.")}`);
      if (g.withheld) line(T(`马洛里选择不揭示，罚没押金 $${D}；抽奖只用前两个值重抽：中奖号 ${g.t2}${g.t2 < 5 ? "——这次中了。" : "——还是没中。"}`, `Mallory withholds and forfeits the $${D} deposit; the draw is redone from the first two values: ticket ${g.t2}${g.t2 < 5 ? " — a win this time." : " — still no win."}`), g.t2 < 5 ? "bad" : "warn");
      else if (g.t >= 5) line(T(`不揭示要赔 $${D}，重抽的期望收益只有 p·V = $${(P_WIN * V).toFixed(2)}，不划算：马洛里老实揭示。`, `Withholding costs $${D} and a re-draw is worth only p·V = $${(P_WIN * V).toFixed(2)}: not worth it, so Mallory reveals honestly.`), "ok");
    }
    summarize([g]);
  };
  const many = () => {
    const gs = []; for (let i = 0; i < 1000; i++) { round++; gs.push(play(round)); }
    log.innerHTML = ""; line(T(`刚开了 1,000 轮（第 ${round - 999}–${round} 轮）。`, `Played 1,000 rounds (${round - 999}–${round}).`));
    summarize(gs);
  };
  const summarize = (gs) => {
    const n = gs.length, wins = gs.filter((g) => g.win).length, wh = gs.filter((g) => g.withheld).length;
    const profit = (wins * V - wh * D) / n, fair = P_WIN * V, gainF = mode === "naive" ? V - fair : Math.max(0, (1 - P_WIN) * (P_WIN * V - D));
    $(".cm-stats").innerHTML = stats([
      [T("马洛里中奖率", "Mallory's win rate"), `${((wins / n) * 100).toFixed(n > 1 ? 1 : 0)}%`, wins / n > 0.06 ? "neg" : "pos"],
      [T("公平中奖率", "Fair win rate"), "5%"],
      [T("不揭示次数", "Withheld reveals"), `${wh} / ${n}`],
      [T("马洛里每轮的平均收益", "Mallory's average take per round"), E.fmtUsd(profit), profit > fair + 0.01 ? "neg" : ""],
      [T("公平收益 p·V", "Fair take p·V"), E.fmtUsd(fair)],
    ]);
    $(".cm-math").innerHTML = mode === "naive"
      ? mathLine(String.raw`\begin{gathered} \text{${T("无承诺：最后一人总能挑值", "No commitments: the last mover always picks")}} \\ \Pr[\text{${T("中奖", "win")}}] = 1, \quad \text{${T("超额收益", "excess")}} = V - pV = ${+(V - fair).toFixed(2)} \end{gathered}`)
      : mathLine(String.raw`\begin{aligned} &\E[\text{${T("不揭示的超额收益", "excess from withholding")}}] \\ &= (1 - p)\,\max(pV - D,\,0) \\ &= 0.95 \times \max(${+fair.toFixed(2)} - ${D},\,0) = ${gainF.toFixed(2)} \end{aligned}`);
  };
  const lie = () => {
    if (mode !== "commit") { onSegSet("commit"); }
    const g = lastRound && lastRound.c ? lastRound : play(++round);
    const fakeV = E.bigToBytes(0n);
    const ok = E.equalBytes(commitOf(fakeV, g.salt), g.c.m);
    log.innerHTML = "";
    line(T(`马洛里承诺的是 <code>${s4(g.c.m)}</code>，现在想揭示一个“更好”的值 0。`, `Mallory committed to <code>${s4(g.c.m)}</code>; now Mallory tries to reveal a “better” value, 0.`));
    line(`keccak256(0 ‖ salt) = <code>${s4(commitOf(fakeV, g.salt))}</code> ${ok ? "=" : "≠"} c → ${ok ? T("接受", "accepted") : T("拒绝：承诺是有约束力的（binding）。要骗过它，得找到哈希碰撞。", "rejected: the commitment is binding. Cheating it means finding a hash collision.")}`, ok ? "bad" : "ok");
  };
  const onSegSet = (v) => { mode = v; root.querySelectorAll('[data-seg="cm-mode"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === v)); };
  onSeg(root, "cm-mode", (v) => { mode = v; lastRound = null; one(); });
  bindSliders(root, { "cm-v": (v) => "$" + v, "cm-d": (v) => "$" + v }, (v) => { V = v["cm-v"]; D = v["cm-d"]; if (lastRound) summarize([lastRound]); });
  $(".cm-one").addEventListener("click", one);
  $(".cm-many").addEventListener("click", many);
  $(".cm-lie").addEventListener("click", lie);
  one();
}
