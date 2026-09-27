---
id: intents
prereqs: mev, amm, token-features
demo: intents
---

# 意图与求解器：说出目标，让别人竞价

## @hook
在 [[mev]] 里，萨姆用 10,000 USDC 买 HBR 的那笔交易是一张“操作清单”——走这个路由、这个池子、这条路径——马洛里在内存池里读到它，插到了前面。意图（intent）把顺序倒过来：萨姆只签结果（“用 10,000 USDC 换至少 448,772 HBR，十分钟内有效”），由专业的求解器竞相做得更好。这一次，萨姆拿到 471,438 HBR。

## @bridge
[[mev]] 讲了一笔交易在公开处排队时会发生什么：搜索者、构建者和马洛里的夹子，都在萨姆之前拿到了钱。[[amm]] 给了我们价格曲线，[[token-features]] 说明了一个签名（permit）不必由持有人发交易也能转动代币。这一课把这几块拼起来：一份锁定结果的签名订单，加上一场决定由谁来执行的拍卖。这一课落在第 ④ 个观念：激励——替你成交的人是拿报酬的，那就让他们为你竞争；同时依靠第 ③ 个观念：所有权——你的签名只授权一个结果，别的什么都不授权。

## @intuition
萨姆买 HBR，有两种方式。

**交易的方式。** 萨姆的钱包拼出一次对路由合约的调用：通过 HBR/USDC 池把 10,000 USDC 换成 HBR，最少接受 448,772 HBR（1% 滑点），结果发给萨姆。萨姆签名、广播。这次调用是公开的：谁都能读到路径、模拟执行，算出那 1% 留下了多大空间。在 [[mev]] 里，马洛里正是这么做的——先买，让萨姆在更差的价格成交，紧接着卖掉——萨姆拿到 448,772.39 HBR，恰好是萨姆自己允许的底线，马洛里赚走约 106 美元。

**意图的方式。** 萨姆签的是一条*消息*，不是一笔交易：“我卖出 10,000 USDC，至少要 448,772 HBR，发给我，十分钟内有效。”萨姆不指定池子、不指定路由、不指定路径，也不付 Gas。这条消息被送进一场拍卖。**求解器**（solver）——交易公司运行的、专门负责执行的程序——各自寻找最好的成交方式：在多个池子之间拆单、动用自己的库存，或者把萨姆和一个正好想做反向交易的人撮合在一起。能交付最多的求解器赢得执行权。在链上，一个**结算合约**会核对萨姆的签名、截止时间和底线；只要萨姆收到的少于 448,772 HBR，整笔结算就回滚。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="交易暴露路径；意图只暴露结果，并让求解器竞争">
<defs><marker id="intents-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">交易：你来指定路径</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">意图：你只签结果</text>
<line x1="340" y1="8" x2="340" y2="262" class="fx-line-muted fx-dash"/>
<rect x="95" y="36" width="150" height="32" rx="8" class="fx-hl"/><text x="170" y="57" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<line x1="170" y1="68" x2="170" y2="88" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="60" y="90" width="220" height="42" rx="8" class="fx-box"/><text x="170" y="107" text-anchor="middle" class="fx-t-sm">router.swap(10,000 USDC,</text><text x="170" y="123" text-anchor="middle" class="fx-t-sm">path USDC → HBR, min 448,772)</text>
<line x1="130" y1="132" x2="115" y2="152" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="30" y="154" width="150" height="32" rx="8" class="fx-box2"/><text x="105" y="175" text-anchor="middle" class="fx-t">公开内存池</text>
<rect x="196" y="154" width="124" height="32" rx="8" class="fx-bad"/><text x="258" y="175" text-anchor="middle" class="fx-t-b">马洛里看见了</text>
<line x1="105" y1="186" x2="150" y2="210" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="60" y="212" width="220" height="34" rx="8" class="fx-box"/><text x="170" y="234" text-anchor="middle" class="fx-t-bad">池子 → 448,772.39 HBR</text>
<rect x="435" y="36" width="150" height="32" rx="8" class="fx-hl"/><text x="510" y="57" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<line x1="510" y1="68" x2="510" y2="88" class="fx-line" marker-end="url(#intents-ah)"/>
<rect x="385" y="90" width="250" height="42" rx="8" class="fx-ok"/><text x="510" y="107" text-anchor="middle" class="fx-t-sm">签名订单：卖出 10,000 USDC，</text><text x="510" y="123" text-anchor="middle" class="fx-t-sm">收到 ≥ 448,772 HBR，10 分钟内有效</text>
<line x1="510" y1="132" x2="510" y2="152" class="fx-line" marker-end="url(#intents-ah)"/><text x="520" y="147" class="fx-t-sm">求解器竞价</text>
<rect x="360" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="406" y="175" text-anchor="middle" class="fx-t">求解器 A</text>
<rect x="464" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="510" y="175" text-anchor="middle" class="fx-t">求解器 B</text>
<rect x="568" y="154" width="92" height="32" rx="8" class="fx-box2"/><text x="614" y="175" text-anchor="middle" class="fx-t">求解器 C</text>
<line x1="510" y1="186" x2="510" y2="210" class="fx-line-ok" marker-end="url(#intents-ah)"/>
<rect x="370" y="212" width="280" height="34" rx="8" class="fx-ok"/><text x="510" y="234" text-anchor="middle" class="fx-t-ok">结算合约核对 → 471,437.66 HBR</text>
</svg>
<figcaption>图 1 · 左：一笔交易暴露了自己的路线，任何读内存池的人都能围着它做交易。右：意图只暴露萨姆付出什么、最少接受什么；求解器竞相超过这条底线，结算合约拒绝任何低于底线的结果。</figcaption>
</figure>

