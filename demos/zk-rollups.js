// zk-rollups — optimistic vs ZK, side by side (simulated economics, no network). Per batch, an optimistic rollup posts a
// state root (illustrative 100,000 gas) and waits out a challenge window; a ZK rollup pays for a proof off-chain and for
// verifying it on L1. Both pay the same data costs, so data is left out. Proof-verification gas: ~270k (Groth16-wrapped)
// and ~300k (PLONK-wrapped) per SP1 docs; "millions" for STARKs verified directly (illustrative 3M). Proof cost per batch
// default $0.01 (Ethproofs lists ~$0.002–0.014 per L1-block proof, Sept 2026). ETH at an illustrative $2,700.
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, fmt } from "./_viz.js";

const ETH_USD = 2700;
const POST_GAS = 100000; // illustrative: posting an optimistic state root / opening its dispute game
const L1_FINALITY_MIN = 12.8; // two epochs
const V_ETH = 5, R = 0.05; // Remi's withdrawal and an illustrative opportunity rate

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vg = 270000, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("乐观 vs ZK：每笔多付多少、要等多久", "Optimistic vs ZK: what each costs per transaction and how long you wait")}</div>
    <div class="demo-row"><span class="demo-label">${T("L1 验证一个证明的 Gas", "Gas to verify one proof on L1")}</span>
      ${seg("zr-vg", [["270000", T("Groth16 包装 · 约 27 万", "Groth16-wrapped · ~270k")], ["300000", T("PLONK 包装 · 约 30 万", "PLONK-wrapped · ~300k")], ["3000000", T("直接验证 STARK · 数百万（示意 300 万）", "STARK verified directly · millions (3M illustrative)")]], String(vg))}</div>
    <div class="demo-grid">
      ${slider("zr-n", T("每批交易数 N（对数）", "Transactions per batch N (log)"), 1, 4.3, 0.01, 3)}
      ${slider("zr-p1", T("L1 Gas 价格（gwei，对数）", "L1 gas price (gwei, log)"), -2, 2, 0.01, -1.13)}
      ${slider("zr-pc", T("每批的证明成本（美元，对数）", "Proving cost per batch (USD, log)"), -3, 1, 0.01, -2)}
      ${slider("zr-tp", T("证明耗时（分钟）", "Proving time (minutes)"), 0.1, 120, 0.1, 10)}
      ${slider("zr-rate", T("L2 交易速率（笔/秒）", "L2 transactions per second"), 1, 1000, 1, 100)}
      ${slider("zr-dl", T("ZK 执行延迟（小时，安全缓冲）", "ZK execution delay (hours, safety buffer)"), 0, 24, 0.5, 3)}
      ${slider("zr-cw", T("乐观挑战期（天）", "Optimistic challenge window (days)"), 1, 7, 0.5, 5)}
    </div>
    <div class="zr-cmp cmp"></div>
    <div class="zr-math"></div>
    <div class="zr-chart"></div>
    <p class="demo-meta">${T("模拟经济账：两边的数据成本相同，已略去。乐观一侧每批发布状态根按示意的 10 万 Gas 计；等待成本以雷米提取 5 ETH、年化机会收益 5%（示意）计算。", "Simulated economics: data costs are the same on both sides and are left out. The optimistic side's state-root posting is an illustrative 100,000 gas per batch; the waiting cost uses Remi withdrawing 5 ETH at an illustrative 5% opportunity rate.")}</p>
    <p class="demo-tip">${T("试试：把 N 从 1,000 拖到 10：两边每笔分摊的开销都涨 100 倍，而 ZK 一侧始终贵约 3 倍——每个批次都要一个证明外加约 27 万 Gas 的验证，小批次是 ZK 的弱点。再把 L1 Gas 拖到 50 gwei（2021 年那种高峰）：验证一个证明要几十美元，只有大批次才划算。最后比较等待：ZK 以小时计，乐观以天计——雷米那 5 ETH 的等待成本，远远大于每笔的开销差。", "Try it: drag N from 1,000 down to 10 — per-transaction overhead rises 100× on both sides, and the ZK side stays about 3× dearer, because every batch needs a proof plus a ~270k-gas check; small batches are ZK's weak spot. Then drag L1 gas to 50 gwei (a 2021-style peak): verifying one proof costs tens of dollars, so only big batches make sense. Finally compare the waits — hours for ZK, days for optimistic — and notice that the waiting cost on Remi's 5 ETH dwarfs the difference in overhead.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const N = Math.max(1, Math.round(10 ** vals["zr-n"])), p1 = 10 ** vals["zr-p1"], pc = 10 ** vals["zr-pc"];
    const gweiUsd = (g) => g * 1e-9 * ETH_USD;
    const zkBatch = gweiUsd(vg * p1) + pc, opBatch = gweiUsd(POST_GAS * p1);
    const zkTx = zkBatch / N, opTx = opBatch / N;
    const fillMin = N / vals["zr-rate"] / 60;
    const zkHours = (fillMin + vals["zr-tp"] + L1_FINALITY_MIN) / 60 + vals["zr-dl"];
    const opHours = fillMin / 60 + vals["zr-cw"] * 24;
    const waitUsd = (h) => V_ETH * ETH_USD * R * (h / 24) / 365;
    const money = (x) => "$" + (x >= 0.01 ? x.toFixed(4) : x >= 1e-6 ? x.toFixed(7) : x.toExponential(2));
    const dur = (h) => (h >= 48 ? T(`${fmt(h / 24, 3)} 天`, `${fmt(h / 24, 3)} days`) : T(`${fmt(h, 3)} 小时`, `${fmt(h, 3)} h`));
    $(".zr-cmp").innerHTML = `
      <div class="cmp-cell"><h5>${T("乐观 Rollup", "Optimistic rollup")}</h5>${stats([
        [T("每笔 L1 开销", "L1 overhead per tx"), money(opTx)],
        [T("提款要等", "Withdrawal wait"), dur(opHours), "neg"],
        [T("5 ETH 的等待成本", "Waiting cost, 5 ETH"), money(waitUsd(opHours))],
      ])}<p class="demo-meta">${T("信任：至少一个诚实的挑战者", "Trust: at least one honest challenger")}</p></div>
      <div class="cmp-cell hl"><h5>${T("ZK Rollup", "ZK rollup")}</h5>${stats([
        [T("每笔 L1 + 证明开销", "L1 + proving per tx"), money(zkTx)],
        [T("提款要等", "Withdrawal wait"), dur(zkHours), "pos"],
        [T("5 ETH 的等待成本", "Waiting cost, 5 ETH"), money(waitUsd(zkHours))],
      ])}<p class="demo-meta">${T("信任：证明系统和电路是可靠的", "Trust: the proof system and circuits are sound")}</p></div>`;
    $(".zr-math").innerHTML = mathLine(String.raw`c_{\text{ZK}} = \frac{C_{\text{prove}} + g_{\text{verify}}\, p}{N} = \frac{\$${fmt(pc, 3)} + ${vg.toLocaleString("en-US").replace(/,/g, "{,}")} \times ${fmt(p1, 3)}\ \text{gwei}}{${N.toLocaleString("en-US").replace(/,/g, "{,}")}} \approx \$${zkTx >= 1e-6 ? zkTx.toFixed(6) : zkTx.toExponential(2)}`);
    const pts = (f) => { const a = []; for (let x = 0; x <= 4.3; x += 0.05) a.push([x, f(10 ** x)]); return a; };
    $(".zr-chart").innerHTML = lineChart({
      series: [
        { points: pts((n) => zkBatch / n), cls: 0, label: T("ZK：证明 + 验证 / N", "ZK: prove + verify / N") },
        { points: pts((n) => opBatch / n), cls: 1, dashed: true, label: T("乐观：发布状态根 / N", "optimistic: post root / N") },
      ],
      logY: true, xmin: 0, xmax: 4.3,
      xfmt: (x) => fmt(10 ** x, 2), yfmt: (v) => (v >= 0.01 ? "$" + fmt(v, 2) : v >= 1e-6 ? "$" + String(+v.toPrecision(2)) : "$" + v.toExponential(0)),
      markers: [{ x: Math.log10(N), label: `N = ${N.toLocaleString("en-US")}` }],
      xlabel: T("每批交易数 N（对数）", "transactions per batch N (log)"), ylabel: T("每笔开销（美元）", "overhead per tx (USD)"),
    });
  };
  bindSliders(root, {
    "zr-n": (v) => Math.round(10 ** v).toLocaleString("en-US"), "zr-p1": (v) => fmt(10 ** v, 3), "zr-pc": (v) => "$" + fmt(10 ** v, 3),
    "zr-tp": (v) => `${v} min`, "zr-rate": (v) => `${v}`, "zr-dl": (v) => `${v} h`, "zr-cw": (v) => `${v} d`,
  }, (v) => { vals = v; draw(); });
  onSeg(root, "zr-vg", (v) => { vg = +v; draw(); });
}
