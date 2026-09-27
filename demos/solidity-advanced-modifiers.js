// solidity-advanced-modifiers — step through a function guarded by two modifiers and watch the order in which the code runs.
// A modifier's code runs around the function body; “_;” marks where the body goes. Order of the modifiers matters.
// Simulated step list (no EVM); the gas notes use the real SSTORE prices of EIP-2200/2929/3529.
import { seg, onSeg, stepper, bindStepper, esc } from "./_viz.js";

const CODE = [
  "modifier onlyOwner() {",                               // 0
  "    _checkOwner();          // revert unless owner",     // 1
  "    _;",                                                 // 2
  "}",                                                      // 3
  "modifier nonReentrant() {",                              // 4
  "    _nonReentrantBefore();  // lock: 1 → 2",             // 5
  "    _;",                                                 // 6
  "    _nonReentrantAfter();   // unlock: 2 → 1",           // 7
  "}",                                                      // 8
  "function withdraw() external MODS {",                    // 9
  "    uint256 amount = address(this).balance;",            // 10
  "    (bool ok, ) = owner().call{value: amount}(\"\");",   // 11
  "    require(ok, TransferFailed());",                     // 12
  "}",                                                      // 13
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let order = "owner-first", caller = "remi";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("修饰器的执行顺序", "The order modifiers run in")}</div>
    <div class="demo-row"><span class="demo-label">${T("修饰器顺序", "Modifier order")}</span>
      ${seg("sam-o", [["owner-first", "onlyOwner nonReentrant"], ["lock-first", "nonReentrant onlyOwner"]], order)}</div>
    <div class="demo-row"><span class="demo-label">${T("调用者", "Caller")}</span>
      ${seg("sam-c", [["remi", T("雷米（owner）", "Remi (owner)")], ["mallory", T("马洛里", "Mallory")]], caller)}</div>
    <pre class="code" data-lang="solidity"><code class="sam-code"></code></pre>
    <div class="sam-st"></div>
    <div class="demo-block sam-note"></div>
    <p class="demo-tip">${T("试试：让马洛里调用，两种顺序各走一遍。把便宜的检查（onlyOwner）放在前面，失败的调用会在第一步就停下；把上锁放在前面，马洛里要先付一次约 5,000 Gas 的存储写入，然后整笔回滚——状态撤销了，Gas 却花掉了。", "Try it: let Mallory call, once with each order. With the cheap check (onlyOwner) first, a failing call stops at step one; with the lock first, Mallory pays a storage write of about 5,000 gas before everything reverts — the state is undone, the gas is not.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function steps() {
    const mal = caller === "mallory";
    const own = [{ line: 1, zh: "onlyOwner：检查 msg.sender 是不是 owner。", en: "onlyOwner: is msg.sender the owner?", lock: null },
      { line: 2, zh: "检查通过，走到 “_;”：继续执行下一个修饰器 / 函数体。", en: "Check passed, reach “_;”: continue with the next modifier / the body.", lock: null }];
    const ownFail = [{ line: 1, zh: "onlyOwner：马洛里不是 owner → revert OwnableUnauthorizedAccount(马洛里)。", en: "onlyOwner: Mallory is not the owner → revert OwnableUnauthorizedAccount(Mallory).", fail: true }];
    const lockIn = [{ line: 5, zh: "nonReentrant：锁状态从 1 写成 2（非零 → 非零，冷插槽：2,100 + 2,900 = 5,000 Gas）。", en: "nonReentrant: the lock goes 1 → 2 (non-zero → non-zero, cold slot: 2,100 + 2,900 = 5,000 gas).", lock: 2 },
      { line: 6, zh: "走到 “_;”：继续。", en: "Reach “_;”: continue.", lock: 2 }];
    const body = [{ line: 10, zh: "函数体：读合约余额（SELFBALANCE，5 Gas）。", en: "Body: read the contract's balance (SELFBALANCE, 5 gas).", lock: 2 },
      { line: 11, zh: "函数体：把 ETH 发给 owner。若对方在这里回调 withdraw，会撞上锁（状态 = 2）而回滚。", en: "Body: send the ETH to the owner. If the receiver called withdraw again here, it would hit the lock (status = 2) and revert.", lock: 2 },
      { line: 12, zh: "函数体：检查 call 的返回值。", en: "Body: check the call's return value.", lock: 2 }];
    const lockOut = [{ line: 7, zh: "函数体结束，回到修饰器 “_;” 之后：解锁 2 → 1（热插槽 100 Gas，并退还 2,800）。", en: "The body is done; back after “_;” in the modifier: unlock 2 → 1 (warm slot, 100 gas, 2,800 refunded).", lock: 1 }];
    const done = [{ line: 13, zh: "成功返回。", en: "Returns successfully.", lock: 1, ok: true }];
    if (order === "owner-first") return mal ? ownFail : [...own, ...lockIn, ...body, ...lockOut, ...done];
    const revertAll = [{ line: 1, zh: "onlyOwner：马洛里不是 owner → revert。整笔回滚：锁又回到 1，但写锁花掉的 Gas 不退。", en: "onlyOwner: Mallory is not the owner → revert. Everything rolls back: the lock is 1 again, but the gas spent writing it is gone.", fail: true, lock: 1 }];
    return mal ? [...lockIn.slice(0, 1), ...revertAll] : [...lockIn, ...own, ...body, ...lockOut, ...done];
  }

  function render() {
    const S = steps();
    $(".sam-st").innerHTML = stepper("sam-stp", S.length, lang);
    const mods = order === "owner-first" ? "onlyOwner nonReentrant" : "nonReentrant onlyOwner";
    bindStepper(root, "sam-stp", S.length, (i) => {
      const s = S[i];
      $(".sam-code").innerHTML = CODE.map((l, k) => { const t = esc(l.replace("MODS", mods)); return k === s.line ? `<span class="j-hl">${t}</span>` : t; }).join("\n");
      $(".sam-note").innerHTML = `<div class="kv"><span class="k">${T("第", "Step")} ${i + 1}/${S.length}</span><span class="v">${esc(en ? s.en : s.zh)}</span>
        <span class="k">${T("锁状态", "lock status")}</span><span class="v">${s.lock == null ? "1 (NOT_ENTERED)" : s.lock === 2 ? "2 (ENTERED)" : "1 (NOT_ENTERED)"}</span></div>
        ${s.fail ? `<div class="demo-warn">${T("回滚：这笔调用对状态的全部修改都被撤销。", "Revert: every state change of this call is undone.")}</div>` : ""}${s.ok ? `<span class="tag ok">${T("完成", "done")}</span>` : ""}`;
    });
  }
  render();
  onSeg(root, "sam-o", (v) => { order = v; render(); });
  onSeg(root, "sam-c", (v) => { caller = v; render(); });
}