这对萨姆有什么好处？三点。**竞争**：过去被搜索者拿走的那部分价值，现在归向“能给萨姆最多”的求解器，而求解器为了赢，会把它让回给萨姆。**风险外包**：Gas 由求解器付，计划落空的损失也由求解器承担。**撮合**：两个想做反向交易的用户可以直接成交，根本不必付池子的价格冲击。

> [!REMI] 一个批次，两位满意的交易者
> 就在同样的几秒钟里，Harbor 的金库 Safe 要卖出 200,000 HBR，换 USDC 付服务器账单（底线：至少 3,800 USDC）。一个求解器同时看到这两张订单，把它们撮合起来：萨姆的一部分 USDC 直接付给金库，只有剩下的部分才去碰池子。批次里的所有人按同一个价格成交：每 HBR \(p = \$0.0212117\)。萨姆收到 **471,437.66 HBR**（单独走池子是 453,305.45，被夹是 448,772.39）；金库收到 **4,242.34 USDC**（单独走池子是 3,835.06）。真正流经池子的只有 5,757.66 USDC。

亲手签一次萨姆的订单。下面的哈希和签名，都是用萨姆的教学密钥（公开可见，切勿存入资金）在浏览器里现算的：

::demo[intents-order]

> [!THINK] 马洛里把夹子里那两笔交易——用 528.54 USDC 买 HBR、卖出 26,209.40 HBR——原样塞进萨姆所在的批次。马洛里能赚多少？
> 先猜，再点开答案。
> ---
> 一分钱也赚不到。夹子需要“之前”和“之后”，而批次里两者都没有：同一交易对的所有交易都按同一个统一价格 \(p\) 成交。马洛里付 528.54 USDC，收到 \(528.54/p\) 个 HBR；卖出 26,209.40 HBR，收到 \(26{,}209.40\,p\) 个 USDC。按 \(p\) 估值，收益是 \((26{,}209.40\,p - 528.54) + p\,(528.54/p - 26{,}209.40) = 0\)，扣手续费之前恰好为零，算上手续费就是亏损。（萨姆甚至还略占便宜：马洛里多卖出的 HBR 增加了可撮合的流动性。）

这一课拆成六块：

- ① 意图的解剖：萨姆签了什么，合约核对什么
- ② 批量拍卖：需求双重巧合与统一价格
- ③ 荷兰式拍卖：价格一路下降，直到有人成交
- ④ 跨链意图：填单方先垫钱，事后再结算
- ⑤ 你仍然在信任什么：求解器、拍卖方和你自己的签名
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 意图的解剖：萨姆签了什么，合约核对什么

**意图**是一份签了名的、对最终状态的约束声明——你付出什么、最少接受什么、谁来收、截止何时——至于路径，交给别人。以太坊上用得最广的格式是 CoW Protocol 的订单，一个有 12 个字段的 EIP-712 结构（这里为了排版加了换行、逗号后加了空格，真实的类型字符串里两者都没有）：

```text
Order(
  address sellToken, address buyToken, address receiver,
  uint256 sellAmount, uint256 buyAmount, uint32 validTo,
  bytes32 appData, uint256 feeAmount, string kind,
  bool partiallyFillable,
  string sellTokenBalance, string buyTokenBalance)
```

对这个字符串做 Keccak-256，得到类型哈希 `0xd5a25ba2…fc17e489`，正是 CoW 结算合约里写死的那个常量。萨姆填的值：

| 字段 | 萨姆的值 | 含义 |
|---|---|---|
| `sellToken` | Base 上的 USDC `0x8335…2913` | 萨姆付出什么 |
| `buyToken` | Base 上的 HBR `0x81e2…DB18` = `createAddress(Remi, 1)` | 萨姆想要什么 |
| `receiver` | 萨姆 `0x427a…9081` | 谁收 HBR |
| `sellAmount` | `10000000000` | 10,000 USDC，按 6 位小数计 |
| `buyAmount` | \(448{,}772 \times 10^{18}\) | 底线：448,772 HBR（18 位小数） |
| `validTo` | `1790000600` | 十分钟后的一个 Unix 时间 |
| `kind` | `"sell"` | 正好卖出 10,000，至少收到底线 |
| `partiallyFillable` | `false` | 要么全部成交，要么不成交 |

