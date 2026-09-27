// nodes-clients — client-diversity risk simulator (simulated, no network). Pick a dataset of client shares (September 2026,
// clientdiversity.org's sources — poor data quality, treat as rough), a buggy client and a bug type. Client share stands in for
// stake share. Outcomes follow the 1/3 – 1/2 – 2/3 quorum arithmetic; leak durations reuse the inactivity-leak model of
// ethereum-consensus (Altair/Bellatrix constants, whole-ETH effective balance with hysteresis, ejection at 16 ETH, exit queue ignored).
// Concentration metrics: nakamotoCoefficient() and hhi() from _defi.js.
import * as D from "./_defi.js";
import { seg, onSeg, stats, fmt } from "./_viz.js";

const DATA = {
  cl: [["Lighthouse", 51.8], ["Prysm", 19.3], ["Nimbus", 11.4], ["Teku", 7.2], ["Lodestar", 2.8], ["Erigon-Caplin", 2.7], ["Grandine", 1.7], ["unknown", 3.1]],
  elSelf: [["Nethermind", 43], ["Geth", 43], ["Besu", 8], ["Reth", 3], ["Erigon", 3]],
  elCrawl: [["Geth", 50.1], ["Nethermind", 25.5], ["Besu", 9.5], ["Reth", 7.7], ["Erigon", 6.5], ["other", 0.7]],
  even: [["Client A", 20], ["Client B", 20], ["Client C", 20], ["Client D", 20], ["Client E", 20]],
};
const NOT_A_CLIENT = new Set(["unknown", "other"]);

