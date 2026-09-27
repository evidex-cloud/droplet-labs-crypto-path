// erc20-units — human amount ↔ base units, u = a × 10^d (HBR 18, USDC 6, WBTC 8), the uint256 word a call carries,
// and the two classic front-end slips: the wrong `decimals` and JavaScript Number precision (exact only up to 2^53).
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, hexFields, esc } from "./_viz.js";

const wrongDec = (d) => (d === 18 ? 6 : 18);
const commas = (b) => { const s = BigInt(b).toString(); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
const texBig = (b) => { // exact below 10^12, otherwise m × 10^k (exact mantissa digits trimmed to 4)
  const s = BigInt(b).toString();
  if (s.length <= 12) return commas(b).replace(/,/g, "{,}");
  const m = (s[0] + "." + s.slice(1, 4)).replace(/\.?0+$/, "");
  return `${m} \\times 10^{${s.length - 1}}`;
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let d = 18;
  const NAMES = { 18: "HBR", 6: "USDC", 8: "WBTC", 0: T("整数代币", "whole-unit token") };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("人类金额 ↔ 最小单位（base units）", "Human amount ↔ base units")}</div>
    <div class="demo-row"><span class="demo-label">${T("代币的 decimals", "Token decimals")}</span>
      ${seg("eu-d", [["18", "HBR · 18"], ["6", "USDC · 6"], ["8", "WBTC · 8"], ["0", T("0 位", "0")]], "18")}</div>
    <div class="demo-field"><label class="demo-label" for="eu-a">${T("金额（钱包里显示的数字）", "Amount (what a wallet displays)")}</label>
      <input class="demo-inp" id="eu-a" value="2500" inputmode="decimal" autocomplete="off"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-a="2500">2,500</button>
      <button type="button" class="demo-btn" data-a="25">25</button>
      <button type="button" class="demo-btn" data-a="0.000001">0.000001</button>
      <button type="button" class="demo-btn" data-a="100000000">${T("1 亿（HBR 总量）", "100,000,000 (HBR supply)")}</button>
    </div>
    <div class="eu-stats"></div>
    <div class="eu-math"></div>
    <div class="demo-label">${T("合约调用里真正传输的 32 字节 uint256", "The 32-byte uint256 a call actually carries")}</div>
    <div class="eu-hex"></div>
    <div class="eu-warn"></div>
    <p class="demo-tip">${T("试试：选 USDC 输入 25，再切到 HBR；再点“1 亿”。注意合约里只有整数，decimals 只决定小数点画在哪里；而 10<sup>26</sup> 这么大的数，JavaScript 的普通 Number 已经表示不准了。", "Try it: pick USDC and type 25, then switch to HBR; then press 100,000,000. The contract only ever sees the integer; decimals only decide where a screen draws the point — and a number as big as 10<sup>26</sup> is already beyond what a plain JavaScript Number can hold exactly.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $("#eu-a");

  const draw = () => {
    const raw = String(inp.value || "").trim().replace(/,/g, "");
    if (!/^\d+(\.\d+)?$/.test(raw)) {
      $(".eu-stats").innerHTML = ""; $(".eu-math").innerHTML = ""; $(".eu-hex").innerHTML = "";
      $(".eu-warn").innerHTML = `<div class="demo-warn">${T("请输入一个非负数，例如 2500 或 0.5。", "Enter a non-negative number such as 2500 or 0.5.")}</div>`;
      return;
    }
    const [ip, fp = ""] = raw.split(".");
    const lost = fp.length > d && /[1-9]/.test(fp.slice(d));
    const u = E.toUnits(raw, d);
    const MAXU = (1n << 256n) - 1n;
    const tooBig = u > MAXU;
    const word = E.hex(E.bigToBytes(tooBig ? 0n : u));
    const firstNz = word.search(/[1-9a-f]/);
    const cut = firstNz < 0 ? 64 : firstNz - (firstNz % 2);
    const asNum = Number(u);
    const big = u > 9007199254740992n; // 2^53
    const exactNum = Number.isFinite(asNum) && BigInt(asNum) === u;
    const factor = Math.abs(wrongDec(d) - d);
    $(".eu-stats").innerHTML = stats([
      [T("最小单位 u（合约存的整数）", "Base units u (the stored integer)"), commas(u), "acc"],
      [T("最小可表示金额", "Smallest possible amount"), d === 0 ? "1" : "0." + "0".repeat(d - 1) + "1"],
      [T("用 JS Number 表示", "As a JS Number"), `${String(asNum)} ${exactNum ? (big ? T("✓ 碰巧精确", "✓ exact by luck") : "✓") : T("✗ 不精确", "✗ inexact")}`, exactNum && !big ? "pos" : "neg"],
    ]);
    const aTex = ip.replace(/\B(?=(\d{3})+(?!\d))/g, "{,}") + (fp ? "." + fp.slice(0, 20) : "");
    $(".eu-math").innerHTML = mathLine(String.raw`u = a \times 10^{d} = ${aTex} \times 10^{${d}} = ${texBig(u)}`);
    $(".eu-hex").innerHTML = tooBig ? "" : hexFields([
      { hex: word.slice(0, cut) || "", label: T("前导零字节", "leading zero bytes"), cls: 5 },
      { hex: word.slice(cut) || "00", label: T("数值本身", "the number itself"), cls: 0 },
    ], { wrap: 70 });
    const notes = [];
    if (lost) notes.push(T(`小数位超过 ${d} 位：多出的部分无法表示，被截掉了。`, `More than ${d} decimal places: the extra digits cannot be represented and were cut off.`));
    if (tooBig) notes.push(T("超过 2<sup>256</sup> − 1，任何 uint256 都装不下。", "Larger than 2<sup>256</sup> − 1: no uint256 can hold it."));
    const wrongD = wrongDec(d);
    const shown = E.fromUnits(u, wrongD);
    notes.push(T(
      `如果前端误以为这个代币有 ${wrongD} 位小数，同一个整数会显示成 <b>${esc(shown)}</b> ${esc(NAMES[d])}——差了 10<sup>${factor}</sup> 倍。`,
      `If a front end wrongly assumed ${wrongD} decimals, the same integer would display as <b>${esc(shown)}</b> ${esc(NAMES[d])} — off by a factor of 10<sup>${factor}</sup>.`));
    if (big && exactNum) notes.push(T(
      `这个整数大于 2<sup>53</sup>。它碰巧能被 Number 精确表示，可只要再加 1 个最小单位，Number(u + 1) 就还是 ${esc(String(Number(u + 1n)))}——那 1 个单位悄悄消失了。前端必须用 BigInt（见“连接前端”一课）。`,
      `This integer is above 2<sup>53</sup>. It happens to fit a Number exactly, but add one base unit and Number(u + 1) is still ${esc(String(Number(u + 1n)))} — the extra unit silently vanishes. Front ends must use BigInt.`));
    else if (!exactNum && Number.isFinite(asNum)) notes.push(T(
      `这个整数大于 2<sup>53</sup>，普通 JS Number 装不下它：变成 ${esc(BigInt(Math.round(asNum)).toString())}，末尾的数字被悄悄改掉了。前端必须用 BigInt（见“连接前端”一课）。`,
      `This integer is above 2<sup>53</sup> and a plain JS Number cannot hold it: it becomes ${esc(BigInt(Math.round(asNum)).toString())}, with the trailing digits silently changed. Front ends must use BigInt.`));
    $(".eu-warn").innerHTML = notes.map((n) => `<div class="demo-meta">${n}</div>`).join("");
  };

  onSeg(root, "eu-d", (v) => { d = +v; draw(); });
  inp.addEventListener("input", draw);
  root.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => { inp.value = b.dataset.a; draw(); }));
  draw();
}
