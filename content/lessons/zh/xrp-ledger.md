---
id: xrp-ledger
prereqs: consensus-problem, stablecoins, amm, appchains
demo: xrp-ledger
---

# XRP 账本：支付、共识与 RLUSD

## @hook
大多数区块链靠付钱让验证者守规矩。XRP 账本一分钱也不付，还让每台服务器自己决定信任谁——没有挖矿、没有质押，一笔付款照样约四秒就终局。这怎么会安全？你又把信任交给了谁？

## @bridge
[[appchains]] 为“链的设计”之旅收了尾：那些自己挑选验证者的链。这一阶段开始逐个拜访具体的网络，每一站都按同一顺序讲：它想解决什么问题、怎么设计、代币是什么、今天上面在跑什么、批评与最有力的辩护、Harbor 能拿它做什么。第一站是 XRP 账本（XRPL），2012 年上线，专为支付而生——正是 [[stablecoins]] 在每条链上干的活。它给 [[consensus-problem]] 里的投票数学出了道难题：如果服务器连“谁有投票权”都没有共识，会怎样？这一课落在第 ② 个观念：验证；也触及第 ④ 个观念：激励——因为在这里，验证者没有任何报酬。

## @intuition
想象一个在智能合约流行之前设计的支付网络。设计者想要三样东西：付款几秒内终局；手续费小到察觉不到；货币兑换直接内置在账本里，美元不必经过另一家交易所就能换成欧元。2012 年，他们上线了 XRP 账本，原生资产叫 XRP，共识方式既不挖矿，也不质押。

整个想法可以分四步讲完。

1. **每个人手里一份名单。** 每台服务器都配置一份**唯一节点列表**（Unique Node List，UNL）：它相信不会串通的那些验证者。所谓验证者，就是一台对“下一个账本该包含什么”公开发表签名意见的服务器。截至 2026 年 9 月，默认名单上有 35 个验证者。
2. **先提议，再收敛。** 每隔几秒，每个验证者提议一组交易放进下一个账本。被太少受信验证者纳入的交易，会从提议里剔除，而且门槛一轮比一轮高。
3. **五个里有四个盖章，这一页就定了。** 当一台服务器的 UNL 中至少 **80%** 签署了*同一个*结果账本，这个账本对它来说就终局了。没有“最长链”赛跑，也不用等更多确认。
4. **没有人拿报酬。** 没有出块奖励，没有质押收益。每笔交易烧掉一点手续费，最少 10 drops（0.00001 XRP），这些 XRP 被永久销毁。

<figure>
<svg viewBox="0 0 700 210" role="img" aria-label="XRPL 一轮共识：从交易到已验证账本">
<defs><marker id="xrp-ledger-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="20" width="124" height="48" rx="8" class="fx-box"/><text x="70" y="40" text-anchor="middle" class="fx-t-b">交易</text><text x="70" y="57" text-anchor="middle" class="fx-t-sm">到达服务器</text>
<rect x="146" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="208" y="40" text-anchor="middle" class="fx-t-b">提议</text><text x="208" y="57" text-anchor="middle" class="fx-t-sm">第 1 轮：≥ 50%</text>
<rect x="284" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="346" y="40" text-anchor="middle" class="fx-t-b">再提议</text><text x="346" y="57" text-anchor="middle" class="fx-t-sm">门槛逐轮升高</text>
<rect x="422" y="20" width="124" height="48" rx="8" class="fx-hl"/><text x="484" y="40" text-anchor="middle" class="fx-t-b">达成一致</text><text x="484" y="57" text-anchor="middle" class="fx-t-sm">≥ 80% 同一集合</text>
<rect x="560" y="20" width="124" height="48" rx="8" class="fx-ok"/><text x="622" y="40" text-anchor="middle" class="fx-t-b">已验证</text><text x="622" y="57" text-anchor="middle" class="fx-t-sm">35 个中 28 个签名</text>
<line x1="132" y1="44" x2="143" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="270" y1="44" x2="281" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="408" y1="44" x2="419" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/><line x1="546" y1="44" x2="557" y2="44" class="fx-line" marker-end="url(#xrp-ledger-ah)"/>
<rect x="170" y="141" width="40" height="39" class="fx-fill-orange"/><text x="190" y="134" text-anchor="middle" class="fx-t-sm">50%</text>
<rect x="250" y="130" width="40" height="50" class="fx-fill-orange"/><text x="270" y="123" text-anchor="middle" class="fx-t-sm">65%</text>
<rect x="330" y="126" width="40" height="54" class="fx-fill-orange"/><text x="350" y="119" text-anchor="middle" class="fx-t-sm">70%</text>
<rect x="464" y="118" width="40" height="62" class="fx-fill-green"/><text x="484" y="111" text-anchor="middle" class="fx-t-sm">80%</text>
<line x1="150" y1="180" x2="530" y2="180" class="fx-axis"/>
<text x="150" y="200" class="fx-t-sm">保留一笔有争议交易所需的比例（简化的阶梯）</text>
<text x="560" y="140" class="fx-t-sm">每个账本约 3.9 秒</text><text x="560" y="156" class="fx-t-sm">（2026 年 9 月）</text>
<text x="10" y="100" class="fx-t-sm">被剔除的交易</text><text x="10" y="116" class="fx-t-sm">等下一个账本</text>
</svg>
<figcaption>图 1 · 一轮共识。一笔交易只有在你信任的验证者中占比越来越高地同样纳入它时才能留下；当名单上 80% 签署同一结果，这个账本就终局了。不挖矿、不质押；没赶上的交易只是再等几秒，进下一个账本。</figcaption>
</figure>

