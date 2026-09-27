---
id: nft-beyond-art
prereqs: nft-markets, nft-standards, commitments, deploy-upgrade
demo: nft-beyond-art
---

# 艺术之外：游戏、票务、域名与社交

## @hook
一艘自己拥有风帆的船。一枚谁也买不走的 Harbor 杯冠军徽章。一个名字 `remi.harbor.eth`，在任何钱包里都会变成雷米的地址。这三样东西，用的都是同几行 ERC-721，只是拿来做了图片以外的事。到 2026 年，这些用途里哪些站住了——哪些在背后的公司失去兴趣后就关门了？

## @bridge
[[nft-markets]] 跟着作为可交易收藏品的 NFT，走过了繁荣和崩塌。这一课把 NFT 当作基础设施来看：一份被其他软件读取、并据此行动的所有权记录。这一课落在第 ③ 个观念：所有权——一个代币自己能保证什么，又有什么永远取决于别人的代码或服务器；底下是第 ① 个观念：状态——因为这里的每一种用途，都是某个合约里任何人都能读的一张映射。

## @intuition
把一个 NFT 剥到只剩骨架，留下三样东西：一个编号、恰好一个所有者、以及关于转移它的规则。凡是需要“恰好一个所有者、谁都能验证、可以转让（或者故意不让转让）”的东西，都可以搭在上面：

- **游戏道具**——一艘船、一把剑、一块地；
- **门票**——Harbor 杯决赛海鸥队（Gull）对燕鸥队（Tern）的一个座位；
- **会员资格**——一张能进私人港口的赛季通行证；
- **名字**——`harbor.eth`，能解析成一个地址；
- **徽章**——“2026 年 Harbor 杯冠军”，绑定在一个钱包上；
- **账户**——一个由船自己拥有的钱包，里面放着它的帆。

链每次保证的东西都一样：谁拥有这个编号，以及只有他们（或他们授权的人）才能转移它。这个东西*能做*什么——让你开船、打开闸门、在钱包里显示一个名字——永远由另一个程序完成，它读取链上数据，并选择尊重它。这种分工，就是这一课的全部。

> [!REMI] harbor.eth
> 雷米注册了 `harbor.eth`，并为团队和玩家创建子域名：`remi.harbor.eth` 指向雷米的地址 `0xF4Fc…0fd8`，`sam.harbor.eth` 指向萨姆的 `0x427a…9081`，`boats.harbor.eth` 将指向 Harbor Boats 合约。Harbor 杯决赛的门票以 NFT 形式发出，冠军船队会得到一枚不能出售的徽章。每一项都是一个小小的合约决定，背后都有一个信任问题。

> [!THINK] Harbor 永久关闭了游戏服务器。萨姆还剩下什么？
> 先猜，再点开答案。
> ---
> 萨姆仍然拥有 1 号船：`ownerOf(1)` 在 Base 上，不涉及任何服务器。萨姆可以卖掉它或送人；只要还有人固定着文件，元数据也还在。消失的是这艘船*做过*的一切——它的速度、它的比赛、它在那个世界里的位置——因为那些都在 Harbor 的代码里。NFT 保证的是记录，不是功能。

下面的演示把六个这样的场景演一遍：

::demo[nft-beyond-art-games]

这一课拆成六块：

- ① 游戏道具：一个代币能承载什么、不能承载什么
- ② 门票与会员资格
- ③ 名字：ENS 与 namehash
- ④ 不能转的代币、会拥有东西的代币、会变化的代币
- ⑤ 其他链：Solana 的压缩 NFT、比特币的铭文
- ⑥ 社交、身份与现状（2026）

## @mechanics

### ① 游戏道具：一个代币能承载什么、不能承载什么

当一艘船成为 ERC-721，有三样属性从 Harbor 的数据库搬到了链上：**谁拥有它**（任何人都能查 `ownerOf`）、**转让**（玩家不需要 Harbor 同意就能交易，而且交易和付款原子地一起结算，见 [[nft-markets]]），以及**持久性**（记录比 Harbor 的服务器活得久）。其余的一切都留在游戏里：属性、物理、渲染、匹配、封号。游戏服务器读取 `ownerOf`，再决定怎么处理。

