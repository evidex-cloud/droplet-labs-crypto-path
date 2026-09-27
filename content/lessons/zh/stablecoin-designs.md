---
id: stablecoin-designs
prereqs: stablecoins, erc20
demo: stablecoin-designs
---

# 稳定币设计：抵押、合成与算法

## @hook
没有银行账户撑腰，能造出一个美元吗？有三种答案：锁进比铸造出的美元更多的加密资产（DAI、USDS）；持有加密资产的同时做空同样数量（USDe）；或者承诺这枚币随时能换成一种“姊妹代币”（Terra 的 UST——它从 187.7 亿美元的供应量崩塌）。每一种设计都在用某样东西换取稳定：资本、对手方，或者信心。

## @bridge
在 [[stablecoins]] 里，USDC 背后的美元是银行里真实的美元——所以发行方能冻结币，一家银行倒闭也能晃动锚定。这一课要问：如果把银行拿掉，会怎样？这一课落在第 ④ 个观念：激励——这里的每一种设计，都是一套奖惩规则，本应让某个人去把价格拉回锚定；同时触及第 ① 个观念：状态——支撑资产如今是任何人都能查看的链上状态。同一套机制还会在 [[lending]]（健康因子）、[[perps]]（资金费）和 [[defi-attacks]]（死亡螺旋）里再次出现。

## @intuition
想象四张资产负债表，一种设计一张。每张表的负债一栏都一样：一枚币，承诺值 1 美元。不同的是资产一栏——那样本该让承诺成真的东西。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="四种稳定币设计的资产负债表">
<text x="85" y="18" text-anchor="middle" class="fx-t-b">法币支持型</text><text x="85" y="34" text-anchor="middle" class="fx-t-sm">USDC、USDT</text>
<rect x="15" y="100" width="66" height="100" rx="6" class="fx-area-ok"/><text x="48" y="140" text-anchor="middle" class="fx-t-sm">1 美元的</text><text x="48" y="156" text-anchor="middle" class="fx-t-sm">国债、</text><text x="48" y="172" text-anchor="middle" class="fx-t-sm">回购、现金</text>
<rect x="89" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="122" y="155" text-anchor="middle" class="fx-t">1 枚币</text>
<text x="255" y="18" text-anchor="middle" class="fx-t-b">超额抵押型</text><text x="255" y="34" text-anchor="middle" class="fx-t-sm">DAI、USDS、GHO</text>
<rect x="185" y="50" width="66" height="150" rx="6" class="fx-area-hl"/><text x="218" y="115" text-anchor="middle" class="fx-t-sm">≥ 1.5 美元</text><text x="218" y="131" text-anchor="middle" class="fx-t-sm">的 ETH，</text><text x="218" y="147" text-anchor="middle" class="fx-t-sm">锁在金库</text>
<rect x="259" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="292" y="155" text-anchor="middle" class="fx-t">1 枚币</text>
<text x="425" y="18" text-anchor="middle" class="fx-t-b">合成型</text><text x="425" y="34" text-anchor="middle" class="fx-t-sm">USDe</text>
<rect x="355" y="100" width="66" height="50" rx="6" class="fx-area-hl"/><text x="388" y="122" text-anchor="middle" class="fx-t-sm">1 美元</text><text x="388" y="138" text-anchor="middle" class="fx-t-sm">现货 ETH</text>
<rect x="355" y="150" width="66" height="50" rx="6" class="fx-area-bad"/><text x="388" y="172" text-anchor="middle" class="fx-t-sm">+ 1 美元</text><text x="388" y="188" text-anchor="middle" class="fx-t-sm">永续空单</text>
<rect x="429" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="462" y="155" text-anchor="middle" class="fx-t">1 枚币</text>
<text x="595" y="18" text-anchor="middle" class="fx-t-b">算法型</text><text x="595" y="34" text-anchor="middle" class="fx-t-sm">UST（2022）</text>
<rect x="525" y="60" width="66" height="140" rx="6" class="fx-box2 fx-dash"/><text x="558" y="115" text-anchor="middle" class="fx-t-sm">一个承诺：</text><text x="558" y="131" text-anchor="middle" class="fx-t-sm">兑换 1 美元</text><text x="558" y="147" text-anchor="middle" class="fx-t-sm">新印 LUNA</text>
<rect x="599" y="100" width="66" height="100" rx="6" class="fx-box"/><text x="632" y="155" text-anchor="middle" class="fx-t">1 枚币</text>
<text x="85" y="222" text-anchor="middle" class="fx-t-sm">风险：发行方、银行</text><text x="255" y="222" text-anchor="middle" class="fx-t-sm">风险：ETH 暴跌</text><text x="425" y="222" text-anchor="middle" class="fx-t-sm">风险：资金费 &lt; 0</text><text x="595" y="222" text-anchor="middle" class="fx-t-bad">风险：信心</text>
<text x="340" y="244" text-anchor="middle" class="fx-t-sm">左框 = 币背后的支撑 · 右框 = 币（一个 1 美元的承诺）</text>
</svg>
<figcaption>图 1 · 同一个承诺，四种支撑。法币型持有 1 美元；超额抵押型持有超过 1 美元的某种波动资产；合成型持有一份波动资产，外加一笔抵消其涨跌的对冲；算法型只持有一个“印姊妹代币”的承诺，而那种代币的价值又取决于这枚币本身。</figcaption>
</figure>