和你已经知道的对照一下。在以太坊（[[ethereum-consensus]]）里，大家对验证者集合没有分歧，因为它就写在链上：谁质押了 32 ETH，谁就在里面。在 XRPL 上，验证者集合是每台服务器自己的*配置选择*。这是这个设计最大胆、也最有争议的地方。只要大家的名单重叠得足够多，最后就是同一本账；如果两群服务器信任的名单几乎不重叠，它们就可能各自终局一段不同的历史。重叠多少才够，你会在第 ① 部分用公式算，也会在课末的模拟器里亲手试。

> [!REMI] 一场跨国的奖金发放
> 第一届 Harbor 杯落幕，奖金要发给好几个国家的玩家。雷米听说 XRP 账本正是为这种事设计的：便宜的跨境付款、Ripple 发行的美元稳定币 RLUSD、账本内置的货币兑换。做决定之前，雷米想弄清三件事：发一笔奖金要花多少钱，获奖者得先准备什么，以及 Harbor 到底要信任谁。

> [!THINK] XRPL 的验证者什么也拿不到：没有出块奖励，没有手续费分成，没有质押收益。那为什么还有人去运行它？
> 先猜，再点开答案。
> ---
> 和公司自己架邮件服务器是一个道理：它们依赖这项服务。交易所、稳定币发行方、支付公司、大学以及 Ripple 自己，都需要这本账能用、而且中立；运行验证者还让它们在新功能表决时有发言权。XRPL 官方 FAQ 的说法是：给验证者发钱会“扭曲”它们的行为。代价是：验证者来自那些有业务理由到场的机构，而不是任何有资本的人——这正是第 ⑥ 部分中心化争论的一部分。

这一课拆成六块：

- ① 共识：受信名单、逐轮升高的门槛、80% 的法定人数
- ② 账户、储备金、手续费与固定供应
- ③ 代币、信任线与账本里的交易所
- ④ 支付工具箱和它的合规开关
- ⑤ XRP、Ripple 与 RLUSD
- ⑥ 取舍、批评，以及 Harbor 能用什么

## @mechanics

### ① 共识：受信名单、逐轮升高的门槛、80% 的法定人数

**名单。** 每台服务器的 UNL 列出它计票的验证者。任何人都可以运行验证者；XRPL 官方 FAQ 在 2026 年写的是网络上有“150 多个验证者”。真正要紧的是**默认 UNL**——大多数服务器原样加载的那份名单。2026 年 8 月 24 日，Ripple 和 XRP Ledger Foundation 发布了完全相同的默认名单，共 **35 个验证者**，其中 Ripple 运行 1 个。名单发布的角色已交给新的 XRPL 基金会，换了新密钥和新网址；旧的发布方在 2025 年 9 月 30 日关闭。

**轮次。** 每次账本关闭时，每个验证者广播一份*提议*：它想放进下一个账本的候选交易集合。有的验证者纳入、有的没纳入的交易，叫*有争议*的交易。每进入新的一轮，验证者只在自己 UNL 中至少达到门槛比例的成员也纳入时，才继续保留这笔有争议的交易；而门槛逐轮上升：第一轮 50%，最后到 80%（演示用的是简化阶梯 50%、65%、70%、80%）。没通过的交易不会丢失，只是等几秒进下一个账本。等 80% 在交易集合上达成一致，每个验证者就执行它，并对结果账本的哈希签发一份*验证*（validation）。

**法定人数。** 当 UNL 中足够多的成员签署了同一个哈希，服务器就认为这个账本已完全验证：

$$
Q = \lceil 0.8\,n \rceil, \qquad k_{\text{停摆}} = n - Q + 1
$$

其中 \(n\) 是你 UNL 上的验证者数，\(Q\) 是需要的签名数（*验证法定人数*），\(k_{\text{停摆}}\) 是需要沉默（或投出不同票）多少个验证者，才能让你一个账本都确认不了。对默认名单，\(n = 35\) 给出 \(Q = \lceil 28 \rceil = 28\)，恰好是 2026 年 9 月 27 日一台在线服务器报告的 `validation_quorum`；而 \(k_{\text{停摆}} = 35 - 28 + 1 = 8\)。账本平均约每 **3.87 秒**关闭一次（截至 2026 年 9 月 27 日，账本 107,267,407 之前的 10 万个账本的平均值）。

把它和 [[consensus-problem]] 里的 \(n \ge 3f + 1\) 放在一起比。经典 BFT 协议在最多三分之一验证者故障时还能继续，需要三分之二的法定人数。XRPL 做了不同的取舍：只有在故障或掉线的受信验证者**不超过 20%** 时才能继续运转（默认名单上是 35 个中的 7 个），但要让它确认一笔无效交易，需要 **80% 或更多**的验证者串通（35 个中的 28 个）。对“沉默”更不宽容，对“撒谎”的门槛更高。

**重叠。** 现在进入难点。假设 A 侧信任名单 A，B 侧信任名单 B，两份名单各有 \(n\) 个验证者，其中共享 \(m\) 个。A 侧的一个法定人数，最多可以用上只有 A 信任的全部 \(n - m\) 个验证者，再加 \(Q - (n - m)\) 个共享验证者；B 侧同理。于是两个这样的法定人数至少被迫共享

$$
2\big(Q - (n - m)\big) - m = 2Q - 2n + m
$$

个验证者，其中 \(m\) 是共享验证者数。只要这群被迫共享的验证者多于 \(f\) 个，其中就至少有一个*诚实*的验证者在两边都签了名——而诚实验证者绝不会为同一高度签两个不同的账本。所以只靠计数就能断定不会分叉的条件是

$$
m \;\ge\; 2n - 2Q + f + 1
$$

