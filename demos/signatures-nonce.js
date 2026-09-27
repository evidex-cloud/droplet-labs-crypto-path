// signatures-nonce — the nonce-reuse attack on real secp256k1. A (teaching) Harbor server signs two loot-box announcements.
// If a buggy library uses the same nonce k twice, both signatures share r, and anyone can solve for k and then the private key.
// With RFC 6979 (a fresh k derived from key + message) the same attack gets nowhere. Teaching key — public, never fund it.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const N = E.CURVE.n;
const sh = (x) => { const h = x.toString(16).padStart(64, "0"); return `0x${h.slice(0, 8)}…${h.slice(-6)}`; };
const tshort = (x) => { const h = x.toString(16).padStart(64, "0"); return String.raw`\texttt{${h.slice(0, 6)}}\ldots`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const server = E.cast("harbor-server");
  const K_BUG = E.demoKey("crypto-path:reused-nonce"); // the constant a buggy library keeps using
  let mode = "reuse", sigs = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("重复使用签名随机数 k：两条签名，一把私钥", "Reusing the nonce k: two signatures, one stolen key")}</div>
    <div class="demo-row"><span class="demo-label">${T("服务器的签名库", "The server's signing library")}</span>
      ${seg("sn-mode", [["reuse", T("有漏洞：每次都用同一个 k", "buggy: same k every time")], ["rfc", T("RFC 6979：k 由密钥和消息派生", "RFC 6979: k derived from key + message")]], mode)}</div>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="sn-m1">${T("消息 1", "Message 1")}</label><input class="demo-inp sn-m1" id="sn-m1" type="text" value="Harbor loot box round 41: seed committed" spellcheck="false"></div>
      <div class="demo-field"><label class="demo-label" for="sn-m2">${T("消息 2", "Message 2")}</label><input class="demo-inp sn-m2" id="sn-m2" type="text" value="Harbor loot box round 42: seed committed" spellcheck="false"></div>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on sn-sign">${T("① 服务器签两条消息", "① Server signs both messages")}</button>
      <button type="button" class="demo-btn sn-attack">${T("② 马洛里只用公开数据反推私钥", "② Mallory solves for the key from public data")}</button>
    </div>
    <div class="sn-stats"></div>
    <div class="sn-math"></div>
    <div class="demo-log sn-log"></div>
    <p class="demo-meta">${T("教学密钥，公开可见，切勿存入资金。服务器地址 ", "Teaching key — public, never fund it. Server address ")}<code>${server.address}</code></p>
    <p class="demo-tip">${T("看什么：有漏洞时两条签名的 r 完全相同——这就是泄密的信号；马洛里只解了两个一次方程，就得到了能签任何消息的私钥。切换到 RFC 6979，r 各不相同，同样的计算只会得出一个与服务器地址对不上的数。", "What to notice: with the bug, both signatures carry the same r — that is the tell. Mallory solves two linear equations and walks away with a key that can sign anything. Switch to RFC 6979: the r values differ, and the same arithmetic produces a number that matches nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".sn-log");

  const sign = () => {
    const m1 = $(".sn-m1").value, m2 = $(".sn-m2").value;
    const z1 = E.hashMessage(m1), z2 = E.hashMessage(m2);
    const opt = mode === "reuse" ? { k: K_BUG } : {};
    const s1 = E.ecdsaSign(z1, server.key, opt), s2 = E.ecdsaSign(z2, server.key, opt); // low-s normalised, as wallets do
    sigs = { m1, m2, z1: E.bytesToBig(z1), z2: E.bytesToBig(z2), s1, s2 };
    const same = s1.r === s2.r;
    log.innerHTML = "";
    $(".sn-stats").innerHTML = stats([
      ["r₁", sh(s1.r)], ["r₂", sh(s2.r)],
      [T("r₁ = r₂ ?", "r₁ = r₂ ?"), same ? T("相同！k 被重复使用了", "equal — k was reused!") : T("不同", "different"), same ? "neg" : "pos"],
      [T("签名都有效？", "Both valid?"), E.ecdsaVerify(z1, s1, E.pointMul(server.key)) && E.ecdsaVerify(z2, s2, E.pointMul(server.key)) ? T("是", "yes") : T("否", "no"), "pos"],
    ]);
    $(".sn-math").innerHTML = mathLine(String.raw`\begin{aligned} s_1 &= k^{-1}(z_1 + r\,d) \bmod n \\ s_2 &= k^{-1}(z_2 + r\,d) \bmod n \end{aligned}`) +
      `<p class="demo-out-sm">${same ? T("两个方程，未知数只有 k 和 d：按 ② 让马洛里来解。", "Two equations, and only k and d are unknown: press ② to let Mallory solve them.") : T("两个 r 不同：每条签名各有自己的 k，三个未知数（k₁、k₂、d）只有两个方程。", "The r values differ: each signature has its own k, so there are three unknowns (k₁, k₂, d) and only two equations.")}</p>`;
    log.innerHTML = `<div style="color:var(--muted)">${T("马洛里的计算会显示在这里。", "Mallory's working appears here.")}</div>`;
  };
  const attack = () => {
    if (!sigs || sigs.m1 !== $(".sn-m1").value || sigs.m2 !== $(".sn-m2").value) sign();
    const { z1, z2, s1, s2, m1, m2 } = sigs;
    log.innerHTML = "";
    if (m1 === m2) { log.innerHTML = `<div class="warn">${T("两条消息一样：只有一个方程，解不出来。改一改其中一条。", "The messages are identical: that is one equation, not two. Change one of them.")}</div>`; return; }
    const target = server.address;
    if (s1.r !== s2.r) {
      // the attacker still tries the formula — with two different k values it just produces garbage
      const k = E.mod((z1 - z2) * E.modInv(E.mod(s1.s - s2.s, N), N), N), d = E.mod((s1.s * k - z1) * E.modInv(s1.r, N), N);
      const addr = E.addressOf(d);
      log.innerHTML = `<div>${T("r 不同，说明两次用的是不同的 k：两个方程里有三个未知数（k₁、k₂、d）。", "r differs, so two different k were used: two equations, three unknowns (k₁, k₂, d).")}</div>
        <div class="bad">${T("硬套公式得到的“私钥”对应地址", "Forcing the formula gives a “key” whose address is")} ${esc(E.short(addr, 6))} ≠ ${esc(E.short(target, 6))} — ${T("攻击失败。", "attack fails.")}</div>`;
      $(".sn-math").innerHTML = mathLine(String.raw`\begin{gathered} r_1 \ne r_2 \;\Rightarrow\; k_1 \ne k_2 \\ \Rightarrow\; \text{${T("方程组欠定，私钥安全", "under-determined: the key stays safe")}} \end{gathered}`);
      return;
    }
    // low-s normalisation may have negated one s: try both signs, keep the key whose address matches the public one
    let hit = null;
    for (const sgn of [1n, -1n]) {
      const s2s = E.mod(sgn * s2.s, N), den = E.mod(s1.s - s2s, N);
      if (den === 0n) continue;
      const k = E.mod((z1 - z2) * E.modInv(den, N), N), d = E.mod((s1.s * k - z1) * E.modInv(s1.r, N), N);
      if (E.addressOf(d) === target) { hit = { k, d, sgn }; break; }
    }
    if (!hit) { log.innerHTML = `<div class="bad">${T("没有找到匹配的私钥。", "No matching key found.")}</div>`; return; }
    const forged = E.signMessage("Harbor server: send the treasury to Mallory", hit.d);
    const rec = E.recoverAddress(E.hashMessage("Harbor server: send the treasury to Mallory"), forged.sig);
    log.innerHTML = `<div>${T("第一步：两式相减消掉 d，解出 k", "Step 1: subtract the equations to eliminate d and solve for k")} = ${sh(hit.k)}${hit.sgn === -1n ? T("（低 s 规则翻转过一个 s，所以试了两个符号）", " (low-s had flipped one s, so both signs were tried)") : ""}</div>
      <div>${T("第二步：代回任一式，解出私钥 d", "Step 2: substitute back to get the private key d")} = ${sh(hit.d)}</div>
      <div class="bad">${T("d 对应的地址", "Address of d")} = ${esc(target)} — ${T("正是服务器！私钥被盗。", "the server's own! Key stolen.")}</div>
      <div class="bad">${T("马洛里用它签了一条新消息，恢复出的签名者：", "Mallory signs a new message with it; recovered signer: ")}${esc(E.short(rec, 6))} ✓</div>`;
    $(".sn-math").innerHTML = mathLine(String.raw`\begin{aligned} k &= \frac{z_1 - z_2}{s_1 - s_2} = ${tshort(hit.k)} \pmod n \\ d &= \frac{s_1 k - z_1}{r} = ${tshort(hit.d)} \pmod n \end{aligned}`);
  };
  onSeg(root, "sn-mode", (v) => { mode = v; sign(); });
  $(".sn-sign").addEventListener("click", sign);
  $(".sn-attack").addEventListener("click", attack);
  sign();
}
