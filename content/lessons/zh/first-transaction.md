---
id: first-transaction
prereqs: what-is-blockchain, why-crypto, wallets-keys
demo: first-transaction
---

# 你的第一笔交易：Gas、确认与区块浏览器

## @hook
萨姆付 25 USDC 买下 Harbor（港湾）的抢先体验通行证，雷米回赠 0.005 ETH 表示感谢。两个钱包里各点一下。雷米这一下背后是：一段 116 字节的签名消息、一个排序器、每两秒一个区块，以及 126 gwei 的手续费——大约万分之三美元。这一课跟着一笔交易，从按钮一路走到区块浏览器。

## @bridge
在 [[wallets-keys]] 里，雷米有了钥匙和地址。现在钥匙要做它唯一的工作：授权修改共享状态。这一课落在第 ① 个观念：状态（一笔交易就是一次状态转换：之前的余额，之后的余额），同时落在第 ③ 个观念：所有权（只有雷米钥匙的签名才能动雷米的 ETH）。这一课停留在钱包和浏览器展示给你的层面；[[transactions]] 和 [[gas-eip1559]] 会把同样的字节再拆开来看。

## @intuition
**交易**（transaction）是一条签了名的指令：“从我的账户做这件事，我愿意为此付这么多。”它更像一张签名支票，而不是银行应用里的一次点击。支票上有流水号、收款人、金额和签名；交易也有这些，外加两样纸质支票从来不需要的东西：它在哪个网络上有效，以及“邮费”最多付多少。

Harbor 的故事从两笔交易开始，而且它们属于不同的类型：

- **萨姆的付款是一次合约调用。** USDC 不是 Base 的原生币，而是 USDC 智能合约里的一张余额表。所以萨姆的交易发*给 USDC 合约*，携带 0 ETH，数据字段里写着一条简短的指令：“`transfer`（转账）25 USDC 给雷米”。合约随后修改自己那张表（见 [[erc20]]）。
- **雷米的回赠是一次普通的价值转账。** ETH 是 Base 的原生币，直接记在每个账户上。雷米的交易发*给萨姆的地址*，携带 0.005 ETH，数据字段为空。

不管哪种，交易走过的路都一样，见图 1。钱包先把字段填好，请雷米确认；再用雷米的私钥签名，得到一串固定的字节，这串字节的哈希就是交易的 ID；然后把字节交给一个 **RPC 节点**——一台负责和网络对话的服务器。在 Base 上，字节被送到**排序器**（sequencer）：唯一一个负责给 Base 交易排序、每 2 秒出一个区块的运营方。之后，任何人在**区块浏览器**（block explorer，一个为链上数据建索引的网站）里查这个哈希，都能看到结果。在以太坊本身（L1）上，路要长一些：一个公开的等候区**内存池**（mempool），区块构建者，以及每个 12 秒插槽选出的一位提议者（见 [[tx-lifecycle]]）。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="雷米这笔交易的旅程：钱包、RPC 节点、Base 排序器、Base 区块、提交到以太坊的批次、区块浏览器">
<defs><marker id="first-transaction-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="30" width="112" height="56" rx="8" class="fx-hl"/><text x="70" y="53" text-anchor="middle" class="fx-t-b">雷米的钱包</text><text x="70" y="72" text-anchor="middle" class="fx-t-sm">填写 + 签名</text>
<rect x="150" y="30" width="112" height="56" rx="8" class="fx-box"/><text x="206" y="53" text-anchor="middle" class="fx-t-b">RPC 节点</text><text x="206" y="72" text-anchor="middle" class="fx-t-sm">sendRawTransaction</text>
<rect x="286" y="30" width="112" height="56" rx="8" class="fx-btc"/><text x="342" y="53" text-anchor="middle" class="fx-t-b">排序器</text><text x="342" y="72" text-anchor="middle" class="fx-t-sm">给交易排序</text>
<rect x="422" y="30" width="112" height="56" rx="8" class="fx-box"/><text x="478" y="53" text-anchor="middle" class="fx-t-b">Base 区块</text><text x="478" y="72" text-anchor="middle" class="fx-t-sm">每 2 秒一个</text>
<rect x="558" y="30" width="108" height="56" rx="8" class="fx-ok"/><text x="612" y="53" text-anchor="middle" class="fx-t-b">区块浏览器</text><text x="612" y="72" text-anchor="middle" class="fx-t-sm">按哈希查询</text>
<line x1="126" y1="58" x2="148" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="262" y1="58" x2="284" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="398" y1="58" x2="420" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/><line x1="534" y1="58" x2="556" y2="58" class="fx-line" marker-end="url(#first-transaction-ah)"/>
<text x="70" y="104" text-anchor="middle" class="fx-t-sm fx-mono">116 字节</text><text x="70" y="119" text-anchor="middle" class="fx-t-sm fx-mono">哈希 0x9116…e632</text>
<text x="342" y="104" text-anchor="middle" class="fx-t-sm">约 200 毫秒预确认</text>
<line x1="478" y1="86" x2="478" y2="158" class="fx-line fx-dash" marker-end="url(#first-transaction-ah)"/><text x="486" y="128" class="fx-t-sm">许多交易打成一批，以 blob 提交</text>
<rect x="286" y="160" width="380" height="56" rx="8" class="fx-box2"/><text x="476" y="183" text-anchor="middle" class="fx-t-b">以太坊 L1</text><text x="476" y="202" text-anchor="middle" class="fx-t-sm">12 秒一个插槽 · 约 12.8 分钟后最终确定</text>
<rect x="14" y="160" width="248" height="56" rx="8" class="fx-box2 fx-dash"/><text x="138" y="183" text-anchor="middle" class="fx-t-b">若直接在 L1 上发</text><text x="138" y="202" text-anchor="middle" class="fx-t-sm">内存池 → 构建者 → 提议者</text>
<text x="340" y="240" text-anchor="middle" class="fx-t-sm">真实路径的示意（Base，2026 年 9 月）</text>
</svg>
<figcaption>图 1 · 雷米回赠的旅程。交易还没离开手机，钱包就已经知道它的哈希。Base 的排序器在不到一秒内给它排好序；稍后，它所在的整批交易被写进以太坊，这才让它和以太坊一样终局。</figcaption>
</figure>

