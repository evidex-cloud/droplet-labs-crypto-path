---
id: chainlink
prereqs: oracles, commitments, consensus-problem, hyperliquid
demo: chainlink
---

# Chainlink：预言机网络与跨链

## @hook
ETH 一旦跌破 1,818.18 美元，Harbor DAO 的贷款就会被清算；而借贷市场“认为”的 ETH 价格，是 31 家 DAO 从没见过的节点运营商写上去的。31 个陌生人怎样得出一个合约能用的数字？你到底在信任什么？为什么同一套机器如今还在搬运随机数和跨链消息？

## @bridge
在 [[oracles]] 里我们看到，合约读不到外部世界，推送式喂价按什么规则更新；[[commitments]] 讲了怎样生成谁也操纵不了的随机数；[[hyperliquid]] 则把预言机放进了自己的验证者集合。这一课拆开最大的独立预言机网络：节点怎样就一份报告达成一致、合约检查什么、它检查不了什么，以及同样的节点委员会如何给随机数和跨链消息签名。这一课落在第 ② 个观念：验证；同时依靠第 ④ 个观念：激励——这里的每一条保证，最终都取决于谁拿钱、谁能被罚、罚多少。

## @intuition
智能合约是“盲”的。它只能读自己的存储和眼前这笔交易，别的一概看不见。借贷市场要判断 Harbor DAO 的贷款是否安全，就需要外部世界的一个事实：ETH 值多少美元。

最省事的办法，是让一台可信服务器把价格写上链。可这样它就成了单点故障：它被黑、被收买，或者干脆算错，它报价的每一笔贷款都跟着错。

Chainlink 的答案是一个委员会。**去中心化预言机网络**（decentralized oracle network，DON）是一组彼此独立的节点运营商，各自运行软件、各自读取数据源。以以太坊上的 ETH/USD 为例，聚合合约登记了 **31 个发送者**（transmitter，2026 年 9 月 27 日链上读取）。节点们并不各发一笔交易，而是在链下互相沟通，拼出**一份报告**，签名后由其中一个节点发上链。合约核对签名，存下**中位数**。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="Chainlink 喂价如何把 31 个节点的观测值变成链上的一个中位数">
<defs><marker id="chainlink-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="140" y="28" width="400" height="74" rx="10" fill="none" class="fx-line-muted fx-dash"/>
<text x="340" y="20" text-anchor="middle" class="fx-t-sm">链下 OCR 轮次</text>
<text x="613" y="20" text-anchor="middle" class="fx-t-sm">链上</text>
<rect x="10" y="38" width="115" height="54" rx="8" class="fx-box2"/><text x="67" y="61" text-anchor="middle" class="fx-t-b">数据源</text><text x="67" y="79" text-anchor="middle" class="fx-t-sm">交易所、API</text>
<rect x="150" y="38" width="115" height="54" rx="8" class="fx-hl"/><text x="207" y="61" text-anchor="middle" class="fx-t-b">31 个节点</text><text x="207" y="79" text-anchor="middle" class="fx-t-sm">各自观测</text>
<rect x="283" y="38" width="115" height="54" rx="8" class="fx-box"/><text x="340" y="61" text-anchor="middle" class="fx-t-b">领导者</text><text x="340" y="79" text-anchor="middle" class="fx-t-sm">拼装报告</text>
<rect x="416" y="38" width="115" height="54" rx="8" class="fx-box"/><text x="473" y="61" text-anchor="middle" class="fx-t-b">11 个签名</text><text x="473" y="79" text-anchor="middle" class="fx-t-sm">1 个发送者</text>
<rect x="556" y="38" width="115" height="54" rx="8" class="fx-ok"/><text x="613" y="61" text-anchor="middle" class="fx-t-b">聚合合约</text><text x="613" y="79" text-anchor="middle" class="fx-t-sm">存下中位数</text>
<line x1="125" y1="65" x2="148" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="265" y1="65" x2="281" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="398" y1="65" x2="414" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/><line x1="531" y1="65" x2="554" y2="65" class="fx-line" marker-end="url(#chainlink-ah)"/>
<text x="340" y="122" text-anchor="middle" class="fx-t-sm">一份报告 = 21 个观测值，从低到高排好（n = 31，所以 f ≤ 10）</text>
<rect x="70" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="96" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="122" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="148" y="130" width="20" height="24" rx="3" class="fx-bad"/>
<rect x="174" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="200" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="226" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="252" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="278" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="304" y="130" width="20" height="24" rx="3" class="fx-hl"/>
<rect x="330" y="130" width="20" height="24" rx="3" class="fx-ok"/>
<rect x="356" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="382" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="408" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="434" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="460" y="130" width="20" height="24" rx="3" class="fx-hl"/><rect x="486" y="130" width="20" height="24" rx="3" class="fx-hl"/>
<rect x="512" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="538" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="564" y="130" width="20" height="24" rx="3" class="fx-bad"/><rect x="590" y="130" width="20" height="24" rx="3" class="fx-bad"/>
<text x="122" y="172" text-anchor="middle" class="fx-t-bad">作恶（报得太低）</text><text x="340" y="172" text-anchor="middle" class="fx-t-ok">中位数 = 第 11 个</text><text x="558" y="172" text-anchor="middle" class="fx-t-bad">作恶（报得太高）</text>
<rect x="150" y="196" width="380" height="36" rx="8" class="fx-box2"/><text x="340" y="219" text-anchor="middle" class="fx-t">借贷市场 · Harbor DAO 的贷款：latestRoundData()</text>
<path d="M613,92 V214 H532" fill="none" class="fx-line" marker-end="url(#chainlink-ah)"/>
</svg>
<figcaption>图 1 · Chainlink 喂价的一轮。节点在链下达成一致，一笔交易把报告送上链，合约留下中位数。21 个值里即便有 8 个是坏的——只要不超过 f = 10 个——排在第 11 位的值要么本身诚实，要么夹在两个诚实值之间。</figcaption>
</figure>

