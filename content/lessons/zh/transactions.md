---
id: transactions
prereqs: accounts-state, first-transaction, signatures
demo: transactions
---

# 交易解剖：Nonce、签名、RLP 与交易类型

## @hook
雷米给萨姆的答谢转账恰好 116 个字节，以 `0x02f871…` 开头。每个字节都有差事：有的说明哪条链，有的说明转多少，其中 65 个证明是雷米签的。改掉任何一个，要么交易失效，要么签名者换人。这一课把 116 个字节读完。

## @bridge
[[accounts-state]] 说明了交易是一条修改世界状态的指令，[[first-transaction]] 展示了钱包界面上那些友好的字段，[[signatures]] 讲清了 ECDSA 签名怎样证明“是谁签的”。现在把三者合起来，打开真正的报文：它有哪些字段、RLP 字节格式、签的是什么、哈希的是什么，以及今天在用的五种交易类型。这一课落在第 ① 个观念：状态——交易是改变状态的唯一途径；同时落在第 ② 个观念：验证——每个节点都在不信任发送者的前提下核对这些字节。

## @intuition
一笔交易，就是一张签了名的订单。它在固定的格子里写明：给哪条链用；这是发送方序列里的第几号订单；每单位工作量最多愿付多少钱；最多允许做多少工作；谁收款；转多少 ETH；以及给合约的附加数据。然后，是一个覆盖以上全部内容的签名。

下面是雷米签名时的那张表，一字不差：

| 字段 | 雷米填的值 | 含义 |
|---|---|---|
| `chainId` | 8453 | Base 主网——这个签名在别的链上一文不值 |
| `nonce` | 0 | 雷米的第一笔交易（见 [[accounts-state]]） |
| `maxPriorityFeePerGas` | 1,000,000 wei = 0.001 gwei | 每单位 Gas 最多给多少小费 |
| `maxFeePerGas` | 12,000,000 wei = 0.012 gwei | 每单位 Gas 总共最多付多少 |
| `gasLimit` | 21,000 | 这笔交易最多能用多少 Gas |
| `to` | `0x427a…9081` | 萨姆 |
| `value` | 5,000,000,000,000,000 wei | 0.005 ETH |
| `data` | 空 | 不调用合约 |
| `accessList` | 空 | 没有预先声明的存储（见 ④） |
| `yParity`、`r`、`s` | 0、`0x9917…4393`、`0x5f9a…2cf8` | 签名 |

注意这里**没有**什么：没有“from（发送方）”字段。没有人会把发送方地址写进交易。每个节点都从签名里把它重新算出来，所以发送方没法冒充别人。

