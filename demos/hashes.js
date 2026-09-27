// hashes — live Keccak-256 / SHA-256 of two inputs, with a 256-cell bit-difference strip (the avalanche effect)
// and a naive byte-sum "fingerprint" beside it for contrast. All hashes are computed for real with _eth.js.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const bitsOf = (b) => Array.from(b, (x) => x.toString(2).padStart(8, "0")).join("");
const byteSum = (s) => Array.from(E.utf8(s)).reduce((a, b) => a + b, 0);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let algo = "keccak";
  const PRESETS = {
    digit: ["Sam pays Remi 25 USDC", "Sam pays Remi 26 USDC"],
    swap: ["Sam pays Remi 25 USDC", "Sam pays Remi 52 USDC"],
    case: ["Harbor", "harbor"],
    space: ["Sam pays Remi 25 USDC", "Sam pays Remi 25 USDC "],
    build: ["Harbor early-access build 0.9.0", "Harbor early-access build 0.9.1"],
    same: ["Sam pays Remi 25 USDC", "Sam pays Remi 25 USDC"],
  };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("哈希指纹与雪崩效应：改一个字符，看翻转了多少位", "Hash fingerprints and the avalanche: change one character, count the flipped bits")}</div>
    <div class="demo-row"><span class="demo-label">${T("哈希函数", "Hash function")}</span>
      ${seg("hs-algo", [["keccak", "Keccak-256 (Ethereum)"], ["sha256", "SHA-256 (Bitcoin, downloads)"]], algo)}</div>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="hs-a">${T("输入 A", "Input A")}</label><input class="demo-inp" id="hs-a" type="text" value="${esc(PRESETS.digit[0])}" spellcheck="false"></div>
      <div class="demo-field"><label class="demo-label" for="hs-b">${T("输入 B", "Input B")}</label><input class="demo-inp" id="hs-b" type="text" value="${esc(PRESETS.digit[1])}" spellcheck="false"></div>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-p="digit">${T("改一个数字", "change one digit")}</button>
      <button type="button" class="demo-btn" data-p="swap">${T("交换两个数字", "swap two digits")}</button>
      <button type="button" class="demo-btn" data-p="case">${T("大小写", "upper/lower case")}</button>
      <button type="button" class="demo-btn" data-p="space">${T("末尾加一个空格", "add a trailing space")}</button>
      <button type="button" class="demo-btn" data-p="build">${T("雷米的安装包 0.9.0 vs 0.9.1", "Remi's build 0.9.0 vs 0.9.1")}</button>
      <button type="button" class="demo-btn" data-p="same">${T("完全相同", "identical")}</button>
    </div>
    <div class="demo-out hs-out"></div>
    <div class="demo-label" style="margin-top:14px">${T("256 个输出位：红色 = A 与 B 在这一位上不同", "The 256 output bits: red = A and B differ in this bit")}</div>
    <div class="strip hs-strip" aria-label="${T("位差异图", "bit-difference strip")}"></div>
    <div class="hs-stats"></div>
    <div class="hs-math"></div>
    <p class="demo-tip">${T("试试：“交换两个数字”时，朴素的字节求和给出完全相同的结果（一次碰撞），而 Keccak-256 和 SHA-256 仍然翻转了约一半的位。再试“完全相同”：同样的输入永远得到同样的指纹。", "Try it: with “swap two digits” the naive byte sum gives exactly the same number (a collision), while Keccak-256 and SHA-256 still flip about half the bits. Then try “identical”: the same input always gives the same fingerprint.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const H = (s) => (algo === "keccak" ? E.keccak256(s) : E.sha256(s));
  const markHex = (ha, hb) => Array.from(ha).map((c, i) => (c === hb[i] ? `<span style="color:var(--muted)">${c}</span>` : `<span style="background:var(--red-soft);color:var(--red);border-radius:2px">${c}</span>`)).join("");

  const draw = () => {
    const a = $("#hs-a").value, b = $("#hs-b").value;
    const da = H(a), db = H(b), ba = bitsOf(da), bb = bitsOf(db);
    let diff = 0, cells = "";
    for (let i = 0; i < 256; i++) { const d = ba[i] !== bb[i]; if (d) diff++; cells += `<i class="strip-cell${d ? " lose" : ""}"></i>`; }
    const ha = E.hex(da), hb = E.hex(db);
    const nib = Array.from(ha).filter((c, i) => c !== hb[i]).length;
    $(".hs-out").innerHTML = `<div><b>A</b> → 0x${markHex(ha, hb)}</div><div style="margin-top:6px"><b>B</b> → 0x${markHex(hb, ha)}</div>`;
    $(".hs-strip").innerHTML = cells;
    const sa = byteSum(a), sb = byteSum(b);
    $(".hs-stats").innerHTML = stats([
      [T("不同的位", "Bits that differ"), `${diff} / 256`, diff === 0 ? "" : "acc"],
      [T("不同的十六进制字符", "Hex characters that differ"), `${nib} / 64`],
      [T("朴素字节求和 A · B", "Naive byte sum A · B"), `${E.fmtNum(sa)} · ${E.fmtNum(sb)}`, a !== b && sa === sb ? "neg" : ""],
      [T("结论", "Verdict"), a === b ? T("同输入 → 同指纹", "same input → same fingerprint") : sa === sb ? T("字节求和碰撞了！", "byte sum collides!") : T("指纹完全不同", "fingerprints unrelated"), a !== b && sa === sb ? "neg" : "pos"],
    ]);
    $(".hs-math").innerHTML = mathLine(String.raw`\begin{gathered} \frac{\text{${T("翻转的位", "flipped bits")}}}{256} = \frac{${diff}}{256} = ${(diff / 2.56).toFixed(1)}\% \\ \text{${T("理想哈希的期望值", "ideal hash expects")}} \approx 50\% \pm 3.1\% \end{gathered}`);
  };
  root.querySelectorAll("[data-p]").forEach((btn) => btn.addEventListener("click", () => {
    const [a, b] = PRESETS[btn.dataset.p]; $("#hs-a").value = a; $("#hs-b").value = b; draw();
  }));
  $("#hs-a").addEventListener("input", draw);
  $("#hs-b").addEventListener("input", draw);
  onSeg(root, "hs-algo", (v) => { algo = v; draw(); });
  draw();
}