为什么取中位数，不取平均数？假设收到 21 个值：11 个诚实节点报 2,700 美元左右，10 个出故障或被收买的节点报 0 美元。平均数约 1,414 美元——对每一笔贷款都是灾难；中位数是 2,699 美元。**只要骗子在报告里占不到多数，中位数就跑不出诚实值的范围。** 喂价的安全，大半就靠这一条性质。

> [!REMI] DAO 的贷款就挂在这个数字上
> 在 [[lending]] 里，Harbor DAO 存入 10 ETH（示意价 27,000 美元），借出 15,000 USDC。清算阈值 82.5%，健康因子为 \(27{,}000 \times 0.825 / 15{,}000 = 1.485\)，清算价为 \(15{,}000 / (10 \times 0.825) = \$1{,}818.18\)。借贷市场不看任何交易所，它只读 ETH/USD 喂价。哪天喂价写成 1,800 美元，下一个区块 DAO 就会被清算——不管 ETH 实际成交在什么价位。

喂价也不是每个区块都更新。在以太坊上，ETH/USD 只在价格相对上一次偏离 **0.5%**，或距上次更新满 **3,600 秒** 时写入新值，两个条件谁先满足就按谁来（喂价注册表，2026 年 9 月 27 日）。

> [!THINK] ETH 比链上最后一个值低了 0.4%，并且在这个价位停了 50 分钟。这 50 分钟里借贷市场用的是哪个价格？
> 先猜，再点开答案。
> ---
> 旧的那个。0.4% 没到 0.5% 的触发线，50 分钟也没到一小时的心跳，所以不会有新报告上链。DAO 的健康因子按 2,700 美元算，而不是 \(2{,}700 \times 0.996 = \$2{,}689.20\)：1.485 而不是 1.479。对 DAO 无关痛痒，但一个健康因子 1.003 的借款人，其实已经可以被清算了。**推送式喂价按设计就总是略微过时**——这比每块都写便宜，而偏差被这两个参数框住。

同一个模式——一组节点观测、达成一致、签名——远不止能用来报价。节点可以签发一个**随机数**并附上“不是我挑的”的证明，可以把一条**消息**从一条链带到另一条链，可以证明某个稳定币的**储备**真实存在，也可以按时间表运行小程序。所以今天的 Chainlink 与其说是“一个价格预言机”，不如说是一组出售“验证”服务的节点网络。

这一课拆成六块：

- ① 链下报告（OCR）：一轮，一份报告
- ② 推送喂价、拉取数据流与它们的参数
- ③ 你在信任什么：收买一个 DON 要多少钱
- ④ 随机数、自动化与工作流
- ⑤ CCIP：链与链之间的消息和代币
- ⑥ LINK、机构合作与现状（2026 年 9 月）

## @mechanics

### ① 链下报告（OCR）：一轮，一份报告

早期的 Chainlink 喂价让每个节点各发一笔链上交易，由合约自己算中位数。几十个节点，每次更新就是几十笔交易。**链下报告**（Off-Chain Reporting，OCR）把“达成一致”挪到了链下。每一轮：

1. 一个**领导者**（在节点间轮换）向所有节点索要观测值。
2. 每个节点签名后回报自己的数值。
3. 领导者拼出一份**报告**：来自足够多不同节点的观测值，排好序。
4. 节点检查报告并签名，凑齐所需的签名数。
5. 由一个**发送者**发出一笔交易；选中的发送者失灵，其他节点接手。
6. 聚合合约核对签名，存下这些观测值的中位数。

这些数字直接来自拜占庭容错，你在 [[consensus-problem]] 里见过：

$$
n \ge 3f + 1, \qquad |\text{obs}| \ge 2f + 1, \qquad |\text{sigs}| = f + 1, \qquad \text{answer} = \operatorname{median}(\text{obs})
$$

