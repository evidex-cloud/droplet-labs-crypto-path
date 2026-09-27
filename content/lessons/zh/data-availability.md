---
id: data-availability
prereqs: merkle-trees, gas-eip1559, rollups, optimistic-rollups, zk-rollups
demo: data-availability
---

# 数据可用性：Blob、PeerDAS 与 DA 层

## @hook
一条 Rollup 可以证明它的新状态完全正确，却照样把你困住：只要背后的数据从不公布，就没人算得出余额、没人能挑战欺诈、也没人能构造提款证明。数据可用性只问一件事——数据公布了吗，谁想要都拿得到吗？如今以太坊回答这个问题，已经不需要每个节点把所有数据都下载一遍。

## @bridge
[[rollups]] 讲了 Rollup 的批次去了哪里：进了以太坊上的 blob（数据块）。[[optimistic-rollups]] 需要这些数据，好让任何人都能挑战错误的状态根；[[zk-rollups]] 则证明每个状态根都正确——但“正确性的证明”不等于“公布了的证明”。这一课讲的就是这道缝。这一课落在第 ② 个观念：验证——成千上万的小节点，怎样在不各自下载全部字节的前提下，确认几兆字节的数据确实公布了？

## @intuition
从一次攻击讲起。设想某条 Rollup 的排序器落到了马洛里手里。马洛里照常把第 N 个批次提交到以太坊：一个新的状态根，外加——因为这是一条 ZK Rollup——一份有效性证明，证明这个根符合规则。L1 合约检查证明，通过了。这个根是**正确的**。

可马洛里从来不公布这个根背后的交易。现在试着离开。要提款，萨姆得向跨链桥合约出示一份默克尔证明（见 [[merkle-trees]]），证明新状态里萨姆有 25 USDC。构造这份证明需要状态，而重建状态需要数据。萨姆手里握着一个正确的根，却用不了它。马洛里可以拿数据勒索赎金，也可以干脆撒手不管，所有用户都被冻住。换成乐观 Rollup 更糟：这个根可能是**错的**，却没人能证明——因为欺诈证明同样需要这些数据。

<figure>
<svg viewBox="0 0 680 206" role="img" aria-label="Rollup 提交了经过证明的状态根，却扣下了批次数据">
<defs><marker id="data-availability-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="166" rx="10" class="fx-box2"/>
<text x="90" y="96" text-anchor="middle" class="fx-t-b">Rollup 运营方</text>
<text x="90" y="114" text-anchor="middle" class="fx-t-sm">提交第 N 个批次</text>
<rect x="260" y="20" width="180" height="56" rx="8" class="fx-ok"/>
<text x="350" y="43" text-anchor="middle" class="fx-t-b">L1 上的 Rollup 合约</text>
<text x="350" y="62" text-anchor="middle" class="fx-t-sm">新状态根，证明通过 ✓</text>
<rect x="260" y="130" width="180" height="56" rx="8" class="fx-bad"/>
<text x="350" y="153" text-anchor="middle" class="fx-t-b">批次数据</text>
<text x="350" y="172" text-anchor="middle" class="fx-t-bad">从未公布 ✗</text>
<line x1="160" y1="48" x2="257" y2="48" class="fx-line-ok" marker-end="url(#data-availability-ah)"/>
<text x="208" y="40" text-anchor="middle" class="fx-t-sm">状态根 + 证明</text>
<line x1="160" y1="158" x2="257" y2="158" class="fx-line-bad fx-dash" marker-end="url(#data-availability-ah)"/>
<text x="208" y="150" text-anchor="middle" class="fx-t-bad">扣下不发</text>
<rect x="540" y="20" width="120" height="166" rx="10" class="fx-hl"/>
<text x="600" y="96" text-anchor="middle" class="fx-t-b">萨姆、雷米</text>
<text x="600" y="114" text-anchor="middle" class="fx-t-sm">以及所有人</text>
<line x1="540" y1="48" x2="443" y2="48" class="fx-line" marker-end="url(#data-availability-ah)"/>
<text x="490" y="40" text-anchor="middle" class="fx-t-sm">想提款</text>
<line x1="540" y1="158" x2="443" y2="158" class="fx-line-bad fx-dash" marker-end="url(#data-availability-ah)"/>
<text x="490" y="150" text-anchor="middle" class="fx-t-bad">缺它不行</text>
<text x="350" y="100" text-anchor="middle" class="fx-t-sm">提款要一份默克尔证明，</text>
<text x="350" y="116" text-anchor="middle" class="fx-t-sm">而证明要靠这些数据</text>
</svg>
<figcaption>图 1 · 扣留数据攻击。上面那条路走通了：合约接受了一个正确的根。下面那条路从未发生：数据留在运营方手里。用户接下来想做的每件事——证明余额、提款、发起挑战——都要经过那个缺失的方框。</figcaption>
</figure>

所以一条 Rollup 靠的是两份彼此独立的保证：

1. **有效性**——新状态遵守规则。欺诈证明和有效性证明负责这一条。
2. **可用性**——状态背后的数据已经公布，谁想要都能下载。任何关于状态的证明都给不了这一条。

