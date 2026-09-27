// token-features-fot — why fee-on-transfer tokens break DeFi accounting. A vault takes n deposits of a tokens each of a token that
// keeps a fraction t of every transfer. Naive accounting credits the transferFrom argument; safe accounting credits the balance
// difference. Pure arithmetic (integer base units, 18 decimals), no network.
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "naive", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("转账税代币 vs 金库记账", "A fee-on-transfer token vs a vault's books")}</div>
    <div class="demo-grid">
      ${slider("tff-t", T("转账税 t", "Transfer fee t"), 0, 10, 0.5, 5)}
      ${slider("tff-n", T("存款笔数 n", "Deposits n"), 1, 200, 1, 100)}
      ${slider("tff-a", T("每笔存入 a（代币）", "Each deposit a (tokens)"), 100, 5000, 100, 1000)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("金库怎样记账", "How the vault credits deposits")}</span>
      ${seg("tff-m", [["naive", T("按参数 value 记", "credit the value argument")], ["safe", T("按余额差记", "credit the balance difference")]], mode)}</div>
    <div class="tff-stats"></div>
    <div class="tff-math"></div>
    <div class="tff-chart"></div>
    <p class="demo-tip">${T("试试：t = 5%、n = 100、a = 1,000 时，金库记了 100,000，手里只有 95,000——最后提款的人拿不到钱。切到“按余额差记”，缺口消失：每个人被记 950，账和余额永远一致。", "Try it: with t = 5%, n = 100 and a = 1,000 the vault has credited 100,000 but holds 95,000 — the last people to withdraw are left short. Switch to “credit the balance difference” and the gap disappears: each depositor is credited 950 and the books always match the balance.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const t = vals["tff-t"] / 100, n = vals["tff-n"], a = vals["tff-a"];
    const r = a * (1 - t);
    const held = n * r, credited = mode === "naive" ? n * a : n * r, gap = credited - held;
    const stuck = gap > 0 ? Math.ceil(gap / (mode === "naive" ? a : r)) : 0;
    $(".tff-stats").innerHTML = stats([
      [T("每笔实际到账 r", "Received per deposit r"), fmt(r, 6)],
      [T("金库记下的总额", "Total credited"), fmt(credited, 6), "acc"],
      [T("金库实际持有", "Actually held"), fmt(held, 6)],
      [T("缺口", "Shortfall"), fmt(gap, 6), gap > 0 ? "neg" : "pos"],
      [T("取不全的存款人", "Depositors left short"), String(stuck), stuck ? "neg" : "pos"],
    ]);
    const tx = (x) => (Math.round(x * 1e6) / 1e6).toLocaleString("en-US", { maximumFractionDigits: 6 }).replace(/,/g, "{,}");
    const ts = t.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
    $(".tff-math").innerHTML = mathLine(String.raw`r = a(1-t) = ${tx(a)} \times (1 - ${ts}) = ${tx(r)}, \quad \text{gap} = ${mode === "naive" ? String.raw`n\,a\,t = ${n} \times ${tx(a)} \times ${ts}` : "0"} = ${tx(gap)}`);
    const pts = (f) => Array.from({ length: n + 1 }, (_, i) => [i, f(i)]);
    $(".tff-chart").innerHTML = lineChart({
      series: [
        { points: pts((i) => (mode === "naive" ? i * a : i * r)), cls: 2, label: T("金库记下的", "credited"), dashed: mode === "safe" },
        { points: pts((i) => i * r), cls: 0, label: T("实际持有", "held"), area: true },
      ],
      xmin: 0, xmax: n, ymin: 0, xlabel: T("存款笔数", "deposits"), ylabel: T("代币", "tokens"), yfmt: (v) => fmt(v, 3),
    });
  };
  bindSliders(root, { "tff-t": (v) => (+v).toFixed(1) + "%", "tff-n": (v) => String(v), "tff-a": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "tff-m", (v) => { mode = v; draw(); });
}
