---
id: design-method
prereqs: institutions, bridges, opsec, l2-landscape, daos
demo: design-method
---

# 设计方法：从需求到信任假设

## @hook
零件你都认识了：密钥、合约、Rollup、资金池、DAO、跨链桥。可一个产品不是一堆零件。这一课把整门课变成一套十步方法，核心只有一个问题，对每个部件都问一遍：谁能审查、盗取、冻结、升级或让它停摆？要做到这一点，对方得付出多少代价？

## @bridge
[[institutions]] 走完了“谁在大规模使用加密”的最后一站。在那之前，[[bridges]] 和 [[opsec]] 已经让我们看到价值真正从哪里漏掉：多半是验证者、密钥和配置，很少是数学被攻破。从第 21 阶段起，我们不再添新零件，而是开始用它们做设计。这一课同时落在四个观念上，并把它们变成一张能逐项打勾的清单：① 什么放进共享状态，② 谁必须验证什么，③ 谁握着哪把钥匙，④ 谁因守规矩而得到报酬——以及谁会因作恶而得到报酬。

## @intuition
Harbor 再过几周就要上线。雷米把所有会动的部件钉在工作室的墙上：HBR 代币、Harbor Boats 船只合集、空投合约、HBR/USDC 资金池、DAO 和它的金库、网上商店、游戏服务器、玩家的钱包，还有 Base 本身。在这些卡片上方，雷米写下一个问题：

**“如果这个部件明天倒戈，它能干什么？”**

所有答案都能归进五个动词。我们把它们叫作**五种权力**：

- **审查（censor）**：拒绝打包某人的交易。Base 的排序器最多能把一个玩家晾 12 小时，之后玩家可以经由以太坊把交易强制打包进去（[[l2-landscape]]）。
- **盗取（steal）**：挪走不属于自己的资产。谁握有足够份额的管理员密钥，谁就能做到。
- **冻结（freeze）**：让特定资产动不了。Circle 可以冻结任何地址上的 USDC。
- **升级（upgrade）**：改规则。Base 的安全委员会能即时升级 Base 的合约；谁控制一个代理合约，谁就能把它背后的代码换掉。
- **停摆（halt）**：让一切停下。2026 年 6 月 25 日，Base 的排序器停了 116 分钟。

一条**信任假设**（trust assumption）就是这样一句话：“我们假设参与方 X 不会对资产 A 使用权力 P。”不管雷米写不写下来，Harbor 都有十来条这样的假设。把它们写下来、在每一条旁边标上价格，就是这个领域里好设计的大半功夫。

> [!REMI] 白板
> 雷米的需求每条只占一行。上线时约 5,000 名玩家，每人每月大约 20 次链上操作。每次操作玩家最多花 1 美分，3 秒内确认。玩家拥有自己的船和代币，不用征得工作室同意就能离开。HBR 的总量是 100,000,000 枚，永远不变。清单下面，雷米补了一个问题，这一课剩下的部分都在回答它：Harbor 的每个部件，谁能打破其中一条承诺？对方要试一次，得花多少钱？

这套方法有十步。每一步是一个问题，每个问题都是这门课的一个阶段：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="十步设计画布，从威胁模型回到信任假设的循环">
<defs><marker id="design-method-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="69" y="54" text-anchor="middle" class="fx-t-b">1 需求</text><text x="69" y="72" text-anchor="middle" class="fx-t-sm">用数字写</text>
<rect x="144" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="203" y="54" text-anchor="middle" class="fx-t-b">2 参与者</text><text x="203" y="72" text-anchor="middle" class="fx-t-sm">资产与价值</text>
<rect x="278" y="30" width="118" height="58" rx="8" class="fx-hl"/><text x="337" y="54" text-anchor="middle" class="fx-t-b">3 信任</text><text x="337" y="72" text-anchor="middle" class="fx-t-sm">五种权力 ② ③</text>
<rect x="412" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="471" y="54" text-anchor="middle" class="fx-t-b">4 链上/链下</text><text x="471" y="72" text-anchor="middle" class="fx-t-sm">什么是状态 ①</text>
<rect x="546" y="30" width="118" height="58" rx="8" class="fx-box"/><text x="605" y="54" text-anchor="middle" class="fx-t-b">5 选链</text><text x="605" y="72" text-anchor="middle" class="fx-t-sm">信任谁 ②</text>
<rect x="546" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="605" y="174" text-anchor="middle" class="fx-t-b">6 合约</text><text x="605" y="192" text-anchor="middle" class="fx-t-sm">升级策略 ③</text>
<rect x="412" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="471" y="174" text-anchor="middle" class="fx-t-b">7 激励</text><text x="471" y="192" text-anchor="middle" class="fx-t-sm">谁拿报酬 ④</text>
<rect x="278" y="150" width="118" height="58" rx="8" class="fx-bad"/><text x="337" y="174" text-anchor="middle" class="fx-t-b">8 威胁模型</text><text x="337" y="192" text-anchor="middle" class="fx-t-sm">最便宜的攻击</text>
<rect x="144" y="150" width="118" height="58" rx="8" class="fx-box"/><text x="203" y="174" text-anchor="middle" class="fx-t-b">9 运维</text><text x="203" y="192" text-anchor="middle" class="fx-t-sm">与合规</text>
<rect x="10" y="150" width="118" height="58" rx="8" class="fx-ok"/><text x="69" y="174" text-anchor="middle" class="fx-t-b">10 指标</text><text x="69" y="192" text-anchor="middle" class="fx-t-sm">是否奏效？</text>
<line x1="128" y1="59" x2="142" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="262" y1="59" x2="276" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="396" y1="59" x2="410" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="530" y1="59" x2="544" y2="59" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="605" y1="88" x2="605" y2="148" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="546" y1="179" x2="532" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="412" y1="179" x2="398" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="278" y1="179" x2="264" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<line x1="144" y1="179" x2="130" y2="179" class="fx-line" marker-end="url(#design-method-ah)"/>
<path d="M337,150 C337,120 337,118 337,90" fill="none" class="fx-line-bad fx-dash" marker-end="url(#design-method-ah)"/>
<text x="345" y="126" class="fx-t-bad">找到便宜的攻击？回到第 3 步</text>
<text x="340" y="236" text-anchor="middle" class="fx-t-sm">① 状态 · ② 验证 · ③ 所有权 · ④ 激励</text>
</svg>
<figcaption>图 1 · 设计画布。需求排在最前，因为后面每个答案都是拿它们做取舍。信任排在选链之前，因为选链大体上就是选择信任谁。威胁模型排在合约之后，因为只有已经存在的设计才能被攻击——而它通常会把你送回第 3 步。</figcaption>
</figure>