**数据可用性**（data availability，DA）就是第二份保证。措辞是刻意的：不是“永久保存”，也不是“人人都下载过”，而是*公布出来，在一段时间窗口内谁想要都拿得到*。只要有一个诚实的人拿到了数据，就能重建状态、转发给别人、拉响警报。

检查可用性最直接的办法是把数据全部下载下来。在 2025 年 12 月 PeerDAS 上线之前，全节点就是这么做的，结果吞吐量被卡在一条家用网线能吃下的量上——又回到了 [[scaling-problem]] 里的三难。以太坊采用的窍门分两半：

- **纠删码**（erasure coding）。把数据拉长到两倍，使得拉长后的*任意*一半都能还原全部。这样一来，攻击者哪怕只想藏一个字节，也得把拉长后的数据藏掉一半以上；否则诚实节点直接把缺的部分补算出来。
- **随机抽样**。每个节点随机要几块数据。如果缺了一半以上，每次请求失败的概率至少是二分之一。连要 30 次都成功，数据其实无法恢复的可能性就不到十亿分之一。

先亲手试试前一半。4 个数变成 8 块，随便扔掉 4 块：

::demo[data-availability-rs]

> [!THINK] 不做纠删码时，马洛里只把一个 blob 的 4,096 块里藏掉 1 块。你随机检查 30 块，发现的概率是多少？
> 先猜，再点开答案。
> ---
> 大约 0.7%。每次检查撞上那一块缺失的概率是 \(1/4{,}096\)，30 次能抓到它的概率是 \(1 - (4{,}095/4{,}096)^{30} \approx 0.0073\)。做了 2 倍纠删码之后，马洛里必须在 8,192 块里藏掉一半以上，同样 30 次检查抓到它的概率是 \(1 - 2^{-30}\)。纠删码把“藏一根针”变成了“藏半个草垛”。

> [!REMI] 萨姆的付款住在哪里
> 萨姆付给雷米的 25 USDC，是 Base 上普通一天约 710 万笔交易中的一笔（2026 年 9 月 26 日，growthepie）。Base 把它们打包进 blob：那天约 1.04 GB，平均每笔约 \(1.04 \times 10^{9} / 7.10 \times 10^{6} \approx 146\) 字节，blob 费用约 14 美元——每笔约 \(\$14 / 7.1\text{M} \approx \$0.000002\)。雷米问：“要是 Base 这家公司明天没了，萨姆的付款也跟着没了吗？”不会。数据躺在以太坊的 blob 里，任何人都能重建 Base 的状态，萨姆也能通过 L1 上的跨链桥退出。这份保证只要两百万分之一美元。

这一课拆成六块：

- ① 扣留数据攻击，以及“可用”到底指什么
- ② blob：以太坊为 Rollup 修的数据车道
- ③ blob 收费市场和它的地板价
- ④ 纠删码与抽样，带着数字算
- ⑤ PeerDAS：Fusaka 之后主网上的抽样
- ⑥ 其他 DA 层、validium，以及现状（2026 年 9 月）

## @mechanics

### ① 扣留数据攻击，以及“可用”到底指什么

数据被扣下时坏在哪里，取决于证明系统：

| Rollup 类型 | 数据被扣，根是对的 | 数据被扣，根是错的 |
|---|---|---|
| 乐观式 | 用户算不出状态；也没人能接手排序 | 没人能构造欺诈证明，挑战期一过，错误的根就被最终确定 |
| ZK（有效性证明） | 用户构造不出提款证明；运营方可以扣住资金要挟 | 不可能：证明根本通不过 |

扣留数据还有第二层阴险之处：**事后无法归责**。假设萨姆喊“数据缺了”，而马洛里在有人抱怨的一瞬间把数据补发出来。后来的旁观者看到数据好好的，分不清是谁在撒谎——维塔利克·布特林（Vitalik Buterin）早年关于数据可用性的笔记把这叫作“渔夫困境”。所以没法像惩罚错误状态根那样，用罚没游戏来惩罚扣留。每个节点都得自己检查可用性，而且这项检查必须便宜。

可用性还有保质期。以太坊把 blob 保留 4,096 个纪元：

$$
4{,}096\ \text{个纪元} \times 32\,\tfrac{\text{插槽}}{\text{纪元}} \times 12\,\text{秒} = 1{,}572{,}864\,\text{秒} \approx 18.2\ \text{天}
$$

其中一个纪元（epoch）是 32 个插槽（slot），一个插槽 12 秒（见 [[ethereum-consensus]]）。18 天比任何挑战期都长（最多约一周，见 [[optimistic-rollups]]），也足够让所有在乎的人——Rollup 自己的节点、索引器、区块浏览器、存档者——把数据复制一份。过了这段时间，协议只保留 32 字节的承诺。**数据可用性的意思是“公布得足够久”，不是“永久保存”。**

### ② blob：以太坊为 Rollup 修的数据车道

