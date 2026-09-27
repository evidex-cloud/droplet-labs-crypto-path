// abi-calldata-sam — Sam's 25 USDC payment as the 68 bytes a wallet actually sends: 4-byte selector + 32-byte address word
// + 32-byte amount word. Built with encodeCall/selector from _eth.js, decoded back with decodeCall, priced with intrinsicGas.
import * as E from "./_eth.js";
import { intrinsicGas } from "./_evm.js";
import { seg, onSeg, stepper, bindStepper, hexFields, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const SIG = "transfer(address,uint256)";
  const to = { remi: [T("雷米", "Remi"), E.cast("remi").address], mallory: [T("马洛里", "Mallory"), E.cast("mallory").address] };
  let who = "remi", amt = "25";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆的 68 个字节：一段一段拆开看", "Sam's 68 bytes, one field at a time")}</div>
    <div class="demo-row"><span class="demo-label">${T("收款人", "Recipient")}</span>${seg("acs-to", Object.entries(to).map(([k, v]) => [k, v[0]]), who)}</div>
    <div class="demo-row"><span class="demo-label">${T("金额", "Amount")}</span>${seg("acs-amt", [["25", "25 USDC"], ["1000", "1,000 USDC"], ["0.01", "0.01 USDC"]], amt)}</div>
    ${stepper("acs-st", 4, lang)}
    <div class="acs-hex"></div>
    <div class="demo-block acs-panel"></div>
    <div class="acs-stats"></div>
    <p class="demo-meta">${T("字节由 _eth.js 的 encodeCall 真实计算，并用 decodeCall 解回来核对；地址是教学地址（公开，切勿存入资金）。", "Bytes are computed for real by encodeCall in _eth.js and decoded back with decodeCall as a check; addresses are teaching addresses (public, never fund them).")}</p>
    <p class="demo-tip">${T("试试：把金额换成 1,000 或 0.01 USDC，只有最后一个字里的几个字节变了；把收款人换成马洛里，中间那个字整段都变了——而选择器始终是 a9059cbb。", "Try it: switch the amount to 1,000 or 0.01 USDC — only a few bytes of the last word change; switch the recipient to Mallory and the whole middle word changes — while the selector stays a9059cbb.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let step = 0;

  function draw() {
    const addr = to[who][1], units = E.toUnits(amt, 6);
    const cd = E.encodeCall(SIG, [addr, units]), h = cd.slice(2);
    const parts = [{ hex: h.slice(0, 8), label: T("选择器", "selector"), cls: 0 }, { hex: h.slice(8, 72), label: T("参数 1：to（地址，左侧补 0）", "arg 1: to (address, left-padded)"), cls: 1 }, { hex: h.slice(72), label: T("参数 2：amount（uint256）", "arg 2: amount (uint256)"), cls: 3 }];
    $(".acs-hex").innerHTML = hexFields(step === 0 ? parts : parts.map((p, i) => (i === step - 1 ? p : { ...p, cls: 5 })), { wrap: 70 });
    const hash = E.keccakHex(E.utf8(SIG));
    const panels = [
      `<p>${T("钱包发给 USDC 合约的整个 data 字段：4 + 32 + 32 = 68 字节。点“下一步”逐段看。", "The whole data field the wallet sends to the USDC contract: 4 + 32 + 32 = 68 bytes. Press Next to walk through it.")}</p>`,
      `<p>${T("选择器 = 函数签名的 keccak256 的前 4 个字节。签名里没有空格、没有参数名：", "Selector = the first 4 bytes of keccak256 of the function signature — no spaces, no parameter names:")}</p>${mathLine(String.raw`\text{keccak256}(\texttt{"${SIG}"}) = \texttt{0x${hash.slice(2, 10)}}\ldots`)}<p class="demo-meta"><code style="word-break:break-all">${hash}</code></p>`,
      `<p>${T(`地址只有 20 个字节，ABI 把它放进 32 字节的“字”里，左边补 12 个零字节：`, `An address is 20 bytes; the ABI puts it in a 32-byte word with 12 zero bytes on the left:`)}</p><p class="demo-meta"><code>000000000000000000000000</code> ‖ <code>${addr.slice(2).toLowerCase()}</code> = ${to[who][0]}</p>`,
      `<p>${T("金额用最小单位的整数表示。USDC 有 6 位小数：", "The amount is an integer in base units. USDC has 6 decimals:")}</p>${mathLine(String.raw`u = ${amt.replace(/,/g, "")} \times 10^{6} = ${units.toLocaleString("en-US").replace(/,/g, "{,}")} = \texttt{0x${units.toString(16)}}`)}<p class="demo-meta">${T("大端序、左侧补零到 32 字节。", "Big-endian, left-padded with zeros to 32 bytes.")}</p>`,
    ];
    $(".acs-panel").innerHTML = panels[step];
    const dec = E.decodeCall(SIG, cd), ig = intrinsicGas({ to: E.USDC.base, data: cd });
    $(".acs-stats").innerHTML = stats([
      [T("长度", "Length"), `${(cd.length - 2) / 2} ${T("字节", "bytes")}`, "acc"],
      [T("零字节 / 非零字节", "Zero / non-zero bytes"), `${ig.zeroBytes} / ${ig.nonzeroBytes}`],
      [T("calldata Gas（4/16）", "Calldata gas (4/16)"), ig.calldata.toLocaleString("en-US")],
      [T("解码核对", "Decoded back"), dec.match && dec.args[0] === addr && dec.args[1] === units ? "✓" : "✗", "pos"],
    ]);
  }
  onSeg(root, "acs-to", (v) => { who = v; draw(); });
  onSeg(root, "acs-amt", (v) => { amt = v; draw(); });
  bindStepper(root, "acs-st", 4, (i) => { step = i; draw(); });
}
