---
id: ethereum-roadmap
prereqs: ethereum-consensus, nodes-clients, tx-lifecycle, account-abstraction, data-availability, l2-landscape
demo: ethereum-roadmap
---

# 以太坊路线图：从合并到精简以太坊

## @hook
以太坊是一边运行一边重建的。2024 年 3 月以来，三次硬分叉和两次只改 blob 参数的分叉改变了数据、账户和手续费的运作方式；第四次硬分叉 Glamsterdam 正在测试网上跑；长期计划一直延伸到 2029 年 12 月的抗量子以太坊。这一课把路线图当地图读：哪些已经上线，哪些在测试，哪些还只是研究——以及，谁说了算。

## @bridge
这一课为以太坊这一层收尾。[[tx-lifecycle]] 讲了拼装区块的构建者和中继，[[data-availability]] 讲了 blob 和 PeerDAS，[[l2-landscape]] 讲了每条 L2 怎样依靠 L1 做结算、提供数据。现在把目光转回 L1 本身：它往哪里去，没有主人的它又是怎么改变的。这一课落在第 ① 个观念：状态——这台共享机器能做什么、有多快；同时落在第 ② 个观念：验证——机器变大之后，检查它依然要便宜。

## @intuition
把以太坊想成一座城市：几百万人住在里面，它却在一个街区一个街区地重建。谁也没法把城市关掉装修；每一处改动都要提前几年规划，在城市的复制品上测试，然后由成千上万个独立的运营者在约定的时刻一起打开开关。这些开关时刻就是**硬分叉**（网络升级），每一次都有名字。

<figure>
<svg viewBox="0 0 680 196" role="img" aria-label="以太坊升级时间线：从 London 到抗量子计划">
<line x1="30" y1="100" x2="665" y2="100" class="fx-axis"/>
<line x1="418" y1="36" x2="418" y2="164" class="fx-line-muted fx-dash"/>
<text x="418" y="28" text-anchor="middle" class="fx-t-sm">今天 · 2026-09-27</text>
<circle cx="60" cy="100" r="7" class="fx-fill-green"/><circle cx="125" cy="100" r="7" class="fx-fill-green"/><circle cx="190" cy="100" r="7" class="fx-fill-green"/><circle cx="255" cy="100" r="7" class="fx-fill-green"/><circle cx="320" cy="100" r="7" class="fx-fill-green"/><circle cx="385" cy="100" r="7" class="fx-fill-green"/>
<circle cx="450" cy="100" r="7" class="fx-fill-orange"/><circle cx="515" cy="100" r="7" class="fx-fill-orange"/><circle cx="580" cy="100" r="7" class="fx-fill-muted"/><circle cx="645" cy="100" r="7" class="fx-fill-muted"/>
<text x="60" y="64" text-anchor="middle" class="fx-t-b">2021 · London</text><text x="60" y="80" text-anchor="middle" class="fx-t-sm">EIP-1559 燃烧</text>
<text x="125" y="128" text-anchor="middle" class="fx-t-b">2022 · 合并</text><text x="125" y="144" text-anchor="middle" class="fx-t-sm">权益证明</text>
<text x="190" y="64" text-anchor="middle" class="fx-t-b">2024 · Dencun</text><text x="190" y="80" text-anchor="middle" class="fx-t-sm">blob（EIP-4844）</text>
<text x="255" y="128" text-anchor="middle" class="fx-t-b">2025 · Pectra</text><text x="255" y="144" text-anchor="middle" class="fx-t-sm">7702、MaxEB、blob 6/9</text>
<text x="320" y="64" text-anchor="middle" class="fx-t-b">2025 · Fusaka</text><text x="320" y="80" text-anchor="middle" class="fx-t-sm">PeerDAS、blob 地板价</text>
<text x="406" y="128" text-anchor="end" class="fx-t-b">BPO1 · BPO2</text><text x="406" y="144" text-anchor="end" class="fx-t-sm">blob → 14/21</text>
<text x="428" y="64" class="fx-t-hl">Glamsterdam</text><text x="428" y="80" class="fx-t-sm">10 月 6 日 Sepolia</text>
<text x="515" y="128" text-anchor="middle" class="fx-t-hl">目标 2026 Q4</text><text x="515" y="144" text-anchor="middle" class="fx-t-sm">主网，尚无日期</text>
<text x="580" y="64" text-anchor="middle" class="fx-t-b">Hegotá · 2027</text><text x="580" y="80" text-anchor="middle" class="fx-t-sm">FOCIL、帧交易</text>
<text x="664" y="128" text-anchor="end" class="fx-t-b">I*–L* → 2029</text><text x="664" y="144" text-anchor="end" class="fx-t-sm">抗量子</text>
<circle cx="40" cy="182" r="5" class="fx-fill-green"/><text x="50" y="186" class="fx-t-sm">主网已上线</text>
<circle cx="170" cy="182" r="5" class="fx-fill-orange"/><text x="180" y="186" class="fx-t-sm">公开测试中</text>
<circle cx="300" cy="182" r="5" class="fx-fill-muted"/><text x="310" y="186" class="fx-t-sm">规划中（I*–L* 是 Strawmap 里的占位名）</text>
</svg>
<figcaption>图 1 · 升级时间线（不按比例）。虚线左边的都已上线；Glamsterdam 于 2026 年 10 月 6 日在 Sepolia 测试网分叉，主网目标是 2026 年第四季度，没有具体日期；Hegotá 标注为 2027 年；I*–L* 这几次分叉是一份连以太坊基金会自己都称为“非官方”的计划里的占位名。</figcaption>
</figure>

