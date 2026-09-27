---
id: zk-rollups
prereqs: optimistic-rollups, rollups, merkle-trees
demo: zk-rollups
---

# ZK Rollup：有效性证明与 zkEVM

## @hook
如果每个批次都自带一张正确性证书，以太坊花大约 270,000 Gas 就能核对——不管批次里是十笔交易还是一万笔——会怎样？没有挑战期，没有盯梢者，没有二分博弈。成本从“等待”挪到了“证明”；而到了 2026 年，证明已经又快又便宜，以太坊甚至计划用同样的方法证明它自己的区块。

## @bridge
[[optimistic-rollups]] 让提款要等好几天，因为假的状态根必须一直开放挑战，直到诚实的盯梢者来得及出手。ZK Rollup 把“没被证伪就算有效”换成了“先证明再说”。这一课把证明当作一个黑盒——已知它的大小、成本和速度——看看建立在它之上的 Rollup 长什么样；黑盒内部怎么运作，是 [[zk-intuition]]、[[snarks-starks]] 和 [[zkvms]] 的主题。这一课落在第 ② 个观念：验证——简洁证明让“核对一段计算”比“重做一遍”便宜得多。

## @intuition
从乐观 Rollup 留下的难题出发：以太坊没法重新执行一个批次，所以要么把一个主张信任一周，要么需要一样东西，核对它比重做批次便宜得多。**有效性证明**正是这样的东西：一个短短的字符串 \(\pi\)，一个小程序——**验证方**——只有在所声称的计算确实被正确执行时，才会接受它。

对 Rollup 来说，要证明的永远是同一句话：*“从状态根 \(r_{\text{old}}\) 出发，按 EVM 规则执行那些数据承诺为 \(h_{\text{data}}\) 的交易，得到状态根 \(r_{\text{new}}\)。”* 链下一台强大的机器——**证明者**——在证明系统里把整个批次重跑一遍，产出 \(\pi\)。以太坊上的**验证合约**拿到这三个公开值和 \(\pi\)，做固定量的算术，回答“是”或“否”。回答“是”，\(r_{\text{new}}\) 就立刻最终确定，再也没什么可争的。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="证明与验证的不对称：链下沉重的证明者，链上轻巧的验证方">
<defs><marker id="zk-rollups-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<rect x="20" y="20" width="300" height="150" rx="12" class="fx-blue"/>
<text x="170" y="46" text-anchor="middle" class="fx-t-b">证明者（链下）</text>
<text x="170" y="72" text-anchor="middle" class="fx-t-sm">把批次里每一笔交易重跑一遍</text>
<text x="170" y="92" text-anchor="middle" class="fx-t-sm">在 zkVM 或电路里</text>
<text x="170" y="118" text-anchor="middle" class="fx-t">GPU · 几秒到几分钟</text>
<text x="170" y="140" text-anchor="middle" class="fx-t">每个 L1 级区块几美分（2026）</text>
<line x1="320" y1="95" x2="440" y2="95" class="fx-line-hl" marker-end="url(#zk-rollups-ah)"/>
<text x="380" y="85" text-anchor="middle" class="fx-t-hl">证明 π</text>
<text x="380" y="114" text-anchor="middle" class="fx-t-sm">约 260 字节</text>
<rect x="444" y="60" width="216" height="72" rx="12" class="fx-hl"/>
<text x="552" y="86" text-anchor="middle" class="fx-t-b">L1 验证合约</text>
<text x="552" y="106" text-anchor="middle" class="fx-t-sm">约 27 万 Gas，无论是</text>
<text x="552" y="122" text-anchor="middle" class="fx-t-sm">10 笔还是 10,000 笔</text>
<text x="552" y="156" text-anchor="middle" class="fx-t-sm">公开值：旧根、新根、数据承诺</text>
<text x="20" y="200" class="fx-t-b">核对一个 60M Gas 区块要做的工作</text>
<rect x="20" y="210" width="600" height="16" rx="3" class="fx-fill-red"/>
<text x="626" y="223" class="fx-t-sm">60M</text>
<text x="20" y="246" class="fx-t-sm">重新执行（上）与验证一个证明（下）</text>
<rect x="20" y="252" width="3" height="14" class="fx-fill-green"/>
<text x="30" y="264" class="fx-t-ok">27 万 Gas：约为 1/222 的工作量</text>
</svg>
<figcaption>图 1 · 让 ZK Rollup 成立的不对称。证明很重、只在链下做一次；验证很轻、成本固定、在 L1 上做。要扩容，证明必须足够便宜，批次必须足够大，好把固定的验证成本摊薄。</figcaption>
</figure>

