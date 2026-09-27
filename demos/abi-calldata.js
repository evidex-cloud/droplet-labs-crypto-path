// abi-calldata — the ABI workbench: (1) encode a call (selector + head/tail words, offsets and lengths labelled, calldata gas,
// the JSON ABI entry); (2) decode raw calldata by looking its selector up in a small signature table (ambiguity included);
// (3) decode revert data: Error(string) from a real run of the miniToken, Panic(0x11), and an OpenZeppelin custom error from
// TokenSim. All bytes come from _eth.js (encodeCall, abiEncode, decodeCall, merkle*) and _evm.js (runEVM, revertReasonOf).
import * as E from "./_eth.js";
import { PROGRAMS, runEVM, revertReasonOf, intrinsicGas, TokenSim, OZ_ERRORS, REMI, SAM, MALLORY } from "./_evm.js";
import { seg, onSeg, stats, jsonView, mathLine, esc } from "./_viz.js";

const PEOPLE = { remi: REMI, sam: SAM, mallory: MALLORY };
// a toy 8-player airdrop tree (the real one has 5,000 players and 13-hash proofs): leaf = airdropLeaf(account, amount)
let TOY = null;
function toyTree() {
  if (TOY) return TOY;
  const players = [[SAM, 2500n * 10n ** 18n], ...[1, 2, 3, 4, 5, 6, 7].map((i) => [E.cast("player-" + i).address, BigInt(1000 + 250 * i) * 10n ** 18n])];
  const tree = E.merkleBuild(players.map(([a, v]) => E.airdropLeaf(a, v)));
  TOY = { players, tree, proof: E.merkleProofFor(tree, 0).map((p) => E.hex0x(p)), root: E.hex0x(tree.root) };
  return TOY;
}
const FUNCS = {
  transfer: { sig: "transfer(address,uint256)", names: ["to", "value"], out: [["", "bool"]], mut: "nonpayable" },
  approve: { sig: "approve(address,uint256)", names: ["spender", "value"], out: [["", "bool"]], mut: "nonpayable" },
  balanceOf: { sig: "balanceOf(address)", names: ["account"], out: [["", "uint256"]], mut: "view" },
  register: { sig: "register(address,string)", names: ["player", "handle"], out: [], mut: "nonpayable" },
  claim: { sig: "claim(address,uint256,bytes32[])", names: ["account", "amount", "proof"], out: [], mut: "nonpayable" },
};
const KNOWN = ["transfer(address,uint256)", "approve(address,uint256)", "transferFrom(address,address,uint256)", "balanceOf(address)", "register(address,string)", "claim(address,uint256,bytes32[])", "burn(uint256)", "collate_propagate_storage(bytes16)"];