2024 年 3 月以前，Rollup 把批次当作 calldata 提交：普通交易里的字节，每个节点永久保存，每个非零字节 16 Gas。EIP-4844（Dencun 升级，2024 年 3 月 13 日）加了一条更便宜的车道——**blob**：

- 一个 blob 由 4,096 个**域元素**组成，每个 32 字节：\(4{,}096 \times 32 = 131{,}072\) 字节 = 128 KiB。每个元素必须小于 BLS12-381 的标量模数，所以 Rollup 通常每个元素只装 31 字节：\(4{,}096 \times 31 = 126{,}976\) 个可用字节。
- blob 搭乘**类型 3 交易**（`0x03`），多了两个字段：`max_fee_per_blob_gas` 和 `blob_versioned_hashes`。
- blob 本身作为**边车**（sidecar）跟在信标区块旁边，走的是共识层。EVM 永远看不到它的内容，只看得到一个 32 字节的**版本化哈希**，用 `BLOBHASH` 操作码（`0x49`）读取。
- 每个 blob 有一个 **KZG 承诺**：BLS12-381 曲线上的一个 48 字节的点，它把 blob 当作一个次数低于 4,096 的多项式来承诺。版本化哈希是 `0x01 ‖ sha256(commitment)[1:]`。
- 地址 `0x0A` 的**点求值预编译**（50,000 Gas）检查一份 48 字节的证明：blob 对应的多项式在点 \(z\) 处取值为 \(y\)。ZK Rollup 用它把自己的有效性证明和提交的那个 blob 精确绑定。

<figure>
<svg viewBox="0 0 680 236" role="img" aria-label="一个 blob 的一生：执行层上的哈希与共识层上的边车">
<defs><marker id="data-availability-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="88" width="140" height="60" rx="8" class="fx-hl"/>
<text x="86" y="113" text-anchor="middle" class="fx-t-b">Rollup（如 Base）</text>
<text x="86" y="132" text-anchor="middle" class="fx-t-sm">批次 → 压缩 → blob</text>
<rect x="230" y="16" width="200" height="60" rx="8" class="fx-box"/>
<text x="330" y="41" text-anchor="middle" class="fx-t-b">类型 3 交易</text>
<text x="330" y="60" text-anchor="middle" class="fx-t-sm">版本化哈希（32 字节）</text>
<rect x="230" y="160" width="200" height="60" rx="8" class="fx-blue"/>
<text x="330" y="185" text-anchor="middle" class="fx-t-b">blob 边车（信标链）</text>
<text x="330" y="204" text-anchor="middle" class="fx-t-sm">128 KiB + KZG 承诺（48 字节）</text>
<rect x="490" y="16" width="174" height="60" rx="8" class="fx-box2"/>
<text x="577" y="41" text-anchor="middle" class="fx-t-b">EVM 只看到哈希</text>
<text x="577" y="60" text-anchor="middle" class="fx-t-sm">BLOBHASH、预编译 0x0A</text>
<rect x="490" y="160" width="174" height="60" rx="8" class="fx-btc"/>
<text x="577" y="185" text-anchor="middle" class="fx-t-b">约 18 天后删除</text>
<text x="577" y="204" text-anchor="middle" class="fx-t-sm">4,096 个纪元之后</text>
<path d="M156,104 H192 V46 H227" fill="none" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<path d="M156,132 H192 V190 H227" fill="none" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="430" y1="46" x2="487" y2="46" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="430" y1="190" x2="487" y2="190" class="fx-line" marker-end="url(#data-availability-ah2)"/>
<line x1="330" y1="76" x2="330" y2="160" class="fx-line-muted fx-dash"/>
<text x="340" y="112" class="fx-t-sm">版本化哈希 =</text>
<text x="340" y="128" class="fx-t-sm fx-mono">0x01 ‖ sha256(commitment)[1:]</text>
</svg>
<figcaption>图 2 · 一个 blob，两条路。执行层只带一个合约能读的 32 字节哈希；128 KiB 的数据走共识层，节点在那里抽样，约 18 天后丢弃。那条虚线就是两层之间的全部联系：KZG 承诺的一个哈希。</figcaption>
</figure>

为什么要把数据当成多项式？两个原因。次数低于 \(k\) 的多项式，由它任意 \(k\) 个取值唯一确定——这正是第 ④ 部分纠删码的依据。而 KZG 让任何人不看其余部分，就能拿一个取值去对照 48 字节的承诺。KZG 的原理（配对、可信设置）留给 [[snarks-starks]]；这里只需要它的承诺：*这一块确实属于那个被承诺的 blob*。它的可信设置来自以太坊 2023 年的 KZG 仪式，共收集了 141,416 份贡献，只要其中一位贡献者销毁了自己的秘密，就是安全的。

### ③ blob 收费市场和它的地板价

blob 有自己的一套类似 EIP-1559 的市场，和普通 Gas 分开（见 [[gas-eip1559]]）。每个 blob 消耗 131,072 **blob Gas**，协议记录**超额 blob Gas** \(E\)：用量累计超出目标的部分。