**超额抵押型。** 你把价值 1.5 美元或更多的 ETH 锁进一个叫“金库”（vault）的智能合约，再以此为抵押铸造 1 美元的稳定币——很像拿房子抵押借钱。如果 ETH 跌得够多，合约会在支撑跌破 1 美元之前卖掉你的 ETH，把这些美元还上。没有银行，也没有哪家公司能冻结这些抵押品。这份独立的代价是资本：为了造出 1 美元，要锁住 1.5 美元。

**合成型（Delta 中性）。** 你持有 1 美元的 ETH，同时用永续合约（见 [[perps]]）*做空* 1 美元的 ETH。ETH 涨 30%，现货赚 30 美分、空单亏 30 美分；跌的时候反过来。不管 ETH 怎么走，这一对仓位始终值 1 美元。更妙的是，想加杠杆做多的交易者通常要向空头*支付*一笔叫资金费（funding）的钱，于是这对仓位还能生息。代价是对手方：空单挂在交易所里，而资金费也可能转负。

**算法型。** 你承诺 1 枚币随时能换成价值 1 美元、新印出来的第二种代币。如果币卖 98 美分，套利者就买入、换成 1 美元的姊妹代币、再卖掉。只要姊妹代币还值钱，锚定就守得住。可姊妹代币之所以值钱，只是因为大家相信这枚币能用。信心一旦裂开，每一次赎回都在印更多姊妹代币，让下一次赎回更不值钱。这就是**反身性**（reflexivity），2022 年 5 月它摧毁了 Terra 的 UST。

> [!REMI] Harbor 的金库能不能自己印美元？
> Harbor 的金库（日后由 Harbor DAO 治理）打算持有 10 枚 ETH（示意价 27,000 美元；[[defi-intro]] 会展示它怎样在一笔交易里买到这些 ETH），同时需要 15,000 美元支付下个赛季的服务器费用。在 [[lending]] 里，它会以这些 ETH 为抵押*借入* 15,000 USDC。这里的另一条路是在金库里*铸造* 15,000 DAI：没有谁把钱借给它，这些美元是以 ETH 为抵押凭空造出来的，金库还款时又会消失。雷米看中两点：这样铸造的 DAI 没有哪家公司能冻结，ETH 也不用卖。代价正是这一课要回答的问题：ETH 跌到多少，金库会被清算？暴跌快到来不及的时候，又由谁买单？

> [!THINK] UST 的支撑代币 LUNA，市值比全部流通的 UST 还多（示意：280 亿美元的 LUNA 对 187.7 亿美元的 UST），覆盖率约 1.5 倍。为什么这还不够？
> 先猜，再点开答案。
> ---
> 因为这份支撑不独立于它所支撑的东西。LUNA 的价值来自人们对 UST 的信心。赎回 UST 意味着*印出* LUNA 再卖掉，于是“动用支撑”这个动作本身就在毁掉支撑：UST 被赎回得越多，LUNA 跌得越深，每一次赎回换到的钱就越少。一个装满 ETH 的金库，不会因为 DAI 被还掉而贬值；LUNA 恰恰是因为 UST 被赎回而贬值。抵押品和负债同生共死时，覆盖率几乎说明不了什么。

这一课拆成六块：

- ① 超额抵押金库：抵押率与清算价
- ② 清算、坏账与锚定：拍卖、PSM、储蓄利率
- ③ 合成美元：USDe 背后的 Delta 中性交易
- ④ 算法美元：Terra 的 UST 与死亡螺旋
- ⑤ 收益型封装，以及 2025–26 年的失败案例
- ⑥ 取舍，以及现状（2026 年 9 月）

## @mechanics

### ① 超额抵押金库：抵押率与清算价

MakerDAO 在 2017 年推出了 DAI；2024 年 8 月 27 日它更名为 **Sky**，在 DAI 之外又发行了 **USDS**。核心对象是**抵押债仓**（collateral debt position，CDP），也就是金库：一个替你保管抵押品、并记下你据此铸造了多少稳定币的合约。描述它的是两个数字。**抵押率**是

$$
\mathrm{CR} = \frac{n \cdot P}{D}
$$

其中 \(n\) 是抵押品数量（ETH），\(P\) 是它的美元价格，\(D\) 是以稳定币计的债务。每种金库类型都有一个由治理设定的最低抵押率 \(\mathrm{CR}_{\min}\)。令 \(\mathrm{CR} = \mathrm{CR}_{\min}\)，解出价格，就得到**清算价**：

$$
P_{\text{liq}} = \frac{D \cdot \mathrm{CR}_{\min}}{n}
$$

