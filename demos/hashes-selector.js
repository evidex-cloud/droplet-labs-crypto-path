// hashes-selector — a function selector is the first 4 bytes of keccak256 of the canonical signature text.
// Type a signature; see the full hash, the 4-byte selector, the event topic0 and whether the text is canonical.
import * as E from "./_eth.js";
import { hexFields, stats, esc } from "./_viz.js";

// Canonical form: no spaces, no parameter names, uint → uint256, int → int256 (what Solidity hashes)
function canonical(sig) {
  let s = sig.replace(/\s+/g, "");
  s = s.replace(/\b(u?int)(?=[,)\[])/g, "$1256");
  return s;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRE = ["transfer(address,uint256)", "approve(address,uint256)", "balanceOf(address)", "transfer(address, uint256)", "transfer(address,uint)"];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("函数选择器：签名文本 → keccak256 → 前 4 个字节", "Function selectors: signature text → keccak256 → first 4 bytes")}</div>
    <div class="demo-field"><label class="demo-label" for="hsel-in">${T("函数签名（名字 + 参数类型）", "Function signature (name + parameter types)")}</label>
      <input class="demo-inp hsel-in" id="hsel-in" type="text" value="${PRE[0]}" spellcheck="false" style="font-family:var(--mono)"></div>
    <div class="demo-btns">${PRE.map((p, i) => `<button type="button" class="demo-btn" data-i="${i}" style="font-family:var(--mono)">${esc(p)}</button>`).join("")}</div>
    <div class="hsel-hex"></div>
    <div class="hsel-stats"></div>
    <div class="demo-out hsel-note"></div>
    <p class="demo-tip">${T("试试带空格的 “transfer(address, uint256)” 和简写的 “transfer(address,uint)”：人眼看来是同一个函数，哈希却完全不同。Solidity 只哈希规范形式，所以钱包和浏览器必须用一模一样的文本。", "Try “transfer(address, uint256)” with a space and the short “transfer(address,uint)”: the same function to a human, a completely different hash. Solidity hashes only the canonical form, so wallets and explorers must use exactly the same text.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const sig = $(".hsel-in").value, h = E.hex(E.keccak256(sig));
    const can = canonical(sig), isCan = can === sig, hc = E.hex(E.keccak256(can));
    $(".hsel-hex").innerHTML = hexFields([{ hex: h.slice(0, 8), label: T("函数选择器（前 4 字节）", "selector (first 4 bytes)"), cls: 0 }, { hex: h.slice(8), label: T("其余 28 字节（选择器丢弃，事件 topic0 保留）", "other 28 bytes (dropped by selectors, kept by event topic0)"), cls: 5 }], { wrap: 70 });
    $(".hsel-stats").innerHTML = stats([
      [T("选择器", "Selector"), `0x${h.slice(0, 8)}`, "acc"],
      [T("规范形式？", "Canonical?"), isCan ? T("是", "yes") : T("否", "no"), isCan ? "pos" : "neg"],
      [T("规范形式的选择器", "Selector of the canonical form"), `0x${hc.slice(0, 8)}`],
    ]);
    $(".hsel-note").innerHTML = isCan
      ? T(`calldata 以 <b>0x${h.slice(0, 8)}</b> 开头，后面跟着 32 字节一格的参数。合约看到这 4 个字节，就知道要跑哪个函数。`, `Calldata starts with <b>0x${h.slice(0, 8)}</b>, followed by the arguments in 32-byte words. Those 4 bytes tell the contract which function to run.`)
      : T(`这段文本不是规范形式。Solidity 会哈希 <code>${esc(can)}</code>，得到 0x${hc.slice(0, 8)}；你输入的文本得到 0x${h.slice(0, 8)}——调用会落到“不存在的函数”上。`, `This text is not canonical. Solidity hashes <code>${esc(can)}</code> and gets 0x${hc.slice(0, 8)}; your text gives 0x${h.slice(0, 8)} — a call built from it would hit a function that doesn't exist.`);
  };
  root.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { $(".hsel-in").value = PRE[+b.dataset.i]; draw(); }));
  $(".hsel-in").addEventListener("input", draw);
  draw();
}
