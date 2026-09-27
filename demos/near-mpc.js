// near-mpc — a threshold-signing toy for chain signatures. A root key is Shamir-split among n nodes (real arithmetic over
// the prime 2^127 − 1, _eth.shamirSplit/shamirCombine); per-account keys use additive derivation pk_acct = pk_root + ε·G
// with ε = keccak256(account ‖ "," ‖ path) (simplified from the docs); the derived key signs for real on secp256k1.
// Unlike real threshold ECDSA/EdDSA, this toy REASSEMBLES the root key so you can see the arithmetic. No network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const N = E.CURVE.n;
  const rootKey = E.demoKey("crypto-path:near-mpc-root") % E.SHAMIR_P;
  const rootPub = E.pointMul(rootKey);
  let acct = "remi.near", path = "bitcoin-1", vals = {}, online = new Set([1, 2, 3, 4, 5]);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("链签名玩具：t-of-n 门限签名 + 按账户派生地址", "Chain-signature toy: t-of-n threshold signing + per-account derived addresses")}</div>
    <div class="demo-grid">
      ${slider("mpc-n", T("MPC 节点数 n", "MPC nodes n"), 3, 9, 1, 5)}
      ${slider("mpc-t", T("门限 t", "Threshold t"), 2, 9, 1, 3)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("发起调用的 NEAR 账户", "Calling NEAR account")}</span>
      ${seg("mpc-acct", [["remi.near", "remi.near"], ["sam.near", "sam.near"], ["mallory.near", "mallory.near"]], acct)}</div>
    <div class="demo-row"><span class="demo-label">${T("路径", "Path")}</span>
      ${seg("mpc-path", [["bitcoin-1", "bitcoin-1"], ["ethereum-1", "ethereum-1"]], path)}</div>
    <div class="demo-label">${T("点节点切换在线 / 离线", "Click a node to toggle online / offline")}</div>
    <div class="demo-btns mpc-nodes"></div>
    <div class="demo-btns"><button type="button" class="demo-btn on mpc-sign">${T("请求签名", "Request a signature")}</button></div>
    <div class="mpc-math"></div>
    <div class="mpc-stats"></div>
    <div class="demo-log mpc-log"></div>
    <p class="demo-tip">${T("试试：关掉节点直到在线数小于 t——拼出来的密钥是错的，签名恢复出别的地址。再换成 mallory.near：派生地址完全不同，马洛里永远只能拿到自己地址的签名。注意这个玩具会把根密钥拼回来，真实的门限签名从不这样做。", "Try it: switch nodes off until fewer than t are online — the reassembled key is wrong and the signature recovers some other address. Then switch to mallory.near: the derived address is completely different, so Mallory can only ever get signatures for Mallory's own addresses. Note that this toy reassembles the root key; real threshold signing never does.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".mpc-log");

  const derive = (account, p) => {
    const eps = E.mod(E.bytesToBig(E.keccak256(E.utf8(account + "," + p))), N);
    const pub = E.pointAddFast(rootPub, E.pointMul(eps));
    const addr = p.startsWith("ethereum") ? E.addressFromPubkey(pub) : E.hex0x(E.hash160(E.pubkeyBytes(pub, true)));
    return { eps, pub, addr };
  };
  const nodesHtml = () => {
    const n = vals["mpc-n"];
    for (let i = 1; i <= 9; i++) if (i > n) online.delete(i);
    $(".mpc-nodes").innerHTML = Array.from({ length: n }, (_, k) => k + 1).map((i) => `<button type="button" class="demo-btn mpc-node${online.has(i) ? " on" : ""}" data-node="${i}">${T("节点", "node")} ${i}${online.has(i) ? " ●" : " ○"}</button>`).join("");
  };
  const info = () => {
    const d = derive(acct, path);
    $(".mpc-math").innerHTML = mathLine(String.raw`\epsilon = H(\texttt{${acct}} \,\|\, \texttt{${path}})`) + mathLine(String.raw`\mathsf{pk}_{\text{acct}} = \mathsf{pk}_{\text{root}} + \epsilon G`)
      + mathLine(String.raw`s = f(0) = \sum_{j \in S} f(j) \prod_{m \in S,\, m \ne j} \frac{m}{m - j}`) + mathLine(String.raw`|S| = ${Math.min(online.size, vals["mpc-t"])} \text{ ${T("份", "shares")}},\ t = ${vals["mpc-t"]}`);
    return d;
  };
  const sign = () => {
    log.innerHTML = "";
    const n = vals["mpc-n"], t = Math.min(vals["mpc-t"], n);
    const { shares } = E.shamirSplit(rootKey, n, t, E.rng(11));
    const avail = shares.filter((s) => online.has(Number(s.x)));
    const d = info();
    const kind = path.startsWith("ethereum") ? T("以太坊地址", "Ethereum address") : T("比特币 P2WPKH 见证程序（压缩公钥的 hash160）", "Bitcoin P2WPKH witness program (hash160 of the compressed key)");
    logLine(log, T(`${acct} 调用签名合约：路径 "${path}"。${kind}（任何人都能从公开数据算出）：${E.short(d.addr, 8)}`, `${acct} calls the signer contract with path "${path}". ${kind} (anyone can compute it from public data): ${E.short(d.addr, 8)}`));
    const used = avail.slice(0, t);
    const s = E.shamirCombine(used);
    const derivedKey = E.mod(s + d.eps, N);
    const digest = E.keccak256(E.utf8(`harbor payout #1 via ${path}`));
    const sig = E.ethSign(digest, derivedKey);
    const recPub = E.recoverPubkey(digest, sig);
    const ok = E.pointEq(recPub, d.pub);
    const pubOk = E.pointEq(E.pointMul(E.mod(rootKey + d.eps, N)), d.pub);
    logLine(log, T(`在线节点 ${avail.length} 个，门限 t = ${t}；用了节点 ${used.map((x) => x.x).join("、")} 的份额。`, `${avail.length} nodes online, threshold t = ${t}; using the shares of nodes ${used.map((x) => x.x).join(", ")}.`), avail.length >= t ? "" : "warn");
    if (ok) logLine(log, T("签名恢复出的公钥 = 派生公钥 ✓ —— 这笔交易在目标链上就是一个普通的有效签名。", "The signature recovers the derived public key ✓ — on the target chain this is an ordinary valid signature."), "ok");
    else logLine(log, T(`份额不够 t 个：拉格朗日插值得到的是另一个数，签名恢复出错误的公钥 ✗。t − 1 个份额对根密钥一无所知。`, `Fewer than t shares: Lagrange interpolation yields some other number and the signature recovers the wrong public key ✗. t − 1 shares reveal nothing about the root key.`), "bad");
    logLine(log, T(`检验：(根私钥 + ε)·G 与 pk_root + ε·G 相等 ${pubOk ? "✓" : "✗"}（加法派生）。`, `Check: (root key + ε)·G equals pk_root + ε·G ${pubOk ? "✓" : "✗"} (additive derivation).`), pubOk ? "ok" : "bad");
    if (acct === "mallory.near") logLine(log, T("签名合约把“调用者”写进 ε：马洛里就算填上雷米的路径，拿到的也只是马洛里自己的派生地址的签名。", "The signer contract puts the caller into ε: even with Remi's path string, Mallory only ever gets signatures for Mallory's own derived address."), "warn");
    $(".mpc-stats").innerHTML = stats([
      [T("在线节点", "Nodes online"), `${avail.length} / ${n}`, avail.length >= t ? "pos" : "neg"],
      [T("门限 t", "Threshold t"), String(t)],
      [T("签名", "Signature"), ok ? T("有效 ✓", "valid ✓") : T("无效 ✗", "invalid ✗"), ok ? "pos" : "neg"],
      [T("派生地址", "Derived address"), E.short(d.addr, 6)],
    ]);
  };
  bindSliders(root, { "mpc-n": (v) => String(v), "mpc-t": (v) => String(v) }, (v) => {
    vals = v; if (vals["mpc-t"] > vals["mpc-n"]) { vals["mpc-t"] = vals["mpc-n"]; root.querySelector("#mpc-t").value = vals["mpc-n"]; root.querySelector("#mpc-t-v").textContent = String(vals["mpc-n"]); }
    nodesHtml(); sign();
  });
  $(".mpc-nodes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-node]"); if (!b) return;
    const i = Number(b.dataset.node); if (online.has(i)) online.delete(i); else online.add(i);
    nodesHtml(); sign();
  });
  onSeg(root, "mpc-acct", (v) => { acct = v; sign(); });
  onSeg(root, "mpc-path", (v) => { path = v; sign(); });
  $(".mpc-sign").addEventListener("click", sign);
}
