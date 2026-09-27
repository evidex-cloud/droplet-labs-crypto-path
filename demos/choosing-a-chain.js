// choosing-a-chain — Harbor's chain chooser: gates × weighted score S_j = G_j·Σ w_i s_ij / Σ w_i.
// Scores (0–5) are Harbor's judgments, each backed by a dated fact from the course fact sheets (late Sept 2026);
// the reader sets the weights and the gates. "Flip analysis" shows, for every criterion, the single weight change that
// would let the runner-up tie the leader. Chain security numbers use _defi.costToAttack. No network.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, meters, mathLine, stats, esc, fmt } from "./_viz.js";

const CRIT = [
  ["sec", "安全与退出", "Security and exit"], ["cost", "每次操作成本", "Cost per action"], ["speed", "速度", "Speed"],
  ["users", "用户与流动性", "Users and liquidity"], ["tool", "工具与代码复用", "Tooling and code reuse"], ["comp", "可组合性", "Composability"],
  ["dec", "去中心化", "Decentralization"], ["reg", "监管处境", "Regulatory posture"], ["road", "路线图稳定性", "Roadmap stability"],
];
const ETH_ATTACK = D.costToAttack({ totalStake: 43.4e6, fraction: 1 / 3, price: 2700 }).usd;
const SOL_ATTACK = D.costToAttack({ totalStake: 437.5e6, fraction: 1 / 3, price: 125 }).usd;
const APP_ATTACK = D.costToAttack({ totalStake: 30e6, fraction: 1 / 3, price: 0.02 }).usd;
const B = (v) => "$" + fmt(v, 4);

