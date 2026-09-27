---
id: l1-design-space
prereqs: consensus-problem, pow-pos, gas-eip1559, scaling-problem
demo: l1-design-space
---

# L1 设计空间：执行、共识与取舍

## @hook
雷米总听人说“Solana 快”“Sui 能并行”“比特币慢”。快不是一个能直接装到链上的功能，它是大约七个设计选择的结果，而每一个选择都要在别处付出代价。这一课把这些旋钮交到你手里，让你能像读产品规格表一样读懂任何一条 L1。

## @bridge
Harbor 的代币、船只、池子和 DAO 都住在以太坊的 L2——Base 上；[[market-design]] 用Harbor 杯预测市场收尾了经济层。多链层要离开以太坊的街区了。[[consensus-problem]] 讲了机器之间怎样达成一致，[[scaling-problem]] 讲了为什么没有一条链能同时拿到吞吐量、去中心化和便宜的验证；现在我们把 L1 的其他造法一一摊开。这一课落在第 ② 个观念：验证——谁能检查这条链、一个结果多快变成终局；同时落在第 ① 个观念：状态——共享状态长什么样、怎样被执行。

## @intuition
先看所有区块链的共同点。一条 L1 是全世界各存一份的同一台状态机：一份状态（谁拥有什么、哪段代码住在哪里），改变它的交易，以及让成千上万个互不认识的人对交易顺序达成一致的办法（见 [[what-is-blockchain]]）。这部分大家都一样，其余的全是选择。

想象一张有七行的设计表。设计一条 L1，就是把每一行填上：

1. **状态模型**——共享状态由什么组成：一枚枚“硬币”（UTXO）、账户，还是对象。
2. **执行**——一个区块里的交易是一笔接一笔地跑，还是在多个处理器核心上同时跑？
3. **共识**——验证者怎样对顺序达成一致：最长的链胜出、一轮轮投票，还是一张区块互相引用的网。
4. **最终性**——一笔交易要多久才永远无法撤销：一小时、几分钟、几秒，还是不到一秒。
5. **费用市场**——全部区块空间只有一个价格，还是每个拥挤的地方各有各的价格？
6. **架构**——一条链把所有工作都做了（单体），还是把一部分工作交给别的层（模块化）？
7. **机器与人**——用哪种虚拟机跑代码，验证者的电脑要多强，验证者有多少个。

