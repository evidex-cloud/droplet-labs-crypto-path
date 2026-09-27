// token-types-velocity — the equation of exchange M·V = P·Q for HBR: how much token value does in-game spending really need?
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";
import { fmtUsd } from "./_defi.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const fx = (v, d) => fmt(v, d).replace(/([TBMk])$/, "\\text{$1}"); // upright unit suffix inside math
  const FDV = 2_000_000, MC0 = 400_000; // HBR at the illustrative $0.02: FDV and market cap at TGE (api-defi standard numbers)
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("流通速度：玩家花的钱，需要多少代币市值来承载？", "Velocity: how much token value does players' spending actually need?")}</div>
    <div class="demo-grid">
      ${slider("ttv-pq", T("每年用 HBR 支付的消费 PQ（美元）", "Yearly spending paid in HBR, PQ (USD)"), 50000, 5000000, 50000, 600000)}
      ${slider("ttv-h", T("一枚 HBR 平均被持有多少天 h", "Average days an HBR is held, h"), 0.5, 180, 0.5, 7)}
    </div>
    <div class="ttv-stats"></div>
    <div class="ttv-math"></div>
    <div class="ttv-chart"></div>
    <p class="demo-tip">${T("试试：把持有天数拖到 1 天（玩家结账时才买、店家立刻卖掉），再拖到 180 天。需要的市值和持有时间成正比——只用来“过手”的代币，交易需求撑起的价值非常小。", "Try it: drag the holding time to 1 day (players buy at checkout and the shop sells at once), then to 180 days. The value needed is proportional to holding time — a token that only passes through hands gets very little value from transactions.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "ttv-pq": (v) => fmtUsd(v, 0), "ttv-h": (v) => `${v} ${T("天", "days")}` }, (v) => {
    const PQ = v["ttv-pq"], h = v["ttv-h"], V = 365 / h, M = PQ / V;
    $(".ttv-stats").innerHTML = stats([
      [T("流通速度 V", "Velocity V"), `${fmt(V, 3)} ${T("次/年", "per year")}`],
      [T("需要的代币市值 M", "Token value needed, M"), fmtUsd(M, 0), "acc"],
      [T("占 FDV（200 万美元）", "Share of FDV ($2M)"), `${(100 * M / FDV).toFixed(2)}%`, M / FDV < 0.05 ? "neg" : ""],
      [T("占 TGE 流通市值（40 万美元）", "Share of TGE market cap ($400k)"), `${(100 * M / MC0).toFixed(1)}%`],
    ]);
    $(".ttv-math").innerHTML = mathLine(String.raw`M = \frac{PQ}{V} = \frac{PQ \cdot h}{365} = \frac{\$${fx(PQ, 3)} \times ${h}}{365} \approx \$${fx(M, 3)}`);
    const pts = []; for (let d = 0.5; d <= 180; d += 0.5) pts.push([d, (PQ * d) / 365]);
    $(".ttv-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, label: T("需要的代币市值 M", "token value needed, M"), area: true }],
      xmin: 0, xmax: 180, ymin: 0, ymax: Math.max(FDV * 1.08, (PQ * 180) / 365 * 1.05),
      hlines: [{ y: FDV, label: T("FDV 200 万美元", "FDV $2M") }, { y: MC0, label: T("TGE 流通市值 40 万美元", "TGE market cap $400k") }],
      points: [{ x: h, y: M, cls: 2, label: fmtUsd(M, 0) }],
      xlabel: T("平均持有天数 h", "average holding time h (days)"), ylabel: "USD", yfmt: (y) => "$" + fmt(y, 3),
    });
  });
}
