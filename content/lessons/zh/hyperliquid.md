---
id: hyperliquid
prereqs: perps, value-accrual, oracles, tron
demo: hyperliquid
---

# Hyperliquid：一条链就是一个交易所

## @hook
普通交易所用一台私有的撮合引擎，要你相信它的账本。Hyperliquid 把撮合引擎放进了共识：每一张订单、每一次撤单、每一笔清算和资金费，都是它自己那条一层链上的状态转换。这换来了什么？在几次暴跌里付出了什么代价？说到底，又是谁在运行这条链？

## @bridge
[[perps]] 讲了永续合约——资金费、杠杆、清算；[[value-accrual]] 讲了回购是手续费流向代币持有人的一种方式；[[tron]] 则展示了一条被单一应用塑造的链。Hyperliquid 走得最远：这条链本来就是*为*一个应用而造的——一家永续合约交易所——后来才向其他开发者开放。这一课落在第 ④ 个观念：激励——手续费流向一个做市金库和回购，开发者要质押才能上新市场；同时依靠第 ② 个观念：验证——每一笔成交都在链上、可以核查，但为这些成交签名定稿的质押，约一半属于同一个基金会。

## @intuition
萨姆想用杠杆做多 1 ETH，就像 [[perps]] 里那张仓位。在中心化交易所，萨姆的订单落进一家公司的数据库；公司负责撮合、保管抵押品，愿意公布什么就公布什么。在 Hyperliquid 上，萨姆用钱包私钥签下这张订单。验证者把签好的订单放进下一个区块。*执行这个区块，就是撮合这张订单*：每个节点都运行同一套撮合规则，更新同样的仓位和保证金，最后得到同样的状态。交易所的账本，**就是**链的状态。

这改变了三件事。第一，**透明**：每一张订单、每一笔清算、每一次资金费支付都是公开的，并由每个节点重新计算，交易所没法悄悄把你的抵押品借出去。第二，**排序规则变成了协议规则**：谁先成交，由人人都能读的代码决定，而不是由某家公司的机房决定。第三，**手续费有了明确的去处**：它们流向一个社区金库（HLP）、流向部署市场的开发者，以及一个买入 HYPE 代币并将其销毁的援助基金（Assistance Fund）。

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="Hyperliquid 架构：HyperBFT 验证者、HyperCore 与 HyperEVM 共享同一份状态">
<defs><marker id="hyperliquid-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="140" height="44" rx="8" class="fx-hl"/><text x="80" y="33" text-anchor="middle" class="fx-t-b">萨姆的钱包</text><text x="80" y="49" text-anchor="middle" class="fx-t-sm">签一张订单</text>
<rect x="210" y="14" width="260" height="44" rx="8" class="fx-box2"/><text x="340" y="33" text-anchor="middle" class="fx-t-b">验证者 · HyperBFT</text><text x="340" y="49" text-anchor="middle" class="fx-t-sm">27 个活跃 · 一个块即终局</text>
<line x1="150" y1="36" x2="207" y2="36" class="fx-line" marker-end="url(#hyperliquid-ah)"/>
<line x1="340" y1="58" x2="340" y2="84" class="fx-line" marker-end="url(#hyperliquid-ah)"/>
<rect x="30" y="88" width="620" height="120" rx="12" fill="none" class="fx-line-muted fx-dash"/><text x="42" y="104" class="fx-t-sm">一条 L1，一份状态</text>
<rect x="60" y="112" width="250" height="84" rx="8" class="fx-hl"/><text x="185" y="132" text-anchor="middle" class="fx-t-b">HyperCore</text><text x="185" y="150" text-anchor="middle" class="fx-t-sm">永续与现货订单簿</text><text x="185" y="166" text-anchor="middle" class="fx-t-sm">保证金 · 清算 · 资金费</text><text x="185" y="182" text-anchor="middle" class="fx-t-sm">预言机 · 金库（HLP）</text>
<rect x="370" y="112" width="250" height="84" rx="8" class="fx-blue"/><text x="495" y="132" text-anchor="middle" class="fx-t-b">HyperEVM</text><text x="495" y="150" text-anchor="middle" class="fx-t-sm">Solidity，用 HYPE 付 Gas</text><text x="495" y="166" text-anchor="middle" class="fx-t-sm">快块：1 秒 · 3M Gas</text><text x="495" y="182" text-anchor="middle" class="fx-t-sm">大块：1 分钟 · 30M Gas</text>
<line x1="370" y1="140" x2="313" y2="140" class="fx-line-hl" marker-end="url(#hyperliquid-ah)"/><text x="340" y="134" text-anchor="middle" class="fx-t-sm">写</text>
<line x1="310" y1="172" x2="367" y2="172" class="fx-line" marker-end="url(#hyperliquid-ah)"/><text x="340" y="166" text-anchor="middle" class="fx-t-sm">读</text>
<text x="30" y="230" class="fx-t-sm">写：CoreWriter 合约 0x3333…3333 把订单送进 HyperCore，故意延迟几秒</text>
<text x="30" y="248" class="fx-t-sm">读：预编译合约（从 0x…0800 起）把 HyperCore 的实时状态返回给 EVM 合约</text>
</svg>
<figcaption>图 1 · 一条链，两台引擎。HyperCore 就是交易所，写在节点软件里而不是合约里；HyperEVM 在同一份状态上运行普通的 Solidity。合约可以直接读订单簿、也可以往里下单——但有意延迟，免得有人借 EVM 插队。</figcaption>
</figure>

> [!REMI] Harbor 能不能用上一条交易所链？
> 在 [[perps]] 里，DAO 考虑过用永续空单对冲手里的 10 ETH，最后搁置了：在另一个场所做对冲，等于两个仓位、两个清算价。现在雷米问的是另一个问题：*Harbor 自己*能不能用 Hyperliquid——让 HBR 上现货交易、开一个 HBR 永续合约，或者把船只交易市场建在 HyperEVM 上、紧挨着一本真正的订单簿？每条路要花多少钱？Harbor 又要信任谁？

