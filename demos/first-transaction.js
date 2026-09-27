// first-transaction — send-your-first-transaction simulator: build Remi's 0.005 ETH thank-you (or Sam's 25 USDC payment),
// sign it for real with the teaching key, see the raw bytes and the hash, then follow it (simulated, no network) through
// the RPC node and Base's sequencer to a mock block-explorer page. Signing, RLP, hashes and fees are computed for real.
import * as E from "./_eth.js";
import * as V from "./_evm.js";
import { hexFields, seqDiagram, stepper, bindStepper, seg, onSeg, slider, bindSliders, stats, jsonView, mathLine, esc } from "./_viz.js";

const ETH_USD = 2700; // illustrative
const BASE_FEE = 5000000n; // 0.005 gwei, illustrative Base base fee
const TIP = 1000000n, MAXFEE = 12000000n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam");
  let which = "remi", step = 0, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("发出你的第一笔交易（签名为真，网络为模拟）", "Send your first transaction (real signature, simulated network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("交易", "Transaction")}</span>
      ${seg("ft-which", [["remi", T("雷米 → 萨姆：0.005 ETH", "Remi → Sam: 0.005 ETH")], ["sam", T("萨姆 → 雷米：25 USDC", "Sam → Remi: 25 USDC")]], which)}</div>
    <div class="demo-grid">
      ${slider("ft-amt", T("金额（改一改，看哈希怎么变）", "Amount (change it and watch the hash)"), 1, 10, 1, 5)}
      ${slider("ft-nonce", "nonce", 0, 3, 1, 0)}
    </div>
    ${stepper("ft-st", 5, lang)}
    <div class="demo-block ft-panel"></div>
    <p class="demo-meta">${T("教学密钥——公开可见，切勿存入资金。网络传播、区块号和确认数为模拟；字节、签名、哈希和手续费为真实计算（示意价 1 ETH = 2,700 美元，Base 基础费取示意值 0.005 gwei）。", "Teaching keys — public, never fund them. Propagation, block number and confirmations are simulated; bytes, signature, hash and fee are computed for real (illustrative $2,700 per ETH, illustrative Base base fee 0.005 gwei).")}</p>
    <p class="demo-tip">${T("试试：在第 2、3 步把金额或 nonce 改动一格——签名和交易哈希会整个改变；恢复成 0.005 ETH、nonce 0，哈希又回到 0x9116…e632。", "Try it: at steps 2–3 move the amount or the nonce by one notch — the signature and the transaction hash change completely; set it back to 0.005 ETH and nonce 0 and the hash returns to 0x9116…e632.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const build = () => {
    const nonce = vals["ft-nonce"] ?? 0, a = vals["ft-amt"] ?? 5;
    if (which === "remi") {
      const value = BigInt(a) * 1000000000000000n; // a × 0.001 ETH
      return { key: remi.key, from: remi, human: `${(a / 1000).toFixed(3)} ETH`, tx: { type: 2, chainId: 8453, nonce, maxPriorityFeePerGas: TIP, maxFeePerGas: MAXFEE, gasLimit: 21000, to: sam.address, value, data: "0x" } };
    }
    const units = BigInt(a) * 5000000n; // a × 5 USDC
    return { key: sam.key, from: sam, human: `${Number(units) / 1e6} USDC`, units, tx: { type: 2, chainId: 8453, nonce, maxPriorityFeePerGas: TIP, maxFeePerGas: MAXFEE, gasLimit: 60000, to: E.USDC.base, value: 0n, data: E.encodeCall("transfer(address,uint256)", [remi.address, units]) } };
  };
  const gw = (w) => Number(w) / 1e9;

  const panel = () => {
    const b = build(), tx = b.tx, s = E.signTx(tx, b.key);
    if (step === 0) {
      const rows = [["chainId", `${tx.chainId}`, "Base"], ["nonce", `${tx.nonce}`, T("本账户第几笔交易", "this account's tx counter")], ["maxPriorityFeePerGas", `${tx.maxPriorityFeePerGas} wei`, "0.001 gwei"], ["maxFeePerGas", `${tx.maxFeePerGas} wei`, "0.012 gwei"], ["gasLimit", tx.gasLimit.toLocaleString("en-US"), which === "remi" ? T("纯转账正好 21,000", "a plain transfer uses exactly 21,000") : T("给合约代码留余量", "headroom for contract code")], ["to", E.short(tx.to, 4), which === "remi" ? T("萨姆", "Sam") : T("USDC 合约", "USDC contract")], ["value", `${tx.value} wei`, which === "remi" ? b.human : "0 ETH"], ["data", which === "remi" ? T("（空）", "(empty)") : `${(tx.data.length - 2) / 2} ${T("字节", "bytes")}`, which === "remi" ? "" : `transfer(${E.short(remi.address, 4)}, ${b.units})`]];
      return `<p>${T("① 钱包先把字段填好，请你确认。注意：没有 from 字段——发送者会从签名里恢复出来。", "① The wallet fills in the fields and asks you to confirm. Note: there is no from field — the sender is recovered from the signature.")}</p>
        <table><thead><tr><th>${T("字段", "field")}</th><th>${T("值", "value")}</th><th>${T("含义", "meaning")}</th></tr></thead><tbody>${rows.map(([k, v, m]) => `<tr><td><code>${k}</code></td><td><code>${esc(v)}</code></td><td>${esc(m)}</td></tr>`).join("")}</tbody></table>
        ${which === "sam" ? hexFields([{ hex: tx.data.slice(2, 10), label: T("函数选择器 transfer", "selector transfer"), cls: 1 }, { hex: tx.data.slice(10, 74), label: T("收款人（补零到 32 字节）", "recipient (padded)"), cls: 0 }, { hex: tx.data.slice(74), label: T("金额（6 位小数）", "amount (6 decimals)"), cls: 3 }], { wrap: 64 }) : ""}`;
    }
    if (step === 1) {
      return `<p>${T("② 钱包把字段按固定顺序做 RLP 编码，前面加上类型字节 0x02，求 Keccak-256，得到签名哈希；再用私钥对它签名。", "② The wallet RLP-encodes the fields in a fixed order, prefixes the type byte 0x02, hashes with Keccak-256 to get the signing hash, and signs that hash with the key.")}</p>
        ${hexFields([{ hex: s.unsigned, label: T(`未签名字节（${(s.unsigned.length - 2) / 2} 字节）`, `unsigned bytes (${(s.unsigned.length - 2) / 2} bytes)`), cls: 5 }], { wrap: 64 })}
        <div class="kv"><span class="k">${T("签名哈希", "signing hash")}</span><span class="v"><code style="word-break:break-all">${s.sighash}</code></span></div>
        ${hexFields([{ hex: s.r.toString(16).padStart(64, "0"), label: "r", cls: 1 }, { hex: s.s.toString(16).padStart(64, "0"), label: "s", cls: 3 }, { hex: "0" + s.yParity, label: "yParity", cls: 2 }], { wrap: 40 })}`;
    }
    if (step === 2) {
      const raw = E.unhex(s.raw), items = E.rlpDecode(raw.slice(1)), enc = items.map((x) => E.hex(E.rlpEncode(x)));
      const bodyLen = enc.reduce((n, h) => n + h.length / 2, 0), prefix = E.hex(raw.slice(1, raw.length - bodyLen));
      const names = ["chainId", "nonce", "tip", "maxFee", "gasLimit", "to", "value", "data", "accessList", "yParity", "r", "s"];
      const cls = [4, 5, 0, 0, 5, 1, 3, 2, 5, 2, 2, 2];
      const fields = [{ hex: "02", label: T("类型 0x02", "type 0x02"), cls: 4 }, { hex: prefix, label: T("列表长度前缀", "list length prefix"), cls: 5 }, ...enc.map((h, i) => ({ hex: h, label: names[i], cls: cls[i] }))];
      const isStd = which === "remi" && s.hash === "0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632";
      return `<p>${T("③ 把签名接在同一张列表后面再编码一次，就是要广播的原始交易。它的 Keccak-256 就是交易哈希——广播之前钱包就已经知道。", "③ Append the signature to the same list and encode again: that is the raw transaction to broadcast. Its Keccak-256 is the transaction hash — known before anything is sent.")}</p>
        ${hexFields(fields, { wrap: 66 })}
        ${stats([[T("原始交易长度", "raw length"), `${raw.length} ${T("字节", "bytes")}`], [T("从签名恢复的发送者", "sender recovered from signature"), E.short(E.decodeRawTx(s.raw).from, 4), "acc"]])}
        <div class="kv"><span class="k">${T("交易哈希", "transaction hash")}</span><span class="v ${isStd ? "hl" : ""}"><code style="word-break:break-all">${s.hash}</code></span></div>
        ${isStd ? `<p class="demo-meta">${T("✓ 正是课程里的标准交易 0x9116…e632。", "✓ The course's standard transaction 0x9116…e632.")}</p>` : ""}`;
    }
    if (step === 3) {
      const actors = [{ id: "w", label: T("钱包", "Wallet"), sub: which === "remi" ? T("雷米", "Remi") : T("萨姆", "Sam"), cls: "hl" }, { id: "r", label: "RPC", sub: T("节点", "node") }, { id: "q", label: T("排序器", "Sequencer"), sub: "Base", cls: "btc" }, { id: "l", label: "Ethereum", sub: "L1", cls: "box2" }];
      const msgs = [
        { from: "w", to: "r", label: `eth_sendRawTransaction (${(s.raw.length - 2) / 2} B)` },
        { from: "r", to: "q", label: T("转发", "forward") },
        { from: "q", to: "w", label: T("约 0.2 秒：预确认", "~0.2 s: preconfirmation"), cls: "ok", dashed: true },
        { from: "q", to: "q", label: T("2 秒：进入 Base 区块", "2 s: in a Base block"), self: true, cls: "ok" },
        { from: "q", to: "l", label: T("几分钟内：批次以 blob 形式上 L1", "within minutes: batch as blobs"), cls: "blue" },
        { from: "l", to: "l", label: T("约 12.8 分钟后：已最终确定", "~12.8 min later: finalized"), self: true, cls: "ok" },
      ];
      return `<p>${T("④ 广播之后（模拟，无网络）：排序器几乎立刻确认，但“以太坊级”的最终性要等到这批交易所在的 L1 区块最终确定。", "④ After broadcast (simulated, no network): the sequencer confirms almost at once, but Ethereum-grade finality waits until the L1 block holding the batch is finalized.")}</p>
        ${seqDiagram({ actors, msgs, gap: 40 })}
        ${jsonView({ jsonrpc: "2.0", id: 1, method: "eth_sendRawTransaction", params: [E.short(s.raw, 16)] })}
        ${jsonView({ jsonrpc: "2.0", id: 1, result: s.hash })}`;
    }
    // step 4: the explorer page
    const gasUsed = which === "remi" ? 21000 : null;
    const price = V.effectiveGasPrice({ baseFee: BASE_FEE, maxFeePerGas: MAXFEE, maxPriorityFeePerGas: TIP }).price;
    const feeLine = (g) => { const w = BigInt(g) * price; return `${(Number(w) / 1e18).toFixed(9)} ETH (${gw(w).toLocaleString("en-US")} gwei ≈ $${(Number(w) / 1e18 * ETH_USD).toFixed(5)})`; };
    const log = which === "sam" ? E.encodeEvent("Transfer(address,address,uint256)", [sam.address, remi.address, b.units], [true, true, false]) : null;
    const rows = [
      [T("交易哈希", "Transaction hash"), `<code style="word-break:break-all">${s.hash}</code>`],
      [T("状态", "Status"), `<span class="tag ok">Success</span>`],
      [T("区块", "Block"), T("#N（模拟）· 30 个区块确认", "#N (simulated) · 30 block confirmations")],
      ["From", `<code>${E.short(b.from.address, 4)}</code> ${which === "remi" ? T("（雷米）", "(Remi)") : T("（萨姆）", "(Sam)")}`],
      ["To", `<code>${E.short(tx.to, 4)}</code> ${which === "remi" ? T("（萨姆）", "(Sam)") : T("（USDC 合约）", "(USDC contract)")}`],
      [T("金额", "Value"), which === "remi" ? `${b.human} ($${(Number(tx.value) / 1e18 * ETH_USD).toFixed(2)})` : "0 ETH"],
      [T("手续费", "Transaction fee"), which === "remi" ? feeLine(gasUsed) + T(" + L1 数据费", " + L1 data fee") : T(`约 ${feeLine(40000).split(" (")[0]} 至 ${feeLine(62000).split(" (")[0]}（USDC 转账约用 40,000–62,000 Gas）`, `about ${feeLine(40000).split(" (")[0]} to ${feeLine(62000).split(" (")[0]} (a USDC transfer uses ~40,000–62,000 gas)`)],
      [T("Gas 价格", "Gas price"), `${gw(price)} gwei = ${gw(BASE_FEE)} + ${gw(TIP)}`],
      [T("Gas 上限 · 实际消耗", "Gas limit · used"), which === "remi" ? "21,000 · 21,000 (100%)" : T("60,000 · 约 40,000–62,000", "60,000 · ~40,000–62,000")],
      ["Nonce", `${tx.nonce}`],
      [T("输入数据", "Input data"), which === "remi" ? "0x" : `<code>${tx.data.slice(0, 10)}…</code> transfer`],
      [T("代币转移", "Tokens transferred"), which === "sam" ? `${T("从", "From")} ${E.short(sam.address, 4)} ${T("到", "to")} ${E.short(remi.address, 4)} · ${b.human}` : T("无", "none")],
    ];
    return `<p>${T("⑤ 模拟的区块浏览器页面。只有状态、区块和实际消耗的 Gas 是链执行后才有的，其余都来自签名里的字段。", "⑤ A simulated block-explorer page. Only the status, the block and the gas used come from execution; everything else comes from the signed fields.")}</p>
      <table><tbody>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</tbody></table>
      ${which === "remi" ? mathLine(String.raw`\text{${T("手续费", "fee")}} = 21{,}000 \times (0.005 + 0.001)\ \text{gwei} = 126\ \text{gwei} \approx \$0.00034`) : ""}
      ${log ? `<div class="demo-label">${T("日志：USDC 合约发出的 Transfer 事件", "Log: the Transfer event emitted by USDC")}</div>` + hexFields([{ hex: log.topics[0], label: "topic0 = keccak256(Transfer(…))", cls: 4 }, { hex: log.topics[1], label: "topic1 = from", cls: 1 }, { hex: log.topics[2], label: "topic2 = to", cls: 0 }, { hex: log.data, label: "data = amount", cls: 3 }], { wrap: 40 }) : ""}`;
  };
  const draw = () => { $(".ft-panel").innerHTML = panel(); };
  bindSliders(root, { "ft-amt": (v) => (which === "remi" ? `${(v / 1000).toFixed(3)} ETH` : `${v * 5} USDC`), "ft-nonce": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "ft-which", (v) => { which = v; const el = $("#ft-amt"); el.dispatchEvent(new el.ownerDocument.defaultView.Event("input", { bubbles: true })); });
  bindStepper(root, "ft-st", 5, (i) => { step = i; draw(); });
}
