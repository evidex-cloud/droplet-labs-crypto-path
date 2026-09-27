---
id: choosing-a-chain
prereqs: design-method, l2-landscape, solana, appchains, hyperliquid, bridges
demo: choosing-a-chain
---

# 选链：L1、L2、应用链还是 Solana

## @hook
这门课里的每条链，都是某些人心中最适合做应用的家；可 Harbor 只能有一个家。这一课把“选哪条链”变成门槛、权重、每位玩家的月度账单和一份书面决定，再回头检验雷米当初在 L2 那几课里凭两个事实做出的判断。

## @bridge
[[design-method]] 把 Harbor 画布的每一行都填上了，只剩最宽的一行：链。这个选择做得很早，是在 [[l2-landscape]] 里凭两个事实定下的：Base 的手续费约为千分之一美元，USDC 早已在那里。此后你走过了 [[solana]]、[[appchains]]、[[hyperliquid]] 和十来个别的网络，[[bridges]] 也让你看清每多一条链要付出什么。这一课落在第 ② 个观念：验证——Harbor 的玩家最终要信任谁？同时落在第 ④ 个观念：激励——每位玩家要付多少、付给谁，又是谁拿报酬来保证这条链诚实？

## @intuition
问题是在 Harbor 的 Discord 里冒出来的。一个在 Solana 上做交易的玩家问：Harbor 为什么不去那边？“手续费更低。”另一个人提议给 Harbor 建一条自己的链。雷米意识到，Base 这个决定只建立在两个事实和一种感觉上，于是决定正经地重做一遍——做成别人可以检查、可以争论的形式。

先看一张图。给一个产品选家时，有三样东西互相拉扯：**安全**（记下来的东西有多难被改写、审查或冻结）、**成本**（每次操作让付钱的人花多少）、**速度**（玩家多快能凭一个确认去行动）。没有哪条链同时占住三个角。

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="安全、成本、速度三角，六个候选的家按定性位置摆放">
<polygon points="340,24 70,270 610,270" class="fx-box2"/>
<text x="340" y="16" text-anchor="middle" class="fx-t-b">安全（难以改写或审查）</text>
<text x="60" y="292" class="fx-t-b">低成本</text>
<text x="620" y="292" text-anchor="end" class="fx-t-b">速度</text>
<circle cx="340" cy="78" r="8" class="fx-fill-ink"/><text x="354" y="82" class="fx-t">以太坊 L1</text>
<circle cx="296" cy="170" r="8" class="fx-fill-orange"/><text x="282" y="174" text-anchor="end" class="fx-t">Base</text>
<circle cx="372" cy="170" r="8" class="fx-fill-blue"/><text x="386" y="174" class="fx-t">Arbitrum One</text>
<circle cx="300" cy="236" r="8" class="fx-fill-green"/><text x="286" y="240" text-anchor="end" class="fx-t">Solana</text>
<circle cx="500" cy="230" r="8" class="fx-fill-btc"/><text x="514" y="234" class="fx-t">HyperEVM</text>
<circle cx="440" cy="252" r="8" class="fx-fill-red"/><text x="454" y="262" class="fx-t-sm">应用链</text>
<text x="160" y="120" class="fx-t-sm">L2 借用 L1 的结算</text>
<text x="160" y="136" class="fx-t-sm">再加上排序器和委员会</text>
</svg>
<figcaption>图 1 · 取舍三角（依据第 ④ 部分的评分画出的定性示意，不是测量）。以太坊结算最安全，但每次操作最贵。L2 位置更低，因为它们在以太坊的结算之上加了一个排序器和一个安全委员会。Solana 和交易所链用验证者的广度换来了速度和成本；一条小应用链很快，但守护它的质押很少，而且只有在规模上去以后，摊到每位玩家才便宜。</figcaption>
</figure>

雷米借用了 [[other-networks]] 里的评分卡，按顺序问三个问题：

1. **门槛。** 这条链到底能不能做 Harbor 必须做的事？跑得动 Harbor 的合约、有原生 USDC、玩家不经任何人许可就能离开。门槛只有是和否；有一道没过，别的分数再高也出局。
2. **权重。** 剩下的链里，**对这个产品**来说哪些取舍最要紧？一个有 5,000 名小额玩家的游戏，会重押成本和速度；一个一年只动两次的金库，会把安全放在一切之上。
3. **路径。** 玩家、钱和代码现在已经在哪？搬家要付代价，这个代价也属于决定的一部分。

