// move-chains-shift — the Cetus bug class in one calculator: a 256-bit left shift by 64 silently drops the top bits.
// Exact BigInt arithmetic; the "correct" guard rejects v ≥ 2^192, the flawed guard (as described in post-incident
// analyses of the May 2025 Cetus exploit) only rejected v > (2^64 − 1)·2^192.
import { slider, bindSliders, seg, onSeg, stats, mathLine, hexFields } from "./_viz.js";

const U256 = 1n << 256n, LIMIT = 1n << 192n, BUGGY = ((1n << 64n) - 1n) << 192n;
const hex64 = (x) => x.toString(16).padStart(64, "0");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let off = "5";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("左移 64 位：溢出检查写错一个常数会怎样", "Shift left by 64: what one wrong constant in an overflow check does")}</div>
    ${slider("msh-e", T("输入值 v 的大小（2 的幂）", "Size of the input v (power of two)"), 120, 255, 1, 192)}
    <div class="demo-row"><span class="demo-label">${T("再加上", "plus")}</span>${seg("msh-o", [["0", "0"], ["5", "5"], ["big", "0.37 × 2^e"]], off)}</div>
    <div class="msh-stats"></div>
    <div class="msh-hex"></div>
    <div class="msh-math"></div>
    <p class="demo-tip">${T("试试：把 v 拖到 2^192 以上一点点。正确的检查会拒绝；写错的检查放行，结果被截断成一个很小的数——池子于是只要求你存入极少的代币。", "Try it: drag v just above 2^192. The correct guard rejects it; the flawed guard lets it through and the result is truncated to a small number — so the pool asks you to deposit almost nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let e = 192;
  const draw = () => {
    const base = 1n << BigInt(e);
    const v = off === "big" ? base + (base * 37n) / 100n : base + BigInt(off);
    if (v >= U256) return;
    const full = v << 64n, kept = full % U256, lost = full >> 256n;
    const okCorrect = v < LIMIT, okBuggy = !(v > BUGGY);
    const ratio = Number(kept) / Number(full);
    $(".msh-stats").innerHTML = stats([
      [T("正确检查（v < 2^192）", "Correct guard (v < 2^192)"), okCorrect ? T("放行", "passes") : T("拒绝：会溢出", "rejects: would overflow"), okCorrect ? "pos" : "acc"],
      [T("出错的检查", "Flawed guard"), okBuggy ? T("放行", "passes") : T("拒绝", "rejects"), okBuggy && !okCorrect ? "neg" : ""],
      [T("真实结果的位数", "Bits in the true result"), String(full.toString(2).length), ""],
      [T("保存下来的 / 真实的", "Stored ÷ true"), lost === 0n ? "1" : ratio.toExponential(2), lost === 0n ? "pos" : "neg"],
    ]);
    const fullHex = full.toString(16), keptHex = hex64(kept);
    const lostHex = lost === 0n ? "" : fullHex.slice(0, fullHex.length - 64);
    $(".msh-hex").innerHTML = lost === 0n
      ? hexFields([{ hex: keptHex, label: T("v·2^64，完整装进 256 位", "v·2^64, fits in 256 bits"), cls: 3 }], { wrap: 70 })
      : hexFields([{ hex: lostHex, label: T("被丢掉的高位", "high bits dropped"), cls: 2 }, { hex: keptHex, label: T("u256 里剩下的", "what u256 keeps"), cls: 0 }], { wrap: 70 });
    $(".msh-math").innerHTML = mathLine(String.raw`\text{shl}_{64}(v) = (v \cdot 2^{64}) \bmod 2^{256}`) + mathLine(String.raw`v = 2^{${e}}${off === "big" ? String.raw` \times 1.37` : off === "0" ? "" : " + " + off} \;\Rightarrow\; ${lost === 0n ? String.raw`\text{${T("没有溢出", "no overflow")}}` : String.raw`\text{${T("溢出：高位丢失", "overflow: high bits lost")}}`}`);
  };
  bindSliders(root, { "msh-e": (x) => "2^" + x }, (vals) => { e = vals["msh-e"]; draw(); });
  onSeg(root, "msh-o", (x) => { off = x; draw(); });
}
