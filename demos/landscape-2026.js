// landscape-2026 — map explorer: click a layer of the crypto stack (settlement → execution → assets → apps → users) to see
// dated numbers (September 2026, from the course fact sheets), a chart, the trap to watch, where Harbor sits, and the
// lessons that explain that layer. Shares are recomputed live from the listed inputs.
import { COURSE } from "../content/manifest.js?v=1";
import { seg, onSeg, stats, barChart, mathLine, esc, fmt } from "./_viz.js";

const LAYERS = [
  { id: "l1", zh: "1 · 结算", en: "1 · Settlement",
    what: ["拥有自己共识的基础链，最终历史记录在这里。", "Base chains with their own consensus, where final history is recorded."],
    stats: [["总市值", "Total market cap", "$2.90T"], ["比特币占比", "BTC dominance", "58.7%"], ["质押的 ETH", "ETH staked", "43.4M (35.5%)"], ["Solana DEX 30 天", "Solana DEX, 30 days", "$76.7B (#1)"]],
    chart: { zh: "各链 DeFi 锁仓（十亿美元）", en: "DeFi TVL by chain ($B)", bars: [["Ethereum", 53.8], ["Solana", 6.64], ["BNB Chain", 5.85], ["Avalanche", 0.63], ["Sui", 0.55]] },
    src: ["DefiLlama 与 CoinGecko，2026 年 9 月 27 日；质押数据来自 validatorqueue.com，同日。", "DefiLlama and CoinGecko, September 27, 2026; staking data from validatorqueue.com, same day."],
    trap: ["市值占比衡量的是价格乘以供应量，不是使用；市值也不是投进去的钱。", "Dominance measures price times supply, not use; market cap is not money invested."],
    harbor: ["以太坊：最终保存 Base 发布的数据。", "Ethereum: finally records the data Base posts."],
    links: ["pow-pos", "solana", "tron", "l1-design-space"] },
  { id: "l2", zh: "2 · 执行", en: "2 · Execution",
    what: ["在结算链之上处理交易的网络，主要是以太坊的二层 Rollup。", "Networks that process transactions on top of a settlement chain, mainly Ethereum's layer-2 rollups."],
    stats: [["二层守护的价值", "Value secured by L2s", "$44.7B"], ["第 1 阶段项目", "Stage 1 projects", "6 / 101"], ["二层 TPS", "L2 TPS", "≈ 2,308"], ["Base 交易中位成本", "Base median tx cost", "≈ $0.001"]],
    chart: { zh: "守护价值（十亿美元）", en: "Value secured ($B)", bars: [["Base", 16.49], ["Arbitrum One", 11.76], ["Polygon PoS", 4.1], ["Robinhood Chain", 2.88], ["OP Mainnet", 2.0], ["Mantle", 1.51], ["Lighter", 1.41]] },
    src: ["L2BEAT，2026 年 9 月 27 日；成本来自 growthepie，9 月 26 日。", "L2BEAT, September 27, 2026; cost from growthepie, September 26."],
    trap: ["约 70% 的二层交易来自一个应用（Lighter）；守护价值随代币价格涨跌。", "About 70% of L2 transactions come from one app (Lighter); value secured moves with token prices."],
    harbor: ["Base：第 1 阶段，USDC 流动性充足，转账约十分之一美分。", "Base: Stage 1, deep USDC liquidity, transfers at about a tenth of a cent."],
    links: ["rollups", "l2-landscape", "choosing-a-chain"] },
  { id: "l3", zh: "3 · 资产", en: "3 · Assets",
    what: ["流动的东西：稳定币、原生币、项目代币、代币化基金与股票、NFT。", "What moves: stablecoins, native coins, project tokens, tokenized funds and stocks, NFTs."],
    stats: [["稳定币", "Stablecoins", "$311.6B"], ["代币化 RWA（RWA.xyz）", "Tokenized RWAs (RWA.xyz)", "≈ $38B"], ["NFT 市值", "NFT market cap", "$2.05B"], ["meme 币", "Memecoins", "$36.7B"]],
    chart: { zh: "稳定币，按发行方（十亿美元）", en: "Stablecoins by issuer ($B)", bars: [["USDT", 183.75], ["USDC", 76.5], ["USDS", 6.66], ["USDe", 4.94], ["DAI", 4.8], ["USD1", 4.41], ["PYUSD", 2.76]] },
    src: ["DefiLlama、CoinGecko，2026 年 9 月 27 日；RWA.xyz 经 CoinDesk，9 月 24 日。", "DefiLlama, CoinGecko, September 27, 2026; RWA.xyz via CoinDesk, September 24."],
    trap: ["追踪范围不同：RWA 可以是 380 亿、528 亿或 1,190 亿美元；稳定币清单里还混着代币化基金。", "Tracker scope: RWAs are $38B, $52.8B or $119B; stablecoin lists even include tokenized funds."],
    harbor: ["现在用 USDC 收款；以后有 HBR 和 Harbor Boats。", "USDC for payments now; HBR and Harbor Boats later."],
    links: ["stablecoins", "rwa", "nft-markets", "token-types"] },
  { id: "l4", zh: "4 · 应用", en: "4 · Apps",
    what: ["人们使用的程序：交易所、借贷、预测市场、永续合约、智能体。", "The programs people use: exchanges, lending, prediction markets, perps, agents."],
    stats: [["链上借贷存款", "On-chain lending deposits", "$55.2B"], ["DEX/CEX 现货比率", "DEX/CEX spot ratio", "25.88% (record)"], ["预测市场，8 月", "Prediction markets, Aug", "$45.33B"], ["Hyperliquid 未平仓", "Hyperliquid open interest", "$14.3B (record)"]],
    chart: { zh: "2026 年 DEX 月成交额（十亿美元；9 月截至 27 日）", en: "DEX volume per month, 2026 ($B; Sept to the 27th)", bars: [["Jan", 335], ["Feb", 282], ["Mar", 221], ["Apr", 186], ["May", 183], ["Jun", 204], ["Jul", 179], ["Aug", 210], ["Sep", 247]] },
    src: ["DefiLlama、The Block，2026 年 9 月；预测市场为 Kalshi 与 Polymarket 自报的 8 月数据。", "DefiLlama, The Block, September 2026; prediction markets are Kalshi's and Polymarket's reported August figures."],
    trap: ["TVL 会重复计算；成交额可能是名义值或刷量；最大的预测市场 Kalshi 并不在链上。", "TVL double-counts; volume may be notional or washed; the largest prediction market, Kalshi, is not on-chain."],
    harbor: ["HBR/USDC 资金池、Harbor DAO、Harbor 杯预测市场。", "The HBR/USDC pool, Harbor DAO, the Harbor Cup market."],
    links: ["defi-intro", "amm", "prediction-markets", "ai-x-crypto"] },
  { id: "l5", zh: "5 · 用户与机构", en: "5 · Users and institutions",
    what: ["来到这里的人：个人钱包、交易所、ETF、财库公司、银行与支付公司，外加各地的法律。", "Who shows up: personal wallets, exchanges, ETFs, treasury companies, banks and payment firms, plus each place's law."],
    stats: [["IBIT 净资产", "IBIT net assets", "$67.1B"], ["Bitmine 持有 ETH", "Bitmine's ETH", "5.98M (≈ 4.9%)"], ["Visa 稳定币结算年化", "Visa stablecoin settlement, annualized", "≈ $7B"], ["Farcaster：注册 / 月活", "Farcaster: registered / monthly active", "3.35M / ≈ 0.25M"]],
    chart: { zh: "美国现货 ETF 累计净流入（十亿美元）", en: "US spot ETF cumulative net inflows ($B)", bars: [["BTC", 57.5], ["ETH", 13.9]] },
    src: ["Farside（2026 年 9 月 25 日）、iShares、各公司披露；法律见 regulation 一课。", "Farside (September 25, 2026), iShares, company filings; law in the regulation lesson."],
    trap: ["地址不等于人，注册不等于活跃，ETF 资金流也不等于链上使用。", "Addresses are not people, registered is not active, and ETF flows are not on-chain use."],
    harbor: ["玩家自己保管私钥；工作室要关注 GENIUS、MiCA 等玩家所在地的规则。", "Players hold their own keys; the studio watches GENIUS, MiCA and the rules where players live."],
    links: ["institutions", "regulation", "custody", "wallets-keys"] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  let cur = "l1", pick = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("2026 年 9 月的加密版图：点开每一层", "The crypto map, September 2026: open each layer")}</div>
    <div class="demo-row">${seg("ls-layer", LAYERS.map((l) => [l.id, en ? l.en : l.zh]), cur)}</div>
    <div class="ls-body"></div>
    <p class="demo-tip">${T("试试：从第 1 层一路点到第 5 层，每层都点一下图表里的某一根柱子，看它占这一层的份额；再读一读“要当心的陷阱”——同一个数字，换个定义就能差出好几倍。", "Try it: step from layer 1 to layer 5 and click a bar in each chart to see its share of that layer; then read the trap to watch: the same number can change several-fold under a different definition.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const L = LAYERS.find((x) => x.id === cur), bars = L.chart.bars, total = bars.reduce((a, [, v]) => a + v, 0);
    pick = Math.min(pick, bars.length - 1);
    const [name, val] = bars[pick];
    $(".ls-body").innerHTML = `<div class="demo-block"><div class="demo-label"><b>${T(L.zh, L.en)}</b> · ${T(L.what[0], L.what[1])}</div>
      ${stats(L.stats.map(([zh, e, v]) => [T(zh, e), v]))}</div>
      <div class="demo-label">${T(L.chart.zh, L.chart.en)}</div>
      ${barChart({ bars: bars.map(([lab, v], k) => ({ label: lab, value: v, cls: k === pick ? 0 : 5 })), yfmt: (v) => fmt(v, 3), H: 210 })}
      <div class="demo-btns">${bars.map(([lab], k) => `<button type="button" class="demo-btn ls-bar${k === pick ? " on" : ""}" data-k="${k}">${esc(lab)}</button>`).join("")}</div>
      ${mathLine(String.raw`s_{\text{${esc(name).replace(/[{}\\$&#^_%~]/g, "")}}} = \frac{${val}}{${+total.toFixed(2)}} = ${(val / total * 100).toFixed(1)}\%`)}
      <p class="demo-out-sm">${T("占比只在图中所列的几项之间计算。", "The share is taken among the items shown in the chart.")}</p>
      <p class="demo-out-sm">${T("来源：", "Source: ")}${T(L.src[0], L.src[1])}</p>
      <div class="cmp">
        <div class="cmp-cell cold"><h5>${T("要当心的陷阱", "Trap to watch")}</h5>${T(L.trap[0], L.trap[1])}</div>
        <div class="cmp-cell hl"><h5>${T("Harbor 在这一层", "Harbor on this layer")}</h5>${T(L.harbor[0], L.harbor[1])}</div>
      </div>
      <div class="demo-label" style="margin-top:10px">${T("讲这一层的课", "Lessons on this layer")}</div>
      ${L.links.filter((id) => LES.has(id)).map((id) => { const l = LES.get(id); return `<div><a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a></div>`; }).join("")}`;
    root.querySelectorAll(".ls-bar").forEach((b) => b.addEventListener("click", () => { pick = +b.dataset.k; draw(); }));
  };
  onSeg(root, "ls-layer", (v) => { cur = v; pick = 0; draw(); });
  draw();
}
