---
id: rollups
prereqs: scaling-problem, merkle-trees, first-transaction, gas-eip1559
demo: rollups
---

# Rollup：链下执行，链上结算

## @hook
雷米送给萨姆的那 0.005 ETH，在 Base 上只花了约万分之三点五美元，可钱包却说它“由以太坊保护”。两句话可以同时成立，因为 Base 从来不请以太坊替它执行交易，只请以太坊保管数据、裁判关于结果的主张。这种分工，就是 Rollup。

## @bridge
[[scaling-problem]] 最后给出了走出三难的三条路，Rollup 就是以太坊选的那条。从 [[first-transaction]] 我们知道，雷米的转账在 Base 上大约两秒就被确认；[[merkle-trees]] 告诉我们，一个 32 字节的根就能承诺一整份状态。这一课回答：Rollup 究竟往以太坊上放了什么？以太坊核对什么？又有哪些东西并没有从以太坊继承下来？这一课落在第 ② 个观念：验证；同时涉及第 ① 个观念：状态——Rollup 是第二台状态机，它的数据和状态根都放在 L1 上。

## @intuition
跟着雷米的那笔交易——哈希为 `0x9116…e632` 的签名字节——走一遍 Base。

1. **排序器接单。** 雷米的钱包把这 116 字节的交易发给 Base 的**排序器**（sequencer）——一台由 Coinbase 运行、决定交易先后顺序的服务器。排序器立即执行它，放进一个 L2 区块。Base 每 2 秒出一个区块，“Flashblocks”每 200 毫秒预确认其中一部分。雷米的钱包显示“已确认”。这是**软确认**：排序器的承诺，还不是以太坊上的事实。
2. **数据送上以太坊。** 几分钟后，批次提交者把几千笔 Base 交易压缩，放进 **blob（数据块）**——搭在一笔以太坊交易上的廉价数据槽——发布到以太坊。现在，雷米的交易被写在了以太坊上，谁都能读。
3. **关于结果的主张送上以太坊。** 提议者定期发布一个**状态根**（state root）：一个 32 字节的哈希，承诺了这个批次之后 Base 上的全部余额，包括雷米和萨姆的新余额。
4. **以太坊来裁判。** 状态根不是凭信任被接受的。以太坊上的**证明系统**决定它对不对：要么在若干天内允许任何人提出异议（**欺诈证明**），要么它必须附带一份数学上的正确性证书（**有效性证明**）。
5. **跨链桥只按最终的根付钱。** 用户存入的 ETH 放在以太坊上的跨链桥合约里。它只按证明系统认可过的状态根支付提款。

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="Rollup 的架构：上面是用户、排序器和 L2 状态；下面是以太坊上的 blob 数据、证明系统和跨链桥">
<defs><marker id="rollups-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="660" height="130" rx="12" class="fx-area-ok"/>
<text x="24" y="30" class="fx-t-b">L2 · Base</text>
<rect x="30" y="52" width="120" height="46" rx="8" class="fx-box"/>
<text x="90" y="72" text-anchor="middle" class="fx-t-b">雷米、萨姆</text>
<text x="90" y="89" text-anchor="middle" class="fx-t-sm">钱包</text>
<rect x="250" y="52" width="150" height="46" rx="8" class="fx-hl"/>
<text x="325" y="72" text-anchor="middle" class="fx-t-b">排序器</text>
<text x="325" y="89" text-anchor="middle" class="fx-t-sm">排序 + 执行</text>
<rect x="238" y="42" width="174" height="66" rx="10" fill="none" class="fx-line-bad fx-dash"/>
<text x="346" y="128" class="fx-t-bad">只在排序和在线上被信任</text>
<rect x="500" y="52" width="150" height="46" rx="8" class="fx-box"/>
<text x="575" y="72" text-anchor="middle" class="fx-t-b">L2 状态</text>
<text x="575" y="89" text-anchor="middle" class="fx-t-sm">每 2 秒一个区块</text>
<line x1="150" y1="75" x2="247" y2="75" class="fx-line" marker-end="url(#rollups-ah)"/>
<text x="198" y="68" text-anchor="middle" class="fx-t-sm">交易</text>
<line x1="400" y1="75" x2="497" y2="75" class="fx-line" marker-end="url(#rollups-ah)"/>
<text x="448" y="68" text-anchor="middle" class="fx-t-sm">区块</text>
<rect x="10" y="180" width="660" height="140" rx="12" class="fx-area-hl"/>
<text x="24" y="312" class="fx-t-b">以太坊 L1</text>
<rect x="30" y="220" width="170" height="54" rx="8" class="fx-box"/>
<text x="115" y="242" text-anchor="middle" class="fx-t-b">跨链桥 + 收件箱</text>
<text x="115" y="260" text-anchor="middle" class="fx-t-sm">存款、退出、强制交易</text>
<rect x="250" y="220" width="170" height="54" rx="8" class="fx-box"/>
<text x="335" y="242" text-anchor="middle" class="fx-t-b">Blob 数据</text>
<text x="335" y="260" text-anchor="middle" class="fx-t-sm">批次，保留约 18 天</text>
<rect x="470" y="220" width="180" height="54" rx="8" class="fx-box"/>
<text x="560" y="242" text-anchor="middle" class="fx-t-b">证明系统</text>
<text x="560" y="260" text-anchor="middle" class="fx-t-sm">裁判状态根</text>
<line x1="325" y1="108" x2="333" y2="217" class="fx-line-hl" marker-end="url(#rollups-ah)"/>
<text x="340" y="165" class="fx-t-hl">① 批次（blob）</text>
<line x1="575" y1="98" x2="565" y2="217" class="fx-line-hl" marker-end="url(#rollups-ah)"/>
<text x="578" y="165" class="fx-t-hl">② 状态根</text>
<line x1="150" y1="222" x2="270" y2="104" class="fx-line-ok fx-dash" marker-end="url(#rollups-ah)"/>
<text x="205" y="178" class="fx-t-ok">③ 存款</text>
<line x1="80" y1="98" x2="80" y2="217" class="fx-line-btc fx-dash" marker-end="url(#rollups-ah)"/>
<text x="86" y="150" class="fx-t-btc">④ 强制交易</text>
</svg>
<figcaption>图 1 · 一张图看懂 Rollup。排序器只在排序和保持在线上被信任（红色虚线）。决定“谁拥有什么”的一切——数据 ① 和被裁判的状态根 ②——都在以太坊上。存款 ③ 和强制交易 ④ 从 L1 进入，排序器没法永远悄悄无视它们。</figcaption>
</figure>

