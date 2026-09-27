// wallets-keys-eip55 — EIP-55 mixed-case checksum, character by character: keccak256(lowercase hex) decides which
// letters are capitals. Make a typo and watch the check fail; lowercase everything and the check disappears.
import * as E from "./_eth.js";
import { stats, mathLine, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi").address;
  let typoN = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("EIP-55：用大小写做校验和", "EIP-55: a checksum made of capital letters")}</div>
    <label class="demo-label" for="w55-a">${T("地址（可编辑）", "Address (editable)")}</label>
    <input class="demo-inp w55-a" id="w55-a" type="text" spellcheck="false" autocomplete="off" value="${remi}" style="font-family:var(--mono,monospace);width:100%">
    <div class="demo-btns">
      <button type="button" class="demo-btn w55-typo">${T("制造一个随机笔误", "Make a random typo")}</button>
      <button type="button" class="demo-btn w55-lower">${T("全部小写", "All lowercase")}</button>
      <button type="button" class="demo-btn w55-fix">${T("按 EIP-55 重排大小写", "Apply EIP-55 casing")}</button>
      <button type="button" class="demo-btn w55-reset">${T("恢复雷米的地址", "Reset to Remi's address")}</button>
    </div>
    <div class="w55-grid demo-block"></div>
    <div class="w55-stats"></div>
    <div class="w55-math"></div>
    <p class="demo-tip">${T("看什么：每个字母的大小写由哈希里同一位置的数字决定（≥ 8 就大写）。改一个字符，哈希全变，大小写多半对不上；可一个完全不同的有效地址，也会有自己正确的大小写。", "What to notice: each letter's case is set by the hash digit at the same position (≥ 8 means uppercase). Change one character and the whole hash changes, so the casing almost surely stops matching — yet a completely different valid address has its own correct casing too.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const raw = $(".w55-a").value.trim();
    if (!/^0x[0-9a-fA-F]{40}$/.test(raw)) {
      $(".w55-grid").innerHTML = `<div class="demo-log"><div class="bad">✗ ${T("需要 0x 加 40 个十六进制字符", "need 0x plus 40 hex characters")} (${Math.max(0, raw.length - 2)})</div></div>`;
      $(".w55-stats").innerHTML = ""; $(".w55-math").innerHTML = ""; return;
    }
    const body = raw.slice(2), lower = body.toLowerCase();
    const h = E.hex(E.keccak256(E.utf8(lower)));
    const noCase = body === lower || body === body.toUpperCase();
    let letters = 0, bad = 0;
    const cells = [...body].map((c, j) => {
      const isL = /[a-fA-F]/.test(c), want = parseInt(h[j], 16) >= 8;
      if (isL) letters++;
      const ok = !isL || noCase || (want ? c === c.toUpperCase() : c === c.toLowerCase());
      if (!ok) bad++;
      const col = isL ? (ok ? "var(--green)" : "var(--red)") : "var(--muted)";
      return `<span style="display:inline-block;text-align:center;min-width:1.05em;margin:1px 0"><code style="color:${col};font-weight:${isL ? 700 : 400}">${esc(c)}</code><br><small style="color:var(--muted)">${h[j]}</small></span>`;
    }).join("");
    $(".w55-grid").innerHTML = `<div class="demo-label">${T("上：你的地址；下：keccak256(小写地址) 的同位数字", "top: your address · below: the digit of keccak256(lowercase address) at the same position")}</div><div style="line-height:1.1;word-break:break-all">0x${cells}</div>`;
    const status = noCase ? T("没有校验和（全小写/全大写）：照样接受，但不防笔误", "no checksum (all one case): accepted, but typos go unnoticed")
      : bad === 0 ? T("校验和正确", "checksum valid") : T(`校验和错误：${bad} 个字母大小写不符——很可能有笔误`, `checksum invalid: ${bad} letter(s) in the wrong case — probably a typo`);
    $(".w55-stats").innerHTML = stats([
      [T("状态", "status"), status, noCase ? "" : bad === 0 ? "pos" : "neg"],
      [T("字母个数 L", "letters L"), `${letters}`],
      [T("随机笔误漏网概率", "chance a random typo slips through"), `2<sup>−${letters}</sup> ≈ ${(100 * 2 ** -letters).toPrecision(2)}%`, "acc"],
      [T("与雷米的地址相同？", "same as Remi's?"), lower === remi.slice(2).toLowerCase() ? T("是", "yes") : T("否", "no")],
    ]);
    $(".w55-math").innerHTML = mathLine(String.raw`\Pr[\text{${T("笔误漏网", "typo passes")}}] = 2^{-L} = 2^{-${letters}} \approx ${(100 * 2 ** -letters).toPrecision(2)}\%`);
  };
  $(".w55-a").addEventListener("input", draw);
  $(".w55-typo").addEventListener("click", () => {
    const rnd = E.rng(77 + typoN++), a = [...$(".w55-a").value.trim()];
    if (a.length !== 42) { $(".w55-a").value = remi; draw(); return; }
    const j = 2 + Math.floor(rnd() * 40), digits = "0123456789";
    let c; do { c = digits[Math.floor(rnd() * 10)]; } while (c === a[j]);
    a[j] = c; $(".w55-a").value = a.join(""); draw();
  });
  $(".w55-lower").addEventListener("click", () => { $(".w55-a").value = $(".w55-a").value.trim().toLowerCase(); draw(); });
  $(".w55-fix").addEventListener("click", () => { const v = $(".w55-a").value.trim(); if (/^0x[0-9a-fA-F]{40}$/.test(v)) $(".w55-a").value = E.toChecksumAddress(v); draw(); });
  $(".w55-reset").addEventListener("click", () => { $(".w55-a").value = remi; draw(); });
  draw();
}