<figure>
<svg viewBox="0 0 680 246" role="img" aria-label="从字段到签名哈希、签名、原始字节和交易哈希">
<defs><marker id="transactions-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="130" height="44" rx="8" class="fx-box"/>
<text x="85" y="39" text-anchor="middle" class="fx-t-b">9 个字段</text>
<text x="85" y="56" text-anchor="middle" class="fx-t-sm">chainId … accessList</text>
<rect x="190" y="20" width="150" height="44" rx="8" class="fx-box"/>
<text x="265" y="39" text-anchor="middle" class="fx-t-b">0x02 ‖ rlp(字段)</text>
<text x="265" y="56" text-anchor="middle" class="fx-t-sm">48 字节</text>
<rect x="380" y="20" width="120" height="44" rx="8" class="fx-box2"/>
<text x="440" y="47" text-anchor="middle" class="fx-t-b">keccak256</text>
<rect x="540" y="20" width="120" height="44" rx="8" class="fx-hl"/>
<text x="600" y="39" text-anchor="middle" class="fx-t-b">签名哈希</text>
<text x="600" y="56" text-anchor="middle" class="fx-t-sm">0x7917…eeef</text>
<rect x="540" y="104" width="120" height="44" rx="8" class="fx-blue"/>
<text x="600" y="123" text-anchor="middle" class="fx-t-b">ECDSA 签名</text>
<text x="600" y="140" text-anchor="middle" class="fx-t-sm">雷米的私钥</text>
<rect x="320" y="104" width="180" height="44" rx="8" class="fx-box"/>
<text x="410" y="123" text-anchor="middle" class="fx-t-b">签名</text>
<text x="410" y="140" text-anchor="middle" class="fx-t-sm">yParity 0 · r · s（65 字节）</text>
<rect x="20" y="188" width="260" height="44" rx="8" class="fx-box"/>
<text x="150" y="207" text-anchor="middle" class="fx-t">原始交易 = 0x02 ‖ rlp(字段, y, r, s)</text>
<text x="150" y="224" text-anchor="middle" class="fx-t-sm">116 字节：0x02f871…</text>
<rect x="320" y="188" width="120" height="44" rx="8" class="fx-box2"/>
<text x="380" y="215" text-anchor="middle" class="fx-t-b">keccak256</text>
<rect x="480" y="188" width="180" height="44" rx="8" class="fx-ok"/>
<text x="570" y="207" text-anchor="middle" class="fx-t-b">交易哈希</text>
<text x="570" y="224" text-anchor="middle" class="fx-t-sm">0x9116…e632</text>
<line x1="150" y1="42" x2="187" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="340" y1="42" x2="377" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="500" y1="42" x2="537" y2="42" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="600" y1="64" x2="600" y2="101" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="540" y1="126" x2="503" y2="126" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="360" y1="148" x2="220" y2="185" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="85" y1="64" x2="85" y2="185" class="fx-line-muted fx-dash" marker-end="url(#transactions-ah)"/>
<text x="92" y="130" class="fx-t-sm">同样的字段</text>
<line x1="280" y1="210" x2="317" y2="210" class="fx-line" marker-end="url(#transactions-ah)"/>
<line x1="440" y1="210" x2="477" y2="210" class="fx-line" marker-end="url(#transactions-ah)"/>
</svg>
<figcaption>图 1 · 两个哈希，两种用途。签名哈希覆盖 9 个字段、不含签名（被签的就是它）；交易哈希覆盖全部 116 个原始字节、包括签名（它是这笔交易在区块浏览器上的名字）。</figcaption>
</figure>

要被哈希、被签名，这张表必须以**唯一**的方式变成字节——否则两个节点可能把同一张表编码成不同的样子，算出不同的哈希。以太坊执行层用的是 **RLP**（Recursive Length Prefix，递归长度前缀）：每个字段都写成“我有多长，然后是我自己”，整个列表也照此处理。逐步走一遍雷米的真实字节，看每个前缀怎样预告后面有多长：

::demo[transactions-bytes]

> [!THINK] 交易里没有“from”字段。那节点怎么知道是雷米发的？如果马洛里把 value 翻转一个比特，又会怎样？
> 先猜，再点开答案。
> ---
> 节点用这些字段重新算出签名哈希，再用 \((y, r, s)\) 做公钥恢复（`ecrecover`）：得到一个公钥，它对应的地址是 `0xF4Fc…0fd8`，也就是雷米。如果马洛里翻转了 `value` 的一个比特，签名哈希就变了，恢复出来的是另一个几乎随机的公钥，“发送方”变成一个付不起钱的空账户——交易被拒绝。核对的人不需要知道雷米的私钥；没有私钥的人，改不了一个字节。

> [!REMI] 雷米真正签的是什么
> 雷米的钱包显示的是一个友好的界面：“在 Base 上向 0x427a…9081 发送 0.005 ETH，网络费 < 0.01 美元”。私钥真正签下的，是 48 字节消息 `0x02ee8221…80c0` 的 32 字节签名哈希 `0x7917512d…65fdeeef`。钱包的职责，就是保证界面上写的和这些字节说的是同一件事——而钓鱼攻击想打破的恰恰就是这一点（见 [[staying-safe]]）。

这一课拆成六块：