“互通”——把你的船带进另一款游戏——是被重复最多、兑现最少的承诺。另一家工作室*可以*读到萨姆拥有 1 号船、抓取它的元数据。可要让一艘 Harbor 的船在它的引擎里航行，它得写代码、做模型、调平衡，而它没有任何商业理由为竞争对手的道具做这些。真正发生的时候，那是两家工作室之间的合作，不是代币自带的属性。

过去几年的记录让人清醒。Pudgy Party 是一款围绕 Pudgy Penguins 系列打造的手游，2025 年 8 月上线后下载量超过一百万，2026 年 6 月停止运营（据报道）；做链上游戏的工作室 Proof of Play 在 2026 年 8 月关闭；NFL All Day 从 2026 年 5 月起不再发行新 NFT。每一次，代币都还留在持有人的钱包里。消失的，是让它们有用的那些软件。

**诚实地设计**，就是告诉玩家每一层由谁掌握：船在链上属于他们；文件由 Harbor 固定，而且因为 CID 能验证，任何人都可以接手固定（[[nft-standards]]）；游戏功能取决于 Harbor。雷米对玩家的承诺是前两条，白纸黑字写下来。

### ② 门票与会员资格

门票是一种“用法就是在门口被检查”的 NFT。闸机应用显示一个新的挑战——门票编号、一个随机数（nonce）和当前时间——持有人的钱包对它签名，闸机验证：

$$
\text{recover}\big(\sigma,\ H(\text{ticketId} \,\|\, \text{nonce} \,\|\, t)\big) = \text{ownerOf}(\text{ticketId})
$$

其中 \(\sigma\) 是持有人的签名，\(H\) 是对挑战的哈希，\(t\) 是当前时间，`recover` 就是 [[signatures]] 里那一步“从签名恢复地址”。随机数和时间让昨天那个签名的截图今天无法再用。之后闸机把这张票标记为已使用——记在自己的数据库里，或者如果需要能证明谁入过场，就记在链上。

> [!EXAMPLE] Harbor 杯决赛
> Harbor 为海鸥队对燕鸥队的决赛发出 2,000 个座位，都是 ERC-721 代币，编号 1–2,000。萨姆的 417 号座位大约一秒就验完：闸机从签名恢复出萨姆的地址，和 `ownerOf(417)` 比对。如果萨姆昨天把座位卖了，恢复出的地址就对不上，而新持有人的手机能通过。一张复印的二维码没有钥匙，签不了名。

防黄牛比听起来难。合约只能给它看得见的交易设价格上限：它可以把转让限制在一个执行限价的官方转售市场里（[[nft-markets]] 里 ERC721-C 的思路），但黄牛照样可以在链下收现金、再用一次普通转账把票送过去——除非普通转账被禁止，而那样一来，这张票就没那么“属于你”了。会员资格面临同样的取舍，还多一层风险：权益（贵宾室、折扣、优先资格）是一家公司的承诺。星巴克在 2024 年 3 月 15 日宣布关闭它在 Polygon 上的 Odyssey 会员计划；耐克在 2025 年 12 月 16 日卖掉了它的数字收藏品工作室 RTFKT。

### ③ 名字：ENS 与 namehash

以太坊域名服务（ENS）把人能读的名字映射到地址和其他记录。合约从不保存 `remi.harbor.eth` 这串文字；它们保存的是用 **namehash** 算法从名字导出的一个 32 字节**节点**（node）：

$$
\begin{aligned}
\text{namehash}(\varepsilon) &= \texttt{0x00}^{32} \\
\text{namehash}(\ell.\,p) &= \text{keccak256}\big(\text{namehash}(p) \,\|\, \text{keccak256}(\ell)\big)
\end{aligned}
$$

其中 \(\varepsilon\) 是空名字（根），\(\ell\) 是最左边的标签，\(p\) 是第一个点之后的父名字，\(\texttt{0x00}^{32}\) 表示 32 个零字节。一个标签一个标签地哈希，意味着父名字永远不需要知道子名字叫什么，任何人也都能自己算出节点，不必去问哪台服务器。

