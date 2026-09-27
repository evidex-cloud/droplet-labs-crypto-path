// other-networks — chain card + weighted scorecard. Raw metrics are dated snapshots from the course fact sheets
// (DefiLlama / live RPC / docs, 2026-09-27 unless noted). Scores are a transparent teaching model: log-scaled metrics
// mapped to 0–5, weighted by the reader. Missing data ("n/a") is scored by a rule the reader chooses. No network.
import { seg, onSeg, slider, bindSliders, meters, mathLine, esc } from "./_viz.js";

const CHAINS = [
  { id: "eth", name: "Ethereum L1", ref: true, tvl: 53.8, stable: 146.5, dex: 41.9, block: 12, prod: 890865, fee: 0.044 },
  { id: "sol", name: "Solana", ref: true, tvl: 6.64, stable: 17.5, dex: 76.7, block: 0.25, prod: 687, fee: 0.0006 },
  { id: "bnb", name: "BNB Chain", tvl: 5.85, stable: 13.8, dex: 34.7, block: 0.45, prod: 21, fee: 0.005 },
  { id: "avax", name: "Avalanche", tvl: 0.63, stable: 1.45, dex: 3.28, block: null, prod: 605, fee: null },
  { id: "ton", name: "TON", tvl: 0.057, stable: 0.74, dex: 0.11, block: 0.4, prod: null, fee: null },
  { id: "ada", name: "Cardano", tvl: 0.069, stable: 0.07, dex: null, block: null, prod: null, fee: null },
  { id: "plasma", name: "Plasma", tvl: null, stable: 1.4, dex: null, block: 1.0, prod: null, fee: 0 },
  { id: "tempo", name: "Tempo", tvl: null, stable: 0.3, dex: null, block: 0.556, prod: null, fee: null },
  { id: "arc", name: "Arc", tvl: null, stable: 0.46, dex: null, block: null, prod: "permissioned", fee: null },
];

