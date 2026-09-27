// agent-payments — build one x402 V2 "exact" payment for real: Chartroom's quote → EIP-3009 typed data → EIP-712 digest →
// signature with the harbourmaster's teaching key → PAYMENT-SIGNATURE payload → facilitator /verify and a simulated /settle.
// Then try the attacks (edit the value, redirect to Mallory, wrong domain name, replay, late use): each is checked by
// recomputing the digest and recovering the signer, exactly as the USDC contract does. Hashes and signatures are real;
// the network (facilitator, settlement, balances) is simulated — no network.
import * as E from "./_eth.js";
import { jsonView, hexFields, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, esc } from "./_viz.js";

const T0 = 1790510400; // fixed example clock: 2026-09-27 12:00:00 UTC, so the lesson's numbers reproduce
const NET = {
  base: { caip: "eip155:8453", chainId: 8453, token: E.USDC.base, name: "USD Coin" },
  sepolia: { caip: "eip155:84532", chainId: 84532, token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", name: "USDC" },
};
const b64 = (s) => { let bin = ""; for (const x of E.utf8(s)) bin += String.fromCharCode(x); return btoa(bin); };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const hm = E.cast("harbourmaster"), chart = E.cast("chartroom"), mal = E.cast("mallory");
  let net = "base", vals = {}, nonceN = 1, cur = null;
  const used = new Set();
  let balance = 150_000_000n; // the agent's simulated USDC balance in base units (150 USDC)

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("亲手构造一笔 x402 付款：港务长向 Chartroom 买一张海图", "Build an x402 payment: the harbourmaster buys one chart from Chartroom")}</div>
    <div class="demo-row"><span class="demo-label">${T("网络", "Network")}</span>
      ${seg("ap-net", [["base", "Base (eip155:8453)"], ["sepolia", "Base Sepolia (eip155:84532)"]], net)}</div>
    <div class="demo-grid">
      ${slider("ap-price", T("价格（美分）", "Price (cents)"), 0.1, 100, 0.1, 1)}
      ${slider("ap-win", T("有效期（秒）", "Validity window (seconds)"), 10, 600, 10, 60)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn ap-nonce">${T("换一个 nonce 重新签", "New nonce, sign again")}</button></div>
    <div class="demo-block"><div class="demo-label">${T("① 402 报价（PAYMENT-REQUIRED，解码后）", "① The 402 quote (PAYMENT-REQUIRED, decoded)")}</div><div class="ap-quote"></div></div>
    <div class="demo-block"><div class="demo-label">${T("② 待签的 EIP-3009 授权与 EIP-712 摘要", "② The EIP-3009 authorization and its EIP-712 digest")}</div><div class="ap-digest"></div></div>
    <div class="demo-block"><div class="demo-label">${T("③ 签名与 PAYMENT-SIGNATURE 载荷", "③ The signature and the PAYMENT-SIGNATURE payload")}</div><div class="ap-sig"></div></div>
    <div class="demo-block"><div class="demo-label">${T("④ 结算服务商 /verify 与 /settle（模拟）", "④ Facilitator /verify and /settle (simulated)")}</div><div class="ap-verify"></div>
      <div class="demo-btns"><button type="button" class="demo-btn on ap-settle">${T("结算（模拟）", "Settle (simulated)")}</button></div></div>
    <div class="demo-block"><div class="demo-label">${T("⑤ 攻击试验：每一次都重新计算摘要、恢复签名者", "⑤ Attacks: each one recomputes the digest and recovers the signer")}</div>
      <div class="demo-btns">
        <button type="button" class="demo-btn ap-atk" data-atk="double">${T("结算服务商把金额翻倍", "Facilitator doubles the value")}</button>
        <button type="button" class="demo-btn ap-atk" data-atk="redirect">${T("把收款方改成马洛里", "Redirect to Mallory")}</button>
        <button type="button" class="demo-btn ap-atk" data-atk="domain">${T("用错域名称签名", "Sign with the wrong domain name")}</button>
        <button type="button" class="demo-btn ap-atk" data-atk="replay">${T("重放同一份授权", "Replay the same authorization")}</button>
        <button type="button" class="demo-btn ap-atk" data-atk="late">${T("过期后才提交", "Submit after expiry")}</button>
      </div>
      <div class="demo-log ap-log"></div></div>
    <div class="ap-stats"></div>
    <p class="demo-meta">${T("摘要和签名都是真实计算的（教学密钥，公开可见，切勿存入资金）；结算服务商、上链与余额是模拟的，无网络。", "Digests and signatures are computed for real (teaching key — public, never fund it); the facilitator, settlement and balances are simulated, no network.")}</p>
    <p class="demo-tip">${T("试试：先按一次“结算”，再按“重放”；然后把网络切到 Base Sepolia，看域名称从 “USD Coin” 变成 “USDC” 后摘要整个变了。每种攻击都只会得到一个一无所有的签名者，或者一个已经用过的 nonce。", "Try it: press Settle, then Replay; then switch the network to Base Sepolia and watch the whole digest change when the domain name goes from “USD Coin” to “USDC”. Every attack ends with a signer who owns nothing, or a nonce that was already used.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ap-log");

  const typed = (o) => {
    const N = NET[net];
    return E.eip3009TypedData({ from: hm.address, to: o.to, value: o.value, validAfter: 0, validBefore: o.validBefore, nonce: o.nonce, chainId: N.chainId, token: N.token, name: o.name ?? N.name });
  };
  const build = () => {
    const N = NET[net];
    const value = E.toUnits((vals["ap-price"] / 100).toFixed(6));
    const validBefore = T0 + vals["ap-win"];
    const nonce = E.hex0x(E.keccak256(E.utf8(`crypto-path:harbourmaster:chartroom:${nonceN}`)));
    const quote = {
      x402Version: 2,
      resource: { url: "https://api.chartroom.example/v1/tides?area=seal-rock", description: T("潮汐与风力图，一次调用", "Tide and wind chart, one call"), mimeType: "application/json" },
      accepts: [{ scheme: "exact", network: N.caip, amount: value.toString(), asset: N.token, payTo: chart.address, maxTimeoutSeconds: vals["ap-win"], extra: { name: N.name, version: "2" } }],
    };
    const td = typed({ to: chart.address, value, validBefore, nonce });
    const digest = E.typedDataHash(td);
    const sig = E.signTypedData(td, hm.key);
    cur = { quote, td, digest, sig, value, validBefore, nonce };
    const auth = { from: hm.address, to: chart.address, value: value.toString(), validAfter: "0", validBefore: String(validBefore), nonce };
    const payload = { x402Version: 2, accepted: quote.accepts[0], payload: { signature: sig.sig, authorization: auth } };
    cur.payload = payload;

    $(".ap-quote").innerHTML = `<pre class="code"><code>HTTP/1.1 402 Payment Required
PAYMENT-REQUIRED: ${esc(E.short(b64(JSON.stringify(quote)), 22))}</code></pre>${jsonView(quote, { highlight: ["amount", "payTo", "network", "name"] })}
      ${mathLine(String.raw`u = a \times 10^{6} = ${(vals["ap-price"] / 100).toFixed(3)} \times 10^{6} = ${Number(value).toLocaleString("en-US").replace(/,/g, "{,}")}`)}`;
    $(".ap-digest").innerHTML = `${jsonView({ domain: { name: td.domain.name, version: "2", chainId: td.domain.chainId, verifyingContract: td.domain.verifyingContract }, message: auth }, { highlight: ["name", "chainId", "value", "to", "nonce"] })}
      ${hexFields([{ hex: "1901", label: T("前缀 0x19 0x01", "prefix 0x19 0x01"), cls: 5 }, { hex: E.hex0x(E.domainSeparator(td.domain)), label: T("域分隔符", "domain separator"), cls: 4 }, { hex: E.hex0x(E.hashStruct(td.primaryType, td.message, td.types)), label: T("结构哈希（六个字段）", "struct hash (six fields)"), cls: 0 }], { wrap: 70 })}
      <div class="kv"><span class="k">${T("摘要 keccak256(…)", "digest keccak256(…)")}</span><span class="v hl"><code>${E.short(E.hex0x(digest), 10)}</code></span></div>
      <div class="kv"><span class="k">${T("类型哈希", "type hash")}</span><span class="v"><code>${E.short(E.hex0x(E.typeHash("TransferWithAuthorization", td.types)), 8)}</code></span></div>`;
    $(".ap-sig").innerHTML = `${hexFields([{ hex: sig.r.toString(16).padStart(64, "0"), label: "r", cls: 1 }, { hex: sig.s.toString(16).padStart(64, "0"), label: "s", cls: 3 }, { hex: sig.v.toString(16), label: "v", cls: 2 }], { wrap: 70 })}
      ${jsonView(payload, { highlight: ["signature", "nonce", "validBefore"] })}`;
    verify();
  };
  const verify = () => {
    const rec = E.recoverAddress(cur.digest, cur.sig.sig);
    const ok = rec === hm.address, fresh = !used.has(cur.nonce);
    $(".ap-verify").innerHTML = `<div class="kv"><span class="k">${T("恢复出的签名者", "recovered signer")}</span><span class="v ${ok ? "hl" : ""}"><code>${rec}</code></span></div>
      ${jsonView({ isValid: ok && fresh && balance >= cur.value, ...(fresh ? {} : { invalidReason: "nonce_already_used" }), payer: hm.address })}`;
    $(".ap-stats").innerHTML = stats([
      [T("港务长余额（模拟）", "Harbourmaster balance (simulated)"), E.fromUnits(balance) + " USDC", "acc"],
      [T("已用 nonce", "Nonces used"), String(used.size)],
      [T("本次金额", "This payment"), E.fromUnits(cur.value) + " USDC"],
    ]);
  };
  // what the USDC contract does with a submitted authorization
  const contract = (fields, sig, now) => {
    const td = typed(fields);
    const signer = E.recoverAddress(E.typedDataHash(td), sig);
    if (now >= fields.validBefore) return { ok: false, code: "invalid_exact_evm_payload_authorization_valid_before", signer };
    if (signer !== hm.address) return { ok: false, code: "invalid_exact_evm_payload_signature", signer };
    if (used.has(fields.nonce)) return { ok: false, code: T("nonce 已用过（authorizationState = true）", "nonce already used (authorizationState = true)"), signer };
    if (balance < fields.value) return { ok: false, code: "insufficient_funds", signer };
    return { ok: true, signer };
  };
  const settle = (quiet) => {
    const r = contract({ to: chart.address, value: cur.value, validBefore: cur.validBefore, nonce: cur.nonce }, cur.sig.sig, T0 + 2);
    if (r.ok) {
      used.add(cur.nonce); balance -= cur.value;
      const tx = E.hex0x(E.keccak256(E.utf8("settle:" + cur.sig.sig)));
      if (!quiet) logLine(log, `/settle → ${T("成功", "success")} · ${E.fromUnits(cur.value)} USDC ${E.short(hm.address, 4)} → ${E.short(chart.address, 4)} · tx ${E.short(tx, 6)} ${T("（模拟）", "(simulated)")}`, "ok");
    } else if (!quiet) logLine(log, `/settle → ✗ ${r.code}`, "warn");
    verify();
    return r;
  };
  const attack = (k) => {
    const base = { to: chart.address, value: cur.value, validBefore: cur.validBefore, nonce: cur.nonce };
    const sig = cur.sig.sig;
    let r, what;
    if (k === "double") { r = contract({ ...base, value: cur.value * 2n }, sig, T0 + 2); what = T(`金额 ${cur.value} → ${cur.value * 2n}`, `value ${cur.value} → ${cur.value * 2n}`); }
    else if (k === "redirect") { r = contract({ ...base, to: mal.address }, sig, T0 + 2); what = T(`收款方 → 马洛里 ${E.short(mal.address, 4)}`, `payee → Mallory ${E.short(mal.address, 4)}`); }
    else if (k === "domain") {
      const wrong = net === "base" ? "USDC" : "USD Coin";
      const badTd = typed({ ...base, name: wrong });
      const badSig = E.signTypedData(badTd, hm.key).sig; // the client signed the wrong domain; the contract checks the right one
      r = contract(base, badSig, T0 + 2); what = T(`客户端用 “${wrong}” 签名，合约用 “${NET[net].name}” 核对`, `client signed with “${wrong}”, contract checks “${NET[net].name}”`);
    } else if (k === "replay") {
      if (!used.has(cur.nonce)) settle(false);
      r = contract(base, sig, T0 + 5); what = T("同一份授权第二次提交", "the same authorization submitted again");
    } else { r = contract(base, sig, cur.validBefore + 1); what = T(`在 validBefore（${cur.validBefore}）之后 1 秒提交`, `submitted 1 s after validBefore (${cur.validBefore})`); }
    logLine(log, `${what} → ${r.ok ? "✓ " + T("被执行了！", "executed!") : "✗ " + r.code}${k === "double" || k === "redirect" || k === "domain" ? ` · ${T("恢复出", "recovers to")} <code>${E.short(r.signer, 4)}</code> ${r.signer === hm.address ? "" : T("≠ 港务长", "≠ harbourmaster")}` : ""}`, r.ok ? "bad" : "ok");
  };

  onSeg(root, "ap-net", (v) => { net = v; build(); });
  bindSliders(root, { "ap-price": (v) => (+v).toFixed(1) + "¢", "ap-win": (v) => v + " s" }, (v) => { vals = v; build(); });
  $(".ap-nonce").addEventListener("click", () => { nonceN++; build(); logLine(log, T(`新 nonce #${nonceN}：${E.short(cur.nonce, 6)}`, `new nonce #${nonceN}: ${E.short(cur.nonce, 6)}`)); });
  $(".ap-settle").addEventListener("click", () => settle(false));
  root.querySelectorAll(".ap-atk").forEach((b) => b.addEventListener("click", () => attack(b.dataset.atk)));
}