> [!EXAMPLE] Harbor 的金库
> 金库锁入 \(n = 10\) 枚 ETH（每枚 2,700 美元），铸造 \(D = 15{,}000\) DAI。取示意的 \(\mathrm{CR}_{\min} = 150\%\)：
> $$
> \mathrm{CR} = \frac{10 \times 2{,}700}{15{,}000} = 180\%, \qquad P_{\text{liq}} = \frac{15{,}000 \times 1.5}{10} = 2{,}250\ \text{美元}
> $$
> ETH 可以下跌 \(1 - 2{,}250/2{,}700 = 16.7\%\)，之后金库才会被清算。把同一个金库看成借贷仓位（见 [[lending]]），它的清算阈值是 \(\mathrm{LT} = 1/\mathrm{CR}_{\min} = 66.7\%\)，健康因子是 \(\mathrm{HF} = \mathrm{CR}/\mathrm{CR}_{\min} = 1.8/1.5 = 1.2\)（用 `_defi.js` 里的 `healthFactor` 计算）。

铸造不是免费的。金库的债务按**稳定费**（stability fee）\(s\) 增长——这是一个由治理设定、按秒复利的利率——所以 \(t\) 年后

$$
D(t) = D_0\,(1 + s)^{t}
$$

其中 \(D_0\) 是最初铸造的债务。取示意的 \(s = 5\%\)，一年后金库欠 \(15{,}000 \times 1.05 = 15{,}750\) DAI，清算价在 ETH 一动没动的情况下，悄悄爬到了 \(15{,}750 \times 1.5 / 10 = 2{,}362.5\) 美元。治理把稳定费当作货币政策的杠杆：调高，金库主人就还款（供应收缩，价格上推）；调低，他们就多铸造。

### ② 清算、坏账与锚定：拍卖、PSM、储蓄利率

金库一旦跌破最低抵押率，任何人都可以触发清算。系统没收抵押品并拿去拍卖，筹集的金额是债务加一笔**清算罚金**；剩下的抵押品退还给主人。罚金补偿系统的麻烦，也是金库主人真正的损失。

以 Harbor 的金库为例，取示意的 13% 罚金，假设 ETH 跌到 2,200 美元。抵押率是 \(22{,}000 / 15{,}000 = 146.7\% < 150\%\)。拍卖要筹集 \(15{,}000 \times 1.13 = 16{,}950\) DAI，按 2,200 美元要卖 \(16{,}950 / 2{,}200 = 7.70\) 枚 ETH。金库拿回 2.30 枚 ETH（5,050 美元），比自己还款多损失了 1,950 美元的罚金。

危险在于跳空。如果 ETH 在任何人来得及清算之前，从 2,300 美元直接跳到 1,400 美元，那 10 枚 ETH 只值 14,000 美元，而债务是 15,000 DAI。就算全部卖掉，也至少留下 1,000 美元的**坏账**：市面上流通着、背后却没有抵押品的稳定币。系统先用盈余缓冲（累积的稳定费和罚金）填补；缓冲耗尽，就只能增发并卖出新的治理代币，稀释持有人。2020 年 3 月 12 日的“黑色星期四”就是这样：ETH 暴跌，网络拥堵让清算机器人（keeper）无法出价，Maker 的一些拍卖以零价成交，窟窿最后靠增发并拍卖新的 MKR 来填补。此后的清算设计（荷兰式拍卖、速率限制、更好的预言机）瞄准的正是这种失败。本课末尾的模拟器可以让你亲手制造它。

又是什么把 DAI 或 USDS 的*价格*托在 1 美元？三股力量，从弱到强：

1. **金库主人。** 如果 DAI 卖 0.98 美元，主人可以低价买入，去偿还按 1 美元计的债务。这份需求会抬升价格，但很慢。
2. **稳定费。** 治理可以让铸造变贵或变便宜。
3. **锚定稳定模块（peg stability module，PSM）。** 一个让 USDC 与 DAI/USDS 双向按 1:1 兑换的合约；对 USDS 而言，如今 **USDC ↔ USDS 按 1:1 兑换、零手续费**。这让锚定和 USDC 自己的锚定一样紧。

PSM 也是这种设计最大的妥协。支撑资产里很大一部分变成了 USDC，连带着 USDC 的银行风险和冻结风险。2023 年 3 月 USDC 跌到 0.8767 美元时，DAI 跌到了 0.8859 美元。一个“去中心化”的美元，会继承它金库里那些东西的风险。

持有人可以把 USDS 存进 **sUSDS**——一个支付 Sky 储蓄利率的储蓄金库，资金来自金库主人支付的费用和协议其他资产的收益。利率从 7.3%（2025 年 2 月）降到约 3.6%（2026 年 9 月），存款约 48.3 亿美元；老的 sDAI 利率为 1.25%。其他抵押债仓设计：Aave 的 **GHO**（2026 年 9 月创下 7 亿美元的历史新高）以 Aave 上的抵押品铸造；Curve 的 **crvUSD**（2.5 亿美元）用 **LLAMMA** 取代一次性清算，把抵押品在一个个价格区间里逐步转换（“软清算”）；Frax 的 **frxUSD** 为 1 亿美元。

### ③ 合成美元：USDe 背后的 Delta 中性交易

