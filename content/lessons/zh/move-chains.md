---
id: move-chains
prereqs: erc20, vulnerabilities, solana-programs
demo: move-chains
---

# Move 系链：Sui 与 Aptos 的资源模型

## @hook
在 Solidity 里，萨姆的 2,500 HBR 只是某个合约表格里的一个数字，写错一行就可能凭空造出代币。Sui 和 Aptos 使用的 Move 语言，把一枚币变成一件“东西”：编译器拒绝复制它，也拒绝让它悄悄消失。这排除了一整类漏洞——但排除不了算错的数学，2025 年 5 月 Sui 上一次 2.23 亿美元的攻击就是证明。

## @bridge
[[solana-programs]] 给出了 Solana 对“代币放在哪里”的回答：一个铸币账户，外加每个持有人一个代币账户。[[vulnerabilities]] 列出了困扰 Solidity 的各类漏洞。这一课看第三种回答：Move。在 Move 里，资产是带类型的值，类型规定了谁能复制、丢弃、存放或拥有它。这一课落在第 ① 个观念：状态——状态被组织成一个个对象，而不是一张大映射表；同时落在第 ③ 个观念：所有权——由类型检查器来保证，而不是靠手写的检查。

## @intuition
先看 HBR 在 Base 上是怎么运作的。`HarborToken` 合约只维护一张表：地址 → 余额。萨姆“拥有”2,500 HBR，意思仅仅是表里萨姆那一行写着 2,500。一次转账就是改表里的两行：一行减、一行加。要是开发者忘了写减法，编译器也不会在意——那只是对数字做算术（见 [[erc20]]）。

Move 诞生于 Meta 的 Diem 项目，如今由 Sui 和 Aptos 使用，它从另一头出发。一枚币是**某个类型的值**，类型叫 `Coin<HBR>`，而类型自带规则。检查器会在代码里追踪每一个这样的值，就像收银员盯着钱箱里的每一张钞票：钞票可以递给别人、装进信封、和别的钞票叠在一起，但不能复印，也不能掉在地上不管。**一个会复制或悄悄丢掉币的 Move 程序，根本编译不过。**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="ERC-20 余额映射与 Move 币对象的对比">
<defs><marker id="move-chains-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="22" text-anchor="middle" class="fx-t-b">Base：一个合约，一张表</text>
<rect x="30" y="36" width="260" height="190" rx="10" class="fx-box2"/>
<text x="160" y="60" text-anchor="middle" class="fx-t-b">HarborToken</text>
<text x="160" y="78" text-anchor="middle" class="fx-t-sm">mapping(address =&gt; uint256)</text>
<rect x="50" y="92" width="220" height="30" rx="4" class="fx-box"/><text x="62" y="112" class="fx-t">雷米</text><text x="258" y="112" text-anchor="end" class="fx-mono fx-t">…</text>
<rect x="50" y="126" width="220" height="30" rx="4" class="fx-hl"/><text x="62" y="146" class="fx-t">萨姆</text><text x="258" y="146" text-anchor="end" class="fx-mono fx-t">2,500 HBR</text>
<rect x="50" y="160" width="220" height="30" rx="4" class="fx-box"/><text x="62" y="180" class="fx-t">马洛里</text><text x="258" y="180" text-anchor="end" class="fx-mono fx-t">0</text>
<text x="160" y="212" text-anchor="middle" class="fx-t-sm">转账 = 改两行</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">Sui：主人自己拿着的对象</text>
<rect x="370" y="36" width="280" height="190" rx="10" class="fx-box2"/>
<text x="510" y="60" text-anchor="middle" class="fx-t-b">萨姆的地址</text>
<rect x="390" y="76" width="115" height="72" rx="8" class="fx-hl"/><text x="447" y="98" text-anchor="middle" class="fx-t-b">Coin&lt;HBR&gt;</text><text x="447" y="116" text-anchor="middle" class="fx-t-sm">id: UID</text><text x="447" y="134" text-anchor="middle" class="fx-t-sm">2,500 HBR</text>
<rect x="517" y="76" width="115" height="72" rx="8" class="fx-blue"/><text x="574" y="98" text-anchor="middle" class="fx-t-b">17 号船</text><text x="574" y="116" text-anchor="middle" class="fx-t-sm">id: UID</text><text x="574" y="134" text-anchor="middle" class="fx-t-sm">key, store</text>
<text x="510" y="172" text-anchor="middle" class="fx-t-sm">不能 copy · 不能 drop</text>
<line x1="447" y1="150" x2="447" y2="196" class="fx-line-hl" marker-end="url(#move-chains-ah1)"/>
<text x="460" y="208" class="fx-t-hl">转账 = 把对象本身移走</text>
</svg>
<figcaption>图 1 · 同样的 2,500 HBR，两种保存方式。在 Base 上，币是某个合约表格里一行中的数字；在 Sui 上，币是一个有自己 ID 的对象，由萨姆的地址持有。付给雷米就是把这个对象本身移过去，而它的类型禁止复制或丢弃。</figcaption>
</figure>

规则就是一个类型可以有、也可以没有的四种**能力**（abilities）：