> [!THINK] Solana 的手续费比 Base 低。Harbor 的玩家每月大约做 20 次操作。搬过去，Harbor 每位玩家每月能省多少？
> 先猜，再点开答案。
> ---
> 大约 3.6 美分。在 Base 上，一次代付的 150,000 Gas 操作按 0.006 gwei 算约 0.0024 美元，20 次约 0.049 美元。在 Solana 上，平静时一笔 5,200 lamports 的交易按每个 SOL 125 美元算约 0.00065 美元，20 次约 0.013 美元。5,000 名玩家每月合计约省 180 美元；代价是用 Rust 重写 HBR、Boats、空投和 DAO，把 HBR 桥过去，还要让每个玩家装一个新钱包。**手续费只是九个权重之一，不是决定本身。**

> [!REMI] 任务说明
> 雷米把任务说明写在一页纸上。Harbor 需要一个家，放下所有必须被牢牢结算的东西：HBR、Boats、资金池、DAO 和它的金库。它可能还需要在玩家已经在的地方设几个前哨，用于分发和支付——前提是每个前哨增加的信任有上限、而且写在纸上。这份决定还必须说清楚：什么情况会让 Harbor 搬家。

这一课拆成六块：

- ① 评判标准，以及它们背后的证据
- ② 门槛、权重与评分
- ③ 每位活跃玩家的成本
- ④ 候选者并排比较
- ⑤ 一个家，几个前哨
- ⑥ Harbor 的决策记录，以及什么会让雷米搬家

## @mechanics

### ① 评判标准，以及它们背后的证据

一条标准只有在说清“量什么、数字从哪来”时才有用。下面是 Harbor 的九条标准和各自用到的证据（均为 2026 年 9 月下旬的数据）：

| 标准 | 量什么 | 用到的证据 |
|---|---|---|
| 安全与退出 | 腐化结算的成本；若是 L2，看它的阶段、强制打包延迟、退出窗口和提款延迟 | `costToAttack`；L2BEAT；[[l2-landscape]] |
| 每次操作成本 | Harbor 典型操作的手续费 | 引擎的 Gas 计算；growthepie 的中位数 |
| 速度 | 玩家能据以行动的确认要多久；最终确定要多久 | 出块时间；最终性规则 |
| 用户与流动性 | **Harbor 的玩家**所在之处的稳定币、TVL 和交易量 | DefiLlama、growthepie |
| 工具与代码复用 | HBR、Boats 和 Governor 能否原样搬过去？ | 是否 EVM |
| 可组合性 | 旁边的 DeFi：资金池、借贷、预言机 | 第 5–6 层的各课 |
| 去中心化 | 验证者或排序器集合、中本聪系数、客户端构成 | [[solana]]、[[hyperliquid]] |
| 监管处境 | 受监管的原生稳定币、已知的法律风险、谁在运营网络 | [[regulation]] |
| 路线图稳定性 | 即将到来的迁移和重大变更 | 事实资料 |

对 L2 来说，安全那一行要用到 [[l2-landscape]] 里的两个数字。退出窗口告诉你，在一次不想要的升级之前你有多久可以离开；最坏情况下的逃离时间告诉你，如果排序器审查你，离开要花多久：

$$
T_{\text{escape}} = D_{\text{force}} + D_{\text{withdraw}}
$$

其中 \(D_{\text{force}}\) 是排序器最多能把一笔交易挡在外面多久、直到 L1 通道把它强制打包进去，\(D_{\text{withdraw}}\) 是证明或挑战的延迟。Base：\(12\text{ h} + 5\text{ d} = 5.5\) 天；两套证明系统一致时约 1.5 天。Arbitrum One：\(1\text{ d} + 6\text{ d } 8\text{ h} \approx 7.3\) 天。对 L1 来说，对应的数字是腐化三分之一质押的成本：以太坊约 390.6 亿美元（4,340 万 ETH，每个 2,700 美元），Solana 约 182.3 亿美元（质押 4.375 亿 SOL，示意价每个 125 美元）。

### ② 门槛、权重与评分

Harbor 的三道门槛：

- **G1 · 合约**：这条链能跑 HBR、Boats 和 DAO（用什么语言都行）。
- **G2 · 原生 USDC**：Circle 在那里发行 USDC（列在 CCTP 上），付款不需要桥过去的美元。
- **G3 · 自由退出**：玩家不经运营方许可就能离开：验证者集合开放的 L1，或者达到第 1 阶段及以上、带强制打包的 L2。

通过门槛的每条链 \(j\)，在每条标准 \(i\) 上得一个 0 到 5 的分数，再用 Harbor 的权重合起来：

$$
S_j = G_j \cdot \frac{\sum_i w_i\, s_{ij}}{\sum_i w_i}, \qquad G_j = \prod_k g_{jk} \in \{0, 1\}
$$

