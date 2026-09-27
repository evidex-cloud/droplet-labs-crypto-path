// tx-lifecycle — the block-building auction behind ~91% of Ethereum blocks (MEV-Boost): searchers pay builders for
// bundles, builders bid for the slot through relays, the proposer signs the highest bid (a sealed first-price auction,
// _defi.mevAuction). Simulated slot, illustrative ETH amounts, seeded randomness. No network.
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { flowDiagram, barChart, slider, bindSliders, stats, mathLine, fmt, texNum, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let seed = 3, vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("区块构建拍卖：谁把你的交易放进区块，谁拿走钱", "The block-building auction: who puts your transaction in a block, and who gets paid")}</div>
    <div class="demo-grid">
      ${slider("tl-mev", T("本插槽的 MEV 机会（ETH）", "MEV opportunities this slot (ETH)"), 0, 0.2, 0.005, 0.04)}
      ${slider("tl-excl", T("构建者 A 独占的订单流比例", "Share of order flow exclusive to builder A"), 0, 0.9, 0.05, 0.5)}
      ${slider("tl-margin", T("构建者自留的利润率", "Builders' kept margin"), 0, 0.3, 0.01, 0.05)}
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn on tl-new">${T("新的插槽（换一组随机机会）", "New slot (new random opportunities)")}</button></div>
    <div class="tl-stats"></div>
    <div class="tl-math"></div>
    <div class="tl-flow"></div>
    <div class="tl-bars"></div>
    <div class="demo-log tl-log"></div>
    <p class="demo-meta">${T("模拟的一个插槽；ETH 数额为示意（公开小费约 3,000 万 Gas × 0.035 gwei ≈ 0.001 ETH，与 2026 年 9 月的低费用环境同量级）。拍卖规则为 MEV-Boost 式的密封第一价格拍卖。", "One simulated slot; ETH amounts are illustrative (public tips ≈ 30M gas × 0.035 gwei ≈ 0.001 ETH, the same order as the quiet fee market of Sept 2026). Auction rule: MEV-Boost-style sealed first-price.")}</p>
    <p class="demo-tip">${T("试试：把 A 的独占订单流调高，A 几乎每次都赢，这就是构建者集中的来源；把 MEV 调到 0，本地出块和外包出块差不多。无论谁赢，雷米那笔只付 0.001 gwei 小费的交易都会被收进去——它不挡任何人的路。", "Try it: raise A's exclusive order flow and A wins almost every time — that is where builder concentration comes from. Set MEV to 0 and a local block earns about as much as an outsourced one. Whoever wins, a low-tip transaction like Remi's is still included — it gets in nobody's way.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".tl-log");

  const draw = () => {
    const r = E.rng(seed);
    const mev = vals["tl-mev"], excl = vals["tl-excl"], margin = vals["tl-margin"];
    const publicTips = 0.00105 * (0.8 + 0.4 * r());              // ≈ 30M gas × 0.035 gwei
    // split the MEV into three opportunities; searchers pay ~90% of each to the builder that includes their bundle
    const w = [r() + 0.2, r() + 0.2, r() + 0.2], ws = w[0] + w[1] + w[2];
    const opps = [T("CEX–DEX 套利", "CEX–DEX arbitrage"), T("一笔清算", "a liquidation"), T("跟在大额兑换后的回跑", "a backrun of a large swap")]
      .map((name, i) => ({ name, value: (mev * w[i]) / ws, toA: r() < excl }));
    const builders = ["A", "B", "C"].map((id, i) => {
      let v = publicTips + (id === "A" ? 0.0004 : 0.0001 * (1 + r()));   // + private-flow tips
      for (const o of opps) {
        const reaches = o.toA ? id === "A" : true;                      // exclusive flow only reaches A
        const quality = id === "A" ? 1 : 0.85 + 0.12 * r();              // how well each builder packs the bundle
        if (reaches) v += 0.9 * o.value * quality;
      }
      return { builder: T(`构建者 ${id}`, `Builder ${id}`), blockValue: v, bid: v * (1 - margin) * (0.97 + 0.03 * r()), id };
    });
    const auction = D.mevAuction({ bids: builders });
    const local = publicTips;                                            // the proposer's own block: public mempool only
    const useBoost = auction.proposerPayment > local;
    const pay = useBoost ? auction.proposerPayment : local;
    const uplift = local > 0 ? pay / local - 1 : 0;
    $(".tl-stats").innerHTML = stats([
      [T("胜出者", "Winner"), useBoost ? esc(auction.winner) : T("提议者自建", "proposer's local block"), "acc"],
      [T("提议者收入", "Proposer receives"), `${fmt(pay, 3)} ETH`, "pos"],
      [T("第二高出价", "Second-highest bid"), `${fmt(auction.secondBid, 3)} ETH`],
      [T("胜者自留", "Winner keeps"), `${fmt(useBoost ? auction.builderMargin : 0, 3)} ETH`],
      [T("相当于本地出块的", "Times a local block"), `×${fmt(1 + uplift, 3)}`, uplift > 0 ? "pos" : ""],
    ]);
    $(".tl-math").innerHTML = mathLine(String.raw`\text{${T("提议者收入", "proposer payment")}} = \max_i \text{bid}_i = \max(${builders.map((b) => texNum(b.bid, 3)).join(",\\ ")}) = ${texNum(auction.proposerPayment, 3)}\ \text{ETH}`);
    const win = auction.ranking[0].id;
    $(".tl-flow").innerHTML = flowDiagram({
      W: 640, H: 250,
      nodes: [
        { id: "u", label: T("用户交易", "User txs"), sub: T("公开内存池", "public mempool"), x: 80, y: 60, w: 130 },
        { id: "s", label: T("搜索者", "Searchers"), sub: T("MEV 交易包", "MEV bundles"), x: 80, y: 190, w: 130 },
        ...builders.map((b, i) => ({ id: b.id, label: b.builder, sub: `${fmt(b.bid, 3)} ETH`, x: 290, y: 45 + i * 80, w: 130, cls: b.id === win && useBoost ? "hl" : "" })),
        { id: "rl", label: T("中继", "Relays"), sub: T("核验并转交出价", "check & forward bids"), x: 450, y: 125, w: 120 },
        { id: "p", label: T("提议者", "Proposer"), sub: T("签最高出价", "signs the top bid"), x: 580, y: 125, w: 110, cls: "ok" },
      ],
      edges: [
        ...builders.map((b) => ({ from: "u", to: b.id, cls: "muted", dashed: true })),
        ...builders.map((b) => ({ from: "s", to: b.id, cls: b.id === "A" ? "hl" : "muted", dashed: b.id !== "A" })),
        ...builders.map((b) => ({ from: b.id, to: "rl", cls: b.id === win && useBoost ? "hl" : "" })),
        { from: "rl", to: "p", cls: "hl" },
      ],
    });
    $(".tl-bars").innerHTML = barChart({
      bars: [...builders.map((b) => ({ label: b.builder, value: b.bid, cls: b.id === win && useBoost ? 0 : 5 })), { label: T("本地出块", "local block"), value: local, cls: useBoost ? 5 : 3 }],
      yfmt: (v) => fmt(v, 2), xlabel: T("对这个插槽的出价（ETH）", "bid for this slot (ETH)"), H: 180,
    });
    log.innerHTML = "";
    opps.forEach((o) => { const el = log.ownerDocument.createElement("div"); el.innerHTML = `${esc(o.name)}: ${fmt(o.value, 3)} ETH · ${o.toA ? T("只发给构建者 A（独占）", "sent only to builder A (exclusive)") : T("发给所有构建者", "sent to every builder")}`; log.appendChild(el); });
  };
  bindSliders(root, { "tl-mev": (v) => (+v).toFixed(3) + " ETH", "tl-excl": (v) => Math.round(v * 100) + "%", "tl-margin": (v) => Math.round(v * 100) + "%" }, (v) => { vals = v; draw(); });
  $(".tl-new").addEventListener("click", () => { seed += 1; draw(); });
}
