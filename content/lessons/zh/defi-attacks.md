---
id: defi-attacks
prereqs: defi-intro, oracles, lending, mev
demo: defi-attacks
---

# 价格操纵、闪电贷与连锁清算

## @hook
马洛里手里有 500,000 HBR，几乎没有现金。在一笔交易里，马洛里借来 100,000 USDC，把某个借贷市场所信任的池子里的 HBR 价格推高到四倍，用实际只值 10,000 美元的 HBR 借出 19,970 美元，再把 HBR 卖回去、还清借款——净赚约 9,620 美元。没有私钥被盗，也没有哪一行代码“坏了”。只是规则被读得比写得更仔细。

## @bridge
[[oracles]] 讲了池子的现货价格可以被推动，以及时间加权平均和中位数为什么更抗操纵；[[lending]] 把价格变成了健康因子和清算；[[mev]] 与 [[intents]] 讲了谁在控制交易顺序。这一课把它们组合成真正掏空过 DeFi 的那些攻击：闪电贷支撑的价格操纵、闪电贷投票、记账与舍入漏洞、连锁清算，以及协议之间的风险传染。这一课落在第 ④ 个观念：激励——攻击者读的是和所有人一样的收益规则，所以只有当每一种攻击的成本都高于收益时，设计才算安全；同时落在第 ③ 个观念：所有权——代码决定谁能拿走什么，哪怕作者本意并非如此。

## @intuition
一个新的无许可借贷市场上架了 HBR 作为抵押品。为了给它估值，市场读取 Harbor 发行池的现货价格（5,000,000 HBR 和 100,000 USDC，即每 HBR 0.02 美元），并按抵押品价值的 50% 放贷。马洛里悄悄买了好几个星期的 HBR，现在手里有 500,000 个——值 10,000 美元。

下面是马洛里的合约所做的事，全部发生在**同一笔交易**里：

1. **借入**：从闪电贷池借 100,000 USDC（手续费 0.05%，即 50 美元——示意数字）。
2. **买入**：全部用来买 HBR。池子付出 2,496,244 HBR，价格从 0.02 美元跳到 **0.07988 美元**，接近 4 倍。
3. **抵押**：把马洛里自己的 500,000 HBR 存进借贷市场。市场去读池子：\(500{,}000 \times \$0.07988 = \$39{,}940\) 的抵押品。按 50% 放贷，马洛里借到 **19,970 美元**。
4. **卖出**：把那 2,496,244 HBR 卖回池子，拿回 99,699.55 USDC。价格回落到约 0.02006 美元。
5. **还款**：还 100,050 USDC。马洛里手里剩下 \(19{,}970 + 99{,}699.55 - 100{,}050 = \$19{,}619.55\)。

马洛里放弃了值 10,000 美元的 500,000 HBR，留下 19,619.55 美元：利润约 **9,620 美元**。借贷市场手里是价值约 10,030 美元的 HBR，对应一笔 19,970 美元的贷款——大约 **9,940 美元的坏账**，现在由它的存款人承担。

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="一笔交易里的闪电贷价格操纵：借入、拉盘、按假价格抵押并借款、砸盘、还款">
<defs><marker id="defi-attacks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="36" rx="8" class="fx-bad"/><text x="90" y="33" text-anchor="middle" class="fx-t-b">马洛里的合约</text>
<rect x="185" y="10" width="130" height="36" rx="8" class="fx-box2"/><text x="250" y="33" text-anchor="middle" class="fx-t-b">闪电贷池</text>
<rect x="355" y="10" width="130" height="36" rx="8" class="fx-box"/><text x="420" y="33" text-anchor="middle" class="fx-t-b">HBR/USDC 池</text>
<rect x="525" y="10" width="130" height="36" rx="8" class="fx-hl"/><text x="590" y="33" text-anchor="middle" class="fx-t-b">借贷市场</text>
<line x1="90" y1="46" x2="90" y2="272" class="fx-line-muted fx-dash"/><line x1="250" y1="46" x2="250" y2="272" class="fx-line-muted fx-dash"/><line x1="420" y1="46" x2="420" y2="272" class="fx-line-muted fx-dash"/><line x1="590" y1="46" x2="590" y2="272" class="fx-line-muted fx-dash"/>
<rect x="12" y="56" width="656" height="220" rx="10" class="fx-area-bad fx-dash"/>
<text x="505" y="74" text-anchor="middle" class="fx-t-sm">同一笔交易：</text><text x="505" y="90" text-anchor="middle" class="fx-t-sm">要么全成，要么全不成</text>
<line x1="250" y1="86" x2="93" y2="86" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="170" y="79" text-anchor="middle" class="fx-t-sm">① 100,000 USDC</text>
<line x1="90" y1="120" x2="417" y2="120" class="fx-line-bad" marker-end="url(#defi-attacks-ah)"/><text x="255" y="113" text-anchor="middle" class="fx-t-bad">② 用 100,000 USDC 买 HBR</text>
<text x="428" y="124" class="fx-t-bad">价格 $0.02 → $0.0799</text>
<line x1="90" y1="154" x2="587" y2="154" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="170" y="147" text-anchor="middle" class="fx-t-sm">③ 抵押 500,000 HBR</text><text x="505" y="147" text-anchor="middle" class="fx-t-sm">预言机读到 $0.0799</text>
<line x1="590" y1="188" x2="93" y2="188" class="fx-line-bad" marker-end="url(#defi-attacks-ah)"/><text x="505" y="181" text-anchor="middle" class="fx-t-bad">④ 借出 19,970 USDC</text>
<line x1="90" y1="222" x2="417" y2="222" class="fx-line" marker-end="url(#defi-attacks-ah)"/><text x="255" y="215" text-anchor="middle" class="fx-t-sm">⑤ 卖出 2,496,244 HBR → 99,699.55 USDC</text>
<text x="428" y="226" class="fx-t-sm">价格 → $0.0201</text>
<line x1="90" y1="256" x2="247" y2="256" class="fx-line-ok" marker-end="url(#defi-attacks-ah)"/><text x="170" y="249" text-anchor="middle" class="fx-t-ok">⑥ 还 100,050</text>
<text x="340" y="300" text-anchor="middle" class="fx-t-b">马洛里 +$9,620 · 借贷市场 −$9,940（坏账）</text>
</svg>
<figcaption>图 1 · 整个攻击是一笔交易（虚线框）。预言机在第 ③ 步读价，恰好是马洛里把价格推到真实价值四倍的时刻。如果第 ⑥ 步还不上钱，整笔交易就会回滚，一切都没发生过。</figcaption>
</figure>