> [!EXAMPLE] 从 `eth` 到 `remi.harbor.eth`
> - \(\text{keccak256}(\texttt{eth})\) = `0x4f5b8127…69d3d7f0`；和根的 32 个零字节一起：namehash(`eth`) = `0x93cdeb70…a93fc4ae`
> - \(\text{keccak256}(\texttt{harbor})\) = `0x26086c5c…2fd7de83` → namehash(`harbor.eth`) = `0xe363d7c5…ed0cdde1`
> - \(\text{keccak256}(\texttt{remi})\) = `0x4b390c69…dc85540a` → namehash(`remi.harbor.eth`) = `0x6e8d1216…1c03ede7`
>
> 用课程引擎的 Keccak-256 算出，与 `ethers.namehash` 完全一致。下面的演示会对你输入的任何名字重算一遍。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="钱包怎样通过 ENS 注册表和解析器解析 remi.harbor.eth">
<defs><marker id="nft-beyond-art-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="160" height="60" rx="8" class="fx-hl"/><text x="100" y="44" text-anchor="middle" class="fx-t-b">钱包</text><text x="100" y="64" text-anchor="middle" class="fx-t-sm">“转给 remi.harbor.eth”</text>
<rect x="260" y="20" width="160" height="60" rx="8" class="fx-box2"/><text x="340" y="44" text-anchor="middle" class="fx-t-b">ENS 注册表</text><text x="340" y="64" text-anchor="middle" class="fx-t-sm">节点 → 所有者、解析器</text>
<rect x="500" y="20" width="160" height="60" rx="8" class="fx-box"/><text x="580" y="44" text-anchor="middle" class="fx-t-b">解析器</text><text x="580" y="64" text-anchor="middle" class="fx-t-sm">addr、text、contenthash</text>
<line x1="180" y1="40" x2="256" y2="40" class="fx-line" marker-end="url(#nft-beyond-art-ah)"/><text x="218" y="13" text-anchor="middle" class="fx-t-sm">① resolver(node)</text>
<path d="M150,80 V100 H560 V84" fill="none" class="fx-line" marker-end="url(#nft-beyond-art-ah)"/><text x="355" y="95" text-anchor="middle" class="fx-t-sm">② addr(node)</text>
<path d="M620,80 V122 H70 V84" fill="none" class="fx-line-ok" marker-end="url(#nft-beyond-art-ah)"/><text x="355" y="140" text-anchor="middle" class="fx-t-ok">③ 0xF4Fc…0fd8（雷米）</text>
<rect x="20" y="152" width="640" height="34" rx="8" class="fx-area-hl"/><text x="340" y="174" text-anchor="middle" class="fx-t-sm fx-mono">node = namehash("remi.harbor.eth") = 0x6e8d1216…1c03ede7</text>
<rect x="20" y="196" width="310" height="42" rx="8" class="fx-btc"/><text x="175" y="214" text-anchor="middle" class="fx-t-sm">harbor.eth 本身：.eth 注册器里的</text><text x="175" y="230" text-anchor="middle" class="fx-t-sm">一个 ERC-721，编号 = uint256(labelhash)</text>
<rect x="350" y="196" width="310" height="42" rx="8" class="fx-blue"/><text x="505" y="214" text-anchor="middle" class="fx-t-sm">反向记录：0xF4Fc…0fd8 →</text><text x="505" y="230" text-anchor="middle" class="fx-t-sm">“remi.harbor.eth”（主名字）</text>
</svg>
<figcaption>图 1 · 解析一个名字。钱包把名字哈希成节点，先问注册表由哪个解析器负责，再向解析器要地址。`harbor.eth` 这个名字本身是雷米拥有、可以出售的 NFT；反向记录让钱包能显示“remi.harbor.eth”，而不是 `0xF4Fc…0fd8`。</figcaption>
</figure>

