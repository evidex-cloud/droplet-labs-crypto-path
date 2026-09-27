---
id: lending
prereqs: stablecoin-designs, defi-intro, oracles
demo: lending
---

# 借贷：超额抵押、健康因子与清算

## @hook
Harbor（港湾）的金库需要 15,000 USDC 支付下个赛季的服务器费用，却既不想卖掉手里的 ETH，也不想动用已有用途的 USDC 储备。借贷池愿意借给它——借给任何人，不查信用——因为这笔贷款是超额抵押的，而且一旦 ETH 跌破 1,818.18 美元，任何陌生人都可以卖掉一部分抵押品。

## @bridge
[[oracles]] 给了合约一个可信的 ETH 价格；[[stablecoin-designs]] 里那种抵押资产铸造 DAI 的金库，是今天这个话题的近亲；[[defi-intro]] 把借贷列为 DeFi 的核心积木之一。这一课借着金库自己的这笔借款，打开池化借贷市场——Aave、Compound、Spark、Morpho。这一课落在第 ④ 个观念：激励——利率在存款人和借款人之间找平衡，清算奖励付钱给陌生人来维持池子的偿付能力；同时依靠第 ② 个观念：验证——每一个决定都建立在预言机的价格上。

## @intuition
想象一家没有店员的当铺。你把一件值钱的东西放在柜台上，借走一笔明显少于它价值的钱，借款期间付利息。墙上的告示写着：如果你押下的东西贬值了，贬到相对借款太少的地步，那么**任何**走进来的人都可以替你还掉一部分借款，并以小小的折扣拿走一部分抵押品。没有人核查你是谁，因为根本不需要。抵押品就是全部的担保。

这就是 DeFi 的借贷池。一边是**存款人**（supplier），存入 USDC 赚利息；另一边是**借款人**，锁定 ETH 之类的抵押品，从池里借走 USDC。利率不用谈判：由一个公式根据池里已经借出去多少来决定。抵押品的价值来自预言机；**清算人**——为折扣相互竞争的机器人——负责清理风险过高的仓位。

> [!REMI] 金库的第一笔借款
> Harbor 的金库——很快会交给 Harbor DAO 管理（见 [[daos]]）——有一笔 100,000 USDC 的储备，但已经另有安排：Harbor 打算把闲置的 USDC 放进一只代币化国债基金（见 [[rwa]]），另外留出 700 USDC 补贴 Harbor 杯的预测市场（杯赛奖金本身是 50,000 HBR）。所以金库既不动用储备，也不卖 ETH，而是存入 **10 ETH**，按示意价 2,700 美元计值 27,000 美元。市场允许 ETH 按其价值的 82.5% 对抵借款（这叫**清算阈值**）。金库借了 **15,000 USDC**。它的**健康因子**是 \(27{,}000 \times 0.825 / 15{,}000 = 1.485\)；ETH 一旦跌破 **1,818.18 美元**，也就是比现价低 32.7%，这个仓位就可以被清算。

