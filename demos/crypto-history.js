// crypto-history — an interactive timeline: pick an era → what was invented, what broke, the lesson, one number computed
// live, what it means for Harbor, and the lessons in this course that go deeper. Dates and amounts come from the course
// fact sheets (as of September 2026); the numbers are recomputed here from those inputs.
import { COURSE } from "../content/manifest.js?v=1";
import { seg, onSeg, tex, esc, fmt } from "./_viz.js";

const ERAS = [
  { id: "e1", years: "1982–2008", zh: "需要银行的数字现金", en: "Digital cash that needed a bank",
    inv: ["盲签名让付款可以保密；Hashcash 把工作量证明做成了实用的反垃圾邮件“邮票”。", "Blind signatures made payments private; Hashcash turned proof of work into a practical anti-spam stamp."],
    broke: ["每种设计都依赖一个发行方；DigiCash 在 1998 年破产。", "Every design relied on an issuer; DigiCash went bankrupt in 1998."],
    lesson: ["没有可信第三方，就没人能阻止同一枚币被花两次。", "Without a trusted party, nobody could stop the same coin being spent twice."],
    harbor: ["Harbor 的付款不应依赖某一家公司的善意。", "Harbor's payments shouldn't depend on one company's goodwill."],
    events: [["1982", "Chaum 发表盲签名", "Chaum's blind signatures"], ["1990s", "DigiCash 试点；1998 年破产", "DigiCash pilots; bankrupt in 1998"], ["1997", "Adam Back 的 Hashcash", "Adam Back's Hashcash"], ["1998", "b-money 与 bit gold 的设想", "b-money and bit gold proposed"]],
    num: (T) => [String.raw`\E[\text{${T("尝试次数", "tries")}}] = 2^{20} = 1{,}048{,}576`, "Hashcash 要求 20 个前导零比特时的平均尝试次数；核验只要 1 次哈希。", "Average tries for a Hashcash stamp with 20 leading zero bits; checking it takes one hash."],
    links: ["hashes", "signatures", "pow-pos"] },
  { id: "e2", years: "2008–2014", zh: "不要银行的钱", en: "Money without a bank",
    inv: ["比特币：工作量证明决定谁写下一个区块，陌生人第一次能共享一本账。", "Bitcoin: proof of work decides who writes the next block, so strangers can share one ledger."],
    broke: ["协议没坏，托管方坏了：Mt. Gox 在 2014 年倒闭。", "The protocol held; a custodian failed: Mt. Gox collapsed in 2014."],
    lesson: ["不是你的私钥，就不是你的币。", "Not your keys, not your coins."],
    harbor: ["Harbor 永远不替玩家保管资金：玩家从自己的钱包付款。", "Harbor never holds players' funds: players pay from their own wallets."],
    events: [["2008-10-31", "比特币论文发布", "Bitcoin paper posted"], ["2009-01-03", "创世区块", "Genesis block"], ["2014-02", "Mt. Gox 暂停提现、倒闭；约 85 万 BTC 据报失踪", "Mt. Gox halts withdrawals and fails; ~850,000 BTC reported missing"]],
    num: () => [String.raw`\frac{850{,}000}{21{,}000{,}000} = ${(850000 / 21e6 * 100).toFixed(2)}\%`, "Mt. Gox 据报丢失的 BTC 占比特币总量上限的比例。", "Share of bitcoin's 21M cap reported missing at Mt. Gox."],
    links: ["consensus-problem", "pow-pos", "custody"] },
  { id: "e3", years: "2013–2016", zh: "一台世界计算机", en: "A world computer",
    inv: ["以太坊：任何人都能部署智能合约，共享状态变得可编程。", "Ethereum: anyone can deploy a smart contract; the shared state becomes programmable."],
    broke: ["The DAO 的重入漏洞被利用，360 万 ETH 被抽走。", "The DAO's reentrancy bug was exploited; 3.6M ETH drained."],
    lesson: ["代码运行在社会共识之中；硬分叉之后，少数派保留了以太坊经典。", "Code runs inside a social consensus; after the hard fork the minority kept Ethereum Classic."],
    harbor: ["合约上线前先测试、先审计；代码漏洞是永久的。", "Test and audit contracts before launch; code bugs are permanent."],
    events: [["2013", "以太坊白皮书", "Ethereum whitepaper"], ["2015-07-30", "以太坊上线", "Ethereum launches"], ["2016-06-17", "The DAO 被抽走 360 万 ETH", "The DAO drained of 3.6M ETH"], ["2016-07-20", "第 1,920,000 块硬分叉；以太坊经典延续", "Hard fork at block 1,920,000; Ethereum Classic continues"]],
    num: () => [String.raw`\frac{3.6\text{M}}{11.5\text{M}} = ${(3.6 / 11.5 * 100).toFixed(1)}\%`, "The DAO 被抽走的 ETH 占其持有量的比例。", "Share of The DAO's ETH that was drained."],
    links: ["smart-contracts", "vulnerabilities", "securities-law"] },
  { id: "e4", years: "2017–2021", zh: "繁荣：代币、DeFi 与 NFT", en: "Booms: tokens, DeFi and NFTs",
    inv: ["ERC-20 代币、自动做市商、借贷市场、空投、NFT。", "ERC-20 tokens, automated market makers, lending markets, airdrops, NFTs."],
    broke: ["多数 ICO 项目失败；Parity 钱包漏洞；闪电贷攻击；跨链桥被盗。", "Most ICO projects failed; Parity wallet bugs; flash-loan attacks; bridge hacks."],
    lesson: ["卖代币会引出证券问题；可组合性也意味着风险共担。", "Selling tokens raises securities questions; composability means shared risk."],
    harbor: ["不搞承诺收益的代币发售；如果发 HBR，就诚实地设计分配。", "No token sale that promises profits; if HBR launches, design its distribution honestly."],
    events: [["2017", "ICO 热潮；EOS 一年筹约 40 亿美元", "ICO boom; EOS raises ~$4B over a year"], ["2017-09-04", "中国禁止 ICO", "China bans ICOs"], ["2017", "Parity 多签漏洞：153,037 ETH 被盗，50 多万 ETH 被冻结", "Parity multisig bugs: 153,037 ETH stolen, 500,000+ ETH frozen"], ["2020-02", "针对 bZx 的首批闪电贷攻击", "First flash-loan attacks on bZx"], ["2020-09-16", "UNI 空投：每个地址 400 UNI", "UNI airdrop: 400 UNI per address"], ["2021", "至少 442 亿美元流入 NFT 合约", "At least $44.2B sent to NFT contracts"], ["2021-08", "Poly Network 约 6.11 亿美元（大多归还）", "Poly Network ~$611M (mostly returned)"]],
    num: () => [String.raw`400 \times 251{,}534 = ${(400 * 251534).toLocaleString("en-US").replace(/,/g, "{,}")}\ \text{UNI}`, "UNI 空投：约 251,534 个地址，每个 400 UNI，约占 10 亿总量的 10%。", "The UNI airdrop: about 251,534 addresses × 400 UNI, about 10% of the 1B supply."],
    links: ["launch-mechanisms", "defi-intro", "nft-markets", "airdrops"] },
  { id: "e5", years: "2022", zh: "失信之年，以及合并", en: "Broken promises, and the Merge",
    inv: ["合并：以太坊转向权益证明，能耗降约 99.95%。", "The Merge: Ethereum moves to proof of stake; energy use falls ~99.95%."],
    broke: ["Terra 螺旋归零；Celsius 与 FTX 倒闭；跨链桥被盗。", "Terra spirals to zero; Celsius and FTX fail; bridges hacked."],
    lesson: ["托管、杠杆、反身性：同样三种失败模式。", "Custody, leverage, reflexivity: the same three failure modes."],
    harbor: ["不承诺收益，不加杠杆，不设计自己撑自己的代币。", "No yield promises, no leverage, no token that props itself up."],
    events: [["2022-02", "Wormhole 3.26 亿美元", "Wormhole $326M"], ["2022-03", "Ronin 约 6.24 亿美元", "Ronin ~$624M"], ["2022-05", "UST 峰值 187.7 亿美元后崩溃", "UST collapses from an $18.77B peak"], ["2022-06/07", "Celsius 冻结提现、破产", "Celsius freezes withdrawals, goes bankrupt"], ["2022-09-15", "合并", "The Merge"], ["2022-11", "FTX 崩溃、破产", "FTX collapses, goes bankrupt"]],
    num: () => { const pow = 2 * 6500 * 365, pos = 166.3 * Math.sqrt(43.4e6); return [String.raw`\frac{I_{\text{PoW}}}{I_{\text{PoS}}} \approx \frac{${fmt(pow, 2)}}{${fmt(pos, 2)}} \approx ${(pow / pos).toFixed(1)}`, "合并前后每年新发行 ETH 之比（挖矿 2 ETH/块 × 6,500 块/天；质押 166.3√N，N = 4,340 万）。", "Yearly new ETH before vs after the Merge (mining 2 ETH/block × 6,500 blocks/day; staking 166.3√N with N = 43.4M)."]; },
    links: ["stablecoin-designs", "custody", "pow-pos", "bridges"] },
  { id: "e6", years: "2023–2025", zh: "机构与法律进场", en: "Institutions and laws arrive",
    inv: ["blob 让 L2 变便宜；现货 ETF；EIP-7702；GENIUS 稳定币法。", "Blobs make L2s cheap; spot ETFs; EIP-7702; the GENIUS stablecoin law."],
    broke: ["USDC 因银行倒闭短暂脱锚；Bybit 被盗约 15 亿美元；190 亿美元连环清算。", "USDC briefly depegs as a bank fails; Bybit loses ~$1.5B; a $19B liquidation cascade."],
    lesson: ["盗窃转向私钥和基础设施；推动崩盘的是杠杆。", "Theft shifts to keys and infrastructure; leverage drives the crashes."],
    harbor: ["管理员私钥放进多签和时间锁；签名前核对到底签的是什么。", "Put admin keys behind a multisig and timelock; verify what signers actually sign."],
    events: [["2023-03", "USDC 跌至 0.8767 美元（SVB）", "USDC falls to $0.8767 (SVB)"], ["2024-01-11", "美国现货比特币 ETF", "US spot bitcoin ETFs"], ["2024-03-13", "Dencun：blob", "Dencun: blobs"], ["2024-07-23", "美国现货以太币 ETF", "US spot ether ETFs"], ["2025-02-21", "Bybit 被盗约 15 亿美元", "Bybit theft, ~$1.5B"], ["2025-05-07", "Pectra（EIP-7702）", "Pectra (EIP-7702)"], ["2025-07-18", "GENIUS 法案签署", "GENIUS Act signed"], ["2025-10-10", "超 190 亿美元仓位被清算", "$19B+ of positions liquidated"], ["2025-12-03", "Fusaka（PeerDAS）", "Fusaka (PeerDAS)"]],
    num: () => [String.raw`\frac{1.5}{3.4} = ${(1.5 / 3.4 * 100).toFixed(0)}\%`, "Bybit 一案占 2025 年全年被盗金额（超过 34 亿美元，Chainalysis）的比例。", "Bybit's share of all funds stolen in 2025 (over $3.4B, Chainalysis)."],
    links: ["stablecoins", "rollups", "institutions", "hack-casebook"] },
  { id: "e7", years: "2026", zh: "2026 年至今", en: "2026 so far",
    inv: ["稳定币专用链（Tempo、Arc）；Aave v4；预测市场爆发。", "Stablecoin chains (Tempo, Arc); Aave v4; prediction markets boom."],
    broke: ["Drift、KelpDAO、Liquid 各损失约 3 亿美元，都来自私钥或基础设施。", "Drift, KelpDAO and Liquid each lost ~$300M, all through keys or infrastructure."],
    lesson: ["法律在各地分化：MiCA 全面落地，CLARITY 在美国参议院受挫。", "Law diverges by place: MiCA fully applies, CLARITY stalls in the US Senate."],
    harbor: ["关注玩家所在地的法律；选择安全模型清楚的链。", "Watch the law where players live; pick a chain with a clear security model."],
    events: [["03-18", "Tempo 主网", "Tempo mainnet"], ["03-30", "Aave v4 上线", "Aave v4 live"], ["04-01", "Drift 约 2.85 亿美元", "Drift ~$285M"], ["04-10", "香港首批稳定币牌照", "Hong Kong's first stablecoin licenses"], ["04-18", "KelpDAO rsETH 约 2.9 亿美元", "KelpDAO rsETH ~$290M"], ["07-01", "MiCA 过渡期结束", "MiCA transition ends"], ["09-06", "Liquid 约 3.2 亿美元（大多归还）", "Liquid ~$320M (mostly returned)"], ["09-15", "CLARITY 终止辩论投票 49–50 失败", "CLARITY fails cloture 49–50"], ["09-16", "Arc 主网", "Arc mainnet"], ["09-17", "SEC 代币化股票创新豁免", "SEC innovation exemption for tokenized stocks"], ["10-06", "Glamsterdam 上 Sepolia（计划）", "Glamsterdam on Sepolia (scheduled)"]],
    num: () => [String.raw`\frac{183.75 + 76.50}{311.60} = ${((183.75 + 76.5) / 311.6 * 100).toFixed(1)}\%`, "USDT 与 USDC 合计占全部美元稳定币的比例（DefiLlama，2026 年 9 月 27 日，单位十亿美元）。", "USDT and USDC's combined share of all dollar stablecoins (DefiLlama, Sept 27, 2026, in $B)."],
    links: ["landscape-2026", "regulation", "prediction-markets", "ethereum-roadmap"] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  let cur = "e1";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("时间线：每个时代发明了什么、弄坏了什么", "Timeline: what each era invented, and what it broke")}</div>
    <div class="demo-row">${seg("chi-era", ERAS.map((e) => [e.id, e.years]), cur)}</div>
    <div class="chi-body"></div>
    <p class="demo-tip">${T("试试：按时间顺序点一遍，留意“弄坏了什么”那一栏：托管、杠杆、反身性这三种失败模式一再出现，而每个时代的“教训”都变成了 Harbor 的一条设计规则。", "Try it: click through in order and watch the “what broke” column: custody, leverage and reflexivity keep coming back, and each era's lesson becomes one of Harbor's design rules.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const e = ERAS.find((x) => x.id === cur), [latex, capZh, capEn] = e.num(T);
    $(".chi-body").innerHTML = `<div class="demo-block"><div class="demo-label">${e.years} · <b>${T(e.zh, e.en)}</b></div>
      <div class="cmp-3">
        <div class="cmp-cell hl"><h5>${T("发明了什么", "Invented")}</h5>${T(e.inv[0], e.inv[1])}</div>
        <div class="cmp-cell cold"><h5>${T("弄坏了什么", "Broke")}</h5>${T(e.broke[0], e.broke[1])}</div>
        <div class="cmp-cell"><h5>${T("教训", "Lesson")}</h5>${T(e.lesson[0], e.lesson[1])}</div>
      </div></div>
      <div class="demo-grid">
        <div class="demo-block"><div class="demo-label">${T("大事记", "Events")}</div><div class="tl">${e.events.map(([d, zh, enT]) => `<div class="tl-item"><span class="when">${d}</span>${esc(T(zh, enT))}</div>`).join("")}</div></div>
        <div class="demo-block"><div class="demo-label">${T("这个时代的一个数字", "One number from this era")}</div>${tex(latex, true)}<p class="demo-out-sm">${T(capZh, capEn)}</p>
          <div class="detail"><b>${T("对 Harbor 意味着什么", "What it means for Harbor")}</b><br>${T(e.harbor[0], e.harbor[1])}</div>
          <div class="demo-label" style="margin-top:10px">${T("本课程里深入讲它的课", "Lessons that go deeper")}</div>
          ${e.links.filter((id) => LES.has(id)).map((id) => { const l = LES.get(id); return `<div><a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a></div>`; }).join("")}
        </div>
      </div>`;
  };
  onSeg(root, "chi-era", (v) => { cur = v; draw(); });
  draw();
}