$$
E_{n+1} = \max\!\big(0,\ E_n + 131{,}072\,(B_n - B_{\text{目标}})\big), \qquad p_{\text{blob}} \approx e^{E/U}
$$

其中 \(B_n\) 是第 \(n\) 个区块里的 blob 数；自 BPO2（2026 年 1 月 7 日）起 \(B_{\text{目标}} = 14\)；\(p_{\text{blob}}\) 是 blob 基础费，单位是每 blob Gas 多少 wei（由整数函数 `fake_exponential` 精确计算）；\(U = 11{,}684{,}671\) 是 BPO2 的更新系数。和基础费一样，blob 费用也被燃烧。

价格变得有多快？一个塞满的区块（21 个 blob，比目标多 7 个）让 \(E\) 增加 \(7 \times 131{,}072 = 917{,}504\)，价格乘以 \(e^{917{,}504/11{,}684{,}671} \approx 1.082\)：每块涨 8.2%。一个空区块让价格乘以 \(e^{-14 \times 131{,}072/11{,}684{,}671} \approx 0.855\)：每块跌 14.5%。连续 30 个满块——6 分钟——价格涨到约 10 倍。

2024 年的很长一段时间里，Rollup 用的 blob 比目标少，\(E\) 一直是零，blob Gas 只要 **1 wei**。数据几乎免费，blob 价格也不再传递任何信号。EIP-7918（Fusaka 升级，2025 年 12 月 3 日）加了一个**地板价**：只要 blob 比一定量的执行层 Gas 还便宜，超额就只能涨不能跌。效果上

$$
p_{\text{blob}} \gtrsim \frac{b \times 8{,}192}{131{,}072} = \frac{b}{16}
$$

其中 \(b\) 是执行层的基础费，\(8{,}192 = 2^{13}\) 是常数 `BLOB_BASE_COST`。所以一整个 blob 至少要 \(8{,}192 \times b\)。

> [!EXAMPLE] 2026 年 9 月 27 日的地板价
> 当时执行层基础费的中位数约 0.064 gwei。一个 blob 的地板价是 \(8{,}192 \times 0.064\ \text{gwei} \approx 524\ \text{gwei} \approx 5.24 \times 10^{-7}\) ETH，按示意价每 ETH 2,700 美元约 0.0014 美元。当天早上实测：平均每块约 4.2 个 blob，目标是 14（约 30%）；blob 基础费约每 blob Gas 365 万到 390 万 wei——正好贴着地板。这就是 Base 在 2026 年 9 月 26 日发了约 7,900 个 blob、只花了约 14 美元的原因。

动手玩一下这个市场：把需求拉到最大，看价格怎么涨；再把需求调低、关掉地板价，看看 EIP-7918 为什么要存在。

::demo[data-availability-fees]

### ④ 纠删码与抽样，带着数字算

**Reed–Solomon 编码。** 把 \(k\) 个数据值看成某个次数低于 \(k\) 的多项式 \(p\) 在有限域上的取值 \(p(0), \dots, p(k-1)\)。再在 \(n = 2k\) 个点上计算同一个多项式。\(2k\) 个值里任取 \(k\) 个，就能唯一确定 \(p\)（拉格朗日插值），进而得到其余所有值。

> [!EXAMPLE] 4 个数，8 块
> 在 \(\mathbb{F}_{97}\) 上，数据 \([7, 42, 13, 88]\) 确定了 \(p(x) = 28x^{3} + 78x^{2} + 26x + 7\)，它在 \(x = 0, \dots, 7\) 的取值是 \([7, 42, 13, 88, 47, 58, 95, 35]\)。只保留 \(x = 1, 3, 4, 5\) 这 4 块——值是 42、88、47、58——插值恰好还原出 \([7, 42, 13, 88]\)。任取 4 块的 \(\binom{8}{4} = 70\) 种方式，每一种都行。3 块不够：在 \(\mathbb{F}_{97}\) 里，穿过任意 3 个点的三次多项式有 97 个。

这就是攻击者必须扣下**一半以上**的原因。只要 \(2k\) 块里有 \(k\) 块公开，诚实节点就能补出其余部分。攻击者在数据仍然无法恢复的前提下，最多只能公布 \(k - 1\) 块，比例 \(f = \tfrac{k-1}{2k}\)，略低于一半。

**抽样。** 一个节点随机挑 \(s\) 块，向网络索取。如果数据无法恢复，每次请求成功的概率至多是 \(f\)，于是

$$
\Pr[\text{被骗}] \le f^{\,s}, \qquad s_{\min} = \left\lceil \frac{\ln \varepsilon}{\ln f} \right\rceil
$$

其中 \(s\) 是抽样次数，\(f\) 是数据仍无法恢复时攻击者最多能公布的比例，\(\varepsilon\) 是你愿意承受的风险。