要看懂这些升级是干什么的，最好先知道维塔利克·布特林（Vitalik Buterin）给这些工作贴的六个标签，他最近一次完整阐述是在 2024 年 10 月的“可能的未来”（Possible futures）系列里：

- **合并**（Merge）——权益证明，以及最终做到几秒内的最终性；
- **激增**（Surge）——扩容：Rollup、数据可用性，以及更大的 L1；
- **灾祸**（Scourge）——别让 MEV 和少数几家区块构建者决定什么能上链；
- **边缘**（Verge）——让验证链的成本低到一部手机就能做；
- **清除**（Purge）——别让历史和状态无限增长；
- **挥霍**（Splurge）——其他一切：EVM、账户、手续费市场。

“激增”最容易量化。以太坊的容量，就是一个区块装得下的量除以出块间隔：

$$
\text{容量} = \frac{G}{t_{\text{插槽}}}, \qquad \text{blob 吞吐量} = \frac{B_{\text{目标}} \times 128\ \text{KiB}}{t_{\text{插槽}}}
$$

其中 \(G\) 是每个区块的 Gas 上限，\(t_{\text{插槽}}\) 是插槽长度（12 秒），\(B_{\text{目标}}\) 是每个区块的 blob 目标数。

> [!EXAMPLE] 2026 年 9 月的以太坊有多大？
> 执行层：\(60{,}000{,}000 / 12 = 5{,}000{,}000\) Gas/秒，折合 \(5{,}000{,}000 / 21{,}000 \approx 238\) 笔普通 ETH 转账/秒。数据：\(14 \times 128\ \text{KiB} / 12 \approx 149\ \text{KiB/秒}\)——按 Base 平均每笔约 146 字节算，够装大约每秒 1,000 笔 L2 交易。Glamsterdam 之后的目标下限 2 亿 Gas 会带来 \(200\text{M}/12 \approx 16.7\text{M}\) Gas/秒（约每秒 794 笔转账）；Strawmap 里“每秒十亿 Gas”（gigagas）的北极星目标，即每秒 \(10^{9}\) Gas，是今天的 200 倍。

拖动参数——Gas 上限、插槽长度、blob 目标——比较不同的年代：

::demo[ethereum-roadmap-capacity]

> [!THINK] 2025 年 11 月，Gas 上限从 4,500 万涨到 6,000 万，没有任何硬分叉。每个区块最多只能把上限调动 1/1024。如果所有验证者同时投“调高”，要多久才能涨上去？
> 先猜，再点开答案。
> ---
> 大约一小时。上限每块最多乘以 \(1 + \tfrac{1}{1024}\)，所以需要 \(\ln(60/45) / \ln(1 + \tfrac{1}{1024}) \approx 295\) 个区块，每块 12 秒，约 59 分钟。实际上花了大约一周（11 月 20 日 4,548 万，11 月 28 日 5,988 万），因为成千上万的验证者是一个一个改设置的。协议允许快速变化；节奏由社会层决定。

这一课拆成六块：

- ① 六条路线，各自走到了哪里
- ② 已经上线的：Dencun、Pectra、Fusaka 与 BPO 分叉
- ③ Glamsterdam：ePBS、访问列表与重新定价（测试中）
- ④ Hegotá 及以后：FOCIL、帧交易、Strawmap
- ⑤ 精简以太坊、zkEVM 证明与抗量子的最后期限
- ⑥ 升级怎样决定（以及谁说了算）

## @mechanics

