// xrp-ledger-address — one secp256k1 teaching key, two address formats, computed for real:
//   Ethereum: keccak256(64-byte public key) → last 20 bytes → 0x… (EIP-55)
//   XRPL:     SHA-256 → RIPEMD-160 of the 33-byte compressed key = 20-byte Account ID → 0x00 ‖ ID ‖ 4-byte checksum
//             → base58 with the XRPL alphabet ("r…"). With Bitcoin's alphabet the same bytes read "1…" (a P2PKH address).
// XRPL wallets normally derive keys from their own seed format; reusing the key here isolates the address encoding.
import * as E from "./_eth.js";
import { seg, onSeg, hexFields, esc } from "./_viz.js";

const BTC58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const XRP58 = "rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz";
// same base58 arithmetic, different alphabet: translate digit by digit
export const toXrplAlphabet = (s) => [...s].map((c) => XRP58[BTC58.indexOf(c)]).join("");

export function xrplAddressFromKey(key) {
  const Q = E.pointMul(BigInt(key));
  const pub33 = E.pubkeyBytes(Q, true);
  const sha = E.sha256(pub33), id = E.ripemd160(sha);
  const payload = E.concat(Uint8Array.of(0x00), id);
  const check = E.hash256(payload).slice(0, 4);
  const btc = E.base58checkEncode(payload);
  return { pub33, pub64: E.concat(E.bigToBytes(Q.x), E.bigToBytes(Q.y)), sha, id, payload, check, btc, xrpl: toXrplAlphabet(btc) };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let who = "remi";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("同一把钥匙，两种地址：以太坊 vs XRP 账本", "One key, two addresses: Ethereum vs the XRP Ledger")}</div>
    <div class="demo-row"><span class="demo-label">${T("教学密钥", "Teaching key")}</span>
      ${seg("xra-who", [["remi", "Remi"], ["sam", "Sam"], ["mallory", "Mallory"]], who)}</div>
    <p class="demo-meta">${T("教学密钥——公开的，永远不要往里面打钱。所有哈希都在你的浏览器里现算。", "Teaching key — public, never fund it. Every hash below is computed live in your browser.")}</p>
    <div class="xra-out"></div>
    <p class="demo-tip">${T("看什么：两条链用的是同一条曲线 secp256k1，差别只在“怎么把公钥变成地址”。XRPL 的做法和比特币传统地址一模一样（SHA-256 → RIPEMD-160 → 版本字节 0x00 → 双 SHA-256 校验和），只是 base58 字母表换了——所以 XRPL 地址都以 r 开头，而比特币的以 1 开头。", "What to notice: both chains use the same curve, secp256k1; they differ only in how a public key becomes an address. XRPL does exactly what Bitcoin's legacy addresses do (SHA-256 → RIPEMD-160 → version byte 0x00 → double-SHA-256 checksum) with a different base58 alphabet — which is why XRPL addresses start with r and Bitcoin's with 1.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = E.cast(who), a = xrplAddressFromKey(c.key);
    const ethHash = E.keccak256(a.pub64);
    $(".xra-out").innerHTML = `
      <div class="demo-label">${T("压缩公钥（33 字节：前缀 02/03 + x 坐标）", "Compressed public key (33 bytes: prefix 02/03 + x)")}</div>
      ${hexFields([{ hex: E.hex(a.pub33.slice(0, 1)), label: T("前缀", "prefix"), cls: 5 }, { hex: E.hex(a.pub33.slice(1)), label: "x", cls: 1 }])}
      <div class="cmp">
        <div class="cmp-cell"><h5>${T("以太坊", "Ethereum")}</h5>
          <div class="kv"><span class="k">keccak256(${T("64 字节公钥", "64-byte key")})</span><span class="v"><code>${esc(E.short(E.hex0x(ethHash), 8))}</code></span>
          <span class="k">${T("取后 20 字节", "last 20 bytes")}</span><span class="v"><code>${esc(E.hex(ethHash.slice(12)))}</code></span>
          <span class="k">${T("地址（EIP-55）", "address (EIP-55)")}</span><span class="v hl"><code>${esc(c.address)}</code></span></div></div>
        <div class="cmp-cell hl"><h5>XRP Ledger</h5>
          <div class="kv"><span class="k">SHA-256(${T("33 字节", "33 bytes")})</span><span class="v"><code>${esc(E.short(E.hex0x(a.sha), 8))}</code></span>
          <span class="k">RIPEMD-160 = Account ID</span><span class="v"><code>${esc(E.hex(a.id))}</code></span>
          <span class="k">${T("校验和（双 SHA-256 前 4 字节）", "checksum (first 4 bytes of double SHA-256)")}</span><span class="v"><code>${esc(E.hex(a.check))}</code></span>
          <span class="k">${T("base58（XRPL 字母表）", "base58 (XRPL alphabet)")}</span><span class="v hl"><code>${esc(a.xrpl)}</code></span>
          <span class="k">${T("同样字节用比特币字母表", "same bytes, Bitcoin alphabet")}</span><span class="v"><code>${esc(a.btc)}</code></span></div></div>
      </div>
      ${hexFields([{ hex: "00", label: T("版本字节", "version byte"), cls: 5 }, { hex: E.hex(a.id), label: "Account ID (RIPEMD-160)", cls: 0 }, { hex: E.hex(a.check), label: T("校验和", "checksum"), cls: 3 }])}`;
  };
  onSeg(root, "xra-who", (v) => { who = v; draw(); });
  draw();
}