Ethena 的 **USDe** 由白名单参与者存入资产时铸造（约 100 USDT 换约 100 USDe）；Ethena 把支撑资产中波动的那部分，与一笔规模大致相同的永续空单配对。一个价值不随价格变化的仓位叫 **Delta 中性**。对于在 \(P_0\) 买入的 \(n\) 枚 ETH，加上在 \(P_0\) 做空的 \(n\) 枚：

$$
V(P) = \underbrace{n\,P}_{\text{现货 ETH}} + \underbrace{n\,(P_0 - P)}_{\text{永续空单盈亏}} = n\,P_0
$$

其中 \(P\) 是当前 ETH 价格。\(P\) 被消掉了，所以这一对仓位就是一笔固定的美元金额。10 枚 ETH、开仓价 2,700 美元，ETH 下跌 30% 到 1,890 美元：现货值 18,900 美元，空单赚 \(10 \times (2{,}700 - 1{,}890) = 8{,}100\) 美元（用 `perpPnl` 计算），合计仍是 27,000 美元。

收入来自**资金费**。永续合约没有到期日，交易所靠多空之间的定期支付，把它的价格拴在现货价格上。永续价格高于现货时（通常如此，因为加杠杆的多头很积极），多头付钱给空头。常见的基准资金费率是每 8 小时 0.01%，年化为

$$
F = 0.0001 \times 3 \times 365 = 10.95\%
$$

其中 3 是每天 8 小时周期的个数（`_defi.js` 里的 `fundingAPR`；这是单利）。对 27,000 美元的空单来说，一年是 2,956.5 美元。支撑资产的收益率大致是

$$
Y \approx h\,(F + y_{\text{stake}} - c) + (1 - h)\,y_s
$$

其中 \(h\) 是被对冲部分占支撑资产的比例，\(y_{\text{stake}}\) 是对冲部分赚到的质押收益率（当它的现货一腿以流动性质押 ETH 的形式持有时），\(c\) 是交易所和托管成本，\(y_s\) 是放在稳定币和短期真实世界资产上那部分的收益率。用示意输入——支撑资产一半做了对冲、资金费按基准 10.95%，对冲部分里一半是年化 2.525% 的质押 ETH（相当于给对冲部分加 1.26%），成本 0.3%，另一半拿 3.6%——得到 \(Y \approx 0.5 \times (10.95\% + 1.26\% - 0.3\%) + 0.5 \times 3.6\% = 7.76\%\)。下面的演示可以逐个拖动这些输入。**sUSDe**（一个 ERC-4626 金库）的质押者领取协议发放的奖励，每 8 小时发一次。这些奖励是酌情发放的，而且从不为负：\(Y\) 转负时，质押者只是拿不到收益，亏空先由 Ethena 的储备基金承担，再往后就落到支撑资产本身。因为只有一部分 USDe 被质押（2026 年 9 月约 27%：49.4 亿中的 13.1 亿），支撑资产每 1 个点的收益，到质押者手里可能变成好几个点，而亏损留在协议这一侧。

::demo[stablecoin-designs-funding]

风险具体而真实：

- **负资金费。** 空头扎堆时，变成空头付钱给多头。2026 年 9 月，Ethena 的储备基金约 6,210 万美元，而支撑资产约 49.5 亿美元。
- **交易所与托管风险。** 空单在交易所里，支撑资产在场外托管方那里。交易所一倒，对冲就断了。
- **抵押品与交易场所风险。** 流动性质押 ETH 可能与 ETH 脱锚，单个交易场所的价格也可能失控。

> [!EXAMPLE] 一个月的负资金费
> 如果全部 49.5 亿美元的支撑资产都做了对冲，而资金费率连续 30 天停在每 8 小时 −0.01%，空单要付出
> $$
> 4.95\text{B} \times 0.0001 \times 3 \times 30 = 4{,}455\ \text{万美元}
> $$
> 相当于 6,210 万美元储备基金的 72%。如今 Ethena 的支撑资产也不再全是对冲过的加密资产：到 2026 年，其中还包括稳定币、短期真实世界资产、非加密的基差交易和借贷。

迄今为止的记录：2025 年初 USDe 为 58.8 亿美元，**2025 年 10 月 4 日达到 148.2 亿美元的峰值**，2026 年 9 月 27 日为 49.4 亿美元。2025 年 10 月 10 日，在一场全市场超过 190 亿美元杠杆仓位被清算的暴跌中，USDe 在币安的 USDE/USDT 市场一度成交在 **0.6500 美元**（UTC 21:54），而它在全市场的综合价格只跌到约 0.972 美元；wBETH 和 BNSOL 同一时间在同一交易所也崩了。币安上的这个价格被归因于该交易所的内部定价、而非支撑资产，不过这个解释在这里无法独立证实。sUSDe 的收益率跟着资金费走：2024 年 3 月的月均值为 37.7%，2025 年年中约 5%，2026 年 9 月为 4.8%。

### ④ 算法美元：Terra 的 UST 与死亡螺旋