// s: scores in CRIT order; g: gates [contracts, native USDC, free exit]; ev: evidence per criterion [zh, en]
const CHAINS = [
  { id: "eth", name: ["以太坊 L1", "Ethereum L1"], s: [5, 1, 2, 5, 5, 5, 5, 4, 4], g: [1, 1, 1], ev: [
    [`腐化三分之一约需 ${B(ETH_ATTACK)}（4,340 万 ETH × 2,700 美元）`, `≈ ${B(ETH_ATTACK)} to corrupt a third (43.4M ETH × $2,700)`],
    ["中位交易 0.044 美元（2026-09-26）；平静时每人每月约 0.60 美元", "median tx $0.044 (2026-09-26); about $0.60 per player-month when quiet"],
    ["12 秒一个插槽；约 12.8 分钟最终确定", "12 s slots; finality about 12.8 min"],
    ["稳定币 1,626 亿美元；DeFi TVL 538 亿美元", "$162.6B of stablecoins; $53.8B DeFi TVL"],
    ["EVM 的参照实现", "the reference EVM"], ["最深的 DeFi", "the deepest DeFi"],
    ["约 89 万验证者、多客户端（数据质量一般）", "about 890k validators, several clients (data quality is poor)"],
    ["有 ETH 现货 ETF；中立的基础层", "spot ETH ETFs; a neutral base layer"], ["Glamsterdam 目标 2026 年第四季度，尚未上线", "Glamsterdam targeted Q4 2026, not live"],
  ] },
  { id: "base", name: ["Base", "Base"], s: [4, 5, 5, 5, 5, 4, 2, 4, 3], g: [1, 1, 1], ev: [
    ["第 1 阶段；委员会可即时升级；强制打包 12 小时；提款 5 天（两套证明一致约 1 天）", "Stage 1; council can upgrade instantly; forced inclusion 12 h; withdrawals 5 d (≈ 1 d with two proofs)"],
    ["中位交易 0.0010 美元；每人每月约 0.049 美元", "median tx $0.0010; about $0.049 per player-month"],
    ["2 秒出块，200 毫秒 Flashblocks", "2 s blocks, 200 ms Flashblocks"],
    ["保障价值 164.9 亿美元；稳定币 49.7 亿美元；30 天 DEX 成交 270 亿美元", "$16.49B secured; $4.97B stablecoins; $27.0B DEX volume in 30 d"],
    ["EVM：Harbor 的代码原样可用", "EVM: Harbor's code as is"], ["大型 L2 DeFi；与 L1 不在同一区块内组合", "large L2 DeFi; not same-block with L1"],
    ["一个排序器（Coinbase）；2025 年 8 月停 33 分钟，2026 年 6 月停 116 + 20 分钟", "one sequencer (Coinbase); halted 33 min (Aug 2025) and 116 + 20 min (Jun 2026)"],
    ["原生 USDC；运营方是美国上市公司，可能被要求过滤", "native USDC; a US-listed operator could be compelled to filter"],
    ["2026 年 2 月起自建技术栈；网络代币“在探索”", "own stack since Feb 2026; a network token is being \"explored\""],
  ] },
  { id: "arb", name: ["Arbitrum One", "Arbitrum One"], s: [4, 4, 5, 4, 5, 4, 3, 4, 4], g: [1, 1, 1], ev: [
    ["第 1 阶段；BoLD；9-of-12 委员会；退出窗口约 10 天；强制打包 24 小时；提款 6 天 8 小时", "Stage 1; BoLD; 9-of-12 council; exit window ≈ 10 d; forced inclusion 24 h; withdrawals 6 d 8 h"],
    ["中位交易 0.0046 美元", "median tx $0.0046"], ["0.25 秒出块", "0.25 s blocks"],
    ["保障价值 117.6 亿美元；稳定币 46.4 亿美元", "$11.76B secured; $4.64B stablecoins"],
    ["EVM", "EVM"], ["大型 DeFi", "large DeFi"],
    ["DAO 治理、无需许可的证明；仍是单一排序器（Timeboost）", "DAO governance and permissionless proofs; still a single sequencer (Timeboost)"],
    ["原生 USDC", "native USDC"], ["Nitro 技术栈稳定", "a stable Nitro stack"],
  ] },
  { id: "sol", name: ["Solana", "Solana"], s: [3, 5, 5, 4, 1, 4, 3, 4, 3], g: [1, 1, 1], ev: [
    [`腐化三分之一约需 ${B(SOL_ATTACK)}（4.375 亿 SOL × 125 美元）；2024-02-06 后无全网停机`, `≈ ${B(SOL_ATTACK)} to corrupt a third (437.5M SOL × $125); no full halt since 2024-02-06`],
    ["平静时 5,200 lamports ≈ 0.00065 美元", "5,200 lamports when quiet ≈ $0.00065"], ["250 毫秒插槽；约 8 秒最终确定（推算）", "250 ms slots; about 8 s to finalized (derived)"],
    ["稳定币 175.3 亿美元；DEX 成交量第一（30 天 767 亿美元）", "$17.53B stablecoins; most DEX volume ($76.7B in 30 d)"],
    ["要用 Rust/Anchor 重写；玩家换钱包", "a Rust/Anchor rewrite; players need new wallets"], ["DeFi 丰富，但不在 Harbor 的 Base 合约旁边", "rich DeFi, but not next to Harbor's Base contracts"],
    ["687 个验证者；前 18 个投票账户超过三分之一；Agave 约占 85%", "687 validators; top 18 vote accounts hold > ⅓; Agave ≈ 85%"],
    ["原生 USDC；美国现货 SOL 产品自 2025 年 10 月交易", "native USDC; US spot SOL products since Oct 2025"], ["Alpenglow 迁移预计 2026 年 10 月，尚未上线", "Alpenglow migration expected Oct 2026, not live"],
  ] },
  { id: "hl", name: ["HyperEVM", "HyperEVM"], s: [2, 3, 4, 3, 4, 3, 2, 2, 3], g: [1, 1, 1], ev: [
    ["27 个活跃验证者；没有自动罚没", "27 active validators; no automatic slashing"], ["资料里没有手续费数据（按中性 3 分计）", "no fee data in our sources (scored neutral, 3)"],
    ["一个区块即最终；HyperEVM 快块 1 秒", "one-block finality; HyperEVM fast blocks every 1 s"], ["Hyperliquid 上约 75.6 亿美元 USDC，主要是交易者", "about $7.56B of USDC on Hyperliquid, mostly traders"],
    ["EVM（HyperEVM）", "EVM (HyperEVM)"], ["订单簿预编译；少有游戏相关 DeFi", "order-book precompiles; little game DeFi"],
    ["5 个基金会验证者约占 48% 质押", "5 foundation validators hold ≈ 48% of stake"], ["美国准入未获批；有朝鲜相关资金流的报道", "US access not approved; DPRK-linked flows reported"],
    ["HIP-3/HIP-4 变化很快", "HIP-3/HIP-4 changing fast"],
  ] },
  { id: "app", name: ["Harbor 应用链", "Harbor app-chain"], s: [1, 2, 4, 1, 2, 1, 1, 2, 2], g: [1, 0, 0], ev: [
    [`腐化三分之一约需 ${B(APP_ATTACK)}（30% 的 HBR 质押，0.02 美元）`, `≈ ${B(APP_ATTACK)} to corrupt a third (30% of HBR staked at $0.02)`],
    ["5,000 名玩家时每人每月约 1 美元（假设每月固定 5,000 美元）", "≈ $1 per player-month at 5,000 players (assuming $5,000/month fixed)"],
    ["单轮 BFT 最终性", "single-round BFT finality"], ["没有：一切都要桥进来", "none: everything bridged in"],
    ["Cosmos SDK 或 Avalanche L1：要运维一条新链", "Cosmos SDK or an Avalanche L1: a new network to run"], ["旁边没有 DeFi", "no DeFi next door"],
    ["Harbor 自己的验证者", "Harbor's own validators"], ["Harbor 成了网络运营方", "Harbor becomes a network operator"],
    ["Neutron 治理攻击与 Cosmos Hub 停机（2026 年 9 月）", "Neutron governance attack and a Cosmos Hub halt (Sep 2026)"],
  ] },
];
const GATES = [["g1", "G1 合约", "G1 contracts"], ["g2", "G2 原生 USDC", "G2 native USDC"], ["g3", "G3 自由退出", "G3 free exit"]];
const PRESETS = {
  harbor: [5, 4, 3, 4, 3, 3, 2, 2, 2],
  defi: [5, 1, 2, 5, 3, 5, 4, 3, 3],
  pay: [3, 5, 5, 5, 2, 1, 2, 5, 3],
  trade: [3, 4, 5, 4, 2, 3, 1, 1, 2],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (p) => (en ? p[1] : p[0]);
  let preset = "harbor", detail = "base";
  const gatesOn = { g1: "on", g2: "on", g3: "on" };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("选链器：门槛 × 加权评分（数据截至 2026 年 9 月下旬）", "Chain chooser: gates × weighted score (data as of late September 2026)")}</div>
    <div class="demo-row"><span class="demo-label">${T("权重预设", "Weight preset")}</span>
      ${seg("cc-preset", [["harbor", T("Harbor（游戏 + DAO）", "Harbor (game + DAO)")], ["defi", T("高价值 DeFi", "high-value DeFi")], ["pay", T("支付应用", "payments app")], ["trade", T("交易场所", "trading venue")]], preset)}</div>
    <div class="demo-grid-3">${CRIT.map(([k, zh, e], i) => slider("cc-w-" + k, en ? e : zh, 0, 5, 1, PRESETS.harbor[i])).join("")}</div>
    <div class="demo-row">${GATES.map(([k, zh, e]) => `<span class="demo-label">${en ? e : zh}</span>${seg("cc-" + k, [["on", T("执行", "enforce")], ["off", T("忽略", "ignore")]], "on")}`).join("")}</div>
    <div class="cc-stats"></div>
    <div class="cc-math"></div>
    <div class="cc-rank"></div>
    <div class="cc-flip"></div>
    <div class="demo-row"><span class="demo-label">${T("看证据", "Evidence for")}</span>
      ${seg("cc-detail", CHAINS.map((c) => [c.id, L(c.name)]), detail)}</div>
    <div class="cc-ev"></div>
    <p class="demo-tip">${T("看什么：Base 和 Arbitrum 之间只差不到一个分数，“翻转分析”告诉你要把哪个权重改多少才能让它们打平；关掉门槛，应用链才重新出现在榜上。分数是 Harbor 的判断，每个都附有日期明确的事实。", "What to notice: Base and Arbitrum are less than one score apart, and the flip analysis shows which weight must move how far to tie them; switch the gates off and only then does the app-chain reappear. Scores are Harbor's judgments, each tied to a dated fact.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let w = {};
  const setWeights = (arr) => { CRIT.forEach(([k], i) => { root.querySelector("#cc-w-" + k).value = arr[i]; }); rerun(); };
  const draw = () => {
    const wv = CRIT.map(([k]) => w["cc-w-" + k]);
    const sw = wv.reduce((a, b) => a + b, 0) || 1;
    const scored = CHAINS.map((c) => {
      const num = c.s.reduce((a, s, i) => a + s * wv[i], 0);
      const gate = GATES.every(([k], j) => gatesOn[k] === "off" || c.g[j] === 1) ? 1 : 0;
      return { c, num, raw: num / sw, S: gate * (num / sw), gate };
    }).sort((a, b) => b.S - a.S || b.raw - a.raw);
    const [top, second] = scored;
    $(".cc-stats").innerHTML = stats([
      [T("第一", "Leader"), `${L(top.c.name)} · ${top.S.toFixed(2)}`, "acc"],
      [T("第二", "Runner-up"), `${L(second.c.name)} · ${second.S.toFixed(2)}`],
      [T("差距", "Gap"), (top.S - second.S).toFixed(2), top.S - second.S < 0.25 ? "neg" : "pos"],
      [T("被门槛淘汰", "Gated out"), String(scored.filter((x) => !x.gate).length)],
    ]);
    const terms = top.c.s.map((s, i) => String(wv[i] * s)).join(" + "); // w_i · s_ij, as in the lesson's example
    $(".cc-math").innerHTML = mathLine(String.raw`S_{\text{${L(top.c.name).replace(/[{}\\$&#%_^~]/g, "")}}} = ${top.gate} \cdot \frac{${terms}}{${sw}} = \frac{${top.num}}{${sw}} = ${top.S.toFixed(2)}`);
    $(".cc-rank").innerHTML = meters(scored.map((x, i) => [L(x.c.name) + (x.gate ? "" : T("（被门槛淘汰）", " (gated out)")), x.gate ? x.S : x.raw, 5, x.gate ? (i === 0 ? 0 : 1) : 2, x.gate ? x.S.toFixed(2) : `(${x.raw.toFixed(2)})`]));
    // flip analysis between the two best gated-in chains
    const alive = scored.filter((x) => x.gate);
    let flipHtml = "";
    if (alive.length >= 2) {
      const a = alive[0], b = alive[1], Dn = a.num - b.num;
      const items = CRIT.map(([k, zh, e], i) => {
        const d = b.c.s[i] - a.c.s[i];
        if (d === 0) return null;
        const delta = Dn / d; // change in w_i that makes the numerators equal
        const target = wv[i] + delta;
        const ok = target >= 0 && target <= 5;
        return { name: en ? e : zh, from: wv[i], target, ok };
      }).filter(Boolean).filter((x) => x.target >= 0).sort((x, y) => Math.abs(x.target - x.from) - Math.abs(y.target - y.from));
      flipHtml = `<div class="demo-label">${T(`翻转分析：要让 ${L(b.c.name)} 追平 ${L(a.c.name)}，单独改一个权重`, `Flip analysis: one weight change that lets ${L(b.c.name)} tie ${L(a.c.name)}`)}</div>` +
        (items.length ? `<table><tbody>${items.map((x) => `<tr${x.ok ? ' class="hl"' : ""}><td>${x.name}</td><td>${x.from} → ${x.target.toFixed(1)}</td><td>${x.ok ? `<span class="tag ok">${T("滑块范围内", "within the sliders")}</span>` : `<span class="tag bad">${T("超出 0–5", "outside 0–5")}</span>`}</td></tr>`).join("")}</tbody></table>` : `<p class="demo-meta">${T("没有单个权重能翻转排名。", "No single weight can flip the ranking.")}</p>`);
    }
    $(".cc-flip").innerHTML = flipHtml;
    const c = CHAINS.find((x) => x.id === detail);
    $(".cc-ev").innerHTML = `<table><thead><tr><th>${T("标准", "Criterion")}</th><th>${T("分", "Score")}</th><th>${T("证据（有日期）", "Evidence (dated)")}</th></tr></thead><tbody>${CRIT.map(([k, zh, e], i) => `<tr><td>${en ? e : zh}</td><td><span class="tag ${c.s[i] >= 4 ? "ok" : c.s[i] <= 2 ? "bad" : ""}">${c.s[i]}</span></td><td>${esc(L(c.ev[i]))}</td></tr>`).join("")}<tr><td>${T("门槛", "Gates")}</td><td></td><td>${GATES.map(([k, zh, e], j) => `${en ? e : zh}: ${c.g[j] ? "✓" : "✗"}`).join(" · ")}</td></tr></tbody></table>`;
  };
  const rerun = bindSliders(root, Object.fromEntries(CRIT.map(([k]) => ["cc-w-" + k, (v) => String(v)])), (vals) => { w = vals; draw(); });
  onSeg(root, "cc-preset", (v) => { preset = v; setWeights(PRESETS[v]); });
  GATES.forEach(([k]) => onSeg(root, "cc-" + k, (v) => { gatesOn[k] = v; draw(); }));
  onSeg(root, "cc-detail", (v) => { detail = v; draw(); });
}
