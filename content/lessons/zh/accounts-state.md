---
id: accounts-state
prereqs: what-is-blockchain, first-transaction, merkle-trees, nodes-clients
demo: accounts-state
---

# 账户与世界状态：以太坊记住了什么

## @hook
雷米那笔答谢转账之后，每个节点到底记下了什么？不是一句“雷米付钱给萨姆”，而只是两条小记录里的几个新数字：雷米的计数器从 0 变成 1，几个余额挪了挪。整条链的全部记忆，就是一张由这种记录组成的表，外加一个 32 字节的哈希把它封住。

## @bridge
在 [[nodes-clients]] 里，我们认识了保存链的副本、重新执行每个区块的那些机器；在 [[what-is-blockchain]] 里，我们把整个系统叫作一台大家共享的状态机。这一课打开这个“状态”本身：账户是什么，“世界状态”里装着什么，一个根哈希怎样为全部内容作保，以及雷米在 [[first-transaction]] 里发出的第一笔交易究竟改动了哪里。这一课落在第 ① 个观念：状态；同时带上一点第 ② 个观念：验证（有了一个根哈希，任何人都能核对状态里的任意一小块）。

## @intuition
想象一张巨大的表格，每个节点都保存着一份。每一行是一个**账户**，用地址来查找——就是你在 [[wallets-keys]] 里见过的那 20 个字节。每一行只有四列：

- **nonce**：一个计数器，记这个账户一共发出过多少笔交易；
- **余额**：以 ETH 计；
- **代码**：一段程序，个人钱包的这一列是空的；
- **存储**：一张私有的键值表，只有代码能往里写。

某一时刻的这张表，就是**世界状态**（world state）。一笔交易，就是一条“改动其中几个格子”的指令；一个区块，就是一批这样的指令。除此之外什么都不记：没有“消息”，没有“文件夹”，也没有“谁付给了谁”的清单——只有每一行当前的数值。

账户分两种。**外部账户**（externally owned account，EOA）由私钥控制，没有代码；雷米和萨姆的账户都是外部账户。**合约账户**有代码和存储，却没有私钥；只有当一笔交易或另一个合约调用它时，它才会动（这样的程序能做什么、不能做什么，见 [[smart-contracts]]）。Base 上的 USDC 代币就是一个合约账户，地址是 `0x8335…2913`。

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="世界状态像一棵树：一个根哈希为所有账户作保，合约的存储挂在它下面">
<defs><marker id="accounts-state-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="8" width="200" height="42" rx="8" class="fx-hl"/>
<text x="340" y="26" text-anchor="middle" class="fx-t-b">状态根</text>
<text x="340" y="42" text-anchor="middle" class="fx-t-sm">32 字节，写在每个区块头里</text>
<line x1="300" y1="50" x2="130" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<line x1="340" y1="50" x2="340" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<line x1="380" y1="50" x2="550" y2="88" class="fx-line" marker-end="url(#accounts-state-ah)"/>
<text x="470" y="66" class="fx-t-sm">键 = keccak256(地址)</text>
<rect x="20" y="90" width="200" height="124" rx="8" class="fx-box"/>
<text x="120" y="110" text-anchor="middle" class="fx-t-b">雷米 · EOA</text>
<text x="32" y="134" class="fx-t-sm">nonce 1</text>
<text x="32" y="154" class="fx-t-sm">余额 0.014999874 ETH</text>
<text x="32" y="174" class="fx-t-sm">storageRoot = 空树</text>
<text x="32" y="194" class="fx-t-sm">codeHash = 无代码的哈希</text>
<rect x="240" y="90" width="200" height="124" rx="8" class="fx-box"/>
<text x="340" y="110" text-anchor="middle" class="fx-t-b">萨姆 · EOA</text>
<text x="252" y="134" class="fx-t-sm">nonce 1</text>
<text x="252" y="154" class="fx-t-sm">余额 ≈ 0.015 ETH</text>
<text x="252" y="174" class="fx-t-sm">storageRoot = 空树</text>
<text x="252" y="194" class="fx-t-sm">codeHash = 无代码的哈希</text>
<rect x="460" y="90" width="200" height="124" rx="8" class="fx-blue"/>
<text x="560" y="110" text-anchor="middle" class="fx-t-b">USDC · 合约</text>
<text x="472" y="134" class="fx-t-sm">nonce 1</text>
<text x="472" y="154" class="fx-t-sm">余额 0 ETH</text>
<text x="472" y="174" class="fx-t-hl">storageRoot → 它的存储</text>
<text x="472" y="194" class="fx-t-sm">codeHash = keccak256(代码)</text>
<line x1="560" y1="214" x2="560" y2="246" class="fx-line-hl" marker-end="url(#accounts-state-ah)"/>
<rect x="400" y="248" width="270" height="64" rx="8" class="fx-box2"/>
<text x="535" y="267" text-anchor="middle" class="fx-t-b">USDC 的存储（插槽 → 值）</text>
<text x="412" y="286" class="fx-t-sm">balances[萨姆] → 75,000,000（75 USDC）</text>
<text x="412" y="304" class="fx-t-sm">balances[雷米] → 25,000,000（25 USDC）</text>
<text x="20" y="262" class="fx-t">萨姆的 USDC 不在萨姆那一行。</text>
<text x="20" y="282" class="fx-t-sm">代币余额是代币合约存储里的数字；</text>
<text x="20" y="298" class="fx-t-sm">账户本身只装 ETH。</text>
</svg>
<figcaption>图 1 · 萨姆付完 25 USDC、雷米转出 0.005 ETH 答谢之后的世界状态（余额为示意）。每个账户只有四个字段；合约的存储挂在它的 storageRoot 下面，而所有这一切都由一个状态根来作保。</figcaption>
</figure>

