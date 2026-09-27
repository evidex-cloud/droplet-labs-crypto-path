// wallets-keys — derive Remi's wallet step by step: words → 11-bit indexes → entropy + checksum → PBKDF2 seed →
// BIP32 master → m/44'/60'/0'/0/i path → private key → public key → Keccak-256 → EIP-55 address. All real (engine _eth.js).
// PBKDF2 (2,048 rounds, ≈ 200 ms) runs only on a button press. Pre-filled with the public teaching mnemonic.
import * as E from "./_eth.js";
import { hexFields, stats, esc, seg, onSeg } from "./_viz.js";

const REMI = "0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("亲手推导雷米的钱包：从十二个词到地址", "Derive Remi's wallet: from twelve words to an address")}</div>
    <p class="demo-warn">${T("永远不要在这里（或任何网页里）输入真实的助记词。输入框里预先填好的是雷米的教学助记词——公开可见，切勿存入资金。", "Never type a real seed phrase here (or into any web page). The box is pre-filled with Remi's teaching mnemonic — public, never fund it.")}</p>
    <label class="demo-label" for="wk-m">${T("助记词（教学用）", "Seed phrase (teaching only)")}</label>
    <textarea class="demo-ta wk-m" id="wk-m" rows="2" spellcheck="false" autocomplete="off">${E.REMI_MNEMONIC}</textarea>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="wk-pp">${T("口令（可选，BIP39“第 25 个词”）", "Passphrase (optional, the BIP39 “25th word”)")}</label>
        <input class="demo-inp wk-pp" id="wk-pp" type="text" value="" placeholder="${T("留空 = 无口令", "empty = none")}" autocomplete="off"></div>
      <div class="demo-field"><span class="demo-label">${T("账户编号 i（路径 m/44'/60'/0'/0/i）", "Account index i (path m/44'/60'/0'/0/i)")}</span>
        ${seg("wk-i", [0, 1, 2, 3, 4].map((i) => [i, String(i)]), 0)}</div>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on wk-go">${T("推导（PBKDF2 × 2,048 轮）", "Derive (PBKDF2 × 2,048 rounds)")}</button>
      <button type="button" class="demo-btn wk-reset">${T("恢复雷米的助记词", "Reset to Remi's phrase")}</button>
    </div>
    <div class="demo-block wk-check"></div>
    <div class="demo-block wk-out"></div>
    <p class="demo-tip">${T("试试：先直接推导，得到 0xF4Fc…0fd8；再把账户编号改成 1，或在口令框里写 harbor——同样的十二个词，得出完全不同的地址。改动一个词，校验和多半当场报错。", "Try it: derive once and you get 0xF4Fc…0fd8; then set the account index to 1, or type harbor as the passphrase — the same twelve words give a completely different address. Change one word and the checksum usually fails on the spot.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let idx = 0;

  // cheap, runs on every keystroke: words → bits → checksum (one SHA-256)
  const check = () => {
    const words = $(".wk-m").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const unknown = words.filter((w) => E.WORDS.indexOf(w) < 0);
    if (![12, 15, 18, 21, 24].includes(words.length) || unknown.length) {
      const why = unknown.length ? T(`不在 BIP39 词表里：${unknown.map(esc).join("、")}`, `not in the BIP39 word list: ${unknown.map(esc).join(", ")}`)
        : T(`需要 12/15/18/21/24 个词，现在是 ${words.length} 个`, `need 12/15/18/21/24 words, got ${words.length}`);
      $(".wk-check").innerHTML = `<div class="demo-log"><div class="bad">✗ ${why}</div></div>`;
      $(".wk-go").disabled = true;
      return null;
    }
    const r = E.mnemonicToEntropy(words.join(" "));
    const cs = words.length / 3;
    const rows = words.map((w, k) => {
      const idx = E.WORDS.indexOf(w), bits = idx.toString(2).padStart(11, "0");
      const last = k === words.length - 1;
      const b = last ? `${bits.slice(0, 11 - cs)}<b style="color:var(--${r.checksumOk ? "green" : "red"})">${bits.slice(11 - cs)}</b>` : bits;
      return `<tr${last ? ' class="hl"' : ""}><td>${k + 1}</td><td>${esc(w)}</td><td>${idx}</td><td><code>${b}</code></td></tr>`;
    }).join("");
    $(".wk-check").innerHTML = `
      <table><thead><tr><th>#</th><th>${T("单词", "word")}</th><th>${T("位置", "index")}</th><th>${T("11 位", "11 bits")}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="kv"><span class="k">${T("熵", "entropy")} (${r.entropy.length * 8} ${T("位", "bits")})</span><span class="v"><code style="word-break:break-all">${E.hex0x(r.entropy)}</code></span></div>
      <div class="kv"><span class="k">${T("校验和：记录的 / 应有的", "checksum: stored / expected")}</span><span class="v ${r.checksumOk ? "hl" : ""}"><code>${r.checksumBits}</code> / <code>${r.expectedChecksumBits}</code> ${r.checksumOk ? "✓" : "✗"}</span></div>
      ${r.checksumOk ? "" : `<div class="demo-log"><div class="warn">${T("校验和不匹配：真实钱包会拒绝这组词。你仍可以推导，看看 PBKDF2 照样会算出一个（错误的）钱包。", "Checksum mismatch: a real wallet would reject this phrase. You can still derive, to see that PBKDF2 happily produces some (wrong) wallet anyway.")}</div></div>`}`;
    $(".wk-go").disabled = false;
    return words.join(" ");
  };

  const derive = () => {
    const m = check(); if (!m) return;
    const pass = $(".wk-pp").value;
    const t0 = Date.now();
    const seed = E.mnemonicToSeed(m, pass);
    const ms = Date.now() - t0;
    const master = E.masterFromSeed(seed);
    const levels = [["m", T("主私钥", "master")], ["m/44'", T("用途 44'", "purpose 44'")], ["m/44'/60'", T("币种 60' = ETH", "coin 60' = ETH")], ["m/44'/60'/0'", T("账户 0'", "account 0'")], ["m/44'/60'/0'/0", T("收款链 0", "receiving chain 0")], [`m/44'/60'/0'/0/${idx}`, T(`地址编号 ${idx}`, `address index ${idx}`)]];
    const k64 = (n) => n.priv.toString(16).padStart(64, "0");
    const pathRows = levels.map(([p, what]) => { const n = p === "m" ? master : E.derivePath(master, p); return `<tr><td><code>${p}</code></td><td>${what}</td><td><code>0x${k64(n).slice(0, 8)}…${k64(n).slice(-6)}</code></td></tr>`; }).join("");
    const node = E.derivePath(master, `m/44'/60'/0'/0/${idx}`);
    const sk = node.priv, pub = E.pubkey64(sk), h = E.keccak256(pub);
    const addr = E.toChecksumAddress(E.hex(h.slice(12)));
    const isRemi = addr === REMI;
    $(".wk-out").innerHTML = `
      ${stats([[T("PBKDF2 用时", "PBKDF2 time"), `${ms} ms`, "acc"], [T("口令", "passphrase"), pass ? esc(pass) : T("（无）", "(none)")], [T("地址", "address"), `${addr.slice(0, 6)}…${addr.slice(-4)}`, isRemi ? "pos" : ""]])}
      <div class="demo-label">${T("① 种子 = PBKDF2-HMAC-SHA512(助记词, “mnemonic”+口令, 2,048, 64)", "① seed = PBKDF2-HMAC-SHA512(words, “mnemonic”+passphrase, 2,048, 64)")}</div>
      ${hexFields([{ hex: E.hex(seed), label: T("种子（64 字节）", "seed (64 bytes)"), cls: 1 }], { wrap: 70 })}
      <div class="demo-label">${T("② HMAC-SHA512(“Bitcoin seed”, 种子) → 主私钥 ‖ 链码", "② HMAC-SHA512(“Bitcoin seed”, seed) → master key ‖ chain code")}</div>
      ${hexFields([{ hex: k64(master), label: T("主私钥", "master key"), cls: 4 }, { hex: E.hex(master.chainCode), label: T("链码", "chain code"), cls: 5 }], { wrap: 40 })}
      <div class="demo-label">${T("③ 沿路径逐层派生（' = 硬化）", "③ walk the path, level by level (' = hardened)")}</div>
      <table><thead><tr><th>${T("路径", "path")}</th><th>${T("含义", "meaning")}</th><th>${T("这一层的私钥", "key at this level")}</th></tr></thead><tbody>${pathRows}</tbody></table>
      <div class="demo-label">${T("④ 私钥 → 公钥 (x ‖ y) → keccak256 → 最后 20 字节", "④ private key → public key (x ‖ y) → keccak256 → last 20 bytes")}</div>
      ${hexFields([{ hex: sk.toString(16).padStart(64, "0"), label: T("私钥（教学密钥）", "private key (teaching key)"), cls: 2 }], { wrap: 70 })}
      ${hexFields([{ hex: E.hex(pub.slice(0, 32)), label: "x", cls: 0 }, { hex: E.hex(pub.slice(32)), label: "y", cls: 3 }], { wrap: 40 })}
      ${hexFields([{ hex: E.hex(h.slice(0, 12)), label: T("丢弃的 12 字节", "12 bytes dropped"), cls: 5 }, { hex: E.hex(h.slice(12)), label: T("地址的 20 字节", "the address's 20 bytes"), cls: 3 }], { wrap: 70 })}
      <div class="kv"><span class="k">${T("⑤ EIP-55 地址", "⑤ EIP-55 address")}</span><span class="v hl"><code style="word-break:break-all">${addr}</code></span></div>
      <p class="demo-meta">${isRemi ? T("✓ 正是雷米的地址 0xF4Fc…0fd8（教学密钥——公开可见，切勿存入资金）。", "✓ This is Remi's address 0xF4Fc…0fd8 (teaching key — public, never fund it).") : T("这是另一个地址：换了口令、账户编号或单词，就是另一个钱包。它同样是公开的教学数据，切勿存入资金。", "A different address: another passphrase, index or word means another wallet. It is public teaching data too — never fund it.")}</p>`;
  };

  $(".wk-m").addEventListener("input", () => { check(); $(".wk-out").innerHTML = ""; });
  $(".wk-pp").addEventListener("input", () => { $(".wk-out").innerHTML = ""; });
  onSeg(root, "wk-i", (v) => { idx = +v; $(".wk-out").innerHTML = ""; });
  $(".wk-go").addEventListener("click", derive);
  $(".wk-reset").addEventListener("click", () => { $(".wk-m").value = E.REMI_MNEMONIC; $(".wk-pp").value = ""; idx = 0; root.querySelectorAll('[data-seg="wk-i"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === "0")); check(); $(".wk-out").innerHTML = ""; });
  check();
  $(".wk-out").innerHTML = `<p class="demo-meta">${T("按“推导”运行 2,048 轮 PBKDF2（约 0.2 秒），看每一步的真实数值。", "Press “Derive” to run the 2,048 PBKDF2 rounds (about 0.2 s) and see every intermediate value.")}</p>`;
}
