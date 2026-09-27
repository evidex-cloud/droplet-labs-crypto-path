// intents-order — Sam's intent as a real EIP-712 order (CoW Protocol's GPv2 order format), signed with Sam's teaching key,
// then checked the way a settlement contract would: signature, deadline, floor. The solver/settlement part is simulated.
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { jsonView, hexFields, seg, onSeg, slider, bindSliders, stats, logLine, fmt } from "./_viz.js";

const NOW = 1790000000; // fixed example clock so the demo is reproducible
const GPV2_SETTLEMENT = "0x9008D19f58AAbD9eD0D60971565AA8510560ab41";
const ORDER = [
  { name: "sellToken", type: "address" }, { name: "buyToken", type: "address" }, { name: "receiver", type: "address" },
  { name: "sellAmount", type: "uint256" }, { name: "buyAmount", type: "uint256" }, { name: "validTo", type: "uint32" },
  { name: "appData", type: "bytes32" }, { name: "feeAmount", type: "uint256" }, { name: "kind", type: "string" },
  { name: "partiallyFillable", type: "bool" }, { name: "sellTokenBalance", type: "string" }, { name: "buyTokenBalance", type: "string" },
];
const WEI = 10n ** 18n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam"), mallory = E.cast("mallory"), solver = E.cast("solver");
  const HBR = E.createAddress(remi.address, 1); // HBR on Base mainnet (Remi's nonce 0 there is the thank-you tx)
  const alone = D.cpSwap(D.HARBOR.pool, 10_000, "yToX").out; // 453,305.45 HBR on the launch pool
  const batchOut = 471437.66; // the batch result from the lesson (Sam + treasury, uniform price)
  const domain = { name: "Gnosis Protocol", version: "v2", chainId: 8453, verifyingContract: GPV2_SETTLEMENT };
  const domainSep = E.hex0x(E.domainSeparator(domain));
  let rcv = "sam", fill = "batch", vals = {};

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆的意图：一张真的 EIP-712 订单（CoW Protocol 格式）", "Sam's intent: a real EIP-712 order (CoW Protocol format)")}</div>
    <div class="demo-grid">
      ${slider("io-slip", T("滑点容忍度（%）", "Slippage tolerance (%)"), 0.1, 3, 0.1, 1)}
      ${slider("io-min", T("有效期（分钟）", "Valid for (minutes)"), 1, 30, 1, 10)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("收款人", "Receiver")}</span>
      ${seg("io-rcv", [["sam", T("萨姆", "Sam")], ["mallory", T("马洛里（钓鱼网页填的）", "Mallory (set by a phishing page)")]], rcv)}</div>
    <div class="io-stats"></div>
    <div class="demo-block"><div class="demo-label">${T("被签名的订单（message）", "The signed order (message)")}</div><div class="io-json"></div></div>
    <div class="demo-block"><div class="demo-label">${T("EIP-712 摘要的组成（现算）", "What the EIP-712 digest is made of (computed live)")}</div><div class="io-hex"></div><div class="io-kv"></div>
      <p class="demo-meta">${T("萨姆的教学密钥，公开可见，切勿存入资金。域 = CoW 公布的 GPv2 结算合约地址；链 ID 8453（Base）只是因为 Harbor 在 Base 上，属示意——CoW 在哪些链上部署，请以其官方文档为准。", "Sam's teaching key — public, never fund it. Domain = CoW's published GPv2 settlement contract address; chain id 8453 (Base) is illustrative, chosen because Harbor lives there — check CoW's docs for the chains it actually runs on.")}</p></div>
    <div class="demo-row"><span class="demo-label">${T("求解器交来什么？", "What does the solver submit?")}</span>
      ${seg("io-fill", [["batch", T("471,437.66 HBR（批次）", "471,437.66 HBR (batch)")], ["low", "448,000 HBR"], ["late", T("11 分钟后才提交", "submitted after 11 minutes")], ["tamper", T("偷改收款人", "edits the receiver")]], fill)}</div>
    <div class="demo-log io-log"></div>
    <p class="demo-meta">${T("签名和哈希是真算的；求解器和结算检查是模拟的（无网络）。", "Signature and hashes are real; the solver and the settlement checks are simulated (no network).")}</p>
    <p class="demo-tip">${T("看什么：签名锁定的是结果，不是路径。把滑点调到 3%，448,000 HBR 的差成交也能通过；偷改收款人，恢复出的签名者立刻不是萨姆；而钓鱼网页填上马洛里做收款人时，一切检查都“通过”——所以签名前要读 receiver 和 buyAmount。", "What to notice: the signature fixes the outcome, not the path. Raise slippage to 3% and even a poor 448,000 HBR fill passes; edit the receiver and the recovered signer is no longer Sam; and when a phishing page sets Mallory as receiver, every check still passes — read receiver and buyAmount before you sign.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const orderOf = (receiver) => {
    const floor = Math.floor(alone * (1 - vals["io-slip"] / 100));
    return {
      floor,
      message: {
        sellToken: E.USDC.base, buyToken: HBR, receiver, sellAmount: 10_000_000_000n, buyAmount: BigInt(floor) * WEI,
        validTo: BigInt(NOW + 60 * vals["io-min"]), appData: "0x" + "00".repeat(32), feeAmount: 0n, kind: "sell",
        partiallyFillable: false, sellTokenBalance: "erc20", buyTokenBalance: "erc20",
      },
    };
  };
  const tdOf = (message) => ({ domain, types: { Order: ORDER }, primaryType: "Order", message });

  const run = () => {
    const receiver = rcv === "sam" ? sam.address : mallory.address;
    const { floor, message } = orderOf(receiver);
    const td = tdOf(message);
    const structHash = E.hex0x(E.hashStruct("Order", message, td.types));
    const digest = E.typedDataHash(td);
    const sig = E.signTypedData(td, sam.key);
    const signer = E.recoverAddress(digest, sig.sig);
    const limitPrice = 10_000 / floor;
    $(".io-stats").innerHTML = stats([
      [T("底线 buyAmount", "Floor (buyAmount)"), `${E.fmtNum(floor)} HBR`, "acc"],
      [T("最高价格", "Worst price"), `$${limitPrice.toFixed(6)}`],
      [T("单独走池子", "Alone on the pool"), `${E.fmtNum(alone, 2)} HBR`],
      ["validTo", String(NOW + 60 * vals["io-min"])],
    ]);
    const shown = { ...message, sellAmount: "10000000000", buyAmount: `${floor} × 10^18`, validTo: Number(message.validTo) };
    $(".io-json").innerHTML = jsonView(shown, { highlight: ["receiver", "buyAmount", "validTo"] });
    $(".io-hex").innerHTML = hexFields([
      { hex: "1901", label: T("前缀 0x19 0x01", "prefix 0x19 0x01"), cls: 5 },
      { hex: domainSep, label: T("域分隔符（GPv2）", "domain separator (GPv2)"), cls: 4 },
      { hex: structHash, label: T("结构哈希（订单）", "struct hash (the order)"), cls: 0 },
    ], { wrap: 70 });
    $(".io-kv").innerHTML = `<div class="kv"><span class="k">${T("摘要 keccak256(…)", "digest keccak256(…)")}</span><span class="v hl"><code>${E.short(E.hex0x(digest), 12)}</code></span></div>
      <div class="kv"><span class="k">${T("签名 r ‖ s ‖ v", "signature r ‖ s ‖ v")}</span><span class="v"><code>${E.short(sig.sig, 12)}</code></span></div>
      <div class="kv"><span class="k">${T("恢复出的签名者", "recovered signer")}</span><span class="v"><code>${signer}</code> ${signer === sam.address ? "✓ " + T("萨姆", "Sam") : "✗"}</span></div>`;

    // settlement checks (simulated): signature, deadline, floor
    const log = $(".io-log"); log.innerHTML = "";
    let submitted = message, delivered = batchOut, t = NOW + 30;
    if (fill === "low") delivered = 448_000;
    if (fill === "late") t = NOW + 660;
    if (fill === "tamper") submitted = { ...message, receiver: solver.address };
    const rec = E.recoverAddress(E.typedDataHash(tdOf(submitted)), sig.sig);
    logLine(log, `${T("求解器提交", "Solver submits")}: ${E.fmtNum(delivered, 2)} HBR → <code>${E.short(submitted.receiver, 4)}</code>, t = ${t}`);
    if (rec !== sam.address) { logLine(log, `✗ ${T("签名核对失败：恢复出", "signature check fails: recovered")} <code>${E.short(rec, 4)}</code> ≠ ${T("萨姆", "Sam")} → ${T("整笔结算回滚", "the whole settlement reverts")}`, "bad"); return; }
    logLine(log, `✓ ${T("签名：恢复出萨姆", "signature: recovers to Sam")}`, "ok");
    if (t > Number(message.validTo)) { logLine(log, `✗ ${T("已过期", "expired")}: ${t} &gt; validTo ${Number(message.validTo)} → ${T("回滚", "revert")}`, "bad"); return; }
    logLine(log, `✓ ${T("截止时间", "deadline")}: ${t} ≤ ${Number(message.validTo)}`, "ok");
    if (delivered < floor) { logLine(log, `✗ ${T("低于底线", "below the floor")}: ${E.fmtNum(delivered)} &lt; ${E.fmtNum(floor)} HBR → ${T("回滚", "revert")}`, "bad"); return; }
    logLine(log, `✓ ${T("底线", "floor")}: ${E.fmtNum(delivered, 2)} ≥ ${E.fmtNum(floor)} HBR · ${T("盈余", "surplus")} ${E.fmtNum(delivered - floor, 2)} HBR`, "ok");
    if (receiver !== sam.address) logLine(log, `⚠ ${T("结算成功——但 HBR 发给了马洛里", "settles — but the HBR goes to Mallory")} <code>${E.short(receiver, 4)}</code>. ${T("萨姆签的就是这个。", "That is what Sam signed.")}`, "warn");
    else logLine(log, `${T("结算成功：萨姆收到", "Settled: Sam receives")} ${E.fmtNum(delivered, 2)} HBR (${fmt((delivered / alone - 1) * 100, 3)}% ${T("相对单独走池子", "vs alone on the pool")})`, "ok");
  };

  bindSliders(root, { "io-slip": (v) => (+v).toFixed(1) + "%", "io-min": (v) => v + T(" 分钟", " min") }, (v) => { vals = v; run(); });
  onSeg(root, "io-rcv", (v) => { rcv = v; run(); });
  onSeg(root, "io-fill", (v) => { fill = v; run(); });
}