> [!THINK] 一个做市商在 2,700.50 美元挂着 ETH 的卖单。突发新闻，ETH 现在值 2,720 美元。同一瞬间，做市商发出撤单，一个快手交易者发出买单。在一条按到达顺序处理交易的链上，谁会赢？什么规则能保护做市商？
> 先猜，再点开答案。
> ---
> 谁先到谁赢。如果交易者的买单先到，它就吃掉 2,700.50 的旧报价，每个 ETH 从做市商那里赚走约 19.50 美元。预料到会被这样“狙击”的做市商，只好把买卖价差报得更宽，最终所有交易者都为此买单。Hyperliquid 的规则是：在每个区块内，**先处理所有撤单，再处理任何新订单**。这样，做市商的撤单总能赢过同一区块里吃单方的订单。课末的演示里可以重演这场赛跑。

这一课拆成七块：

- ① 一条链，两台引擎：HyperBFT、HyperCore、HyperEVM
- ② 放在共识里的订单簿
- ③ 资金费，每小时一次
- ④ 兜底者：HLP、清算与自动减仓
- ⑤ HYPE：供应、手续费与回购
- ⑥ 开发者与美元：HIP、USDC 与 USDH
- ⑦ 验证者、批评与竞争

## @mechanics

### ① 一条链，两台引擎：HyperBFT、HyperCore、HyperEVM

**共识。** Hyperliquid 的 L1 由 **HyperBFT** 保护，这是一种“受 HotStuff 启发”的拜占庭容错协议（你在 [[l1-design-space]] 里见过这一族）。持有超过三分之二质押的验证者签了名，区块就终局：一个块即终局，不用等重组。文档宣称每秒约 **20 万张订单**，对托管在机房旁边的客户端，中位延迟 0.2 秒（99 分位 0.9 秒）。

**HyperCore** 就是交易所：永续和现货的订单簿、保证金、清算、价格预言机、资金费和金库。这些都不是智能合约，而是节点软件的一部分——所以撮合一张订单不运行任何 EVM 代码，也不可能被某个合约重入。

**HyperEVM** 自 **2025 年 2 月 18 日**上线（链 ID 999），运行普通的 Solidity，而且它“不是一条独立的链”：它和 L1 共享状态与验证者。它有两种区块——**每秒一个的快块，3M Gas**；**每分钟一个的大块，30M Gas**——小交易很快确认，重交易（比如部署合约）也放得下。Gas 用 HYPE 支付，EIP-1559 的基础费*和*优先费都会被烧掉（[[gas-eip1559]]）。

把 EVM 的容量加起来，会发现一件意外的事：

$$
\begin{aligned}
\text{HyperEVM：}\quad & \frac{3\text{M Gas}}{1\ \text{秒}} + \frac{30\text{M Gas}}{60\ \text{秒}} = 3.5\text{M Gas/秒} \\[6pt]
\text{以太坊 L1：}\quad & \frac{60\text{M Gas}}{12\ \text{秒}} = 5\text{M Gas/秒}
\end{aligned}
$$

其中第一行是 HyperEVM 两种区块合计的每秒 Gas，第二行是以太坊主网每 12 秒一个插槽、6,000 万的 Gas 上限。HyperEVM 的原始 Gas 吞吐量比以太坊 L1 还*低*。速度在 HyperCore 里——订单是原生操作，不是 EVM 代码。

**两台引擎怎样连通。** 合约通过从地址 `0x…0800` 开始的**读取预编译合约**，读取 HyperCore 的实时状态（价格、仓位、余额）。要采取行动，合约调用地址为 `0x3333…3333` 的 **CoreWriter** 合约（一次基本调用约 47k Gas），由它把订单或转账转交给 HyperCore——而且**故意延迟几秒**，免得合约看到 Core 里的订单后抢在它前面。

### ② 放在共识里的订单簿

订单按**价格-时间优先**撮合：价格最好的先成交；价格相同的，先到的先成交（[[amm]] 里对比过订单簿和资金池）。不同寻常的是*区块内部*的顺序：先处理非订单类动作（比如转账、调整杠杆），再处理**所有撤单**，最后处理所有新订单（GTC——一直有效直到撤销；IOC——立即成交否则取消）。文档直说了原因：保护挂单方不被快手吃单方狙击。看到新闻的做市商，总能让撤单赶在同一区块里任何吃单方的订单之前，于是做市商敢把价差报得更窄。

对比以太坊上的 [[mev]]：区块构建者可以按对自己最有利的方式排序交易。在这里，排序规则是状态转换函数的一部分；哪个验证者违反它，产出的区块就会被其他人拒绝。

**预言机。** 资金费和保证金都需要一个外部价格。每 **3 秒**，每个验证者为每种资产报一次现货价：Binance（权重 3）、OKX（2）、Bybit（2），以及 Kraken、KuCoin、Gate、MEXC 和 Hyperliquid 自己的现货市场（各 1）的加权中位数。最终的预言机价格，是各验证者报价的**按质押加权的中位数**。加权中位数，就是把价格从低到高排好后，累计权重第一次达到总权重一半的那个价格：

$$
p^{*} = \min\Big\{ p_{(j)} : \sum_{i \le j} w_{(i)} \ge \tfrac{1}{2} \sum_i w_i \Big\}
$$