其中 \(s_{ij}\) 是链 \(j\) 在标准 \(i\) 上的得分，\(w_i\) 是 Harbor 对这条标准的在乎程度，\(g_{jk}\) 在链 \(j\) 通过门槛 \(k\) 时为 1、否则为 0，\(S_j\) 是同样落在 0–5 之间的结果。门槛是相乘的，所以任何一道没过，分数都归零。

Harbor 的权重：安全与退出 5，成本 4，用户与流动性 4，速度 3，工具 3，可组合性 3，去中心化 2，监管处境 2，路线图稳定性 2，合计 28。

> [!EXAMPLE] Base 对 Arbitrum One
> 分数（安全、成本、速度、用户、工具、可组合性、去中心化、监管、路线图）：Base 为 4、5、5、5、5、4、2、4、3；Arbitrum One 为 4、4、5、4、5、4、3、4、4。
> $$
> \begin{aligned}
> S_{\text{Base}} &= \tfrac{20+20+15+20+15+12+4+8+6}{28} = \tfrac{120}{28} = 4.29 \\
> S_{\text{Arb}} &= \tfrac{20+16+15+16+15+12+6+8+8}{28} = \tfrac{116}{28} = 4.14
> \end{aligned}
> $$
> Base 赢在成本（2026 年 9 月 26 日中位交易 0.0010 美元，对 0.0046 美元）和玩家已经在哪；Arbitrum 赢在去中心化（DAO 治理、无需许可的 BoLD 证明、约 10 天的退出窗口而不是没有）和路线图稳定性（Base 在 2026 年换成了自建技术栈）。把去中心化和路线图稳定性的权重都从 2 调到 4，两者都是 130：打平。都调到 5 时，Arbitrum 反而以 137 对 135 领先。**这两条链之间的差距，落在这套方法的误差之内。**对 Harbor 来说，把它们分开的是第三个问题，路径：HBR、空投、资金池和玩家都已经在 Base 上了。

所以读任何评分卡的诚实方式，不是“分最高的赢”，而是“要改哪些权重才能翻转结果？我们相信那样的改动吗？”课末的演示会给出每个权重的翻转点。

### ③ 每位活跃玩家的成本

手续费按操作收，但有些设计还带固定成本：应用链要付验证者和基础设施的钱，每多一条链要多付监控和中继的钱。摊到每位活跃玩家每个月：

$$
c(N) = n_a \, f + \frac{F}{N}
$$

其中 \(n_a\) 是每位玩家每月的操作次数（Harbor：20），\(f\) 是每次操作的手续费，\(F\) 是这条链特有的每月固定成本，\(N\) 是活跃玩家数。对 EVM 链，\(f = g \times p \times P_{\text{ETH}}\)：每次操作的 Gas \(g\)（一次代付的智能账户操作为 150,000，见 [[account-abstraction]]）、Gas 价格 \(p\)、ETH 价格 \(P_{\text{ETH}}\)。

| 家 | 每次操作 \(f\) | 每人每月 | 5,000 名玩家 |
|---|---|---|---|
| Base，0.006 gwei | 0.00243 美元 | 0.0486 美元 | 243 美元 |
| 以太坊 L1，平静（0.064 + 0.01 gwei） | 0.0300 美元 | 0.60 美元 | 2,997 美元 |
| 以太坊 L1，50 gwei 高峰 | 20.25 美元 | 405 美元 | 2,025,000 美元 |
| Arbitrum One（中位交易） | 0.0046 美元 | 0.092 美元 | 460 美元 |
| Solana，平静（5,200 lamports） | 0.00065 美元 | 0.013 美元 | 65 美元 |
| Solana，繁忙（25,000 lamports） | 0.0031 美元 | 0.0625 美元 | 313 美元 |
| Harbor 应用链（假设 \(F\) = 5,000 美元） | ≈ 0 | 1.00 美元 | 5,000 美元 |

Base 和 L1 两行用 `_evm.js` 里的 `txCostWei` 算出；Arbitrum 用它 9 月 26 日的中位交易成本（growthepie），因为事实资料里没有 Arbitrum 的 Gas 价格；Solana 用 [[solana]] 里的手续费公式。应用链每月 5,000 美元的验证者、RPC 节点和索引费用是为了演示而做的假设，不是报价。

> [!WARN] 固定成本在规模上会翻转，两个方向都会
> 应用链的每人成本按 \(F/N\) 下降：要等到 \(N = 5{,}000 / 0.0486 \approx 102{,}900\) 名活跃玩家时，它才追平 Base 的 0.0486 美元。在那之前，“玩家不用付 Gas”其实是 Harbor 在付。反过来也一样：L1 平静时的 0.60 美元，对一年动十次的金库毫无问题，对 2021 年式高峰里的 5,000 名玩家却是灭顶之灾。**要给繁忙的那天定价，不能只看平静的日子。**