这笔交易里，没有哪一步是通常意义上的漏洞。闪电贷兑现了承诺，池子正确地给交易定价，借贷市场也不多不少借出了预言机所报价值的 50%。缺陷在**设计**上：市场信任了一个数字，而任何人只要有十秒钟的巨款就能推动它。多数经济类攻击都有四个要素：

- **一笔交易之内的免费资本**（闪电贷），
- **一个协议信任、却能被人推动的数字**（价格、份额价格、票数、舍入方向），
- **一种按错误数字拿走价值的方式**（借款、铸造、提取、投票），
- **在任何人反应之前的退出**（整件事是原子的）。

> [!THINK] 马洛里手里只有 500 USDC 现金。这能阻止攻击吗？
> 先猜，再点开答案。
> ---
> 不能。那 100,000 USDC 在同一笔交易里借入又还回，马洛里自己的钱只需要付 Gas 和 50 美元的手续费。**在 DeFi 里，资本门槛不是防线。**唯一能挡住攻击的是利润条件：如果操纵出来的贷款不值交易损失加手续费，攻击就不划算——而如果马洛里还不上钱，交易干脆回滚。

> [!REMI] HBR 应该在哪儿当抵押品吗？
> 雷米从 Discord 上一位玩家那里听说了这个新的 HBR 市场。HBR 只有一个市场——两边各 10 万美元的发行池——所以任何读它的预言机，都能被借来的钱推动。雷米在该市场的论坛上发帖，请求下架 HBR，或者只在极小的供应上限、低得多的贷款价值比和时间加权价格下上架。这一课剩下的部分会解释：这些措施各自为什么有用，又有哪些其实没用。

课后的主演示可以让你用不同的借款规模、抵押数量、贷款价值比和预言机，亲手跑一遍马洛里的攻击。

这一课拆成六块：

- ① 闪电贷：一笔交易之内的免费资本
- ② 预言机操纵：利润不等式
- ③ 价格之外：投票、记账与舍入
- ④ 连锁清算：卖出引发更多卖出
- ⑤ 风险传染：脱锚、策展人与借来的信任
- ⑥ 防御与现状（2026 年）

## @mechanics

### ① 闪电贷：一笔交易之内的免费资本

**闪电贷**（flash loan）可以借出池子里的任意数量，不要抵押，只有一个条件：在交易结束之前连本带费还回来。出借方在它自己的函数调用结束时检查：

$$
\text{bal}_{\text{end}} \;\ge\; \text{bal}_{\text{start}} + \phi \cdot F
$$

其中 \(F\) 是借出的数量，\(\phi\) 是费率，\(\text{bal}\) 是出借方持有的该代币在前后的余额。检查不通过，出借方就回滚——由于以太坊交易是原子的，**它之前的每一步也都一并撤销**。对马洛里来说，\(F = 100{,}000\)，示意费率 \(\phi = 0.05\%\)，手续费是 \(\$50\)。不同出借方的费率从零到几个基点不等。

标准接口（ERC-3156）只有一个回调：出借方把代币转过去、调用借款方，再把本金加手续费拉回来：