Terra 的规则很优雅。协议按预言机价格，随时把 **1 UST 换成价值 1 美元的 LUNA**，也把 1 美元的 LUNA 换成 1 UST。铸造 UST 就销毁 LUNA，赎回 UST 就铸造 LUNA。UST 卖 0.98 美元时，套利者可以买入、换成 1 美元的新 LUNA 再卖掉。赎回 \(q\) 枚 UST 会铸造

$$
\Delta S_{\text{LUNA}} = \frac{q}{P_{\text{LUNA}}}
$$

枚新 LUNA，其中 \(S_{\text{LUNA}}\) 是 LUNA 的供应量，\(P_{\text{LUNA}}\) 是它的价格。所有 UST 的“支撑”就是 LUNA 的市值，覆盖率是

$$
c = \frac{P_{\text{LUNA}} \cdot S_{\text{LUNA}}}{S_{\text{UST}}}
$$

其中 \(S_{\text{UST}}\) 是流通中的 UST。用示意数字——3.5 亿枚 LUNA、每枚 80 美元，对 187.7 亿美元的 UST——\(c = 28/18.77 = 1.49\)。一天赎回 5% 的 UST，就要铸造 \(938.5\text{M} / 80 = 11.7\text{M}\)（1,170 万）枚 LUNA，供应多出 3.4%，然后被套利者卖掉。如果这些抛售压低了 LUNA，下一次赎回每枚 UST 就要印更多 LUNA，换到的美元更少。LUNA 下跌让 UST 持有人紧张，更多人赎回，LUNA 再跌。这种反馈就是**死亡螺旋**。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="UST 与 LUNA 的死亡螺旋">
<defs><marker id="stablecoin-designs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="12" width="180" height="46" rx="10" class="fx-bad"/><text x="340" y="32" text-anchor="middle" class="fx-t-b">UST 跌破 1 美元</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">持有人开始离场</text>
<rect x="470" y="110" width="200" height="46" rx="10" class="fx-box"/><text x="570" y="130" text-anchor="middle" class="fx-t-b">用 UST 赎回 LUNA</text><text x="570" y="147" text-anchor="middle" class="fx-t-sm">q UST → q / P 枚新 LUNA</text>
<rect x="250" y="208" width="180" height="46" rx="10" class="fx-box"/><text x="340" y="228" text-anchor="middle" class="fx-t-b">新 LUNA 被卖出</text><text x="340" y="245" text-anchor="middle" class="fx-t-sm">LUNA 价格 P 下跌</text>
<rect x="10" y="110" width="200" height="46" rx="10" class="fx-box"/><text x="110" y="130" text-anchor="middle" class="fx-t-b">支撑缩水</text><text x="110" y="147" text-anchor="middle" class="fx-t-sm">每枚 UST 换得更少</text>
<path d="M430,40 Q560,50 568,106" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M568,158 Q560,225 434,230" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M250,230 Q120,225 112,160" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<path d="M112,108 Q120,50 246,38" fill="none" class="fx-line-bad" marker-end="url(#stablecoin-designs-ah)"/>
<text x="340" y="128" text-anchor="middle" class="fx-t-bad">反身循环：</text><text x="340" y="146" text-anchor="middle" class="fx-t-sm">动用支撑</text><text x="340" y="162" text-anchor="middle" class="fx-t-sm">就是毁掉支撑</text>
</svg>
<figcaption>图 2 · 平时守住锚定的那笔套利，在恐慌中反过来跑。每转一圈，每枚 UST 就要多印一些 LUNA，付出去的美元却更少，于是循环越转越快。系统外面没有任何东西——没有银行里的美元，也没有金库里的 ETH——能把它打断。</figcaption>
</figure>

::demo[stablecoin-designs-ust]

> [!HISTORY] Terra，2022 年 5 月
> UST 的供应量在 **2022 年 5 月 7 日达到 187.7 亿美元的峰值**。大量需求来自 Anchor——Terra 上一个给 UST 存款开出接近 20% 年化的储蓄应用，而这份收益并没有可持续的来源。大额提取和抛售开始后，UST 跌破 1 美元，赎回以越来越快的速度铸造 LUNA；据报道，一周之内 UST 和 LUNA 合计蒸发了近 450 亿美元。LUNA 的供应量暴涨，价格跌到不足一美分。崩塌随即扩散：持有 UST 或 LUNA 的借贷机构和基金在之后几周相继倒下（见 [[crypto-history]]）。

算法设计之所以一再有人提出，是因为它们资本效率高：银行里不用放 1 美元，也不用为 1 美元锁 1.5 美元。Terra 展示了代价：如果锚定只靠一种代币的市值来支撑，而这种代币的价值又取决于锚定本身，那它就没有底。

### ⑤ 收益型封装，以及 2025–26 年的失败案例

2024 年以来，“会付利息的稳定币”长成了一个大市场。它们大多是 ERC-4626 标准的**金库**：你存入稳定币，拿到份额；金库的策略赚取收益，份额的价格随之上涨：

$$
\text{份额价格} = \frac{\text{总资产}}{\text{总份额}}
$$