关键的一句话：**Rollup 是这样一条链：交易在以太坊之外执行，但它的输入发布在以太坊上，它的输出由以太坊核对。** 输入公开，任何人就能只凭 L1 重算出 Rollup 的状态；输出被核对，跨链桥付出的钱就只能是这份重算结果所允许的。

> [!REMI] 再看雷米的那笔交易
> 雷米的转账在 Base 上消耗 21,000 Gas。按 Base 约 0.006 gwei 的 Gas 价格（2026 年 9 月 27 日）计算，是 \(21{,}000 \times 0.006 = 126\) gwei，按示意价每 ETH 2,700 美元约合 0.00034 美元。它分摊的“把数据送上以太坊”的成本，只多了约 0.000005 美元。同一笔转账直接在以太坊上做，按今天清淡的 L1 价格约 1,554 gwei（约 0.004 美元），按 2021 年那种 50 gwei 的高峰则约 1,050,000 gwei（约 2.84 美元）。所以雷米这笔交易比清淡时的 L1 便宜约 12 倍，比繁忙时便宜几千倍——而它的记录照样落在以太坊上。

> [!THINK] Base 的排序器由 Coinbase 运行。Coinbase 能不能发布一个假的状态根，把雷米的 ETH 转给自己？它又能做什么？
> 先猜，再点开答案。
> ---
> 假根立不住。任何人都能用 L1 上的数据重算状态并对这个根提出异议；在 Base 上，证明系统（TEE 加 SP1 零知识证明，两者矛盾时以零知识证明为准）会拒绝它，跨链桥永远不会按它付钱。排序器*能*做的，是拒绝或拖延雷米的交易，或者干脆停止出块——2026 年 6 月 25 日至 26 日，Base 的排序器就停了 116 分钟。对付审查的办法，是第 ③ 部分讲的 L1 逃生通道：在 Base 上，它能在 12 小时内把一笔交易强制塞进链里。