钱包对订单做哈希的方式，和 [[token-features]] 里对 permit 做哈希完全一样：

$$
\begin{aligned}
\text{摘要} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{订单})\big)
\end{aligned}
$$

其中 \(\|\) 表示把字节拼接起来；**域分隔符**哈希的是协议名称（`"Gnosis Protocol"`）、版本（`"v2"`）、链 ID 和结算合约地址；**hashStruct** 把类型哈希和 12 个字段值一起哈希。对萨姆的订单，引擎算出的域分隔符是 `0xd72f…7b4b`，结构哈希是 `0xa681…49e9`，摘要是 `0x0e69…e70a`；萨姆对这个摘要的签名恢复出来正是 `0x427a…9081`。改动订单里的任何一个字节——收款人、底线、截止时间——恢复出来的签名者就变成了别人，合约会拒绝。

结算时，合约对批次里的每一张订单 \(i\) 核对：签名有效，\(t \le \text{validTo}_i\)，订单没有被成交过，以及限价条件：

$$
\frac{\text{received}_i}{\text{paid}_i} \;\ge\; \frac{\text{buyAmount}_i}{\text{sellAmount}_i}
$$

\(\text{buyAmount}_i / \text{sellAmount}_i\) 是用户签下的最差兑换率，\(\text{received}_i / \text{paid}_i\) 是求解器实际交付的兑换率。对萨姆来说，\(448{,}772 / 10{,}000 = 44.8772\) HBR/USDC，也就是每 HBR 最多付 \(10{,}000 / 448{,}772 = \$0.022283\)。求解器交付的、高出底线的那部分，就是用户的**盈余**（surplus）：

$$
\text{surplus}_i = \text{received}_i - \text{buyAmount}_i
$$

求解器比拼的是盈余；用户的底线是最坏情况，而不是预期情况。

> [!WARN] 一张订单就是一份花钱的许可
> 结算合约之所以能动萨姆的 USDC，是因为萨姆事先给过它一次授权（UniswapX 用 Permit2 做同样的事）。从那以后，**任何一张有效的签名订单都等于钱**。钓鱼网页可以请萨姆“签一条登录消息”，其实那是一张订单：把萨姆的 USDC 全部卖掉，只换 1 wei 的某种代币，`receiver` 写成马洛里。求解器会很乐意执行它——签名完全有效。签名前先读收款人和底线，就像 [[staying-safe]] 里教的那样。

### ② 批量拍卖：需求双重巧合与统一价格

CoW Protocol 把一小段时间内的订单收集成一场**批量拍卖**（batch auction）。求解器为整个批次计算完整的结算方案；协议选出给用户盈余最多的那一个；胜出者把方案提交上链，并支付 Gas。每个方案都受两条规则约束：

1. **限价必须满足。** 任何订单都不能低于它签下的底线成交。
2. **统一清算价格。** 同一批次里交易同一交易对的所有订单，成交价相同。

协议名字来自**需求双重巧合**（coincidence of wants，CoW）：一个用户卖的恰好是另一个用户要买的，他们就可以彼此成交，只有差额才需要外部流动性。设买方一共带来 \(U\) 个 USDC，卖方带来 \(H\) 个 HBR，所有人按价格 \(p\)（每 HBR 多少 USDC）成交，求解器把剩下的 \(R\) 个 USDC 送进池子，池子吐出 \(A(R)\) 个 HBR。结算必须在两种代币上都收支平衡：

$$
\begin{aligned}
U &= p\,H + R && \text{（USDC 进 = USDC 出）} \\
U / p &= H + A(R) && \text{（HBR 出 = HBR 进）}
\end{aligned}
$$

其中 \(A(\cdot)\) 是 [[amm]] 里的恒定乘积输出函数。用第一行除以第二行：只要求解器用到了池子（\(R > 0\)），就有

$$
p = \frac{R}{A(R)}
$$

——**统一价格等于池子在“剩余部分”上的平均成交价**。被撮合的那部分既不付价格冲击，也不付池子手续费。

