// events-logs-bloom — Ethereum's 2,048-bit logsBloom (3 bits per item from keccak256), built for real over n synthetic
// Transfer logs; the theoretical false-positive rate (1 − e^{−kn/m})^k next to the rate measured with absent queries.
import * as E from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, texNum, fmt } from "./_viz.js";

// Ethereum logsBloom rule (same as in events-logs.js): 3 bits from the first three byte pairs of keccak256(item), mod 2048
function bloomAdd(bloom, item) {
  const h = E.keccak256(item);
  for (let i = 0; i < 6; i += 2) { const b = ((h[i] << 8) | h[i + 1]) & 2047; bloom[255 - (b >> 3)] |= 1 << (b & 7); }
}
function bloomHas(bloom, item) {
  const h = E.keccak256(item);
  for (let i = 0; i < 6; i += 2) { const b = ((h[i] << 8) | h[i + 1]) & 2047; if (!(bloom[255 - (b >> 3)] & (1 << (b & 7)))) return false; }
  return true;
}

const M = 2048, K = 3;
const fpTheory = (items) => (1 - Math.exp((-K * items) / M)) ** K;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {}, measured = null;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("布隆过滤器：2,048 位能装下多少条日志？", "The bloom filter: how many logs fit in 2,048 bits?")}</div>
    ${slider("eb-n", T("区块里的日志条数（每条 = 地址 + 3 个主题 = 4 项）", "Logs in the block (each = address + 3 topics = 4 items)"), 1, 1500, 1, 100)}
    <div class="demo-btns"><button type="button" class="demo-btn on eb-run">${T("真的建一个布隆并测假阳性（真 Keccak）", "Build a real bloom and measure false positives (real Keccak)")}</button></div>
    <div class="eb-stats"></div>
    <div class="eb-math"></div>
    <div class="eb-grid"></div>
    <div class="eb-chart"></div>
    <p class="demo-tip">${T("看什么：萨姆那笔付款的收据只有 4 项，12 个位，假阳性约五百万分之一；可一个装满代币转账的 6,000 万 Gas 区块有上千条日志，布隆几乎全是 1，对任何查询都回答“可能有”——于是节点只能去翻收据，或者自己建索引。", "What to notice: the receipt of Sam's payment has 4 items and 12 bits, so a false positive is about one in five million; a 60M-gas block full of token transfers carries over a thousand logs, the bloom is almost all ones and answers “maybe” to every query — so nodes fall back to reading receipts or to their own indexes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const build = () => {
    const nLogs = vals["eb-n"], r = E.rng(nLogs * 7 + 1), bloom = new Uint8Array(256);
    const tokens = Array.from({ length: 25 }, (_, i) => E.keccak256(E.utf8("crypto-path:token:" + i)).slice(12));
    const acct = () => { const b = new Uint8Array(32); b.set(E.keccak256(E.utf8("crypto-path:acct:" + Math.floor(r() * 3000))).slice(12), 12); return b; };
    const t0 = E.unhex(E.TRANSFER_TOPIC);
    const seen = new Set(), add = (x) => { seen.add(E.hex(x)); bloomAdd(bloom, x); };
    for (let i = 0; i < nLogs; i++) { add(tokens[Math.floor(r() * 25)]); add(t0); add(acct()); add(acct()); }
    let ones = 0; for (const x of bloom) for (let b = 0; b < 8; b++) ones += (x >> b) & 1;
    const Q = 2000; let fp = 0;
    for (let q = 0; q < Q; q++) { const b = new Uint8Array(32); b.set(E.keccak256(E.utf8("crypto-path:absent:" + q)).slice(12), 12); if (bloomHas(bloom, b)) fp++; }
    measured = { nLogs, ones, rate: fp / Q, fp, Q, bloom, distinct: seen.size };
    draw();
  };

  const draw = () => {
    const nLogs = vals["eb-n"], m = measured && measured.nLogs === nLogs ? measured : null;
    const items = m ? m.distinct : 4 * nLogs, p = fpTheory(items);
    $(".eb-stats").innerHTML = stats([
      [m ? T("不同的项 n（重复项只算一次）", "distinct items n (repeats count once)") : T("项数上限 n = 4 × 日志数", "items n ≤ 4 × logs"), items.toLocaleString("en-US"), "acc"],
      [T("理论假阳性", "theory: false positive"), p < 1e-3 ? p.toExponential(2) : (p * 100).toFixed(2) + "%", p > 0.5 ? "neg" : ""],
      [T("实测（2,000 次查询）", "measured (2,000 queries)"), m ? `${(m.rate * 100).toFixed(2)}% (${m.fp}/${m.Q})` : T("点按钮", "press the button")],
      [T("被置 1 的位", "bits set to 1"), m ? `${m.ones} / 2048` : "—"],
    ]);
    $(".eb-math").innerHTML = mathLine(String.raw`\Pr[\text{false positive}] \approx \left(1 - e^{-kn/m}\right)^{k} = \left(1 - e^{-3 \times ${items} / 2048}\right)^{3} \approx ${texNum(p, 3)}`);
    if (m) {
      let g = "";
      for (let b = 0; b < M; b++) {
        const on = (m.bloom[255 - (b >> 3)] >> (b & 7)) & 1, x = (b % 64) * 10, y = Math.floor(b / 64) * 10;
        g += `<rect x="${x}" y="${y}" width="9" height="9" class="${on ? "fx-fill-orange" : "fx-box2"}"/>`;
      }
      $(".eb-grid").innerHTML = `<div class="chart"><svg viewBox="0 0 640 320" role="img" aria-label="2048-bit bloom">${g}</svg></div><p class="demo-meta">${T("2,048 个位（64 × 32），深色 = 1。", "The 2,048 bits (64 × 32); dark = 1.")}</p>`;
    } else $(".eb-grid").innerHTML = "";
    $(".eb-chart").innerHTML = lineChart({
      series: [{ f: (x) => fpTheory(4 * x), cls: 0, label: T("理论上限：每条日志都带来 4 个新项", "theory, if every log adds 4 new items") }],
      xmin: 1, xmax: 1500, ymin: 0, ymax: 1, samples: 150,
      xlabel: T("区块里的日志条数", "logs in the block"), ylabel: T("假阳性概率", "false-positive probability"),
      yfmt: (v) => fmt(v * 100, 3) + "%",
      markers: [{ x: 1200, label: T("满块转账 ≈ 1,200", "full block ≈ 1,200") }],
      points: m ? [{ x: nLogs, y: p, cls: 0 }, { x: nLogs, y: m.rate, cls: 2, label: T("实测", "measured") }] : [{ x: nLogs, y: p, cls: 0 }],
    });
  };
  bindSliders(root, { "eb-n": (v) => String(v) }, (v) => { vals = v; draw(); });
  $(".eb-run").addEventListener("click", build);
  build();
}
