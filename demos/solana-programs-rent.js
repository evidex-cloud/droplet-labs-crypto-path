// solana-programs-rent — the rent-exempt minimum (a refundable storage deposit) before and after SIMD-0437.
// minimum = (128 + data bytes) × lamports_per_byte, where lamports_per_byte = 2 × the old per-byte-year rate
// (3,480 × 2 = 6,960 until Sept 3, 2026). Live on Sept 27, 2026: 5,080 → a 165-byte token account needs 1,488,440
// lamports = rentExemptLamports(165, 2540). Steps 3–5 are planned (Agave 4.4, Nov 2026 at the earliest).
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, barChart } from "./_viz.js";

const SOL_USD = 125; // illustrative, not a forecast
const STEPS = [
  { lpb: 6960, zh: "6,960（2026 年 9 月 3 日前）", en: "6,960 (until Sept 3, 2026)" },
  { lpb: 6333, zh: "6,333（第 1 步，9 月 3 日）", en: "6,333 (step 1, Sept 3)" },
  { lpb: 5080, zh: "5,080（第 2 步，9 月 11 日，现行）", en: "5,080 (step 2, Sept 11, live)" },
  { lpb: 2575, zh: "2,575（计划）", en: "2,575 (planned)" },
  { lpb: 1322, zh: "1,322（计划）", en: "1,322 (planned)" },
  { lpb: 696, zh: "696（计划）", en: "696 (planned)" },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let step = 2, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("租金押金计算器：SIMD-0437 前后", "Rent deposit calculator: before and after SIMD-0437")}</div>
    <div class="demo-row"><span class="demo-label">${T("账户类型", "Account type")}</span>${seg("rent-size", [["0", T("空账户 0 B", "empty 0 B")], ["49", T("Harbor 通行证 49 B", "Harbor pass 49 B")], ["82", T("铸币账户 82 B", "mint 82 B")], ["165", T("代币账户 165 B", "token account 165 B")]], "165")}</div>
    <div class="demo-row"><span class="demo-label">${T("每字节 lamport", "Lamports per byte")}</span>${seg("rent-step", STEPS.map((s, i) => [String(i), T(s.zh, s.en)]), "2")}</div>
    <div class="demo-grid">
      ${slider("rent-b", T("数据字节数", "Data bytes"), 0, 2000, 1, 165)}
      ${slider("rent-n", T("账户个数（比如给多少玩家开 HBR 账户）", "Number of accounts (e.g. players given an HBR account)"), 1, 10000, 1, 5000)}
    </div>
    <div class="rent-stats"></div>
    <div class="rent-math"></div>
    <div class="rent-chart"></div>
    <p class="demo-meta">${T("押金可退：关闭账户就能拿回。美元按示意价 1 SOL = 125 美元，不是预测。第 3–5 步推迟到 Agave 4.4（最早 2026 年 11 月）。", "The deposit is refundable: close the account and you get it back. Dollar figures use an illustrative 1 SOL = $125, not a forecast. Steps 3–5 were delayed to Agave 4.4 (November 2026 at the earliest).")}</p>
    <p class="demo-tip">${T("试试：选“代币账户 165 B”、5,000 个账户，再在旧费率 6,960 和现行 5,080 之间切换——这就是给 5,000 名玩家开 HBR 账户要锁住的押金差别。", "Try it: pick “token account 165 B” and 5,000 accounts, then switch between the old 6,960 and today's 5,080 — that is the difference in the deposit locked to open HBR accounts for 5,000 players.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const d = vals["rent-b"], n = vals["rent-n"], lpb = STEPS[step].lpb;
    const per = E.rentExemptLamports(d, lpb / 2); // engine: (128 + d) × rate × 2 years, rate = lpb / 2
    const total = per * n, solPer = per / E.SOLANA.lamportsPerSol, solTot = total / E.SOLANA.lamportsPerSol;
    $(".rent-stats").innerHTML = stats([
      [T("每个账户", "Per account"), `${E.fmtNum(per)} lamports`, "acc"],
      [T("每个账户（SOL）", "Per account (SOL)"), solPer.toFixed(8)],
      [T(`${E.fmtNum(n)} 个账户合计`, `${E.fmtNum(n)} accounts`), `${solTot.toFixed(4)} SOL`],
      [T("示意美元", "Illustrative USD"), E.fmtUsd(solTot * SOL_USD)],
    ]);
    $(".rent-math").innerHTML = mathLine(String.raw`\begin{aligned} m &= (128 + ${d}) \times ${E.fmtNum(lpb).replace(/,/g, "{,}")} \\ &= ${E.fmtNum(per).replace(/,/g, "{,}")} \text{ lamports} = ${solPer.toFixed(8)} \text{ SOL} \end{aligned}`);
    $(".rent-chart").innerHTML = barChart({
      bars: STEPS.map((s, i) => ({ label: E.fmtNum(s.lpb), value: E.rentExemptLamports(d, s.lpb / 2) / 1e6, cls: i === step ? 0 : i === 2 ? 3 : 5 })),
      yfmt: (v) => E.fmtNum(v, 2) + "M", xlabel: T("每字节 lamport（左：旧费率，右：计划中）；柱高 = 一个账户的押金", "lamports per byte (left: old, right: planned) · bar = one account's deposit"),
    });
  };
  const rerun = bindSliders(root, { "rent-b": (v) => `${v} B`, "rent-n": (v) => E.fmtNum(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "rent-size", (v) => { $("#rent-b").value = v; rerun(); });
  onSeg(root, "rent-step", (v) => { step = +v; draw(); });
}