为什么非要有一套方法？因为 2024–2026 年代价最高的失败，很少是精巧的密码学问题。Drift 在 2026 年 4 月损失 2.8526 亿美元，原因是一个 5 把钥匙里 2 把就能签、而且没有时间锁的管理员多签。同一个月，KelpDAO 损失约 2.9 亿美元，因为它的跨链桥接受只由一个验证者核对过的消息。Bybit 在 2025 年 2 月损失约 14.4–15 亿美元：被攻破的钱包界面给签名人看的是一笔交易，让他们签下的却是另一笔。放在画布上，这些都会是清清楚楚的一行：一大笔价值，只由很少几个人或一个配置项守着。

在下面任选 Harbor 的一个部件，看看谁对它握有五种权力中的哪几种、哪个真实事件说明了危险、Harbor 又怎样应对：

::demo[design-method-wrong]

> [!THINK] Harbor Cup 决赛的结果决定着一个真金白银的预测市场。比赛本身要不要搬到链上跑，好让谁都不必信任 Harbor 的游戏服务器？
> 先猜，再点开答案。
> ---
> 不要。一场帆船比赛每秒有成千上万次物理更新，任何链都装不下，也没有人需要把它重算一遍。陌生人必须能验证的是**结果**，因为钱取决于它。所以结果要经由一个可以被质疑的结算流程上链（押金加质疑窗口，见 [[market-design]]）。把比赛搬上链并不会消除信任，只会把信任挪到给链喂数据的服务器身上。**上链的是陌生人必须验证的东西，而不是你能放上去的一切。**

这一课拆成六块：

- ① 画布：按顺序问的十个问题
- ② 需求、参与者与资产，用数字写
- ③ 信任假设：五种权力与信任登记表
- ④ 链上与链下的划分
- ⑤ 合约、激励、运维与指标
- ⑥ Harbor 填好的画布，以及它抓出的危险信号

## @mechanics

### ① 画布：按顺序问的十个问题

| 步骤 | 问题 | Harbor 的简短回答 | 课程里在哪学过 |
|---|---|---|---|
| 1 需求 | 用户需要什么成立？用数字说 | 5,000 名玩家，每月约 20 次操作，每次 ≤ 1 美分、≤ 3 秒，玩家随时能走 | [[why-crypto]]、[[scaling-problem]] |
| 2 参与者与资产 | 谁参与？什么东西值得偷？ | 玩家、工作室、DAO、服务商、马洛里；HBR、USDC、船、金库、资金池 | [[token-types]] |
| 3 信任假设 | 谁能审查、盗取、冻结、升级、停摆？ | 见 ③ 的登记表 | [[l2-landscape]]、[[bridges]] |
| 4 链上/链下 | 陌生人必须能验证什么？ | 所有权和钱上链，玩法在链下 | [[smart-contracts]]、[[merkle-trees]] |
| 5 选链 | 被验证的部分放在哪？ | Base，在 [[choosing-a-chain]] 里重新检验 | [[appchains]] |
| 6 合约 | 什么能改？谁来改？多快？ | HBR 不可升级；商店可升级，但要经 3-of-5 Safe 和 48 小时 | [[deploy-upgrade]] |
| 7 激励 | 谁因做什么而拿报酬？ | 归属计划、空投、资金池手续费、代付预算 | [[supply-emissions]]、[[value-accrual]] |
| 8 威胁模型 | 最便宜的攻击是什么？ | [[threat-model]] | [[hack-casebook]] |
| 9 运维与合规 | 谁盯着、谁动手、受哪部法律约束？ | 监控、应急手册、发行路径 | [[regulation]]、[[securities-law]] |
| 10 指标 | 怎么知道它在正常工作？ | 留存、每位玩家的成本、发现事故的时间 | [[landscape-2026]] |

有三条规则让这套方法不走样。**写数字，不写形容词**：“便宜”不是需求，“每次操作 ≤ 1 美分”才是。**每种权力都要落到一个具体参与方**：“协议可以暂停”把人藏起来了，“3-of-5 Safe 可以暂停”没有。**要循环**：第 8 步几乎总会找出点什么，把你送回第 3 步或第 6 步；设计完成的标志是循环再也找不出便宜的攻击，而不是纸写满了。