> [!EXAMPLE] 萨姆和金库在同一个批次里
> \(U = 10{,}000\)，\(H = 200{,}000\)，池子 5,000,000 HBR / 100,000 USDC，手续费 0.30%。解这两个方程得到 \(p = 0.0212117\)，\(R = 5{,}757.66\) USDC，\(A(R) = 271{,}437.66\) HBR。
> - 萨姆收到 \(10{,}000 / p = 471{,}437.66\) HBR，盈余 \(471{,}437.66 - 448{,}772 = 22{,}665.66\) HBR，按 \(p\) 约合 \(\$480.78\)。单独走池子只能拿到 453,305.45——批次多给了整整 4.0%。
> - 金库收到 \(200{,}000 \times p = 4{,}242.34\) USDC，比 3,800 的底线多出 \(\$442.34\)。单独走池子是 3,835.06。
> - 撮合量：萨姆 10,000 USDC 中的 \(4{,}242.34\)（42%）。付给 LP 的手续费是 \(\$17.27\)，而两边各自单独交易要付 \(\$30.00 + \$12.73 = \$42.73\)。

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="需求双重巧合：萨姆和金库经由结算合约彼此成交，只有剩余部分进入池子">
<defs><marker id="intents-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="52" width="150" height="62" rx="10" class="fx-hl"/><text x="95" y="78" text-anchor="middle" class="fx-t-b">萨姆</text><text x="95" y="98" text-anchor="middle" class="fx-t-sm">买 HBR</text>
<rect x="255" y="52" width="170" height="62" rx="10" class="fx-box"/><text x="340" y="76" text-anchor="middle" class="fx-t-b">结算合约</text><text x="340" y="96" text-anchor="middle" class="fx-t-hl">p = $0.0212117</text>
<rect x="510" y="52" width="150" height="62" rx="10" class="fx-gold"/><text x="585" y="78" text-anchor="middle" class="fx-t-b">Harbor 金库</text><text x="585" y="98" text-anchor="middle" class="fx-t-sm">卖 HBR</text>
<line x1="170" y1="68" x2="252" y2="68" class="fx-line" marker-end="url(#intents-ah2)"/><text x="211" y="60" text-anchor="middle" class="fx-t-sm">10,000 USDC</text>
<line x1="255" y1="100" x2="173" y2="100" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="211" y="128" text-anchor="middle" class="fx-t-ok">471,437.66 HBR</text>
<line x1="510" y1="68" x2="428" y2="68" class="fx-line" marker-end="url(#intents-ah2)"/><text x="469" y="60" text-anchor="middle" class="fx-t-sm">200,000 HBR</text>
<line x1="425" y1="100" x2="507" y2="100" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="469" y="128" text-anchor="middle" class="fx-t-ok">4,242.34 USDC</text>
<rect x="255" y="176" width="170" height="50" rx="10" class="fx-box2"/><text x="340" y="198" text-anchor="middle" class="fx-t-b">HBR/USDC 池</text><text x="340" y="215" text-anchor="middle" class="fx-t-sm">只接剩余部分</text>
<line x1="310" y1="114" x2="310" y2="173" class="fx-line" marker-end="url(#intents-ah2)"/><text x="302" y="150" text-anchor="end" class="fx-t-sm">5,757.66 USDC</text>
<line x1="370" y1="176" x2="370" y2="117" class="fx-line-ok" marker-end="url(#intents-ah2)"/><text x="378" y="150" class="fx-t-sm">271,437.66 HBR</text>
<text x="20" y="24" class="fx-t-sm">直接撮合：4,242.34 USDC ↔ 200,000 HBR（不付池子手续费，没有价格冲击）</text>
</svg>
<figcaption>图 2 · 需求双重巧合。结算合约把金库的 HBR 交给萨姆，把萨姆的一部分 USDC 交给金库；只有 5,757.66 USDC 的差额和池子成交。所有人按同一个价格 \(p\) 成交，它等于池子在这笔剩余上的平均价格。</figcaption>
</figure>

统一价格也正是批次让夹子无处下手的原因。夹子赚的是受害者成交*前后*的价差。批次里只有一个价格，所以任何“先买后卖”的组合在这个价格上都正好为零——上面思考框里马洛里的两笔交易就是这样。竞争被抬到了更高一层：求解器争夺的是整个批次，协议按它们返还给用户的盈余打分。

> [!DEEP] 为什么平衡方程有两个解
> 如果求解器完全不用池子（\(R = 0\)），USDC 方程给出 \(p = U/H = \$0.05\)：所有人只在彼此之间成交。这也能让批次平衡——但在 \(\$0.05\) 这个价格上，萨姆的底线（每 HBR 最多 \(\$0.022283\)）被违反，所以这个方案无效。排除它的正是限价。当双方的底线都允许纯撮合时，求解器按盈余比较方案；下面的演示用的是一条简单规则：“先撮合，差额送进池子”。

### ③ 荷兰式拍卖：价格一路下降，直到有人成交

UniswapX（2023 年 7 月 17 日上线）和 1inch Fusion 用的是另一种拍卖。交换者签一张订单，它要求的输出量随时间**衰减**：从一个慷慨的起始量一路降到底线。第三方**填单方**（filler）盯着这张订单，谁先按当时的数量成交，谁就赢。Gas 由填单方付；交换者在链上唯一要做的，是一次性的 Permit2 授权；而且填单方从自己的库存或路由里付货，没有一笔公开的兑换可供夹击。衰减是线性的：

$$
\text{out}(t) = \text{out}_{\text{start}} - \big(\text{out}_{\text{start}} - \text{out}_{\text{end}}\big)\,\frac{t - t_s}{t_e - t_s}, \qquad t_s \le t \le t_e
$$

其中 \(\text{out}(t)\) 是填单方在时刻 \(t\) 必须交付的数量，\(t_s\)、\(t_e\) 是衰减的起止时刻，\(\text{out}_{\text{start}}\) 是开盘报价，\(\text{out}_{\text{end}}\) 是底线。\(t_s\) 之前订单要求起始量；\(t_e\) 之后一直要求底线，直到过期。