<figure>
<svg viewBox="0 0 660 280" role="img" aria-label="池化借贷市场里的资金流向">
<defs><marker id="lending-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="250" y="92" width="180" height="84" rx="10" class="fx-hl"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">USDC 资金池</text>
<text x="340" y="132" text-anchor="middle" class="fx-t-sm">存入 S = 1,000,000</text>
<text x="340" y="148" text-anchor="middle" class="fx-t-sm">借出 B = 900,000</text>
<text x="340" y="164" text-anchor="middle" class="fx-t-sm">利用率 U = 90%</text>
<rect x="270" y="16" width="140" height="36" rx="8" class="fx-box2"/><text x="340" y="39" text-anchor="middle" class="fx-t-b">ETH/USD 预言机</text>
<line x1="340" y1="52" x2="340" y2="89" class="fx-line" marker-end="url(#lending-ah)"/><text x="348" y="76" class="fx-t-sm">价格</text>
<rect x="16" y="36" width="160" height="48" rx="8" class="fx-box"/><text x="96" y="56" text-anchor="middle" class="fx-t-b">存款人</text><text x="96" y="73" text-anchor="middle" class="fx-t-sm">存入 USDC</text>
<rect x="484" y="36" width="160" height="48" rx="8" class="fx-box"/><text x="564" y="56" text-anchor="middle" class="fx-t-b">Harbor 金库</text><text x="564" y="73" text-anchor="middle" class="fx-t-sm">锁定 10 ETH</text>
<line x1="176" y1="66" x2="248" y2="104" class="fx-line" marker-end="url(#lending-ah)"/><text x="160" y="104" text-anchor="end" class="fx-t-sm">USDC 流入</text>
<line x1="250" y1="122" x2="178" y2="80" class="fx-line-ok fx-dash" marker-end="url(#lending-ah)"/><text x="206" y="130" text-anchor="end" class="fx-t-ok">存款利率</text>
<line x1="430" y1="104" x2="482" y2="72" class="fx-line" marker-end="url(#lending-ah)"/><text x="492" y="104" class="fx-t-sm">借出 15,000 USDC</text>
<line x1="484" y1="84" x2="432" y2="124" class="fx-line-bad fx-dash" marker-end="url(#lending-ah)"/><text x="470" y="130" class="fx-t-bad">借款利率</text>
<rect x="16" y="210" width="160" height="48" rx="8" class="fx-box2"/><text x="96" y="230" text-anchor="middle" class="fx-t-b">协议储备金</text><text x="96" y="247" text-anchor="middle" class="fx-t-sm">利息的 10%</text>
<line x1="266" y1="176" x2="178" y2="218" class="fx-line" marker-end="url(#lending-ah)"/>
<rect x="484" y="210" width="160" height="48" rx="8" class="fx-bad"/><text x="564" y="230" text-anchor="middle" class="fx-t-b">清算人</text><text x="564" y="247" text-anchor="middle" class="fx-t-sm">HF &lt; 1 时出手</text>
<line x1="484" y1="222" x2="420" y2="178" class="fx-line-bad" marker-end="url(#lending-ah)"/><text x="560" y="274" text-anchor="middle" class="fx-t-bad">还债，拿走 ETH 加奖励</text>
</svg>
<figcaption>图 1 · 池化借贷市场。存款人的 USDC 借给提供了抵押品的借款人；借款人付借款利率，存款人拿到较低的存款利率，还有一小部分进入协议储备金。预言机给抵押品定价，仓位的健康因子一旦跌破 1，清算人就会入场。</figcaption>
</figure>

> [!THINK] ETH 下跌 20%，到 2,160 美元。金库会被清算吗？
> 先猜，再点开答案。
> ---
> 不会。抵押品现在值 21,600 美元；\(21{,}600 \times 0.825 / 15{,}000 = 1.188\)，仍高于 1。健康因子和价格成正比，要跌 32.7%——跌到 1,818.18 美元——才会碰到 1。不过跌 20% 已经吃掉了一半以上的安全边际，所以金库应该远在触线之前就采取行动。

这一课拆成六块：

- ① 池化借贷：存款、借款与利用率
- ② 利率模型：拐点
- ③ LTV、清算阈值与健康因子
- ④ 清算：关闭系数、奖励与坏账
- ⑤ 风控工具与市场设计：隔离模式、效率模式、Morpho、循环借贷
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 池化借贷：存款、借款与利用率

在池化市场里，出借人不挑借款人。所有存款人的 USDC 进同一个池子，所有借款人都从里面借。存款人拿到一种会生息的代币（比如 Aave 里的 aUSDC），余额随利息累积而增长；借款人的负债则按一个浮动指数增长。最关键的状态变量，是池子借出去了多少：

$$
U = \frac{B}{S}
$$

其中 \(U\) 是**利用率**（utilization），\(B\) 是借出总额，\(S\) 是存入总额。一个存入 1,000,000 USDC、借出 900,000 的池子，\(U = 90\%\)。

利用率也是流动性的警报。借出去的 USDC 不在池子里：\(U = 100\%\) 时，存款人要等有人还款才能取钱。所以当 \(U\) 逼近 100% 时，利率必须陡峭上升，一边吸引新的存款，一边逼借款人还钱。

### ② 利率模型：拐点

大多数池子用分段线性的**拐点**（kink）利率：在最优利用率 \(U^{*}\) 之前平缓，之后陡峭。

$$
r_b(U) =
\begin{cases}
r_0 + s_1 \dfrac{U}{U^{*}} & U \le U^{*} \\[8pt]
r_0 + s_1 + s_2 \dfrac{U - U^{*}}{1 - U^{*}} & U > U^{*}
\end{cases}
$$

其中 \(r_b\) 是（年化）借款利率，\(r_0\) 是基础利率，\(s_1\) 是拐点之前的斜率，\(s_2\) 是拐点之后的斜率，\(U^{*}\) 是拐点处的利用率。存款人拿到的比借款人付的少，因为只有借出去的那部分在生息，而且协议还要抽一份：

$$
r_s = r_b \cdot U \cdot (1 - \mathrm{rf})
$$

其中 \(r_s\) 是存款利率，\(\mathrm{rf}\) 是**储备金系数**（reserve factor），即协议抽取的利息比例。

