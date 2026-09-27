// bridges — bridge risk lab. Three verifier designs: a t-of-n committee (with an optional correlated operator holding m keys),
// a LayerZero-style DVN stack (all X required + k of Y optional), and a light-client/ZK design whose residual risk is a code
// bug. Probabilities use the binomial model with an illustrative per-key compromise rate; value at risk uses a token-bucket
// rate limit. Presets echo real incidents (Ronin, Harmony, Wormhole, KelpDAO) and Harbor's plan. Teaching model, no network.
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, texNum } from "./_viz.js";

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const tail = (n, t, c) => { if (t <= 0) return 1; if (t > n) return 0; let s = 0; for (let i = t; i <= n; i++) s += choose(n, i) * c ** i * (1 - c) ** (n - i); return Math.min(1, s); };
const PRESETS = {
  ronin: { design: "committee", n: 9, t: 5, m: 5, c: 5, tvl: Math.log10(624), cap: 100, refill: 0 },
  harmony: { design: "committee", n: 5, t: 2, m: 1, c: 5, tvl: 2, cap: 100, refill: 0 },
  wormhole: { design: "committee", n: 19, t: 13, m: 1, c: 5, tvl: Math.log10(326), cap: 100, refill: 0 },
  kelp: { design: "dvn", X: 1, Y: 0, k: 0, c: 5, tvl: Math.log10(290), cap: 100, refill: 0 },
  harbor: { design: "dvn", X: 2, Y: 3, k: 2, c: 5, tvl: -1, cap: 20, refill: 5 },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let design = "committee", preset = "ronin", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("跨链桥风险实验室（教学模型，示意参数）", "Bridge risk lab (teaching model, illustrative parameters)")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("br-pre", [["ronin", "Ronin 2022"], ["harmony", "Harmony 2022"], ["wormhole", T("Wormhole 守护者", "Wormhole guardians")], ["kelp", "KelpDAO 2026"], ["harbor", T("Harbor 方案", "Harbor plan")]], preset)}</div>
    <div class="demo-row"><span class="demo-label">${T("验证方式", "Verifier design")}</span>
      ${seg("br-design", [["committee", T("t-of-n 委员会", "t-of-n committee")], ["dvn", T("DVN 组合（X 必选 + Y 选 k）", "DVN stack (X required + k of Y)")], ["light", T("轻客户端 / ZK", "light client / ZK")]], design)}</div>
    <div class="demo-grid br-g-committee">
      ${slider("br-n", T("签名者 n", "Signers n"), 1, 25, 1, 9)}
      ${slider("br-t", T("门限 t", "Threshold t"), 1, 25, 1, 5)}
      ${slider("br-m", T("最大运营方持有的密钥数 m", "Keys held by the largest operator m"), 1, 25, 1, 5)}
    </div>
    <div class="demo-grid-3 br-g-dvn">
      ${slider("br-X", T("必选 DVN 数 X", "Required DVNs X"), 1, 5, 1, 1)}
      ${slider("br-Y", T("可选 DVN 数 Y", "Optional DVNs Y"), 0, 7, 1, 0)}
      ${slider("br-k", T("可选门限 k", "Optional threshold k"), 0, 7, 1, 0)}
    </div>
    <div class="demo-grid br-g-light">
      ${slider("br-bug", T("验证代码出严重漏洞的年概率（%）", "Chance of a critical verifier bug per year (%)"), 0.1, 20, 0.1, 2)}
    </div>
    <div class="demo-grid">
      ${slider("br-c", T("单把密钥一年内被攻破的概率（%）", "Chance one key is compromised per year (%)"), 0.5, 30, 0.5, 5)}
      ${slider("br-tvl", T("桥里锁着的价值（对数刻度）", "Value locked in the bridge (log scale)"), -1, 3, 0.05, Math.log10(624))}
      ${slider("br-cap", T("限速桶容量（占锁仓 %，100 = 不限速）", "Rate-limit bucket (% of locked value, 100 = none)"), 1, 100, 1, 100)}
      ${slider("br-refill", T("每小时补充（占锁仓 %）", "Refill per hour (% of locked value)"), 0, 50, 1, 0)}
      ${slider("br-T", T("发现并暂停所需小时数", "Hours to notice and pause"), 1, 72, 1, 4)}
    </div>
    <div class="br-stats"></div>
    <div class="br-math"></div>
    <div class="br-chart"></div>
    <p class="demo-tip">${T("试试：Ronin 预设下把 m 从 5 调到 1——同样的 5-of-9，风险差了上千倍。再看 KelpDAO：一个必选 DVN、零个可选，风险就是一把钥匙的风险。最后在 Harbor 方案里拉动限速：即使验证被攻破，损失也被“桶容量 + 补充 × 小时数”封顶。", "Try it: in the Ronin preset move m from 5 to 1 — the same 5-of-9 differs by a factor of about a thousand. Then look at KelpDAO: one required DVN and no optional ones makes the risk that of a single key. Finally, move the rate limit in the Harbor plan: even if verification fails, the loss is capped by bucket + refill × hours.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const usd = (m) => (m >= 1 ? "$" + m.toFixed(m >= 100 ? 0 : 1) + "M" : m >= 0.001 ? "$" + Math.round(m * 1000) + "k" : "$" + (m * 1e6).toFixed(m * 1e6 < 10 ? 2 : 0));
  const show = () => {
    $(".br-g-committee").style.display = design === "committee" ? "" : "none";
    $(".br-g-dvn").style.display = design === "dvn" ? "" : "none";
    $(".br-g-light").style.display = design === "light" ? "" : "none";
  };
  const probs = (v) => {
    const c = v["br-c"] / 100;
    if (design === "committee") {
      const n = v["br-n"], t = Math.min(v["br-t"], n), m = Math.min(v["br-m"], n);
      const ind = tail(n, t, c);
      const corr = m >= t ? c + (1 - c) * tail(n - m, t, c) : c * tail(n - m, t - m, c) + (1 - c) * tail(n - m, t, c);
      return { ind, corr: Math.max(corr, ind), n, t, m, orgs: m >= t ? 1 : 1 + (t - m), keys: t };
    }
    if (design === "dvn") {
      const X = v["br-X"], Y = v["br-Y"], k = Math.min(v["br-k"], Y);
      const p = c ** X * tail(Y, k, c);
      return { ind: p, corr: p, X, Y, k, orgs: X + k, keys: X + k };
    }
    const b = v["br-bug"] / 100;
    return { ind: b, corr: b, orgs: 0, keys: 0 };
  };
  const draw = () => {
    show();
    const v = vals, P = probs(v);
    const tvl = 10 ** v["br-tvl"];
    const limited = v["br-cap"] < 100;
    const varT = limited ? Math.min(tvl, tvl * (v["br-cap"] / 100 + (v["br-refill"] / 100) * v["br-T"])) : tvl;
    $(".br-stats").innerHTML = stats([
      [T("伪造概率/年（独立）", "Forgery chance/yr (independent)"), (P.ind * 100).toPrecision(2) + "%", P.ind > 0.01 ? "neg" : "pos"],
      [T("伪造概率/年（考虑关联）", "Forgery chance/yr (correlated)"), (P.corr * 100).toPrecision(2) + "%", P.corr > 0.01 ? "neg" : "pos"],
      [T("攻击者要攻破的独立组织", "Independent orgs to breach"), design === "light" ? T("0（一个漏洞）", "0 (one bug)") : String(P.orgs), P.orgs <= 1 ? "neg" : ""],
      [T("锁仓价值", "Value locked"), usd(tvl)],
      [T("一次失守的最大损失", "Max loss per failure"), usd(varT), limited ? "pos" : "neg"],
      [T("年化期望损失", "Expected loss per year"), usd(P.corr * varT), "acc"],
    ]);
    let formula, formula2 = "";
    if (design === "committee") { formula = String.raw`\Pr[\text{${T("伪造", "forge")}}] = \sum_{i=${P.t}}^{${P.n}} \binom{${P.n}}{i} c^{i}(1-c)^{${P.n}-i} = ${texNum(P.ind, 3)}`; formula2 = String.raw`\text{${T("考虑关联", "correlated")} (m = ${P.m})}:\ ${texNum(P.corr, 3)}`; }
    else if (design === "dvn") formula = String.raw`\Pr[\text{${T("伪造", "forge")}}] = c^{${P.X}} \times \Pr[\ge ${P.k}\ \text{${T("个，共", "of")}}\ ${P.Y}] = ${texNum(P.ind, 3)}`;
    else formula = String.raw`\Pr[\text{${T("伪造", "forge")}}] \approx \Pr[\text{${T("验证代码漏洞", "verifier bug")}}] = ${texNum(P.ind, 3)}`;
    const varTex = limited ? String.raw`\text{VaR} = \min\big(V,\ C + rT\big) = \$\text{${usd(varT).slice(1)}}` : String.raw`\text{VaR} = V = \$\text{${usd(varT).slice(1)}}\ \text{(${T("不限速", "no rate limit")})}`;
    $(".br-math").innerHTML = mathLine(formula) + (formula2 ? mathLine(formula2) : "") + mathLine(varTex);
    if (design === "committee") {
      const n = P.n, xs = Array.from({ length: n }, (_, i) => i + 1), c = v["br-c"] / 100, m = P.m;
      const corrAt = (t) => Math.max(tail(n, t, c), m >= t ? c + (1 - c) * tail(n - m, t, c) : c * tail(n - m, t - m, c) + (1 - c) * tail(n - m, t, c));
      $(".br-chart").innerHTML = lineChart({
        series: [
          { points: xs.map((t) => [t, Math.log10(Math.max(tail(n, t, c), 1e-15))]), cls: 3, dots: true, label: T("密钥相互独立", "independent keys") },
          { points: xs.map((t) => [t, Math.log10(Math.max(corrAt(t), 1e-15))]), cls: 2, dots: true, label: T(`一家运营方持有 ${m} 把`, `one operator holds ${m} keys`) },
        ],
        xmin: 1, xmax: Math.max(n, 2), ymin: -15, ymax: 0,
        markers: [{ x: P.t, label: "t" }], xlabel: T(`门限 t（共 ${n} 个签名者）`, `threshold t (of ${n} signers)`), ylabel: T("伪造概率/年", "forgery chance / yr"),
        yfmt: (y) => (y >= 0 ? "100%" : "1e" + Math.round(y)),
      });
    } else $(".br-chart").innerHTML = "";
  };
  const applyPreset = (p) => {
    const s = PRESETS[p]; design = s.design;
    root.querySelectorAll('[data-seg="br-design"] button').forEach((b) => b.classList.toggle("on", b.dataset.v === design));
    const map = { n: "br-n", t: "br-t", m: "br-m", X: "br-X", Y: "br-Y", k: "br-k", c: "br-c", tvl: "br-tvl", cap: "br-cap", refill: "br-refill" };
    for (const [k, id] of Object.entries(map)) if (s[k] != null) { const el = $("#" + id); if (el) el.value = s[k]; }
    rerun();
  };
  const rerun = bindSliders(root, {
    "br-n": (v) => String(v), "br-t": (v) => String(v), "br-m": (v) => String(v), "br-X": (v) => String(v), "br-Y": (v) => String(v), "br-k": (v) => String(v),
    "br-bug": (v) => (+v).toFixed(1) + "%", "br-c": (v) => (+v).toFixed(1) + "%", "br-tvl": (v) => usd(10 ** v), "br-cap": (v) => (+v >= 100 ? T("不限", "none") : v + "%"),
    "br-refill": (v) => v + "%", "br-T": (v) => v + " h",
  }, (v) => { vals = v; draw(); });
  onSeg(root, "br-pre", (p) => { preset = p; applyPreset(p); });
  onSeg(root, "br-design", (d) => { design = d; draw(); });
}