> [!REMI] 交易前后的余额
> 示意性的起始余额（Base 上）：雷米 0.02 ETH；萨姆 0.01 ETH 和 100 USDC。萨姆先付款：萨姆的 USDC 降到 75，雷米的升到 25，萨姆的 ETH 扣掉约千分之一美元的手续费。然后雷米回赠：雷米的 ETH 变成 \(0.02 - 0.005 - 0.000000126 = 0.014999874\) ETH（最后一项是手续费，未计很小的 L1 数据费），萨姆的 ETH 增加 0.005。这个故事里的每一行，都是一次状态转换，每个 Base 节点都会重新执行并达成一致。

> [!THINK] 萨姆有 100 USDC，但一点 ETH 都没有。萨姆能付给雷米 25 USDC 吗？
> 先判断，再点开答案。
> ---
> 不能。Base 上任何交易的手续费都用 ETH（链的原生币）支付，哪怕要转的是 USDC。ETH 余额为零，钱包连转账都提交不了。这就是萨姆的起始余额里有 0.01 ETH 的原因，也是第 ⑥ 部分列出的经典新手错误之一。带代付方（paymaster）的智能钱包可以消除这道门槛（见 [[account-abstraction]]）。

这一课拆成六块：

- ① 里面有什么：一笔交易的字段
- ② 签名：从字段到 116 个字节和一个哈希
- ③ 手续费：实际消耗 Gas × (基础费 + 小费)
- ④ 从广播到最终性：Base 与 L1 上的确认
- ⑤ 读懂区块浏览器的页面
- ⑥ 新手常犯的错，以及 2026 年的现状

## @mechanics

### ① 里面有什么：一笔交易的字段

雷米的钱包构造的是一笔 EIP-1559 交易（类型 2，自 2021 年起的标准类型）。下面是它的全部字段和雷米填的值：

| 字段 | 雷米的回赠 | 萨姆的付款 | 含义 |
|---|---|---|---|
| `chainId` | 8453 | 8453 | 网络：8453 是 Base（以太坊是 1，Base Sepolia 是 84532） |
| `nonce` | 0 | 0 | 本账户的交易计数器：0 = 在 Base 上的第一笔 |
| `maxPriorityFeePerGas` | 1,000,000 wei | 1,000,000 wei | 每单位 Gas 的小费：0.001 gwei |
| `maxFeePerGas` | 12,000,000 wei | 12,000,000 wei | 每单位 Gas 最多付多少（含小费）：0.012 gwei |
| `gasLimit` | 21,000 | 60,000 | 这笔交易最多能用多少 Gas（Gas 上限） |
| `to` | 萨姆 `0x427a…9081` | USDC `0x8335…2913` | 收款人，或要调用的合约 |
| `value` | 5,000,000,000,000,000 wei | 0 | 转出的 ETH，以 wei 计 |
| `data` | 空 | 68 字节 | 给合约的指令 |
| `accessList` | 空 | 空 | 可选的 Gas 优化 |

