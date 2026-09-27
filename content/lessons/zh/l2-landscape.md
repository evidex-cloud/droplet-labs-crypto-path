---
id: l2-landscape
prereqs: rollups, optimistic-rollups, zk-rollups, data-availability
demo: l2-landscape
---

# L2 版图：排序器、去中心化阶段与超级链

## @hook
截至 2026 年 9 月 27 日，以太坊的 L2 共保障着约 447 亿美元，可“L2”这个词底下藏着截然不同的承诺。少数几条链上，就算所有运营方一起翻脸，你也走得掉；大多数链上——L2BEAT 跟踪的 101 个项目里有 71 个——一小撮人仍然能推翻规则。这一课递给你一把尺子（阶段、强制包含、退出窗口），再拿着它把地图走一遍。

## @bridge
[[rollups]]、[[optimistic-rollups]] 和 [[zk-rollups]] 造好了机器，[[data-availability]] 讲清了它必须公布什么。现在的问题是：谁在开这些机器、谁能改它们——给交易排序的排序器、能升级合约的密钥、收手续费的公司。这一课落在第 ② 个观念：验证——用户还得信任什么？同时落在第 ④ 个观念：激励——谁赚了什么，运营方为什么迟迟不肯松开方向盘。

## @intuition
先看地图。L2BEAT 用**保障总值**（total value secured，TVS）衡量一条 L2 的规模：链上所有依赖它的跨链桥和规则的资产价值。2026 年 9 月 27 日，大头集中在两条链上。

<figure>
<svg viewBox="0 0 680 318" role="img" aria-label="2026 年 9 月 27 日最大的几条 L2 的保障总值，按阶段着色">
<text x="150" y="44" text-anchor="end" class="fx-t">Base</text><rect x="160" y="30" width="440" height="18" rx="3" class="fx-ok"/><text x="606" y="44" class="fx-t-sm">164.9 亿</text>
<text x="150" y="68" text-anchor="end" class="fx-t">Arbitrum One</text><rect x="160" y="54" width="314" height="18" rx="3" class="fx-ok"/><text x="480" y="68" class="fx-t-sm">117.6 亿</text>
<text x="150" y="92" text-anchor="end" class="fx-t">Polygon PoS</text><rect x="160" y="78" width="109" height="18" rx="3" class="fx-box2"/><text x="275" y="92" class="fx-t-sm">41.0 亿 · 不是 rollup</text>
<text x="150" y="116" text-anchor="end" class="fx-t">Robinhood Chain</text><rect x="160" y="102" width="77" height="18" rx="3" class="fx-box2"/><text x="243" y="116" class="fx-t-sm">28.8 亿 · 未达第 0 阶段</text>
<text x="150" y="140" text-anchor="end" class="fx-t">OP Mainnet</text><rect x="160" y="126" width="53" height="18" rx="3" class="fx-ok"/><text x="219" y="140" class="fx-t-sm">20.0 亿</text>
<text x="150" y="164" text-anchor="end" class="fx-t">Mantle</text><rect x="160" y="150" width="40" height="18" rx="3" class="fx-btc"/><text x="206" y="164" class="fx-t-sm">15.1 亿</text>
<text x="150" y="188" text-anchor="end" class="fx-t">Lighter</text><rect x="160" y="174" width="38" height="18" rx="3" class="fx-btc"/><text x="204" y="188" class="fx-t-sm">14.1 亿</text>
<text x="150" y="212" text-anchor="end" class="fx-t">World Chain</text><rect x="160" y="198" width="13" height="18" rx="3" class="fx-btc"/><text x="179" y="212" class="fx-t-sm">5.0 亿</text>
<text x="150" y="236" text-anchor="end" class="fx-t">Starknet</text><rect x="160" y="222" width="12" height="18" rx="3" class="fx-ok"/><text x="178" y="236" class="fx-t-sm">4.5 亿</text>
<text x="150" y="260" text-anchor="end" class="fx-t">Ink</text><rect x="160" y="246" width="11" height="18" rx="3" class="fx-ok"/><text x="177" y="260" class="fx-t-sm">4.1 亿</text>
<rect x="160" y="286" width="14" height="12" rx="2" class="fx-ok"/><text x="180" y="296" class="fx-t-sm">第 1 阶段</text>
<rect x="250" y="286" width="14" height="12" rx="2" class="fx-btc"/><text x="270" y="296" class="fx-t-sm">第 0 阶段</text>
<rect x="340" y="286" width="14" height="12" rx="2" class="fx-box2"/><text x="360" y="296" class="fx-t-sm">未达第 0 阶段 / 不是 rollup</text>
<text x="160" y="20" class="fx-t-sm">保障总值（美元），L2BEAT，2026-09-27（全部 L2 合计约 447 亿）</text>
</svg>
<figcaption>图 1 · 按保障总值排名前十的 L2。Base 和 Arbitrum One 两家合计约占 63%；只有绿色的几条到了第 1 阶段。剩下的约九十条链分享余下的部分。</figcaption>
</figure>

不过，一张规模排行榜对安全性什么也没说。要判断安全，拿三个问题去问任何一条 L2：

