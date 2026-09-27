// cheat-sheet — the course's formulas in one searchable reference. Each entry shows the formula (KaTeX), what it gives,
// Harbor's number and a link to the lesson that explains it; the most-used ones carry a live mini-calculator computed with
// the course engines (_eth.js for hashes and addresses, _defi.js for AMMs, lending, staking, governance and markets).
// Search matches names in both languages, keywords and lesson titles. No network.
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { seg, onSeg, tex, texNum, esc } from "./_viz.js";
import { COURSE } from "../content/manifest.js?v=1";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const link = (id) => { const l = LES.get(id); return l ? `<a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a>` : ""; };
  const ok = (x) => Number.isFinite(x);
  const tn = (x, d = 2) => (ok(x) ? Number(x).toLocaleString("en-US", { maximumFractionDigits: d }).replace(/,/g, "{,}") : "—");
  const tu = (x, d = 2) => (ok(x) ? String.raw`\$` + tn(x, d) : "—");

  // g group · zh/en name · f formula · h Harbor's number (zh/en) · id lesson · kw keywords · calc {in:[[k, label, value, step]], out(v)}
  const G = { keys: T("钥匙与哈希", "Keys & hashes"), tx: T("交易与 Gas", "Transactions & gas"), tok: T("合约与代币", "Contracts & tokens"), defi: "DeFi", gov: T("代币经济与治理", "Tokenomics & governance"), zk: T("扩容、ZK 与隐私", "Scaling, ZK & privacy") };
  const ENTRIES = [
    { g: "keys", zh: "Keccak-256 哈希", en: "Keccak-256 hash", f: String.raw`H : \{0,1\}^{*} \to \{0,1\}^{256}`, h: [T("任何输入 → 32 字节指纹", "any input → a 32-byte fingerprint")], id: "hashes", kw: "hash keccak sha fingerprint",
      calc: { text: ["m", "Harbor"], out: (v) => ({ html: `<code style="word-break:break-all">${E.keccakHex(v.m)}</code>` }) } },
    { g: "keys", zh: "生日界", en: "Birthday bound", f: String.raw`\Pr[\text{coll}] \approx 1 - e^{-k^{2}/2^{\,n+1}}`, h: [T("256 位 → 约 2^128 次", "256 bits → about 2^128 tries")], id: "hashes", kw: "collision birthday",
      calc: { in: [["n", T("位数 n", "bits n"), 32, 1], ["k", T("哈希个数 k", "hashes k"), 77000, 1000]], out: (v) => String.raw`\Pr \approx ${tn(1 - Math.exp(-(v.k ** 2) / 2 ** (v.n + 1)), 4)}` } },
    { g: "keys", zh: "助记词的比特数", en: "Bits in a seed phrase", f: String.raw`12 \times 11 = 132 = 128 + 4`, h: [T("雷米的 12 个单词", "Remi's 12 words")], id: "wallets-keys", kw: "bip39 mnemonic seed checksum" },
    { g: "keys", zh: "从私钥到地址", en: "Key to address", f: String.raw`Q = d\,G, \quad \text{addr} = \text{keccak256}(Q)[12{:}32]`, h: ["0xF4Fc…0fd8"], id: "wallets-keys", kw: "address public key secp256k1" },
    { g: "keys", zh: "ECDSA 签名", en: "ECDSA signature", f: String.raw`s = k^{-1}(z + r\,d) \bmod n`, h: [T("重复使用 k 会泄露 d", "reusing k leaks d")], id: "signatures", kw: "ecdsa nonce reuse ecrecover" },
    { g: "keys", zh: "默克尔证明长度", en: "Merkle proof length", f: String.raw`m = \lceil \log_2 n \rceil`, h: [T("5,000 名玩家 → 13 个哈希", "5,000 players → 13 hashes")], id: "merkle-trees", kw: "merkle proof airdrop root",
      calc: { in: [["n", "n", 5000, 1]], out: (v) => (v.n >= 1 ? String.raw`\lceil \log_2 ${tn(v.n, 0)} \rceil = ${Math.ceil(Math.log2(v.n))}` : "—") } },
    { g: "keys", zh: "承诺与 Pedersen 承诺", en: "Commitments", f: String.raw`c = H(v \,\|\, s), \qquad C = vG + rH`, h: [T("开宝箱的承诺—揭示", "the loot-box commit–reveal")], id: "commitments", kw: "commit reveal pedersen" },
    { g: "keys", zh: "拜占庭容错", en: "Byzantine fault tolerance", f: String.raw`n \ge 3f + 1, \qquad q = 2f + 1`, h: [T("n = 4 时容忍 1 个", "n = 4 tolerates 1")], id: "consensus-problem", kw: "bft quorum consensus",
      calc: { in: [["n", "n", 100, 1]], out: (v) => String.raw`f_{\max} = \lfloor (n-1)/3 \rfloor = ${Math.max(0, Math.floor((v.n - 1) / 3))}, \quad q = ${2 * Math.max(0, Math.floor((v.n - 1) / 3)) + 1}` } },
    { g: "keys", zh: "攻击权益证明的成本", en: "Cost to attack proof of stake", f: String.raw`\text{cost} \approx q \times N \times P`, h: [T("1/3 × 4,340 万 × 2,700 美元 ≈ 391 亿美元", "⅓ × 43.4M × $2,700 ≈ $39.1B")], id: "pow-pos", kw: "attack pos stake slashing",
      calc: { in: [["q", "q", 0.3333, 0.01], ["N", T("质押 ETH（百万）", "staked ETH (M)"), 43.4, 0.1], ["P", T("ETH 价格", "ETH price"), 2700, 10]], out: (v) => String.raw`\approx ${tu(v.q * v.N * 1e6 * v.P, 0)}` } },
    { g: "tx", zh: "EIP-1559 基础费", en: "EIP-1559 base fee", f: String.raw`b_{n+1} = b_n\left(1 + \tfrac{1}{8}\cdot\tfrac{g_n - g_{\text{target}}}{g_{\text{target}}}\right)`, h: [T("满块 +12.5%：20 → 22.5 gwei", "a full block +12.5%: 20 → 22.5 gwei")], id: "gas-eip1559", kw: "base fee 1559 gas",
      calc: { in: [["b", "b (gwei)", 20, 0.1], ["u", T("用量 / 目标", "used / target"), 2, 0.1]], out: (v) => String.raw`b_{n+1} = ${tn(v.b * (1 + (v.u - 1) / 8), 4)} \text{ gwei}` } },
    { g: "tx", zh: "手续费", en: "Transaction fee", f: String.raw`\text{fee} = g \times \min(\text{maxFee},\ b + \tau_{\max})`, h: [T("雷米：21,000 × 0.006 = 126 gwei", "Remi: 21,000 × 0.006 = 126 gwei")], id: "gas-eip1559", kw: "fee gwei tip priority",
      calc: { in: [["g", "g", 21000, 1000], ["b", "b (gwei)", 0.005, 0.001], ["t", "τmax (gwei)", 0.001, 0.001], ["m", "maxFee (gwei)", 0.012, 0.001]], out: (v) => { const p = Math.min(v.m, v.b + v.t), f = v.g * p; return String.raw`${tn(v.g, 0)} \times ${tn(p, 4)} = ${tn(f, 1)} \text{ gwei} \approx ${tu(f * 1e-9 * 2700, 5)}`; } } },
    { g: "tx", zh: "签名哈希（类型 2）", en: "Signing hash (type 2)", f: String.raw`\text{sighash} = \text{keccak256}\big(\texttt{0x02} \,\|\, \text{rlp}([\dots])\big)`, h: ["0x9116…e632"], id: "transactions", kw: "rlp signing hash transaction type" },
    { g: "tx", zh: "函数选择器", en: "Function selector", f: String.raw`\text{keccak256}(\text{sig})_{[0..4)}`, h: ["transfer → 0xa9059cbb"], id: "abi-calldata", kw: "selector abi calldata",
      calc: { text: ["s", "transfer(address,uint256)"], out: (v) => ({ html: `<code>0x${E.selector(v.s)}</code>` }) } },
    { g: "tx", zh: "calldata 的 Gas", en: "Calldata gas", f: String.raw`g_{\text{data}} = 4z + 16n`, h: [T("萨姆的 68 字节：40 个零、28 个非零", "Sam's 68 bytes: 40 zero, 28 non-zero")], id: "abi-calldata", kw: "calldata bytes gas zero",
      calc: { in: [["z", T("零字节 z", "zero bytes z"), 40, 1], ["n", T("非零字节 n", "non-zero n"), 28, 1]], out: (v) => String.raw`4 \times ${v.z} + 16 \times ${v.n} = ${tn(4 * v.z + 16 * v.n, 0)}` } },
    { g: "tx", zh: "内存开销", en: "Memory cost", f: String.raw`C_{\text{mem}}(a) = 3a + \left\lfloor a^{2}/512 \right\rfloor`, h: [T("a 为 32 字节的字数", "a = 32-byte words")], id: "evm", kw: "memory evm quadratic" },
    { g: "tx", zh: "日志的 Gas", en: "Log gas", f: String.raw`g_{\text{LOG}} = 375 + 375\,t + 8\,\ell`, h: [T("Transfer：3 个主题、32 字节", "Transfer: 3 topics, 32 bytes")], id: "events-logs", kw: "event log topic" },
    { g: "tx", zh: "吞吐量", en: "Throughput", f: String.raw`\text{TPS} = \frac{G}{t \times g_{\text{tx}}}`, h: [T("60M / (12 × 21,000) ≈ 238", "60M / (12 × 21,000) ≈ 238")], id: "scaling-problem", kw: "tps throughput gas limit",
      calc: { in: [["G", T("Gas 上限（百万）", "gas limit (M)"), 60, 1], ["t", T("出块时间 s", "block time s"), 12, 1], ["g", T("每笔 Gas", "gas per tx"), 21000, 1000]], out: (v) => String.raw`\text{TPS} \approx ${tn((v.G * 1e6) / (v.t * v.g), 1)}` } },
    { g: "tx", zh: "审查延迟", en: "Censorship delay", f: String.raw`\Pr[\text{still excluded after } k] = c^{k}`, h: [T("c = 0.24，5 个插槽 → 0.0008", "c = 0.24, 5 slots → 0.0008")], id: "tx-lifecycle", kw: "censorship focil inclusion list",
      calc: { in: [["c", "c", 0.24, 0.01], ["k", "k", 5, 1]], out: (v) => String.raw`${v.c}^{${v.k}} = ${texNum(v.c ** v.k)}` } },
    { g: "tok", zh: "CREATE 地址", en: "CREATE address", f: String.raw`\text{keccak256}\big(\text{rlp}([\text{sender}, n])\big)[12{:}32]`, h: [T("雷米 n = 1 → 0x81e2…DB18", "Remi, n = 1 → 0x81e2…DB18")], id: "deploy-upgrade", kw: "create address nonce deploy",
      calc: { in: [["n", T("雷米的 nonce", "Remi's nonce"), 1, 1]], out: (v) => ({ html: v.n >= 0 && Number.isInteger(v.n) ? `<code>${E.createAddress(E.cast("remi").address, v.n)}</code>` : "—" }) } },
    { g: "tok", zh: "映射的存储插槽", en: "Mapping storage slot", f: String.raw`\text{slot}(k) = \text{keccak256}\big(\text{pad}(k) \,\|\, \text{pad}(p)\big)`, h: [T("萨姆的 HBR：0x1442…061e", "Sam's HBR: 0x1442…061e")], id: "storage-layout", kw: "storage slot mapping balance" },
    { g: "tok", zh: "基本单位", en: "Base units", f: String.raw`u = a \times 10^{d}`, h: [T("25 USDC = 25,000,000", "25 USDC = 25,000,000")], id: "erc20", kw: "decimals units usdc wei",
      calc: { in: [["a", T("数量 a", "amount a"), 25, 1], ["d", T("小数位 d", "decimals d"), 6, 1]], out: (v) => String.raw`u = ${tn(v.a * 10 ** v.d, 0)}` } },
    { g: "tok", zh: "供应量不变式", en: "Supply invariant", f: String.raw`\sum_{a} \mathrm{bal}(a) = S = 10^{26}`, h: [T("HBR：1 亿 × 10^18", "HBR: 100M × 10^18")], id: "testing", kw: "invariant fuzz supply" },
    { g: "tok", zh: "EIP-712 摘要（permit）", en: "EIP-712 digest (permit)", f: String.raw`\text{keccak256}(\texttt{0x1901} \,\|\, \text{DS} \,\|\, \text{hashStruct})`, h: [T("商店的 permit：恰好 1,250 HBR（赛季通行证）", "the shop's permit: exactly 1,250 HBR (a season pass)")], id: "token-features", kw: "permit 2612 typed data eip712" },
    { g: "tok", zh: "授权暴露", en: "Approval exposure", f: String.raw`\text{exposure} = \min(A,\ \mathrm{bal}) \times P`, h: [T("无限授权 = 全部余额", "unlimited = the whole balance")], id: "erc20", kw: "approve allowance phishing" },
    { g: "tok", zh: "铸造收入与版税", en: "Mint revenue and royalty", f: String.raw`R = n_{\text{pub}} \times p, \qquad \text{royalty} = 5\% \times \text{price}`, h: [T("4,000 × 0.002 = 8 ETH", "4,000 × 0.002 = 8 ETH")], id: "build-nft", kw: "nft mint royalty 2981" },
    { g: "tok", zh: "多签被盗概率", en: "Multisig theft probability", f: String.raw`P = \sum_{i=m}^{n} \tbinom{n}{i} c^{i}(1-c)^{n-i}`, h: [T("3/5，c = 5%：0.12%", "3-of-5, c = 5%: 0.12%")], id: "opsec", kw: "multisig safe threshold",
      calc: { in: [["m", "m", 3, 1], ["n", "n", 5, 1], ["c", "c", 0.05, 0.01]], out: (v) => { const m = Math.round(v.m), n = Math.round(v.n); if (!(m >= 1 && n >= m && n <= 30)) return String.raw`1 \le m \le n \le 30`; const C = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return r; }; let s = 0; for (let i = m; i <= n; i++) s += C(n, i) * v.c ** i * (1 - v.c) ** (n - i); return String.raw`P = ${tn(100 * s, 3)}\%`; } } },
    { g: "defi", zh: "恒定乘积兑换", en: "Constant-product swap", f: String.raw`\Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}`, h: [T("x = 100,000 USDC（付进去的）、y = 5,000,000 HBR：1,000 USDC → 49,357.90 HBR", "x = 100,000 USDC (paid in), y = 5,000,000 HBR: 1,000 USDC → 49,357.90 HBR")], id: "amm", kw: "amm swap uniswap xyk",
      calc: { in: [["u", T("投入 USDC", "USDC in"), 1000, 100]], out: (v) => { if (!(v.u > 0)) return "—"; const s = D.cpSwap(D.HARBOR.pool, v.u, "yToX"); return String.raw`${tn(s.out, 2)} \text{ HBR}, \quad \bar p = ${tu(s.execPrice, 5)}`; } } },
    { g: "defi", zh: "无常损失", en: "Impermanent loss", f: String.raw`\mathrm{IL}(r) = \frac{2\sqrt{r}}{1+r} - 1`, h: [T("价格翻倍 → −5.72%", "price doubles → −5.72%")], id: "lp-economics", kw: "impermanent loss lp",
      calc: { in: [["r", "r", 2, 0.1]], out: (v) => (v.r > 0 ? String.raw`\mathrm{IL} = ${tn(100 * D.impermanentLoss(v.r), 2)}\%` : "—") } },
    { g: "defi", zh: "LVR", en: "LVR", f: String.raw`\frac{d\,\mathrm{LVR}}{dt} = \frac{\sigma^{2}}{8}\,V`, h: [T("做市的真实成本", "the real cost of market making")], id: "lp-economics", kw: "lvr arbitrage volatility" },
    { g: "defi", zh: "v3 刻度价格与资本效率", en: "v3 tick price and efficiency", f: String.raw`P(i) = 1.0001^{i}, \qquad E = \frac{1}{1 - (P_a/P_b)^{1/4}}`, h: [T("0.01–0.04 美元：E = 3.41", "$0.01–$0.04: E = 3.41")], id: "concentrated-liquidity", kw: "tick v3 range concentrated" },
    { g: "defi", zh: "健康因子", en: "Health factor", f: String.raw`\mathrm{HF} = \frac{\sum_i C_i\,\mathrm{LT}_i}{D}`, h: [T("金库：1.485", "the treasury: 1.485")], id: "lending", kw: "health factor liquidation aave",
      calc: { in: [["C", T("抵押品（美元）", "collateral ($)"), 27000, 500], ["lt", "LT", 0.825, 0.005], ["D", T("债务（美元）", "debt ($)"), 15000, 500]], out: (v) => (v.D > 0 ? String.raw`\mathrm{HF} = ${tn(D.healthFactor([{ valueUSD: v.C, liqThreshold: v.lt }], v.D), 3)}` : "—") } },
    { g: "defi", zh: "清算价", en: "Liquidation price", f: String.raw`P_{\text{liq}} = \frac{D}{n \cdot \mathrm{LT}}`, h: [T("10 ETH、借 15,000 → 1,818.18 美元", "10 ETH, 15,000 debt → $1,818.18")], id: "lending", kw: "liquidation price",
      calc: { in: [["n", T("ETH 数量", "ETH amount"), 10, 1], ["lt", "LT", 0.825, 0.005], ["D", T("债务", "debt"), 15000, 500]], out: (v) => (v.n > 0 && v.lt > 0 ? String.raw`P_{\text{liq}} = ${tu(D.liquidationPrice({ collateralAmount: v.n, liqThreshold: v.lt, debtUSD: v.D }))}` : "—") } },
    { g: "defi", zh: "质押年化与增发", en: "Staking APR and issuance", f: String.raw`\mathrm{APR} = \frac{166.3}{\sqrt{N}}, \qquad I = 166.3\sqrt{N}`, h: [T("4,340 万 ETH → 2.525%", "43.4M ETH → 2.525%")], id: "staking-economics", kw: "staking apr issuance",
      calc: { in: [["N", T("质押 ETH（百万）", "staked ETH (M)"), 43.4, 0.1]], out: (v) => (v.N > 0 ? String.raw`\mathrm{APR} = ${tn(100 * D.ethStakingAPR(v.N * 1e6), 3)}\%, \; I \approx ${tn(D.ethAnnualIssuance(v.N * 1e6), 0)} \text{ ETH}` : "—") } },
    { g: "defi", zh: "时间加权均价（TWAP）", en: "Time-weighted price (TWAP)", f: String.raw`\text{TWAP} = \frac{c(t_2) - c(t_1)}{t_2 - t_1}`, h: [T("比现货价难操纵", "harder to push than spot")], id: "oracles", kw: "twap oracle manipulation" },
    { g: "defi", zh: "夹子攻击上限", en: "Sandwich bound", f: String.raw`\text{loss} \le s \cdot v`, h: [T("0.5% × 10,000 = 50 美元", "0.5% × 10,000 = $50")], id: "mev", kw: "sandwich slippage mev",
      calc: { in: [["s", T("滑点 %", "slippage %"), 0.5, 0.1], ["x", T("买单 USDC", "buy USDC"), 10000, 500]], out: (v) => { if (!(v.x > 0 && v.s >= 0)) return "—"; const r = D.sandwich({ ...D.HARBOR.pool, victimIn: v.x, slippage: v.s / 100 }); return String.raw`\text{${T("损失", "loss")}} = ${tu(r.victimLossQuote)}, \quad \text{${T("攻击者", "attacker")}} = ${tu(r.attackerProfit)}`; } } },
    { g: "defi", zh: "资金费率（Hyperliquid）", en: "Funding (Hyperliquid)", f: String.raw`F = P + \operatorname{clamp}(I - P,\ \pm 0.05\%)`, h: [T("基准 0.00125%/小时", "baseline 0.00125% an hour")], id: "perps", kw: "funding perp perpetual" },
    { g: "gov", zh: "FDV 与流通市值", en: "FDV and market cap", f: String.raw`\mathrm{FDV} = P\,S_{\max}, \qquad \mathrm{MC} = P\,S_{\text{circ}}`, h: [T("200 万美元；TGE 40 万美元", "$2,000,000; $400,000 at TGE")], id: "supply-emissions", kw: "fdv market cap float circulating",
      calc: { in: [["p", T("价格", "price"), 0.02, 0.001], ["m", T("月份", "month"), 0, 1]], out: (v) => { const c = D.circulatingSupply(D.HARBOR.allocations, Math.max(0, Math.min(48, Math.round(v.m)))).total; return String.raw`\mathrm{FDV} = ${tu(v.p * 1e8, 0)}, \; \mathrm{MC} = ${tu(v.p * c, 0)}`; } } },
    { g: "gov", zh: "通胀率", en: "Inflation rate", f: String.raw`i = \frac{\Delta S}{S}`, h: [T("ETH 近 12 个月 +0.82%", "ETH: +0.82% in 12 months")], id: "supply-emissions", kw: "inflation dilution" },
    { g: "gov", zh: "回购收益率", en: "Buyback yield", f: String.raw`y_{\text{bb}} = \frac{R \cdot s_{\text{bb}}}{\mathrm{MC}}`, h: [T("每年 6 万美元回购，第 12 个月流通市值 82 万美元 → 7.3%", "$60,000 a year against the month-12 MC of $820,000 → 7.3%")], id: "value-accrual", kw: "buyback burn yield" },
    { g: "gov", zh: "女巫农场利润", en: "Sybil farm profit", f: String.raw`\Pi = n\big(r(1-d) - c\big)`, h: [T("马洛里：400 × (40 × 0.4 − 8) = 3,200 美元", "Mallory: 400 × (40 × 0.4 − 8) = $3,200")], id: "airdrops", kw: "sybil airdrop farming",
      calc: { in: [["n", "n", 400, 10], ["r", "r ($)", 40, 1], ["d", "d", 0.6, 0.05], ["c", "c ($)", 8, 1]], out: (v) => String.raw`\Pi = ${tu(v.n * (v.r * (1 - v.d) - v.c))}` } },
    { g: "gov", zh: "法定人数检验", en: "Quorum test", f: String.raw`\text{For} + \text{Abstain} \ge 0.04\,S \;\wedge\; \text{For} > \text{Against}`, h: [T("400 万 HBR；最短 10 天", "4,000,000 HBR; 10 days minimum")], id: "daos", kw: "quorum governor dao vote",
      calc: { in: [["f", T("赞成（百万）", "For (M)"), 5.2, 0.1], ["a", T("反对（百万）", "Against (M)"), 1.1, 0.1], ["b", T("弃权（百万）", "Abstain (M)"), 0.3, 0.1]], out: (v) => { const q = D.quorumReached({ forVotes: v.f * 1e6, againstVotes: v.a * 1e6, abstain: v.b * 1e6, supply: 1e8, quorumPct: 0.04 }); return String.raw`${tn(q.counted / 1e6, 1)}\text{M} ${q.reached ? String.raw`\ge` : "<"} 4\text{M} \Rightarrow \text{${q.passed ? T("通过", "Succeeded") : T("未通过", "Defeated")}}`; } } },
    { g: "gov", zh: "二次方投票与二次方资助", en: "Quadratic voting and funding", f: String.raw`C(v) = v^{2}, \qquad M = \Big(\sum_i \sqrt{c_i}\Big)^{2} - \sum_i c_i`, h: [T("项目 A：9,166.67 美元", "project A: $9,166.67")], id: "governance", kw: "quadratic voting funding gitcoin" },
    { g: "gov", zh: "LMSR 成本函数", en: "LMSR cost function", f: String.raw`C(\mathbf{q}) = b \ln \sum_i e^{q_i/b}, \qquad \text{max loss} = b \ln n`, h: [T("b = 1,000：最大亏损 693.15 美元", "b = 1,000: max loss $693.15")], id: "market-design", kw: "lmsr prediction market maker",
      calc: { in: [["b", "b", 1000, 50], ["p", T("目标概率", "target price"), 0.7, 0.01]], out: (v) => { if (!(v.b > 0 && v.p > 0 && v.p < 1)) return "—"; const r = D.lmsrSharesForPrice([0, 0], 0, v.p, v.b); return String.raw`${tn(r.shares, 2)} \text{ ${T("股", "shares")}}, \; ${tu(r.cost)}`; } } },
    { g: "gov", zh: "凯利比例", en: "Kelly fraction", f: String.raw`f^{*} = \frac{p - \pi}{1 - \pi}`, h: [T("萨姆：500 美元里押 94.59", "Sam: $94.59 of $500")], id: "prediction-markets", kw: "kelly bet sizing",
      calc: { in: [["p", "p", 0.7, 0.01], ["pi", "π", 0.63, 0.01]], out: (v) => (v.pi < 1 ? String.raw`f^{*} = ${tn((v.p - v.pi) / (1 - v.pi), 4)}` : "—") } },
    { g: "gov", zh: "安全余量与攻击树", en: "Security margin and attack trees", f: String.raw`m = \frac{\mathrm{CoC}}{\mathrm{VaR}}, \qquad c(\text{OR}) = \min_k c_k`, h: [T("DAO：1.77", "the DAO: 1.77")], id: "design-method", kw: "trust register attack tree coc var" },
    { g: "zk", zh: "Rollup 手续费", en: "Rollup fee", f: String.raw`\text{fee} = g_{L2}\,p_{L2} + \frac{B\,p_{\text{blob}} + F}{N}`, h: [T("Base 约 0.001 美元", "Base: about $0.001")], id: "rollups", kw: "rollup fee blob l2" },
    { g: "zk", zh: "数据可用性抽样", en: "Data availability sampling", f: String.raw`\Pr[\text{fooled}] \le f^{\,s}`, h: [T("f = 0.5、30 次 → 9.3 × 10⁻¹⁰", "f = 0.5, 30 samples → 9.3 × 10^-10")], id: "data-availability", kw: "das sampling peerdas blob",
      calc: { in: [["f", "f", 0.5, 0.05], ["s", "s", 30, 1]], out: (v) => String.raw`${v.f}^{${v.s}} = ${texNum(v.f ** v.s)}` } },
    { g: "zk", zh: "欺诈证明：没人挑战的概率", en: "Fraud proofs: nobody challenges", f: String.raw`\Pr[\text{no challenge}] = (1-h)^{n}`, h: [T("一个诚实的验证者就够", "one honest checker is enough")], id: "optimistic-rollups", kw: "fraud proof challenge optimistic" },
    { g: "zk", zh: "零知识的可靠性误差", en: "ZK soundness error", f: String.raw`\Pr[\text{cheater passes } k \text{ rounds}] = q^{k}`, h: [T("q = 1/2、k = 20 → 9.5 × 10⁻⁷", "q = 1/2, k = 20 → 9.5 × 10^-7")], id: "zk-intuition", kw: "soundness zero knowledge rounds",
      calc: { in: [["q", "q", 0.5, 0.05], ["k", "k", 20, 1]], out: (v) => String.raw`${v.q}^{${v.k}} = ${texNum(v.q ** v.k)}` } },
    { g: "zk", zh: "R1CS 与 Schwartz–Zippel", en: "R1CS and Schwartz–Zippel", f: String.raw`(A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}, \qquad \Pr[\text{fooled}] \le \frac{d}{|\mathbb{F}|}`, h: [T("x³ + x + 5 = 35", "x³ + x + 5 = 35")], id: "circuits", kw: "r1cs qap snark circuit" },
    { g: "zk", zh: "废止符与隐身地址", en: "Nullifiers and stealth addresses", f: String.raw`\text{nf} = H(\mathsf{sk} \,\|\, \text{appId}), \qquad P_{\text{st}} = K_{\text{spend}} + s_h G`, h: [T("Harbor 杯门槛；萨姆的隐身地址", "the Harbor Cup gate; Sam's stealth address")], id: "zk-apps", kw: "nullifier stealth privacy" },
    { g: "zk", zh: "匿名集熵", en: "Anonymity-set entropy", f: String.raw`H = \log_2 n \text{ bits}`, h: [T("10,000 笔存款 → 13.29 位", "10,000 deposits → 13.29 bits")], id: "privacy-problem", kw: "anonymity entropy mixer",
      calc: { in: [["n", "n", 10000, 100]], out: (v) => (v.n >= 1 ? String.raw`H = ${tn(Math.log2(v.n), 2)} \text{ bits}` : "—") } },
    { g: "zk", zh: "Grover 与 Lamport", en: "Grover and Lamport", f: String.raw`2^{n} \to 2^{n/2}, \qquad |\sigma_{\text{Lamport}}| = 256 \times 32 = 8{,}192 \text{ B}`, h: [T("256 位哈希 → 128 位安全", "a 256-bit hash → 128-bit security")], id: "open-problems", kw: "quantum grover lamport post-quantum" },
  ];

  let group = "all", q = "";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("可搜索的速查表：公式、Harbor 的数字和出处", "Searchable cheat sheet: formulas, Harbor's numbers and where they come from")}</div>
    <div class="demo-row"><input class="demo-inp cs-q" placeholder="${T("搜索：比如 “健康因子”、“quorum”、“merkle”", "Search: e.g. “health factor”, “quorum”, “merkle”")}" style="flex:1;min-width:200px"></div>
    ${seg("cs-g", [["all", T("全部", "All")], ...Object.keys(G).map((k) => [k, G[k]])], group)}
    <div class="demo-meta cs-count"></div>
    <div class="cs-list"></div>
    <p class="demo-tip">${T("试试：搜“清算”或“nonce”，改一改带输入框的那几行——结果是课程引擎现算的。每一行都链回讲解它的那一课；公式长久有效，带日期的数字请先核对再用。", "Try it: search “liquidation” or “nonce” and change the inputs of a row that has them; the results are computed live by the course engines. Every row links to the lesson that explains it. Formulas last; dated numbers should be re-checked before use.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const hay = (e) => `${e.zh} ${e.en} ${e.kw} ${e.id} ${(LES.get(e.id) || {}).title || ""} ${(LES.get(e.id) || {}).titleEn || ""}`.toLowerCase();
  const calcHtml = (e, i) => {
    if (!e.calc) return "";
    if (e.calc.text) return `<div class="demo-row"><input class="demo-inp" data-e="${i}" data-k="${e.calc.text[0]}" data-t="1" value="${esc(e.calc.text[1])}" style="flex:1;min-width:160px"></div><div class="cs-out" data-o="${i}"></div>`;
    return `<div class="demo-row">${e.calc.in.map(([k, label, val, st]) => `<label class="demo-label" style="margin-right:6px">${label} <input class="demo-inp" type="number" data-e="${i}" data-k="${k}" value="${val}" step="${st}" style="width:96px"></label>`).join("")}</div><div class="cs-out" data-o="${i}"></div>`;
  };
  const runCalc = (i) => {
    const e = ENTRIES[i], box = root.querySelector(`[data-o="${i}"]`); if (!box) return;
    const v = {};
    root.querySelectorAll(`[data-e="${i}"]`).forEach((inp) => { v[inp.dataset.k] = inp.dataset.t ? inp.value : parseFloat(inp.value); });
    let r;
    try { r = e.calc.out(v); } catch { r = "—"; }
    const bad = typeof r === "string" && /NaN|undefined|Infinity/.test(r);
    box.innerHTML = bad || r === "—" ? `<div class="demo-math">—</div>` : typeof r === "object" ? `<div class="demo-math">${r.html}</div>` : `<div class="demo-math">${tex(r, true)}</div>`;
  };
  const draw = () => {
    const list = ENTRIES.map((e, i) => ({ e, i })).filter(({ e }) => (group === "all" || e.g === group) && (!q || hay(e).includes(q)));
    $(".cs-count").textContent = T(`${list.length} / ${ENTRIES.length} 条`, `${list.length} of ${ENTRIES.length} entries`);
    $(".cs-list").innerHTML = list.length ? list.map(({ e, i }) => `<div class="demo-block" style="margin:8px 0">
        <div class="kv"><span class="k"><b>${esc(en ? e.en : e.zh)}</b> <small>· ${esc(G[e.g])}</small></span><span class="v">${link(e.id)}</span></div>
        <div class="demo-math">${tex(e.f, true)}</div>
        <div class="demo-meta">${T("课程里的例子：", "In the course: ")}${esc(e.h[0])}</div>
        ${calcHtml(e, i)}</div>`).join("") : `<p class="demo-meta">${T("没有匹配的条目。", "No matching entry.")}</p>`;
    list.forEach(({ e, i }) => { if (e.calc) runCalc(i); });
  };
  $(".cs-q").addEventListener("input", (ev) => { q = ev.target.value.trim().toLowerCase(); draw(); });
  $(".cs-list").addEventListener("input", (ev) => { const i = ev.target?.dataset?.e; if (i != null) runCalc(+i); });
  onSeg(root, "cs-g", (v) => { group = v; draw(); });
  draw();
}
