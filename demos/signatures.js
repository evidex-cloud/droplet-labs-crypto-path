// signatures — sign a message the Ethereum way (EIP-191 personal_sign) with a teaching key, then verify it like a wallet or a
// contract does: recover the signer's address from (digest, r, s, v) and compare. Edit the message or the signature → fail.
// Real secp256k1 ECDSA (RFC 6979 nonces, low-s) from _eth.js. Teaching keys are public: never fund them.
import * as E from "./_eth.js";
import { seg, onSeg, hexFields, stats, mathLine, esc } from "./_viz.js";

const N = E.CURVE.n;
const MSG = "Harbor build 0.9.0 sha256:45c1f297b84515bfdde8df388174b5d5de3ce85a0e40daeaf2f3a6382ef9f3d3";
const hx = (x) => x.toString(16).padStart(64, "0");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), mal = E.cast("mallory");
  let signer = "remi", sig = null, signedMsg = "", note = "";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("签名与恢复：谁签了这条消息？", "Sign and recover: who signed this message?")}</div>
    <div class="demo-row"><span class="demo-label">${T("用谁的教学密钥签名", "Sign with whose teaching key")}</span>
      ${seg("sg-who", [["remi", T("雷米", "Remi")], ["mallory", T("马洛里", "Mallory")]], signer)}</div>
    <div class="demo-field"><label class="demo-label" for="sg-msg">${T("消息（签名之后再改改看）", "Message (edit it after signing)")}</label>
      <textarea class="demo-ta sg-msg" id="sg-msg" rows="2" spellcheck="false" style="font-family:var(--mono);font-size:13px">${esc(MSG)}</textarea></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on sg-sign">${T("签名", "Sign")}</button>
      <button type="button" class="demo-btn sg-flip">${T("把 s 翻转一位", "Flip one bit of s")}</button>
      <button type="button" class="demo-btn sg-twin">${T("换成“孪生签名”(r, n − s)", "Use the twin (r, n − s)")}</button>
      <button type="button" class="demo-btn sg-reset">${T("恢复原消息", "Restore the message")}</button>
    </div>
    <div class="demo-block sg-sig"></div>
    <div class="sg-stats"></div>
    <div class="sg-math"></div>
    <div class="demo-out sg-out"></div>
    <p class="demo-meta">${T("教学密钥，公开可见，切勿存入资金。雷米的地址 ", "Teaching keys — public, never fund them. Remi's address ")}<code>${remi.address}</code></p>
    <p class="demo-tip">${T("试试：签名后把 0.9.0 改成 0.9.1——签名没动，恢复出的却是一个陌生地址；换马洛里签名，签名本身完全有效，只是恢复出来的是马洛里。验证从不问“签名对不对”，只问“是谁签的”。", "Try it: sign, then change 0.9.0 to 0.9.1 — the signature is untouched, yet it recovers a stranger's address. Sign as Mallory: the signature is perfectly valid, it just recovers Mallory. Verification never asks “is this a signature?”, only “whose signature is it?”")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const sign = () => {
    const who = signer === "remi" ? remi : mal;
    signedMsg = $(".sg-msg").value;
    const s = E.signMessage(signedMsg, who.key);
    sig = { r: s.r, s: s.s, v: s.v };
    note = T(`已用${signer === "remi" ? "雷米" : "马洛里"}的密钥签名。`, `Signed with ${signer === "remi" ? "Remi's" : "Mallory's"} key.`);
    draw();
  };
  const draw = () => {
    const msg = $(".sg-msg").value, digest = E.hashMessage(msg), len = E.utf8(msg).length;
    if (!sig) return;
    $(".sg-sig").innerHTML = `<div class="demo-label">${T("65 字节签名 = r ‖ s ‖ v", "65-byte signature = r ‖ s ‖ v")}</div>` +
      hexFields([{ hex: hx(sig.r), label: "r", cls: 1 }, { hex: hx(sig.s), label: "s", cls: 3 }, { hex: sig.v.toString(16), label: "v", cls: 2 }], { wrap: 70 });
    let rec = null, err = null;
    try { rec = E.recoverAddress(digest, { r: sig.r, s: sig.s, yParity: sig.v - 27 }); } catch (e) { err = e.message; }
    const ok = rec === remi.address, highS = sig.s > N / 2n;
    $(".sg-stats").innerHTML = stats([
      [T("待签摘要（EIP-191）", "Digest signed (EIP-191)"), E.short(E.hex0x(digest), 6)],
      [T("恢复出的地址", "Recovered address"), rec ? E.short(rec, 6) : T("恢复失败", "recovery failed"), ok ? "pos" : "neg"],
      [T("是雷米吗？", "Is it Remi?"), ok ? T("是 ✓", "yes ✓") : T("不是 ✗", "no ✗"), ok ? "pos" : "neg"],
      [T("s 在低半区（EIP-2）？", "Low s (EIP-2)?"), highS ? T("否：交易会被拒", "no: a tx would be rejected") : T("是", "yes"), highS ? "neg" : ""],
    ]);
    $(".sg-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{prefix} &= \texttt{0x19} \,\|\, \text{"Ethereum Signed} \\ &\qquad \text{Message:\textbackslash n${len}"} \\ z &= \text{keccak256}(\text{prefix} \,\|\, m) \\ Q &= r^{-1}(sR - zG) \end{aligned}`);
    const changed = msg !== signedMsg;
    $(".sg-out").innerHTML = `${esc(note)}<br>` + (err
      ? T(`这组 (r, s, v) 在曲线上找不到对应的点：${esc(err)}`, `No curve point fits this (r, s, v): ${esc(err)}`)
      : ok
        ? (highS ? T("孪生签名 (r, n − s) 同样能恢复出雷米——ecrecover 接受它，但 EIP-2 规定交易里的 s 必须 ≤ n/2，OpenZeppelin 的 ECDSA 库也会拒绝。", "The twin (r, n − s) also recovers Remi — ecrecover accepts it, but EIP-2 requires s ≤ n/2 in transactions and OpenZeppelin's ECDSA library rejects it too.")
          : T("恢复出的地址等于雷米公布的地址：这条消息确实是雷米批准的，一个字节都没改。", "The recovered address equals Remi's published address: Remi approved exactly this message, byte for byte."))
        : changed
          ? T(`消息被改过：新摘要配旧签名，恢复出的是 ${rec}，不是雷米。`, `The message changed: a new digest with the old signature recovers ${rec}, not Remi.`)
          : T(`签名有效，但签名者是 ${rec}——不是雷米。`, `A valid signature, but by ${rec} — not Remi.`));
  };
  onSeg(root, "sg-who", (v) => { signer = v; sign(); });
  $(".sg-sign").addEventListener("click", sign);
  $(".sg-msg").addEventListener("input", draw);
  $(".sg-flip").addEventListener("click", () => { if (!sig) sign(); sig = { ...sig, s: sig.s ^ 1n }; note = T("s 的最低位被翻转了。", "The lowest bit of s was flipped."); draw(); });
  $(".sg-twin").addEventListener("click", () => { if (!sig) sign(); sig = { r: sig.r, s: N - sig.s, v: sig.v === 27 ? 28 : 27 }; note = T("换成了孪生签名：s → n − s，v 翻转。", "Switched to the twin: s → n − s and v flipped."); draw(); });
  $(".sg-reset").addEventListener("click", () => { $(".sg-msg").value = MSG; draw(); });
  sign();
}
