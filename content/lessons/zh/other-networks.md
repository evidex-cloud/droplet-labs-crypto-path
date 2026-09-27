---
id: other-networks
prereqs: near, appchains, l1-design-space, stablecoins
demo: other-networks
---

# 其他网络速览：BNB Chain、TON、Avalanche、Cardano

## @hook
链有几百条，每一条上线时都自称“最”。你不必把它们背下来。学会一张评估卡片——六行字——你就能在十分钟内读懂任何一个网络。这一课把这张卡片填给 BNB Chain、TON、Avalanche、Cardano、Stellar、新一批稳定币链，以及比特币进入 DeFi 的几种方式。

## @bridge
[[near]] 展示了一条带限权密钥的分片链；[[appchains]] 和 [[l1-design-space]] 给了你区分各条链的几根轴：状态模型、执行、共识、手续费。现在我们把这些轴当成清单，用在还没参观过的网络上，让它们和以太坊、Solana 的比较变成例行公事。这一课落在第 ① 个观念：状态——每条链选了不同的状态模型（账户、异步 actor、扩展 UTXO）；同时落在第 ② 个观念：验证——谁来验证、有多少人、结果多快变成最终的。

## @intuition
这一部分课程里的每一课网络课，都在回答同样六个问题。写成一张卡片就是：

1. **问题**——它想解决什么？
2. **设计**——共识、执行、状态模型、手续费。
3. **代币**——干什么用、供应量、燃烧还是通胀。
4. **现状**——带日期的数字：稳定币、DeFi、用户。
5. **取舍**——主要的批评，*以及*最有力的辩护。
6. **Harbor**——雷米会不会用它、拿来做什么？

有了卡片，一整条链就能压缩成几行字。比如 BNB Chain：“以太坊的软件，少得多的验证者，0.45 秒出块，手续费大约半美分，外加币安的引力。”这句话不是结论，而是一张告诉你下一步该看哪里的地图。

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="六张评估卡片：BNB Chain、TON、Avalanche、Cardano、Stellar 与稳定币链">
<rect x="10" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="116" y="34" text-anchor="middle" class="fx-t-b">BNB Chain</text>
<text x="22" y="60" class="fx-t-sm">PoSA：选出 45 个，21 个出块</text><text x="22" y="80" class="fx-t-sm">EVM，0.45 秒出块</text><text x="22" y="100" class="fx-t-sm">每笔约 0.005 美元，持续燃烧</text><text x="22" y="120" class="fx-t-bad">验证者少，与币安绑定</text>
<rect x="234" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="340" y="34" text-anchor="middle" class="fx-t-b">TON</text>
<text x="246" y="60" class="fx-t-sm">主链 + 动态分片</text><text x="246" y="80" class="fx-t-sm">异步 actor 消息</text><text x="246" y="100" class="fx-t-sm">约 0.4 秒出块，约 1 秒确定</text><text x="246" y="120" class="fx-t-ok">Telegram 小程序只能用 TON</text>
<rect x="458" y="10" width="212" height="136" rx="10" class="fx-box"/><text x="564" y="34" text-anchor="middle" class="fx-t-b">Avalanche</text>
<text x="470" y="60" class="fx-t-sm">Snow：抽 20 个，要 14 个</text><text x="470" y="80" class="fx-t-sm">X、P、C 三条链 + L1</text><text x="470" y="100" class="fx-t-sm">L1 验证者：每月约 1.33 AVAX</text><text x="470" y="120" class="fx-t-hl">Helicon：异步 C 链（2026）</text>
<rect x="10" y="156" width="212" height="136" rx="10" class="fx-box"/><text x="116" y="180" text-anchor="middle" class="fx-t-b">Cardano</text>
<text x="22" y="206" class="fx-t-sm">eUTXO + Plutus 脚本</text><text x="22" y="226" class="fx-t-sm">Ouroboros Praos（权益证明）</text><text x="22" y="246" class="fx-t-sm">链上治理，CIP-1694</text><text x="22" y="266" class="fx-t-bad">DeFi 很小（TVL 6,900 万美元）</text>
<rect x="234" y="156" width="212" height="136" rx="10" class="fx-box"/><text x="340" y="180" text-anchor="middle" class="fx-t-b">Stellar</text>
<text x="246" y="206" class="fx-t-sm">恒星共识协议（SCP）</text><text x="246" y="226" class="fx-t-sm">锚点发行真实资产</text><text x="246" y="246" class="fx-t-sm">内置订单簿 DEX</text><text x="246" y="266" class="fx-t-sm">Soroban 智能合约</text>
<rect x="458" y="156" width="212" height="136" rx="10" class="fx-hl"/><text x="564" y="180" text-anchor="middle" class="fx-t-b">稳定币链</text>
<text x="470" y="206" class="fx-t-sm">Plasma · Tempo · Arc</text><text x="470" y="226" class="fx-t-sm">用稳定币付 Gas</text><text x="470" y="246" class="fx-t-sm">快速、确定性的最终性</text><text x="470" y="266" class="fx-t-bad">许可制验证者（Arc）</text>
</svg>
<figcaption>图 1 · 同一种卡片格式下的六个网络（截至 2026 年 9 月）。每张卡片有一行设计、一行速度或成本，外加一行用绿色或红色标出的最突出的长处或批评。重点不是排名，而是同样的问题对每条链都适用。</figcaption>
</figure>

