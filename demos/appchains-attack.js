// appchains-attack — what it costs to attack a chain secured by its own token vs one that borrows Ethereum's stake.
// Uses _defi.costToAttack (stake needed = fraction × total stake; USD = stake × price). Illustrative prices.
import * as D from "./_defi.js";
import { slider, bindSliders, seg, onSeg, stats, mathLine, barChart, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let frac = "1/3";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("攻击一条应用链要花多少钱？", "What does it cost to attack an app-chain?")}</div>
    <div class="demo-grid">
      ${slider("aat-s", T("HBR 被质押的比例", "Share of HBR supply staked"), 5, 80, 5, 30)}
      ${slider("aat-p", T("HBR 价格（美元，示意）", "HBR price (USD, illustrative)"), -3, 0, 0.05, Math.log10(0.02))}
      ${slider("aat-v", T("链上要保护的价值（美元）", "Value the chain must protect (USD)"), 4, 9, 0.1, Math.log10(3e6))}
    </div>
    <div class="demo-row"><span class="demo-label">${T("攻击目标", "Attack goal")}</span>${seg("aat-f", [["1/3", T("超过 1/3：让链停摆", "> 1/3: halt the chain")], ["2/3", T("超过 2/3：确认任何东西", "> 2/3: finalize anything")]], frac)}</div>
    <div class="aat-stats"></div>
    <div class="aat-math"></div>
    <div class="aat-chart"></div>
    <p class="demo-meta">${T("假设：HBR 总量 1 亿枚；以太坊质押 4,340 万 ETH（2026-09-27），ETH 2,700 美元（示意价格）。真实攻击者往往去贿赂或攻破验证者，而不是在市场上买币——那通常更便宜。", "Assumptions: 100M HBR total; Ethereum has 43.4M ETH staked (2026-09-27), ETH at $2,700 (illustrative). Real attackers often bribe or compromise validators instead of buying tokens — usually cheaper.")}</p>
    <p class="demo-tip">${T("试试：把要保护的价值拉到几百万美元以上。一条靠自家小代币保护的链，攻击成本可能比链上的钱还少；借用以太坊质押的 Rollup 没有这个问题，但要接受 L2 自己的信任假设。", "Try it: push the protected value into the millions. A chain secured by its own small token can cost less to attack than the money it holds; a rollup that borrows Ethereum's stake avoids this, but carries its own L2 trust assumptions.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const draw = () => {
    const f = frac === "1/3" ? 1 / 3 : 2 / 3, staked = (vals["aat-s"] / 100) * 100e6, price = 10 ** vals["aat-p"], value = Number((10 ** vals["aat-v"]).toPrecision(2));
    const app = D.costToAttack({ totalStake: staked, fraction: f, price }), eth = D.costToAttack({ totalStake: 43.4e6, fraction: f, price: 2700 });
    const safe = app.usd > value;
    $(".aat-stats").innerHTML = stats([
      [T("质押的 HBR", "HBR staked"), fmt(staked), ""],
      [T("攻击 Harbor 链", "Attack Harbor Chain"), "$" + fmt(app.usd), safe ? "" : "neg"],
      [T("攻击以太坊", "Attack Ethereum"), "$" + fmt(eth.usd), "pos"],
      [T("攻击成本 ÷ 被保护价值", "Attack cost ÷ value at stake"), (app.usd / value).toFixed(2) + "×", safe ? "pos" : "neg"],
    ]);
    const fr = frac === "1/3" ? String.raw`\tfrac{1}{3}` : String.raw`\tfrac{2}{3}`;
    $(".aat-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{${T("成本", "cost")}}_{\text{Harbor}} &= ${fr} \times \text{${fmt(staked)}} \times \$${fmt(price)} = \$\text{${fmt(app.usd)}} \\ \text{${T("成本", "cost")}}_{\text{Ethereum}} &= ${fr} \times 43.4\text{M} \times \$2{,}700 = \$\text{${fmt(eth.usd)}} \end{aligned}`);
    $(".aat-chart").innerHTML = barChart({
      bars: [
        { label: T("攻击 Harbor 链", "attack Harbor Chain"), value: Math.log10(Math.max(app.usd, 100)), cls: safe ? 1 : 2 },
        { label: T("链上被保护的价值", "value at stake"), value: Math.log10(value), cls: 4 },
        { label: T("攻击以太坊", "attack Ethereum"), value: Math.log10(eth.usd), cls: 3 },
      ],
      ymin: 2, ymax: 12, yfmt: (x) => "$" + fmt(10 ** x),
      xlabel: T("对数刻度", "log scale"),
    });
  };
  bindSliders(root, { "aat-s": (v) => v + "%", "aat-p": (v) => "$" + fmt(10 ** v), "aat-v": (v) => "$" + fmt(Number((10 ** v).toPrecision(2))) }, (v) => { vals = v; draw(); });
  onSeg(root, "aat-f", (v) => { frac = v; draw(); });
}