和乐观 Rollup 相比，有两件事变了。**最终性提前了**：一个根在它的证明通过验证时就最终确定，而不是一周以后。**信任假设换了**：不再是“至少存在一个诚实的盯梢者”，而是“证明系统是可靠的，电路正确地编码了规则”。可靠性是数学，电路是软件，而软件会有漏洞——第 ⑥ 部分列出了真实事故。

> [!THINK] 验证一个证明只要一笔 L1 交易。那为什么从 ZK Rollup 提款仍要几个小时，而不是几分钟？
> 先猜，再点开答案。
> ---
> 三个原因。批次要先装满、再被证明（几分钟，取决于活跃度和硬件）；证明要进入一个 L1 区块，然后等它最终确定（约 13 分钟）；最主要的是，运营方会故意加一段**执行延迟**，作为防范证明者漏洞的安全缓冲——截至 2026 年 9 月，ZKsync Era 设为 3 小时，Matter Labs 建议提高到 24 小时。数学是瞬间的，谨慎不是。

关于名字的一点说明：“ZK Rollup”里的“ZK”通常指*简洁*——用一个小证明代表一大段计算——而不是隐私意义上的*零知识*。它的批次数据和所有 Rollup 一样公开放在 blob 里。像 Aztec 这样的隐私 L2 同时用上了零知识性质，它们是例外。

这一课拆成六块：

- ① 有效性证明：L1 到底核对什么
- ② 成本：链下证明、链上验证、摊到每笔
- ③ zkEVM：第 1 到第 4 类，以及 RISC-V 转向
- ④ 递归与聚合：把许多证明合成一个
- ⑤ 延迟与实时证明
- ⑥ 现状（2026 年 9 月）：ZK Rollup 们、它们的漏洞，以及 L1 zkEVM 计划

## @mechanics

### ① 有效性证明：L1 到底核对什么

验证合约核对的是一个关于三个公开输入的命题：

$$
\begin{aligned}
\text{Verify}\big(\mathsf{vk};\ r_{\text{old}}, r_{\text{new}}, h_{\text{data}};\ \pi\big) = 1
\iff{} & \exists\, w:\ r_{\text{new}} = \Upsilon\big(r_{\text{old}}, \text{txs}(w)\big) \\
& \wedge\ \text{commit}\big(\text{txs}(w)\big) = h_{\text{data}}
\end{aligned}
$$

其中 \(\mathsf{vk}\) 是验证密钥，在 Rollup 的电路或 zkVM 程序设定时就确定了；\(r_{\text{old}}\) 和 \(r_{\text{new}}\) 是之前和之后的状态根；\(h_{\text{data}}\) 是对批次数据的承诺（对 blob 来说，就是每个 blob 的 KZG 承诺的版本化哈希，L1 看得见）；\(w\) 是**见证**——私下的“工作材料”，比如交易本身、每个被触及账户的默克尔路径；\(\Upsilon\) 是 Rollup 的状态转换函数；\(\pi\) 是证明。“当且仅当”并不完美：作弊者可能碰运气，而概率被系统的**安全等级** \(\lambda\) 所限：

$$
\Pr[\text{Verify 接受了一个假命题}] \le 2^{-\lambda}
$$

其中 \(\lambda\) 以比特计。以太坊基金会为 L1 区块证明设定的目标是：中期里程碑 100 比特（\(2^{-100} \approx 8 \times 10^{-31}\)），2026 年底达到 **128 比特**。

为什么 \(h_{\text{data}}\) 必须出现在命题里？没有它，证明者可以为一批谁也看不见的交易证明一次正确的状态转换：根是对的，却没有哪个用户能重建自己的余额或证明一笔提款。把证明和已发布的数据绑在一起，才让它成为 Rollup，而不是 validium（见 [[rollups]]）。