### ② 需求、参与者与资产，用数字写

测不出来的需求只是愿望。下面是 Harbor 的清单，每一条都附上说明它已经满足的那个数字：

| 需求 | 门槛 | Harbor 在 Base 上（2026-09-27） |
|---|---|---|
| 每次玩家操作的成本 | ≤ 0.01 美元 | 一次代付的 150,000 Gas 操作，按 0.006 gwei 计是 \(150{,}000 \times 0.006 = 900\) gwei，按 2,700 美元的 ETH 约 0.0024 美元 |
| 确认时间 | ≤ 3 秒 | 2 秒出块，200 毫秒 Flashblocks |
| 金库大额转账的最终结算 | 不可逆 | 等 L1 上的批次最终确定，约 13–19 分钟 |
| 不经许可就能离开 | 任何时候 | 自托管；12 小时内强制打包；提款回 L1 要 5 天（两套证明一致时约 1 天） |
| 固定总量 | 100,000,000 HBR | 不可升级的代币合约，部署时就铸满上限；上线时 Safe 放弃 HBR 的管理员角色，从此没人能再授予 `MINTER_ROLE`、把烧掉的 HBR 重新铸出来 |
| 付款 | 原生 USDC | Base 上由 Circle 发行的 USDC |

参与者：像萨姆这样的玩家；五人工作室；DAO 的代币持有人；Harbor 依赖的服务商（Base 及其运营方 Coinbase、Circle、一个预言机网络、RPC 服务商、代币化国债基金的发行方）；还有马洛里——接下来两课里所有敌对角色都由马洛里扮演。

资产按示意性的上线价格（每枚 HBR 0.02 美元，每个 ETH 2,700 美元）估值。这些数字就是登记表里“风险价值”那一栏：

| 资产 | 在哪里 | 示意价值 |
|---|---|---|
| HBR 的固定总量 | 代币合约 | FDV 200 万美元 |
| 首发资金池 | 5,000,000 HBR + 100,000 USDC | 20 万美元 |
| DAO 金库 | 5,000,000 HBR、放在国债基金里的 100,000 USDC、抵押出去的 10 ETH | 总额约 22.7 万美元 |
| 玩家的空投 | 10,000,000 HBR，分给 5,000 名玩家 | 20 万美元 |
| 商店里沉淀的钱 | 最多 2,000 张通行证 × 25 USDC | 50,000 USDC |
| Harbor Cup 市场 | DAO 的 700 USDC 补贴加上交易者的下注 | 萨姆第一笔交易后约 1,200 美元 |
| 声誉与在线时间 | 处处都有 | 不按美元算，但真实存在 |

### ③ 信任假设：五种权力与信任登记表

**信任登记表**（trust register）是画布的核心：每个对某项资产握有五种权力之一的参与方占一行，每行两个数字。**风险价值**（value at risk，VaR）是这个参与方能拿走、冻住或弄坏的东西值多少。**腐化成本**（cost of corruption，CoC）是攻击者为了让它作恶必须花掉或赔掉的钱：会被罚没的质押、必须偷到的密钥、必须买下的选票。把两者一比：

$$
m_r = \frac{\mathrm{CoC}_r}{\mathrm{VaR}_r}, \qquad \text{第 } r \text{ 行只有在 } m_r > 1 \text{ 时才在经济上安全}
$$

其中 \(m_r\) 是第 \(r\) 行的**安全边际**。`_eth.js` 里的引擎函数 `isEconomicallySecure` 检验的正是 \(\mathrm{CoC} > \mathrm{VaR}\)。边际只比 1 高一点并不值得安心：两个数都是估计，攻击者还可能把一部分成本收回来。

> [!EXAMPLE] 三个边际，三种结论
> **以太坊结算。** 控制 4,340 万枚质押 ETH 的三分之一，按 2,700 美元计要 \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$39.06\text{B}\)（`costToAttack`），约 390.6 亿美元。拿来和 Harbor 全部 200 万美元的 FDV 相比：\(m = 39.06\text{B} / 2\text{M} \approx 19{,}530\)。
>
> **一条用质押 HBR 保护的 Harbor 应用链**（[[appchains]]）：如果 30% 的总量被质押，其中三分之一值 \(10{,}000{,}000 \times \$0.02 = \$200{,}000\)，而它要守护资金池加金库，共 \(\$200{,}000 + \$227{,}000 = \$427{,}000\)。于是 \(m = 200{,}000 / 427{,}000 \approx 0.47\)。攻击划算。
>
> **DAO。** 法定人数是 4,000,000 HBR。从首发资金池里买这么多，要 `cpGetAmountIn(4,000,000, 100,000, 5,000,000)` = 401,203.61 美元，价格会从 0.02 美元被推到约 0.50 美元。与 22.7 万美元的金库相比：\(m \approx 1.77\)，而且前提是攻击者收不回这笔本金。边际很薄，所以 DAO 还需要时间锁和一个只能否决的守护者。

一项资产通常同时被好几个信任点守着：链、合约的管理员、管理员之上的治理。攻击者会挑最便宜的那个：

$$
\mathrm{CoC}(a) = \min_{r \in T(a)} \mathrm{CoC}_r
$$

