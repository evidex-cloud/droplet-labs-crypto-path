// _eth.js — Crypto Path shared engine, part 1: cryptography and Ethereum encoding (pure JS, zero dependencies, synchronous).
// Every function computes FOR REAL; the important ones are checked against official test vectors in tools/test_engine.mjs
// (run: node tools/test_engine.mjs). Sister engines: _evm.js (a small traced EVM), _defi.js (AMMs, lending, tokenomics,
// prediction markets, staking, MEV), _zk.js (finite fields, polynomials, R1CS, erasure codes). _viz.js draws charts and controls.
//
//  • bytes, SHA-256, SHA-512, RIPEMD-160, HMAC, PBKDF2, Keccak-256   • secp256k1 ECDSA (RFC 6979), sign / ecrecover, EIP-55
//  • BIP39 mnemonics + BIP32/44 derivation → Ethereum address          • EIP-191 personal_sign, EIP-712, EIP-2612 permit, EIP-3009
//  • ABI encode/decode (tuples, arrays), selectors, event topics       • RLP encode/decode, legacy/EIP-155, EIP-1559 and EIP-7702 txs
//  • storage slots (mappings, arrays, EIP-1967), CREATE / CREATE2      • Merkle trees + proofs (OpenZeppelin convention), CIDv1
//  • Schnorr ZK identification, Shamir sharing, Pedersen commitments   • ERC-5564 stealth addresses
//  • ed25519 (RFC 8032), base58, Solana addresses, PDAs, rent          • deterministic rng, units, formatting, tex()
//
// Conventions: bytes are Uint8Array; hex strings shown to people start with 0x; big integers are BigInt; token amounts are integer
// base units (ETH and most ERC-20s: 18 decimals, USDC: 6). Teaching keys come from cast(name) — they are public, never fund them.
import { WORDS } from "./_wordlist.js";
export { WORDS };


/* ============================== bytes ============================== */
export const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export function unhex(s) {
  s = String(s).replace(/\s+/g, "").replace(/^0x/i, "");
  if (s.length % 2) throw new Error("odd-length hex");
  if (!/^[0-9a-f]*$/i.test(s)) throw new Error("invalid hex");
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
  return out;
}
export const utf8 = (s) => new TextEncoder().encode(s);
export const fromUtf8 = (b) => new TextDecoder().decode(b);
export function concat(...arrs) {
  const n = arrs.reduce((a, b) => a + b.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const a of arrs) { out.set(a, o); o += a.length; }
  return out;
}
export const reverse = (b) => Uint8Array.from(b).reverse();
export const equalBytes = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export function u32le(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, true); return b; }
export function u32be(n) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n >>> 0, false); return b; }
export function u64le(n) { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(n), true); return b; }
export function varint(n) {
  n = Number(n);
  if (n < 0xfd) return Uint8Array.of(n);
  if (n <= 0xffff) return Uint8Array.of(0xfd, n & 0xff, n >> 8);
  if (n <= 0xffffffff) return concat(Uint8Array.of(0xfe), u32le(n));
  return concat(Uint8Array.of(0xff), u64le(n));
}
export const bytesToBig = (b) => (b.length ? BigInt("0x" + hex(b)) : 0n);
export function bigToBytes(n, len = 32) {
  let s = BigInt(n).toString(16);
  if (s.length > len * 2) throw new Error("number too large");
  return unhex(s.padStart(len * 2, "0"));
}
export function randomBytes(n) {
  const b = new Uint8Array(n);
  (globalThis.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach((_, i) => (b[i] = (Math.random() * 256) | 0));
  return b;
}

/* ============================== SHA-256 ============================== */
const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
const W256 = new Uint32Array(64);
export function sha256(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length, bitLenHi = Math.floor(len / 0x20000000), bitLenLo = (len << 3) >>> 0;
  const padLen = ((len + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, bitLenHi); dv.setUint32(padLen - 4, bitLenLo);
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a, h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = W256;
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  const out = new Uint8Array(32), odv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => odv.setUint32(i * 4, v));
  return out;
}

/* ============================== SHA-512 (32-bit halves) ============================== */
const K512 = [
  "428a2f98d728ae22", "7137449123ef65cd", "b5c0fbcfec4d3b2f", "e9b5dba58189dbbc", "3956c25bf348b538", "59f111f1b605d019", "923f82a4af194f9b", "ab1c5ed5da6d8118",
  "d807aa98a3030242", "12835b0145706fbe", "243185be4ee4b28c", "550c7dc3d5ffb4e2", "72be5d74f27b896f", "80deb1fe3b1696b1", "9bdc06a725c71235", "c19bf174cf692694",
  "e49b69c19ef14ad2", "efbe4786384f25e3", "0fc19dc68b8cd5b5", "240ca1cc77ac9c65", "2de92c6f592b0275", "4a7484aa6ea6e483", "5cb0a9dcbd41fbd4", "76f988da831153b5",
  "983e5152ee66dfab", "a831c66d2db43210", "b00327c898fb213f", "bf597fc7beef0ee4", "c6e00bf33da88fc2", "d5a79147930aa725", "06ca6351e003826f", "142929670a0e6e70",
  "27b70a8546d22ffc", "2e1b21385c26c926", "4d2c6dfc5ac42aed", "53380d139d95b3df", "650a73548baf63de", "766a0abb3c77b2a8", "81c2c92e47edaee6", "92722c851482353b",
  "a2bfe8a14cf10364", "a81a664bbc423001", "c24b8b70d0f89791", "c76c51a30654be30", "d192e819d6ef5218", "d69906245565a910", "f40e35855771202a", "106aa07032bbd1b8",
  "19a4c116b8d2d0c8", "1e376c085141ab53", "2748774cdf8eeb99", "34b0bcb5e19b48a8", "391c0cb3c5c95a63", "4ed8aa4ae3418acb", "5b9cca4f7763e373", "682e6ff3d6b2b8a3",
  "748f82ee5defb2fc", "78a5636f43172f60", "84c87814a1f0ab72", "8cc702081a6439ec", "90befffa23631e28", "a4506cebde82bde9", "bef9a3f7b2c67915", "c67178f2e372532b",
  "ca273eceea26619c", "d186b8c721c0c207", "eada7dd6cde0eb1e", "f57d4f7fee6ed178", "06f067aa72176fba", "0a637dc5a2c898a6", "113f9804bef90dae", "1b710b35131c471b",
  "28db77f523047d84", "32caab7b40c72493", "3c9ebe0a15c9bebc", "431d67c49c100d4c", "4cc5d4becb3e42b6", "597f299cfc657e2a", "5fcb6fab3ad6faec", "6c44198c4a475817",
].flatMap((s) => [parseInt(s.slice(0, 8), 16) | 0, parseInt(s.slice(8), 16) | 0]);
const Wh = new Int32Array(80), Wl = new Int32Array(80);
export function sha512(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length;
  const padLen = ((len + 17 + 127) >> 7) << 7;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, Math.floor(len / 0x20000000)); dv.setUint32(padLen - 4, (len << 3) >>> 0);
  const H = [0x6a09e667, 0xf3bcc908, 0xbb67ae85, 0x84caa73b, 0x3c6ef372, 0xfe94f82b, 0xa54ff53a, 0x5f1d36f1, 0x510e527f, 0xade682d1, 0x9b05688c, 0x2b3e6c1f, 0x1f83d9ab, 0xfb41bd6b, 0x5be0cd19, 0x137e2179].map((x) => x | 0);
  const add = (ah, al, bh, bl) => { const lo = (al >>> 0) + (bl >>> 0); return [(ah + bh + Math.floor(lo / 0x100000000)) | 0, lo | 0]; };
  const rotr = (h, l, n) => (n < 32 ? [(h >>> n) | (l << (32 - n)), (l >>> n) | (h << (32 - n))] : [(l >>> (n - 32)) | (h << (64 - n)), (h >>> (n - 32)) | (l << (64 - n))]);
  const shr = (h, l, n) => [h >>> n, (l >>> n) | (h << (32 - n))];
  for (let off = 0; off < padLen; off += 128) {
    for (let i = 0; i < 16; i++) { Wh[i] = dv.getInt32(off + i * 8); Wl[i] = dv.getInt32(off + i * 8 + 4); }
    for (let i = 16; i < 80; i++) {
      const [a1h, a1l] = rotr(Wh[i - 15], Wl[i - 15], 1), [a2h, a2l] = rotr(Wh[i - 15], Wl[i - 15], 8), [a3h, a3l] = shr(Wh[i - 15], Wl[i - 15], 7);
      const s0h = a1h ^ a2h ^ a3h, s0l = a1l ^ a2l ^ a3l;
      const [b1h, b1l] = rotr(Wh[i - 2], Wl[i - 2], 19), [b2h, b2l] = rotr(Wh[i - 2], Wl[i - 2], 61), [b3h, b3l] = shr(Wh[i - 2], Wl[i - 2], 6);
      const s1h = b1h ^ b2h ^ b3h, s1l = b1l ^ b2l ^ b3l;
      let [th, tl] = add(Wh[i - 16], Wl[i - 16], s0h, s0l);
      [th, tl] = add(th, tl, Wh[i - 7], Wl[i - 7]);
      [th, tl] = add(th, tl, s1h, s1l);
      Wh[i] = th; Wl[i] = tl;
    }
    let [ah, al, bh, bl, ch, cl, dh, dl, eh, el, fh, fl, gh, gl, hh, hl] = H;
    for (let i = 0; i < 80; i++) {
      const [x1h, x1l] = rotr(eh, el, 14), [x2h, x2l] = rotr(eh, el, 18), [x3h, x3l] = rotr(eh, el, 41);
      const S1h = x1h ^ x2h ^ x3h, S1l = x1l ^ x2l ^ x3l;
      const chh = (eh & fh) ^ (~eh & gh), chl = (el & fl) ^ (~el & gl);
      let [t1h, t1l] = add(hh, hl, S1h, S1l);
      [t1h, t1l] = add(t1h, t1l, chh, chl);
      [t1h, t1l] = add(t1h, t1l, K512[i * 2], K512[i * 2 + 1]);
      [t1h, t1l] = add(t1h, t1l, Wh[i], Wl[i]);
      const [y1h, y1l] = rotr(ah, al, 28), [y2h, y2l] = rotr(ah, al, 34), [y3h, y3l] = rotr(ah, al, 39);
      const S0h = y1h ^ y2h ^ y3h, S0l = y1l ^ y2l ^ y3l;
      const mjh = (ah & bh) ^ (ah & ch) ^ (bh & ch), mjl = (al & bl) ^ (al & cl) ^ (bl & cl);
      const [t2h, t2l] = add(S0h, S0l, mjh, mjl);
      hh = gh; hl = gl; gh = fh; gl = fl; fh = eh; fl = el;
      [eh, el] = add(dh, dl, t1h, t1l);
      dh = ch; dl = cl; ch = bh; cl = bl; bh = ah; bl = al;
      [ah, al] = add(t1h, t1l, t2h, t2l);
    }
    const v = [ah, al, bh, bl, ch, cl, dh, dl, eh, el, fh, fl, gh, gl, hh, hl];
    for (let i = 0; i < 16; i += 2) [H[i], H[i + 1]] = add(H[i], H[i + 1], v[i], v[i + 1]);
  }
  const out = new Uint8Array(64), odv = new DataView(out.buffer);
  H.forEach((x, i) => odv.setInt32(i * 4, x));
  return out;
}