- ① EIP-1559 交易的字段
- ② RLP：写字节的唯一方式
- ③ 签名哈希、签名与交易哈希
- ④ 类型信封与五种交易类型
- ⑤ calldata、合约创建、访问列表与 Gas 上限
- ⑥ 现状（2026 年）

## @mechanics

### ① EIP-1559 交易的字段

类型 2 交易（EIP-1559，2021 年 8 月伦敦升级起上线）有九个内容字段，后面跟着三个签名字段。所有整数都是无符号、大端序：

- **`chainId`**——在哪条链上有效（1 是以太坊，8453 是 Base，84532 是 Base Sepolia……）。
- **`nonce`**——必须等于发送方账户的 nonce（见 [[accounts-state]]）。
- **`maxPriorityFeePerGas`** 和 **`maxFeePerGas`**——两个以“wei 每单位 Gas”计的上限。实际收多少，由区块的基础费决定；算术见 [[gas-eip1559]]。
- **`gasLimit`**——这笔交易最多能消耗的 Gas；它是上限，不是价格。
- **`to`**——一个 20 字节地址；为空则表示创建合约（见 ⑤）。
- **`value`**——要转的 wei，\(1\ \text{ETH} = 10^{18}\) wei。
- **`data`**——任意字节：调用合约时是 calldata，部署时是初始化代码，纯转账时为空。
- **`accessList`**——交易承诺会碰到的地址和存储插槽（见 ⑤）。
- **`yParity`、`r`、`s`**——ECDSA 签名：\(r\) 和 \(s\) 是 32 字节的数，\(y \in \{0, 1\}\) 说明用的是两个候选点中的哪一个，这样才能把公钥恢复出来。

### ② RLP：写字节的唯一方式

RLP 只认两样东西：**字节串**和**列表**（元素是字节串或列表）。长度为 \(|x|\) 的字节串 \(x\) 编码为

$$
\text{rlp}(x) =
\begin{cases}
x & \text{若 } |x| = 1 \text{ 且 } x < \texttt{0x80} \\
(\texttt{0x80} + |x|) \,\|\, x & \text{若 } |x| \le 55 \\
(\texttt{0xb7} + |L|) \,\|\, L \,\|\, x & \text{若 } |x| > 55
\end{cases}
$$

其中 \(\|\) 表示拼接，\(L\) 是把长度 \(|x|\) 写成的大端序数字（所以 \(|L|\) 是长度本身要占几个字节）。列表的规则相同，作用在各元素编码拼起来的内容上：内容不超过 55 字节时基数是 `0xc0`，超过时是 `0xf7`。**整数**写成大端序、去掉前导零，而零就是空字符串。

> [!EXAMPLE] 雷米的字段，一个前缀一个前缀地看
> - `chainId` 8453 = `0x2105`，两个字节：前缀 \(\texttt{0x80} + 2 = \texttt{0x82}\) → `822105`。
> - `nonce` 0 → 空字符串 → `80`。
> - `gasLimit` 21,000 = `0x5208` → `825208`。
> - `value` 5,000,000,000,000,000 = `0x11c37937e08000`，七个字节 → `87 11c37937e08000`。
> - `to` 20 个字节 → 前缀 \(\texttt{0x80} + 20 = \texttt{0x94}\)，然后是萨姆的地址。
> - 整个列表 113 字节，超过 55，所以列表头是 \(\texttt{0xf7} + 1 = \texttt{0xf8}\)（“长度占一个字节”），后面跟 \(113 = \texttt{0x71}\)：**`f871`**——这就是雷米原始字节在类型字节 `02` 之后那个著名的开头。

自己试试边界情况——127 和 128、55 字节和 56 字节的字符串、空列表和零：

::demo[transactions-rlp]

为什么不用 JSON？因为 JSON 允许同一份数据有很多种写法（空格、键的顺序、`"0x05"` 还是 `5`），而签名必须覆盖**唯一**的一串字节。RLP 对每个值只有一种合法编码；客户端会拒绝不规范的写法，比如带前导零字节的整数。同一个编码器还用来构造账户记录（见 [[accounts-state]]）和合约地址（`rlp([sender, nonce])`）。共识层用的是另一种格式 SSZ，但钱包在执行层签下的一切，仍然是 RLP。