有两样东西是故意没有的。**没有 `from` 字段**：发送者是从签名里恢复出来的，所以没法伪造。萨姆的字段表里也**没有代币金额**，只有 `data` 里的字节。

**单位。** 链上的 ETH 金额是以 **wei** 为单位的整数，手续费则用 **gwei** 报价：

$$
1\ \text{ETH} = 10^{9}\ \text{gwei} = 10^{18}\ \text{wei}, \qquad 0.005\ \text{ETH} = 5 \times 10^{15}\ \text{wei}
$$

其中 gwei（“吉 wei”）只是一个方便表示 Gas 单价的量级。USDC 用 6 位小数而不是 18 位，所以 25 USDC 是 \(25 \times 10^{6} = 25{,}000{,}000\) 个最小单位，十六进制写作 `0x17d7840`。

**萨姆那 68 字节的数据。** 前 4 个字节 `0xa9059cbb` 选中函数 `transfer(address,uint256)`；后面是两个 32 字节的“字”：补零后的雷米地址，以及金额：

```text
a9059cbb
000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8
00000000000000000000000000000000000000000000000000000000017d7840
```

\(4 + 32 + 32 = 68\) 字节。这些字怎样排布，是 [[abi-calldata]] 的主题。

**nonce** 值得单独说一句。它是每个账户的计数器：第一笔交易用 0，下一笔用 1，依次类推，中间不能有空缺。它让每笔签好的交易只能被使用一次（复制品无法被重放），也强制了顺序：nonce 为 1 的交易要等 nonce 为 0 的那笔上链之后才能上链。**链 ID** 在不同网络之间做同样的事：为 Base（8453）签的交易在以太坊（1）上无效，所以谁也没法把雷米的付款拿到另一条雷米也有 ETH 的链上重放（EIP-155）。

### ② 签名：从字段到 116 个字节和一个哈希

钱包按固定顺序用一种叫 RLP 的编码把字段序列化，前面加上类型字节 `0x02`，再用 Keccak-256 求哈希。这个**签名哈希**，就是私钥要签的东西：

- 未签名的字节（48 字节）：`0x02ee82210580830f4240…80c0`
- 签名哈希：`0x7917512d…65fdeeef`
- 签名：\(y = 0\)，\(r\) = `0x99170ff5…9a0a4393`，\(s\) = `0x5f9a751a…a830542cf8`

把签名接在同一张列表后面，再编码一次，结果就是**原始交易**（raw transaction），116 个字节，以 `0x02f87182210580830f4240…` 开头。它的 Keccak-256 哈希就是**交易哈希**，也就是你在浏览器里查的那个 ID：

$$
\text{交易哈希} = \text{keccak256}\big(\texttt{0x02} \,\|\, \text{rlp}([\,\text{chainId}, \dots, \text{accessList},\ y,\ r,\ s\,])\big)
$$

其中 \(\|\) 表示字节拼接，rlp 是序列化编码，省略号代表 ① 里按固定顺序排列的字段，\((y, r, s)\) 是签名（见 [[signatures]]）。

> [!EXAMPLE] 雷米的交易，真实计算
> 用雷米的教学密钥（公开可见，切勿存入资金）签名后，这笔回赠是 116 个字节，哈希为 **`0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632`**。任何人解码这些字节，只凭 \((y, r, s)\) 就能恢复出发送者 `0xF4Fc…0fd8`。萨姆的 USDC 付款用萨姆的教学密钥签名（nonce 0，Gas 上限 60,000），是 178 个字节，哈希为 `0x7e9da2a8…abedc8d4b`。改动任何一个字段，哪怕只差 1 wei，签名和哈希都会彻底改变。

由此有两个实际的后果。钱包在广播**之前**就知道哈希，所以能立刻给你一个链接；如果交易始终没有上链，这个链接就永远查不到东西。另外，因为签名覆盖了每一个字段，路上的任何一方（RPC 服务商、排序器、构建者）都改不了收款人或金额，只能选择收录、拖延或丢弃这笔交易。逐字节的拆解在 [[transactions]] 里。

### ③ 手续费：实际消耗 Gas × (基础费 + 小费)

**Gas** 是工作量的计量单位。一笔普通的 ETH 转账永远正好消耗 21,000 Gas；合约调用消耗得更多，取决于它运行了多少代码。每单位 Gas 的价格由两部分组成：协议根据近期需求设定的**基础费** \(b\)（base fee），以及你额外开出的**小费** \(\tau\)（优先费，priority fee）。你实际支付的手续费是

$$
\text{手续费} = g \times (b + \tau), \qquad b + \tau \le \text{maxFeePerGas}
$$