拖动滑块，找出你自己的交叉点：

::demo[choosing-a-chain-cost]

### ④ 候选者并排比较

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="Harbor 的决策矩阵：九条标准乘六条链，附加权得分和门槛结果">
<text x="239" y="24" text-anchor="middle" class="fx-t-b">以太坊 L1</text><text x="317" y="24" text-anchor="middle" class="fx-t-b">Base</text><text x="395" y="24" text-anchor="middle" class="fx-t-b">Arbitrum</text><text x="473" y="24" text-anchor="middle" class="fx-t-b">Solana</text><text x="551" y="24" text-anchor="middle" class="fx-t-b">HyperEVM</text><text x="629" y="24" text-anchor="middle" class="fx-t-b">应用链</text>
<text x="190" y="50" text-anchor="end" class="fx-t">安全与退出（5）</text>
<text x="190" y="74" text-anchor="end" class="fx-t">每次操作成本（4）</text>
<text x="190" y="98" text-anchor="end" class="fx-t">速度（3）</text>
<text x="190" y="122" text-anchor="end" class="fx-t">用户与流动性（4）</text>
<text x="190" y="146" text-anchor="end" class="fx-t">工具与复用（3）</text>
<text x="190" y="170" text-anchor="end" class="fx-t">可组合性（3）</text>
<text x="190" y="194" text-anchor="end" class="fx-t">去中心化（2）</text>
<text x="190" y="218" text-anchor="end" class="fx-t">监管处境（2）</text>
<text x="190" y="242" text-anchor="end" class="fx-t">路线图稳定性（2）</text>
<rect x="202" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="50" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="60" width="74" height="20" rx="3" class="fx-bad"/><text x="239" y="74" text-anchor="middle" class="fx-t">1</text>
<rect x="202" y="84" width="74" height="20" rx="3" class="fx-bad"/><text x="239" y="98" text-anchor="middle" class="fx-t">2</text>
<rect x="202" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="122" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="170" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="180" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="194" text-anchor="middle" class="fx-t">5</text>
<rect x="202" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="202" y="228" width="74" height="20" rx="3" class="fx-ok"/><text x="239" y="242" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="50" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="74" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="122" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="280" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="317" y="194" text-anchor="middle" class="fx-t">2</text>
<rect x="280" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="317" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="280" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="317" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="358" y="36" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="50" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="74" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="358" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="122" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="146" text-anchor="middle" class="fx-t">5</text>
<rect x="358" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="180" width="74" height="20" rx="3" class="fx-gold"/><text x="395" y="194" text-anchor="middle" class="fx-t">3</text>
<rect x="358" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="358" y="228" width="74" height="20" rx="3" class="fx-ok"/><text x="395" y="242" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="36" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="50" text-anchor="middle" class="fx-t">3</text>
<rect x="436" y="60" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="74" text-anchor="middle" class="fx-t">5</text>
<rect x="436" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="98" text-anchor="middle" class="fx-t">5</text>
<rect x="436" y="108" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="122" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="132" width="74" height="20" rx="3" class="fx-bad"/><text x="473" y="146" text-anchor="middle" class="fx-t">1</text>
<rect x="436" y="156" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="170" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="180" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="194" text-anchor="middle" class="fx-t">3</text>
<rect x="436" y="204" width="74" height="20" rx="3" class="fx-ok"/><text x="473" y="218" text-anchor="middle" class="fx-t">4</text>
<rect x="436" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="473" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="36" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="50" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="60" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="74" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="551" y="98" text-anchor="middle" class="fx-t">4</text>
<rect x="514" y="108" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="122" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="132" width="74" height="20" rx="3" class="fx-ok"/><text x="551" y="146" text-anchor="middle" class="fx-t">4</text>
<rect x="514" y="156" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="170" text-anchor="middle" class="fx-t">3</text>
<rect x="514" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="194" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="204" width="74" height="20" rx="3" class="fx-bad"/><text x="551" y="218" text-anchor="middle" class="fx-t">2</text>
<rect x="514" y="228" width="74" height="20" rx="3" class="fx-gold"/><text x="551" y="242" text-anchor="middle" class="fx-t">3</text>
<rect x="592" y="36" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="50" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="60" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="74" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="84" width="74" height="20" rx="3" class="fx-ok"/><text x="629" y="98" text-anchor="middle" class="fx-t">4</text>
<rect x="592" y="108" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="122" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="132" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="146" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="156" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="170" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="180" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="194" text-anchor="middle" class="fx-t">1</text>
<rect x="592" y="204" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="218" text-anchor="middle" class="fx-t">2</text>
<rect x="592" y="228" width="74" height="20" rx="3" class="fx-bad"/><text x="629" y="242" text-anchor="middle" class="fx-t">2</text>
<line x1="200" y1="256" x2="668" y2="256" class="fx-line"/>
<text x="190" y="276" text-anchor="end" class="fx-t-b">加权得分</text>
<text x="239" y="276" text-anchor="middle" class="fx-t-b">3.96</text><text x="317" y="276" text-anchor="middle" class="fx-t-hl">4.29</text><text x="395" y="276" text-anchor="middle" class="fx-t-b">4.14</text><text x="473" y="276" text-anchor="middle" class="fx-t-b">3.61</text><text x="551" y="276" text-anchor="middle" class="fx-t-b">2.89</text><text x="629" y="276" text-anchor="middle" class="fx-t-bad">(1.71)</text>
<text x="190" y="302" text-anchor="end" class="fx-t-b">门槛 G1–G3</text>
<text x="239" y="302" text-anchor="middle" class="fx-t-ok">通过</text><text x="317" y="302" text-anchor="middle" class="fx-t-ok">通过</text><text x="395" y="302" text-anchor="middle" class="fx-t-ok">通过</text><text x="473" y="302" text-anchor="middle" class="fx-t-ok">通过</text><text x="551" y="302" text-anchor="middle" class="fx-t-ok">通过</text><text x="629" y="302" text-anchor="middle" class="fx-t-bad">G2、G3 未过</text>
</svg>
<figcaption>图 2 · Harbor 的决策矩阵（括号里是权重；分数是 Harbor 依据有日期的事实做出的判断，截至 2026 年 9 月下旬）。绿色 4–5，金色 3，红色 1–2。应用链的 1.71 放在括号里，因为两道门槛反正会把它归零。Base 和 Arbitrum 只差 4 个加权分（120 对 116），折合 0–5 分制约 0.14 分：不到改动一个分数的量。</figcaption>
</figure>