现在看看雷米的答谢转账做了什么。假设雷米在 Base 上的账户原有 0.02 ETH，萨姆有约 0.01 ETH（示意余额；萨姆之前付 USDC 时已经花掉了一丁点 Gas 费）。收录这笔交易的区块，基础费是 0.005 gwei，雷米给的小费是 0.001 gwei，所以每单位 Gas 花 0.006 gwei：

| 字段 | 之前 | 之后 | 原因 |
|---|---|---|---|
| 雷米 · nonce | 0 | **1** | 发出了一笔交易 |
| 雷米 · 余额 | 0.02 ETH | **0.014999874 ETH** | 转出 0.005 ETH + 手续费 0.000000126 ETH |
| 萨姆 · 余额 | ≈ 0.01 ETH | **≈ 0.015 ETH** | 收到 0.005 ETH |
| 出块方 · 余额 | … | **+21 gwei** | 小费（105 gwei 的基础费部分见下文） |
| 雷米 · 代码、存储 | 空 | 空 | 没动 |
| 其余一切 | … | … | 没动 |

几亿个账户里，只有四个格子变了。**一笔交易就是一次状态转换：对一张共享表格里几个格子的精确修改。** 那 126 gwei 手续费离开了雷米的余额，却没有全部成为谁的收入：21 gwei 给了出块的一方，105 gwei 是基础费部分，在以太坊 L1 上会被燃烧（销毁）（在 Base 上则由运营方收走——详见 [[gas-eip1559]]）。

> [!REMI] 这两笔付款真正改了什么
> 萨姆先为抢先体验通行证付了款，而这笔付款**没有**碰萨姆那一行里的“USDC 列”——因为根本没有这一列。它改的是 USDC 合约内部的两个存储插槽：萨姆那一项减少 25,000,000 个最小单位，雷米那一项增加同样多。随后雷米的答谢转账，改的是雷米的 nonce 和两个 ETH 余额。以后雷米打开区块浏览器看到的“代币余额”页面，是在读 USDC 合约的存储，而不是雷米自己的账户。

nonce 值得细看。每一笔签过名的交易，都把发送方的 nonce 放在签名覆盖的内容里。只有当这个数字等于账户当前的 nonce 时，节点才接受它；一旦被接受，账户的 nonce 立刻加一。可以把它想成必须按编号兑现的支票：0 号支票不可能兑现两次，因为银行的计数器已经往前走了。亲手试一试：先广播雷米那笔真实签名的交易，再让马洛里去重放它。