其中 \(g\) 是实际消耗的 Gas，\(b\) 是收录这笔交易的区块的基础费，\(\tau\) 是小费；小费会被削减，保证总单价永远不超过你签下的 `maxFeePerGas`。上限里用不完的部分，一分都不会扣。

> [!EXAMPLE] 雷米在 Base 上付了多少，同样的转账在别处要多少
> - **Base（示意值，接近 2026 年 9 月的水平）：** \(b = 0.005\) gwei，\(\tau = 0.001\) gwei。手续费 \(= 21{,}000 \times 0.006 = 126\) gwei \(= 1.26 \times 10^{-7}\) ETH，按示意价 1 ETH = 2,700 美元约为 0.00034 美元。
> - **雷米最多可能付多少：** \(21{,}000 \times 0.012 = 252\) gwei，约 0.0007 美元。没用上的 126 gwei 从来没被扣走。
> - **以太坊 L1 平静期（2026 年 9 月 27 日的中位基础费 0.064 gwei，加 0.01 gwei 小费）：** \(21{,}000 \times 0.074 = 1{,}554\) gwei \(\approx 0.0000016\) ETH，约 0.004 美元。
> - **以太坊 L1 在 2021/2024 年那样的高峰期（50 gwei）：** \(21{,}000 \times 50 = 1{,}050{,}000\) gwei \(= 0.00105\) ETH，约 2.84 美元。

在 L2 上还有第二部分，而且很小：Base 把数据提交到以太坊所付费用的一份分摊。对一笔简单转账来说微不足道：2026 年 9 月 26 日，Base 当天的 L1 总成本约 357 美元，当天约 710 万笔交易，平均每笔 \(\$357 / 7{,}100{,}000 \approx \$0.00005\)（公式见 [[rollups]]）。

萨姆的 USDC 转账要运行 USDC 合约的代码，所以更费 Gas：在 Base 上大约 40,000–62,000（2026 年 9 月实测），按 0.006 gwei 计是 240–372 gwei，约 0.0006–0.001 美元。其中 21,608 Gas 在任何代码运行之前就已固定：任何交易都有的 21,000，加上 68 个数据字节的 608（40 个零字节每个 4 Gas，28 个非零字节每个 16 Gas）。萨姆设的 60,000 Gas 上限是余量：万一代码需要更多，交易就会因“Gas 耗尽”（out of gas）而失败，所有改动都被撤销，但**烧掉的 Gas 照样要付费——Gas 耗尽而失败时，烧掉的就是全部 60,000**。基础费去了哪里（L1 上燃烧，多数 L2 上由链方收取），以及它怎样逐块变化，是 [[gas-eip1559]] 的内容。

::demo[first-transaction-fees]

### ④ 从广播到最终性：Base 与 L1 上的确认

“办成了吗？”有好几个诚实的答案，钱包和浏览器会用不同的词来说。

**在 Base 上**，排序器最先回答。借助 Flashblocks，Base 每 200 毫秒推送一次**预确认**（preconfirmation），每 2 秒封一个区块。从那一刻起，浏览器显示“Success”（成功），并开始计**确认数**——压在它上面的 Base 区块数：一分钟后大约 30 个。但这些确认都建立在同一个承诺上：排序器的承诺。随后，排序器把一**批**（batch）Base 交易以 blob 的形式提交到以太坊；等包含这批交易的以太坊区块最终确定，雷米的交易就和以太坊本身一样稳固了。JSON-RPC 接口用区块标签来命名这几个层级：`latest`（最新区块）、`safe`（它的数据已在 L1 上）和 `finalized`（那个 L1 区块已最终确定）。

**在以太坊 L1 上**，交易在公开的内存池里等着，直到某个区块收录它（每个插槽 12 秒）；共识以两个纪元为一步来最终确定区块：

$$
t_{\text{最终}} \approx 2 \times 32 \times 12\ \text{秒} = 768\ \text{秒} \approx 12.8\ \text{分钟}
$$

