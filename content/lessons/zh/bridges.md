---
id: bridges
prereqs: other-networks, optimistic-rollups, hack-casebook, chainlink
demo: bridges
---

# 跨链桥与互操作：信任假设与被盗的数十亿

## @hook
萨姆想在 Solana 上用自己的 2,500 HBR。HBR 住在 Base 上，而两条链互相看不见。每一座跨链桥都在回答同一个问题——谁来告诉 B 链，A 链上发生了什么？——而错误的答案，已经在 94 起跨链桥事故里让人损失了约 37 亿美元。这一课教你只凭这一个问题，读懂任何一座桥。

## @bridge
[[other-networks]] 结束时是一张孤岛地图：彼此读不到对方状态的链。[[optimistic-rollups]] 展示了一座继承以太坊安全、代价是好几天退出期的桥，[[hack-casebook]] 列出了那些没守住的桥。你其实已经见过两座“化了妆”的桥：[[chainlink]] 的 CCIP 和 NEAR 的链签名。这一课落在第 ② 个观念：验证——B 链怎样得知 A 链上的一件事；同时落在第 ③ 个观念：所有权——跨过来的代币只是一张凭证，你真正拥有的，只是这张凭证的底和规则所保证的那部分。

## @intuition
想象两座没有电话的岛。在 Base 上，萨姆把 2,500 HBR 交给一个金库；在 Solana 上，得有人给萨姆造出 2,500 枚代币。Solana 上的程序看不到 Base。它只能收到一条**消息**——“萨姆锁定了 2,500 HBR”——以及某种相信这条消息的理由。

所以代币从来没有真正“走过去”。跨链桥要么在 A 上**锁定**、在 B 上**铸造**一个代表物（锁定-铸造，lock-and-mint），要么在 A 上**销毁**、在 B 上**铸造**新的原生代币（销毁-铸造，burn-and-mint），回程时反过来。到达 Solana 的是一张凭证：它值多少，取决于 Base 上的金库是否还握着那些 HBR，以及决定何时允许铸造的那条规则。

<figure>
<svg viewBox="0 0 680 226" role="img" aria-label="锁定-铸造：A 链上的金库、中间的验证方、B 链上的铸造者，以及信任边界">
<defs><marker id="bridges-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="28" width="200" height="160" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="20" class="fx-t-sm">Base（A 链）</text>
<rect x="30" y="48" width="170" height="40" rx="8" class="fx-hl"/><text x="115" y="73" text-anchor="middle" class="fx-t-b">萨姆 · 2,500 HBR</text>
<rect x="30" y="120" width="170" height="50" rx="8" class="fx-box"/><text x="115" y="141" text-anchor="middle" class="fx-t-b">金库：锁定 2,500</text><text x="115" y="159" text-anchor="middle" class="fx-t-sm">管理员可升级</text>
<line x1="115" y1="88" x2="115" y2="118" class="fx-line" marker-end="url(#bridges-ah)"/>
<rect x="250" y="64" width="180" height="96" rx="12" fill="none" class="fx-line-bad fx-dash"/><text x="340" y="58" text-anchor="middle" class="fx-t-bad">信任边界</text>
<rect x="262" y="84" width="156" height="56" rx="8" class="fx-gold"/><text x="340" y="107" text-anchor="middle" class="fx-t-b">验证方</text><text x="340" y="125" text-anchor="middle" class="fx-t-sm">委员会或证明</text>
<line x1="200" y1="145" x2="260" y2="122" class="fx-line" marker-end="url(#bridges-ah)"/><text x="230" y="118" text-anchor="middle" class="fx-t-sm">事件</text>
<line x1="418" y1="122" x2="478" y2="145" class="fx-line" marker-end="url(#bridges-ah)"/><text x="450" y="118" text-anchor="middle" class="fx-t-sm">背书</text>
<rect x="470" y="28" width="200" height="160" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="480" y="20" class="fx-t-sm">Solana（B 链）</text>
<rect x="480" y="48" width="170" height="40" rx="8" class="fx-ok"/><text x="565" y="73" text-anchor="middle" class="fx-t-b">萨姆 · 2,500 wHBR</text>
<rect x="480" y="120" width="170" height="50" rx="8" class="fx-box"/><text x="565" y="141" text-anchor="middle" class="fx-t-b">铸造者：铸 2,500</text><text x="565" y="159" text-anchor="middle" class="fx-t-sm">持有铸造权</text>
<line x1="565" y1="118" x2="565" y2="90" class="fx-line" marker-end="url(#bridges-ah)"/>
<text x="340" y="214" text-anchor="middle" class="fx-t-b">不变量：B 上的包装代币流通量 ≤ A 上的锁定量</text>
</svg>
<figcaption>图 1 · 锁定-铸造。红色虚线里的一切，是你必须相信的东西：验证方只为真实的锁定事件作证。它周围还有两个信任点——A 上金库的升级密钥，以及 B 上铸造者的铸造权。任何一处失守，都会冒出背后没有 HBR 的包装代币。</figcaption>
</figure>

