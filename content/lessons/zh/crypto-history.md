---
id: crypto-history
prereqs: why-crypto
demo: crypto-history
---

# 从比特币到今天：加密世界简史

## @hook
加密的历史是一个循环：有人发明了拥有或转移价值的新办法，钱蜂拥而入，某样东西崩了，幸存者再搭起下一层。从 1980 年代的数字现金一路走到 2026 年 9 月，决定谁亏钱的始终是三个问题：谁握着私钥，借了多少钱，价格是不是在自己撑着自己。

## @bridge
[[why-crypto]] 把区块链给你的东西和它的代价放在一起称了称。这些取舍没有一条是在纸上设计出来的，每一条都是被一次发明或一场灾难发现的。这一课按时代把这个故事讲一遍。它落在第 ② 个观念：验证——每个时代都是对“你怎么知道？”的一次新回答；同时落在第 ③ 个观念：所有权——出事时谁握着私钥；以及第 ④ 个观念：激励——繁荣、杠杆与崩塌。

## @intuition

> [!REMI] 发布之前先读历史
> 在设计任何东西之前，雷米先把五十年的失败读了一遍，然后在工作室的白板上写下三个问题。**谁握着私钥？**Harbor（港湾）永远不替玩家保管他们的钱。**借了什么？**Harbor 里没有任何东西依赖杠杆。**有没有什么在自己撑着自己的价格？**Harbor 永远不承诺它的代币能自己养活自己。下面的每个时代，都在解释其中一行。