其中总资产是金库持有的稳定币，总份额是在外流通的索取权。如果 1,000 份额是用 1,000 USDS 铸造的，一年 3.6% 让金库增长到 1,036 USDS，每一份额就值 \(1{,}036/1{,}000 = 1.036\) USDS。**当策略本身透明时**，这是诚实而透明的。

| 产品（2026 年 9 月 27 日） | 规模 | 收益率 | 收益从哪来 |
|---|---|---|---|
| sUSDS | 48.3 亿美元 | 3.60% | Sky 金库的费用和储备资产 |
| Maple syrupUSDC | 29.3 亿美元 | 5.17% | 给机构的贷款 |
| Ondo USDY | 21.9 亿美元 | 3.59% | 短期国债（一种代币化票据） |
| sUSDe | 13.1 亿美元 | 4.74% | 资金费、质押、储备资产 |
| sDAI | 2 亿美元 | 1.25% | DAI 储蓄利率 |

> [!WARN] 2025–26：收益没有看得见的来源时
> 2025 年 11 月，好几种收益型“稳定币”在几天之内崩塌。Stream Finance 的 **xUSD** 在项目方报告用户资金损失 9,300 万美元之后，从 1.26 美元（11 月 2 日）跌到 0.24 美元（11 月 4 日），之后又跌到 0.044 美元。Elixir 的 **deUSD** 在 11 月 6 日从 0.997 美元跌到 0.012 美元，Stables Labs 的 **USDX** 到 11 月 10 日从 0.999 美元跌到 0.04 美元。2026 年 3 月，攻击者利用一把泄露的基础设施密钥，在 Resolv 铸造了没有支撑的 **USR**（据报道约 8,000 万枚 USR；被拿走 2,450 万美元）；到 4 月初，USR 只卖约 0.11 美元。损害还会传导：据报道，借贷金库的策展人（curator）把 USDC 投进了以 xUSD 为支撑的循环借贷里（按一种估计，各协议合计有 2.85–7 亿美元处于风险中），USR 的增发据报道也波及了 15 个 Morpho 金库。**如果你看不出收益从哪来，那你自己就是收益。**

### ⑥ 取舍，以及现状（2026 年 9 月）

没有哪种设计能同时拿到人们想要的三样东西。这就是稳定币的**三难困境**（trilemma）：稳定（危机中也能守住 1 美元）、去中心化（没有公司、银行或法院能冻结它或让它倒下）、资本效率（每发行 1 美元，锁住的不超过 1 美元）。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="稳定币的三难困境">
<polygon points="340,40 90,236 590,236" class="fx-area-hl"/><polygon points="340,40 90,236 590,236" fill="none" class="fx-line"/>
<text x="340" y="28" text-anchor="middle" class="fx-t-b">稳定</text>
<text x="90" y="256" text-anchor="middle" class="fx-t-b">去中心化</text>
<text x="590" y="256" text-anchor="middle" class="fx-t-b">资本效率</text>
<circle cx="468" cy="138" r="7" class="fx-fill-green"/><text x="482" y="134" class="fx-t">USDC、USDT</text><text x="482" y="150" class="fx-t-sm">稳定、高效；一家公司</text>
<circle cx="212" cy="138" r="7" class="fx-fill-orange"/><text x="198" y="134" text-anchor="end" class="fx-t">DAI、USDS</text><text x="198" y="150" text-anchor="end" class="fx-t-sm">稳定；1 美元锁 1.5 美元</text>
<circle cx="430" cy="200" r="7" class="fx-fill-blue"/><text x="444" y="204" class="fx-t">USDe</text><text x="444" y="220" class="fx-t-sm">高效；依赖交易所</text>
<circle cx="340" cy="236" r="7" class="fx-fill-red"/><text x="340" y="212" text-anchor="middle" class="fx-t-bad">UST</text>
</svg>
<figcaption>图 3 · 每种设计都靠近两个角，用第三个角来付账。法币型放弃了去中心化；抵押债仓型放弃了资本效率（还通过 PSM 向 USDC 借来了稳定）；合成型倚靠交易所；UST 选了去中心化和效率，丢掉了稳定。</figcaption>
</figure>

| 设计 | 支撑 | 靠什么守锚 | 谁能冻结 | 失败方式 | 例子与规模（2026 年 9 月 27 日） |
|---|---|---|---|---|---|
| 法币支持型 | 现金、短期国债、回购 | 铸造 / 赎回套利 | 发行方 | 银行或发行方出事、被查封 | USDT 1,837.5 亿，USDC 765 亿 |
| 超额抵押型 | 金库里的 ETH 等加密资产（外加经 PSM 的 USDC） | 清算、稳定费、PSM | 治理；里面的 USDC | 跳空暴跌、坏账、USDC 风险 | USDS 66.6 亿，DAI 48 亿，GHO 7 亿 |
| 合成型 | 现货加密资产 + 永续空单，外加稳定资产 | 白名单铸造 / 赎回、对冲 | 交易所、托管方 | 负资金费、交易所倒闭 | USDe 49.4 亿 |
| 算法型 | 一种姊妹代币 | 铸造 / 销毁套利 | 没有人 | 反身性死亡螺旋 | UST（2022 年 5 月崩塌） |