**注册表**（registry）是一个合约，把每个节点映射到一个所有者、一个解析器和一个缓存时间。**解析器**（resolver）存放记录（`addr`、网站或头像之类的文本记录、指向 IPFS 网站的 `contenthash`）；**反向记录**把地址映射回它的主名字。一个 `.eth` 二级域名本身就是 `.eth` 注册器里的一个 **ERC-721 代币**，代币编号是标签的哈希：`harbor.eth` 是代币 \(\text{uint256}(\texttt{0x2608…de83})\)，一个 77 位数。“包装”（wrap）之后，名字变成一个 ERC-1155 代币，编号是整个 namehash。注册用的是先承诺再揭示，所以机器人没法抢注它在内存池里看到的名字（[[commitments]]）。

> [!WARN] 长得像，哈希却完全不同
> `harb0r.eth`（数字 0）和 `harbor.eth` 只差一个字符，namehash 却毫不相干——而且没有任何东西能阻止马洛里注册它、把它指向马洛里的地址。钱包比较的是哈希，不是长相。哈希之前，ENS 会按 ENSIP-15 规则规范化名字（转小写、拒绝容易混淆的文字组合），挡住了很多花招，但用普通的 `0` 冒充 `o` 是合法名字。转任何值钱的东西之前，核对解析出来的地址，而不是名字。

::demo[nft-beyond-art]

### ④ 不能转的代币、会拥有东西的代币、会变化的代币

**灵魂绑定代币。** Vitalik Buterin（维塔利克·布特林）在 2022 年 1 月的文章里提出，用不可转让的代币做凭证：出席记录、会员身份、声誉。**ERC-5192**（2022 年 7 月起定稿）是最小化的标准：对不能转让的代币，`locked(tokenId)` 返回 `true`；`Locked`/`Unlocked` 事件宣布状态变化；接口编号是 `0xb45a3c0e`——也就是 `locked(uint256)` 的选择器，用课程引擎算出。Harbor 杯的冠军徽章是锁定的：它证明谁赢了，而且买不到。它的局限就是钥匙的局限。它绑定的是*钱包*，不是人：钥匙丢了，徽章就没了；整个钱包卖掉，徽章也跟着走。证明一把钥匙属于一个独一无二的真人，是另一个问题（[[proof-of-personhood]]）。

**代币绑定账户。** **ERC-6551**（2023 年 2 月创建，截至 2026 年 9 月仍在同行评审）给每个 NFT 一个属于它自己的智能合约账户。一个共享的注册表用 `CREATE2` 部署这个账户，所以账户存在之前地址就已确定（[[deploy-upgrade]]）：

$$
\begin{aligned}
\text{账户} = \text{keccak256}\big(&\texttt{0xff} \,\|\, \text{registry} \\
&\|\, \text{salt} \,\|\, \text{keccak256}(\text{init})\big) \text{ 的最后 20 字节}
\end{aligned}
$$