### ① 六条路线，各自走到了哪里

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="路线图六条路线：已上线、下一步与研究中的条目">
<text x="215" y="24" text-anchor="middle" class="fx-t-ok">已上线</text>
<text x="405" y="24" text-anchor="middle" class="fx-t-hl">测试中 / 已排期</text>
<text x="590" y="24" text-anchor="middle" class="fx-t-sm">草案 / 研究</text>
<text x="20" y="58" class="fx-t-b">合并</text>
<rect x="125" y="36" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="58" text-anchor="middle" class="fx-t-sm">权益证明（2022）· MaxEB 2,048</text>
<rect x="315" y="36" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="58" text-anchor="middle" class="fx-t-sm">Quick Slots（候选）</text>
<rect x="505" y="36" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="58" text-anchor="middle" class="fx-t-sm">快速最终性（I*）</text>
<text x="20" y="100" class="fx-t-b">激增</text>
<rect x="125" y="78" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="100" text-anchor="middle" class="fx-t-sm">blob · PeerDAS · 14/21</text>
<rect x="315" y="78" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="100" text-anchor="middle" class="fx-t-sm">访问列表 · 重新定价</text>
<rect x="505" y="78" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="100" text-anchor="middle" class="fx-t-sm">zkEVM 证明 · 原生 Rollup</text>
<text x="20" y="142" class="fx-t-b">灾祸</text>
<rect x="125" y="120" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="142" text-anchor="middle" class="fx-t-sm">提议者预告（7917）</text>
<rect x="315" y="120" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="142" text-anchor="middle" class="fx-t-sm">ePBS · FOCIL（Hegotá）</text>
<rect x="505" y="120" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="142" text-anchor="middle" class="fx-t-sm">加密内存池</text>
<text x="20" y="184" class="fx-t-b">边缘</text>
<rect x="125" y="162" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="184" text-anchor="middle" class="fx-t-sm">轻客户端同步委员会</text>
<rect x="315" y="162" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="184" text-anchor="middle" class="fx-t-sm">可选执行证明（候选）</text>
<rect x="505" y="162" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="184" text-anchor="middle" class="fx-t-sm">二叉树 · 无状态</text>
<text x="20" y="226" class="fx-t-b">清除</text>
<rect x="125" y="204" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="226" text-anchor="middle" class="fx-t-sm">合并前历史过期</text>
<rect x="315" y="204" width="180" height="36" rx="6" class="fx-box2"/><text x="405" y="226" text-anchor="middle" class="fx-t-sm">滚动历史过期</text>
<rect x="505" y="204" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="226" text-anchor="middle" class="fx-t-sm">状态过期</text>
<text x="20" y="268" class="fx-t-b">挥霍</text>
<rect x="125" y="246" width="180" height="36" rx="6" class="fx-ok"/><text x="215" y="268" text-anchor="middle" class="fx-t-sm">1559 · 7702 · P-256</text>
<rect x="315" y="246" width="180" height="36" rx="6" class="fx-hl"/><text x="405" y="268" text-anchor="middle" class="fx-t-sm">64 KiB 合约 · 帧交易（8141）</text>
<rect x="505" y="246" width="165" height="36" rx="6" class="fx-box"/><text x="587" y="268" text-anchor="middle" class="fx-t-sm">抗量子（2029）</text>
</svg>
<figcaption>图 2 · 2026 年 9 月的六条路线。绿色是主网已上线，蓝色是在 Glamsterdam 中测试或已排入 Hegotá，灰色是候选或草案，白色是研究。“激增”和“灾祸”在途的东西最多；“边缘”和“清除”大多还在研究。</figcaption>
</figure>

关于标签，有两点要说明。第一，ethereum.org 现在按升级名称（Pectra、Fusaka、2026 年第四季度的 Glamsterdam、2027 年的 Hegotá）而不是六条路线的名字来介绍路线图。第二，以太坊基金会的协议团队把研究组织成五条**主线**——快速最终性、抗量子、隐私、状态、zkEVM；它的架构团队则发布一份 **Strawmap**，列出五个“北极星”：快速的 L1（几秒内打包并最终确定）、每秒十亿 Gas 的 L1（约每秒 1 万笔交易）、太（tera）Gas 级的 L2（所有 Rollup 合计约每秒 1,000 万笔）、抗量子的 L1 和隐私的 L1。Strawmap 自称不是官方路线图。以太坊没有公司计划意义上的官方路线图；有的是规范、会议和正在运行的代码。

### ② 已经上线的：Dencun、Pectra、Fusaka 与 BPO 分叉

| 升级（主网） | 主要变化 |
|---|---|
| Dencun——2024 年 3 月 13 日 | EIP-4844 blob（目标/上限 3/6）、瞬时存储（1153）、限制 SELFDESTRUCT（6780） |
| Pectra——2025 年 5 月 7 日 | EIP-7702 智能 EOA、单个验证者有效余额上限 2,048 ETH（7251）、由提款地址触发退出（7002）、blob 6/9（7691）、calldata 成本下限（7623）、BLS12-381 预编译（2537） |
| Fusaka——2025 年 12 月 3 日 | PeerDAS（7594）、blob 地板价（7918）、BPO 机制（7892）、单笔交易 Gas 上限 \(2^{24}\)（7825）、P-256 预编译（7951）、CLZ 操作码（7939）、默认 Gas 上限 6,000 万（7935） |
| BPO1——2025 年 12 月 9 日 | blob 目标/上限 10/15 |
| BPO2——2026 年 1 月 7 日 | blob 目标/上限 14/21（尚未排期 BPO3） |

有几项重要变化根本不需要分叉。Gas 上限由验证者投票决定：每个区块最多把上限调动父区块上限的 1/1024，

$$
G_{n+1} \le G_n \left(1 + \frac{1}{1024}\right), \qquad k_{\min} = \left\lceil \frac{\ln(G_{\text{新}} / G_{\text{旧}})}{\ln(1 + 1/1024)} \right\rceil
$$