这一课拆成六块：

- ① 解剖：排序器、批次、blob、状态根、跨链桥
- ② 两种裁判：欺诈证明与有效性证明
- ③ 存款、提款、强制包含与逃生舱
- ④ 手续费：L2 执行费加上一份 L1 批次成本
- ⑤ 哪些从以太坊继承，哪些没有
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 解剖：排序器、批次、blob、状态根、跨链桥

**排序器。** 它接收交易（Base 和大多数 L2 一样没有公开的内存池，钱包直接把交易发给排序器），排好顺序、执行、产出 L2 区块：Base 每 2 秒一个，Arbitrum One 约每 0.25 秒一个。它给出的回执就是软确认。截至 2026 年 9 月，几乎所有主要 L2 都只有一个由运营方控制的排序器。例外是 Starknet（三个由 StarkWare 运行、彼此达成共识的排序器）、Aztec（去中心化的排序器集合）和 Taiko（*基于 L1 排序*的 Rollup，由以太坊提议者排序）。

**批次提交者与 blob。** 一个批次是一段压缩过的 L2 区块。自 Dencun 升级（2024 年 3 月 13 日）起，它装在 **blob** 里：\(4{,}096 \times 32 = 131{,}072\) 字节（128 KiB），按“blob Gas”计价，有自己独立的基础费，以太坊节点保存约 18 天（4,096 个纪元）后裁剪掉。18 天足够任何人下载数据，也足够任何争议走完。以太坊怎样在不让每个节点下载每个 blob 的情况下，确信数据真的发布了，是 [[data-availability]] 的主题。

**提议者与状态根。** Rollup 和以太坊一样是一台状态机（见 [[accounts-state]]），有自己的状态转换函数：

$$
\sigma_n = \Upsilon_{L2}(\sigma_{n-1}, \text{batch}_n), \qquad r_n = \text{root}(\sigma_n)
$$

其中 \(\sigma_n\) 是第 \(n\) 个批次之后完整的 L2 状态（每一个余额、每一个存储插槽），\(\Upsilon_{L2}\) 是 Rollup 的状态转换函数（对 Base 来说就是 EVM 规则），\(\text{batch}_n\) 是发布到 L1 上的、排好序的交易列表，\(r_n\) 是承诺 \(\sigma_n\) 的 32 字节默克尔根。提议者把 \(r_n\) 发布到 L1 上的一个合约里。

> [!EXAMPLE] 一个批次，一个根
> 假设 \(\text{batch}_1\) 里有雷米的转账。之前雷米持有 \(b_R\)、萨姆持有 \(b_S\)；之后雷米持有 \(b_R - 0.005\) ETH 再减手续费，萨姆持有 \(b_S + 0.005\) ETH。提议者把新余额哈希成一棵默克尔树，发布它的根 \(r_1\)。在下方的主演示里，这个根是对十个 Harbor 账户真实计算的 keccak-256。哪怕只改一个余额中的 1 wei，\(r_1\) 也会面目全非——所以一个根就是一份关于所有人、防篡改的主张。

**推导：为什么说数据就是链。** Rollup 节点不必信任排序器产出的区块。它可以读取以太坊，按 L1 上的顺序取出存款和批次，重新执行，*推导*出一模一样的 L2 链。这种确定性的推导，正是 Rollup 与**侧链**的分界：侧链的状态由它自己的验证者产出，他们合谋时，状态就是他们说了算；Rollup 的状态则是已发布数据所蕴含的那一个，发布的状态根只是一个有待核对的主张。

**跨链桥。** 以太坊一侧的合约托管着所有存入的资产。一笔提款是一笔 L2 交易，内容是“在 L1 上付 0.5 ETH 给这个地址”。一旦包含它的状态根最终确定，用户就在 L1 上用默克尔证明表明这笔提款确实在那个根里，跨链桥随即付款。

### ② 两种裁判：欺诈证明与有效性证明