其中 \(T(a)\) 是登记表里所有能挪动或冻结资产 \(a\) 的行。这就是你在 [[bridges]] 里见过的“最弱一环”规则，用在了跨链代币以外的地方。如果 Harbor 的金库放在一个要花 401,203.61 美元才能买下的 DAO 后面，可那个 Timelock 合约却能被工作室的 2-of-3 多签升级，那么金库的价值恰好等于两把被偷走的钥匙的价钱。

最后，把所有“守门的比守的东西还便宜”的价值加起来：

$$
U = \sum_{r} \mathrm{VaR}_r \cdot \mathbf{1}\!\left[\mathrm{CoC}_r \le \mathrm{VaR}_r\right]
$$

其中 \(\mathbf{1}[\cdot]\) 在条件成立时取 1、否则取 0，\(U\) 叫作**无保护价值**。设计目标是 \(U = 0\)。只有两条路：**抬高腐化成本**（更多彼此独立的签名人、有人盯着的延迟、会被罚没的质押），或者**压低风险价值**（限速、上限、别让一把钥匙背后压着太多价值、用不可升级直接删掉一整行）。

Harbor 设计好的登记表（数值为示意，截至 2026 年 9 月）：

| 参与方 | 权力 | 资产与风险价值 | 腐化它需要什么 | 缓解措施 |
|---|---|---|---|---|
| 以太坊验证者 | ⅓ 可停摆，⅔ 可改写 | 一切的最终结算 | 约 390.6 亿美元，并被罚没 | 无需额外措施 |
| Base 安全委员会 | 即时升级 | Base 上的每个合约 | ≥ 8 名具名成员中的 ≥ 75%：法律和声誉，不是质押 | 盯住 Base 的升级；备好撤离手册 |
| Base 排序器（Coinbase） | 审查 ≤ 12 小时，停摆 | 时间，不是资金 | 一家公司 | 强制打包；界面显示“延迟” |
| Circle | 冻结 | 资金池里 100,000 USDC、金库里 100,000 | 一纸法律命令 | 接受，并写进文档 |
| 管理员 Safe，3-of-5 + 48 小时 | 升级商店、暂停 | 商店沉淀 ≤ 50,000 USDC | 3 把密钥（按每把假设 20,000 美元计约 60,000 美元），外加 48 小时无人察觉 | 硬件签名、告警 |
| DAO 投票人 | 动用金库 | 22.7 万美元 | 买下法定人数要 401,203.61 美元，外加 10 天公开流程 | 快照、时间锁、守护者 |
| ETH/USD 预言机网络 | 报错价 | DAO 的 10 ETH（27,000 美元） | 预言机多数节点 | 健康因子 1.485 |
| 游戏服务器 | 报告结果 | Cup 市场约 1,200 美元 | 工作室自己 | 押金 + 质疑窗口 |
| 跨链桥验证者（第二阶段） | 在 Solana 上铸造 | 用无背书 HBR 换走资金池的 USDC | 2 个必需 + 3 选 2 的可选运营方 | 限速 → ≤ 28,510 美元 |
| 前端、DNS、依赖包 | 弹出恶意签名请求 | 玩家的授权额度 | 多个彼此独立的发布账户（签名构建） | IPFS + ENS、代码包哈希监控、可读的签名提示 |
| HBR 代币 | 上线后无人（Safe 放弃管理员角色） | 总量 | 这一行已删除：不可升级，管理员已放弃 | — |