> [!EXAMPLE] 要抽多少次？
> 一维编码，\(f = \tfrac12\)：抽 8 次，剩下 \(2^{-8} \approx 0.39\%\) 的风险；抽 30 次，剩下 \(2^{-30} \approx 9.3 \times 10^{-10}\)，所以 \(\varepsilon = 10^{-9}\) 时 \(s_{\min} = 30\)。二维编码（Celestia 的 \(2k \times 2k\) 方阵）允许攻击者在阻止恢复的同时公布约 \(f = \tfrac34\)，同样的保证需要 \(\lceil \ln 10^{-9} / \ln 0.75 \rceil = 73\) 次抽样。

那为什么还有人选二维编码？因为每一行、每一列各自是一个小编码。节点发现某一行编码错误时，只要公布这一行就能证明——这是 Celestia 用的“错误编码欺诈证明”；恢复也可以由许多节点一行一行地分头完成。以太坊用另一种办法对付错误编码：每一块数据都附带一份 KZG 证明，证明它落在被承诺的多项式上，算错的块一到就被拒绝。（这正是上面演示里“马洛里篡改一块”的情形：只有恰好 \(k\) 块、又没有证明时，坏块能蒙混过关。）

抽样要靠得住，还得满足三个条件：

- **抽样的人要多。** 一个节点抽 8 次，自己有 99.6% 的把握。网络的安全来自成千上万个节点各自独立抽样：攻击者没法在藏住一半以上的同时，让每个节点都满意。
- **请求难以关联。** 如果攻击者能分辨是哪个节点在问，就可以只回答最先来的几个抽样者，其余一概不理。请求要随机，而且不容易被追踪。
- **要有足够多的保管者。** 总得有人真正保存并提供这些数据块，否则恢复无从谈起。

课后的模拟器会把整个攻击跑一遍：不编码时藏一块，抽 8 次几乎每次都发现不了；对 2 倍扩展后的 blob 藏到刚好无法恢复，几乎每个节点都能抓到。

### ⑤ PeerDAS：Fusaka 之后主网上的抽样

Fusaka（2025 年 12 月 3 日）上线了 **PeerDAS**（EIP-7594），这是以太坊第一次真正的数据可用性抽样：

- 每个 blob 用一维 Reed–Solomon 编码扩展到 2 倍：4,096 个值变成 8,192 个，切成 **128 个格子**（cell），每个 64 个值（2,048 字节）。
- 一**列**（column）是区块里每个 blob 的同一个格子位置。128 列分成 128 个保管组。
- 每个节点至少**保管** 4 个组；验证者节点按背后的质押每 32 ETH 保管 1 个组，但不少于 8 个。每个节点每个插槽还至少**抽样** 8 列。
- 128 列里任意 64 列——也就是 50%——就能重建每一个 blob。
- 提交 blob 的人要给每个格子附一份 KZG 证明（“格子证明”，cell proofs），每个格子都能单独核验。

<figure>
<svg viewBox="0 0 680 232" role="img" aria-label="PeerDAS：blob 扩展成列，节点保管并抽样部分列">
<text x="155" y="34" text-anchor="middle" class="fx-t-sm">原始数据：每个 blob 4,096 个值</text>
<text x="363" y="34" text-anchor="middle" class="fx-t-sm">扩展部分（2 倍）</text>
<rect x="52" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="78" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="104" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="130" y="46" width="24" height="132" rx="3" class="fx-ok"/><rect x="156" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="182" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="208" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="234" y="46" width="24" height="132" rx="3" class="fx-hl"/><rect x="260" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="286" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="312" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="338" y="46" width="24" height="132" rx="3" class="fx-ok"/><rect x="364" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="390" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="416" y="46" width="24" height="132" rx="3" class="fx-blue"/><rect x="442" y="46" width="24" height="132" rx="3" class="fx-blue"/>
<line x1="52" y1="68" x2="466" y2="68" class="fx-line-muted"/><line x1="52" y1="90" x2="466" y2="90" class="fx-line-muted"/><line x1="52" y1="112" x2="466" y2="112" class="fx-line-muted"/><line x1="52" y1="134" x2="466" y2="134" class="fx-line-muted"/><line x1="52" y1="156" x2="466" y2="156" class="fx-line-muted"/>
<text x="46" y="61" text-anchor="end" class="fx-t-sm">blob 1</text><text x="46" y="83" text-anchor="end" class="fx-t-sm">blob 2</text><text x="46" y="105" text-anchor="end" class="fx-t-sm">blob 3</text><text x="46" y="127" text-anchor="end" class="fx-t-sm">blob 4</text><text x="46" y="149" text-anchor="end" class="fx-t-sm">blob 5</text><text x="46" y="171" text-anchor="end" class="fx-t-sm">blob 6</text>
<path d="M84,192 L96,192 L90,182 z" class="fx-fill-orange"/><path d="M214,192 L226,192 L220,182 z" class="fx-fill-orange"/><path d="M292,192 L304,192 L298,182 z" class="fx-fill-orange"/><path d="M422,192 L434,192 L428,182 z" class="fx-fill-orange"/><circle cx="142" cy="187" r="5" class="fx-fill-green"/><circle cx="350" cy="187" r="5" class="fx-fill-green"/>
<circle cx="60" cy="216" r="5" class="fx-fill-green"/><text x="72" y="220" class="fx-t-sm">保管的列（每节点 ≥ 4）</text>
<path d="M264,221 L276,221 L270,211 z" class="fx-fill-orange"/><text x="284" y="220" class="fx-t-sm">抽样的列（每插槽 ≥ 8）</text>
<text x="490" y="62" class="fx-t-b">主网上共 128 列</text>
<text x="490" y="80" class="fx-t-sm">（这里只画了 16 列）</text>
<text x="490" y="110" class="fx-t">任意 64 列</text>
<text x="490" y="128" class="fx-t">就能重建全部 blob</text>
<text x="490" y="158" class="fx-t-sm">每个格子 2,048 字节</text>
<text x="490" y="176" class="fx-t-sm">外加一份自己的 KZG 证明</text>
</svg>
<figcaption>图 3 · 一张图看懂 PeerDAS。每一行是一个扩展到两倍长的 blob；每一列是所有 blob 的同一个格子位置。节点完整保存几列（绿色），再抽查几列（橙色）。因为任意一半的列就能重建一切，想藏数据就得藏掉一半以上的列——而这正是抽样能抓到的。</figcaption>
</figure>