> [!EXAMPLE] 本课的利率模型，逐点计算
> 取 \(r_0 = 0\)、\(s_1 = 4\%\)、\(s_2 = 60\%\)、\(U^{*} = 90\%\)：
>
> | 利用率 | 借款利率 | 存款利率（rf = 10%） |
> |---|---|---|
> | 50% | 2.222% | 1.00% |
> | 90%（拐点） | 4.00% | 3.24% |
> | 95% | 34.00% | 29.07% |
> | 100% | 64.00% | 57.60% |
>
> 在拐点处，\(r_s = 4\% \times 0.9 \times 0.9 = 3.24\%\)。越过拐点五个百分点，借款利率就变成原来的 8.5 倍。大额借款人自己就能推动利率：如果金库从一个原本已在 90% 的 1,000,000 USDC 池子里借走 15,000，利用率会跳到 91.5%，利率从 4.00% 涨到 **13.0%**。

真实参数因资产而异。截至 2026 年 9 月 27 日，Aave v3 在以太坊上的 USDC 市场用的是 \(U^{*} = 94\%\)、\(s_1 = 4.4\%\)、\(s_2 = 10\%\)（最高 14.4%），储备金系数 10%。当时显示的借款利率是 4.32%，意味着 \(U \approx 92.3\%\)；代入公式，存款利率约为 \(4.32\% \times 0.923 \times 0.9 = 3.59\%\)（市场显示 3.58%）。WETH 市场的拐点在 92%，两段斜率是 2.2% 和 6%。Aave 每秒计息，所以 4.32% 的年化利率（APR）复利后是 \(e^{0.0432} - 1 = 4.41\%\) 的年化收益率（APY）：15,000 USDC 一年约 662 美元——前提是利率一直不变，而浮动利率从不作这种保证。

::demo[lending-rates]