<figure>
<svg viewBox="0 0 680 350" role="img" aria-label="Harbor 的信任边界图：上方是玩家、前端和游戏服务器；中间是 Base 与 Harbor 的合约；下方是外部信任点和以太坊">
<defs><marker id="design-method-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="190" height="44" rx="8" class="fx-hl"/><text x="115" y="29" text-anchor="middle" class="fx-t-b">玩家</text><text x="115" y="45" text-anchor="middle" class="fx-t-sm">通行密钥智能账户</text>
<rect x="245" y="10" width="190" height="44" rx="8" class="fx-box"/><text x="340" y="29" text-anchor="middle" class="fx-t-b">前端</text><text x="340" y="45" text-anchor="middle" class="fx-t-sm">IPFS + ENS，签名构建</text>
<rect x="470" y="10" width="190" height="44" rx="8" class="fx-box"/><text x="565" y="29" text-anchor="middle" class="fx-t-b">游戏服务器</text><text x="565" y="45" text-anchor="middle" class="fx-t-sm">结果 → 可质疑的根</text>
<rect x="236" y="4" width="208" height="56" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="461" y="4" width="208" height="56" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="14" y="76" width="652" height="170" rx="12" fill="none" class="fx-line-bad fx-dash"/>
<text x="132" y="94" class="fx-t-bad">Base L2 · 排序器（审查、停摆）+ 安全委员会（升级）</text>
<rect x="30" y="104" width="112" height="44" rx="8" class="fx-ok"/><text x="86" y="123" text-anchor="middle" class="fx-t-b">HBR</text><text x="86" y="139" text-anchor="middle" class="fx-t-sm">不可升级</text>
<rect x="152" y="104" width="112" height="44" rx="8" class="fx-box"/><text x="208" y="123" text-anchor="middle" class="fx-t-b">Boats</text><text x="208" y="139" text-anchor="middle" class="fx-t-sm">5,000 · ERC-721</text>
<rect x="274" y="104" width="112" height="44" rx="8" class="fx-box"/><text x="330" y="123" text-anchor="middle" class="fx-t-b">空投</text><text x="330" y="139" text-anchor="middle" class="fx-t-sm">Merkle 根</text>
<rect x="396" y="104" width="120" height="44" rx="8" class="fx-box"/><text x="456" y="123" text-anchor="middle" class="fx-t-b">资金池</text><text x="456" y="139" text-anchor="middle" class="fx-t-sm">LP 锁到第 48 月</text>
<rect x="526" y="104" width="126" height="44" rx="8" class="fx-box"/><text x="589" y="123" text-anchor="middle" class="fx-t-b">商店</text><text x="589" y="139" text-anchor="middle" class="fx-t-sm">UUPS 代理</text>
<rect x="30" y="176" width="234" height="52" rx="8" class="fx-hl"/><text x="147" y="198" text-anchor="middle" class="fx-t-b">DAO：Governor + Timelock</text><text x="147" y="216" text-anchor="middle" class="fx-t-sm">金库约 22.7 万美元 · 10 天流程</text>
<rect x="274" y="176" width="242" height="52" rx="8" class="fx-btc"/><text x="395" y="198" text-anchor="middle" class="fx-t-b">USDC</text><text x="395" y="216" text-anchor="middle" class="fx-t-sm">发行方可冻结任何地址</text>
<rect x="526" y="176" width="126" height="52" rx="8" class="fx-gold"/><text x="589" y="198" text-anchor="middle" class="fx-t-b">管理员 Safe</text><text x="589" y="216" text-anchor="middle" class="fx-t-sm">3-of-5 → 48 小时</text>
<rect x="520" y="170" width="138" height="64" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<line x1="589" y1="176" x2="589" y2="150" class="fx-line" marker-end="url(#design-method-ah2)"/>
<line x1="115" y1="54" x2="115" y2="102" class="fx-line" marker-end="url(#design-method-ah2)"/>
<rect x="20" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="120" y="285" text-anchor="middle" class="fx-t">ETH/USD 预言机网络</text>
<rect x="240" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="340" y="285" text-anchor="middle" class="fx-t">跨链桥验证者（第二阶段）</text>
<rect x="460" y="260" width="200" height="40" rx="8" class="fx-box2"/><text x="560" y="285" text-anchor="middle" class="fx-t">国债基金发行方</text>
<rect x="14" y="254" width="652" height="52" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<rect x="14" y="316" width="652" height="28" rx="8" class="fx-fill-ink"/><text x="340" y="335" text-anchor="middle" class="fx-t-inv">以太坊 L1：数据、证明、最终结算（腐化三分之一约需 390 亿美元）</text>
</svg>
<figcaption>图 2 · Harbor 的信任边界图。每一条红色虚线圈住的，都是至少握有五种权力之一的参与方。绿色表示那一行已被删除：HBR 不可升级，上线时 Safe 又放弃了它的管理员角色，从此没人能再授予铸造权限。最大的边界是 Base 本身——所以第 5 步“选链”要单独用一课来讲。</figcaption>
</figure>

在 Harbor 的三类信任点上亲手算一算：链上的质押、多签里的密钥、在市场上买来的选票。

::demo[design-method-trust]

> [!WARN] 钥匙可以数，失败必须独立
> 3-of-5 Safe 的强度，取决于攻击者需要多少次**彼此独立**的失败。2022 年的 Ronin，9 把验证者密钥里有 4 把由同一家公司运营（[[bridges]]）。2025 年的 Bybit，所有签名人用的是同一个被攻破的界面。2026 年的 Drift，一场持续六个月的社会工程攻击接触到了好几名贡献者。估算多签的腐化成本时要问：攻破一次，能拿到一把钥匙，还是三把？

> [!FACT] 损失从哪里来（截至 2026 年 9 月）
> Chainalysis 统计 2024 年被盗 22 亿美元，私钥被攻破占其中价值的 43.8%；2025 年被盗超过 34 亿美元，朝鲜黑客组织拿走 20.2 亿美元，占“服务被攻破”类损失的 76%。本课程案例簿里 2026 年的几起大事件指向同一个方向：Drift（密钥，没有时间锁）、KelpDAO（1-of-1 的验证者配置）、Liquid Network（验证代码的漏洞）。信任登记表就是让这些问题在上线之前现形的地方。

### ④ 链上与链下的划分

公链上的一切都会被复制、要付费、而且永远公开。所以划分要过三道检验。一样东西如果**承载价值**（代币、船、金库），如果**陌生人必须验证它**（谁拥有什么、资金池的规则），或者如果它**必须比公司活得更久**（空投领取、DAO），就放上链。如果它要求快（玩法）、涉及隐私（玩家数据——公链会把它永远公开）、或者体积大（船的图片），就留在链下。

两者之间，是这门课里最有用的工具：**用一个链上哈希承诺链下数据**。一个赛季 5,000 条比赛结果变成一个 Merkle 根，任何玩家都能用下面这么多个哈希证明自己那一行：

$$
\ell = \lceil \log_2 n \rceil = \lceil \log_2 5{,}000 \rceil = 13 \text{ 个哈希}
$$

其中 \(\ell\) 是证明长度，\(n\) 是记录条数——和 [[merkle-trees]] 里空投的算法一模一样。反过来，如果把 5,000 条结果都写进新的存储插槽，大约要 \(5{,}000 \times 22{,}100 = 110{,}500{,}000\) Gas：将近以太坊一个区块 6,000 万上限的两倍；在 Base 上按 0.006 gwei 算约 \(\$1.79\)。在 Base 上是不贵，可它买不到任何 Merkle 根给不了的东西，还把每一条结果永久公开了。

