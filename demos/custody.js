// custody — custody risk calculator: k-of-n keys, per-key yearly loss probability p and compromise probability c →
// probability of losing access and of theft (binomial tails), compared with common setups. A toy correlation knob shows
// what happens when keys do not fail independently (same drawer, same signing screen).
import { slider, bindSliders, stats, meters, mathLine, fmt } from "./_viz.js";

const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const tail = (n, from, q) => { let s = 0; for (let i = Math.max(0, from); i <= n; i++) s += binom(n, i) * q ** i * (1 - q) ** (n - i); return s; };
const pct = (x) => (x >= 0.001 ? (100 * x).toFixed(x >= 0.1 ? 1 : 2) : (100 * x).toPrecision(2)) + "%";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("托管风险计算器：k-of-n 把钥匙", "Custody risk calculator: k-of-n keys")}</div>
    <div class="demo-grid">
      ${slider("cu-n", T("钥匙总数 n", "Keys in total n"), 1, 7, 1, 3)}
      ${slider("cu-k", T("签名门槛 k", "Signatures needed k"), 1, 7, 1, 2)}
      ${slider("cu-p", T("每把钥匙每年丢失概率 p", "Per-key yearly loss probability p"), 0.005, 0.3, 0.005, 0.05)}
      ${slider("cu-c", T("每把钥匙每年被攻破概率 c", "Per-key yearly compromise probability c"), 0.005, 0.3, 0.005, 0.02)}
      ${slider("cu-rho", T("相关性 ρ（玩具模型：所有钥匙一起出事的权重）", "Correlation ρ (toy: weight of all keys failing together)"), 0, 1, 0.05, 0)}
      ${slider("cu-v", T("金库金额（USDC）", "Treasury (USDC)"), 1000, 100000, 1000, 50000)}
    </div>
    <div class="cu-stats"></div>
    <div class="cu-meters"></div>
    <div class="cu-math"></div>
    <div class="cu-table"></div>
    <p class="demo-meta">${T("p、c 是示意值，不是统计数据。计算假设各把钥匙相互独立（ρ = 0）；ρ > 0 时，以 ρ 的权重把整套设置当成“一把钥匙”。", "p and c are illustrative, not statistics. The math assumes keys fail independently (ρ = 0); with ρ > 0 the whole setup behaves like one key with weight ρ.")}</p>
    <p class="demo-tip">${T("试试：从 1-of-1 改到 2-of-3，看两种风险同时下降；再把 k 设成等于 n（2-of-2），丢失风险反而上升；最后把 ρ 拉到 1——钥匙放在同一个抽屉里、或所有签名人盯着同一个被攻破的界面时，多签的好处全部消失。", "Try it: go from 1-of-1 to 2-of-3 and watch both risks fall; set k equal to n (2-of-2) and the loss risk rises instead; finally drag ρ to 1 — keys in one drawer, or all signers trusting one compromised screen, erase the benefit entirely.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const risks = (k, n, p, c, rho) => {
    const L = tail(n, n - k + 1, p), Th = tail(n, k, c);
    return { L: rho * p + (1 - rho) * L, Th: rho * c + (1 - rho) * Th, Li: L, Ti: Th };
  };
  const draw = () => {
    const n = vals["cu-n"], k = Math.min(vals["cu-k"], n), p = vals["cu-p"], c = vals["cu-c"], rho = vals["cu-rho"], V = vals["cu-v"];
    const r = risks(k, n, p, c, rho), one = risks(1, 1, p, c, 0);
    $(".cu-stats").innerHTML = stats([
      [T("设置", "setup"), `${k}-of-${n}`, "acc"],
      [T("每年丢失访问权", "lose access / yr"), pct(r.L), r.L < one.L ? "pos" : "neg"],
      [T("每年被盗", "theft / yr"), pct(r.Th), r.Th < one.Th ? "pos" : "neg"],
      [T("期望损失（金库）", "expected loss (treasury)"), "$" + fmt((r.L + r.Th) * V, 3), (r.L + r.Th) < one.L + one.Th ? "pos" : "neg"],
    ]);
    $(".cu-meters").innerHTML = meters([
      [T("丢失 · 本设置", "loss · this setup"), r.L, Math.max(r.L, one.L, r.Th, one.Th), 2, pct(r.L)],
      [T("丢失 · 单把钥匙", "loss · one key"), one.L, Math.max(r.L, one.L, r.Th, one.Th), 5, pct(one.L)],
      [T("被盗 · 本设置", "theft · this setup"), r.Th, Math.max(r.L, one.L, r.Th, one.Th), 1, pct(r.Th)],
      [T("被盗 · 单把钥匙", "theft · one key"), one.Th, Math.max(r.L, one.L, r.Th, one.Th), 5, pct(one.Th)],
    ]);
    $(".cu-math").innerHTML = mathLine(String.raw`\begin{aligned} \Pr[\text{${T("丢失", "loss")}}] &= \sum_{i=${n - k + 1}}^{${n}} \binom{${n}}{i} ${p}^{i}(1-${p})^{${n}-i} = ${(100 * r.Li).toPrecision(3)}\% \\ \Pr[\text{${T("被盗", "theft")}}] &= \sum_{i=${k}}^{${n}} \binom{${n}}{i} ${c}^{i}(1-${c})^{${n}-i} = ${(100 * r.Ti).toPrecision(3)}\% \end{aligned}`);
    const presets = [[1, 1, T("一份助记词", "one phrase")], [1, 2, T("抄两份", "two copies")], [2, 2, ""], [2, 3, T("Harbor 金库", "Harbor treasury")], [3, 5, ""]];
    $(".cu-table").innerHTML = `<table><thead><tr><th>${T("设置", "setup")}</th><th>${T("丢失访问权", "lose access")}</th><th>${T("被盗", "theft")}</th></tr></thead><tbody>${presets.map(([kk, nn, note]) => {
      const x = risks(kk, nn, p, c, rho);
      return `<tr${kk === k && nn === n ? ' class="hl"' : ""}><td>${kk}-of-${nn}${note ? ` <small>(${note})</small>` : ""}</td><td>${pct(x.L)}</td><td>${pct(x.Th)}</td></tr>`;
    }).join("")}</tbody></table>`;
  };
  bindSliders(root, { "cu-n": (v) => String(v), "cu-k": (v) => String(v), "cu-p": (v) => (100 * v).toFixed(1) + "%", "cu-c": (v) => (100 * v).toFixed(1) + "%", "cu-rho": (v) => (+v).toFixed(2), "cu-v": (v) => "$" + fmt(+v, 3) }, (v) => {
    if (v["cu-k"] > v["cu-n"]) { const el = $("#cu-k"); el.value = String(v["cu-n"]); v["cu-k"] = v["cu-n"]; const o = root.querySelector("#cu-k-v"); if (o) o.textContent = String(v["cu-n"]); }
    vals = v; draw();
  });
}