1. **谁给我的交易排序？他们不让我进，我怎么进？** 几乎每条 L2 都只有一个**排序器**（sequencer），由团队运营，决定交易的先后。如果它不理你，有没有一条经过以太坊、它挡不住的路？这条路要走多久？
2. **谁能改规则？改之前给我多少预警？** L2 的合约通常可升级。谁握着密钥？从宣布升级到执行，中间隔多久？
3. **如果运营这条链的人全部消失或者翻脸，我还能把钱取出来吗？** 这要求证明任何人都能提交、数据放在 L1 上、软件任何人都能运行。

L2BEAT 把这三个问题做成了一架**阶段**阶梯，思路来自维塔利克·布特林 2022 年 11 月的提议——“卸掉训练轮”。**第 0 阶段**：形式上是 Rollup——有证明，数据在 L1——但运营方仍能推翻一切。**第 1 阶段**：只有一个**安全委员会**（Security Council，至少 8 名公开身份的成员，需 75% 同意才能行动）能推翻；其他任何升级都要给用户至少 5 天离场。**第 2 阶段**：证明完全无需许可，任何不想要的升级前用户至少有 30 天预警，委员会只能处理链上可证明的漏洞。

<figure>
<svg viewBox="0 0 680 236" role="img" aria-label="阶段阶梯：第 0、1、2 阶段及其要求">
<rect x="20" y="150" width="200" height="74" rx="10" class="fx-btc"/>
<text x="120" y="172" text-anchor="middle" class="fx-t-b">第 0 阶段 · 装着训练轮</text>
<text x="120" y="190" text-anchor="middle" class="fx-t-sm">有证明，数据在 L1</text>
<text x="120" y="206" text-anchor="middle" class="fx-t-sm">运营方能推翻一切</text>
<rect x="240" y="92" width="200" height="132" rx="10" class="fx-hl"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">第 1 阶段 · 训练轮受限</text>
<text x="340" y="134" text-anchor="middle" class="fx-t-sm">只有安全委员会</text>
<text x="340" y="150" text-anchor="middle" class="fx-t-sm">（≥ 8 人，≥ 75% 同意）</text>
<text x="340" y="166" text-anchor="middle" class="fx-t-sm">能推翻；其他任何升级</text>
<text x="340" y="182" text-anchor="middle" class="fx-t-sm">都要给 ≥ 5 天离场</text>
<text x="340" y="198" text-anchor="middle" class="fx-t-sm">挑战期 ≥ 5 天</text>
<rect x="460" y="30" width="200" height="194" rx="10" class="fx-ok"/>
<text x="560" y="52" text-anchor="middle" class="fx-t-b">第 2 阶段 · 卸掉训练轮</text>
<text x="560" y="72" text-anchor="middle" class="fx-t-sm">证明无需许可</text>
<text x="560" y="88" text-anchor="middle" class="fx-t-sm">任何不想要的升级前</text>
<text x="560" y="104" text-anchor="middle" class="fx-t-sm">都有 ≥ 30 天离场</text>
<text x="560" y="120" text-anchor="middle" class="fx-t-sm">委员会只管可证明的漏洞</text>
<text x="560" y="136" text-anchor="middle" class="fx-t-sm">挑战期 ≥ 7 天</text>
<text x="120" y="140" text-anchor="middle" class="fx-t-b">71 个项目</text>
<text x="340" y="82" text-anchor="middle" class="fx-t-b">6 个项目</text>
<text x="560" y="20" text-anchor="middle" class="fx-t-b">4 个项目（都很小）</text>
</svg>
<figcaption>图 2 · 截至 2026 年 9 月 27 日的阶段阶梯（L2BEAT 统计；另有 20 个项目“不适用”，比如没有证明系统的链）。每上一级，就拿掉一种运营方推翻用户的途径。目前的第 1 阶段：Base、Arbitrum One、OP Mainnet、Starknet、Ink 和 Unichain。</figcaption>
</figure>

> [!THINK] L2BEAT 把 Base 列为第 1 阶段，却把 Base 的退出窗口写成“无”。一条可以不打招呼就升级的链，怎么还能算第 1 阶段？
> 先猜，再点开答案。
> ---
> 因为 Base 的每一次升级都需要它的安全委员会签字，而第 1 阶段允许委员会即时行动。5 天的退出窗口只针对绕过委员会的升级。代价是信任：Base 的用户要相信这个委员会——至少 8 名具名成员、75% 才能行动——不会被攻破或被胁迫。到第 2 阶段，这份权力除了处理可证明的漏洞之外都会被拿走。

> [!REMI] Harbor 为什么住在 Base 上——以及这意味着什么
> 雷米需要让世界各地的玩家便宜地付小额的钱。2026 年 9 月 26 日，Base 上一笔交易的中位成本约 0.001 美元，链上约有 49.7 亿美元稳定币，按价值是最大的 L2。所以 Harbor 在 Base 上线。雷米也写下了 HBR 发行之后，持有人要信任的东西：Base 的安全委员会没有被攻破（第 1 阶段，没有退出窗口）；Base 的排序器如果不理某个玩家，走 L1 的通道能在 12 小时内把交易强制收录进链；提款回 L1 要 5 天，Base 的两套证明系统一致时约 1 天；而一次停机——比如 2026 年 6 月 25 日那次 116 分钟的停摆——会暂停交易，但永远拿不走任何人的 HBR。