其中 \(p_{(j)}\) 是从低到高排序后的各交易所价格，\(w_{(i)}\) 是对应权重（总权重 12）。设 ETH 在 Hyperliquid 现货是 2,698.0，KuCoin 2,699.5，Bybit 2,699.8，Binance 2,700.0，Gate 2,700.2，OKX 2,700.4，Kraken 2,701.0，MEXC 2,702.0：累计权重依次为 1、2、4、7——在 Binance 处越过 6，所以 \(p^{*} = 2{,}700.0\)。单把 MEXC 推到 2,800，中位数纹丝不动。要推动它，攻击者必须操纵合计至少一半权重的交易所——现实中就是 Binance、OKX 和 Bybit 三家一起。这正是 [[oracles]] 里关于中位数的论证，用在了交易所价格上：一个坏数据源推不动答案。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="同一个区块按到达顺序与按 Hyperliquid 顺序处理">
<rect x="10" y="10" width="320" height="210" rx="10" class="fx-area-bad"/><rect x="350" y="10" width="320" height="210" rx="10" class="fx-area-ok"/>
<text x="170" y="34" text-anchor="middle" class="fx-t-b">按到达顺序</text><text x="510" y="34" text-anchor="middle" class="fx-t-b">Hyperliquid：先撤单</text>
<rect x="24" y="48" width="292" height="30" rx="6" class="fx-bad"/><text x="34" y="68" class="fx-t">1 · 马洛里：市价买 12 ETH</text>
<rect x="24" y="84" width="292" height="30" rx="6" class="fx-box"/><text x="34" y="104" class="fx-t">2 · 做市商：撤掉 2,700.5–2,702 的卖单</text>
<rect x="24" y="120" width="292" height="30" rx="6" class="fx-box"/><text x="34" y="140" class="fx-t">3 · 做市商：从 2,720.5 起挂新卖单</text>
<rect x="364" y="48" width="292" height="30" rx="6" class="fx-ok"/><text x="374" y="68" class="fx-t">1 · 做市商：撤掉 2,700.5–2,702 的卖单</text>
<rect x="364" y="84" width="292" height="30" rx="6" class="fx-box"/><text x="374" y="104" class="fx-t">2 · 马洛里：市价买 12 ETH</text>
<rect x="364" y="120" width="292" height="30" rx="6" class="fx-box"/><text x="374" y="140" class="fx-t">3 · 做市商：从 2,720.5 起挂新卖单</text>
<text x="170" y="180" text-anchor="middle" class="fx-t-bad">马洛里以约 2,701.2 买到 12 ETH</text><text x="170" y="198" text-anchor="middle" class="fx-t-bad">相对预言机 2,720 约 +225 美元</text>
<text x="510" y="180" text-anchor="middle" class="fx-t-ok">旧报价已撤光：IOC 订单</text><text x="510" y="198" text-anchor="middle" class="fx-t-ok">一单也没成交，随即取消</text>
</svg>
<figcaption>图 2 · 同一个区块，两种顺序。按到达顺序，快手吃单方狙击了做市商的旧报价；按 Hyperliquid 的规则，做市商的撤单先生效。数字来自课末主演示里的玩具订单簿（做市商挂着 3、5、8 ETH 三档卖单，预言机从 2,700 跳到 2,720）。</figcaption>
</figure>

### ③ 资金费，每小时一次

永续合约没有到期日，要靠资金费把它的价格拴在预言机上；公式在 [[perps]] 里推导过。交易所链特有的是输入从哪里来：溢价直接从 HyperCore 的链上订单簿读出。协议每 5 秒采样一次订单簿的*冲击价格*——按标准规模下一张市价单、在两边各自的平均成交价——得到一个**溢价**样本：

$$
P_{\text{样本}} = \frac{\max(b_{\text{冲击}} - o,\ 0) - \max(o - a_{\text{冲击}},\ 0)}{o}
$$

其中 \(b_{\text{冲击}}\) 是冲击买价，\(a_{\text{冲击}}\) 是冲击卖价，\(o\) 是预言机价格。这些样本平均成这一小时的溢价 \(P\)，每 8 小时的资金费率是

$$
F = P + \operatorname{clamp}\big(I - P,\ -0.05\%,\ +0.05\%\big), \qquad I = 0.01\%
$$

其中 \(I\) 是每 8 小时固定的利率部分，\(\operatorname{clamp}(x, lo, hi)\) 把 \(x\) 限制在这个区间里。资金费**每小时按 \(F/8\) 支付**，每小时费率上限为 **4%**。\(F\) 为正时，多头付给空头。钳位带来两种状态：只要 \(P\) 在 −0.04% 到 +0.06% 之间，\(F\) 就恰好等于 0.01%；越出这条带，溢价就“穿透”过去，只向利率方向拉回 0.05%。

> [!EXAMPLE] 萨姆那张 1 ETH 多单，由订单簿喂数
> 萨姆在 [[perps]] 里开的多单：1 ETH，名义价值 2,700 美元。
> - 订单簿平静，\(P = 0\)：\(F = 0 + \operatorname{clamp}(0.01\%) = 0.01\%\)/8 小时，即每小时 \(0.00125\%\)。萨姆每小时付 \(2{,}700 \times 0.0000125 = \$0.034\)，一年单利 \(0.00125\% \times 24 \times 365 = 10.95\%\)（复利 11.57%，即文档说的“约 11.6%”）。
> - 多头心急，把冲击买价推到 2,702.70，而预言机是 2,700：\(P = 2.7 / 2{,}700 = 0.1\%\)。于是 \(F = 0.1\% + \operatorname{clamp}(-0.09\%) = 0.1\% - 0.05\% = 0.05\%\)/8 小时，每小时 \(0.00625\%\)：萨姆每小时付 \(2{,}700 \times 0.0000625 = \$0.17\)，是原来的五倍，一年单利 54.75%。
> - 空头心急，\(P = -0.1\%\)：\(F = -0.05\%\)，萨姆的多单反过来每小时*收* 0.17 美元。
>
> 在课末的主演示里，一张挂在预言机上方的大买单会推高冲击买价，你可以看着 \(P\) 和 \(F\) 跟着变。

