// deploy-upgrade-proxy — a proxy that really DELEGATECALLs its logic contract in the teaching EVM (_evm.runEVM).
// Compare a naive proxy (admin in slot 0, implementation pointer in slot 1) with an EIP-1967 proxy (pointer at
// keccak256("eip1967.proxy.implementation") − 1), then upgrade the logic append-only or with an inserted variable.
import * as E from "./_eth.js";
import { runEVM, assemble, toWord } from "./_evm.js";
import { seg, onSeg, logLine, esc } from "./_viz.js";

const SEL = { setPrice: "91b7f5ed", price: "a035b1fe", owner: "8da5cb5b", paused: "5c975abb", discountBps: "6c1f5633" };
// Logic contracts, hand-assembled. Layout V1: owner = slot 0, price = slot 1.
function logic({ priceSlot, extra }) {
  return assemble(`PUSH0 CALLDATALOAD PUSH1 0xe0 SHR
DUP1 PUSH4 0x${SEL.setPrice} EQ PUSH @set JUMPI
DUP1 PUSH4 0x${SEL.price} EQ PUSH @get JUMPI
DUP1 PUSH4 0x${SEL.owner} EQ PUSH @own JUMPI
${extra ? `DUP1 PUSH4 0x${SEL[extra.name]} EQ PUSH @ext JUMPI` : ""}
PUSH0 PUSH0 REVERT
set: JUMPDEST
PUSH0 SLOAD CALLER EQ PUSH @ok JUMPI
PUSH0 PUSH0 REVERT
ok: JUMPDEST
PUSH1 4 CALLDATALOAD PUSH1 ${priceSlot} SSTORE STOP
get: JUMPDEST
PUSH1 ${priceSlot} SLOAD PUSH0 MSTORE PUSH1 32 PUSH0 RETURN
own: JUMPDEST
PUSH0 SLOAD PUSH0 MSTORE PUSH1 32 PUSH0 RETURN
${extra ? `ext: JUMPDEST
PUSH1 ${extra.slot} SLOAD PUSH0 MSTORE PUSH1 32 PUSH0 RETURN` : ""}`);
}
// Proxy: copy calldata, DELEGATECALL the address stored in `slot`, bubble up the result.
function proxy(slot) {
  return assemble(`CALLDATASIZE PUSH0 PUSH0 CALLDATACOPY
PUSH0 PUSH0 CALLDATASIZE PUSH0
PUSH32 ${slot} SLOAD
GAS DELEGATECALL
RETURNDATASIZE PUSH0 PUSH0 RETURNDATACOPY
PUSH @ok JUMPI
RETURNDATASIZE PUSH0 REVERT
ok: JUMPDEST
RETURNDATASIZE PUSH0 RETURN`);
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi").address, mal = E.cast("mallory").address, dep = E.cast("harbor-deployer").address;
  const V1 = E.createAddress(dep, 1), V2 = E.createAddress(dep, 2), V2B = E.createAddress(dep, 3), PROXY = E.createAddress(dep, 4);
  const LOGIC = {
    [V1]: { code: logic({ priceSlot: 1 }), name: "V1", layout: { 0: "owner", 1: "price" } },
    [V2]: { code: logic({ priceSlot: 1, extra: { name: "paused", slot: 2 } }), name: T("V2（只在末尾追加）", "V2 (append-only)"), layout: { 0: "owner", 1: "price", 2: "paused" } },
    [V2B]: { code: logic({ priceSlot: 2, extra: { name: "discountBps", slot: 1 } }), name: T("V2（中间插入变量）", "V2 (inserted a variable)"), layout: { 0: "owner", 1: "discountBps", 2: "price" } },
  };
  const IMPL = { naive: toWord(1), eip1967: E.EIP1967.implementation };
  let kind = "naive", storage = {};
  const reset = () => { storage = { [toWord(0)]: toWord(BigInt(remi)), [IMPL[kind]]: toWord(BigInt(V1)) }; };
  const implOf = () => E.toChecksumAddress((storage[IMPL[kind]] || toWord(0)).slice(-40));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("代理合约：代码借来用，存储是自己的", "A proxy: borrowed code, its own storage")}</div>
    <div class="demo-row">${seg("dp-k", [["naive", T("朴素代理：实现地址放在插槽 1", "Naive proxy: implementation in slot 1")], ["eip1967", T("EIP-1967 代理：实现地址放在 0x3608…2bbc", "EIP-1967 proxy: implementation at 0x3608…2bbc")]], kind)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on dp-set">${T("雷米：setPrice(25 USDC)", "Remi: setPrice(25 USDC)")}</button>
      <button type="button" class="demo-btn dp-get">${T("任何人：price()", "Anyone: price()")}</button>
      <button type="button" class="demo-btn dp-mal">${T("马洛里：setPrice(0)", "Mallory: setPrice(0)")}</button>
      <button type="button" class="demo-btn dp-up">${T("升级到 V2（末尾追加 paused）", "Upgrade to V2 (append paused)")}</button>
      <button type="button" class="demo-btn dp-bad">${T("升级到 V2（中间插入 discountBps）", "Upgrade to V2 (insert discountBps)")}</button>
      <button type="button" class="demo-btn dp-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="dp-state"></div>
    <div class="demo-log dp-log"></div>
    <p class="demo-tip">${T("试试：在朴素代理上先点 price()——它把实现合约的地址当成价格返回；再让雷米 setPrice，代理就把指针覆盖成 0x…017d7840，从此每次调用都“成功”却什么也不做。换成 EIP-1967 代理重来一遍，再试两种升级。", "Try it: on the naive proxy, press price() first — it returns the implementation's address as if it were a price; then let Remi setPrice, and the proxy's pointer is overwritten with 0x…017d7840, after which every call “succeeds” and does nothing. Repeat with the EIP-1967 proxy, then try both upgrades.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".dp-log");

  const drawState = () => {
    const impl = implOf(), L = LOGIC[impl];
    const slots = [toWord(0), toWord(1), toWord(2), E.EIP1967.implementation];
    const rows = slots.map((s) => {
      const v = storage[s] || toWord(0), n = BigInt(v);
      const proxyUse = s === IMPL[kind] ? T("代理：实现地址", "proxy: implementation") : kind === "naive" && s === toWord(0) ? T("代理：admin", "proxy: admin") : "";
      const logicUse = L ? L.layout[Number(BigInt(s) < 16n ? BigInt(s) : 99n)] || "" : "";
      const shown = n === 0n ? "0" : n < 10n ** 12n ? n.toLocaleString("en-US") : E.short(E.toChecksumAddress(v.slice(-40)), 4);
      const clash = proxyUse && logicUse ? ` <span class="tag bad">${T("冲突", "collision")}</span>` : "";
      return `<tr><td><code>${s === E.EIP1967.implementation ? "0x3608…2bbc" : String(BigInt(s))}</code></td><td>${shown}</td><td>${proxyUse}</td><td>${logicUse}${clash}</td></tr>`;
    }).join("");
    $(".dp-state").innerHTML = `<div class="kv"><span class="k">${T("代理地址", "proxy address")}</span><span class="v"><code>${E.short(PROXY, 5)}</code></span>
      <span class="k">${T("当前实现", "current implementation")}</span><span class="v hl">${L ? esc(L.name) + " " : T("（无代码！）", "(no code!)")} <code>${E.short(impl, 5)}</code></span></div>
      <table><thead><tr><th>${T("插槽", "slot")}</th><th>${T("代理存储里的值", "value in proxy storage")}</th><th>${T("代理怎么理解", "proxy reads it as")}</th><th>${T("实现合约怎么理解", "logic reads it as")}</th></tr></thead><tbody>${rows}</tbody></table>`;
  };

  const call = (who, name, args = []) => {
    const cd = E.encodeCall(name + "(" + args.map(() => "uint256").join(",") + ")", args);
    const impl = implOf();
    const accounts = Object.fromEntries(Object.entries(LOGIC).map(([a, x]) => [a, { code: x.code }]));
    const r = runEVM({ code: proxy(IMPL[kind]), address: PROXY, caller: who, calldata: cd, storage, accounts });
    const whoN = who === remi ? T("雷米", "Remi") : T("马洛里", "Mallory");
    const writes = r.storageWrites.filter((w) => w.before !== w.after);
    let msg = `${whoN} → ${T("代理", "proxy")}.${name}(${args.map(String).join(", ")}) · DELEGATECALL → ${LOGIC[impl] ? esc(LOGIC[impl].name) : T("空地址", "an empty address")}`;
    if (!r.success) { logLine(log, msg + ` · ${T("回滚：不是 owner", "reverted: not the owner")} · ${r.gasUsed.toLocaleString("en-US")} gas`, "bad"); return; }
    storage = { ...r.storage };
    for (const w of writes) msg += ` · SSTORE ${T("插槽", "slot")} ${String(BigInt(w.slot))} = ${BigInt(w.after).toLocaleString("en-US")} ${T("写在代理地址", "written at the proxy address")} ${E.short(w.address, 3)}`;
    if (name !== "setPrice") msg += (r.returnData === "0x" ? ` · ${T("什么也没返回（0 字节）", "returned nothing (0 bytes)")}` : ` · ${T("返回", "returned")} ${r.returnWord < 10n ** 12n ? r.returnWord.toLocaleString("en-US") : E.short(E.toChecksumAddress(toWord(r.returnWord).slice(-40)), 4)}`);
    logLine(log, msg + ` · ${r.gasUsed.toLocaleString("en-US")} gas`, r.returnData === "0x" && name !== "setPrice" ? "warn" : "ok");
    drawState();
  };
  const upgrade = (to) => {
    storage = { ...storage, [IMPL[kind]]: toWord(BigInt(to)) };
    logLine(log, `${T("管理员升级：实现指针", "Admin upgrade: implementation pointer")} → ${esc(LOGIC[to].name)} ${E.short(to, 4)}${kind === "naive" ? T("（写进插槽 1——也就是 price 所在的插槽）", " (written into slot 1 — the slot where price lives)") : ""}`, "warn");
    drawState();
  };

  onSeg(root, "dp-k", (v) => { kind = v; reset(); log.innerHTML = ""; drawState(); });
  $(".dp-set").addEventListener("click", () => call(remi, "setPrice", [25000000n]));
  $(".dp-get").addEventListener("click", () => call(remi, "price"));
  $(".dp-mal").addEventListener("click", () => call(mal, "setPrice", [0n]));
  $(".dp-up").addEventListener("click", () => upgrade(V2));
  $(".dp-bad").addEventListener("click", () => upgrade(V2B));
  $(".dp-reset").addEventListener("click", () => { reset(); log.innerHTML = ""; drawState(); });
  reset(); drawState();
}