这一课拆成六块：

- ① 阶段框架，逐条看清
- ② 排序器、审查与强制包含
- ③ 升级密钥与安全委员会的实际操作
- ④ 排序器的生意经
- ⑤ 技术栈、超级链与 L3
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 阶段框架，逐条看清

L2BEAT 在 2023 年 6 月把阶段正式化；权威版本是它论坛上的规范，最后一次修订在 2026 年 5 月 5 日。转述如下：

- **第 0 阶段**要求：项目自称 Rollup；在 L1 上提交状态根；重建状态所需的全部数据都在 L1 上；公开能仅凭 L1 数据重建状态的节点软件；有一个真正运转的证明系统——如果是欺诈证明，至少 5 个外部参与者能提交。达不到的项目被列为“其他”，不算 Rollup。（“5 个外部挑战者”这条在 2025 年 6 月从第 1 阶段挪到了第 0 阶段。）
- **第 1 阶段**只有一条原则：除了漏洞之外，想永久卡住用户的提款、或者硬塞进一笔无效提款，唯一的办法是攻破安全委员会的至少 75%。委员会至少 8 人、身份公开、门槛 75%。委员会以外的任何人发起的升级，都必须给用户**至少 5 天的退出窗口**；乐观 Rollup 的**挑战期至少 5 天**。
- **第 2 阶段**要求：欺诈证明无需许可；任何不想要的升级前至少 30 天可以离场；委员会只能处理能在链上裁决的漏洞（比如两份互相矛盾的有效证明）；挑战期至少 7 天。

5 天这个数是新的。2026 年 4 月 30 日，L2BEAT 把第 1 阶段的最短挑战期从 7 天砍到 5 天。理由是：7 天是按以太坊本身遭到 51% “强审查”攻击来算的（约 6 天发现并分叉，再加 1 天完成博弈）；对第 1 阶段，现在只预留 1 天给经济和软审查博弈，另加 4 天给网络层面的延迟。

阶段规则真正衡量的是**退出窗口**（exit window）。大致是：

$$
W_{\text{退出}} = D_{\text{升级}} - D_{\text{强制}}
$$

其中 \(D_{\text{升级}}\) 是从宣布升级到执行之间的延迟，\(D_{\text{强制}}\) 是排序器最多能把你的退出交易挡多久、直到 L1 上的强制包含通道把它送进去。\(W_{\text{退出}}\) 就是你的退出交易确定能被打包之后，还剩多少时间可以应对。

> [!EXAMPLE] 两个退出窗口
> Arbitrum One 的 DAO 升级要在 L2 上等 8 天、L1 上再等 3 天，共 11 天；强制包含最多 1 天，所以 \(W_{\text{退出}} \approx 11 - 1 = 10\) 天，L2BEAT 报告的也是约 10 天——远高于 5 天的门槛。（它 9-of-12 的安全委员会仍然可以即时升级，第 1 阶段允许这样：\(9/12 = 75\%\)。）一条假想的链，时间锁 6 天、强制包含延迟 2 天，\(W_{\text{退出}} = 6 - 2 = 4\) 天，达不到第 1 阶段。

L2BEAT 还有一项更严的检查——**撒手测试**（walkaway test）：如果运营方变坏、安全委员会失灵或消失，用户还能退出吗？Base、Arbitrum One 和 OP Mainnet 通过；Starknet 是第 1 阶段，但没通过。2026 年 3 月，以太坊基金会表示，朝信任最小化努力的 L2 至少应达到第 1 阶段，并通过撒手测试。

### ② 排序器、审查与强制包含

**排序器**接收交易、排好顺序、给用户一个快速确认，之后再把批次提交到 L1。几乎每条主要的 L2 仍然只有一个排序器，由团队运营。截至 2026 年 9 月的例外：Starknet 有三个排序器彼此达成共识（都由 StarkWare 运营）；Aztec 有一个去中心化的排序器集合；Taiko 是**基于 L1 排序的 Rollup**（based rollup），由以太坊自己的提议者排序，每个纪元有一名白名单预确认者。

单一排序器**能**做的：给交易重新排序（从而捕获或出售 MEV——Arbitrum 从 2025 年 4 月起用 Timeboost 拍卖时间优势）、拖延、无视，或者彻底停机。它**不能**做的：伪造你的签名，或者提交一个证明系统不认的状态。它的权力在“什么时候”，不在“是什么”。

所以逃生口很重要。**强制包含**（forced inclusion）让用户把交易提交给 L1 上的一个收件箱合约；过了规定的延迟，Rollup 必须把它打包进去，否则下一个状态就无效。各链的延迟差别很大（L2BEAT，2026 年 9 月）：