| Harbor 的数据 | 放在哪 | 为什么 |
|---|---|---|
| HBR 余额、船、资金池、金库 | 链上（Base） | 承载价值；陌生人要验证 |
| 5,000 名玩家的空投名单 | 链下，根在链上 | 一个 32 字节的根，13 个哈希的证明 |
| 船的图片和元数据 | IPFS，CID 写进 `tokenURI` | 体积大；内容寻址让篡改可被发现 |
| 比赛过程与物理计算 | 游戏服务器 | 要快，没人需要重算 |
| 赛季结果、Cup 决赛 | 根在链上，可被质疑 | 钱取决于它：这是预言机问题 |
| 玩家邮箱和客服工单 | 私有数据库 | 永远不上公链 |

倒数第二行最需要小心。**只要一个链下事实决定了链上的钱，你就造出了一个预言机**，它需要一套结算流程：谁发布、谁能质疑、押多少、多长时间内有效（[[oracles]]、[[market-design]]）。

### ⑤ 合约、激励、运维与指标

**升级策略。** 每个合约写一行：能不能改、谁说了算、用户能提前多久知道。

| 合约 | 可改吗？ | 谁 | 延迟 | 理由 |
|---|---|---|---|---|
| HBR | 不可改 | — | — | 只有谁都再也铸不出新币，固定总量才可信：`MINTER_ROLE` 不授予任何人，管理员角色也被放弃 |
| Harbor Boats | 揭示后元数据冻结 | — | — | 持有人必须知道自己拥有的是什么 |
| 空投 | 不可改；截止后未领的 HBR 转给 DAO | — | — | 领取不能依赖工作室 |
| 商店 | UUPS 代理 | 3-of-5 Safe | 48 小时 | 价格和商品会变 |
| Governor + Timelock | 只能经由它自己的提案 | 代币持有人 | 1 + 7 + 2 = 10 天 | DAO 应该能慢慢演进 |
| 跨链桥适配器（第二阶段） | 只改配置 | DAO | 2 天时间锁 | 验证者配置**本身**就是安全性 |
| 暂停守护者 | 只能暂停，不能动资金 | Safe | 无 | 紧急情况需要速度 |

这张表背后的规则是：**每一种权力都配一个延迟，每一个延迟都配一个盯梢的人**。一个没人看的 48 小时时间锁，什么也保护不了。Harbor 的监控程序在每次出现 `CallScheduled` 和 `Upgraded` 事件时，都会通知全部五名签名人。

**激励。** 对每个参与者，写下它守规矩能挣什么、作恶又能挣什么。LP 挣手续费，但会输给套利（[[lp-economics]]）。投票人得不到直接报酬，这就是投票率低、法定人数重要的原因（[[daos]]）。代付方每月花掉 Harbor \(5{,}000 \times 20 \times 150{,}000 \times 0.006\) gwei = 0.09 ETH，约 243 美元（[[account-abstraction]]）。搜索者从萨姆的兑换里赚钱，除非默认滑点给这笔收入封了顶：设为 0.5% 时，夹子攻击从一笔 10,000 USDC 的买单里最多拿走约 50 美元（[[mev]]）。

**运维与合规。** 谁值班、跑哪些监控、谁有权按暂停键、团队怎样演练。哪些法律会碰到这次发行：代币的法律属性（[[securities-law]]），玩家所在地的稳定币和交易所规则（[[regulation]]）。本课程不提供法律意见；画布只保证有人问过这些问题。

**指标。** 少挑几个，而且要在上线之前挑好：月活跃玩家和留存；每位活跃玩家的成本（手续费加补贴）；流通量和资金池深度；发现事故所需的时间；尚未处理的危险信号数量；单把钥匙背后压着的最大价值。

### ⑥ Harbor 填好的画布，以及它抓出的危险信号

雷米的初稿放在幻灯片上看着没毛病。拿登记表过一遍，却冒出五个危险信号。每一个都像某个真实事件，每一个修正要么抬高了腐化成本，要么压低了风险价值：

1. **HBR 归雷米的钱包所有，还带一个“留给以后发奖励”的 `mint` 函数。** 风险价值：整整 200 万美元的 FDV，压在一台笔记本上。修正：社区奖励从固定的 35% 份额里出。HBR 不可升级，全部 100,000,000 枚在构造函数里一次铸满，没有人持有 `MINTER_ROLE`，上线时 Safe 又放弃了管理员角色，从此谁也无法再授予它。这一行直接消失。
2. **商店的升级密钥也在同一台笔记本上。** 修正：用硬件签名的 3-of-5 Safe，后面接 48 小时时间锁（[[opsec]]）。
3. **LP 代币直接交给 DAO 金库。** 雷米注入资金池，再把 LP 代币交给 DAO，作为协议自有流动性（[[launch-mechanisms]]、[[value-accrual]]），方向是对的：Harbor 的流动性应该归玩家的 DAO，而不是工作室。可这一条很隐蔽。攻击者花 401,203.61 美元买下 4,000,000 HBR 时，这笔 USDC 是**流进资金池**的。如果获胜的提案把 LP 代币交给攻击者，撤出流动性就会把攻击者自己的钱连同资金池原有的 100,000 USDC 一起退回去。这场投票等于自己给自己买单。修正：LP 代币仍归 DAO 所有，但经由一个锁仓合约交付，到第 48 个月才释放，在那之前任何投票都撤不走这笔流动性。
4. **跨链桥的默认验证者配置是 1-of-1。** 这正是 KelpDAO 的配置。修正：两个来自彼此独立运营方的必需验证者，加上 3 选 2 的可选验证者，再加限速：桶容量 1,000,000 HBR，每小时补充 250,000。因为 Base 上的 HBR 总量永远不能增加，跨链桥在 Base 上只锁定 HBR，只在 Solana 上铸造（[[bridges]]）。即便马洛里还是伪造成功一条消息、团队花了 4 小时才发现，最多也只能铸出或放出 2,000,000 HBR，砸进资金池约换得 28,510 美元，而不是资金池里全部的 100,000 USDC。
5. **Cup 结果由一台服务器写入，无从申诉。** 修正：结果带押金发布，留 2 小时质疑窗口。