数字有用，前提是有日期，而且你知道它量的是什么。下面是一张快照，全部来自 DefiLlama，2026 年 9 月 27 日：

| 链 | DeFi TVL | 稳定币 | 30 天 DEX 成交额 |
|---|---|---|---|
| 以太坊（参照） | 538 亿美元 | 1,465 亿美元 | 419 亿美元 |
| Solana（参照） | 66.4 亿美元 | 175 亿美元 | 767 亿美元 |
| BNB Chain | 58.5 亿美元 | 138 亿美元 | 347 亿美元 |
| Avalanche | 6.3 亿美元 | 14.5 亿美元 | 32.8 亿美元 |
| TON | 0.57 亿美元 | 7.4 亿美元 | 1.1 亿美元 |
| Cardano | 0.69 亿美元 | 0.7 亿美元 | 无数据 |

> [!THINK] TON 上约有 7.4 亿美元稳定币、5,700 万美元 DeFi；BNB Chain 上是 138 亿和 58.5 亿。为什么一家游戏工作室仍可能选 TON？
> 先猜，再点开答案。
> ---
> 因为工作室需要的是*玩家*，不是 TVL。TON 是 Telegram 唯一允许小程序（Mini Apps）使用的区块链，所以一款活在 Telegram 里的游戏只有一条链可选，同时也拿到一个极大的分发渠道。**合适的指标取决于要干的活。** 借贷协议在乎流动性；消费级游戏在乎用户已经在哪里。

> [!REMI] 雷米的候选名单
> Harbor 在 Base 上，[[solana]] 那一课提出过要不要也上 Solana。现在又有玩家建议做一款 Telegram 小游戏“Harbor Pocket”，把玩家引到正作里去。雷米在做任何决定前，先把 TON 和 BNB Chain 的卡片填好，最终的选择留到 [[choosing-a-chain]]。

这一课拆成六块：

- ① BNB Chain：验证者靠选举产生的 EVM
- ② TON：Telegram 的异步 actor 之链
- ③ Avalanche：抽样共识与主权 L1
- ④ Cardano：eUTXO、研究先行、链上治理
- ⑤ Stellar 与稳定币链
- ⑥ 比特币进入 DeFi，以及一张适用于任何链的清单

## @mechanics

### ① BNB Chain：验证者靠选举产生的 EVM

**问题。** 它以 Binance Smart Chain 之名于 2020 年上线，提供以太坊的软件和工具，区块更便宜、更快，还背靠最大交易所的流量。

**设计。** BSC 运行**权益授权证明**（Proof of Staked Authority，引擎名为 Parlia）。每天按质押选出 **45 个活跃验证者**：21 个“Cabinet”加 24 个“Candidate”。每个纪元由其中 21 个出块——18 个 Cabinet 加 3 个 Candidate。验证者至少要自己质押 2,000 BNB。出块时间一步步缩短：3 秒 → **1.5 秒**（Lorentz，2025 年 4 月 29 日）→ **0.75 秒**（Maxwell，2025 年 6 月 30 日）→ **0.45 秒**（Fermi，**2026 年 1 月 14 日**）。2026 年下半年路线图的目标是约 650 毫秒的内存内最终性。2026 年后来的几次分叉——Mendel（4 月 28 日）和 Pasteur（8 月 25 日）——跟进了以太坊式的改动；计划于 2026 年 11 月下旬的 **Jenner** 将加入 CAS20 合规资产标准，以及一条为支付保留每块 5% Gas 的“Payment Lane”。最低 Gas 价格为 **0.05 gwei**（约 2025 年 10 月起），每笔转账约 0.005 美元。建在它上面的 OP Stack L2 **opBNB** 已是 250 毫秒出块。

**代币。** BNB 有两种燃烧：季度 **Auto-Burn**，让供应量朝 1 亿枚收缩（2026 年 7 月 15 日第 36 次销毁后剩 **1.3317 亿 BNB**）；以及 **BEP-95**，实时燃烧每个区块 Gas 的一部分（迄今约 29.1 万 BNB）。

**现状。** DeFi TVL 58.5 亿美元，稳定币 138 亿美元，30 天 DEX 成交 347 亿美元（2026 年 9 月 27 日）。four.meme 发射平台累计收入约 9,680 万美元——但近 30 天只有约 20.8 万美元。

**取舍。** 批评集中在“集中”。要让一条 BFT 式的链停摆，需要几个出块者？**中本聪系数**（Nakamoto coefficient）数的就是这个：

