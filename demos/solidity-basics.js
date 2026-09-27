// solidity-basics — HarborPass v1 exactly as printed in the lesson, compiled by solc 0.8.37 (optimizer on, 200 runs, EVM osaka)
// and executed by the course's teaching EVM (demos/_evm.js). Deploy runs the real constructor; every call is real bytecode with
// real calldata, real storage slots, real revert data and exact gas. Only the chain around it is simulated (no network).
import * as E from "./_eth.js";
import { runEVM, intrinsicGas, txGasUsed, REMI, SAM, MALLORY } from "./_evm.js";
import { hexFields, stats, seg, onSeg, esc, logLine } from "./_viz.js";

// initcode of HarborPass v1 (filled from the compiler output by the authoring script; do not edit by hand)
const INIT = "0x60c0604052601360809081527f486172626f72204561726c79204163636573730000000000000000000000000060a0525f9061003b908261011d565b50662386f26fc10000600255348015610052575f5ffd5b50600180546001600160a01b031916331790556100724262278d006101db565b600355610200565b634e487b7160e01b5f52604160045260245ffd5b600181811c908216806100a257607f821691505b6020821081036100c057634e487b7160e01b5f52602260045260245ffd5b50919050565b601f821115610118578282111561011857805f5260205f20601f840160051c60208510156100f157505f5b90810190601f840160051c035f5b81811015610114575f838201556001016100ff565b5050505b505050565b81516001600160401b038111156101365761013661007a565b61014a81610144845461008e565b846100c6565b6020601f82116001811461017c575f83156101655750848201515b5f19600385901b1c1916600184901b1784556101d4565b5f84815260208120601f198516915b828110156101ab578785015182556020948501946001909201910161018b565b50848210156101c857868401515f19600387901b60f8161c191681555b505060018360011b0184555b5050505050565b808201808211156101fa57634e487b7160e01b5f52601160045260245ffd5b92915050565b6105878061020d5f395ff3fe608060405260043610610084575f3560e01c80635533f19a116100575780635533f19a146101195780638da5cb5b1461012e578063937cde201461014d578063a035b1fe1461018b578063a6f2ae3a146101a0575f5ffd5b806302c7e7af1461008857806306fdde03146100ab5780632a11ced0146100cc5780633ccfd60b14610103575b5f5ffd5b348015610093575f5ffd5b506004545b6040519081526020015b60405180910390f35b3480156100b6575f5ffd5b506100bf6101a8565b6040516100a291906104a0565b3480156100d7575f5ffd5b506100eb6100e63660046104d5565b610233565b6040516001600160a01b0390911681526020016100a2565b34801561010e575f5ffd5b5061011761025b565b005b348015610124575f5ffd5b5061009860035481565b348015610139575f5ffd5b506001546100eb906001600160a01b031681565b348015610158575f5ffd5b5061017b6101673660046104ec565b60056020525f908152604090205460ff1681565b60405190151581526020016100a2565b348015610196575f5ffd5b5061009860025481565b610117610337565b5f80546101b490610519565b80601f01602080910402602001604051908101604052809291908181526020018280546101e090610519565b801561022b5780601f106102025761010080835404028352916020019161022b565b820191905f5260205f20905b81548152906001019060200180831161020e57829003601f168201915b505050505081565b60048181548110610242575f80fd5b5f918252602090912001546001600160a01b0316905081565b6001546001600160a01b031633146102a65760405162461bcd60e51b81526020600482015260096024820152683737ba1037bbb732b960b91b60448201526064015b60405180910390fd5b6001546040515f916001600160a01b03169047908381818185875af1925050503d805f81146102f0576040519150601f19603f3d011682016040523d82523d5f602084013e6102f5565b606091505b50509050806103345760405162461bcd60e51b815260206004820152600b60248201526a1cd95b990819985a5b195960aa1b604482015260640161029d565b50565b60035442106103745760405162461bcd60e51b815260206004820152600960248201526839b0b6329037bb32b960b91b604482015260640161029d565b60025434146103b35760405162461bcd60e51b815260206004820152600b60248201526a77726f6e6720707269636560a81b604482015260640161029d565b335f9081526005602052604090205460ff16156104075760405162461bcd60e51b8152602060048201526012602482015271616c7265616479206861732061207061737360701b604482015260640161029d565b335f81815260056020526040808220805460ff19166001908117909155600480549182018155928390527f8a35acfbc15ff81a39ae7d344fd709f28e8600b4aa8c65c6b64bfe7fe36bd19b0180546001600160a01b03191684179055905490517f187b6c6660dc980c1c6fecd27fe97a45cfb3d7ad4237c059980d67839f9e6634916104969190815260200190565b60405180910390a2565b602081525f82518060208401528060208501604085015e5f604082850101526040601f19601f83011684010191505092915050565b5f602082840312156104e5575f5ffd5b5035919050565b5f602082840312156104fc575f5ffd5b81356001600160a01b0381168114610512575f5ffd5b9392505050565b600181811c9082168061052d57607f821691505b60208210810361054b57634e487b7160e01b5f52602260045260245ffd5b5091905056fea264697066735822122093a7429730e77589bcd0ce1def31b3561dd8c6b11a8a7f040e60c4f71e52de7c64736f6c63430008250033" /*@@pass1.sol:HarborPass:initcode@@*/;
// "kind|signature|mutability|outputs;…" for every function, event and error in the compiler's ABI
const ABI = "e|PassBought(address,uint256)||;f|buy()|payable|;f|hasPass(address)|view|bool;f|holders(uint256)|view|address;f|name()|view|string;f|owner()|view|address;f|price()|view|uint256;f|saleEnds()|view|uint256;f|sold()|view|uint256;f|withdraw()|nonpayable|" /*@@pass1.sol:HarborPass:abi@@*/;
const T0 = 1790000000n;            // deployment time: 2026-09-21 14:13:20 UTC (fixed so the demo is reproducible)
const DAY = 86400n;
const START = 10n ** 18n;          // every teaching account starts with 1 ETH in this simulation

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const abi = ABI.split(";").map((row) => { const [k, sig, mut, out] = row.split("|"); return { k, sig, mut, out: out ? out.split(",") : [] }; });
  const fns = abi.filter((a) => a.k === "f");
  const who = { remi: { a: REMI, name: T("雷米（owner）", "Remi (owner)") }, sam: { a: SAM, name: T("萨姆", "Sam") }, mallory: { a: MALLORY, name: T("马洛里", "Mallory") } };
  let caller = "sam", value = 10n ** 16n, day = 1n, st = null;

  const eth = (w) => E.formatEther(w) + " ETH";
  const nameOf = (a) => (a.toLowerCase() === REMI.toLowerCase() ? T("雷米", "Remi") : a.toLowerCase() === SAM.toLowerCase() ? T("萨姆", "Sam") : a.toLowerCase() === MALLORY.toLowerCase() ? T("马洛里", "Mallory") : E.short(a, 4));

  function deploy() {
    const r = runEVM({ code: INIT, caller: REMI, timestamp: T0 }, { trace: false });
    const runtime = r.returnData, ig = intrinsicGas({ to: null, data: INIT });
    const deposit = 200 * ((runtime.length - 2) / 2);
    st = { code: runtime, storage: r.storage, bal: { [REMI]: START, [SAM]: START, [MALLORY]: START }, balC: 0n, holders: [], passes: new Set(),
      deploy: { exec: r.gasUsed, intrinsic: ig.total, deposit, total: ig.total + r.gasUsed + deposit, initBytes: (INIT.length - 2) / 2, runBytes: (runtime.length - 2) / 2 } };
  }

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HarborPass v1：真正的字节码，在浏览器里的 EVM 上运行", "HarborPass v1: the real bytecode, running in an EVM in your browser")}</div>
    <div class="sb-deploy"></div>
    <div class="demo-row"><span class="demo-label">${T("谁来调用（msg.sender）", "Who calls (msg.sender)")}</span>
      ${seg("sb-who", [["remi", T("雷米", "Remi")], ["sam", T("萨姆", "Sam")], ["mallory", T("马洛里", "Mallory")]], caller)}</div>
    <div class="demo-row"><span class="demo-label">${T("附带的 ETH（msg.value）", "ETH sent along (msg.value)")}</span>
      ${seg("sb-val", [["0", "0"], ["1000000000000000", "0.001"], ["10000000000000000", "0.01"], ["20000000000000000", "0.02"]], String(value))}</div>
    <div class="demo-row"><span class="demo-label">${T("区块时间（block.timestamp）", "Block time (block.timestamp)")}</span>
      ${seg("sb-day", [["1", T("开售第 1 天", "sale day 1")], ["31", T("第 31 天（已截止）", "day 31 (closed)")]], "1")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on" data-call="buy()">buy()</button>
      <button type="button" class="demo-btn" data-call="sold()">sold()</button>
      <button type="button" class="demo-btn" data-call="holders(uint256)">holders(0)</button>
      <button type="button" class="demo-btn" data-call="hasPass(address)">hasPass(${T("调用者", "caller")})</button>
      <button type="button" class="demo-btn" data-call="price()">price()</button>
      <button type="button" class="demo-btn" data-call="name()">name()</button>
      <button type="button" class="demo-btn" data-call="withdraw()">withdraw()</button>
      <button type="button" class="demo-btn" data-reset="1">${T("重新部署", "Redeploy")}</button>
    </div>
    <div class="demo-block sb-last"></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("合约存储（插槽 → 值）", "Contract storage (slot → value)")}</div><div class="sb-state"></div></div>
      <div class="demo-block"><div class="demo-label">${T("ABI：函数 → 选择器", "ABI: function → selector")}</div><div class="sb-abi"></div></div>
    </div>
    <div class="demo-log sb-log"></div>
    <p class="demo-tip">${T("试试：萨姆带 0.01 ETH 调 buy()，再调一次（重复购买被拒）；马洛里只带 0.001 ETH（价格不对）；再让马洛里调 withdraw()（不是 owner）。注意失败的调用什么状态都没改，但仍然花了 Gas；带着 ETH 调 sold() 这种非 payable 函数也会被拒。", "Try it: Sam calls buy() with 0.01 ETH, then again (a second pass is refused); Mallory sends only 0.001 ETH (wrong price); then Mallory calls withdraw() (not the owner). Failed calls change no state but still burn gas — and sending ETH to a non-payable function like sold() is refused too.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function renderDeploy() {
    const d = st.deploy;
    $(".sb-deploy").innerHTML = stats([
      [T("部署者 / owner", "Deployer / owner"), T("雷米", "Remi"), "acc"],
      [T("初始化代码 → 运行时代码", "Init code → runtime code"), `${E.fmtNum(d.initBytes)} B → ${E.fmtNum(d.runBytes)} B`],
      [T("部署 Gas（固有 + 构造函数 + 200/字节）", "Deploy gas (intrinsic + constructor + 200/byte)"), E.fmtNum(d.total)],
    ]);
  }
  function renderAbi() {
    const rows = fns.map((f) => `<tr><td><code>${esc(f.sig)}</code></td><td><code>0x${E.selector(f.sig)}</code></td><td>${f.mut === "payable" ? `<span class="tag hl">payable</span>` : f.mut === "view" ? "view" : f.mut === "nonpayable" ? T("普通", "non-payable") : esc(f.mut)}</td></tr>`).join("");
    const ev = abi.filter((a) => a.k === "e").map((a) => `<div class="demo-meta">event <code>${esc(a.sig)}</code> · topic0 <code>${E.short(E.eventTopic(a.sig), 6)}</code></div>`).join("");
    $(".sb-abi").innerHTML = `<table><thead><tr><th>${T("函数", "function")}</th><th>${T("选择器", "selector")}</th><th>${T("类型", "kind")}</th></tr></thead><tbody>${rows}</tbody></table>${ev}`;
  }
  const slotLabel = (k) => {
    const n = BigInt(k);
    if (n === 0n) return T("0 · name", "0 · name");
    if (n === 1n) return "1 · owner";
    if (n === 2n) return "2 · price";
    if (n === 3n) return "3 · saleEnds";
    if (n === 4n) return T("4 · holders.length", "4 · holders.length");
    for (let i = 0; i < st.holders.length; i++) if (k === E.arrayElementSlot(4, i)) return `holders[${i}]`;
    for (const a of [REMI, SAM, MALLORY]) if (k === E.mappingSlot(a, 5)) return `hasPass[${nameOf(a)}]`;
    return E.short(k, 4);
  };
  const slotValue = (k, v) => {
    const n = BigInt(v), s = BigInt(k);
    if (slotLabel(k).startsWith("hasPass")) return n ? "1 = true" : "0 = false";
    if (s === 0n) return `"${E.fromUtf8(E.unhex(v.slice(2, 2 + Number(n & 0xffn))))}"`;
    if (s === 1n || (s > 4n && n < (1n << 160n) && n > 1n)) return nameOf("0x" + n.toString(16).padStart(40, "0"));
    if (s === 2n) return `${n} wei = ${eth(n)}`;
    if (s === 3n) return `${n} (${new Date(Number(n) * 1000).toISOString().slice(0, 10)})`;
    return n.toString();
  };
  function renderState() {
    const rows = Object.entries(st.storage).map(([k, v]) => `<span class="k">${esc(slotLabel(k))}</span><span class="v">${esc(slotValue(k, v))}</span>`).join("");
    const bals = [REMI, SAM, MALLORY].map((a) => `<span class="k">${nameOf(a)}</span><span class="v">${eth(st.bal[a])}</span>`).join("");
    $(".sb-state").innerHTML = `<div class="kv">${rows}</div><div class="demo-label" style="margin-top:10px">${T("ETH 余额", "ETH balances")}</div>
      <div class="kv"><span class="k">HarborPass</span><span class="v hl">${eth(st.balC)}</span>${bals}</div>
      <p class="demo-meta">${T("为简单起见，余额里没有扣除 Gas 费。", "For simplicity, gas fees are not deducted from balances.")}</p>`;
  }

  function call(sig) {
    const me = who[caller].a;
    const args = sig === "holders(uint256)" ? [0n] : sig === "hasPass(address)" ? [me] : [];
    const data = E.encodeCall(sig, args);
    const t = T0 + (day === 1n ? 100n : 30n * DAY + 100n);
    if (st.bal[me] < value) { logLine($(".sb-log"), T("余额不足以附带这么多 ETH。", "Not enough ETH for that value."), "warn"); return; }
    const r = runEVM({ code: st.code, calldata: data, caller: me, callvalue: value, storage: st.storage, timestamp: t,
      balances: { [E.createAddress(REMI, 0)]: st.balC, [REMI]: st.bal[REMI], [SAM]: st.bal[SAM], [MALLORY]: st.bal[MALLORY] } }, { trace: false });
    const ig = intrinsicGas({ to: E.createAddress(REMI, 0), data });
    const txg = txGasUsed({ intrinsic: ig, executionGas: r.gasUsed, refund: r.refund }).gasUsed;
    if (r.success) {
      st.storage = r.storage;
      const acc = (a) => r.accounts[E.toChecksumAddress(a)]?.balance;
      st.balC = acc(E.createAddress(REMI, 0)) ?? 0n;
      for (const a of [REMI, SAM, MALLORY]) { const b = acc(a); if (b !== undefined) st.bal[a] = b; }
      if (sig === "buy()") st.holders.push(me);
    }
    const f = fns.find((x) => x.sig === sig);
    let result = "";
    if (r.success && f.out.length) {
      const [v] = E.abiDecode(f.out, r.returnData);
      const shown = f.out[0] === "address" ? `${E.toChecksumAddress(v)} (${nameOf(v)})` : f.out[0] === "uint256" && sig === "price()" ? `${v} wei = ${eth(v)}` : String(v);
      result = `<div class="kv"><span class="k">${T("返回值", "returns")} (${f.out.join(",")})</span><span class="v hl">${esc(shown)}</span></div>`;
    }
    let why = "";
    if (!r.success) {
      const raw = r.returnData;
      if (r.revert && r.revert.kind === "Error") why = `${T("回滚原因", "revert reason")}: <b>"${esc(r.revert.message)}"</b> · Error(string) · ${(raw.length - 2) / 2} ${T("字节", "bytes")}` + hexFields([{ hex: raw.slice(2, 10), label: "Error(string) 0x08c379a0", cls: 2 }, { hex: raw.slice(10, 74), label: T("偏移 0x20", "offset 0x20"), cls: 5 }, { hex: raw.slice(74, 138), label: T("长度", "length"), cls: 4 }, { hex: raw.slice(138), label: T("文字（补零到 32 字节）", "text (padded to 32 bytes)"), cls: 0 }], { wrap: 70 });
      else why = T("空的回滚数据：编译器自动插入的检查（比如非 payable 函数收到了 ETH）失败了。", "Empty revert data: a check the compiler inserts by itself failed (for example, ETH sent to a non-payable function).");
    }
    const logs = r.logs.map((l) => `<div class="demo-meta">${T("事件", "event")} PassBought(buyer = <b>${nameOf("0x" + l.topics[1].slice(26))}</b>, number = <b>${BigInt(l.data)}</b>) · topics ${l.topics.length}</div>`).join("");
    $(".sb-last").innerHTML = `<div class="demo-label">${T("最近一次调用", "Last call")}: <code>${esc(sig.replace("(uint256)", "(0)").replace("(address)", "(" + nameOf(me) + ")"))}</code> ${T("来自", "from")} ${who[caller].name}${value ? ` · ${T("附带", "with")} ${eth(value)}` : ""}</div>
      ${hexFields([{ hex: data.slice(2, 10), label: T("函数选择器", "function selector"), cls: 0 }, ...(data.length > 10 ? [{ hex: data.slice(10), label: T("参数（32 字节）", "argument (32 bytes)"), cls: 1 }] : [])], { wrap: 70 })}
      <div class="kv"><span class="k">${T("结果", "outcome")}</span><span class="v">${r.success ? `<span class="tag ok">${T("成功", "success")}</span>` : `<span class="tag bad">${T("已回滚：状态全部撤销", "reverted: all state changes undone")}</span>`}</span>
      <span class="k">${T("执行 Gas", "execution gas")}</span><span class="v">${E.fmtNum(r.gasUsed)}</span>
      <span class="k">${T("整笔交易 Gas", "whole-transaction gas")}</span><span class="v hl">${E.fmtNum(txg)} = 21,000 + ${E.fmtNum(ig.calldata)} (calldata) + ${E.fmtNum(r.gasUsed)}</span></div>
      ${result}${why ? `<div class="demo-warn">${why}</div>` : ""}${logs}`;
    logLine($(".sb-log"), `${who[caller].name} → <code>${esc(sig)}</code>${value ? " + " + eth(value) : ""}: ${r.success ? T("成功", "ok") : T("回滚", "reverted") + (r.revertReason ? ` ("${esc(r.revertReason)}")` : "")} · ${E.fmtNum(txg)} gas`, r.success ? "ok" : "bad");
    renderState();
  }

  deploy(); renderDeploy(); renderAbi(); renderState();
  $(".sb-last").innerHTML = `<p class="demo-meta">${T("合约已部署（构造函数把 owner 设为雷米，saleEnds 设为 30 天后）。选一个调用者，点一个函数。", "Deployed: the constructor set owner = Remi and saleEnds = 30 days later. Pick a caller and press a function.")}</p>`;
  onSeg(root, "sb-who", (v) => { caller = v; });
  onSeg(root, "sb-val", (v) => { value = BigInt(v); });
  onSeg(root, "sb-day", (v) => { day = BigInt(v); });
  root.querySelector(".demo-btns").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.reset) { deploy(); renderDeploy(); renderState(); $(".sb-log").innerHTML = ""; $(".sb-last").innerHTML = `<p class="demo-meta">${T("已重新部署。", "Redeployed.")}</p>`; return; }
    call(b.dataset.call);
  });
}