其中 \(G_n\) 是第 \(n\) 个区块的上限，\(k_{\min}\) 是从 \(G_{\text{旧}}\) 涨到 \(G_{\text{新}}\) 最少需要的区块数。验证者把它从 3,000 万调到约 3,600 万（2025 年 2 月）、4,500 万（2025 年 7 月），再到 6,000 万（2025 年 11 月下旬）——从 4,500 万到 6,000 万，\(k_{\min} \approx 295\) 个区块，约一小时，实际却花了一周。另外，自 2025 年 7 月 8 日起，客户端可以丢掉合并前的历史数据，省下 300–500 GB，一个节点装得进 2 TB 的硬盘。

也有一项大改动没能上线：**EVM 对象格式（EOF）**被拒绝纳入 Fusaka，Solidity 0.8.36 在 2026 年 7 月删掉了它的实验性后端。路线图上的条目是会死的。

> [!WARN] 升级就算成功了也有风险
> Fusaka 上线的第二天，2025 年 12 月 4 日，Prysm 共识客户端的一个 bug 让节点重放旧状态。参与率跌到约 75%，42 个纪元里错过了 248 个区块，损失约 382 ETH 的投票（attestation）奖励。最终性没有丢，因为出问题的客户端只占远不到三分之一的验证者，参与率仍在三分之二以上。这就是为什么客户端多样性（见 [[nodes-clients]]）被当作一项安全特性——也是为什么 2026 年估计约 52% 的 Lighthouse 共识客户端份额让人担心。

### ③ Glamsterdam：ePBS、访问列表与重新定价（测试中）

Glamsterdam（共识层叫 Gloas，执行层叫 Amsterdam）**尚未上线**。它的公开测试网 Platåberget 于 2026 年 8 月 20 日激活；Sepolia 在 2026 年 10 月 6 日分叉（据报道这个日期是在 9 月 17 日的共识层会议上定下的）；Hoodi 提议在 10 月 27 日；主网目标是 2026 年第四季度，没有日期。2 月时它还“以 2026 年上半年为目标”；到 4 月，以太坊基金会写道 ePBS 比预想的棘手。它排入的 18 个 EIP 里有两个主打项和一次大规模重新定价。

**ePBS（EIP-7732，协议内的提议者-构建者分离）。** 今天约 91% 的区块来自 MEV-Boost——一个协议之外的市场，构建者和提议者之间的出价和载荷要靠中继来传，而中继必须被信任（见 [[tx-lifecycle]]、[[mev]]）。ePBS 把它搬进协议：构建者成为质押的协议角色（最少 1 ETH，提款前缀 `0x03`），提议者的信标区块里放的是构建者签名的出价而不是载荷，再由 512 名验证者组成的**载荷及时性委员会**（Payload Timeliness Committee，PTC）投票判断构建者是否按时公布了载荷。

<figure>
<svg viewBox="0 0 680 172" role="img" aria-label="今天与 ePBS 之下的插槽时间安排">
<text x="20" y="46" class="fx-t-b">今天</text>
<rect x="84" y="32" width="576" height="20" rx="4" class="fx-box2"/>
<line x1="84" y1="26" x2="84" y2="58" class="fx-line-thick"/><text x="88" y="72" class="fx-t-sm">0 秒：区块（头 + 载荷）</text>
<line x1="276" y1="26" x2="276" y2="58" class="fx-line-thick"/><text x="280" y="72" class="fx-t-sm">4 秒：投票截止（插槽的 1/3）</text>
<text x="20" y="116" class="fx-t-b">ePBS</text>
<rect x="84" y="102" width="576" height="20" rx="4" class="fx-area-hl"/>
<line x1="84" y1="96" x2="84" y2="128" class="fx-line-hl"/><text x="88" y="142" class="fx-t-sm">0 秒：区块 + 签名出价</text>
<line x1="228" y1="96" x2="228" y2="128" class="fx-line-hl"/><text x="232" y="158" class="fx-t-sm">3 秒：投票（25%）</text>
<line x1="372" y1="96" x2="372" y2="128" class="fx-line-hl"/><text x="376" y="142" class="fx-t-sm">6 秒：公布载荷（50%）</text>
<line x1="516" y1="96" x2="516" y2="128" class="fx-line-hl"/><text x="520" y="158" class="fx-t-sm">9 秒：PTC 投票（75%）</text>
<text x="660" y="20" text-anchor="end" class="fx-t-sm">一个 12 秒的插槽</text>
</svg>
<figcaption>图 3 · 今天与 ePBS 之下的一个插槽（取自 Gloas 配置）。把“谁提议”和“谁交付载荷”分开，载荷就有长得多的时间在网络里传播——ethereum.org 说这个窗口从约 2 秒变成约 9 秒——更大的区块因此才能安全地传开。</figcaption>
</figure>

**区块级访问列表（EIP-7928）。** 每个区块都要列出它碰过的每个账户和存储插槽，以及执行后的值。客户端于是可以并行读盘、并行验证、并行计算状态根，而不必一笔一笔地摸索依赖关系——这为 2 亿 Gas 的上限下限铺路，核心开发者在 2026 年 5 月把它定为 Glamsterdam 之后可信的目标。

**重新定价。** Gas 价格是多年前定的，早已对不上各种操作让节点付出的真实成本。最大的改动是把**状态增长**单独计价：