故事比比特币早得多，起点是一个简单的问题。数字货币只是数据，而数据可以复制。如果一枚硬币就是一个文件，凭什么阻止你拿同一个文件付两次钱？整整四分之一个世纪，唯一的答案是一家可信的银行来保管那本唯一的真账本。然后到了 2008 年，出现了一种不要银行也能保管这本账的办法。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="从 1982 年到 2026 年的加密时间线，标出发明与失败">
<line x1="40" y1="120" x2="690" y2="120" class="fx-axis"/>
<line x1="60" y1="120" x2="60" y2="56" class="fx-line-muted"/><circle cx="60" cy="120" r="5" class="fx-fill-orange"/><text x="60" y="36" text-anchor="middle" class="fx-t-b">1982</text><text x="60" y="50" text-anchor="middle" class="fx-t-sm">盲签名</text>
<line x1="105" y1="120" x2="105" y2="140" class="fx-line-muted"/><circle cx="105" cy="120" r="5" class="fx-fill-orange"/><text x="105" y="150" text-anchor="middle" class="fx-t-b">1997</text><text x="105" y="164" text-anchor="middle" class="fx-t-sm">Hashcash</text>
<line x1="150" y1="120" x2="150" y2="96" class="fx-line-muted"/><circle cx="150" cy="120" r="5" class="fx-fill-orange"/><text x="150" y="76" text-anchor="middle" class="fx-t-b">1998</text><text x="150" y="90" text-anchor="middle" class="fx-t-sm">b-money、bit gold</text>
<line x1="195" y1="120" x2="195" y2="180" class="fx-line-muted"/><circle cx="195" cy="120" r="5" class="fx-fill-orange"/><text x="195" y="190" text-anchor="middle" class="fx-t-b">2008</text><text x="195" y="204" text-anchor="middle" class="fx-t-sm">比特币论文</text>
<line x1="240" y1="120" x2="240" y2="56" class="fx-line-muted"/><circle cx="240" cy="120" r="5" class="fx-fill-orange"/><text x="240" y="36" text-anchor="middle" class="fx-t-b">2009</text><text x="240" y="50" text-anchor="middle" class="fx-t-sm">创世区块</text>
<line x1="285" y1="120" x2="285" y2="140" class="fx-line-muted"/><circle cx="285" cy="120" r="5" class="fx-fill-red"/><text x="285" y="150" text-anchor="middle" class="fx-t-b">2014</text><text x="285" y="164" text-anchor="middle" class="fx-t-bad">Mt. Gox 倒闭</text>
<line x1="330" y1="120" x2="330" y2="96" class="fx-line-muted"/><circle cx="330" cy="120" r="5" class="fx-fill-orange"/><text x="330" y="76" text-anchor="middle" class="fx-t-b">2015</text><text x="330" y="90" text-anchor="middle" class="fx-t-sm">以太坊</text>
<line x1="375" y1="120" x2="375" y2="180" class="fx-line-muted"/><circle cx="375" cy="120" r="5" class="fx-fill-red"/><text x="375" y="190" text-anchor="middle" class="fx-t-b">2016</text><text x="375" y="204" text-anchor="middle" class="fx-t-bad">The DAO 分叉</text>
<line x1="420" y1="120" x2="420" y2="56" class="fx-line-muted"/><circle cx="420" cy="120" r="5" class="fx-fill-orange"/><text x="420" y="36" text-anchor="middle" class="fx-t-b">2017</text><text x="420" y="50" text-anchor="middle" class="fx-t-sm">ICO 热潮</text>
<line x1="460" y1="120" x2="460" y2="140" class="fx-line-muted"/><circle cx="460" cy="120" r="5" class="fx-fill-orange"/><text x="460" y="150" text-anchor="middle" class="fx-t-b">2020</text><text x="460" y="164" text-anchor="middle" class="fx-t-sm">DeFi 之夏</text>
<line x1="500" y1="120" x2="500" y2="96" class="fx-line-muted"/><circle cx="500" cy="120" r="5" class="fx-fill-orange"/><text x="500" y="76" text-anchor="middle" class="fx-t-b">2021</text><text x="500" y="90" text-anchor="middle" class="fx-t-sm">NFT 顶峰</text>
<line x1="540" y1="120" x2="540" y2="180" class="fx-line-muted"/><circle cx="540" cy="120" r="5" class="fx-fill-red"/><text x="540" y="190" text-anchor="middle" class="fx-t-b">2022</text><text x="540" y="204" text-anchor="middle" class="fx-t-bad">Terra、FTX</text>
<line x1="575" y1="120" x2="575" y2="56" class="fx-line-muted"/><circle cx="575" cy="120" r="5" class="fx-fill-green"/><text x="575" y="36" text-anchor="middle" class="fx-t-b">2022</text><text x="575" y="50" text-anchor="middle" class="fx-t-ok">合并</text>
<line x1="615" y1="120" x2="615" y2="140" class="fx-line-muted"/><circle cx="615" cy="120" r="5" class="fx-fill-orange"/><text x="615" y="150" text-anchor="middle" class="fx-t-b">2024</text><text x="615" y="164" text-anchor="middle" class="fx-t-sm">现货 ETF</text>
<line x1="650" y1="120" x2="650" y2="96" class="fx-line-muted"/><circle cx="650" cy="120" r="5" class="fx-fill-orange"/><text x="650" y="76" text-anchor="middle" class="fx-t-b">2025</text><text x="650" y="90" text-anchor="middle" class="fx-t-sm">GENIUS、Bybit</text>
<line x1="680" y1="120" x2="680" y2="180" class="fx-line-muted"/><circle cx="680" cy="120" r="5" class="fx-fill-orange"/><text x="690" y="190" text-anchor="end" class="fx-t-b">2026</text><text x="690" y="204" text-anchor="end" class="fx-t-sm">MiCA、CLARITY</text>
<rect x="40" y="222" width="175" height="20" rx="4" class="fx-area-blue"/><text x="127" y="236" text-anchor="middle" class="fx-t-sm">数字现金</text>
<rect x="217" y="222" width="88" height="20" rx="4" class="fx-area-hl"/><text x="261" y="236" text-anchor="middle" class="fx-t-sm">比特币</text>
<rect x="307" y="222" width="88" height="20" rx="4" class="fx-area-hl"/><text x="351" y="236" text-anchor="middle" class="fx-t-sm">以太坊</text>
<rect x="397" y="222" width="121" height="20" rx="4" class="fx-area-ok"/><text x="457" y="236" text-anchor="middle" class="fx-t-sm">繁荣</text>
<rect x="520" y="222" width="40" height="20" rx="4" class="fx-area-bad"/><text x="540" y="236" text-anchor="middle" class="fx-t-sm">崩塌</text>
<rect x="562" y="222" width="130" height="20" rx="4" class="fx-area-blue"/><text x="627" y="236" text-anchor="middle" class="fx-t-sm">机构与法律</text>
</svg>
<figcaption>图 1 · 四十四年压成一条线（不按比例）。蓝点是发明，红点是失败，绿点是合并。留意这个节奏：每一波发明之后几年之内，都会跟着一次失败，教下一代人什么不能做。</figcaption>
</figure>

六个时代撑起了这个故事：

1. **需要银行的数字现金（1982–2008）。**密码学家发明了私密的电子现金，但每一种设计都依赖一个中心化的发行方。公司倒了，钱也跟着没了。
2. **不要银行的钱（2008–2014）。**比特币把签名、哈希和工作量证明结合起来，让陌生人能就同一本账达成一致。协议扛住了，但曾经最大的比特币交易所 Mt. Gox 弄丢了客户的币。
3. **一台世界计算机（2013–2016）。**以太坊让共享状态变得可编程。不到一年，一个热门合约 The DAO 里的漏洞，逼着社区在“代码即法律”和追回被盗资金之间做出选择。
4. **繁荣（2017–2021）。**如今任何人一个下午就能发行一个代币、开一个交易池或者一套收藏品。接连三波投机：代币发售、“DeFi 之夏”和 NFT。每一波都留下了真正的工具，也留下了大量亏损。
5. **2022 年的崩塌。**Terra 的稳定币螺旋式归零，借贷平台 Celsius 和交易所 FTX 倒闭，而就在这一切当中，以太坊悄悄切换到了权益证明。
6. **机构与法律（2023–2026）。**交易所交易基金（ETF）、稳定币立法、通过失窃私钥发生的巨额盗窃，以及专为美元打造的链。