::demo[accounts-state-replay]

> [!THINK] 雷米签好的交易是公开的：任何人都能从区块浏览器上复制那 116 个字节。如果马洛里明天把同样的字节再广播一次，萨姆会再收到 0.005 ETH 吗？
> 先猜，再点开答案。
> ---
> 不会。这些字节写着“nonce 0”，而雷米的账户已经到了 nonce 1，所以每个节点都会以“nonce 太低”拒绝它。马洛里也改不了 nonce：签名覆盖着它，改过的副本会恢复出另一个空地址。把同样的字节拿到别的链上也不行，因为链 ID 同样被签了进去。

这一课拆成五块：

- ① 两种账户，四个字段
- ② 世界状态和它的根
- ③ 状态转换函数，一步一步
- ④ nonce：防重放、排顺序、定合约地址
- ⑤ 状态膨胀、EIP-7702 与现状（2026 年）

## @mechanics

### ① 两种账户，四个字段

形式化地说，世界状态 \(\sigma\) 把每个 20 字节的地址 \(a\) 映射到一条四字段的记录：

$$
\sigma[a] = (\text{nonce},\ \text{balance},\ \text{storageRoot},\ \text{codeHash})
$$

其中

- **nonce**——对外部账户，是它发出过的交易数；对合约，是它创建过的合约数（自 EIP-161 起，新合约从 1 开始）。
- **balance**——以 wei 计的 ETH，\(1 \text{ ETH} = 10^{18}\) wei。
- **storageRoot**——这个账户自己那棵存储树的根哈希；存储是从 32 字节插槽到 32 字节值的映射（Solidity 怎么用它，见 [[storage-layout]]）。没有存储的账户，取空树的根 `0x56e8…b421`，也就是 \(\text{keccak256}(\texttt{0x80})\)。
- **codeHash**——账户代码的 keccak256。没有代码的账户，取 \(\text{keccak256}(\text{空}) =\) `0xc5d2…a470`。

账户本身以这四个字段的 RLP 编码（[[transactions]] 里会讲的字节格式）存放。雷米答谢之后的记录一共 77 字节：

```text
f84b                      list header: 75 bytes follow
01                        nonce = 1
87 354a4e51721400         balance = 14,999,874,000,000,000 wei
a0 56e81f17…e363b421      storageRoot (empty trie)
a0 c5d24601…5d85a470      codeHash (no code)
```

两种账户的区别，在于谁控制它、它怎样出现：

| | 外部账户（EOA） | 合约账户 |
|---|---|---|
| 由谁控制 | 一把私钥（[[signatures]]） | 它自己的代码 |
| 有代码吗 | 没有（除非通过 EIP-7702 委托，见 ⑤） | 有 |
| 能发起交易吗 | 能——每一笔交易都从某个外部账户出发 | 不能——只能对调用作出反应 |
| 地址从哪来 | 公钥的 keccak256 取后 20 字节 | 创建者地址 + nonce（CREATE），或盐值（CREATE2） |
| 例子 | 雷米、萨姆、马洛里 | `0x8335…2913` 的 USDC，以后还有 Harbor 的 HBR 代币 |

外部账户不需要“注册”。任何地址都能收 ETH；它第一次有了非零余额或 nonce 时，就自然出现在状态里。所以萨姆可以在手机上把一个地址发给雷米，几秒钟后就收到钱。

### ② 世界状态和它的根

以太坊把 \(\sigma\) 存在一棵**默克尔-帕特里夏树**（Merkle-Patricia trie，MPT）里：树上每个节点都由它的子节点的哈希来标识（见 [[merkle-trees]]）。每个账户的键不是地址本身，而是地址的哈希：

$$
\text{stateRoot} = \text{TrieRoot}\big(\{\ \text{keccak256}(a) \mapsto \text{rlp}(\sigma[a])\ \}\big)
$$