L1 上必须有个东西来判定 \(r_n\) 对不对。有两种设计，而且越来越多地出现两者的混合：

| | 乐观 Rollup | ZK（有效性）Rollup |
|---|---|---|
| 状态根何时被接受？ | 挑战期结束且没有成功的异议 | 它的有效性证明在 L1 上验证通过 |
| L1 平时做什么 | 存下这个根，等待 | 每个批次（或每组批次）验证一个简洁证明 |
| 有争议时 L1 做什么 | 主持一场交互式博弈，直到只剩一条指令 | 无可争议：假根不可能有有效证明 |
| 信任假设 | 至少有一个诚实的人在盯着，并能及时挑战 | 证明系统及其电路是可靠的 |
| 提款回 L1 | 以天计：Base 5 天、Arbitrum 约 6.4 天、OP Mainnet 约 7 天 | 以小时计（证明时间加安全延迟） |
| 例子（2026 年 9 月） | Arbitrum One、OP Mainnet | Starknet、ZKsync Era、Linea、Scroll |

接下来两课各打开一列：[[optimistic-rollups]] 会亲手玩一遍争议博弈，[[zk-rollups]] 会跟着证明走一遍。两者的界线正在变模糊。自 Azul 升级（2026 年 5 月）起，Base 接受 TEE 证明（可信硬件出具的证明）或 SP1 零知识证明中的任何一个：任一个都能单独让状态根最终确定，两者矛盾时以零知识证明为准；两者一致时，提款约一天就能最终确定。Taiko 自 2026 年 8 月起要求每个证明区间至少有一个 SP1 或 RISC Zero 有效性证明；Mantle 则改用零知识证明，被重新归类为 ZK Rollup。

### ③ 存款、提款、强制包含与逃生舱

**存款（L1 → L2）**又快又安全。你在 L1 上把 ETH 发给跨链桥，Rollup 的规则要求排序器在 L2 上给你记账。由于推导过程会读取 L1 上的存款，跳过它的排序器会产出一条无效的链。整个过程只要几分钟。

**提款（L2 → L1）**被故意设计得很慢。提款必须先进入批次，包含它的状态根必须先发布，这个根还必须先最终确定，跨链桥才付钱。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="乐观 Rollup 与 ZK Rollup 的提款时间线">
<text x="20" y="26" class="fx-t-b">乐观</text>
<rect x="110" y="12" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="27" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="12" width="56" height="22" rx="4" class="fx-box"/>
<text x="180" y="27" text-anchor="middle" class="fx-t-sm">批次</text>
<rect x="210" y="12" width="330" height="22" rx="4" class="fx-bad"/>
<text x="375" y="27" text-anchor="middle" class="fx-t-sm">挑战期：5–7 天</text>
<rect x="542" y="12" width="60" height="22" rx="4" class="fx-hl"/>
<text x="572" y="27" text-anchor="middle" class="fx-t-sm">领取</text>
<text x="20" y="80" class="fx-t-b">ZK</text>
<rect x="110" y="66" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="81" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="66" width="56" height="22" rx="4" class="fx-box"/>
<text x="180" y="81" text-anchor="middle" class="fx-t-sm">批次</text>
<rect x="210" y="66" width="70" height="22" rx="4" class="fx-blue"/>
<text x="245" y="81" text-anchor="middle" class="fx-t-sm">证明</text>
<rect x="282" y="66" width="60" height="22" rx="4" class="fx-box2"/>
<text x="312" y="81" text-anchor="middle" class="fx-t-sm">延迟</text>
<rect x="344" y="66" width="60" height="22" rx="4" class="fx-hl"/>
<text x="374" y="81" text-anchor="middle" class="fx-t-sm">领取</text>
<text x="20" y="134" class="fx-t-b">快速桥</text>
<rect x="110" y="120" width="40" height="22" rx="4" class="fx-ok"/>
<text x="130" y="135" text-anchor="middle" class="fx-t-sm">L2</text>
<rect x="152" y="120" width="70" height="22" rx="4" class="fx-btc"/>
<text x="187" y="135" text-anchor="middle" class="fx-t-sm">LP 垫付</text>
<text x="232" y="135" class="fx-t-sm">几分钟；由 LP 替你等待，收一笔费用</text>
<text x="110" y="180" class="fx-t-sm">示意图，不按比例：秒 → 分钟 → 小时 → 天</text>
</svg>
<figcaption>图 2 · 提款路径。软确认只要几秒，但钱要离开 Rollup，得等状态根最终确定：乐观 Rollup 要几天，ZK Rollup 要几小时。快速桥让流动性提供者（LP）替你承担这段等待，收一笔费用。</figcaption>
</figure>