```solidity
// fragment — ERC-3156 borrower callback
function onFlashLoan(
    address initiator,
    address token,
    uint256 amount,
    uint256 fee,
    bytes calldata data
) external returns (bytes32);
// must return keccak256("ERC3156FlashBorrower.onFlashLoan")
```

攻击者想做的一切，都发生在这个回调里面。闪电贷在 2020 年 2 月因 **bZx** 攻击而出名，那是最早广为人知的闪电贷攻击；一项研究测得它们的资本回报率“超过 500,000%”。2020 年 10 月，**Harvest Finance** 损失 3,380 万美元：攻击者闪电借入 5,000 万美元，32 次推动一个 Curve 池的价格，按被扭曲的份额价格存入 Harvest 的金库再取出——这个金库用来给份额定价的，正是攻击者在推的那个价格。

**闪电贷并不制造漏洞；它只是拆掉了利用漏洞的资本门槛。**任何需要 100 万美元资本才能成功的攻击，现在任何付得起 Gas 的人都能做。

### ② 预言机操纵：利润不等式

每一种价格操纵攻击，都是在“假价格让你拿走多少”和“制造假价格要花多少”之间做权衡：

$$
\underbrace{\text{extract}(m)}_{\text{按假价格拿走的价值}} \;>\; \underbrace{\text{RT}(m)}_{\text{往返交易损失}} + \underbrace{\phi F}_{\text{借款手续费}} + \text{gas}
$$

其中 \(m\) 是价格被放大的倍数，\(\text{RT}\) 是攻击者把价格推上去再拉回来所损失的部分。对一个按池子现货价给抵押品估值的借贷市场：

$$
\Pi = \mathrm{LTV} \cdot C \cdot P_0 \cdot m \;-\; C \cdot P_0 \;-\; \text{RT}(m) \;-\; \phi F
$$

其中 \(C\) 是抵押数量，\(P_0\) 是它的真实价格，\(\mathrm{LTV}\) 是市场允许的贷款价值比，\(\Pi\) 是攻击者的利润。第一项是借到的钱；第二项是攻击者丢下不要的抵押品。

> [!EXAMPLE] 马洛里的数字（用引擎算出）
> 用 \(F = 100{,}000\) USDC 买入，池子价格从 \(\$0.02\) 变成 \(\$0.07988\)，所以 \(m = 3.994\)。立刻卖回，拿回 99,699.55 USDC，所以 \(\text{RT} = \$300.45\)——只有手续费和一点点曲率损失，因为池子根本来不及被套利。
> $$
> \begin{aligned}
> \Pi &= 0.5 \times 500{,}000 \times 0.02 \times 3.994 - 10{,}000 - 300.45 - 50 \\
>     &= 19{,}970 - 10{,}350.45 = \$9{,}619.55
> \end{aligned}
> $$
> 在 \(m = 2\) 时（推价要花 41,483.60 USDC），借款正好是 \(\$10{,}000\)，\(\Pi = -\$196.71\)：攻击是亏的。不计成本时，只有 \(m > 1/\mathrm{LTV}\) 才划算——对一个 50% 的市场，要超过 2 倍。

把恒定乘积池的价格放大 \(m\) 倍所需的资本，在不计手续费时是 \(d = y(\sqrt{m} - 1)\)（见 [[oracles]]）：在这个池子上放大 4 倍需要 \(100{,}000 \times (\sqrt{4} - 1) = 100{,}000\) USDC。**薄池子推起来便宜，而闪电贷让“便宜”变成了“免费”。**

各种防御，分别攻击不等式的某一边：

- **时间加权平均价格（TWAP）。** Uniswap 的预言机记录的是每个区块第一笔交易之前的价格，再跨区块求平均，所以同一笔交易内部的操纵根本进不了平均值。要推动一个 \(N\) 个区块的 TWAP，攻击者得把价格维持 \(k\) 个区块：
  $$
  \overline{P} = P_0\left(1 + (m - 1)\,\frac{k}{N}\right)
  $$
  其中 \(\overline{P}\) 是平均价，\(m\) 是维持 \(k\) 个区块的放大倍数。Base 上 30 分钟的 TWAP 是 \(N = 900\) 个区块；把价格维持在 4 倍长达 \(k = 300\) 个区块（十分钟），也只能让它翻倍——这期间套利者每个区块都在往被抬高的价格上卖，而且**闪电贷不可能跨越两个区块**。在 2 倍时，贷款又恰好等于抵押品的真实价值，攻击毫无意义。
- **多个独立来源的中位数。** Chainlink 式的喂价取众多报价节点的中位数，每个节点又观察众多交易场所；一个池子推不动中位数。
- **风险限额。** 对只有一个薄市场的资产，这两种防御都不够：有真实资本、有耐心的攻击者能推动 TWAP，而“只有一个场所的中位数”就是那个场所本身。真正的保护是低 LTV 和供应上限，让 \(\mathrm{LTV} \cdot C \cdot P_0 \cdot m\) 永远不值得费这个劲。