省下多少很好算。数据先被扩大到两倍，一个节点只取 128 列中的 8 列，下载量是

$$
\frac{8}{128} \times 2 = \frac{1}{8}
$$

即整块下载每个 blob 时的八分之一——这就是以太坊基金会所说的“理论 blob 容量提高 8 倍”。PeerDAS 一起带来了**只改 blob 参数的分叉**（blob-parameter-only，BPO，EIP-7892），它们只改配置、不做完整硬分叉就能调高 blob 数：2025 年 12 月 9 日的 BPO1 把目标/上限设为 10/15，2026 年 1 月 7 日的 BPO2 设为 14/21。按目标计算的吞吐量是

$$
\begin{aligned}
\frac{B_{\text{目标}} \times 131{,}072\ \text{字节}}{12\ \text{秒}} &= \frac{14 \times 131{,}072}{12} \\
&\approx 152{,}917\ \text{字节/秒} \approx 149\ \text{KiB/秒}
\end{aligned}
$$

其中 \(B_{\text{目标}}\) 是每块的 blob 目标数，12 秒是插槽长度。单是这个目标值，就是 2024 年最初 3 个 blob 目标（32 KiB/秒）的 4.7 倍；按上限 21 个算约 224 KiB/秒。blob 数量和数据可用性接下来往哪走，属于 [[ethereum-roadmap]] 的内容。

> [!WARN] 抽样的可靠程度取决于节点网络
> 上面的数学只有在足够多独立、诚实的节点保管数据列并回应请求时才成立。如果大多数节点挤在少数几家云服务商，或者攻击者能看出是谁在抽样，保证就会打折扣。这也是 blob 数一小步一小步地通过 BPO 往上调、而不是一口气跳到理论上限的原因之一；2026 年 1 月，开发者说第三次 BPO“在 blob 用量上来之前不是优先事项”。

### ⑥ 其他 DA 层、validium，以及现状（2026 年 9 月）

一条链不一定要把数据放在以太坊上。讨论最多的替代 DA 层有三个：

- **Celestia**——一条只负责排序和公布数据的链：6 秒出块，2025 年 12 月 3 日区块上限提到 32 MB（最多约 5.33 MiB/秒），二维 Reed–Solomon 编码，轻节点至少抽样 16 次。
- **EigenDA**——通过 EigenLayer 再质押 ETH 的运营者证明自己存了数据；V2 于 2025 年 7 月 30 日上线。L2BEAT 对它经济安全性的描述是“没有罚没”。
- **Avail**——4 MB 区块，最多约 0.2 MiB/秒。

把数据放在别处的链，在 L2BEAT 的定义里就不再是 Rollup。数据在链下的 ZK 链叫 **validium**；乐观式的叫 **optimium**。“别处”常常是一个**数据可用性委员会**（DAC）：少数几个具名机构签名声明自己持有数据。安全性变成以太坊、DA 层、以及把“数据已公布”报告给 L1 的那座桥三者中最弱的一环——以太坊合约自己没法去 Celestia 或 EigenDA 抽样，只能相信某个委员会的签名或某个轻客户端。DAC 一旦扣留数据，validium 的资金就会被冻住；optimium 的错误状态则无人能挑战。[[appchains]] 会讲为什么有些链仍然愿意做这笔交换。

> [!FACT] 数据可用性现状（截至 2026 年 9 月）
> - **以太坊 blob：** 自 2026 年 1 月 7 日起目标/上限为 14/21；平均每块约 4.2 个（2026 年 9 月 27 日），按 L2BEAT 约为目标容量的 29%；blob 基础费贴着 EIP-7918 的地板价，每个 blob 约 0.0014 美元。Base 用得最多（约占 blob 数据的 30%）。
> - **谁依赖什么：** 约 390.2 亿美元的 L2 保障价值依赖以太坊 DA，依赖其他 DA 层的约 9.54 亿美元（L2BEAT，2026 年 9 月 27 日）。Mantle 在 2026 年 4 月离开 EigenDA，改用以太坊 DA。
> - **其他 DA 层的用量：** Celestia 过去一天只用了容量的 0.16%，其中 84% 来自一条链（Eclipse）；依赖 EigenDA 的约 6.64 亿美元，依赖 Avail 的约 700 万美元。
> - **接下来：** 第三次 BPO 分叉尚未排期。

