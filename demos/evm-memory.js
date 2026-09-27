// evm-memory — the price of EVM memory: C_mem(a) = 3a + floor(a²/512) for a 32-byte words (Yellow Paper; the rule runEVM
// charges). Linear at first, quadratic later, so the per-transaction gas cap (2^24, EIP-7825) also caps memory at ~2.8 MiB.
import { GAS } from "./_evm.js";
import { slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const C = (a) => 3 * a + Math.floor((a * a) / 512);
function maxWords(G) { // largest a with C(a) <= G
  let a = Math.floor(256 * (-3 + Math.sqrt(9 + G / 128)));
  while (C(a + 1) <= G) a++;
  while (C(a) > G) a--;
  return a;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const capWords = maxWords(GAS.TX_GAS_LIMIT_CAP);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("EVM 内存的价格：先线性，后平方", "The price of EVM memory: linear first, then quadratic")}</div>
    ${slider("em-x", T("用到的内存（对数刻度）", "Memory touched (log scale)"), 5, 22, 0.25, 10)}
    <div class="em-stats"></div>
    <div class="em-math"></div>
    <div class="em-chart"></div>
    <p class="demo-tip">${T(`看什么：1 KiB 只要 98 Gas，平方项几乎看不见；到 1 MiB 时平方项占了 95% 以上。因为单笔交易最多 2^24 = 16,777,216 Gas（Fusaka 起），一笔交易最多只能摸到约 ${(capWords * 32 / 1048576).toFixed(1)} MiB 内存——内存的上限是 Gas 定的，不是硬件。`, `What to notice: 1 KiB costs just 98 gas and the quadratic term is invisible; at 1 MiB it is over 95% of the bill. Because one transaction may use at most 2^24 = 16,777,216 gas (since Fusaka), a transaction can touch only about ${(capWords * 32 / 1048576).toFixed(1)} MiB of memory — the limit is set by gas, not by hardware.`)}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const bytesLabel = (b) => (b >= 1048576 ? (b / 1048576).toFixed(2) + " MiB" : b >= 1024 ? (b / 1024).toFixed(1) + " KiB" : b + " B");
  bindSliders(root, { "em-x": (v) => bytesLabel(Math.round(2 ** v / 32) * 32 || 32) }, (v) => {
    const bytes = Math.max(32, Math.round(2 ** v["em-x"] / 32) * 32), a = bytes / 32;
    const cost = C(a), quad = Math.floor((a * a) / 512), next = C(a + 1) - cost;
    $(".em-stats").innerHTML = stats([
      [T("字数 a", "Words a"), a.toLocaleString("en-US")],
      [T("总内存费", "Total memory gas"), cost.toLocaleString("en-US"), "acc"],
      [T("平方项占比", "Quadratic share"), ((quad / cost) * 100).toFixed(1) + "%"],
      [T("再多一个字", "One more word"), `+${next.toLocaleString("en-US")} gas`],
      [T("占单笔交易上限", "Share of the per-tx cap"), ((cost / GAS.TX_GAS_LIMIT_CAP) * 100).toFixed(cost / GAS.TX_GAS_LIMIT_CAP < 0.01 ? 3 : 1) + "%", cost > GAS.TX_GAS_LIMIT_CAP ? "neg" : ""],
    ]);
    $(".em-math").innerHTML = mathLine(String.raw`C_{\text{mem}}(a) = 3a + \left\lfloor \frac{a^2}{512} \right\rfloor = 3 \times ${a.toLocaleString("en-US").replace(/,/g, "{,}")} + ${quad.toLocaleString("en-US").replace(/,/g, "{,}")} = ${cost.toLocaleString("en-US").replace(/,/g, "{,}")}`);
    const kib = bytes / 1024, xmax = Math.max(64, kib * 1.6, 1);
    $(".em-chart").innerHTML = lineChart({
      series: [
        { f: (k) => C(Math.round((k * 1024) / 32)), cls: 0, label: T("3a + ⌊a²/512⌋（实际）", "3a + ⌊a²/512⌋ (actual)") },
        { f: (k) => 3 * Math.round((k * 1024) / 32), cls: 5, dashed: true, label: T("只有 3a（线性部分）", "3a only (linear part)") },
      ],
      xmin: 0, xmax, ymin: 0, samples: 120,
      hlines: C(Math.round((xmax * 1024) / 32)) > GAS.TX_GAS_LIMIT_CAP ? [{ y: GAS.TX_GAS_LIMIT_CAP, label: T("单笔交易上限 2^24", "per-tx cap 2^24") }] : [],
      points: [{ x: kib, y: cost, cls: 0 }],
      xlabel: T("内存（KiB）", "memory (KiB)"), ylabel: "gas", yfmt: (y) => fmt(y, 3), xfmt: (x) => fmt(x, 3),
    });
  });
}