这些时代背后的循环值得单独画一张图。它解释了为什么每次崩塌之后迎来的是更多的建设而不是终结，也解释了为什么那么多具体的项目再也没能回来。

::demo[crypto-history-keys]

> [!THINK] 2022 年，FTX 的客户和 Terra 的持有者都亏掉了大笔财富。如果他们把币放在自己的钱包里（自托管），两组人各自能不能躲过？
> 先猜，再点开答案。
> ---
> 能救下 FTX 的客户，救不了 Terra 的持有者。FTX 败在**托管**：客户的存款并不在客户以为的地方，提到自托管钱包里的币不会受影响。Terra 败在**设计**：币本身失去了价值，放在谁的钱包里都一样。弄清你暴露在*哪一种*失败之下，安全就做到了一半。

这一课拆成六块：

- ① 比特币之前：需要银行的数字现金
- ② 不要银行的钱，然后是一台世界计算机
- ③ 繁荣、破灭、再建设：代币、DeFi 与 NFT
- ④ 2022：失信之年，以及合并
- ⑤ 机构与法律进场（2023–2025）
- ⑥ 现状：2026 年至今

## @mechanics

### ① 比特币之前：需要银行的数字现金

数字货币的核心难题是**双花**。一张钞票同一时刻只能在一个口袋里，一个文件却可以无限复制。早期的每一种设计都用同一个办法解决它：指定某一方保管总账本，同一枚硬币第二次出现时就拒绝它。而这一方，正是弱点所在。

| 年份 | 方案 | 贡献了什么 | 缺了什么 |
|---|---|---|---|
| 1982 | David Chaum 的**盲签名**（blind signature） | 银行可以在看不到硬币内容的情况下为它签名，付款因此可以保密 | 仍由银行发行每一枚硬币、负责抓双花 |
| 1990 年代 | Chaum 的公司 **DigiCash** | 可用的私密电子现金，还有真正的银行参与试点 | 只有一家公司；它在 1998 年破产，系统随之消失 |
| 1997 | Adam Back 的 **Hashcash** | 工作量证明“邮票”：制造起来昂贵、核验起来便宜，用来对抗垃圾邮件（这个想法可追溯到 1992 年 Dwork 与 Naor 的论文） | 它不是钱：邮票不能转让 |
| 1998 | 戴维（Wei Dai）的 **b-money**、Nick Szabo 的 **bit gold** | 用计算工作量创造货币，由一组服务器记账 | 缺少一种让陌生人就交易顺序达成一致的可靠方法 |

工作量证明值得算一个数，因为它会在比特币里再次出现。一张 Hashcash 式的邮票要求你找到一个输入，使它的哈希以 \(k\) 个零比特开头。每试一次成功的概率是 \(2^{-k}\)，所以平均需要

$$
\E[\text{尝试次数}] = 2^{k}
$$

次尝试，其中 \(k\) 是要求的前导零比特数，\(\E\) 表示“期望值”。取 \(k = 20\)，就是 \(2^{20} = 1{,}048{,}576\) 次哈希，在一台普通电脑上大约一秒钟；而核验这张邮票只需要算一次哈希。制造昂贵、核验便宜，这种不对称正是所有工作量证明链的种子（见 [[pow-pos]]）。

### ② 不要银行的钱，然后是一台世界计算机

**比特币（2008–2009）。**2008 年 10 月 31 日，一篇署名“中本聪”（Satoshi Nakamoto）的论文被贴到一个密码学邮件列表上：《比特币：一种点对点的电子现金系统》。第一个区块，即创世区块，于 2009 年 1 月 3 日诞生。比特币的新想法是**让工作量证明来决定由谁写下一个区块**，并把累计工作量最多的那条链当作真实历史。想改写历史，就得比其他所有人加起来更快地重做那些工作。陌生人第一次能在没有发行方的情况下，就同一本账达成一致，双花问题解决了。姊妹课程[聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/)会深入讲比特币本身。

