// smart-contracts-counter — a contract is code + storage at an address, and every node runs it the same way.
// Three simulated nodes each execute the real `counter` bytecode from _evm.js (increment() / count()) with the traced EVM;
// gas is the engine's exact execution gas plus the intrinsic gas of the transaction. Network and nodes are simulated.
import * as E from "./_eth.js";
import { PROGRAMS, runEVM, intrinsicGas, txGasUsed, toWord } from "./_evm.js";
import { stats, logLine } from "./_viz.js";

const MAX_FEE_GWEI = 0.012; // Remi's maxFeePerGas on Base (AUTHORING §0.2)
const ETH_USD = 2700;       // illustrative

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P = PROGRAMS.counter;
  // the practice counter Sam deploys in the accounts-state demo (Sam's nonce 1); Remi's nonces 0/1 belong to the story
  const ADDR = E.createAddress(E.cast("sam").address, 1);
  const calls = {
    inc: { label: T("发交易：increment()", "send tx: increment()"), data: "0x" + E.selector("increment()"), tx: true },
    get: { label: T("只读 eth_call：count()", "read with eth_call: count()"), data: "0x" + E.selector("count()"), tx: false },
    bad: { label: T("发交易：不存在的函数 0x12345678", "send tx: missing function 0x12345678"), data: "0x12345678", tx: true },
  };
  let slot0 = 0n, txs = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一个合约，三个节点：同样的代码，同样的答案", "One contract, three nodes: same code, same answer")}</div>
    <div class="kv">
      <span class="k">${T("合约地址", "Contract address")}</span><span class="v"><code>${E.short(ADDR, 6)}</code></span>
      <span class="k">${T("代码（字节码）", "Code (bytecode)")}</span><span class="v"><code>${E.short(P.code, 10)}</code> · ${(P.code.length - 2) / 2} ${T("字节", "bytes")}</span>
      <span class="k">${T("存储插槽 0（计数）", "Storage slot 0 (the count)")}</span><span class="v hl scc-slot"></span>
    </div>
    <div class="demo-btns">${Object.entries(calls).map(([k, c]) => `<button type="button" class="demo-btn" data-call="${k}">${c.label}</button>`).join("")}</div>
    <div class="scc-table"></div>
    <div class="scc-stats"></div>
    <div class="demo-log scc-log"></div>
    <p class="demo-meta">${T("节点和网络是模拟的；字节码、执行结果和 Gas 由教学 EVM 真实算出。“状态指纹”是存储的 keccak256（简化版的状态根）。", "Nodes and network are simulated; the bytecode, results and gas are computed for real by the teaching EVM. The “state fingerprint” is keccak256 of the storage (a simplified state root).")}</p>
    <p class="demo-tip">${T("试试：连点几次 increment()，看第一次和以后每次的 Gas 差多少；再点 count()——读数据不需要交易，也不花钱；最后调用一个不存在的函数：状态不变，但 Gas 照付。", "Try it: press increment() a few times and compare the gas of the first call with later ones; then press count() — reading needs no transaction and costs nothing; finally call a missing function: the state does not change, but the gas is still paid.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".scc-log");
  const show = () => { $(".scc-slot").textContent = `${slot0} (${E.short(toWord(slot0), 6)})`; };

  function run(k) {
    const c = calls[k];
    const nodes = ["A", "B", "C"].map((n) => {
      const r = runEVM({ code: P.code, address: ADDR, calldata: c.data, storage: { 0: slot0 } }, { trace: false });
      const after = BigInt(r.storage[toWord(0)] ?? 0);
      return { n, r, after, fp: E.keccakHex(E.unhex(toWord(after))) };
    });
    const agree = nodes.every((x) => x.fp === nodes[0].fp && x.r.gasUsed === nodes[0].r.gasUsed);
    $(".scc-table").innerHTML = `<table style="white-space:nowrap"><tr><th>${T("节点", "Node")}</th><th>${T("结果", "Result")}</th><th>${T("执行 Gas", "Execution gas")}</th><th>${T("插槽 0 之后", "Slot 0 after")}</th><th>${T("状态指纹", "State fingerprint")}</th></tr>${nodes.map((x) => `<tr><td>${T("节点 ", "node ")}${x.n}</td><td>${x.r.success ? (x.r.returnWord != null ? T("返回 ", "returns ") + x.r.returnWord : T("成功", "success")) : T("回滚", "reverted")}</td><td>${x.r.gasUsed.toLocaleString("en-US")}</td><td>${c.tx && x.r.success ? x.after : slot0}</td><td><code>${E.short(c.tx && x.r.success ? x.fp : E.keccakHex(E.unhex(toWord(slot0))), 4)}</code></td></tr>`).join("")}</table>`;
    const r0 = nodes[0].r;
    if (c.tx) {
      txs++;
      const ig = intrinsicGas({ to: ADDR, data: c.data });
      const g = txGasUsed({ intrinsic: ig, executionGas: r0.gasUsed }).gasUsed;
      const feeEth = g * MAX_FEE_GWEI * 1e-9;
      $(".scc-stats").innerHTML = stats([
        [T("固有 Gas", "Intrinsic gas"), ig.total.toLocaleString("en-US")],
        [T("执行 Gas", "Execution gas"), r0.gasUsed.toLocaleString("en-US")],
        [T("交易总 Gas", "Transaction gas"), g.toLocaleString("en-US"), "acc"],
        [T("按 0.012 gwei 的上限费用", "Fee at 0.012 gwei max"), `${feeEth.toExponential(2)} ETH ≈ $${(feeEth * ETH_USD).toFixed(4)}`],
        [T("三个节点一致？", "All 3 nodes agree?"), agree ? "✓" : "✗", agree ? "pos" : "neg"],
      ]);
      if (r0.success) slot0 = nodes[0].after;
      logLine(log, `#${txs} ${c.label}: ${r0.success ? T("成功", "success") : T("回滚——状态不变，Gas 照付", "reverted — state unchanged, gas still paid")} · ${g.toLocaleString("en-US")} gas`, r0.success ? "ok" : "bad");
    } else {
      $(".scc-stats").innerHTML = stats([
        [T("返回值", "Returned"), String(r0.returnWord), "acc"],
        [T("执行 Gas（节点自己算）", "Execution gas (node-local)"), r0.gasUsed.toLocaleString("en-US")],
        [T("交易与费用", "Transaction & fee"), T("无 · 0", "none · 0"), "pos"],
      ]);
      logLine(log, `${c.label} → ${r0.returnWord} · ${T("不上链，不收费", "off-chain read, no fee")}`);
    }
    show();
  }
  root.querySelectorAll("[data-call]").forEach((b) => b.addEventListener("click", () => run(b.dataset.call)));
  show();
  run("get");
}