$$
\mathrm{NC}_\theta = \min\Big\{\, k : \sum_{j=1}^{k} s_{(j)} > \theta \,\Big\}
$$

其中 \(s_{(1)} \ge s_{(2)} \ge \dots\) 是各实体的质押或出块份额从大到小排好，\(\theta\) 是你关心的门槛：\(1/3\) 让 BFT 链停摆，\(1/2\) 为多数，\(2/3\) 可以随意最终确定。21 个出块者份额相等时，每家 \(1/21\)；七家合计恰好 \(7/21 = 1/3\)，并没有*超过* \(\theta\)，所以 \(\mathrm{NC}_{1/3} = 8\)。辩护的一方说：45 个验证者按质押选举、轮换，链便宜又快，而且已经被大量使用了六年。别忘了，2022 年 10 月 BNB Bridge 因证明验证漏洞损失约 5.7 亿至 5.86 亿美元，BSC 为止损而停链（[[bridges]]）。

::demo[other-networks-nakamoto]

> [!WARN] BSC 上的“USDT”不是 Tether 发行的
> Tether 自己的透明度文件里，**BNB Chain 上授权发行的 USDT 为 0**，而 DefiLlama 在那里统计到约 91.8 亿美元的“USDT”。那是 Binance-Peg USDT：由币安跨链桥接并担保的映射代币，不是 Tether 发行的。同一个代码，不同的发行方，不同的风险。“这条链上的这个代币，到底是谁在背后兑付？”——这个问题会在 ⑥ 里的比特币、以及 [[bridges]] 里的所有资产上再次出现。

### ② TON：Telegram 的异步 actor 之链

**问题。** 为 Telegram 的规模设计：用户多、零碎交互多。

**设计。** TON 有一条**主链**（masterchain，工作链 −1）和一条**基础链**（basechain，工作链 0），每条工作链再动态地拆分、合并**分片链**——按“无限分片范式”，每条工作链最多 \(2^{60}\) 个分片。合约是**通过异步消息通信的 actor**，所以一个涉及多个合约的操作**不是原子的**——和 NEAR 用回执做的取舍一样，只是走得更远。虚拟机是 TVM，文档称 **Tolk** 是“主要且唯一积极维护的语言”（FunC 已无人维护）。代币遵循 **Jetton（TEP-74）**：一个主合约，再给每个持有人一个独立的钱包合约——更像 Solana 的代币账户（[[solana-programs]]），而不是 ERC-20 的余额映射。**Catchain 2.0** 于 2026 年 4 月 9 日上线：出块从约 2.5 秒降到约 **400 毫秒**，最终确定从约 10 秒降到约 **1 秒**，约 4 月 30 日手续费又降为六分之一。TON Core 称新共识“基于 Simplex / Alpenglow 算法”。

**代币。** Toncoin 总量约 52.6 亿、流通约 28.1 亿，没有上限（CoinGecko，2026 年 9 月 27 日）。

**现状。** TON 是 **Telegram 小程序唯一允许使用的区块链**：新资产自 2025 年 1 月 21 日起，已有应用须在 2025 年 2 月 21 日前迁移，钱包协议必须用 TON Connect。TON 上的 USDT 于 2024 年 4 月 19 日上线，2026 年 9 月 27 日已发行约 5.51 亿。DeFi TVL 为 5,690 万美元，比 2024 年 7 月 7.78 亿美元的峰值跌了约 93%。

**取舍。** 批评者看到的是一个缺乏金融深度的分发渠道、对一家公司规则的依赖，以及宕机（2024 年 8 月 DOGS 铸造热潮中停了数小时；2025 年 6 月 1 日停了约 40 分钟）。辩护者回答：没有别的链能让一款即时通讯软件的用户群近在一次点击之内，而 Catchain 2.0 已让它跻身最快的网络之列。

### ③ Avalanche：抽样共识与主权 L1

**问题。** 在大验证者集合下做到快速最终性，并让项目能便宜地开自己的链。

**设计。** 主网络（Primary Network）有三条链：**X 链**（资产）、**P 链**（验证者与 L1 管理）和 **C 链**（EVM）。主网络验证者至少质押 2,000 AVAX；约有 **605** 个，约 43% 的供应量被质押（2026 年 9 月 27 日）。共识是 **Snow**（线性链上叫 Snowman）：节点不和所有验证者逐一对话，而是反复询问一个随机小样本。它每轮抽问 \(k = 20\) 个验证者，要有 \(\alpha = 14\) 个回答一致才算这一轮成功，连续 \(\beta = 20\) 轮成功才最终确定。在一个简化模型里，设网络中有比例 \(p\) 的节点偏好值 A，且各次抽样相互独立：

$$
\Pr[\text{poll succeeds}] = \sum_{j=\alpha}^{k} \binom{k}{j} p^{j} (1-p)^{k-j}
$$

其中 \(\binom{k}{j}\) 是从抽到的 \(k\) 个验证者里挑出哪 \(j\) 个回答 A 的方法数。

