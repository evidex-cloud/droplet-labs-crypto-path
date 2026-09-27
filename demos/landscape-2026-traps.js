// landscape-2026-traps — four metric traps you can toggle: TVL double counting (with a price slider), activity dominated
// by one app, tracker scope, and notional / off-chain / wash-affected volume. Inputs are dated figures from the course
// fact sheets (September 2026); the arithmetic is done live.
import { seg, onSeg, slider, bindSliders, stats, mathLine, barChart, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let tab = "tvl", scope = "rwaxyz", vals = {};
  const chk = (cls, label, on) => `<label class="demo-check"><input type="checkbox" class="${cls}"${on ? " checked" : ""}> ${label}</label>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("指标陷阱：同一份数据，不同的答案", "Metric traps: same data, different answers")}</div>
    <div class="demo-row">${seg("lt-tab", [["tvl", T("TVL 重复计算", "TVL double counting")], ["act", T("活动集中", "Concentrated activity")], ["scope", T("追踪范围", "Tracker scope")], ["vol", T("成交额", "Volume")]], tab)}</div>
    <div class="lt-panel" data-p="tvl">
      <p class="demo-meta">${T("Harbor DAO 金库：质押 10 ETH → 拿到 10 stETH → 存进借贷市场 → 借 15,000 USDC → 存进资金池。", "Harbor DAO treasury: stake 10 ETH → get 10 stETH → deposit in a lending market → borrow 15,000 USDC → deposit in a pool.")}</p>
      ${chk("lt-c1", T("借贷市场把 stETH 再算一次", "Lending market counts the stETH again"), true)}
      ${chk("lt-c2", T("资金池把借来的 USDC 也算进去", "Pool counts the borrowed USDC too"), true)}
      ${slider("lt-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 1000, 5000, 50, 2700)}
      <div class="lt-tvl"></div>
    </div>
    <div class="lt-panel" data-p="act" style="display:none">
      ${chk("lt-lighter", T("把 Lighter（一个永续合约交易所 Rollup）算进去", "Include Lighter (one perps exchange rollup)"), true)}
      <div class="lt-act"></div>
    </div>
    <div class="lt-panel" data-p="scope" style="display:none">
      <div class="demo-row">${seg("lt-scope", [["rwaxyz", "RWA.xyz"], ["cg", "CoinGecko"], ["block", "The Block"]], scope)}</div>
      <div class="lt-scope"></div>
    </div>
    <div class="lt-panel" data-p="vol" style="display:none">
      ${chk("lt-onchain", T("只算在链上结算的预测市场", "Only prediction markets that settle on-chain"), false)}
      ${chk("lt-wash", T("x402：假设约一半是人为活动（Artemis，2026 年 3 月的估计）", "x402: assume about half is artificial (Artemis estimate, March 2026)"), false)}
      <div class="lt-vol"></div>
    </div>
    <p class="demo-tip">${T("试试：在 TVL 里把两个勾都去掉，朴素加总就回到真实的外部资金；再把 ETH 价格拖一拖，美元 TVL 跟着变，而 ETH 数量纹丝不动。每个标签页都在回答同一个问题：这个数字到底数了什么？", "Try it: untick both boxes in TVL and the naive total falls back to the real outside money; then drag the ETH price and the dollar TVL moves while the ETH amount does not. Every tab asks the same question: what exactly did this number count?")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const on = (c) => !!root.querySelector("." + c)?.checked;
  const th = (v) => Math.round(v).toLocaleString("en-US").replace(/,/g, "{,}"); // 69000 → 69{,}000 for LaTeX

  const drawTvl = () => {
    const p = vals["lt-p"] || 2700, eth = 10 * p, usdc = 15000;
    const parts = [[T("质押协议", "staking protocol"), eth], ...(on("lt-c1") ? [[T("借贷市场（stETH）", "lending market (stETH)"), eth]] : []), ...(on("lt-c2") ? [[T("资金池（借来的 USDC）", "pool (borrowed USDC)"), usdc]] : [])];
    const naive = parts.reduce((a, [, v]) => a + v, 0), net = eth;
    $(".lt-tvl").innerHTML = stats([
      [T("朴素 TVL", "Naive TVL"), "$" + naive.toLocaleString("en-US"), naive > net ? "neg" : ""],
      [T("外部资金", "Outside money"), "$" + net.toLocaleString("en-US"), "pos"],
      [T("倍数", "Ratio"), (naive / net).toFixed(2) + "×", "acc"],
      [T("以 ETH 计的外部资金", "Outside money in ETH"), "10 ETH"],
    ]) + mathLine(String.raw`\begin{gathered} \text{TVL}_{\text{naive}} = ${parts.map(([, v]) => th(v)).join(" + ")} = ${th(naive)} \\ \text{TVL}_{\text{net}} = ${th(net)} \end{gathered}`);
  };
  const drawAct = () => {
    const lighter = 1623, rest = 2308 - 1623, incl = on("lt-lighter");
    const total = incl ? lighter + rest : rest;
    $(".lt-act").innerHTML = stats([
      [T("二层网络 TPS", "L2 TPS"), fmt(total, 4), "acc"],
      [T("Lighter 的份额", "Lighter's share"), incl ? ((lighter / total) * 100).toFixed(0) + "%" : "—"],
      [T("以太坊 L1 TPS", "Ethereum L1 TPS"), "≈ 22"],
    ]) + barChart({ bars: [...(incl ? [{ label: "Lighter", value: lighter, cls: 2 }] : []), { label: T("其他所有二层", "all other L2s"), value: rest, cls: 0 }, { label: T("以太坊 L1", "Ethereum L1"), value: 22, cls: 5 }], yfmt: (v) => fmt(v, 3), H: 200 })
      + `<p class="demo-out-sm">${T("来源：L2BEAT，截至 2026 年 9 月 25 日的 7 日均值（约 1.99 亿笔/天）。", "Source: L2BEAT, 7-day average to September 25, 2026 (about 199M transactions a day).")}</p>`;
  };
  const SCOPES = {
    rwaxyz: [38, T("主要统计“可分发”资产（能转出发行平台），不含稳定币；过半是代币化货币基金。", "Mainly distributed assets (can leave the issuing platform); excludes stablecoins; over half is tokenized money-market funds.")],
    cg: [52.8, T("CoinGecko 的“RWA”分类：把 LINK、ONDO 等治理代币和资产代币混在一起。", "CoinGecko's “RWA” category: mixes governance tokens such as LINK and ONDO with asset tokens.")],
    block: [119.4, T("The Block 看板：还包括只在链上登记表示的资产，以及更宽的类别。", "The Block's dashboard: also includes assets merely represented on a chain, and broader categories.")],
  };
  const drawScope = () => {
    const [v, note] = SCOPES[scope];
    $(".lt-scope").innerHTML = stats([[T("代币化 RWA", "Tokenized RWAs"), "$" + v + "B", "acc"], [T("与 RWA.xyz 之比", "vs RWA.xyz"), (v / 38).toFixed(1) + "×"]])
      + `<p class="demo-out-sm">${note}</p>`
      + barChart({ bars: [{ label: "RWA.xyz", value: 38, cls: scope === "rwaxyz" ? 0 : 5 }, { label: "CoinGecko", value: 52.8, cls: scope === "cg" ? 0 : 5 }, { label: "The Block", value: 119.4, cls: scope === "block" ? 0 : 5 }], yfmt: (x) => "$" + fmt(x, 3) + "B", H: 190 })
      + `<p class="demo-out-sm">${T("同理，稳定币总量：按链加总 3,076 亿、标题数字 3,116 亿、全部锚定美元资产加总 3,142 亿美元（DefiLlama，2026 年 9 月 27 日）。", "Likewise for stablecoins: $307.6B by chain, $311.6B headline, $314.2B summing every dollar-pegged asset (DefiLlama, September 27, 2026).")}</p>`;
  };
  const drawVol = () => {
    const kalshi = 37.17, poly = 8.16, only = on("lt-onchain");
    const pm = only ? poly : kalshi + poly;
    const tx = on("lt-wash") ? 75.41 / 2 : 75.41, usd = on("lt-wash") ? 24.24 / 2 : 24.24;
    $(".lt-vol").innerHTML = stats([
      [T("预测市场，2026 年 8 月", "Prediction markets, Aug 2026"), "$" + pm.toFixed(2) + "B", "acc"],
      [T("其中链上结算", "Of which settles on-chain"), "$" + poly.toFixed(2) + "B"],
      [T("x402 笔数（30 天）", "x402 transactions (30 days)"), tx.toFixed(1) + "M"],
      [T("x402 金额（30 天）", "x402 volume (30 days)"), "$" + usd.toFixed(1) + "M"],
    ]) + `<p class="demo-out-sm">${T("Kalshi 是 CFTC 监管的链下交易所；Polymarket 在 Polygon 上结算；两者都按名义值（每份合约 1 美元）计。x402 数字为 x402.org 自报（截至 2026 年 9 月 26 日），“一半”只是把 Artemis 2026 年 3 月的估计套用过来作示意。Robinhood 报告的是合约份数，不能与美元相加。", "Kalshi is a CFTC-regulated off-chain exchange; Polymarket settles on Polygon; both count notional ($1 per contract). x402 figures are self-reported by x402.org (to September 26, 2026); “half” merely applies Artemis's March 2026 estimate for illustration. Robinhood reports contract counts, which must not be added to dollars.")}</p>`;
  };
  const drawAll = () => { drawTvl(); drawAct(); drawScope(); drawVol(); };
  onSeg(root, "lt-tab", (v) => { tab = v; root.querySelectorAll(".lt-panel").forEach((p) => { p.style.display = p.dataset.p === v ? "" : "none"; }); });
  onSeg(root, "lt-scope", (v) => { scope = v; drawScope(); });
  root.querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", drawAll));
  bindSliders(root, { "lt-p": (v) => "$" + (+v).toLocaleString("en-US") }, (v) => { vals = v; drawTvl(); });
  drawAll();
}