| 链 | 强制包含 |
|---|---|
| OP Mainnet、Base、Unichain、Ink、Soneium、Celo、Mantle | 最多 12 小时 |
| Arbitrum One | 最多 24 小时 |
| Scroll | 最多 7 天（强制批次模式） |
| ZKsync Era | 只能经 L1 排队；排序器可以卡住整个队列 |
| Linea | 没有这个机制（6 个月不做最终化，运营者角色才向外开放） |
| Robinhood Chain | 没有保证（交易过滤可以挡住强制交易） |

于是，从一条搞审查的 L2 把钱取回 L1，最坏情况下要

$$
T_{\text{逃离}} = D_{\text{强制}} + D_{\text{提款}}
$$

其中 \(D_{\text{提款}}\) 是一笔提款在 L1 上最终确定之前的证明或挑战延迟。Base：\(12\ \text{小时} + 5\ \text{天} = 5.5\) 天；两套证明系统一致时约 \(12\ \text{小时} + 1\ \text{天} = 1.5\) 天。Arbitrum One：\(1\ \text{天} + 6\ \text{天}\ 8\ \text{小时} \approx 7.3\) 天。

停机是排序器失灵的日常版本。Base 在 2025 年 8 月 5 日停了 33 分钟，2026 年 6 月 25–26 日又停了 116 分钟加 20 分钟（排序器状态 bug）；Starknet 在 2026 年 1 月 5 日回滚了 18 分钟的历史，停摆四个多小时；Lighter 在 2025 年 10 月 10 日宕机 4.5 小时。停机期间资金仍可经 L1 提取，但新交易全部卡住。

另一个方向是追求速度的**预确认**（preconfirmation）：区块还没出来，排序器先承诺某笔交易的位置。Base 的 Flashblocks 在 2 秒的区块里给出 200 毫秒的确认（2025 年 7 月起）；MegaETH 大约每 10 毫秒出一个迷你区块。预确认只是排序器的一句话，靠它的信誉担保——不是以太坊的最终性。在 L2 和 L1 上把速度推得更远的链，是 [[parallel-evms]] 的主题。

两种去掉单一排序器的思路，命运各不相同。**基于 L1 排序的 Rollup**（Taiko）把排序交给以太坊的提议者。**共享排序器**——一个网络替许多 Rollup 排序——并没有接管大链；最知名的 Espresso 如今把自己定位为一个最终性层，各条链把自己排好的区块流式发给它。

### ③ 升级密钥与安全委员会的实际操作

不看委员会实际做了什么，阶段就只是抽象概念。

- **Arbitrum One**——9-of-12 的安全委员会可以即时升级；DAO 升级的退出窗口约 10 天；2025 年 2 月起用 BoLD 无需许可欺诈证明，挑战期 6 天 8 小时，每个断言押 3,600 ETH。2026 年 4 月 21 日，委员会临时升级 L1 收件箱、以攻击者的身份行事，冻结了 KelpDAO 被盗事件中的 30,765.67 ETH。受害者得到了保护；所有人也都明白了：委员会能动任何人的钱。
- **OP Mainnet**——13 人委员会，门槛 75%；2024 年 6 月起有无需许可的故障证明（2024 年 8 月发现 bug 后曾暂时关闭，随 Granite 升级恢复）；2026 年 6 月起，证明改为在 Cannon 虚拟机上运行 Rust 写的 `kona` 程序。
- **Base**——2025 年 4 月起为第 1 阶段。升级需要 Base 协调多签和 Base 安全委员会同时签字；Base 离开超级链时，委员会增加了一名独立签名者，“取代 Optimism”原来的位置。2026 年 5 月起 Base 采用**多重证明**：一份基于可信执行环境（TEE）的证明和一份 SP1 零知识证明；任一份都能单独完成最终化，出现矛盾时无需许可的 ZK 证明优先于 TEE，两份一致时提款约一天即可最终确定。Beryl 升级（2026 年 6 月 25 日）把单证明提款延迟从 7 天缩到 5 天。
- **ZKsync Era**——第 0 阶段，因为委员会里一个足以阻止法定人数的少数派一旦被攻破，就能拦住用户退出。
- **Scroll**——2025 年 4 月达到第 1 阶段，2026 年 6 月 1 日又退回第 0 阶段：它把独立的 9-of-12 委员会换成了一个 3-of-4 的团队多签。
- **Aztec**——一条隐私 Rollup，主动撤销了自己的升级密钥，2026 年 6 月 22 日达到第 2 阶段；2026 年 8 月 7 日，它的证明系统被披露存在漏洞。

亲手算一算退出窗口：排上一次升级，经 L1 强制退出，看看你能不能及时离场。

::demo[l2-landscape-exit]

> [!WARN] 阶段不是安全审计
> 阶段衡量的是谁还能插手，不是代码对不对。L2BEAT 自己也提醒：一个团队很容易部署出一个非常不安全、却照样符合第 2 阶段的项目。Aztec 就是例子：2026 年 6 月到达第 2 阶段，大约七周后被披露证明系统有漏洞，而已经没有委员会可以出手了。训练轮是给漏洞兜底的安全网；只有代码配得上的时候，卸掉它才安全。

### ④ 排序器的生意经

排序器向用户收 L2 手续费，再向以太坊付 blob 费和提交状态根、证明的费用。两者之差就是毛利：