### ③ 签名哈希、签名与交易哈希

私钥签的，是类型字节加上九个内容字段的 RLP 编码的哈希：

$$
\text{sighash} = \text{keccak256}\big(\texttt{0x02} \,\|\, \text{rlp}([\text{chainId}, \text{nonce}, \dots, \text{accessList}])\big)
$$

其中列表按 ① 的顺序装着九个字段。对雷米来说，这条消息是 48 字节（`02`，列表头 `ee` = \(\texttt{0xc0} + 46\)，然后是 46 字节的字段），它的哈希是 `0x7917512d5212b8c409a719dbd2f24c2947466bb4504e92b2f203c0ba65fdeeef`。secp256k1 上的 ECDSA（见 [[signatures]]）把这个哈希和雷米的私钥变成 \((y, r, s)\)。签好的交易就是

$$
\begin{aligned}
\text{raw} &= \texttt{0x02} \,\|\, \text{rlp}([\,\underbrace{\text{chainId}, \dots, \text{accessList}}_{9 \text{ 个字段}},\ y,\ r,\ s\,]) \\
\text{txHash} &= \text{keccak256}(\text{raw})
\end{aligned}
$$

其中对雷米而言 \(y = 0\)，\(r = \) `0x9917…4393`，\(s = \) `0x5f9a…2cf8`。原始交易共 116 字节，哈希是 **`0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632`**——这就是雷米这笔交易在每个区块浏览器上的名字；钱包签完名的那一刻它就确定了，那时还没有任何节点见过它。

核对是倒着走的。节点解码原始字节，用九个字段重建签名哈希，再从 \((\text{sighash}, y, r, s)\) 恢复出公钥 \(Q\)；发送方就是 \(\text{keccak256}(Q)\) 的后 20 字节。三条规则保证这一套站得住：

- **低 \(s\)。**对任何有效的 \((r, s)\)，\((r, n - s)\) 也同样有效（\(n\) 是曲线的阶）。自 EIP-2（2016 年）起，以太坊只接受 \(s \le n/2\)；雷米的 \(s\) 符合要求。没有这条规则，任何人都能把 \(s\) 翻过来，发布一份交易哈希不同的第二个有效副本。
- **链 ID 被签了进去。**它在签名哈希里，所以 Base 上的签名不能拿到以太坊或 Base Sepolia 上重放。
- **nonce 被签了进去。**它和账户计数器一起，让每个签名只能用一次（见 [[accounts-state]]）。

> [!DEEP] 为什么哈希不是交易在所有意义上的“身份”
> 不同的原始字节，哈希一定不同；但*同一笔付款*可以有好几个哈希：用更高的手续费重新签名（即替换，见 [[tx-lifecycle]]）会产生新的字节和新的哈希，而 nonce 不变。所以钱包追踪待定付款用的是（发送方, nonce），而不只是哈希；区块浏览器也可能把你最初的那个哈希显示为“已丢弃并被替换”。

### ④ 类型信封与五种交易类型

2021 年之前，每笔交易都是一个光秃秃的 RLP 列表。EIP-2718 引入了一个**信封**：`TransactionType ‖ TransactionPayload`，类型是一个 `0x00` 到 `0x7f` 之间的字节。RLP 列表的第一个字节总是 `0xc0` 或更大，所以解码器只看第一个字节，就知道自己面对的是哪一种：

