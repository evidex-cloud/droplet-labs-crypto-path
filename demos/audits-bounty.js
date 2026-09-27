// audits-bounty — how big must a bug bounty be to beat exploiting? B ≥ (1 − π) λ V: value at risk V, the share an attacker
// can actually extract and keep λ, and the chance they are caught, frozen or forced to return funds π. Illustrative inputs;
// preset = Harbor's HBR/USDC launch pool (100,000 USDC + 5,000,000 HBR at $0.02 = $200,000).
import { stats, slider, bindSliders, mathLine, meters } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const usd = (x) => "$" + Math.round(x).toLocaleString("en-US");
  // log sliders land between round numbers; keep two significant digits so the default reads $200,000, not $199,526
  const nice = (x) => { const f = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / f) * f; };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("赏金要多大，才能胜过盗窃？", "How big must a bounty be to beat theft?")}</div>
    <p class="demo-meta">${T("默认值：Harbor 的 HBR/USDC 启动池，100,000 USDC + 5,000,000 HBR × 0.02 美元 = 200,000 美元。λ 和 π 为示意值。", "Default: Harbor's HBR/USDC launch pool, 100,000 USDC + 5,000,000 HBR × $0.02 = $200,000. λ and π are illustrative.")}</p>
    <div class="demo-grid">
      ${slider("ab-v", T("面临风险的价值 V（对数刻度）", "Value at risk V (log scale)"), 4, 8, 0.01, Math.log10(200000))}
      ${slider("ab-l", T("攻击者能留住的比例 λ", "Share an attacker keeps, λ"), 0.05, 1, 0.05, 0.5)}
      ${slider("ab-p", T("被抓、被冻结或退还的概率 π", "Chance caught, frozen or returned, π"), 0, 0.9, 0.05, 0.3)}
      ${slider("ab-b", T("你目前的赏金上限（对数刻度）", "Your current bounty cap (log scale)"), 3, 7, 0.01, 4)}
    </div>
    <div class="ab-stats"></div>
    <div class="ab-math"></div>
    <div class="ab-meters"></div>
    <p class="demo-tip">${T("试试：默认情况下，1 万美元的上限远低于 7 万美元的门槛。把 π 调高（快速冻结、可追踪的资产）或 λ 调低（限额、暂停），门槛就会下降——赏金和其他防线是一起起作用的。", "Try it: by default a $10,000 cap is far below the $70,000 threshold. Raise π (fast freezes, traceable assets) or lower λ (rate limits, a pause) and the threshold drops — the bounty works together with the other defenses.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  bindSliders(root, {
    "ab-v": (x) => usd(nice(10 ** x)), "ab-l": (x) => (+x).toFixed(2), "ab-p": (x) => (+x).toFixed(2), "ab-b": (x) => usd(nice(10 ** x)),
  }, (v) => {
    const V = nice(10 ** v["ab-v"]), lam = v["ab-l"], pi = v["ab-p"], B0 = nice(10 ** v["ab-b"]);
    const need = (1 - pi) * lam * V, ok = B0 >= need;
    $(".ab-stats").innerHTML = stats([
      [T("攻击的期望收益", "Expected payoff of exploiting"), usd(need), "acc"],
      [T("你的赏金上限", "Your bounty cap"), usd(B0), ok ? "pos" : "neg"],
      [T("判断", "Verdict"), ok ? T("赏金有竞争力", "bounty competes") : T(`还差 ${usd(need - B0)}`, `short by ${usd(need - B0)}`), ok ? "pos" : "neg"],
    ]);
    const texUsd = (x) => String.raw`\$${Math.round(x).toLocaleString("en-US").replace(/,/g, "{,}")}`;
    $(".ab-math").innerHTML = mathLine(String.raw`B \ge (1 - \pi)\,\lambda\,V = (1 - ${pi.toFixed(2)}) \times ${lam.toFixed(2)} \times ${texUsd(V)} = ${texUsd(need)}`);
    const top = Math.max(need, B0) * 1.1;
    $(".ab-meters").innerHTML = meters([
      [T("攻击的期望收益", "Exploit payoff"), need, top, 2, usd(need)],
      [T("赏金上限", "Bounty cap"), B0, top, ok ? 3 : 4, usd(B0)],
    ]);
  });
}