> [!WARN] 预言机的强度，等于它所读的最薄那个市场
> **Mango Markets**（2022 年 10 月 11 日）：Avraham Eisenberg 在它的预言机所读的几个薄市场上推高 MNGO 代币的价格，以被抬高的头寸借走约 1.16 亿美元（SEC 的数字）。随后又用 MNGO 投票，通过了一项让自己把其中一部分作为“赏金”留下的 DAO 提案；其刑事定罪于 2025 年 5 月 23 日被撤销，检方已上诉。**Tectonic**（Cronos，2026 年 8 月 30 日）：一个以 20% 抵押系数被接受的薄治理代币，在一笔交易里被循环 98 次、价值被推高约 195 倍，借走 1.204 亿美元；Cronos 验证者回滚了 10,961 个区块，追回 1.112 亿美元，另有 919 万美元逃脱。

### ③ 价格之外：投票、记账与舍入

协议信任的数字，不只有价格。

**投票。** Beanstalk 的治理（2022 年 4 月 17 日）在投票那一刻计算投票权，没有快照。攻击者从 Aave、Uniswap 和 SushiSwap 闪电借入约 10 亿美元，凑到三分之二的超级多数，对前一天提交的提案（BIP-18）调用 `emergencyCommit`。约 1.82 亿美元被掏空，攻击者获利约 7,600–8,000 万美元；另一项提案（BIP-19）向一个乌克兰捐款地址转了约 25 万美元。修复办法是快照：`ERC20Votes` 读取过去某个区块的投票权，事后借来的代币没有票（设计细节见 [[governance]]）。

**记账。** Euler（2023 年 3 月 13 日，约 1.97 亿美元）有一个 `donateToReserves` 函数，不检查捐赠者的健康状况。攻击者借助闪电借入的资金，先建立一个大额杠杆头寸，再把抵押品“捐”掉，让头寸严重资不抵债，然后用第二个账户以大于损失的折扣清算它。攻击者在 2023 年 4 月 3 日前归还了约 2.4 亿美元的资产。这里被信任的数字，是一个账户对自身偿付能力的判断。

**舍入。** 每一次整数除法都会舍入。在一个 \(b\) 个最小单位的余额上，舍入一个单位造成的价值变化至多是

$$
\varepsilon \le \frac{1}{b}, \qquad \text{连续 } n \text{ 次同向舍入后：} (1 - \varepsilon)^n
$$

其中 \(\varepsilon\) 是每次操作的相对误差，\(n\) 是朝同一方向舍入的操作次数。\(b = 10^{18}\) 时误差看不见。但攻击者如果先把池子抽干到只剩约 100 个单位，每一步就可能错 1%，50 步叠加起来是 \(0.99^{50} = 0.605\)：价格偏离约 40%（示意数字）。这正是 **Balancer v2** 漏洞的形状（2025 年 11 月 3 日，六条链合计约 1.16–1.28 亿美元）：精确输出兑换在 `_upscaleArray` 里向下舍入，一次 `batchSwap` 里串起许多步，把 Composable Stable Pools 的池代币价格压了下去；事后有数千万美元被追回或冻结。代码模式见 [[vulnerabilities]]；这里的教训是：**舍入永远要偏向协议一方**，极小的余额本身就是攻击面。

每个案例都在重复同一个模式：一个协议信任的数字（价格、票数、账户健康、舍入方向），能在一笔交易之内被推动。

### ④ 连锁清算：卖出引发更多卖出

清算保护出借人——直到清算本身推动了价格。这个循环很简单：价格下跌，一些头寸的健康因子跌破 1，清算人没收抵押品并卖出，卖压把价格推得更低，更多头寸跌破 1。如果抵押品被卖进一个储备里有 \(x\) 单位抵押品的恒定乘积市场，卖出 \(\Delta x\) 会让价格变为