::demo[hyperliquid-funding]

### ④ 兜底者：HLP、清算与自动减仓

**杠杆档位**（2026 年 9 月）：BTC 最高 **40 倍**（名义价值 1.5 亿美元以内，之后 20 倍），ETH **25 倍**（超过 1 亿美元为 15 倍），SOL 和 XRP 20 倍，HYPE、LINK、NEAR、ZEC 等大市值山寨币 10 倍，TRX 和 BNB 10 倍但只到 300 万美元。**维持保证金是最高杠杆下初始保证金的一半**：ETH 初始 \(1/25 = 4\%\)，维持 2%；BTC 分别是 2.5% 和 1.25%。所以一张 40 倍的 BTC 多单，只要下跌约 1.3% 就会被清算。

[[perps]] 算过萨姆 10 倍多单的清算价（2,479.59 美元），也把清算阶梯的三级走了一遍：先在订单簿上用市价单平仓（超过 10 万美元的仓位每次平 20%），权益跌到维持保证金的三分之二以下时由 HLP 的清算金库接手，最后是自动减仓。这里我们只看那些因为“交易所就是一条链”才存在的东西：一个归存款人所有的金库，和一条公开可算的 ADL 队列。

**HLP，社区的做市商。** HLP（Hyperliquidity Provider）是一个协议金库：任何人都可以存入 USDC（存款锁定 4 天），金库在订单簿上报价，并接手从第一级漏下来的仓位。它的盈亏有三部分：

$$
\Pi_{\text{HLP}} = \underbrace{h \cdot V}_{\text{价差收入}} - \underbrace{A}_{\text{逆向选择}} + \underbrace{\textstyle\sum_j (c_j - \ell_j)}_{\text{接手的清算}}
$$

其中 \(h\) 是 HLP 作为挂单方每成交一美元赚到的半个价差，\(V\) 是它做市的成交量，\(A\) 是它输给消息更灵通的交易者的钱——对方赶在价格变动前吃掉它的报价（相当于 [[lp-economics]] 里 LVR 在订单簿上的版本），\(c_j\) 是被清算仓位 \(j\) 带过来的抵押品，\(\ell_j\) 是 HLP 平掉它时实现的亏损。第一项小而稳定；后两项偶尔很大。2026 年 9 月 27 日 DefiLlama 显示金库里只有约 1.8 亿美元——各来源给出的金库规模不一致，引用前要核实。

> [!EXAMPLE] 保险生意的账
> 一个玩具金库（示意数字，不是 HLP 的真实账目）：在每天 \(V = 5{,}000\) 万美元的成交量上赚 \(h = 0.02\%\) 的半价差，每天收入 \(0.0002 \times 50{,}000{,}000 = \$10{,}000\)。2025 年 11 月 13 日，约 300 万美元分散在 19 个钱包里，建起 2,000 万至 3,000 万美元的 POPCAT 多单，旁边还有一堵约 2,000 万美元的买单墙，随后把墙撤掉；HLP 留下了约 **490 万美元坏账**。这相当于 \(4{,}900{,}000 / 10{,}000 = 490\) 天的玩具金库价差收入，一天之内就没了。兜底金库做的是保险生意：很多笔小保费，偶尔一笔大赔付——而赔付恰恰出现在冷门市场被推动的时候。

**自动减仓。** 连金库都兜不住损失时，协议就平掉对手方的盈利仓位，按下面的键排序：

$$
\text{排序键} = \frac{\text{标记价}}{\text{开仓价}} \times \frac{\text{名义价值}}{\text{权益}}
$$

其中“标记价/开仓价”衡量一个（多头）赢家赚了多少，“名义价值/权益”衡量它的杠杆有多高；排序键最高的先被平掉，没有持仓的用户永远不分摊损失。在下面的玩具市场里，交易者 E 用 4,000 美元保证金在 0.50 美元买了 40,000 枚代币；标记价到 2.00 美元时，E 的名义价值是 80,000 美元、权益 64,000 美元，排序键为 \((2.00/0.50) \times (80{,}000/64{,}000) = 5.0\)，排在第一。因为排序是一个作用在公开仓位上的公开公式，每个交易者随时都能算出自己在队列里排第几：

::demo[hyperliquid-adl]

**兜底机制被检验过的地方。** [[perps]] 讲过 2025 年 10 月 10–11 日的故事：Hyperliquid 上超过 6,300 个钱包亏损，**全仓 ADL 第一次被触发**，数十亿美元的仓位被自动减仓，交易所最后没有留下坏账。更早的 JELLYJELLY 事件（2025 年 3 月）在这里有另一层意义。按多数报道的说法，一名交易者先把一笔大空单塞给清算金库，再轧空流动性很薄的现货价格；**验证者随后下架了这个市场，并按对 HLP 有利的价格结算**。各方报道的细节不一，这里只讲轮廓。*辩护：*公开的规则保护了存款人，没有留下坏账。*批评：*在一条交易所链上，为区块签名定稿的验证者，也能决定一个市场的命运；而 ADL 会在最糟糕的时刻平掉盈利仓位，对冲仓位也不例外。

### ⑤ HYPE：供应、手续费与回购

**创世。** HYPE 于 **2024 年 11 月 29 日 06:45 UTC** 创建，最大供应 **10 亿**，分给约 94,000 个创世地址——就是你在 [[airdrops]] 里见过的那次空投。流传最广的分配是：创世时社区 31%、未来排放约 38.9%、核心贡献者 23.8%、基金会 6%、资助 0.3%；创世余额与这些比例吻合，但没有找到官方的分配页面，所以这些比例只能算“据报道”，不算确认。2026 年 9 月 27 日，Hyperliquid API 显示总供应 9.989 亿、**流通 2.987 亿**、留作未来排放 4.112 亿；CoinGecko 显示的是流通 2.2245 亿、总量 9.553 亿。永远注明你用的是哪个来源。Hyperliquid Labs 称自己是自筹资金，**没有拿任何外部资本**。

