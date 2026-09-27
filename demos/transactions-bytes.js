// transactions-bytes — walk through Remi's signed EIP-1559 transaction byte by byte.
// Everything is computed live: signTx with Remi's teaching key, then rlpDecode/rlpEncode to split the 116 bytes into fields.
import * as E from "./_eth.js";
import { hexFields, stepper, bindStepper, mathLine, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam");
  const tx = { type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" };
  const signed = E.signTx(tx, remi.key);
  const raw = E.unhex(signed.raw);
  const items = E.rlpDecode(raw.slice(1));                 // the 12 list items
  const enc = items.map((it) => E.hex(E.rlpEncode(it)));  // each item's own RLP bytes
  const payloadLen = enc.reduce((a, h) => a + h.length / 2, 0);
  const header = E.hex(raw.slice(1, raw.length - payloadLen));
  const num = (b) => E.bytesToBig(b);
  const names = ["chainId", "nonce", "maxPriorityFeePerGas", "maxFeePerGas", "gasLimit", "to", "value", "data", "accessList", "yParity", "r", "s"];
  const prefixNote = (h) => {
    const p = parseInt(h.slice(0, 2), 16), n = h.length / 2;
    if (n === 1 && p < 0x80) return T(`单个字节 0x${h} < 0x80：自己就是编码，没有前缀`, `a single byte 0x${h} < 0x80 encodes itself, no prefix`);
    if (p === 0x80) return T("0x80 = 空字符串（整数 0 也编码成空字符串）", "0x80 = the empty string (the integer 0 is encoded as the empty string)");
    if (p === 0xc0) return T("0xc0 = 空列表", "0xc0 = the empty list");
    if (p > 0x80 && p <= 0xb7) return T(`前缀 0x${h.slice(0, 2)} = 0x80 + ${p - 0x80}：后面跟 ${p - 0x80} 个字节`, `prefix 0x${h.slice(0, 2)} = 0x80 + ${p - 0x80}: ${p - 0x80} bytes follow`);
    return "";
  };
  const describe = [
    [T("交易类型", "Transaction type"), T("EIP-2718 信封的第一个字节。0x02 = EIP-1559 交易。它不在 RLP 列表里，而是贴在列表前面。", "The first byte of the EIP-2718 envelope. 0x02 = an EIP-1559 transaction. It sits in front of the RLP list, not inside it.")],
    [T("列表头", "List header"), T(`0x${header.slice(0, 2)} = 0xf7 + 1：一个“长列表”，长度本身占 1 个字节；0x${header.slice(2)} = ${payloadLen} 字节的列表内容。`, `0x${header.slice(0, 2)} = 0xf7 + 1: a “long list” whose length takes 1 byte; 0x${header.slice(2)} = ${payloadLen} bytes of list content.`)],
  ];
  const valueNote = (i) => {
    const b = items[i];
    switch (names[i]) {
      case "chainId": return `0x${E.hex(b)} = ${num(b)} ${T("（Base 主网）", "(Base mainnet)")}`;
      case "nonce": return T("= 0：雷米的第一笔交易", "= 0: Remi's first transaction");
      case "maxPriorityFeePerGas": return `${num(b).toLocaleString("en-US")} wei = ${E.formatGwei(num(b))} gwei`;
      case "maxFeePerGas": return `${num(b).toLocaleString("en-US")} wei = ${E.formatGwei(num(b))} gwei`;
      case "gasLimit": return `0x${E.hex(b)} = ${num(b).toLocaleString("en-US")}`;
      case "to": return T(`20 字节地址 = 萨姆 ${E.short(sam.address, 4)}`, `a 20-byte address = Sam ${E.short(sam.address, 4)}`);
      case "value": return `${num(b).toLocaleString("en-US")} wei = ${E.formatEther(num(b))} ETH`;
      case "data": return T("空：这是一笔纯 ETH 转账，不调用任何合约", "empty: a plain ETH transfer, no contract call");
      case "accessList": return T("空的访问列表", "an empty access list");
      case "yParity": return T(`= ${signed.yParity}：告诉验证方 R 点的 y 坐标是偶数，用来恢复公钥`, `= ${signed.yParity}: R's y-coordinate is even — needed to recover the public key`);
      case "r": return T("签名的 r（32 字节）", "the signature's r (32 bytes)");
      case "s": return T("签名的 s（32 字节，低 s 形式）", "the signature's s (32 bytes, low-s form)");
      default: return "";
    }
  };
  const all = [{ hex: "02", label: "type" }, { hex: header, label: T("列表头", "list header") }, ...enc.map((h, i) => ({ hex: h, label: names[i] }))];
  const N = all.length + 1; // + the hash step

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("逐字节拆开雷米的交易（116 字节）", "Remi's transaction, byte by byte (116 bytes)")}</div>
    ${stepper("txb-st", N, lang)}
    <div class="txb-hex"></div>
    <div class="demo-block txb-panel"></div>
    <p class="demo-meta">${T("用雷米的教学密钥现场签名、现场拆解。教学密钥，公开可见，切勿存入资金。", "Signed and split live with Remi's teaching key. Teaching key — public, never fund it.")}</p>
    <p class="demo-tip">${T("看什么：每个字段前面的一个字节告诉解码器“后面有多长”；整数去掉了前导零（0 干脆是空的 0x80）。最后一步：交易哈希就是这 116 个字节的 keccak256。", "What to notice: the byte in front of each field tells the decoder how long it is; integers drop leading zeros (0 is just the empty string 0x80). Last step: the transaction hash is the keccak256 of all 116 bytes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindStepper(root, "txb-st", N, (i) => {
    const hashStep = i === N - 1;
    $(".txb-hex").innerHTML = hexFields(all.map((f, k) => ({ ...f, cls: hashStep ? (k < 2 ? 4 : k >= 11 ? 1 : 0) : k === i ? 0 : k < i ? 3 : 5 })), { wrap: 70 });
    let html;
    if (i < 2) html = `<p><b>${esc(describe[i][0])}</b> · <code>0x${esc(all[i].hex)}</code></p><p>${esc(describe[i][1])}</p>`;
    else if (!hashStep) {
      const k = i - 2, h = enc[k];
      html = `<p><b>${names[k]}</b> · <code>0x${esc(E.short(h, 12))}</code> (${h.length / 2} B)</p><p>${esc(prefixNote(h))}</p><p>${esc(valueNote(k))}</p>`;
      if (k >= 9) html += `<p class="demo-meta">${T("签名三件套在签名之前并不存在：签名哈希只覆盖前 9 个字段。", "The signature trio did not exist before signing: the signing hash covers only the first 9 fields.")}</p>`;
    } else {
      html = `<p><b>${T("交易哈希", "Transaction hash")}</b></p>${mathLine(String.raw`\text{hash} = \text{keccak256}(\underbrace{\texttt{0x02} \,\|\, \text{rlp}([\dots 12 \text{ ${T("项", "items")}}])}_{116\ \text{bytes}})`)}
        <p><code style="word-break:break-all">${signed.hash}</code></p>
        <p class="demo-meta">${T("签名哈希（被签的那 32 字节）", "signing hash (the 32 bytes that were signed)")}: <code>${E.short(signed.sighash, 10)}</code> — ${T("覆盖 0x02 + 前 9 个字段，不含签名。", "covers 0x02 + the first 9 fields, no signature.")}</p>`;
    }
    $(".txb-panel").innerHTML = html;
  });
}