其中 \(f\) 是故障验证者的数量（悲观地假设它们全都在共享部分，并且对两边各说对方爱听的话）。当两份名单完全重叠（\(m = n\)）时，条件变成 \(f \le 2Q - n - 1\)，正是 [[consensus-problem]] 里的安全上限：对默认名单是 \(2 \times 28 - 35 - 1 = 20\) 个撒谎者。两份名单每少共享一个验证者，这个余量就一对一地少一个。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="两份重叠的 UNL 与两个法定人数的最小交集">
<rect x="50" y="30" width="156" height="30" rx="6" class="fx-box"/><text x="128" y="50" text-anchor="middle" class="fx-t">仅 A 信任：13</text>
<rect x="206" y="30" width="264" height="30" rx="6" class="fx-box2"/><text x="338" y="50" text-anchor="middle" class="fx-t-b">共享：m = 22</text>
<rect x="470" y="30" width="156" height="30" rx="6" class="fx-box"/><text x="548" y="50" text-anchor="middle" class="fx-t">仅 B 信任：13</text>
<circle cx="56" cy="84" r="4" class="fx-fill-orange"/><circle cx="68" cy="84" r="4" class="fx-fill-orange"/><circle cx="80" cy="84" r="4" class="fx-fill-orange"/><circle cx="92" cy="84" r="4" class="fx-fill-orange"/><circle cx="104" cy="84" r="4" class="fx-fill-orange"/><circle cx="116" cy="84" r="4" class="fx-fill-orange"/><circle cx="128" cy="84" r="4" class="fx-fill-orange"/><circle cx="140" cy="84" r="4" class="fx-fill-orange"/><circle cx="152" cy="84" r="4" class="fx-fill-orange"/><circle cx="164" cy="84" r="4" class="fx-fill-orange"/><circle cx="176" cy="84" r="4" class="fx-fill-orange"/><circle cx="188" cy="84" r="4" class="fx-fill-orange"/><circle cx="200" cy="84" r="4" class="fx-fill-orange"/>
<circle cx="212" cy="84" r="4" class="fx-fill-muted"/><circle cx="224" cy="84" r="4" class="fx-fill-muted"/><circle cx="236" cy="84" r="4" class="fx-fill-muted"/><circle cx="248" cy="84" r="4" class="fx-fill-muted"/><circle cx="260" cy="84" r="4" class="fx-fill-muted"/><circle cx="272" cy="84" r="4" class="fx-fill-muted"/><circle cx="284" cy="84" r="4" class="fx-fill-muted"/><circle cx="296" cy="84" r="4" class="fx-fill-red"/><circle cx="308" cy="84" r="4" class="fx-fill-red"/><circle cx="320" cy="84" r="4" class="fx-fill-red"/><circle cx="332" cy="84" r="4" class="fx-fill-red"/><circle cx="344" cy="84" r="4" class="fx-fill-red"/><circle cx="356" cy="84" r="4" class="fx-fill-red"/><circle cx="368" cy="84" r="4" class="fx-fill-red"/><circle cx="380" cy="84" r="4" class="fx-fill-green"/><circle cx="392" cy="84" r="4" class="fx-fill-muted"/><circle cx="404" cy="84" r="4" class="fx-fill-muted"/><circle cx="416" cy="84" r="4" class="fx-fill-muted"/><circle cx="428" cy="84" r="4" class="fx-fill-muted"/><circle cx="440" cy="84" r="4" class="fx-fill-muted"/><circle cx="452" cy="84" r="4" class="fx-fill-muted"/><circle cx="464" cy="84" r="4" class="fx-fill-muted"/>
<circle cx="476" cy="84" r="4" class="fx-fill-blue"/><circle cx="488" cy="84" r="4" class="fx-fill-blue"/><circle cx="500" cy="84" r="4" class="fx-fill-blue"/><circle cx="512" cy="84" r="4" class="fx-fill-blue"/><circle cx="524" cy="84" r="4" class="fx-fill-blue"/><circle cx="536" cy="84" r="4" class="fx-fill-blue"/><circle cx="548" cy="84" r="4" class="fx-fill-blue"/><circle cx="560" cy="84" r="4" class="fx-fill-blue"/><circle cx="572" cy="84" r="4" class="fx-fill-blue"/><circle cx="584" cy="84" r="4" class="fx-fill-blue"/><circle cx="596" cy="84" r="4" class="fx-fill-blue"/><circle cx="608" cy="84" r="4" class="fx-fill-blue"/><circle cx="620" cy="84" r="4" class="fx-fill-blue"/>
<rect x="50" y="102" width="336" height="18" rx="4" class="fx-area-hl"/><text x="56" y="115" class="fx-t-hl">A 侧的法定人数：28 个签名</text>
<rect x="290" y="126" width="336" height="18" rx="4" class="fx-area-ok"/><text x="620" y="139" text-anchor="end" class="fx-t-ok">B 侧的法定人数：28 个签名</text>
<rect x="290" y="74" width="96" height="76" rx="4" fill="none" class="fx-line-bad fx-dash"/>
<text x="338" y="170" text-anchor="middle" class="fx-t-bad">被迫重叠：2Q − 2n + m = 8 个验证者</text>
<text x="338" y="188" text-anchor="middle" class="fx-t-sm">其中 7 个可能是故障的（红）；至少 1 个诚实的（绿）在两边都签了名——</text>
<text x="338" y="204" text-anchor="middle" class="fx-t-sm">而诚实验证者绝不为两个账本签名，所以两个法定人数不可能冲突</text>
</svg>
<figcaption>图 2 · 用 \(n = 35\)、\(Q = 28\)、\(m = 22\)、\(f = 7\) 演示计数论证。每一侧的法定人数都必须“溢”进共享区，两股溢出至少重叠 8 个验证者。只要再多一个故障验证者，或者少一个共享验证者，这块重叠就可能全是故障节点——两侧就可能各自终局不同的账本。</figcaption>
</figure>

