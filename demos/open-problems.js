// open-problems — hash-based (post-quantum) one-time signatures, for real: Lamport and Winternitz (WOTS, w = 16) over SHA-256,
// from demos/_zk.js. Three tabs: sign and verify with Lamport; sign twice with ONE key and watch a forgery appear (the real
// 256-bit digest leaks enough for a digest nobody signed; a 16-bit toy digest lets Mallory forge a chosen message in a few
// dozen tries); and WOTS, where a checksum stops the "hash one more time" forgery. Keys come from the public seed
// "crypto-path:remi" (teaching keys — public, never use them for anything). No network.
import * as Z from "./_zk.js";
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, tex, esc } from "./_viz.js";

const SEED = "crypto-path:remi";
const M1 = "pay sam 1 ETH", M2 = "pay remi 2 ETH";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let tab = "lamport", bits = 256, reused = true;
  const keys = { 256: Z.lamportKeygen(SEED, 256), 16: Z.lamportKeygen(SEED, 16) };
  const W = Z.wotsKeygen(SEED);
  const hx = (b) => E.short(E.hex0x(b), 5);
  const N = (x) => E.fmtNum(x);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("抗量子的一次性签名：Lamport 与 Winternitz，现场计算", "Quantum-safe one-time signatures: Lamport and Winternitz, computed live")}</div>
    ${seg("op-tab", [["lamport", T("① Lamport 签名", "① Lamport")], ["reuse", T("② 同一把钥匙签两次", "② Sign twice with one key")], ["wots", T("③ Winternitz 与校验和", "③ Winternitz and the checksum")]], tab)}
    <div class="demo-block op-body"></div>
    <p class="demo-tip">${T("试试：在 ① 里改一个字，签名立刻失效；在 ② 里切到 16 位玩具摘要，看马洛里用几十次尝试伪造出“pay mallory 1000 ETH”；在 ③ 里点“再哈希一次”，看校验和怎样拦住伪造。所有哈希都用 SHA-256 现算，密钥来自公开种子，只能教学用。", "Try it: in ① change one character and the signature dies; in ② switch to the 16-bit toy digest and watch Mallory forge “pay mallory 1000 ETH” in a few dozen tries; in ③ press “hash once more” and see the checksum stop the forgery. Every hash is SHA-256, computed live; the keys come from a public seed and are for teaching only.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const body = () => $(".op-body");

  // strip of cells: cls per position
  const strip = (cells) => `<div class="strip" style="display:flex;flex-wrap:wrap;gap:2px;margin:6px 0">${cells.map((c) => `<span class="strip-cell ${c.cls}" title="${esc(c.t)}" style="min-width:${c.w || 18}px;height:18px;font-size:10px;text-align:center;line-height:18px">${c.txt ?? ""}</span>`).join("")}</div>`;

  /* ---------------- tab 1: Lamport ---------------- */
  const drawLamport = () => {
    const K = keys[256];
    body().innerHTML = `
      <div class="demo-row"><span class="demo-label">${T("要签的消息", "Message to sign")}</span><input class="demo-inp op-msg" value="${esc(M1)}" style="flex:1;min-width:180px"></div>
      <div class="demo-row"><span class="demo-label">${T("验证时用的消息", "Message the verifier checks")}</span><input class="demo-inp op-chk" value="${esc(M1)}" style="flex:1;min-width:180px"></div>
      <div class="op-l-out"></div>`;
    const run = () => {
      const m = $(".op-msg").value, c = $(".op-chk").value;
      const sg = Z.lamportSign(K, m), ok = Z.lamportVerify(K, c, sg);
      const d = sg.digestBits, dc = Z.lamportSign({ sk: K.sk.slice(0, 16) }, c).digestBits; // first 16 bits of the checked digest
      const cells = [...d.slice(0, 16)].map((b, i) => ({ cls: dc[i] === b ? "on" : "lose", txt: b, t: `bit ${i}` }));
      $(".op-l-out").innerHTML = `
        ${stats([
          [T("私钥", "Secret key"), `${N(K.sizes.sk)} B`, "acc"],
          [T("公钥", "Public key"), `${N(K.sizes.pk)} B`, "acc"],
          [T("签名", "Signature"), `${N(sg.bytes)} B`, "acc"],
          [T("验证结果", "Verifies?"), ok ? T("通过 ✓", "yes ✓") : T("失败 ✗", "no ✗"), ok ? "pos" : "neg"],
        ])}
        <div class="demo-meta">${T("SHA-256(消息) 的前 16 位；每一位决定公开这一格的哪一个秘密（0 号或 1 号）。红色 = 验证者要检查的那一位与签名时不同。", "The first 16 bits of SHA-256(message); each bit decides which of the two secrets at that position is revealed (secret 0 or secret 1). Red = the verifier's bit differs from the signed one.")}</div>
        ${strip(cells)}
        <div class="kv"><span class="k">${T("公钥指纹 H(pk)", "Public-key fingerprint H(pk)")}</span><span class="v"><code>${E.short(K.pkHash, 8)}</code></span></div>
        <div class="kv"><span class="k">${T("第 0 位公开的秘密", "Secret revealed at bit 0")}</span><span class="v"><code>${hx(sg.sig[0])}</code> → H = <code>${hx(K.pk[0][+d[0]])}</code></span></div>
        ${mathLine(String.raw`\text{${T("验证", "verify")}}: \; H(\sigma_i) \overset{?}{=} \mathsf{pk}_i[b_i] \quad i = 0, \dots, 255`)}
        ${mathLine(String.raw`|\mathsf{pk}| = 2 \times 256 \times 32 = 16{,}384 \text{ B}, \quad |\sigma| = 256 \times 32 = 8{,}192 \text{ B}`)}`;
    };
    body().querySelectorAll("input").forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ---------------- tab 2: key reuse ---------------- */
  const drawReuse = () => {
    body().innerHTML = `
      <div class="demo-row"><span class="demo-label">${T("摘要长度", "Digest size")}</span>${seg("op-bits", [["256", T("真实：256 位", "real: 256 bits")], ["16", T("玩具：16 位", "toy: 16 bits")]], String(bits))}</div>
      <div class="demo-row"><span class="demo-label">${T("第二条消息用", "The second message is signed with")}</span>${seg("op-reuse", [["same", T("同一把钥匙（违规）", "the same key (the mistake)")], ["fresh", T("一把新钥匙（正确）", "a fresh key (the rule)")]], reused ? "same" : "fresh")}</div>
      <div class="op-r-out"></div>`;
    onSeg(root, "op-bits", (v) => { bits = +v; run(); });
    onSeg(root, "op-reuse", (v) => { reused = v === "same"; run(); });
    const run = () => {
      const K = keys[bits];
      const out = $(".op-r-out");
      if (!reused) {
        const s1 = Z.lamportSign(K, M1), K2 = Z.lamportKeygen(SEED + ":2", bits), s2 = Z.lamportSign(K2, M2);
        out.innerHTML = `${stats([
          [T("第一把钥匙泄露的格子", "Positions where key 1 leaks both secrets"), "0", "pos"],
          [T("两条签名都通过", "Both signatures verify"), Z.lamportVerify(K, M1, s1) && Z.lamportVerify(K2, M2, s2) ? T("是", "yes") : T("否", "no"), "pos"],
          [T("马洛里能伪造", "Mallory can forge"), T("不能", "no"), "pos"],
        ])}
        <p class="demo-meta">${T(`每把钥匙只签一条消息：每一格只公开了一个秘密，另一个秘密仍然只有雷米知道。代价是：每签一次都要发布一把新的 ${N(K.sizes.pk)} 字节公钥——这就是 XMSS 和 SLH-DSA 要用默克尔树把成千上万把一次性钥匙捆成一把“多次”钥匙的原因。`, `Each key signs one message: at every position only one secret is public and the other is still Remi's alone. The price: every signature needs a fresh ${N(K.sizes.pk)}-byte public key, which is why XMSS and SLH-DSA bind thousands of one-time keys under one Merkle root.`)}</p>`;
        return;
      }
      const f = Z.lamportForgeryAfterTwo(K, M1, M2);
      const d1 = Z.lamportSign(K, M1).digestBits, d2 = Z.lamportSign(K, M2).digestBits;
      const show = Math.min(bits, 64);
      const cells = Array.from({ length: show }, (_, i) => ({ cls: d1[i] !== d2[i] ? "lose" : "", txt: bits === 16 ? d1[i] + "/" + d2[i] : "", w: bits === 16 ? 30 : 9, t: d1[i] !== d2[i] ? T("两个秘密都已公开", "both secrets public") : T("只公开了一个", "one secret public") }));
      const forged = f.forgedMessage;
      out.innerHTML = `
        <div class="demo-meta">${T(`同一把 Lamport 钥匙签了“${M1}”和“${M2}”。两个摘要在哪一位不同，那一格的两个秘密就都公开了（红色）。`, `One Lamport key signed “${M1}” and “${M2}”. Wherever the two digests differ, both secrets of that position are now public (red).`)}${bits === 256 ? T("（只画出前 64 位）", " (first 64 of 256 bits shown)") : ""}</div>
        ${strip(cells)}
        ${stats([
          [T("两个秘密都泄露的格子", "Positions with both secrets public"), `${f.knownBoth} / ${bits}`, "neg"],
          [T("仍被锁定的格子 c", "Positions still pinned, c"), String(f.constrained), "acc"],
          [T("伪造一个没人签过的摘要", "Forge a digest nobody signed"), f.digestForgeryVerifies ? T("通过 ✗", "verifies ✗") : T("失败", "fails"), f.digestForgeryVerifies ? "neg" : "pos"],
          [T("伪造一条指定消息的期望尝试次数", "Expected tries to forge a chosen message"), bits === 256 ? tex(String.raw`2^{${f.constrained}}`) : N(f.expectedTries), bits === 256 ? "pos" : "neg"],
        ])}
        ${mathLine(String.raw`\E[\text{${T("尝试次数", "tries")}}] = 2^{c} = 2^{${f.constrained}}${bits === 16 ? " = " + f.expectedTries : String.raw` \approx ${(2 ** f.constrained).toExponential(1).replace("e+", String.raw` \times 10^{`)}}`}`)}
        ${bits === 16
          ? `<div class="demo-log">${forged ? `<div class="bad">${T(`马洛里试到第 ${f.tries} 条：“${esc(forged)}”——它的 16 位摘要恰好只用到已公开的秘密。`, `Mallory's try number ${f.tries}: “${esc(forged)}” — its 16-bit digest only needs secrets that are already public.`)}</div><div class="bad">lamportVerify(pk, “${esc(forged)}”, σ) → ${f.messageForgeryVerifies} ${T("✗ 一条雷米从没签过的付款，验证通过", "✗ a payment Remi never signed verifies")}</div>` : `<div class="warn">${T("这次搜索没找到。", "No forgery found in this search.")}</div>`}</div>`
          : `<p class="demo-meta">${T(`真实的 256 位摘要里，有 ${f.knownBoth} 格的两个秘密都已公开：马洛里已经能拼出一个“没人签过”的摘要的有效签名（上面那格）。要让一条<strong>指定</strong>的消息命中，还得让剩下 ${f.constrained} 格的位碰巧对上，约需 2^${f.constrained} 次尝试——今天做不到。但每多签一次，锁定的格子就少一半左右，第三、第四次签名之后这道防线就会塌掉。规则只有一条：一把钥匙只签一次。`, `With the real 256-bit digest, ${f.knownBoth} positions have both secrets public, so Mallory can already assemble a valid signature on a digest nobody signed (above). Hitting a <strong>chosen</strong> message still needs the other ${f.constrained} bits to line up by luck, about 2^${f.constrained} tries: out of reach today. But each extra signature roughly halves the pinned positions, and after a third or fourth signature that margin collapses. The rule is simple: one key, one signature.`)}</p>`}`;
    };
    run();
  };

  /* ---------------- tab 3: WOTS ---------------- */
  const drawWots = () => {
    body().innerHTML = `
      <div class="demo-row"><span class="demo-label">${T("要签的消息", "Message to sign")}</span><input class="demo-inp op-wmsg" value="${esc(M1)}" style="flex:1;min-width:180px"></div>
      <div class="demo-btns"><button type="button" class="demo-btn op-bump">${T("马洛里：把第一条链再哈希一次", "Mallory: hash the first chain once more")}</button></div>
      <div class="op-w-out"></div>`;
    let bumped = false;
    const run = () => {
      const m = $(".op-wmsg").value;
      const dg = Z.wotsDigits(m), sg = Z.wotsSign(W, m), ok = Z.wotsVerify(W, m, sg);
      const cells = dg.digits.map((d, i) => ({ cls: i >= 64 ? "win" : "", txt: d.toString(16), w: 14, t: i >= 64 ? T("校验和位", "checksum digit") : `digit ${i}` }));
      let attack = "";
      if (bumped) {
        const a = Z.wotsBumpAttack(W, m, sg);
        attack = `<div class="demo-log">
          <div class="warn">${T(`马洛里把第 ${a.bumpedDigit} 条链的签名值再哈希一次，于是这一位从 ${dg.msgDigits[a.bumpedDigit]} 变成 ${a.forgedDigits[a.bumpedDigit]}——任何人都做得到，不需要私钥。`, `Mallory hashes chain ${a.bumpedDigit}'s signature value once more, so that digit rises from ${dg.msgDigits[a.bumpedDigit]} to ${a.forgedDigits[a.bumpedDigit]}. Anyone can do this; no secret is needed.`)}</div>
          <div class="${a.withoutChecksumVerifies ? "bad" : "ok"}">${T("只检查 64 位消息：", "Checking only the 64 message digits: ")}${a.withoutChecksumVerifies ? T("通过 ✗（伪造成功）", "verifies ✗ (forgery)") : T("失败", "fails")}</div>
          <div class="${a.withChecksumVerifies ? "bad" : "ok"}">${T("加上 3 位校验和一起检查：", "Checking the 3 checksum digits too: ")}${a.withChecksumVerifies ? T("通过 ✗", "verifies ✗") : T("失败 ✓（校验和变小了，而把链往回算需要私钥）", "fails ✓ (the checksum went down, and walking a chain backwards needs the secret)")}</div>
        </div>`;
      }
      $(".op-w-out").innerHTML = `
        <div class="demo-meta">${T("SHA-256(消息) 写成 64 个十六进制位，每一位 d 表示“从秘密出发哈希 d 次”；最后 3 位（绿色）是校验和。", "SHA-256(message) as 64 hex digits; digit d means “hash the secret d times”. The last 3 digits (green) are the checksum.")}</div>
        ${strip(cells)}
        ${stats([
          [T("消息位之和的补数 C", "Checksum C"), N(dg.checksum), "acc"],
          [T("公钥 / 签名", "Public key / signature"), `${N(W.sizes.pk)} B / ${N(sg.bytes)} B`, "acc"],
          [T("压缩后的公钥", "Hashed public key"), `${W.sizes.pkCompressed} B`, "acc"],
          [T("验证结果", "Verifies?"), ok ? T("通过 ✓", "yes ✓") : T("失败 ✗", "no ✗"), ok ? "pos" : "neg"],
        ])}
        ${mathLine(String.raw`C = \sum_{i=0}^{63} (15 - d_i) = ${dg.checksum} \;\to\; [${dg.digits.slice(64).join(", ")}], \qquad H^{15 - d_i}(\sigma_i) \overset{?}{=} \mathsf{pk}_i`)}
        ${attack}`;
    };
    $(".op-wmsg").addEventListener("input", () => { bumped = false; run(); });
    $(".op-bump").addEventListener("click", () => { bumped = true; run(); });
    run();
  };

  const draw = () => (tab === "lamport" ? drawLamport() : tab === "reuse" ? drawReuse() : drawWots());
  onSeg(root, "op-tab", (v) => { tab = v; draw(); });
  draw();
}
