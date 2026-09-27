// transactions-rlp — an RLP playground: type a value (number, "text", "0xhex", or a [nested, list]) and see its
// Recursive Length Prefix encoding, the rule that produced each prefix, and the round-trip decode. Real encoder (_eth.rlpEncode).
import * as E from "./_eth.js";
import { hexFields, esc } from "./_viz.js";

const PRESETS = [
  ["0", "0"], ["15", "15"], ["127", "127"], ["128", "128"], ["1024", "1024"], ["8453", "8453"],
  ['"dog"', '"dog"'], ["[]", "[]"], ['["cat", "dog"]', '["cat", "dog"]'],
  ["56 B", '"Lorem ipsum dolor sit amet, consectetur adipisicing elit"'],
  ["CREATE", '["0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8", 0]'],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("RLP 实验台：长度前缀是怎么来的", "RLP playground: where the length prefixes come from")}</div>
    <div class="demo-btns">${PRESETS.map(([l, v], i) => `<button type="button" class="demo-btn" data-p="${i}">${esc(l)}</button>`).join("")}</div>
    <div class="demo-field"><label class="demo-label" for="rlp-in">${T("输入：整数、\"文本\"、\"0x十六进制字节\"，或 [列表, 可以嵌套]", "Input: an integer, \"text\", \"0x hex bytes\", or a [list, possibly nested]")}</label>
      <input class="demo-inp mono rlp-in" id="rlp-in" type="text" value="8453" spellcheck="false"></div>
    <div class="rlp-out"></div>
    <p class="demo-tip">${T("试试：127 和 128 只差 1，编码却从 1 个字节变成 2 个；55 字节和 56 字节的字符串前缀规则不同；[] 是 0xc0，而 0 是 0x80。雷米的 CREATE 输入 [地址, nonce] 的 keccak256 就决定了合约地址。", "Try it: 127 and 128 differ by one, yet the encoding grows from 1 byte to 2; a 55-byte and a 56-byte string use different prefix rules; [] is 0xc0 while 0 is 0x80. The keccak256 of Remi's CREATE input [address, nonce] decides a contract's address.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const toItem = (v) => {
    if (Array.isArray(v)) return v.map(toItem);
    if (typeof v === "number") { if (!Number.isSafeInteger(v) || v < 0) throw new Error(T("只支持非负安全整数（大数请写成 0x 十六进制）", "only non-negative safe integers (write big numbers as 0x hex)")); return BigInt(v); }
    if (typeof v === "string") return /^0x([0-9a-fA-F]{2})*$/.test(v) ? E.unhex(v) : E.utf8(v);
    throw new Error(T("不支持的值", "unsupported value"));
  };
  const rawBytes = (x) => {
    if (x instanceof Uint8Array) return x;
    if (x === 0n) return new Uint8Array(0);
    const s = x.toString(16); return E.unhex(s.length % 2 ? "0" + s : s);
  };
  const rule = (h) => {
    const p = parseInt(h.slice(0, 2), 16), n = h.length / 2;
    if (p < 0x80 && n === 1) return T("单字节且 < 0x80：原样输出", "one byte < 0x80: output as is");
    if (p <= 0xb7) return T(`短字符串（0–55 字节）：前缀 0x80 + ${p - 0x80} = 0x${h.slice(0, 2)}`, `short string (0–55 bytes): prefix 0x80 + ${p - 0x80} = 0x${h.slice(0, 2)}`);
    if (p <= 0xbf) { const ll = p - 0xb7; return T(`长字符串（> 55 字节）：0xb7 + ${ll}（长度占 ${ll} 字节），再写长度 0x${h.slice(2, 2 + 2 * ll)} = ${parseInt(h.slice(2, 2 + 2 * ll), 16)}`, `long string (> 55 bytes): 0xb7 + ${ll} (the length takes ${ll} byte), then the length 0x${h.slice(2, 2 + 2 * ll)} = ${parseInt(h.slice(2, 2 + 2 * ll), 16)}`); }
    if (p <= 0xf7) return T(`短列表（内容 0–55 字节）：前缀 0xc0 + ${p - 0xc0} = 0x${h.slice(0, 2)}`, `short list (content 0–55 bytes): prefix 0xc0 + ${p - 0xc0} = 0x${h.slice(0, 2)}`);
    const ll = p - 0xf7; return T(`长列表（内容 > 55 字节）：0xf7 + ${ll}，再写长度 ${parseInt(h.slice(2, 2 + 2 * ll), 16)}`, `long list (content > 55 bytes): 0xf7 + ${ll}, then the length ${parseInt(h.slice(2, 2 + 2 * ll), 16)}`);
  };
  const run = () => {
    const src = $(".rlp-in").value.trim();
    let item;
    try { item = toItem(JSON.parse(src)); } catch (e) { $(".rlp-out").innerHTML = `<div class="demo-warn">${T("无法解析：", "Cannot parse: ")}${esc(e.message)}</div>`; return; }
    const encB = E.rlpEncode(item), h = E.hex(encB);
    let fields;
    if (Array.isArray(item)) {
      const kids = item.map((x) => E.hex(E.rlpEncode(x)));
      const headLen = h.length - kids.join("").length;
      fields = [{ hex: h.slice(0, headLen), label: T("列表头", "list header"), cls: 4 }, ...kids.map((k, i) => ({ hex: k, label: T(`第 ${i + 1} 项`, `item ${i + 1}`), cls: i % 2 ? 1 : 0 }))];
    } else {
      const bodyLen = rawBytes(item).length * 2; // the payload without its prefix (0 → empty)
      fields = h.length === bodyLen ? [{ hex: h, label: T("数据本身", "the data itself"), cls: 3 }] : [{ hex: h.slice(0, h.length - bodyLen), label: T("前缀", "prefix"), cls: 4 }, ...(bodyLen ? [{ hex: h.slice(h.length - bodyLen), label: T("数据", "data"), cls: 0 }] : [])];
    }
    const back = JSON.stringify(E.rlpToHex(E.rlpDecode(encB)));
    const isCreate = Array.isArray(item) && item.length === 2 && item[0] instanceof Uint8Array && item[0].length === 20 && !Array.isArray(item[1]);
    const extra = isCreate
      ? `<div class="kv"><span class="k">keccak256(${T("编码", "encoding")})[12:]</span><span class="v hl"><code style="word-break:break-all">${E.toChecksumAddress(E.hex(E.keccak256(encB).slice(12)))}</code></span>
         <span class="k">${T("含义", "meaning")}</span><span class="v">${T("这就是该账户用这个 nonce 部署的合约地址（CREATE）", "the address of the contract this account creates at this nonce (CREATE)")}</span></div>`
      : "";
    $(".rlp-out").innerHTML = `${hexFields(fields, { wrap: 90 })}
      <div class="kv"><span class="k">${T("编码", "encoding")}</span><span class="v hl"><code style="word-break:break-all">0x${h}</code> (${encB.length} B)</span>
      <span class="k">${T("规则", "rule")}</span><span class="v">${esc(rule(h))}</span>
      <span class="k">${T("解码回来", "decoded back")}</span><span class="v"><code style="word-break:break-all">${esc(back.length > 200 ? back.slice(0, 200) + "…" : back)}</code></span></div>${extra}`;
  };
  root.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { $(".rlp-in").value = PRESETS[+b.dataset.p][1]; run(); }));
  $(".rlp-in").addEventListener("input", run);
  run();
}
