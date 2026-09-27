// optimistic-rollups-watch — "one honest watcher is enough", in numbers. With n independent watchers, each online and honest
// with probability h, a false root goes unchallenged with probability (1−h)^n. Mallory's expected value of posting one uses
// the engine's cheatEV(gain, penalty, pDetect). Bridge values from L2BEAT (27 Sept 2026); h and n are the reader's inputs.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const ETH_USD = 2700; // illustrative
const PRIZES = { base: 16.49e9, op: 2.0e9, small: 50e6 };
// log-axis labels as powers of ten: 1, 10⁻¹, 10⁻², …
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const pow10 = (v) => { const e = Math.round(Math.log10(v)); return e === 0 ? "1" : "10" + String(e).replace("-", "⁻").replace(/[0-9]/g, (d) => SUP[+d]); };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let prize = "base", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("“只要有一个诚实的盯梢者”到底有多安全？", "How safe is “one honest watcher is enough”?")}</div>
    <div class="demo-row"><span class="demo-label">${T("跨链桥里锁着多少（L2BEAT，2026 年 9 月 27 日）", "Value in the bridge (L2BEAT, 27 Sept 2026)")}</span>
      ${seg("ow-v", [["base", T("Base · 164.9 亿美元", "Base · $16.49B")], ["op", T("OP Mainnet · 20 亿美元", "OP Mainnet · $2.0B")], ["small", T("小型 Rollup · 5,000 万美元（示意）", "small rollup · $50M (illustrative)")]], prize)}</div>
    <div class="demo-grid">
      ${slider("ow-n", T("能提交欺诈证明的独立盯梢者 n", "Independent watchers able to submit fraud proofs, n"), 1, 30, 1, 5)}
      ${slider("ow-h", T("每个盯梢者到时在线且诚实的概率 h", "Chance each watcher is online and honest when needed, h"), 0.05, 0.99, 0.01, 0.6)}
      ${slider("ow-b", T("马洛里的保证金（ETH）", "Mallory's bond (ETH)"), 100, 10000, 100, 3600)}
    </div>
    <div class="ow-stats"></div>
    <div class="ow-math"></div>
    <div class="ow-chart"></div>
    <p class="demo-tip">${T("试试：对一个锁着 164.9 亿美元的跨链桥，3,600 ETH（约 970 万美元）的保证金几乎无关紧要——只要没人挑战的概率高于约 0.06%，作恶的期望就是正的。真正的保护是让盯梢者足够多、足够独立：把 n 从 5 拖到 30 看看。这也是为什么“只有两个白名单地址能提交欺诈证明”的链不算真正的无需许可。", "Try it: for a bridge holding $16.49B, a 3,600 ETH bond (about $9.7M) barely matters — if the chance that nobody challenges is above about 0.06%, cheating has positive expected value. The real protection is many, independent watchers: drag n from 5 to 30. That is why a chain where only two whitelisted addresses may submit fraud proofs is not truly permissionless.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const n = vals["ow-n"], h = vals["ow-h"], bondUsd = vals["ow-b"] * ETH_USD, gain = PRIZES[prize];
    const miss = (1 - h) ** n, pDetect = 1 - miss;
    const ev = E.cheatEV(gain, bondUsd, pDetect);
    const threshold = bondUsd / (gain + bondUsd);
    const money = (x) => (x < 0 ? "−$" : "$") + fmt(Math.abs(x), 3);
    $(".ow-stats").innerHTML = stats([
      [T("没人挑战的概率", "Chance nobody challenges"), miss < 1e-4 ? miss.toExponential(2) : E.fmtPct(miss, 3), miss > threshold ? "neg" : "pos"],
      [T("作恶的期望收益", "Mallory's expected value"), money(ev), ev > 0 ? "neg" : "pos"],
      [T("作恶划算的门槛", "Cheating pays if miss chance >"), threshold < 1e-4 ? threshold.toExponential(2) : E.fmtPct(threshold, 3)],
    ]);
    $(".ow-math").innerHTML = mathLine(String.raw`\Pr[\text{${T("无人挑战", "no challenge")}}] = (1-h)^{n} = (1 - ${h.toFixed(2)})^{${n}} = ${miss < 1e-4 ? String.raw`${miss.toExponential(2).replace(/e([+-]\d+)/, (_, e) => String.raw` \times 10^{${+e}}`)}` : miss.toFixed(4)}`);
    const pts = []; for (let k = 1; k <= 30; k++) pts.push([k, Math.max((1 - h) ** k, 1e-30)]);
    $(".ow-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 2, label: T("没人挑战的概率", "chance nobody challenges"), dots: true }],
      logY: true, xmin: 1, xmax: 30, ymin: Math.max(1e-30, Math.min((1 - h) ** 30, threshold) / 10), ymax: 1,
      hlines: [{ y: threshold, label: T("作恶划算的门槛", "cheating pays above this line") }],
      points: [{ x: n, y: Math.max(miss, 1e-30), cls: miss > threshold ? 2 : 3 }],
      xlabel: T("独立盯梢者数 n", "independent watchers n"), ylabel: T("概率（对数）", "probability (log)"),
      yfmt: pow10,
    });
  };
  bindSliders(root, { "ow-n": (v) => `${v}`, "ow-h": (v) => `${Math.round(v * 100)}%`, "ow-b": (v) => `${(+v).toLocaleString("en-US")} ETH` }, (v) => { vals = v; draw(); });
  onSeg(root, "ow-v", (v) => { prize = v; draw(); });
}