**手续费。** 永续合约收 **吃单 0.045% / 挂单 0.015%**（14 天成交量超过 70 亿美元时降到 0.024% 和 0%）；现货 0.07% / 0.04%；质押 HYPE 可以减免 5–40% 的手续费。萨姆那张 1 ETH 的多单（名义价值 2,700 美元）作为吃单方开仓，要付 \(0.00045 \times 2{,}700 \approx \$1.22\)。文档写道，手续费“全部……归社区（HLP、援助基金和部署者）”。**援助基金**自动买入 HYPE，而“援助基金里的 HYPE 会被销毁”。CoinDesk 在 2026 年 6 月报道约 99% 的手续费用于回购——这个数字文档里没有写。DefiLlama 统计的手续费累计约 **15.9 亿美元**，截至 2026 年 9 月 27 日的 30 天约 **7,260 万美元**。

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Hyperliquid 的交易手续费流向哪里">
<defs><marker id="hyperliquid-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="84" width="180" height="52" rx="8" class="fx-hl"/><text x="100" y="106" text-anchor="middle" class="fx-t-b">交易者付的手续费</text><text x="100" y="124" text-anchor="middle" class="fx-t-sm">吃单 0.045% · 挂单 0.015%</text>
<rect x="240" y="14" width="190" height="48" rx="8" class="fx-box"/><text x="335" y="34" text-anchor="middle" class="fx-t-b">HLP 金库</text><text x="335" y="52" text-anchor="middle" class="fx-t-sm">做市 + 兜底</text>
<rect x="240" y="86" width="190" height="48" rx="8" class="fx-btc"/><text x="335" y="106" text-anchor="middle" class="fx-t-b">援助基金</text><text x="335" y="124" text-anchor="middle" class="fx-t-sm">在市场上买入 HYPE</text>
<rect x="240" y="158" width="190" height="48" rx="8" class="fx-box2"/><text x="335" y="178" text-anchor="middle" class="fx-t-b">部署者（HIP-3）</text><text x="335" y="196" text-anchor="middle" class="fx-t-sm">自己市场里的分成</text>
<line x1="190" y1="104" x2="237" y2="42" class="fx-line" marker-end="url(#hyperliquid-ah2)"/><line x1="190" y1="110" x2="237" y2="110" class="fx-line" marker-end="url(#hyperliquid-ah2)"/><line x1="190" y1="116" x2="237" y2="180" class="fx-line" marker-end="url(#hyperliquid-ah2)"/>
<rect x="490" y="86" width="170" height="48" rx="8" class="fx-bad"/><text x="575" y="106" text-anchor="middle" class="fx-t-b">HYPE 被销毁</text><text x="575" y="124" text-anchor="middle" class="fx-t-sm">供应减少</text>
<line x1="430" y1="110" x2="487" y2="110" class="fx-line-bad" marker-end="url(#hyperliquid-ah2)"/>
<text x="446" y="32" class="fx-t-sm">+ 价差 · ± 清算</text><text x="446" y="50" class="fx-t-sm">− 逆向选择 · − 坏账</text>
<text x="446" y="186" class="fx-t-sm">比例由各 HIP-3 DEX 自定</text>
</svg>
<figcaption>图 3 · 按文档，手续费流向三处：HLP 金库、援助基金（买来的 HYPE 被销毁）和市场部署者。文档列出了去处，但没有给比例；CoinDesk 的一篇报道（2026 年 6 月）称约 99% 用于回购。HLP 自己的结果不是手续费分成，而是一笔交易盈亏，可能是负的。</figcaption>
</figure>

套用 [[value-accrual]] 里的回购收益率公式，以 CoinGecko 在 2026 年 9 月 27 日给出的约 207 亿美元市值（流通 2.224 亿枚 HYPE）为分母：

$$
y = \frac{R \times s}{\mathrm{MC}} \approx \frac{\$883\text{M} \times 0.99}{\$20.7\text{B}} \approx 4.2\%
$$

其中 \(R\) 是年化手续费收入（用最近 30 天年化：\(72.6\text{M} \times 365/30 \approx \$883\text{M}\)），\(s\) 是用于回购的比例（0.99，二手来源的数字），\(\mathrm{MC}\) 是流通部分的市值。[[value-accrual]] 用的是 DefiLlama 过去一年的实际回购（约 6.88 亿美元），得到约 3.3%；如果换成约 889 亿美元的完全稀释估值做分母，两种估算都降到约 0.8–1.0%。时间窗口和分母决定了答案。还有两点提醒：手续费随成交量大起大落；而销毁只有在排放没有更快地加进新代币时，对持有人才有意义——API 显示仍有 4.112 亿枚 HYPE 留作未来排放。

**质押。** 委托人锁仓一天，解除质押要排队 **7 天**；**没有自动罚没**（作恶的验证者会被“关禁闭”）。奖励和以太坊一样（[[staking-economics]]），与总质押量的平方根成反比：质押 4 亿时年化约 2.37%，所以 2026 年 9 月质押 4.413 亿时约为 \(2.37\% \times \sqrt{400 / 441.3} \approx 2.26\%\)。自 2026 年 5 月起，美国 ETF 开始持有 HYPE：21Shares 的 THYP（5 月 12 日）、Bitwise 的 BHYP（5 月 15 日），以及灰度的 HYPG（6 月 3 日），后者会质押所持的 HYPE（[[institutions]]）。

### ⑥ 开发者与美元：HIP、USDC 与 USDH