$$
\begin{aligned}
g_{\text{新插槽}} &= 64\ \text{字节} \times 1{,}530 = 97{,}920\ \text{state gas} \\
g_{\text{新账户}} &= 120\ \text{字节} \times 1{,}530 = 183{,}600\ \text{state gas}
\end{aligned}
$$

其中 1,530 是 EIP-8037 规定的每字节状态成本，64 字节是新建一个存储插槽计入的大小，120 字节是新建一个账户计入的大小。今天新写一个存储插槽要 20,000 Gas，所以它的状态成本约涨到 4.9 倍。同时，EIP-8038 把冷账户访问从 2,600 调到 3,000 Gas、存储写入从 2,800 调到 10,000；EIP-2780 让转给已存在账户的普通 ETH 转账保持 21,000；EIP-7954 把合约大小上限从 24 KiB 提到 64 KiB；EIP-7976 把 calldata 下限提到每字节 64 Gas；EIP-7708 让每笔 ETH 转账都发出一个 `Transfer` 日志。以太坊基金会警告：依赖写死 Gas 的合约——`transfer`/`send` 的 2,300 stipend、调用里固定的 Gas、按 `gasleft()` 分支的代码——可能会坏。

> [!REMI] Glamsterdam 对 Harbor 意味着什么
> 雷米的合约将部署在 Base 上而不是 L1，而 Base 按自己的节奏跟进 L1 的 EVM 变化：它在 2026 年 5 月的 Azul 升级里才对齐 Fusaka 的规则，比 L1 晚了将近六个月。不过，雷米还是为接下来的构建层记了三条笔记。永远不要写死 Gas：不用带 2,300 stipend 的 `transfer()`，调用里不填固定 Gas。预期新写存储——比如一个玩家第一次拥有 HBR 余额——在重新定价落地的地方会变贵，这又多了一个关心 [[gas-optimization]] 的理由。如果 Harbor 的合约超过 24 KiB，64 KiB 快来了，但今天把代码拆开仍然是最通用的选择。

### ④ Hegotá 及以后：FOCIL、帧交易、Strawmap

下一次分叉 **Hegotá**（Heze + Bogotá）正在确定范围。它已排期的两个主打项，以太坊基金会说必须一起上线：

- **FOCIL（EIP-7805，草案）**——分叉选择强制执行的包含列表。每个插槽有 16 名验证者公布自己看到的待打包交易列表；下一个区块必须包含它们（只要还有空间），负责投票（attestation）的验证者会拒绝无视列表的区块。
- **帧交易（EIP-8141，草案）**——原生账户抽象（见 [[account-abstraction]]），新交易类型 `0x06`，把验证、付费、执行拆成几“帧”。它也是以太坊计划中告别 ECDSA 的出口：账户可以不换地址就切换到抗量子签名。

FOCIL 对付的是 [[tx-lifecycle]] 里讲过的审查问题。今天，一笔被构建者拒绝的交易只能等某个不审查的构建者出块。有了 FOCIL，16 名列表成员里*任何一个*把它列进去，它也能上链：

$$
\Pr[\text{连续 } k \text{ 个插槽被挡}] = \big(c_b\, c_v^{\,m}\big)^{k} \quad \text{而不是} \quad c_b^{\,k}
$$

其中 \(c_b\) 是由审查型构建者打包的区块比例，\(c_v\) 是愿意审查的验证者比例，\(m = 16\) 是委员会人数，\(k\) 是等待的插槽数（简化模型：插槽相互独立，委员会随机抽取，诚实的投票验证者执行列表）。

> [!EXAMPLE] 有没有 FOCIL 时的审查
> 设 90% 的区块由审查型构建者打包（\(c_b = 0.9\)），30% 的验证者愿意审查（\(c_v = 0.3\)）。今天，一笔被针对的交易 5 个插槽后仍被挡在外的概率是 \(0.9^{5} \approx 59\%\)，平均要等 \(1/(1 - 0.9) = 10\) 个插槽，即两分钟。有了 FOCIL，每个插槽被挡的概率是 \(0.9 \times 0.3^{16} \approx 3.9 \times 10^{-9}\)：它几乎必然出现在下一个区块里。

::demo[ethereum-roadmap-focil]

Hegotá 还有别的候选在讨论（键控 nonce、把插槽长度变成运行时配置以便从 12 秒逐步缩短的“Quick Slots”、ML-DSA 预编译）。2026 年 9 月，以太坊基金会发布了一份给 62 个 EIP 打分的分级表——FOCIL 排第一，退役 BLS 提款凭证（EIP-8365）被列为它希望放进 Hegotá 的唯一一项抗量子改动——但那只是意见，不是决定。客户端团队最早能在 2026 年第四季度末开始实现 Hegotá；ethereum.org 把它标注为 2027 年。

Hegotá 之后，Strawmap 用占位名勾勒了到 2029 年大约每六个月一次的分叉：**I\***（把最终性与出块解耦、实现快速最终性；抗量子公钥登记；开始状态树迁移）、**J\***（最小可行的抗量子以太坊）、**K\***（强制执行证明）、**L\***（全面抗量子就绪）。把它们当作意向，而不是日期。