每位候选者最有力的支持和反对理由，以及分数背后的事实：

- **以太坊 L1（3.96）。** 支持：最深的结算（腐化三分之一质押约需 390.6 亿美元），约 1,626 亿美元稳定币和 538 亿美元 DeFi，最广的客户端和验证者基础，约 12.8 分钟最终确定。反对：平静日的中位交易约 0.044 美元（2026-09-26），Harbor 的玩家平静时每月要付 0.60 美元，高峰时则是几百美元。
- **Base（4.29）。** 支持：中位成本 0.0010 美元，2 秒出块加 200 毫秒 Flashblocks，按保障价值是最大的 L2（164.9 亿美元），有 49.7 亿美元稳定币，第 1 阶段加 TEE 与 ZK 双重证明，EVM 代码原样可用。反对：一个由 Coinbase 运营的排序器（2025 年 8 月停过 33 分钟，2026 年 6 月停过 116 + 20 分钟），一个能即时升级、没有退出窗口的安全委员会，以及一套年轻的自建技术栈（Base 在 2026 年 2 月宣布自建技术栈，3 月离开 Superchain）。
- **Arbitrum One（4.14）。** 支持：第 1 阶段，无需许可的 BoLD 证明，由 DAO 治理、退出窗口约 10 天，0.25 秒出块，保障 117.6 亿美元，46.4 亿美元稳定币。反对：强制打包最长要 24 小时，提款要 6 天 8 小时，中位交易约是 Base 的 4.6 倍。
- **Solana（3.61）。** 支持：DEX 成交量全链第一（30 天 767 亿美元），175.3 亿美元稳定币，手续费不到一美分，250 毫秒插槽，2024 年 2 月 6 日以来没有全网停机。反对：HBR、Boats 和 DAO 要用 Rust 重写；按投票账户算的中本聪系数是 18，一个客户端家族跑着约 85% 的质押；Alpenglow 的迁移预计在 2026 年 10 月，目前还没上线。
- **HyperEVM（2.89）。** 支持：紧挨着最繁忙的链上订单簿的 EVM，Hyperliquid 上约 75.6 亿美元 USDC，一个区块即最终。反对：27 个活跃验证者，其中 5 个基金会验证者约占 48% 的质押，没有自动罚没，截至 2026 年 9 月美国准入未获批准。[[hyperliquid]] 的结论是：观望，不搬。
- **Harbor 应用链（被门槛淘汰）。** 支持：自定义手续费规则、即时最终性。反对：腐化三分之一质押约需 20 万美元，却要守护约 42.7 万美元；没有原生 USDC；团队得全天候运营一个网络。Cosmos 世界展示了这在现实中意味着什么：2026 年 9 月 22 日，攻击者经由 Neutron 的治理夺取了管理权，Cosmos Hub 的验证者让 Hub 停摆，并把 1,227,121 枚 ATOM 转进一个恢复用的多签。