- `copy`——这个值可以被复制。数字有这个能力，币没有。
- `drop`——函数结束时可以把这个值直接扔掉。数字有，币没有：一枚币必须被转走、存起来、合并，或者被明确销毁。
- `store`——这个值可以放进另一个被存储的对象里，比如把币放进保险箱。
- `key`——这个值可以作为全局存储里的顶层对象，拥有自己的身份。

默认一切都不允许。一个什么能力都没有的类型，叫做**烫手山芋**（hot potato）：谁拿到它，都必须在交易结束前把它交给某个指定的函数。Move 上的借贷协议正是用它让闪电贷变得安全——借款附带一张收据，而这张收据只有还款才能消掉。

> [!REMI] Harbor 搬到 Move 链上会怎样？
> 雷米的团队画了一张草图：Harbor 在 Sui 上会是什么样。在 Base 上，萨姆的 2,500 HBR 是 `HarborToken` 余额映射里的一项，萨姆的船是 `HarborBoats` 所有者映射里的一项。在 Sui 上，这 2,500 HBR 会是萨姆地址里的一个 `Coin<HBR>` 对象，每条船都是一个有自己 ID 的 `Boat` 对象——玩家是真的“拿着”一条船。新玩家还可以通过 zkLogin 用谷歌账号登录，不必抄写 12 个单词。很诱人——但 HBR 的空投、资金池和 DAO 都已经在 Base 上了，搬家就意味着跨链或重新发行。雷米把这个想法先放一放，留到 [[choosing-a-chain]] 再定。

生产环境里跑 Move 的有两条链，它们组织状态的方式不同。**Sui** 把一切都当作有唯一 ID 和主人的对象：萨姆的币是萨姆地址里的一个对象；一个 HBR/SUI 资金池则会是许多人都要碰的**共享**对象。因为 Sui 的每笔交易都要列出自己用到哪些对象，碰不同对象的交易就可以并排执行。**Aptos** 把资源放在账户地址下面，就像以太坊把存储放在合约下面；它用另一种办法找并行：把一个区块里的交易同时丢给许多线程去跑，发现谁和谁撞车了，就把撞车的重跑一遍。

> [!THINK] Sui 上最大的交易所 Cetus 是用 Move 写的，而类型检查器让复制一枚币成为不可能。那 Cetus 怎么会在一个下午丢掉 2.23 亿美元？
> 先猜，再点开答案。
> ---
> 没有人复制过任何一枚币。是资金池自己的数学在计算“存款人要存进多少代币”时溢出了：攻击者几乎什么都没存，却拿到了巨大的流动性头寸，然后取走了资金池心甘情愿交出来的真币。Move 保证币守恒，但不保证程序里的数算得对。第 ④ 部分会给出那个精确的漏洞。

这一课拆成六块：

- ① 一页纸看懂 Move：模块、能力和一枚币
- ② Sui：对象、主人，以及两类交易
- ③ Aptos：放在账户下的资源，以及 Block-STM
- ④ Move 排除了什么——以及它没挡住的 Cetus 溢出
- ⑤ 验证者冻结：链上的事由谁说了算
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 一页纸看懂 Move：模块、能力和一枚币

一个 Move 程序是发布在某个地址上的一组**模块**（module）。模块定义类型（`struct`），以及操作这些类型的函数。大部分工作靠两条规则完成：

1. **只有定义某个类型的模块，才能创建、拆开或销毁它。** `harbor::hbr` 之外的代码可以持有一个 `Coin<HBR>`、把它传下去、通过框架函数拆分或合并它，但永远无法凭空造出一枚。
2. **能力决定任何人能对一个值做什么。** 编译器检查一遍；模块发布到链上时，链上的字节码验证器还会再检查一遍，所以手写字节码也绕不过这些规则。

下面是作为 Sui Move 代币的 HBR。代码做了简化：2024 版语法，经典的 `sui::coin` 接口（新版框架增加了代币注册表，照抄之前请查当前文档）。

```move
// Simplified Sui Move (2024 edition): HBR, fixed supply.
module harbor::hbr;

use sui::coin;

/// One-time witness: only `init` ever receives a value of it.
public struct HBR has drop {}

fun init(otw: HBR, ctx: &mut TxContext) {
    let (mut cap, meta) = coin::create_currency(
        otw, 9, b"HBR", b"Harbor", b"Harbor game token",
        option::none(), ctx,
    );
    // 100,000,000 HBR with 9 decimals = 10^17 base units
    let all = coin::mint(&mut cap, 100_000_000_000_000_000, ctx);
    transfer::public_transfer(all, ctx.sender());
    // freezing the TreasuryCap fixes the supply forever
    transfer::public_freeze_object(cap);
    transfer::public_freeze_object(meta);
}
```

从上往下读。`HBR` 是一个**一次性见证**（one-time witness）：运行时只在模块发布时把这种类型的值交给 `init` 一次，所以只有这个模块能创建这种货币。`create_currency` 返回一个 `TreasuryCap<HBR>`——一个**权限对象**（capability），谁持有它谁就能铸造——以及元数据。框架把 `Coin<T>` 声明为 `has key, store`：它是可以转移、可以存放的对象，但既没有 `copy`，也没有 `drop`。把权限对象冻结后，它就不可变了，没人能再以可变方式借用它来铸造：固定总量由类型系统保证，而不是靠一句 `require`。