$$
\frac{P'}{P} = \left(\frac{x}{x + \Delta x}\right)^2
$$

其中 \(P\)、\(P'\) 是卖出前后的价格（忽略手续费）。往一个有 10,000 ETH 的池子里卖 500 ETH，得到 \((10{,}000/10{,}500)^2 = 0.907\)：**一波强制卖出就让价格跌掉 9.3%**。如果还有 500 ETH 抵押品的清算价落在这 9.3% 之内，第二波随之而来。只有当下一段头寸相对市场深度足够稀薄时，连锁反应才会停下。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="连锁清算的循环">
<defs><marker id="defi-attacks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="14" width="180" height="44" rx="10" class="fx-bad"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">价格下跌</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">冲击，或上一波清算</text>
<rect x="470" y="102" width="190" height="44" rx="10" class="fx-box"/><text x="565" y="121" text-anchor="middle" class="fx-t-b">更多贷款 HF &lt; 1</text><text x="565" y="137" text-anchor="middle" class="fx-t-sm">抵押品 × LT &lt; 债务</text>
<rect x="250" y="190" width="180" height="44" rx="10" class="fx-box"/><text x="340" y="209" text-anchor="middle" class="fx-t-b">清算人卖出</text><text x="340" y="225" text-anchor="middle" class="fx-t-sm">没收的抵押品，卖得很急</text>
<rect x="20" y="102" width="190" height="44" rx="10" class="fx-box2"/><text x="115" y="121" text-anchor="middle" class="fx-t-b">薄市场承接卖压</text><text x="115" y="137" text-anchor="middle" class="fx-t-sm">P′/P = (x / (x + Δx))²</text>
<line x1="430" y1="44" x2="520" y2="100" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="520" y1="146" x2="432" y2="200" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="250" y1="210" x2="160" y2="148" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<line x1="160" y1="102" x2="248" y2="46" class="fx-line-bad" marker-end="url(#defi-attacks-ah2)"/>
<text x="340" y="112" text-anchor="middle" class="fx-t-hl">当下一段贷款相对深度</text><text x="340" y="130" text-anchor="middle" class="fx-t-hl">足够稀薄时才停下</text>
</svg>
<figcaption>图 2 · 连锁清算的循环。每转一圈，就有抵押品被卖进市场，而市场深度决定每笔卖出把价格推多远。深市场会阻尼这个循环；薄市场加上拥挤的杠杆，会让它失控。</figcaption>
</figure>

有记录以来最大的一次连锁清算发生在 **2025 年 10 月 10–11 日**：各交易场所合计超过 190 亿美元的头寸被清算，Hyperliquid 第一次动用了全仓自动减仓（ADL，见 [[perps]]）。同一个夜晚也显示了恐慌中的局部价格能错得多离谱：在币安自己的 USDE/USDT 市场上，USDe 于世界协调时 21:54 成交在 0.65 美元（wBETH/ETH 同时成交在 0.2012），而 USDe 的全市场综合价格只跌到约 0.972 美元。任何只按那一个场所给抵押品估值的系统，都会清算掉那些在别处完全健康的账户。

连锁清算甚至可以在市场根本没动的时候开始。**2026 年 3 月 10 日**，Aave 的 CAPO 预言机（它限制资产兑换率的增长速度）出现配置错配，把 wstETH 的价格报得比市场低 2.85%。34 个健康账户被清算，涉及 2,778 万美元的头寸；Aave 的 DAO 退还了 512.19 ETH。

> [!REMI] 连锁清算中的金库贷款
> 来自 [[lending]] 的 Harbor 金库头寸：10 ETH，示意价格 2,700 美元，清算阈值 82.5%，借了 15,000 USDC，健康因子 1.485，清算价 \(\$1{,}818.18\)（下跌 32.7%）。单独下跌 20% 时，它是 \(10 \times 2{,}160 \times 0.825 / 15{,}000 = 1.188\)——很宽裕。但如果别处的清算再把 ETH 往下推 15%，到 \(\$1{,}836\)，健康因子就是 \(1.01\)：离清算只差一根大阴线。**给头寸定规模，要按连锁反应来算，而不是按第一次冲击。**

亲手跑一次连锁清算。头寸和市场是模拟的，但价格规则就是上面的公式：

::demo[defi-attacks-cascade]

### ⑤ 风险传染：脱锚、策展人与借来的信任

可组合性意味着，一个协议继承了它所接受的每一种资产的风险。一环断裂，损害就沿着链条传播。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="三条传染链：USDC 到 DAI；跨链桥验证方到 rsETH 到 Aave；链下基金到 xUSD 到策展金库">
<defs><marker id="defi-attacks-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="33" text-anchor="middle" class="fx-t-b">33 亿美元困在 SVB</text><text x="110" y="49" text-anchor="middle" class="fx-t-sm">2023 年 3 月</text>
<rect x="240" y="14" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">USDC 最低 $0.8767</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">储备受到质疑</text>
<rect x="470" y="14" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="33" text-anchor="middle" class="fx-t-b">DAI 最低 $0.8859</text><text x="570" y="49" text-anchor="middle" class="fx-t-sm">大部分由 USDC 支撑</text>
<rect x="10" y="82" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="101" text-anchor="middle" class="fx-t-b">单一跨链桥验证方</text><text x="110" y="117" text-anchor="middle" class="fx-t-sm">伪造消息，2026 年 4 月</text>
<rect x="240" y="82" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="101" text-anchor="middle" class="fx-t-b">116,500 rsETH 被放出</text><text x="340" y="117" text-anchor="middle" class="fx-t-sm">不再有足额支撑</text>
<rect x="470" y="82" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="101" text-anchor="middle" class="fx-t-b">Aave：1.23–2.3 亿美元</text><text x="570" y="117" text-anchor="middle" class="fx-t-sm">rsETH 被用作抵押品</text>
<rect x="10" y="150" width="200" height="44" rx="8" class="fx-bad"/><text x="110" y="169" text-anchor="middle" class="fx-t-b">链下基金亏损</text><text x="110" y="185" text-anchor="middle" class="fx-t-sm">报告 9,300 万美元，2025 年 11 月</text>
<rect x="240" y="150" width="200" height="44" rx="8" class="fx-box"/><text x="340" y="169" text-anchor="middle" class="fx-t-b">xUSD $1.26 → $0.044</text><text x="340" y="185" text-anchor="middle" class="fx-t-sm">一种生息币</text>
<rect x="470" y="150" width="200" height="44" rx="8" class="fx-box"/><text x="570" y="169" text-anchor="middle" class="fx-t-b">策展借贷金库</text><text x="570" y="185" text-anchor="middle" class="fx-t-sm">以 xUSD 为底的循环贷</text>
<line x1="210" y1="36" x2="237" y2="36" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="36" x2="467" y2="36" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
<line x1="210" y1="104" x2="237" y2="104" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="104" x2="467" y2="104" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
<line x1="210" y1="172" x2="237" y2="172" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/><line x1="440" y1="172" x2="467" y2="172" class="fx-line-bad" marker-end="url(#defi-attacks-ah3)"/>
</svg>
<figcaption>图 3 · 三条传染链。每一条里，链条末端那个协议自己的代码都没出错；它只是接受了一种资产，而这种资产的支撑在别处失效了。</figcaption>
</figure>

- **USDC 与 SVB，2023 年 3 月。** Circle 披露，它约 400 亿美元储备中有 33 亿美元存在倒闭的硅谷银行。USDC 最低成交在 0.8767 美元；DAI 因为大部分通过其锚定模块由 USDC 支撑，最低到 0.8859 美元（3 月 11 日世界协调时约 08:00）。存款获得担保后，两者在 3 月 13 日前回到 1 美元附近。
- **策展人与金库，2025–26 年。** 由第三方**策展人**（curator）决定配置的借贷金库，把存款投进了以生息币为底的杠杆循环。Stream Finance 报告亏损 9,300 万美元（2025 年 11 月）后，其 xUSD 两天内从 1.26 美元跌到 0.24 美元，到 12 月跌到 0.044 美元；Morpho 论坛上的一篇帖子估计各协议合计有 2.85–7 亿美元面临风险。两天后，Elixir 的 deUSD 从 0.997 美元崩到 0.012 美元。2026 年 3 月，一把泄露的基础设施密钥让攻击者铸出没有支撑的 Resolv USR（约 2,450 万美元被拿走，USR 跌到约 0.27 美元），据报道有 15 个 Morpho 金库受到影响。
- **跨链来的抵押品，2026 年 4 月。** 一条单一验证方的跨链路由上，一条伪造消息放出了 116,500 rsETH；其中 89,567 个被存进 Aave v3，借出 WETH 和 wstETH。Aave 冻结了 rsETH 市场，面临约 1.23–2.3 亿美元的潜在坏账，具体取决于损失如何分摊。（单一验证方的缺陷见 [[bridges]]。）

一个金库或出借方对这类链条的风险敞口，是一个加权和：

$$
L = \sum_i w_i\,(1 - \rho_i)
$$

其中 \(w_i\) 是资产中投向敞口 \(i\) 的比例，\(\rho_i\) 是最终能追回的比例。一个把 20% 投进“以最终跌到 0.09 美元的币为底”的循环贷的金库，损失约 \(0.2 \times (1 - 0.09) = 18.2\%\)（示意数字）。**如果十个金库持有的是同一种抵押品，“分散在十个金库里”就没什么意义。**

### ⑥ 防御与现状（2026 年）

| 攻击 | 防御 | 代价 |
|---|---|---|
| 现货价格操纵 | TWAP、多来源中位数、限制兑换率增长速度 | 对真实行情反应更慢 |
| 薄抵押品 | 低 LTV、供应与借款上限、隔离市场 | 资本效率降低 |
| 闪电贷投票 | 投票权快照、时间锁 | 治理更慢 |
| 舍入与记账 | 舍入偏向协议、每条路径都做健康检查、不变量与模糊测试（[[testing]]） | 工程投入 |
| 连锁清算 | 保守的阈值、部分清算、按市场深度设定清算奖励、永续合约的自动减仓 | 贷款更少，杠杆更低 |
| 风险传染 | 敞口上限、策展人限额、弄清每种抵押品背后是什么 | 收益更低 |

协议还保留紧急刹车：暂停守护者、铸造与跨链的速率限制，以及——作为最后手段——应用层之下的干预。Tectonic 事件后 Cronos 验证者回滚了 10,961 个区块（2026 年），Cetus 被攻击后 Sui 验证者冻结了约 1.62 亿美元（2025 年），rsETH 被盗后 Arbitrum 安全委员会冻结了 30,766 ETH（2026 年）。它们追回了钱，也清楚地显示了谁能推翻“代码即法律”；这两点都成立。

> [!FACT] 问题有多大？（截至 2026 年 9 月）
> Chainalysis 统计 2024 年被盗 22 亿美元（303 起；私钥泄露占价值的 43.8%），2025 年超过 34 亿美元，其中 Bybit 约占 44%，朝鲜相关团伙 20.2 亿美元；它形容 DeFi 被黑损失相对于锁仓价值“受到压制”。DefiLlama 的黑客数据库自有记录以来共列出约 211 亿美元、1,288 起事件（截至 2026 年 9 月 24 日）。如今最大的损失来自私钥和基础设施被攻破（[[hack-casebook]]）；这一课里的经济类攻击仍在以 1,000 万到 3 亿美元的规模反复出现——Balancer 的 1.16–1.28 亿美元，Tectonic 的 1.204 亿美元。

## @analogy
想象一家当铺，它给金戒指估价的办法，是打电话问隔壁珠宝店五分钟前一只戒指卖了多少钱。马洛里向朋友借了十分钟的现金，在隔壁用四倍价钱买下一只戒指，然后抱着一盒戒指走进当铺。当铺打电话给隔壁——“是平时的四倍！”——于是按这个虚高价值的一半借钱给马洛里。马洛里把那只贵戒指卖回隔壁，还了朋友的钱，把一盒戒指留在当铺。当铺现在手里的这盒东西，只值它所借出金额的一半。

连锁清算像一座有人闻到烟味的拥挤剧院：每个往外跑的人都让出口对下一个人更窄，出口越窄，惊慌的人越多。风险传染，则是这座剧院发现自己所有的安全出口都通向隔壁那栋楼。

类比失效的地方：在链上，整套把戏发生在一笔不可分割的交易里——没有那十分钟让珠宝店察觉异样；而只要任何一步失败，所有步骤都会撤销，所以马洛里尝试一下几乎没有风险。另外，当铺没法临时再打电话问第二家珠宝店，除非有人事先把这通电话写进了它的代码。

## @misconceptions
- **“闪电贷就是漏洞。”** —— 闪电贷只是去掉了对资本的需求。真正的漏洞是信任一个能在一笔交易内被推动的数字；换成一个足够有钱的人，不用闪电贷也能做同样的攻击。
- **“TWAP 让预言机无法被操纵。”** —— 它让同一笔交易内的操纵失效，让跨区块的操纵变得昂贵。一个有真实资本、有耐心的攻击者，仍然能推动薄市场的平均价；TWAP 还会滞后于真实的暴跌。
- **“每次攻击都破坏了代码。”** —— 多数经济类攻击恰恰是按代码写好的样子使用它。这算不算盗窃存在争议：Mango 的攻击者被定罪，又在 2025 年被撤销定罪。
- **“清算越多，借贷越安全。”** —— 往薄市场里强制卖出会加深跌幅，还会把一分钟前还健康的头寸也清算掉。清算设计必须和市场深度相匹配。
- **“只要我协议的代码完美，我就安全。”** —— 可组合性会把风险输入进来：Aave 的 rsETH 敞口来自别处的跨链桥故障，DAI 在 2023 年的下跌来自一家银行的倒闭。
- **“区块链从不回滚，所以损失是终局的。”** —— 2025–26 年发生过回滚和冻结（Cronos、Sui 验证者、Arbitrum 安全委员会）。它们罕见、有争议，也暴露了谁握有推翻权。

## @takeaways
- 闪电贷让任何人在一笔原子交易内拥有无限资本；剩下唯一的门槛，是攻击划不划算。
- 当 \(\mathrm{LTV} \cdot C \cdot P_0 \cdot m\) 超过被丢下的抵押品加上往返损失和手续费时，价格操纵就有利可图；薄池子让 \(m\) 变得便宜。
- TWAP、中位数和风险限额各自攻击这个不等式的一边；对只有一个薄市场的资产，真正有用的只有低 LTV 和上限。
- 票数、账户健康和舍入也都是被信任的数字；快照、每条路径上的健康检查、偏向协议的舍入，能关上这些门。
- 连锁清算和风险传染把一次失败变成许多次；按连锁反应给头寸定规模，并弄清你接受的每种抵押品背后是什么。

## @quiz
1. 闪电贷改变了价格操纵攻击的什么？
   - [ ] 它制造了漏洞，没有它池子就推不动
   - [x] 它去掉了攻击者对自有资本的需求；如果借款在同一笔交易内没还上，一切都会回滚
   - [ ] 攻击失败时，攻击者可以留下借来的钱
   - [ ] 它让预言机去读另一个池子
   > 借款在一笔原子交易内借入又归还。它把“需要 10 万美元”变成了“需要一点 Gas 钱”，但根本缺陷是市场信任了一个能被推动的价格。
2. 一个市场按池子的现货价格、以抵押品价值的 50% 放贷。马洛里能以 176 美元的往返成本把价格推到 2 倍。为什么攻击仍然不划算？
   - [ ] 因为一个区块内不可能把价格翻倍
   - [ ] 因为闪电贷手续费总是大于收益
   - [x] 因为在 2 倍时，借款正好等于抵押品的真实价值，不计成本收益为零，计入成本就是负的
   - [ ] 因为市场会识别出闪电贷
   > \(\mathrm{LTV} \cdot m = 0.5 \times 2 = 1\)：马洛里借到的恰好等于丢下的 HBR 的价值。引擎给出 \(-\$196.71\)。攻击需要 \(m > 1/\mathrm{LTV}\)，还要有足够余量覆盖成本。
3. 为什么同一笔交易内的闪电贷拉盘，推不动 Uniswap 式的 TWAP 预言机？
   - [ ] 因为 TWAP 预言机会忽略超过某个规模的交易
   - [ ] 因为闪电借来的代币会被标记并排除
   - [ ] 因为 TWAP 底层用的是 Chainlink 数据
   - [x] 因为预言机记录的是每个区块第一笔交易之前的价格并跨区块求平均，而闪电贷不可能跨区块保持
   > 被拉高的价格只存在于攻击者的那笔交易内部，从来进不了累加器。要推动平均价，就得用真实资本把价格维持很多个区块，同时承受套利者的反向交易。
4. 清算人往一个有 10,000 ETH 的恒定乘积池里卖出 500 ETH。这一波大约让价格变动多少？
   - [ ] 约 5%
   - [x] 约 9%
   - [ ] 约 25%
   - [ ] 不会变动，因为清算不是交易
   > \((10{,}000 / 10{,}500)^2 = 0.907\)，下跌 9.3%。如果还有更多头寸的清算价落在这个区间里，下一波就会接踵而来——这就是连锁清算。
5. 什么样的设计改动能阻止 Beanstalk 式的闪电贷治理攻击？
   - [x] 从投票之前的快照读取投票权，这样事后借来的代币没有票
   - [ ] 把法定人数提高到三分之二
   - [ ] 禁止治理代币的池子提供闪电贷
   - [ ] 只允许团队提交提案
   > Beanstalk 在当下这一刻计票，所以借来的代币也能投票。有了检查点（`ERC20Votes`），投票权按过去某个区块读取；时间锁再给人们留出反应的时间。超级多数门槛，恰恰是攻击者凑到的那个门槛。
6. 2026 年 4 月，Aave 自己的合约按设计正常运行，却因 rsETH 面临最多 1.23–2.3 亿美元的潜在坏账。教训是什么？
   - [ ] 借贷协议永远不应接受任何代币作为抵押品
   - [ ] 只要代币经过审计，跨链桥就总是安全的
   - [x] 可组合性会输入风险：接受一种抵押品，就是信任它背后的一切，包括某个跨链桥的验证方集合
   - [ ] 只有预言机被操纵时才会出现坏账
   > 那些 rsETH 是由单一验证方跨链路由上的伪造消息放出来的，随后被存作抵押品。敞口上限、弄清每种资产背后的支撑，才是防御。

## @further
- [Qin 等，《Attacking the DeFi Ecosystem with Flash Loans for Fun and Profit》（arXiv 2003.03810）](https://arxiv.org/abs/2003.03810) —— 剖析 bZx 攻击，并给出闪电贷利润的优化方法。
- [EIP-3156：闪电贷](https://eips.ethereum.org/EIPS/eip-3156) —— 出借方与借款方的标准接口。
- [SEC 起诉 Eisenberg（Mango Markets）新闻稿](https://www.sec.gov/newsroom/press-releases/2023-13) —— 监管机构对这次预言机操纵的描述。
- [OpenZeppelin：理解 Balancer v2 漏洞](https://www.openzeppelin.com/news/understanding-the-balancer-v2-exploit) —— 舍入方向与批量兑换，一步一步拆解。
- [Euler：2.4 亿美元追回的幕后](https://www.euler.finance/blog/war-peace-behind-the-scenes-of-eulers-240m-exploit-recovery) —— 一个缺失的健康检查如何被利用，资金又如何被归还。
- [rekt.news 排行榜](https://rekt.news/leaderboard/) —— 最大 DeFi 事件的事后分析，包括 2026 年的案例。
- [Chainalysis：加密货币黑客与被盗资金（2025 年报告）](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) —— 年度总额，以及私钥泄露与 DeFi 攻击的占比。

## @next
这一课里的每一次攻击，推动的都是一个完全活在链上的价格。如果代币背后的东西活在链下呢——托管账户里的一张国库券、过户代理名册上的一股股票——而“预言机”是基金管理人每天公布的一次净值？[[rwa]] 会看看代币化的真实世界资产，以及 Harbor 的金库为什么可能把闲置的 USDC 放进其中一种。