Hyperliquid 改进提案（HIP）把这家交易所开放给了其他开发者：

- **HIP-1**——原生现货代币标准，供应有上限。代币代码（ticker）通过一场 **31 小时的荷兰式拍卖**出售，最低价 500 HYPE。
- **HIP-2**——“Hyperliquidity”：一个无需运营者的链上做市商，为新的现货/USDC 交易对维持 0.3% 的价差，每 3 秒刷新一次。
- **HIP-3**——由开发者部署的永续合约，自 **2025 年 10 月 13 日**上线。部署者要质押 **50 万 HYPE 至少 183 天**，可被验证者投票罚没；每个部署者运行自己的“永续 DEX”，有自己的预言机和抵押品，自己设手续费分成（文档允许 0–300%）。“增长模式”（2025 年 11 月）把新市场的手续费砍掉 90% 以上。HIP-3 的未平仓量在 2026 年 3 月 10 日达到 12 亿美元，领头的是原油和股指永续。2026 年 9 月 27 日共有 **10 个 HIP-3 DEX**，其中 `xyz`（TSLA、NVDA、GOLD 等）一家就占了约 **39.3 亿美元中的 38.5 亿**。Ventuals 在 2026 年 6 月 15 日关闭了 OpenAI 和 Anthropic 的上市前永续合约并结算了仓位。
- **HIP-4**——结果市场：全额抵押、收益有界的合约，没有杠杆也没有清算；第一个是每日的 BTC 二元合约（[[prediction-markets]]）。

> [!WARN] HIP-3 市场的好坏，取决于它的部署者
> 每个 HIP-3 DEX 自己选预言机、抵押品和费率。部署者质押的 50 万 HYPE 可以被验证者投票罚没，但如果部署者的预言机出错、或者市场被关闭，协议里没有任何机制会自动赔偿交易者：2026 年 6 月 15 日 Ventuals 关闭 OpenAI 和 Anthropic 的上市前永续合约时，仓位就是直接结算了事。对一家还没上市的公司，根本没有公开的现货价格——预言机*就是*部署者的判断。交易一个开发者部署的市场之前，先问清楚：谁定它的价格，谁能关掉它。

**美元。** 原生 USDC 通过 Circle 的 CCTP 进入；老的 Arbitrum 跨链桥现在只占不到 10%。2026 年 9 月 27 日，Hyperliquid 上约有 **75.6 亿美元 USDC**，约占全部 USDC 的 9.9%。据摩根大通的一份报告（2026 年 7 月），Coinbase 把这部分 USDC 储备收入的 90% 转给 Hyperliquid。这条链也试过自己的美元：在 2025 年 9 月 14 日的 **USDH** 投票中，验证者选了 Native Markets（约 70%），而不是 Paxos（约 20%）、Ethena、Frax、Sky 和 Agora，由 Stripe 旗下的 Bridge 担任发行方。USDH 在 2026 年 5 月 8 日达到约 **1.06 亿美元**的峰值，2026 年 9 月 27 日只剩约 **760 万美元**；下滑的原因没有公开记录。较新的“对齐计价资产”设计，要求稳定币发行方把约 90% 的储备收益分给协议（进入援助基金），并质押 50 万 HYPE。

### ⑦ 验证者、批评与竞争

**验证者集合。** 活跃集合是按质押排名的前 27 个验证者；每个都需要 **1 万 HYPE 的自有质押，锁定一年**。2026 年 9 月 27 日，共有 35 个注册验证者、27 个活跃，质押约 **4.413 亿 HYPE**。五个 **Hyper Foundation** 验证者合计约 **2.116 亿——约 48%**。而 HyperBFT 需要超过三分之二的质押才能签出一个区块：

$$
\frac{211.6}{441.3} \approx 0.48 > \frac{1}{3} \quad\Longrightarrow\quad \text{其余} \le 52\% < \tfrac{2}{3}
$$

第一个不等式比较的是基金会的份额，结论是：没有它，任何区块都无法终局。所以**中本聪系数**（能让链停摆的最少实体数）是 1。对照两条支付链：让 XRPL 的默认名单停摆需要 35 个中的 8 个验证者（[[xrp-ledger]]）；让 TRON 的固化停摆需要 27 个超级代表中的 9 个，前提是它们彼此独立（[[tron]]）。

**批评与辩护。** *批评者：*近一半质押由基金会运行；委托计划里的验证者要通过 KYC/KYB；没有自动罚没；验证者曾经决定下架一个市场（JELLY，2025 年 3 月）；与 Lazarus（朝鲜）有关的钱包在截至 2026 年 8 月 31 日的三周里在 Hyperliquid 上卖出了逾 3,000 万美元的 BTC，Bitwise 的 ETF 申请文件把制裁风险列为风险因素；2026 年 9 月 16 日，美国纽约的检察官起诉两名 Robinhood 工程师，指控他们在 Robinhood 上币之前交易 Hyperliquid 永续合约。*辩护者：*没有风险投资的内部人；手续费流向回购和社区金库；每一张订单、每一笔清算、每一次验证者投票都在链上——正是这种透明，让这类交易可以被追踪。

**美国的门。** 2026 年 8 月 19 日，特朗普总统表示 CFTC 正在努力以“完全合规、合法的方式”把 Hyperliquid 带到美国——这是一句表态，不是批准。2026 年 9 月 16 日，Payward（Kraken 的母公司）宣布计划通过受监管的中介向美国客户提供 HIP-3 永续合约，尚待批准（[[regulation]]）。