/* ============================== RIPEMD-160 ============================== */
const RL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8, 3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12, 1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2, 4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13];
const RR = [5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12, 6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2, 15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13, 8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14, 12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11];
const SL = [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8, 7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12, 11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5, 11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12, 9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6];
const SR = [8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6, 9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11, 9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5, 15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8, 8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11];
const KL = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e], KR = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];
function rf(j, x, y, z) {
  if (j < 16) return x ^ y ^ z;
  if (j < 32) return (x & y) | (~x & z);
  if (j < 48) return (x | ~y) ^ z;
  if (j < 64) return (x & z) | (y & ~z);
  return x ^ (y | ~z);
}
const rotl = (x, n) => (x << n) | (x >>> (32 - n));
export function ripemd160(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const len = msg.length, padLen = ((len + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(padLen);
  m.set(msg); m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(padLen - 8, (len << 3) >>> 0, true); dv.setUint32(padLen - 4, Math.floor(len / 0x20000000), true);
  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const X = new Int32Array(16);
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) X[i] = dv.getInt32(off + i * 4, true);
    let al = h0, bl = h1, cl = h2, dl = h3, el = h4, ar = h0, br = h1, cr = h2, dr = h3, er = h4;
    for (let j = 0; j < 80; j++) {
      const r = j >> 4;
      let t = (rotl((al + rf(j, bl, cl, dl) + X[RL[j]] + KL[r]) | 0, SL[j]) + el) | 0;
      al = el; el = dl; dl = rotl(cl, 10); cl = bl; bl = t;
      t = (rotl((ar + rf(79 - j, br, cr, dr) + X[RR[j]] + KR[r]) | 0, SR[j]) + er) | 0;
      ar = er; er = dr; dr = rotl(cr, 10); cr = br; br = t;
    }
    const t = (h1 + cl + dr) | 0;
    h1 = (h2 + dl + er) | 0; h2 = (h3 + el + ar) | 0; h3 = (h4 + al + br) | 0; h4 = (h0 + bl + cr) | 0; h0 = t;
  }
  const out = new Uint8Array(20), odv = new DataView(out.buffer);
  [h0, h1, h2, h3, h4].forEach((v, i) => odv.setInt32(i * 4, v, true));
  return out;
}
export const hash160 = (b) => ripemd160(sha256(b)); // used for P2PKH / P2WPKH / P2SH

/* ============================== HMAC / PBKDF2 / tagged hash ============================== */
export function hmac(hashFn, blockSize, key, msg) {
  if (typeof key === "string") key = utf8(key);
  if (typeof msg === "string") msg = utf8(msg);
  if (key.length > blockSize) key = hashFn(key);
  const k = new Uint8Array(blockSize); k.set(key);
  const ipad = k.map((x) => x ^ 0x36), opad = k.map((x) => x ^ 0x5c);
  return hashFn(concat(opad, hashFn(concat(ipad, msg))));
}
export const hmacSha256 = (key, msg) => hmac(sha256, 64, key, msg);
export const hmacSha512 = (key, msg) => hmac(sha512, 128, key, msg);
export function pbkdf2Sha512(password, salt, iterations, dkLen = 64) {
  if (typeof password === "string") password = utf8(password);
  if (typeof salt === "string") salt = utf8(salt);
  const blocks = Math.ceil(dkLen / 64), out = new Uint8Array(blocks * 64);
  for (let b = 1; b <= blocks; b++) {
    let u = hmacSha512(password, concat(salt, u32be(b)));
    const t = Uint8Array.from(u);
    for (let i = 1; i < iterations; i++) { u = hmacSha512(password, u); for (let j = 0; j < 64; j++) t[j] ^= u[j]; }
    out.set(t, (b - 1) * 64);
  }
  return out.slice(0, dkLen);
}
const tagCache = new Map();
export function taggedHash(tag, ...msgs) { // BIP340: SHA256(SHA256(tag) || SHA256(tag) || msg)
  let th = tagCache.get(tag);
  if (!th) { th = sha256(utf8(tag)); tagCache.set(tag, th); }
  return sha256(concat(th, th, ...msgs));
}

/* ============================== modular arithmetic ============================== */
export const mod = (a, m) => { const r = a % m; return r >= 0n ? r : r + m; };
export function modInv(a, m) {
  a = mod(a, m);
  if (a === 0n) throw new Error("no inverse of 0");
  let [lm, hm, low, high] = [1n, 0n, a, m];
  while (low > 1n) { const r = high / low; [lm, hm] = [hm - lm * r, lm]; [low, high] = [high - low * r, low]; }
  return mod(lm, m);
}
export function modPow(b, e, m) {
  let r = 1n; b = mod(b, m);
  while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; }
  return r;
}

/* ============================== secp256k1 ============================== */
// Curve: y^2 = x^3 + 7 over the prime field F_p. G generates a group of prime order n.
export const CURVE = {
  p: 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2fn,
  n: 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n,
  a: 0n, b: 7n,
  Gx: 0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n,
  Gy: 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n,
};
const { p: P, n: N } = CURVE;
export const G = { x: CURVE.Gx, y: CURVE.Gy };
export const INF = null; // the point at infinity (group identity)

export function isOnCurve(pt) { return pt === INF || mod(pt.y * pt.y - pt.x * pt.x * pt.x - 7n, P) === 0n; }
export const pointNeg = (pt) => (pt === INF ? INF : { x: pt.x, y: mod(-pt.y, P) });
export function pointAdd(A, B) { // affine, readable version (used for teaching)
  if (A === INF) return B;
  if (B === INF) return A;
  if (A.x === B.x && mod(A.y + B.y, P) === 0n) return INF;
  const lam = A.x === B.x && A.y === B.y
    ? mod(3n * A.x * A.x * modInv(2n * A.y, P), P)
    : mod((B.y - A.y) * modInv(B.x - A.x, P), P);
  const x = mod(lam * lam - A.x - B.x, P);
  return { x, y: mod(lam * (A.x - x) - A.y, P) };
}
// fast path: Jacobian coordinates (X, Y, Z) represent x = X/Z^2, y = Y/Z^3
function jDouble([X, Y, Z]) {
  if (Y === 0n || Z === 0n) return [0n, 1n, 0n];
  const YY = (Y * Y) % P, S = (4n * X * YY) % P, M = (3n * X * X) % P;
  const X3 = mod(M * M - 2n * S, P);
  return [X3, mod(M * (S - X3) - 8n * YY * YY, P), (2n * Y * Z) % P];
}
function jAdd(A, B) {
  if (A[2] === 0n) return B;
  if (B[2] === 0n) return A;
  const [X1, Y1, Z1] = A, [X2, Y2, Z2] = B;
  const Z1Z1 = (Z1 * Z1) % P, Z2Z2 = (Z2 * Z2) % P;
  const U1 = (X1 * Z2Z2) % P, U2 = (X2 * Z1Z1) % P;
  const S1 = (Y1 * Z2 * Z2Z2) % P, S2 = (Y2 * Z1 * Z1Z1) % P;
  if (U1 === U2) return S1 === S2 ? jDouble(A) : [0n, 1n, 0n];
  const H = mod(U2 - U1, P), R = mod(S2 - S1, P), HH = (H * H) % P, HHH = (H * HH) % P, V = (U1 * HH) % P;
  const X3 = mod(R * R - HHH - 2n * V, P);
  return [X3, mod(R * (V - X3) - S1 * HHH, P), (H * Z1 * Z2) % P];
}
const toJ = (pt) => (pt === INF ? [0n, 1n, 0n] : [pt.x, pt.y, 1n]);
function fromJ([X, Y, Z]) {
  if (Z === 0n) return INF;
  const zi = modInv(Z, P), zi2 = (zi * zi) % P;
  return { x: (X * zi2) % P, y: (Y * zi2 * zi) % P };
}
// Fixed-base table for G: GT[i][j] = j·16^i·G (64 windows × 16 entries), built lazily on first use (~10 ms).
let GT = null;
function gTable() {
  if (GT) return GT;
  GT = []; let base = toJ(G);
  for (let i = 0; i < 64; i++) {
    const row = [[0n, 1n, 0n]]; let acc = [0n, 1n, 0n];
    for (let j = 1; j < 16; j++) { acc = jAdd(acc, base); row.push(acc); }
    GT.push(row.map((p) => { const a = fromJ(p); return a === INF ? [0n, 1n, 0n] : [a.x, a.y, 1n]; }));
    for (let d = 0; d < 4; d++) base = jDouble(base);
  }
  return GT;
}
export function pointMul(k, pt = G) { // k·pt: fixed-base 4-bit windows for G, double-and-add otherwise
  k = mod(BigInt(k), N);
  if (pt === G || (pt && pt.x === G.x && pt.y === G.y)) {
    const tb = gTable(); let R = [0n, 1n, 0n];
    for (let i = 0; k > 0n; i++, k >>= 4n) { const w = Number(k & 15n); if (w) R = jAdd(R, tb[i][w]); }
    return fromJ(R);
  }
  let R = [0n, 1n, 0n], Q = toJ(pt);
  while (k > 0n) { if (k & 1n) R = jAdd(R, Q); Q = jDouble(Q); k >>= 1n; }
  return fromJ(R);
}
export const pointAddFast = (A, B) => fromJ(jAdd(toJ(A), toJ(B)));
export const hasEvenY = (pt) => (pt.y & 1n) === 0n;
export function liftX(x) { // BIP340 lift_x: the point with this x and even y
  x = BigInt(x);
  if (x >= P) return null;
  const c = mod(x * x * x + 7n, P), y = modPow(c, (P + 1n) / 4n, P);
  if ((y * y) % P !== c) return null;
  return { x, y: (y & 1n) === 0n ? y : P - y };
}
export function pubkeyBytes(pt, compressed = true) {
  if (!compressed) return concat(Uint8Array.of(4), bigToBytes(pt.x), bigToBytes(pt.y));
  return concat(Uint8Array.of(hasEvenY(pt) ? 2 : 3), bigToBytes(pt.x));
}
export const xonly = (pt) => bigToBytes(pt.x);
export function parsePubkey(b) {
  if (typeof b === "string") b = unhex(b);
  if (b.length === 65 && b[0] === 4) {
    const pt = { x: bytesToBig(b.slice(1, 33)), y: bytesToBig(b.slice(33)) };
    if (!isOnCurve(pt)) throw new Error("point not on curve");
    return pt;
  }
  if (b.length === 33 && (b[0] === 2 || b[0] === 3)) {
    const pt = liftX(bytesToBig(b.slice(1)));
    if (!pt) throw new Error("x not on curve");
    return b[0] === 2 ? pt : pointNeg(pt);
  }
  if (b.length === 32) { const pt = liftX(bytesToBig(b)); if (!pt) throw new Error("x not on curve"); return pt; }
  throw new Error("bad public key encoding");
}
export const isValidPrivkey = (d) => { d = BigInt(d); return d > 0n && d < N; };
export function randomPrivkey() {
  for (;;) { const d = bytesToBig(randomBytes(32)); if (isValidPrivkey(d)) return d; }
}

