// new-economy — take-rate calculator for Harbor: app store vs card web shop vs USDC on Base.
// τ_store = s; τ_card(a) = 0.029 + 0.30/a (cardFee in _eth.js); τ_chain(a) = g/a + f_swap + u·ρ. Illustrative inputs, dated defaults.
import * as E from "./_eth.js";
import { lineChart, barChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const F_SWAP = 0.003;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("抽成率计算器：Harbor 的一年销售，走三条渠道", "Take-rate calculator: a year of Harbor's sales through three channels")}</div>
    <div class="demo-grid">
      ${slider("ne-s", T("每年物品销售额（美元，示意）", "Item sales per year (USD, illustrative)"), 50000, 2000000, 10000, 600000)}
      ${slider("ne-a", T("平均每单金额（对数刻度）", "Average basket (log scale)"), -2, 2.3, 0.001, 1.398)}
      ${slider("ne-st", T("商店佣金 s", "Store commission s"), 0.15, 0.3, 0.01, 0.3)}
      ${slider("ne-g", T("每笔链上 Gas g（美元；2026 年 9 月 Base 约 0.001）", "Gas per payment g (USD; about 0.001 on Base, Sept 2026)"), 0.0002, 0.01, 0.0001, 0.001)}
      ${slider("ne-u", T("需要先入金的买家比例 u", "Share of buyers who must on-ramp first u"), 0, 1, 0.05, 0.6)}
      ${slider("ne-r", T("入金手续费 ρ（示意，因服务商和国家而异）", "On-ramp fee ρ (illustrative; varies by provider and country)"), 0, 0.03, 0.001, 0.01)}
    </div>
    <label class="demo-check"><input type="checkbox" class="ne-hbr" checked> ${T("物品以 HBR 定价（玩家把 USDC 换成 HBR，资金池收 0.30%）", "Items priced in HBR (players swap USDC → HBR; the pool charges 0.30%)")}</label>
    <div class="ne-stats"></div>
    <div class="ne-math"></div>
    <div class="ne-bars"></div>
    <div class="ne-chart"></div>
    <p class="demo-tip">${T("试试：把平均每单拖到 1 美分——刷卡的固定 30 美分让手续费变成付款额的 3,000%，而链上几乎只剩兑换费和入金费。再把入金比例拖到 0（玩家本来就持有 USDC），链上抽成降到约 0.3%。记住商店那 30% 里还包含了分发、退款和客服。", "Try it: drag the basket to one cent — the card's fixed 30 cents becomes 3,000% of the payment, while the chain is left with little more than the swap and ramp fees. Then set the on-ramp share to 0 (players already hold USDC) and the chain's take falls to about 0.3%. Remember that the store's 30% also buys distribution, refunds and support.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const hbr = $(".ne-hbr");
  let v = {};
  const usd = (x) => "$" + E.fmtNum(Math.round(x));
  const pct = (x) => (x >= 10 ? E.fmtNum(Math.round(x * 100)) + "%" : (100 * x).toFixed(x < 0.01 ? 3 : x < 0.1 ? 2 : 1) + "%");
  const draw = () => {
    const S = v["ne-s"], a = +(10 ** v["ne-a"]).toPrecision(3), s = v["ne-st"], g = v["ne-g"], u = v["ne-u"], rho = v["ne-r"], sw = hbr.checked ? F_SWAP : 0;
    const n = S / a;
    const tStore = s, tCard = E.cardFee(a) / a, tChain = g / a + sw + u * rho;
    const fees = { store: tStore * S, card: Math.min(tCard, 1) * S, chain: tChain * S };
    $(".ne-stats").innerHTML = stats([
      [T("每年付款笔数", "Payments per year"), E.fmtNum(Math.round(n))],
      [T("应用商店：抽成 / 费用", "App store: rate / fees"), `${pct(tStore)} · ${usd(fees.store)}`, "neg"],
      [T("网店刷卡：抽成 / 费用", "Card web shop: rate / fees"), `${pct(tCard)} · ${tCard >= 1 ? T("超过售价", "exceeds sales") : usd(fees.card)}`, tCard > 0.05 ? "neg" : ""],
      [T("Base 上的 USDC：抽成 / 费用", "USDC on Base: rate / fees"), `${pct(tChain)} · ${usd(fees.chain)}`, "pos"],
      [T("其中 Gas", "of which gas"), usd(g * n), "acc"],
    ]);
    const n4 = (x) => x.toFixed(4);
    $(".ne-math").innerHTML = mathLine(String.raw`\begin{aligned} \tau_{\text{card}}(a) &= 0.029 + \frac{0.30}{${fmt(a, 3)}} = ${pct(tCard).replace("%", "\\%").replace(/,/g, "{,}")} \\ \tau_{\text{chain}}(a) &= \frac{${g.toFixed(4)}}{${fmt(a, 3)}} + ${sw.toFixed(3)} + ${u.toFixed(2)} \times ${rho.toFixed(3)} \\ &= ${n4(tChain)} = ${pct(tChain).replace("%", "\\%")} \end{aligned}`);
    $(".ne-bars").innerHTML = barChart({
      bars: [
        { label: T("应用商店", "app store"), value: fees.store, cls: 2 },
        { label: T("网店刷卡", "card web shop"), value: Math.min(fees.card, S), cls: 4 },
        { label: T("Base 上的 USDC", "USDC on Base"), value: fees.chain, cls: 3 },
      ],
      yfmt: (y) => "$" + fmt(y, 3), xlabel: T("每年付给中间方的费用", "fees paid to intermediaries per year"), H: 200,
    });
    const xs = []; for (let l = -2; l <= 2.3001; l += 0.05) xs.push(l);
    $(".ne-chart").innerHTML = lineChart({
      series: [
        { points: xs.map((l) => [l, 100 * s]), cls: 2, label: T("应用商店", "app store") },
        { points: xs.map((l) => [l, (100 * E.cardFee(10 ** l)) / 10 ** l]), cls: 4, label: T("刷卡 2.9% + 0.30 美元", "card 2.9% + $0.30") },
        { points: xs.map((l) => [l, 100 * (g / 10 ** l + sw + u * rho)]), cls: 3, label: T("Base 上的 USDC", "USDC on Base") },
      ],
      logY: true, xmin: -2, xmax: 2.3, ymin: 0.01, ymax: 10000,
      xfmt: (l) => "$" + fmt(10 ** l, 2), yfmt: (y) => (y >= 1 ? fmt(y, 3) : String(+y.toPrecision(2))) + "%",
      xlabel: T("平均每单金额", "average basket"), ylabel: T("抽成率", "take rate"),
      markers: [{ x: -2, label: T("1 美分 API 调用", "1-cent API call") }, { x: Math.log10(25), label: T("萨姆的通行证", "Sam's pass") }],
      points: [{ x: v["ne-a"], y: 100 * Math.max(tChain, 1e-6), cls: 3 }, { x: v["ne-a"], y: 100 * tCard, cls: 4 }],
    });
  };
  bindSliders(root, {
    "ne-s": (x) => usd(x), "ne-a": (x) => "$" + String(+(10 ** x).toPrecision(3)), "ne-st": (x) => Math.round(100 * x) + "%",
    "ne-g": (x) => "$" + (+x).toFixed(4), "ne-u": (x) => Math.round(100 * x) + "%", "ne-r": (x) => (100 * x).toFixed(1) + "%",
  }, (x) => { v = x; draw(); });
  hbr.addEventListener("change", draw);
}