> [!DEEP] 2025 年的“可靠性冲击”
> 许多基于哈希的证明系统（STARK 一类，建立在里德-所罗门码之上）是依据一些关于编码性质的猜想来设定参数的。2025 年 10 月底到 11 月初，三篇论文推翻了这些猜想的“逼近容量”版本。以太坊基金会的概括是：宣称 100 比特的，实际上可能只有 80 比特。解法是已知的：改用*可证明*安全的参数——证明大小和验证时间大约翻倍，证明者成本增加很少。这就是为什么“可证明的 128 比特安全”成了以太坊基金会 2026 年最主要的 zkEVM 里程碑。其中涉及的编码，[[snarks-starks]] 会讲。

### ② 成本：链下证明、链上验证、摊到每笔

以太坊上主要有两种证明形态。**STARK 类**证明生成快、不需要可信设置、被认为能抵御量子计算，但体积大：RISC Zero 的简洁回执约 200 kB。**SNARK 类**证明（Groth16、PLONK）很小，而且借助以太坊的配对预编译，验证很便宜。生产级 zkVM 通常先用 STARK 证明，最后把最终证明**包装**成一个 SNARK 交给 L1：

| 送上 L1 的证明 | 大小 | 在以太坊上验证 |
|---|---|---|
| Groth16 包装（SP1 文档） | 约 260 字节 | 约 270,000 Gas |
| PLONK 包装（SP1 文档） | 约 868 字节 | 约 300,000 Gas |
| 直接验证 STARK（如 Starknet 的 SHARP） | 数百 kB | 数百万 Gas，拆在许多笔交易里 |

摊到每笔交易，ZK Rollup 要分担证明和验证的费用，再加上所有 Rollup 都要付的同一份数据成本：

$$
c_{\text{ZK}} = \frac{C_{\text{prove}} + g_{\text{verify}} \times p}{N}
$$

其中 \(C_{\text{prove}}\) 是生成一个批次证明的成本（GPU 时间），\(g_{\text{verify}}\) 是在 L1 上验证它的 Gas，\(p\) 是 L1 Gas 价格，\(N\) 是这个证明覆盖的交易笔数。

> [!EXAMPLE] 一批一千笔
> 在清淡的 0.074 gwei 下验证一个 Groth16 包装的证明：\(270{,}000 \times 0.074 = 19{,}980\) gwei \(\approx 2.0 \times 10^{-5}\) ETH，按示意价 2,700 美元约 0.054 美元。证明：2026 年 9 月，Ethproofs 列出的实时证明集群，每个*以太坊区块*的证明约 0.002–0.014 美元；这里取每批 0.01 美元。\(N = 1{,}000\) 时：\((\$0.01 + \$0.054)/1{,}000 \approx \$0.000064\) 每笔。\(N = 10\) 时：0.0064 美元，贵了一百倍。在 2021 年那种 50 gwei 下，验证一次要 \(270{,}000 \times 50\) gwei \(= 0.0135\) ETH \(\approx \$36\)——这就是早期 ZK Rollup 需要超大批次的原因。

相比之下，乐观 Rollup 在一切顺利时每批几乎不花钱（只发布一个根），代价却是**时间**：雷米的 5 ETH 按示意的 5% 年化收益等 5 天，成本约 9.25 美元，远超每笔交易的任何开销。直接比一比：

::demo[zk-rollups]

### ③ zkEVM：第 1 到第 4 类，以及 RISC-V 转向