再看编译器会拒绝什么：

```move
// fragment: two functions the Move compiler rejects
fun duplicate(c: Coin<HBR>): (Coin<HBR>, Coin<HBR>) {
    (copy c, c)   // error: Coin<HBR> does not have `copy`
}

fun forget(c: Coin<HBR>) {
    // error: `c` is still alive and Coin<HBR> has no `drop`
}
```

为什么用 9 位小数，而不是 HBR 在 Base 上的 18 位？因为 Sui 用 `u64` 保存一枚币的余额，整个总量都必须装得下：

$$
S_{\text{base}} = 10^{8} \times 10^{d} \le 2^{64} - 1 \approx 1.84 \times 10^{19} \;\Rightarrow\; d \le 11
$$

其中 \(S_{\text{base}}\) 是以最小单位计的总量，\(10^{8}\) 是 HBR 的 1 亿枚，\(d\) 是小数位数，\(2^{64} - 1\) 是 `u64` 能装下的最大值。

> [!EXAMPLE] 同一个代币，两套单位
> 如果沿用 Base 上的 18 位小数，总量是 \(10^{26}\) 个最小单位，会把 `u64` 撑爆五百多万倍：\(10^{26} / 1.84 \times 10^{19} \approx 5.4 \times 10^{6}\)。用 \(d = 9\)——和 SUI 自己一样，1 SUI = \(10^{9}\) MIST——总量是 \(10^{17}\)，只占 `u64` 范围的约 0.5%。萨姆的 2,500 HBR 在 Sui 上是 \(2{,}500 \times 10^{9} = 2.5 \times 10^{12}\) 个最小单位，而在 Base 上是 \(2.5 \times 10^{21}\)。两条链之间的任何跨链桥都必须换算金额——这是漏洞的经典来源（见 [[bridges]]）。

在这一课下方的试验场里亲手试着破坏规则：给 `Coin<HBR>` 加上 `copy` 能力，看看复制是怎么编译通过的。

### ② Sui：对象、主人，以及两类交易

Sui 上存储的一切都是**对象**，带有全局唯一的 `UID`、一个版本号和一个主人。截至 2026 年 9 月，文档列出五种所有权：**地址自有**（萨姆的币）、**共享**（任何人都能用：资金池、游戏排行榜）、**不可变**（被冻结，比如上面 HBR 的元数据）、**被包裹**（在另一个对象里面，比如保险箱里的币）以及 **party**。一笔交易必须把它碰到的每个对象都声明为输入，所以网络在执行之前就知道，哪些交易根本不可能互相干扰。

所有权类型决定了交易在网络里走哪条路：

- **地址自有对象。** 只有萨姆能动萨姆的币，而且萨姆的交易会写明对象的精确版本。在 Sui 最初的设计里（源自 FastPay 这一系研究），这类交易完全绕过共识：客户端收集持有超过 2/3 质押的验证者的签名，打包成一张证书，就已经是终局。没有什么需要排序的，因为别人碰不到这个对象。
- **共享对象。** 任何人都能写 HBR/SUI 资金池，所以网络必须商定哪笔兑换在先。这就是共识的工作。Sui 的共识叫 **Mysticeti**，一种“无证书 DAG”协议，大约在 2024 年 7 月 25 日取代了主网上的 Narwhal/Bullshark；上线时 Sui 给出的数字是：测试网上共识延迟约 390 毫秒，结算约 640 毫秒。
- **Mysticeti v2**（2025 年 11 月 6 日发布）把验证并进了共识。Sui 现在的交易生命周期文档写的是：“所有交易都由 Sui 的 Mysticeti DAG 共识排序”，端到端最终性“通常需要 400–700 毫秒”；而对象所有权文档仍然说地址自有对象可以走快速路径。确定不变的是**争用**上的差别：自有对象只有一个写入者；共享对象是一个人人都要去的交汇点。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Sui 上自有对象交易与共享对象交易的对比">
<defs><marker id="move-chains-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-b">自有对象：萨姆用自己的 Coin&lt;HBR&gt; 付给雷米</text>
<rect x="20" y="36" width="120" height="44" rx="8" class="fx-hl"/><text x="80" y="63" text-anchor="middle" class="fx-t-b">萨姆签名</text>
<rect x="190" y="36" width="200" height="44" rx="8" class="fx-box"/><text x="290" y="56" text-anchor="middle" class="fx-t">验证者核对主人</text><text x="290" y="72" text-anchor="middle" class="fx-t-sm">和对象版本</text>
<rect x="440" y="36" width="210" height="44" rx="8" class="fx-ok"/><text x="545" y="63" text-anchor="middle" class="fx-t-b">执行，无需等待</text>
<line x1="140" y1="58" x2="186" y2="58" class="fx-line" marker-end="url(#move-chains-ah2)"/><line x1="390" y1="58" x2="436" y2="58" class="fx-line" marker-end="url(#move-chains-ah2)"/>
<text x="20" y="100" class="fx-t-sm">只有一个写入者：它永远不会和别人的交易冲突</text>
<text x="20" y="138" class="fx-t-b">共享对象：萨姆、安娜和博都在 HBR/SUI 资金池兑换</text>
<rect x="20" y="150" width="120" height="58" rx="8" class="fx-hl"/><text x="80" y="174" text-anchor="middle" class="fx-t-b">3 笔兑换</text><text x="80" y="192" text-anchor="middle" class="fx-t-sm">同一个池子</text>
<rect x="190" y="150" width="200" height="58" rx="8" class="fx-btc"/><text x="290" y="174" text-anchor="middle" class="fx-t-b">Mysticeti</text><text x="290" y="192" text-anchor="middle" class="fx-t-sm">给它们排出一个顺序</text>
<rect x="440" y="150" width="210" height="58" rx="8" class="fx-box"/><text x="545" y="174" text-anchor="middle" class="fx-t-b">按这个顺序执行</text><text x="545" y="192" text-anchor="middle" class="fx-t-sm">萨姆、博、安娜</text>
<line x1="140" y1="179" x2="186" y2="179" class="fx-line" marker-end="url(#move-chains-ah2)"/><line x1="390" y1="179" x2="436" y2="179" class="fx-line" marker-end="url(#move-chains-ah2)"/>
</svg>
<figcaption>图 2 · Sui 为什么区分自有对象和共享对象。自有对象只有一个写入者，它的交易不需要和任何人排序；共享对象有许多用户在碰，共识必须在执行前定出顺序。Mysticeti v2 之后，文档说所有交易都由 Mysticeti 排序；留下来的差别是争用。</figcaption>
</figure>