其中 \(a\) 取遍所有账户，\(\text{rlp}(\sigma[a])\) 就是上面那条七十来个字节的记录，TrieRoot 是树顶的哈希。把键先哈希一遍，能让账户均匀散开：雷米的路径从 \(\text{keccak256}(\text{雷米}) =\) `0x490f…2fff` 的半字节开始，萨姆的从 `0xfcad…6b18` 开始，谁也没法廉价地造出几百万个账户，挤在同一条很深的树枝上。

> [!EXAMPLE] 动一个字节，全部跟着变
> 雷米的余额从 20,000,000,000,000,000 wei 变成 14,999,874,000,000,000 wei。于是雷米那条 77 字节的记录变了，装着它的叶子的哈希变了，从叶子到树根路径上的每一个哈希也都变了。一个节点重新执行同一个区块后，如果算出的 stateRoot 不一样，那它不是发现了 bug，就是发现了造假——它会拒绝这个区块（见 [[nodes-clients]]）。

每个区块头里都有三个这样的根：

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="区块头里有三个根：状态、交易与收据">
<defs><marker id="accounts-state-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="14" width="200" height="234" rx="8" class="fx-box"/>
<text x="120" y="38" text-anchor="middle" class="fx-t-b">区块头</text>
<text x="36" y="64" class="fx-t-sm">parentHash</text>
<text x="36" y="92" class="fx-t-hl">stateRoot</text>
<text x="36" y="120" class="fx-t-hl">transactionsRoot</text>
<text x="36" y="148" class="fx-t-hl">receiptsRoot</text>
<text x="36" y="176" class="fx-t-sm">baseFeePerGas</text>
<text x="36" y="204" class="fx-t-sm">gasUsed / gasLimit</text>
<text x="36" y="232" class="fx-t-sm">number、timestamp……</text>
<line x1="110" y1="88" x2="298" y2="49" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<line x1="160" y1="116" x2="298" y2="131" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<line x1="130" y1="144" x2="298" y2="213" class="fx-line-hl" marker-end="url(#accounts-state-ah2)"/>
<rect x="300" y="14" width="360" height="70" rx="8" class="fx-blue"/>
<text x="316" y="36" class="fx-t-b">状态树——区块执行后的世界状态</text>
<text x="316" y="56" class="fx-t-sm">键：keccak256(地址)</text>
<text x="316" y="74" class="fx-t-sm">值：rlp([nonce, balance, storageRoot, codeHash])</text>
<rect x="300" y="96" width="360" height="70" rx="8" class="fx-box2"/>
<text x="316" y="118" class="fx-t-b">交易树——要求做什么</text>
<text x="316" y="138" class="fx-t-sm">键：在区块里的序号</text>
<text x="316" y="156" class="fx-t-sm">值：签好名的原始交易（雷米的是 116 字节）</text>
<rect x="300" y="178" width="360" height="70" rx="8" class="fx-box2"/>
<text x="316" y="200" class="fx-t-b">收据树——实际发生了什么</text>
<text x="316" y="220" class="fx-t-sm">键：在区块里的序号</text>
<text x="316" y="238" class="fx-t-sm">值：状态码、Gas 用量、日志布隆过滤器、日志</text>
</svg>
<figcaption>图 2 · 每个区块头里的三个根。交易根为输入作保，收据根为结果作保（成功或失败、Gas、日志），状态根为执行后的世界状态作保。一个手握可信区块头的轻客户端，只需一段很短的默克尔证明，就能核对任意一个账户、一笔交易或一张收据。</figcaption>
</figure>

有两点容易被忽略：

- **状态里只有当前值。**“雷米去年三月的余额是多少？”这个问题的答案不在状态里。它可以通过重放区块重新算出来——*归档节点*就是这么做并把结果存下来的；普通全节点只保留最近的状态（见 [[nodes-clients]]）。
- **收据不是状态。**雷米那笔交易的收据写着“状态 1、用掉 21,000 Gas、没有日志”。钱包和区块浏览器靠读收据和日志来展示历史；合约则两样都读不到（见 [[events-logs]]）。

### ③ 状态转换函数，一步一步

整个协议可以压成一行：

$$
\sigma' = \Upsilon(\sigma,\ T)
$$