<figure>
<svg viewBox="0 0 680 158" role="img" aria-label="原始交易的第一个字节决定了它的格式">
<rect x="40" y="46" width="300" height="36" rx="6" class="fx-hl"/>
<text x="190" y="69" text-anchor="middle" class="fx-t-b">0x00–0x7f · 类型化交易</text>
<rect x="340" y="46" width="150" height="36" rx="6" class="fx-box2"/>
<text x="415" y="69" text-anchor="middle" class="fx-t-sm">0x80–0xbf · 不使用</text>
<rect x="490" y="46" width="150" height="36" rx="6" class="fx-btc"/>
<text x="565" y="69" text-anchor="middle" class="fx-t-b">0xc0–0xff · 旧式</text>
<text x="40" y="32" class="fx-t-sm">原始交易的第一个字节</text>
<line x1="45" y1="82" x2="45" y2="102" class="fx-line-hl"/>
<text x="40" y="118" class="fx-t-sm">02 f871… → 雷米的类型 2 交易</text>
<line x1="621" y1="82" x2="621" y2="102" class="fx-line-btc"/>
<text x="640" y="118" text-anchor="end" class="fx-t-sm">f86b… → 同一笔付款的旧式版本</text>
<text x="40" y="146" class="fx-t-sm">类型：0x01 访问列表 · 0x02 EIP-1559 · 0x03 blob · 0x04 设置代码 · 0x06 帧交易（计划中）</text>
</svg>
<figcaption>图 2 · 类型信封。第一个字节小于 0x80，就是类型编号；大于等于 0xc0，就是老式的 RLP 列表。雷米的交易以 0x02 开头；同一笔付款若签成旧式交易，则以 0xf8 开头。</figcaption>
</figure>

| 类型 | 名称（EIP） | 新增了什么 | 用途 |
|---|---|---|---|
| 0 | 旧式（EIP-155） | `gasPrice`；链 ID 藏在 `v` 里 | 老钱包和老工具 |
| 1 | 访问列表（EIP-2930） | `accessList`、`chainId` 字段 | 如今很少用 |
| 2 | 费用市场（EIP-1559） | 用两个费用上限代替一个价格 | 几乎所有用户交易 |
| 3 | blob（EIP-4844，Dencun，2024 年 3 月） | `maxFeePerBlobGas`、`blobVersionedHashes`；`to` 不能为空 | Rollup 发布数据（见 [[data-availability]]） |
| 4 | 设置代码（EIP-7702，Pectra，2025 年 5 月） | 一串签过名的委托 `authorizationList` | 让外部账户当智能账户用（见 [[account-abstraction]]） |

blob 交易的 blob 本身是作为“边车”（sidecar）跟在交易旁边传播的；被签名的内容里只有它们 32 字节的版本化哈希。所以 blob 大约 18 天后可以删掉，而不会让任何交易哈希失效。

**EIP-155 与旧式交易的 `v`。**旧式交易没有 `chainId` 字段，于是 EIP-155 把链 ID 折进了签名的恢复值：

$$
v = 35 + 2 \times \text{chainId} + y
$$

其中 \(y \in \{0,1\}\) 是奇偶位，\(\text{chainId}\) 是链 ID。如果把雷米这笔付款签成 Base 上的旧式交易，得到 \(y = 1\)，\(v = 35 + 2 \times 8{,}453 + 1 = 16{,}942\)（`0x422e`），长 109 字节，以 `0xf86b` 开头，哈希是 `0x1792…3dc6`——同一笔付款，却是一笔完全不同的交易。不带链 ID 的旧式交易（\(v = 27\) 或 \(28\)）按共识规则仍然有效，但大多数 RPC 节点默认拒绝转发它们。

> [!HISTORY] 链 ID 为什么被写进签名
> 2016 年 7 月，The DAO 分叉把以太坊一分为二：ETH 和 ETC，两条链上的账户和私钥完全相同。为一条链签的交易，在另一条链上也同样有效，于是有人在一条链上转了币，却看到同一笔转账在另一条链上被重放。2016 年 11 月激活的 EIP-155 把链 ID 放进了被签名的内容。此后的每一条链，包括 Base，都有一个独一无二的链 ID，原因正在于此。

### ⑤ calldata、合约创建、访问列表与 Gas 上限

**calldata。**萨姆付给雷米的那笔款是一次合约调用，而不是 ETH 转账：`to` 是 USDC 合约，`value` 是 0，`data` 装着 68 个字节（编码规则见 [[abi-calldata]]）：