绕过共识能省多少延迟？数一数关键路径上有几次单向消息延迟：

$$
t \approx m \cdot \delta + t_{\text{exec}}
$$

其中 \(m\) 是一笔交易必须等待的单向消息延迟次数，\(\delta\) 是一次单向网络延迟（客户端到验证者，或验证者之间），\(t_{\text{exec}}\) 是执行时间。

代入数字，取一个示意性的 \(\delta = 50\) 毫秒。最初的自有对象路径是：发出去请求签名、收回签名、发出证书、收回执行结果——\(m = 4\)，所以是 \(4 \times 50 = 200\) 毫秒再加执行时间。共识路径是：提交（1 次）、Mysticeti 提交（3 次消息延迟——这是 Mysticeti 论文的招牌主张，论文认为这达到了拜占庭共识的理论下限）、返回结果（1 次）——\(m = 5\)，即 250 毫秒再加执行时间。一旦共识本身只需要三次消息延迟，单独开一条快车道就省不了多少时间，这可以看作 Sui 能把一切并进 Mysticeti 的一个原因。争用则是另一回事：5,000 名 Harbor 玩家各用自己的币互相付款，谁也不用等谁；而 5,000 名玩家在同一个共享池里兑换，就必须排成一条队。

> [!DEEP] 绕过共识的代价
> 在最初的快速路径里，如果主人用同一个对象版本签了两笔相互冲突的交易，就可能把验证者的票分成两半，哪一笔都凑不齐证书；这个对象会一直被锁到本纪元结束。绕过共识，意味着要保持一致的是主人自己，而不是网络。Sui 的 **zkLogin** 解决的是主人的另一个难题——密钥：用户用 OAuth 账号（谷歌、苹果、Twitch 等）登录，一个针对身份提供方签名令牌的 Groth16 零知识证明，证明这次登录有效，却不公开身份（2023 年 9 月 13 日发布；见 [[zk-apps]]）。

### ③ Aptos：放在账户下的资源，以及 Block-STM

Aptos 的 Move 是**以账户为中心**的：资源存放在全局存储中各个账户地址下面，用 `move_to`、`borrow_global` 这类操作访问（Aptos 后来在 AIP-10 里加入了对象风格的“Move Objects”）。两种方言在影响性能的地方有所不同：

| | Sui Move | Aptos Move |
|---|---|---|
| 资产放在哪里 | 带 `UID` 的对象，属于某个地址或被共享 | 存在账户地址下的资源 |
| 交易要事先声明什么 | 它要碰的每一个对象 | 什么都不用声明 |
| 怎样找到并行 | 从声明的输入里看出来 | 乐观地试，由 Block-STM 完成 |
| 共识 | Mysticeti（基于 DAG） | AptosBFT（Jolteon 一脉），配合 Quorum Store |

因为 Aptos 的交易不声明读写什么，Aptos 没法事先知道哪些交易会冲突。**Block-STM**（论文发表于 2022 年 3 月 14 日）的办法是先猜再查：

1. 固定区块内的顺序 T1、T2、……、Tn。最终状态必须和按这个顺序一笔一笔执行的结果完全一样——这叫**串行等价**。
2. 在 \(k\) 个线程上同时执行许多笔交易，它们读写的是一个**多版本内存**：读键 K 时，拿到的是编号更小的交易最近写入的值，或者区块开始前的值。
3. 按顺序验证。如果一笔交易读到的值，后来又被编号更小的交易写过或重写过，就中止它，重新执行。被中止交易的写入会被标记为 ESTIMATE（估计值），后面要读这些值的交易会先等待，而不是拿着错的数去算。
4. 一段前缀里的交易全部验证通过后，就提交这一段。

论文报告的基准测试最高达到每秒 17 万笔。实践中限制它的，是依赖链：

