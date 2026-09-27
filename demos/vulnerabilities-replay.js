// vulnerabilities-replay — one reward voucher, signed for real with the Harbor game server's teaching key, submitted twice
// and on a second chain. Toggle the two protections (a per-player nonce; an EIP-712 domain with chain id + contract) and
// watch which submissions the contract accepts. Signatures, digests and recovered signers are real (secp256k1, keccak);
// the two chains and the contract's bookkeeping are simulated (no network).
import * as E from "./_eth.js";
import { stats, logLine, hexFields } from "./_viz.js";

const DEADLINE = 1790604800n; // 1,790,000,000 + 7 days
const AMOUNT = 250n * 10n ** 18n;  // 250 HBR

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const server = E.cast("harbor-server"), sam = E.cast("sam").address;
  const REWARDS = E.createAddress(E.cast("harbor-deployer").address, 7); // same address on both chains
  const CHAINS = { sepolia: { id: 84532, zh: "Base Sepolia", en: "Base Sepolia" }, base: { id: 8453, zh: "Base 主网", en: "Base mainnet" } };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("签名重放：一张凭证能用几次？", "Signature replay: how many times does one voucher work?")}</div>
    <p class="demo-meta">${T("服务器用教学密钥真实签名（公开密钥，切勿存入资金）；两条链与合约记账为模拟。HarborRewards 在两条链上的地址都是 ", "The server signs for real with a teaching key (public, never fund it); the two chains and the contract's bookkeeping are simulated. HarborRewards sits at ")}<code>${E.short(REWARDS, 4)}</code>${T("。", " on both chains.")}</p>
    <div class="demo-row">
      <label class="demo-check"><input type="checkbox" class="vr-nonce"> ${T("消息里带 nonce（合约记录已用）", "nonce in the message (contract tracks used ones)")}</label>
      <label class="demo-check"><input type="checkbox" class="vr-domain"> ${T("EIP-712 域：链 ID + 合约地址", "EIP-712 domain: chain id + contract")}</label>
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on vr-sign">${T("① 服务器在 Base Sepolia 签发凭证", "① Server signs a voucher for Base Sepolia")}</button>
      <button type="button" class="demo-btn vr-sub" data-chain="sepolia">${T("在 Base Sepolia 提交", "Submit on Base Sepolia")}</button>
      <button type="button" class="demo-btn vr-sub" data-chain="base">${T("在 Base 主网提交", "Submit on Base mainnet")}</button>
    </div>
    <div class="vr-voucher"></div>
    <div class="vr-stats"></div>
    <div class="demo-log vr-log"></div>
    <p class="demo-tip">${T("试试：两项保护都关掉，在测试网提交两次、再到主网提交——三次都成功。只打开 nonce：同一条链上的第二次失败，但主网第一次照样成功。只有 nonce 加上带链 ID 的域，才只剩测试网上的那一次。", "Try it: with both protections off, submit twice on the testnet, then on mainnet — all three succeed. Turn on only the nonce: the second testnet claim fails, but the first mainnet claim still succeeds. Only nonce plus a domain with the chain id leaves the single testnet claim.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let voucher = null, used, paid, signed;

  const flags = () => ({ nonce: $(".vr-nonce").checked, domain: $(".vr-domain").checked });
  // the digest a contract on `chainId` computes for (player, amount, nonce?)
  function digestFor(chainId, nonce, f) {
    if (f.domain) {
      const fields = [{ name: "player", type: "address" }, { name: "amount", type: "uint256" }];
      if (f.nonce) fields.push({ name: "nonce", type: "uint256" });
      fields.push({ name: "deadline", type: "uint256" });
      const msg = { player: sam, amount: AMOUNT, deadline: DEADLINE };
      if (f.nonce) msg.nonce = nonce;
      return E.typedDataHash({ domain: { name: "HarborRewards", version: "1", chainId, verifyingContract: REWARDS }, types: { Claim: fields }, primaryType: "Claim", message: msg });
    }
    const types = ["address", "uint256"], vals = [sam, AMOUNT];
    if (f.nonce) { types.push("uint256"); vals.push(nonce); }
    return E.hashMessage(E.keccak256(E.abiEncodePacked(types, vals))); // EIP-191 over keccak(abi.encodePacked(...))
  }
  function reset() {
    used = { sepolia: 0n, base: 0n }; paid = { sepolia: 0n, base: 0n }; voucher = null; signed = 0n;
    $(".vr-log").innerHTML = ""; $(".vr-voucher").innerHTML = "";
    sign();
  }
  function sign() {
    const f = flags();
    const digest = digestFor(CHAINS.sepolia.id, used.sepolia, f);
    const sig = E.ethSign(digest, server.key);
    voucher = { digest, sig: sig.sig, f };
    // legitimate claims = distinct vouchers issued: with a nonce, voucher k has nonce k-1; without one, re-signing repeats it
    if (!f.nonce) signed = 1n; else if (used.sepolia + 1n > signed) signed = used.sepolia + 1n;
    $(".vr-voucher").innerHTML = `<div class="kv"><span class="k">${T("签名时的摘要", "digest signed")}</span><span class="v hl"><code>${E.short(E.hex0x(digest), 8)}</code></span></div>
      ${hexFields([{ hex: sig.r.toString(16).padStart(64, "0"), label: "r", cls: 1 }, { hex: sig.s.toString(16).padStart(64, "0"), label: "s", cls: 3 }, { hex: sig.v.toString(16), label: "v", cls: 2 }], { wrap: 40 })}`;
    logLine($(".vr-log"), T(`服务器签发：萨姆 · 250 HBR${f.nonce ? ` · nonce ${used.sepolia}` : ""}${f.domain ? " · 域：Base Sepolia" : " · 无域"}`, `server signs: Sam · 250 HBR${f.nonce ? ` · nonce ${used.sepolia}` : ""}${f.domain ? " · domain: Base Sepolia" : " · no domain"}`), "");
    draw();
  }
  function submit(chain) {
    if (!voucher) return;
    const f = voucher.f, c = CHAINS[chain];
    const expect = digestFor(c.id, used[chain], f);
    let rec;
    try { rec = E.recoverAddress(expect, voucher.sig); } catch { rec = "0x0000000000000000000000000000000000000000"; }
    const ok = rec.toLowerCase() === server.address.toLowerCase();
    const where = en ? c.en : c.zh;
    if (ok) {
      paid[chain] += AMOUNT; if (f.nonce) used[chain] += 1n;
      const legit = chain === "sepolia" && paid.sepolia <= signed * AMOUNT;
      logLine($(".vr-log"), T(`${where}：合约算出摘要 ${E.short(E.hex0x(expect), 4)}，恢复出服务器 ${E.short(rec, 4)} ✓ → 支付 250 HBR`, `${where}: contract computes ${E.short(E.hex0x(expect), 4)}, recovers the server ${E.short(rec, 4)} ✓ → pays 250 HBR`), legit ? "ok" : "bad");
    } else {
      logLine($(".vr-log"), T(`${where}：合约算出摘要 ${E.short(E.hex0x(expect), 4)}，恢复出 ${E.short(rec, 4)} ≠ 服务器 → BadSigner，拒绝`, `${where}: contract computes ${E.short(E.hex0x(expect), 4)}, recovers ${E.short(rec, 4)} ≠ server → BadSigner, rejected`), "ok");
    }
    draw();
  }
  function draw() {
    const hbr = (x) => E.fmtNum(Number(x / 10n ** 18n)) + " HBR";
    $(".vr-stats").innerHTML = stats([
      [T("Base Sepolia 支付（测试币）", "Paid on Base Sepolia (test tokens)"), hbr(paid.sepolia), ""],
      [T("Base 主网支付（真钱）", "Paid on Base mainnet (real money)"), hbr(paid.base), paid.base > 0n ? "neg" : "pos"],
      [T("本该支付", "Should have paid"), T(`测试网 ${hbr(signed * AMOUNT)} · 主网 0`, `testnet ${hbr(signed * AMOUNT)} · mainnet 0`), "acc"],
    ]);
  }
  root.querySelectorAll(".vr-nonce, .vr-domain").forEach((el) => el.addEventListener("change", reset));
  $(".vr-sign").addEventListener("click", sign);
  root.querySelectorAll(".vr-sub").forEach((b) => b.addEventListener("click", () => submit(b.dataset.chain)));
  reset();
}