> [!REMI] 雷米交给毕业项目的画布
> 需求：5,000 名玩家，每月 20 次操作，每次 ≤ 1 美分、≤ 3 秒，随时可离开，总量固定。链：Base，在以太坊上结算。合约：HBR 不可升级，上线时放弃管理员角色；Boats 和空投不可升级；商店可升级，但要经 3-of-5 Safe 和 48 小时；DAO 走 10 天流程，另有一个一年后失效、只能否决的守护者。链下：比赛过程，图片放 IPFS，结果以根的形式承诺上链。激励：归属时间表，每月 243 美元的代付预算，默认 0.5% 滑点。登记表：10 行；按 Harbor 自己的估计，无保护价值 \(U = 0\)。最薄的边际有两个：按每把密钥假设 20,000 美元计，管理员 Safe 只有 1.2，所以它的 48 小时延迟必须有人盯着；按市场价格计，DAO 是 1.77。下一步：[[choosing-a-chain]] 检验“选链”那一行，[[threat-model]] 攻击其余的一切。

在下面搭一张你自己的画布，看登记表、无保护价值和危险信号怎样随之变化。

## @analogy
想象一家博物馆在筹备一场新展览。一幅画都还没挂，保险公司的人就拿着写字板进来走一圈。每个展厅，它记下挂的是什么、值多少钱。每扇门，它记下谁有钥匙、锁要一把钥匙还是三把、开门会不会触发警报、警卫多久能赶到。然后它拿每个展厅的价值，去比进门要花的力气。只放一张便宜素描的房间，一把简单的锁就够了。挂镇馆之宝的房间，不能守在一扇唯一钥匙揣在馆长大衣口袋里的门后面。策展人仍然可以挪动画作，但必须提前两天提交申请，让警卫都能看到。

这就是信任登记表。展厅是资产，持钥匙的人是握有权力的参与方，警报和延迟是时间锁和监控，“价值对比进门的力气”就是安全边际。

这个比喻在三处失灵。博物馆的平面图是保密的，而 dApp 的合约、密钥和配置全都公开，于是每个攻击者都白拿了一份保险公司的写字板，还能在链的副本上彩排。有些链上的锁一旦开馆就永远换不了——这既是不可升级的意义，也是它的代价。而一幅画离开链上博物馆，通常只要几秒钟，也没有警察能把它追回来。

## @misconceptions
- **“去中心化的设计没有信任假设。”** —— 每个设计都有，问题在于有多少、管着什么、值多少钱。Base 用户信任一个安全委员会，USDC 持有人信任 Circle，就连以太坊的结算也假设：没有人愿意为了攻击烧掉约 390 亿美元。
- **“合约审计过了，设计就安全了。”** —— 审计检查的是代码。近年最大的几笔损失（Bybit 的签名界面、Drift 的密钥、KelpDAO 的验证者配置）都在被审计的代码之外，落在信任登记表的某一行里。
- **“3-of-5 多签意味着要攻破五方。”** —— 是三方，而且前提是它们彼此独立地失败。共用的设备、共用的界面、共同的雇主，会把好几把钥匙变成一把。
- **“把一切都放上链，就什么都不用信任了。”** —— 链上数据永远公开，而且终归得从某处来。把比赛结果搬上链，只是把信任挪到了发布它的人身上；解决办法是可质疑的结算流程，而不是更多数据。
- **“可升级合约是坏的，不可升级的是好的。”** —— 不可升级删掉了一行信任，也删掉了修 bug 的能力。诚实的设计逐个合约地选；留下来的每一种权力，都要配上延迟和盯梢的人。

## @takeaways
- 设计方法把整门课变成十个问题，其中核心的一个是：每个部件，谁能审查、盗取、冻结、升级或让它停摆？
- 信任登记表把每一种这样的权力列出来，标上风险价值和腐化成本；只有 \(\mathrm{CoC} > \mathrm{VaR}\) 的行才在经济上安全，边际很薄时需要非经济手段来补。
- 一项资产的安全程度，等于能挪动它的最便宜信任点：\(\mathrm{CoC}(a) = \min_r \mathrm{CoC}_r\)。
- 上链的是承载价值的、陌生人必须验证的、必须比公司活得久的东西；其余用哈希和根来承诺；每个决定链上资金的链下事实都是一个预言机。
- 把无保护价值 \(U\) 压到零：要么抬高腐化成本（独立的签名人、有人盯着的延迟），要么压低风险价值（限速、锁仓、不可升级）。