其中 **init** 代码是一个很小的代理合约，里面嵌着账户的实现合约、链 ID、代币合约和代币编号。这个账户的所有者，按定义就是当前拥有那个代币的人。

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="Harbor 1 号船拥有的 ERC-6551 账户，里面有风帆和 HBR">
<defs><marker id="nft-beyond-art-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="70" width="120" height="50" rx="8" class="fx-hl"/><text x="80" y="92" text-anchor="middle" class="fx-t-b">萨姆</text><text x="80" y="110" text-anchor="middle" class="fx-t-sm">拥有 1 号船</text>
<rect x="200" y="60" width="150" height="70" rx="8" class="fx-box"/><text x="275" y="86" text-anchor="middle" class="fx-t-b">Harbor 1 号船</text><text x="275" y="106" text-anchor="middle" class="fx-t-sm">ERC-721</text><text x="275" y="122" text-anchor="middle" class="fx-t-sm">ownerOf(1) = 萨姆</text>
<rect x="410" y="40" width="250" height="110" rx="8" class="fx-btc"/><text x="535" y="64" text-anchor="middle" class="fx-t-b">船自己的账户</text><text x="535" y="84" text-anchor="middle" class="fx-t-sm">地址由 CREATE2 事先确定</text><text x="535" y="104" text-anchor="middle" class="fx-t-sm">里面有：3 张帆（ERC-1155）</text><text x="535" y="122" text-anchor="middle" class="fx-t-sm">和 500 HBR（示意）</text><text x="535" y="140" text-anchor="middle" class="fx-t-sm">owner() = ownerOf(1 号船)</text>
<line x1="140" y1="95" x2="196" y2="95" class="fx-line" marker-end="url(#nft-beyond-art-ah2)"/><line x1="350" y1="95" x2="406" y2="95" class="fx-line" marker-end="url(#nft-beyond-art-ah2)"/><text x="378" y="88" text-anchor="middle" class="fx-t-sm">控制</text>
<rect x="20" y="170" width="640" height="38" rx="8" class="fx-bad fx-dash"/><text x="340" y="193" text-anchor="middle" class="fx-t-sm">卖掉船，帆也跟着走——除非萨姆在成交前一刻把账户清空。</text>
</svg>
<figcaption>图 2 · 代币绑定账户。控制权跟着 `ownerOf` 走，所以卖掉 1 号船，就把船里的一切都交了出去。市场必须把账户里的内容写进订单，否则卖家可以在挂单和成交之间把它掏空。</figcaption>
</figure>

对 Harbor 来说，这意味着一艘船可以带着自己的装备，买家一次转让就拿到一艘装好帆的船。风险在另一面：账户里的东西不属于 NFT 转让的一部分，所以卖家可以挂出一艘装备齐全的船，在成交前一个区块把帆转走，交出一个空船壳。支持代币绑定账户的市场，必须在成交时检查账户的状态。

**动态 NFT。** 一个代币的 `tokenURI` 可以由链上状态算出来——船的等级、赢过的比赛、损伤——所以图片会随着这艘船被使用而变化。谁有权写这些状态，谁就是一个信任点：如果是 Harbor 的服务器在更新“赢过几场”，这个 NFT 就只和那台服务器一样诚实。ERC-4906 事件会通知市场刷新（[[nft-standards]]）。

**不是标准：“ERC-404”。** 它被宣传成同时是 ERC-20 和 ERC-721 的“半同质化”代币，但它不是 EIP；它自己的代码仓库称它是一个实验性、未经审计、不打算用于生产的实现。

### ⑤ 其他链：Solana 的压缩 NFT、比特币的铭文

在 Solana 上，一个普通 NFT 需要自己的几个账户，每个都要付租金。**压缩 NFT**（compressed NFT，Metaplex Bubblegum；Metaplex 建议新项目用第 2 版）只把一个**默克尔根**放在链上，存在一个并发默克尔树账户里；叶子数据在交易日志里，由 RPC 服务商通过 DAS API 提供。转让时拿叶子对着根做证明——和 Harbor 白名单是同一个思路，只是叶子有一百万片。容纳 \(n\) 个物品的树深度是 \(d = \lceil \log_2 n \rceil\)：一百万是 20，十亿是 30（[[merkle-trees]]）。

> [!EXAMPLE] 一百万艘船，三种做法
> - **Base 上的 ERC-721**，每次一笔 `publicMint(1)`，按实测的 76,203 Gas 和 0.006 gwei：\(10^{6} \times 76{,}203 \times 0.006\) gwei \(\approx 0.457\) ETH，约 1,234 美元（ETH 示意价 2,700 美元）。每笔交易批量铸 10 艘，每艘约降到 30,800 Gas。
> - **以太坊 L1 上同样做**，按 0.074 gwei：约 5.64 ETH，约 15,200 美元。
> - **Solana 压缩 NFT**，只算每笔交易铸一个时的基础费：\(10^{6} \times 5{,}000\) lamports \(= 5\) SOL，按示意价每 SOL 125 美元约 625 美元，外加树账户一次性的租金；一笔交易铸多个还能更低。作为对照，Metaplex 的文档（截至 2026 年 9 月）给出的价格是：铸造一百万个压缩 NFT 约 5.31 美元，十亿个约 5,007 美元——因为一个树账户服务全部代币，而且许多次铸造共用一笔交易。
>
> 压缩的代价：叶子不在任何账户的状态里，所以你要靠索引器提供它们——这是一个数据可用性问题，不是密码学问题。