**竞争。** 2025 年初，Hyperliquid 占链上永续成交量的约 70% 以上；2025 年 9 月 Aster 和 Lighter 搞激励活动时，一度跌到约 38%；到 2026 年 1 月重新领先（截至 1 月 19 日的一周：407 亿美元，对 Aster 的 317 亿和 Lighter 的 253 亿）；截至 2026 年 8 月 28 日的 30 天里约占 **58%**。规模：累计永续成交超过 5 万亿美元，截至 2026 年 8 月 31 日的 30 天成交 2,050 亿美元，2026 年 9 月 8 日未平仓量创下 **143 亿美元**的纪录。但把*所有*交易场所放在一起，中心化交易所仍占主导：2026 年 9 月，Hyperliquid 只占全球永续未平仓量的约 **9%**。对手包括 Aster、Lighter（一家 ZK 订单簿交易所，空投后成交量大跌）、edgeX、Variational 和 Paradex。

> [!REMI] Harbor 能从 Hyperliquid 拿走什么
> 现货上币：HBR 要上 HyperCore，得有一个 HIP-1 代码（一场 31 小时的荷兰式拍卖，至少 500 HYPE），还得把 HBR 从 Base 跨过来；之后 HIP-2 可以自动以 0.3% 的价差为 HBR/USDC 报价。永续合约：按 HIP-3，要**质押 50 万 HYPE 183 天**——一家五人工作室够不着，而且一个冷门的 HBR 永续，正好会招来第 ④ 部分那种轧空。HyperEVM：船只交易市场可以通过预编译读取实时价格，但它的 Gas 容量（每秒 3.5M）比以太坊 L1 还低，而 Harbor 的玩家、资金池和 DAO 都在 Base 上。雷米的结论：观望，不搬家。[[choosing-a-chain]] 会把 Hyperliquid 和 Base、Solana 放在一起权衡。

> [!FACT] 现状（2026 年 9 月）
> HyperBFT，27 个活跃验证者（质押约 4.413 亿 HYPE，基金会约占 48%）；HyperEVM 自 2025 年 2 月 18 日上线，1 秒和 1 分钟两种区块；每小时结算资金费，上限每小时 4%；BTC 最高 40 倍杠杆；HIP-3 已上线，10 个 DEX（未平仓量约 39 亿美元）；经 CCTP 进入的 USDC 约 75.6 亿美元（L1 上稳定币合计约 77 亿美元）；USDH 约 760 万美元；约占 DEX 永续成交量的 58%，但只占全球永续未平仓量的约 9%；美国有三只 HYPE ETF；进入美国市场在讨论中，尚未获批。

## @analogy
想象一个镇上的集市，拍卖官不是一个人，而是一本公开的规则书，每个摊主手里都有一份。每一分钟，一位书记员收齐大家投进箱子的纸条——买单、卖单、撤回旧报价——然后按固定顺序宣读：先读所有“我撤回报价”，再读所有新订单。每个人把同一本规则书用在同一批纸条上，得到同一本谁拥有什么的账。没人能伪造成交、弄丢你的押金，或者悄悄让朋友插队。

集市还经营着一个公共摊位，谁都可以入股；它负责报价，也接手破产商贩的货。连这个摊位都兜不住一场灾难时，规则书就强迫对面运气最好的赢家提前兑现离场。集市收的手续费，用来买回集市自己的股份并烧掉。

类比失效的地方：这个集市的“书记员”是验证者，而其中由同一个基金会运行的五位，掌握着近一半的投票权——决定哪些纸条能被宣读。集市的规矩靠法院执行；Hyperliquid 的规矩靠代码——代码不够用时，还靠验证者投票关掉一个市场。而且，镇上的集市不会让外面的程序（HyperEVM 合约）“邮寄”订单进来，还专门加一段延迟，防止它们插队。

## @misconceptions
- **“HyperEVM 是一条独立的链，或者一个 L2。”** —— 它和 Hyperliquid L1 共享状态与验证者；它有自己的区块类型（1 秒和 1 分钟），合约通过预编译和 CoreWriter 连到 HyperCore。
- **“上了链，谁都能抢跑你。”** —— 在每个区块内，Hyperliquid 先处理撤单再处理新订单；来自合约的 CoreWriter 订单会被故意延迟。排序是协议规则，不是拍卖。
- **“资金费和大多数交易所一样，每 8 小时付一次。”** —— Hyperliquid 报的是 8 小时费率，但每小时按 \(F/8\) 支付，每小时上限 4%。
- **“ADL 就是大家一起分摊损失。”** —— 只平掉对手方的盈利仓位，排序键最高的先平；没有持仓的账户永远不用付。
- **“什么都在链上，所以 Hyperliquid 完全去中心化。”** —— 透明不等于去中心化：约 48% 的质押在五个基金会验证者手里，足以单独让链停摆；验证者也曾决定下架一个市场。
- **“Hyperliquid 有 4 个（或 16、21 个）验证者，BTC 能开 50 倍。”** —— 截至 2026 年 9 月：27 个活跃验证者，BTC 最高 40 倍杠杆。

## @takeaways
- Hyperliquid 是一条状态*就是*交易所的 L1：HyperBFT 为每个区块定稿；HyperCore 原生地撮合、计算保证金、清算、结算资金费；HyperEVM 在同一份状态上运行 Solidity。
- 每个区块里先撤单后新单，保护挂单方不被快手吃单方狙击；预言机是验证者们对八个交易场所加权中位数的再一次质押加权中位数。
- 资金费：\(F = P + \operatorname{clamp}(0.01\% - P, \pm 0.05\%)\)/8 小时，每小时按 \(F/8\) 支付，上限每小时 4%——平静市场里空头每年约收 11%。
- 社区金库 HLP 赚的是小而稳定的价差，偶尔吞下大额亏损（POPCAT 轧空中约 490 万美元坏账）；再往后，ADL 按（标记价/开仓价）×（名义价值/权益）平掉赢家，这条队列人人都能算。
- 手续费供养 HLP、部署者和一个买入并销毁 HYPE 的援助基金——回购收益率约为市值的 3–4%、不到 FDV 的 1%（2026 年 9 月）；HIP-3 让开发者质押 50 万 HYPE 就能上永续市场，由部署者决定预言机。
- 最有力的批评是集中度：五个基金会验证者持有约 48% 的质押——足以让链停摆——而 Hyperliquid 在全球永续未平仓量中的份额仍只有约 9%。