> [!EXAMPLE] 默认名单需要多大的重叠？
> 取 \(n = 35\)、\(Q = 28\)：\(2n - 2Q = 70 - 56 = 14\)。
> - 没有故障验证者：\(m \ge 14 + 0 + 1 = 15\)，即两份名单至少共享 35 个中的 15 个（43%）。
> - 7 个故障（20%，35 人名单最多能少掉这么多，仍凑得齐 28 个签名）：\(m \ge 14 + 7 + 1 = 22\)，即 63%。
>
> 这只是最后签名那一步的计数下限。Ripple 自己的研究人员对完整的多轮协议做过分析，结论是：最坏情况下，真实协议需要的重叠要多得多——这也是现实中几乎所有服务器都跑同一份默认名单的原因之一。

最后这句话，正是中心化争论的核心：重叠要求把所有人推向同一份名单，而同一份名单让它的发布方变得举足轻重。第 ⑥ 部分会把两边的理由都摆出来。

**改规则。** 新功能以*修正案*（amendment）的形式上线。一项修正案只有在**超过 80% 的受信验证者连续两周支持**之后才会激活。第 ④ 部分的各项功能都是这样上线的；这也解释了为什么截至 2026 年 9 月，还有几项已经写好的功能在等票。第 ② 部分讲的储备金这类参数，则走另一套机制——*费用投票*（fee voting）：每个验证者公布自己偏好的数值，等足够多的受信验证者投给同一个新值，账本就切换过去。

### ② 账户、储备金、手续费与固定供应

XRPL 账户有一个以 `r` 开头的地址、一个以 **drop** 计的余额（1 XRP = 1,000,000 drops），以及一个 `Sequence` 序号，作用相当于以太坊的 nonce：每笔交易用下一个号，签过名的付款没法被重放。地址来自你在 [[wallets-keys]] 里见过的同一类密钥。XRPL 支持 secp256k1（也支持 ed25519）；它对公钥先做 SHA-256，再做 RIPEMD-160，把得到的 20 字节 *Account ID* 用自己的 base58 字母表编码。用雷米和萨姆的教学密钥试试：

::demo[xrp-ledger-address]

**账户储备金。** 账户里必须留有最低余额才算存在；它在账本上每拥有一个对象（一条信任线、一张挂单、一笔托管、一张支票、一份 MPT 持仓），这个最低额就再往上加：

$$
R = R_{\text{基础}} + R_{\text{对象}} \cdot k
$$

其中 \(R\) 是账户里必须保持锁定的 XRP，\(R_{\text{基础}}\) 是基础储备，\(R_{\text{对象}}\) 是每个对象的所有者储备，\(k\) 是账户拥有的对象数。自 **2024 年 12 月 2 日**起，\(R_{\text{基础}} = 1\) XRP、\(R_{\text{对象}} = 0.2\) XRP，是验证者通过费用投票从 10 和 2 XRP 降下来的；2026 年 9 月 27 日实测仍是 1 和 0.2（2026 年 7 月曾讨论再降，但没有改）。储备金是账本对付垃圾数据的办法：往账本里存东西，就得锁住资本。它是*锁定*，不是花掉——删掉一个对象，它的 0.2 XRP 就回来了。

::demo[xrp-ledger-reserve]

**手续费。** 每笔交易至少付 **10 drops**，而且“这些 XRP 被不可撤销地销毁”。账本繁忙时，挤进当前开放账本的费用呈指数上升，所以在诚实用户被挤出去之前，刷垃圾交易的人的成本早已爆炸。

**供应。** 1,000 亿枚 XRP 全部在创世时生成，没有任何机制能再造。手续费只会让总量变小：

$$
S_{\text{现在}} = S_{\text{创世}} - \sum_{\text{所有交易}} \text{手续费}_i
$$

其中 \(S\) 是总供应量，求和遍及历史上付过的每一笔手续费。2026 年 9 月 27 日，一次在线 `ledger` 调用报告 `total_coins` 为 99,985,608,557 XRP，所以自 2012 年以来共烧掉了 \(100{,}000{,}000{,}000 - 99{,}985{,}608{,}557 = 14{,}391{,}443\) XRP。

> [!EXAMPLE] 用数字看储备金和燃烧
> - Harbor 的 XRPL 账户有 1 条信任线（对 RLUSD）、2 张挂单、1 笔托管，共拥有 \(k = 4\) 个对象：锁定 \(R = 1 + 0.2 \times 4 = 1.8\) XRP。
> - 给 5,000 名玩家开户，每人一个新账户加一条信任线：玩家们合计锁定 \(5{,}000 \times (1 + 0.2) = 6{,}000\) XRP；按 2024 年以前的规则是 \(5{,}000 \times (10 + 2) = 60{,}000\) XRP。
> - 这 1,440 万枚被烧掉的 XRP，能用最低手续费解释吗？账本至今关闭了约 1.07 亿个账本。就算每个账本都有 1,000 笔交易、每笔只付 10 drops：\(1.07 \times 10^{8} \times 10^{3} \times 10 = 1.07 \times 10^{12}\) drops \(= 107\) 万 XRP。所以账本一生中实际付出的平均手续费一定远高于最低值；繁忙时段和垃圾交易潮里被抬高的费用，是最可能的原因。

Ripple 公司至今仍持有供应量的很大一块。每月 1 日，最多 **10 亿 XRP** 从它的托管账户释放，Ripple 通常会把其中 7 亿到 9 亿重新锁回去；截至 2026 年 9 月，托管里还剩约 **312.8 亿**，CoinGecko 统计的流通量约 628.8 亿（两者都是二手来源）。

### ③ 代币、信任线与账本里的交易所

