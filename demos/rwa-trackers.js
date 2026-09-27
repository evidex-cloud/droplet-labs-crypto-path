// rwa-trackers — why "the RWA market" is $38B, $52.8B or $119B in the same week: toggle what a tracker counts.
// Figures are the dated tracker numbers from the lesson (late September 2026); combining sources is indicative only.
import { barChart, stats, mathLine } from "./_viz.js";

const BASE = 38.0; // RWA.xyz: distributed assets, stablecoins excluded (Sep 24, 2026)
const TRACKERS = [["RWA.xyz", 38.0], ["CoinGecko", 52.8], ["The Block", 119.4]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const ADD = [
    { id: "rep", v: 23.3, label: T("加上表征型资产（The Block 统计的 Provenance，233 亿美元）", "Add represented assets (Provenance per The Block, $23.3B)") },
    { id: "stk", v: 39.2 - 2.27, label: T("股票改用 The Block 的 392 亿 xStocks 数字，而不是 CoinGecko 的 22.7 亿", "Use The Block's $39.2B xStocks figure instead of CoinGecko's $2.27B stocks") },
    { id: "gov", v: 10.7, label: T("加上 RWA 主题的治理代币（光 LINK 就有 107 亿美元）", "Add RWA-themed governance tokens (LINK alone is $10.7B)") },
    { id: "stb", v: 311.6, label: T("加上稳定币（3,116 亿美元）", "Add stablecoins ($311.6B)") },
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("同一个市场，三个数字：统计口径切换器", "One market, three numbers: a tracker-scope toggle")}</div>
    <p class="demo-meta">${T("起点：RWA.xyz 的约 380 亿美元（只算分发型资产，不含稳定币，2026 年 9 月 24 日）。", "Starting point: RWA.xyz's about $38B (distributed assets only, stablecoins excluded, September 24, 2026).")}</p>
    ${ADD.map((a) => `<label class="demo-check"><input type="checkbox" class="rk-${a.id}"> ${a.label}</label>`).join("")}
    <div class="rk-stats"></div>
    <div class="rk-math"></div>
    <div class="rk-chart"></div>
    <p class="demo-tip">${T("试试：只勾前两项——你会从 380 亿走到约 980 亿，逼近 The Block 的 1,194 亿；只勾治理代币，会接近 CoinGecko 的 528 亿。把不同来源的数字相加只能示意：先问清楚一个头条数字算了什么，再引用它。", "Try it: tick only the first two — you move from $38B to about $98B, close to The Block's $119.4B; tick only governance tokens and you land near CoinGecko's $52.8B. Adding numbers from different sources is only indicative: ask what a headline counts before you quote it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const on = ADD.filter((a) => root.querySelector(".rk-" + a.id).checked);
    const total = BASE + on.reduce((s, a) => s + a.v, 0);
    const near = TRACKERS.reduce((b, t) => (Math.abs(t[1] - total) < Math.abs(b[1] - total) ? t : b));
    $(".rk-stats").innerHTML = stats([
      [T("你的口径", "Your scope"), `$${total.toFixed(1)}B`, "acc"],
      [T("最接近的平台", "Closest tracker"), `${near[0]} ($${near[1]}B)`],
      [T("相对 RWA.xyz", "vs RWA.xyz"), `×${(total / BASE).toFixed(2)}`],
    ]);
    const terms = [String(BASE.toFixed(1)), ...on.map((a) => a.v.toFixed(2))].join(" + ");
    $(".rk-math").innerHTML = mathLine(String.raw`${terms} = ${total.toFixed(1)}\ \text{(\$B)}`);
    $(".rk-chart").innerHTML = barChart({
      bars: [...TRACKERS.map(([n, v]) => ({ label: n, value: v, cls: 5 })), { label: T("你的口径", "your scope"), value: total, cls: 0 }],
      yfmt: (v) => "$" + v + "B",
    });
  };
  root.querySelectorAll("input[type=checkbox]").forEach((el) => el.addEventListener("change", draw));
  draw();
}
