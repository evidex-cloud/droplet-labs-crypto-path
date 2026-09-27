// solidity-advanced-errors — the revert data HarborPass v1 (require + string) and v2 (custom errors) return for the same failure.
// Bytes are ABI-encoded for real with _eth.js (identical to what the compiled contracts return in the teaching EVM).
import * as E from "./_eth.js";
import { SAM, MALLORY } from "./_evm.js";
import { seg, onSeg, hexFields, mathLine, stats, esc } from "./_viz.js";

const CASES = {
  price: { v1: "wrong price", sig: "WrongPrice(uint256,uint256)", args: [10n ** 15n, 10n ** 16n], zh: "马洛里只付了 0.001 ETH", en: "Mallory sends only 0.001 ETH" },
  holder: { v1: "already has a pass", sig: "AlreadyHolder(address)", args: [SAM], zh: "萨姆第二次购买", en: "Sam tries to buy a second pass" },
  closed: { v1: "sale over", sig: "SaleClosed()", args: [], zh: "开售 30 天后再买", en: "Someone buys after the 30 days" },
  owner: { v1: "not owner", sig: "OwnableUnauthorizedAccount(address)", args: [MALLORY], zh: "马洛里调用 withdraw()", en: "Mallory calls withdraw()" },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let key = "price";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("同一次失败，两种回滚数据", "One failure, two kinds of revert data")}</div>
    <div class="demo-row"><span class="demo-label">${T("失败场景", "Failure")}</span>
      ${seg("sae-k", Object.entries(CASES).map(([k, c]) => [k, T(c.zh, c.en)]), key)}</div>
    <div class="cmp">
      <div class="cmp-cell"><h5>v1 · <code>require(…, "…")</code></h5><div class="sae-a"></div></div>
      <div class="cmp-cell hl"><h5>v2 · ${T("自定义错误", "custom error")}</h5><div class="sae-b"></div></div>
    </div>
    <div class="sae-m"></div>
    <div class="sae-s"></div>
    <p class="demo-tip">${T("看什么：字符串错误永远至少 100 字节，而且只告诉你一句话；自定义错误 4 字节起步，还能带上数字（付了多少、应该付多少），钱包和区块浏览器都能按 ABI 解码。", "What to notice: a string error is always at least 100 bytes and carries only a sentence; a custom error starts at 4 bytes and can carry the numbers (what was sent, what the price is), which wallets and explorers decode with the ABI.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = CASES[key];
    const a = E.encodeCall("Error(string)", [c.v1]), b = E.encodeCall(c.sig, c.args);
    const la = (a.length - 2) / 2, lb = (b.length - 2) / 2;
    $(".sae-a").innerHTML = `${hexFields([{ hex: a.slice(2, 10), label: "Error(string)", cls: 2 }, { hex: a.slice(10, 74), label: T("偏移", "offset"), cls: 5 }, { hex: a.slice(74, 138), label: T("长度", "length") + " = " + c.v1.length, cls: 4 }, { hex: a.slice(138), label: T("文字", "text"), cls: 0 }], { wrap: 60 })}
      <div class="kv"><span class="k">${T("解码", "decoded")}</span><span class="v">Error("${esc(c.v1)}")</span><span class="k">${T("大小", "size")}</span><span class="v">${la} B</span></div>`;
    const parts = [{ hex: b.slice(2, 10), label: T("选择器", "selector") + " 0x" + b.slice(2, 10), cls: 1 }];
    for (let i = 0; i < c.args.length; i++) parts.push({ hex: b.slice(10 + 64 * i, 74 + 64 * i), label: T(`参数 ${i + 1}`, `argument ${i + 1}`), cls: 3 + i });
    const shown = c.args.map((x) => (typeof x === "bigint" ? x.toString() : x === SAM ? T("萨姆", "Sam") : T("马洛里", "Mallory"))).join(", ");
    $(".sae-b").innerHTML = `${hexFields(parts, { wrap: 60 })}
      <div class="kv"><span class="k">${T("解码", "decoded")}</span><span class="v hl">${esc(c.sig.slice(0, c.sig.indexOf("(")))}(${esc(shown)})</span><span class="k">${T("大小", "size")}</span><span class="v hl">${lb} B</span></div>`;
    $(".sae-m").innerHTML = mathLine(String.raw`\begin{gathered}\underbrace{4 + 32 + 32 + 32\left\lceil \tfrac{${c.v1.length}}{32} \right\rceil}_{\text{Error(string)}} = ${la} \\[4pt] \underbrace{4 + 32 \times ${c.args.length}}_{\text{custom}} = ${lb}\end{gathered}`);
    $(".sae-s").innerHTML = stats([
      [T("v1 运行时代码（5 个字符串）", "v1 runtime code (5 strings)"), "1,415 B"],
      [T("同样逻辑换成 5 个自定义错误", "Same logic, 5 custom errors"), "1,262 B", "pos"],
      [T("部署时少付（×200 Gas/字节）", "Less deploy gas (×200 per byte)"), "30,600", "acc"],
    ]) + `<p class="demo-meta">${T("代码大小由 solc 0.8.37（优化器 200 次）实测。", "Code sizes measured with solc 0.8.37 (optimizer, 200 runs).")}</p>`;
  };
  draw();
  onSeg(root, "sae-k", (v) => { key = v; draw(); });
}