其中 32 是每个纪元（epoch）的插槽数，12 秒是插槽长度，2 是先“确认”再“最终确定”一个检查点所需的纪元数（见 [[ethereum-consensus]]）。最终确定之后，要推翻这个区块，就得让至少三分之一的质押 ETH 被销毁。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="时间线：雷米的交易在 Base 和以太坊 L1 上何时被预确认、进入区块、最终确定">
<defs><marker id="first-transaction-tl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="44" class="fx-t-b">Base</text><text x="16" y="138" class="fx-t-b">以太坊 L1</text>
<line x1="110" y1="60" x2="660" y2="60" class="fx-axis" marker-end="url(#first-transaction-tl)"/><line x1="110" y1="154" x2="660" y2="154" class="fx-axis" marker-end="url(#first-transaction-tl)"/>
<circle cx="120" cy="60" r="6" class="fx-fill-orange"/><text x="120" y="42" text-anchor="middle" class="fx-t-sm">0.2 秒</text><text x="120" y="82" text-anchor="middle" class="fx-t-sm">预确认</text>
<circle cx="190" cy="60" r="6" class="fx-fill-orange"/><text x="190" y="42" text-anchor="middle" class="fx-t-sm">2 秒</text><text x="190" y="82" text-anchor="middle" class="fx-t-sm">进入区块</text>
<rect x="250" y="50" width="210" height="20" rx="4" class="fx-area-hl"/><text x="355" y="42" text-anchor="middle" class="fx-t-sm">确认数不断累积</text><text x="355" y="82" text-anchor="middle" class="fx-t-sm">（排序器的承诺）</text>
<circle cx="480" cy="60" r="6" class="fx-fill-blue"/><text x="480" y="42" text-anchor="middle" class="fx-t-sm">几分钟内</text><text x="480" y="82" text-anchor="middle" class="fx-t-sm">批次上 L1（safe）</text>
<circle cx="610" cy="60" r="6" class="fx-fill-green"/><text x="610" y="42" text-anchor="middle" class="fx-t-sm">再约 12.8 分钟</text><text x="610" y="82" text-anchor="middle" class="fx-t-sm">最终确定</text>
<circle cx="200" cy="154" r="6" class="fx-fill-orange"/><text x="200" y="136" text-anchor="middle" class="fx-t-sm">约 12 秒</text><text x="200" y="176" text-anchor="middle" class="fx-t-sm">进入区块</text>
<rect x="250" y="144" width="320" height="20" rx="4" class="fx-area-hl"/><text x="410" y="136" text-anchor="middle" class="fx-t-sm">每 12 秒一个插槽一个区块</text>
<circle cx="610" cy="154" r="6" class="fx-fill-green"/><text x="610" y="136" text-anchor="middle" class="fx-t-sm">约 12.8 分钟</text><text x="610" y="176" text-anchor="middle" class="fx-t-sm">最终确定</text>
<text x="340" y="214" text-anchor="middle" class="fx-t-sm">未按比例绘制 · 批次时间不固定 · 从 Base 提款到 L1 是另一个更慢的流程</text>
</svg>
<figcaption>图 2 · “办成了”的三种含义。Base 感觉是瞬间完成的，因为排序器几秒内就确认；同一笔交易要达到以太坊级的最终性，得等它所在的批次进入一个已最终确定的 L1 区块。一笔 13.5 美元的回赠，排序器的承诺足够了；大额付款则应等到 `finalized`。</figcaption>
</figure>

> [!WARN] L2 上的“30 个确认”不是 30 次独立的核验
> 在以太坊上，每个确认都是验证者押上质押 ETH 在其之上继续出的区块。在 Base 上，最初那些确认全都出自同一个排序器。如果它在提交批次之前出了故障，最近交易的顺序仍有可能改变。这种情况很少见，而且 Base 的设计允许用户在排序器审查时通过 L1 强制提交交易；但这正是交易所和跨链桥对大额资金要等 L1 最终性的原因。

### ⑤ 读懂区块浏览器的页面