在比特币上，**Ordinals（序数铭文）** 给每一聪编号，让用户把数据——图片、文字——“铭刻”进交易的见证数据里，并绑定在某一聪上。这里没有合约：谁持有那一聪，谁就拥有它。铭文数量从约 8,800 万（2025 年 5 月）增长到约 1.05 亿（2025 年 9 月）；同质化代币协议 **Runes** 在 2024 年 4 月的减半区块 840,000 上线（据报道）。背后的机制属于比特币的 UTXO 模型，姊妹课程 [聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/) 里有详细讲解。

### ⑥ 社交、身份与现状（2026）

**把社交关系做成 NFT**，是最大胆的一注。**Lens** 于 2022 年 5 月在 Polygon 上线，每个个人主页都是一个用户可以带进任何应用的 NFT；2025 年 4 月，它把 650,000 个账户迁到了自己的 Lens Chain，2026 年 1 月由 Mask Network 接手管理。**Farcaster** 把身份放在 OP Mainnet 上的注册表里（不是 NFT），消息放在自己的 Snapchain 网络上；Neynar 在 2026 年 1 月 21 日收购了它。账户和用户之间差得很远：到 2026 年 9 月，大约注册了 335 万个 Farcaster ID，而 2025 年 12 月的月活跃用户约 25 万。代币化的“社交”投机更惨：friend.tech 的代币比高点低了 99.9% 以上，合约的所有权也已放弃。

**身份和记录**，才是 NFT 默默起作用的地方。ENS 名字、Uniswap v3 和 v4 的流动性头寸（[[concentrated-liquidity]]）、以 NFT 形式出售的 Polkadot 核心时间（[[appchains]]），以及 ERC-8004 为 AI 智能体设的身份注册表——一个在 2026 年 1 月部署到主网、而标准本身仍是草案的 ERC-721（[[agent-payments]]）——都把代币当作其他程序会读取的记录来用。

> [!FACT] 哪些站住了、哪些没有（截至 2026 年 9 月）
> - **ENS** 官网统计超过 3,500 万个名字，其中包括子域名和 L2 名字，比如 75 万多个 Basenames（2025 年 8 月）——并不是 3,500 万个 `.eth` 注册。ENS 在 2026 年 2 月 6 日取消了计划中的 “Namechain” Rollup：ENSv2 只部署在以太坊 L1 上，理由是 L1 的 Gas 上限翻倍后，注册所需 Gas 下降了约 99%（从约 5 美元降到不到 5 美分）。ENSv2 自 2026 年 8 月 12 日起在 Sepolia 上公开测试，尚未上主网。ENSIP-19（已定稿）支持在 Arbitrum、Base、Linea、OP Mainnet 和 Scroll 上设置主名字；CCIP-Read（EIP-3668）用于读取链下和 L2 上的记录。
> - **标准：** ERC-5192 已定稿；ERC-6551 在同行评审中；ERC-404 不是 EIP；ERC-8004 是草案。
> - **关停或出售：** 星巴克 Odyssey（2024 年 3 月宣布关闭）、RTFKT（耐克于 2025 年 12 月出售）、NFL All Day（2026 年 5 月起不再发新 NFT）、Pudgy Party（2026 年 6 月停止运营）、Proof of Play（2026 年 8 月）。

规律是：**当代币是许多独立程序都会读取的钥匙或记录——名字、头寸、身份——NFT 就能长久；当全部价值都来自某一家公司持续的兴趣，它就会褪色。** Harbor Boats 介于两者之间，所以雷米要把“玩家拥有哪一层”写清楚。

## @analogy
把 NFT 想成一块铜牌：上面刻着编号和主人的名字，登记在一本公开的册子里。同一种铜牌，用在不同地方就干完全不同的活：衣帽间的取衣牌（门票）、门上告诉邮差往哪里送信的门牌（ENS 名字）、焊死在外套上没法转给别人的勋章（灵魂绑定徽章）、一个储物柜的柜牌——而柜子里还放着别的东西（代币绑定账户），或者港口里一条船的船籍牌（游戏道具）。

