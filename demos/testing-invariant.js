// testing-invariant — what an invariant test does, one call at a time: a handler makes random calls (transfer / mint / burn) among
// three actors, ghost variables record what the handler did, and after every call two invariants are checked.
// Simulated JS model of a token (amounts in whole HBR for readability); seeded, reproducible.
import * as E from "./_eth.js";
import { seg, onSeg, stepper, bindStepper, meters, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const A = [["Remi", T("雷米", "Remi")], ["Sam", T("萨姆", "Sam")], ["Mallory", T("马洛里", "Mallory")]];
  const nm = (a) => A.find((x) => x[0] === a)[1];
  let bug = "self", seed = 3;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("不变量测试，一步一步看", "An invariant test, one call at a time")}</div>
    <div class="demo-row"><span class="demo-label">${T("代币实现", "Token implementation")}</span>
      ${seg("ti-bug", [["none", T("正确", "correct")], ["self", T("自转账漏洞", "self-transfer bug")], ["burn", T("burn 忘了减总量", "burn forgets supply")]], bug)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn" data-new="1">${T("换一串随机调用", "New random sequence")}</button></div>
    <div class="ti-st"></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("调用序列（handler 生成）", "Call sequence (made by the handler)")}</div><div class="ti-seq"></div></div>
      <div class="demo-block"><div class="demo-label">${T("这一步之后的状态", "State after this call")}</div><div class="ti-state"></div></div>
    </div>
    <p class="demo-tip">${T("看什么：handler 只做“合法”的调用（金额不超过余额），幽灵变量记下它铸了多少、烧了多少。每一步之后检查两条规则；换一种漏洞，破掉的是不同的那条。", "What to notice: the handler only makes valid calls (amounts within balances) and its ghost variables record how much it minted and burned. Two rules are checked after every call; each bug breaks a different one.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function simulate() {
    const R = E.rng(seed * 31 + 7);
    const bal = { Remi: 1000, Sam: 0, Mallory: 0 };
    let supply = 1000, minted = 0, burned = 0;
    const rows = [];
    for (let i = 0; i < 12; i++) {
      const holders = A.map((x) => x[0]).filter((a) => bal[a] > 0);   // a good handler picks senders that hold something
      const r = R(), who = holders.length ? holders[Math.floor(R() * holders.length)] : "Remi", to = A[Math.floor(R() * 3)][0];
      let call;
      if (r < 0.62) {                                     // transfer, amount bounded to the sender's balance
        const amt = Math.floor(R() * (bal[who] + 1));
        if (bug === "self") { const fb = bal[who], tb = bal[to]; bal[who] = fb - amt; bal[to] = tb + amt; }
        else { bal[who] -= amt; bal[to] += amt; }
        call = { txt: `transfer(${nm(who)} → ${nm(to)}, ${amt})`, self: who === to && amt > 0 };
      } else if (r < 0.82) {                              // mint by the owner
        const amt = 1 + Math.floor(R() * 200);
        bal[to] += amt; supply += amt; minted += amt;
        call = { txt: `mint(${nm(to)}, ${amt})` };
      } else {                                            // burn from a holder, bounded to the balance
        const amt = Math.floor(R() * (bal[who] + 1));
        bal[who] -= amt; if (bug !== "burn") supply -= amt; burned += amt;
        call = { txt: `burn(${nm(who)}, ${amt})` };
      }
      const sum = bal.Remi + bal.Sam + bal.Mallory;
      rows.push({ ...call, bal: { ...bal }, supply, minted, burned, sum, i1: sum === supply, i2: supply === 1000 + minted - burned });
    }
    return rows;
  }
  function render() {
    const rows = simulate();
    const firstBad = rows.findIndex((r) => !r.i1 || !r.i2);
    $(".ti-st").innerHTML = stepper("ti-stp", rows.length, lang);
    bindStepper(root, "ti-stp", rows.length, (k) => {
      $(".ti-seq").innerHTML = `<table><tbody>${rows.map((r, i) => `<tr${i === k ? ' class="hl"' : ""}><td>${i + 1}</td><td style="text-align:left"><code>${esc(r.txt)}</code></td><td>${i > k ? "" : r.i1 && r.i2 ? '<span class="tag ok">✓</span>' : '<span class="tag bad">✗</span>'}</td></tr>`).join("")}</tbody></table>`;
      const r = rows[k], max = Math.max(1, ...Object.values(r.bal), r.supply);
      $(".ti-state").innerHTML = meters(A.map(([a, n], j) => [n, r.bal[a], max, j === 0 ? 0 : j === 1 ? 3 : 2, `${r.bal[a]} HBR`]))
        + `<div class="kv"><span class="k">totalSupply</span><span class="v">${r.supply}</span>
          <span class="k">${T("幽灵变量", "ghosts")}</span><span class="v">minted = ${r.minted}, burned = ${r.burned}</span>
          <span class="k">${T("规则 1", "rule 1")}: Σ bal = totalSupply</span><span class="v">${r.sum} ${r.i1 ? "=" : "≠"} ${r.supply} ${r.i1 ? '<span class="tag ok">✓</span>' : '<span class="tag bad">✗</span>'}</span>
          <span class="k">${T("规则 2", "rule 2")}: totalSupply = 1000 + minted − burned</span><span class="v">${r.supply} ${r.i2 ? "=" : "≠"} ${1000 + r.minted - r.burned} ${r.i2 ? '<span class="tag ok">✓</span>' : '<span class="tag bad">✗</span>'}</span></div>`
        + (k === firstBad ? `<div class="demo-warn">${T("第一次违反就在这一步。模糊测试器会在这里停下，报告这串调用，再把它缩短。", "The first violation is this call. A fuzzer stops here, reports the sequence and then shrinks it.")}</div>` : "")
        + (firstBad < 0 && k === rows.length - 1 ? `<p class="demo-meta">${bug === "none" ? T("12 次调用，两条规则一直成立。", "Twelve calls, both rules held throughout.") : T("这串调用没有触发漏洞——换一串试试。", "This sequence did not trigger the bug — try another one.")}</p>` : "");
    });
  }
  render();
  onSeg(root, "ti-bug", (v) => { bug = v; render(); });
  root.querySelector("[data-new]").addEventListener("click", () => { seed++; render(); });
}