ZK Rollup 必须证明*它自己*那台虚拟机的规则。早期项目负担不起一模一样地证明以太坊，因为以太坊的某些部分（Keccak 哈希、默克尔-帕特里夏树、某些 Gas 规则）放进证明系统里非常昂贵。于是它们改了机器。2022 年，Vitalik Buterin 把这些结果分成了几**类**：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="zkEVM 的类型谱系：从与以太坊等价到语言层等价">
<defs><marker id="zk-rollups-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="60" x2="640" y2="60" class="fx-line-thick" marker-start="url(#zk-rollups-ah2)" marker-end="url(#zk-rollups-ah2)"/>
<text x="40" y="36" class="fx-t-ok">与以太坊更兼容</text>
<text x="640" y="36" text-anchor="end" class="fx-t-bad">证明更便宜（2022 年时）</text>
<circle cx="80" cy="60" r="9" class="fx-fill-green"/>
<circle cx="220" cy="60" r="9" class="fx-fill-green"/>
<circle cx="330" cy="60" r="9" class="fx-fill-orange"/>
<circle cx="440" cy="60" r="9" class="fx-fill-orange"/>
<circle cx="590" cy="60" r="9" class="fx-fill-red"/>
<text x="80" y="92" text-anchor="middle" class="fx-t-b">第 1 类</text>
<text x="80" y="110" text-anchor="middle" class="fx-t-sm">与以太坊等价</text>
<text x="80" y="126" text-anchor="middle" class="fx-t-sm">证明真实区块</text>
<text x="220" y="92" text-anchor="middle" class="fx-t-b">第 2 类</text>
<text x="220" y="110" text-anchor="middle" class="fx-t-sm">与 EVM 等价，</text>
<text x="220" y="126" text-anchor="middle" class="fx-t-sm">如状态树不同</text>
<text x="330" y="92" text-anchor="middle" class="fx-t-b">第 2.5 类</text>
<text x="330" y="110" text-anchor="middle" class="fx-t-sm">Gas 成本不同</text>
<text x="440" y="92" text-anchor="middle" class="fx-t-b">第 3 类</text>
<text x="440" y="110" text-anchor="middle" class="fx-t-sm">几乎是 EVM</text>
<text x="590" y="92" text-anchor="middle" class="fx-t-b">第 4 类</text>
<text x="590" y="110" text-anchor="middle" class="fx-t-sm">把 Solidity 编译到</text>
<text x="590" y="126" text-anchor="middle" class="fx-t-sm">自己的虚拟机</text>
<rect x="24" y="150" width="356" height="60" rx="10" class="fx-area-ok"/>
<text x="202" y="174" text-anchor="middle" class="fx-t-b">2025–26：RISC-V zkVM</text>
<text x="202" y="194" text-anchor="middle" class="fx-t-sm">证明一个普通 EVM 客户端 → 天然属于第 1 类</text>
<rect x="400" y="150" width="250" height="60" rx="10" class="fx-box2"/>
<text x="525" y="174" text-anchor="middle" class="fx-t-b">根本不是 EVM</text>
<text x="525" y="194" text-anchor="middle" class="fx-t-sm">Starknet：Cairo 虚拟机，S-two 证明器</text>
</svg>
<figcaption>图 2 · zkEVM 谱系。2022 年，兼容性要用证明速度去换。此后，能证明未经修改的以太坊客户端的通用 zkVM 让第 1 类变得可行——L1 zkEVM 计划正是建立在这之上。</figcaption>
</figure>

| 类型 | 什么是等价的 | 取舍 | 例子（据公开资料） |
|---|---|---|---|
| 1 | 整个以太坊，包括状态树和哈希 | 用定制电路证明时最慢 | L1 zkEVM 的目标；在 zkVM 里证明真实客户端的 Rollup |
| 2 | 开发者看到的 EVM；状态树等内部实现不同 | 现有合约和工具照常可用 | Linea 自称第 2 类 |
| 2.5 | 同第 2 类，但部分 Gas 成本改了 | 少数依赖 Gas 的合约行为会变 | — |
| 3 | 几乎是 EVM；缺少部分操作码或预编译 | 部分合约需要修改 | 2022 年多个团队的过渡阶段 |
| 4 | *语言*：把 Solidity 或 Vyper 编译到另一台虚拟机 | 证明最快；地址、字节码和调试方式都不同 | Vitalik 2022 年的文章把 zkSync 放在这一类；它的 EraVM 正在退役 |

后来这个领域转了个弯，是 Vitalik 的分类没有着重讨论的：团队们不再手工搭建 EVM 电路，而是做出了**通用 zkVM**——SP1、RISC Zero、ZisK、Airbender、OpenVM、Pico 等。它们证明的是任何编译成 **RISC-V** 的程序的执行。把一个普通的以太坊执行客户端编译成 RISC-V、再去证明它，你就*天然*得到了与以太坊的等价性，不需要再维护一套与 EVM 保持同步的电路。Base 的 SP1 证明、Taiko 的 SP1 与 RISC Zero 证明、Mantle 的 OP Succinct，以及以太坊基金会自己的 L1 计划，走的都是这条路。zkVM 本身，[[zkvms]] 会打开来看。

Starknet 完全不在这个谱系里。它从没打算做 EVM：合约用 **Cairo** 写——一门为可证明而设计的语言——并由 StarkWare 的 S-two 证明器证明（2025 年底起在主网上运行）。

### ④ 递归与聚合：把许多证明合成一个

一个证明本身也可以在另一个证明里被核对。这种**递归**让 Rollup 能做三件有用的事：

1. **把一段很长的执行切成若干段**（称为 continuations），在许多 GPU 上并行证明各段，再把结果合并。
2. **聚合许多批次**成一个证明，让 L1 只付一次约 27 万 Gas 的验证费，而不是每批付一次。
3. 在最后一步递归里，把一个大的 STARK **包装**成一个小的 SNARK。

每次合并 \(k\) 个证明，\(N\) 个证明经过下面这么多层就合成一个：

$$
L = \lceil \log_k N \rceil \ \text{层}, \qquad t \approx \Big\lceil \frac{N}{G} \Big\rceil\, t_{\text{leaf}} + \sum_{\ell = 1}^{L} \Big\lceil \frac{m_\ell}{G} \Big\rceil\, t_{\text{agg}}
$$

其中 \(k\) 是每次合并的证明数，\(G\) 是并行工作的 GPU 数，\(t_{\text{leaf}}\) 是证明一段的时间，\(m_\ell\) 是第 \(\ell\) 层的合并任务数，\(t_{\text{agg}}\) 是一次合并的时间。

> [!EXAMPLE] 1,024 段
> 两两合并（\(k = 2\)）：\(\lceil \log_2 1{,}024 \rceil = 10\) 层；四个一合：\(\lceil \log_4 1{,}024 \rceil = 5\) 层。如果在 L1 上逐个验证，1,024 个证明要 \(1{,}024 \times 270{,}000 \approx 2.76\) 亿 Gas——超过四个满的以太坊区块；聚合之后只要验证一次，约 27 万 Gas。算时间时换一个小一点的任务——64 段、每段 40 秒，每次合并 8 秒，两两合并，16 个 GPU：\(4 \times 40 + (2 + 1 + 1 + 1 + 1 + 1) \times 8 = 216\) 秒；换成 64 个 GPU，叶子层一轮 40 秒就做完。

::demo[zk-rollups-recursion]

### ⑤ 延迟与实时证明

对用户来说，从发出提款到在 L1 上收到钱，总时间是几段之和：

$$
T_{\text{exit}} = T_{\text{fill}} + T_{\text{prove}} + T_{\text{L1}} + T_{\text{delay}}
$$

其中 \(T_{\text{fill}}\) 是装满一个批次的时间（链越繁忙越短），\(T_{\text{prove}}\) 是证明时间，\(T_{\text{L1}}\) 是证明交易被 L1 打包并最终确定的时间（最终性约 13 分钟），\(T_{\text{delay}}\) 是刻意加上的执行延迟。举个示意的例子：每秒 100 笔时装满批次要 10 秒，证明 10 分钟，L1 最终性 12.8 分钟，再加 ZKsync 的 3 小时延迟，合计约 **3.4 小时**——而 Base 的单一证明路径要 5 天。起决定作用的是延迟这一项，而它是政策，不是数学。

证明这一项已经大幅缩短。以太坊基金会在 2025 年 7 月定义了**实时证明**：主网区块在 **99 分位下 10 秒内**证明完，所用本地硬件不超过 **10 万美元**、功耗不超过 **10 千瓦**，完全开源，安全性至少 128 比特（起初接受 100 比特），证明不超过 **300 KiB** 且无需可信设置。里程碑（始终要注明硬件和区块大小）：

- **2025 年 5 月**，Succinct SP1 Hypercube：约 160 块 RTX 4090 上，93% 的 L1 区块在 12 秒内证明完。
- **2025 年 12 月**，以太坊基金会：延迟“从 16 分钟降到 16 秒”，成本降为四十五分之一，在目标硬件上 99% 的区块 10 秒内完成。
- **2026 年 7 月**，Brevis Pico Prism 2.1：16 块 GPU 上，**99.9% 的 60M Gas 区块在 10 秒内**完成，平均 4.87 秒。

剩下的是安全性，而不是速度。截至 2026 年 9 月 27 日，Ethproofs 显示该计划仍在攻关 100 比特的里程碑，而 128 比特、300 KiB 证明是 2026 年底的目标。

这件事的意义不止于 Rollup。如果验证者可以核对每个 L1 区块的证明、而不必重新执行它，Gas 上限就不再受最慢验证者的 CPU 所限——这正是 [[scaling-problem]] 里走出三难的办法，用在以太坊自己身上。以太坊基金会的计划是让执行证明从可选变为预期、再变为强制。**EIP-8025“可选执行证明”**（草案，提议纳入 Hegotá 分叉）让选择加入的共识客户端去验证证明；强制证明被暂定在更晚的分叉（占位名“K*”或更往后）。这些都没有上线；[[ethereum-roadmap]] 会持续跟进。

### ⑥ 现状（2026 年 9 月）：ZK Rollup 们、它们的漏洞，以及 L1 zkEVM 计划

| Rollup | 阶段（L2BEAT） | 说明（截至 2026 年 9 月） |
|---|---|---|
| Starknet | 1 | Cairo 虚拟机；三个排序器轮流出块（2025 年 9 月起）；S-two 证明器；唯一处于第 1 阶段的大型 ZK Rollup，但未通过 L2BEAT 的撒手测试 |
| ZKsync Era | 0 | 安全委员会中的少数就能阻止用户退出；2026 年 9 月 4 日宣布 EraVM 退役（六个月内过渡，合约里的资金需要操作）；计划增加基于 Airbender 的第二证明器 |
| Linea | 0 | 自称第 2 类 zkEVM；没有强制包含机制 |
| Scroll | 0 | 2026 年 6 月 1 日从第 1 阶段跌落：用 3/4 的团队多签取代了 9/12 的安全委员会；TVS 约 4,900 万美元 |
| Taiko Alethia | 0 | *基于 L1 排序*的 Rollup；2026 年 6 月其 SGX 证明路径被攻击、损失 170 万美元后，自 2026 年 8 月起每个证明区间至少需要一个 SP1 或 RISC Zero 证明 |
| Lighter | 0 | 专做永续合约的应用专属 ZK Rollup：TVS 约 14.1 亿美元，约占 L2BEAT 统计的全部 L2 交易的 70% |
| Polygon zkEVM | — | 已停运：排序器于 2026 年 7 月 1 日关闭；资金须在 L1 上领取 |

> [!WARN] 证明只和它背后的电路一样好
> 有效性证明拿掉了盯梢者，却拿不掉漏洞。过去一年的事故：ZKsync 因一个漏洞手动暂停了证明系统（2025 年 7 月）；Scroll 三次紧急升级验证器（2025–26 年）；SP1 出过一个被合规测试发现的 RISC-V 指令漏洞（2026 年修复）；Aztec 在 2026 年 6 月达到第 2 阶段，8 月 7 日又披露了一个严重的证明系统缺陷。所以 Rollup 要加执行延迟、运行**多个独立的证明器**（Taiko 的双证明规则；Base 的 TEE 加零知识），并让安全委员会保留在可证明的漏洞上介入的能力。

> [!FACT] 零知识证明的现状（截至 2026 年 9 月）
> - 以太坊区块的实时证明已在约 16 块消费级 GPU 上实现；Ethproofs 上每个区块的证明成本在几美分或更低。
> - 尚待解决的是**可证明的安全性**（100 → 128 比特）和证明大小（≤ 300 KiB），而不是速度。
> - 大型 Rollup 正在向混合方案靠拢：Base（乐观内核，TEE + SP1 多重证明，两者一致时约 1 天可退出）、Mantle（OP Succinct 零知识证明）、Celo（OP Succinct Lite）。
> - L1 zkEVM 是一项计划，不是现有功能：EIP-8025 还是草案，强制证明排在 Hegotá 之后的某个分叉。

> [!REMI] 这对 Harbor 意味着什么
> 雷米从 Base 提款时，已经在依靠零知识证明了：Base 的 SP1 证明和 TEE 证明一致时，退出只要约一天，而不是五天。纯 ZK Rollup 能把它缩到几小时，上限取决于它的安全延迟。等雷米以后琢磨 Harbor 是否值得拥有一条自己的链（见 [[appchains]]），Lighter 说明应用专属的 ZK Rollup 能扛住巨量交易——也说明雷米要承担什么：一个要运行的证明器、一套要信任的电路，以及在训练轮卸掉之前的“第 0 阶段”标签。

## @analogy
乐观 Rollup 像一个税务局：接受每一份申报，然后开放审计一周。ZK Rollup 像另一个税务局：除非申报附带审计师盖章的证书，否则一概不收——而这张证书有个奇特的性质：审计师要花几个小时、动用一屋子机器才能做出来，职员却拿个小放大镜几秒钟就能核对，伪造它就像猜中一个 128 比特的数一样无望。职员从不重新审计任何东西；印章要么有效，要么无效，所以退税当天就能发出——扣掉一点谨慎。

各部件一一对应：申报是批次，证书是证明，审计师的机房是证明者的 GPU 集群，职员的放大镜是那个约 27 万 Gas 的验证合约；把许多证书订成一张总证书，就是递归。这个类比失效的地方：印章保证的是数字遵守了*审计师拿到的那本规则手册*——如果手册里有错字（电路漏洞），印章会忠实地为一个错误结果背书。还有，证书并不说明底下的收据有没有公开存放在哪里；让数据保持公开是另一件事——那正是下一课。

## @misconceptions
- **“ZK Rollup 是隐私的。”** —— 大多数只用证明的简洁性，它们的交易数据公开放在 blob 里。像 Aztec 这样的隐私 Rollup 是例外。
- **“ZK Rollup 可以瞬间提款。”** —— 验证是瞬间的，但打包、证明、L1 最终性和刻意的安全延迟加起来要几个小时（截至 2026 年 9 月，ZKsync Era 用 3 小时，并被建议改为 24 小时）。
- **“有了有效性证明，Rollup 就不会有漏洞。”** —— 证明担保的是电路里的规则。电路和证明器的漏洞真实发生过（ZKsync 2025、Scroll 2025–26、SP1 2026、Aztec 2026），所以才有多重证明和延迟。
- **“证明太贵，没法实用。”** —— 截至 2026 年，完整以太坊区块的实时证明在约 16 块消费级 GPU 上运行，每个区块几美分。如今的瓶颈是可证明的安全性，而不是成本。
- **“ZK Rollup 比乐观 Rollup 更去中心化。”** —— 阶段取决于升级密钥和退出机制，而不是证明类型。截至 2026 年 9 月，Starknet 是唯一处于第 1 阶段的大型 ZK Rollup；ZKsync Era、Linea、Scroll 和 Taiko 都在第 0 阶段。

## @takeaways
- 有效性证明让 L1 只在新状态根确实由旧根和已发布数据推出时才接受它，伪造概率不超过 \(2^{-\lambda}\)。
- 证明很重、在链下；验证很轻（Groth16 包装的证明约 27 万 Gas）且成本固定，所以每笔成本是 \((C_{\text{prove}} + g_{\text{verify}} p)/N\)。
- zkEVM 的类型是兼容性与证明成本之间的取舍；证明普通客户端的通用 RISC-V zkVM 让第 1 类变得可行。
- 递归在 \(\lceil \log_k N \rceil\) 层内合并 \(N\) 个证明，L1 只需验证一次，GPU 可以并行工作。
- L1 区块的实时证明已在约 16 块 GPU 上实现（2026）；剩下的工作是 128 比特的可证明安全，而 L1 zkEVM 仍是计划。

## @quiz
1. ZK Rollup 在 L1 上的验证合约，实际核对的是什么？
   - [x] 一个简洁证明：新状态根确实由旧状态根出发、执行已发布数据所承诺的那些交易而得出
   - [ ] Rollup 的大多数验证者都签了新的根
   - [ ] 这个根七天之内没人挑战
   - [ ] 排序器把批次重新执行了两遍
   > 这个命题绑定了三个公开输入：\(r_{\text{old}}\)、\(r_{\text{new}}\) 和数据承诺。只要 \(\pi\) 通过验证，这个根就立即最终确定——不需要签名、不需要等待、也不需要挑战者。
2. 为什么批次越小，ZK Rollup 每笔交易的开销越高？
   - [ ] 因为小批次需要更大的证明
   - [ ] 因为 blob 半空时更贵
   - [x] 因为证明和约 27 万 Gas 的验证是每批付一次，再除以交易笔数 \(N\)
   - [ ] 因为验证方必须重新执行每一笔交易
   > \(c_{\text{ZK}} = (C_{\text{prove}} + g_{\text{verify}} p)/N\)。在清淡的 L1 价格下，\(N = 1{,}000\) 时约 0.000064 美元；\(N = 10\) 时约 0.0064 美元。递归可以把许多批次合并到一次验证里，缓解这个问题。
3. “ZK Rollup”里的“ZK”通常指什么？
   - [ ] 所有交易都对公众隐藏
   - [x] 每个批次都附带一个简洁的有效性证明；数据本身通常是公开的
   - [ ] 排序器用了一个零知识密码
   - [ ] 从来没用过可信设置
   > 大多数 ZK Rollup 用的是证明的*简洁性*，而不是隐私。交易数据公开发布在 blob 里，任何人都能重建状态。像 Aztec 这样的隐私 L2 是例外。
4. 一个 Rollup 在 zkVM 里证明一个编译成 RISC-V、未经修改的以太坊执行客户端。它最接近哪一类 zkEVM？
   - [ ] 第 4 类，因为它用了编译器
   - [ ] 第 3 类，因为 RISC-V 不是 EVM
   - [ ] 它根本不算 zkEVM
   - [x] 第 1 类，因为它证明的正是以太坊自己的客户端所执行的东西
   > 编译器把*客户端*变成 RISC-V，而不是把合约变掉。被证明的是真正的 EVM 实现，包括状态和哈希，所以天然与以太坊等价。L1 zkEVM 计划走的正是这条路。
5. 证明者把一个批次切成 1,024 段证明，两两合并。要经过多少层递归才得到唯一的最终证明？
   - [ ] 1,023 层
   - [ ] 32 层
   - [x] 10 层
   - [ ] 2 层
   > \(\lceil \log_2 1{,}024 \rceil = 10\)。（合并操作总共有 1,023 次，但它们逐层并行进行。）之后 L1 只验证一个证明，约 27 万 Gas，而不是 1,024 个证明、约 2.76 亿 Gas。
6. 验证证明只要一笔 L1 交易。为什么 ZK Rollup 在执行提款前仍保留几个小时的延迟？
   - [ ] 因为以太坊的最终性要好几个小时
   - [x] 作为防范证明器或电路漏洞的安全缓冲，另外还有打包和证明的时间
   - [ ] 因为 L2BEAT 要求所有 Rollup 都有 5 天的窗口
   - [ ] 因为跨链桥合约一天只能付一次款
   > L1 最终性约 13 分钟。多出来的几个小时是政策：万一有错误的证明溜过去，给运营方或安全委员会留出反应时间。ZKsync Era 用 3 小时，Matter Labs 建议改为 24 小时（2026 年 9 月）。

## @further
- [Vitalik Buterin：几种不同类型的 ZK-EVM（2022）](https://vitalik.eth.limo/general/2022/08/04/zkevm.html) —— 第 1–4 类的分类及其取舍。
- [以太坊基金会：打造 L1 zkEVM #1：实时证明（2025 年 7 月）](https://blog.ethereum.org/2025/07/10/realtime-proving) —— 实时证明的定义，以及让验证者核对证明的计划。
- [以太坊基金会：安全基础（2025 年 12 月）](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) —— 100 比特与 128 比特里程碑，以及那场可靠性冲击。
- [Ethproofs](https://ethproofs.org) —— 以太坊区块的实时证明时间与成本，按 zkVM 和集群分列。
- [SP1 文档：证明类型](https://docs.succinct.xyz/docs/sp1/generating-proofs/proof-types) —— 为什么要把 STARK 包装成 Groth16 或 PLONK，附大小与 Gas。
- [ZKsync：EraVM 安全更新（2026 年 9 月）](https://www.zksync.io/blog/eravm-security-update) —— 一个退役虚拟机、延长安全延迟的真实案例。

## @next
到目前为止的每一种设计，都默默依赖同一个前提：批次数据真的发布了，任何人都能重建状态。可 blob 大约 18 天就消失，节点也不会下载全部 blob。以太坊怎样在不让每个节点取回每个字节的情况下，确信数据真的存在？[[data-availability]] 用纠删码和随机抽样来回答。