<figure>
<svg viewBox="0 0 700 322" role="img" aria-label="L1 设计菜单：六个旋钮，以及各条链的选择">
<defs><marker id="l1-design-space-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="126" y1="16" x2="688" y2="16" class="fx-line-muted" marker-start="url(#l1-design-space-ah)" marker-end="url(#l1-design-space-ah)"/>
<text x="134" y="30" class="fx-t-ok">更便宜验证、更简单</text><text x="684" y="30" text-anchor="end" class="fx-t-hl">更快、更并行、机器更大</text>
<text x="10" y="68" class="fx-t-b">状态</text>
<rect x="118.0" y="44" width="139.0" height="38" rx="7" class="fx-ok"/><text x="187.5" y="60" text-anchor="middle" class="fx-t-b">UTXO</text><text x="187.5" y="75" text-anchor="middle" class="fx-t-sm">比特币、Cardano</text>
<rect x="263.0" y="44" width="139.0" height="38" rx="7" class="fx-box"/><text x="332.5" y="60" text-anchor="middle" class="fx-t-b">账户</text><text x="332.5" y="75" text-anchor="middle" class="fx-t-sm">以太坊、BNB、Monad</text>
<rect x="408.0" y="44" width="139.0" height="38" rx="7" class="fx-box"/><text x="477.5" y="60" text-anchor="middle" class="fx-t-b">代码与数据分离</text><text x="477.5" y="75" text-anchor="middle" class="fx-t-sm">Solana</text>
<rect x="553.0" y="44" width="139.0" height="38" rx="7" class="fx-hl"/><text x="622.5" y="60" text-anchor="middle" class="fx-t-b">对象</text><text x="622.5" y="75" text-anchor="middle" class="fx-t-sm">Sui</text>
<text x="10" y="114" class="fx-t-b">执行</text>
<rect x="118.0" y="90" width="187.3" height="38" rx="7" class="fx-ok"/><text x="211.7" y="106" text-anchor="middle" class="fx-t-b">顺序执行</text><text x="211.7" y="121" text-anchor="middle" class="fx-t-sm">比特币、以太坊</text>
<rect x="311.3" y="90" width="187.3" height="38" rx="7" class="fx-box"/><text x="405.0" y="106" text-anchor="middle" class="fx-t-b">声明式并行</text><text x="405.0" y="121" text-anchor="middle" class="fx-t-sm">Solana、Sui</text>
<rect x="504.7" y="90" width="187.3" height="38" rx="7" class="fx-hl"/><text x="598.3" y="106" text-anchor="middle" class="fx-t-b">乐观并行</text><text x="598.3" y="121" text-anchor="middle" class="fx-t-sm">Aptos、Monad</text>
<text x="10" y="160" class="fx-t-b">共识</text>
<rect x="118.0" y="136" width="110.0" height="38" rx="7" class="fx-ok"/><text x="173.0" y="152" text-anchor="middle" class="fx-t-b">最长链</text><text x="173.0" y="167" text-anchor="middle" class="fx-t-sm">比特币</text>
<rect x="234.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="289.0" y="152" text-anchor="middle" class="fx-t-b">按纪元投票</text><text x="289.0" y="167" text-anchor="middle" class="fx-t-sm">以太坊</text>
<rect x="350.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="405.0" y="152" text-anchor="middle" class="fx-t-b">投票锁定</text><text x="405.0" y="167" text-anchor="middle" class="fx-t-sm">Solana（现在）</text>
<rect x="466.0" y="136" width="110.0" height="38" rx="7" class="fx-box"/><text x="521.0" y="152" text-anchor="middle" class="fx-t-b">BFT 轮次</text><text x="521.0" y="167" text-anchor="middle" class="fx-t-sm">Cosmos、Aptos</text>
<rect x="582.0" y="136" width="110.0" height="38" rx="7" class="fx-hl"/><text x="637.0" y="152" text-anchor="middle" class="fx-t-b">DAG</text><text x="637.0" y="167" text-anchor="middle" class="fx-t-sm">Sui</text>
<text x="10" y="206" class="fx-t-b">最终性</text>
<rect x="118.0" y="182" width="110.0" height="38" rx="7" class="fx-ok"/><text x="173.0" y="198" text-anchor="middle" class="fx-t-b">约 1 小时</text><text x="173.0" y="213" text-anchor="middle" class="fx-t-sm">比特币</text>
<rect x="234.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="289.0" y="198" text-anchor="middle" class="fx-t-b">约 13 分钟</text><text x="289.0" y="213" text-anchor="middle" class="fx-t-sm">以太坊</text>
<rect x="350.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="405.0" y="198" text-anchor="middle" class="fx-t-b">约 8 秒</text><text x="405.0" y="213" text-anchor="middle" class="fx-t-sm">Solana（现在）</text>
<rect x="466.0" y="182" width="110.0" height="38" rx="7" class="fx-box"/><text x="521.0" y="198" text-anchor="middle" class="fx-t-b">不到 1 秒</text><text x="521.0" y="213" text-anchor="middle" class="fx-t-sm">Sui、Monad</text>
<rect x="582.0" y="182" width="110.0" height="38" rx="7" class="fx-hl"/><text x="637.0" y="198" text-anchor="middle" class="fx-t-b">约 0.15 秒</text><text x="637.0" y="213" text-anchor="middle" class="fx-t-sm">Alpenglow 目标</text>
<text x="10" y="252" class="fx-t-b">费用市场</text>
<rect x="118.0" y="228" width="284.0" height="38" rx="7" class="fx-ok"/><text x="260.0" y="244" text-anchor="middle" class="fx-t-b">全局统一价格</text><text x="260.0" y="259" text-anchor="middle" class="fx-t-sm">比特币、以太坊</text>
<rect x="408.0" y="228" width="284.0" height="38" rx="7" class="fx-hl"/><text x="550.0" y="244" text-anchor="middle" class="fx-t-b">热点账户各自定价</text><text x="550.0" y="259" text-anchor="middle" class="fx-t-sm">Solana</text>
<text x="10" y="298" class="fx-t-b">架构</text>
<rect x="118.0" y="274" width="187.3" height="38" rx="7" class="fx-ok"/><text x="211.7" y="290" text-anchor="middle" class="fx-t-b">模块化</text><text x="211.7" y="305" text-anchor="middle" class="fx-t-sm">以太坊 + Rollup</text>
<rect x="311.3" y="274" width="187.3" height="38" rx="7" class="fx-box"/><text x="405.0" y="290" text-anchor="middle" class="fx-t-b">应用链</text><text x="405.0" y="305" text-anchor="middle" class="fx-t-sm">Cosmos、Polkadot</text>
<rect x="504.7" y="274" width="187.3" height="38" rx="7" class="fx-hl"/><text x="598.3" y="290" text-anchor="middle" class="fx-t-b">单体链</text><text x="598.3" y="305" text-anchor="middle" class="fx-t-sm">Solana、Sui、Aptos、BNB</text>
</svg>
<figcaption>图 1 · 设计菜单，每一行是一个旋钮。靠左的选项让验证便宜而简单；靠右的选项用并行、更大的机器或更少的投票者来换速度。比特币几乎每一行都站在最左边，Solana 大多靠右。最终性时间截至 2026 年 9 月；Solana 的约 8 秒是推算值（32 个插槽 × 250 毫秒）。</figcaption>
</figure>

动一行，别的行就跟着动。其中最要紧的一种牵连，一个数字就能说清。假设一个区块装了 1,000 笔交易，每笔执行要 1 毫秒。一笔接一笔地跑，这个区块要整整 1 秒。放到 8 个核上跑，如果没有任何两笔交易碰同一个账户，只要 125 毫秒——快 8 倍。现在假设这 1,000 笔里有 200 笔都在同一个池子里交易。它们改的是同样两个余额，谁先谁后决定了每个交易者拿到什么价格，所以它们仍然必须一笔接一笔：在一个核上连着跑 200 毫秒。其余 800 毫秒的工作分到剩下 7 个核上，大约 114 毫秒就能同时跑完。于是整个区块要约 200 毫秒：快 5 倍，而不是 8 倍。再给机器加 100 个核，它还是要 200 毫秒。**决定并行执行天花板的，是热点，而不是核的数量。**

> [!REMI] Harbor 的热点
> 上线那天，Harbor 会有两个热点：Harbor Boats 的铸造（每个买家都要写同一个合集计数器）和 HBR/USDC 池子（每个交易者都要写同一组储备）。萨姆为抢先体验通行证付的那 25 USDC 哪个都不碰。雷米在这一整层要回答的问题——Harbor 要不要也上 Solana？——就从这里开始：当船只铸造火爆起来，在哪些链上萨姆的付款会变慢变贵，在哪些链上不会？

决定这件事的，正是“费用市场”那一行。在以太坊上，一个基础费给整个区块定价，所以一个合约上的踩踏会抬高所有人的价格（见 [[gas-eip1559]]）。Solana 给每个拥挤的账户单独定价，并且限制一个账户最多能占用区块的多少，于是踩踏只会抬高它自己那一队的价格。让两种市场过一遍同一个上线日：

::demo[l1-design-space-fees]

> [!THINK] 一条链把每个验证者的 CPU 核数翻了一倍。变快的是船只铸造，还是萨姆的付款？
> 先猜，再点开答案。
> ---
> 主要是萨姆的付款，以及所有只碰互不相干账户的交易。铸造写的是同一个计数器，它的交易仍然得排队依次执行；再多的核也拆不开一条先后序列，只有更快的单核能帮它一点。这也是为什么并行链还要限制单个账户每块能用多少：热点没法加速，只能圈起来。

这一课拆成六块：

- ① 状态：硬币、账户还是对象
- ② 执行：顺序、声明式并行、乐观并行
- ③ 共识家族与最终性
- ④ 费用市场：全局还是本地
- ⑤ 架构、虚拟机、硬件与验证者
- ⑥ 比特币这把标尺，以及 2026 年 9 月的地图

## @mechanics

### ① 状态：硬币、账户还是对象

**UTXO（硬币）。** 比特币的状态是一组未花费的交易输出（UTXO）——数量远超一亿个。一笔交易销毁一些输出、创造新的输出，每个输出只能花一次。花不同输出的两笔交易不可能冲突，所以节点可以并行验证它们，而且一笔交易的效果在发出之前就完全确定。代价是：需要共享、不断变化的状态的逻辑（比如一个 AMM 池子或借贷市场）写起来很别扭，因为不存在一个所有人都去更新的“池子余额”。Cardano 的 **eUTXO** 扩展了这个思路：输出携带数据（*datum*），花费者提供一个 *redeemer*，脚本检查整笔交易。费用可预测，互不相交的交易可以并行验证，但很多用户争抢同一个池子输出时就得批量处理。UTXO 的细节在 [聪之路（Satoshi Path）](https://evidex-cloud.github.io/nextdawn-satoshi-path/) 里有深入讲解。

**账户。** 以太坊的状态是一张从地址到账户（nonce、余额、代码、存储）的映射（见 [[accounts-state]]）。一个代币是一个合约里的一张映射，一个池子是一个合约存储里的两个数。可组合性很方便：一笔交易里，任何合约都能调用任何别的合约。但交易里没有任何地方事先说明它会碰哪些存储插槽，所以 EVM 严格地一笔接一笔执行。

**代码与数据分离的账户。** Solana 保留了账户，但把它拆开：程序是无状态的代码，所有数据都放在单独的数据账户里，由交易交给程序。每笔交易在运行之前就列出它要读或写的每一个账户（见 [[solana]]）。

**对象。** Sui 的状态是一组对象，每个对象有唯一 ID、版本号和所有者。一个地址独有的对象只有这个地址能用，所以只碰独有对象的交易可以绕过全局排序；共享对象则要经过共识（见 [[move-chains]]）。

| 模型 | 代表链 | 容易做到 | 难做到 |
|---|---|---|---|
| UTXO / eUTXO | 比特币、Cardano | 并行验证、精确的费用 | 共享的可变状态 |
| 账户 | 以太坊、BNB Chain、Monad | 可组合性、熟悉的写法 | 事先知道谁和谁冲突 |
| 账户，代码 ≠ 数据 | Solana | 事先声明访问，于是能并行 | 每个账户都要显式传入 |
| 对象 | Sui（Aptos 账户与对象混用） | 所有权一目了然、快速通道 | 共享对象上的争抢 |

### ② 执行：顺序、声明式并行、乐观并行

有三种策略：

- **顺序执行。** 按区块顺序一笔接一笔。简单、确定，是 EVM 的默认做法。吞吐量被一个核封顶。
- **声明式访问（悲观）。** 每笔交易列出它读写的账户。调度器让写集合互不重叠的交易同时跑，其余的排队。Solana 的 Sealevel 和 Sui 都是这样。代价：开发者和钱包必须事先列出账户，而且多声明了用不上的账户的交易，会白白挡住别人。
- **乐观（投机）执行。** 先假装没有冲突、全部并行跑，然后再检查。某笔交易如果读到的值被更早的交易改过，就作废重跑；最终结果必须和按区块顺序执行完全一样。Aptos 的 Block-STM 和 Monad 都是这样。代价：冲突多的时候会白干很多活。[[move-chains]] 和 [[parallel-evms]] 会把这些引擎拆开讲。

<figure>
<svg viewBox="0 0 680 340" role="img" aria-label="十笔交易（其中三笔落在同一个热点池子上）分别用顺序、声明式并行和乐观并行调度">
<text x="10" y="40" class="fx-t-b">顺序执行</text><text x="10" y="54" class="fx-t-sm">1 个核</text>
<rect x="152" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="172" y="45" text-anchor="middle" class="fx-t-sm">A</text><rect x="196" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="216" y="45" text-anchor="middle" class="fx-t-sm">H1</text><rect x="240" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="260" y="45" text-anchor="middle" class="fx-t-sm">B</text><rect x="284" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="304" y="45" text-anchor="middle" class="fx-t-sm">C</text><rect x="328" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="348" y="45" text-anchor="middle" class="fx-t-sm">H2</text><rect x="372" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="392" y="45" text-anchor="middle" class="fx-t-sm">D</text><rect x="416" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="436" y="45" text-anchor="middle" class="fx-t-sm">E</text><rect x="460" y="30" width="40" height="22" rx="4" class="fx-bad"/><text x="480" y="45" text-anchor="middle" class="fx-t-sm">H3</text><rect x="504" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="524" y="45" text-anchor="middle" class="fx-t-sm">F</text><rect x="548" y="30" width="40" height="22" rx="4" class="fx-hl"/><text x="568" y="45" text-anchor="middle" class="fx-t-sm">G</text>
<text x="598" y="45" class="fx-t">10 个单位</text>
<text x="10" y="112" class="fx-t-b">声明式并行</text><text x="10" y="126" class="fx-t-sm">4 个核</text>
<rect x="152" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="90" text-anchor="middle" class="fx-t-sm">A</text><rect x="152" y="100" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="114" text-anchor="middle" class="fx-t-sm">B</text><rect x="152" y="124" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="138" text-anchor="middle" class="fx-t-sm">C</text><rect x="152" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="172" y="162" text-anchor="middle" class="fx-t-sm">H1</text><rect x="196" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="90" text-anchor="middle" class="fx-t-sm">D</text><rect x="196" y="100" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="114" text-anchor="middle" class="fx-t-sm">E</text><rect x="196" y="124" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="138" text-anchor="middle" class="fx-t-sm">F</text><rect x="196" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="216" y="162" text-anchor="middle" class="fx-t-sm">H2</text><rect x="240" y="76" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="90" text-anchor="middle" class="fx-t-sm">G</text><rect x="240" y="148" width="40" height="20" rx="4" class="fx-bad"/><text x="260" y="162" text-anchor="middle" class="fx-t-sm">H3</text>
<text x="296" y="116" class="fx-t">3 个单位 · 快 3.3 倍</text>
<text x="10" y="220" class="fx-t-b">乐观并行</text><text x="10" y="234" class="fx-t-sm">4 个核</text>
<rect x="152" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="198" text-anchor="middle" class="fx-t-sm">A</text><rect x="152" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="222" text-anchor="middle" class="fx-t-sm">B</text><rect x="152" y="232" width="40" height="20" rx="4" class="fx-hl"/><text x="172" y="246" text-anchor="middle" class="fx-t-sm">C</text><rect x="152" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="172" y="270" text-anchor="middle" class="fx-t-sm">H1</text><rect x="196" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="198" text-anchor="middle" class="fx-t-sm">D</text><rect x="196" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="216" y="222" text-anchor="middle" class="fx-t-sm">E</text><rect x="196" y="232" width="40" height="20" rx="4" class="fx-box2 fx-dash"/><text x="216" y="246" text-anchor="middle" class="fx-t-sm">H3×</text><rect x="196" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="216" y="270" text-anchor="middle" class="fx-t-sm">H2</text><rect x="240" y="184" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="198" text-anchor="middle" class="fx-t-sm">F</text><rect x="240" y="208" width="40" height="20" rx="4" class="fx-hl"/><text x="260" y="222" text-anchor="middle" class="fx-t-sm">G</text><rect x="240" y="256" width="40" height="20" rx="4" class="fx-bad"/><text x="260" y="270" text-anchor="middle" class="fx-t-sm">H3</text>
<text x="296" y="214" class="fx-t">3 个单位 · 白跑了 1 次</text>
<text x="296" y="232" class="fx-t-sm">H3 在 H2 完成前就开跑 → 重跑</text>
<line x1="150" y1="292" x2="594" y2="292" class="fx-axis"/><text x="152" y="306" text-anchor="middle" class="fx-t-sm">0</text><text x="196" y="306" text-anchor="middle" class="fx-t-sm">1</text><text x="240" y="306" text-anchor="middle" class="fx-t-sm">2</text><text x="284" y="306" text-anchor="middle" class="fx-t-sm">3</text><text x="328" y="306" text-anchor="middle" class="fx-t-sm">4</text><text x="372" y="306" text-anchor="middle" class="fx-t-sm">5</text><text x="416" y="306" text-anchor="middle" class="fx-t-sm">6</text><text x="460" y="306" text-anchor="middle" class="fx-t-sm">7</text><text x="504" y="306" text-anchor="middle" class="fx-t-sm">8</text><text x="548" y="306" text-anchor="middle" class="fx-t-sm">9</text><text x="592" y="306" text-anchor="middle" class="fx-t-sm">10</text><text x="608" y="306" class="fx-t-sm">时间</text>
<rect x="150" y="318" width="16" height="12" rx="3" class="fx-hl"/><text x="172" y="328" class="fx-t-sm">互不相干的交易</text><rect x="330" y="318" width="16" height="12" rx="3" class="fx-bad"/><text x="352" y="328" class="fx-t-sm">动到 HBR/USDC 池子</text><rect x="510" y="318" width="16" height="12" rx="3" class="fx-box2 fx-dash"/><text x="532" y="328" class="fx-t-sm">白跑的一次</text>
</svg>
<figcaption>图 2 · 十笔各耗时 1 个单位的交易；H1–H3 在同一个池子里交易，必须按区块顺序完成。用 4 个核，两种并行策略都只要 3 个单位，而不是 10 个。声明式调度器绝不在 H1 完成前启动 H2；乐观调度器让 H3 提前开跑，发现它读到的是过期的储备，于是重跑一次。</figcaption>
</figure>

一个简单的模型就能预测每种策略能做到什么程度。设 \(T_1\) 是用一个核跑完整个区块的时间，其中有 \(c\) 这么大比例的工作都碰同一个热点账户，这部分必须按顺序执行。用 \(k\) 个核时：

$$
S = \frac{T_1}{T_k} \;\le\; \min\!\Big(k,\ \frac{1}{c}\Big), \qquad S_{\text{乐观}} \approx \min\!\Big(\frac{k}{1+c},\ \frac{1}{c}\Big)
$$

其中 \(S\) 是相对顺序执行的加速倍数，\(T_k\) 是用 \(k\) 个核的时间，\(c\) 是有冲突的那部分工作占的比例（介于 0 和 1 之间）。第一个上限有两半：\(k\) 个核最多把工作量除以 \(k\)；而长度为 \(c\,T_1\) 的那条热点链，不管旁边有多少个核在等，都只能一步接一步地跑。乐观执行的公式多算了每笔冲突交易白跑的第一次——它先投机地跑了一遍、被丢掉、再跑一遍——大约多出 \(c\,T_1\) 的工作要分给各个核。（这是阿姆达尔定律（Amdahl's law）的“工作量–关键路径”版本。阿姆达尔的原始版本假设串行部分运行时会挡住其他一切，得到的是更悲观的 \(1/(c + (1-c)/k)\)。）

> [!EXAMPLE] Harbor 上线区块，8 个核
> - 没有热点（\(c = 0\)）：\(S = \min(8, \infty) = 8\)。
> - 5% 的工作落在 HBR/USDC 池子上：声明式 \(S = \min(8,\ 20) = 8\)；乐观 \(S \approx \min(8/1.05,\ 20) \approx 7.6\)。
> - 20% 落在池子上：声明式 \(S = \min(8,\ 5) = 5\)；乐观 \(S \approx \min(6.7,\ 5) = 5\)。
> - 一旦 \(1/c < k\)，也就是 \(c > 1/8 = 12.5\%\)，池子就成了瓶颈。过了这个点，再加核也换不来任何东西。

这些数字里藏着两个结论。冲突少的时候，两种并行策略差不多，而乐观执行胜在省事，因为谁都不用事先声明什么。冲突多的时候，两者撞上同一堵墙 \(1/c\)——所以真实的链都会加上**单账户上限**，不让一个热点吞掉整个区块。下面的主演示会用三种方式调度模拟区块，并画出每个核的时间线。

### ③ 共识家族与最终性

共识回答的是“按什么顺序”（见 [[consensus-problem]]）。主流有四个家族：

- **中本聪式（最长链）。** 任何人都可以通过赢得一次抽签（在比特币里是工作量证明）来提议下一个区块，最重的链胜出。不需要验证者名单，节点可以随时来去，但最终性只是概率性的：每多一个区块，被推翻的可能性就指数级下降。比特币的惯例是等 6 个区块，大约一小时。
- **经典 BFT（PBFT、Tendermint/CometBFT）。** 一组已知的 \(n\) 个验证者分轮投票。一旦超过三分之二的质押签了某个区块，它立即就是终局；只要作恶的质押低于三分之一，就是安全的。Cosmos 系的链跑的是 CometBFT。代价是通信量：经典形式下每个验证者都要把票发给其他每一个人。
- **领导者式线性 BFT（HotStuff 家族）。** 由一个领导者收集选票，再广播一张聚合好的证书，于是每个阶段只要约 \(n\) 条消息，而不是 \(n^2\)。Diem 的 LibraBFT 源自 HotStuff，Aptos 跑的是基于 Jolteon 的协议。Solana 即将上线的 Alpenglow 也把选票聚合成 BLS 证书。
- **基于 DAG。** 验证者不停地提议互相引用的区块，形成一张有向无环图（DAG），顺序从图上读出来。Sui 曾用 Narwhal/Bullshark 这样做，2024 年 7 月换成了 Mysticeti。

以太坊是个混合体（Gasper：LMD-GHOST 选链头，Casper FFG 对检查点做最终确认）；Solana 现在跑的是 Tower BFT，一种由历史证明（Proof of History）计时的投票锁定方案（见 [[solana]]）。

共识家族为什么重要？数一数一轮投票要多少条消息：

$$
M_{\text{全对全}} \approx n^2, \qquad M_{\text{领导者}} \approx 2n
$$

其中 \(n\) 是参与投票的验证者数量，\(M\) 是一轮里的消息数。领导者方案里，每人给领导者发一票，领导者再给每人发回一张证书，所以是 \(2n\)。按 Solana 的 687 个验证者算，全对全意味着每轮 \(687^2 \approx 472{,}000\) 条消息，而领导者方案只要约 \(1{,}374\) 条。以太坊有大约 890,000 个验证者，\(n^2 \approx 7.9 \times 10^{11}\) 根本不可能——所以以太坊把验证者分成委员会，用 BLS 聚合签名，让每个验证者每 32 个插槽的纪元只投一次票，并用大约 12.8 分钟的最终性为这个规模买单（见 [[ethereum-consensus]]）。

> [!DEEP] 没有协议能同时拥有的东西
> 在完全异步的网络上（消息可以被无限期延迟），只要哪怕一个节点可能崩溃，就没有任何确定性协议能同时保证安全性和终止性（FLP 结论，这里是非正式表述）。BFT 链选择安全性：遇到严重的网络分区时，宁可停止最终确认，也不确认两段不同的历史。中本聪式的链选择活性：继续出块，事后可能重组。当你读到“链停了”或者“链重组了”，读到的就是这个选择。

最终性横跨四个数量级（2026 年 9 月）：

| 链 | 最终性怎样达成 | 典型最终确认时间 |
|---|---|---|
| 比特币 | 概率性，最长链 | 6 个区块约 60 分钟（惯例） |
| 以太坊 L1 | Casper FFG，2 个纪元 | 约 12.8 分钟 |
| Solana（主网现状） | Tower BFT，32 个插槽的锁定 | 250 毫秒插槽下约 8 秒（推算） |
| 上线 Alpenglow 后的 Solana | Votor 证书 | 中位数目标约 150 毫秒（测试网） |
| Sui | Mysticeti DAG | 端到端 400–700 毫秒 |
| Monad | MonadBFT，2 个插槽 | 约 600 毫秒 |
| CometBFT 系的链 | 经典 BFT | 区块一提交即终局 |

### ④ 费用市场：全局还是本地

费用市场给稀缺的区块空间定价。**全局**市场给整个区块一个价格。以太坊 EIP-1559 的基础费在每个满块之后上涨八分之一（见 [[gas-eip1559]]）：

$$
b_{n+k} = b_n \times 1.125^{k}
$$

其中 \(b_n\) 是现在的基础费，\(k\) 是连续满块的个数。连续 10 个满块会把它乘上 \(1.125^{10} \approx 3.25\)。如果一次热门铸造连续填满 10 个区块，**所有人**——包括正在买通行证的萨姆——都要付 3.25 倍的基础费。

**本地**市场在拥挤发生的地方定价。因为 Solana 的交易事先声明了要写的账户，领导者看得出挂起的需求大多想要同一个账户。Solana 限制任何单个可写账户每个区块最多消耗多少计算单元——按 2026 年 7 月的基准，是 1 亿计算单元区块中的 1,200 万，也就是 12%——优先费在这个账户自己的队列里竞价，而其他账户上的交易价格照旧。本地市场的弱点在于，它依赖调度器尊重优先费；领导者在自己的插槽里仍然可以随意排序，MEV 就住在那里（见 [[mev]]）。

第三种做法是**多维**定价：不同的资源分开定价。以太坊已经把 blob 空间和执行 Gas 分开定价（见 [[data-availability]]）；Solana 对签名、计算（优先费）和存储（一笔可退还的押金，见 [[solana-programs]]）分别收费。

### ⑤ 架构、虚拟机、硬件与验证者

**单体还是模块化。** 单体 L1 在一条链上完成执行、排序、数据可用性和结算：Solana、Sui、Aptos、BNB Chain。一个全局状态带来原子化的可组合性——一次兑换、一笔借款和一次清算可以发生在同一笔交易里——代价是每个验证者都要干全部的活。模块化的技术栈把工作拆开：以太坊负责结算和存数据，Rollup 负责执行（见 [[rollups]]）；Celestia 只提供数据可用性；Cosmos 和 Polkadot 让每个应用跑自己的链（见 [[appchains]]）。模块化让每一层专精，但会把流动性切碎，并且各部分之间需要跨链桥。

**虚拟机。** 虚拟机决定了程序长什么样：

- **EVM**——256 位的栈式机器，工具链和开发者群体最大（见 [[evm]]）：以太坊及其 L2、BNB Chain、Avalanche 的 C 链、Monad、Sei。
- **SVM**——Solana 的 sBPF 寄存器机器；程序用 Rust（或 C）编写，每个账户都要显式传入。
- **MoveVM**——资产是“资源”，语言本身不让你意外地复制或丢弃它；Sui 和 Aptos 在用，两边的方言越走越远。
- **WASM 和 RISC-V**——CosmWasm、NEAR，以及 Polkadot 的 PolkaVM（RISC-V）。

**硬件与验证者数量。** 一条链在单个全局状态上跑得越快，每个验证者要算、要存、要发的东西就越多，能负担得起检查它的人就越少。数验证者是第一步；问问他们的质押有多集中，信息量更大：

$$
N_c = \min\Big\{k : \sum_{i=1}^{k} s_{(i)} > \tfrac{1}{3}\Big\}
$$

其中 \(s_{(1)} \ge s_{(2)} \ge \dots\) 是从大到小排好的质押占比，\(N_c\) 即中本聪系数（Nakamoto coefficient），是合起来超过三分之一质押所需的最少持有者个数——这足以让一条 BFT 链无法最终确认。截至 2026 年 9 月 27 日，Solana 最大的 18 个投票账户合计持有超过三分之一的质押，所以按投票账户算 \(N_c = 18\)；按运营实体算会不一样。原始数量在两个方向上都会误导人：以太坊约 890,000 个验证者记录属于少得多的运营者，而一个运营者也可以在 Solana 上开很多个投票账户。

### ⑥ 比特币这把标尺，以及 2026 年 9 月的地图

比特币是其他所有 L1 都在与之争论的那个设计。它选择了 UTXO、大约每十分钟一个区块、带概率性最终性的工作量证明、一个全局费用市场（每虚拟字节多少聪）、一门刻意做小的脚本语言，以及小到数以万计的可达节点都能用普通硬件检查一切的区块——从 2009 年至今的全部历史，一块 1 TB 的硬盘仍然装得下。**它把“便宜的验证”做到极致，放弃了吞吐量和表达力。**这一阶段里的每一种设计，都把其中一些旋钮拧向了另一边。每次都要问的问题是：它付出了什么。

> [!FACT] L1 地图（截至 2026 年 9 月）
> - **Solana**：自 2026 年 9 月 16 日起 250 毫秒一个插槽；区块上限 1 亿计算单元；687 个投票账户；Alpenglow 已上测试网（9 月 23–24 日）和开发网（9 月 25 日），预计 2026 年 10 月上主网，但目前尚未上线。
> - **Sui**：Mysticeti v2 共识；端到端最终性 400–700 毫秒；2026 年 1 月和 5 月出过网络停摆。
> - **Aptos**：Block-STM 执行；Aptos Labs 称出块时间“不到 50 毫秒”；DeFi 锁仓约 5,500 万美元。
> - **Monad**：2025 年 11 月 24 日上主网；300 毫秒出块，约 600 毫秒最终性，约 200 个验证者。
> - **BNB Chain**：自 2026 年 1 月 14 日起 0.45 秒出块；45 个活跃验证者，每个纪元由其中 21 个出块。
> - **以太坊 L1**：每 12 秒一个 6,000 万 Gas 的区块，约 890,000 个验证者记录，大部分执行交给 Rollup。

那 Harbor 该怎么办？这些旋钮把雷米的问题拆成了三个更尖锐的问题。Harbor 需要便宜、快速的游戏内支付和交易（执行、费用、延迟）；需要为代币和金库提供可靠的结算（最终性、验证者集合）；还需要待在玩家的稳定币本来就在的地方。接下来几课会拿 Solana 逐条对照这些需求，[[choosing-a-chain]] 做最后的决定。

## @analogy
一家超市设计收银区，面对的菜单和 L1 设计者一模一样。*状态模型*是商品怎么贴标签：散装商品各贴一张价签（UTXO），每位顾客一张记账单（账户），或者是封好的箱子，在放上共享货架之前只属于一位顾客（对象）。*执行*是收银台的数量：所有人排一个收银台（顺序执行）；开很多个收银台，但每位顾客得事先说明要去哪些柜台（声明式访问）；或者开很多个收银台，谁都可以先结，主管再把和前一单冲突的那几单重新扫一遍（乐观执行）。*热点*是大家都去排队的那个熟食柜台：再多开二十个收银台，熟食柜台也不会变快，所以超市会限制每个收银台能发多少张熟食号。

*共识和最终性*是超市怎样确认当天的小票算数：打烊后一个小时统一清点一次（比特币），还是在每个收银台当场由主管盖章（BFT）。*费用市场*是熟食柜台一挤，全店商品都涨价（全局），还是只有插队去熟食柜台要多付钱（本地）。*硬件与验证者*是有多少个独立的审计员在重新核对账本，他们的设备又得多贵。

类比失效的地方：超市的审计员信任店主的扫码枪，而区块链的验证者谁也不信，每一单都要自己重做一遍。这正是“多开几个收银台”比听起来难的原因——每个审计员都得跟得上每一个收银台。还有，超市晚上可以关门；一条链停下来，就是一次宕机。

## @misconceptions
- **“Solana 快，是因为它省掉了共识。”** —— 它跑的是完整的按质押加权的投票（现在是 Tower BFT，接下来是 Alpenglow）。它的速度来自很短的插槽、事先公布的领导者排班、流水线、对已声明账户的并行执行，以及性能强劲的验证者。
- **“核越多，吞吐量就按比例越高。”** —— 只对互不相干的交易成立。落在同一个热点账户上的工作必须按顺序跑，加速倍数被 \(1/c\) 封顶：20% 的工作在一个池子上时，多少个核都快不过 5 倍。
- **“即时最终性总是更好。”** —— BFT 最终性需要一个已知的验证者集合，遇到严重分区时会停下；概率性最终性在任意多个匿名矿工下都能继续运行。这是取舍，不是升级。
- **“验证者最多的链最去中心化。”** —— 验证者记录不等于运营者。要看质押有多集中（中本聪系数）、客户端是否多样，以及谁负担得起验证所需的硬件。
- **“并行执行就没有排序游戏了，所以没有 MEV。”** —— 领导者仍然决定每个区块内、每个账户队列里的顺序。MEV 只是换了地方，并没有消失。

## @takeaways
- 一条 L1 是一组选择——状态模型、执行、共识、最终性、费用市场、架构、虚拟机、硬件与验证者集合——在一个旋钮上的每一分收获，都要在另一个旋钮上付账。
- 并行执行只帮得上互不相干的工作：冲突占比为 \(c\) 时，不管加多少核，加速倍数最多是 \(\min(k, 1/c)\)。
- 共识家族用通信量换速度：全对全 BFT 每轮约 \(n^2\) 条消息，领导者式约 \(2n\) 条；巨大的验证者集合需要委员会和签名聚合，最终确认也更慢。
- 全局费用市场让所有人为一个热点买单；本地费用市场用单账户上限把热点圈起来。
- 比特币是那把标尺：它把便宜的验证做到极致，放弃了吞吐量。评判其他任何设计，都看它拧动了什么、付出了什么。

## @quiz
1. 一个区块的工作量里，25% 是同一个池子上的交易，其余互不相干。用声明式访问调度、16 个核，相对顺序执行最多能快多少？
   - [ ] 16 倍
   - [ ] 8 倍
   - [x] 4 倍
   - [ ] 1.3 倍
   > \(S \le \min(k, 1/c) = \min(16,\ 4) = 4\)。池子上的交易必须一笔接一笔地跑，占了原来四分之一的时间，所以不管有多少个核，这个区块都不可能比这更快跑完。
2. 为什么 Solana 和 Sui 不用先投机执行，就能并行跑交易？
   - [x] 每笔交易事先声明了要碰哪些账户或对象，调度器因此知道哪些交易不可能冲突
   - [ ] 它们的虚拟机没有存储，所以什么都不会冲突
   - [ ] 验证者把每笔交易跑两遍再比对结果
   - [ ] 每个区块里每个核最多只放一笔交易
   > 事先声明访问，调度器就能让写集合互不重叠的交易并排运行。Block-STM 和 Monad 这类乐观引擎走的是另一条路：先跑，再把冲突的交易重跑。
3. 在一条使用 EIP-1559 全局基础费的链上，一次热门铸造连续填满了 10 个区块。萨姆那笔毫不相干的付款会怎样？
   - [ ] 不受影响——只有铸造的交易要多付钱
   - [x] 要付约 3.25 倍于先前的基础费，因为一个基础费给整个区块定价
   - [ ] 在铸造结束前会被拒绝
   - [ ] 只多付一次 12.5%
   > \(1.125^{10} \approx 3.25\)。本地费用市场则会把铸造所在的账户限制在每个区块的一定份额内，只让这个账户自己的优先费上涨。
4. 以太坊约有 890,000 个验证者，最终确认要约 12.8 分钟；Monad 约有 200 个，最终确认约 0.6 秒。造成这个差距的主要原因是什么？
   - [ ] 以太坊仍然使用工作量证明
   - [ ] 以太坊的区块大得多
   - [ ] 以太坊验证者的电脑更慢
   - [x] 投票成本随投票人数增长，所以以太坊用委员会、签名聚合和以纪元为单位的投票，这需要几分钟
   > 全对全投票每轮约需 \(n^2\) 条消息，领导者式也要约 \(2n\) 条。以太坊选择了一个巨大而且加入门槛低的验证者集合，用更慢的最终性来换。
5. 一条链的中本聪系数是 18，这是什么意思？
   - [ ] 每个区块需要 18 个验证者签名
   - [ ] 这条链有 18 个验证者
   - [x] 最大的 18 个质押持有者合起来控制超过三分之一的质押，足以让 BFT 最终确认停下来
   - [ ] 攻击者需要 18% 的质押
   > 它是合起来超过三分之一所需的最少持有者个数。结果取决于投票账户怎样归并成运营者，所以永远要问一句：这是怎么数的。

## @further
- [聪之路 · 深入比特币](https://evidex-cloud.github.io/nextdawn-satoshi-path/) —— UTXO、工作量证明，以及比特币为什么坚持让验证保持便宜。
- [Block-STM（arXiv 2203.06871）](https://arxiv.org/abs/2203.06871) —— 带重跑机制的乐观并行执行，Aptos 背后的引擎。
- [Sealevel：并行处理成千上万个智能合约（Solana Labs，2019）](https://medium.com/solana-labs/sealevel-parallel-processing-thousands-of-smart-contracts-d814b378192) —— 设计者亲自讲解声明式访问执行。
- [Mysticeti（Sui 文档中的论文）](https://docs.sui.io/paper/mysticeti.pdf) —— 一种已在生产环境运行的 DAG 共识。
- [SIMD-0326：Alpenglow](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0326-alpenglow.md) —— 用聚合证书投票，80% 与 60% 两条路径并行。
- [CometBFT](https://github.com/cometbft/cometbft) —— Cosmos 系链背后、带即时最终性的经典 BFT 引擎。

## @next
Solana 几乎把每一个旋钮都拧向了“快”：很短的插槽、声明式并行、本地费用、一个全局状态和大机器。一笔交易究竟怎样穿过它，要花多少钱，Solana 又为此放弃了什么？[[solana]] 会跟着一笔付款，从钱包一路走到最终确认。