### ⑤ 一个家，几个前哨

多链听起来像是白捡的用户。可每多一条链，实际上都多出一套要保护的代码、一座安全性被最弱一环封顶的跨链桥（[[bridges]]）、一条要监控的总量不变式，以及分散到各处的流动性。所以 Harbor 把**家**和**前哨**分开：家里放所有必须牢牢结算的东西；每个前哨只做一件窄活，而且增加的信任有上限：

| 角色 | 链 | 那里有什么 | 增加的信任 | 何时 |
|---|---|---|---|---|
| 家 | Base | HBR、Boats、空投、资金池、DAO、商店 | Base 的委员会和排序器（已接受） | 现在 |
| 结算锚 | 以太坊 L1 | 什么都不搬；Base 在这里结算 | 无新增 | 现在 |
| 代币前哨 | Solana | HBR 锁在 Base 上的锁仓合约里；Solana 上是 Token-2022 代币（在那一侧销毁-铸造） | 2 个必需 + 3 选 2 的可选验证者，受限速封顶 | 玩家提出需求时 |
| 收款入口 | TRON | 什么都不放；由支付服务商收 USDT、结算成 USDC | 服务商、Tether 的冻结权 | 需求出现时 |
| 奖金发放 | XRPL | 什么都不放；由服务商给获奖者打款 | 服务商、稳定币发行方 | Cup 赛季 |
| 分发 | TON | “Harbor Pocket” 小游戏，不放金库 | Telegram 的平台规则 | 如果做的话 |
| 观察名单 | Hyperliquid | 什么都没有 | — | 每年复查 |

让前哨保持安全的规则是：**前哨可以持有凭证，但永远不持有家的钥匙**。DAO 的金库、HBR 的正本总量和管理员 Safe 都留在 Base。HBR 永远不在 Base 上铸造，Safe 才能在上线时放弃 HBR 的管理员角色：跨链桥在 Base 上只锁定 HBR，只有 Harbor 自己的适配器能铸出 Solana 上的那一份，所以不变式是 \(S_{\text{Solana}} + S_{\text{在途}} \le L_{\text{Base}}\)，其中 \(L_{\text{Base}}\) 是锁仓合约的余额（[[bridges]]）。任何一个前哨出事，损失都被它的限速或它那件窄活封了顶。

### ⑥ Harbor 的决策记录，以及什么会让雷米搬家

决定会过时。Harbor 用一种简短、标准的格式把它写下来，好让毕业项目、新加入的成员或者心存怀疑的玩家日后能重新检验：

```text
ADR-001  Harbor's home chain          (teaching record)
Status   accepted, 27 Sep 2026
Decision Base stays Harbor's home; Ethereum L1 is the
         settlement anchor; outposts per the table.
Scores   Base 4.29 · Arbitrum 4.14 · Ethereum 3.96
         Solana 3.61 · HyperEVM 2.89 · app-chain gated out
Cost     $0.0486 per player-month, $243/month for 5,000
Accept   Base Security Council can upgrade instantly
         one sequencer: censor <= 12 h, outages happen
         withdrawals 5 d (about 1 d with two proofs)
         Circle can freeze USDC
Mitigate big treasury moves wait for L1 finality
         UI shows "delayed" during outages
         contracts stay portable: plain EVM, no Base-only
         APIs; HBR 0x81e2…DB18 = createAddress(Remi, 1)
Tripwires Base below L2BEAT stage 1, or no forced inclusion
         tx filtering that hits players
         median fee > $0.01 for 30 days
         an outage longer than 24 h
Review   every 12 months, or on any tripwire
```

关键在“触发条件”（tripwires）。每一条都是别人能查证的事实；每一条触发时，都会让评分卡重新打开，而不是自动搬家。可移植性让重新打开的代价很低。HBR 在 Base 主网的地址是 `0x81e2…DB18`，也就是 `createAddress(Remi, 1)`：它只取决于雷米的账户和 nonce，与链无关。在任何一条别的 EVM 链上，只要雷米的账户在 nonce 1 部署，同一个合约就会落在同一个地址（[[deploy-upgrade]]）；Harbor 的代码也不调用任何 Base 独有的功能，比如 Base 的 B20 代币预编译。