/* ---------- ECDSA (RFC 6979 deterministic nonce, low-S) ---------- */
export function rfc6979(d, h32, extra = new Uint8Array(0)) {
  const x = bigToBytes(d), h = bigToBytes(mod(bytesToBig(h32), N));
  let V = new Uint8Array(32).fill(1), K = new Uint8Array(32);
  K = hmacSha256(K, concat(V, Uint8Array.of(0), x, h, extra)); V = hmacSha256(K, V);
  K = hmacSha256(K, concat(V, Uint8Array.of(1), x, h, extra)); V = hmacSha256(K, V);
  for (;;) {
    V = hmacSha256(K, V);
    const k = bytesToBig(V);
    if (k > 0n && k < N) return k;
    K = hmacSha256(K, concat(V, Uint8Array.of(0))); V = hmacSha256(K, V);
  }
}
// z = message hash (32 bytes). Returns {r, s, k, R} — k and R exposed ONLY for teaching demos.
export function ecdsaSign(z32, d, { k = null, lowS = true } = {}) {
  d = BigInt(d);
  const z = bytesToBig(z32);
  k = k == null ? rfc6979(d, z32) : mod(BigInt(k), N);
  const R = pointMul(k);
  const r = mod(R.x, N);
  if (r === 0n) throw new Error("bad nonce");
  let s = mod(modInv(k, N) * (z + r * d), N);
  if (s === 0n) throw new Error("bad nonce");
  if (lowS && s > N / 2n) s = N - s;
  return { r, s, k, R };
}
export function ecdsaVerify(z32, sig, Q) {
  const { r, s } = sig;
  if (r <= 0n || r >= N || s <= 0n || s >= N) return false;
  const z = bytesToBig(z32), w = modInv(s, N);
  const X = pointAddFast(pointMul(mod(z * w, N)), pointMul(mod(r * w, N), Q));
  return X !== INF && mod(X.x, N) === r;
}

/* ============================== Keccak-256 (Ethereum's hash; original Keccak padding 0x01) ============================== */
// State = 25 lanes of 64 bits, stored as 50 uint32 words (lo, hi) — fast enough for Merkle trees of a few thousand leaves.
const KRC = [
  [0x00000001, 0x00000000], [0x00008082, 0x00000000], [0x0000808a, 0x80000000], [0x80008000, 0x80000000],
  [0x0000808b, 0x00000000], [0x80000001, 0x00000000], [0x80008081, 0x80000000], [0x00008009, 0x80000000],
  [0x0000008a, 0x00000000], [0x00000088, 0x00000000], [0x80008009, 0x00000000], [0x8000000a, 0x00000000],
  [0x8000808b, 0x00000000], [0x0000008b, 0x80000000], [0x00008089, 0x80000000], [0x00008003, 0x80000000],
  [0x00008002, 0x80000000], [0x00000080, 0x80000000], [0x0000800a, 0x00000000], [0x8000000a, 0x80000000],
  [0x80008081, 0x80000000], [0x00008080, 0x80000000], [0x80000001, 0x00000000], [0x80008008, 0x80000000],
];
// rotation offset for lane (x, y), indexed x + 5y
const KROT = [0, 1, 62, 28, 27, 36, 44, 6, 55, 20, 3, 10, 43, 25, 39, 41, 45, 15, 21, 8, 18, 2, 61, 56, 14];
function keccakF(s) { // s: Uint32Array(50), lane i = (s[2i] lo, s[2i+1] hi)
  const C = new Uint32Array(10), B = new Uint32Array(50);
  for (let round = 0; round < 24; round++) {
    for (let x = 0; x < 5; x++) {
      C[2 * x] = s[2 * x] ^ s[2 * x + 10] ^ s[2 * x + 20] ^ s[2 * x + 30] ^ s[2 * x + 40];
      C[2 * x + 1] = s[2 * x + 1] ^ s[2 * x + 11] ^ s[2 * x + 21] ^ s[2 * x + 31] ^ s[2 * x + 41];
    }
    for (let x = 0; x < 5; x++) {
      const a = (x + 4) % 5, b = (x + 1) % 5;
      const lo = C[2 * b], hi = C[2 * b + 1];
      const Dlo = C[2 * a] ^ ((lo << 1) | (hi >>> 31)), Dhi = C[2 * a + 1] ^ ((hi << 1) | (lo >>> 31));
      for (let y = 0; y < 5; y++) { s[2 * (x + 5 * y)] ^= Dlo; s[2 * (x + 5 * y) + 1] ^= Dhi; }
    }
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) { // rho + pi: B[y, 2x+3y] = rot(A[x,y])
      const i = x + 5 * y, r = KROT[i], lo = s[2 * i], hi = s[2 * i + 1];
      let nlo, nhi;
      if (r === 0) { nlo = lo; nhi = hi; }
      else if (r < 32) { nlo = (lo << r) | (hi >>> (32 - r)); nhi = (hi << r) | (lo >>> (32 - r)); }
      else if (r === 32) { nlo = hi; nhi = lo; }
      else { const m = r - 32; nlo = (hi << m) | (lo >>> (32 - m)); nhi = (lo << m) | (hi >>> (32 - m)); }
      const j = y + 5 * ((2 * x + 3 * y) % 5);
      B[2 * j] = nlo; B[2 * j + 1] = nhi;
    }
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { // chi
      const i = x + 5 * y, i1 = (x + 1) % 5 + 5 * y, i2 = (x + 2) % 5 + 5 * y;
      s[2 * i] = B[2 * i] ^ (~B[2 * i1] & B[2 * i2]);
      s[2 * i + 1] = B[2 * i + 1] ^ (~B[2 * i1 + 1] & B[2 * i2 + 1]);
    }
    s[0] ^= KRC[round][0]; s[1] ^= KRC[round][1]; // iota
  }
}
export function keccak256(msg) {
  if (typeof msg === "string") msg = utf8(msg);
  const rate = 136, s = new Uint32Array(50);
  const padLen = Math.floor(msg.length / rate) * rate + rate;
  const m = new Uint8Array(padLen); m.set(msg);
  m[msg.length] ^= 0x01; m[padLen - 1] ^= 0x80;
  for (let off = 0; off < padLen; off += rate) {
    for (let i = 0; i < rate / 4; i++) s[i] ^= m[off + 4 * i] | (m[off + 4 * i + 1] << 8) | (m[off + 4 * i + 2] << 16) | (m[off + 4 * i + 3] << 24);
    keccakF(s);
  }
  const out = new Uint8Array(32);
  for (let i = 0; i < 8; i++) { const w = s[i]; out[4 * i] = w & 255; out[4 * i + 1] = (w >>> 8) & 255; out[4 * i + 2] = (w >>> 16) & 255; out[4 * i + 3] = w >>> 24; }
  return out;
}
export const keccakHex = (m) => "0x" + hex(keccak256(m));
export const toBytes = (x) => (x instanceof Uint8Array ? x : typeof x === "string" && /^0x[0-9a-f]*$/i.test(x) ? unhex(x) : utf8(String(x)));
export const hex0x = (b) => "0x" + hex(b);

/* ============================== Ethereum keys, addresses, signatures ============================== */
// Private key → public key (uncompressed, 64 bytes without the 0x04 prefix) → address = last 20 bytes of keccak256(pubkey).
export function pubkey64(d) { const Q = pointMul(BigInt(d)); return concat(bigToBytes(Q.x), bigToBytes(Q.y)); }
export function addressFromPubkey(Q) { const b = concat(bigToBytes(Q.x), bigToBytes(Q.y)); return toChecksumAddress(hex(keccak256(b).slice(12))); }
export const addressOf = (d) => addressFromPubkey(pointMul(BigInt(d)));
// EIP-55 mixed-case checksum
export function toChecksumAddress(a) {
  const lower = String(a).replace(/^0x/i, "").toLowerCase();
  const h = hex(keccak256(utf8(lower)));
  return "0x" + [...lower].map((c, i) => (parseInt(h[i], 16) >= 8 ? c.toUpperCase() : c)).join("");
}
export const isChecksumValid = (a) => /^0x[0-9a-fA-F]{40}$/.test(a) && toChecksumAddress(a) === a;
// a teaching key derived from a name — NEVER use such keys for real funds
export const demoKey = (name) => bytesToBig(keccak256(utf8(name)));