区块浏览器是链上数据的搜索引擎。把雷米的哈希贴进 Base 的浏览器，页面会显示 ① 里的字段，再加上链在执行时补上的信息：

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="带注释的区块浏览器页面：雷米的交易">
<rect x="10" y="8" width="430" height="314" rx="10" class="fx-box"/>
<text x="24" y="32" class="fx-t-b">交易详情</text><text x="430" y="32" text-anchor="end" class="fx-t-sm">模拟</text>
<text x="24" y="60" class="fx-t-sm">交易哈希</text><text x="160" y="60" class="fx-t fx-mono">0x9116b689…eba07e632</text>
<text x="24" y="84" class="fx-t-sm">状态</text><rect x="160" y="71" width="64" height="18" rx="4" class="fx-ok"/><text x="192" y="84" text-anchor="middle" class="fx-t-sm">Success</text>
<text x="24" y="108" class="fx-t-sm">区块</text><text x="160" y="108" class="fx-t">#N · 30 个区块确认</text>
<text x="24" y="132" class="fx-t-sm">From</text><text x="160" y="132" class="fx-t fx-mono">0xF4Fc…0fd8（雷米）</text>
<text x="24" y="156" class="fx-t-sm">To</text><text x="160" y="156" class="fx-t fx-mono">0x427a…9081（萨姆）</text>
<text x="24" y="180" class="fx-t-sm">金额</text><text x="160" y="180" class="fx-t">0.005 ETH（13.50 美元）</text>
<text x="24" y="204" class="fx-t-sm">手续费</text><text x="160" y="204" class="fx-t">0.000000126 ETH + L1 费用</text>
<text x="24" y="228" class="fx-t-sm">Gas 价格</text><text x="160" y="228" class="fx-t">0.006 gwei</text>
<text x="24" y="252" class="fx-t-sm">Gas 上限 · 实际消耗</text><text x="160" y="252" class="fx-t">21,000 · 21,000 (100%)</text>
<text x="24" y="276" class="fx-t-sm">基础费 · 上限 · 小费</text><text x="160" y="276" class="fx-t">0.005 · 0.012 · 0.001 gwei</text>
<text x="24" y="300" class="fx-t-sm">Nonce · 输入数据</text><text x="160" y="300" class="fx-t">0 · 0x（空）· 0 条日志</text>
<line x1="440" y1="56" x2="460" y2="56" class="fx-line-muted"/><text x="466" y="60" class="fx-t-sm">116 个原始字节的 keccak256</text>
<line x1="440" y1="80" x2="460" y2="80" class="fx-line-muted"/><text x="466" y="84" class="fx-t-sm">已执行；回滚会显示 Failed</text>
<line x1="440" y1="104" x2="460" y2="104" class="fx-line-muted"/><text x="466" y="108" class="fx-t-sm">L2 区块数，不是 L1 最终性</text>
<line x1="440" y1="128" x2="460" y2="128" class="fx-line-muted"/><text x="466" y="132" class="fx-t-sm">从签名恢复出来的</text>
<line x1="440" y1="200" x2="460" y2="200" class="fx-line-muted"/><text x="466" y="204" class="fx-t-sm">g × (b + τ) = 126 gwei</text>
<line x1="440" y1="248" x2="460" y2="248" class="fx-line-muted"/><text x="466" y="252" class="fx-t-sm">纯转账：正好 21,000</text>
<line x1="440" y1="272" x2="460" y2="272" class="fx-line-muted"/><text x="466" y="276" class="fx-t-sm">雷米签下的上限</text>
<line x1="440" y1="296" x2="460" y2="296" class="fx-line-muted"/><text x="466" y="300" class="fx-t-sm">萨姆那笔会有 Transfer 日志</text>
</svg>
<figcaption>图 3 · 带注释的浏览器页面。只有三行来自链的执行，而不是雷米签下的字段：状态、区块和实际消耗的 Gas。美元金额是浏览器自己的报价，不属于交易的一部分。</figcaption>
</figure>

萨姆那笔交易的页面有一处重要的不同。它的 `To` 是 USDC 合约，`Value` 是 0 ETH；付款出现在**“代币转移”**（Tokens transferred）一栏里，那是浏览器根据 USDC 代码发出的一条**事件日志**（event log）生成的：

- topic 0 = `0xddf252ad…523b3ef`，即 `Transfer(address,address,uint256)` 的指纹
- topic 1 = 萨姆的地址，topic 2 = 雷米的地址（各自补零到 32 字节）
- data = `0x…017d7840` = 25,000,000 个最小单位 = 25 USDC

雷米的钱包显示“+25 USDC”，原因相同：它读到了这条日志，然后向 USDC 合约查询了雷米的余额。日志是每个应用得知链上发生了什么的途径（见 [[events-logs]]）。

### ⑥ 新手常犯的错，以及 2026 年的现状

第一周的大多数损失不是被黑，而是下面这几种之一：

- **发错网络。** 萨姆在以太坊上而不是 Base 上发了 USDC。因为同一个地址在每条 EVM 链上都一样（见 [[wallets-keys]]），币会到达雷米*在以太坊上*的地址：雷米仍然能动它们，但需要以太坊上的 ETH 付 Gas，还得把应用切到那个网络才看得见。如果收款方是智能合约钱包，或者是只监听一条链的交易所充值地址，同样的错误可能很难甚至无法挽回。
- **没有 ETH 付 Gas。** 有代币却没有原生币：钱包什么都发不出去（见上面的 THINK）。解决：在同一条链上弄一点 ETH。
- **交易卡住。** 在 L1 上，`maxFeePerGas` 低于当前基础费的交易会一直等着，后面所有 nonce 更大的交易也都跟着等。解决：发一笔**替换交易**，用同一个 nonce、更高的费用（Geth 的默认规则：两个费用上限都至少高出 10%，细节见 [[tx-lifecycle]]）；想取消，就用同一个 nonce 给自己转 0 ETH 来替换它。
- **把代币发给了代币合约自己。** 把 USDC 发到 USDC 合约的地址（`0x8335…2913`），交易会被接受，币却永远卡在那里：合约没有把它们送回去的函数。
- **失败的交易照样花 Gas。** 浏览器上的“Failed”（失败）意思是状态改动被撤销了，不是手续费被退回了。

