// accounts-state-replay — why a signed transaction can't be spent twice: the account nonce.
// Real: Remi's signed type-2 transaction (hash 0x9116…e632), signature recovery of tampered copies. Simulated node, no network.
import * as E from "./_eth.js";
import { logLine, esc } from "./_viz.js";

const BASE_FEE = 5000000n; // 0.005 gwei, illustrative Base level

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam");
  const tx = { type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" };
  const signed = E.signTx(tx, remi.key);
  // a copy with one field changed but the ORIGINAL signature kept (what a tamperer can do without Remi's key)
  const tampered = (field, val) => {
    const f = { ...tx, [field]: val };
    const body = [BigInt(f.chainId), BigInt(f.nonce), f.maxPriorityFeePerGas, f.maxFeePerGas, BigInt(f.gasLimit), f.to, f.value, "0x", [], signed.yParity, signed.r, signed.s];
    return "0x" + E.hex(E.concat(Uint8Array.of(2), E.rlpEncode(body)));
  };
  const attempts = {
    first: { raw: signed.raw, zh: "雷米广播这笔签好的交易", en: "Remi broadcasts the signed transaction", chain: 8453n },
    again: { raw: signed.raw, zh: "马洛里把同样的字节再广播一次", en: "Mallory re-broadcasts the same bytes", chain: 8453n },
    nonce: { raw: tampered("nonce", 1), zh: "马洛里把 nonce 改成 1，签名原样保留", en: "Mallory edits the nonce to 1, keeps the signature", chain: 8453n },
    chain: { raw: signed.raw, zh: "马洛里把它拿到以太坊主网（链 ID 1）去广播", en: "Mallory broadcasts it on Ethereum mainnet (chain id 1)", chain: 1n },
  };

  let acct;
  const reset = () => { acct = { [remi.address]: { nonce: 0n, balance: 20000000000000000n }, [sam.address]: { nonce: 0n, balance: 10000000000000000n } }; };
  reset();

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("重放一笔已签名的交易：nonce 挡在门口", "Replaying a signed transaction: the nonce stands at the door")}</div>
    <div class="kv"><span class="k">${T("雷米的交易", "Remi's transaction")}</span><span class="v"><code>${E.short(signed.raw, 10)}</code></span>
      <span class="k">${T("交易哈希", "tx hash")}</span><span class="v hl"><code>${E.short(signed.hash, 8)}</code></span>
      <span class="k">${T("签名里锁定的", "Locked by the signature")}</span><span class="v">chainId 8453 · nonce 0 · 0.005 ETH → ${T("萨姆", "Sam")}</span></div>
    <div class="demo-btns">${Object.keys(attempts).map((k) => `<button type="button" class="demo-btn" data-try="${k}">${T(attempts[k].zh, attempts[k].en)}</button>`).join("")}
      <button type="button" class="demo-btn rp-reset">${T("重置", "Reset")}</button></div>
    <div class="rp-state"></div>
    <div class="demo-log rp-log"></div>
    <p class="demo-meta">${T("签名与地址恢复为真实计算；节点是模拟的，无网络。教学密钥，公开可见，切勿存入资金。", "Signatures and address recovery are real; the node is simulated, no network. Teaching key — public, never fund it.")}</p>
    <p class="demo-tip">${T("按顺序试四个按钮：第一次成功后，同样的字节因为 nonce 已经用过被拒绝；改 nonce 会让签名恢复出一个陌生地址；换一条链则连链 ID 都对不上。", "Try the four buttons in order: after the first succeeds, the same bytes fail because nonce 0 is used up; editing the nonce makes the signature recover a stranger's address; another chain rejects the chain id.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".rp-log");
  const draw = () => {
    const r = acct[remi.address], s = acct[sam.address];
    $(".rp-state").innerHTML = `<table><thead><tr><th>${T("账户", "Account")}</th><th>nonce</th><th>balance (ETH)</th></tr></thead><tbody>
      <tr><td>${T("雷米", "Remi")} <code>${E.short(remi.address, 4)}</code></td><td>${r.nonce}</td><td>${E.formatEther(r.balance)}</td></tr>
      <tr><td>${T("萨姆", "Sam")} <code>${E.short(sam.address, 4)}</code></td><td>${s.nonce}</td><td>${E.formatEther(s.balance)}</td></tr></tbody></table>`;
  };
  const run = (k) => {
    const a = attempts[k], d = E.decodeRawTx(a.raw);
    const who = acct[d.from] || { nonce: 0n, balance: 0n };
    const lines = [`<b>${esc(T(a.zh, a.en))}</b>`];
    lines.push(`${T("恢复出的发送方：", "recovered sender: ")}<code>${E.short(d.from, 6)}</code>${d.from === remi.address ? T("（雷米）", " (Remi)") : T("（陌生地址，没有 ETH）", " (a stranger, holds no ETH)")}`);
    let why = null;
    if (d.chainId !== a.chain) why = T(`链 ID 不符：交易写的是 ${d.chainId}，这个节点是 ${a.chain}`, `wrong chain: the tx says ${d.chainId}, this node is ${a.chain}`);
    else if (d.nonce < who.nonce) why = T(`nonce 太低：交易写的是 ${d.nonce}，账户已经用到 ${who.nonce}`, `nonce too low: the tx says ${d.nonce}, the account is already at ${who.nonce}`);
    else if (who.balance < 21000n * d.maxFeePerGas + d.value) why = T("这个发送方的余额付不起 value + Gas 上限 × maxFee", "this sender's balance cannot cover value + gas limit × maxFee");
    else if (d.nonce > who.nonce) why = T(`nonce 有空缺（${who.nonce} 还没用），只能排队等待`, `nonce gap (${who.nonce} is still unused) — it can only wait in the queue`);
    if (why) { logLine(log, lines.join(" · ") + ` · ✗ ${why}`, "bad"); return; }
    const fee = 21000n * (BASE_FEE + d.maxPriorityFeePerGas);
    who.nonce += 1n; who.balance -= d.value + fee; acct[sam.address].balance += d.value;
    logLine(log, lines.join(" · ") + ` · ✓ ${T("接受：雷米的 nonce 0 → 1", "accepted: Remi's nonce 0 → 1")}`, "ok");
    draw();
  };
  root.querySelectorAll("[data-try]").forEach((b) => b.addEventListener("click", () => run(b.dataset.try)));
  $(".rp-reset").addEventListener("click", () => { reset(); log.innerHTML = ""; draw(); });
  draw();
}