## @quiz
1. 下面哪一条是按这套方法要求写出来的信任假设？
   - [ ] “Harbor 是去中心化的，也是安全的。”
   - [x] “我们假设 Base 的安全委员会（≥ 8 名具名成员中的 ≥ 75%）不会用它的即时升级权拿走约 22.7 万美元的金库。”
   - [ ] “我们假设金库不会出事。”
   - [ ] “金库采用了业界最佳的安全实践。”
   > 一条可用的信任假设要点名参与方、权力和资产（连同它的价值），这样它才能被定价、被缓解。别的选项描述的是感觉，不是信任。
2. 一条 Harbor 应用链用质押的 HBR 来保护：拿下三分之一的质押约需 20 万美元，而这条链要守护约 42.7 万美元的资金池和金库。安全边际说明了什么？
   - [ ] \(m \approx 2.1\)：相当安全
   - [ ] 新链无法计算 \(m\)
   - [x] \(m \approx 0.47\)：攻击这条链可能有利可图，这个设计通不过登记表
   - [ ] \(m = 1\)：攻击者刚好不赚不赔
   > \(m = 200{,}000 / 427{,}000 \approx 0.47 < 1\)。当保护一条链的质押，价值还不如它守护的东西时，理性的攻击者就可能获利——这正是 [[appchains]] 建议 Harbor 留在共享链上的原因。
3. DAO 要 401,203.61 美元的 HBR 才能通过一次投票，但初稿里，工作室的 2-of-3 多签还能升级存放金库的 Timelock。金库的腐化成本是多少？
   - [x] 偷到三把多签钥匙中两把的成本——攻击者会走最便宜的路
   - [ ] 401,203.61 美元，因为 DAO 才是名义上的所有者
   - [ ] 两者之和，因为两道门都要攻破
   - [ ] 零，因为任何可升级的合约都已经算丢了
   > 对所有能挪动这项资产的参与方取 \(\mathrm{CoC}(a) = \min_r \mathrm{CoC}_r\)。对 Timelock 的升级权，是通往同一个房间的第二扇、也更便宜的门。
4. Harbor 的 LP 代币归 DAO 所有。为什么 DAO 要经由一个到第 48 个月才释放的锁仓合约来接收它们，而不是直接放在金库的时间锁里？
   - [ ] 因为法律上 DAO 不能持有 LP 代币
   - [ ] 为了赚更高的手续费年化
   - [ ] 因为锁住的流动性会推高 HBR 价格
   - [x] 因为买下投票法定人数所花的 USDC 会流进同一个资金池，而获胜的投票又能把这个池子撤出来，攻击就自己给自己买了单
   > 买 4,000,000 HBR 会把约 401,204 美元送进资金池。如果治理能交出 LP 代币，攻击者就能把这笔钱连同资金池原有的 100,000 USDC 一起撤走。锁住 LP 就切断了这个循环。
5. 哪一类数据应该留在链下、但用 Merkle 根在链上承诺？
   - [ ] HBR 余额
   - [x] 赛季的 5,000 条比赛结果，任何玩家都能用 13 个哈希证明自己那一行
   - [ ] 玩家的邮箱地址
   - [ ] DAO 的金库
   > 比赛结果对陌生人有意义（奖励、Cup 市场），但体积大、变得勤；一个 32 字节的根加上 \(\lceil \log_2 5{,}000 \rceil = 13\) 个哈希的证明，既能验证又不必公开一切。邮箱绝不能碰公链；余额和金库承载价值，本来就该在链上。
6. 跨链桥适配器加上了限速：1,000,000 HBR，外加每小时 250,000 HBR。它怎样改变登记表？
   - [ ] 它抬高了腐化验证者的成本
   - [ ] 它把跨链桥这一行整个删掉了
   - [x] 它压低了风险价值：4 小时后最多只能铸出 2,000,000 HBR，砸进资金池约值 28,510 美元
   - [ ] 它让跨链桥变得不可升级
   > 限速作用在 VaR 上，而不是 CoC 上。验证者和以前一样难攻破，但一条伪造消息能放出来的东西被封了顶，所以就算攻击得手，\(U\) 也变小了。

## @further
- [L2BEAT：The Stages Framework](https://forum.l2beat.com/t/the-stages-framework/291) —— 最完整的公开“信任登记表”范例：谁能升级、审查或让一条 Rollup 停摆，提前多久通知。
- [Chainalysis：加密黑客与被盗资金报告（2025 年 12 月）](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) —— 2025 年的总数，以及密钥和服务被攻破为何占大头。
- [rekt.news 排行榜](https://rekt.news/leaderboard/) —— 一篇篇事后复盘，读起来就像写得太晚的信任登记表。
- [OpenZeppelin Contracts 5.x：Governance](https://docs.openzeppelin.com/contracts/5.x/governance) —— Governor、Timelock 和它们的角色，Harbor DAO 那一行的积木。
- [Safe 文档](https://docs.safe.global/) —— 多签那几行用到的门槛、模块和守卫。
- [以太坊基金会：L1 与 L2 怎样共建最强的以太坊](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) —— 为什么基金会要求 L2 至少达到第 1 阶段并通过“撤离测试”。

## @next
画布上“链：Base”只占短短一行，可这一行背负着图 2 里最大的信任边界。走过了 Solana、应用链和 Hyperliquid，Base 还是对的家吗？什么会让雷米搬走？[[choosing-a-chain]] 把所有选项放上同一张评分卡。