图里最后那一行，就是整场游戏。设 \(L_A\) 为 A 上的锁定量，\(S_B\) 为 B 上包装代币的流通量，一座健康的桥始终满足

$$
\beta = \frac{L_A}{S_B} \ge 1, \qquad \text{worst-case value of one wrapped token} = \min(1, \beta)
$$

其中 \(\beta\) 是**背书率**。如果攻击者在 1,000,000 枚诚实的包装 HBR 之外，又凭空铸出 250,000 枚，那么 \(\beta = 1{,}000{,}000 / 1{,}250{,}000 = 0.8\)：如果所有人都来赎回，最后 20% 的人什么也拿不到，所以每位持有人的凭证其实最多只值 0.8 HBR。**几乎每一起大型跨链桥攻击都打破了这个不等式**：要么在 B 上铸造却没有 A 上的锁定（Wormhole、BNB Bridge、Liquid Network），要么在另一侧没有销毁的情况下放出被锁定的资金（Ronin、Harmony、Nomad）。

在一座玩具桥上试试这两种攻击，看背书率怎么变：

::demo[bridges-backing]

> [!THINK] 一座桥需要 9 个验证者里的 5 个签名。每把密钥单独来看，今年被盗的概率是 5%。攻击者拿到 5 把的概率是多少？为什么恰好采用 5-of-9 的 Ronin 桥，还是在 2022 年损失了约 6.24 亿美元？
> 先猜，再点开答案。
> ---
> 如果九把密钥相互独立，被盗五把或更多的概率约为 \(3.3 \times 10^{-5}\)——大约三万分之一。但它们并不独立。据 Ronin 的事后报告，九个验证者中有四个由同一家公司运行，第五个签名还能通过一条遗留的白名单授权拿到，所以攻击者需要攻破的组织远少于密钥数。**门限数的是密钥；安全取决于攻击者需要多少次相互独立的失守。**

> [!REMI] 萨姆的 2,500 HBR，和雷米的问题
> 萨姆想把空投来的 2,500 HBR 放到 Solana 上，朋友在那里开了一个游戏道具市场。雷米有三条路：让某个第三方桥造出一个 Harbor 控制不了的包装版“wHBR”；让 HBR *原生地*多链化——通过一个 Harbor 自己配置的消息层，在 Base 上锁定、在 Solana 上铸造和销毁；或者干脆不搬 HBR，让用户通过意图跨链兑换。这一课结束时，雷米会选定一条——并写清楚自己到底信任谁。

这一课拆成六块：

- ① 设计空间：由谁来告诉 B 链？
- ② 安全的算术
- ③ 案例簿：跨链桥怎样失守，2021–2026
- ④ 2026 年的消息层与 USDC
- ⑤ 包装资产与以太坊的互操作路线
- ⑥ 桥接 HBR，以及现状（2026 年 9 月）

## @mechanics

### ① 设计空间：由谁来告诉 B 链？

每座桥都要回答“谁来证明 A 上的事件发生了”，也就继承了这个答案的长处和失败方式。

| 设计 | 谁必须诚实 | 速度 | 例子 | 典型失败 |
|---|---|---|---|---|
| 外部验证方集合 | \(n\) 个签名者中的 \(t\) 个（多签、守护者、DVN、DON） | 几分钟 | Wormhole（19 选 13）、LayerZero DVN、CCIP、Ronin（9 选 5） | 密钥被盗、配置错误 |
| 发行方销毁-铸造 | 代币的发行方 | 几分钟（快速模式下几秒） | Circle 的 USDC 用 CCTP | 发行方出事——但你持有这个代币时本来就信任它 |
| 流动性网络 / 意图 | 中继者先垫钱，结算事后验证 | 几秒 | Across、NEAR Intents | 结算验证的漏洞；风险主要由中继者承担 |
| 乐观式 | 挑战期内有一个诚实的观察者 | 几天 | Rollup 官方桥、乐观式消息 | 观察者离线、错误的升级 |
| 轻客户端 / ZK | 源链的共识，加上正确的验证代码 | 几分钟到几小时 | IBC、ZK 轻客户端桥 | 证明验证代码的漏洞 |

**Rollup 的官方桥**属于后两行：它在 L1 上的合约只在欺诈证明窗口过去、或有效性证明通过后才接受提款（[[optimistic-rollups]]、[[zk-rollups]]）。所以它慢——截至 2026 年 9 月，OP Mainnet 约 7 天，Arbitrum One 约 6.4 天，Base 单一证明 5 天、TEE 与 ZK 证明一致时约 1 天，ZK Rollup 几小时——这也正是第三方桥为“快”而存在的原因。L2BEAT 甚至标出了每条 L2 有多少价值躲在第三方桥这类“额外信任假设”后面：Base 约 31%，Arbitrum 约 37%，Linea 约 65%。