**强制包含。** 如果排序器一直不收录你的交易怎么办？多数 Rollup 允许你把它提交到 **L1 上的收件箱合约**，它们的规则随即要求 Rollup 在期限内收录它。截至 2026 年 9 月（L2BEAT），这个期限在 Base、OP Mainnet、Unichain 和 Ink 上最长 12 小时，在 Arbitrum One 上最长 24 小时。并非每个 Rollup 都有：在 ZKsync Era 上你只能通过 L1“排队”，而排序器可以停掉整个队列；Linea 则完全没有这种机制——只有在连续六个月没有最终确定之后，运营者角色才会向他人开放。有些 Rollup 还加了**逃生舱**：如果审查持续得足够久（Lighter 是 14 天），用户可以直接按最后一个最终状态根提款。

一步步看看：如果排序器无视一笔提款，雷米在每条链上能做什么：

::demo[rollups-exit]

> [!WARN] 谁能升级合约，谁就能改这些规则
> 在多数 Rollup 上，跨链桥、证明系统和收件箱都是可升级合约。如果一个小小的多签能瞬间升级它们，上面的所有保证就只在这几位持钥人守规矩时才成立。L2BEAT 的**阶段**评级衡量的正是这一点：用户能否在不想要的升级生效之前退出，安全委员会（至少 8 名成员、75% 门槛）是否是唯一的例外通道。截至 2026 年 9 月，Base、Arbitrum One 和 OP Mainnet 处于第 1 阶段，大多数较小的 Rollup 处于第 0 阶段。[[l2-landscape]] 会细讲这些阶段。

### ④ 手续费：L2 执行费加上一份 L1 批次成本

Rollup 用户要付两样钱：Rollup 自己的执行费，以及把批次放上以太坊的成本中属于自己的那一份：

$$
\text{fee} = \underbrace{g_{L2} \times p_{L2}}_{\text{L2 执行}} + \underbrace{\frac{B \times p_{\text{blob}} + F}{N}}_{\text{L1 批次分摊}}
$$

其中 \(g_{L2}\) 是这笔交易在 L2 上消耗的 Gas，\(p_{L2}\) 是 L2 Gas 价格，\(B\) 是整个批次占用的 blob Gas（每个 blob 131,072，只能按整个 blob 计），\(p_{\text{blob}}\) 是 blob 基础费（每单位 blob Gas 多少 wei），\(F\) 是承载这个批次的那笔 L1 交易的固定成本（至少 21,000 Gas 乘以 L1 Gas 价格），\(N\) 是分摊这个批次的交易笔数。

> [!EXAMPLE] 雷米的手续费，逐项拆开（2026 年 9 月 27 日的价格）
> - L2 执行：\(21{,}000 \times 0.006\) gwei \(= 126\) gwei \(\approx \$0.00034\)。
> - 数据：一个 blob 能装 \(\lfloor 131{,}072 / 116 \rfloor = 1{,}129\) 笔雷米这么大的交易。blob 基础费约 390 万 wei 时，一个 blob 花 \(131{,}072 \times 3.9 \times 10^{6} \approx 5.1 \times 10^{11}\) wei \(\approx \$0.0014\)。
> - 固定的载体交易：\(F = 21{,}000 \times 0.074\) gwei \(= 1{,}554\) gwei \(\approx \$0.0042\)。
> - 雷米的份额：\((5.1 \times 10^{11} + 1.554 \times 10^{12}) / 1{,}129 \approx 1.8 \times 10^{9}\) wei \(\approx \$0.000005\)。
> - 合计约 0.000345 美元，其中只有约 **1.4% 是 L1 的**。在有 blob 之前，同样 116 字节作为 calldata 要 \(2 \times 4 + 114 \times 16 = 1{,}832\) Gas；按 30 gwei 算是 54,960 gwei——光数据就约 **0.15 美元**。