> [!EXAMPLE] 把萨姆的订单做成荷兰式拍卖
> 起始 472,000 HBR，终点 448,772 HBR，衰减 120 秒 = 60 个 Base 区块，所以每个区块要价下降 \((472{,}000 - 448{,}772)/60 = 387.13\) HBR（约 8.21 美元）。两个填单方：一个路由器能通过池子交付 453,300 HBR；一家持有 HBR 库存的交易公司最多能有利可图地交付 466,000。
> - 如果这家公司一有利润就成交：第 \(\lceil (472{,}000 - 466{,}000)/387.13 \rceil = 16\) 个区块，要价 465,805.87 HBR。萨姆的盈余是 17,033.87 HBR；公司的利润不超过一个台阶。
> - 如果公司知道唯一的对手就是那个路由器，它可以一直等到第 48 个区块（要价 453,417.60），赶在路由器第 49 个区块能成交之前出手。萨姆只比池子价格多拿一点点。
> - 如果根本没有对手，公司可以一直等到底线 448,772。

这就是荷兰式拍卖的全部经济学：它能找出最好的填单方，但**萨姆拿到多少，取决于第二名逼得有多紧**。自己试试：

::demo[intents-dutch]

| | 批量拍卖（CoW） | 荷兰式拍卖（UniswapX、Fusion） | 普通兑换 |
|---|---|---|---|
| 谁来找路径 | 求解器，按批次 | 填单方，按订单 | 你的钱包 |
| 价格发现 | 求解器为整批出价盈余 | 要价下降，直到最好的填单方接手 | 池子的曲线 |
| 被夹风险 | 批次内没有 | 没有（填单方从库存付货） | 公开时有 |
| Gas | 求解器付 | 填单方付 | 你付 |
| 额外本事 | 需求双重巧合，统一价格 | 快、简单，适合跨链 | 无 |

### ④ 跨链意图：填单方先垫钱，事后再结算

用官方通道把 10,000 USDC 从一条链挪到另一条链，可能要等好几天：截至 2026 年 9 月，从 OP Mainnet 提款约需 7 天，从 Base 提款在只有一种证明时需 5 天（TEE 和 ZK 两种证明一致时约 1 天）。**跨链意图**换一种说法：“我在 Base 上锁定 10,000 USDC；一分钟内在 Arbitrum 上付给我至少 9,990 USDC。”一个填单方（Across 叫它**垫付方**，relayer）用自己的库存在几秒内把钱付给萨姆，等这次成交被证明之后，再去源链领走萨姆的存款。萨姆得到速度；填单方因为出借资本、承担风险而收一笔费用：

$$
c \approx V \cdot r \cdot \tau + g + \rho
$$

其中 \(c\) 是填单方的成本，\(V\) 是垫付的金额，\(r\) 是它的年化资金成本，\(\tau\) 是到拿回钱为止的时间（以年计），\(g\) 是目标链的 Gas，\(\rho\) 是对“偿付失败”风险的溢价。取 \(V = 10{,}000\)、\(r = 8\%\)、\(\tau = 2\) 小时：\(10{,}000 \times 0.08 \times 2/8{,}760 = \$0.18\)。若是自己硬等 7 天提款，时间价值的代价是 \(10{,}000 \times 0.08 \times 7/365 = \$15.34\)。**填单方能把好几天的等待换成一笔小费用，是因为它等待的成本比用户低。**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="跨链意图：萨姆在源链存款，垫付方在目标链付款，结算层核验后偿付垫付方">
<defs><marker id="intents-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="34" rx="8" class="fx-hl"/><text x="80" y="32" text-anchor="middle" class="fx-t-b">萨姆</text>
<rect x="160" y="10" width="120" height="34" rx="8" class="fx-box"/><text x="220" y="32" text-anchor="middle" class="fx-t-b">Base 托管合约</text>
<rect x="300" y="10" width="120" height="34" rx="8" class="fx-gold"/><text x="360" y="32" text-anchor="middle" class="fx-t-b">垫付方</text>
<rect x="440" y="10" width="100" height="34" rx="8" class="fx-box"/><text x="490" y="32" text-anchor="middle" class="fx-t-b">Arbitrum</text>
<rect x="556" y="10" width="112" height="34" rx="8" class="fx-box2"/><text x="612" y="32" text-anchor="middle" class="fx-t-b">结算层</text>
<line x1="80" y1="44" x2="80" y2="240" class="fx-line-muted fx-dash"/><line x1="220" y1="44" x2="220" y2="240" class="fx-line-muted fx-dash"/><line x1="360" y1="44" x2="360" y2="240" class="fx-line-muted fx-dash"/><line x1="490" y1="44" x2="490" y2="240" class="fx-line-muted fx-dash"/><line x1="612" y1="44" x2="612" y2="240" class="fx-line-muted fx-dash"/>
<rect x="552" y="120" width="120" height="96" rx="8" class="fx-area-bad fx-dash"/>
<line x1="80" y1="70" x2="217" y2="70" class="fx-line" marker-end="url(#intents-ah3)"/><text x="150" y="63" text-anchor="middle" class="fx-t-sm">① 锁定 10,000 USDC</text>
<line x1="220" y1="96" x2="357" y2="96" class="fx-line-muted fx-dash" marker-end="url(#intents-ah3)"/><text x="290" y="89" text-anchor="middle" class="fx-t-sm">② 垫付方看到存款</text>
<line x1="360" y1="124" x2="487" y2="124" class="fx-line-ok" marker-end="url(#intents-ah3)"/><text x="424" y="117" text-anchor="middle" class="fx-t-ok">③ 几秒内付给萨姆</text>
<line x1="360" y1="160" x2="609" y2="160" class="fx-line" marker-end="url(#intents-ah3)"/><text x="480" y="153" text-anchor="middle" class="fx-t-sm">④ 申请偿付（打包提交）</text>
<rect x="584" y="172" width="56" height="20" rx="4" class="fx-box"/><text x="612" y="186" text-anchor="middle" class="fx-t-bad">挑战期</text>
<line x1="609" y1="214" x2="363" y2="214" class="fx-line" marker-end="url(#intents-ah3)"/><text x="480" y="207" text-anchor="middle" class="fx-t-sm">⑤ 从托管中偿付 + 手续费</text>
</svg>
<figcaption>图 3 · Across 式的跨链意图。萨姆在第 ③ 步就拿到了钱；垫付方要等到第 ⑤ 步。红色虚线框是所有人都必须信任的部分：核验成交的结算层（在 Across 里，是一个带挑战期的乐观预言机）。</figcaption>
</figure>

