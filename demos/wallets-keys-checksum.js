// wallets-keys-checksum — change one word of Remi's teaching phrase and watch the BIP39 checksum (4 bits of SHA-256)
// catch it — or, about 1 time in 16, let it through and open a different, empty wallet. Checks are cheap (one SHA-256);
// deriving the other wallet (PBKDF2 × 2,048) runs only on a button press.
import * as E from "./_eth.js";
import { stats, meters, mathLine, esc, seg, onSeg } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const base = E.REMI_MNEMONIC.split(" ");
  let seedN = 1;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("改一个词：校验和能抓住吗？", "Change one word: does the checksum catch it?")}</div>
    <p class="demo-meta">${T("雷米的教学助记词——公开可见，切勿存入资金。不要在这里输入真实的助记词。", "Remi's teaching mnemonic — public, never fund it. Never enter a real seed phrase here.")}</p>
    <div class="demo-row"><span class="demo-label">${T("改第几个词", "Word to change")}</span>
      ${seg("wkc-pos", base.map((w, i) => [i, String(i + 1)]), 5)}</div>
    <div class="demo-field"><label class="demo-label" for="wkc-w">${T("换成（BIP39 词表里的词）", "Replace with (a BIP39 word)")}</label>
      <input class="demo-inp wkc-w" id="wkc-w" type="text" value="hover" spellcheck="false" autocomplete="off"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn wkc-pass">${T("找一个能通过校验的词", "Find a word that passes")}</button>
      <button type="button" class="demo-btn wkc-rand">${T("随机改 1,000 次，统计通过率", "1,000 random changes: count passes")}</button>
      <button type="button" class="demo-btn wkc-derive">${T("推导这组词的钱包", "Derive this phrase's wallet")}</button>
    </div>
    <div class="wkc-phrase demo-block"></div>
    <div class="wkc-stats"></div>
    <div class="wkc-out"></div>
    <p class="demo-tip">${T("看什么：大多数替换会让记录的校验位和重新算出的对不上，钱包当场拒绝；少数碰巧通过的替换最危险——它会悄悄打开另一个空钱包。", "What to notice: most replacements make the stored checksum bits disagree with the recomputed ones, and a wallet refuses on the spot; the rare replacement that passes is the dangerous one — it silently opens a different, empty wallet.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let pos = 5;
  const word = () => $(".wkc-w").value.trim().toLowerCase();
  const phrase = () => { const a = [...base]; a[pos] = word(); return a; };

  const draw = () => {
    if (E.WORDS.indexOf(word()) < 0) {
      $(".wkc-phrase").innerHTML = `<div class="demo-log"><div class="bad">✗ ${T("不在 BIP39 词表里：钱包会直接拒绝", "not in the BIP39 word list: a wallet rejects it outright")}</div></div>`;
      $(".wkc-stats").innerHTML = ""; $(".wkc-out").innerHTML = ""; return false;
    }
    const a = phrase(), r = E.mnemonicToEntropy(a.join(" "));
    const same = a[pos] === base[pos];
    $(".wkc-phrase").innerHTML = a.map((w, i) => `<span class="tag${i === pos ? (same ? " ok" : r.checksumOk ? " hl" : " bad") : ""}">${i + 1}. ${esc(w)}</span>`).join(" ");
    $(".wkc-stats").innerHTML = stats([
      [T("记录的校验位", "stored checksum bits"), `<code>${r.checksumBits}</code>`],
      [T("重新算出的校验位", "recomputed from entropy"), `<code>${r.expectedChecksumBits}</code>`],
      [T("结果", "result"), same ? T("原词：雷米的钱包", "original: Remi's wallet") : r.checksumOk ? T("通过！另一个钱包", "passes — a different wallet") : T("校验失败，被拒绝", "checksum fails — rejected"), same ? "pos" : r.checksumOk ? "acc" : "neg"],
    ]);
    $(".wkc-out").innerHTML = "";
    return true;
  };
  onSeg(root, "wkc-pos", (v) => { pos = +v; $(".wkc-w").value = base[pos]; draw(); });
  $(".wkc-w").addEventListener("input", draw);
  $(".wkc-pass").addEventListener("click", () => {
    const a = [...base];
    const start = (Math.max(0, E.WORDS.indexOf(word())) + 1) % 2048;
    for (let k = 0; k < 2048; k++) {
      const w = E.WORDS[(start + k) % 2048]; if (w === base[pos]) continue;
      a[pos] = w; if (E.mnemonicToEntropy(a.join(" ")).checksumOk) { $(".wkc-w").value = w; break; }
    }
    draw();
  });
  $(".wkc-rand").addEventListener("click", () => {
    const rnd = E.rng(seedN++); let pass = 0; const N = 1000;
    for (let k = 0; k < N; k++) {
      const a = [...base], q = Math.floor(rnd() * 12); let w;
      do { w = E.WORDS[Math.floor(rnd() * 2048)]; } while (w === base[q]);
      a[q] = w; if (E.mnemonicToEntropy(a.join(" ")).checksumOk) pass++;
    }
    $(".wkc-out").innerHTML = meters([[T("通过校验", "passed"), pass, N, 1, `${pass} / ${N}`], [T("被拒绝", "rejected"), N - pass, N, 3, `${N - pass} / ${N}`]]) +
      mathLine(String.raw`\frac{${pass}}{${N}} = ${(pass / N).toFixed(3)} \;\approx\; \frac{1}{16} = 0.0625 = 2^{-4}`);
  });
  $(".wkc-derive").addEventListener("click", () => {
    if (!draw()) return;
    const a = phrase(), r = E.mnemonicToEntropy(a.join(" "));
    const w = E.walletFromMnemonic(a.join(" "));
    $(".wkc-out").innerHTML = `<div class="kv"><span class="k">${T("账户 #0 地址", "account #0 address")}</span><span class="v ${w.address === E.cast("remi").address ? "hl" : ""}"><code style="word-break:break-all">${w.address}</code></span></div>
      <p class="demo-meta">${w.address === E.cast("remi").address ? T("这是雷米的地址。", "This is Remi's address.") : r.checksumOk ? T("校验和通过，但这是一个完全不同的钱包——多半是空的。", "The checksum passed, but this is a completely different wallet — almost certainly empty.") : T("真实钱包会先拒绝这组词；PBKDF2 本身不管校验和，照样算出一个钱包。", "A real wallet would reject this phrase first; PBKDF2 itself ignores the checksum and still yields some wallet.")}</p>`;
  });
  draw();
}