$$
\text{毛利} = \underbrace{N \bar{f}}_{\text{用户手续费}} - \Big(\underbrace{\frac{N \beta}{131{,}072}\, p_{\text{blob}}}_{\text{blob 数据}} + C_{\text{其他}}\Big)
$$

其中 \(N\) 是每天的交易数，\(\bar{f}\) 是平均每笔付的手续费，\(\beta\) 是每笔交易占用的 blob 字节数，131,072 是一个 blob 的字节数，\(p_{\text{blob}}\) 是一个 blob 的价格，\(C_{\text{其他}}\) 是其余全部 L1 成本（状态根、证明、执行 Gas）。

> [!EXAMPLE] Base 在 2026 年 9 月 26 日的账本
> growthepie 报告：\(N = 710\) 万笔交易，用户共付约 6.66 万美元（平均 \(\$66{,}600 / 7.10\text{M} \approx \$0.0094\)；中位数 0.0010 美元），blob 约 1.04 GB（\(\beta \approx 146\) 字节，约 7,900 个 blob），花了约 14 美元，L1 总成本约 357 美元。毛利 \(\approx \$66{,}600 - \$357 \approx \$66{,}200\) 一天，约占用户所付的 99.5%——还没扣服务器、人员以及任何收入分成。

所以 2026 年，一条大型 Rollup 的“安全成本”几乎为零，因为 blob 贴着地板价（见 [[data-availability]]）。用户付的钱主要买的是繁忙时段的 L2 区块空间。这份繁忙有一部分是机器制造的：Flashbots 在 2025 年 6 月报告，好几条 Rollup 上超过一半的 Gas 被机器人用掉（2025 年初 Base 上约 56%）。

这道落差引出一场真实的争论。批评者说：L2 拿走了手续费和用户，每天却只付给以太坊几百美元。辩护者回答：便宜的 blob 本来就是以太坊专门为它们修的；L2 带来了那些永远不会付 L1 价格的用户；而且有些 L2 在回馈价值（2025 年 12 月起，Unichain 的手续费用于燃烧 UNI）。以太坊基金会 2026 年 3 月的说法各打五十大板：L1 是结算和流动性的枢纽，L2 要靠自己的差异化来证明存在的价值。

拖动下面的参数，看看 blob 变贵之后毛利还剩多少：

::demo[l2-landscape-revenue]

### ⑤ 技术栈、超级链与 L3

大多数 L2 不是从零写起的，而是运行某家的**技术栈**（stack）——共享的软件，有时再加上共享的治理。L2BEAT 跟踪的 101 个项目里，41 个跑 OP Stack（约 226 亿美元），19 个跑 Arbitrum 的 Nitro（约 148 亿美元），10 个跑 Polygon 的 Agglayer CDK，7 个跑 ZK Stack，2 个跑 Starknet 的技术栈。

<figure>
<svg viewBox="0 0 680 256" role="img" aria-label="各技术栈与超级链结算到以太坊">
<defs><marker id="l2-landscape-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="40" width="230" height="146" rx="12" class="fx-area-hl"/>
<text x="135" y="58" text-anchor="middle" class="fx-t-b">OP Stack · 超级链</text>
<text x="135" y="74" text-anchor="middle" class="fx-t-sm">互操作尚未上线</text>
<rect x="32" y="86" width="100" height="30" rx="6" class="fx-box"/><text x="82" y="106" text-anchor="middle" class="fx-t">OP Mainnet</text>
<rect x="138" y="86" width="100" height="30" rx="6" class="fx-box"/><text x="188" y="106" text-anchor="middle" class="fx-t">Ink</text>
<rect x="32" y="124" width="100" height="30" rx="6" class="fx-box"/><text x="82" y="144" text-anchor="middle" class="fx-t">Unichain</text>
<rect x="138" y="124" width="100" height="30" rx="6" class="fx-box2"/><text x="188" y="144" text-anchor="middle" class="fx-t-sm">另外 28 条</text>
<text x="135" y="176" text-anchor="middle" class="fx-t-sm">注册表里共 31 条链</text>
<text x="315" y="74" text-anchor="middle" class="fx-t-sm">已离开超级链</text>
<rect x="265" y="86" width="100" height="52" rx="8" class="fx-hl"/><text x="315" y="108" text-anchor="middle" class="fx-t-b">Base</text><text x="315" y="126" text-anchor="middle" class="fx-t-sm">自有技术栈</text>
<rect x="380" y="40" width="150" height="146" rx="12" class="fx-area-blue"/>
<text x="455" y="56" text-anchor="middle" class="fx-t-b">Arbitrum 系链</text>
<rect x="420" y="64" width="70" height="24" rx="6" class="fx-box2"/><text x="455" y="81" text-anchor="middle" class="fx-t-sm">L3</text>
<line x1="455" y1="88" x2="455" y2="102" class="fx-line"/>
<rect x="392" y="104" width="126" height="30" rx="6" class="fx-box"/><text x="455" y="124" text-anchor="middle" class="fx-t">Arbitrum One</text>
<rect x="392" y="142" width="126" height="30" rx="6" class="fx-box"/><text x="455" y="162" text-anchor="middle" class="fx-t">Robinhood Chain</text>
<rect x="545" y="40" width="115" height="146" rx="12" class="fx-area-ok"/>
<text x="602" y="58" text-anchor="middle" class="fx-t-b">ZK 技术栈</text>
<rect x="555" y="86" width="95" height="30" rx="6" class="fx-box"/><text x="602" y="106" text-anchor="middle" class="fx-t">ZKsync Era</text>
<rect x="555" y="124" width="95" height="30" rx="6" class="fx-box"/><text x="602" y="144" text-anchor="middle" class="fx-t">Starknet</text>
<text x="602" y="176" text-anchor="middle" class="fx-t-sm">Gateway 内互通</text>
<line x1="135" y1="186" x2="135" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="315" y1="138" x2="315" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="455" y1="186" x2="455" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<line x1="602" y1="186" x2="602" y2="204" class="fx-line" marker-end="url(#l2-landscape-ah)"/>
<rect x="20" y="206" width="640" height="38" rx="8" class="fx-fill-ink"/>
<text x="340" y="230" text-anchor="middle" class="fx-t-inv">以太坊 L1——结算、证明与数据（blob）</text>
</svg>
<figcaption>图 3 · 2026 年 9 月的 L2 家族。每个家族共享软件，只有一部分共享治理。所有链都结算到以太坊；在方框之间转移价值，仍然要靠跨链桥或意图——原生消息只存在于 ZKsync 的 Gateway 内部，超级链的原生互操作还没上线。</figcaption>
</figure>