<figure>
<svg viewBox="0 0 680 206" role="img" aria-label="跨链桥设计光谱：从信任人和密钥，到信任数学和源链">
<defs><marker id="bridges-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="14" width="124" height="100" rx="8" class="fx-bad"/><text x="72" y="38" text-anchor="middle" class="fx-t-b">委员会</text><text x="72" y="60" text-anchor="middle" class="fx-t-sm">n 个里要 t 个签</text><text x="72" y="78" text-anchor="middle" class="fx-t-sm">Ronin、Wormhole</text><text x="72" y="96" text-anchor="middle" class="fx-t-sm">快 · 靠密钥</text>
<rect x="144" y="14" width="124" height="100" rx="8" class="fx-gold"/><text x="206" y="38" text-anchor="middle" class="fx-t-b">发行方</text><text x="206" y="60" text-anchor="middle" class="fx-t-sm">销毁-铸造</text><text x="206" y="78" text-anchor="middle" class="fx-t-sm">Circle CCTP</text><text x="206" y="96" text-anchor="middle" class="fx-t-sm">快 · 靠发行方</text>
<rect x="278" y="14" width="124" height="100" rx="8" class="fx-blue"/><text x="340" y="38" text-anchor="middle" class="fx-t-b">意图</text><text x="340" y="60" text-anchor="middle" class="fx-t-sm">中继者先垫付</text><text x="340" y="78" text-anchor="middle" class="fx-t-sm">Across</text><text x="340" y="96" text-anchor="middle" class="fx-t-sm">快 · 靠预言机</text>
<rect x="412" y="14" width="124" height="100" rx="8" class="fx-box"/><text x="474" y="38" text-anchor="middle" class="fx-t-b">乐观式</text><text x="474" y="60" text-anchor="middle" class="fx-t-sm">1 个诚实观察者</text><text x="474" y="78" text-anchor="middle" class="fx-t-sm">Rollup 退出</text><text x="474" y="96" text-anchor="middle" class="fx-t-sm">几天 · 靠观察者</text>
<rect x="546" y="14" width="124" height="100" rx="8" class="fx-ok"/><text x="608" y="38" text-anchor="middle" class="fx-t-b">轻客户端/ZK</text><text x="608" y="60" text-anchor="middle" class="fx-t-sm">验证源链共识</text><text x="608" y="78" text-anchor="middle" class="fx-t-sm">IBC、ZK 桥</text><text x="608" y="96" text-anchor="middle" class="fx-t-sm">慢 · 怕代码漏洞</text>
<line x1="20" y1="140" x2="660" y2="140" class="fx-line-thick" marker-end="url(#bridges-ah2)"/>
<text x="20" y="162" class="fx-t-sm">信任人和密钥</text><text x="660" y="162" text-anchor="end" class="fx-t-sm">信任数学和源链</text>
<text x="340" y="192" text-anchor="middle" class="fx-t-sm">Rollup 官方桥 = 在 L1 上检查的乐观式或 ZK 证明</text>
</svg>
<figcaption>图 2 · 跨链桥设计光谱。越往右，“信任这些签名者”就越多地被“信任源链和这段代码”取代——通常更慢或更贵，也从不是零风险：光谱最右端的设计失守的原因，是验证代码的漏洞，而不是被盗的密钥。</figcaption>
</figure>

### ② 安全的算术

**最弱的一环。** 跨过来的资产，不可能比它依赖的三个系统中的任何一个更安全：

$$
\text{Sec}_{\text{bridged}} \le \min\big(\text{Sec}_A,\ \text{Sec}_B,\ \text{Sec}_{\text{bridge}}\big)
$$

其中 \(\text{Sec}_A\) 和 \(\text{Sec}_B\) 是两条链的安全性（共识与最终性），\(\text{Sec}_{\text{bridge}}\) 是验证方及其合约的安全性。Solana 上的包装 HBR，可以毁于 Base 的重组、Solana 的故障，或者桥本身——谁先坏就毁于谁。

**委员会。** 如果一座桥需要 \(n\) 个签名中的 \(t\) 个，而每把密钥在某段时间内被攻破的概率各自独立、都是 \(c\)：

$$
\Pr[\text{forge}] = \sum_{i=t}^{n} \binom{n}{i}\, c^{i} (1-c)^{n-i}
$$

其中 \(\binom{n}{i}\) 数的是哪 \(i\) 把密钥失守。这个公式只有在密钥真的相互独立失守时才成立。