> [!EXAMPLE] 为什么分裂的网络确定不了
> \(p = 0.8\) 时，单轮成功概率 0.913，连续 20 轮为 \(0.913^{20} \approx 0.163\)——节点要试好几次，但终会成功。\(p = 0.9\) 时单轮成功率 99.8%，连续 20 轮 95.3%。平分秋色时，\(p = 0.5\)，单轮只有 5.8% 的成功率，连续 20 轮的概率约 \(1.6 \times 10^{-25}\)：**分裂的网络哪一边都确定不了；抽样会先把网络推向同一个值，才有人落槌。**（真实的 Snowman 按质押抽样、不放回，还有更多规则；形状是一样的。）

::demo[other-networks-snow]

**Avalanche L1。** 随着 **Etna**（**2024 年 12 月 16 日**激活，ACP-77），“子网”（Subnet）改名为 **Avalanche L1**：其验证者不再需要质押 2,000 AVAX，也不必验证主网络，改为向 P 链持续付费，每秒至少 512 nAVAX——约 \(512 \times 10^{-9} \times 2{,}592{,}000 \approx 1.33\) AVAX 一个月。Etna 还把 C 链的最低基础费从 25 nAVAX 降到 1 nAVAX。**Fortuna**（2025 年 4 月 8 日）带来动态的 C 链 Gas；**Granite**（2025 年 11 月 19 日）加入 secp256r1/通行密钥预编译和毫秒级时间戳，支持亚秒出块；**Helicon**（**2026 年 9 月 22 日**，AvalancheGo v1.15.0）带来 C 链异步执行（ACP-194），把最短质押期从 2 周降到 **48 小时**，并把在线率要求从 80% 提到 90%。

**代币与用量。** AVAX 上限 **7.2 亿**（创世 3.6 亿），手续费燃烧，2026 年 9 月 27 日流通约 4.43 亿。DeFi TVL 6.3 亿美元，稳定币 14.5 亿美元。

**取舍。** 批评者指出：相对于工程投入，用量偏小，价值又分散在众多 L1 上。辩护者指出：最终性快、验证者集合大，而开一条主权链现在便宜得多（[[appchains]]）。

### ④ Cardano：eUTXO、研究先行、链上治理

**问题。** 一条建立在同行评审研究和形式化方法上的链，治理放在链上。

**设计。** Cardano 把比特币的 UTXO 模型扩展成 **eUTXO**：一个输出可以带一份**数据**（datum），花费它的人提供一个**赎回参数**（redeemer），由**脚本**对照二者验证整笔交易。没有任何东西会被原地修改——旧输出被消耗，新输出被创建——所以手续费在提交前就能精确算出，涉及不同输入的交易可以并行验证。代价在设计上：两个用户想花*同一个*输出（比如一个共享的池子）时会互相争抢，应用必须围绕这一点来构造。

<figure>
<svg viewBox="0 0 680 184" role="img" aria-label="一笔 eUTXO 交易：用数据和赎回参数消耗一个被脚本锁定的输出">
<defs><marker id="other-networks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="180" height="76" rx="8" class="fx-box"/><text x="100" y="52" text-anchor="middle" class="fx-t-b">UTXO #7</text><text x="100" y="72" text-anchor="middle" class="fx-t-sm">船只代币，由脚本锁定</text><text x="100" y="90" text-anchor="middle" class="fx-t-sm">数据：卖家、95 ADA</text>
<rect x="10" y="124" width="180" height="40" rx="8" class="fx-box"/><text x="100" y="149" text-anchor="middle" class="fx-t-sm">买家的 UTXO：100 ADA</text>
<rect x="240" y="30" width="190" height="134" rx="8" class="fx-hl"/><text x="335" y="52" text-anchor="middle" class="fx-t-b">交易</text><text x="335" y="74" text-anchor="middle" class="fx-t-sm">消耗两个输入</text><text x="335" y="94" text-anchor="middle" class="fx-t-hl">赎回参数："buy"</text><text x="335" y="114" text-anchor="middle" class="fx-t-sm">脚本看得到数据、</text><text x="335" y="130" text-anchor="middle" class="fx-t-sm">赎回参数和整笔交易</text><text x="335" y="154" text-anchor="middle" class="fx-t-sm">手续费提前可知</text>
<rect x="480" y="30" width="190" height="56" rx="8" class="fx-ok"/><text x="575" y="52" text-anchor="middle" class="fx-t-b">新 UTXO</text><text x="575" y="72" text-anchor="middle" class="fx-t-sm">95 ADA 给卖家</text>
<rect x="480" y="108" width="190" height="56" rx="8" class="fx-ok"/><text x="575" y="130" text-anchor="middle" class="fx-t-b">新 UTXO</text><text x="575" y="150" text-anchor="middle" class="fx-t-sm">船只代币 + 找零给买家</text>
<line x1="190" y1="68" x2="238" y2="68" class="fx-line" marker-end="url(#other-networks-ah)"/><line x1="190" y1="144" x2="238" y2="144" class="fx-line" marker-end="url(#other-networks-ah)"/>
<line x1="430" y1="58" x2="478" y2="58" class="fx-line" marker-end="url(#other-networks-ah)"/><line x1="430" y1="136" x2="478" y2="136" class="fx-line" marker-end="url(#other-networks-ah)"/>
</svg>
<figcaption>图 2 · Cardano 上的一笔 eUTXO 买卖。卖家把一枚船只代币挂在一个由脚本锁定的输出里，数据写明卖家和价格；买家把它和自己的 100 ADA 一起花掉。脚本检查数据、赎回参数和整笔交易（卖家拿到 95 ADA 了吗？）。旧输出被消耗，新输出被创建，从不原地编辑。花费不同输出的两笔交易不会冲突——想花同一个输出的两笔交易，不可能都成功。</figcaption>
</figure>