各家设计的差别，在于第 ④ 步怎么核验：

- **Across**：垫付方响应报价请求（RFQ）、垫出资本，并自选在哪条链上拿回钱；一个“Dataworker”把成交打包，提交给以太坊上的枢纽合约，由 UMA 的乐观预言机保障（任何人都可以在窗口期内对错误的打包提出争议）。它的文档称已跨链转移超过 400 亿美元，覆盖 26 条以上的链。
- **1inch Fusion+**：两条链上各有一个哈希锁定的托管合约（HTLC 思路）：公告、存入、凭秘密取款，或超时后取回；多数兑换在五分钟内完成。
- **NEAR Intents**：求解器完成跨链请求，由 NEAR 上的一个 Verifier 合约结算（链本身见 [[near]]）。
- **ERC-7683**（仍是草案，创建于 2024 年 4 月 11 日）统一了订单结构和结算接口，让任何填单网络都能成交任何应用的跨链订单；Open Intents Framework 是围绕它的开源实现。[[bridges]] 会把这些放到完整的信任光谱上。

### ⑤ 你仍然在信任什么：求解器、拍卖方和你自己的签名

意图并没有消除信任，只是把它挪了地方。下面是它落在哪里。

- **底线有保证，上限没有。** 结算合约保证你的限价；高出多少，取决于竞争。一群懒惰或串通的求解器，可以只给你接近底线的结果，把其余留给自己。所以**把限价设紧，仍然是你的第一道防线**。
- **活性。** 如果没有求解器觉得你的订单有利可图，它就过期作废。你损失的是时间，不是钱。
- **拍卖方。** 在 CoW Protocol 里，一个链下拍卖服务收集订单、组织竞争、宣布胜者；求解器要经过审核，并以一笔保证金担保自己的行为。UniswapX 允许任何填单方参与竞争，同时加入了报价和独占期等功能。合约执行你的限价；竞争是否公平，取决于拍卖方和它的规则。
- **集中度。** 少数几家专业公司完成了大部分意图订单，但没有可以核实的市场份额数据。对手越少，越会出现第 ③ 部分的问题：成交价向底线漂移。
- **信息。** 求解器在执行之前就看到了你的订单。它们改不了条款，却可以围绕送进池子的那部分剩余做交易。像 MEV Blocker 这样的订单流拍卖（用户拿回 90% 的尾随套利利润）就是为了把这部分价值还给用户。
- **跨链结算。** 付钱给用户的是垫付方，但托管和核验合约是代码，代码会出错：DefiLlama 记录了 2026 年 7 月 17 日 Across 的一起约 450 万美元的事件，描述为“伪造的事件日志”（细节未经 Across 确认）。

