// staying-safe-permit — what would have happened if Remi had signed Mallory's “airdrop” permit: the EIP-712 typed data,
// the real digest and signature (teaching key), the recovered signer, and Mallory's two follow-up calls. Balances and
// network are simulated; hashes, signature and calldata are real.
import * as E from "./_eth.js";
import { seqDiagram, stepper, bindStepper, jsonView, hexFields, stats } from "./_viz.js";

const MAX = (1n << 256n) - 1n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), mallory = E.cast("mallory");
  const td = E.permitTypedData({ name: "USD Coin", version: "2", chainId: 8453, verifyingContract: E.USDC.base, owner: remi.address, spender: mallory.address, value: MAX, nonce: 0, deadline: 1924992000 });
  const dom = E.hex0x(E.domainSeparator(td.domain)), st = E.hex0x(E.hashStruct(td.primaryType, td.message, td.types)), dig = E.typedDataHash(td);
  const sig = E.signTypedData(td, remi.key), rec = E.recoverAddress(dig, sig.sig);
  const permitCall = E.encodeCall("permit(address,address,uint256,uint256,uint8,bytes32,bytes32)", [remi.address, mallory.address, MAX, 1924992000n, sig.v, E.bigToBytes(sig.r), E.bigToBytes(sig.s)]);
  const pull = E.encodeCall("transferFrom(address,address,uint256)", [remi.address, mallory.address, 25000000n]);
  const actors = [{ id: "r", label: T("雷米", "Remi"), sub: T("钱包", "wallet"), cls: "hl" }, { id: "p", label: T("假空投页", "fake page"), cls: "bad" }, { id: "m", label: T("马洛里", "Mallory"), cls: "bad" }, { id: "u", label: "USDC", sub: "Base", cls: "btc" }];
  const msgs = [
    { from: "p", to: "r", label: T("请求签 Permit", "Permit request"), cls: "bad" },
    { from: "r", to: "r", label: T("签名（无 Gas）", "signs (no gas)"), self: true, cls: "hl" },
    { from: "r", to: "p", label: T("65 字节签名", "65-byte signature") },
    { from: "m", to: "u", label: "permit(…)", cls: "bad" },
    { from: "m", to: "u", label: "transferFrom(…)", cls: "bad" },
  ];
  const panels = [
    () => `<p>${T("① 页面让钱包显示一段 EIP-712 类型化数据。认真的钱包会把它解码成下面这样——关键字段已标亮。", "① The page asks the wallet to show EIP-712 typed data. A careful wallet decodes it like this — key fields highlighted.")}</p>${jsonView({ domain: { name: "USD Coin", version: "2", chainId: 8453, verifyingContract: E.USDC.base }, primaryType: "Permit", message: { owner: remi.address, spender: mallory.address, value: MAX.toString(), nonce: "0", deadline: "1924992000" } }, { highlight: ["spender", "value", "deadline"] })}`,
    () => `<p>${T("② 钱包算出要签的 32 字节摘要：0x19 0x01 ‖ 域分隔符 ‖ 结构哈希，再做 keccak256。", "② The wallet computes the 32-byte digest to sign: keccak256 of 0x19 0x01 ‖ domain separator ‖ struct hash.")}</p>${hexFields([{ hex: "1901", label: T("前缀", "prefix"), cls: 5 }, { hex: dom, label: T("域分隔符（Base 上的 USDC）", "domain separator (USDC on Base)"), cls: 4 }, { hex: st, label: T("结构哈希（Permit 字段）", "struct hash (Permit fields)"), cls: 0 }], { wrap: 70 })}<div class="kv"><span class="k">${T("摘要", "digest")}</span><span class="v hl"><code style="word-break:break-all">${E.hex0x(dig)}</code></span></div>`,
    () => `<p>${T("③ 如果雷米点了“签名”（这里假设雷米点了——故事里雷米其实拒绝了）：签名为真，任何人都能从中恢复出雷米的地址。", "③ If Remi pressed “Sign” (assumed here — in the story Remi rejected): the signature is real, and anyone can recover Remi's address from it.")}</p>${hexFields([{ hex: sig.r.toString(16).padStart(64, "0"), label: "r", cls: 1 }, { hex: sig.s.toString(16).padStart(64, "0"), label: "s", cls: 3 }, { hex: sig.v.toString(16), label: "v", cls: 2 }], { wrap: 40 })}<div class="kv"><span class="k">${T("恢复出的签名者", "recovered signer")}</span><span class="v ${rec === remi.address ? "hl" : ""}"><code>${rec}</code></span></div>`,
    () => `<p>${T("④ 马洛里自己付 Gas，调用 permit：USDC 合约验证签名、把 allowance 设成最大值。调用数据：", "④ Mallory pays the gas and calls permit: the USDC contract checks the signature and sets the allowance to the maximum. Calldata:")}</p>${hexFields([{ hex: permitCall.slice(2, 10), label: "permit selector", cls: 2 }, { hex: permitCall.slice(10), label: T("owner, spender, value, deadline, v, r, s", "owner, spender, value, deadline, v, r, s"), cls: 5 }], { wrap: 70 })}`,
    () => `<p>${T("⑤ 紧接着调用 transferFrom，把雷米的余额转走（模拟余额）。整个过程雷米没有付一分钱 Gas，也没看到任何交易。", "⑤ Then transferFrom moves Remi's balance (simulated balances). Remi paid no gas and saw no transaction at any point.")}</p>${hexFields([{ hex: pull.slice(2, 10), label: "transferFrom", cls: 2 }, { hex: pull.slice(10), label: T("from, to, 25,000,000", "from, to, 25,000,000"), cls: 5 }], { wrap: 70 })}${stats([[T("雷米的 USDC", "Remi's USDC"), "25 → 0", "neg"], [T("马洛里的 USDC", "Mallory's USDC"), "+25", "neg"], [T("雷米付的 Gas", "gas Remi paid"), "0"]])}<p class="demo-meta">${T("防御就在第 ① 步：看清 spender、金额和期限，然后拒绝。", "The defense is step ①: read the spender, the amount and the deadline — and reject.")}</p>`,
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("假如雷米签了马洛里的 permit", "If Remi had signed Mallory's permit")}</div>
    <div class="ssp-seq"></div>
    ${stepper("ssp-st", panels.length, lang)}
    <div class="demo-block ssp-panel"></div>
    <p class="demo-meta">${T("教学密钥——公开可见，切勿存入资金。余额与网络为模拟；摘要、签名与调用数据为真实计算。", "Teaching keys — public, never fund them. Balances and network are simulated; digest, signature and calldata are real.")}</p>
    <p class="demo-tip">${T("看什么：只有第 ③ 步的签名需要雷米，而且不花钱、不上链；之后的一切都由马洛里在方便的时候完成，直到 2031 年的期限。", "What to notice: only the signature in step ③ needs Remi, and it is free and off-chain; everything after is done by Mallory whenever convenient, until the 2031 deadline.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindStepper(root, "ssp-st", panels.length, (i) => {
    $(".ssp-seq").innerHTML = seqDiagram({ actors, msgs, active: [0, 1, 2, 3, 4][i], gap: 38 });
    $(".ssp-panel").innerHTML = panels[i]();
  });
}