> [!EXAMPLE] 四个委员会，一处关联
> 设每把密钥每年被攻破的概率 \(c = 5\%\)：**1-of-1** 的验证方失守概率是 5%；**2-of-5** 的多签（Harmony 的 Horizon 桥，2022 年）约 2.3%；**5-of-9**（Ronin）为 \(3.3 \times 10^{-5}\)；**13-of-19**（Wormhole 的守护者）约 \(2.5 \times 10^{-13}\)。现在让密钥相互关联：如果一家运营方握着 9 把里的 4 把，第五把又能经同一次入侵拿到，那么攻破这一家（5%）就够了——真实风险约是独立估算的 1,500 倍。**数独立的失守次数，别数密钥。**

**经济账。** 只有当收买一座桥的成本高于它能放出的价值时，它才挡得住理性的攻击者。有了**限速**（容量 \(C\)、每小时补充 \(r\) 的令牌桶，就像 [[chainlink]] 的 CCIP），再设 \(T\) 小时后有人发现并暂停：

$$
\text{safe} \iff \text{CoC} > \text{VaR}(T) = \min\big(V,\ C + r\,T\big)
$$

其中 CoC 是作恶成本（要偷的密钥、要赔的质押、要付的贿赂），\(V\) 是锁仓总价值。没有限速时，VaR 就是全部 \(V\)。取 \(C = 1{,}000{,}000\) HBR、\(r = 250{,}000\) HBR/小时、4 小时发现，最多流出 \(1{,}000{,}000 + 250{,}000 \times 4 = 2{,}000{,}000\) HBR，别的环节无论怎样失守都一样。CCIP 的代币池内置了限速，任何桥适配器也都可以加上。课末的实验室里，可以拨动委员会规模、关联程度和限速。

### ③ 案例簿：跨链桥怎样失守，2021–2026

| 日期 | 事件 | 损失 | 设计 | 根因 |
|---|---|---|---|---|
| 2021-08-10 | Poly Network | 约 6.11 亿美元（大部分归还） | keeper 集合 | 访问控制 |
| 2022-02-02 | Wormhole（Portal） | 3.26 亿美元（12 万枚 wETH） | 守护者 | Solana 上的签名验证被绕过；不到 24 小时补回背书 |
| 2022-03-23 | Ronin | 约 6.24 亿美元 | 9 选 5 验证者 | 攻击者控制了 5 个签名；6 天未被发现 |
| 2022-06-23 | Harmony Horizon | 1 亿美元 | 5 选 2 多签 | 密钥被盗 |
| 2022-08-01 | Nomad | 约 1.9 亿美元 | 乐观式消息 | 一次升级把 0x00 设为可信根：任何消息都算“已证明”；复制粘贴式的群体盗取 |
| 2022-10-06 | BNB Bridge | 约 5.7 亿至 5.86 亿美元（铸出） | 轻客户端证明 | 证明验证漏洞；BSC 停链前约 1.27 亿美元已被转出 |
| 2023-07-06 | Multichain | 约 1.26 亿美元 | 运营方密钥 | 数月问题后的密钥控制失效 |
| **2026-04-18** | **KelpDAO rsETH（LayerZero OFT）** | **约 2.9 亿美元** | **DVN 组合** | **只配了一个 1-of-1 DVN，被喂了假数据** |
| **2026-09-06** | **Liquid Network（BTC 侧链）** | **约 4,000 BTC ≈ 3.2 亿美元；约 3,400 BTC 归还** | **联盟 / 证明** | **范围证明验证缓存的漏洞造出了无背书的 L-BTC；没有密钥被盗** |

总数来自 DefiLlama 的黑客事件库（数据截至 2026 年 9 月 24 日）：被标为跨链桥攻击的事件共 94 起，合计约 **36.8 亿美元**——2021 年 6.56 亿，**2022 年 19.1 亿**，2023 年 3.01 亿，2024 年 3,700 万，2025 年 3,800 万，**2026 年迄今 44 起、7.47 亿美元**，事件数创了纪录。仅 Liquid 和 KelpDAO 两起就占了 2026 年损失中的约 6.1 亿美元。早在 2022 年 8 月，Chainalysis 就统计到 13 起跨链桥攻击被盗约 20 亿美元——占当年截至那时全部被盗资金的 69%——并指出跨链桥是朝鲜黑客组织的首要目标之一。

规律很清楚：**密钥与运营方失守**（Ronin、Harmony、Multichain，以及 2025–26 年 Orbit、IoTeX、AFX 等较小的案例）、**验证代码的漏洞**（Wormhole、Nomad、BNB Bridge、Hyperbridge、Liquid），以及**配置**（KelpDAO）。

