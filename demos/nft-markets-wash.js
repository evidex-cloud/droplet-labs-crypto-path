// nft-markets-wash — a (simulated) week of Harbor Boats trades between eight wallets. Three simple heuristics flag wash
// trading: a boat returning to a wallet that sold it within 7 days, buyer and seller funded by the same wallet, and a price
// far above the floor. Then the economics: with a trading-reward programme paying ρ per unit of volume, a wash round trip
// earns ρ − f − r·χ per ETH traded (f = market fee, r = royalty, χ = 1 if the royalty is enforced).
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, esc } from "./_viz.js";

const FLOOR = 0.0042;
const FUNDED = { G: "F", H: "F" };           // wallet → the wallet that sent it its first ETH (simulated)
const TRADES = [                              // day, boat, seller, buyer, price (ETH) — all simulated
  [1, 12, "A", "B", 0.0045], [1, 31, "C", "D", 0.005], [2, 77, "G", "H", 0.02], [2, 77, "H", "G", 0.021],
  [3, 77, "G", "H", 0.022], [3, 12, "B", "E", 0.0048], [4, 77, "H", "G", 0.023], [4, 45, "D", "A", 0.006],
  [5, 88, "G", "H", 0.019], [5, 88, "H", "G", 0.02], [6, 31, "D", "C", 0.0052], [6, 50, "E", "B", 0.0047], [7, 88, "G", "H", 0.021],
];
const POS = { A: [80, 60], B: [200, 30], C: [320, 60], D: [340, 170], E: [200, 190], F: [520, 40], G: [470, 150], H: [590, 150] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let roy = "optional", vals = {};
  // flags per trade
  const flagged = TRADES.map(([d, id, s, b, p], i) => {
    const cycle = TRADES.some(([d2, id2, s2, b2], j) => j !== i && id2 === id && s2 === b && b2 === s && Math.abs(d - d2) <= 7); // the boat also went the other way within 7 days
    const shared = FUNDED[s] && FUNDED[s] === FUNDED[b];
    const outlier = p > 2 * FLOOR;
    return { d, id, s, b, p, cycle, shared, outlier, wash: cycle && shared };
  });
  const vol = flagged.reduce((a, t) => a + t.p, 0), washVol = flagged.filter((t) => t.wash).reduce((a, t) => a + t.p, 0);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一周的成交里，哪些是自己和自己在交易？", "Which of this week's trades are wallets trading with themselves?")}</div>
    <div class="nmw-graph"></div>
    <div class="nmw-table"></div>
    <div class="demo-grid">
      ${slider("nmw-rho", T("交易奖励 ρ（按成交额的百分比）", "Trading reward ρ (% of volume)"), 0, 5, 0.1, 2)}
      ${slider("nmw-f", T("市场手续费 f（%）", "Market fee f (%)"), 0, 2.5, 0.1, 0.5)}
    </div>
    <div class="demo-row"><span class="demo-label">${T("5% 版税", "5% royalty")}</span>${seg("nmw-roy", [["optional", T("可选（刷量者不付）", "optional (wash traders skip it)")], ["enforced", T("强制（ERC721-C 式）", "enforced (ERC721-C style)")]], roy)}</div>
    <div class="nmw-stats"></div>
    <div class="nmw-math"></div>
    <div class="nmw-chart"></div>
    <p class="demo-meta">${T("所有成交都是模拟的。启发式规则会误报：C 和 D 之间 31 号船的来回可能只是朋友之间的回购。", "All trades are simulated. Heuristics misfire: the #31 round trip between C and D may just be friends buying back.")}</p>
    <p class="demo-tip">${T("看什么：G 和 H 由同一个钱包 F 出资，77 号和 88 号船在它们之间来回转，价格是地板价的 5 倍——成交额的一大半是刷出来的。把奖励 ρ 拖过 f + r·χ，刷量就开始赚钱；把版税改成强制，同样的奖励下它就亏钱。", "What to notice: G and H were funded by the same wallet F, boats #77 and #88 bounce between them at about five times the floor, and most of the week's volume is manufactured. Drag the reward ρ past f + r·χ and wash trading turns profitable; make the royalty enforced and the same reward loses money.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  // graph
  let g = `<defs><marker id="nmw-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>`;
  const seen = new Set();
  for (const t of flagged) {
    const k = [t.s, t.b].sort().join(""); if (seen.has(k + t.wash)) continue; seen.add(k + t.wash);
    const [ax, ay] = POS[t.s], [bx, by] = POS[t.b], off = t.wash ? 10 : 0;
    // stop 19 units short of both centres so the arrowhead sits outside the node circle (r = 16)
    const d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d;
    const x1 = ax + 19 * ux, y1 = ay + 19 * uy, x2 = bx - 19 * ux, y2 = by - 19 * uy;
    g += `<line x1="${x1.toFixed(1)}" y1="${(y1 + off).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2 + off).toFixed(1)}" class="${t.wash ? "fx-line-bad fx-dash" : t.cycle ? "fx-line-btc fx-dash" : "fx-line-muted"}" marker-end="url(#nmw-ah)"/>`;
  }
  for (const [w, s] of Object.entries(FUNDED)) { const [x1, y1] = POS[s], [x2, y2] = POS[w]; g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 - 16}" class="fx-line-blue" marker-end="url(#nmw-ah)"/>`; }
  for (const [w, [x, y]] of Object.entries(POS)) g += `<circle cx="${x}" cy="${y}" r="16" class="${w === "F" ? "fx-blue" : w === "G" || w === "H" ? "fx-bad" : "fx-box"}"/><text x="${x}" y="${y + 5}" text-anchor="middle" class="fx-t-b">${w}</text>`;
  const legend = T("紫线：出资  ·  红虚线：同源钱包之间的来回  ·  橙虚线：来回但无同源  ·  灰线：普通成交", "violet: funding · red dashed: round trips between co-funded wallets · orange dashed: round trip only · gray: ordinary trade");
  $(".nmw-graph").innerHTML = `<div class="chart" style="overflow-x:auto"><svg viewBox="0 0 660 212" style="min-width:460px" role="img" aria-label="${T("钱包之间的成交图", "trade graph between wallets")}">${g}</svg></div><p class="demo-meta">${legend}</p>`;
  $(".nmw-table").innerHTML = `<table><tr><th>${T("天", "Day")}</th><th>${T("船", "Boat")}</th><th>${T("卖 → 买", "Seller → buyer")}</th><th>ETH</th><th>${T("来回", "Round trip")}</th><th>${T("同一出资人", "Same funder")}</th><th>${T("高于地板 2 倍", "> 2× floor")}</th></tr>` +
    flagged.map((t) => `<tr${t.wash ? ' class="hl"' : ""}><td>${t.d}</td><td>#${t.id}</td><td>${t.s} → ${t.b}</td><td>${t.p.toFixed(4)}</td><td>${t.cycle ? "✓" : ""}</td><td>${t.shared ? "✓" : ""}</td><td>${t.outlier ? "✓" : ""}</td></tr>`).join("") + "</table>";

  const draw = () => {
    const rho = vals["nmw-rho"] / 100, f = vals["nmw-f"] / 100, r = roy === "enforced" ? 0.05 : 0;
    const pi = rho - f - r;
    $(".nmw-stats").innerHTML = stats([
      [T("总成交额", "Total volume"), vol.toFixed(4) + " ETH"],
      [T("被标记为刷量", "Flagged as wash"), washVol.toFixed(4) + " ETH"],
      [T("刷量占比 w", "Wash ratio w"), ((washVol / vol) * 100).toFixed(1) + "%", "neg"],
      [T("每刷 1 ETH 的利润", "Profit per ETH washed"), (pi >= 0 ? "+" : "−") + Math.abs(pi).toFixed(4) + " ETH", pi > 0 ? "neg" : "pos"],
    ]);
    $(".nmw-math").innerHTML = mathLine(String.raw`\begin{gathered}w = \frac{V_{\text{wash}}}{V_{\text{total}}} = \frac{${washVol.toFixed(3)}}{${vol.toFixed(3)}} = ${((washVol / vol) * 100).toFixed(1)}\% \\ \pi = \rho - f_m - r\chi = ${(rho * 100).toFixed(1)}\% - ${(f * 100).toFixed(1)}\% - ${(r * 100).toFixed(0)}\% = ${(pi * 100).toFixed(1)}\%\end{gathered}`);
    $(".nmw-chart").innerHTML = lineChart({
      series: [{ f: (x) => x - f * 100 - r * 100, cls: 2, label: T("每 1 ETH 刷量的利润（%）", "profit per ETH washed (%)") }],
      xmin: 0, xmax: 5, ymin: -6, ymax: 5, xlabel: T("奖励 ρ（成交额的 %）", "reward ρ (% of volume)"), ylabel: "%", yfmt: (v) => v.toFixed(0) + "%", xfmt: (v) => v.toFixed(0) + "%",
      hlines: [{ y: 0, label: T("盈亏平衡", "break-even") }], points: [{ x: rho * 100, y: pi * 100, cls: 2 }], H: 220,
    });
  };
  bindSliders(root, { "nmw-rho": (v) => (+v).toFixed(1) + "%", "nmw-f": (v) => (+v).toFixed(1) + "%" }, (v) => { vals = v; draw(); });
  onSeg(root, "nmw-roy", (v) => { roy = v; draw(); });
}