共识是 **Ouroboros Praos**（权益证明）。**Leios**（CIP-164）在首个公开测试网上达到约主网 6 倍的吞吐量，IOG 的目标是“年底前拿出可上主网的 Leios”（2026 年 8 月 27 日表态）；**Peras**（约 2 分钟结算）尚无主网日期。治理是一步步到来的：**Chang**（2024 年 9 月 1 日）开启 Conway 时代，带来 Plutus V3 和 DRep 注册；**Plomin**（2025 年 1 月 29 日）开启完整的 **CIP-1694** 治理——委托代表（DRep）、权益池运营者（SPO）和宪法委员会对变更与金库拨款投票；宪法于 2025 年 2 月在链上生效；**van Rossem** 硬分叉（**2026 年 7 月 18 日**，协议版本 11）加入了新的 Plutus 内置函数。到 2026 年 9 月 27 日，共执行了 70 次金库拨款，合计约 8.04 亿 ADA。

**代币与用量。** ADA 最大供应量 450 亿，已发行约 389 亿。2026 年 9 月 27 日 DeFi TVL 为 6,880 万美元，而 2024 年 12 月是 7.21 亿。USDCx（由 Circle 的 xReserve 支持）于 2026 年 2 月 27 日上线；Hydra L2 于 2026 年 2 月 20 日进入“采用阶段”；零知识隐私伙伴链 **Midnight**（可交易的 NIGHT 代币 + 屏蔽的手续费资源 DUST）于 2026 年 3 月 18 日产出主网第一个区块。

**取舍。** 批评者：交付慢，DeFi 少。2025 年 11 月 21 日，一笔畸形交易让链分裂了约 14 小时；区块一直在出，节点修复后 Ouroboros 让链重新收敛。辩护者：形式化方法，一部在链上运行的宪法和金库治理——很少有链做到——以及一次没有停链就愈合的分裂。

### ⑤ Stellar 与稳定币链

**Stellar** 是 2014 年起的支付网络。它的**恒星共识协议**（Stellar Consensus Protocol）是一种*联邦式*拜占庭协议：每个验证者自己挑选**法定切片**（quorum slice）——它信任的验证者集合——共识从这些切片的重叠中产生，而不是来自一份全局验证者名单。真实世界的资产通过**锚点**（anchor）进入：受监管的企业发行可兑换美元、欧元等资产的代币；内置的**订单簿 DEX** 在它们之间兑换；**Soroban** 加上了智能合约。Franklin Templeton 于 2021 年 4 月在 Stellar 上推出链上美国货币市场基金（BENJI）（[[rwa]]），Circle 的 CCTP 也支持 Stellar。我们的资料里没有 Stellar 带日期的用量数字，所以这里不给。

最新的一类，是为一种资产而建的链：**稳定币**。它们的设计模式相同——用稳定币付 Gas，最终性快且确定，验证者往往是有名有姓的机构：

| 链 | 背后是谁 / 定位 | 主网 | 稳定币（2026-09-27） | 说明 |
|---|---|---|---|---|
| Plasma | 围绕 USD₮ 支付打造 | 公测版 2025-09-25 | 约 14–15 亿美元（2025 年 10 月峰值 63.5 亿） | USD₮ 转账零手续费；XPL 初始供应 100 亿；1.0 秒出块 |
| Tempo | Stripe 与 Paradigm | 2026-03-18（链 ID 4217） | 约 3 亿美元 | pathUSD 由 Bridge 发行；实测约 0.56 秒出块 |
| Arc | Circle | 2026-09-16 | 约 4.6 亿美元 | USDC 作 Gas；许可制创始验证者，包括 BlackRock、DTCC、ICE、Mastercard、Visa、Standard Chartered |