老实地读这些数字：2026 年以太坊的 blob 空间充足又便宜。当约 1 GB 的以太坊 DA 每天只花 Base 这样的链 14 美元左右时，把数据挪到别处省不了多少，反倒多了一层信任。替代 DA 的理由如今落在原始吞吐量上——服务那些需要远超 224 KiB/秒的链——以及另一个风险：一旦需求长期超过目标，blob 价格会指数式上涨。两边都有道理；盯住“用量与目标之比”这个数。

## @analogy
一家出版社告诉镇上的图书馆：“我那本 1,000 页的新规则书已经上架了。”读者要靠整本书来解决争端，可谁也不想为了确认它真的在架上而把 1,000 页读完。随手翻一页看看？狡猾的出版社可能只撕掉了一页——偏偏是写着关键条款的那一页——你随手翻到它的机会微乎其微。

于是图书馆定了一条印刷规矩：每本书都附带 1,000 页“修复页”，算法保证 2,000 页中任意 1,000 页都能让机器把整本书重新印出来。这下狡猾的出版社没法只藏一页了——图书馆会直接把它补印出来。要让这本书无法复原，它必须从架上抽走 1,000 页以上。这时快速检查就管用了：随机翻 30 页，如果 30 页都在，那么缺了一半以上的可能性不到十亿分之一。成千上万的读者都这样查一查，这本书就安全了，而谁也不必从头读到尾。

一一对应：书是一个区块的 blob 数据，修复页是 Reed–Solomon 扩展，随机翻页是抽样，每一页上证明“属于这本书”的封印是 KZG 证明。图书馆还会在 18 天后清架，想要永久副本的人得及时去复印。

类比失效的地方：真的图书馆分不清是哪位读者在问，网络上的攻击者却可能分得清，于是只给最先来的几位读者看书页。还有，被撕掉的书页一直都看得出缺了，而缺失的数据却可能在有人抱怨的一瞬间重新出现——所以事后没法惩罚扣留者，每个人都只能自己检查。

## @misconceptions
- **“有了有效性证明，就不需要数据可用性。”** —— 证明只说明新的根是对的。没有数据，用户还是算不出余额、构造不出提款证明，运营方可以把所有人冻住。
- **“数据可用性就是链会永久保存数据。”** —— 以太坊只把 blob 保留 4,096 个纪元，约 18 天，之后只留承诺。长期副本是 Rollup 节点、索引器和存档者的活。
- **“智能合约能读取 blob 里的数据。”** —— EVM 只看得到每个 blob 的版本化哈希（`BLOBHASH`）。合约可以用点求值预编译对照承诺检查某一个取值，但永远不会加载整个 blob。
- **“抽样就是随便查 1% 然后碰运气。”** —— 没有纠删码时确实如此。2 倍扩展逼着攻击者藏掉一半以上，几次随机抽样就成了压倒性的证据。
- **“其他 DA 层就是更便宜的以太坊。”** —— 信任完全不同：另一组验证者、有时没有罚没，还要靠一座桥向 L1 报告可用性。所以 L2BEAT 不把这些链叫 Rollup。
- **“blob 空间已经满了，很贵。”** —— 2026 年 9 月每块平均约 4 个 blob，目标是 14，blob 费用贴着 EIP-7918 的地板价，每个约 0.0014 美元。

## @takeaways
- 有效性和可用性是两份独立的保证：证明让状态根正确；公布数据才让它用得上、挑战得了。
- blob（EIP-4844）是共识层上 128 KiB 的数据包，用 48 字节的 KZG 承诺锁定，保留约 18 天，在独立的市场里定价，EIP-7918 规定每 blob Gas 不低于基础费的 1/16。
- 做了 2 倍纠删码，攻击者必须藏掉一半以上，于是 \(s\) 次随机抽样漏检的概率至多为 \(2^{-s}\)；抽 30 次就到十亿分之一。
- PeerDAS（Fusaka，2025 年 12 月）让每个节点在 128 列中至少保管 4 列、抽样 8 列，只需下载约八分之一的数据，14/21 的 blob 目标/上限由此成为可能。
- validium、optimium 和其他 DA 层用别的信任换掉了以太坊的保证；2026 年 9 月约 390 亿美元的 L2 价值依赖以太坊 DA，依赖其他方案的约 10 亿美元。

## @quiz
1. 一条 ZK Rollup 为新状态根提交了有效的证明，却从不公布批次数据。会出什么问题？
   - [ ] 没问题：证明已经保证用户能提款
   - [ ] L1 合约会因为缺数据而拒绝这份证明
   - [x] 用户重建不了状态，也就构造不出提款所需的默克尔证明——运营方可以把他们冻住
   - [ ] 运营方现在可以提交假的状态根来偷钱
   > 根是正确的，所以没人能靠假根偷钱。但提款需要针对状态的证明，而状态需要数据：风险是资金被冻结、被勒索。L1 合约只验证证明，并不检查数据是否公布。