- **OP 超级链。** 注册表列了 31 条主网链；由 Optimism 治理的只有 7 条（OP Mainnet、Ink、Unichain、Soneium、Zora、Mode、Metal），在注册表里跑无需许可故障证明的只有 OP Mainnet、Ink 和 Unichain。承诺中的链间原生互操作**尚未上线**：Upgrade 20（2026 年 9 月 25 日公布）只是为它做准备，把故障证明改成多链的“超级根”（super roots）。Optimism 现在还卖托管链服务（“OP Enterprise”）。
- **Base 离开了。** 2026 年 2 月 18 日，Base 宣布改用自己的统一技术栈；L2BEAT 把它离开超级链的日期记为 2026 年 3 月 4 日。Base 仍是 OP Enterprise 的客户，仍是第 1 阶段。
- **Arbitrum 系链**（原名“Orbit”）共享 Nitro；主打代币化股票的 L2——Robinhood Chain——就是这样搭的。
- **ZK Stack** 通过 ZKsync 的 Gateway 把链连起来，2025 年 10 月起 Gateway 链之间有了原生消息。2026 年 9 月，Matter Labs 宣布 EraVM 链将在六个月内开始迁离这台虚拟机。
- **Agglayer**（Polygon）用“悲观证明”（pessimistic proofs）保证一条被攻破的链最多只能掏空它自己的存款。
- **L3** 结算在某条 L2 上，而不是以太坊上。它们另外保障约 75 亿美元，大部分是 Hyperliquid 的跨链桥——L2BEAT 把它当作托管在 Arbitrum 上的一条链来跟踪。

实际结果就是**碎片化**。2026 年 9 月 26 日，以太坊 L1 上约有 1,626 亿美元稳定币，Base 上约 49.7 亿，Arbitrum 上约 46.4 亿，分散在不经跨链桥就不能互换的代币里。价值怎样在链与链之间移动、又给信任清单添了哪些条目，是 [[bridges]] 的主题。

### ⑥ 现状（2026 年 9 月）

| 链 | 保障总值 | 阶段 | 状态验证 | 强制包含 | 提款回 L1 |
|---|---|---|---|---|---|
| Base | 164.9 亿美元 | 1 | TEE + ZK 多重证明 | 12 小时 | 5 天（两份证明一致约 1 天） |
| Arbitrum One | 117.6 亿美元 | 1 | BoLD 欺诈证明 | 24 小时 | 6 天 8 小时 |
| Robinhood Chain | 28.8 亿美元 | 未达 0 | 欺诈证明，仅 2 个白名单 | 无保证 | 挑战期 6 天 8 小时 |
| OP Mainnet | 20.0 亿美元 | 1 | 无需许可故障证明 | 12 小时 | 约 7 天 |
| Starknet | 4.5 亿美元 | 1 | 有效性证明（S-two） | “经 L1 登记” | 数小时 |
| ZKsync Era | 2.8 亿美元 | 0 | 有效性证明 | 无法强制 | 数小时 |
| Scroll | 0.5 亿美元 | 0 | 有效性证明 | 最多 7 天 | 数小时 |

