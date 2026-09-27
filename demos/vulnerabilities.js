// vulnerabilities — reentrancy lab: HarborVault v0 (pays first) vs v1 (checks-effects-interactions), with and without a
// reentrancy guard, withdrawn by Sam (a plain account) or by Mallory's contract whose receive() calls withdraw() again.
// A plain-JS model of the call stack (simulated, no network); the Solidity it models is shown next to the result.
import { stats, seg, onSeg, slider, bindSliders, mathLine, meters, logLine, esc } from "./_viz.js";

const PLAYERS = 10;               // ETH of other players' entry fees in the vault (Sam 4 + others 6)
const G_CAP = 16777216, G_LEVEL = 30000; // per-tx gas cap (EIP-7825) and illustrative gas per nested level
function maxDepth() { let g = G_CAP, k = 0; while (g >= G_LEVEL) { g -= Math.floor(g / 64); k++; } return k; } // EIP-150 63/64 rule

const CODE = {
  v0: `function withdraw() external {
    uint256 amount = balanceOf[msg.sender];
    if (amount == 0) revert NothingToWithdraw();
    (bool ok, ) = msg.sender.call{value: amount}("");
    if (!ok) revert TransferFailed();
    balanceOf[msg.sender] = 0;      // effect AFTER the call
}`,
  v1: `function withdraw() external {
    uint256 amount = balanceOf[msg.sender];
    if (amount == 0) revert NothingToWithdraw();
    balanceOf[msg.sender] = 0;      // effect BEFORE the call
    (bool ok, ) = msg.sender.call{value: amount}("");
    if (!ok) revert TransferFailed();
}`,
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let order = "v0", guard = "off", who = "mallory";
  const K = maxDepth();
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("重入实验室：HarborVault 与马洛里的回调合约", "Reentrancy lab: HarborVault vs Mallory's callback contract")}</div>
    <p class="demo-meta">${T("纯 JS 模型，模拟调用栈，无网络。金库里另有其他玩家的 10 ETH 报名费。", "Plain-JS model of the call stack, simulated, no network. The vault also holds 10 ETH of other players' entry fees.")}</p>
    <div class="demo-row"><span class="demo-label">${T("代码顺序", "Code order")}</span>${seg("vl-order", [["v0", T("v0：先付钱后记账", "v0: pay, then record")], ["v1", T("v1：先记账后付钱（CEI）", "v1: record, then pay (CEI)")]], order)}</div>
    <div class="demo-row"><span class="demo-label">${T("重入锁", "Reentrancy guard")}</span>${seg("vl-guard", [["off", T("无", "off")], ["on", "nonReentrant"]], guard)}</div>
    <div class="demo-row"><span class="demo-label">${T("谁来取款", "Who withdraws")}</span>${seg("vl-who", [["mallory", T("马洛里的合约（receive 会回调）", "Mallory's contract (receive calls back)")], ["sam", T("萨姆（普通账户）", "Sam (plain account)")]], who)}</div>
    ${slider("vl-d", T("马洛里的存款 d（ETH）", "Mallory's deposit d (ETH)"), 0.5, 5, 0.5, 1)}
    <div class="demo-grid">
      <div><div class="demo-label">${T("被执行的 Solidity", "The Solidity being run")}</div><pre class="code vl-code"><code></code></pre></div>
      <div><div class="vl-stats"></div><div class="vl-meters"></div></div>
    </div>
    <div class="vl-math"></div>
    <div class="demo-label">${T("调用栈日志", "Call-stack log")}</div>
    <div class="demo-log vl-log"></div>
    <p class="demo-tip">${T("试试：v0 + 无锁 + 马洛里 → 金库被掏空；只切到 v1，或只打开锁，马洛里都只能拿回自己的 d。再把 d 调大：掏空的层数变少，但只要 ⌊V/d⌋ ≥ 2，其他玩家的钱就会流失。", "Try it: v0 + no guard + Mallory → the vault is emptied. Switch only to v1, or only turn the guard on, and Mallory gets back just their own d. Raise d: fewer levels, but as long as ⌊V/d⌋ ≥ 2 other players' money leaks.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let d = 1;
  const f2 = (x) => (Math.round(x * 100) / 100).toString();

  function run() {
    const log = $(".vl-log"); log.innerHTML = "";
    const bal = { sam: 4, others: 6, mallory: d };
    let vault = PLAYERS + d, locked = false, received = 0;
    const V0 = vault, caller = who;
    const L = (depth, html, cls) => logLine(log, `${"&nbsp;&nbsp;".repeat(depth - 1)}<b>${T("第", "depth ")}${depth}${T(" 层", "")}</b> · ${html}`, cls, 80);
    // one call to withdraw(); returns {ok, err}. Mallory's receive() re-enters inside a try/catch and stops when a re-entry fails.
    function withdraw(depth) {
      if (guard === "on" && locked) { L(depth, T("nonReentrant：锁已被占用 → 回滚 ReentrancyGuardReentrantCall()", "nonReentrant: lock already held → revert ReentrancyGuardReentrantCall()"), "bad"); return { ok: false }; }
      if (guard === "on") locked = true;
      const amount = bal[caller];
      if (amount === 0) { L(depth, T("检查：余额 0 → 回滚 NothingToWithdraw()", "check: balance 0 → revert NothingToWithdraw()"), "bad"); locked = false; return { ok: false }; }
      L(depth, T(`检查：balanceOf = ${f2(amount)} ETH ✓`, `check: balanceOf = ${f2(amount)} ETH ✓`));
      if (order === "v1") { bal[caller] = 0; L(depth, T("生效：balanceOf ← 0（在调用之前）", "effect: balanceOf ← 0 (before the call)"), "ok"); }
      if (vault < amount) { L(depth, T("金库 ETH 不足 → 调用失败 → 回滚 TransferFailed()", "vault lacks the ETH → call fails → revert TransferFailed()"), "bad"); locked = false; return { ok: false }; }
      vault -= amount; received += amount;
      L(depth, T(`交互：转出 ${f2(amount)} ETH → 金库剩 ${f2(vault)} ETH`, `interaction: send ${f2(amount)} ETH → vault now ${f2(vault)} ETH`), order === "v0" ? "warn" : "");
      if (caller === "mallory") {
        if (vault >= amount && depth < K) {
          logLine(log, `${"&nbsp;&nbsp;".repeat(depth)}${T("马洛里的 receive()：try vault.withdraw()", "Mallory's receive(): try vault.withdraw()")}`, "", 80);
          const r = withdraw(depth + 1);
          if (!r.ok) logLine(log, `${"&nbsp;&nbsp;".repeat(depth)}${T("receive()：重入失败，接受已收到的钱并返回", "receive(): re-entry failed, keeps what it got and returns")}`, "", 80);
        } else logLine(log, `${"&nbsp;&nbsp;".repeat(depth)}${T("马洛里的 receive()：金库已付不出下一笔，停止", "Mallory's receive(): vault cannot pay another d, stops")}`, "", 80);
      }
      if (order === "v0") { bal[caller] = 0; L(depth, T("生效：balanceOf ← 0（太晚了）", "effect: balanceOf ← 0 (too late)"), order === "v0" ? "warn" : ""); }
      if (guard === "on") locked = false;
      return { ok: true };
    }
    logLine(log, T(`<b>${caller === "mallory" ? "马洛里的合约" : "萨姆"}</b> 调用 withdraw()；金库持有 ${f2(V0)} ETH`, `<b>${caller === "mallory" ? "Mallory's contract" : "Sam"}</b> calls withdraw(); the vault holds ${f2(V0)} ETH`));
    withdraw(1);
    const owed = bal.sam + bal.others + bal.mallory;
    const solvent = vault + 1e-9 >= owed;
    const own = caller === "mallory" ? d : 4, profit = received - own;
    logLine(log, solvent ? T(`不变量成立：金库 ${f2(vault)} ETH ≥ 账上余额合计 ${f2(owed)} ETH`, `invariant holds: vault ${f2(vault)} ETH ≥ recorded balances ${f2(owed)} ETH`)
      : T(`不变量被破坏：金库 ${f2(vault)} ETH < 账上余额合计 ${f2(owed)} ETH——其他玩家取不回钱了`, `invariant broken: vault ${f2(vault)} ETH < recorded balances ${f2(owed)} ETH — other players cannot be paid`), solvent ? "ok" : "bad");
    $(".vl-stats").innerHTML = stats([
      [T("金库（前 → 后）", "Vault (before → after)"), `${f2(V0)} → ${f2(vault)} ETH`, vault < owed ? "neg" : ""],
      [T("取款人收到", "Withdrawer received"), `${f2(received)} ETH`, "acc"],
      [T("超出自有存款", "Beyond own deposit"), `${f2(profit)} ETH`, profit > 0 ? "neg" : "pos"],
    ]);
    $(".vl-meters").innerHTML = meters([
      [T("金库 ETH", "Vault ETH"), vault, V0, 0, `${f2(vault)} ETH`],
      [T("账上欠玩家", "Owed to players"), owed, V0, vault < owed ? 2 : 3, `${f2(owed)} ETH`],
    ]);
    const levels = Math.min(K, Math.floor(V0 / d));
    $(".vl-math").innerHTML = order === "v0" && guard === "off" && caller === "mallory"
      ? mathLine(String.raw`D = d \times \min\!\left(k, \left\lfloor \tfrac{V}{d} \right\rfloor\right) = ${f2(d)} \times \min\!\left(${K}, \left\lfloor \tfrac{${f2(V0)}}{${f2(d)}} \right\rfloor\right) = ${f2(d)} \times ${levels} = ${f2(d * levels)}\ \text{ETH}`)
      : mathLine(String.raw`D = ${f2(received)}\ \text{ETH} \quad (${T(String.raw`\text{只拿回自己的存款}`, String.raw`\text{only the caller's own deposit}`)})`);
    $(".vl-code code").innerHTML = esc((guard === "on" ? CODE[order].replace("external {", "external nonReentrant {") : CODE[order]));
  }
  onSeg(root, "vl-order", (v) => { order = v; run(); });
  onSeg(root, "vl-guard", (v) => { guard = v; run(); });
  onSeg(root, "vl-who", (v) => { who = v; run(); });
  bindSliders(root, { "vl-d": (v) => (+v).toFixed(1) + " ETH" }, (v) => { d = v["vl-d"]; run(); });
}