这些数字里藏着两个道理。第一，**摊销**：固定成本 \(F\) 被 \(N\) 笔交易平分，所以批次满满的繁忙 Rollup，每笔比冷清的 Rollup 更便宜。第二，**blob 改写了账本**。2026 年 9 月，blob 空间远低于目标（平均每块约 4.2 个，而目标是 14 个），blob 费用停在协议底价上（EIP-7918），数据成本已经变成零头。2026 年 9 月 26 日，Base 发布了约 1.04 GB 的 blob，花了约 14 美元的 blob 费、合计约 357 美元的 L1 成本，而它的用户当天付了约 6.66 万美元的手续费（growthepie）。差额就是排序器的利润——那是 [[l2-landscape]] 的话题。

::demo[rollups-fee]

### ⑤ 哪些从以太坊继承，哪些没有

“由以太坊保护”对某些性质成立，对另一些不成立：

| 性质 | 从以太坊继承？ | 为什么 |
|---|---|---|
| 数据可用性 | 是，如果数据放在 blob 或 calldata 里 | 约 18 天内任何人都能重建状态，归档节点保存得更久 |
| 状态根的正确性 | 是，如果证明系统在运行且无需许可 | 假根会被挑战，或者根本造不出证明 |
| 退出的能力 | 是，如果有强制包含或逃生舱 | L1 交易不可能被永远无视 |
| 排序、公平收录、在线率 | **否** | 由排序器决定；它可以调换顺序、拖延或停机 |
| 规则本身 | **否**，除非升级很慢或不可能 | 升级密钥与安全委员会（阶段） |
| 最终结算的速度 | 部分 | 软确认几秒；批次上链后约 13 分钟达到 L1 最终性；提款要几小时到几天 |

只把状态根发到以太坊、却把数据放在别处的链，**不是** Rollup：配有效性证明的叫 **validium**，配欺诈证明的叫 **optimium**。如果链下保管数据的人扣住数据不给，就没人能重建状态或证明欺诈——哪怕状态根看起来一切正常。截至 2026 年 9 月 27 日，约 390 亿美元的 L2 资产依靠以太坊提供数据，依靠其他数据可用性层的约 9.5 亿美元（L2BEAT）。

### ⑥ 现状（2026 年 9 月）

> [!FACT] Rollup 的现状（截至 2026 年 9 月）
> - **规模。** L2BEAT 追踪 101 个活跃项目，保护约 447 亿美元；其中 22 个 Rollup 约占 352 亿美元。Base（164.9 亿美元）和 Arbitrum One（117.6 亿美元）合计约占全部 L2 资产的 63%（2026 年 9 月 27 日）。
> - **活动。** L2 每天约 1.99 亿笔交易，L1 约 191 万笔（截至 2026 年 9 月 25 日的 7 日均值）。L2 的笔数里约 70% 来自一个交易所 Rollup——Lighter。
> - **去中心化。** 六个项目处于第 1 阶段：Base、Arbitrum One、OP Mainnet、Starknet、Ink 和 Unichain。处于第 2 阶段的只有一些很小的项目。
> - **Base。** 它离开了 OP Stack，改用自己运营的技术栈（2026 年 2 月 18 日宣布；自 2026 年 3 月起退出超级链），加入了 TEE + SP1 多重证明（Azul，2026 年 5 月），并把标准提款延迟从 7 天缩短到 5 天（Beryl，2026 年 6 月 25 日）。2026 年 6 月 25 日至 26 日的停机（116 分钟 + 20 分钟）是排序器的程序错误，期间资金仍可经由 L1 提取。
> - **成本。** 2026 年 9 月 26 日的交易手续费中位数（growthepie）：Base 0.0010 美元，Arbitrum 0.0046 美元，以太坊 L1 0.044 美元。Blob 费用停在 EIP-7918 的底价，每个 128 KiB 的 blob 约 0.0014 美元。