## @quiz
1. 在 Hyperliquid 的同一个区块里，做市商的撤单和吃单方针对同一个旧报价的买单都到了——吃单方先到。结果如何？
   - [ ] 吃单方成交，因为先到
   - [x] 先处理撤单，所以吃单方吃不到那个旧报价
   - [ ] 两者冲突，都被拒绝
   - [ ] 验证者挑优先费出得更高的那一个
   > 在一个区块内，Hyperliquid 先处理非订单动作，再处理所有撤单，最后处理新订单。决定这场赛跑的是这条规则，而不是到达时间或小费——也正因如此，做市商敢报更窄的价差。
2. 这一小时的平均溢价是 \(P = 0.03\%\)/8 小时。8 小时资金费率 \(F\) 是多少？
   - [ ] 0.03%，因为溢价原样穿透
   - [ ] 0.04%，溢价加上利率部分
   - [ ] 0.00375%，溢价的八分之一
   - [x] 0.01%
   > \(F = 0.03\% + \operatorname{clamp}(0.01\% - 0.03\%, \pm 0.05\%) = 0.03\% - 0.02\% = 0.01\%\)。溢价在 −0.04% 到 +0.06% 之间时，结果都恰好是 0.01% 的利率；然后每小时支付 \(F\) 的八分之一。
3. Hyperliquid 的速度主要从哪里来？
   - [x] 来自 HyperCore 原生的订单簿操作；HyperEVM 自己的 Gas 吞吐量（约每秒 3.5M）比以太坊 L1（约每秒 5M）还低
   - [ ] 来自 HyperEVM 每秒一个的 30M Gas 大块
   - [ ] 来自跳过订单的签名检查
   - [ ] 来自让每张订单都经 CoreWriter 并行处理
   > 撮合、保证金和清算都是节点软件的一部分，不是 EVM 代码。HyperEVM 每秒的快块只有 3M Gas，外加每分钟一个 30M 的大块。订单照样要签名，而 CoreWriter 是被故意*延迟*的，不是快车道。
4. 为什么持有约 48% 质押的五个 Hyper Foundation 验证者，能单独让链停摆？
   - [ ] 它们持有 HyperCore 的管理员密钥
   - [ ] 规则规定，超过 40% 的验证者有否决权
   - [x] HyperBFT 需要超过三分之二的质押签名；没有它们的 48%，剩下最多 52%
   - [ ] 因为 Hyperliquid 没有自动罚没
   > 这是法定人数的算术，不是特权：\(0.48 > 1/3\)，所以其余部分到不了 \(2/3\)。没有罚没关系到事后惩罚，与它们能否让链停摆无关。
5. 按文档，Hyperliquid 的交易手续费去了哪里？
   - [ ] 给了 Hyperliquid Labs 的风险投资人
   - [x] 归社区：HLP、市场部署者，以及买入 HYPE 并将其销毁的援助基金
   - [ ] 作为出块奖励发给验证者
   - [ ] 以 USDC 的形式直接烧掉
   > 文档说手续费“全部……归社区”。Hyperliquid Labs 称没有外部资本，验证者的收入来自质押奖励而不是交易手续费。约 99% 用于回购是二手来源的数字。
6. 关于 HyperEVM，哪一项说法正确？
   - [ ] 它是一个结算到以太坊的乐观 Rollup
   - [ ] 它是一条独立的链，通过多签跨链桥与 HyperCore 相连
   - [ ] EVM 合约下的订单可以在同一区块里先于 HyperCore 的订单执行
   - [x] 它与 HyperCore 共享状态；合约通过预编译读订单簿，通过 CoreWriter 下单，并被故意延迟
   > 文档说 HyperEVM“不是一条独立的链”。读取预编译暴露 Core 的状态；CoreWriter 故意延迟几秒才转发订单，正是为了让合约没法抢在 Core 订单前面。

## @further
- [Hyperliquid 文档：关于 Hyperliquid](https://hyperliquid.gitbook.io/hyperliquid-docs/about-hyperliquid) —— HyperBFT、HyperCore 和 HyperEVM 的第一手说明。
- [Hyperliquid 文档：订单簿](https://hyperliquid.gitbook.io/hyperliquid-docs/hypercore/order-book) —— 价格-时间优先，以及区块内的排序规则。
- [Hyperliquid 文档：资金费](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/funding) —— 溢价、钳位和每小时支付。
- [Hyperliquid 文档：清算](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/liquidations) —— 订单簿、清算金库和 ADL。
- [Hyperliquid 文档：与 HyperCore 交互](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/hyperevm/interacting-with-hypercore) —— 预编译合约和 CoreWriter。
- [Hyperliquid 文档：HIP-3 开发者部署的永续合约](https://hyperliquid.gitbook.io/hyperliquid-docs/hyperliquid-improvement-proposals-hips/hip-3-builder-deployed-perpetuals) —— 50 万 HYPE 的质押，以及部署者能控制什么。
- [期权之路](https://evidex-cloud.github.io/droplet-labs-options-path/) —— 姊妹课程，深入讲永续合约、资金费和对冲。

## @next
这一阶段的每个场所都依赖外部价格：XRPL 的路径寻找、TRON 上的美元、Hyperliquid 那个由八家交易所组成的预言机。下一课讲的网络，整个生意就是把这类数据带上链——还在链与链之间传递消息。许多独立节点怎样就一个价格达成一致？收买它们要花多少钱？[[chainlink]] 来回答。
