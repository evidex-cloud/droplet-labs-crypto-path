// nft-standards-cid — the content address of one Harbor Boats metadata file, computed live: CIDv1 = 0x01 (version) ‖
// 0x55 (raw codec) ‖ 0x12 0x20 (multihash: sha2-256, 32 bytes) ‖ SHA-256(file), written in base32 with the prefix "b".
// This is the CID IPFS gives a small file added with CIDv1 and raw leaves. Edit the JSON: any byte changes the CID.
// Also: what storing the same bytes in contract storage would cost (⌈b/32⌉ fresh slots × 22,100 gas).
import * as E from "./_eth.js";
import { hexFields, stats, mathLine, esc } from "./_viz.js";

const FILE = `{"name":"Quiet Plover","description":"A boat from the sailing game Harbor.","image":"ipfs://bafkreiggbuvrvcje3zqovrkw4jgstqtystsqidop4wl66htbahbt3cf6gi","attributes":[{"trait_type":"Class","value":"Sloop"},{"trait_type":"Hull","value":"Pine"},{"trait_type":"Sail","value":"navy"},{"trait_type":"Speed","value":4}]}`;
const FILE_CID = "bafkreihr55qwya3x5rfzlshoaxzxsxtwycfvwgkt34qwiwsl2z6bsoznoe";
const ETH_USD = 2700; // illustrative
const REGIMES = [["Base", 0.006], ["L1", 0.074], ["peak", 50]]; // gwei: Base (Sept 2026), Ethereum L1 median + tip (Sept 2026), a 2021-style peak

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一艘船的元数据文件，和它的内容地址（CID）", "One boat's metadata file and its content address (CID)")}</div>
    <textarea class="demo-ta nsc-ta" rows="6" spellcheck="false" aria-label="${T("元数据 JSON", "metadata JSON")}">${esc(FILE)}</textarea>
    <div class="demo-btns">
      <button type="button" class="demo-btn on nsc-reset">${T("恢复原文件", "Original file")}</button>
      <button type="button" class="demo-btn nsc-one">${T("改一个字母（navy → Navy）", "Change one letter (navy → Navy)")}</button>
      <button type="button" class="demo-btn nsc-pretty">${T("换成带缩进的排版（内容相同）", "Pretty-print it (same content)")}</button>
    </div>
    <div class="nsc-out"></div>
    <div class="nsc-stats"></div>
    <div class="nsc-math"></div>
    <p class="demo-tip">${T("看什么：CID 就是文件字节的 SHA-256 加上几个说明字节。改一个字母、甚至只是换行缩进，CID 全变——所以一个 ipfs:// 链接既是地址，也是对内容的承诺。把同样的字节写进合约存储，每 32 字节要一个新插槽。", "What to notice: a CID is the SHA-256 of the file's bytes plus a few descriptor bytes. Change one letter — or just the indentation — and the whole CID changes, so an ipfs:// link is both an address and a commitment to the content. Storing the same bytes in contract storage costs one fresh slot per 32 bytes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const ta = $(".nsc-ta");
  const draw = () => {
    const bytes = E.utf8(ta.value), c = E.cidV1Raw(bytes), same = c.cid === FILE_CID;
    $(".nsc-out").innerHTML = `${hexFields([
      { hex: "01", label: T("CID 版本 1", "CID version 1"), cls: 5 },
      { hex: "55", label: T("编码：raw（原始字节）", "codec: raw bytes"), cls: 4 },
      { hex: "12", label: T("哈希函数：sha2-256", "hash function: sha2-256"), cls: 1 },
      { hex: "20", label: T("摘要长度：32 字节", "digest length: 32 bytes"), cls: 3 },
      { hex: E.hex(c.digest), label: T("SHA-256(文件)", "SHA-256(file)"), cls: 0 },
    ], { wrap: 80 })}
      <div style="margin-top:6px"><b>CID</b> <code style="word-break:break-all">${c.cid}</code></div>
      <div class="${same ? "tag ok" : "tag bad"}" style="margin-top:4px">${same ? T("与雷米发布的文件一致：ipfs://" + FILE_CID.slice(0, 12) + "… 取回的就是这份字节", "matches the file Remi published: ipfs://" + FILE_CID.slice(0, 12) + "… returns exactly these bytes") : T("不同的字节 → 不同的 CID。指向旧 CID 的链接永远拿不到这份新内容", "different bytes → a different CID. A link to the old CID can never return this new content")}</div>`;
    const b = bytes.length, words = Math.ceil(b / 32), g = words * 22100;
    $(".nsc-stats").innerHTML = stats([
      [T("文件大小", "File size"), `${E.fmtNum(b)} B`],
      [T(`CID 长度（${c.bytes.length} 字节）`, `CID length (${c.bytes.length} B)`), `${c.cid.length} ${T("字符", "chars")}`],
      [T(`写进合约存储（${words} 个插槽）`, `In contract storage (${words} slots)`), `${E.fmtNum(g)} gas`, "acc"],
      ...REGIMES.map(([n, p]) => [`${n} @ ${p} gwei`, E.fmtUsd(g * p * 1e-9 * ETH_USD, p >= 1 ? 2 : 4)]),
    ]);
    $(".nsc-math").innerHTML = mathLine(String.raw`\begin{aligned}g_{\text{store}} &\approx \left\lceil \frac{${b}}{32} \right\rceil \times 22{,}100 \\ &= ${words} \times 22{,}100 = ${E.fmtNum(g).replace(/,/g, "{,}")}\ \text{gas}\end{aligned}`);
  };
  ta.addEventListener("input", draw);
  $(".nsc-reset").addEventListener("click", () => { ta.value = FILE; draw(); });
  $(".nsc-one").addEventListener("click", () => { ta.value = FILE.replace('"navy"', '"Navy"'); draw(); });
  $(".nsc-pretty").addEventListener("click", () => { ta.value = JSON.stringify(JSON.parse(FILE), null, 2); draw(); });
  draw();
}