// Sign a 32-byte digest the Ethereum way → {r, s, v (27/28), yParity (0/1), sig (65-byte hex r‖s‖v)}. Deterministic (RFC 6979), low-S.
export function ethSign(digest32, d) {
  d = BigInt(d);
  const { r, s: s0, R } = ecdsaSign(digest32, d, { lowS: false });
  let yParity = Number(R.y & 1n), s = s0;
  if (s > N / 2n) { s = N - s; yParity ^= 1; } // flipping s flips which R the signature points to
  const v = 27 + yParity;
  return { r, s, v, yParity, sig: "0x" + hex(bigToBytes(r)) + hex(bigToBytes(s)) + v.toString(16).padStart(2, "0") };
}
export function splitSig(sig) {
  const b = unhex(sig); if (b.length !== 65) throw new Error("signature must be 65 bytes");
  let v = b[64]; if (v < 27) v += 27;
  return { r: bytesToBig(b.slice(0, 32)), s: bytesToBig(b.slice(32, 64)), v, yParity: v - 27 };
}
// ecrecover: digest + signature → the public key (and address) that must have signed it
export function recoverPubkey(digest32, { r, s, yParity }) {
  r = BigInt(r); s = BigInt(s);
  if (r <= 0n || r >= N || s <= 0n || s >= N) throw new Error("invalid r/s");
  const c = mod(r * r * r + 7n, P); let y = modPow(c, (P + 1n) / 4n, P);
  if ((y * y) % P !== c) throw new Error("r is not an x-coordinate on the curve");
  if (Number(y & 1n) !== yParity) y = P - y;
  const Rpt = { x: r, y }, z = bytesToBig(digest32), rInv = modInv(r, N);
  // Q = r^-1 (sR − zG)
  const Q = pointAddFast(pointMul(mod(s * rInv, N), Rpt), pointMul(mod(-z * rInv, N)));
  if (Q === INF) throw new Error("recovery failed");
  return Q;
}
export const recoverAddress = (digest32, sig) => addressFromPubkey(recoverPubkey(digest32, typeof sig === "string" ? splitSig(sig) : sig));
export const verifyEth = (digest32, sig, address) => { try { return recoverAddress(digest32, sig).toLowerCase() === String(address).toLowerCase(); } catch { return false; } };

// EIP-191 personal_sign: keccak256("\x19Ethereum Signed Message:\n" + len(message) + message)
export function hashMessage(msg) {
  const m = toBytes(msg);
  return keccak256(concat(utf8("\x19Ethereum Signed Message:\n" + m.length), m));
}
export const signMessage = (msg, d) => ethSign(hashMessage(msg), d);

/* ============================== RLP + contract addresses ============================== */
export function rlpEncode(x) {
  if (Array.isArray(x)) { const body = concat(...x.map(rlpEncode)); return concat(rlpLen(body.length, 0xc0), body); }
  let b;
  if (typeof x === "number" || typeof x === "bigint") { const n = BigInt(x); b = n === 0n ? new Uint8Array(0) : unhex(n.toString(16).padStart(n.toString(16).length + (n.toString(16).length % 2), "0")); }
  else b = toBytes(x);
  if (b.length === 1 && b[0] < 0x80) return b;
  return concat(rlpLen(b.length, 0x80), b);
}
function rlpLen(len, offset) {
  if (len < 56) return Uint8Array.of(offset + len);
  const h = len.toString(16), lb = unhex(h.length % 2 ? "0" + h : h);
  return concat(Uint8Array.of(offset + 55 + lb.length), lb);
}
// CREATE: address = keccak256(rlp([sender, nonce]))[12:]
export const createAddress = (sender, nonce) => toChecksumAddress(hex(keccak256(rlpEncode([unhex(sender), nonce])).slice(12)));
// CREATE2 (EIP-1014): keccak256(0xff ‖ deployer ‖ salt ‖ keccak256(initCode))[12:]
export const create2Address = (deployer, salt32, initCode) => toChecksumAddress(hex(keccak256(concat(Uint8Array.of(0xff), unhex(deployer), toBytes(salt32), keccak256(toBytes(initCode)))).slice(12)));

/* ============================== EIP-712 typed structured data ============================== */
// types = { Person:[{name, type}], Mail:[…] } (EIP712Domain may be omitted; it is derived from the domain object)
export function encodeType(primary, types) {
  const deps = new Set();
  const find = (t) => { const base = t.replace(/\[\d*\]$/, ""); if (deps.has(base) || !types[base]) return; deps.add(base); types[base].forEach((f) => find(f.type)); };
  find(primary); deps.delete(primary);
  return [primary, ...[...deps].sort()].map((t) => `${t}(${types[t].map((f) => `${f.type} ${f.name}`).join(",")})`).join("");
}
export const typeHash = (primary, types) => keccak256(utf8(encodeType(primary, types)));
function encodeValue(type, v, types) {
  if (types[type]) return hashStruct(type, v, types);
  const arr = type.match(/^(.*)\[\d*\]$/);
  if (arr) return keccak256(concat(...v.map((x) => encodeValue(arr[1], x, types))));
  if (type === "string") return keccak256(utf8(v));
  if (type === "bytes") return keccak256(toBytes(v));
  return abiEncodeOne(type, v).head;
}
export function encodeData(primary, data, types) {
  return concat(typeHash(primary, types), ...types[primary].map((f) => encodeValue(f.type, data[f.name], types)));
}
export const hashStruct = (primary, data, types) => keccak256(encodeData(primary, data, types));
const DOMAIN_FIELDS = [["name", "string"], ["version", "string"], ["chainId", "uint256"], ["verifyingContract", "address"], ["salt", "bytes32"]];
export function domainType(domain) { return DOMAIN_FIELDS.filter(([k]) => domain[k] != null).map(([name, type]) => ({ name, type })); }
export const domainSeparator = (domain) => hashStruct("EIP712Domain", domain, { EIP712Domain: domainType(domain) });
// digest = keccak256(0x19 ‖ 0x01 ‖ domainSeparator ‖ hashStruct(message))
export function typedDataHash({ domain, types, primaryType, message }) {
  return keccak256(concat(Uint8Array.of(0x19, 0x01), domainSeparator(domain), hashStruct(primaryType, message, types)));
}
export const signTypedData = (td, d) => ethSign(typedDataHash(td), d);

/* ---------- EIP-3009 (USDC's gasless "transfer with authorization") ---------- */
export const TRANSFER_WITH_AUTHORIZATION = [
  { name: "from", type: "address" }, { name: "to", type: "address" }, { name: "value", type: "uint256" },
  { name: "validAfter", type: "uint256" }, { name: "validBefore", type: "uint256" }, { name: "nonce", type: "bytes32" },
];
// Build the typed data an agent signs to pay `value` base units of USDC. domain name/version are the token's own (USDC uses version "2").
export function eip3009TypedData({ from, to, value, validAfter = 0, validBefore, nonce, chainId = 8453, token = USDC.base, name = "USD Coin", version = "2" }) {
  return {
    domain: { name, version, chainId, verifyingContract: token },
    types: { TransferWithAuthorization: TRANSFER_WITH_AUTHORIZATION },
    primaryType: "TransferWithAuthorization",
    message: { from, to, value: BigInt(value), validAfter: BigInt(validAfter), validBefore: BigInt(validBefore), nonce },
  };
}

/* ============================== Merkle trees (keccak256, sorted pairs — the OpenZeppelin MerkleProof convention) ============================== */
const cmpBytes = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
export const hashPair = (a, b, hashFn = keccak256) => (cmpBytes(a, b) <= 0 ? hashFn(concat(a, b)) : hashFn(concat(b, a)));
// leaves: array of 32-byte hashes (hash your data first, e.g. keccak256(utf8(s))). Odd node at a level is carried up unchanged.
export function merkleBuild(leaves, hashFn = keccak256) {
  if (!leaves.length) throw new Error("no leaves");
  const layers = [leaves.slice()];
  while (layers[layers.length - 1].length > 1) {
    const cur = layers[layers.length - 1], next = [];
    for (let i = 0; i < cur.length; i += 2) next.push(i + 1 < cur.length ? hashPair(cur[i], cur[i + 1], hashFn) : cur[i]);
    layers.push(next);
  }
  return { layers, root: layers[layers.length - 1][0] };
}
export function merkleProofFor(tree, index) {
  const proof = []; let i = index;
  for (let l = 0; l < tree.layers.length - 1; l++) {
    const layer = tree.layers[l], sib = i ^ 1;
    if (sib < layer.length) proof.push(layer[sib]);
    i >>= 1;
  }
  return proof;
}
export const merkleVerify = (leaf, proof, root, hashFn = keccak256) => equalBytes(proof.reduce((h, p) => hashPair(h, p, hashFn), leaf), root);