> [!FACT] 输入数据（截至 2026 年 9 月下旬）
> Base：第 1 阶段，12 小时内强制打包，退出窗口“无”（升级需要安全委员会），提款 5 天、两套证明一致时约 1 天，中位交易 0.0010 美元。Arbitrum One：第 1 阶段，24 小时，约 10 天，6 天 8 小时，0.0046 美元。以太坊：12 秒插槽，约 12.8 分钟最终确定，中位 0.044 美元。Solana：2026 年 9 月 16 日起 250 毫秒插槽；Alpenglow 已上测试网和开发网，“预计 2026 年 10 月”。Hyperliquid：27 个活跃验证者，基金会约占 48% 质押。复用这张评分卡之前，每个数字都要重新核对：其中好几个在过去六个月里变过。

## @analogy
选链就像一家航运公司选母港。港务局决定谁能进港、能不能封港（安全与审查）。泊位费按每次靠港收取（每次操作的成本）。有的港口几分钟就能清关，有的要几个小时（速度与最终性）。客户和别的航运公司要么已经在那里，要么不在（用户、流动性、可组合性）。你的吊车要么正好对得上码头，要么得重造（工具与代码复用）。公司把船队登记在一个母港，把保险柜也放在那里，再到客户所在的港口开分公司，用渡轮连起来。

Harbor 的方案读起来一模一样：船籍登记和保险柜（HBR、DAO、金库）留在母港 Base；分公司在 TRON 上卖票、在 XRPL 上发奖金、在 TON 上跑小游戏；一条渡轮（跨链桥）把 HBR 运到 Solana，而且渡轮的载量是故意限死的。

这个比喻在两处失灵。真实的港口不会因为一次委员会投票就一夜之间改规矩，而链会：Base 的安全委员会可以即时升级——所以决策记录里要列触发条件。再者，渡轮上的货物是真的在走，而代币从不离开自己的链：跨链桥在一边锁定或销毁、在另一边铸出一张凭证，所以链上的“渡轮事故”能印出从来不存在的货。

## @misconceptions
- **“手续费最低的链赢。”** —— 手续费只是九个权重之一。每月 20 次操作，把 Harbor 从 Base 搬到 Solana，每位玩家约省 3.6 美分，代价是一次重写、一座跨链桥和一批新钱包。
- **“L2 和以太坊一样安全。”** —— 它继承的是以太坊强制执行的部分：数据、证明、结算。Base 的安全委员会仍然可以即时升级，它的排序器仍能把玩家晾上最多 12 小时；阶段告诉你这些还剩多少。
- **“多上几条链就是白捡的覆盖面。”** —— 每条链都多出一套代码、一座安全性至多等于两条链与它自身三者最小值的跨链桥，以及一条要监控的不变式。前哨可以持有凭证，永远不持有家的钥匙。
- **“应用链更便宜，因为玩家不付 Gas。”** —— 验证者和基础设施总得有人付钱。假设每月 5,000 美元，Harbor 应用链在 5,000 名玩家时每人每月 1 美元，要到约 103,000 名玩家才追平 Base；而它的质押守护的东西比它自己还值钱。
- **“加权评分卡给出客观答案。”** —— 分数和权重都是判断。这套方法的价值在于人人都看得见、能针对某个具体数字争论，并找出能翻转结果的那个权重改动；对 Base 和 Arbitrum 来说，这个改动很小。

## @takeaways
- 选链分三步：门槛（能不能跑你必须跑的东西，有没有原生的钱，能不能自由退出？）、权重（对这个产品哪些取舍最要紧？）、路径（用户、钱和代码已经在哪？）。
- 评分 \(S_j = G_j \sum_i w_i s_{ij} / \sum_i w_i\) 让判断显性化；永远要问：改哪个权重能翻转排名？
- 给每位活跃玩家的账单定价，\(c(N) = n_a f + F/N\)，繁忙日和平静日都要算；固定成本只在规模上才划算。
- 把必须牢牢结算的东西放在一个家里，再加职责窄、信任有上限的前哨；前哨持有凭证，永远不持有家的钥匙。
- 把决定连同接受的取舍和触发条件写下来，并保持合约可移植，好让重新打开它的代价一直很低。

## @quiz
1. Harbor 应用链在速度上能拿 4 分（满分 5）。为什么它仍然出局？
   - [ ] 因为它的加权得分低于 3
   - [ ] 因为应用链不能跑智能合约
   - [ ] 因为它的工具得分太低
   - [x] 因为它没过两道门槛——原生 USDC 和无需运营方许可的退出——而没过门槛会让分数归零
   > 门槛是相乘的：\(G_j = \prod_k g_{jk}\)。一条由 Harbor 团队自己运营、只有桥过来的美元的链，没满足的是速度再快也买不回来的要求。
