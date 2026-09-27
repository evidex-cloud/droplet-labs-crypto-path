// tron-calldata — Sam pays Remi 25 USDT on TRON. Computed for real with the teaching keys:
//   TRON address = base58check(0x41 ‖ the same 20 bytes Ethereum uses) → "T…"
//   The TVM sees plain 20-byte addresses, so the USDT transfer calldata is byte-for-byte the ERC-20 call
//   transfer(Remi, 25,000,000) that Sam sent to USDC on Base. The transaction envelope (TriggerSmartContract,
//   fee_limit, TAPOS reference instead of a nonce) is shown with simulated block data.
import * as E from "./_eth.js";
import { seg, onSeg, hexFields, jsonView, esc } from "./_viz.js";

export const tronAddress = (evmAddress) => E.base58checkEncode(E.concat(Uint8Array.of(0x41), E.unhex(evmAddress.replace(/^0x/, ""))));
export const USDT_TRON = { base58: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", hex: "41a614f803b6fd780986a42c78ec9c7f77e6ded13c" };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let view = "addr";
  const sam = E.cast("sam"), remi = E.cast("remi");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("假如萨姆在 TRON 上付 25 USDT：地址与 calldata", "If Sam paid 25 USDT on TRON: addresses and calldata")}</div>
    <p class="demo-meta">${T("教学密钥——公开的，永远不要往里面打钱。地址和 calldata 为真实计算；区块引用与时间戳为模拟值。", "Teaching keys — public, never fund them. Addresses and calldata are computed for real; the block reference and timestamps are simulated.")}</p>
    ${seg("tc-v", [["addr", T("① 地址", "① addresses")], ["data", T("② calldata", "② calldata")], ["tx", T("③ 交易外壳", "③ transaction envelope")]], view)}
    <div class="tc-out"></div>
    <p class="demo-tip">${T("看什么：TRON 地址只是给以太坊那 20 个字节加上前缀 0x41 再做 base58check；TVM 内部看到的仍是 20 字节，所以同一笔 USDT 转账的 68 字节 calldata 和萨姆在 Base 上付 USDC 时一模一样。真正不同的是外壳：没有 nonce，靠引用最近区块（TAPOS）防重放；fee_limit 是你愿意为能量烧掉的 TRX 上限。", "What to notice: a TRON address is Ethereum's 20 bytes with a 0x41 prefix, base58check-encoded; inside the TVM they are plain 20 bytes again, so the 68 bytes of calldata are identical to Sam's USDC payment on Base. What differs is the envelope: no nonce — a reference to a recent block (TAPOS) prevents replay — and fee_limit caps the TRX you are willing to burn for energy.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const tSam = tronAddress(sam.address), tRemi = tronAddress(remi.address);
    const dec = E.base58checkDecode(tRemi);
    // TRON side: the recipient is taken from Remi's T-address (drop the 0x41 prefix); USDT on TRON has 6 decimals
    const calldata = E.encodeCall("transfer(address,uint256)", ["0x" + E.hex(dec.slice(1)), E.toUnits("25", 6)]);
    // Sam → Remi on Base: 25 USDC in USDC's own base units (6 decimals), encoded independently of the TRON call above
    const baseCall = E.encodeCall("transfer(address,uint256)", [remi.address, E.toUnits("25", E.USDC.decimals)]);
    let h = "";
    if (view === "addr") {
      h = `<div class="kv">
        <span class="k">${T("萨姆（以太坊格式）", "Sam (Ethereum form)")}</span><span class="v"><code>${esc(sam.address)}</code></span>
        <span class="k">${T("萨姆（TRON 格式）", "Sam (TRON form)")}</span><span class="v hl"><code>${esc(tSam)}</code></span>
        <span class="k">${T("雷米（以太坊格式）", "Remi (Ethereum form)")}</span><span class="v"><code>${esc(remi.address)}</code></span>
        <span class="k">${T("雷米（TRON 格式）", "Remi (TRON form)")}</span><span class="v hl"><code>${esc(tRemi)}</code></span>
        <span class="k">${T("USDT 合约（TRON）", "USDT contract (TRON)")}</span><span class="v"><code>${USDT_TRON.base58}</code></span></div>
        <div class="demo-label">${T("把雷米的 T 地址 base58check 解码回字节：", "Remi's T-address, base58check-decoded back to bytes:")}</div>
        ${hexFields([{ hex: E.hex(dec.slice(0, 1)), label: T("前缀 0x41（主网）", "prefix 0x41 (mainnet)"), cls: 4 }, { hex: E.hex(dec.slice(1)), label: T("与以太坊地址相同的 20 字节", "the same 20 bytes as the Ethereum address"), cls: 0 }])}`;
    } else if (view === "data") {
      const d = calldata.slice(2);
      h = `${hexFields([{ hex: d.slice(0, 8), label: T("函数选择器 transfer(address,uint256)", "selector transfer(address,uint256)"), cls: 1 }, { hex: d.slice(8, 72), label: T("收款人（雷米，32 字节补零）", "recipient (Remi, padded to 32 bytes)"), cls: 0 }, { hex: d.slice(72), label: T("金额 25,000,000 = 25 USDT（6 位小数）", "amount 25,000,000 = 25 USDT (6 decimals)"), cls: 3 }])}
        <div class="kv"><span class="k">${T("长度", "length")}</span><span class="v">${d.length / 2} ${T("字节", "bytes")}</span>
        <span class="k">${T("与 Base 上 25 USDC 的 calldata（另行编码）相同？", "same as the 25 USDC call on Base (encoded separately)?")}</span><span class="v hl">${calldata === baseCall ? T("是，逐字节相同 ✓", "yes, byte for byte ✓") : "✗"}</span></div>`;
    } else {
      const refBlock = 86609035; // live head on 2026-09-27 per the facts; hash bytes below are placeholders
      const tx = { raw_data: {
        contract: [{ type: "TriggerSmartContract", parameter: { value: {
          owner_address: "41" + sam.address.slice(2).toLowerCase(),
          contract_address: USDT_TRON.hex,
          data: calldata.slice(2) } } }],
        ref_block_bytes: (refBlock & 0xffff).toString(16).padStart(4, "0"),
        ref_block_hash: T("<取自该区块哈希的 8 个字节>", "<8 bytes taken from that block's hash>"),
        expiration: 1790000060000,
        timestamp: 1790000000000,
        fee_limit: 15000000 } };
      h = `${jsonView(tx, { highlight: ["data", "ref_block_bytes", "ref_block_hash", "fee_limit"] })}
        <div class="kv"><span class="k">ref_block_bytes</span><span class="v">${T("区块号", "block number")} ${refBlock.toLocaleString("en-US")} ${T("的低 2 字节", "→ its low 2 bytes")}</span>
        <span class="k">fee_limit</span><span class="v">15,000,000 sun = 15 TRX ${T("（够付新地址的约 13.4 TRX）", "(covers the ~13.4 TRX of a new-address transfer)")}</span>
        <span class="k">${T("签名", "signature")}</span><span class="v">${T("对 raw_data 的 SHA-256 做 secp256k1 签名（与以太坊同一条曲线）", "secp256k1 over the SHA-256 of raw_data (the same curve as Ethereum)")}</span></div>`;
    }
    $(".tc-out").innerHTML = h;
  };
  onSeg(root, "tc-v", (v) => { view = v; draw(); });
  draw();
}