**发行代币与信任线。** 在以太坊上，代币是一个带余额映射的合约（[[erc20]]）。在 XRPL 上，任何人不写代码就能*发行*代币，但持有人必须先向发行方开一条**信任线**（trust line）：一个账本对象，意思是“我最多接受你这么多的 USD”。余额就记在这条信任线上。这样的代币字面上就是一张欠条（IOU）——它值多少，取决于发行方的承诺值多少，所以发行方是谁至关重要。货币代码可以是三个字母，也可以是 40 位十六进制：RLUSD 写作 `524C555344`（“RLUSD”的 ASCII 字节）后面补零。

**多用途代币**（Multi-Purpose Token，MPT）自 2025 年 10 月上线，是更简单的原生标准：固定最大供应、可选的转账费、持有人授权、追回、元数据。持有 MPT 同样会生成一个对象，所以同样要付 0.2 XRP 的所有者储备。

**内置的交易所。** 账本原生就有订单簿（任何人都能挂一张 *offer*），而且自 **2024 年 3 月 22 日**起还有自动做市商（XLS-30），原理与 [[amm]] 里的恒定乘积池相同。一笔跨币种付款不需要任何 DEX 合约：付款方写明收款方必须收到多少、自己最多愿意花多少，账本就会走汇率更好的订单簿或 AMM 池，必要时还会经 XRP 中转一跳（*自动桥接*，auto-bridging）。

```json
{
  "TransactionType": "Payment",
  "Account": "rPS5XbXdBZ6NdNLFMrjyYwQm8yqwcTfRLi",
  "Destination": "rMEftZVHspqPfBvGQTEdDY1RwsVxqGq2zK",
  "Amount": {
    "currency": "524C555344000000000000000000000000000000",
    "issuer": "r… (RLUSD issuer)",
    "value": "25"
  },
  "SendMax": { "currency": "EUR", "issuer": "r…", "value": "24" },
  "Fee": "10",
  "Sequence": 7
}
```

萨姆（教学密钥，`rPS5…fRLi`）付给雷米（`rMEf…q2zK`）恰好 25 RLUSD，自己最多花 24 个欧元代币。如果没有任何路径能用 24 欧元以内送到 25 RLUSD，整笔付款失败；不会出现“做了一半”的情况。

<figure>
<svg viewBox="0 0 700 220" role="img" aria-label="一笔跨币种付款经过 XRPL 的订单簿和 AMM">
<defs><marker id="xrp-ledger-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="140" height="34" rx="8" class="fx-box2"/><text x="80" y="32" text-anchor="middle" class="fx-t">欧元代币发行方</text>
<rect x="540" y="10" width="150" height="34" rx="8" class="fx-box2"/><text x="615" y="32" text-anchor="middle" class="fx-t">RLUSD 发行方</text>
<rect x="10" y="94" width="120" height="44" rx="8" class="fx-hl"/><text x="70" y="113" text-anchor="middle" class="fx-t-b">萨姆</text><text x="70" y="129" text-anchor="middle" class="fx-t-sm">最多付 24 EUR</text>
<rect x="170" y="94" width="130" height="44" rx="8" class="fx-box"/><text x="235" y="113" text-anchor="middle" class="fx-t-b">EUR/XRP</text><text x="235" y="129" text-anchor="middle" class="fx-t-sm">订单簿</text>
<rect x="340" y="94" width="150" height="44" rx="8" class="fx-box"/><text x="415" y="113" text-anchor="middle" class="fx-t-b">XRP/RLUSD</text><text x="415" y="129" text-anchor="middle" class="fx-t-sm">AMM 池</text>
<rect x="560" y="94" width="130" height="44" rx="8" class="fx-ok"/><text x="625" y="113" text-anchor="middle" class="fx-t-b">雷米</text><text x="625" y="129" text-anchor="middle" class="fx-t-sm">收到 25 RLUSD</text>
<line x1="130" y1="116" x2="167" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/>
<line x1="300" y1="116" x2="337" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/><text x="318" y="108" text-anchor="middle" class="fx-t-sm">XRP</text>
<line x1="490" y1="116" x2="557" y2="116" class="fx-line-hl" marker-end="url(#xrp-ledger-ah2)"/>
<line x1="70" y1="94" x2="70" y2="44" class="fx-line-muted fx-dash"/><text x="78" y="72" class="fx-t-sm">信任线</text>
<line x1="625" y1="94" x2="625" y2="44" class="fx-line-muted fx-dash"/><text x="617" y="72" text-anchor="end" class="fx-t-sm">信任线</text>
<path d="M70,138 C70,196 625,196 625,138" fill="none" class="fx-line fx-dash" marker-end="url(#xrp-ledger-ah2)"/>
<text x="348" y="210" text-anchor="middle" class="fx-t-sm">另一条路：直接的 EUR/RLUSD 订单簿——账本挑更便宜的那条</text>
</svg>
<figcaption>图 3 · 一笔 Payment 交易，好几跳。账本的路径寻找会比较直接的 EUR/RLUSD 订单簿，和经 XRP 自动桥接的路线（先走订单簿，再走 AMM 池），哪条能用更少的欧元送到 25 RLUSD 就用哪条。两端都通过信任线持有代币，所以两端各自信任的是不同的发行方。</figcaption>
</figure>

> [!WARN] 马洛里的“部分支付”
> Payment 可以带上*部分支付*（partial payment）标志：路径流动性不够时，允许实际到账少于 `Amount`。马洛里给一家网店发一笔付款，`Amount` 写着 25 RLUSD，实际只到账 0.01。如果网店按 `Amount` 给顾客记账，就等于白送马洛里 25 美元的货。解决办法：读交易结果元数据里的 `delivered_amount` 字段，永远不要读 `Amount`。XRPL 官方文档专门警告过这个陷阱。