```text
a9059cbb                                   transfer(address,uint256)
000000000000000000000000f4fc10bfb8d46b47   to = Remi (padded
e50a392c1609a61611200fd8                   to 32 bytes)
0000000000000000000000000000000000000000   amount = 25,000,000
0000000000000000017d7840                   (0x17d7840)
```

用萨姆的教学密钥为 Base 签名后，整笔交易长 178 字节，哈希是 `0x7e9d…8d4b`。

**固有 Gas。**在任何代码运行之前，一笔交易要先为“自己是一笔交易”付费：

$$
g_0 = 21{,}000 + 16\,n_{\neq 0} + 4\,n_{0} + 2{,}400\,A + 1{,}900\,K
$$

其中 \(n_{\neq 0}\) 和 \(n_0\) 分别是 `data` 里非零字节和零字节的个数，\(A\) 是访问列表里的地址数，\(K\) 是存储键数。创建合约还要再加 32,000，外加初始化代码每 32 字节一个字（word）2 Gas。

> [!EXAMPLE] 萨姆那 68 字节的 calldata
> 其中 28 个非零字节、40 个零字节：\(g_0 = 21{,}000 + 16 \times 28 + 4 \times 40 = 21{,}000 + 448 + 160 = 21{,}608\) Gas——这时 USDC 合约还一条指令都没执行。自 Pectra 起，EIP-7623 还给数据密集型交易设了一个下限：\(21{,}000 + 10 \times (n_0 + 4\,n_{\neq 0})\)，这里是 \(21{,}000 + 10 \times 152 = 22{,}520\)；交易按“标准 Gas”和“下限”中较大的那个付费。萨姆的调用会执行不少代码，所以这个下限用不上；[[gas-eip1559]] 会展示它什么时候起作用。

**合约创建。**如果 `to` 为空，`data` 就是初始化代码：节点运行它，它返回的内容成为新合约的代码，存放在 `keccak256(rlp([sender, nonce]))[12:]`（见 [[accounts-state]]）。没有专门的“部署”交易类型——部署就是一笔发给“没有人”的交易。

**访问列表。**自 EIP-2929（2021 年）起，第一次碰一个账户要 2,600 Gas，第一次碰一个存储插槽要 2,100（“冷”访问），之后再碰只要 100（“热”访问）。访问列表按每个地址 2,400、每个插槽 1,900 预先声明它们，让它们一开始就是热的——每项大约省 100 Gas，而且前提是交易真的会碰到它们。今天这只是个小优化；Glamsterdam 计划中的*区块级*访问列表（EIP-7928）是另一套机制，目标是并行执行。

**Gas 上限。**`gasLimit` 给工作量封顶。如果执行中途用完，所做的一切都会回滚，而整个上限照付。自 Fusaka（2025 年 12 月 3 日）起，任何交易的上限都不能超过 \(2^{24} = 16{,}777{,}216\) Gas（EIP-7825），所以哪怕最大的交易，也最多只能填满 6,000 万 Gas 区块的约 28%。

### ⑥ 现状（2026 年）

> [!FACT] 截至 2026 年 9 月的交易格式
> - 类型 2 是以太坊及其 L2 上普通用户的默认格式；类型 3 承载 Rollup 数据；类型 4 正在普及：BundleBear 在其追踪的各条链上共统计到 1.078 亿笔设置代码交易，其中 685 万笔在以太坊主网（2026 年 9 月 27 日）。
> - 正在生效的限制：每笔交易 16,777,216 Gas（EIP-7825），每个 RLP 编码的区块 10 MiB（EIP-7934），均自 Fusaka 起。
> - 下一步：Glamsterdam（尚未上线；Sepolia 定于 2026 年 10 月 6 日，主网目标 2026 年第四季度）会重新定价固有 Gas（EIP-2780），并加入区块级访问列表。计划于 2027 年的 Hegotá 预定加入**类型 0x06 的“帧交易”**（EIP-8141，草案）：原生账户抽象，也是在量子计算机到来之前摆脱“只能用 ECDSA 签名”的预定路径。

