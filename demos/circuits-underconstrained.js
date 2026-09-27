// circuits-underconstrained — Harbor's "age ≥ 18" gate as a range check over F_97: d = age − 18 must be a sum of n bits.
// Drop the booleanity constraints b·(b − 1) = 0 and Mallory (age 15) builds a witness that satisfies every remaining equation;
// use too many bits for the field and the wrap-around 15 − 18 ≡ 94 (mod 97) sneaks through even with them. Real field
// arithmetic (_zk.js); the "prover" is a brute-force witness search, not a proof system.
import * as Z from "./_zk.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const F = Z.F97;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let nBits = 6, boolOn = true, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 的年龄门禁：少一条约束，马洛里就混进来了", "Harbor's age gate: one missing constraint lets Mallory in")}</div>
    ${slider("cuc-age", T("证明者的真实年龄（私密）", "The prover's real age (private)"), 0, 96, 1, 15)}
    <div class="demo-row"><span class="demo-label">${T("范围检查用几位", "Bits in the range check")}</span>
      ${seg("cuc-n", [["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"]], String(nBits))}</div>
    <label class="demo-check"><input type="checkbox" class="cuc-bool" checked> ${T("包含每一位的布尔约束 bᵢ·(bᵢ − 1) = 0", "Include the booleanity constraint bᵢ·(bᵢ − 1) = 0 for every bit")}</label>
    <div class="cuc-d"></div>
    <div class="cuc-rows"></div>
    <div class="cuc-stats"></div>
    <div class="demo-log cuc-log"></div>
    <p class="demo-tip">${T("试试：年龄 15、6 位、勾着布尔约束——门关着。取消勾选：马洛里令 b₀ = 94、其余为 0，所有剩下的方程都成立，门开了。再勾回布尔约束、改成 7 位：2⁷ = 128 > 97，15 − 18 在域里等于 94，恰好能写成 7 位二进制——模回绕让门又开了。", "Try it: age 15, 6 bits, booleanity on — the gate stays shut. Untick it: Mallory sets b₀ = 94 and the rest to 0, every remaining equation holds, and the gate opens. Tick it again and choose 7 bits: 2⁷ = 128 > 97, so 15 − 18 ≡ 94 in the field fits in 7 honest bits — wrap-around opens the gate once more.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".cuc-log");

  const draw = () => {
    const age = BigInt(vals["cuc-age"] ?? 15);
    const d = F.sub(age, 18n);
    const n = nBits, limit = 1n << BigInt(n);
    // the prover looks for a witness: honest bits if d < 2^n, otherwise (only when booleanity is off) b0 = d, others 0
    let bits = null, how = "";
    if (d < limit) { bits = Array.from({ length: n }, (_, i) => (d >> BigInt(i)) & 1n); how = d === age - 18n ? T("诚实的二进制位", "honest binary digits") : T("诚实的二进制位——但 d 是模回绕后的数", "honest binary digits — of a wrapped-around d"); }
    else if (!boolOn) { bits = Array.from({ length: n }, (_, i) => (i === 0 ? d : 0n)); how = T("伪造：b₀ = d，其余为 0（b₀ 根本不是一个比特）", "forged: b₀ = d, the rest 0 (b₀ is not a bit at all)"); }
    const rows = [];
    if (bits) {
      const sum = bits.reduce((acc, b, i) => F.add(acc, F.mul(b, 1n << BigInt(i))), 0n);
      rows.push({ name: `d = Σ 2ⁱ·bᵢ`, value: `${d} = ${sum}`, ok: sum === d });
      if (boolOn) bits.forEach((b, i) => rows.push({ name: `b${i}·(b${i} − 1) = 0`, value: `${b}·(${b} − 1) ≡ ${F.mul(b, F.sub(b, 1n))}`, ok: F.mul(b, F.sub(b, 1n)) === 0n }));
    }
    const opens = !!bits && rows.every((r) => r.ok);
    $(".cuc-d").innerHTML = mathLine(String.raw`d = \text{age} - 18 = ${age} - 18 \equiv ${d} \pmod{97}${age < 18n ? String.raw` \quad (\text{${T("即", "i.e.")} } {-${18n - age}})` : ""}, \qquad 2^{${n}} = ${limit}`);
    $(".cuc-rows").innerHTML = bits
      ? `<table><thead><tr><th>${T("约束", "constraint")}</th><th>${T("代入见证", "with the witness")}</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr class="${r.ok ? "" : "hl"}"><td><code>${r.name}</code></td><td><code>${r.value}</code></td><td>${r.ok ? "✓" : "✗"}</td></tr>`).join("")}</tbody></table>
         <p class="demo-meta">${T("见证 b = ", "Witness b = ")}[${bits.join(", ")}] · ${how}</p>`
      : `<p class="demo-meta">${T(`找不到见证：d = ${d} ≥ 2^${n}，又要求每一位只能是 0 或 1，${n} 位最多表示到 ${limit - 1n}。`, `No witness exists: d = ${d} ≥ 2^${n}, and with every bᵢ forced to be 0 or 1, ${n} bits reach at most ${limit - 1n}.`)}</p>`;
    const honest = age >= 18n;
    $(".cuc-stats").innerHTML = stats([
      [T("真实情况", "Truth"), honest ? T("年满 18", "18 or over") : T("未满 18", "under 18"), honest ? "pos" : "neg"],
      [T("门禁结果", "Gate"), opens ? T("开门", "opens") : T("关着", "stays shut"), opens === honest ? "pos" : "neg"],
      [T("电路是否可信", "Circuit sound here?"), opens === honest ? T("是", "yes") : T("否：接受了假陈述", "no: accepted a false statement"), opens === honest ? "pos" : "neg"],
    ]);
    log.innerHTML = "";
    const line = (html, cls) => { const el = log.ownerDocument.createElement("div"); if (cls) el.className = cls; el.innerHTML = html; log.appendChild(el); };
    if (opens && !honest && !boolOn) line(T("约束不足：电路只检查“各位加起来等于 d”，却没说“每一位只能是 0 或 1”。Circom 里用 <code>&lt;--</code> 赋值却忘了写约束，就是这种漏洞。", "Under-constrained: the circuit checks that the bits add up to d but never says each bit is 0 or 1. Assigning with Circom's <code>&lt;--</code> and forgetting the matching constraint produces exactly this bug."), "bad");
    else if (opens && !honest) line(T(`模回绕：在 F₉₇ 里 ${age} − 18 ≡ ${d}，而 2^${n} = ${limit} 大于 97，所以这个“负数”能被写成 ${n} 位。范围检查的位数必须远小于域的位数（BN254 上用 8 位就很安全）。`, `Wrap-around: in F₉₇, ${age} − 18 ≡ ${d}, and 2^${n} = ${limit} exceeds 97, so this “negative” number fits in ${n} bits. A range check must use far fewer bits than the field has (8 bits over the 254-bit BN254 field is safe).`), "bad");
    else if (!opens && honest) line(T(`年龄 ${age} 满 18，但 d = ${d} 超出了 ${n} 位能表示的范围：这个门禁把真正的成年人也挡在外面。位数要足够覆盖所有合法年龄。`, `Age ${age} is 18 or over, but d = ${d} does not fit in ${n} bits: this gate also shuts out genuine adults. The bit count must cover every legitimate age.`), "warn");
    else line(T("电路的判断和真实情况一致。", "The circuit's verdict matches the truth."), "ok");
  };

  bindSliders(root, { "cuc-age": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "cuc-n", (v) => { nBits = +v; draw(); });
  $(".cuc-bool").addEventListener("change", (e) => { boolOn = e.target.checked; draw(); });
}