2. 做了 2 倍 Reed–Solomon 扩展后，攻击者藏掉刚好足以让区块无法恢复的数据。某节点随机抽样 10 次，全部成功。它被骗的概率大约是多少？
   - [ ] 约 50%
   - [ ] 约 10%
   - [ ] 约 1%
   - [x] 约 0.1%
   > 攻击者必须藏掉一半以上，所以每次抽样成功的概率低于一半：\((\tfrac12)^{10} = 1/1{,}024 \approx 0.1\%\)。抽 30 次就会低于 \(10^{-9}\)。
3. 以太坊约 18 天后删除 blob。为什么这不会搞垮乐观 Rollup？
   - [ ] 因为乐观 Rollup 提交之后就不再需要数据
   - [x] 因为 18 天比挑战期长，之后还需要数据的人在这段时间内都能复制一份
   - [ ] 因为 blob 在删除前会被复制进以太坊的状态
   - [ ] 因为删掉的 blob 可以从 KZG 承诺重新算出来
   > 数据可用性的意思是“公布得足够久，谁都能取到”。挑战在约一周内结束，节点、索引器和存档者都留有副本。48 字节的承诺不可能再生出 128 KiB 的数据。
4. 执行层基础费是 0.064 gwei，blob 需求远低于目标。按 EIP-7918，一个 blob 最低要多少钱？
   - [ ] 1 wei，因为需求低时 blob 费用会跌到最低
   - [ ] \(0.064\ \text{gwei} \times 131{,}072 \approx 8{,}389\) gwei
   - [x] \(8{,}192 \times 0.064\ \text{gwei} \approx 524\) gwei，按每 ETH 2,700 美元约 0.0014 美元
   - [ ] \(0.064 / 16 = 0.004\) gwei 一个 blob
   > 地板价是每 blob Gas 不低于基础费的 1/16，一个 blob 消耗 131,072 blob Gas，所以一个 blob 至少是基础费的 \(131{,}072 / 16 = 8{,}192\) 倍。1 wei 是 Fusaka 之前的情况；0.004 gwei 是每 blob Gas 的价格，不是每个 blob 的价格。
5. 关于 PeerDAS，哪一句是对的？
   - [ ] 每个节点仍然下载每个 blob，只是更快
   - [ ] 节点至少要拿到 64 列才能跟上链
   - [ ] blob 被拆开，每个字节恰好只由一个节点保存
   - [x] 每个节点在 128 列中至少保管 4 列、抽样 8 列，任意 64 列就能重建全部 blob
   > 这就是 EIP-7594 的设计：扩展成 128 列、50% 即可恢复、保管加抽样。节点只需下载原来约八分之一的数据——理论容量提高 8 倍就来自这里。
6. 一条链在以太坊上用 ZK 证明自己的状态，数据却交给一个 5-of-7 的委员会保管。它是什么？新增了什么风险？
   - [x] validium：委员会一旦扣留数据，即使每份证明都有效，用户资金也可能被冻结
   - [ ] Rollup：以太坊验证了证明，所以什么都没变
   - [ ] optimium：委员会可以提交欺诈性的状态根
   - [ ] 侧链：它的验证者可以随意增发代币
   > ZK 证明加链下数据就是 validium。证明仍然挡得住无效状态，但可用性这份保证现在握在委员会手里——相当于把第 ① 部分的扣留攻击搬进了一间更小的屋子。optimium 是它的乐观式版本。

## @further
- [EIP-4844: Shard Blob Transactions](https://eips.ethereum.org/EIPS/eip-4844) —— blob 格式、类型 3 交易、版本化哈希和 blob 收费市场。
- [EIP-7594: PeerDAS](https://eips.ethereum.org/EIPS/eip-7594) —— 数据列、保管、抽样和 50% 恢复规则。
- [EIP-7918: Blob base fee bounded by execution cost](https://eips.ethereum.org/EIPS/eip-7918) —— 地板价，以及 blob 为什么不再只要 1 wei。
- [Fusaka 主网公告（以太坊基金会）](https://blog.ethereum.org/2025/11/06/fusaka-mainnet-announcement) —— PeerDAS 和 BPO 排期。
- [Al-Bassam、Sonnino、Buterin：Fraud and Data Availability Proofs（2018）](https://arxiv.org/abs/1809.09044) —— 纠删码加抽样这套思路的出处论文。
- [L2BEAT 数据可用性面板](https://l2beat.com/data-availability/summary) —— 哪些链用哪个 DA 层，实时数据。

## @next
现在你知道一条 L2 必须公布什么、要花多少钱。可这些链是谁在运营？谁能一夜之间改掉规则？第 0 阶段和第 2 阶段的链怎么分？[[l2-landscape]] 会画出 L2 的地图，并递给你一把尺子。