其中 \(n\) 是预言机节点数，\(f\) 是允许出问题（掉线、有 bug 或作恶）的节点数，\(|\text{obs}|\) 是报告里至少要有的观测值个数，\(|\text{sigs}|\) 是合约要求的节点签名数。道理是：

- **\(f + 1\) 个签名**保证至少有一个诚实节点为这份报告背书——坏节点单独伪造不出来。
- **\(2f + 1\) 个观测值**保证其中至少 \(f + 1\) 个是诚实的。排序之后，正中间那个值（连同它自己）两侧各有至少 \(f + 1\) 个值，所以它要么诚实，要么被夹在两个诚实值中间。

> [!EXAMPLE] 31 个节点的 ETH/USD
> \(n = 31\) 时，规则允许的最大容错数是 \(f = \lfloor (31 - 1)/3 \rfloor = 10\)（某条喂价实际配置多少，是这条喂价自己的参数）。于是报告至少要 \(2 \times 10 + 1 = 21\) 个观测值和 \(10 + 1 = 11\) 个签名。把 11 个 2,699 至 2,701 美元之间的诚实值和 10 个 0 美元的坏值放进一份报告：排好序后第 11 个值是 2,699 美元，而平均数是 \(\frac{11 \times 2{,}700}{21} \approx \$1{,}414\)。如果坏节点有 **11** 个，领导者也是坏的、由它挑选哪 21 个值进报告，攻击者就能占住正中间——安全性恰好守到 \(f\) 为止。

消费方这一侧很简单。合约通过 `AggregatorV3Interface` 读取喂价，但必须自己检查新鲜度。以太坊上的美元喂价用 8 位小数，答案 `270000000000` 表示 \(270{,}000{,}000{,}000 / 10^{8} = \$2{,}700\)。下面是一个完整的消费合约，它拒绝过时或荒谬的数值：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface AggregatorV3Interface {
    function decimals() external view returns (uint8);
    function latestRoundData() external view returns (
        uint80 roundId, int256 answer, uint256 startedAt,
        uint256 updatedAt, uint80 answeredInRound
    );
}