2. Harbor 只给安全 5 分权重、给成本 4 分权重，别的都不算。链 A 得 5 分和 1 分；链 B 得 4 分和 5 分。哪条排名更高？
   - [ ] A，因为安全永远第一
   - [x] B：\((5 \times 4 + 4 \times 5)/9 \approx 4.44\)，A 是 \((5 \times 5 + 4 \times 1)/9 \approx 3.22\)
   - [ ] 打平，因为两条都各有一个高分
   - [ ] 没有全部九条标准就算不出来
   > 评分是加权平均。当成本也有很大权重时，给安全再高的权重也救不了一条成本只得 1 分的链。
3. 一条应用链几乎没有手续费，但假设每月有 5,000 美元固定成本；Base 每位玩家每月 0.0486 美元。大约从多少名活跃玩家起，应用链的人均成本更低？
   - [ ] 约 5,000
   - [ ] 约 10,300
   - [x] 约 103,000
   - [ ] 永远不会，因为固定成本不会下降
   > 令 \(F/N = n_a f\)：\(N = 5{,}000 / 0.0486 \approx 102{,}900\)。在此之下，“玩家不付 Gas”意味着 Harbor 付得更多。
4. Base 得 4.29、Arbitrum 得 4.14。把去中心化和路线图稳定性的权重都从 2 调到 4，两者打平。雷米应该得出什么结论？
   - [x] 两者之差在这套方法的误差之内；决定取决于路径（玩家、资金池和 HBR 已在 Base 上），应当连同触发条件一起记录下来
   - [ ] Base 客观上更好，因为 4.29 更高
   - [ ] Harbor 必须搬到 Arbitrum，因为去中心化最重要
   - [ ] 评分卡没用，应该扔掉
   > 评分卡的任务是把判断摆出来。当一个说得通的权重改动就能翻转排名时，诚实的答案是明确说出靠什么打破平局，并写下什么会重新打开这个决定。
5. HBR 以“Base 上锁定、Solana 上铸出 Token-2022 副本”的方式、由彼此独立的验证者桥接到 Solana。Solana 上的 HBR 有多安全？
   - [ ] 和 Solana 一样安全
   - [ ] 和 Base 一样安全，因为正本总量在 Base 上
   - [x] 至多等于 Base、Solana 和跨链桥验证者三者中最弱的那个，损失受限速封顶
   - [ ] 等于三者之和
   > \(\text{Sec} \le \min(\text{Sec}_A, \text{Sec}_B, \text{Sec}_{\text{bridge}})\)。这就是前哨只持有凭证、限速给伪造消息能铸出的量封顶的原因。
6. Harbor 的决策记录里，哪个事件被写成会重新打开选链决定的触发条件？
   - [ ] 一条新链宣布了更低的手续费
   - [ ] HBR 价格跌破 0.02 美元
   - [ ] 一个玩家在 Discord 上抱怨
   - [x] Base 跌到第 1 阶段以下，或者取消了强制打包
   > 触发条件是能查证、并且会改变 Harbor 所接受的信任的事实：委员会的权力边界和逃离通道。价格波动和营销口号都不是触发条件。

## @further
- [L2BEAT 扩容总览](https://l2beat.com/scaling/summary) —— 每条被跟踪 L2 的阶段、保障价值、强制打包和退出窗口；评分卡“安全”一行的来源。
- [growthepie](https://www.growthepie.com) —— 各链的中位交易成本、活跃度和稳定币供应，成本一列的来源。
- [Base：Base 链的下一章](https://blog.base.dev/next-chapter-for-base-chain-1) —— Base 为什么在 2026 年换成自建技术栈，Harbor 评分卡里的一条路线图事项。
- [SIMD-0326：Alpenglow](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md) —— 将改变 Solana 最终性的共识改动，截至 2026 年 9 月仍在等待上主网。
- [Hyperliquid：运行验证者](https://hyperliquid.gitbook.io/hyperliquid-docs/validators/running-a-validator) —— 活跃集合怎样选出，HyperEVM 去中心化分数的依据。
- [Circle CCTP](https://developers.circle.com/cctp) —— 有原生 USDC 的链的清单，即 Harbor 的门槛 G2。
- [以太坊基金会：L1 与 L2 怎样共建最强的以太坊](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) —— “L1 是枢纽”的定位，以及为什么第 1 阶段加撤离测试很重要。

## @next
链选好了，它带来的信任也写下来了。现在像马洛里那样想：HBR 不可升级，金库藏在一个 10 天的投票流程后面，跨链桥也限了速——最便宜的突破口在哪？[[threat-model]] 为 Harbor 画出攻击树，给每一条路径标上价格。