> [!FACT] 现状（截至 2026 年 9 月）
> - **Base：** 2 秒一个区块，另有 200 毫秒的 Flashblocks；交易成本中位数约 0.001 美元（growthepie，2026 年 9 月 26 日）；按示意的 0.006 gwei 计，一笔纯转账约 0.0003 美元。2026 年 6 月 25–26 日，一个排序器漏洞让 Base 停止出块 116 分钟，随后又停了 20 分钟；修好之前新交易都卡着——这就是“只有一个排序器”的含义。
> - **以太坊 L1：** Gas 上限 6,000 万；截至 2026 年 9 月 27 日的 24 小时里基础费中位数 0.064 gwei，所以一笔纯转账远低于 1 美分，比 2021 和 2024 年的高峰便宜 100–1,000 倍；交易成本中位数约 0.044 美元（growthepie，含复杂交易）。
> - **把钱从 Base 经官方跨链桥提回 L1** 需要 5 天；当 Base 的两套证明系统结论一致时约 1 天（见 [[l2-landscape]]）。

## @analogy
想象你要通过一家极快、又极严格的邮局寄一封挂号信。你填好单子：收件人、内容、你的流水号、这封信适用于哪个国家的邮政系统，以及你愿意付的最高邮费。你签上名，而签名覆盖了单子上的每一格，所以没有哪个职员能改地址。在柜台（RPC 节点）交寄后，信进入分拣室（排序器），不到一秒就盖上邮戳，放进每两秒发一趟的邮车。查询页面（区块浏览器）显示你的流水号、“已送达”的状态和实际收取的邮费——按寄出那一刻的公示价格计，绝不超过你写下的上限。打个比方，每隔一阵子，所有邮车的运单都会被归档进国家档案馆（以太坊 L1），从那以后，谁也不能假装你的信从没寄过。

这个类比在加密世界最严格的地方失效。邮局会把地址写错的信退回来；一笔发往“有效但错误”地址的交易会被照常送达，而且谁也拿不回来。邮票不够的信会退给你；Gas 耗尽的交易会被取消，*而且*邮费照收。邮局知道你是谁；链只知道签名和钥匙对得上——这正是为什么拥有这笔钱的是钥匙，而不是你的名字。

## @misconceptions
- **“交易里有个 `from` 字段写着是谁发的。”** —— 没有这个字段。发送者是从签名里恢复出来的，所以没有雷米的钥匙，谁也无法“以雷米的名义”发交易。
- **“发 USDC 就是把它发到雷米的地址。”** —— 交易是发给 USDC 合约的，雷米的地址写在数据里。合约更新自己的余额表，并发出一条 `Transfer` 日志。
- **“钱包按最高手续费扣了我的钱。”** —— 你付的是 实际消耗 Gas × (基础费 + 小费)。签下的最大值（雷米是 252 gwei）只是上限；雷米实际付了 126 gwei。
- **“失败的交易不花钱。”** —— 状态改动被撤销，但消耗的 Gas 照付。Gas 耗尽的交易已经烧光了整个上限：上限是 60,000，就要付全部 60,000 Gas 的钱。
- **“浏览器显示 Success，就是最终确定了。”** —— 在 Base 上，这只表示排序器收录了它；以太坊级的最终性要等它所在的批次进入一个已最终确定的 L1 区块，也就是提交后约 13 分钟。在 L1 上，“已最终确定”大约在 12.8 分钟后到来。
- **“发错了网络，钱就没了。”** —— 在 EVM 链之间，外部账户的地址是同一个，所以资金通常就躺在你在另一条链上的地址里；你需要那条链的 Gas 币才能把它们转出来。合约钱包和交易所充值地址是有风险的例外。

## @takeaways
- 一笔交易是一张签了名的字段表：链 ID、nonce、费用上限、Gas 上限、收款方、金额和数据；发送者从签名里恢复。
- 萨姆的 USDC 付款调用的是 USDC 合约（`transfer`，68 字节数据）；雷米的 0.005 ETH 是发给萨姆的普通价值转账。
- 交易哈希是签名后原始字节的 Keccak-256（雷米的是 `0x9116…e632`），广播之前就已知道。
- 手续费 = 实际消耗 Gas × (基础费 + 小费)，绝不超过签下的上限：雷米在 Base 上是 126 gwei，平静期的 L1 约 1,554 gwei，50 gwei 高峰时是 1,050,000 gwei。
- “办成了”分层次：预确认、进入区块、批次上 L1、最终确定（L1 上约 12.8 分钟）。
- 新手的大多数损失来自发错网络、缺少 Gas 币、nonce 卡住，以及把代币发给代币合约。