> [!WARN] KelpDAO：验证方是一个设置项，不是自然规律
> LayerZero v2 让每个应用自己选验证方组合。2026 年 4 月 18 日，KelpDAO 的 rsETH 被配置成只接受**单个 DVN**（1-of-1）验证过的消息。经由这一个验证方的假数据放出了约 116,500 枚 rsETH——约占供应量的 18%——攻击者又把偷来的 rsETH 抵押到 Aave 上，把损害扩散进了借贷市场；初步归因指向 Lazarus。2026 年 4 月 21 日，Arbitrum 安全委员会临时升级其 L1 Inbox、冒充攻击者，冻结了 30,765.67 ETH 的赃款——这既现场演示了紧急委员会的权力，也引出了围绕它的中立性之争。**协议提供了多验证方的安全，应用自己把它关掉了。**

### ④ 2026 年的消息层与 USDC

今天大多数代币桥，都建在少数几个通用**消息层**之上，各自对“谁来作证”有不同答案：

- **LayerZero v2**：每个应用（OApp，代币则是 OFT）自己设定一套**安全组合**（Security Stack），由**去中心化验证方网络**（DVN）组成——所有*必选* DVN，外加若干*可选* DVN 中达到门限的数量，都要对消息哈希作证（“X-of-Y-of-N”）。文档里的默认值用两个必选 DVN（例如 Google Cloud 和 LayerZero Labs），或者一个迫使应用自己选择的“Dead DVN”占位符。LayerZero 的元数据显示，约 180 条主网链上有 V2 端点（2026 年 9 月 27 日）。
- **Wormhole**：**19 个守护者**（Guardian）；一条签名消息（VAA）需要其中 **13 个**签名，部分链上使用委托的守护者子集。公司宣称累计转账额 680 亿美元、覆盖 45 条以上的链。
- **Chainlink CCIP**：提交 DON 与执行 DON、CCT 代币池、限速，以及作为紧急叫停手段的链上 RMN 合约；2026 年 9 月下旬目录列出 78 至 79 条主网链。它为 Base–Solana 桥提供安全保障。
- **IBC**：Cosmos 链之间的轻客户端消息，自 2025 年 4 月 10 日起连通以太坊（IBC Eureka）——见 [[appchains]]。

应用选了什么配置，就得到什么安全。以下据 LayerZero 接收端的配置简化：

```solidity
// fragment: simplified from LayerZero v2's UlnConfig
struct UlnConfig {
    uint64 confirmations;       // source blocks to wait
    uint8 requiredDVNCount;     // every one of these must verify
    uint8 optionalDVNCount;     // Y
    uint8 optionalDVNThreshold; // X of the Y optional DVNs
    address[] requiredDVNs;
    address[] optionalDVNs;
}
// KelpDAO-style (April 2026): 1 required, 0 optional -> one verifier
// Harbor plan: 2 required (independent operators) + 2 of 3 optional
```

**USDC** 则完全绕开了包装代币。Circle 的 **CCTP**（现在就叫“CCTP”，V1 称为“Legacy”）在源链销毁 USDC，由 Circle 出具证明，在目标链**铸造原生 USDC**。没有可以被掏空的池子，也没有包装版本——你信任的是 Circle，而你持有 USDC 时本来就信任它。**快速转账**（Fast Transfer）在源链软最终性之后就出证明，而不是等完全最终性；**钩子**（Hooks）让目标链在到账时执行一个动作。2026 年 9 月 CCTP 列出 30 条链（以太坊、Base、Arbitrum、Solana、Aptos、Stellar、Monad、HyperEVM、Plasma、Arc 等），也承载 EURC 和 cirBTC。在 L2BEAT 互操作看板截至 2026 年 9 月 27 日的 24 小时数据里，CCTP 承载了 19.2 亿美元统计成交量中的 8.48 亿——约 44%。

**Across** 是领先的意图式设计。用户询价；**中继者**（relayer）在几秒内用自己的库存在目标链上付钱给用户；之后，一个“Dataworker”提交一批成交记录，除非有人争议，UMA 的乐观预言机就会接受，中继者再从资金池里得到偿付（以太坊上是 HubPool，每条链上是 SpokePool）。Across 称已跨链超过 400 亿美元、覆盖 26 条以上的链。用户的风险敞口只有几秒；其余风险由中继者和结算层承担。DefiLlama 记录了 2026 年 7 月 17 日 Across 约 450 万美元的事件，原因写作“伪造的事件日志”；细节未经 Across 证实。

### ⑤ 包装资产与以太坊的互操作路线

包装代币是对一个金库的凭证，外加一套规则。由此有三个后果：

- **脱锚就是背书失败。** 当 \(\beta\) 跌破 1，包装代币就会折价交易，直到有人补回背书（2022 年 Wormhole 缺失的 12 万枚 wETH 在一天内被补上）——或者永远折价。
- **同名，不同资产。** 第三方桥接来的 USDC（“USDC.e”）和 CCTP 铸造的原生 USDC 是两种不同的凭证；BSC 上的 Binance-Peg USDT 也不是 Tether 发行的（[[other-networks]]）。
- **传染。** 借贷市场接受包装资产作抵押。一个没有背书的包装代币被拿去抵押，攻击者就能凭空借走真实资产——KelpDAO 的 rsETH 案正是如此。