## @analogy
想象公共法院旁边有一家繁忙的私人仲裁所。它每天处理几千件小案子，比法院快得多、便宜得多。但它要遵守两条铁律：收到的每一份文件都必须在法院的公开档案室存一份副本；每天的裁决都必须报给法院备案。任何人都可以从档案室调出文件，把仲裁所的活重做一遍来对照。在一种制度下，谁发现裁决有错，都可以在一周内上诉，而法院只需审查那一行有争议的内容就能了结；在另一种制度下，仲裁所必须附上一份法院一分钟就能核验的正确性证书。法院的金库——跨链桥——只按经受住这些检查的裁决付钱。

仲裁所就是排序器，档案室就是 blob 空间，裁决就是状态根，上诉和证书就是欺诈证明和有效性证明。这个类比失效的地方：这间档案室大约 18 天后就会把文件扔掉，想核对的人必须及时去取；真实的法院也不会在一个单独的市场里按页收取存档费。仲裁所还可能拒绝受理你的案子，或者下午干脆关门——所以法院留了一个公开窗口，也就是 L1 收件箱：你可以直接在那里立案，仲裁所必须在期限内受理。还有，仲裁所的规则手册可以被持有钥匙的人改写，这是任何真实法院都不会接受的。

## @misconceptions
- **“Rollup 不过是带着跨链桥的侧链。”** —— 侧链的状态由它自己的验证者决定。Rollup 把输入公布在 L1 上，输出由 L1 裁判，所以任何人都能只凭以太坊重建并质疑它的状态。
- **“L2 手续费便宜，是因为 L2 不那么安全。”** —— 便宜是因为执行只在一个排序器上做一次，而一个批次的 L1 成本由几千笔交易分摊，放在目前处于底价的 blob 空间里。
- **“L2 钱包显示已确认，就是最终的了。”** —— 那是排序器给的软确认。批次落到 L1、L1 达到最终性（约 13 分钟）之后，它才成为以太坊上的事实；提款还要等状态根最终确定（几小时到几天）。
- **“Rollup 从以太坊继承了一切。”** —— 数据、正确性和退出能力可以继承；排序、在线率和规则（升级密钥）不能。问三个问题：数据在哪里？谁来裁判状态根？谁能升级合约？
- **“排序器一宕机，我的钱就被卡住了。”** —— 新的 L2 交易会停摆，但资金留在 L1 的跨链桥里，只要 Rollup 提供了强制包含或逃生舱，就可以提走。没有提供的（比如截至 2026 年 9 月的 Linea），你就只能依赖运营方。

## @takeaways
- Rollup 在以太坊之外执行，但把输入（批次，如今放在 blob 里）和输出（状态根）发布在以太坊上，所以任何人都能只凭 L1 重建它的状态。
- 由证明系统判定状态根对不对：挑战期之后的欺诈证明，或事先提交的有效性证明；像 Base 的 TEE + ZK 多重证明这样的混合方案越来越多。
- 手续费 = L2 执行费 + L1 批次成本的 1/N。blob 处于底价时，雷米手续费里的 L1 部分只有约 1%。
- 从以太坊继承的：数据、正确性、退出能力。没有继承的：排序与在线率（排序器），以及规则本身（升级密钥）。
- 强制包含因链而异：Base 和 OP Mainnet 为 12 小时，Arbitrum 为 24 小时，ZKsync Era 只能排队，Linea 没有（2026 年 9 月）。

## @quiz
1. Rollup 和侧链的区别在哪里？
   - [ ] Rollup 用 EVM，侧链不用
   - [ ] Rollup 的验证者更少
   - [x] Rollup 把交易数据和状态根发布在 L1 上，状态根在那里被核对，所以任何人都能只凭 L1 重建它的状态
   - [ ] Rollup 的代币一定是 ETH
   > 侧链也可以跑 EVM。区别在于真相存放在哪里：侧链的状态由它的验证者决定，而 Rollup 的状态由 L1 上的数据推导出来，它的状态根在 L1 上由欺诈证明或有效性证明裁判。