**Mt. Gox（2014）。**比特币的协议运转良好；围绕它的生意却常常不行。Mt. Gox 曾经是全球最大的比特币交易所，2014 年 2 月暂停提现并随即倒闭。据报道约 850,000 枚 BTC 不翼而飞，后来找回了约 200,000 枚。这大约是有史以来所有比特币的 4%，因为 \(850{,}000 / 21{,}000{,}000 \approx 4\%\)。教训后来成了一句口号：*不是你的私钥，就不是你的币*（见 [[custody]]）。

**以太坊（2013–2015）。**Vitalik Buterin（维塔利克·布特林）在 2013 年的白皮书里问：为什么每做一个应用都要新建一条链？2015 年 7 月 30 日上线的以太坊，让共享状态变得**可编程**。任何人都能部署一个程序，也就是**智能合约**：它住在一个地址上，持有资金，按照自己的代码行事，由每一个节点一模一样地执行。本课程的 \(\sigma_{t+1} = \Upsilon(\sigma_t, T)\) 就来自这里。

> [!HISTORY] The DAO 与硬分叉（2016）
> The DAO 是一个用智能合约写成的投资基金。它的代币发售从 11,000 多名投资者那里筹到了价值超过 1.5 亿美元的 ETH。2016 年 6 月 17 日，攻击者利用一个**重入**（reentrancy）漏洞——在合约更新余额之前反复回调它——抽走了 360 万枚 ETH，约占合约持有的 1,150 万枚的三分之一。社区面临选择：接受“代码即法律”，还是修改规则。2016 年 7 月 20 日，在第 1,920,000 个区块，以太坊**硬分叉**，把这些资金转进一个退款合约。拒绝分叉的人继续运行原来的链，就是今天仍在运行的**以太坊经典**（Ethereum Classic）。一年后的 2017 年 7 月 25 日，美国 SEC 在其《The DAO 调查报告》中认定 DAO 代币属于证券。这两条教训贯穿全课：见 [[vulnerabilities]] 和 [[securities-law]]。

### ③ 繁荣、破灭、再建设：代币、DeFi 与 NFT

**代币发售（2017）。**标准的代币接口 ERC-20 让发行代币几乎零成本，项目开始通过“首次代币发行”（ICO）直接向公众卖币。Block.one 的 EOS 发售从 2017 年 6 月持续到 2018 年 6 月，筹集约 40 亿美元；2019 年，SEC 与该公司和解，罚款 2,400 万美元。中国于 2017 年 9 月 4 日禁止了 ICO。2020 年，Telegram 在 SEC 起诉其代币发售之后，同意向投资者退还 12.24 亿美元。2017 年还显示了代码漏洞有多么不可挽回：2017 年 7 月，Parity 多签钱包的一个缺陷让攻击者拿走了 153,037 枚 ETH；11 月，一名用户取得了共享库合约的所有权并把它销毁，依赖它的钱包里超过 500,000 枚 ETH 被永久冻结。

**DeFi 之夏（2020）。**用公式给资产定价的交易池（自动做市商）、借贷市场，以及奖励流动性提供者的机制，把以太坊变成了一套可以互相调用的金融积木。2020 年 9 月 16 日 Uniswap 推出 UNI 代币时，凡是在 9 月 1 日之前用过它的地址都能领取 400 UNI，总共约 251,534 个地址。可组合性是双刃剑：2020 年 2 月针对 bZx 的首批知名**闪电贷**（flash loan）攻击，在一笔交易的时长里借来数百万美元操纵价格；同年 10 月，Harvest Finance 以同样的手法损失了 3,380 万美元。

**NFT 与跨链桥（2021–2022）。**用于艺术品和收藏品的独一无二的代币爆发了：2021 年，至少有 442 亿美元被转入 NFT 合约（Chainalysis，含刷量交易）。资金还通过**跨链桥**在链与链之间流动，而跨链桥成了整个领域最大的靶子：Poly Network（约 6.11 亿美元，2021 年 8 月，大部分已归还）、Wormhole（3.26 亿美元，2022 年 2 月）和 Ronin（约 6.24 亿美元，2022 年 3 月）。