$$
\text{steps} \ge \max\!\left(\left\lceil \frac{n}{k} \right\rceil,\; D\right), \qquad S = \frac{n}{\text{steps}}
$$

其中 \(n\) 是交易笔数，\(k\) 是线程数，\(D\) 是最长的一条依赖链的长度（链上每笔交易都依赖前一笔），一个步长（step）是执行一笔交易的时间，\(S\) 是相对于一笔一笔执行的加速倍数。

举 8 笔交易、4 个线程为例。8 笔互不相干的付款：\(D = 1\)，所以步数 \(\ge \lceil 8/4 \rceil = 2\)，\(S = 8/2 = 4\)。8 笔在同一个池子里的兑换：每笔都要用上一笔留下的池子状态，所以 \(D = 8\)，步数 \(\ge 8\)，\(S = 1\)——毫无收益；在下面的模拟里，17 次执行有 9 次是白做的。一个混合区块，其中 3 笔兑换碰同一个池子，还有一笔付款依赖更早的一笔兑换：\(D = 3\)，三步，\(S = 8/3 \approx 2.67\)。三个区块都可以亲手一步步看：

::demo[move-chains-blockstm]

这条设计经验不止适用于 Aptos：**并行的链，奖励那些让用户不都去写同一个地方的状态布局。** [[parallel-evms]] 会把它用到 EVM 上。

### ④ Move 排除了什么——以及它没挡住的 Cetus 溢出

把 Move 放到 [[vulnerabilities]] 里那份 Solidity 漏洞清单旁边对照：

| 漏洞类别 | Move 对它做了什么 |
|---|---|
| 凭空造币，或者转账时只加不减 | 资产不能被复制；只有它的模块能铸造，而且要用一个你能查看、转移或冻结的权限对象。模块自己的逻辑写错了，仍然可能铸错。 |
| 代币悄悄丢失 | 没有 `drop`：每一枚币都必须被有意地转走、存起来、合并或销毁。 |
| 经典重入（The DAO） | 核心 Move 没有动态分派，也没有 fallback 函数：调用的目标模块在发布时就固定了。Aptos 的 Move 2 加入了函数值，那里存在动态调用——应把重入看作难得多，而不是不可能。 |
| 动用别人的资产 | 在 Sui 上，自有对象只能出现在它的主人签名的交易里；在 Aptos 上，`move_to` 需要账户的 `signer`。 |
| \(+\)、\(-\)、\(\times\) 溢出 | 交易中止，和 Solidity 0.8 及以后一样。 |
| 数学错误、舍入、精度、预言机操纵、业务逻辑错误 | **不管。** 类型系统根本不知道一个数算得对不对。 |

Cetus 就栽在最后一行。2025 年 5 月 22 日，Sui 上最大的集中流动性交易所 Cetus（见 [[concentrated-liquidity]]）被盗约 **2.23 亿美元**。漏洞出在一个共享的数学库 `integer-mate` 里，一个叫 `checked_shlw` 的辅助函数：它把一个 256 位整数左移 64 位，本应在溢出时报告。在 Move 里，`<<` 在高位被挤出去时不会中止——那些位会被悄悄丢掉——所以手写的检查是唯一的防线。据事后分析，这个检查拿输入和 \((2^{64} - 1) \cdot 2^{192}\) 比较，而不是和 \(2^{192}\) 比较：

$$
\text{shl}_{64}(v) = \left(v \cdot 2^{64}\right) \bmod 2^{256}, \qquad \text{overflow} \iff v \ge 2^{192}
$$

其中 \(v\) 是输入（一个 256 位无符号整数），\(\text{shl}_{64}\) 是代码执行的左移，\(\bmod\, 2^{256}\) 表示一个 `u256` 能保留下来的部分。

> [!EXAMPLE] 同一个输入，两道检查
> 取 \(v = 2^{192} + 5\)。真实结果是 \(2^{256} + 5 \cdot 2^{64}\)，约 \(1.16 \times 10^{77}\)。`u256` 只留下 \(5 \cdot 2^{64} = 92{,}233{,}720{,}368{,}547{,}758{,}080 \approx 9.2 \times 10^{19}\)——小了大约 \(10^{57}\) 倍。正确的检查会拒绝这个 \(v\)，因为 \(v \ge 2^{192}\)。写错的检查只拒绝 \(v > (2^{64} - 1) \cdot 2^{192} = 2^{256} - 2^{192}\)，于是放过了它，也放过了几乎所有危险的值。

