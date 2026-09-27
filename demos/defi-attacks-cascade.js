// defi-attacks-cascade — a liquidation-cascade simulator. 400 ETH-backed USDC loans (plus Harbor's treasury loan, 10 ETH / 15,000 USDC
// loan), an on-chain constant-product market for ETH, and an initial price shock. Each round, loans with HF < 1 are liquidated
// (close factor 50%, or 100% below HF 0.95; bonus 5%) and the seized ETH is sold into the market. Simulated positions.
import * as D from "./_defi.js";
import { lineChart, barChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const P0 = 2_700, LT = 0.825, BONUS = 0.05, N_POS = 400;
const DAO_LIQ = D.liquidationPrice({ collateralAmount: 10, liqThreshold: LT, debtUSD: 15_000 }); // $1,818.18
const texN = (v, d = 0) => D.fmtNum(v, d).replace(/,/g, "{,}");

function simulate({ shock, depth, meanHF }) {
  const r = D.rng(7), pos = [];
  for (let i = 0; i < N_POS; i++) {
    const c = 1 + 19 * r();
    const hf = 1.02 + (meanHF - 1.02) * (-Math.log(1 - r()) - Math.log(1 - r())) / 2; // mean ≈ meanHF, few loans right at 1
    pos.push({ c, d: (c * P0 * LT) / hf });
  }
  pos.push({ c: 10, d: 15_000, dao: true });
  const k = depth * depth * P0;              // x·y with y = x·P0
  let x = Math.sqrt(k / (P0 * (1 - shock)));  // an outside seller pushes the price down by `shock`
  let P = k / (x * x);
  const path = [[0, P0], [1, P]], waves = [];
  let repaid = 0, daoRound = null, first = null;
  for (let round = 1; round <= 40; round++) {
    let S = 0;
    for (const p of pos) {
      if (p.d <= 1e-9 || p.c <= 1e-12) continue;
      const hf = (p.c * P * LT) / p.d;
      if (hf >= 1) continue;
      let repay = p.d * (hf < 0.95 ? 1 : 0.5), seize = (repay * (1 + BONUS)) / P;
      if (seize > p.c) { seize = p.c; repay = (seize * P) / (1 + BONUS); }
      p.c -= seize; p.d -= repay; S += seize; repaid += repay;
      if (p.dao && daoRound == null) daoRound = round;
    }
    if (S < 1e-9) break;
    if (!first) first = { x, S, before: P };
    x += S; P = k / (x * x);
    path.push([round + 1, P]); waves.push(S);
  }
  const badDebt = pos.filter((p) => p.c <= 1e-9 && p.d > 1e-6).reduce((s, p) => s + p.d, 0);
  return { path, waves, final: P, repaid, daoRound, badDebt, first, sold: waves.reduce((a, b) => a + b, 0) };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("连锁清算模拟器：一次冲击，几轮强制卖出", "Liquidation cascade: one shock, several waves of forced selling")}</div>
    <div class="demo-grid">
      ${slider("dc-s", T("初始冲击（%）", "Initial shock (%)"), 0, 30, 1, 10)}
      ${slider("dc-d", T("链上市场深度（池中 ETH）", "On-chain market depth (ETH in the pool)"), 2000, 40000, 1000, 10000)}
      ${slider("dc-h", T("借款人的平均健康因子", "Borrowers' average health factor"), 1.15, 2.5, 0.05, 1.5)}
    </div>
    <div class="dc-stats"></div>
    <div class="dc-math"></div>
    <div class="dc-chart"></div>
    <div class="dc-bars"></div>
    <p class="demo-tip">${T("试试：保持 10% 的冲击，把深度从 10,000 ETH 降到 5,000，或把平均健康因子从 1.5 降到 1.3——总跌幅会突然从十几个百分点跳到一半以上。这就是临界点：拥挤的杠杆加上薄市场。400 笔贷款是模拟的（固定随机种子）。", "Try it: keep the 10% shock and drop the depth from 10,000 to 5,000 ETH, or the average health factor from 1.5 to 1.3 — the total fall jumps from the teens to more than half. That is a tipping point: crowded leverage plus a thin market. The 400 loans are simulated (fixed random seed).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const shock = vals["dc-s"] / 100, depth = vals["dc-d"], meanHF = vals["dc-h"];
    const o = simulate({ shock, depth, meanHF });
    const drop = 1 - o.final / P0;
    $(".dc-stats").innerHTML = stats([
      [T("最终价格", "Final price"), D.fmtUsd(o.final, 0), drop > shock + 0.005 ? "neg" : ""],
      [T("总跌幅 / 初始冲击", "Total fall / initial shock"), `${(drop * 100).toFixed(1)}% / ${(shock * 100).toFixed(0)}%`, "acc"],
      [T("清算波数", "Waves"), String(o.waves.length)],
      [T("被卖出的 ETH", "ETH sold by liquidators"), D.fmtNum(o.sold, 0)],
      [T("偿还的债务", "Debt repaid"), D.fmtUsd(o.repaid, 0)],
      [T("坏账", "Bad debt"), D.fmtUsd(o.badDebt, 0), o.badDebt > 0 ? "neg" : "pos"],
      [T("Harbor 金库的贷款", "Harbor treasury's loan"), o.daoRound ? T(`第 ${o.daoRound} 波被清算`, `liquidated in wave ${o.daoRound}`) : T("安全", "safe"), o.daoRound ? "neg" : "pos"],
    ]);
    $(".dc-math").innerHTML = o.first
      ? mathLine(String.raw`\text{${T("第 1 波", "wave 1")}: } \frac{P'}{P} = \left(\frac{${texN(o.first.x, 0)}}{${texN(o.first.x, 0)} + ${texN(o.first.S, 1)}}\right)^2 = ${((o.first.x / (o.first.x + o.first.S)) ** 2).toFixed(4)}`)
      : `<p class="demo-meta">${T("没有贷款跌破健康因子 1：冲击被吸收，没有连锁反应。", "No loan fell below a health factor of 1: the shock is absorbed, no cascade.")}</p>`;
    $(".dc-chart").innerHTML = lineChart({
      series: [{ points: o.path, cls: 2, label: T("ETH 价格", "ETH price"), dots: true }],
      hlines: [{ y: DAO_LIQ, label: T("Harbor 金库清算价 $1,818", "Harbor treasury liquidation $1,818") }, { y: P0 * (1 - shock), label: T("只有冲击时", "shock alone") }],
      xmin: 0, xmax: Math.max(2, o.path.length - 1), ymin: 0, ymax: P0 * 1.05, xstep: 1,
      xlabel: T("0 = 冲击前，1 = 冲击后，之后每点一波清算", "0 = before, 1 = after the shock, then one point per wave"), ylabel: "USD", yfmt: (v) => "$" + fmt(v, 4),
    });
    $(".dc-bars").innerHTML = o.waves.length
      ? `<div class="demo-label">${T("每一波被卖出的 ETH", "ETH sold in each wave")}</div>` + barChart({ bars: o.waves.map((s, i) => ({ label: String(i + 1), value: s, cls: 2 })), yfmt: (v) => fmt(v, 3), xlabel: T("波次", "wave") })
      : "";
  };
  bindSliders(root, { "dc-s": (v) => v + "%", "dc-d": (v) => D.fmtNum(+v), "dc-h": (v) => (+v).toFixed(2) }, (v) => { vals = v; draw(); });
}