## @quiz
1. 下面哪一项*不是*雷米签名的交易里的字段？
   - [x] `from`
   - [ ] `nonce`
   - [ ] `chainId`
   - [ ] `gasLimit`
   > 发送者是从签名 \((y, r, s)\) 里恢复出来的。`from` 字段毫无意义：它可以伪造，签名却不能。
2. 萨姆在 Base 上付给雷米 25 USDC。萨姆这笔交易的 `to` 字段里是什么？
   - [ ] 雷米的地址 `0xF4Fc…0fd8`
   - [ ] 萨姆自己的地址
   - [x] USDC 合约 `0x8335…2913`
   - [ ] 什么都没有：代币转账的 `to` 为空
   > USDC 的余额存放在 USDC 合约里。萨姆调用它的 `transfer` 函数；雷米的地址放在那 68 字节的数据里。
3. 雷米签下 Gas 上限 21,000、maxFeePerGas 0.012 gwei、小费 0.001 gwei。区块的基础费是 0.005 gwei。雷米要付多少（不计很小的 L1 数据费）？
   - [ ] 252 gwei
   - [x] 126 gwei
   - [ ] 105 gwei
   - [ ] 21,000 gwei
   > \(21{,}000 \times (0.005 + 0.001) = 126\) gwei。252 gwei 是雷米签下的上限；105 gwei 只是基础费那一部分。
4. 发出一分钟后，Base 的浏览器显示雷米的交易有 30 个确认。下面哪种说法最准确？
   - [ ] 它和已最终确定的以太坊区块一样终局
   - [ ] 它还在内存池里等着
   - [ ] 雷米还能发一笔替换交易把它取消
   - [x] 它在排序器产出的 Base 区块里；等它所在的批次进入一个已最终确定的 L1 区块，才获得以太坊级的最终性
   > L2 上的确认都建立在排序器的承诺上。当包含这笔交易的批次提交上去、那个 L1 区块最终确定时，最终性才从以太坊继承过来。它已经被收录，所以不能再用同一个 nonce 替换。
5. 萨姆在 Base 上的 USDC 转账 Gas 耗尽了。会发生什么？
   - [x] 转账被撤销，萨姆仍要为消耗的 Gas 付费
   - [ ] 转账被撤销，不收任何费用
   - [ ] 一半的 USDC 到账
   - [ ] 排序器自动加 Gas 重试
   > 执行停止，所有状态改动被回滚，已消耗的 Gas 费（Gas 耗尽时就是整个上限）照收。这就是钱包要给 Gas 上限留余量的原因。
6. 在以太坊 L1 上，雷米 nonce 为 5 的交易已经挂了一小时，因为它的 maxFeePerGas 低于基础费；下一笔（nonce 6）也卡在它后面。正确的做法是？
   - [ ] 用更高的费用把 nonce 6 再发一遍
   - [ ] 把同一笔交易改成另一个链 ID 再签
   - [x] 用 nonce 5 发一笔替换交易，两个费用上限都至少高出 10%，并高于基础费（或用 nonce 5 给自己转 0 ETH 来取消）
   - [ ] 什么都没用，只能等基础费降下来，钱在此之前是锁住的
   > nonce 必须按顺序使用，所以一切都在等 nonce 5。一笔 nonce 相同、费用更高的新交易会在内存池里替换掉它；之后 nonce 6 才能跟上。

## @further
- [ethereum.org：交易](https://ethereum.org/developers/docs/transactions/) —— 官方概览：字段、类型和生命周期。
- [ethereum.org：Gas 与手续费](https://ethereum.org/developers/docs/gas/) —— 基础费、小费和费用上限，附例子。
- [EIP-1559：手续费市场改革](https://eips.ethereum.org/EIPS/eip-1559) —— 雷米签的就是这种交易类型。
- [EIP-155：简单的重放攻击保护](https://eips.ethereum.org/EIPS/eip-155) —— 为什么每笔交易都要写明自己的链。
- [L2BEAT：Base](https://l2beat.com/scaling/projects/base) —— Base 的排序器、证明、提款时间和风险，持续更新。
- [growthepie](https://www.growthepie.com) —— 以太坊及其 L2 的实时交易成本和活跃度。

## @next
钱转过去了，只花了零点几美分。可现在，Harbor 的收入全押在雷米手机上的一把钥匙上。这是存放一家工作室资金的正确地方吗？该交给交易所、放进硬件钱包，还是由三位联合创始人共管？[[custody]] 会给“丢失访问权”和“被盗”之间的权衡算一算账。