登记册保证每块牌子在谁手里，以及牌子只能按规则易手。它不保证衣服还在衣帽间、邮差会看门牌、港口还开着。那些是经营衣帽间、邮局或港口的人作出的承诺——而他们会关门。

这个类比在两个方向上失效。真的铜牌能被锁匠复刻；NFT 没法复制，而且任何人在任何地方几秒钟就能查登记册。可是焊在外套上的勋章跟着的是*你这个人*，灵魂绑定代币跟着的却是*一把钥匙*——谁拿着钥匙、谁买下那个钱包，勋章就归谁。

## @misconceptions
- **“游戏 NFT 让你能把道具带进任何游戏。”** —— 别的游戏可以读到你的代币，但它得自己决定支持、自己写代码。互通是一项合作，不是 ERC-721 自带的属性。
- **“灵魂绑定代币能证明你是一个独一无二的人。”** —— 它绑定的是钱包。钥匙会丢、会被共用，也会随钱包一起卖掉；证明“是一个真人”需要另外的证明。
- **“ENS 把我名字的文字存在链上。”** —— 合约存的是 namehash，一个 32 字节的节点。标签会出现在事件里，任何人都能从名字重新算出节点。
- **“ERC-6551 和 ERC-404 都是成熟的标准。”** —— ERC-6551 仍在同行评审；ERC-404 根本不是 EIP，只是一个实验性、未经审计的合约。
- **“压缩 NFT 和普通 NFT 一样自给自足。”** —— 链上只有默克尔根；叶子必须由索引器提供，所以能不能取到要靠它们。
- **“公司关门了，我的 NFT 照样能用。”** —— 所有权记录会留下来。功能——贵宾室、游戏、权益——一直是那家公司的。

## @takeaways
- 每一种 NFT 用途都可以拆成两部分：链保证的记录（所有者、转让），以及别的软件提供的功能（游戏、闸机、钱包）。
- 门票靠“对新挑战签名、恢复出地址、与 `ownerOf` 比对”来验证；价格上限只对合约看得见的交易有效。
- ENS 用 \(\text{namehash}(\ell.p) = \allowbreak \text{keccak256}(\text{namehash}(p) \| \allowbreak \text{keccak256}(\ell))\) 把名字变成节点；`.eth` 名字本身就是 NFT，长得像的名字哈希到毫不相干的节点。
- ERC-5192 把徽章锁在钱包上（不是人身上）；ERC-6551 给每个 NFT 一个 CREATE2 账户，所有者跟着代币走——很方便，也可能在出售前被掏空。
- Solana 的压缩 NFT 把默克尔根放在链上、叶子交给索引器；比特币的铭文把数据刻在聪上，不需要合约。
- 到 2026 年，名字、头寸和身份记录站住了；许多依赖单一公司的品牌、游戏和社交项目关停了。

## @quiz
1. Harbor 关闭了游戏服务器。关于萨姆的 1 号船，哪一条是对的？
   - [ ] 服务器一停，代币就被销毁
   - [ ] 萨姆再也转不了它，因为转让需要 Harbor 批准
   - [x] 萨姆仍然拥有它、也能转让它，但这艘船在游戏里做过的一切都没了
   - [ ] 另一款游戏会自动接管它的功能
   > `ownerOf(1)` 和转让规则都在 Base 上。船的速度、比赛和那个世界都在 Harbor 的代码里。除非别的游戏的开发者主动选择，否则没有游戏会支持它。
2. 体育场闸机检查 Harbor 杯门票。为什么持有人要对一个包含随机数和时间的新挑战签名？
   - [ ] 为了支付入场的 Gas
   - [x] 这样旧签名或截图就无法被重放；闸机恢复出签名者，和此刻的 `ownerOf` 比对
   - [ ] 为了把门票转给体育场
   - [ ] 因为 ERC-721 每次读取都需要签名
   > 闸机需要证明当前的所有者就在现场。新的随机数和时间戳让每个签名只能用一次；复印的二维码没有钥匙可以签名。