其中 \(\sigma\) 是之前的世界状态，\(T\) 是一笔交易，\(\Upsilon\) 是规则本身（黄皮书里叫“状态转换函数”（state-transition function），用希腊字母 upsilon 表示），\(\sigma'\) 是之后的状态。一个区块就是按顺序、每笔交易调用一次 \(\Upsilon\)。对一笔 EIP-1559 交易，规则依次是：

1. **有效性检查**——任何一项不过，这笔交易就是无效的，根本不能进区块：签名能恢复出发送方 \(a\)；链 ID 对得上；\(T.\text{nonce} = \sigma[a].\text{nonce}\)；Gas 上限够付固有成本（转账是 21,000），且不超过 \(2^{24} = 16{,}777{,}216\)（Fusaka 以来的单笔交易上限）；\(\text{maxFeePerGas} \ge\) 本区块的基础费；余额够付 \(\text{gasLimit} \times \text{maxFeePerGas} + \text{value}\)。
2. **先承诺付钱**——发送方 nonce 加一，并预扣 \(\text{gasLimit} \times p\)，其中 \(p\) 是实际 Gas 价格。
3. **执行**——转出 `value`；如果接收方有代码，就运行它；如果 `to` 为空，就创建合约。
4. **退款**——按价格 \(p\) 退还没用完的 Gas（\(\text{gasLimit} - g\)），外加存储退款（最多为已用 Gas 的五分之一）。
5. **付钱**——出块方拿到 \(g \times \tau\)（小费）；基础费部分 \(g \times b\) 在以太坊上被燃烧。

对一笔纯转账，设实际消耗 Gas 为 \(g\)、基础费 \(b\)、小费 \(\tau\)、实际价格 \(p = b + \tau\)、转账金额 \(v\)，余额的变化是：

$$
\begin{aligned}
\Delta\,\text{bal}(\text{发送方}) &= -\,(v + g\,p) \\
\Delta\,\text{bal}(\text{接收方}) &= +\,v \\
\Delta\,\text{bal}(\text{出块方}) &= +\,g\,\tau \\
\text{燃烧} &= g\,b
\end{aligned}
$$

其中 \(g\) 以 Gas 计，\(b, \tau, p\) 以“wei 每单位 Gas”计；三个余额变化加起来等于 \(-g\,b\)：**ETH 的总量恰好减少了燃烧的那一部分**，别的一分不少。

> [!EXAMPLE] 逐格核对雷米的答谢转账
> \(v = 0.005\) ETH，\(g = 21{,}000\)，\(b = 0.005\) gwei，\(\tau = 0.001\) gwei，所以 \(p = 0.006\) gwei。
> - 手续费：\(g\,p = 21{,}000 \times 0.006 = 126\) gwei \(= 0.000000126\) ETH，所以雷米的余额减少 \(0.005000000126\) ETH：从 0.02 变成 0.014999874 ETH。
> - 萨姆：\(+0.005\) ETH。出块方：\(21{,}000 \times 0.001 = 21\) gwei。
> - 基础费部分：\(21{,}000 \times 0.005 = 105\) gwei。核对：\(126 - 21 = 105\)。
>
> 在以太坊 L1 上，这 105 gwei 会被燃烧。Base 用的是同一个费用公式，但基础费收入归链的运营方所有：2026 年 9 月 26 日，Base 的用户一共付了约 6.66 万美元手续费，而 Base 在 L1 上只花了约 357 美元（growthepie 数据）。

> [!WARN] 失败的交易照样花钱
> 第 1、2 步在执行之前就已完成。如果第 3 步失败——回滚（revert）或 Gas 耗尽——它造成的状态改动会被撤销，但 nonce 已经加了一，实际烧掉的 Gas 也不会退。一笔因为价格变动而回滚的兑换，在区块浏览器上照样显示“失败”，照样收了手续费。只有第 1 步就不过的交易才不留痕迹，因为它根本进不了区块。

### ④ nonce：防重放、排顺序、定合约地址

规则 \(T.\text{nonce} = \sigma[a].\text{nonce}\) 一口气干了三件事：

- **同一条链上防重放。**一笔签过名的交易最多执行一次：执行之后，账户的 nonce 已经越过了它。上面的重放实验用雷米的真实签名演示的正是这一点。跨链重放则由另一个字段——链 ID——挡住，它同样在签名覆盖的范围里（见 [[transactions]]）。
- **严格排顺序。**nonce 5 不可能先于 nonce 4 上链。如果雷米发出的 nonce 4 手续费太低、没人愿意收，nonce 5、6、7 就只能在后面排队——这就是经典的“卡住的交易”。解决办法是用一笔手续费更高的新版本替换 nonce 4，这是 [[tx-lifecycle]] 的话题。
- **唯一的合约地址。**用 `CREATE` 创建的合约，地址由创建者和创建者当时的 nonce 算出：

$$
\text{address} = \text{keccak256}\big(\text{rlp}([\,\text{sender},\ \text{nonce}\,])\big)[12{:}32]
$$

其中 \(\text{sender}\) 是创建者的 20 字节地址，\(\text{nonce}\) 是它此刻的 nonce，\([12{:}32]\) 的意思是“32 个哈希字节里只保留后 20 个”。

> [!EXAMPLE] 雷米的第一个合约落在哪里
> \(\text{rlp}([\text{雷米}, 0])\) 是 23 个字节 `d694 f4fc10bf…11200fd8 80`（一个 22 字节的列表：一个 20 字节的字符串，加上整数 0——编码成空字符串 `80`）。它的 keccak256 截成 20 字节，就是 `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`。在*任何* EVM 链上，雷米的账户在 nonce 0 时创建的第一个合约都住在这里——这正是 [[deploy-upgrade]] 里 HBR 在 Base Sepolia 上的地址。换成 nonce 1，地址就变成 `0x81e2…DB18`——HBR 在 Base 主网上正是落在这里，因为雷米在那条链上的 nonce 0 已经给了答谢转账。地址取决于 nonce，而不取决于代码。

合约自己的 nonce 记的是*它*创建过多少合约，所以工厂合约能提前算出每个“孩子”的地址。`CREATE2` 则把 nonce 换成一个自选的盐值和代码哈希，于是在部署任何东西之前，地址就已经可知（见 [[deploy-upgrade]]）。

### ⑤ 状态膨胀、EIP-7702 与现状（2026 年）

**状态默认是永久的。**每一个新账户、每一个新存储插槽，都必须由每个全节点一直保存下去，而旧区块却可以修剪掉。可是创建状态的费用只付一次：写一个全新的存储插槽要 20,000 Gas；一笔 21,000 Gas、顺手创建了全新账户的转账，并不比转给老账户更贵。没人用的状态越堆越多——以太坊基金会的一个团队发现，约 80% 的状态已经一年多没人碰过（2025 年 12 月）。

> [!FACT] 状态、树与账户——截至 2026 年 9 月
> - **重新定价要来了，但还没上线。**Glamsterdam（Sepolia 测试网定于 2026 年 10 月 6 日激活；主网目标 2026 年第四季度，尚无日期）包含 EIP-8037，它把“状态 Gas”单独计量：一个新存储插槽要 97,920 状态 Gas，一个新账户要 183,600。EIP-2780 让转给已有账户的普通转账保持 21,000，但若转账顺带创建了账户，就要加收那 183,600。
> - **树结构会换。**Verkle 树已经不再是计划；EIP-7864（草案）提出统一的二叉树，基金会预计迁移会在 Hegotá 之后的某次分叉开始。长期目标是“无状态”：凭证明而不是凭完整状态来验证区块。
> - **外部账户现在可以带代码。**自 Pectra（2025 年 5 月 7 日）起，EIP-7702 允许外部账户把自己的代码设成一个*委托标记* `0xef0100 ‖ 地址`，从而运行另一个合约的代码，同时保留自己的私钥和历史。委托会一直有效，直到被替换。据 BundleBear 统计，2026 年 9 月 27 日以太坊主网上有 1,230 万个活跃的 7702 账户；而 2025 年 6 月初 Wintermute 报告，当时超过 97% 的委托指向的是盗号后的“清扫”合约。好用途和钓鱼陷阱，都在 [[account-abstraction]] 里展开。

所以两种账户的界线正在变模糊：一个 7702 账户既有私钥又有代码。不变的是那条四字段的记录、那个为一切作保的根，以及那个让每条签名指令只能用一次的 nonce。

## @analogy
把世界状态想成一个公开的土地登记处，几千名办事员各自保存一模一样的副本。每一处产业有一个文件夹，每个文件夹都是同样的四页纸：一页是业主签过多少份契据的计数器，一页是托管的现金，另外两页只有公司才有——一本章程，和一个只有章程能打开的档案柜。每天下班，办事员们用一枚火漆印把整个登记处封起来，印纹取决于每个文件夹里的每一页纸；这枚印就是状态根。一份契据（交易）必须带着业主的签名，以及业主计数器上的下一个编号。办事员第二次看到 0 号契据时，只需指一指计数器：它已经是 1 了。

各部分一一对应：文件夹是账户，计数器是 nonce，章程是代码，档案柜是存储；而 USDC 这样的代币，是一家公司，它的档案柜里记着谁持有多少股——所以萨姆的 USDC 在 USDC 的档案柜里，而不在萨姆的文件夹里。

类比失效的地方：真实的登记处只有一个被信任的办公室，办事员盖的章意味着“相信我们”。这里没有哪个办事员被信任——每个人都亲自重算每一处改动和那枚印本身，错一个数字，印纹就不同，其他人都会拒绝。真实的登记处还会把旧档案归档保存；世界状态只保留最新的那几页，历史则存在一环扣一环的区块里。

## @misconceptions
- **“我的代币存在我的钱包里。”** —— 你的账户里只有 ETH、一个 nonce，以及（有了 EIP-7702 之后）一个委托。代币余额是各个代币合约存储里的条目，钱包是去那里读出来的。
- **“状态记录了每个余额的完整历史。”** —— 它只保留当前值。历史在区块和收据里，归档节点靠重放它们来重建旧状态。
- **“失败的交易不花钱。”** —— 一旦被收录，失败的交易照样用掉了 nonce，照样为烧掉的 Gas 付费；被撤销的只是它的其他状态改动。
- **“合约可以自己醒过来付一笔钱。”** —— 每一笔交易都从外部账户出发。合约只在被调用时运行，所以定时任务需要有人（守护程序、机器人或用户）来发起调用。
- **“nonce 是个随机数，就像挖矿里那样。”** —— 对账户来说，它只是一个普通计数器。防重放和排顺序靠的恰恰就是这一点。

## @takeaways
- 世界状态把每个地址映射到四个字段：nonce、余额、storageRoot、codeHash；外部账户有私钥没代码，合约有代码没私钥。
- 每个区块头里的一个状态根为整个状态作保；改一个字节，根就会变——节点和轻客户端正是靠它来验证。
- 一笔交易就是一次状态转换 \(\sigma' = \Upsilon(\sigma, T)\)：有效性检查、nonce 加一并预扣手续费、执行、退款、小费给出块方、基础费在 L1 上燃烧。
- nonce 必须等于账户的计数器，所以每笔签名交易最多执行一次、而且按顺序执行；`CREATE` 地址由创建者和它的 nonce 决定。
- 代币余额在合约存储里；状态永久增长、正在被重新定价（Glamsterdam，尚未上线），EIP-7702 让外部账户也能带代码。

## @quiz
1. 雷米那笔 0.005 ETH 的答谢转账被收进了区块。世界状态里哪些格子变了？
   - [ ] 雷米的 nonce 和余额、萨姆的 nonce 和余额，外加一条新的“付款记录”
   - [x] 雷米的 nonce 和余额，以及萨姆的余额（再加上出块方因小费而变的余额）
   - [ ] 只有两个余额；nonce 只在调用合约时才变
   - [ ] 雷米的 codeHash，因为雷米签了新东西
   > 一笔转账让发送方的 nonce 加一，并在几个余额之间挪动转账金额和手续费。萨姆的 nonce 记的是萨姆*发出*的交易，收钱不会改变它；状态里也不存在“付款记录”这种东西——历史在区块和收据里。
2. 马洛里从区块浏览器上复制了雷米签好的交易，一天后把完全相同的字节再广播一次。会发生什么？
   - [ ] 萨姆再收到 0.005 ETH，因为签名是有效的
   - [ ] 马洛里收到 0.005 ETH，因为是马洛里广播的
   - [x] 节点拒绝它：它写着 nonce 0，而雷米的账户已经是 nonce 1
   - [ ] 它被接受但会回滚，雷米再付一次手续费
   > nonce 就在签名覆盖的字节里，必须等于账户当前的 nonce。第一次上链后，雷米的 nonce 就是 1 了，所以这个副本是无效交易，根本进不了区块——不收手续费，也不会转账。
3. “萨姆持有 75 USDC”这条记录在哪里？
   - [ ] 在萨姆账户里的一个 USDC 字段
   - [ ] 在萨姆的存储里，由 USDC 合约写进去
   - [ ] 在上一笔转账的收据里
   - [x] 在 USDC 合约账户的某个存储插槽里，挂在它的 storageRoot 下面
   > 账户没有代币字段。USDC 合约在自己的存储里维护一张“持有人 → 余额”的映射；一笔转账改写其中两个插槽，于是 USDC 的 storageRoot 变了，状态根也跟着变了。
4. 一笔合约调用把 60,000 的 Gas 上限全部用完，Gas 耗尽而失败。之后的状态是什么样？
   - [ ] 完全不变：失败的交易会被踢出区块
   - [x] 发送方的 nonce 加了一、Gas 费付了；这次调用做过的改动全部回滚
   - [ ] 调用的改动保留到 Gas 耗尽的那一刻为止
   - [ ] 发送方的 nonce 不变，但手续费照付
   > 有效性检查、nonce 加一和预扣手续费都发生在执行之前。执行中的失败只撤销执行本身的效果；这笔交易仍然留在区块里，状态码为 0。
5. 雷米的账户现在是 nonce 3，用 `CREATE` 部署一个合约。新合约的地址由什么决定？
   - [ ] 合约代码的哈希
   - [ ] 区块号和雷米的地址
   - [x] rlp([雷米的地址, 3]) 的 keccak256 取后 20 字节——部署之前就能算出来
   - [ ] 出块方随机选的一个值
   > `CREATE` 地址只取决于创建者和它的 nonce，所以谁都能提前算出来——雷米也因此可以事先公布 HBR 未来的地址。与代码相关的地址，是 `CREATE2` 带来的。

## @further
- [以太坊黄皮书（Yellow Paper）](https://ethereum.github.io/yellowpaper/paper.pdf) —— 世界状态 \(\sigma\)、账户和状态转换函数 \(\Upsilon\) 的形式化定义。
- [ethereum.org：以太坊账户](https://ethereum.org/en/developers/docs/accounts/) —— 外部账户与合约账户，以及账户的四个字段。
- [ethereum.org：默克尔-帕特里夏树](https://ethereum.org/en/developers/docs/data-structures-and-encoding/patricia-merkle-trie/) —— 状态树、交易树、收据树怎样构建，以及为什么要把键先哈希。
- [EIP-7702：为外部账户设置代码](https://eips.ethereum.org/EIPS/eip-7702) —— 让外部账户带上代码的委托标记。
- [EIP-7864：用统一二叉树表示以太坊状态](https://eips.ethereum.org/EIPS/eip-7864) —— 取代 Verkle 计划的草案。
- [状态的未来（以太坊基金会，2025 年 12 月）](https://blog.ethereum.org/en/2025/12/16/future-of-state) —— 状态膨胀、“80% 无人问津”的发现，以及通往无状态的路。

## @next
雷米的答谢转账，是以一段 116 字节的消息进入状态转换的。这些字节里到底装着什么、怎样打包，节点又凭什么断定签名的是雷米而不是马洛里？[[transactions]] 会把这条消息逐字节拆开。