// epochs until the online share regains 2/3 of effective balance (offline validators leak; ejection at effective 16 ETH)
function leak(online) {
  let bal = 32, eff = 32, score = 0;
  for (let t = 1; t <= 20000; t++) {
    if (bal + 0.25 < eff) eff = Math.min(32, Math.floor(bal));
    if (eff <= 16) return { epochs: t, kept: 16, ejected: true };
    if (online / (online + (1 - online) * eff / 32) >= 2 / 3) return { epochs: t, kept: bal, ejected: false };
    if (t > 4) { score += 4; bal -= (eff * score) / (4 * 2 ** 24); }
  }
  return { epochs: Infinity, kept: bal, ejected: false };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let ds = "cl", buggy = "Lighthouse", bug = "invalid";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("客户端多样性风险模拟器（模拟，无网络）", "Client-diversity risk simulator (simulated, no network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("数据集（2026 年 9 月）", "Dataset (September 2026)")}</span>
      ${seg("nc-ds", [["cl", T("共识层（Miga Labs）", "consensus (Miga Labs)")], ["elSelf", T("执行层（自报调查）", "execution (self-reported)")], ["elCrawl", T("执行层（Ethernodes 爬取）", "execution (Ethernodes crawl)")], ["even", T("假想：五个各 20%", "hypothetical: five at 20%")]], ds)}</div>
    <div class="demo-row"><span class="demo-label">${T("漏洞类型", "Bug type")}</span>
      ${seg("nc-bug", [["crash", T("崩溃（节点掉线）", "crash (nodes go offline)")], ["invalid", T("接受无效区块", "accepts an invalid block")]], bug)}</div>
    <div class="demo-label">${T("哪个客户端出了漏洞？", "Which client has the bug?")}</div>
    <div class="demo-btns nc-clients"></div>
    <div class="nc-bar"></div>
    <div class="nc-outcome"></div>
    <div class="nc-stats"></div>
    <p class="demo-meta">${T("客户端占比数据质量很差、来源互相矛盾；这里用它近似质押占比。", "Client-share data is poor and sources disagree; here it stands in for stake share.")}</p>
    <p class="demo-tip">${T("试试：在共识层数据里让 Lighthouse 出一个“接受无效区块”的漏洞，再换成 Prysm。然后切到“五个各 20%”的假想数据集：任何一个客户端出错，链都能继续最终确定。", "Try it: give Lighthouse an invalid-block bug in the consensus dataset, then switch the bug to Prysm. Then switch to the hypothetical five-way split: whichever client fails, the chain keeps finalizing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const renderButtons = () => {
    const names = DATA[ds].map(([n]) => n).filter((n) => !NOT_A_CLIENT.has(n));
    if (!names.includes(buggy)) buggy = names[0];
    $(".nc-clients").innerHTML = names.map((n) => `<button type="button" class="demo-btn${n === buggy ? " on" : ""}" data-client="${n}">${n}</button>`).join("");
  };

  const bar = (rows, total) => {
    const narrow = (root.clientWidth || 700) < 520; // phones: a narrower viewBox keeps the labels readable
    const W = narrow ? 360 : 640, x0 = 20, w = W - 40; let x = x0, g = "";
    rows.forEach(([n, v], i) => {
      const ww = (v / total) * w, cls = n === buggy ? "fx-bad" : NOT_A_CLIENT.has(n) ? "fx-box2" : i % 2 ? "fx-box" : "fx-hl";
      const label = `${n} ${((v / total) * 100).toFixed(1)}%`;
      g += `<rect x="${x.toFixed(1)}" y="22" width="${ww.toFixed(1)}" height="34" class="${cls}"/>`;
      if (ww > label.length * 6.2 + 8) g += `<text x="${(x + ww / 2).toFixed(1)}" y="44" text-anchor="middle" class="fx-t-sm">${label}</text>`;
      x += ww;
    });
    // threshold marks above and below the bar, so they never run through a label
    for (const [f, lab] of [[1 / 3, "1/3"], [1 / 2, "1/2"], [2 / 3, "2/3"]]) {
      const lx = x0 + f * w, cls = `${f === 1 / 2 ? "fx-line-muted" : "fx-line-thick"} fx-dash`;
      g += `<line x1="${lx}" y1="10" x2="${lx}" y2="21" class="${cls}"/><line x1="${lx}" y1="57" x2="${lx}" y2="66" class="${cls}"/><text x="${lx}" y="80" text-anchor="middle" class="fx-t-sm">${lab}</text>`;
    }
    return `<div class="chart"><svg viewBox="0 0 ${W} 88" role="img" aria-label="${T("客户端占比与门槛线", "client shares and threshold lines")}">${g}</svg></div>`;
  };

  const outcome = (s) => {
    const pct = (s * 100).toFixed(1) + "%";
    if (bug === "crash") {
      if (s < 1 / 3) return ["ok", T(`最终性继续：在线的 ${(100 - s * 100).toFixed(1)}% 仍然超过三分之二。只有使用这个客户端的验证者损失奖励，直到修复或换客户端（2025 年 12 月的 Prysm 事故正是如此：参与率约 75%，最终性未丢）。`, `Finality continues: the ${(100 - s * 100).toFixed(1)}% still online is above two-thirds. Only this client's validators lose rewards until they fix or switch (the Prysm incident of December 2025: participation about 75%, finality kept).`)];
      const L = leak(1 - s);
      return ["bad", T(`最终性停摆：${pct} 离线，剩下的不到三分之二。区块照常产出（每天约 ${fmt(7200 * (1 - s))} 个）。四个纪元后开始不活跃泄漏；如果一直不修，约 ${(L.epochs / 225).toFixed(1)} 天后最终性才会回来，届时离线验证者${L.ejected ? "已掉到 16 ETH 被驱逐" : `只剩约 ${L.kept.toFixed(1)} ETH`}。`, `Finality halts: ${pct} offline leaves less than two-thirds. Blocks keep coming (about ${fmt(7200 * (1 - s))} a day). After four epochs the inactivity leak starts; left unfixed, finality returns after about ${(L.epochs / 225).toFixed(1)} days, by which time the offline validators ${L.ejected ? "have fallen to 16 ETH and been ejected" : `hold about ${L.kept.toFixed(1)} ETH each`}.`)];
    }
    if (s < 1 / 3) return ["ok", T(`有漏洞的节点（${pct}）跑到一条死分支上；其余超过三分之二的网络继续最终确定正确的链。受影响的验证者损失奖励，修复后要小心重新加入（防罚没数据库会阻止它们投出环绕票）。`, `The buggy nodes (${pct}) wander onto a dead branch; the other two-thirds-plus keep finalizing the correct chain. The affected validators lose rewards and must rejoin carefully after the fix (their slashing-protection database stops them from casting surround votes).`)];
    const L = leak(1 - s);
    if (s < 1 / 2) return ["bad", T(`两条分支都无法最终确定。正确的分支票数更多，但不到三分之二；两边都开始泄漏各自看不见的验证者。如果在正确分支的泄漏完成之前（约 ${(L.epochs / 225).toFixed(1)} 天）没修好，两条分支可能各自被最终确定——永久分裂，只能靠人来协调。`, `Neither branch can finalize. The correct branch has more votes but less than two-thirds; both start leaking the validators they cannot see. If the bug is not fixed before the correct branch's leak completes (about ${(L.epochs / 225).toFixed(1)} days), both branches may end up finalized — a permanent split that only human coordination can resolve.`)];
    if (s < 2 / 3) return ["bad", T(`无效分支现在票数更多，有漏洞的节点和它们的用户会把它当成主链；但仍然没人能最终确定。正确分支需要约 ${(L.epochs / 225).toFixed(1)} 天的泄漏才能重获三分之二；在那之前修好漏洞就能避免永久分裂。`, `The invalid branch now has more votes, so buggy nodes and their users treat it as canonical; still nobody can finalize. The correct branch needs about ${(L.epochs / 225).toFixed(1)} days of leak to regain two-thirds; fixing the bug before then avoids a permanent split.`)];
    return ["bad", T(`最坏情况：${pct} 独自超过三分之二，约两个纪元内就把无效区块最终确定了。其他客户端拒绝它，留在正确的链上；有漏洞的验证者回不来——回来就得投出可被罚没的环绕票——于是在正确的链上被泄漏约 ${(L.epochs / 225).toFixed(1)} 天，${L.ejected ? "掉到 16 ETH 被驱逐，损失约一半质押" : `每 32 ETH 只剩约 ${L.kept.toFixed(1)} ETH`}。`, `Worst case: ${pct} is above two-thirds on its own and finalizes the invalid block within about two epochs. Other clients reject it and stay on the correct chain; the buggy validators cannot come back without slashable surround votes, so they leak on the correct chain for about ${(L.epochs / 225).toFixed(1)} days and ${L.ejected ? "fall to 16 ETH and are ejected, losing about half their stake" : `keep only about ${L.kept.toFixed(1)} ETH per 32`}.`)];
  };

  const draw = () => {
    const rows = DATA[ds], total = rows.reduce((a, [, v]) => a + v, 0), shares = rows.map(([, v]) => v);
    const s = rows.find(([n]) => n === buggy)[1] / total;
    $(".nc-bar").innerHTML = bar(rows, total);
    const [cls, text] = outcome(s);
    $(".nc-outcome").innerHTML = `<div class="demo-log"><div class="${cls === "ok" ? "ok" : "bad"}">${text}</div></div>`;
    const h = D.hhi(shares);
    $(".nc-stats").innerHTML = stats([
      [T("出错客户端的占比 s", "Buggy client's share s"), (s * 100).toFixed(1) + "%", s >= 1 / 3 ? "neg" : "pos"],
      [T("中本聪系数（超过 1/3）", "Nakamoto coefficient (> 1/3)"), String(D.nakamotoCoefficient(shares, 1 / 3))],
      [T("中本聪系数（超过 2/3）", "Nakamoto coefficient (> 2/3)"), String(D.nakamotoCoefficient(shares, 2 / 3))],
      [T("HHI · 等效客户端数", "HHI · effective number of clients"), `${Math.round(h.hhi).toLocaleString("en-US")} · ${h.effectiveN.toFixed(1)}`, "acc"],
    ]);
  };

  $(".nc-clients").addEventListener("click", (e) => {
    const b = e.target.closest("[data-client]"); if (!b) return;
    buggy = b.dataset.client; renderButtons(); draw();
  });
  onSeg(root, "nc-ds", (v) => { ds = v; renderButtons(); draw(); });
  onSeg(root, "nc-bug", (v) => { bug = v; draw(); });
  renderButtons();
  draw();
}
