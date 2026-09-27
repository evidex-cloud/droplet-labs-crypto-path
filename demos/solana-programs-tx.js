// solana-programs-tx — build, sign and inspect a real Solana legacy transaction: Sam sends Remi 100 HBR with a
// Token-2022 TransferChecked instruction (tag 12). Keys are teaching keys (public — never fund them); the HBR mint is a
// teaching mint; the recent blockhash is simulated. Message bytes and the ed25519 signature were cross-checked
// byte for byte against @solana/web3.js. No network.
import * as E from "./_eth.js";
import { hexFields, stats, seg, onSeg, esc } from "./_viz.js";

const kp = (l) => E.solanaKeypair(E.sha256(E.utf8("crypto-path:" + l)));
const u64le = (v) => { const b = new Uint8Array(8); let x = BigInt(v); for (let i = 0; i < 8; i++) { b[i] = Number(x & 0xffn); x >>= 8n; } return b; };
const cu16 = (n) => { const o = []; for (;;) { const b = n & 0x7f; n >>= 7; if (n) o.push(b | 0x80); else { o.push(b); break; } } return Uint8Array.from(o); };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = kp("sam-solana"), remi = kp("remi-solana"), mint = kp("hbr-mint");
  const samAta = E.associatedTokenAddress(sam.pub, mint.pub, E.SOLANA.token2022).bytes;
  const remiAta = E.associatedTokenAddress(remi.pub, mint.pub, E.SOLANA.token2022).bytes;
  const t22 = E.base58Decode(E.SOLANA.token2022);
  const bh = E.sha256(E.utf8("crypto-path:recent-blockhash"));
  const keys = [
    [sam.pub, T("萨姆的钱包（手续费支付者）", "Sam's wallet (fee payer)"), true, true],
    [samAta, T("萨姆的 HBR 代币账户（ATA）", "Sam's HBR token account (ATA)"), false, true],
    [remiAta, T("雷米的 HBR 代币账户（ATA）", "Remi's HBR token account (ATA)"), false, true],
    [mint.pub, T("HBR 铸币账户", "HBR mint"), false, false],
    [t22, T("Token-2022 程序", "Token-2022 program"), false, false],
  ];
  const build = (hbr) => {
    const data = E.concat(Uint8Array.of(12), u64le(BigInt(hbr) * 10n ** 9n), Uint8Array.of(9));
    const ix = E.concat(Uint8Array.of(4), cu16(4), Uint8Array.of(1, 3, 2, 0), cu16(data.length), data);
    const header = Uint8Array.of(1, 0, 2);
    const msg = E.concat(header, cu16(keys.length), ...keys.map((k) => k[0]), bh, cu16(1), ix);
    return { data, ix, header, msg };
  };
  const signed = build(100);
  const sig = E.ed25519Sign(signed.msg, sam.seed);
  let amount = 100;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一笔真实的 Solana 交易：萨姆给雷米转 100 HBR", "A real Solana transaction: Sam sends Remi 100 HBR")}</div>
    <div class="demo-row"><span class="demo-label">${T("消息里的金额", "Amount in the message")}</span>${seg("stx-amt", [["100", "100 HBR"], ["1000", T("改成 1,000 HBR（签名不变）", "change to 1,000 HBR (same signature)")]], "100")}</div>
    <div class="stx-keys"></div>
    <div class="stx-bytes"></div>
    <div class="stx-stats"></div>
    <div class="demo-log stx-log"></div>
    <p class="demo-meta">${T("教学密钥，公开可见，切勿存入资金。HBR 铸币账户是教学用的；最近区块哈希为模拟值（无网络）。消息字节和签名已与 @solana/web3.js 逐字节核对。", "Teaching keys — public, never fund them. The HBR mint is a teaching mint; the recent blockhash is simulated (no network). Message bytes and the signature were checked byte for byte against @solana/web3.js.")}</p>
    <p class="demo-tip">${T("看什么：指令数据只有 10 个字节，账户全靠索引指向消息里的账户表。把金额改成 1,000，消息里金额那几个字节一变，萨姆原来的签名立刻失效。", "What to notice: the instruction data is only 10 bytes; the accounts are indices into the message's account table. Change the amount to 1,000 and a few bytes of the message change — Sam's original signature no longer verifies.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const cur = build(amount);
    $(".stx-keys").innerHTML = `<table><thead><tr><th>#</th><th>${T("账户", "Account")}</th><th>${T("地址", "Address")}</th><th>${T("签名者", "Signer")}</th><th>${T("可写", "Writable")}</th></tr></thead><tbody>${keys.map(([k, name, s, w], i) => `<tr${i === 0 ? ' class="hl"' : ""}><td>${i}</td><td>${name}</td><td><code>${esc(E.short(E.base58Encode(k), 4))}</code></td><td>${s ? "✓" : "—"}</td><td>${w ? "✓" : "—"}</td></tr>`).join("")}</tbody></table>`;
    const keyHex = keys.map((k) => E.hex(k[0])).join("");
    $(".stx-bytes").innerHTML = `<div class="demo-label">${T("消息字节（legacy 格式）", "Message bytes (legacy format)")}</div>` + hexFields([
      { hex: E.hex(cur.header), label: T("消息头：1 个签名，0 个只读签名者，2 个只读非签名者", "header: 1 signature, 0 read-only signers, 2 read-only non-signers"), cls: 5 },
      { hex: "05" + keyHex, label: T("5 个账户地址 × 32 字节", "5 account addresses × 32 bytes"), cls: 1 },
      { hex: E.hex(bh), label: T("最近区块哈希（模拟）", "recent blockhash (simulated)"), cls: 4 },
      { hex: "01" + "04" + "04" + "01030200", label: T("1 条指令：程序 #4，账户 #1 #3 #2 #0", "1 instruction: program #4, accounts #1 #3 #2 #0"), cls: 3 },
      { hex: "0a" + E.hex(cur.data), label: T("数据 10 字节：12 = TransferChecked · 金额（u64 小端）· 小数位 9", "data, 10 bytes: 12 = TransferChecked · amount (u64 little-endian) · decimals 9"), cls: 0 },
    ], { wrap: 72 }) + hexFields([
      { hex: "0c", label: T("指令标签 12", "instruction tag 12"), cls: 2 },
      { hex: E.hex(cur.data.slice(1, 9)), label: T(`金额 ${E.fmtNum(amount)} × 10⁹ 的小端字节`, `amount ${E.fmtNum(amount)} × 10^9, little-endian`), cls: 0 },
      { hex: "09", label: T("小数位", "decimals"), cls: 3 },
    ]);
    const ok = E.ed25519Verify(cur.msg, sig, sam.pub);
    $(".stx-stats").innerHTML = stats([
      [T("消息", "Message"), `${cur.msg.length} B`],
      [T("整笔交易", "Whole transaction"), `${1 + 64 + cur.msg.length} B / 1,232`],
      [T("手续费", "Fee"), `5,000 lamports`],
      [T("萨姆的签名", "Sam's signature"), ok ? T("有效 ✓", "valid ✓") : T("无效 ✗", "invalid ✗"), ok ? "pos" : "neg"],
    ]);
    $(".stx-log").innerHTML = `<div>${T("签名（64 字节，ed25519，萨姆的教学密钥）", "Signature (64 bytes, ed25519, Sam's teaching key)")}: <code style="word-break:break-all">${E.hex(sig)}</code></div>
      <div>${T("交易 ID = 第一个签名的 Base58", "Transaction id = the first signature in base58")}: <code style="word-break:break-all">${E.base58Encode(sig)}</code></div>
      <div class="${ok ? "ok" : "bad"}">${ok ? T("验证通过：签名覆盖的正是这些消息字节。", "Verifies: the signature covers exactly these message bytes.") : T("验证失败：金额的几个字节变了，签名不再匹配——得让萨姆重新签。", "Fails: the amount bytes changed, so the signature no longer matches — Sam would have to sign again.")}</div>`;
  };
  onSeg(root, "stx-amt", (v) => { amount = +v; draw(); });
  draw();
}
