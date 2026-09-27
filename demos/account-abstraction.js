// account-abstraction — sign Remi's EIP-7702 authorization and a type-4 transaction for real (_eth.signAuthorization,
// signTx type 4, decodeRawTx), then apply the EIP-7702 processing rules to show what happens to Remi's account.
// Keys are public teaching keys. The state change is computed by the rules in this file (no network, no real chain).
import * as E from "./_eth.js";
import { intrinsicGas, txGasUsed } from "./_evm.js";
import { hexFields, jsonView, stats, seg, onSeg, mathLine, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), relayer = E.cast("harbor-relayer");
  const DELEGATES = {
    harbor: [E.createAddress(E.cast("harbor-deployer").address, 0), T("Harbor 审核过的 7702 委托合约（教学地址）", "Harbor's vetted 7702 delegate contract (teaching address)")],
    sweeper: [E.createAddress(E.cast("mallory").address, 0), T("马洛里的“扫币”合约（教学地址）", "Mallory's sweeper contract (teaching address)")],
    clear: ["0x0000000000000000000000000000000000000000", T("address(0)：清除委托", "address(0): clear the delegation")],
  };
  const REMI_NONCE = 1n; // after the 0.005 ETH thank-you (nonce 0) on Base
  let mode = "self", chain = "8453", del = "harbor", nonceOk = "yes";

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("EIP-7702：给雷米的账户装上代码（真签名）", "EIP-7702: give Remi's account code (real signatures)")}</div>
    <div class="demo-grid">
      <div><span class="demo-label">${T("谁发交易、付 Gas", "Who sends the transaction and pays gas")}</span>${seg("aa-m", [["self", T("雷米自己", "Remi")], ["sponsor", T("Harbor 的中继账户", "Harbor's relayer")]], mode)}</div>
      <div><span class="demo-label">${T("授权里的 chain_id", "chain_id in the authorization")}</span>${seg("aa-c", [["8453", "8453 Base"], ["84532", "84532 Base Sepolia"], ["0", T("0 = 所有链", "0 = every chain")]], chain)}</div>
      <div><span class="demo-label">${T("委托给", "Delegate to")}</span>${seg("aa-d", [["harbor", T("Harbor 委托合约", "Harbor delegate")], ["sweeper", T("马洛里的合约", "Mallory's contract")], ["clear", "address(0)"]], del)}</div>
      <div><span class="demo-label">${T("授权里的 nonce", "Nonce in the authorization")}</span>${seg("aa-n", [["yes", T("正确", "correct")], ["no", T("常见错误：差 1", "common mistake: off by one")]], nonceOk)}</div>
    </div>
    <div class="aa-out"></div>
    <p class="demo-tip">${T("看什么：雷米自己发交易时，授权里的 nonce 必须是交易 nonce + 1，因为交易先把 nonce 加一，授权才被处理。把 chain_id 设成 0 或者委托给马洛里的合约，看钱包应该怎样报警——一个签名就把整个账户交了出去。", "What to notice: when Remi sends the transaction, the authorization's nonce must be the transaction nonce + 1, because the transaction bumps the nonce before authorizations are processed. Set chain_id to 0 or delegate to Mallory's contract and see how a wallet should warn — one signature hands over the whole account.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const [delegate, dname] = DELEGATES[del];
    const self = mode === "self";
    const sender = self ? remi : relayer;
    const txNonce = self ? REMI_NONCE : 0n;
    const correctAuthNonce = self ? REMI_NONCE + 1n : REMI_NONCE;
    const authNonce = nonceOk === "yes" ? correctAuthNonce : (self ? REMI_NONCE : REMI_NONCE + 1n);
    const auth = { chainId: BigInt(chain), address: delegate, nonce: authNonce };
    const rlp = E.rlpEncode([BigInt(chain), delegate, authNonce]);
    const ah = E.authorizationHash(auth);
    const signed = E.signAuthorization(auth, remi.key);
    const authority = E.recoverAddress(ah, { r: signed.r, s: signed.s, yParity: signed.yParity });
    const tx = { type: 4, chainId: 8453, nonce: txNonce, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 60000, to: remi.address, value: 0n, data: "0x", accessList: [], authorizationList: [signed] };
    const st = E.signTx(tx, sender.key);
    const dec = E.decodeRawTx(st.raw);
    const decAuth = dec.authorizationList[0];
    const decAuthority = E.recoverAddress(E.authorizationHash(decAuth), decAuth);
    // EIP-7702 processing (the tx nonce is consumed first; then each authorization is checked, invalid ones are skipped)
    const nonceAtAuth = self ? REMI_NONCE + 1n : REMI_NONCE;
    const chainOk = auth.chainId === 0n || auth.chainId === 8453n;
    const nonceMatch = authNonce === nonceAtAuth;
    const valid = chainOk && nonceMatch && authority === remi.address;
    const codeAfter = !valid ? "0x" : del === "clear" ? "0x" : E.delegationDesignator(delegate);
    const nonceAfter = nonceAtAuth + (valid ? 1n : 0n);
    const ig = intrinsicGas({ to: remi.address, data: "0x", authorizationList: [signed] });
    const used = txGasUsed({ intrinsic: ig, executionGas: 0, refund: valid ? 12500 : 0 }); // 12,500 back only for an applied authorization on an existing account
    const rh = E.hex(rlp);
    const check = (ok, text) => `<span class="tag ${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"}</span> ${text}`;
    const warn = [];
    if (chain === "0") warn.push(T("chain_id = 0：这份授权在每一条 EVM 链上都有效，只要雷米在那条链上的 nonce 对得上。钱包绝不应该替网页签这种授权。", "chain_id = 0: this authorization is valid on every EVM chain where Remi's nonce matches. A wallet should never sign one on a website's request."));
    if (del === "sweeper") warn.push(T("委托给马洛里的扫币合约：一旦生效，任何人调用雷米的地址都会执行马洛里的代码，账户里的 ETH 和代币会被全部转走。雷米的私钥依然有效，但已经来不及了。", "Delegating to Mallory's sweeper: once it takes effect, any call to Remi's address runs Mallory's code, and every ETH and token in the account can be swept. Remi's key still works — too late."));
    if (del === "clear" && valid) warn.push(T("委托给 address(0) 会清除代码：雷米的账户变回普通的外部账户。", "Delegating to address(0) clears the code: Remi's account is a plain EOA again."));

    $(".aa-out").innerHTML = `
      <div class="demo-block"><div class="demo-label">${T("① 授权：雷米签 keccak256(0x05 ‖ rlp([chain_id, address, nonce]))", "① The authorization: Remi signs keccak256(0x05 ‖ rlp([chain_id, address, nonce]))")}</div>
        ${hexFields([{ hex: "05", label: T("MAGIC 0x05", "MAGIC 0x05"), cls: 5 }, { hex: rh, label: `rlp([${chain}, ${E.short(delegate, 3)}, ${authNonce}])`, cls: 0 }], { wrap: 72 })}
        <div class="kv"><span class="k">${T("授权哈希", "authorization hash")}</span><span class="v"><code>${E.short(E.hex0x(ah), 10)}</code></span>
        <span class="k">yParity, r, s</span><span class="v"><code>${signed.yParity}, ${E.short("0x" + signed.r.toString(16).padStart(64, "0"), 6)}, ${E.short("0x" + signed.s.toString(16).padStart(64, "0"), 6)}</code></span>
        <span class="k">${T("恢复出的授权人", "recovered authority")}</span><span class="v hl"><code>${authority}</code> ${authority === remi.address ? T("（雷米）", "(Remi)") : ""}</span>
        <span class="k">${T("委托目标", "delegate")}</span><span class="v">${esc(dname)} <code>${E.short(delegate, 4)}</code></span></div></div>
      <div class="demo-block"><div class="demo-label">${T("② 类型 4 交易：", "② The type-4 transaction, signed by ")}${self ? T("雷米签名并付 Gas", "Remi, who also pays gas") : T("Harbor 中继账户签名并付 Gas（教学密钥，公开，切勿存入资金）", "Harbor's relayer, who pays gas (teaching key — public, never fund it)")}</div>
        ${jsonView({ type: "0x04", chainId: 8453, nonce: Number(txNonce), maxPriorityFeePerGas: "1000000", maxFeePerGas: "12000000", gasLimit: 60000, to: remi.address, value: "0", data: "0x", authorizationList: [{ chainId: Number(chain), address: delegate, nonce: Number(authNonce), yParity: signed.yParity, r: "0x" + signed.r.toString(16).padStart(64, "0").slice(0, 8) + "…", s: "0x" + signed.s.toString(16).padStart(64, "0").slice(0, 8) + "…" }] }, { highlight: ["nonce", "authorizationList"] })}
        ${stats([[T("原始交易", "raw transaction"), `${st.raw.length / 2 - 1} ${T("字节", "bytes")}`], [T("交易哈希", "tx hash"), E.short(st.hash, 5), "acc"], [T("解码：发送方", "decoded: from"), E.short(dec.from, 4)], [T("解码：授权人", "decoded: authority"), E.short(decAuthority, 4)]])}
        <p class="demo-meta">${T("原始字节以 0x04 开头：", "The raw bytes start with 0x04: ")}<code>${E.short(st.raw, 14)}</code></p></div>
      <div class="demo-block"><div class="demo-label">${T("③ 节点按 EIP-7702 处理授权（按规则模拟，无网络）", "③ A node processes the authorization per EIP-7702 (rules simulated, no network)")}</div>
        <div>${check(chainOk, T(`chain_id 是 0 或当前链（8453）：${chain}`, `chain_id is 0 or the current chain (8453): ${chain}`))}</div>
        <div>${check(nonceMatch, T(`授权 nonce = 雷米此刻的 nonce：${authNonce} vs ${nonceAtAuth}${self ? "（交易已先把 1 加成 2）" : ""}`, `authorization nonce = Remi's nonce at that moment: ${authNonce} vs ${nonceAtAuth}${self ? " (the transaction already bumped 1 to 2)" : ""}`))}</div>
        <div>${check(authority === remi.address, T("签名恢复出的授权人就是雷米；雷米的代码为空或已经是委托标记", "the signature recovers to Remi; Remi's code is empty or already a delegation designator"))}</div>
        ${stats([[T("结果", "result"), valid ? T("授权生效", "authorization applied") : T("授权被跳过，交易照常执行", "authorization skipped; the tx still runs"), valid ? "pos" : "neg"], [T("雷米的代码", "Remi's code"), codeAfter === "0x" ? T("空（普通 EOA）", "empty (plain EOA)") : `${(codeAfter.length - 2) / 2} ${T("字节", "bytes")}`, "acc"], [T("雷米的 nonce", "Remi's nonce"), `${REMI_NONCE} → ${nonceAfter}`], [T("地址、余额、历史", "address, balance, history"), T("不变", "unchanged")]])}
        ${codeAfter !== "0x" ? hexFields([{ hex: "ef0100", label: T("委托标记 0xef0100（EIP-3541 禁止普通代码以 0xEF 开头）", "designator 0xef0100 (EIP-3541 forbids ordinary code starting with 0xEF)"), cls: 2 }, { hex: codeAfter.slice(8), label: T("委托目标地址", "delegate address"), cls: 1 }], { wrap: 72 }) : ""}
        ${mathLine(String.raw`g = \underbrace{21{,}000}_{\text{${T("交易", "tx")}}} + \underbrace{25{,}000 \times 1}_{\text{${T("每份授权", "per authorization")}}} = ${ig.total.toLocaleString("en-US").replace(/,/g, "{,}")};\quad \text{${T("退款", "refund")} } \min(${valid ? "12{,}500" : "0"},\,${ig.total.toLocaleString("en-US").replace(/,/g, "{,}")}/5) = ${used.refundApplied.toLocaleString("en-US").replace(/,/g, "{,}")} \Rightarrow ${used.gasUsed.toLocaleString("en-US").replace(/,/g, "{,}")}`)}
        ${warn.map((w) => `<div class="demo-warn">${w}</div>`).join("")}
        <p class="demo-meta">${T("教学密钥，公开可见，切勿存入资金。签名是真的，但这是一次演练，不会广播：在课程的故事里，雷米在 Base 上的 nonce 1 要留给 HBR 的主网部署。上面的 Gas 只算固有部分：委托代码执行时还要另付执行 Gas。", "Teaching keys — public, never fund them. The signatures are real, but this is a rehearsal that is never broadcast: in the course story Remi's nonce 1 on Base is kept for HBR's mainnet deployment. The gas above is the intrinsic part only; running the delegate's code costs execution gas on top.")}</p></div>`;
  };
  onSeg(root, "aa-m", (v) => { mode = v; draw(); });
  onSeg(root, "aa-c", (v) => { chain = v; draw(); });
  onSeg(root, "aa-d", (v) => { del = v; draw(); });
  onSeg(root, "aa-n", (v) => { nonceOk = v; draw(); });
  draw();
}