/* ============================== Content addressing (IPFS CIDv1, raw codec, sha2-256) ============================== */
const B32 = "abcdefghijklmnopqrstuvwxyz234567";
export function base32(bytes) {
  let bits = 0, val = 0, out = "";
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
// CIDv1 = <version 0x01><codec 0x55 raw><multihash: 0x12 sha2-256, 0x20 length, digest>, multibase 'b' = base32 lower
export function cidV1Raw(data) {
  const digest = sha256(toBytes(data));
  const bytes = concat(Uint8Array.of(0x01, 0x55, 0x12, 0x20), digest);
  return { cid: "b" + base32(bytes), bytes, digest };
}

/* ============================== Schnorr identification (a real zero-knowledge proof of knowing a private key) ============================== */
// Prover knows x with P = xG. 1) commit R = rG  2) verifier sends challenge c  3) prover answers s = r + c·x (mod n)
// Verifier checks sG = R + cP. Fiat–Shamir: c = H(R ‖ P ‖ message) makes it non-interactive (that is a signature).
export const schnorrCommit = (r) => pointMul(BigInt(r));
export const schnorrRespond = (r, c, x) => mod(BigInt(r) + BigInt(c) * BigInt(x), N);
export function schnorrCheck(Ppub, R, c, s) { const lhs = pointMul(BigInt(s)), rhs = pointAddFast(R, pointMul(mod(BigInt(c), N), Ppub)); return lhs !== INF && rhs !== INF && lhs.x === rhs.x && lhs.y === rhs.y; }
export const fiatShamirChallenge = (R, Ppub, msg = "") => mod(bytesToBig(sha256(concat(bigToBytes(R.x), bigToBytes(Ppub.x), toBytes(msg)))), N);
// probability that a prover who does NOT know the secret survives k rounds of a protocol with per-round cheat chance q
export const cheatSurvival = (k, q = 0.5) => q ** k;

/* ============================== Shamir secret sharing (t-of-n, over the prime field 2^127 − 1) ============================== */
export const SHAMIR_P = (1n << 127n) - 1n;
export function shamirSplit(secret, n, t, rand = rng(7)) {
  const coeffs = [mod(BigInt(secret), SHAMIR_P)];
  for (let i = 1; i < t; i++) { let c = 0n; for (let k = 0; k < 4; k++) c = (c << 32n) | BigInt(Math.floor(rand() * 2 ** 32)); coeffs.push(mod(c, SHAMIR_P)); }
  const f = (x) => coeffs.reduceRight((acc, a) => mod(acc * x + a, SHAMIR_P), 0n);
  return { shares: Array.from({ length: n }, (_, i) => ({ x: BigInt(i + 1), y: f(BigInt(i + 1)) })), coeffs };
}
// Lagrange interpolation at x = 0:  f(0) = Σ y_j Π_{m≠j} x_m / (x_m − x_j)
export function shamirCombine(shares) {
  let acc = 0n;
  shares.forEach((sj, j) => {
    let num = 1n, den = 1n;
    shares.forEach((sm, m) => { if (m !== j) { num = mod(num * sm.x, SHAMIR_P); den = mod(den * (sm.x - sj.x), SHAMIR_P); } });
    acc = mod(acc + sj.y * num * modInv(den, SHAMIR_P), SHAMIR_P);
  });
  return acc;
}

/* ============================== Units & fees ============================== */
// card: fee = pct·amount + fixed (e.g. 2.9% + $0.30 online)
export const cardFee = (amount, pct = 0.029, fixed = 0.3) => pct * amount + fixed;
export const feeShare = (amount, fee) => fee / amount;
// token base units (USDC has 6 decimals): "3.00" → 3000000n
export function toUnits(amount, decimals = 6) {
  const [i, f = ""] = String(amount).split(".");
  return BigInt(i || "0") * 10n ** BigInt(decimals) + BigInt((f + "0".repeat(decimals)).slice(0, decimals) || "0");
}
export function fromUnits(units, decimals = 6) {
  const u = BigInt(units), neg = u < 0n, a = neg ? -u : u, base = 10n ** BigInt(decimals);
  const frac = (a % base).toString().padStart(decimals, "0").replace(/0+$/, "");
  return (neg ? "-" : "") + (a / base).toString() + (frac ? "." + frac : "");
}
// amortized per-payment overhead when n payments share fixed costs (a channel open+close, or one batch settlement)
export const amortized = (fixedCost, n, perPayment = 0) => fixedCost / n + perPayment;
// EIP-1559: next base fee = base × (1 + (used − target) / target / 8)
export const nextBaseFee = (baseFee, gasUsed, gasTarget) => baseFee * (1 + (gasUsed - gasTarget) / gasTarget / 8);
export const txFeeGwei = (gasUsed, baseFee, tip) => gasUsed * (baseFee + tip);
export const GWEI = 1e-9; // in ETH

/* ============================== Cryptoeconomic security & mechanisms ============================== */
// A system is safe against a bribed/corrupt validator set when cost of corruption exceeds profit from corruption
export const costOfCorruption = (stake, slashFraction) => stake * slashFraction;
export const isEconomicallySecure = (stake, slashFraction, profit) => costOfCorruption(stake, slashFraction) > profit;
// optimistic verification: probability a fraud goes unchallenged with m independent watchers each checking with prob q
export const fraudUndetected = (m, q) => (1 - q) ** m;
// expected value of cheating: gain·P(undetected) − penalty·P(detected)
export const cheatEV = (gain, penalty, pDetect) => gain * (1 - pDetect) - penalty * pDetect;
export function auction(bids, rule = "second") { // bids: [{who, bid}] → {winner, price}
  const s = bids.slice().sort((a, b) => b.bid - a.bid);
  if (!s.length) return null;
  return { winner: s[0].who, price: rule === "first" ? s[0].bid : (s[1] ? s[1].bid : 0), ranking: s };
}
// escrow state machine used by several demos
export const ESCROW_STATES = ["Created", "Funded", "Delivered", "Released", "Refunded", "Disputed"];
export function escrowStep(state, action) {
  const T = { Created: { fund: "Funded" }, Funded: { deliver: "Delivered", timeout: "Refunded" }, Delivered: { approve: "Released", dispute: "Disputed", timeout: "Released" }, Disputed: { rulePay: "Released", ruleRefund: "Refunded" } };
  const next = (T[state] || {})[action];
  return next ? { ok: true, state: next } : { ok: false, state };
}

/* ============================== BIP32 / BIP39 ============================== */
export const HARDENED = 0x80000000;
const VERSIONS = { xprv: 0x0488ade4, xpub: 0x0488b21e, yprv: 0x049d7878, ypub: 0x049d7cb2, zprv: 0x04b2430c, zpub: 0x04b24746, tprv: 0x04358394, tpub: 0x043587cf };
export function masterFromSeed(seed) {
  const I = hmacSha512("Bitcoin seed", seed);
  const k = bytesToBig(I.slice(0, 32));
  if (!isValidPrivkey(k)) throw new Error("invalid master key");
  return makeNode({ priv: k, chainCode: I.slice(32), depth: 0, index: 0, parentFingerprint: new Uint8Array(4) });
}
function makeNode(n) {
  const pubPt = n.pubPt || pointMul(n.priv);
  return { ...n, pubPt, pub: pubkeyBytes(pubPt), fingerprint: hash160(pubkeyBytes(pubPt)).slice(0, 4) };
}
export function ckd(node, i) {
  const hardened = i >= HARDENED;
  let data;
  if (hardened) {
    if (node.priv == null) throw new Error("cannot derive a hardened child from a public key");
    data = concat(Uint8Array.of(0), bigToBytes(node.priv), u32be(i));
  } else data = concat(node.pub, u32be(i));
  const I = hmacSha512(node.chainCode, data), IL = bytesToBig(I.slice(0, 32));
  if (IL >= N) throw new Error("invalid child (IL ≥ n), skip to next index");
  const base = { chainCode: I.slice(32), depth: node.depth + 1, index: i, parentFingerprint: node.fingerprint, IL };
  if (node.priv != null) return makeNode({ ...base, priv: mod(IL + node.priv, N) });
  return makeNode({ ...base, priv: null, pubPt: pointAddFast(pointMul(IL), node.pubPt) });
}
export const neuter = (node) => makeNode({ ...node, priv: null });
export function parsePath(path) {
  const parts = path.trim().split("/");
  if (parts[0] !== "m") throw new Error("path must start with m");
  return parts.slice(1).filter(Boolean).map((p) => {
    const h = /['hH]$/.test(p), v = parseInt(p, 10);
    if (!(v >= 0 && v < HARDENED)) throw new Error("bad index: " + p);
    return h ? v + HARDENED : v;
  });
}
export const derivePath = (node, path) => parsePath(path).reduce((n, i) => ckd(n, i), node);
export function serializeNode(node, kind = null) {
  kind = kind || (node.priv != null ? "xprv" : "xpub");
  const isPriv = kind.endsWith("prv");
  if (isPriv && node.priv == null) throw new Error("no private key");
  const key = isPriv ? concat(Uint8Array.of(0), bigToBytes(node.priv)) : node.pub;
  return base58checkEncode(concat(u32be(VERSIONS[kind]), Uint8Array.of(node.depth), node.parentFingerprint, u32be(node.index), node.chainCode, key));
}
export function parseExtendedKey(s) {
  const b = base58checkDecode(s);
  const ver = new DataView(b.buffer, b.byteOffset).getUint32(0);
  const kind = Object.keys(VERSIONS).find((k) => VERSIONS[k] === ver);
  if (!kind) throw new Error("unknown version");
  const base = { depth: b[4], parentFingerprint: b.slice(5, 9), index: new DataView(b.buffer, b.byteOffset).getUint32(9), chainCode: b.slice(13, 45) };
  const key = b.slice(45);
  return kind.endsWith("prv") ? makeNode({ ...base, priv: bytesToBig(key.slice(1)) }) : makeNode({ ...base, priv: null, pubPt: parsePubkey(key) });
}
export function entropyToMnemonic(entropy, words = WORDS) {
  const ENT = entropy.length * 8;
  if (![128, 160, 192, 224, 256].includes(ENT)) throw new Error("entropy must be 128–256 bits in steps of 32");
  const bits = [...entropy].map((x) => x.toString(2).padStart(8, "0")).join("") +
    [...sha256(entropy)].map((x) => x.toString(2).padStart(8, "0")).join("").slice(0, ENT / 32);
  return bits.match(/.{11}/g).map((b) => words[parseInt(b, 2)]).join(" ");
}
// → {entropy, checksumOk, bits, checksumBits, expectedChecksumBits}
export function mnemonicToEntropy(mnemonic, words = WORDS) {
  const ws = mnemonic.trim().toLowerCase().split(/\s+/);
  if (![12, 15, 18, 21, 24].includes(ws.length)) throw new Error("mnemonic must have 12/15/18/21/24 words");
  const bits = ws.map((w) => { const i = words.indexOf(w); if (i < 0) throw new Error("not a BIP39 word: " + w); return i.toString(2).padStart(11, "0"); }).join("");
  const CS = ws.length / 3, ENT = bits.length - CS;
  const entropy = Uint8Array.from(bits.slice(0, ENT).match(/.{8}/g).map((b) => parseInt(b, 2)));
  const expected = [...sha256(entropy)].map((x) => x.toString(2).padStart(8, "0")).join("").slice(0, CS);
  return { entropy, bits, checksumBits: bits.slice(ENT), expectedChecksumBits: expected, checksumOk: expected === bits.slice(ENT) };
}
export const mnemonicToSeed = (mnemonic, passphrase = "") =>
  pbkdf2Sha512(mnemonic.normalize("NFKD"), ("mnemonic" + passphrase).normalize("NFKD"), 2048, 64);


/* ============================== ABI encoding & decoding (the Solidity contract ABI) ============================== */
// Types: uintN, intN, address, bool, bytesN, bytes, string, T[], T[k], tuples "(T1,T2,…)".
// Values: BigInt | number | decimal string for integers, "0x…" for address / bytes, arrays for T[] and tuples.
export const selector = (sig) => hex(keccak256(utf8(sig)).slice(0, 4));          // first 4 bytes of keccak256("name(types)")
export const eventTopic = (sig) => "0x" + hex(keccak256(utf8(sig)));              // topic0 = full 32-byte keccak256 of the event signature
const pad32 = (b, right = false) => { const out = new Uint8Array(Math.ceil(Math.max(b.length, 1) / 32) * 32 || 32); out.set(b, right ? 0 : out.length - b.length); return out; };
function encodeInt(v) { let x = BigInt(v); if (x < 0n) x = (1n << 256n) + x; return bigToBytes(x, 32); }
export function splitTypes(s) { // "a,(b,c)[],d" → ["a", "(b,c)[]", "d"] (top-level commas only)
  const out = []; let depth = 0, cur = "";
  for (const ch of String(s)) { if (ch === "(") depth++; if (ch === ")") depth--; if (ch === "," && depth === 0) { out.push(cur); cur = ""; } else cur += ch; }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
function parseType(t) {
  t = t.trim();
  const m = t.match(/^(.*)\[(\d*)\]$/);
  if (m) return { kind: "array", of: m[1], len: m[2] === "" ? null : +m[2] };
  if (t.startsWith("(")) return { kind: "tuple", comps: splitTypes(t.slice(1, -1)) };
  return { kind: "base", name: t };
}
export function isDynamicType(t) {
  const p = parseType(t);
  if (p.kind === "array") return p.len === null || isDynamicType(p.of);
  if (p.kind === "tuple") return p.comps.some(isDynamicType);
  return p.name === "bytes" || p.name === "string";
}
function staticSize(t) { const p = parseType(t); if (p.kind === "array") return p.len * staticSize(p.of); if (p.kind === "tuple") return p.comps.reduce((a, c) => a + staticSize(c), 0); return 32; }
export function encodeWord(type, v) { // one static value → 32 bytes
  if (type === "address") { const b = unhex(v); if (b.length !== 20) throw new Error("address must be 20 bytes"); return pad32(b); }
  if (type === "bool") return encodeInt(v ? 1 : 0);
  if (/^uint\d*$/.test(type)) { const x = BigInt(v), bits = BigInt(type.slice(4) || 256); if (x < 0n || x >= 1n << bits) throw new Error(`${v} does not fit ${type}`); return encodeInt(x); }
  if (/^int\d*$/.test(type)) return encodeInt(v);
  if (/^bytes\d+$/.test(type)) { const b = toBytes(v); if (b.length > +type.slice(5)) throw new Error(`value too long for ${type}`); return pad32(b, true); }
  throw new Error("unsupported ABI type " + type);
}
const abiEncodeOne = (type, v) => ({ head: encodeWord(type, v) }); // used by the EIP-712 encoder above
function encodeSeq(types, values) {
  if (types.length !== values.length) throw new Error(`expected ${types.length} values, got ${values.length}`);
  const heads = [], tails = [];
  let off = types.reduce((a, t) => a + (isDynamicType(t) ? 32 : staticSize(t)), 0);
  types.forEach((t, i) => {
    const enc = abiEncodeValue(t, values[i]);
    if (isDynamicType(t)) { heads.push(encodeInt(off)); tails.push(enc); off += enc.length; } else heads.push(enc);
  });
  return concat(...heads, ...tails);
}
function abiEncodeValue(t, v) {
  const p = parseType(t);
  if (p.kind === "array") {
    const items = Array.from(v);
    if (p.len !== null && items.length !== p.len) throw new Error(`${t} needs ${p.len} items`);
    const body = encodeSeq(items.map(() => p.of), items);
    return p.len === null ? concat(encodeInt(items.length), body) : body;
  }
  if (p.kind === "tuple") return encodeSeq(p.comps, v);
  if (p.name === "string" || p.name === "bytes") {
    const b = p.name === "string" ? utf8(v) : toBytes(v);
    return concat(encodeInt(b.length), b.length ? pad32(b, true) : new Uint8Array(0));
  }
  return encodeWord(p.name, v);
}
export const abiEncode = (types, values) => encodeSeq(types.map(String), values);
export const abiEncodePacked = (types, values) => concat(...types.map((t, i) => { // abi.encodePacked for simple types
  const v = values[i];
  if (t === "string") return utf8(v);
  if (t === "bytes") return toBytes(v);
  if (t === "address") return unhex(v);
  if (t === "bool") return Uint8Array.of(v ? 1 : 0);
  const m = t.match(/^(u?)int(\d*)$/); if (m) { const bits = +(m[2] || 256); let x = BigInt(v); if (x < 0n) x += 1n << BigInt(bits); return bigToBytes(x, bits / 8); }
  if (/^bytes\d+$/.test(t)) return toBytes(v);
  throw new Error("encodePacked: unsupported type " + t);
}));
export const signatureTypes = (signature) => splitTypes(signature.slice(signature.indexOf("(") + 1, signature.lastIndexOf(")")));
// "transfer(address,uint256)", [to, amount] → "0x" + selector + ABI-encoded arguments
export const encodeCall = (signature, values) => "0x" + selector(signature) + hex(abiEncode(signatureTypes(signature), values));
const word = (data, off) => bytesToBig(data.slice(off, off + 32));
function decodeSeq(types, data, start) {
  let off = start; const out = [];
  for (const t of types) {
    out.push(isDynamicType(t) ? decodeInner(t, data, start + Number(word(data, off))) : decodeInner(t, data, off));
    off += isDynamicType(t) ? 32 : staticSize(t);
  }
  return out;
}
function decodeInner(t, data, pos) {
  const p = parseType(t);
  if (p.kind === "array") {
    if (p.len === null) { const n = Number(word(data, pos)); return decodeSeq(Array(n).fill(p.of), data, pos + 32); }
    return decodeSeq(Array(p.len).fill(p.of), data, pos);
  }
  if (p.kind === "tuple") return decodeSeq(p.comps, data, pos);
  if (p.name === "string" || p.name === "bytes") { const n = Number(word(data, pos)), b = data.slice(pos + 32, pos + 32 + n); return p.name === "string" ? fromUtf8(b) : "0x" + hex(b); }
  const w = data.slice(pos, pos + 32);
  if (w.length < 32) throw new Error("data too short");
  if (p.name === "address") return toChecksumAddress(hex(w.slice(12)));
  if (p.name === "bool") return bytesToBig(w) !== 0n;
  if (/^uint\d*$/.test(p.name)) return bytesToBig(w);
  if (/^int\d*$/.test(p.name)) { let x = bytesToBig(w); if (x >= 1n << 255n) x -= 1n << 256n; return x; }
  if (/^bytes\d+$/.test(p.name)) return "0x" + hex(w.slice(0, +p.name.slice(5)));
  throw new Error("unsupported ABI type " + t);
}
export const abiDecode = (types, data) => decodeSeq(types.map(String), toBytes(data), 0);
// decode calldata against a known signature → {selector, match, args}
export function decodeCall(signature, data) {
  const b = toBytes(data), sel = hex(b.slice(0, 4));
  return { selector: "0x" + sel, match: sel === selector(signature), args: abiDecode(signatureTypes(signature), b.slice(4)) };
}
export function decodeTransferCalldata(data) { // ERC-20 transfer/approve calldata for teaching
  const h = String(data).replace(/^0x/, "");
  return { selector: h.slice(0, 8), to: toChecksumAddress(h.slice(8 + 24, 72)), amount: BigInt("0x" + h.slice(72, 136)) };
}
// Event logs: topic0 = keccak256(signature); indexed static args become topics (32-byte words), indexed string/bytes are
// replaced by their keccak256; the non-indexed args are ABI-encoded together into `data`.
export function encodeEvent(signature, values, indexed = []) {
  const types = signatureTypes(signature), topics = [eventTopic(signature)], dTypes = [], dVals = [];
  types.forEach((t, i) => {
    if (indexed[i]) topics.push("0x" + hex(isDynamicType(t) ? keccak256(t === "string" ? utf8(values[i]) : toBytes(values[i])) : encodeWord(t, values[i])));
    else { dTypes.push(t); dVals.push(values[i]); }
  });
  return { topics, data: "0x" + hex(abiEncode(dTypes, dVals)) };
}
export const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
export const APPROVAL_TOPIC = "0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925";
export function decodeTransferLog({ topics, data }) {
  if (String(topics[0]).toLowerCase() !== TRANSFER_TOPIC) throw new Error("not a Transfer event");
  const addr = (t) => toChecksumAddress(String(t).slice(-40));
  return topics.length === 4 // ERC-721 indexes the tokenId as well
    ? { from: addr(topics[1]), to: addr(topics[2]), tokenId: BigInt(topics[3]) }
    : { from: addr(topics[1]), to: addr(topics[2]), value: abiDecode(["uint256"], data)[0] };
}

/* ============================== RLP decoding ============================== */
export function rlpDecode(input) {
  const b = toBytes(input);
  const [item, end] = rlpItem(b, 0);
  if (end !== b.length) throw new Error("trailing bytes after RLP item");
  return item;
}
function rlpItem(b, i) {
  const p = b[i];
  if (p === undefined) throw new Error("RLP: unexpected end");
  if (p < 0x80) return [b.slice(i, i + 1), i + 1];
  if (p <= 0xb7) { const n = p - 0x80; return [b.slice(i + 1, i + 1 + n), i + 1 + n]; }
  if (p <= 0xbf) { const ll = p - 0xb7, n = Number(bytesToBig(b.slice(i + 1, i + 1 + ll))), s = i + 1 + ll; return [b.slice(s, s + n), s + n]; }
  let n, s;
  if (p <= 0xf7) { n = p - 0xc0; s = i + 1; } else { const ll = p - 0xf7; n = Number(bytesToBig(b.slice(i + 1, i + 1 + ll))); s = i + 1 + ll; }
  const out = []; let j = s;
  while (j < s + n) { const [it, e] = rlpItem(b, j); out.push(it); j = e; }
  if (j !== s + n) throw new Error("RLP: list length mismatch");
  return [out, s + n];
}
// pretty form for teaching: bytes → "0x…", nested lists kept
export const rlpToHex = (x) => (Array.isArray(x) ? x.map(rlpToHex) : "0x" + hex(x));

/* ============================== Transactions: legacy (EIP-155), EIP-1559 (type 2), EIP-7702 (type 4) ============================== */
// tx = {type: 0|2|4, chainId, nonce, gasLimit, to ("0x" or omitted = contract creation), value (wei), data,
//       gasPrice (type 0) | maxPriorityFeePerGas + maxFeePerGas (types 2, 4), accessList: [{address, storageKeys:[…]}],
//       authorizationList (type 4): [{chainId, address, nonce, yParity, r, s}]}
const big = (x) => (x === undefined || x === null || x === "" ? 0n : BigInt(x));
const accessListRlp = (al = []) => al.map(({ address, storageKeys = [] }) => [address, storageKeys]);
function txPayload(tx) {
  const type = tx.type ?? 2, to = tx.to || "0x", data = tx.data || "0x";
  if (type === 0) return [big(tx.nonce), big(tx.gasPrice), big(tx.gasLimit), to, big(tx.value), data];
  const base = [big(tx.chainId), big(tx.nonce), big(tx.maxPriorityFeePerGas), big(tx.maxFeePerGas), big(tx.gasLimit), to, big(tx.value), data, accessListRlp(tx.accessList)];
  if (type === 2) return base;
  if (type === 4) return [...base, (tx.authorizationList || []).map((a) => [big(a.chainId), a.address, big(a.nonce), big(a.yParity), big(a.r), big(a.s)])];
  throw new Error("unsupported tx type " + type);
}
// the exact bytes that get hashed and signed
export function unsignedTxBytes(tx) {
  const type = tx.type ?? 2, f = txPayload(tx);
  if (type === 0) return rlpEncode(tx.chainId != null ? [...f, big(tx.chainId), 0, 0] : f); // EIP-155 adds chainId, 0, 0
  return concat(Uint8Array.of(type), rlpEncode(f));
}
export const txSigningHash = (tx) => keccak256(unsignedTxBytes(tx));
// sign → {type, unsigned, sighash, r, s, yParity, v, raw, hash (the transaction id), from}
export function signTx(tx, key) {
  const type = tx.type ?? 2, unsigned = unsignedTxBytes(tx), sighash = keccak256(unsigned), sig = ethSign(sighash, key), f = txPayload(tx);
  let raw, v = sig.yParity;
  if (type === 0) { v = tx.chainId != null ? BigInt(sig.yParity) + 35n + 2n * big(tx.chainId) : BigInt(27 + sig.yParity); raw = rlpEncode([...f, v, sig.r, sig.s]); }
  else raw = concat(Uint8Array.of(type), rlpEncode([...f, sig.yParity, sig.r, sig.s]));
  return { type, unsigned: "0x" + hex(unsigned), sighash: "0x" + hex(sighash), r: sig.r, s: sig.s, yParity: sig.yParity, v,
    raw: "0x" + hex(raw), hash: "0x" + hex(keccak256(raw)), from: addressOf(key) };
}
// raw signed tx (hex) → readable fields + the recovered sender
export function decodeRawTx(rawHex) {
  const b = toBytes(rawHex), n = (x) => bytesToBig(x), a = (x) => (x.length ? toChecksumAddress(hex(x)) : null);
  if (b[0] >= 0xc0) {
    const [nonce, gasPrice, gasLimit, to, value, data, v, r, s] = rlpDecode(b), V = n(v);
    const chainId = V >= 35n ? (V - 35n) / 2n : null, yParity = Number(V >= 35n ? (V - 35n) % 2n : V - 27n);
    const tx = { type: 0, nonce: n(nonce), gasPrice: n(gasPrice), gasLimit: n(gasLimit), to: a(to), value: n(value), data: "0x" + hex(data), chainId };
    const from = recoverAddress(txSigningHash({ ...tx, to: tx.to || "0x", chainId: chainId == null ? undefined : chainId }), { r: n(r), s: n(s), yParity });
    return { ...tx, v: V, r: n(r), s: n(s), yParity, from, hash: "0x" + hex(keccak256(b)) };
  }
  const type = b[0], L = rlpDecode(b.slice(1));
  const [chainId, nonce, tip, maxFee, gasLimit, to, value, data, al] = L;
  const tx = { type, chainId: n(chainId), nonce: n(nonce), maxPriorityFeePerGas: n(tip), maxFeePerGas: n(maxFee), gasLimit: n(gasLimit), to: a(to), value: n(value), data: "0x" + hex(data),
    accessList: al.map(([ad, keys]) => ({ address: a(ad), storageKeys: keys.map((k) => "0x" + hex(k)) })) };
  let rest = L.slice(9);
  if (type === 4) { tx.authorizationList = rest[0].map(([c, ad, no, y, r, s]) => ({ chainId: n(c), address: a(ad), nonce: n(no), yParity: Number(n(y)), r: n(r), s: n(s) })); rest = rest.slice(1); }
  const [y, r, s] = rest;
  const from = recoverAddress(txSigningHash({ ...tx, to: tx.to || "0x" }), { r: n(r), s: n(s), yParity: Number(n(y)) });
  return { ...tx, yParity: Number(n(y)), r: n(r), s: n(s), from, hash: "0x" + hex(keccak256(b)) };
}
// EIP-7702: an EOA signs "run the code at `address` for me" = keccak256(0x05 ‖ rlp([chainId, address, nonce]))
export const authorizationHash = ({ chainId, address, nonce }) => keccak256(concat(Uint8Array.of(5), rlpEncode([big(chainId), address, big(nonce)])));
export function signAuthorization(auth, key) { const s = ethSign(authorizationHash(auth), key); return { ...auth, yParity: s.yParity, r: s.r, s: s.s }; }
export const delegationDesignator = (address) => "0xef0100" + String(address).replace(/^0x/i, "").toLowerCase(); // the code an EOA gets

/* ============================== Storage layout (where Solidity keeps state) ============================== */
export const slotHex = (n) => "0x" + hex(bigToBytes(BigInt(n)));
// mapping(K => V) declared at slot p: value of key k lives at keccak256(pad32(k) ‖ pad32(p)); string/bytes keys are not padded
export function mappingSlot(key, slot, keyType = "address") {
  const k = keyType === "string" ? utf8(key) : keyType === "bytes" ? toBytes(key) : encodeWord(keyType, key);
  return "0x" + hex(keccak256(concat(k, bigToBytes(BigInt(slot)))));
}
// mapping(K1 => mapping(K2 => V)) at slot p, e.g. ERC-20 allowances[owner][spender]
export const nestedMappingSlot = (k1, k2, slot, t1 = "address", t2 = "address") => mappingSlot(k2, BigInt(mappingSlot(k1, slot, t1)), t2);
// dynamic array T[] at slot p: length at p, element i at keccak256(pad32(p)) + i (for 32-byte elements)
export const arrayElementSlot = (slot, i = 0) => slotHex(mod(bytesToBig(keccak256(bigToBytes(BigInt(slot)))) + BigInt(i), 1n << 256n));
// EIP-1967 proxy slots: bytes32(uint256(keccak256(label)) − 1), chosen so no normal variable can ever collide with them
export const eip1967Slot = (label) => slotHex(bytesToBig(keccak256(utf8(label))) - 1n);
export const EIP1967 = {
  implementation: "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc",
  admin: "0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103",
  beacon: "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50",
};

/* ============================== Permit (EIP-2612) and airdrop leaves ============================== */
export const PERMIT_TYPES = { Permit: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }, { name: "value", type: "uint256" }, { name: "nonce", type: "uint256" }, { name: "deadline", type: "uint256" }] };
export function permitTypedData({ name, version = "1", chainId, verifyingContract, owner, spender, value, nonce = 0, deadline }) {
  const domain = { name, version, chainId, verifyingContract };
  return { domain, types: { EIP712Domain: domainType(domain), ...PERMIT_TYPES }, primaryType: "Permit", message: { owner, spender, value: BigInt(value), nonce: BigInt(nonce), deadline: BigInt(deadline) } };
}
// OpenZeppelin StandardMerkleTree leaf for (address, uint256): keccak256(bytes.concat(keccak256(abi.encode(account, amount))))
export const airdropLeaf = (account, amount) => keccak256(keccak256(abiEncode(["address", "uint256"], [account, BigInt(amount)])));

/* ============================== Pedersen commitments on secp256k1 ============================== */
// C = v·G + r·H. H is a second generator nobody knows the discrete log of: found by hashing a public label until the hash is a valid x.
let PED_H = null;
export function pedersenH() {
  if (PED_H) return PED_H;
  for (let i = 0; ; i++) { const pt = liftX(mod(bytesToBig(sha256(utf8("crypto-path:pedersen-H:" + i))), P)); if (pt) return (PED_H = { ...pt, tries: i + 1 }); }
}
export const pedersenCommit = (v, r) => pointAddFast(pointMul(mod(BigInt(v), N)), pointMul(mod(BigInt(r), N), { x: pedersenH().x, y: pedersenH().y }));
export const pointEq = (A, B) => (A === INF || B === INF ? A === B : A.x === B.x && A.y === B.y);
export const pointHex = (pt) => (pt === INF ? "∞" : "0x" + hex(pubkeyBytes(pt)));

/* ============================== Stealth addresses (the ERC-5564 scheme-1 construction on secp256k1) ============================== */
// Recipient publishes a meta-address (K_spend, K_view). Sender picks ephemeral r: S = r·K_view, s_h = keccak256(S), view tag = s_h[0],
// stealth public key = K_spend + s_h·G. Recipient finds it with S = k_view·R and spends with k_spend + s_h. (S is hashed in its
// 33-byte compressed encoding here.)
export function stealthMetaAddress(kSpend, kView) {
  const Ks = pointMul(BigInt(kSpend)), Kv = pointMul(BigInt(kView));
  return { spendPub: Ks, viewPub: Kv, meta: "st:eth:0x" + hex(pubkeyBytes(Ks)) + hex(pubkeyBytes(Kv)) };
}
export function stealthSend(spendPub, viewPub, ephemeralKey) {
  const R = pointMul(BigInt(ephemeralKey)), S = pointMul(BigInt(ephemeralKey), viewPub), sh = keccak256(pubkeyBytes(S));
  const Pst = pointAddFast(spendPub, pointMul(mod(bytesToBig(sh), N)));
  return { ephemeralPub: R, viewTag: sh[0], hashedSecret: "0x" + hex(sh), stealthPub: Pst, stealthAddress: addressFromPubkey(Pst) };
}
// The 1-byte view tag is only a fast filter (1 in 256 false positives): pass the announced stealth address to confirm.
export function stealthScan(kSpend, kView, ephemeralPub, viewTag = null, announcedAddress = null) {
  const S = pointMul(BigInt(kView), ephemeralPub), sh = keccak256(pubkeyBytes(S));
  if (viewTag != null && sh[0] !== viewTag) return { match: false, viewTag: sh[0], reason: "view tag differs" };
  const key = mod(BigInt(kSpend) + bytesToBig(sh), N), addr = addressOf(key);
  if (announcedAddress != null && addr.toLowerCase() !== String(announcedAddress).toLowerCase())
    return { match: false, viewTag: sh[0], reason: "view tag matched but address differs (false positive)", stealthAddress: addr };
  return { match: true, viewTag: sh[0], stealthKey: key, stealthAddress: addr };
}

/* ============================== ed25519 (RFC 8032) — the curve behind Solana, NEAR, Aptos and Sui keys ============================== */
export const ED = { p: (1n << 255n) - 19n, L: (1n << 252n) + 27742317777372353535851937790883648493n };
const EP = ED.p;
const ED_D = mod(-121665n * modInv(121666n, EP), EP);
const SQRT_M1 = modPow(2n, (EP - 1n) / 4n, EP);
const ED_B = [15112221349535400772501151409588531511454012693041857206046113283949847762202n, 46316835694926478169428394003475163141307993866256225615783033603165251855960n];
const edExt = ([x, y]) => [x, y, 1n, mod(x * y, EP)];
function edAdd([X1, Y1, Z1, T1], [X2, Y2, Z2, T2]) { // unified addition on −x² + y² = 1 + d·x²y² (extended coordinates)
  const A = mod((Y1 - X1) * (Y2 - X2), EP), B = mod((Y1 + X1) * (Y2 + X2), EP), C = mod(2n * ED_D * T1 * T2, EP), D = mod(2n * Z1 * Z2, EP);
  const E = B - A, F = D - C, G2 = D + C, H = B + A;
  return [mod(E * F, EP), mod(G2 * H, EP), mod(F * G2, EP), mod(E * H, EP)];
}
function edMul(k, Pt) { let R = [0n, 1n, 1n, 0n], Q = Pt; k = BigInt(k); while (k > 0n) { if (k & 1n) R = edAdd(R, Q); Q = edAdd(Q, Q); k >>= 1n; } return R; }
const le2big = (b) => bytesToBig(reverse(b));
const big2le = (n, len = 32) => reverse(bigToBytes(n, len));
function edEncode([X, Y, Z]) { const zi = modInv(Z, EP), x = mod(X * zi, EP), y = mod(Y * zi, EP), b = big2le(y); b[31] |= Number(x & 1n) << 7; return b; }
// decode a 32-byte point; returns null if the bytes are NOT a point on the curve (this is what makes a Solana PDA a PDA)
export function edDecode(b32) {
  const b = Uint8Array.from(toBytes(b32)); if (b.length !== 32) return null;
  const sign = b[31] >> 7; b[31] &= 0x7f;
  const y = le2big(b); if (y >= EP) return null;
  const u = mod(y * y - 1n, EP), v = mod(ED_D * y * y + 1n, EP), x2 = mod(u * modInv(v, EP), EP);
  let x = modPow(x2, (EP + 3n) / 8n, EP);
  if (mod(x * x - x2, EP) !== 0n) x = mod(x * SQRT_M1, EP);
  if (mod(x * x - x2, EP) !== 0n) return null;
  if (x === 0n && sign) return null;
  if (Number(x & 1n) !== sign) x = EP - x;
  return [x, y];
}
export const isOnCurveEd25519 = (b32) => edDecode(b32) !== null;
function edSecret(seed32) { const h = sha512(toBytes(seed32)), a = Uint8Array.from(h.slice(0, 32)); a[0] &= 248; a[31] &= 127; a[31] |= 64; return { a: le2big(a), prefix: h.slice(32) }; }
export function ed25519PublicKey(seed32) { return edEncode(edMul(edSecret(seed32).a, edExt(ED_B))); }
export function ed25519Sign(msg, seed32) {
  const m = toBytes(msg), { a, prefix } = edSecret(seed32), A = edEncode(edMul(a, edExt(ED_B)));
  const r = mod(le2big(sha512(concat(prefix, m))), ED.L), R = edEncode(edMul(r, edExt(ED_B)));
  const k = mod(le2big(sha512(concat(R, A, m))), ED.L);
  return concat(R, big2le(mod(r + k * a, ED.L)));
}
export function ed25519Verify(msg, sig, pub) {
  const s = toBytes(sig), A = edDecode(pub), R = edDecode(s.slice(0, 32)); if (!A || !R) return false;
  const S = le2big(s.slice(32)); if (S >= ED.L) return false;
  const k = mod(le2big(sha512(concat(s.slice(0, 32), toBytes(pub), toBytes(msg)))), ED.L);
  const lhs = edEncode(edMul(S, edExt(ED_B))), rhs = edEncode(edAdd(edExt(R), edMul(k, edExt(A))));
  return equalBytes(lhs, rhs);
}

/* ============================== Base58 and Solana ============================== */
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export function base58Encode(b) {
  let n = bytesToBig(b), s = "";
  while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; }
  for (const x of b) { if (x !== 0) break; s = "1" + s; }
  return s;
}
export function base58Decode(s) {
  let n = 0n;
  for (const c of s) { const i = B58.indexOf(c); if (i < 0) throw new Error("invalid base58 character: " + c); n = n * 58n + BigInt(i); }
  const hx = n.toString(16), body = n === 0n ? new Uint8Array(0) : unhex(hx.length % 2 ? "0" + hx : hx);
  let zeros = 0; for (const c of s) { if (c !== "1") break; zeros++; }
  return concat(new Uint8Array(zeros), body);
}
export const hash256 = (b) => sha256(sha256(b));
export const base58checkEncode = (payload) => base58Encode(concat(payload, hash256(payload).slice(0, 4)));
export function base58checkDecode(s) {
  const b = base58Decode(s), payload = b.slice(0, -4);
  if (!equalBytes(hash256(payload).slice(0, 4), b.slice(-4))) throw new Error("bad checksum");
  return payload;
}
export const SOLANA = {
  system: "11111111111111111111111111111111",
  tokenProgram: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
  token2022: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
  ataProgram: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL",
  lamportsPerSol: 1000000000,
};
const pk = (x) => (typeof x === "string" ? base58Decode(x) : x);
export const solanaAddress = (pub32) => base58Encode(pub32);
export function solanaKeypair(seed32) { const pub = ed25519PublicKey(seed32); return { seed: toBytes(seed32), pub, address: base58Encode(pub) }; }
// PDA: sha256(seeds ‖ [bump] ‖ programId ‖ "ProgramDerivedAddress"), accepted only if it is NOT a valid ed25519 point (so no key exists)
export function createProgramAddress(seeds, programId) {
  const h = sha256(concat(...seeds.map(toBytesSeed), pk(programId), utf8("ProgramDerivedAddress")));
  if (isOnCurveEd25519(h)) throw new Error("invalid seeds: result lies on the ed25519 curve");
  return base58Encode(h);
}
const toBytesSeed = (s) => (s instanceof Uint8Array ? s : typeof s === "string" && !/^0x/.test(s) ? utf8(s) : toBytes(s));
export function findProgramAddress(seeds, programId) {
  const tried = [];
  for (let bump = 255; bump >= 0; bump--) {
    const h = sha256(concat(...seeds.map(toBytesSeed), Uint8Array.of(bump), pk(programId), utf8("ProgramDerivedAddress")));
    const onCurve = isOnCurveEd25519(h);
    tried.push({ bump, onCurve, address: base58Encode(h) });
    if (!onCurve) return { address: base58Encode(h), bytes: h, bump, tried };
  }
  throw new Error("no viable bump");
}
export const associatedTokenAddress = (owner, mint, tokenProgram = SOLANA.tokenProgram) => findProgramAddress([pk(owner), pk(tokenProgram), pk(mint)], SOLANA.ataProgram);
// rent-exempt minimum balance = (128 + data bytes) × 3,480 lamports per byte-year × 2 years (165-byte token account → 2,039,280)
export const rentExemptLamports = (dataLen, lamportsPerByteYear = 3480, years = 2) => (128 + dataLen) * lamportsPerByteYear * years;