交易格式是一层层叠加起来的——每个大想法添一种新类型——而核心始终不变：规范的字节、覆盖它们的签名、对结果取的哈希。这一阶段接下来的一切，从手续费到区块构建，都在这些字节上运作。

## @analogy
把一笔交易想成一张银行转账单：上面印着含义固定的格子，每个格子开头有个小数字，说明格子里有几个字符。你填上国家代码（链 ID）、支票编号（nonce）、愿付的最高手续费、收款人、金额和备注。然后你不用墨水签名，而是给整张单子取一个指纹，再用一枚只有你的手才能按出来的印章封住这个指纹。银行从不问你叫什么：它看一眼印章，印章本身就会暴露是谁的手按的。回执上印的单号，是整张单子*连同印章*的指纹。

对应关系很贴切：标着长度的格子是 RLP，指纹是签名哈希，印章是 ECDSA 签名，“印章暴露是谁的手”是公钥恢复，单号是交易哈希。一张为 Base 盖章的单子，拿到以太坊的网点去毫无用处，因为国家代码被封在印章底下。

类比失效的地方：真实的银行可以给你打电话、撤销错误、接受一张稍微有点污渍的单子。这里什么都不会被原谅——错一个字节，要么签名者换人，要么交易失效——也没有柜员可问；几千台机器机械地核对印章。而且和纸不同，同一张单子谁都能完美复制；阻止副本被再次使用的，只有 nonce。

## @misconceptions
- **“交易的 from 字段里写着我的地址。”** —— 根本没有这个字段。每个节点都从签名里恢复出发送方，所以交易没法在“谁发的”这件事上撒谎。
- **“交易哈希要等上链之后才有。”** —— 它就是签好名的字节的 keccak256，钱包签完的一瞬间就知道了。上链（被收录）带来的是区块号和收据。
- **“Gas 上限就是我要付的钱。”** —— 它是上限。你付的是实际消耗的 Gas 乘以实际价格；上限里没用到的部分从不扣除（除非执行把 Gas 用光了）。
- **“地址一样，所以我在 Base 上的签名在以太坊上也能用。”** —— 链 ID 在被签的哈希里。同一把私钥在各条链上控制同一个地址，但每个签名只在一条链上有效。
- **“RLP 不过是另一种 JSON。”** —— RLP 没有字段名，每个值只有一种合法编码；正是这种唯一性，让哈希和签名有了确定的含义。

## @takeaways
- 一笔类型 2 交易 = 九个字段（chainId、nonce、两个费用上限、gasLimit、to、value、data、accessList）+ 一个签名（yParity、r、s）；没有“from”字段。
- RLP 把每个字节串和列表写成“长度，然后内容”，而且只有一种规范编码；雷米的原始字节以 `02 f871` 开头，因为列表长 113 字节。
- 签名哈希覆盖 `0x02 ‖ rlp(9 个字段)`；交易哈希覆盖包括签名在内的全部原始字节——雷米的是 `0x9116…e632`。
- EIP-2718 的类型：0 旧式（链 ID 藏在 `v` 里）、1 访问列表、2 EIP-1559、3 blob、4 设置代码；0x06 帧交易在计划中。
- 固有 Gas = 21,000 + calldata 每字节 16/4（创建合约和访问列表另计），再受 EIP-7623 下限约束；任何交易都不能超过 \(2^{24}\) Gas。

## @quiz
1. 为什么以太坊交易不需要“from”字段？
   - [ ] 因为发送方被写进了区块头
   - [x] 因为每个节点都能从签名和被签的字段中恢复出发送方的公钥，进而得到地址
   - [ ] 因为你发给的 RPC 节点会替你补上地址
   - [ ] 因为 nonce 就能唯一标识发送方
   > 公钥恢复把（签名哈希, y, r, s）变成一个公钥，它的哈希给出地址。自己声明的字段可以撒谎，恢复出来的不能；顺便还省了 20 个字节。