<figure>
<svg viewBox="0 0 640 300" role="img" aria-label="加密的炒作周期：建设、投机、崩塌、学习，再建设">
<defs><marker id="crypto-history-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="230" y="14" width="180" height="58" rx="10" class="fx-ok"/><text x="320" y="36" text-anchor="middle" class="fx-t-b">1 · 建设</text><text x="320" y="56" text-anchor="middle" class="fx-t-sm">比特币、以太坊、DeFi</text>
<rect x="440" y="120" width="186" height="58" rx="10" class="fx-hl"/><text x="533" y="142" text-anchor="middle" class="fx-t-b">2 · 投机</text><text x="533" y="162" text-anchor="middle" class="fx-t-sm">ICO、NFT、meme 币</text>
<rect x="230" y="228" width="180" height="58" rx="10" class="fx-bad"/><text x="320" y="250" text-anchor="middle" class="fx-t-b">3 · 崩塌</text><text x="320" y="270" text-anchor="middle" class="fx-t-sm">Mt. Gox、Terra、FTX</text>
<rect x="14" y="120" width="186" height="58" rx="10" class="fx-gold"/><text x="107" y="142" text-anchor="middle" class="fx-t-b">4 · 吸取教训</text><text x="107" y="162" text-anchor="middle" class="fx-t-sm">自托管、审计、立法</text>
<path d="M410,43 Q520,50 533,118" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M533,178 Q520,250 412,257" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M230,257 Q120,250 107,180" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<path d="M107,120 Q120,50 228,43" fill="none" class="fx-line" marker-end="url(#crypto-history-ah)"/>
<text x="320" y="138" text-anchor="middle" class="fx-t">每转一圈</text>
<text x="320" y="156" text-anchor="middle" class="fx-t">都留下工具和规则</text>
</svg>
<figcaption>图 2 · 这个循环。真正的发明吸引资金；资金跑得比使用快；一次失败把价格打回原形；幸存者把失败变成规则或工具（Mt. Gox 和 FTX 之后的自托管，The DAO 之后的审计，Terra 之后的超额抵押）。整个领域穿越每一圈都在长大，但单个项目一旦下坠，通常就回不来了。</figcaption>
</figure>

为什么大多数项目崩盘之后回不来？因为亏损和收益并不对称。如果价格从高点下跌了比例 \(d\)，要回到原位需要的涨幅是

$$
g = \frac{1}{1-d} - 1
$$

其中 \(d\) 是回撤幅度（0.5 表示“跌了 50%”），\(g\) 是所需涨幅（1.0 表示“涨 100%”）。

> [!EXAMPLE] 坑有多深
> - **NFT 总市值：**从 2022 年初的约 170 亿美元跌到 2026 年 9 月 27 日的约 20.5 亿美元（CoinGecko），所以 \(d = 1 - 2.05/17 \approx 0.88\)，\(g = 1/0.12 - 1 \approx 7.3\)。市场需要增长约 8.3 倍、也就是上涨约 730%，才能回到顶峰。
> - **TRUMP meme 币：**2026 年 9 月比历史最高点低约 97%，所以 \(g = 1/0.03 - 1 \approx 32\)。从顶峰一直拿着的人，需要价格上涨 33 倍才能回本。
> - **跌 50%** 需要涨 100% 才能回来，几乎每个人第一次听到都会吃一惊。

### ④ 2022：失信之年，以及合并

**Terra（2022 年 5 月）。**UST 是一种“算法稳定币”。它背后没有存在银行里的美元；取而代之的是，任何人随时都能把 1 枚 UST 换成价值 1 美元、为此新铸造出来的姊妹代币 LUNA。只要大家相信 LUNA，这就行得通。当大户纷纷逃离 UST，兑换就铸造出海量的 LUNA，LUNA 价格崩溃，每枚 UST 换来的 LUNA 越来越不值钱，于是更多持有者出逃。这就是**反身性**（reflexivity）：一个用自己的代币撑住自己价格的机制。UST 的供应量在 2022 年 5 月 7 日达到 187.7 亿美元的峰值；据报道，UST 和 LUNA 在一周之内合计蒸发了近 450 亿美元的价值（见 [[stablecoin-designs]]）。

**Celsius 和 FTX（2022 年 6 月至 11 月）。**Celsius 是一家向储户支付高收益的加密借贷平台，2022 年 6 月冻结提现，次月申请破产。FTX 当时是全球最大的交易所之一，2022 年 11 月在几天之内崩溃，起因是客户存款被曝出被一家关联交易公司动用。FTX 当月申请破产，其创始人在 2023 年 11 月被判欺诈罪成立。两者都是**托管**失败，又被**杠杆**放大：用户以为安安稳稳放着的钱，早已被借出去或者拿去赌了。

**合并（2022 年 9 月 15 日）。**就在头条新闻都在报道崩盘的时候，以太坊把共识从工作量证明切换成了**权益证明**，用锁定 ETH 作抵押的验证者取代了矿工（见 [[pow-pos]]）。能耗下降了约 99.95%，新 ETH 的发行也减少到约四分之一：

$$
\frac{I_{\text{PoW}}}{I_{\text{PoS}}} \approx \frac{2 \times 6{,}500 \times 365}{166.3\sqrt{43{,}400{,}000}} \approx \frac{4.7\text{M}}{1.1\text{M}} \approx 4.3
$$