以太坊应对 L2 碎片化的办法，是标准和共享基础设施，而不是一座官方大桥：

- **ERC-7683**（跨链意图，2024 年 4 月 11 日创建）：一种通用订单格式，让任何填单者都能服务任何意图式跨链桥。截至 2026 年 9 月仍是 **Draft**（草案）；erc7683.org 称有 70 个协议支持。
- **ERC-7930**（可互操作地址，二进制的“链 + 地址”格式）和 **ERC-7828**（可互操作名称，例如 `alice.eth@ethereum`）：都处于 **Review**（评审）阶段。
- **开放意图框架**（Open Intents Framework，开源的合约、求解器和聚合器）：以太坊基金会在 2026 年 3 月叫 L2 们“去看看”它，连同快速确认规则（Fast Confirmation Rule）。
- **以太坊互操作层**（Ethereum Interop Layer）——以太坊基金会账户抽象团队的一份提案（2025 年 11 月 18 日）：用户签一次名，就能从自己的钱包结算跨 L2 的操作，“不经过中继者或求解器”。它只是提案，不是基金会共识。
- 链原生的互操作：ZKsync 在其 Gateway 链之间的消息（2025 年 10 月 6 日起），以及 Polygon 的 Agglayer——它的悲观证明确保“一条被攻破的链，拿走的不会超过它自己的存款”。截至 2026 年 9 月，OP 超级链的原生互操作**尚未上线**。

### ⑥ 桥接 HBR，以及现状（2026 年 9 月）

雷米的决定，连同理由一起写下：

1. **不用第三方包装。** 由别人的桥造出的 wHBR，会让 Solana 上的每位持有人都依赖一个 Harbor 控制不了的验证方。
2. **Harbor 自己的桥适配器，由 DAO 配置：Base 上锁定，Solana 上销毁-铸造。** 全部 1 亿枚 HBR 早已在 Base 上铸出，上线之后没人能在那里再铸（[[deploy-token]]），所以 Base 这一侧是一个*锁仓合约*：HBR 离开期间由适配器保管（LayerZero 的 OFT Adapter 或 CCIP 的锁定-释放池）。Solana 上的 HBR 是一个 Token-2022 代币，唯一的铸造权属于同一个适配器——到达时铸造、离开时销毁（销毁-铸造）。这里没有第三方的金库，Base 上 HBR 的固定总量也从不被动；剩下的唯一金库是 Harbor 自己的锁仓合约，下面的验证方策略和限速保护的正是它。
3. **验证方策略。** 至少两个由独立运营方运行的必选验证方，外加 3 选 2 的可选集合——绝不用 1-of-1；对这套配置的任何修改都走 DAO 的时间锁，因为配置*就是*安全。
4. **限速与暂停。** 每个方向一个容量 1,000,000 HBR、每小时补充 250,000 HBR 的令牌桶，外加由金库多签持有的暂停权限。
5. **监控。** 一个机器人每个区块检查供应量不变量，一旦不符立刻呼叫团队。
6. **只想交易的用户**用意图：在 Base 上的 HBR 和 Solana 上的 SOL 之间直接兑换，HBR 根本不必搬家。

> [!REMI] 一个永远不能变的数字
> Base 上 HBR 的总量永远是 \(10^{8}\) HBR \(= 10^{26}\) 个最小单位；会变的只是其中有多少躺在锁仓合约里，记作 \(L_{\text{Base}}\)。Solana 上的每一枚 HBR，都必须对应 Base 上锁住的一枚：
> \(S_{\text{Solana}} + S_{\text{在途}} \le L_{\text{Base}}\)。
> 萨姆桥接 2,500 HBR 时，锁仓合约里增加 2,500（Base 的总量仍是 100,000,000），有 2,500 在途几分钟，然后 Solana 的供应量增加 2,500。只要监控看到 Solana 的供应量哪怕一次超过锁仓量，它就发现了一次无背书的铸造——这正是本课几乎每一起跨链桥攻击的特征。雷米会先在 Base Sepolia 和 Solana devnet 上把整套流程测一遍，再碰主网（[[choosing-a-chain]]）。

> [!FACT] 互操作现状（截至 2026 年 9 月）
> - **成交量**：L2BEAT 互操作看板统计截至 2026 年 9 月 27 日的 24 小时内共 19.2 亿美元、11.69 万笔转账；CCTP v2 居首（8.48 亿美元，约 44%），USDC 是最大的代币（14.4 亿美元）。
> - **覆盖面**：LayerZero V2 约 180 条链；CCIP 78 至 79 条主网链；Wormhole 45 条以上（公司说法）；CCTP 30 条链。
> - **损失**：2026 年的跨链桥事件数已创纪录（截至 9 月 24 日 44 起、7.47 亿美元），主要来自 KelpDAO（配置失误）和 Liquid Network（验证漏洞）。
> - **标准**：ERC-7683 仍是草案；ERC-7930 和 ERC-7828 在评审中；超级链互操作尚未上线。