> [!FACT] 稳定币链的取舍（截至 2026 年 9 月）
> 稳定币总量约 3,116 亿美元（[[stablecoins]]），大部分仍在以太坊（47.6%）和 TRON（30.6%）上。新链押注的是：支付更需要以美元计价的可预期费用、即时的最终结算和合规功能，而不是无许可的验证。Arc 的创始验证者集合按设计就是许可制；Plasma 上的稳定币余额比 2025 年 10 月的峰值下降了约 77%。发行方自营的链会不会把活动从中立链上吸走，是 2026 年悬而未决的问题之一。

### ⑥ 比特币进入 DeFi，以及一张适用于任何链的清单

比特币本身没有做 DeFi 的智能合约层（见姊妹课程 [聪之路 Satoshi Path](https://evidex-cloud.github.io/nextdawn-satoshi-path/)），所以 BTC 进入 DeFi 的方式排在一条信任光谱上：

<figure>
<svg viewBox="0 0 680 150" role="img" aria-label="在比特币之外使用 BTC 的信任光谱">
<defs><marker id="other-networks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="12" width="150" height="80" rx="8" class="fx-bad"/><text x="85" y="36" text-anchor="middle" class="fx-t-b">托管式包装</text><text x="85" y="56" text-anchor="middle" class="fx-t-sm">WBTC、cbBTC</text><text x="85" y="74" text-anchor="middle" class="fx-t-sm">信任托管方</text>
<rect x="180" y="12" width="150" height="80" rx="8" class="fx-gold"/><text x="255" y="36" text-anchor="middle" class="fx-t-b">门限式包装</text><text x="255" y="56" text-anchor="middle" class="fx-t-sm">tBTC，100 选 51</text><text x="255" y="74" text-anchor="middle" class="fx-t-sm">信任签名者多数</text>
<rect x="350" y="12" width="150" height="80" rx="8" class="fx-blue"/><text x="425" y="36" text-anchor="middle" class="fx-t-b">BitVM 桥</text><text x="425" y="56" text-anchor="middle" class="fx-t-sm">Citrea Clementine</text><text x="425" y="74" text-anchor="middle" class="fx-t-sm">n 个里 1 个诚实即可</text>
<rect x="520" y="12" width="150" height="80" rx="8" class="fx-ok"/><text x="595" y="36" text-anchor="middle" class="fx-t-b">原生质押</text><text x="595" y="56" text-anchor="middle" class="fx-t-sm">Babylon</text><text x="595" y="74" text-anchor="middle" class="fx-t-sm">BTC 留在比特币上</text>
<line x1="20" y1="118" x2="660" y2="118" class="fx-line-thick" marker-end="url(#other-networks-ah2)"/>
<text x="340" y="140" text-anchor="middle" class="fx-t-sm">需要信任的一方越来越少 → 但也越新、越小、越少经受实战</text>
</svg>
<figcaption>图 3 · 在比特币之外使用 BTC 的方式，按“你必须信任谁”排列（2026 年 9 月）。信任最少的那一端是真实存在的，但很小：第一座 BitVM 桥六个月里只过了约 150 BTC，而仅 WBTC 就有约 116,000 枚。</figcaption>
</figure>

- **托管式包装。** **WBTC**：以太坊上 116,132 枚（2026 年 9 月 27 日），低于 2024 年 9 月约 15.2 万枚的峰值；此前 BitGo 把托管转入与 BiT Global（与孙宇晨和 TRON 生态相关）的合资公司；Coinbase 于 2024 年 12 月 19 日暂停 WBTC 交易。**cbBTC**（Coinbase，2024 年 9 月 12 日上线）约 9.7 万枚。其他：BTCB（币安）约 6.8 万，Lombard LBTC 约 1.03 万，Circle 的 **cirBTC**（2026 年 6 月 9 日）约 4,200。研究者把各种包装 BTC 加总约 32 万枚，约占总量的 1.6%（推算值；没有单一权威看板）。
- **门限式包装。** **tBTC** 由从运营商白名单中抽出的“100 选 51”门限 ECDSA 签名组铸造；约 4,200 枚。
- **BitVM 桥**不需要比特币软分叉：它是一个“n 个参与者里有 1 个诚实即可”的欺诈证明博弈。**Citrea** 及其 **Clementine** BitVM2 桥于 2026 年 1 月 27 日上线，六个月里桥接了约 150 BTC。**Stacks** 的 sBTC（2025 年 4 月 30 日起支持提现）约有 2,480 BTC。
- **原生质押。** **Babylon** 把 BTC 留在比特币上的一个 Taproot 输出里，带有时间锁、解绑和罚没三条路径；最终性提供者用 EOTS 签名，一旦双签就会泄露私钥，从而让罚没交易生效。约 4.05 万 BTC（2026 年 9 月 27 日），低于 2025 年 12 月约 6.18 万的峰值。**闪电网络**公开容量约 3,700 BTC。

现在，把这一切变成决策的清单。给每条标准打一个 0 到 5 的分数 \(s_i\)，再按*你自己*要干的活给一个权重 \(w_i\)，然后

$$
S = \frac{\sum_i w_i\, s_i}{\sum_i w_i}
$$

其中 \(S\) 是同样落在 0 至 5 分之间的加权得分。任何一条链都值得打分的标准：安全模型与验证者开放度（中本聪系数、是否许可制）、最终性与速度、每次操作的成本、*你的用户所在之处*的用户与流动性、工具与语言、事故记录、代币与治理风险，以及监管姿态。

> [!REMI] 给 Harbor Pocket 打分
> 雷米按 Telegram 小游戏的需要定权重：分发 0.4、成本 0.2、工具 0.2、去中心化 0.2。雷米自己的打分：TON 5、4、2、2；Base 1、5、5、3。于是 \(S_{\text{TON}} = 0.4 \times 5 + 0.2 \times 4 + 0.2 \times 2 + 0.2 \times 2 = 3.6\)，\(S_{\text{Base}} = 0.4 + 1.0 + 1.0 + 0.6 = 3.0\)。对*这个*产品，TON 胜出；对 HBR 的金库和 DAO，用同样的方法、换一组权重，Base 仍然排第一。分数本身是判断——这个方法让判断变得明确、可以争论。

下面的主演示用事实表里带日期的数字做这件事。缺数据的地方标“n/a”并按中性处理——**数据的空缺本身也是信息。**

## @analogy
评估链，就像为了给船队找停靠地而逐个考察港口。你手里只有一张检查表：港务局由谁管、一张许可证要几位官员签字（验证者与共识）；码头怎么布局——一条大家共用的长栈桥，还是许多小栈桥、靠跑腿传话（状态模型与分片）；一晚泊位多少钱（手续费）；已经有多少船和货在这里停靠（用量）；上个季度出过什么事（事故）；以及这个港口适不适合*你的*船。

BNB 是一个由小董事会管理的大型商港，高效又繁忙。TON 是紧挨着全城最大集市的港口，人人本来就从门口经过。Avalanche 让你在主港旁边按月付费建一座自己的私人码头。Cardano 是那个港口章程争论了好多年、如今由码头工人投票决定的港口。Stellar 是专做货币兑换的老海关。稳定币链是航运公司为自家集装箱修的私有码头。而比特币的几种选择，则是把货物运离一座没有吊机的岛：交给一位可信的摆渡人、交给一个委员会，或者走一条慢但有人看守的水道。

这个类比在哪里失效：港口不可能一夜之间改布局，而链每隔几个月就硬分叉一次——BSC 的出块时间在九个月里缩短了大约七倍。你的检查表过期得很快；每一行都要写日期。

## @misconceptions
- **“BSC 3 秒出块，21 个验证者。”** —— 截至 2026 年 9 月，出块时间是 0.45 秒（Fermi，2026 年 1 月），每天选出 45 个验证者，每个纪元其中 21 个出块。
- **“TON 约 5 秒出块，合约用 FunC 写。”** —— Catchain 2.0（2026 年 4 月）带来约 400 毫秒出块、约 1 秒最终确定；Tolk 是唯一积极维护的语言。
- **“Avalanche 子网验证者必须质押 2,000 AVAX。”** —— 自 Etna（2024 年 12 月）起，Avalanche L1 验证者改为每月约付 1.33 AVAX；自 Helicon（2026 年 9 月）起，主网络最短质押期为 48 小时。
- **“Cardano 没有智能合约，也没有链上治理。”** —— Plutus 脚本运行在 eUTXO 上（自 2024 年 Chang 起为 V3），完整的 CIP-1694 治理自 Plomin（2025 年 1 月）起上线。
- **“WBTC 只由美国的 BitGo 托管，各种包装 BTC 都一样。”** —— 自 2024 年 8 月起，WBTC 托管通过 BitGo 与 BiT Global 的合资公司进行；cbBTC、tBTC、BTCB 等各有不同的托管方或签名者集合。
- **“TVL 越高，链就越好。”** —— TVL 只衡量一种活（DeFi 流动性）。对支付、游戏或机构来说，分发、最终性或合规可能更重要；给要干的活打分，而不是给标题数字打分。

## @takeaways
- 对每个网络用同一张六行卡片：问题、设计、代币、现状（带日期）、取舍与最强辩护、是否适合你的项目。
- BNB Chain 是一条快而便宜的 EVM，验证者靠选举产生（45 个，其中 21 个出块）；TON 是 Telegram 的异步 actor 分片链，约 0.4 秒出块；Avalanche 用反复随机抽样和便宜的主权 L1；Cardano 运行 eUTXO 和链上治理。
- 稳定币链（Plasma、Tempo、Arc）用无许可验证，换来以美元计价的手续费、快速最终性和合规能力。
- 比特币进入 DeFi 主要靠托管式包装（约 32 万 BTC）；信任最少的方案（BitVM 桥、Babylon 质押）已上线，但规模很小。
- 加权得分和中本聪系数把判断写明白；它们只和带日期的输入一样好，而缺失的数据本身就是信号。

## @quiz
1. 21 个出块者份额相等。让 BFT 链停摆（\(\theta = 1/3\)）的中本聪系数是多少？
   - [ ] 7
   - [x] 8
   - [ ] 11
   - [ ] 21
   > 七家合计恰好 \(7/21 = 1/3\)，并没有*超过*三分之一；第八家才越线。如果门槛是简单多数（\(\theta = 1/2\)），答案是 11。
2. 一家工作室想把游戏放进 Telegram。为什么 TON 的 DeFi TVL 很小，这件事没有看起来那么要紧？
   - [x] 因为 Telegram 只允许小程序使用 TON，对这件活来说，决定性的标准是分发而不是流动性
   - [ ] 因为 TON 的 DeFi TVL 是所有链里最大的
   - [ ] 因为 TON 上的 TVL 以 Toncoin 而不是美元计
   - [ ] 因为 TON 的合约是原子的，别的链不是
   > 合适的指标取决于要干的活。TON 的合约其实是异步 actor，DeFi TVL 也确实很小（2026 年 9 月 27 日为 5,690 万美元）——但一款 Telegram 游戏没有别的链可选。
3. 在 Avalanche 的 Snow 共识中，节点每轮抽问 20 个验证者，需要 14 个一致回答。如果网络平分秋色（\(p = 0.5\)），会怎样？
   - [ ] 节点确定它先看到的那个值
   - [ ] 节点两个值都确定
   - [ ] 节点按设计永远停机
   - [x] 单轮几乎总是失败（约 5.8%），两边都攒不够连续 20 次成功；抽样会先把网络推向同一个值
   > \(0.058^{20} \approx 1.6 \times 10^{-25}\)。最终确定需要在反复抽样中都出现强多数，这就是抽样协议不靠全员投票也能保持安全的方式。
4. 在 Cardano 上，两个用户想在同一个区块里花同一个被脚本锁定的输出。结果是？
   - [ ] 两笔都成功，余额合并
   - [x] 至多一笔成功；一个输出只能被消耗一次，所以应用必须围绕争用来设计
   - [ ] 脚本选更有钱的那个用户
   - [ ] 两笔都失败，输出被销毁
   > eUTXO 里没有原地修改：一个输出只被消耗一次，然后由新输出取代。这带来精确的手续费和不相交交易的并行验证，代价是共享输出上的争用。
5. DefiLlama 显示 BNB Chain 上有约 91.8 亿美元的“USDT”，而 Tether 列出的授权量为 0。原因是什么？
   - [ ] DefiLlama 重复计算了 TRON 上的 USDT
   - [ ] Tether 忘了更新文件
   - [x] BSC 上的代币是 Binance-Peg USDT，由币安桥接并担保，而不是 Tether 发行的
   - [ ] BSC 上的 USDT 是算法稳定币
   > 同一个代码，不同的发行方，不同的风险。永远要问：这条链上的这个代币由谁兑付——包装 BTC 和每一种跨链资产都会遇到这个问题。
6. 哪一种在比特币之外使用 BTC 的方式只需要一个诚实参与者就能保持安全？它在 2026 年有多大？
   - [ ] WBTC——约 116,000 BTC
   - [ ] tBTC——约 4,200 BTC
   - [ ] cbBTC——约 97,000 BTC
   - [x] Citrea Clementine 这样的 BitVM 桥——上线头六个月约桥接 150 BTC
   > BitVM 用“n 个里 1 个诚实”的欺诈证明博弈，不需要比特币软分叉。它处在信任最少的那一端，但和托管式包装相比仍然很小。

## @further
- [BNB Chain 验证者概览](https://docs.bnbchain.org/bnb-smart-chain/validator/overview/) —— PoSA、Cabinet 与 Candidate，以及出块者如何产生。
- [TON 文档：亚秒级区块](https://docs.ton.org/subsecond) —— Catchain 2.0 在 2026 年 4 月改变了什么。
- [Avalanche 共识](https://build.avax.network/docs/primary-network/avalanche-consensus) —— Snow 家族及其 k、α、β 参数。
- [Cardano eUTXO 讲解](https://docs.cardano.org/about-cardano/learn/eutxo-explainer) —— 数据、赎回参数，以及手续费为何可预期。
- [Telegram 小程序区块链准则](https://core.telegram.org/bots/blockchain-guidelines) —— 为什么小程序必须使用 TON。
- [BitVM](https://bitvm.org/) —— Clementine 背后“n 个里 1 个诚实”的桥设计。
- [DefiLlama 各链数据](https://defillama.com/chains) —— 引用 TVL 和稳定币数字之前，请重新拉取。

## @next
这些卡片上的每一条链都是一座孤岛：谁也看不到别人的状态。要在它们之间搬运 HBR、USDC 或 BTC，就需要有人——或者有什么东西——告诉一条链另一条链上发生了什么。[[bridges]] 追问这个“谁”到底是谁，以及为什么错误的答案已经让人付出了数十亿美元。
