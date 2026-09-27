// commitments-pedersen — Pedersen commitments C = v·G + r·H on the real secp256k1 curve (pedersenCommit in _eth.js).
// Hiding: the same v with a new blinding r gives an unrelated point. Homomorphic: C(v1, r1) + C(v2, r2) = C(v1 + v2, r1 + r2),
// so anyone can check that two hidden amounts add up to a hidden total. A negative "amount" is just another point — which is
// why confidential-amount systems also need range proofs.
import * as E from "./_eth.js";
import { slider, bindSliders, stats, mathLine } from "./_viz.js";

const N = E.CURVE.n;
const ph = (pt) => { const h = E.pointHex(pt); return `${h.slice(0, 8)}…${h.slice(-4)}`; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let r1 = E.demoKey("crypto-path:blind:1"), r2 = E.demoKey("crypto-path:blind:2"), draws = 2, neg = false;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("佩德森承诺：藏起数额，照样能做加法", "Pedersen commitments: hide the amounts, still add them up")}</div>
    <div class="demo-grid">
      ${slider("pd-v1", T("萨姆的数额 v₁（HBR）", "Sam's amount v₁ (HBR)"), 0, 5000, 125, 2500)}
      ${slider("pd-v2", T("另一名玩家的数额 v₂（HBR）", "Another player's amount v₂ (HBR)"), 0, 5000, 125, 1875)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn pd-r1">${T("给 v₁ 换一个盲化因子 r₁", "New blinding factor r₁ for v₁")}</button>
    </div>
    <label class="demo-check"><input type="checkbox" class="pd-neg"> ${T("作弊：把 v₂ 取成负数", "Cheat: make v₂ negative")}</label>
    <div class="pd-stats"></div>
    <div class="demo-out pd-out"></div>
    <div class="pd-math"></div>
    <p class="demo-tip">${T("看什么：换一个 r₁，C₁ 就变成毫不相干的点——承诺是“隐藏的”；但无论怎样换，C₁ + C₂ 永远等于对总和的承诺。勾上“作弊”：负数也只是曲线上一个普通的点，看不出异样，所以真实系统还要附上“范围证明”。", "What to notice: a new r₁ turns C₁ into an unrelated point — the commitment hides. Yet C₁ + C₂ always equals the commitment to the total. Tick “cheat”: a negative amount is just another ordinary-looking point, which is why real systems attach range proofs.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const draw = () => {
    const v1 = BigInt(vals["pd-v1"]), v2 = BigInt(vals["pd-v2"]) * (neg ? -1n : 1n);
    const C1 = E.pedersenCommit(v1, r1), C2 = E.pedersenCommit(v2, r2);
    const sum = E.pointAddFast(C1, C2), Ct = E.pedersenCommit(v1 + v2, E.mod(r1 + r2, N));
    const eq = E.pointEq(sum, Ct);
    $(".pd-stats").innerHTML = stats([
      ["C₁ = v₁G + r₁H", ph(C1)],
      ["C₂ = v₂G + r₂H", ph(C2)],
      ["C₁ + C₂", ph(sum), "acc"],
      [T(`对总和 ${v1 + v2} 的承诺`, `Commitment to the total ${v1 + v2}`), ph(Ct), eq ? "pos" : "neg"],
    ]);
    $(".pd-out").innerHTML = (eq ? T("C₁ + C₂ = C(v₁ + v₂, r₁ + r₂) ✓ ——验证者不知道任何一个数额，却确认了它们的和。", "C₁ + C₂ = C(v₁ + v₂, r₁ + r₂) ✓ — the checker learns no amount, yet confirms the sum.") : "✗") +
      `<br><span class="demo-meta">${T(`r₁ 已更换 ${draws - 2} 次。H 由公开字符串哈希到曲线上得到（第 ${E.pedersenH().tries} 次尝试即成功），没人知道 H 相对 G 的离散对数。`, `r₁ changed ${draws - 2} times. H is found by hashing a public label onto the curve (it succeeded on try ${E.pedersenH().tries}), so nobody knows its discrete log with respect to G.`)}</span>` +
      (neg ? `<div class="demo-warn" style="margin-top:8px">${T(`v₂ = ${v2}：在模 n 的世界里它等于 n − ${-v2}，一个巨大的正数。C₂ 看上去和别的承诺毫无区别；如果系统只检查“输入之和 = 输出之和”，这就等于凭空造出了 ${-v2} 个币。范围证明（证明 0 ≤ v < 2⁶⁴）就是用来堵这个口子的。`, `v₂ = ${v2}: modulo n it equals n − ${-v2}, a huge positive number. C₂ looks like any other commitment; if a system only checked “inputs sum to outputs”, this would conjure ${-v2} coins out of thin air. Range proofs (proving 0 ≤ v < 2⁶⁴) close exactly this hole.`)}</div>` : "");
    $(".pd-math").innerHTML = mathLine(String.raw`\begin{aligned} &(${v1}G + r_1H) + (${v2}G + r_2H) \\ &= ${v1 + v2}\,G + (r_1 + r_2)H \end{aligned}`);
  };
  bindSliders(root, { "pd-v1": (v) => E.fmtNum(v), "pd-v2": (v) => E.fmtNum(v) }, (v) => { vals = v; draw(); });
  $(".pd-r1").addEventListener("click", () => { r1 = E.demoKey("crypto-path:blind:1:" + draws++); draw(); });
  $(".pd-neg").addEventListener("change", (e) => { neg = e.target.checked; draw(); });
}
