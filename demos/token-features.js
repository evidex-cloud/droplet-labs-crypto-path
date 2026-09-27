// token-features — EIP-2612 permit, signed for real. The typed data, domain separator, struct hash, digest, secp256k1 signature
// and ecrecover are computed with _eth.js using public teaching keys. Submitting the permit runs the same checks as OpenZeppelin's
// ERC20Permit (deadline, recovered signer == owner, nonce used once) against a JS model of HBR v2; the same digests and errors were
// cross-checked against HarborToken v2's compiled bytecode in the course EVM. No network: "submit" is simulated.
import * as E from "./_eth.js";
import { TokenSim } from "./_evm.js";
import { seg, onSeg, stats, mathLine, hexFields, jsonView, logLine, esc } from "./_viz.js";

const NOW = 1790000000n; // fixed example clock: 2026-09-21 14:13:20 UTC
const ONE = 10n ** 18n, MAX = (1n << 256n) - 1n;
const CHAIN = {
  sepolia: { id: 84532, hbr: E.createAddress(E.cast("remi").address, 0) }, // HBR on Base Sepolia = createAddress(Remi, 0)
  mainnet: { id: 8453, hbr: E.createAddress(E.cast("remi").address, 1) },  // HBR on Base mainnet = createAddress(Remi, 1)
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P = {
    sam: { ...E.cast("sam"), name: T("萨姆", "Sam") },
    remi: { ...E.cast("remi"), name: T("雷米", "Remi") },
    shop: { name: T("Harbor 商店", "Harbor shop"), address: E.cast("harbor-shop").address },
    mallory: { name: T("马洛里", "Mallory"), address: E.cast("mallory").address },
  };
  const who = (a) => { for (const k in P) if (P[k].address.toLowerCase() === String(a).toLowerCase()) return P[k].name; return E.short(a, 4); };
  let signer = "sam", spender = "shop", amount = "price", life = "hour", chain = "sepolia";
  let signed = null; // {td, sig, chain}
  // one simulated HBR per chain: balances, allowances (TokenSim, OZ v5 rules) + EIP-2612 nonces
  const world = {};
  const reset = () => {
    for (const c of Object.keys(CHAIN)) {
      const tok = new TokenSim({ name: "Harbor", symbol: "HBR", owner: P.remi.address, initialSupply: 100_000_000n * ONE });
      tok.transfer(P.remi.address, P.sam.address, 2500n * ONE);
      world[c] = { tok, nonces: new Map() };
    }
    signed = null;
  };
  reset();
  const nonceOf = (c, a) => world[c].nonces.get(a.toLowerCase()) ?? 0n;
  const fmtH = (u) => (u === MAX ? T("无限（2^256 − 1）", "unlimited (2^256 − 1)") : E.fromUnits(u, 18).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " HBR");
  const dl = () => (life === "hour" ? NOW + 3600n : life === "expired" ? NOW - 60n : MAX);
  const val = () => (amount === "price" ? 1250n * ONE : MAX);

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("签一份 EIP-2612 permit：真签名，模拟提交", "Sign an EIP-2612 permit: real signature, simulated submission")}</div>
    <div class="demo-grid">
      <div><div class="demo-label">${T("签名人（教学密钥）", "Signer (teaching key)")}</div>${seg("tf-signer", [["sam", P.sam.name], ["remi", P.remi.name]], signer)}</div>
      <div><div class="demo-label">${T("被授权方 spender", "Spender")}</div>${seg("tf-spender", [["shop", P.shop.name], ["mallory", P.mallory.name]], spender)}</div>
      <div><div class="demo-label">${T("数量 value", "Value")}</div>${seg("tf-amt", [["price", "1,250 HBR"], ["max", T("无限", "unlimited")]], amount)}</div>
      <div><div class="demo-label">${T("截止时间 deadline", "Deadline")}</div>${seg("tf-life", [["hour", T("1 小时后", "in 1 hour")], ["expired", T("已过期", "already past")], ["forever", T("永不过期", "never")]], life)}</div>
      <div><div class="demo-label">${T("链与合约（域）", "Chain and contract (domain)")}</div>${seg("tf-chain", [["sepolia", "Base Sepolia 84532"], ["mainnet", "Base 8453"]], chain)}</div>
    </div>
    <div class="demo-label">${T("钱包应当显示给你的内容（EIP-712 类型化数据）", "What the wallet should show you (EIP-712 typed data)")}</div>
    <div class="tf-json"></div>
    <div class="tf-hash"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on tf-sign">${T("① 用教学密钥签名", "① Sign with the teaching key")}</button>
      <button type="button" class="demo-btn tf-submit">${T("② 中继者提交 permit", "② Relayer submits permit")}</button>
      <button type="button" class="demo-btn tf-pull">${T("③ spender 调用 transferFrom", "③ Spender calls transferFrom")}</button>
      <button type="button" class="demo-btn tf-replay">${T("再提交一次（重放）", "Submit again (replay)")}</button>
      <button type="button" class="demo-btn tf-tamper">${T("篡改：value 改成 2,500", "Tamper: value → 2,500")}</button>
      <button type="button" class="demo-btn tf-cross">${T("拿到另一条链上提交", "Submit on the other chain")}</button>
      <button type="button" class="demo-btn tf-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="tf-stats"></div>
    <div class="demo-log tf-log"></div>
    <p class="demo-tip">${T("试试：先按 ①②③ 走一遍正常的商店付款；再按“重放”——nonce 已从 0 变成 1，摘要变了，恢复出的签名人不再是萨姆。然后把 spender 换成马洛里、数量换成无限、截止时间换成永不过期：签名一样有效，这就是 permit 钓鱼。", "Try it: run ①②③ for a normal shop payment; then press replay — the nonce moved from 0 to 1, so the digest changed and the recovered signer is no longer Sam. Then switch the spender to Mallory, the value to unlimited and the deadline to never: the signature is just as valid. That is permit phishing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".tf-log");

  const typed = (c, nonce = null) => E.permitTypedData({
    name: "Harbor", version: "1", chainId: CHAIN[c].id, verifyingContract: CHAIN[c].hbr,
    owner: P[signer].address, spender: P[spender].address, value: val(), nonce: nonce ?? nonceOf(c, P[signer].address), deadline: dl(),
  });

  const draw = () => {
    const td = typed(chain);
    const show = {
      domain: { name: "Harbor", version: "1", chainId: CHAIN[chain].id, verifyingContract: CHAIN[chain].hbr },
      primaryType: "Permit",
      message: { owner: `${td.message.owner} (${who(td.message.owner)})`, spender: `${td.message.spender} (${who(td.message.spender)})`, value: fmtH(td.message.value), nonce: String(td.message.nonce), deadline: td.message.deadline === MAX ? T("2^256 − 1（永不）", "2^256 − 1 (never)") : String(td.message.deadline) },
    };
    $(".tf-json").innerHTML = jsonView(show, { highlight: ["spender", "value", "deadline", "chainId"] });
    const ds = E.hex(E.domainSeparator(td.domain)), sh = E.hex(E.hashStruct("Permit", td.message, td.types)), dg = E.hex0x(E.typedDataHash(td));
    $(".tf-hash").innerHTML = hexFields([{ hex: "1901", label: T("前缀 0x19 0x01", "prefix 0x19 0x01"), cls: 5 }, { hex: ds, label: T("域分隔符", "domain separator"), cls: 4 }, { hex: sh, label: T("结构哈希（Permit）", "struct hash (Permit)"), cls: 0 }], { wrap: 70 })
      + mathLine(String.raw`\text{digest} = \text{keccak256}(\texttt{0x1901} \,\|\, \text{domainSep} \,\|\, \text{hashStruct}) = \texttt{${dg.slice(0, 10)}}\ldots\texttt{${dg.slice(-6)}}`);
    const w = world[chain];
    $(".tf-stats").innerHTML = stats([
      [T("萨姆余额", "Sam's balance"), fmtH(w.tok.balanceOf(P.sam.address))],
      [T(`授权额度 → ${P[spender].name}`, `Allowance → ${P[spender].name}`), fmtH(w.tok.allowance(P[signer].address, P[spender].address)), "acc"],
      [T("签名人的 nonce", "Signer's nonce"), String(nonceOf(chain, P[signer].address))],
      [T("已签名？", "Signed?"), signed ? "✓ " + E.short(signed.sig.sig, 5) : "—", signed ? "pos" : ""],
    ]);
  };

  // OpenZeppelin ERC20Permit.permit, step for step
  const submit = (c, msg, sig, note) => {
    const w = world[c];
    const tag = `${note} · ${c === "sepolia" ? "Base Sepolia" : "Base"}`;
    if (NOW > msg.deadline) { logLine(log, `✗ ${tag}: ERC2612ExpiredSignature(${msg.deadline})`, "bad"); return false; }
    const nonce = nonceOf(c, msg.owner);
    const td = E.permitTypedData({ name: "Harbor", version: "1", chainId: CHAIN[c].id, verifyingContract: CHAIN[c].hbr, owner: msg.owner, spender: msg.spender, value: msg.value, nonce, deadline: msg.deadline });
    w.nonces.set(msg.owner.toLowerCase(), nonce + 1n); // _useNonce happens before the signature check, but a revert undoes it
    const rec = E.recoverAddress(E.typedDataHash(td), sig.sig);
    if (rec.toLowerCase() !== msg.owner.toLowerCase()) {
      w.nonces.set(msg.owner.toLowerCase(), nonce);
      logLine(log, `✗ ${tag}: ERC2612InvalidSigner(${E.short(rec, 4)}, ${who(msg.owner)}) · ${T("按 nonce", "digest with nonce")} ${nonce} ${T("算出的摘要恢复出别人", "recovers someone else")}`, "bad");
      return false;
    }
    w.tok.approve(msg.owner, msg.spender, msg.value);
    logLine(log, `✓ ${tag}: permit OK · ${T("恢复出", "recovered")} ${who(rec)} · nonce ${nonce} → ${nonce + 1n} · allowance[${who(msg.owner)}][${who(msg.spender)}] = ${fmtH(msg.value)} · ${T("约 74,826 Gas，由提交者付", "about 74,826 gas, paid by the submitter")}`, "ok");
    return true;
  };

  $(".tf-sign").addEventListener("click", () => {
    const td = typed(chain);
    const sig = E.signTypedData(td, P[signer].key);
    signed = { td, sig, chain };
    logLine(log, `${T("已签名", "Signed")} (${P[signer].name}): r = ${E.short("0x" + sig.r.toString(16).padStart(64, "0"), 4)}, s = ${E.short("0x" + sig.s.toString(16).padStart(64, "0"), 4)}, v = ${sig.v} · ${T("没有交易、没有 Gas", "no transaction, no gas")} · ${T("教学密钥，公开，切勿存入资金", "teaching key — public, never fund it")}`);
    draw();
  });
  const need = () => { if (!signed) { logLine(log, T("先按 ① 签名。", "Sign first (①)."), "warn"); return false; } return true; };
  $(".tf-submit").addEventListener("click", () => { if (need()) submit(signed.chain, signed.td.message, signed.sig, T("提交", "submit")); draw(); });
  $(".tf-replay").addEventListener("click", () => { if (need()) submit(signed.chain, signed.td.message, signed.sig, T("重放同一签名", "replay the same signature")); draw(); });
  $(".tf-tamper").addEventListener("click", () => { if (need()) submit(signed.chain, { ...signed.td.message, value: 2500n * ONE }, signed.sig, T("value 被改成 2,500 HBR", "value changed to 2,500 HBR")); draw(); });
  $(".tf-cross").addEventListener("click", () => { if (need()) submit(signed.chain === "sepolia" ? "mainnet" : "sepolia", signed.td.message, signed.sig, T("换链提交", "other chain")); draw(); });
  $(".tf-pull").addEventListener("click", () => {
    if (!need()) return;
    const w = world[signed.chain], m = signed.td.message;
    const amt = m.value === MAX ? w.tok.balanceOf(m.owner) : m.value;
    try {
      w.tok.transferFrom(m.spender, m.owner, m.spender, amt);
      logLine(log, `✓ ${who(m.spender)}: transferFrom(${who(m.owner)}, ${who(m.spender)}, ${fmtH(amt)}) · ${T("签名人自己一笔交易都没发", "the signer never sent a transaction")}`, m.spender === P.mallory.address ? "bad" : "ok");
    } catch (e) { logLine(log, `✗ transferFrom: ${esc(e.message)}`, "bad"); }
    draw();
  });
  $(".tf-reset").addEventListener("click", () => { reset(); log.innerHTML = ""; draw(); });
  const re = () => { signed = null; draw(); };
  onSeg(root, "tf-signer", (v) => { signer = v; re(); });
  onSeg(root, "tf-spender", (v) => { spender = v; re(); });
  onSeg(root, "tf-amt", (v) => { amount = v; re(); });
  onSeg(root, "tf-life", (v) => { life = v; re(); });
  onSeg(root, "tf-chain", (v) => { chain = v; re(); });
  draw();
}