贯穿这一课的主线：每座桥 = 一个验证方 + 一个金库或一份铸造权。问清楚谁来作证、攻击者需要多少次相互独立的失守、有人发现之前能流出多少、背书不变量有没有人检查——那 37 亿美元里的大部分，本来都能提前看出来。

## @analogy
跨链桥就像横跨两栋楼的衣帽间。你在 A 楼把外套交给服务员，拿到一张号牌。在 B 楼，另一位服务员会给任何持有有效号牌的人一件外套——或者一张换外套的凭条。号牌从来*不是*外套本身；它的价值只取决于两件事：A 楼还保管着你的外套，以及 B 楼只凭真号牌发外套。

每一种设计，都是 B 楼信任号牌的一种方式。一组服务员给每张号牌盖章（盖章的人被小偷搞定得够多，假号牌就会源源不断）。外套制造商亲自在 A 楼把你的外套剪碎、在 B 楼缝一件一模一样的（CCTP：你信任的是制造商，而你本来就信任它）。B 楼有个跑腿的立刻从自己的衣架上拿一件给你，事后再和 A 楼结算（意图）。B 楼等上一天，看有没有人对这张号牌提出异议（乐观式）。或者 B 楼的服务员打电话给 A 楼的档案室，逐条核对账本上的印章（轻客户端）。

那些著名的盗窃案恰好对得上：小偷拿到了九个印章里的五个（Ronin）；一个打印漏洞让每一张空白号牌都变得有效（Nomad）；一栋楼只凭一个可能被骗的服务员就认号牌（KelpDAO）。

这个类比在哪里失效：真实的衣帽间里，没有外套对应的号牌对小偷一文不值；可在链上，一个*没有*背书的包装代币，在被人发现之前，仍然可以卖掉，或者拿去抵押借走真实资产——损害会渗进每一个接受这张号牌的市场。

## @misconceptions
- **“跨链桥把我的代币搬到了另一条链上。”** —— 代币从不离开它所在的链。桥在一边锁定或销毁，在另一边铸造或释放；你在 B 上持有的是一张凭证，它和它的背书、它的验证方一样可靠。
- **“5-of-9 多签意味着要攻破九个独立的参与方。”** —— 只有密钥相互独立失守时才成立。据 Ronin 的事后报告，它的九个验证者里有四个由同一家公司运行，第五个签名还能通过遗留的白名单拿到。
- **“LayerZero（或任何消息层）默认就是安全的。”** —— 验证方组合由应用自己选。放出约 2.9 亿美元的，是 KelpDAO 的 1-of-1 DVN 配置，而不是协议设计本身。
- **“Rollup 官方桥和第三方桥一样危险。”** —— 官方桥只在 L1 上检查过欺诈证明或有效性证明后才放款；它的主要风险是证明系统和升级密钥（即这条 L2 的阶段），代价是退出慢。
- **“意图式跨链桥不需要任何信任。”** —— 用户的风险敞口很短，但中继者要通过一个验证成交的结算层得到偿付——Across 用的是乐观预言机——而这一层也可能有漏洞。
- **“跨链桥被盗是 2022 年的老问题。”** —— 2022 年的美元损失最大，但 2026 年的跨链桥事件数创了纪录，包括 KelpDAO（约 2.9 亿美元）和 Liquid Network（约 3.2 亿美元）。

## @takeaways
- 每座跨链桥都在回答一个问题——谁来向 B 链证明 A 链上发生了某件事？——它的安全就是这个答案的安全。
- 守住背书不变量：B 上的包装代币流通量永远不能超过 A 上的锁定量；几乎每一起大型攻击，要么铸出了无背书的代币，要么没有销毁就放了款。
- 安全上限是 A 链、B 链和桥三者中最弱的那个；\(t\)-of-\(n\) 门限的强度，取决于它要求多少次*相互独立*的失守。
- 限速把“全部损失”变成“最多损失 \(C + rT\)”；配置修改理应和代码升级一样走时间锁。
- 截至 2026 年 9 月，CCTP 以原生销毁-铸造主导了 USDC 跨链；消息层把验证方的选择交给应用；以太坊的互操作标准（ERC-7683、ERC-7930）仍处于草案或评审阶段。