2. 2026 年 9 月 27 日，雷米在 Base 上一笔 21,000 Gas 的转账约花 0.00035 美元。这笔手续费里最大的一块是什么？
   - [x] L2 执行费（21,000 Gas，约 0.006 gwei）
   - [ ] 雷米那 116 字节的 blob 费
   - [ ] 被整个批次分摊的固定 L1 载体交易
   - [ ] 为雷米的交易燃烧的以太坊基础费
   > L2 执行约 0.00034 美元；雷米分摊的 blob 和载体交易合计约 0.000005 美元，只占 1.4%。blob 费用处于底价时，今天的 L2 手续费主要就是 L2 自己的执行价。
3. Base 的排序器停机两小时。雷米放在 Base 上的 ETH 会怎样？
   - [ ] 除非 Coinbase 恢复排序器，否则就丢了
   - [ ] 被冻结到下一次硬分叉
   - [ ] 自动转回以太坊 L1
   - [x] 安全地留在 L1 跨链桥里；新的 L2 交易会停摆，但雷米仍可通过 L1 收件箱行事，它会在 12 小时内被强制收录
   > 排序器掌控的是排序和在线，不是所有权。余额由 L1 上的数据和状态根定义；即使排序器无视雷米，强制包含也能让雷米的交易在 Base 上 12 小时内进入链中。
4. 下面哪一项是 Rollup 默认*没有*从以太坊继承的？
   - [ ] 交易数据的可用性（数据放在 blob 里时）
   - [x] 排序器的公平排序与在线率
   - [ ] 拒绝假状态根（证明系统在运行时）
   - [ ] 通过 L1 退出的能力（存在强制包含时）
   > 数据、正确性和退出都可以锚定在以太坊上。谁来给交易排序、排序器是否保持在线，由 Rollup 的运营方决定；谁能升级合约也一样。
5. 一个批次的固定 L1 成本是 \(F\)。批次从 100 笔增加到 1,000 笔，每笔交易分摊的 \(F\) 会怎样？
   - [ ] 不变
   - [ ] 变成 10 倍，因为批次更大了
   - [x] 降到十分之一，从 \(F/100\) 变成 \(F/1{,}000\)
   - [ ] 降到百分之一，因为 blob 费用是平方增长的
   > 固定部分被 \(N\) 笔平分。这就是摊销，也是批次满满的繁忙 Rollup 每笔比冷清 Rollup 更便宜的原因。
6. 为什么 2024 年 3 月之后 Rollup 的手续费大幅下降？
   - [ ] 排序器不再收取利润
   - [x] Dencun 引入了 blob——一个独立而且便宜得多的数据市场，Rollup 不再按 calldata 的价格付费
   - [ ] 以太坊把出块时间翻了一倍
   - [ ] Rollup 不再把数据发到以太坊
   > Dencun 之前，116 字节的 calldata 要按 L1 Gas 价格付 1,832 Gas。blob 在自己的市场里定价；使用量远低于目标时，blob 费用停在底价，每个 128 KiB 约 0.0014 美元。

## @further
- [Vitalik Buterin：Rollup 不完全指南（2021）](https://vitalik.eth.limo/general/2021/01/05/rollup.html) —— 讲清 Rollup 为什么能扩容、继承了什么的经典入门。
- [EIP-4844：分片 blob 交易](https://eips.ethereum.org/EIPS/eip-4844) —— blob 的格式及其独立的费用市场。
- [L2BEAT：Base](https://l2beat.com/scaling/projects/base) —— Base 的证明系统、强制包含延迟、升级密钥和阶段，持续更新。
- [Base：Base 上的多重证明](https://blog.base.dev/multiproofs-on-base) —— TEE 证明与零知识证明如何配合，让状态根更快最终确定。
- [ethereum.org：扩容](https://ethereum.org/developers/docs/scaling/) —— Rollup、validium 与侧链的概览。
- [growthepie](https://www.growthepie.com) —— 各 L2 的手续费、L1 成本与活跃度，每日更新。

## @next
乐观 Rollup 让一个状态根先成立，除非有人证明它错了。可一个批次可能包含几十亿步计算。以太坊怎样在不重新执行全部计算的前提下了结一场争议？[[optimistic-rollups]] 带你玩一局二分博弈。