const CARDS = {
  bnb: {
    zh: ["用以太坊的软件和工具，换来更便宜、更快的区块，外加交易所的流量。", "PoSA（Parlia）：每天选出 45 个验证者，每个纪元 21 个出块；EVM；0.45 秒出块（2026 年 1 月起）。", "BNB：Auto-Burn 朝 1 亿枚收缩（第 36 次销毁后剩 1.3317 亿），加上 BEP-95 实时燃烧。", "TVL 58.5 亿美元，稳定币 138 亿美元，30 天 DEX 成交 347 亿美元（2026-09-27）。", "批评：出块者少、与币安绑定。辩护：便宜、快、被大量使用的 EVM。", "HBR 合约几乎原样可部署；用户多在币安生态里。"],
    en: ["Ethereum's software and tooling with cheaper, faster blocks and an exchange's distribution.", "PoSA (Parlia): 45 validators elected daily, 21 produce per epoch; EVM; 0.45 s blocks since January 2026.", "BNB: Auto-Burn toward 100M (133.17M after the 36th burn) plus BEP-95 real-time burns.", "TVL $5.85B, stablecoins $13.8B, DEX volume $34.7B in 30 days (2026-09-27).", "Critique: few producers, Binance ties. Defense: a cheap, fast, heavily used EVM.", "HBR contracts deploy almost unchanged; many users already live in Binance's orbit."],
  },
  ton: {
    zh: ["为 Telegram 规模的消费级应用而设计的链。", "主链 + 动态分片链；异步的 actor 消息（不是原子的）；Tolk 语言；约 0.4 秒出块、约 1 秒最终确定（Catchain 2.0）。", "Toncoin：总量约 52.6 亿，无上限。", "TVL 5,690 万美元（峰值 7.78 亿），稳定币 7.4 亿美元，USDT 已发行约 5.51 亿。", "批评：DeFi 很薄、受 Telegram 规则左右、2024–25 年有宕机。辩护：Mini Apps 唯一可用的链。", "Harbor Pocket：Telegram 小游戏；需要 Jetton 和异步设计。"],
    en: ["A chain for Telegram-scale consumer apps.", "Masterchain + dynamic shardchains; asynchronous actor messages (not atomic); Tolk; ~0.4 s blocks and ~1 s finality (Catchain 2.0).", "Toncoin: about 5.26B total, no cap.", "TVL $57M (peak $778M), stablecoins $0.74B, about $551M USDT issued.", "Critique: thin DeFi, Telegram's rules, outages in 2024–25. Defense: the only chain for Mini Apps.", "Harbor Pocket, a Telegram mini-game; needs Jettons and an asynchronous design."],
  },
  avax: {
    zh: ["大验证者集合下的快速最终性，以及便宜的主权链。", "Snow 抽样共识（k 20、α 14、β 20）；X/P/C 三条链；L1 验证者每月约付 1.33 AVAX；Helicon 带来异步 C 链。", "AVAX 上限 7.2 亿，手续费燃烧，流通约 4.43 亿。", "约 605 个验证者、约 43% 被质押；TVL 6.3 亿美元；稳定币 14.5 亿美元。", "批评：用量相对工程投入偏小，价值分散在众多 L1。辩护：最终性快、自建 L1 便宜。", "如果游戏把共享链挤满，可做成一条 Harbor 专属的 Avalanche L1。"],
    en: ["Fast finality with many validators, and cheap sovereign chains.", "Snow sampling (k 20, α 14, β 20); X/P/C chains; L1 validators pay ~1.33 AVAX a month; Helicon brings an asynchronous C-Chain.", "AVAX capped at 720M; fees burned; about 443M circulating.", "About 605 validators, ~43% staked; TVL $0.63B; stablecoins $1.45B.", "Critique: modest usage for the engineering, value spread over many L1s. Defense: quick finality, cheap L1s.", "A Harbor app-chain as an Avalanche L1 if the game ever outgrows a shared chain."],
  },
  ada: {
    zh: ["研究先行、形式化方法、链上治理。", "eUTXO + Plutus；Ouroboros Praos；CIP-1694 治理（DRep、SPO、宪法委员会）。", "ADA 上限 450 亿，已发行约 389 亿；金库经 70 次投票拨出约 8.04 亿 ADA。", "TVL 6,880 万美元；稳定币 0.7 亿美元；van Rossem 硬分叉（2026 年 7 月）。", "批评：交付慢、DeFi 小、2025 年 11 月分叉 14 小时。辩护：宪法和金库治理真实在运行。", "可能性低：游戏用户少；eUTXO 需要重新设计 HBR 合约。"],
    en: ["A research-first chain with formal methods and on-chain governance.", "eUTXO + Plutus; Ouroboros Praos; CIP-1694 governance (DReps, SPOs, a committee).", "ADA max 45B, ~38.90B issued; about ₳804M withdrawn from the treasury over 70 votes.", "TVL $68.8M; stablecoins $0.07B; van Rossem hard fork (July 2026).", "Critique: slow delivery, small DeFi, a 14 h partition (Nov 2025). Defense: live constitution and treasury governance.", "Unlikely: few gamers there, and eUTXO means redesigning HBR's contracts."],
  },
  plasma: {
    zh: ["免费、即时的 USD₮ 支付。", "稳定币优先的链；约 1 秒出块；USD₮ 转账零手续费。", "XPL：初始供应 100 亿。", "稳定币约 14 亿美元（2025 年 10 月峰值 63.5 亿）。", "批评：活跃度比峰值跌了约 77%，只押一种资产。辩护：付款不必持有 Gas 代币。", "如果 Harbor 收 USD₮，萨姆不用持有任何 Gas 代币就能付款。"],
    en: ["Free, instant USD₮ payments.", "A stablecoin-first chain; ~1 s blocks; zero-fee USD₮ transfers.", "XPL: 10B initial supply.", "Stablecoins about $1.4B (peak $6.35B, October 2025).", "Critique: activity down ~77% from peak, one-asset focus. Defense: payments without a gas token.", "If Harbor accepted USD₮, Sam could pay without holding any gas token."],
  },
  tempo: {
    zh: ["Stripe 与 Paradigm 孵化的支付链。", "EVM 风格；实测约 0.56 秒出块；稳定币付手续费；链 ID 4217。", "我们的资料里没有代币数据。", "2026 年 3 月 18 日主网；稳定币约 3 亿美元；pathUSD（由 Bridge 发行）。", "批评：公司主导、很年轻。辩护：支付公司的分发渠道。", "通过 Stripe 的通道，用类似刷卡的体验卖通行证。"],
    en: ["A payments chain incubated by Stripe and Paradigm.", "EVM-style; ~0.56 s blocks measured; fees in stablecoins; chain ID 4217.", "No token figures in our sources.", "Mainnet 2026-03-18; about $0.3B of stablecoins; pathUSD issued by Bridge.", "Critique: corporate-run and young. Defense: a payments company's distribution.", "Card-like checkout for passes over Stripe's rails."],
  },
  arc: {
    zh: ["Circle 为 USDC 金融打造的链。", "与 EVM 兼容但有差异；USDC 作 Gas；确定性的亚秒级最终性；许可制验证者。", "ARC 预售 2.22 亿美元，FDV 30 亿美元（2026 年 5 月宣布）。", "2026 年 9 月 16 日主网；稳定币约 4.6 亿美元。", "批评：许可制验证者、发行方自营。辩护：BlackRock、DTCC、ICE、Visa 等机构担任验证者。", "与机构对手方之间用 USDC 做金库支付。"],
    en: ["Circle's chain for USDC finance.", "EVM-compatible with differences; USDC as gas; deterministic sub-second finality; permissioned validators.", "ARC presale of $222M at a $3B FDV (announced May 2026).", "Mainnet 2026-09-16; about $0.46B of stablecoins.", "Critique: permissioned validators, issuer-run. Defense: institutions such as BlackRock, DTCC, ICE and Visa as validators.", "Treasury payments in USDC with institutional counterparties."],
  },
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lg = (v, lo, hi) => clamp((5 * Math.log10(v / lo)) / Math.log10(hi / lo), 0, 5);
const SCORERS = {
  usage: (c) => (c.stable == null ? null : lg(c.stable, 0.05, 150)),
  depth: (c) => (c.tvl == null ? null : lg(c.tvl, 0.01, 60)),
  trading: (c) => (c.dex == null ? null : lg(c.dex, 0.05, 80)),
  speed: (c) => (c.block == null ? null : lg(12 / c.block, 1, 120)),
  openness: (c) => (c.prod == null ? null : c.prod === "permissioned" ? 1 : clamp((5 * Math.log10(c.prod)) / 3, 0, 5)),
  cost: (c) => (c.fee == null ? null : c.fee === 0 ? 5 : lg(1 / c.fee, 1, 1e4)),
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let pick = "bnb", naRule = "neutral";
  const CRIT = [
    ["usage", T("使用（稳定币）", "Usage (stablecoins)"), 3], ["depth", T("DeFi 深度（TVL）", "DeFi depth (TVL)"), 2],
    ["trading", T("交易（30 天 DEX）", "Trading (DEX 30 d)"), 1], ["speed", T("速度（出块时间）", "Speed (block time)"), 2],
    ["openness", T("开放度（出块者数量）", "Openness (producers)"), 3], ["cost", T("成本（每笔转账）", "Cost (per transfer)"), 2],
  ];
  const cardLabels = [T("问题", "Problem"), T("设计", "Design"), T("代币", "Token"), T("现状（有日期）", "Running today (dated)"), T("取舍", "Trade-offs"), "Harbor"];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("网络卡片与加权评分（数据截至 2026-09-27）", "Network cards and a weighted scorecard (data as of 2026-09-27)")}</div>
    <div class="demo-row"><span class="demo-label">${T("看哪张卡片", "Card")}</span>
      ${seg("on-card", Object.keys(CARDS).map((k) => [k, CHAINS.find((c) => c.id === k).name]), pick)}</div>
    <div class="on-card"></div>
    <div class="demo-label" style="margin-top:14px">${T("你的权重（0 = 不在乎）", "Your weights (0 = don't care)")}</div>
    <div class="demo-grid-3">${CRIT.map(([id, lab, w]) => slider("on-w-" + id, lab, 0, 5, 1, w)).join("")}</div>
    <div class="demo-row"><span class="demo-label">${T("缺失数据（n/a）怎么算", "Score missing data (n/a) as")}</span>
      ${seg("on-na", [["neutral", T("中性 2.5 分", "neutral 2.5")], ["zero", T("0 分（缺数据即减分）", "0 (missing data counts against)")]], naRule)}</div>
    <div class="on-math"></div>
    <div class="on-rank"></div>
    <div class="on-table"></div>
    <p class="demo-tip">${T("试试：把“开放度”权重拉到 5、其余调低，再把缺失数据改成 0 分——排名大变。分数只是把判断写明白的工具：输入有日期，权重是你的，n/a 本身也是信息。", "Try it: push “openness” to 5 and lower the rest, then score missing data as 0 — the ranking changes a lot. A score only makes a judgment explicit: the inputs are dated, the weights are yours, and n/a is information too.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const fmtB = (v) => (v == null ? "n/a" : v >= 1 ? "$" + v.toFixed(v >= 10 ? 1 : 2) + "B" : "$" + Math.round(v * 1000) + "M");
  const fmtFee = (v) => (v == null ? "n/a" : v === 0 ? T("$0（USD₮ 转账）", "$0 (USD₮ transfers)") : "$" + v);
  const fmtProd = (c) => (c.prod == null ? "n/a" : c.prod === "permissioned" ? T("许可制", "permissioned") : c.prod.toLocaleString("en-US") + (c.id === "eth" ? T("（验证者记录）", " (validator records)") : c.id === "bnb" ? T("（每纪元出块者）", " (producers per epoch)") : ""));
  let W = {};
  const drawCard = () => {
    const lines = CARDS[pick][en ? "en" : "zh"];
    $(".on-card").innerHTML = `<div class="kv">${lines.map((l, i) => `<span class="k">${cardLabels[i]}</span><span class="v">${esc(l)}</span>`).join("")}</div>`;
  };
  const draw = () => {
    const rows = CHAINS.map((c) => {
      let num = 0, den = 0, na = 0;
      for (const [id] of CRIT) {
        const w = W["on-w-" + id] || 0; let s = SCORERS[id](c);
        if (s == null) { na++; s = naRule === "neutral" ? 2.5 : 0; }
        num += w * s; den += w;
      }
      return { c, S: den ? num / den : 0, na };
    }).sort((a, b) => b.S - a.S);
    const top = rows[0];
    const parts = CRIT.map(([id]) => ({ w: W["on-w-" + id] || 0, s: SCORERS[id](top.c) ?? (naRule === "neutral" ? 2.5 : 0) })).filter((p) => p.w > 0);
    $(".on-math").innerHTML = parts.length ? mathLine(String.raw`S_{\text{${top.c.name}}} = \frac{${parts.map((p) => String.raw`${p.w} \times ${p.s.toFixed(1)}`).join(" + ")}}{${parts.reduce((a, p) => a + p.w, 0)}} = ${top.S.toFixed(2)}`) : "";
    $(".on-rank").innerHTML = meters(rows.map((r) => [r.c.name + (r.c.ref ? T("（参照）", " (ref.)") : ""), r.S, 5, r.c.id === pick ? 0 : r.c.ref ? 5 : 1, r.S.toFixed(2) + (r.na ? ` · ${r.na} n/a` : "")]));
    $(".on-table").innerHTML = `<table><thead><tr><th>${T("链", "Chain")}</th><th>${T("稳定币", "Stablecoins")}</th><th>TVL</th><th>${T("30 天 DEX", "DEX 30 d")}</th><th>${T("出块", "Block")}</th><th>${T("出块者", "Producers")}</th><th>${T("每笔转账", "Per transfer")}</th></tr></thead><tbody>${CHAINS.map((c) => `<tr class="${c.id === pick ? "hl" : ""}"><td>${c.name}</td><td>${fmtB(c.stable)}</td><td>${fmtB(c.tvl)}</td><td>${fmtB(c.dex)}</td><td>${c.block == null ? "n/a" : c.block + " s"}</td><td>${fmtProd(c)}</td><td>${fmtFee(c.fee)}</td></tr>`).join("")}</tbody></table><p class="demo-meta">${T("来源：DefiLlama、实时 RPC、官方文档（2026-09-27）；Solana 每笔费用只算 5,000 lamports 基础费（按 124 美元/SOL 推算）；以太坊为 growthepie 的中位交易成本；Plasma 的 0 美元仅指 USD₮ 转账。", "Sources: DefiLlama, live RPC, official docs (2026-09-27). Solana's fee is the 5,000-lamport base fee only (derived at $124 per SOL); Ethereum's is growthepie's median transaction cost; Plasma's $0 applies to USD₮ transfers only.")}</p>`;
  };
  bindSliders(root, Object.fromEntries(CRIT.map(([id]) => ["on-w-" + id, (v) => String(v)])), (v) => { W = v; draw(); });
  onSeg(root, "on-card", (v) => { pick = v; drawCard(); draw(); });
  onSeg(root, "on-na", (v) => { naRule = v; draw(); });
  drawCard();
}