一句话模型：交易说的是*怎么做*；意图说的是*要什么*。合约保证*要什么*；*怎么做*得好不好，由一场竞争决定——所以**你的结果，最多和它背后的竞争一样好**。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 意图的数字（截至 2026 年 9 月 27 日，除特别说明外来自 DefiLlama）
> - **CoW Swap**：最近 30 天成交 33.8 亿美元，最近一年 628.6 亿美元，累计 1,834 亿美元。所有 DEX 聚合器 30 天合计 724 亿美元（Jupiter 148 亿、0x 103 亿、KyberSwap 84 亿），所以批量拍卖只是若干条路线之一。
> - **NEAR Intents**：30 天 44.9 亿美元，一年 298 亿美元，累计约 312 亿美元（2024 年 11 月起公测）——而锁仓只有约 2.7 亿美元，因为意图是让价值流动，而不是把它存着。
> - **Across**：跨链转移超过 400 亿美元，覆盖 26 条以上的链（来自它自己的文档）。
> - **标准**：ERC-7683 仍是草案（它的网站称有 70 个协议支持）；以太坊基金会在 2026 年 3 月建议各 L2 研究 Open Intents Framework；它在 2025 年 11 月提出的“以太坊互操作层”（Ethereum Interop Layer）设想让用户从自己的账户签一次名就完成跨 L2 操作，“不经过垫付方或求解器”——这是提案，不是已上线的标准。
> - 这里不给出 UniswapX 的成交量和求解器的市场份额：没有可以核实的数据。

真实的部分：意图每年已经路由数百亿美元，不怕被夹的批量执行是可行的，跨链成交从几天缩短到几秒。炒作的部分：那些暗示“信任消失了”的“链抽象”口号。信任没有消失——它挪到了求解器、拍卖方和结算合约身上。同样的结构也天然适合软件智能体：智能体说出目标，由一个有竞争的市场去找路径（[[agent-payments]]）。

## @analogy
把意图想成一次公开招标。老办法是：你亲自开车去批发市场，走一条事先公布的路线；一个听到你计划的二道贩子抢先把你要去的那个摊位包下，再加价转卖给你。这就是公开交易和夹子。

招标的办法是：你发出一份密封的需求——“我付 1 万美元，12:10 之前送至少 448,772 件货到我门口。”供应商们竞标。有的从仓库拉货，有的恰好认识一位邻居正想卖你要的东西，干脆把你们俩直接介绍认识。门口有一位公证人，按需求核对交货，只有条件满足才放款。每周一次、所有人按同一个挂牌价成交的集市日，就是批量拍卖；鱼市上拍卖师一路喊低价格、直到有人喊“我要了”，就是荷兰式拍卖；在另一座城市先把钱付给你、之后再来收你押金的快递员，就是跨链填单方。

类比失效的地方：供应商在交货前就看到了你的需求；如果只有两家供应商，他们未必尽力。这里的公证人是代码——不知疲倦、不会受贿，却可能有漏洞。而且在链上，交货和付款发生在同一笔交易里：要么都发生，要么都不发生，所以你永远不会为没到的货付钱。

## @misconceptions
- **“意图消灭了 MEV。”** —— 它把争夺你订单的竞争搬进了一场拍卖，胜者必须把盈余付给你。围绕你的订单依然有价值被提取，只是你留下的更多了；而在批次内部，夹子不复存在。
- **“签意图无害，因为它不是交易。”** —— 一旦结算合约拿到了你的授权，一张有效的签名订单就能被花掉。一张 `receiver` 是别人、底线几乎为零的恶意订单，照样能把你掏空。
- **“求解器可以拿走比我同意的更多。”** —— 结算合约执行你签下的底线、收款人和截止时间。最坏情况恰好就是你的限价，这也是限价依然重要的原因。
- **“统一清算价格意味着人人都付池子的价格。”** —— 被撮合的部分根本不碰池子。只有剩余部分付价格冲击和手续费，而统一价格等于池子在这部分剩余上的平均价格。
- **“荷兰式拍卖总能拿到最好的价格。”** —— 它找得出最好的填单方；你拿到的价格取决于第二名离得多近。只有一个填单方时，预期就是底线。
- **“跨链意图是零风险的即时跨链桥。”** —— 你之所以很快拿到钱，是因为填单方借出了自己的资本并承担等待。托管和核验层仍然可能出错，而它正是所有人都在信任的部分。

## @takeaways
- 意图是一组签了名的、对结果的约束——付出什么、最少接受什么、收款人和截止时间；路径由求解器或填单方选择，Gas 也由它们付。
- 在批量拍卖里，同一交易对的所有订单按一个统一价格成交；被撮合的订单绕开池子，批次内的夹子收益恰好为零。
- 荷兰式拍卖不断降低报价，直到最好的填单方接手；你拿到多少取决于竞争，而不只是机制本身。
- 跨链意图之所以快，是因为填单方垫付资本、承担结算等待，收取大约 \(V r \tau\) 加 Gas 和风险溢价的费用。
- 合约守住你的底线，竞争决定你的上行空间；你的签名就是一份花钱的许可——签之前读清楚。

## @quiz
1. 萨姆签下的 CoW 订单锁定了什么，又把什么留给了别人？
   - [ ] 锁定了池子和路径；HBR 的数量留给求解器决定
   - [x] 锁定了萨姆付出什么、最少接受什么、收款人和截止时间；路径留给求解器
   - [ ] 锁定了萨姆恰好收到多少 HBR；什么都没留
   - [ ] 锁定了 Gas 价格；数量由求解器决定
   > 意图约束的是结果（sellAmount、作为底线的 buyAmount、receiver、validTo），路径是开放的。求解器挑选路由、撮合和库存；结算合约只核对结果是否满足签下的约束。
