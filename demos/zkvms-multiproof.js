// zkvms-multiproof — why validators may require k-of-n proofs from different zkVMs. If each zkVM independently has probability p of
// a soundness bug an attacker can exploit (in some period), a bad block is accepted only if k of the n are broken at once; but if
// n − k + 1 zkVMs fail to produce an honest proof, the chain cannot get the proofs it needs (liveness). A shared component bug with
// probability q (e.g. the same guest EVM client inside every zkVM) is common-mode and not diluted. Binomial arithmetic, illustrative p.
import { slider, bindSliders, stats, mathLine, barChart } from "./_viz.js";

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const atLeast = (n, k, p) => { let s = 0; for (let i = k; i <= n; i++) s += choose(n, i) * p ** i * (1 - p) ** (n - i); return s; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("多个 zkVM 的 k-of-n 证明：安全与活性的取舍", "k-of-n proofs from several zkVMs: safety versus liveness")}</div>
    <div class="demo-grid">
      ${slider("zm-n", T("zkVM 数量 n", "Number of zkVMs n"), 1, 5, 1, 3)}
      ${slider("zm-k", T("需要的有效证明数 k", "Valid proofs required k"), 1, 5, 1, 2)}
      ${slider("zm-p", T("每个 zkVM 可被利用的漏洞概率 p（%）", "Chance each zkVM has an exploitable bug p (%)"), 0.1, 20, 0.1, 2)}
      ${slider("zm-q", T("所有 zkVM 共用组件出错的概率 q（%）", "Chance of a bug in a component all share q (%)"), 0, 5, 0.05, 0)}
    </div>
    <div class="zm-stats"></div>
    <div class="zm-math"></div>
    <div class="zm-chart"></div>
    <p class="demo-tip">${T("试试：p = 2% 时，1-of-1 被骗的概率是 2%，2-of-3 约 0.12%，3-of-5 约 0.008%——但要求越多，任何一个 zkVM 罢工就越容易让链拿不到足够的证明。再把 q 调到 0.5%：如果它们都在证明同一个 EVM 客户端，共享的漏洞无法被“投票”稀释。", "Try it: at p = 2%, 1-of-1 is fooled 2% of the time, 2-of-3 about 0.12%, 3-of-5 about 0.008% — but the more proofs you require, the easier it is for failing zkVMs to leave the chain without enough proofs. Then raise q to 0.5%: if every zkVM proves the same EVM client, a shared bug is not diluted by any vote.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const n = vals["zm-n"], k = Math.min(vals["zm-k"], n), p = vals["zm-p"] / 100, q = vals["zm-q"] / 100;
    const unsafe = q + (1 - q) * atLeast(n, k, p);
    const stuck = atLeast(n, n - k + 1, p);
    $(".zm-stats").innerHTML = stats([
      [T("规则", "Rule"), `${k}-of-${n}${vals["zm-k"] > n ? T("（k 已截到 n）", " (k capped at n)") : ""}`, "acc"],
      [T("坏区块被接受", "Bad block accepted"), (unsafe * 100).toPrecision(3) + "%", unsafe < p ? "pos" : "neg"],
      [T("证明凑不齐（活性风险）", "Not enough proofs (liveness)"), (stuck * 100).toPrecision(3) + "%", stuck > p ? "neg" : ""],
      [T("对比：单个 zkVM", "Compare: a single zkVM"), (p * 100).toPrecision(3) + "%"],
    ]);
    $(".zm-math").innerHTML = mathLine(String.raw`\Pr[\text{${T("接受坏区块", "accept a bad block")}}] = q + (1-q)\sum_{i=${k}}^{${n}} \binom{${n}}{i} p^{i} (1-p)^{${n}-i} \approx ${(unsafe * 100).toPrecision(3)}\%`);
    const combos = [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5]];
    $(".zm-chart").innerHTML = barChart({
      bars: combos.flatMap(([kk, nn]) => [
        { label: `${kk}/${nn}`, value: Math.log10(Math.max(q + (1 - q) * atLeast(nn, kk, p), 1e-9)) + 9, cls: 2 },
        { label: "", value: Math.log10(Math.max(atLeast(nn, nn - kk + 1, p), 1e-9)) + 9, cls: 1 },
      ]),
      yfmt: (v) => (v % 3 === 0 ? "1e" + (v - 9) : ""), ymin: 0, ymax: 9, H: 200,
      xlabel: T("红：接受坏区块 · 紫：证明凑不齐（对数刻度）", "red: bad block accepted · violet: not enough proofs (log scale)"),
    });
  };

  bindSliders(root, { "zm-n": (v) => String(v), "zm-k": (v) => String(v), "zm-p": (v) => (+v).toFixed(1) + "%", "zm-q": (v) => (+v).toFixed(2) + "%" }, (v) => { vals = v; draw(); });
}