### ⑤ 精简以太坊、zkEVM 证明与抗量子的最后期限

三个长期押注把后面几次分叉串在一起。

**精简以太坊**（lean Ethereum，2025 年 7 月公布）是一次建立在哈希密码学上的重新设计，分三块：*精简共识*——“信标链 2.0”，原名 beam chain，目标是几秒内的最终性；*精简数据*——抗量子的 blob，用基于哈希的承诺取代 KZG；*精简执行*——一台对 SNARK 友好的虚拟机，可能是 RISC-V。它的共识原型跑在专门的抗量子开发网上，用基于哈希的签名；据它的公开进度表，还在试验 4 秒插槽。这些都还没有进入 Sepolia 这样的测试网。

**zkEVM 证明。** 不再让每个验证者重新执行每个区块，而是让他们检查一份简洁证明：区块确实被正确执行了。以太坊基金会的计划是让证明从可选，到预期，再到强制（暂定在 K\*）。速度已经不是障碍：2025 年 12 月，基金会报告证明延迟从 16 分钟降到 16 秒，成本降了 45 倍，在目标硬件上 99% 的区块能在 10 秒内证明完。悬而未决的是安全性——2026 年 5 月前达到 100 位可证明安全，2026 年底前达到 128 位、证明不超过 300 KiB——而 2026 年 9 月的 Ethproofs 显示，证明者们仍处在这场“安全冲刺”里。[[zkvms]] 会讲这样的证明是怎么造出来的。

**无状态。** Verkle 树已经不是计划了；统一的**二叉状态树**（EIP-7864，草案）才是，因为它更简单、更适合做证明。以太坊基金会的一个团队发现约 80% 的以太坊状态超过一年没人碰过（2025 年 12 月），这让状态过期很有吸引力——在政治上也很敏感。

**抗量子。** 一台运行 Shor 算法的大型量子计算机会攻破 ECDSA（账户）、BLS（验证者签名）和 KZG（blob）。2026 年 9 月，以太坊基金会协议团队定下目标：到 **2029 年 12 月**，L1 的执行、共识、数据三层全部抗量子；它有意从严，把“量子日”（Q-day）假设在最早 2030 年，并承诺在 2027 年 1 月复盘。帧交易是执行层的迁移路径；基于哈希的签名与聚合是共识层的路径。更大的问题——已暴露的公钥、签名体积、时间表——在 [[open-problems]] 里讨论。

### ⑥ 升级怎样决定（以及谁说了算）

以太坊没有主人，所以一次升级需要一连串的同意：

1. **一份 EIP。** 任何人都能写以太坊改进提案（EIP），它依次经过草案（Draft）、审查（Review）、最后征求意见（Last Call）和定稿（Final）。
2. **All Core Devs（核心开发者会议）。** 客户端团队、研究者和任何愿意参加的人在公开会议上讨论升级——ACDE 管执行层，ACDC 管共识层。一个 EIP 对某次分叉的状态可以是*提议*、*考虑纳入*（CFI）、*已排期*（SFI）或*拒绝*（DFI）；每次分叉有一两个**主打项**（Glamsterdam 是 ePBS 和访问列表；Hegotá 是 FOCIL 和帧交易）。决定靠的是粗略共识，不是投票。
3. **每个客户端都要实现。** 执行层客户端（Besu、Erigon、Geth、Nethermind、Reth、Nimbus-EL、ethrex）和共识层客户端（Grandine、Lighthouse、Lodestar、Nimbus、Prysm、Teku）都要发布实现，再依次在开发网和公开测试网——Platåberget、Sepolia、Hoodi——上跑通，之后才定主网日期。
4. **节点运营者自己选择运行它。** 验证者和节点运营者要在分叉前升级软件。谁也不能强迫他们；如果大多数运营者拒绝，链就会分裂。

没有代币投票。以太坊基金会资助研究、协助协调，说话分量不轻，但它推不出客户端团队不愿实现、运营者不愿运行的升级。基金会自己在 2025–26 年也变化很大：2025 年 3 月换上新的联合执行董事；托马斯·斯坦恰克（Tomasz Stańczak）在 2026 年 2 月卸任，巴斯蒂安·奥厄（Bastian Aue）被任命为临时联合执行董事，与王筱维（Hsiao-Wei Wang）共事；长期负责协调会议的蒂姆·贝科（Tim Beiko）在 2026 年 5 月宣布离开；2026 年 6 月的一次重组裁掉了约 20% 的员工（54 人）。

> [!FACT] 以太坊路线图（截至 2026 年 9 月 27 日）
> - **已上线：** Fusaka 和 BPO2 之前的一切——PeerDAS、blob 14/21、6,000 万 Gas 上限、EIP-7702、P-256 预编译。
> - **测试中：** Glamsterdam（ePBS、区块级访问列表、重新定价、64 KiB 合约）——8 月起在 Platåberget 上运行，10 月 6 日 Sepolia 分叉，主网目标 2026 年第四季度，没有日期。
> - **已排期的下一步：** Hegotá——主打 FOCIL 和帧交易，两者都还是草案 EIP；2026 年第四季度末开始实现，标注为 2027 年。
> - **研究与目标：** 快速最终性（I\*）、强制 zkEVM 证明（K\*）、二叉状态树、精简以太坊，以及目标 2029 年 12 月的抗量子就绪。
> - **已放弃：** EOF；Verkle 树。