> [!FACT] L2 世界（截至 2026 年 9 月 27 日）
> - **规模：** L2BEAT 跟踪的 L2 共保障约 447 亿美元；其中 Rollup 约 352 亿；Base 约占全部 L2 价值的 36.8%。
> - **阶段：** 第 0 阶段 71 个，第 1 阶段 6 个，第 2 阶段 4 个（四个都最多约 100 万美元），不适用 20 个。没有任何一条大链到了第 2 阶段。
> - **活跃度：** 被跟踪的项目每天约 1.99 亿笔交易（约每秒 2,308 笔），以太坊 L1 约每秒 22 笔——但其中约 70% 来自一条永续合约交易所 Rollup：Lighter。
> - **成本（每笔中位数，2026 年 9 月 26 日，growthepie）：** OP Mainnet 约 0.00001 美元，Base 0.0010 美元，Arbitrum 0.0046 美元，Robinhood Chain 0.0066 美元，Starknet 0.0077 美元，以太坊 L1 0.044 美元。
> - **公司链：** Base（Coinbase，2023 年 7 月上线；2025 年 9 月起“探索”发行网络代币，尚未发行）、Robinhood Chain（2026 年 7 月 1 日主网）、Unichain（Uniswap）、Ink（Kraken）、World Chain、Soneium（索尼）。

公司为什么要自建 L2？因为这样能留住排序器的收入、交易排序权和用户关系，同时借用以太坊的结算。最有力的批评也来自同一个事实：公司运营的排序器可以过滤交易（Robinhood Chain 的排序器甚至能挡住强制交易）；Soneium 上线时，它的 RPC 端点过滤了侵犯知识产权的代币。评估一条 L2 时，先看它的阶段、强制包含那一行和升级密钥，再看吞吐量。[[choosing-a-chain]] 会把这些做成 Harbor 的选链打分表。

## @analogy
把一条 L2 想成盖在以太坊土地上的一栋公寓楼。**排序器**是门房：每位访客都要经过前台，前台决定谁先进，也能让某人一直等着。**强制包含通道**是一扇通向公共街道的侧门，等得够久的人它会自动打开——有的楼要等 12 小时，有的要一天，还有几栋楼的侧门是画在墙上的。

**阶段**是写进租约的租户保护条款。第 0 阶段，房东手里有一把万能钥匙，一夜之间就能换掉所有门锁。第 1 阶段，万能钥匙锁在保险柜里，只有具名住户委员会里至少四分之三的人同时转动钥匙才能打开；其他任何装修都必须提前至少五天公告，好让租户先搬走。第 2 阶段，楼规写死了；委员会只能在结构缺陷能向所有人证明时才介入，任何改动都要提前三十天通知。租户交的租金归房东；付给以太坊的地租只是其中很小的一部分。

类比失效的地方：搬离一条 L2 既不免费也不即时——提款要几小时到几天，还要付 Gas——而“住户委员会”往往由内部人和合作伙伴组成，并不是租户。还有，租约能保障你的权利，却保证不了楼是结实的：一条代码有漏洞的第 2 阶段链，就像一栋租户保护完美、地基却开裂的楼。

## @misconceptions
- **“每条 L2 都继承了以太坊的安全性。”** —— 只继承了在 L1 上强制执行的那部分。大多数 L2 处在第 0 阶段，运营方仍能推翻证明、不打招呼就升级合约；以太坊保障的是数据和结算，不是升级密钥。
- **“第 2 阶段就意味着安全。”** —— 阶段衡量的是谁能插手，不是代码质量。Aztec 在 2026 年 6 月达到第 2 阶段，8 月就披露了证明系统漏洞。
- **“中心化的排序器能偷走我的钱。”** —— 它能重新排序、拖延或无视交易、让整条链停下，但伪造不了签名，也提交不了证明系统不认的状态。更大的风险在升级密钥的持有者手里。
- **“挑战期永远是七天。”** —— 自 2026 年 4 月 30 日起，第 1 阶段只要求至少 5 天；Base 用 5 天（两份证明一致时约 1 天），Arbitrum 用 6 天 8 小时。第 2 阶段仍要求 7 天。
- **“L2 的交易笔数说明它被广泛采用。”** —— 2026 年 9 月下旬，L2BEAT 统计的活跃度里约 70% 来自一条交易所 Rollup：Lighter。
- **“Base 是 Optimism 超级链的一员。”** —— Base 在 2026 年 2 月宣布改用自有技术栈，已离开超级链注册表；超级链的互操作本身也还没上线。

## @takeaways
- 评估一条 L2 要问三件事：谁给交易排序、他们不让你进时你怎么进；谁能改规则、给多少预警；如果所有运营方消失，你能不能退出。
- L2BEAT 的阶段把这三问做成阶梯：第 1 阶段意味着只有 ≥ 8 人、门槛 75% 的安全委员会能推翻，其他升级给 ≥ 5 天离场；第 2 阶段意味着证明无需许可、≥ 30 天。
- 退出窗口约等于升级延迟减去强制包含延迟；最坏情况下的逃离时间是强制包含延迟加提款延迟。
- 排序器控制的是顺序和时机，不是有效性；2026 年 blob 便宜，它们的毛利高得惊人（Base：L1 成本约 357 美元，一天毛利约 6.62 万美元）。
- 技术栈和超级链共享的主要是软件，而不是信任或流动性：超级链互操作尚未上线，Base 改用了自有技术栈，L2 之间转移价值仍然要靠跨链桥。