<figure>
<svg viewBox="0 0 680 170" role="img" aria-label="数轴：正确的溢出界限与写错的界限">
<line x1="30" y1="90" x2="650" y2="90" class="fx-axis"/>
<rect x="190" y="70" width="400" height="40" class="fx-area-bad"/>
<line x1="30" y1="76" x2="30" y2="104" class="fx-line"/><text x="30" y="128" text-anchor="middle" class="fx-t-sm">0</text>
<line x1="190" y1="60" x2="190" y2="112" class="fx-line-ok"/><text x="190" y="52" text-anchor="middle" class="fx-t-ok">正确界限 2^192</text>
<line x1="590" y1="60" x2="590" y2="112" class="fx-line-bad"/><text x="650" y="52" text-anchor="end" class="fx-t-bad">写错的界限 = 2^256 − 2^192</text>
<line x1="650" y1="76" x2="650" y2="104" class="fx-line"/><text x="650" y="128" text-anchor="middle" class="fx-t-sm">2^256</text>
<text x="110" y="84" text-anchor="middle" class="fx-t-sm">可以安全左移</text>
<text x="390" y="84" text-anchor="middle" class="fx-t-bad">能通过错的检查，左移时溢出</text>
<text x="340" y="152" text-anchor="middle" class="fx-t-sm">（未按比例：红色区域几乎覆盖 2^192 以上的全部范围）</text>
</svg>
<figcaption>图 3 · Cetus 的那道检查。介于 \(2^{192}\) 和写错的界限之间的每一个输入都能通过检查，而把它左移 64 位时，高位被悄悄扔掉了。</figcaption>
</figure>

在 Cetus 里，这个被左移的数是“流动性提供者需要存入多少代币”公式的一部分。攻击者在一个很窄的价格区间里挑了一个流动性数量，使真实的存款要求溢出；截断后的结果非常小，于是只存入 1 个最小单位就铸出了巨大的头寸，再把它取出来，就从资金池里拿走了真币。把滑块拖过 \(2^{192}\)，看看会发生什么：

::demo[move-chains-shift]

> [!WARN] 类型保护的是币，不是算术
> Move 完全做到了它承诺的事：没有任何一枚币被复制或凭空造出。是资金池按照自己算错的数学，把真币交给了攻击者。Move 的审计仍然需要 Solidity 时代的每一项检查——每次移位和类型转换的边界、舍入方向、针对数学库的不变量测试和模糊测试（见 [[testing]]）——而共享库最值得严查，因为那里的一个漏洞会传到每一个引用它的协议。

### ⑤ 验证者冻结：链上的事由谁说了算

接下来发生的事，让 Cetus 不只是一个安全事件，也成了一个治理事件（见 [[hack-casebook]]）。约 6,000 万美元被跨链转到了以太坊。剩下的**约 1.62 亿美元被冻结在 Sui 上，因为验证者拒绝处理攻击者的交易**。随后一次链上投票决定是否把冻结的资金还给资金池。投票按质押加权，排除了 Sui 基金会自己的质押，**以 90.9% 的赞成票通过**（2025 年 5 月 27–29 日）。一次协议升级把冻结的资金转进一个 4-of-6 多签，Cetus、Sui 基金会和审计方 OtterSec 各持两把密钥；Cetus 于 2025 年 6 月 8 日重新上线。

双方都有很强的理由。

- **支持的一方：** 因漏洞损失资金的用户拿回了大部分钱。整个过程公开、在链上，基金会的质押被排除在外，而且以压倒性多数通过。一个金融系统的大多数用户，都希望在最初几个小时里有人能拦住小偷。
- **反对的一方：** 这件事证明，一组协调一致的验证者能在几小时内拦下特定地址，并在没有主人密钥的情况下挪走资金。一种为对付小偷而存在的权力，也可能被政府要求使用，或者被用来对付不受欢迎的用户；而“可信中立”——链对每笔交易一视同仁的承诺——恰恰取决于这种权力永远不被动用。协调之所以这么快，部分原因正是验证者数量少到足以协调。

Sui 并不孤单。以太坊的 DAO 分叉（2016 年）、Cronos 在一次攻击后回滚 10,961 个区块（2026 年 8 月 30 日）、Arbitrum 安全委员会冻结约 30,766 ETH 被盗资金（2026 年 4 月）、以及 Cosmos Hub 在 2026 年 9 月的停链（见 [[appchains]]），都是同一张地图上的点。真正有用的问题不是“链能不能干预？”——从社会层面说，几乎任何链都能——而是**需要多少方同意、多快、依照哪些成文的规则**（见 [[governance]]）。

### ⑥ 现状（2026 年 9 月）

> [!FACT] Move 系链（截至 2026 年 9 月 27 日）
> - **一种语言，两种方言。** 最初的 `move-language/move` 仓库在 2024 年 5 月 4 日归档。Aptos 的“Move 2”加入了函数值；Sui 的“Move 2024”版本加入了枚举、宏和方法调用语法。代码不能原样在两者之间移植。
> - **Sui 的可靠性。** 2024 年 11 月 21 日宕机（约 2.5 小时，拥塞控制里的一次崩溃）；2026 年 1 月 14 日停滞约 6 小时（共识提交逻辑的一个边界情况，没有分叉）；2026 年 5 月 28–29 日，在 v1.72 版本之后三次停链（两次来自新“地址余额”功能里的 Gas 漏洞，一次来自随机数状态的持久化；没有资金受到威胁）。
> - **Sui 的规模**（DefiLlama）：DeFi TVL 约 5.45 亿美元，低于 2025 年 10 月 9 日约 26.4 亿美元的高点；最大的协议是 NAVI 和 Suilend，各约 1.75 亿美元；稳定币约 4.84 亿美元，其中 USDC 3.12 亿美元。SUI 总量上限 100 亿枚，流通约 41 亿枚。首批带质押的 SUI 现货 ETF 于 2026 年 2 月 18 日开始交易。Walrus（数据块存储）和 DeepBook v3（链上订单簿）运行在它上面。
> - **Aptos。** Aptos Labs 称主网出块时间现已“低于 50 毫秒”（2025 年 12 月 27 日的文章）；Zaptos 流水线提案仍是草案，路线图里的“Archon”未确认上线。AIP-140（2026 年 2 月 18 日接受）提议把 APT 硬上限定为 21 亿枚，并把质押奖励从 5.19% 降到 2.6%（上限是否已在链上强制执行尚未核实）；AIP-141（2026 年 4 月 3 日）把 Gas 和存储费用提高到十倍。DeFi TVL 只有约 5,500 万美元，低于 2024 年 12 月约 13.1 亿美元的高点，而 Aptos 上的稳定币合计约 9.63 亿美元——今天它更像一条支付通道，而不是 DeFi 中心。