### ④ 支付工具箱和它的合规开关

XRPL 主网不跑通用智能合约，而是通过修正案不断增加内置的交易类型。截至 2026 年 9 月（启用日期经 2026 年 9 月 27 日的在线 `feature` 调用确认）：

| 功能 | 上线时间 | 作用 |
|---|---|---|
| 托管（XRP） | 2024 年以前 | 把 XRP 锁到某个时间或某个条件满足 |
| TokenEscrow | 2026-02-12 | 对发行代币做同样的事 |
| 支付通道、支票 | 2024 年以前 | 链下凭证批量结算；延期付款 |
| Clawback（追回） | 2024-02-08 | 发行方可以收回自己的代币 |
| DID、PriceOracle | 2024-10-30 / 11-02 | 身份标识与链上价格数据 |
| DeepFreeze（深度冻结） | 2025-05-04 | 发行方可以让某个持有人既不能收也不能发 |
| Credentials（凭证） | 2025-09-04 | 诸如“已通过 KYC”的证明 |
| MPTokensV1 | 2025-10-01 | 多用途代币 |
| PermissionedDomains | 2026-02-04 | 用凭证搭起来的准入名单 |
| PermissionedDEX | 2026-02-18 | 只有名单内成员能用的订单簿 |

规律很清楚：**越新的功能，越是为受监管的发行方和交易者准备的合规工具。** 一家银行可以发行代币，要求持有人出示凭证，依法院命令冻结或追回，再把它放到只对已验证成员开放的订单簿上交易——全程不用部署任何合约。

有两个限制很重要。第一，这些控制只对*发行代币*有效：**原生 XRP 不能被冻结，也不能被追回。**2026 年 9 月 Bitget 被盗（约 3.875 亿美元，其中约 1.03 亿枚 XRP）之后，CoinDesk 指出 Ripple 没有内置手段拦下攻击者的 XRP。第二，截至 2026 年 9 月，好几项功能仍在等待：原生**借贷协议**（支持率 37.14%；服务器 3.4.0 版加入了修订后的 `LendingProtocolV1_1`）、**单资产金库**（45.71%）、**批量交易**。第一版批量交易修正案被撤回了：2026 年 2 月 19 日，一位借助 AI 审计工具的研究者发现了一个严重的签名缺陷，可以在没有私钥的情况下挪动受害者账户里的资金；因为它从未激活，没有任何损失。替代它的 `BatchV1_1` 已越过 80% 线，预计 2026 年 9 月 29 日激活。

可编程性放在别处。**Hooks**（账本上的小程序）跑在 **Xahau** 上，这是一条 2023 年 10 月 31 日上线的独立网络，不是 XRPL。**XRPL EVM 侧链**（主网 2025 年 6 月 30 日）是一条独立的 Cosmos-SDK 链，运行 Solidity、以 XRP 付 Gas，通过 Axelar 跨链桥与 XRPL 相连——所以它的安全性是它自己的验证者集合加一座桥（[[bridges]]）。服务器软件本身在 3.2.0 版（2026 年 6 月 15 日）从 `rippled` 改名为 **`xrpld`**，这是和公司名拉开距离的象征性一步。

### ⑤ XRP、Ripple 与 RLUSD

**XRP** 完全没有增发。没有质押，所以协议本身不产生收益；总量只会因手续费燃烧而减少。真正影响流通量的，是第 ② 部分讲的 Ripple 托管释放节奏。

**RLUSD** 是 Ripple 的美元稳定币，2024 年 12 月推出，由 Ripple 旗下受纽约州金融服务局（NYDFS）监管的 Standard Custody & Trust 发行，德勤出具鉴证报告。它在 2025 年 11 月突破 10 亿美元，2026 年 9 月 27 日约为 **24.9 亿美元**（DefiLlama），其中约 13.9 亿在以太坊、11.0 亿在 XRPL，另有少量部署在 Base、Optimism、Ink、Unichain 和 EVM 侧链上。作为对比，同一天 USDT 约为 1,837.5 亿美元（[[stablecoins]]）。RLUSD 是一种发行方明确、受监管的美元——第 ④ 部分那些凭证和冻结工具，就是为这类代币准备的。

**SEC 诉讼。** 2023 年 7 月，法院裁定 Ripple 在交易所上的程序化销售 XRP 不构成证券发行，而机构销售构成。2024 年 8 月的判决处以 **1.25 亿美元罚款，并禁止向机构销售 XRP**；法官后来拒绝了把罚款降到 5,000 万美元的请求。**2025 年 8 月 7 日**，双方都撤回了上诉，这份判决因此生效。[[securities-law]] 会用这个案子讲 Howey 测试。

**华尔街。** 美国第一只 XRP 现货 ETF——Canary 的 **XRPC**——在 2025 年 11 月 13 日开始交易，随后是 Bitwise（2025 年 11 月 20 日）和灰度的 GXRP（2025 年 11 月 24 日），见 [[institutions]]。Ripple 公司一直在收购金融基础设施：Hidden Road（2025 年 4 月宣布，12.5 亿美元，现为 Ripple Prime）、GTreasury（约 10 亿美元，现为 Ripple Treasury）、Rail 等等；美国货币监理署（OCC）在 2025 年 12 月给 Ripple National Trust Bank 发了**有条件**批准（截至 2026 年 9 月未见最终批准）。Ripple 的支付产品实际跑了多少量，没有经过核实的公开数字，看到任何“头条数字”都要打个问号。

### ⑥ 取舍、批评，以及 Harbor 能用什么