/* ============================== Wallets: BIP39 mnemonic → BIP32 seed → BIP44 path → Ethereum address ============================== */
export const ETH_PATH = (index = 0, account = 0) => `m/44'/60'/${account}'/0/${index}`;
export function walletFromMnemonic(mnemonic, { index = 0, passphrase = "", path = null } = {}) {
  const seed = mnemonicToSeed(mnemonic, passphrase), root = masterFromSeed(seed), p = path || ETH_PATH(index), node = derivePath(root, p);
  return { seed, path: p, key: node.priv, address: addressOf(node.priv), node, root };
}

/* ============================== Units ============================== */
export const WEI_PER_ETH = 10n ** 18n;
export const parseEther = (s) => toUnits(s, 18);
export const formatEther = (wei) => fromUnits(wei, 18);
export const parseGwei = (s) => toUnits(s, 9);
export const formatGwei = (wei) => fromUnits(wei, 9);
export const USDC = { decimals: 6, base: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", ethereum: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" };
export const CHAINS = { ethereum: 1, sepolia: 11155111, hoodi: 560048, base: 8453, baseSepolia: 84532, optimism: 10, arbitrum: 42161 };

/* ============================== The cast (teaching keys — never fund these) ============================== */
// Keys are keccak256("crypto-path:" + name); addresses are computed on first use (cached). Exception: Remi's key is account #0
// (m/44'/60'/0'/0/0) of the teaching mnemonic below (lesson "wallets-keys"), hard-coded so the page does not run 2,048
// PBKDF2 rounds at load; tools/test_eth.mjs checks that walletFromMnemonic(REMI_MNEMONIC) gives this key.
export const REMI_MNEMONIC = "inspire apology lift veteran say hotel october note happy play exhibit cause";
const CAST_KEYS = { remi: 0xb7864a13d06f51dc856288cca888bc3d5477ff2d93a9febdd367266dc3c20566n };
const castCache = {};
export function cast(name) {
  if (!castCache[name]) { const key = CAST_KEYS[name] ?? demoKey("crypto-path:" + name); castCache[name] = { name, key, address: addressOf(key) }; }
  return castCache[name];
}

/* ============================== misc ============================== */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const normal = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
export const short = (h, n = 6) => { const s = String(h); return s.length > 2 * n + 3 ? s.slice(0, n + 2) + "…" + s.slice(-n) : s; };
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const range = (lo, hi, n) => Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
export const fmtUsd = (x, d = 2) => (x < 0 ? "−$" : "$") + Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtPct = (x, d = 1) => (x * 100).toFixed(d) + "%";
export const fmtNum = (x, d = 0) => Number(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export { tex } from "../math.js?v=1";