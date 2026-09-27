// airdrops-sybil — is Mallory's airdrop farm profitable? Π = n·(r·(1 − d) − c), from sybilFarmProfit in _defi.js.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("女巫农场算账：马洛里刷 400 个号值不值？", "Sybil farm economics: is Mallory's 400-account farm worth it?")}</div>
    <div class="demo-grid">
      ${slider("sy-n", T("假账号数量 n", "Fake accounts n"), 10, 2000, 10, 400)}
      ${slider("sy-c", T("每个号的成本 c（Gas + 机器人时间，美元）", "Cost per account c (gas + bot time, USD)"), 0, 50, 0.5, 8)}
      ${slider("sy-r", T("每个号能领的 HBR", "HBR per account"), 500, 5000, 100, 2000)}
      ${slider("sy-d", T("被识别并剔除的概率 d", "Detection rate d"), 0, 1, 0.01, 0.6)}
    </div>
    <label class="demo-check"><input type="checkbox" class="sy-pass"> ${T("资格要求：持有一张 25 USDC 的抢先体验通行证", "Eligibility requires a 25 USDC early-access pass")}</label>
    <div class="sy-stats"></div>
    <div class="sy-math"></div>
    <div class="sy-chart"></div>
    <p class="demo-tip">${T("试试：勾上“需要通行证”——每个假号多花 25 美元，盈亏平衡的识别率从 80% 掉到 17.5%。让作弊变贵，往往比把识别做到完美更有效。HBR 按示意价 0.02 美元计。", "Try it: tick the pass requirement — each fake account now costs $25 more and the break-even detection rate drops from 80% to 17.5%. Making cheating expensive often beats perfect detection. HBR is valued at the illustrative $0.02.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const pass = $(".sy-pass");
  let vals = {};
  const draw = () => {
    const n = vals["sy-n"], c = vals["sy-c"] + (pass.checked ? 25 : 0), hbr = vals["sy-r"], d = vals["sy-d"], r = hbr * 0.02;
    const f = D.sybilFarmProfit({ accounts: n, costPerAccount: c, rewardPerAccount: r, detectionRate: d });
    const captured = (n * hbr * (1 - d)) / 10_000_000;
    $(".sy-stats").innerHTML = stats([
      [T("预期收入", "Expected revenue"), "$" + fmt(f.revenue, 4)],
      [T("成本", "Cost"), "$" + fmt(f.cost, 4)],
      [T("利润 Π", "Profit Π"), (f.profit < 0 ? "−$" : "$") + fmt(Math.abs(f.profit), 4), f.profit > 0 ? "neg" : "pos"],
      [T("盈亏平衡识别率 d*", "Break-even detection d*"), f.breakEvenDetectionRate > 0 ? `${(100 * f.breakEvenDetectionRate).toFixed(1)}%` : T("任何识别率都亏", "loses at any rate"), "acc"],
      [T("被农场拿走的空投份额", "Share of the airdrop captured"), `${(100 * captured).toFixed(2)}%`],
    ]);
    $(".sy-math").innerHTML = mathLine(String.raw`\begin{aligned} \Pi &= n\,\big(r(1-d) - c\big) \\ &= ${n} \times \big(${fx(r, 3)} \times ${(1 - d).toFixed(2)} - ${fx(c, 3)}\big) = ${f.profit < 0 ? "-" : ""}\$${fx(Math.abs(f.profit), 4)} \end{aligned}`);
    const pts = []; for (let x = 0; x <= 1.0001; x += 0.02) pts.push([x * 100, n * (r * (1 - x) - c)]);
    $(".sy-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 2, label: T("农场利润 vs 识别率", "farm profit vs detection rate") }],
      xmin: 0, xmax: 100, hlines: [{ y: 0, label: T("盈亏平衡", "break-even") }], points: [{ x: d * 100, y: f.profit, cls: 0 }],
      xlabel: T("识别率 d（%）", "detection rate d (%)"), ylabel: "USD", yfmt: (y) => (y < 0 ? "−$" : "$") + fmt(Math.abs(y), 3),
    });
  };
  bindSliders(root, { "sy-n": (v) => `${v}`, "sy-c": (v) => "$" + (+v).toFixed(1), "sy-r": (v) => `${fmt(v, 4)} ($${(v * 0.02).toFixed(0)})`, "sy-d": (v) => `${Math.round(v * 100)}%` }, (v) => { vals = v; draw(); });
  pass.addEventListener("change", draw);
}