**中心化。** *批评：*现实中几乎每台服务器都用同一份由两家发布方维护的 35 人名单，其中一家就是 Ripple；而第 ① 部分的重叠数学说明，偏离这份公共名单是有风险的。谁控制名单，谁就决定谁有投票权。*辩护：*没有任何规则强迫谁用这份名单；Ripple 只运行 35 个中的 1 个；网络上有 150 多个验证者；2025 年交给基金会、2026 年改名 `xrpld`，都是有意把账本和公司分开。两句话同时成立：*验证者*是多元的，*名单*是集中的。

**Ripple 手里的 XRP。** *批评：*每月的托管释放压在市场头上，而且法院认定公司的机构销售属于未注册的证券发行。*辩护：*托管是公开的，大部分会重新锁回去；程序化销售被认定不构成证券发行。

**设计上的取舍**，谈不上丑闻，只是选择：不挖矿也能几秒终局，但对沉默验证者的容忍度更低（20% 而不是三分之一）；主网没有合约漏洞，因为根本没有合约，但也没有无需许可的创新——新功能要等 80% 的投票，而批量交易的漏洞说明协议代码本身照样会出错；储备金挡住了垃圾数据，却让新用户在第一笔付款之前先得有 1 XRP；代币是欠条，每个发行方都要分别信任。

> [!REMI] 在 XRPL 上发 Harbor 杯奖金
> 假设有 40 位获奖者，每人 25 RLUSD。每位获奖者都需要一个已激活的账户和一条信任线：\(40 \times (1 + 0.2) = 48\) XRP 的储备金，得有人在第一笔奖金之前先垫上。付款本身烧掉 \(40 \times 10 = 400\) drops，也就是 0.0004 XRP。在 Base 上，同样 40 笔 USDC 转账大约花 \(40 \times \$0.001 = \$0.04\)，不用任何准备，但也没有内置的货币兑换。雷米的结论：XRPL 是一条很好的*发奖通道*，尤其是获奖者想收本国货币时；但 HBR 和 Harbor 船只需要智能合约，所以游戏留在 Base，由支付服务商在幕后使用 XRPL。[[choosing-a-chain]] 会把所有链摆在一起，再回到这个决定。

> [!FACT] 现状（2026 年 9 月）
> 已上线：UNL 共识，默认名单 35 个验证者（法定人数 28）；约 3.9 秒一个账本；储备金 1 + 0.2 XRP；带 AMM 的原生 DEX、MPT、凭证、许可域和许可制 DEX；RLUSD 约 24.9 亿美元。待定：原生借贷（未过 80% 线）、单资产金库、`BatchV1_1`（预计 2026 年 9 月 29 日）。在别处：Hooks 在 Xahau，Solidity 在独立的 EVM 侧链。已了结：SEC 诉讼，1.25 亿美元罚款维持原判。已上市：美国 XRP 现货 ETF，自 2025 年 11 月起交易。

## @analogy
想象一座小镇的土地登记簿由一群公证人维护。镇上每个办事处都有一份自己信任的公证人名单。每隔几秒，公证人们互相比对准备加到登记簿上的这一页改动；见过某项改动的人太少，这项改动就留到下一页。在你的办事处，一页纸要成为正式记录，需要*你的*名单上每五个公证人里有四个在完全相同的一页上盖章。没有人按盖章次数给公证人发钱：他们就是镇上的银行、商行和大学，他们到场，是因为自己的生意依赖这本登记簿不出错。每项改动交的那点印花税，直接扔进火里烧掉，不给任何人。

登记处里还内置了一个换汇柜台。你想用欧元付款、卖家想收美元，办事员当场找出最便宜的一串兑换，全部记成一条记录。为了不让登记簿塞满垃圾，你名下的每一条记录都要押一小笔保证金，删掉记录时再退给你。

这幅图的危险一看就明白：两个办事处的公证人名单如果几乎不重叠，它们可能各自盖章认定不同的一页。所以每个办事处最后都抄了几乎同一份名单——小镇因此只有一本账，但名单的发布者也因此权力很大。类比失效的地方：公证人是看得见的人，验证者是看不见的密钥；高明的伪造者能仿刻公章，签名却仿不了；登记处的办事员可以悄悄改正错误，而一个已验证的账本永远改不了——哪怕是为了追回刚被偷走的 XRP。

## @misconceptions
- **“XRP 就是 Ripple。”** —— Ripple 是一家公司。XRP 账本是一个开放网络，有 150 多个验证者，Ripple 只运行其中一个；XRP 是账本的原生资产，只不过 Ripple 恰好持有很多。
- **“XRPL 的验证者靠验证赚 XRP。”** —— 没有任何奖励。手续费被烧掉，验证者由依赖这本账的机构运行。
- **“账户储备金是一笔手续费。”** —— 它是锁定，不是花掉。删掉一个对象（一条信任线、一张挂单），它的 0.2 XRP 就释放出来。
- **“Ripple 能冻结任何 XRP。”** —— 冻结和追回只对 RLUSD 这类发行代币有效。原生 XRP 不能被冻结，所以 2026 年 9 月 Bitget 被盗的 XRP 没法拦截。
- **“XRPL 有以太坊那样的智能合约。”** —— 主网上是经修正案表决加入的内置交易类型。Hooks 在独立的 Xahau 网络上，Solidity 在独立的 EVM 侧链上；截至 2026 年 9 月，原生借贷还没上线。
- **“SEC 诉 Ripple 以 5,000 万美元和解告终。”** —— 法官拒绝了那次降额。1.25 亿美元罚款和对机构销售的禁令维持不变；双方在 2025 年 8 月 7 日撤回了上诉。