> [!FACT] 截至 2026 年 9 月 27 日，各种设计的处境
> - 非法币型设计只占一小块：USDS、DAI、USDe、GHO、crvUSD 和 frxUSD 合计约 174.5 亿美元，占 3,116 亿美元市场的 5.6%。USDS（66.6 亿）已经超过 DAI（48 亿，峰值是 2022 年 2 月的 99.5 亿）。
> - USDe 只剩 2025 年 10 月峰值的三分之一（148.2 亿 → 49.4 亿）；sUSDe 为 13.1 亿美元，2025 年 9 月约为 60 亿。Ethena 还发行 USDtb（主要由贝莱德的 BUIDL 基金支撑；2025 年 10 月 13 日起改由 Anchorage Digital Bank 发行与赎回），目前 5.4 亿美元。sUSDe 不向欧盟 / 欧洲经济区居民提供。
> - 2026 年 1 月 1 日至 9 月 27 日，USDT、USDC、DAI、USDS、PYUSD、RLUSD 和 USD1 的日内最低价从未低于 0.997 美元；USDe 的最低是 0.979 美元（2026 年 2 月 2 日）。
> - 按《GENIUS 法案》，美国的*支付型稳定币*必须以类现金资产足额储备，而且不得付息（见 [[stablecoins]]）。以加密资产或对冲为支撑的美元并不持有法律要求的那种储备，它们将被如何对待，是尚未落地的细则里的开放问题之一（见 [[regulation]]）。

## @analogy
想想三种让一张礼品卡永远值 100 美元的办法。

第一种是**当铺凭证**。你把一块值 150 美元的手表交给当铺，拿走一张全城商家都认的 100 美元凭证。如果手表价格下滑，当铺会在手表跌到不值这张凭证之前卖掉它，收一笔手续费，把剩下的还给你。没人能冻结你的凭证，但你为了 100 美元的购买力，交出了 150 美元的手表。要是手表价格在当铺关门的一夜之间崩盘，一些凭证背后就不足 100 美元了，城里的商家一起分摊损失。

第二种是**对冲过的粮仓**。一个商人买下 100 美元的粮食，同时卖出一份“日后交付 100 美元粮食”的合约。粮价不管涨跌，这一对都值 100 美元，买合约的人甚至还付给商人一小笔溢价。只要买合约的人一直肯付钱，交易这份合约的市场一直开着，凭证就稳。

第三种是**用凭证公司自己的股份担保的凭证**。任何一张凭证都能换成 100 美元新印的股份。人们想要凭证时，一切都很美：换进来的凭证会注销股份。可一旦人们想离场，每一次兑换都在印股份，股价下跌，下一次兑换要印更多，公司一周之内就被稀释成零。

类比失效的地方：在链上，每个人都能实时看到抵押品，清算由任何人都能运行的机器人执行，规则就是代码。这种透明让前两种设计比它们的纸面版本更结实。对第三种，它什么也救不了。

## @misconceptions
- **“去中心化稳定币不会受银行影响。”** —— 前提是它不持有和银行相连的资产。2023 年 3 月 DAI 跌到 0.8859 美元，正是因为它的支撑里有很大一部分是经锚定稳定模块持有的 USDC。
- **“超额抵押意味着系统永远不会亏钱。”** —— 前提是清算发生在抵押品跌破债务之前。价格跳空或清算人停摆都会留下坏账，2020 年 3 月的“黑色星期四”就是如此，Maker 最后靠增发并卖出 MKR 来填补。
- **“USDe 的收益没有风险，因为仓位是 Delta 中性的。”** —— Delta 中性消除的是价格风险，不是资金费、交易所、托管或抵押品风险。资金费会转负，而储备基金（2026 年 9 月为 6,210 万美元）能兜住的有限。
- **“UST 失败是因为它没有支撑。”** —— 它有 LUNA 作“支撑”，峰值时比全部 UST 还值钱。缺陷在于赎回 UST 会印出支撑它的那种资产，于是支撑恰恰在最需要的时候崩塌。
- **“收益型稳定币就是会付息的稳定币。”** —— 它通常是一份金库份额，价值取决于某种策略。xUSD、deUSD 和 USDX 都在 2025 年 11 月的几天之内崩塌。

## @takeaways
- 每一种稳定币设计都是一张资产负债表，加上一个本应让锚定恢复的激励；差别在于币背后是什么，以及谁能让它失效。
- 抵押债仓型锁住的抵押品多于铸造的币：\(\mathrm{CR} = nP/D\)，\(P_{\text{liq}} = D \cdot \mathrm{CR}_{\min}/n\)。风险是比清算更快的暴跌留下坏账。
- 合成美元用永续空单对冲现货，\(V = nP_0\)，并赚取资金费。风险是负资金费和持有对冲仓位的交易所。
- 以姊妹代币支撑的算法美元是反身的：赎回会印出支撑并毁掉它。UST 在 2022 年 5 月从 187.7 亿美元崩塌。
- 稳定、去中心化与资本效率三者相互取舍；截至 2026 年 9 月，非法币型设计约占稳定币市场的 5.6%。