其中 \(I_{\text{PoW}}\) 是合并之前挖矿每年新造的 ETH（每个区块 2 ETH，每天约 6,500 个区块，忽略较小的“叔块”奖励），\(I_{\text{PoS}}\) 是今天给质押者的理想发行量，约为每年 \(166.3\sqrt{N}\) ETH，\(N\) 是质押的 ETH 总量，这里取 4,340 万（2026 年 9 月）。166.3 这个数来自以太坊的共识规范，[[staking-economics]] 会讲它的来历。

> [!EXAMPLE] ETH 现在是通缩的吗？
> 不是。一部分手续费会被燃烧，但 2026 年 9 月 27 日的供应量是 122,078,724 ETH（ultrasound.money），合并时是 120,521,141：大约四年里增加了 \(+1{,}557{,}583\) ETH，仅过去十二个月就增长了 \(+0.82\%\)。按今天的低手续费，燃烧每年只有约 15,000 ETH，而发行约 110 万。合并之后供应量确实缩减过一段时间，在 2024 年 4 月 5 日触底于 1.2006 亿 ETH，此后一直在增长：“超声波货币”这句口号说的是 2022–2024 年，不是 2026 年。

> [!KEY] 反复出现的三种失败模式
> **托管**：私钥握在别人手里（2014 年的 Mt. Gox，2022 年的 Celsius 和 FTX，2025 年的 Bybit）。**杠杆**：借来的钱把一次下跌变成一场踩踏（2022 年；2025 年 10 月 10–11 日，超过 190 亿美元的仓位被清算）。**反身性**：能把自己撑上去的价格，也能把自己拽下来（2022 年的 Terra，以及此后许多“收益型”代币）。信任任何一款加密产品之前，先问问它暴露在这三种里的哪一种。

### ⑤ 机构与法律进场（2023–2025）

- **2023 年 3 月：稳定币遭遇银行挤兑。**硅谷银行（SVB）倒闭时存着 USDC 33 亿美元的储备，USDC 一度跌到 0.8767 美元，几天后才恢复。稳定币的安全程度，取决于它的储备放在哪里（见 [[stablecoins]]）。
- **2024 年 3 月 13 日：Dencun 升级。**以太坊为二层网络增加了一种叫 **blob**（数据块）的廉价数据空间，大幅降低了它们的手续费。Base 上十分之一美分的转账就依赖于它（见 [[rollups]]）。
- **2024 年：交易所交易基金。**美国现货比特币 ETF 于 2024 年 1 月 11 日开始交易，现货以太币 ETF 于 2024 年 7 月 23 日开始交易。截至 2026 年 9 月 25 日，美国比特币 ETF 累计净流入约 575 亿美元（Farside）。
- **2025 年 2 月 21 日：有记录以来最大的一次盗窃。**攻击者入侵了 Safe{Wallet} 一名开发者的电脑，向交易所 Bybit 提供了一个恶意界面，Bybit 的签名人批准了一笔看上去再平常不过的转账。约 15 亿美元的 ETH 被盗，FBI 将其归咎于朝鲜。智能合约的代码没问题；出问题的是它周围的人和软件（见 [[hack-casebook]]）。
- **2025 年 5 月 7 日：Pectra 升级。**普通以太坊账户获得了像智能账户一样行事的能力（EIP-7702），每个验证者也能质押多得多的 ETH。
- **2025 年 7 月 18 日：GENIUS 法案。**美国第一部针对支付型稳定币的联邦法律：足额储备、每月披露、不得向持有人支付利息。
- **2025 年 10 月 10–11 日：规模最大的连环清算。**一天之内超过 190 亿美元的杠杆仓位被强制平仓，再次提醒人们：推动大多数崩盘的是杠杆，而不是技术。
- **2025 年 12 月 3 日：Fusaka 升级。**借助一种叫 PeerDAS 的技术，以太坊为二层网络提供的数据容量再次提高。

### ⑥ 现状：2026 年至今

> [!FACT] 2026 年的加密世界（截至 2026 年 9 月下旬）
> - **稳定币**突破约 3,116 亿美元（DefiLlama，2026 年 9 月 27 日）。专为稳定币打造的链相继上线：由 Stripe 和 Paradigm 孵化的 Tempo（3 月 18 日），以及 Circle 的 Arc（9 月 16 日）。
> - **DeFi** 继续成熟：Aave v4 于 2026 年 3 月 30 日在以太坊上线。
> - **黑客事件**仍主要来自私钥和基础设施，而不是合约代码：Drift（约 2.85 亿美元，4 月 1 日）、通过单一验证者跨链配置被攻破的 KelpDAO rsETH（约 2.9 亿美元，4 月 18 日），以及 Liquid Network 侧链（9 月 6 日约 3.2 亿美元，大部分已归还）。
> - **法律：**欧盟 MiCA 对存量企业的过渡期于 2026 年 7 月 1 日结束。在美国，市场结构法案 CLARITY 于 2026 年 9 月 15 日在参议院终止辩论投票中以 49 比 50 失败。SEC 在 2026 年 3 月表示大多数加密资产本身不是证券，并于 2026 年 9 月 17 日为代币化股票的交易发布了一项有限豁免。香港于 2026 年 4 月 10 日向首批两家稳定币发行人发放牌照。
> - **预测市场**火爆：Kalshi 与 Polymarket 报告 2026 年 8 月合计成交约 450 亿美元，Polymarket 在 8 月底的估值约为 210 亿美元。
> - **以太坊的下一次升级** Glamsterdam，计划于 2026 年 10 月 6 日上 Sepolia 测试网，主网目标为第四季度；目前尚未上线。