3. namehash(`remi.harbor.eth`) 是怎样算的？
   - [ ] 对整个字符串 `remi.harbor.eth` 做 keccak256
   - [ ] keccak256(`remi`) 异或 keccak256(`harbor`) 异或 keccak256(`eth`)
   - [ ] keccak256(namehash(`remi`) ‖ keccak256(`harbor.eth`))
   - [x] keccak256(namehash(`harbor.eth`) ‖ keccak256(`remi`))，一路递归到根的 32 个零字节
   > namehash 从右往左算：从 32 个零字节开始，每个标签都把父节点和这个标签的哈希拼起来再哈希一次。正因为如此，父名字永远不需要知道子名字叫什么。
4. ERC-5192 给代币加了什么，它的主要局限是什么？
   - [x] 一个让代币不可转让的 `locked(tokenId)` 标记；它把代币绑定在钱包上，而不是人身上
   - [ ] 每次转让自动收取版税；市场可以无视它
   - [ ] 一种让代币拥有其他代币的方式；它仍在评审中
   - [ ] 人格证明；它需要生物特征
   > 灵魂绑定代币不能转让，但持有它的钥匙会丢、会被共用，也会随钱包一起卖掉。让代币拥有资产的是 ERC-6551；人格证明是另一个问题。
5. 1 号船有一个装着三张帆的 ERC-6551 账户。萨姆挂出这艘船，一小时后成交。买家面临什么风险？
   - [ ] 船易手时帆会被销毁
   - [ ] 账户地址会变，帆就丢了
   - [x] 萨姆可以在成交前把帆从账户里转走，交出一艘空船
   - [ ] 买家要为每张帆另付版税
   > 账户的控制权跟着 `ownerOf` 走，但账户里的东西不属于 NFT 转让的一部分。除非市场把账户状态写进订单，否则卖家可以先把它掏空。
6. Solana 的压缩 NFT 在链上保存什么？
   - [ ] 每个 NFT 的完整元数据，用 zip 压缩
   - [x] 一个树账户里的默克尔根；叶子在交易日志里，由索引器提供
   - [ ] 什么也不存：它们只存在于 Metaplex 的数据库里
   - [ ] 每个 NFT 一个账户，只是更小
   > 压缩用一个根替代了每个 NFT 各自的账户，和空投的默克尔根一样。代价是要依赖索引器（DAS API）提供叶子。

## @further
- [ENS 文档](https://docs.ens.domains/) —— 注册表、解析器、反向记录和名字规范化。
- [EIP-137：以太坊域名服务](https://eips.ethereum.org/EIPS/eip-137) —— namehash 和注册表的最初规范。
- [ENS：留在以太坊上（2026 年 2 月）](https://ens.domains/blog/post/ens-staying-on-ethereum) —— ENSv2 为什么放弃了自己的 Rollup。
- [ERC-5192：最小灵魂绑定 NFT](https://eips.ethereum.org/EIPS/eip-5192) —— `locked` 标记和它的接口。
- [ERC-6551：非同质化代币绑定账户](https://eips.ethereum.org/EIPS/eip-6551) —— 注册表、账户地址，以及关于被掏空的安全说明。
- [Metaplex Bubblegum 文档](https://metaplex.com/docs/bubblegum) —— 压缩 NFT、并发默克尔树和 DAS API。
- [Vitalik Buterin：Soulbound（2022 年 1 月）](https://vitalik.eth.limo/general/2022/01/26/soulbound.html) —— 不可转让代币这个想法的出处。

## @next
这一阶段的每个合约都握着值钱的东西：HBR、5,000 艘船、8 ETH 的铸造收入，还有让市场能搬动玩家道具的授权。这类合约被掏空的经典方式有哪些——通过接收方回调的重入、漏掉的权限检查、在另一条链上被重放的签名——HarborBoats 能扛住吗？[[vulnerabilities]]。