对这套流程的批评和辩护都值得一听。批评者指出日期一再推迟（Glamsterdam 从 2026 年上半年推到第四季度）、少数研究者和一家基金会影响力过大、有些功能竞争链早几年就上线了。辩护者回答：六个独立的共识客户端和七个执行客户端要在每一个字节上达成一致；一次失误可能冻住几千亿美元；而且自 2024 年 3 月以来，这套流程已经交付了五次升级，主网没有出现广泛报道的最终性丢失。慢，是没有主人的代价。

## @analogy
以太坊的路线图，就像一座城市在照常运转的同时翻修基础设施。“激增”是拓宽道路，再修一条专供快递公司（Rollup）使用的货运车道（blob）。“灾祸”是重新设计收费站，不让少数几家运输公司（区块构建者）决定哪些车能上高速——FOCIL 加了一条规矩：随机挑出的十六位邻居里，任何一位都可以把等着的车放行。“边缘”是给每户居民发一个便宜的仪表，不用自己去每根水管取样就能确认水是干净的。“清除”是把档案从市政厅搬走，免得楼被陈年文件压垮。“挥霍”修补其余的一切，从门锁（账户）到停车计费表（手续费）。精简以太坊则是一项长期计划：赶在有人造出万能钥匙（量子计算机）之前，把全城的锁都换掉。

这座城市的议会很特别：没有市长，也不投票。几家独立公司的工程师（客户端团队）公开开会，争论到大致同意为止，再各自分别实现同一个改动，在复制出来的城市（开发网和测试网）上测试，然后挑一个夜晚一起切换。每位楼主（节点运营者）自己决定装不装新设备；如果大多数人拒绝，城市就会一分为二。

类比失效的地方：一座城市可以把一条路封一周，以太坊却连一分钟都不能停——每次升级都在一个确切的插槽切换，而区块照出不误。而且城市的规划由城市发布；以太坊的“路线图”却是一堆没有任何单一机构拥有的提案、会议和代码，所以它的日期总在变，它的文件也总在说“非官方”。

## @misconceptions
- **“以太坊的路线图由以太坊基金会决定。”** —— 基金会资助研究、协助协调，但升级需要 All Core Devs 会议上的粗略共识、每个客户端的实现，以及愿意运行它的节点运营者。没有代币投票，也没有主人。
- **“ePBS 和 FOCIL 会一起在 Glamsterdam 上线。”** —— ePBS 是 Glamsterdam 的主打项（测试中，未上线）；FOCIL 被移出了 Glamsterdam，是之后 Hegotá 分叉的主打项。
- **“Gas 上限只能靠硬分叉改。”** —— 验证者每个区块最多把它调高或调低 1/1024。2025 年它从 3,000 万涨到 6,000 万，上限本身没有靠任何分叉。
- **“Verkle 树是下一个大升级。”** —— 已被二叉状态树提案（EIP-7864）取代，任何迁移最早从 I\* 开始。
- **“Glamsterdam 已经上线了。”** —— 截至 2026 年 9 月 27 日，它在 Platåberget 测试网上运行，10 月 6 日才在 Sepolia 分叉；主网目标是 2026 年第四季度，没有日期。
- **“抗量子是 2040 年代的问题。”** —— 以太坊基金会协议团队的目标是 2029 年 12 月前让执行、共识、数据三层全部抗量子，并有意按最早 2030 年出现量子威胁来做计划。

## @takeaways
- 路线图有六条路线——合并、激增、灾祸、边缘、清除、挥霍——通过有名字的硬分叉交付，大约每年一到两次。
- 2024 年以来已上线：blob（Dencun），EIP-7702 与 MaxEB（Pectra），PeerDAS 与 blob 地板价（Fusaka），blob 目标先到 10 再到 14（BPO1、BPO2）；Gas 上限靠验证者投票涨到 6,000 万。
- Glamsterdam（ePBS、区块级访问列表、Gas 重新定价、64 KiB 合约）正在测试，主网目标 2026 年第四季度；随后是 Hegotá（FOCIL、帧交易），标注为 2027 年。
- 容量 = Gas 上限 ÷ 插槽长度（今天每秒 500 万 Gas），blob 吞吐量 = blob 目标 × 128 KiB ÷ 插槽长度（约 149 KiB/秒）；明确的目标是下一步 2 亿的下限，更远是每秒十亿 Gas 的 L1。
- 升级先靠客户端团队和研究者的粗略共识，再靠节点运营者自愿运行新软件；长期押注是 zkEVM 证明、无状态、精简以太坊，以及 2029 年 12 月前的抗量子就绪。