历史不会一模一样地重演，但它的三种失败模式会。下一课盘点当下：2026 年 9 月都有些什么，每一块有多大，以及怎样读这些数字而不被它们骗到。

## @analogy
想想航空的历史。先是一批发明家，造出勉强能飞的脆弱机器。接着是卖票载客的特技飞行员、涌进航空公司的资金，以及一次次坠机。每一次坠机都留下了点什么：黑匣子、检查清单、飞行员最长飞行时数的规定、一个监管机构。今天坐飞机安全，不是因为早期的飞机安全，而是因为每一次失败都被变成了一道程序。

加密走过了同样的循环，只是速度快了许多倍。Mt. Gox 和 FTX 催生了自托管的习惯和对储备证明的要求。The DAO 催生了审计和防重入保护。Terra 让人们对任何自己撑着自己价格的东西深怀戒心。一次次跨链桥被盗催生了多签、时间锁，以及对“到底必须信任谁”更敏锐的意识。整个领域穿越每一圈都在长大，正如航空业一样。

类比失效的地方：飞机坠毁是因为物理和操作失误，而大多数加密失败来自人：被偷的私钥、借来的钱、自我强化的激励循环。没有一个对每条链都有管辖权的空难调查委员会，所以每一条教训都得跨越国界、靠大家自愿吸取。还有，机票不会在交易所里交易；在加密世界里，乘客往往同时也在押注航空公司。

## @misconceptions
- **“比特币是人类第一次尝试做数字货币。”** —— 数字现金可以追溯到 1982 年 Chaum 的盲签名和 1990 年代的 DigiCash。比特币是第一个不需要可信发行方就能运转的设计。
- **“比特币和以太坊在 2022 年被黑了。”** —— 协议一直在运行。出问题的是围绕它们的交易所、借贷平台、跨链桥和应用，以及它们对别人资金的托管。
- **“The DAO 分叉证明开发者想改链就能改链。”** —— 它需要整个社区的广泛同意，不同意的人把原来的链保留成了以太坊经典。改写是可能的，但代价高昂，而且人人看得见。
- **“崩盘之后，加密就会消失。”** —— 整个领域穿越每一圈都在长大，但单个项目很少能恢复：回撤 88% 需要涨 7.3 倍才能回本，回撤 97% 需要涨 32 倍。
- **“合并之后 ETH 就通缩了。”** —— 截至 2026 年 9 月 27 日的一年里，供应量增长了 0.82%。它只在合并之后、手续费较高的一段时间里缩减过，自 2024 年 4 月以来一直在增长。
- **“最大的黑客事件已经是过去时了。”** —— 有史以来最大的盗窃案，Bybit 的约 15 亿美元，发生在 2025 年 2 月；2026 年又已经添了好几起约 3 亿美元的损失。

## @takeaways
- 整整四分之一个世纪，数字现金都需要一个可信的发行方来阻止双花；比特币（2008–2009）让工作量证明来决定谁写账本，从而去掉了发行方。
- 以太坊（2015）让共享状态变得可编程，The DAO 分叉（2016）表明代码运行在社会共识之中。
- 2017、2020 和 2021 年的繁荣留下了真正的工具，也留下了深深的回撤：下跌比例 \(d\) 需要 \(1/(1-d) - 1\) 的涨幅才能回来。
- 同样三种失败模式反复出现：托管（Mt. Gox、FTX、Bybit）、杠杆（2022 年，2025 年 10 月）和反身性（Terra）。
- 2023 年以来，机构和法律纷纷进场（ETF、GENIUS、MiCA），而盗窃转向了失窃的私钥和被攻破的基础设施。

## @quiz
1. 2008 年之前的每一种数字现金设计，都没能在没有可信第三方的情况下做到什么？
   - [x] 就付款顺序达成一致，使同一枚硬币不能花两次
   - [ ] 让签名无法伪造
   - [ ] 足够快地计算哈希
   - [ ] 通过互联网发送消息
   > 签名和哈希在 1980 和 1990 年代就已经可用。缺的是陌生人之间就同一本账达成一致；每一种设计都指定一个发行方来抓双花。比特币的工作量证明取代了这个发行方。