平衡地说：Move 的资源模型在资产安全上是真正的进步，Sui 的对象模型也是暴露并行性的一种干净方式。但两者都没有消除对仔细的数学、审计和运维纪律的需要；而且以价值和开发者数量衡量，两个生态都比以太坊和 Solana 小得多。Harbor 该放在哪条链上，取决于用户、流动性和工具，也取决于语言设计——这是 [[choosing-a-chain]] 要讨论的。

## @analogy
把银行账本和遵守物理定律的现金做个比较。在以太坊上，你的代币是银行账本里的一行：职员来写数字，职员一个笔误，就可能凭空多出钱或让钱消失。在 Move 里，代币是附带了自然定律的钞票：不能复印（没有 `copy`），你转身走开它也不会蒸发（没有 `drop`），能装进信封（`store`），每张都有编号（`key`）。只有造币厂能印制或销毁它们。

Sui 像一个人人随身带现金的小镇。从自己口袋里掏钱付给别人，不用排队——不可能有别人同时把手伸进你的口袋。可是人人都去买东西的那个摊位（共享资金池）只有一台收银机，顾客必须排出一个先后。Aptos 像一个人人把现金存在银行私人储物柜里的小镇：许多柜员同时服务顾客，一旦发现两个柜员开了同一个柜子，其中一位就把这单重做一遍。

类比失效的地方：物理定律保护的是钞票，不是价钱。一个计算器坏了的店主——就像 Cetus 的数学库——照样可能找给你一大笔零钱，而每一张钞票都是真的。而且和真正的物理定律不同，只要足够多的验证者同意，链的规则可以被暂停，Cetus 之后的冻结已经说明了这一点。

## @misconceptions
- **“Move 让智能合约无法被攻破。”** —— Move 排除了复制资产和丢失资产，让经典重入难得多。但它对数学错误、逻辑错误和预言机操纵无能为力；Cetus 就因为 Move 库里的一道溢出检查损失了约 2.23 亿美元。
- **“Sui 和 Aptos 跑的是同一种 Move。”** —— 它们同源，但自 2024 年原始仓库归档后已是两种方言：Sui 以对象为中心，没有全局存储操作；Aptos 以账户为中心，用 `move_to` 和 `borrow_global`。
- **“在 Sui 上，自有对象的交易不经过共识。”** —— 那是最初的设计。自 Mysticeti v2（2025 年 11 月）起，Sui 的文档说所有交易都由 Mysticeti 排序。持久的差别在于争用：自有对象只有一个写入者。
- **“有 16 个线程，并行链就快 16 倍。”** —— 前提是交易不碰同一块状态。同一个池子里的 8 笔兑换构成一条依赖链，Block-STM 跑它们并不比一笔一笔跑更快。
- **“Cetus 的钱是靠代码追回的。”** —— 追回靠的是验证者拒绝处理攻击者的交易、一次按质押加权的投票和一次协议升级：这是一个社会层面的决定，也正因如此才引起争议。
- **“Move 币可以像 ERC-20 一样用 18 位小数。”** —— Sui 的余额是 `u64`。对 1 亿枚的总量，小数位的上限是 11 位；SUI 自己用 9 位。

## @takeaways
- 在 Move 里，一枚币是一个带类型的值，而不是表格里的一行：没有 `copy` 和 `drop`，编译器就拒绝复制它或弄丢它。
- Sui 把状态组织成有主人的对象；交易声明自己的输入，所以自有对象之间从不争用，共享对象由 Mysticeti 共识排序。
- Aptos 把资源放在账户下，用 Block-STM 找并行：乐观执行、按序验证、冲突重跑；加速倍数被最长的依赖链封顶。
- Move 去掉了 Solidity 的一些漏洞类别，但去不掉算术类的——移位溢出不会中止，`checked_shlw` 里一个写错的界限让 Cetus 损失约 2.23 亿美元。
- Cetus 冻结表明验证者可以协调起来拦下并挪动资金；这到底是保护还是威胁，是一场关于中立性的真实争论。

## @quiz
1. 如果框架给了 `Coin<HBR>` 下面哪种能力，任何持有者都能造出无限多的 HBR？
   - [ ] `store`
   - [ ] `key`
   - [x] `copy`
   - [ ] `drop`
   > `copy` 让一个值可以被复制：进去一枚，出来两枚。`drop` 会让币凭空消失，`store` 让币可以放在别的对象里，`key` 让它成为顶层对象。Sui 的 `Coin<T>` 只有 `key` 和 `store`。