2. 萨姆在同一个批次里卖出 10,000 USDC 换 HBR，金库卖出 200,000 HBR 换 USDC。为什么只有 5,757.66 USDC 经过池子？
   - [ ] 因为池子只接受 6,000 USDC 以下的交易
   - [ ] 因为求解器把另外 4,242.34 USDC 留作手续费
   - [x] 因为萨姆订单中的 4,242.34 USDC 按统一价格直接付给了金库，换取它的 HBR；只有差额需要池子
   - [ ] 因为金库的订单先成交，推动了价格
   > 这就是需求双重巧合：方向相反的订单在结算合约内部撮合。平衡方程迫使统一价格等于池子在剩余部分上的平均价格，\(p = R/A(R)\)。
3. 马洛里照抄 MEV 一课的夹子，在萨姆的批次里挂一笔 528.54 USDC 的买单和一笔 26,209.40 HBR 的卖单。扣手续费之前，马洛里赚多少？
   - [ ] 约 106 美元，和在公开内存池里一样
   - [ ] 约 53 美元，是夹子利润的一半
   - [ ] 取决于马洛里的买单是否排在萨姆的订单之前
   - [x] 零，因为两条腿都按同一个统一价格成交
   > 夹子需要受害者成交前后的两个价格。批次里只有一个价格 \(p\)，而 \((26{,}209.40\,p - 528.54) + p\,(528.54/p - 26{,}209.40) = 0\)。算上手续费，马洛里是亏的。
4. 一张荷兰式订单的要价从 472,000 HBR 衰减到 448,772 HBR。只有一个填单方在场，它最多能有利可图地交付 466,000 HBR。成交最可能落在哪里？
   - [ ] 472,000，因为第一个区块总是赢
   - [ ] 466,000，填单方自己的上限
   - [ ] 453,300，池子的价格
   - [x] 接近底线 448,772，因为没有人逼这个填单方早点成交
   > 衰减只有在“对手可能抢先成交”的威胁下，才会逼出最好填单方的真实意愿。独自一家时，它可以等到要价降到底线，把差价留给自己。
5. 为什么跨链意图能在几秒内把钱付到萨姆的 Arbitrum 地址，而从乐观 Rollup 官方提款要等好几天？
   - [x] 垫付方立刻用自己的库存付给萨姆，等成交被核验后再从萨姆的存款里拿回钱，并为资本和风险收费
   - [ ] 意图完全跳过了核验
   - [ ] Arbitrum 和 Base 共享同一个状态，不需要跨链桥
   - [ ] 萨姆的签名在每条链上都有效，代币会自己移动
   > 等待时间由填单方吸收。它的成本大约是 \(V r \tau\) 加 Gas 和风险溢价——垫付 10,000 USDC 两小时、资金成本 8% 时，资金成本约 0.18 美元。
6. 一个网站请你签一张“订单”，它的收款人不是你的地址，buyAmount 是 1。正确的解读是什么？
   - [ ] 无害：签消息不花 Gas，也不会转动任何东西
   - [ ] 无害：求解器从不执行底线极低的订单
   - [x] 危险：一旦结算合约拿到了你的授权，求解器就能执行它，几乎不付代价地把你代币换来的东西发给别人
   - [ ] 只有你随后又发了一笔交易才危险
   > 签名本身就是花钱的许可。结算合约核对签名、截止时间和底线——全都满足——然后执行。每次都要读清收款人和底线。

## @further
- [CoW Protocol 文档：求解器与批量拍卖](https://docs.cow.fi/cow-protocol/concepts/introduction/solvers) —— 统一清算价格、求解器竞争和订单格式。
- [UniswapX 协议发布（Uniswap Labs，2023）](https://blog.uniswap.org/uniswapx-protocol) —— 荷兰式拍卖订单、填单方和 Permit2。
- [ERC-7683：跨链意图](https://eips.ethereum.org/EIPS/eip-7683) —— 跨链订单和结算接口的草案标准。
- [Across：意图架构](https://docs.across.to/concepts/intents-architecture-in-across) —— 垫付方、Dataworker 和乐观式核验。
- [1inch Fusion 与 Fusion+](https://help.1inch.com/en/articles/9842591-what-is-1inch-fusion-and-how-does-it-work) —— 解析者（resolver）、荷兰式拍卖和哈希锁定的跨链托管。
- [NEAR Intents 文档](https://docs.near-intents.org/) —— 求解器、Verifier 合约和 1Click API。
- [Open Intents Framework（GitHub）](https://github.com/openintentsframework) —— 以太坊基金会推荐 L2 采用的开源意图实现。

## @next
意图让马洛里没法再插到萨姆前面。可如果马洛里根本不需要插队呢——如果一笔借来几百万的交易，就能把借贷协议所信任的价格掰弯，并在任何人反应过来之前全身而退？[[defi-attacks]] 会把这笔交易拆开来看。