<figure>
<svg viewBox="0 0 640 290" role="img" aria-label="拐点借款利率曲线：本课模型与 Aave v3 USDC">
<defs><marker id="lending-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="70" y1="250" x2="628" y2="250" class="fx-axis" marker-end="url(#lending-ah2)"/>
<line x1="70" y1="250" x2="70" y2="28" class="fx-axis" marker-end="url(#lending-ah2)"/>
<line x1="556" y1="40" x2="556" y2="250" class="fx-line-muted fx-dash"/>
<polyline points="70,250 556,238.3 610,62.3" fill="none" class="fx-line-hl fx-line-thick"/>
<polyline points="70,250 577.6,236.8 610,206.8" fill="none" class="fx-line-blue fx-dash"/>
<circle cx="340" cy="243.3" r="4" class="fx-fill-orange"/><circle cx="556" cy="238.3" r="4" class="fx-fill-orange"/><circle cx="583" cy="150.3" r="4" class="fx-fill-red"/><circle cx="568.4" cy="237" r="4" class="fx-fill-blue"/>
<text x="340" y="232" text-anchor="middle" class="fx-t-sm">U 50%：2.22%</text>
<text x="548" y="224" text-anchor="end" class="fx-t-hl">拐点 U* = 90%：4.00%</text>
<text x="575" y="152" text-anchor="end" class="fx-t-bad">U 95%：34.00%</text>
<text x="600" y="72" text-anchor="end" class="fx-t-bad">100%：64%</text>
<text x="552" y="198" text-anchor="end" class="fx-t-blue">Aave v3 USDC：U ≈ 92.3% 时 4.32%</text>
<text x="80" y="46" class="fx-t-sm">粗线：本课模型（U* 90%，斜率 4% / 60%）</text>
<text x="80" y="64" class="fx-t-blue">虚线：Aave v3 USDC，2026 年 9 月（U* 94%，4.4% / 10%）</text>
<text x="62" y="254" text-anchor="end" class="fx-t-sm">0%</text>
<text x="62" y="194" text-anchor="end" class="fx-t-sm">20%</text>
<text x="62" y="134" text-anchor="end" class="fx-t-sm">40%</text>
<text x="62" y="74" text-anchor="end" class="fx-t-sm">60%</text>
<text x="70" y="266" text-anchor="middle" class="fx-t-sm">0%</text>
<text x="205" y="266" text-anchor="middle" class="fx-t-sm">25%</text>
<text x="340" y="266" text-anchor="middle" class="fx-t-sm">50%</text>
<text x="475" y="266" text-anchor="middle" class="fx-t-sm">75%</text>
<text x="610" y="266" text-anchor="middle" class="fx-t-sm">100%</text>
<text x="620" y="284" text-anchor="end" class="fx-t-sm">利用率 U = 借出 ÷ 存入</text>
<text x="76" y="24" class="fx-t-sm">借款利率（APR）</text>
</svg>
<figcaption>图 2 · 两条拐点利率曲线。拐点之前借钱便宜，利率几乎不动；越过拐点后，每一个百分点的利用率都很贵——池子在保护最后那点流动性。Aave 真实的 USDC 曲线在拐点后比本课模型平缓，截至 2026 年 9 月正好停在它自己的拐点下方。</figcaption>
</figure>

### ③ LTV、清算阈值与健康因子

每一种抵押资产都由三个数描述：

- **贷款价值比**（loan-to-value，LTV）：开仓或加借时，最多能借抵押品价值的多大比例。
- **清算阈值**（liquidation threshold，LT）：仓位变得可被清算的那个比例。它总是高于 LTV，中间留出缓冲。
- **清算奖励**：清算人拿走抵押品时享受的折扣。

截至 2026 年 9 月 27 日，Aave v3 的 WETH 市场用的是 LTV 80.5%、LT 83%、奖励 5%；USDC 作抵押品时是 LTV 75%、LT 78%、奖励 4.5%。本课的故事给 ETH 用一个示意性的 LT：82.5%。**健康因子**把按阈值加权的抵押品和负债作比较：

$$
\mathrm{HF} = \frac{\sum_i C_i \cdot \mathrm{LT}_i}{D}
$$

其中 \(C_i\) 是第 \(i\) 种抵押资产的当前价值（来自预言机），\(\mathrm{LT}_i\) 是它的清算阈值，\(D\) 是全部负债（含累计利息）的价值。\(\mathrm{HF} \ge 1\) 是安全的；\(\mathrm{HF} < 1\) 就会招来清算。只有一种抵押资产时，健康因子在**清算价**处等于 1：

$$
P_{\text{liq}} = \frac{D}{n \cdot \mathrm{LT}}
$$

其中 \(n\) 是抵押品的数量（10 ETH），\(P_{\text{liq}}\) 是让 \(\mathrm{HF} = 1\) 的单价。

> [!EXAMPLE] 金库的仓位
> \(\mathrm{HF} = \dfrac{27{,}000 \times 0.825}{15{,}000} = 1.485\)，\(P_{\text{liq}} = \dfrac{15{,}000}{10 \times 0.825} = \$1{,}818.18\)。
> 因为 \(\mathrm{HF}\) 与价格成正比，列表很容易：2,400 美元 → 1.32；2,000 美元 → 1.10；1,818.18 美元 → 1.00；1,800 美元 → 0.99；1,727.27 美元 → 0.95；1,400 美元 → 0.77。
> 再追加 5,000 USDC 作抵押（LT 78%），健康因子升到 \((27{,}000 \times 0.825 + 5{,}000 \times 0.78) / 15{,}000 = 1.745\)。按 Aave 80.5% 的 LTV，金库本来最多能借 21,735 美元——但一个正好借到 LTV 上限的仓位，\(\mathrm{HF} = \mathrm{LT}/\mathrm{LTV} = 0.83 / 0.805 = 1.03\)，只有 3% 的缓冲。

即使什么大事都没发生，也有两股力量在悄悄拉低 \(\mathrm{HF}\)：利息每秒都在加到 \(D\) 上；预言机的价格会滞后或跳变（见 [[oracles]]）。协议会直接公开这些数字；金库的看板或机器人一次调用就能读到：

```solidity
// fragment — Aave v3 IPool
function getUserAccountData(address user)
    external
    view
    returns (
        uint256 totalCollateralBase,  // in the oracle's base unit
        uint256 totalDebtBase,
        uint256 availableBorrowsBase,
        uint256 currentLiquidationThreshold,
        uint256 ltv,
        uint256 healthFactor          // 1e18 = 1.0
    );
```

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="金库健康因子随 ETH 价格变化，以及清算区间">
<defs><marker id="lending-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="246.7" y="30" width="363.3" height="220" class="fx-area-ok"/>
<rect x="227.1" y="30" width="19.6" height="220" class="fx-area-hl"/>
<rect x="70" y="30" width="157.1" height="220" class="fx-area-bad"/>
<line x1="70" y1="250" x2="628" y2="250" class="fx-axis" marker-end="url(#lending-ah3)"/>
<line x1="70" y1="250" x2="70" y2="26" class="fx-axis"/>
<line x1="70" y1="145" x2="610" y2="145" class="fx-line-muted fx-dash"/>
<line x1="70" y1="150.3" x2="610" y2="150.3" class="fx-line-muted fx-dash"/>
<line x1="70" y1="192.2" x2="610" y2="47.9" class="fx-line-hl fx-line-thick"/>
<circle cx="437.2" cy="94.1" r="5" class="fx-fill-orange"/>
<circle cx="246.7" cy="145" r="5" class="fx-fill-ink"/>
<circle cx="156.4" cy="169.1" r="5" class="fx-fill-red"/>
<text x="445" y="112" class="fx-t-b">$2,700 · HF 1.485</text>
<text x="254" y="166" class="fx-t-sm">$1,818.18 · HF 1.00</text>
<text x="164" y="188" class="fx-t-bad">$1,400 · HF 0.77</text>
<text x="500" y="48" class="fx-t-ok">安全：HF ≥ 1</text>
<text x="78" y="48" class="fx-t-bad">HF &lt; 0.95：可一次</text>
<text x="78" y="64" class="fx-t-bad">清算全部负债</text>
<text x="62" y="254" text-anchor="end" class="fx-t-sm">0</text>
<text x="62" y="201" text-anchor="end" class="fx-t-sm">0.5</text>
<text x="62" y="149" text-anchor="end" class="fx-t-sm">1.0</text>
<text x="62" y="96" text-anchor="end" class="fx-t-sm">1.5</text>
<text x="62" y="44" text-anchor="end" class="fx-t-sm">2.0</text>
<text x="70" y="266" text-anchor="middle" class="fx-t-sm">$1,000</text>
<text x="178" y="266" text-anchor="middle" class="fx-t-sm">$1,500</text>
<text x="286" y="266" text-anchor="middle" class="fx-t-sm">$2,000</text>
<text x="394" y="266" text-anchor="middle" class="fx-t-sm">$2,500</text>
<text x="502" y="266" text-anchor="middle" class="fx-t-sm">$3,000</text>
<text x="610" y="266" text-anchor="middle" class="fx-t-sm">$3,500</text>
<text x="620" y="284" text-anchor="end" class="fx-t-sm">ETH 价格（示意）</text>
<text x="70" y="296" class="fx-t-sm">窄带：0.95 ≤ HF &lt; 1，每次清算最多偿还一半负债</text>
</svg>
<figcaption>图 3 · 只有一种抵押资产时，健康因子是一条过原点的直线：金库这笔贷款的 \(\mathrm{HF} = P / 1{,}818.18\)。高于 1,818.18 美元是安全的；往下到 1,727.27 美元的窄带里，清算人最多可以偿还一半负债；再往下，可以全部偿还。</figcaption>
</figure>

### ④ 清算：关闭系数、奖励与坏账

当 \(\mathrm{HF} < 1\) 时，任何人都可以调用池子的清算函数：

```solidity
// fragment — Aave v3 IPool
function liquidationCall(
    address collateralAsset,  // WETH
    address debtAsset,        // USDC
    address user,             // the treasury's address
    uint256 debtToCover,      // up to the close factor
    bool receiveAToken        // take aWETH instead of WETH
) external;
```

清算人替借款人还掉一部分负债，拿走价值等于这笔还款加上奖励的抵押品：

$$
\text{seized} = \text{repay} \times (1 + b), \qquad \mathrm{HF}' = \frac{(C - \text{seized}) \cdot \mathrm{LT}}{D - \text{repay}}
$$

其中 \(b\) 是清算奖励，\(C\) 和 \(D\) 是清算前的抵押品与负债，\(\mathrm{HF}'\) 是清算后的健康因子。一次最多能还多少，叫**关闭系数**（close factor）。自 Aave v3.3 起：当 \(\mathrm{HF} > 0.95\) 且抵押品和负债都不少于 2,000 美元时，最多偿还负债的 50%；当 \(\mathrm{HF} \le 0.95\) 或任一边少于 2,000 美元时，最多 100%。部分清算之后每一边还必须至少剩 1,000 美元，免得留下没人愿意清算的零头。

> [!EXAMPLE] ETH 在 1,800 美元：一次部分清算
> 抵押品 18,000 美元，负债 15,000 美元，\(\mathrm{HF} = 0.99\)。关闭系数是 50%，于是清算人偿还 **7,500 美元**，拿走 \(7{,}500 \times 1.05 = \$7{,}875\) 的 ETH——4.375 ETH——扣 Gas 前赚 **375 美元**。金库剩下 5.625 ETH 和 7,500 美元负债，\(\mathrm{HF}' = \dfrac{10{,}125 \times 0.825}{7{,}500} = 1.114\)，新的清算价是 1,616.16 美元。金库的代价：375 美元的奖励，外加在接近底部的位置卖掉了 4.375 ETH。

清算人的报酬就是奖励，他们为此竞争：机器人盯着每一个仓位和预言机，抢着在价格更新后的那个区块里第一个出手——这是 MEV 的一种（见 [[mev]]）。清算人不需要自有资金：用闪电贷筹来还款，把拿到的 ETH 换成 USDC，在同一笔交易里还掉闪电贷即可。

当抵押品贬值的速度快过清算人的反应速度时，就会出现**坏账**（bad debt）。假设 ETH 从 1,818 美元上方直接跳空到 1,400 美元，中间没有任何清算落地。抵押品只值 14,000 美元，\(\mathrm{HF} = 0.77\)，关闭系数是 100%——可是要拿走 \(D \times 1.05 = \$15{,}750\) 的抵押品，而抵押品根本没有那么多。清算人拿走全部 14,000 美元的 ETH，只抵掉 \(14{,}000 / 1.05 = \$13{,}333.33\) 的负债，剩下 **1,666.67 美元**的负债背后空无一物。这笔损失总得有人承担：存款人，或者某个兜底机制。Aave 的做法是自 2025 年 6 月上线的 Umbrella 系统：销毁质押的 aToken 或 GHO 来填补坏账。

> [!WARN] 清算会自我强化
> 清算人拿到 ETH 通常会卖掉，压低 ETH 价格，又把更多仓位推到 \(\mathrm{HF} = 1\) 以下，引发更多抛售。2025 年 10 月 10–11 日，整个加密市场被清算的仓位超过 190 亿美元，是有记录以来最大的一次连锁清算。金库的借款要离清算线远一点、盯紧它、尽早还款或补充抵押品；[[defi-attacks]] 会给这种连锁反应建模。

### ⑤ 风控工具与市场设计：隔离模式、效率模式、Morpho、循环借贷

池子并不是一视同仁地上架所有资产。Aave 用了几种工具：

- **存款上限和借款上限**：限制一种资产能进入池子多少、能被借出多少，从而限定这种资产的价格出错时能造成多大伤害。
- **隔离模式**（isolation mode）：新上架或风险较高的抵押品，只能用来借指定的几种稳定币，而且有总负债上限，不能和别的抵押品混用。
- **效率模式**（e-mode）：当抵押品和负债同涨同跌时——ETH 对流动性质押 ETH，或者一种稳定币对另一种——池子在这个类别内允许高得多的 LTV 和清算阈值。

**Morpho** 走了另一条路。Morpho Blue 不做一个装着许多资产的大池子，而是创建**相互隔离的市场**，每个市场由五个不可更改的参数定义：借出代币、抵押代币、预言机、利率模型和清算 LTV（LLTV）。LLTV 只能从一张固定清单里选（38.5%、62.5%、77%、86%、91.5%、94.5%、96.5%、98%）。清算人最多可以偿还 100% 的负债，获得的激励是

$$
\mathrm{LIF} = \min\!\left(1.15,\ \frac{1}{0.3 \cdot \mathrm{LLTV} + 0.7}\right)
$$

其中 \(\mathrm{LIF}\) 是清算激励系数（每偿还一单位负债能拿走的抵押品）。LLTV 为 86% 时，\(\mathrm{LIF} = 1/0.958 = 1.044\)，即 4.4% 的奖励；LLTV 越接近 100%，奖励越小。在这些市场之上，由策展人（curator）运营的**金库**决定存款人的钱借给哪些市场——风险于是从协议转移到了策展人的判断上。

最后是**循环借贷**（looping）：存入 ETH，借出 USDC，买更多 ETH，再存进去，如此反复。每一轮都把新存入价值的 \(r\) 再借出来，最终的敞口是

$$
E = \frac{C_0}{1 - r}
$$

其中 \(C_0\) 是起始抵押品，\(r\) 是每轮再借出的比例。\(r = 1/2\) 时，金库会持有 20 ETH、负债 27,000 美元（\(\mathrm{HF} = 1.65\)，清算价 1,636.36 美元）；\(r = 2/3\) 时，持有 30 ETH、负债 54,000 美元（\(\mathrm{HF} = 1.24\)，清算价 2,181.82 美元，只比现价低 19.2%）。循环借贷同时放大敞口和脆弱性；[[restaking]] 会讲它怎样被用来放大质押收益。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 截至 2026 年 9 月 27 日的借贷市场
> - **规模。** DefiLlama 借贷类别共有 552 亿美元存款（TVL），借出 310 亿美元。Aave v3 加 v4 约占 TVL 的 34%、借款的 42%；Morpho 约占 20% 和 18%。
> - **Aave。** v3 锁仓 183 亿美元，低于 2025 年 10 月 7 日 454 亿美元的峰值。**Aave v4** 自 2026 年 3 月 30 日起在以太坊上线，采用“枢纽—辐条”设计（Core、Prime、Plus 三个流动性枢纽；辐条包括 Lido、EtherFi、Kelp、Ethena、Lombard 等），TVL 6.37 亿美元。Aave 的稳定币 GHO 约 6.98 亿美元。
> - **Morpho** 的 TVL 创下 110.8 亿美元的纪录，借出 54.3 亿美元（DefiLlama；Morpho 自己报告 2026 年 8 月存款 140 亿美元）。Coinbase 自 2025 年 1 月起通过 Base 上的 Morpho 提供以 BTC 抵押借 USDC 的服务；Morpho 的固定利率、固定期限产品于 2026 年 7 月 21 日在 Base 上线。
> - **其余。** SparkLend TVL 56.5 亿美元（借出 28.4 亿美元），Maple 30 亿美元，Compound v3 15.2 亿美元。
> - **压力测试。** 2026 年 4 月 18 日，一条伪造的跨链消息放出了 116,500 枚 rsETH，其中 89,567 枚被存进 Aave v3，用来借出 WETH 和 wstETH。Aave 冻结了相关市场，据估计面临 1.23 亿到 2.3 亿美元的潜在坏账；它的代币回购自 2026 年 4 月 19 日起暂停。

对 Harbor 的金库来说，实用规则很简短：借得远低于上限（金库的 1.485 留出了 32.7% 的缓冲），在健康因子约 1.3 时设警报，备好 USDC 随时还款，记住利率是浮动的、可能冲过拐点，永远不要拿金库的钱做循环借贷。

## @analogy
回到那家没有店员的当铺，现在墙上贴满了全部规则。你押下一块金表——金库的 ETH——借走远低于它价值的现金。店里没有鉴定师；墙上有一只钟，由外面的一家服务供数，显示金表此刻能卖多少钱。另一块牌子写着利率，钱柜快空的时候它会猛涨，好让存钱的人愿意再存、借钱的人赶紧还一些。一旦钟上显示，你的表按价值的 82.5% 计算已经不够抵你欠的钱，规则就启动：任何路人都可以替你还掉一半借款，拿走比他付出多 5% 的金表价值。他们来得很快，因为那 5% 是白捡的钱。

大部分都能一一对应。存钱的人是存款人，钱柜空到什么程度是利用率，路人是清算人，5% 是清算奖励，“一半借款”是关闭系数。“没人问你是谁”这条规则就是超额抵押：一笔永远小于抵押品价值的贷款，不需要信任。

这个比喻在最要紧的地方失效。真正的当铺会给你打个电话、给一段宽限期；这里的变卖可能就发生在下一个区块，价格由公式决定。墙上的钟是预言机，它要是滞后、跳变或配置错误，健康的表会被卖掉，该卖的反而没卖。而如果金表的价格一夜崩盘，当铺手里的表可能还不值借出去的现金——这就是坏账，总得有人、在某个地方把它吞下去。

## @misconceptions
- **“DeFi 借贷需要信用分。”** —— 它需要的是抵押品。每笔贷款都小于背后的抵押品，所以协议永远不需要知道借款人是谁——也没法把钱借给一个没有资产的人。
- **“一被清算，抵押品就全没了。”** —— 通常只没一部分。只要 \(\mathrm{HF} > 0.95\)，每次清算最多偿还一半负债，你损失的大约是被偿还的金额加上奖励，其余仍然是你的。
- **“健康因子正好等于 1 没问题。”** —— 1 就是那条线本身。利息累积或者价格小小一动，就会跌破，清算人会在同一个区块里出手。
- **“LTV 和清算阈值是同一个数。”** —— LTV 限制你能借多少；清算阈值决定你什么时候被清算。两者之间的差距（Aave 的 WETH 是 80.5% 对 83%）就是缓冲。
- **“借款利率在借钱那一刻就定死了。”** —— 池子的利率是浮动的，跟着利用率走；越过拐点五个百分点，利率就可能翻上好几倍。固定利率产品另外存在，比如 2026 年在 Base 上线的 Morpho 定期贷款。
- **“存款人拿到的就是借款人付的利率。”** —— 存款人拿到的是 \(r_b \cdot U \cdot (1 - \mathrm{rf})\)：利用率 90%、借款利率 4%、储备金系数 10% 时是 3.24%。

## @takeaways
- 因为每笔贷款都是超额抵押的，池化借贷让任何人都能存款或借款，无需身份；利用率 \(U = B/S\) 驱动利率。
- 拐点利率模型让利率在最优利用率之前保持低位，之后陡峭上升；存款人赚 \(r_b \cdot U \cdot (1 - \mathrm{rf})\)。
- 健康因子 \(\sum C_i \mathrm{LT}_i / D\) 概括了一个仓位：金库用 10 ETH 借 15,000 USDC，健康因子 1.485，清算价 1,818.18 美元。
- 清算人偿还部分负债，换取抵押品加奖励（Aave 自 v3.3 起关闭系数为 50% 或 100%）；突然的跳空可能留下坏账，由存款人或兜底机制承担。
- 隔离模式、效率模式、上限和 Morpho 的隔离市场，都是为特定资产的风险定价的方式；循环借贷放大敞口，也把清算价拉得更近。

## @quiz
1. 金库有 10 ETH 抵押品（LT 82.5%），欠 15,000 USDC。ETH 跌到 2,000 美元，健康因子是多少？
   - [ ] 1.485
   - [ ] 0.75
   - [x] 1.10
   - [ ] 1.33
   > \(\mathrm{HF} = 20{,}000 \times 0.825 / 15{,}000 = 1.10\)。仍在 1 以上，但价格现在只比 1,818.18 美元的清算线高 9%。
2. 在 1,800 美元时，金库的健康因子是 0.99，关闭系数 50%。清算人以 5% 的奖励偿还 7,500 美元负债。它能拿到多少 ETH？
   - [ ] 价值 7,500 美元，4.17 ETH
   - [x] 价值 7,875 美元，4.375 ETH
   - [ ] 全部 10 ETH
   - [ ] 价值 15,750 美元，8.75 ETH
   > 拿走的 = 还款 × 1.05 = 7,875 美元，\(7{,}875 / 1{,}800 = 4.375\) ETH。清算人扣 Gas 前赚 375 美元；金库的健康因子回到 1.114。
3. 在本课的利率模型里（拐点 90%，斜率 4% 和 60%），利用率从 90% 升到 95%。借款利率会怎样？为什么要这样设计？
   - [ ] 从 4% 升到约 4.2%，因为曲线是直线
   - [ ] 保持 4% 不变，因为利率只在治理投票时调整
   - [x] 从 4% 跳到 34%，为的是在池子被借空之前吸引新存款、逼借款人还钱
   - [ ] 反而下降，因为借得越多，可分的利息越多
   > 越过拐点后，最后 10% 的利用率对应 60% 的斜率：\(4\% + 60\% \times 5/10 = 34\%\)。陡峭的这一段保护池子剩余的流动性，让存款人仍然取得出钱。
4. 利用率 90% 时借款人付 4%，储备金系数 10%。存款人赚多少？
   - [ ] 4%
   - [ ] 3.6%
   - [x] 3.24%
   - [ ] 0.4%
   > \(r_s = 4\% \times 0.9 \times (1 - 0.1) = 3.24\%\)。池子里只有 90% 在生息，协议还要从利息里拿走十分之一。
5. 借贷池什么时候会出现坏账？
   - [ ] 每当有仓位被清算时
   - [ ] 当利用率达到 100% 时
   - [x] 当抵押品价值在清算完成之前就跌到负债以下时，比如价格突然跳空
   - [ ] 当借款人一个月没付利息时
   > 只有当抵押品足以覆盖负债加奖励时，清算才行得通。价格从 1,818 美元上方跳空到 1,400 美元，金库的抵押品只剩 14,000 美元，对着 15,000 美元的负债：清算人拿走全部抵押品之后，还有 1,666.67 美元的负债背后空空如也。
6. 金库用循环借贷把 10 ETH 放大到 30 ETH 的敞口，负债 54,000 美元。它的清算价会怎样？
   - [ ] 保持 1,818.18 美元不变，因为 LT 没变
   - [ ] 降到 1,636.36 美元
   - [x] 升到 2,181.82 美元，只比 2,700 美元低 19.2%
   - [ ] 升到 2,700 美元，所以循环仓位会立即被清算
   > \(P_{\text{liq}} = 54{,}000 / (30 \times 0.825) = \$2{,}181.82\)。循环借贷把敞口放大到三倍，也把清算线拉到离现价近得多的地方。

## @further
- [Aave：清算（帮助中心）](https://aave.com/help/borrowing/liquidations) —— 协议自己对健康因子、关闭系数和奖励的解释。
- [Aave v4 在以太坊上线（2026 年 3 月）](https://aave.com/blog/aave-v4-live-ethereum) —— 枢纽、辐条，以及 v4 的其余改动。
- [Aave v3 核心合约（GitHub）](https://github.com/aave/aave-v3-core) —— `Pool`、利率策略和清算逻辑。
- [Morpho 文档：Morpho Blue 市场](https://docs.morpho.org/learn/concepts/blue) —— 由五个参数定义的隔离市场，以及 LLTV 清单。
- [Morpho 文档：清算](https://docs.morpho.org/learn/concepts/liquidation) —— 上文用到的清算激励公式。
- [Aave 治理论坛：rsETH 事件](https://governance.aave.com/t/24580) —— 2026 年 4 月，一次跨链桥攻击怎样变成借贷市场的紧急事件。

## @next
金库现在要付利息了，而雷米的池子每笔交易给 LP 付 0.30%。可是套利者每个区块都来啄一口之后，LP 真的比拿着不动赚得多吗？[[lp-economics]] 来算这笔账：手续费、无常损失，以及相对再平衡的损失（LVR）。
