// opsec-verify — “verify what you sign”. Harbor's 3-of-5 admin Safe wants to move 20,000 USDC to its hot wallet.
// The signer computes the Safe transaction hash (EIP-712 over SafeTx, Safe on Base 8453, nonce 42) from the intended
// fields, independently of the web app, and compares it with the hash the hardware wallet shows. A Bybit-style swap keeps
// the screen identical but changes `to` and sets operation = 1 (delegatecall): the hash changes completely.
// All hashes are computed for real with _eth.js (cross-checked with ethers v6). Teaching keys only — never fund them.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, esc } from "./_viz.js";

const Z = "0x0000000000000000000000000000000000000000";
const SAFE_TYPES = { SafeTx: [
  { name: "to", type: "address" }, { name: "value", type: "uint256" }, { name: "data", type: "bytes" },
  { name: "operation", type: "uint8" }, { name: "safeTxGas", type: "uint256" }, { name: "baseGas", type: "uint256" },
  { name: "gasPrice", type: "uint256" }, { name: "gasToken", type: "address" }, { name: "refundReceiver", type: "address" },
  { name: "nonce", type: "uint256" }] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const safe = E.cast("harbor-safe").address, hot = E.cast("harbor-hot-wallet").address;
  const evil = E.createAddress(E.cast("mallory").address, 0);
  const data = E.encodeCall("transfer(address,uint256)", [hot, 20000n * 10n ** 6n]);
  const intended = { to: E.USDC.base, value: 0n, data, operation: 0, safeTxGas: 0n, baseGas: 0n, gasPrice: 0n, gasToken: Z, refundReceiver: Z, nonce: 42n };
  const variants = {
    honest: intended,
    swap: { ...intended, to: evil, operation: 1 },
    nonce: { ...intended, nonce: 43n },
  };
  const domain = { chainId: 8453, verifyingContract: safe };
  const hashOf = (tx) => E.hex0x(E.typedDataHash({ domain, types: SAFE_TYPES, primaryType: "SafeTx", message: tx }));
  const mine = hashOf(intended);
  let mode = "honest";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("签之前先核对：Safe 交易哈希", "Verify before you sign: the Safe transaction hash")}</div>
    <p class="demo-meta">${T("教学密钥，公开，切勿存入资金。模拟界面，无网络；哈希为真实计算。", "Teaching keys — public, never fund them. Simulated screens, no network; the hashes are computed for real.")}</p>
    <div class="demo-row"><span class="demo-label">${T("硬件钱包实际收到的交易", "What the hardware wallet actually received")}</span>${seg("ov-m", [["honest", T("正常", "honest")], ["swap", T("被调包（Bybit 式）", "swapped (Bybit-style)")], ["nonce", T("nonce 不同", "different nonce")]], mode)}</div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("网页界面显示（每种情况都一样）", "The web app shows (identical in every case)")}</div><div class="ov-web"></div></div>
      <div class="demo-block"><div class="demo-label">${T("设备上实际签的字段", "Fields actually signed on the device")}</div><div class="ov-dev"></div></div>
    </div>
    <div class="ov-stats"></div>
    <div class="ov-math"></div>
    <p class="demo-tip">${T("看什么：网页显示永远是“向热钱包转 20,000 USDC”。只有你自己从预期字段算出的哈希，与设备显示的哈希逐字节一致时才签。换成“被调包”：to 变成马洛里的合约、operation 变成 1（delegatecall），哈希一个字节都对不上。", "What to notice: the web app always says “send 20,000 USDC to the hot wallet”. Sign only if the hash you computed yourself from the intended fields matches the hash on the device byte for byte. Switch to “swapped”: `to` becomes Mallory's contract and operation becomes 1 (delegatecall) — not one byte of the hash matches.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const kv = (rows) => rows.map(([k, v, hl]) => `<div class="kv"><span class="k">${esc(k)}</span><span class="v${hl ? " hl" : ""}"><code>${esc(v)}</code></span></div>`).join("");
  $(".ov-web").innerHTML = kv([
    [T("操作", "Action"), T("转 20,000 USDC", "send 20,000 USDC")],
    [T("收款方", "Recipient"), E.short(hot)],
    [T("代币", "Token"), `USDC ${E.short(E.USDC.base)}`],
  ]);
  function draw() {
    const tx = variants[mode], dev = hashOf(tx), match = dev === mine;
    $(".ov-dev").innerHTML = kv([
      ["to", E.short(tx.to), tx.to !== intended.to],
      ["operation", tx.operation === 1 ? "1 (delegatecall)" : "0 (call)", tx.operation !== intended.operation],
      ["data", E.short(tx.data, 10), false],
      ["nonce", String(tx.nonce), tx.nonce !== intended.nonce],
      ["safeTxHash", E.short(dev, 8), !match],
    ]);
    $(".ov-stats").innerHTML = stats([
      [T("我自己算的哈希", "Hash I computed"), E.short(mine, 8), ""],
      [T("设备显示的哈希", "Hash on the device"), E.short(dev, 8), match ? "pos" : "neg"],
      [T("结论", "Verdict"), match ? T("一致——可以签", "match — OK to sign") : T("不一致——拒签并上报", "mismatch — refuse and escalate"), match ? "pos" : "neg"],
    ]);
    $(".ov-math").innerHTML = mathLine(String.raw`\text{safeTxHash} = \text{keccak256}\big(\texttt{0x1901} \,\|\, \text{domainSeparator} \,\|\, \text{hashStruct}(\text{SafeTx})\big)`);
  }
  onSeg(root, "ov-m", (x) => { mode = x; draw(); });
  draw();
}