## @quiz
1. 萨姆通过一座第三方锁定-铸造桥，把 2,500 HBR 从 Base 桥到 Solana。萨姆在 Solana 上持有的是什么？
   - [ ] 同样那 2,500 HBR，被桥搬了过去
   - [x] 一个包装代币，它的价值取决于 Base 上的金库，以及桥的验证方和铸造规则
   - [ ] 一份由 Solana 验证者担保的 HBR 副本
   - [ ] 由 Harbor DAO 铸造的原生 HBR
   > 代币从未离开 Base。Solana 上的代币是对锁定 HBR 的凭证，它和背书不变量、以及谁有权触发铸造一样可靠。
2. Ronin 桥需要 9 个签名中的 5 个。密钥独立、各自被攻破的概率为 5% 时，伪造大约是三万分之一的事件。为什么它还是发生了？
   - [ ] 因为 5-of-9 低于 BFT 的 2/3 门槛
   - [ ] 因为攻击者破解了椭圆曲线签名
   - [x] 因为密钥并不独立：一家公司运行了四个验证者，第五个签名也能经同一次入侵拿到
   - [ ] 因为 Ronin 用的是 1-of-1 验证方
   > 二项式估算假设相互独立。当一次入侵就能拿到好几把密钥，真实概率就接近攻破一个组织的概率——在本课的例子里约高 1,500 倍。
3. 2026 年 4 月 KelpDAO rsETH 损失的根因是什么？
   - [ ] LayerZero 核心合约里一个影响所有应用的漏洞
   - [x] 应用自己的配置：只用一个 1-of-1 DVN，它的假数据被接受了
   - [ ] 对以太坊的 51% 攻击
   - [ ] Circle 的 CCTP 为一次假销毁出具了证明
   > LayerZero v2 让每个应用自己设定验证方组合；KelpDAO 只用了一个 DVN。教训：验证方配置是安全的一部分，值得走时间锁和审查。
4. Solana 上的包装 HBR 由一座委员会很强的桥保障。哪个上限描述了它的安全性？
   - [ ] 只取决于桥的委员会
   - [ ] 只取决于 Solana，因为代币住在那里
   - [ ] Base、Solana 和桥三者安全性之和
   - [x] 至多是 Base、Solana 和桥三者安全性中的最小值
   > 三者中任何一个出事——Base 重组、Solana 故障或桥被攻破——都可能打破背书。最弱的一环决定上限。
5. 一座桥的限速容量为 1,000,000 HBR，每小时补充 250,000 HBR。团队需要 4 小时发现并暂停。彻底失守后最多能流出多少？
   - [ ] 1,000,000 HBR
   - [x] 2,000,000 HBR
   - [ ] 7,000,000 HBR
   - [ ] 全部 100,000,000 HBR
   > \(C + rT = 1{,}000{,}000 + 250{,}000 \times 4 = 2{,}000{,}000\)。7,000,000 是 24 小时的上限；没有限速时，全部锁仓价值都有风险。
6. 在 Across 这样的意图式跨链桥里，萨姆要把 USDC 从 Base 转到 Arbitrum，会发生什么？
   - [x] 一个中继者在几秒内用自己的库存在 Arbitrum 上付钱给萨姆，等一批成交通过乐观预言机检查后再得到偿付
   - [ ] 萨姆的 USDC 在 Base 上锁定，直到 7 天挑战期结束
   - [ ] Circle 销毁萨姆的 USDC，并在 Arbitrum 上铸造新的 USDC
   - [ ] 19 个守护者中的 13 个为萨姆的转账签名
   > Across 先垫付资金，事后通过 UMA 的乐观预言机结算。用户的风险敞口只有几秒；其余风险由中继者和结算层承担。

## @further
- [L2BEAT 互操作看板](https://l2beat.com/interop/summary) —— 按协议和代币统计的每日跨链成交量，以及每座桥的信任假设。
- [LayerZero：安全组合与 DVN](https://docs.layerzero.network/v2/concepts/modular-security/security-stack-dvns) —— 每个应用如何配置 X-of-Y-of-N 验证。
- [Circle CCTP 文档](https://developers.circle.com/cctp) —— USDC 的销毁-铸造、快速转账与钩子。
- [Wormhole 守护者](https://wormhole.com/docs/protocol/infrastructure/guardians/) —— 19 选 13 的守护者集合，以及 VAA 如何签名。
- [ERC-7683：跨链意图](https://eips.ethereum.org/EIPS/eip-7683) —— 意图式跨链桥的草案订单格式。
- [以太坊基金会：以太坊互操作层](https://blog.ethereum.org/2025/11/18/eil) —— 一份关于钱包原生跨 L2 操作的提案。
- [DefiLlama 黑客事件库](https://defillama.com/hacks) —— 本课跨链桥统计数字的来源。

## @next
这一课里的每一座桥，都在要求 B 链相信关于 A 链的某件事。最有力的答案，是一个任何人都能检查、谁也伪造不了、而且不多泄露任何信息的证明。[[zk-intuition]] 从这里讲起：怎样证明你知道一件事，却不把它亮出来？