2. 2022 年 11 月 FTX 倒闭时，客户失去了存款。这重复了哪一条更早的教训？
   - [ ] 算法稳定币具有反身性，正如 Terra 所示
   - [x] 托管：放在中介那里的钱，安全程度取决于它是否诚实、是否有偿付能力，正如 2014 年的 Mt. Gox 所示
   - [ ] 重入漏洞会抽干合约，正如 The DAO 所示
   - [ ] 工作量证明太耗电
   > Mt. Gox 和 FTX 都替客户保管币，也都作为托管方失败了。放在客户自己钱包里的币不会受影响。Terra 是另一种失败：资产本身坏掉了。
3. Terra 的 UST 随时可以换成价值 1 美元、新铸造出来的 LUNA。为什么这个机制在 2022 年 5 月陷入了螺旋？
   - [ ] 黑客偷走了 UST 的美元储备
   - [ ] 监管机构冻结了 Terra 的合约
   - [x] 大规模兑换铸造出海量 LUNA，压垮了它的价格，使 UST 更不可信，又引发了更多兑换
   - [ ] 以太坊的合并破坏了 Terra 的共识
   > UST 没有银行储备；它的锚定靠的是 LUNA 的价值，而 LUNA 又得由锚定机制自己创造出来。一个能撑起自己价格的机制，也能把价格拽下来：这就是反身性。
4. 一个代币从高点下跌了 97%。它必须从这里涨多少才能回到原位？
   - [ ] 97%
   - [ ] 约 3 倍
   - [ ] 约 10 倍
   - [x] 约 33 倍
   > \(g = 1/(1-0.97) - 1 = 1/0.03 - 1 \approx 32\)，即上涨约 3,200%，价格要乘以约 33。亏损和收益并不对称：连跌 50% 都需要涨 100% 才能回来。
5. 为什么合并时新 ETH 的发行量减少到了约四分之一？
   - [ ] 因为手续费燃烧超过了发行
   - [x] 因为每年付给质押者约 \(166.3\sqrt{N}\) ETH，远少于每个区块付给矿工 2 ETH
   - [ ] 因为出块变慢了
   - [ ] 因为 ETH 的供应量被限定在 1.2 亿枚
   > 挖矿每年约付出 \(2 \times 6{,}500 \times 365 \approx 470\) 万 ETH；按 4,340 万 ETH 质押量计算，质押每年约付出 110 万。供应量仍在增长，截至 2026 年 9 月的一年里增长了 0.82%，所以 ETH 既没有上限，也不是通缩的。
6. 2016 年 The DAO 被盗之后，以一次追回资金的硬分叉收场。这说明了什么？
   - [ ] 开发者随时可以修改任何区块链
   - [x] 代码运行在社会共识之中：足够大的多数可以采纳新规则，不同意的人可以保留旧链
   - [ ] 智能合约不可能有漏洞
   - [ ] 工作量证明链不可能分叉
   > 这次分叉需要广泛的同意，而且对所有人都是可见的。少数派保留了原来的规则，成为以太坊经典。改变历史是可能的，但只能通过共识，而且要付出真实的代价。

## @further
- [Bitcoin: A Peer-to-Peer Electronic Cash System（2008）](https://bitcoin.org/bitcoin.pdf) —— 终结了“没有发行方的货币”这场长期探索的那篇论文。
- [ethereum.org：以太坊的历史](https://ethereum.org/en/history/) —— 从 Frontier（2015）到合并的每一次升级，附日期和区块号。
- [DigiCash（维基百科）](https://en.wikipedia.org/wiki/DigiCash) —— 第一家私密电子现金公司的兴衰。
- [SEC 关于 The DAO 的调查报告（2017）](https://www.sec.gov/litigation/investreport/34-81207.pdf) —— 监管机构为什么把 DAO 代币认定为证券。
- [Chainalysis：2025 年的加密盗窃](https://www.chainalysis.com/blog/crypto-hacking-stolen-funds-2026/) —— Bybit 被盗案，以及朝鲜在 2025 年损失中的占比。
- [聪之路 · 姊妹课程](https://evidex-cloud.github.io/nextdawn-satoshi-path/) —— 深入讲比特币自身的历史和设计。
- [新金融之路 · 姊妹课程](https://evidex-cloud.github.io/droplet-labs-finance-path/) —— ETF、财库公司，以及传统金融怎样吸纳加密。

## @next
历史交给我们一个拥挤的当下：几十条链、数千亿美元的稳定币、代币化基金、预测市场和 AI 智能体。每一块到底有多大？怎样读这些数字才不被骗？[[landscape-2026]] 来画这张地图。