## @quiz
1. 一个金库持有 10 枚 ETH，欠 15,000 DAI，最低抵押率 150%。ETH 跌到多少时它可以被清算？
   - [ ] 1,818 美元
   - [x] 2,250 美元
   - [ ] 1,500 美元
   - [ ] 2,025 美元
   > \(P_{\text{liq}} = D \cdot \mathrm{CR}_{\min}/n = 15{,}000 \times 1.5 / 10 = 2{,}250\) 美元。1,818 美元是同一仓位在 82.5% 清算阈值下的清算价（[[lending]] 里的例子），那条规则比 150% 的最低抵押率宽松。
2. 2023 年 3 月，作为加密资产抵押的稳定币，DAI 为什么跌到了约 0.886 美元？
   - [ ] ETH 暴跌，DAI 金库被大批清算
   - [ ] Maker 治理暂停了 DAI 转账
   - [ ] DAI 的价格预言机停止更新
   - [x] 它的支撑里有很大一部分是经锚定稳定模块持有的 USDC，而 USDC 本身脱锚了
   > PSM 让 DAI 的锚定和 USDC 一样紧，也同样把 USDC 的风险引了进来。一种设计有多去中心化，取决于它金库里放的是什么。
3. 一个仓位持有在 2,700 美元买入的 10 枚 ETH，外加在 2,700 美元开出的 10 枚 ETH 永续空单。ETH 下跌 30%。不计资金费和手续费，这个仓位值多少？
   - [ ] 18,900 美元
   - [ ] 35,100 美元
   - [x] 27,000 美元
   - [ ] 8,100 美元
   > 现货跌到 18,900 美元，空单赚 \(10 \times (2{,}700 - 1{,}890) = 8{,}100\) 美元；合计 \(V = nP_0 = 27{,}000\) 美元。这种抵消就是“Delta 中性”的意思。
4. USDe 的收益主要从哪来？什么时候会变成亏损？
   - [x] 来自加杠杆的多头付给空头的资金费（外加质押和储备资产的收益）；资金费转负、空头要付钱时，就变成亏损
   - [ ] 来自把 USDe 借给 Ethena 的用户；用户违约时变成亏损
   - [ ] 来自银行里美元的利息；利率降到零时变成亏损
   - [ ] 来自 Ethena 自家交易所的手续费；交易量下滑时变成亏损
   > 只要永续价格高于现货，对冲仓位就赚资金费。资金费转负时轮到空头付钱，储备基金只能在自身规模之内吸收亏损。
5. 在 Terra 的设计里，为什么赎回不但没有恢复锚定，反而让 UST 的处境更糟？
   - [ ] 赎回用 USDC 支付，耗尽了储备
   - [x] 每赎回一枚 UST 都会铸造新的 LUNA 并被卖掉，压低 LUNA 价格，让下一次赎回换到的美元更少
   - [ ] 赎回会销毁 LUNA，让它稀缺到无法交易
   - [ ] 赎回期间预言机停止报价
   > \(\Delta S_{\text{LUNA}} = q/P_{\text{LUNA}}\)：LUNA 跌得越深，每次赎回印出的 LUNA 越多。支撑在赎回这个动作中被消耗——这就是反身循环。
6. 一种新“稳定币”开出 20% 的年化，说它的策略由策展人在几个协议之间管理。你首先该问什么？
   - [ ] 它部署在哪条链上
   - [ ] 它的市值有多大
   - [ ] 它的代币有没有治理投票权
   - [x] 收益究竟从哪来，策略失败时由谁承担损失
   > 收益是承担风险的报酬。xUSD、deUSD 和 USDX 展示了没人说得清收益来源时会发生什么；规模和所在的链说明不了偿付能力。

## @further
- [Sky（原 MakerDAO）：开发者摘要](https://sky.money/llms.txt) —— USDS、sUSDS、Sky 储蓄利率，以及 USDC ↔ USDS 兑换。
- [USDe 如何运作（Ethena 文档）](https://docs.ethena.fi/overview/how-usde-works.md) —— Delta 中性的支撑、铸造与赎回。
- [质押 USDe（Ethena 文档）](https://docs.ethena.fi/technical-design/staking-usde.md) —— sUSDe 奖励如何发放，以及为什么从不为负。
- [Ethena 储备基金](https://docs.ethena.fi/protocol-overview/reserve-fund.md) —— 应对负资金费的缓冲。
- [DefiLlama：UST 供应历史](https://stablecoins.llama.fi/stablecoin/3) —— Terra 的 UST 到 2022 年 5 月为止的供应轨迹。
- [期权之路：永续合约与资金费](https://evidex-cloud.github.io/droplet-labs-options-path/) —— 合成美元背后的衍生品，讲得更深。

## @next
这一课里的每一种设计，都是用同样的零件搭起来的：会兑换的池子、会放贷的金库、会报价的预言机、会对冲的仓位。如果任何人都能在一笔交易里把这些零件拼在一起，会发生什么？[[defi-intro]] 打开这个工具箱。