/// @title HarborPriceCheck: reads ETH/USD and rejects stale data
contract HarborPriceCheck {
    error StalePrice(uint256 updatedAt);
    error BadAnswer(int256 answer);

    AggregatorV3Interface public immutable feed;
    uint256 public immutable maxAge; // heartbeat plus a margin

    constructor(AggregatorV3Interface feed_, uint256 maxAge_) {
        feed = feed_;
        maxAge = maxAge_;
    }

    /// @notice ETH price in USD with the feed's decimals, or revert
    function ethUsd() external view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) =
            feed.latestRoundData();
        if (answer <= 0) revert BadAnswer(answer);
        if (block.timestamp - updatedAt > maxAge) {
            revert StalePrice(updatedAt);
        }
        return uint256(answer);
    }
}
```

`maxAge` 必须和你读的那条喂价匹配：ETH/USD 要比 3,600 秒稍长；心跳是一天的稳定币喂价，则要超过 86,400 秒。设得太紧，协议会停摆；设得太松，你会接受一天前的价格。

### ② 推送喂价、拉取数据流与它们的参数

**推送式喂价**（push feed）按自己的节奏写链。和 [[oracles]] 里一样，规则是：

$$
\text{update} \iff \frac{|P_{\text{now}} - P_{\text{last}}|}{P_{\text{last}}} \ge \delta \;\;\lor\;\; t_{\text{now}} - t_{\text{last}} \ge h
$$

其中 \(P_{\text{last}}\) 是链上最后一次的答案，\(P_{\text{now}}\) 是节点此刻观测到的价格，\(\delta\) 是**偏离阈值**，\(h\) 是**心跳**。以 ETH/USD 的 \(\delta = 0.5\%\)、\(h = 3{,}600\) 秒、\(P_{\text{last}} = \$2{,}700\) 为例：涨到 2,715 美元是 \(15/2{,}700 = 0.556\%\)，报告立刻发出；涨到 2,710 美元是 \(0.37\%\)，要等一小时到期才会写。消费方最坏看到的误差略小于 \(\delta\)，持续时间略短于 \(h\)。

以太坊主网上的参数（喂价注册表，2026 年 9 月 27 日）：

| 喂价 | 偏离阈值 \(\delta\) | 心跳 \(h\) |
|---|---|---|
| ETH/USD | 0.5% | 3,600 秒 |
| BTC/USD | 0.5% | 3,600 秒 |
| LINK/USD | 1% | 3,600 秒 |
| USDC/USD、USDT/USD | 0.25% | 86,400 秒 |

**Data Streams** 是拉取模式。节点在链下持续签发低延迟报告；协议在要用的那笔交易里取来最新的签名报告，当场在链上验证。这样既有亚秒级数据，又不必为每一跳付写链的钱；它还支持“先承诺、后揭示”，让交易者在下单前看不到价格。Data Streams 在 2025 年 8 月加入股票和 ETF，**2026 年 1 月 20 日上线 24/5 美股行情**。**SVR 喂价**针对的是另一种流失：喂价一更新，某笔贷款变得可清算，搜索者抢着吃掉这部分价值（预言机可提取价值，[[mev]] 的一种）——SVR 把其中一部分收回给协议。

> [!WARN] 大多数预言机损失是配置错误
> 2026 年的预言机事故，出在协议怎样接数据，而不是节点合谋。2026 年 2 月 15 日，Moonwell 把 cbETH 定价在约 1.12 美元，留下约 178 万美元坏账；2026 年 3 月 10 日，Aave 的一个 wstETH 预言机错配清算了 2,778 万美元的健康仓位，DAO 事后全额赔付。单位（ETH 还是美元）、汇率、小数位、心跳，任何一个接错，节点再诚实，协议也会出事。

### ③ 你在信任什么：收买一个 DON 要多少钱

中位数只在作恶节点不超过 \(f\) 个时保护你。所以真正的问题是：让 \(f + 1\) 个节点同时作恶，要花多少钱。用激励的语言说，当

$$
\underbrace{V_{\text{extract}}}_{\text{作恶收益}} \;>\; \underbrace{(f+1)\,(s + F)}_{\text{作恶成本}}
$$

时攻击就划算。其中 \(V_{\text{extract}}\) 是攻击者靠推送假价格能拿走的钱（用虚高的抵押品借款、错误定价的清算），\(s\) 是每个被收买节点会被罚没的质押，\(F\) 是节点运营商会失去的其他一切：未来的服务费、声誉，甚至法律责任——因为运营商都是有名有姓的公司。

先代入明面上的那部分。**LINK 质押 v0.2**（2023 年 11 至 12 月上线）的池子是 4,500 万 LINK：社区 4,087.5 万（每人上限 15,000 LINK），节点运营商 412.5 万；解绑期 28 天，基础奖励下限 4.5%。一个节点运营商可被罚没 **700 LINK**。\(f + 1 = 11\) 个节点合计 \(11 \times 700 = 7{,}700\) LINK——和这些喂价定价的数十亿美元贷款相比微不足道。明面上的加密经济安全很小，**真正的大头是 \(F\)**。纯粹为了演示，假设每个运营商未来在 Chainlink 上的生意对它值 500 万美元：那么 \(\text{CoC} \approx 11 \times \$5\text{M} = \$55\text{M}\)，一次攻击得在被人发现之前迅速拿走比这更多的钱。

两边都值得听听最强的论点。**批评者**指出：节点运营商是挑选出来的而非无许可加入，喂价合约可以通过多签升级，LINK 历史上的价值捕获偏弱，还有 CCIP 风险网络的变化（见 ⑤）。**支持者**则拿出长期记录：累计“促成的交易额”（transaction value enabled）超过 34 万亿美元（这是 Chainlink 自己的口径，不是 TVL），ETH/USD 上 31 个独立节点，有罚没的质押，以及 2025 年起由收入支撑的 LINK 储备。双方都不否认的一点是：**预言机最多和它读的那个市场一样好。** 在 Mango Markets 攻击中（2022 年 10 月，约 1.15 亿美元坏账），攻击者把流动性很薄的 MNGO 现货从 0.03 美元拉到 0.91 美元，再拿账面利润去借款。诚实的预言机准确地报告了一个被操纵的价格。

### ④ 随机数、自动化与工作流

合约自己造不出无偏的随机数：区块数据可以被出块者影响（[[commitments]]）。**VRF**（可验证随机函数，verifiable random function）把这件事交给预言机，但不给它任何选择余地：

$$
(\beta, \pi) = \mathrm{VRF}_{\mathsf{sk}}(\alpha), \qquad \mathrm{Verify}_{\mathsf{pk}}(\alpha, \pi) = \text{true} \;\Rightarrow\; \beta = H(\pi)
$$

其中 \(\alpha\) 是请求时就固定的**种子**（消费方的请求编号与区块数据混合而成），\(\mathsf{sk}\) 与 \(\mathsf{pk}\) 是预言机的密钥对，\(\pi\) 是**证明**，\(\beta\) 是随机输出。对给定的密钥和种子，能通过验证的证明只有一个，所以预言机没法挑一个幸运的 \(\beta\)。它唯一的权力是**扣住不答**。合约先在链上验证 \(\pi\)，再使用 \(\beta\)。Chainlink 当前版本是 **VRF v2.5**。

> [!REMI] 一次谁也做不了手脚的揭示
> 在 [[build-nft]] 里，雷米在铸造前先承诺 Harbor Boats 的元数据，铸造后用一个随机偏移量揭示。有了 VRF，偏移量就是 \(\beta \bmod 5{,}000\)：1 号船拿元数据 \(1 + \text{offset}\)，2 号船拿下一个，依此类推。雷米定不了偏移量，预言机也定不了，任何玩家都能重跑一遍验证。只剩一条设计规矩：如果答案迟迟不来，别让“重试”变成一次同一个预言机能预见的重新摇号。

下面是一个玩具版，可以一步步看。种子、代替 \(\pi\) 的签名、哈希 \(\beta\) 都用教学密钥实时计算（教学密钥——公开，切勿充值）；真正的 VRF 用的是 ECVRF 构造，而不是普通签名。

::demo[chainlink-vrf]

另外三项服务也跑在同样的节点网络上。**Automation** 按时间表或在条件满足时调用合约函数（收割金库收益、结束拍卖）。**Functions** 在链下运行一小段 JavaScript——调用 API、做计算——再把结果送回链上。**2025 年 11 月 4 日**起，**Chainlink 运行时环境**（Chainlink Runtime Environment，CRE）把它们串在一起：一个*工作流*由一个触发器（定时器、链上事件、HTTP 调用）加若干*能力*（HTTP 获取、EVM 读、EVM 写）组成，用 Go 或 TypeScript SDK 编写，由 DON 执行。文档现在推荐新工作流都用 CRE。**机密计算**（Confidential Compute）于 2025 年 11 月宣布，处于早期访问阶段。

### ⑤ CCIP：链与链之间的消息和代币

**跨链互操作协议**（Cross-Chain Interoperability Protocol，CCIP）把一条消息、一些代币，或两者一起，从源链送到目标链。它的部件：

- 每条链上有**一个不可变的 Router**：应用调用的就是这个地址。
- **提交 DON**（committing DON）盯着源链，把发出的消息分批，在目标链上写入这一批的**默克尔根**。
- **执行 DON**（executing DON）随后逐条递送消息，附上相对于这个根的默克尔证明。目标链合约会重新核对证明，所以执行者改不了消息。
- **代币池**按**跨链代币标准**（Cross-Chain Token，CCT）搬运价值：源链销毁、目标链铸造，或者锁定与解锁。发行方自己掌控代币池。
- **限速**（rate limit）限制单位时间内能跨过去多少价值。

<figure>
<svg viewBox="0 0 680 272" role="img" aria-label="一笔 CCIP 代币转账从 Base 到 Solana 的路径">
<defs><marker id="chainlink-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="26" width="660" height="62" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="18" class="fx-t-sm">Base（源链）</text>
<rect x="24" y="36" width="120" height="44" rx="8" class="fx-hl"/><text x="84" y="63" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<rect x="180" y="36" width="110" height="44" rx="8" class="fx-box"/><text x="235" y="63" text-anchor="middle" class="fx-t-b">Router</text>
<rect x="326" y="36" width="150" height="44" rx="8" class="fx-box"/><text x="401" y="54" text-anchor="middle" class="fx-t-b">OnRamp</text><text x="401" y="71" text-anchor="middle" class="fx-t-sm">消息 + 序号</text>
<rect x="512" y="36" width="140" height="44" rx="8" class="fx-box"/><text x="582" y="54" text-anchor="middle" class="fx-t-b">代币池</text><text x="582" y="71" text-anchor="middle" class="fx-t-sm">销毁 2,500 HBR</text>
<line x1="144" y1="58" x2="178" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="290" y1="58" x2="324" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="476" y1="58" x2="510" y2="58" class="fx-line" marker-end="url(#chainlink-ah2)"/>
<rect x="110" y="116" width="200" height="44" rx="8" class="fx-blue"/><text x="210" y="134" text-anchor="middle" class="fx-t-b">提交 DON</text><text x="210" y="151" text-anchor="middle" class="fx-t-sm">一批消息的默克尔根</text>
<rect x="340" y="116" width="200" height="44" rx="8" class="fx-blue"/><text x="440" y="134" text-anchor="middle" class="fx-t-b">执行 DON</text><text x="440" y="151" text-anchor="middle" class="fx-t-sm">消息 + 证明</text>
<rect x="566" y="116" width="100" height="44" rx="8" class="fx-box2"/><text x="616" y="134" text-anchor="middle" class="fx-t-b">RMN 合约</text><text x="616" y="151" text-anchor="middle" class="fx-t-sm">紧急叫停</text>
<line x1="380" y1="80" x2="260" y2="114" class="fx-line fx-dash" marker-end="url(#chainlink-ah2)"/><line x1="420" y1="80" x2="470" y2="114" class="fx-line fx-dash" marker-end="url(#chainlink-ah2)"/>
<rect x="10" y="186" width="660" height="62" rx="10" fill="none" class="fx-line-muted fx-dash"/><text x="20" y="264" class="fx-t-sm">Solana（目标链）</text>
<rect x="24" y="196" width="170" height="44" rx="8" class="fx-box"/><text x="109" y="214" text-anchor="middle" class="fx-t-b">OffRamp</text><text x="109" y="231" text-anchor="middle" class="fx-t-sm">核对根与证明</text>
<rect x="224" y="196" width="130" height="44" rx="8" class="fx-gold"/><text x="289" y="214" text-anchor="middle" class="fx-t-b">限速</text><text x="289" y="231" text-anchor="middle" class="fx-t-sm">令牌桶</text>
<rect x="384" y="196" width="140" height="44" rx="8" class="fx-box"/><text x="454" y="214" text-anchor="middle" class="fx-t-b">代币池</text><text x="454" y="231" text-anchor="middle" class="fx-t-sm">铸造 2,500 HBR</text>
<rect x="554" y="196" width="110" height="44" rx="8" class="fx-hl"/><text x="609" y="223" text-anchor="middle" class="fx-t-b">萨姆（Solana）</text>
<line x1="190" y1="160" x2="120" y2="194" class="fx-line" marker-end="url(#chainlink-ah2)"/><text x="146" y="178" text-anchor="end" class="fx-t-sm">提交根</text>
<line x1="400" y1="160" x2="180" y2="194" class="fx-line" marker-end="url(#chainlink-ah2)"/><text x="404" y="176" class="fx-t-sm">执行 + 证明</text>
<line x1="194" y1="218" x2="222" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="354" y1="218" x2="382" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/><line x1="524" y1="218" x2="552" y2="218" class="fx-line" marker-end="url(#chainlink-ah2)"/>
</svg>
<figcaption>图 2 · 萨姆的 2,500 HBR 经 CCIP 从 Base 到 Solana。两个独立的 DON：一个提交默克尔根，另一个递送消息并附上证明，由目标链重新核对。代币在一边销毁、在另一边铸造；就算别的环节全部失守，限速也框住了价值流出的速度。</figcaption>
</figure>

限速就是一个**令牌桶**：桶里最多装 \(C\) 个单位，每小时补充 \(r\) 个，每笔转账从桶里取。任意 \(T\) 小时内：

$$
\text{max outflow}(T) \le C + r\,T
$$

其中 \(C\) 是桶的容量，\(r\) 是补充速率。以一个示意性的 Harbor 设置 \(C = 1{,}000{,}000\) HBR、\(r = 250{,}000\) HBR/小时为例，即便被彻底攻破，一天之内最多也只能流出 \(1{,}000{,}000 + 250{,}000 \times 24 = 7{,}000{,}000\) HBR（总量的 7%）——足够 DAO 的多签把代币池暂停。

::demo[chainlink-ccip]

> [!DEEP] 一个旧知识陷阱：风险管理网络
> CCIP 上线时带着第二套独立实现的**风险管理网络**（Risk Management Network，RMN），它在链下复核默克尔根，复核通过才能执行。截至 2026 年 9 月，文档写明 RMN 的自动化链下职能在当前 CCIP 部署中**已不再启用**。留下来的是一个**链上 RMN 合约**，可在紧急情况下叫停（“curse”）一条链，外加限速和代币鉴证。那些把 CCIP 的安全描述成“两个独立 DON 再加 RMN 复核”的文章，讲的是旧设计。

CCIP **v1.6**（2025 年 5 月 19 日）加入了非 EVM 链，首个是 Solana。2026 年 9 月 27 日，Chainlink 的目录列出 **78 至 79 条主网链**（目录页面是 78 条，其 API 是 79 条：76 条 EVM 链，外加 Solana、Aptos 和 Canton）。CCIP 还为与 Coinbase 共建的 Base–Solana 跨链桥提供安全保障。CCIP 和 LayerZero、Wormhole、CCTP 以及轻客户端方案怎么比，是 [[bridges]] 的主题。

### ⑥ LINK、机构合作与现状（2026 年 9 月）

**LINK** 总量固定为 10 亿枚，2026 年 9 月 27 日流通约 7.481 亿枚（CoinGecko）。节点运营商按服务收费；质押者从质押池领奖励。**Chainlink 储备**（2025 年 8 月 7 日上线）通过“支付抽象”（Payment Abstraction）把企业收入和链上收入换成 LINK 并持有，预计“多年内不提取”；当前规模未经核实。美国也有了交易所交易产品：Grayscale 的 GLNK 于 2025 年 12 月 1 日提交 8-A 表，Bitwise 的 Chainlink ETF 于 2026 年 1 月 5 日提交。

> [!FACT] 加密价格之外的 Chainlink（截至 2026 年 9 月）
> - **Swift**：2023 年与 Euroclear、Clearstream、ANZ、Citi、BNY Mellon、BNP、Lloyds 和 SDX 通过 CCIP 做代币化资产转移实验；2024 年做了公司行动项目，并在新加坡金管局 Project Guardian 下完成 UBS 基金结算。
> - **数字过户代理标准**（Digital Transfer Agent，2025 年 9 月 30 日）：UBS uMINT 首个采用；到 2025 年 11 月，UBS 已跑通一条生产级代币化基金流程（见 [[rwa]]）。
> - **自动合规引擎**（Automated Compliance Engine，2025 年 6 月 30 日，与 Apex Group、GLEIF 和 ERC-3643 协会合作）：一个执行转账限额、制裁与 KYC 规则的 PolicyEngine，以及把同一套凭证带到每条 EVM 链上的跨链标识（CCID）。
> - **美国商务部**（2025 年 8 月 28 日）：实际 GDP、PCE 价格指数和实际最终销售数据上链，首批 10 条链，包括以太坊、Arbitrum、Base 和 Avalanche。
> - **竞争者**：Pyth（拉取式预言机；文档称每 400 毫秒更新一次）、RedStone（推送、拉取与储备证明）、Chronicle（出自 Sky，即原 MakerDAO），以及 UMA 的乐观预言机（押保证金回答，争议交给代币投票；约 99.8% 的请求从未被争议）。

贯穿这一课的主线：一个 DON 就是一个小型 BFT 委员会，上面加一个中位数。它非常擅长回答“这些彼此独立的参与者大多看到了同一件事”，却挡不住源头市场被操纵，而且它的去中心化程度，只等于它的运营商名单和升级密钥的去中心化程度。

## @analogy
想象一个按重量装船的港口小镇，地磅是全镇唯一必须信任的东西。镇上不信任单个检查员，于是雇了 31 位互不隶属的测量员，每人用自己的秤称同一批货。书记员把 31 个读数从轻到重排成一排，把正中间那个读数记进账本；这条记录要有 11 位测量员盖章才生效。一位测量员的秤坏了，什么也改变不了；十位测量员串通作假，依然改变不了，因为队伍的正中间仍落在诚实读数里。只有十一位合谋，才能占住中间——代价是每人都丢掉执照、押金和今后与小镇的所有合同。

Chainlink 的其他部分也放得进这幅画。VRF 像测量员们抽签，签封在编了号的信封里，内容在任何人拆开之前就定死了：他们可以拒绝拆信封，却换不了信封。CCIP 像小镇的快递服务：一队人把所有待发包裹记成一张封好的清单，另一队人逐个递送包裹并附上与清单对得上的回执，收货港口拒收任何回执对不上的包裹。港口大门每小时也只放行有限的货箱。

这个类比在哪里失效：测量员称的是同一件实物，而价格节点读的都是*同一批*市场——如果市场本身被拉抬，像 Mango 那次一样，31 位诚实的测量员会如实记下错误的重量。小镇还可以吊销测量员的执照；在链上，与执照相当的是运营商名单和合约的升级密钥，而那里本身就藏着信任。

## @misconceptions
- **“Chainlink 是一个预言机。”** —— 它是许多个网络。每条喂价有自己的节点运营商和参数；以太坊上的 ETH/USD 登记了 31 个发送者。VRF、Automation、CCIP 这些服务也各有自己的 DON。
- **“喂价每个区块都更新。”** —— 推送式喂价只在偏离（ETH/USD 是 0.5%）或心跳（一小时）时写链。消费方必须检查 `updatedAt`，并选一个与该喂价匹配的过期上限。
- **“去中心化的预言机就没法操纵。”** —— 报价者去中心化，不等于他们读的市场去中心化。Mango（2022 年）拉抬了一个很薄的现货市场，预言机如实报告了被操纵的价格。
- **“质押的 LINK 用数十亿美元为喂价兜底。”** —— 明面上的罚没很小：质押 v0.2 中每个节点运营商 700 LINK。威慑主要来自运营商未来的生意、声誉和法律风险。
- **“CCIP 的每条消息都由独立的风险管理网络复核。”** —— 截至 2026 年 9 月，RMN 的自动化链下职能已不再启用；留下一个链上 RMN 合约作紧急叫停之用，旁边还有限速。
- **“用 VRF，预言机可以挑中奖号码。”** —— 对给定的密钥和种子，只有一个证明能通过验证，所以请求一发出，输出就定了。预言机只能扣住不给。

## @takeaways
- DON 就是一个 BFT 委员会：\(n \ge 3f + 1\) 个节点，报告至少含 \(2f + 1\) 个观测值和 \(f + 1\) 个签名，合约存中位数；作恶节点不超过 \(f\) 个时，中位数跑不出诚实范围。
- 推送式喂价按设计就略微过时，偏差由偏离阈值和心跳框住（ETH/USD：0.5% 与一小时）；消费方必须按正确的心跳检查新鲜度。
- 明面上可罚没的质押很小；安全主要靠运营商未来的收入、声誉和身份，外加消费方自己的防护。
- VRF 给出预言机选不了、只能扣住的随机数；CCIP 用提交的默克尔根、独立的执行 DON、CCT 代币池和限速来搬运消息与代币。
- 2026 年 9 月的 Chainlink 覆盖 CRE 工作流、合规引擎、UBS 使用的过户代理标准和 78 至 79 条 CCIP 链——关于挑选运营商和升级密钥的争论仍在继续。

## @quiz
1. 为什么 OCR 报告要先凑齐至少 \(2f + 1\) 个观测值，合约才取中位数？
   - [ ] 因为合约要对中间两个值取平均，需要奇数个
   - [x] 因为这样至少有 \(f + 1\) 个诚实值，正中间的值就跑不出诚实范围
   - [ ] 因为需要 \(2f + 1\) 个签名才能付钱给发送者
   - [ ] 因为每个节点可以提交两个观测值
   > 在 \(2f + 1\) 个以上的值里，坏值最多 \(f\) 个，诚实值占报告多数，排序后正中间的值要么诚实，要么夹在两个诚实值之间。\(f + 1\) 个*签名*是另一条规则：它保证至少一个诚实节点为报告背书。
2. ETH/USD 喂价十分钟前写入了 2,700 美元，ETH 现在成交在 2,712 美元。链上会发生什么？
   - [ ] 立即发布新报告，因为每个区块都有新价格
   - [ ] 喂价被冻结，直到有人付钱更新
   - [x] 暂时什么也不发生：0.44% 低于 0.5% 的偏离阈值，要等更大的波动或一小时心跳到期才会写入
   - [ ] 喂价发布 2,706 美元，即新旧价格的中点
   > \(12/2{,}700 = 0.44\% < 0.5\%\)，10 分钟也小于 3,600 秒。两个条件都没触发，链上值保持 2,700 美元。
3. 一条喂价有 31 个节点、容错 \(f = 10\)。最坏情况下（坏领导者挑选哪些观测值进报告），多少个合谋节点就能把任意价格塞进中位数？
   - [x] 11
   - [ ] 1
   - [ ] 16
   - [ ] 21
   > 21 个值的报告里放 11 个坏值和 10 个诚实值，攻击者就占住了排序后的第 11 位。坏节点只有 10 个或更少时，中间值保持诚实。安全性恰好守到 \(f\)。
4. Harbor Boats 用 VRF 做揭示。一个不诚实的 VRF 预言机能做什么？
   - [ ] 挑一个有利的输出，决定哪条船拿到稀有元数据
   - [ ] 看到结果后改掉种子
   - [x] 拒绝或拖延回答——所以不能让“没收到答案”触发一次它能预见的重新摇号
   - [ ] 伪造一个对任意输出都能通过验证的证明
   > 对给定的密钥和种子，只有一个证明能通过验证，输出又是这个证明的哈希。预言机唯一的杠杆是扣住不答——所以重试逻辑才是粗心设计泄露偏差的地方。
5. 截至 2026 年 9 月，关于 CCIP 哪一项是准确的？
   - [ ] 每条消息在执行前都由风险管理网络在链下独立复核
   - [x] 提交 DON 发布默克尔根，执行 DON 附证明递送消息；RMN 的链下职能已不再启用，但链上 RMN 合约和限速仍在
   - [ ] CCIP 只支持 EVM 链
   - [ ] CCIP 只能把代币锁进一个中心化金库来转移
   > 文档写明链下 RMN 职能已停用；链上 RMN 合约保留作紧急叫停。自 v1.6（2025 年 5 月）起 CCIP 也服务 Solana 等非 EVM 链，CCT 代币池支持销毁/铸造和锁定/解锁。
6. 某协议用 `HarborPriceCheck` 读取 USDC/USD 喂价（心跳 86,400 秒），却把 `maxAge` 设成 3,600。会怎样？
   - [ ] 没什么特别：USDC 永远是 1 美元，这个检查无关紧要
   - [ ] 合约会接受一天前的价格
   - [ ] 喂价会为了迁就消费方改成每小时更新
   - [x] 调用大多数时候会回滚，因为平稳的稳定币喂价本来就可以一整天不更新
   > 过期上限必须跟着喂价自己的心跳走。太紧，协议在平静的市场里停摆；太松（在 ETH/USD 上设一天），你就会接受严重过时的价格。

## @further
- [Chainlink 文档：链下报告（OCR）](https://docs.chain.link/architecture-overview/off-chain-reporting) —— 一轮 OCR、领导者、报告和发送者如何运作。
- [Chainlink 喂价文档](https://docs.chain.link/data-feeds) —— 偏离与心跳、`latestRoundData`，以及如何检查新鲜度。
- [CCIP 链下架构](https://docs.chain.link/ccip/concepts/architecture/offchain/overview) —— 提交 DON 与执行 DON，以及风险管理网络的现状。
- [Chainlink 运行时环境概览](https://docs.chain.link/cre/getting-started/overview) —— 触发器、能力与工作流。
- [RFC 9381：可验证随机函数](https://www.rfc-editor.org/rfc/rfc9381) —— “每个种子只有一个有效证明”背后的 ECVRF 构造。
- [Chainlink 储备公告](https://chain.link/blog/chainlink-reserve-strategic-link-reserve) —— 收入怎样换成 LINK 并被持有。

## @next
Chainlink 的节点替合约给报告签名。要是一组节点能替你的账户签一笔比特币交易——而你的账户又有一些“只能做你允许的事”的密钥呢？[[near]] 讲的就是一条围绕这两个想法搭起来的分片链。