## @takeaways
- 每台 XRPL 服务器信任一份唯一节点列表；名单中 80% 签署同一个账本，这个账本对它就终局了（2026 年 9 月默认名单为 35 个中的 28 个），约每 3.9 秒一次。
- 受信验证者中故障不超过 20%（35 个中的 7 个）时账本能继续运转；服务器之间的安全性取决于名单是否重叠得够多——按计数至少 \(m \ge 2n - 2Q + f + 1\)——这把所有人推向同一份默认名单。
- 不挖矿、不质押、没有奖励：手续费（至少 10 drops）被烧掉；1 XRP 加每个对象 0.2 XRP 的储备金用来挡垃圾数据。
- 代币是信任线上的欠条或 MPT，在内置的订单簿和 AMM 上交易；新功能都是合规工具（凭证、深度冻结、追回、许可制 DEX）——但原生 XRP 不能被冻结。
- RLUSD（2026 年 9 月约 24.9 亿美元）是 Ripple 受监管的美元；SEC 诉讼以 1.25 亿美元罚款维持原判告终；美国 XRP 现货 ETF 自 2025 年 11 月起交易。

## @quiz
1. 一台服务器的 UNL 有 35 个验证者，确认一个账本需要其中 80% 签名。要沉默多少个验证者，它才一个账本都确认不了？
   - [ ] 12 个
   - [x] 8 个
   - [ ] 18 个
   - [ ] 28 个
   > 法定人数 \(Q = \lceil 0.8 \times 35 \rceil = 28\)。沉默 8 个时只剩 27 个能签，差一个：\(k_{\text{停摆}} = n - Q + 1 = 8\)。12 是 35 个节点的经典 BFT 数字（超过三分之一），XRPL 不用这套。
2. 为什么两台服务器的 UNL 重叠多少很重要？
   - [ ] 两份名单上都有的验证者会拿两份报酬，导致增发
   - [ ] 账户储备金是按重叠程度计算的
   - [x] 名单共享的验证者太少时，两侧可能各自在不同的账本上凑够 80%——也就是分叉
   - [ ] 重叠程度决定账本多久关闭一次
   > 两个法定人数至少要共享 \(2Q - 2n + m\) 个验证者。如果这群共享的验证者可能全是故障节点，两侧就能确认互相冲突的账本。验证者从来不拿报酬，账本节奏也和重叠无关。
3. 雷米的 XRPL 账户有 3 条信任线和 2 张挂单。按 2024 年 12 月以来的规则，必须锁定多少 XRP？
   - [x] 2 XRP
   - [ ] 1 XRP
   - [ ] 20 XRP
   - [ ] 5 XRP
   > \(R = 1 + 0.2 \times 5 = 2\) XRP。20 XRP 是旧规则（\(10 + 2 \times 5\)）；1 XRP 漏算了拥有的对象。
4. 萨姆为一笔付款交的 10 drops 手续费去了哪里？
   - [ ] 给了提议这个账本的验证者
   - [ ] 进了 Ripple 的托管账户
   - [ ] 由默认名单上的 35 个验证者平分
   - [x] 被销毁，XRP 总量永久减少
   > XRPL 的手续费会被烧掉。所以到 2026 年 9 月，总供应已从 1,000 亿降到 99,985,608,557 XRP；这也是验证者没有收入的原因。
5. 一家网店读取收到的 XRPL 付款里的 `Amount` 字段来给顾客记账。马洛里能利用什么？
   - [ ] 七天后把这笔付款撤回
   - [x] 发一笔“部分支付”，`Amount` 显示全价，实际几乎没到账
   - [ ] 冻结网店的 XRP 余额
   - [ ] 降低网店服务器的验证法定人数
   > 带部分支付标志的 Payment 实际到账可以少于 `Amount`。接入方必须读结果元数据里的 `delivered_amount`。XRPL 付款是终局的，原生 XRP 不能被冻结，马洛里也改不了任何人的法定人数。
6. 截至 2026 年 9 月，关于 SEC 诉 Ripple，哪一项说法准确？
   - [ ] 以 5,000 万美元和解告终
   - [ ] 法院认定每一笔 XRP 销售都是证券发行
   - [x] 1.25 亿美元罚款和对机构销售的禁令维持；双方在 2025 年 8 月撤回上诉
   - [ ] 案子仍在上诉法院审理
   > 2023 年 7 月的裁决把程序化销售（不构成证券发行）和机构销售（构成证券发行）分开；2024 年 8 月的判决定下了罚款和禁令；2025 年 8 月 7 日上诉被撤回。降到 5,000 万美元的请求被驳回。

## @further
- [XRPL 文档：共识协议](https://xrpl.org/docs/concepts/consensus-protocol) —— UNL、提议轮次和验证的官方说明。
- [XRPL 文档：储备金](https://xrpl.org/docs/concepts/accounts/reserves) —— 基础储备、所有者储备，以及哪些对象要计数。
- [XRPL：已知修正案](https://xrpl.org/resources/known-amendments) —— 每项功能的状态和得票。
- [XRPL 文档：多用途代币](https://xrpl.org/docs/concepts/tokens/fungible-tokens/multi-purpose-tokens) —— 较新的原生代币标准。
- [XRPL 文档：许可制 DEX](https://xrpl.org/docs/concepts/tokens/decentralized-exchange/permissioned-dexes) —— 凭证和许可域怎样给订单簿设门槛。
- [XRPL 常见问题](https://xrpl.org/about/faq) —— 验证者数量，以及验证者为什么不拿报酬。
- [Ripple：XRPL EVM 侧链主网上线](https://ripple.com/insights/xrpl-evm-sidechain-mainnet-is-live/) —— 在 XRP 的世界里，Solidity 跑在哪里。

## @next
XRPL 不给任何验证者发钱，在稳定币上一直是小角色。TRON 走了反方向——27 个选举产生、领取新增 TRX 的出块者——结果装下了全世界一半的 USDT。它的能量模型怎样给一笔转账定价？为什么这么多数字美元落脚在那里？[[tron]] 来回答。