2. 整数 1,024 的 RLP 编码是什么？
   - [ ] `0x0400`
   - [ ] `0x80`
   - [x] `0x820400`
   - [ ] `0xc20400`
   > 1,024 是 `0x0400`，两个字节、没有前导零，所以是短字符串：前缀 \(\texttt{0x80} + 2 = \texttt{0x82}\)，再跟两个字节。`0xc2…` 是列表。
3. 马洛里拿到雷米签给 Base 的交易，把完全相同的字节提交到以太坊主网——雷米在主网上也有 ETH。会发生什么？
   - [ ] 执行成功，因为两条链上私钥和地址都一样
   - [ ] 只有当雷米在主网上的 nonce 也是 0 时才会执行
   - [ ] 被收录但会回滚，雷米要付一笔手续费
   - [x] 被拒绝：签名里的链 ID 是 8453，改掉它就会改变恢复出的签名者
   > 链 ID 在签名哈希里。主网节点看到链 ID 8453 就会拒绝；如果马洛里把它改成 1，签名就会恢复出另一个空地址。
4. 交易哈希 `0x9116…e632` 覆盖了什么？
   - [ ] 和签名哈希一样，只覆盖九个内容字段
   - [x] 全部 116 个原始字节，包括类型字节和签名
   - [ ] 字段加上它被收录的区块号
   - [ ] 只覆盖签名
   > 交易哈希是签好名的原始字节的 keccak256，所以它在上链前就存在，重新签名就会改变。不含签名的，是签名哈希。
5. 萨姆那笔 USDC `transfer` 的 calldata 有 68 字节：28 个非零、40 个零。不计执行，按标准定价的固有 Gas 是多少？
   - [ ] 21,000
   - [ ] 22,088
   - [x] 21,608
   - [ ] 22,520
   > \(21{,}000 + 16 \times 28 + 4 \times 40 = 21{,}608\)。22,520 是同样数据的 EIP-7623 下限，只有当它超过包括执行在内的标准总量时才适用；22,088 则是把每个字节都按 16 算了。
6. 一笔原始交易以字节 `0xf8` 开头。它是哪一种？
   - [ ] 类型 2 的 EIP-1559 交易
   - [ ] blob 交易
   - [x] 旧式交易：这些字节是一个光秃秃的 RLP 列表
   - [ ] 无效交易，因为类型最多只到 0x7f
   > 0xc0 及以上的字节是 RLP 列表的开头，旧式交易正是这个样子。类型化交易以类型字节（0x01–0x04）开头，后面才是 RLP 列表。

## @further
- [EIP-2718：类型化交易信封](https://eips.ethereum.org/EIPS/eip-2718) —— 一字节的类型前缀，以及旧式列表为什么仍能被解码。
- [EIP-1559：费用市场改革](https://eips.ethereum.org/EIPS/eip-1559) —— 类型 2 的字段和精确的签名载荷。
- [EIP-155：简单的重放攻击防护](https://eips.ethereum.org/EIPS/eip-155) —— 旧式交易 `v` 值里的链 ID。
- [ethereum.org：递归长度前缀（RLP）序列化](https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/) —— 编码规则和算例。
- [EIP-7825：交易 Gas 上限](https://eips.ethereum.org/EIPS/eip-7825) —— Fusaka 启用的 \(2^{24}\) 单笔交易上限。
- [EIP-8141：帧交易](https://eips.ethereum.org/EIPS/eip-8141) —— 计划进入 Hegotá 的类型 0x06 草案。

## @next
雷米的单子上写着“每单位 Gas 最多 0.012 gwei”，可在 Base 上雷米只付了一半——而同一张单子在以太坊 L1 上根本进不了区块。价格由谁定？以太坊为什么要把其中大部分销毁？又是什么让它一个区块就涨 12.5%？[[gas-eip1559]] 用精确的公式来回答。