## @quiz
1. 截至 2026 年 9 月 27 日，下面哪一项已经在以太坊主网上线？
   - [ ] 协议内的提议者-构建者分离（ePBS）
   - [x] PeerDAS 数据可用性抽样
   - [ ] FOCIL 包含列表
   - [ ] EVM 对象格式（EOF）
   > PeerDAS 随 Fusaka（2025 年 12 月 3 日）上线。ePBS 在 Glamsterdam 中测试，FOCIL 排在 Hegotá，EOF 被拒绝了。
2. 2025 年 11 月，以太坊的 Gas 上限是怎样涨到 6,000 万的？
   - [ ] 通过 Fusaka 硬分叉直接规定
   - [ ] 由 ETH 持有者链上投票决定
   - [x] 由验证者投票，每个区块最多调高 1/1024，一步步涨上去
   - [ ] 由以太坊基金会改了一个服务器设置
   > 出块者逐步调整上限；从 4,500 万到 6,000 万至少需要约 295 个区块。Fusaka 的 EIP-7935 只改了客户端的默认设置。
3. blob 目标从每块 3 个（2024 年）涨到 14 个（2026 年），每个 blob 128 KiB，插槽 12 秒。现在按目标算的数据吞吐量是多少？扩大了多少？
   - [ ] 约 32 KiB/秒，没变
   - [ ] 约 1.1 MiB/秒，扩大了 35 倍
   - [ ] 约 149 KiB/秒，扩大了 14 倍
   - [x] 约 149 KiB/秒，扩大了约 4.7 倍
   > \(14 \times 128 / 12 \approx 149\) KiB/秒，对比 \(3 \times 128 / 12 = 32\) KiB/秒，比值 \(14/3 \approx 4.7\)。
4. 即使 90% 的区块来自审查型构建者，FOCIL 为什么能让审查难得多？
   - [ ] 因为它在交易被打包前一直加密
   - [ ] 因为它把构建者从协议里移除了
   - [ ] 因为它会罚没任何拖延交易的构建者
   - [x] 因为 16 名包含列表成员里任何一个列入这笔交易，它就能上链，而投票的验证者会拒绝无视列表的区块
   > 16 名成员全部审查的概率是 \(c_v^{16}\)——除非几乎所有验证者都审查，否则小得可以忽略。加密是另一个提案（EIP-8105）；FOCIL 保留了构建者。
5. 雷米的合约用 Solidity 的 `transfer()` 发送 ETH，它只转发固定的 2,300 Gas。为什么在 Glamsterdam 到来之际这样做有风险？
   - [x] 重新定价会改变各种操作的成本，依赖写死 Gas 数额的代码可能开始失败
   - [ ] Glamsterdam 会把 `transfer()` 函数从 Solidity 里删掉
   - [ ] Glamsterdam 之后 ETH 转账要花 183,600 Gas
   - [ ] 超过 24 KiB 的合约会被删除
   > 以太坊基金会专门警告了 2,300 stipend、调用里固定的 Gas 和按 `gasleft()` 分支的代码。转给已存在账户的普通 ETH 转账仍是 21,000；183,600 只在转账新建账户时才加上。
6. 一次硬分叉在以太坊主网激活之前，需要谁同意？
   - [ ] 链上投票中过半数的 ETH 持有者
   - [ ] 只需以太坊基金会董事会
   - [x] 客户端团队和研究者在 All Core Devs 会议上达成粗略共识，然后节点运营者选择运行新客户端
   - [ ] 只需质押最多的那些验证者
   > 每个客户端都得实现这项改动，运营者都得装上它。基金会有影响力，但两步都强迫不了；也不存在代币投票。

## @further
- [EIP-7773: Glamsterdam hardfork meta](https://eips.ethereum.org/EIPS/eip-7773) —— 已排入的 EIP 和激活状态，随测试网分叉更新。
- [EIP-8081: Hegotá hardfork meta](https://eips.ethereum.org/EIPS/eip-8081) —— FOCIL、帧交易以及正在讨论的候选项。
- [以太坊基金会：Protocol priorities（2026 年 9 月）](https://blog.ethereum.org/2026/09/07/protocol-priorities) —— 五条研究主线和 2029 年 12 月的抗量子目标。
- [Lean Ethereum（以太坊基金会，2025 年 7 月）](https://blog.ethereum.org/2025/07/31/lean-ethereum) —— 精简共识、精简数据、精简执行的说明。
- [Strawmap](https://strawmap.org/) —— 以太坊基金会架构团队非官方的 2029 年前分叉草图和北极星目标。
- [Forkcast：Glamsterdam](https://forkcast.org/upgrade/glamsterdam/) —— 这次测试中升级的开发网与测试网时间线。
- [维塔利克·布特林：Possible futures of the Ethereum protocol, part 1](https://vitalik.eth.limo/general/2024/10/14/futures1.html) —— 合并 / 激增 / 灾祸 / 边缘 / 清除 / 挥霍系列。

## @next
机器的旅程到此走完：它怎样达成共识、执行、存储、扩容和演进。现在轮到你为它写代码了。[[solidity-basics]] 用雷米的第一份合约 HarborPass 开启构建层——以及每份合约都要回答的问题：它保存什么状态，谁可以改？