## @quiz
1. 一条 L2 的升级要在时间锁里等 6 天，它的排序器最多能把一笔强制交易拖 2 天。它的退出窗口是多少？达不达得到第 1 阶段？
   - [ ] 8 天——达到第 1 阶段
   - [x] 4 天——达不到第 1 阶段，后者要求至少 5 天
   - [ ] 6 天——强制包含延迟不影响
   - [ ] 2 天——只算强制包含延迟
   > \(W_{\text{退出}} = D_{\text{升级}} - D_{\text{强制}} = 6 - 2 = 4\) 天。用户要等自己的退出交易被打包之后才能行动，所以强制包含延迟会吃掉预警期。
2. 一个单一、中心化的排序器变坏了。它实际上能做什么？
   - [ ] 把用户的代币转到自己的地址
   - [ ] 提交一个让自己多出 ETH 的状态根，只要一天之内没人发现
   - [ ] 永久拦住提款，即使这条链有强制包含
   - [x] 给交易重新排序、拖延或无视它们，直到用户经 L1 强制包含
   > 排序器的权力在顺序和时机。签名让它动不了别人的代币，证明系统挡住无效状态，强制包含限定了它能审查多久。
3. L2BEAT 把 Base 列为第 1 阶段，退出窗口却是“无”。为什么这是允许的？
   - [x] Base 的每一次升级都需要安全委员会签字，而第 1 阶段允许委员会即时行动
   - [ ] 因为 Base 用零知识证明，升级伤害不了用户
   - [ ] 因为 Coinbase 是一家受监管的公司
   - [ ] 不允许；Base 已经被降到第 0 阶段
   > 第 1 阶段把即时权力限制在一个至少 8 名具名成员、门槛 75% 的安全委员会手里。5 天的退出窗口只针对绕过委员会的升级。
4. 一条 Rollup 的证明无需许可、合约不可变（第 2 阶段），后来它的证明系统被发现有漏洞。哪一句是对的？
   - [ ] 有漏洞就不可能是第 2 阶段，所以 L2BEAT 搞错了
   - [ ] 它的安全委员会会在 5 天内修好漏洞
   - [x] 第 2 阶段描述的是谁能插手，不是代码对不对——而且密钥已经撤销，没人能迅速打补丁
   - [ ] 用户是安全的，因为第 2 阶段的链都由以太坊基金会审计
   > 这正是 Aztec 在 2026 年的故事。阶段衡量训练轮卸掉了多少；代码质量是另一个问题，而卸掉训练轮也卸掉了紧急刹车。
5. 2026 年 9 月 26 日，Base 用户共付手续费约 6.66 万美元，Base 的 L1 总成本约 357 美元。它的毛利率大约是多少？
   - [ ] 约 5%
   - [x] 约 99.5%
   - [ ] 约 50%
   - [ ] 负的：L1 数据费比用户付的还多
   > \((66{,}600 - 357) / 66{,}600 \approx 0.995\)。blob 贴着地板价，安全几乎免费；这个毛利还没扣服务器、人员和任何收入分成。
6. 关于 OP 超级链，2026 年 9 月哪一句是对的？
   - [ ] Base 是它最大的成员
   - [ ] 链间原生互操作从 2025 年起就已上线
   - [ ] 注册表里的 31 条链都由 Optimism 治理
   - [x] 原生互操作还没上线，所以在这些链之间转移资产仍然要走跨链桥或意图
   > Upgrade 20 只是为互操作准备故障证明；互操作本身要等将来的硬分叉。31 条注册链里只有 7 条由 Optimism 治理，Base 在 2026 年初已经离开。

## @further
- [The Stages Framework（L2BEAT 论坛规范）](https://forum.l2beat.com/t/the-stages-framework/291) —— 第 0、1、2 阶段的确切要求和修订记录。
- [L2BEAT 扩容总览](https://l2beat.com/scaling/summary) —— 每条被跟踪 L2 的实时保障总值、阶段和风险画像。
- [维塔利克·布特林：Proposed milestones for rollups taking off training wheels](https://ethereum-magicians.org/t/proposed-milestones-for-rollups-taking-off-training-wheels/11571) —— 阶段思想的出处（2022 年）。
- [以太坊基金会：How L1 and L2s can build the strongest possible Ethereum](https://blog.ethereum.org/2026/03/23/l1-l2-ethereum) —— 2026 年 3 月“L1 是枢纽”的定位，以及撒手测试。
- [Base：The next chapter for Base Chain](https://blog.base.dev/next-chapter-for-base-chain-1) —— Base 为什么离开 OP Stack、改用自有技术栈。
- [Optimism：Upgrade 20](https://www.optimism.io/blog/upgrade-20-preparing-the-fault-proof-system-for-interop) —— 超级链互操作的准备工作，以及它为什么还没上线。

## @next
这张地图上的每条 L2 都靠以太坊做结算、提供数据和最终性——而以太坊自己也在不停变化：PeerDAS 已经上线，Glamsterdam 正在测试网上跑，抗量子计划一直排到 2029 年。L1 要往哪里去？又是谁来决定？[[ethereum-roadmap]] 为以太坊这一层收尾。
