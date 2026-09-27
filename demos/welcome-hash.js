// welcome-hash — type anything and watch its Keccak-256 fingerprint (the hash Ethereum uses everywhere) change.
// Computed for real with _eth.js; shows how many of the 256 output bits flip after each edit (the "avalanche").
import * as E from "./_eth.js";
import { stats, esc } from "./_viz.js";

const DEFAULT = "Sam pays Remi 25 USDC";
const bits = (b) => Array.from(b, (x) => x.toString(2).padStart(8, "0")).join("");

// change exactly one character: bump the last digit (25 → 26), else toggle the case of the last letter, else append "."
function oneChar(s) {
  for (let i = s.length - 1; i >= 0; i--) if (/[0-9]/.test(s[i])) return s.slice(0, i) + ((+s[i] + 1) % 10) + s.slice(i + 1);
  for (let i = s.length - 1; i >= 0; i--) if (/[a-z]/i.test(s[i])) { const c = s[i]; return s.slice(0, i) + (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()) + s.slice(i + 1); }
  return s + ".";
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("数据的指纹：Keccak-256", "A fingerprint for data: Keccak-256")}</div>
    <label class="demo-label" for="wh-in">${T("输入任意文字", "Type anything")}</label>
    <input id="wh-in" class="demo-inp mono" type="text" value="${esc(DEFAULT)}" autocomplete="off" spellcheck="false">
    <div class="demo-btns">
      <button type="button" class="demo-btn on wh-one">${T("只改一个字符", "Change one character")}</button>
      <button type="button" class="demo-btn wh-same">${T("原样再算一次", "Hash the same text again")}</button>
      <button type="button" class="demo-btn wh-reset">${T("恢复默认", "Reset")}</button>
    </div>
    <div class="demo-out wh-hash"></div>
    <div class="wh-stats"></div>
    <div class="demo-label">${T("256 位输出：高亮的是上一次改动后翻转的位", "The 256 output bits: highlighted bits flipped at the last edit")}</div>
    <div class="strip wh-strip"></div>
    <p class="demo-tip">${T("看什么：同样的输入永远得到同样的指纹；只改一个字符，大约一半的位会翻转，指纹面目全非。无论输入多长，输出永远是 32 字节。", "What to notice: the same input always gives the same fingerprint; change one character and about half the bits flip, so the fingerprint looks unrelated. However long the input, the output is always 32 bytes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $("#wh-in");
  let prev = null, last = null;

  const draw = (text, note) => {
    const h = E.keccak256(E.utf8(text)), cur = bits(h);
    let flipped = null;
    if (prev) { flipped = 0; for (let i = 0; i < 256; i++) if (cur[i] !== prev[i]) flipped++; }
    $(".wh-hash").innerHTML = `keccak256("${esc(text.length > 48 ? text.slice(0, 45) + "…" : text)}") =<br><b>0x${E.hex(h)}</b>`;
    $(".wh-stats").innerHTML = stats([
      [T("输入长度", "Input size"), T(`${E.utf8(text).length} 字节`, `${E.utf8(text).length} bytes`)],
      [T("输出长度", "Output size"), T("32 字节 = 256 位", "32 bytes = 256 bits"), "acc"],
      [T("上次改动翻转的位", "Bits flipped at last edit"), flipped == null ? "—" : `${flipped} / 256 (${((flipped / 256) * 100).toFixed(0)}%)`, flipped == null ? "" : flipped === 0 ? "neg" : "pos"],
      [T("说明", "Note"), note || "—"],
    ]);
    $(".wh-strip").innerHTML = Array.from(cur, (b, i) => `<span class="strip-cell${prev && cur[i] !== prev[i] ? " on" : ""}" title="bit ${i}: ${b}"></span>`).join("");
    last = cur;
  };
  const edit = (text, note) => { prev = last; draw(text, note); };

  inp.addEventListener("input", () => edit(inp.value, T("你改了输入", "you edited the input")));
  $(".wh-one").addEventListener("click", () => { inp.value = oneChar(inp.value); edit(inp.value, T("只改了一个字符", "one character changed")); });
  $(".wh-same").addEventListener("click", () => edit(inp.value, T("同样输入 → 同样指纹，0 位翻转", "same input → same hash, 0 bits flip")));
  $(".wh-reset").addEventListener("click", () => { inp.value = DEFAULT; prev = null; last = null; draw(DEFAULT); });
  draw(DEFAULT);
}