// label every 32-byte word of the argument area: static values, offsets, then each dynamic argument's length and data
function words(types, names, argHex, T) {
  const n = argHex.length / 64, out = [], dyn = [];
  let w = 0;
  types.forEach((t, i) => {
    if (E.isDynamicType(t)) { const off = Number(BigInt("0x" + argHex.slice(w * 64, w * 64 + 64))); dyn.push({ i, off }); out.push({ w, cls: 4, label: T(`${names[i]}：偏移 → 第 ${off} 字节`, `${names[i]}: offset → byte ${off}`) }); w++; }
    else { const k = t.endsWith("]") ? Number(/\[(\d+)\]$/.exec(t)?.[1] || 1) : 1; for (let j = 0; j < k; j++) out.push({ w: w + j, cls: 1, label: `${names[i]}${k > 1 ? `[${j}]` : ""} (${t})` }); w += k; }
  });
  dyn.forEach((d, k) => {
    const start = d.off / 32, end = k + 1 < dyn.length ? dyn[k + 1].off / 32 : n, len = Number(BigInt("0x" + argHex.slice(start * 64, start * 64 + 64)));
    for (let x = start; x < end; x++) out.push({ w: x, cls: x === start ? 2 : 3, label: x === start ? T(`${names[d.i]}：长度 = ${len}`, `${names[d.i]}: length = ${len}`) : T(`${names[d.i]}：数据`, `${names[d.i]}: data`) });
  });
  return out.sort((a, b) => a.w - b.w);
}
const wordView = (selHex, argHex, labels, T) => `<div class="hexview"><code><span class="hx hx0">${selHex}</span> <small>${T("选择器（4 字节）", "selector (4 bytes)")}</small>${labels.map((l) => `<br><small>0x${(l.w * 32).toString(16).padStart(3, "0")}</small> <span class="hx hx${l.cls}">${argHex.slice(l.w * 64, l.w * 64 + 64)}</span> <small>${esc(l.label)}</small>`).join("")}</code></div>`;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const who = { remi: T("雷米", "Remi"), sam: T("萨姆", "Sam"), mallory: T("马洛里", "Mallory") };
  let tab = "enc", fn = "transfer", err = "error";
  const st = { a: "remi", amt: "25000000", handle: "SamSails" };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("ABI 工作台：编码、解码、读懂报错", "ABI workbench: encode, decode, read the errors")}</div>
    ${seg("ac-tab", [["enc", T("编码调用", "Encode a call")], ["dec", T("解码 calldata", "Decode calldata")], ["err", T("解码回滚数据", "Decode revert data")]], tab)}
    <div class="ac-body" style="margin-top:14px"></div>
    <p class="demo-tip">${T("试试：选 register(address,string)，看字符串参数怎样变成“偏移 → 长度 → 数据”三段；再到解码页粘贴 0x42966c68 开头的数据——同一个选择器对应两个完全不同的函数。", "Try it: pick register(address,string) and see a string argument become “offset → length → data”; then on the decode tab paste data starting with 0x42966c68 — one selector, two completely different functions.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  function values() {
    const a = PEOPLE[st.a];
    let amt; try { amt = BigInt(st.amt || "0"); } catch { amt = 0n; }
    if (fn === "transfer" || fn === "approve") return [a, amt < 0n ? 0n : amt];
    if (fn === "balanceOf") return [a];
    if (fn === "register") return [a, st.handle];
    const t = toyTree(); return [SAM, 2500n * 10n ** 18n, t.proof];
  }
  function encView() {
    const F = FUNCS[fn], types = E.signatureTypes(F.sig);
    let cd, errMsg = null;
    try { cd = E.encodeCall(F.sig, values()); } catch (e) { errMsg = e.message; }
    const controls = fn === "claim" ? `<p class="demo-meta">${T("萨姆在一棵 8 人玩具空投树里领取 2,500 HBR；证明是 3 个真实的哈希（正式空投 5,000 人，证明 13 个哈希）。", "Sam claims 2,500 HBR from a toy 8-player airdrop tree; the proof is 3 real hashes (the real airdrop: 5,000 players, 13-hash proofs).")}</p>`
      : `<div class="demo-row"><span class="demo-label">${F.names[0]}</span>${seg("ac-a", Object.keys(PEOPLE).map((k) => [k, who[k]]), st.a)}</div>
         ${fn === "transfer" || fn === "approve" ? `<div class="demo-row"><label class="demo-label" for="ac-amt">${T("value（最小单位的整数）", "value (integer, base units)")}</label><input class="demo-inp mono ac-amt" id="ac-amt" value="${esc(st.amt)}" style="max-width:55%"></div>` : ""}
         ${fn === "register" ? `<div class="demo-row"><label class="demo-label" for="ac-h">handle (string)</label><input class="demo-inp ac-h" id="ac-h" value="${esc(st.handle)}" maxlength="80" style="max-width:55%"></div>` : ""}`;
    if (errMsg) return controls + `<div class="demo-warn">${esc(errMsg)}</div>`;
    const h = cd.slice(2), ig = intrinsicGas({ to: E.USDC.base, data: cd });
    const abi = { type: "function", name: F.sig.slice(0, F.sig.indexOf("(")), inputs: types.map((t, i) => ({ name: F.names[i], type: t })), outputs: F.out.map(([n, t]) => ({ name: n, type: t })), stateMutability: F.mut };
    return `${seg("ac-fn", Object.keys(FUNCS).map((k) => [k, FUNCS[k].sig.replace(/\(.*/, "(…)")]), fn)}
      <p class="demo-label" style="margin-top:10px"><code>${esc(F.sig)}</code> → ${T("选择器", "selector")} <code>0x${h.slice(0, 8)}</code></p>
      ${controls}
      ${wordView(h.slice(0, 8), h.slice(8), words(types, F.names, h.slice(8), T), T)}
      ${stats([[T("总长度", "Length"), `${(h.length / 2).toLocaleString("en-US")} B`, "acc"], [T("零 / 非零字节", "Zero / non-zero"), `${ig.zeroBytes} / ${ig.nonzeroBytes}`], [T("calldata Gas", "Calldata gas"), ig.calldata.toLocaleString("en-US")], [T("EIP-7623 下限", "EIP-7623 floor"), ig.floor.toLocaleString("en-US")]])}
      ${mathLine(String.raw`g_{\text{data}} = 4 \times ${ig.zeroBytes} + 16 \times ${ig.nonzeroBytes} = ${ig.calldata.toLocaleString("en-US").replace(/,/g, "{,}")}`)}
      <p class="demo-label">${T("这个函数在 JSON ABI 里的条目（钱包和前端靠它编码、解码）：", "This function's entry in the JSON ABI (what wallets and front ends use to encode and decode):")}</p>
      ${jsonView(abi, { highlight: ["name", "type"] })}
      ${fn === "claim" ? `<p class="demo-meta">${T("玩具树的根：", "Toy tree root: ")}<code>${E.short(toyTree().root, 8)}</code></p>` : ""}`;
  }
  function decView() {
    return `<label class="demo-label" for="ac-raw">${T("粘贴 calldata（十六进制）", "Paste calldata (hex)")}</label>
      <textarea class="demo-ta ac-raw" id="ac-raw" rows="3" spellcheck="false" style="font-family:var(--mono);font-size:.82rem">${E.encodeCall("transfer(address,uint256)", [REMI, 25000000n])}</textarea>
      <div class="demo-btns"><button type="button" class="demo-btn" data-ex="sam">${T("萨姆的付款", "Sam's payment")}</button><button type="button" class="demo-btn" data-ex="burn">burn(1000)</button><button type="button" class="demo-btn" data-ex="unk">${T("未知选择器", "unknown selector")}</button></div>
      <div class="ac-dec"></div>`;
  }
  function decode() {
    const raw = ($(".ac-raw").value || "").trim().replace(/\s+/g, "");
    const box = $(".ac-dec");
    if (!/^0x([0-9a-fA-F]{2}){4,}$/.test(raw)) { box.innerHTML = `<div class="demo-warn">${T("需要以 0x 开头、至少 4 个字节的十六进制。", "Need even-length hex starting with 0x, at least 4 bytes.")}</div>`; return; }
    const sel = raw.slice(2, 10).toLowerCase(), cands = KNOWN.filter((s) => E.selector(s) === sel);
    if (!cands.length) { box.innerHTML = `<p class="demo-meta">${T(`选择器 0x${sel} 不在本工作台的签名表里。calldata 里没有函数名，只有这 4 个字节——只能去签名数据库（如 4byte.directory）反查，或者向合约作者要 ABI。`, `Selector 0x${sel} is not in this workbench's signature table. Calldata carries no function name, only these 4 bytes — you can only look it up in a signature database (such as 4byte.directory) or get the ABI from the contract's authors.`)}</p>`; return; }
    box.innerHTML = (cands.length > 1 ? `<div class="demo-warn">${T(`同一个选择器 0x${sel} 对应 ${cands.length} 个签名！单看 calldata 无法判断调用的是哪个。`, `One selector 0x${sel} matches ${cands.length} signatures! Calldata alone cannot tell which function is meant.`)}</div>` : "") + cands.map((sig) => {
      try {
        const d = E.decodeCall(sig, raw), types = E.signatureTypes(sig);
        return `<div class="detail"><code>${esc(sig)}</code><table>${d.args.map((v, i) => `<tr><td>${types[i]}</td><td style="text-align:left"><code>${esc(Array.isArray(v) ? `[${v.length} items]` : typeof v === "bigint" ? v.toString() : String(v))}</code></td></tr>`).join("")}</table></div>`;
      } catch (e) { return `<div class="detail"><code>${esc(sig)}</code> — ${T("解码失败：", "decode failed: ")}${esc(e.message)}</div>`; }
    }).join("");
  }
  function errView() {
    let data, note;
    if (err === "error") {
      const p = PROGRAMS.miniToken, r = runEVM({ code: p.code, calldata: E.encodeCall("transfer(address,uint256)", [SAM, 5000n]), storage: p.storage, caller: REMI }, { trace: false });
      data = r.returnData; note = T("来自一次真实执行：迷你代币里余额 1,000 的雷米想转 5,000。", "From a real run: in the miniToken, Remi (balance 1,000) tries to send 5,000.");
    } else if (err === "panic") {
      data = E.encodeCall("Panic(uint256)", [0x11n]); note = T("Solidity 0.8 起，算术溢出会自动回滚并给出 Panic(0x11)。", "Since Solidity 0.8, arithmetic overflow reverts automatically with Panic(0x11).");
    } else {
      const tok = new TokenSim({ name: "Harbor", symbol: "HBR", owner: REMI, initialSupply: 10n ** 26n });
      try { tok.transfer(SAM, MALLORY, 2500n * 10n ** 18n); } catch (e) { data = e.data; }
      note = T("OpenZeppelin 5 的自定义错误：余额为 0 的萨姆想转 2,500 HBR（TokenSim 模型）。", "An OpenZeppelin 5 custom error: Sam, holding 0, tries to send 2,500 HBR (TokenSim model).");
    }
    const R = revertReasonOf(data, OZ_ERRORS), h = data.slice(2);
    const labels = Array.from({ length: (h.length - 8) / 64 }, (_, w) => ({ w, cls: 1, label: R.kind === "Error" ? [T("字符串偏移", "string offset"), T("字符串长度", "string length"), T("字符串内容", "string bytes")][Math.min(w, 2)] : R.kind === "Panic" ? T("panic 代码", "panic code") : T(`参数 ${w + 1}`, `arg ${w + 1}`) }));
    return `${seg("ac-err", [["error", "Error(string)"], ["panic", "Panic(uint256)"], ["custom", T("自定义错误", "custom error")]], err)}
      <p class="demo-meta">${note}</p>
      ${wordView(h.slice(0, 8), h.slice(8), labels, T)}
      ${stats([[T("类型", "Kind"), R.kind, "acc"], [T("选择器", "Selector"), R.selector], [T("长度", "Length"), `${h.length / 2} B`]])}
      <div class="kv"><span class="k">${T("解码", "Decoded")}</span><span class="v hl">${esc(R.message)}${R.meaning ? ` — ${esc(en ? R.meaning : R.meaningZh)}` : ""}</span></div>`;
  }
  function draw() {
    const b = $(".ac-body");
    b.innerHTML = tab === "enc" ? encView() : tab === "dec" ? decView() : errView();
    if (tab === "enc") {
      if (b.querySelector('[data-seg="ac-fn"]')) onSeg(b, "ac-fn", (v) => { fn = v; st.a = v === "transfer" || v === "approve" ? "remi" : "sam"; draw(); });
      if (b.querySelector('[data-seg="ac-a"]')) onSeg(b, "ac-a", (v) => { st.a = v; draw(); });
      const amt = b.querySelector(".ac-amt"); if (amt) amt.addEventListener("change", () => { st.amt = amt.value.replace(/[^0-9]/g, "") || "0"; draw(); });
      const hd = b.querySelector(".ac-h"); if (hd) hd.addEventListener("change", () => { st.handle = hd.value; draw(); });
    }
    if (tab === "dec") {
      b.querySelector(".ac-raw").addEventListener("input", decode);
      b.querySelectorAll("[data-ex]").forEach((x) => x.addEventListener("click", () => {
        const ex = x.dataset.ex;
        b.querySelector(".ac-raw").value = ex === "sam" ? E.encodeCall("transfer(address,uint256)", [REMI, 25000000n]) : ex === "burn" ? E.encodeCall("burn(uint256)", [1000n]) : "0xdeadbeef" + "00".repeat(32);
        decode();
      }));
      decode();
    }
    if (tab === "err") onSeg(b, "ac-err", (v) => { err = v; draw(); });
  }
  onSeg(root, "ac-tab", (v) => { tab = v; draw(); });
  draw();
}