2. 一个 Sui 函数接收了 `c: Coin<HBR>`，却一直没用它就结束了。会怎样？
   - [x] 编译不通过：`Coin<HBR>` 没有 `drop`，所以 `c` 必须先被转走、存起来、合并或销毁
   - [ ] 能编译，交易结束时这枚币会被自动烧掉
   - [ ] 能编译，这枚币会退回给发送方
   - [ ] 运行时因 Gas 不足而中止
   > 没有 `drop` 的值不能就这么离开作用域。检查器逼着程序员为每一枚币决定去向，Move 正是这样排除了“意外弄丢代币”。
3. Cetus 是用 Move 写的，却被盗约 2.23 亿美元。根本原因是什么？
   - [ ] 攻击者找到了复制 `Coin<SUI>` 对象的办法
   - [ ] 一个重入漏洞让攻击者在兑换中途回调了资金池
   - [ ] 验证者接受了一笔签名伪造的交易
   - [x] 一道手写的 64 位左移溢出检查比错了界限，巨大的值被截断成一个很小的存款要求
   > Move 的移位会悄悄丢掉高位，所以库里自己的检查是唯一防线，而它用的是 \((2^{64}-1) \cdot 2^{192}\) 而不是 \(2^{192}\)。没有任何币被复制；是资金池算错的数学交出了真币。
4. 一个 Aptos 区块有 8 笔交易，全都更新同一个池子，节点有 4 个线程。Block-STM 能做到什么？
   - [ ] 约 4 倍加速，因为 4 个线程同时在跑
   - [x] 大致与串行相同的时间，还有一些执行因中止而白做，因为每笔兑换都依赖前一笔
   - [ ] 拒绝这个区块，因为不允许有冲突的交易
   - [ ] 约 2 倍加速，因为一半交易冲突
   > 依赖链长度是 8，所以不管有多少线程，至少要 8 步。乐观执行仍然会去试、验证失败、再重跑，白白浪费工作却省不下时间。
5. 为什么 HBR（1 亿枚）在 Sui 上会用 9 位小数，而不是像在 Base 上那样用 18 位？
   - [ ] Sui 的规则禁止任何币超过 9 位小数
   - [ ] 9 位小数让转账的 Gas 更便宜
   - [x] Sui 用 `u64` 存余额；\(10^{8} \times 10^{18} = 10^{26}\) 个最小单位装不进 \(2^{64} \approx 1.8 \times 10^{19}\)
   - [ ] Move 没有超过 32 位的整数
   > 总量必须装进一个 `u64`：\(10^{8+d} \le 1.84 \times 10^{19}\)，即 \(d \le 11\)。SUI 自己用 9 位小数，HBR 也会这样——跨链桥则必须在两条链之间换算金额。
6. Cetus 被攻击后，约 1.62 亿美元被冻结在 Sui 上。哪种说法最准确？
   - [x] 验证者拒绝处理攻击者的交易，随后一次按质押加权（排除了基金会质押）的投票批准挪动这笔资金——批评者认为这证明了一组协调的验证者可以审查交易
   - [ ] Move 类型系统自动冻结了来自溢出的币
   - [ ] Cetus 用自己合约里的管理员密钥冻结了攻击者的钱包
   - [ ] 资金是被 Sui 通往以太坊的跨链桥冻结的
   > 冻结发生在验证者层面，追回则需要一次链上投票（90.9% 赞成）和一次协议升级。它让用户拿回了钱，也留下了一个关于中立性的长久问题。

## @further
- [The Move Book：能力](https://move-book.com/move-basics/abilities-introduction) —— 用例子讲清 `copy`、`drop`、`store`、`key`，包括烫手山芋。
- [Sui 文档：对象所有权](https://docs.sui.io/concepts/object-ownership) —— 五种所有权类型，以及它们怎样决定交易的路径。
- [Sui 文档：交易生命周期](https://docs.sui.io/concepts/sui-architecture/transaction-lifecycle) —— 今天 Mysticeti 怎样给交易排序，以及典型的最终性时间。
- [Block-STM（arXiv 2203.06871）](https://arxiv.org/abs/2203.06871) —— Aptos 乐观并行执行背后的论文。
- [Mysticeti 论文](https://docs.sui.io/paper/mysticeti.pdf) —— Sui 运行的无证书 DAG 共识。
- [Cyfrin：拆解 2.23 亿美元的 Cetus 攻击](https://www.cyfrin.io/blog/inside-the-223m-cetus-exploit-root-cause-and-impact-analysis) —— 那道溢出检查，一步一步讲。
- [Sui：Cetus 事件应对与社区投票](https://www.sui.io/blog/cetus-incident-response-onchain-community-vote) —— 基金会亲自讲述冻结、投票和追回方案。

## @next
Move 重新设计了语言，让资产更安全、让并行一目了然。可是 HBR 和世界上大多数合约一样，是 EVM 字节码。EVM 自己能不能同时跑许多笔交易——不换语言，也不改一行 Solidity？[[parallel-evms]] 会看 Monad、MegaETH 和以太坊自己的计划。
