---
id: ethereum-privacy
prereqs: zcash, commitments, merkle-trees, signatures, account-abstraction
demo: ethereum-privacy
---

# 以太坊上的隐私：隐私池、隐身地址与 Aztec

## @hook
以太坊生来透明，所以它的隐私都是后装的配件。混币器切断存款和取款之间的关联；隐私池多给你一条路，证明自己的钱是干净的；隐身地址让每一笔付款都落到一个只有收款人找得到的新地址；Aztec 干脆造了一整条隐私的二层网络。它们各藏住什么、还漏着什么、2026 年真正上线的是哪些？

## @bridge
[[zcash]] 把屏蔽池做进了基础层：票据以承诺的形式存进默克尔树，花费时公布废止符。以太坊的基础层没有这样的东西，于是同样的思路搬进了**智能合约**（Tornado Cash、隐私池、Railgun），也搬进了**钱包**——在那里，[[signatures]] 里的一点椭圆曲线运算就能造出隐身地址。这一课落在第 ③ 个观念：所有权——既掌控你拥有的东西，也掌控谁能看见它——并展示账户模型默认让出了多少这种掌控。

## @intuition
在透明的链上，隐私拆成两件不同的活。

**第一件：切断付款方和收款方之间的关联。** 最老的工具是**混币器**（mixer）。想象一个衣帽间：每位客人交进去一件一模一样的黑大衣，换一张取衣牌。之后，任何人只要拿着一张有效的取衣牌，就能取走*一件*黑大衣，谁也分不清那是谁的。在以太坊上，大衣是固定数额的 ETH（比如 1 ETH），取衣牌是一张秘密票据，衣帽间服务员则是一个合约，它核对的不是纸牌，而是零知识证明。存款人的人群，就是 [[privacy-problem]] 里的匿名集。

**第二件：让人收钱，却不暴露自己是谁。** 如果萨姆把一个地址贴在网站上，所有付到这个地址的钱——以及萨姆之后拿这些钱做的一切——都被连在一起。**隐身地址**（stealth address）——可以理解为“一次性地址”——解决的就是这个问题。萨姆公布的不是一个地址，而是一份*配方*。每个付款人按配方现做一个谁也没见过的新地址，只有萨姆认得出它，也只有萨姆能从里面花钱。

> [!REMI] 雷米付钱到萨姆的隐身地址
> 萨姆用两把教学密钥（一把花费密钥、一把查看密钥——教学密钥，公开的，切勿存入资金）生成并公布一个隐身元地址。雷米再给萨姆发 **0.005 ETH** 答谢时，雷米的钱包推导出一次性地址 `0x8e01…1401`，并发出一条带查看标签 `0x42` 的简短公告。链上看，这是雷米付给一个陌生新地址的钱。萨姆的钱包扫描公告，认出标签，确认这笔钱属于萨姆，并推导出 `0x8e01…1401` 的私钥。读同一条链的马洛里，只看到雷米付给了*某个人*。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="固定面额混币器：存款把承诺加进默克尔树；取款证明成员资格，只公开废止符哈希">
<defs><marker id="ethereum-privacy-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="152" height="34" rx="8" class="fx-hl"/><text x="86" y="42" text-anchor="middle" class="fx-t-b">萨姆 · 0x427a…9081</text>
<rect x="10" y="70" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="92" text-anchor="middle" class="fx-t">存款人 2</text>
<rect x="10" y="120" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="142" text-anchor="middle" class="fx-t">存款人 3</text>
<rect x="10" y="170" width="152" height="34" rx="8" class="fx-box"/><text x="86" y="192" text-anchor="middle" class="fx-t">… 存款人 n</text>
<line x1="162" y1="37" x2="246" y2="92" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="87" x2="246" y2="104" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="137" x2="246" y2="116" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/><line x1="162" y1="187" x2="246" y2="128" class="fx-line" marker-end="url(#ethereum-privacy-ah)"/>
<text x="190" y="226" text-anchor="middle" class="fx-t-sm">每人：1 ETH + 承诺</text><text x="190" y="240" text-anchor="middle" class="fx-t-sm">H(nullifier ‖ secret)</text>
<rect x="250" y="60" width="180" height="104" rx="10" class="fx-box2"/><text x="340" y="84" text-anchor="middle" class="fx-t-b">混币合约</text><text x="340" y="104" text-anchor="middle" class="fx-t-sm">承诺组成的默克尔树</text><text x="340" y="120" text-anchor="middle" class="fx-t-sm">（深 20 层：1,048,576 片叶子）</text><text x="340" y="140" text-anchor="middle" class="fx-t-sm">已用废止符哈希的集合</text>
<rect x="490" y="30" width="170" height="44" rx="8" class="fx-box"/><text x="575" y="49" text-anchor="middle" class="fx-t-b">中继</text><text x="575" y="65" text-anchor="middle" class="fx-t-sm">提交、付 Gas、收手续费</text>
<rect x="490" y="150" width="170" height="44" rx="8" class="fx-ok"/><text x="575" y="169" text-anchor="middle" class="fx-t-b">新地址 B</text><text x="575" y="185" text-anchor="middle" class="fx-t-sm">收到 1 ETH − 手续费</text>
<line x1="490" y1="62" x2="433" y2="88" class="fx-line-hl" marker-end="url(#ethereum-privacy-ah)"/><text x="470" y="100" class="fx-t-hl">π、根、H(nullifier)、B</text>
<line x1="430" y1="140" x2="487" y2="166" class="fx-line-ok" marker-end="url(#ethereum-privacy-ah)"/>
<text x="340" y="196" text-anchor="middle" class="fx-t-bad">是哪片叶子？哪片都有可能</text>
</svg>
<figcaption>图 1 · 固定面额混币器。存款是公开的（能看到萨姆的地址把钱存进去），但每笔存款只加进一个承诺。取款证明“我知道*某一片*叶子背后的秘密”，并公开那片叶子废止符的哈希，于是同一笔存款不能取两次。中继代付 Gas，所以新地址 B 不需要萨姆给它补钱。</figcaption>
</figure>

> [!THINK] 一艘船到了萨姆的某个隐身地址上，这个地址里一点 ETH 都没有。要把船转走，这个地址需要 Gas。萨姆如果直接从主钱包转 0.001 ETH 过去，会出什么问题？
> 先猜，再点开答案。
> ---
> 这笔补 Gas 的交易会把隐身地址直接连回 `0x427a…9081`——正是 [[privacy-problem]] 里“谁付了第一笔 Gas？”那条启发式。隐身地址要保持隐私，它的 Gas 必须来自无法关联的地方：替它付费的代付方（paymaster，见 [[account-abstraction]]）、中继，或者随付款一起到账的 ETH。

这一课拆成五块：

- ① 混币器：Tornado Cash 是怎样工作的
- ② 隐私池与 Railgun：有隐私，也有办法证明自己清白
- ③ 隐身地址：逐字节看 ERC-5564 和 ERC-6538
- ④ 隐私二层网络：Aztec 及其他
- ⑤ 路线图与现状（2026 年 9 月）

## @mechanics

### ① 混币器：Tornado Cash 是怎样工作的

Tornado Cash 于 2019 年 12 月发布，每种固定金额一个合约（比如 0.1、1、10 和 100 ETH 的池子）。它的机制，就是把 Zcash 的票据思路削到最简：

**存款。** 用户的钱包随机选两个值，`nullifier` 和 `secret`，作为私密票据保存，然后把固定金额连同下面的承诺一起发出去：

$$
\text{commitment} = H(\text{nullifier} \,\|\, \text{secret}), \qquad \text{nullifierHash} = H(\text{nullifier})
$$

其中 \(H\) 是哈希函数（Tornado 对承诺用 Pedersen 哈希，默克尔树内部用 MiMC），\(\|\) 表示拼接，存款时只发送承诺。合约把承诺作为叶子插进一棵 20 层深的默克尔树，最多装 \(2^{20} = 1{,}048{,}576\) 笔存款。

**取款。** 之后——最好是很久之后——用户提交一个 zk-SNARK（约 28,000 个约束），证明：*我知道一对 `nullifier` 和 `secret`，它们的承诺是以这个近期树根为根的树上的一片叶子，而这个 `nullifierHash` 就是那个 `nullifier` 的哈希。*公开输入里还包括收款地址、中继地址和中继手续费。它们被绑进了证明，所以看到证明的中继没法把自己的地址换进去。合约核对证明，确认这个 `nullifierHash` 从没用过，把它记下来，然后付款。

合约自始至终不知道是*哪一片*叶子。`nullifierHash` 扮演的正是 Zcash 废止符的角色：每笔存款一个，没有票据就伪造不了，和承诺无法关联。固定面额让每一笔取款看起来都一样，挫败了金额匹配。**中继**（relayer）解决 Gas 问题：新的收款地址不需要 ETH，中继提交交易，再从取出的钱里扣自己的手续费。

> [!EXAMPLE] 数一数人群
> 一笔取款藏身于那一刻树里的所有存款之中。100 笔存款给你 \(\log_2 100 = 6.64\) 位；10,000 笔给 13.29 位。但时间仍会泄露：如果萨姆在树里只有 15 笔存款时存进又取出，匿名集就是 15——3.91 位——不管这个合约一辈子累计过多少笔。对以太坊的实测发现，几条简单的启发式（地址复用、Gas 价格、时间）就让 Tornado 的匿名集平均缩小了 27%。

::demo[ethereum-privacy-mixer]

混币器为所有人服务。2022 年 8 月 8 日，美国财政部制裁了 Tornado Cash，称它清洗了“超过 70 亿美元”，其中包括被黑客盗走的资金；OFAC 的认定让它的每日存款量下降了 80% 以上。后来法院裁定，不可变的合约不能作为“财产”被制裁，财政部于 2025 年 3 月 21 日把 Tornado Cash 移出名单——法律上的来龙去脉，包括对其开发者的起诉，见 [[privacy-law]]。截至 2026 年 9 月 27 日，Tornado Cash 仍锁着约 7.88 亿美元（DefiLlama），黑客仍在用它。

### ② 隐私池与 Railgun：有隐私，也有办法证明自己清白

混币器的弱点，也是它的政治难题：老实用户和小偷共享同一个匿名集。**隐私池**（Privacy Pools）由 Vitalik Buterin（维塔利克·布特林）、Jacob Illum（Chainalysis）、Matthias Nadler、Fabian Schär 和 Ameen Soleimani 在 2023 年 9 月的一篇论文中提出，它让用户多证明一件事：*我的存款属于一个我自己选择与之关联的存款集合。*

- **关联集提供方**（Association Set Provider，ASP）公布经过批准的存款标签集合——比如，除了追溯到已知黑客事件的存款之外的全部存款。
- 一笔取款证明自己同时属于**两棵**默克尔树：池子里全部存款的树，以及 ASP 批准的子集。
- 没被批准的存款人可以 **ragequit**（公开退出）：公开地把钱取回原地址，放弃隐私，但不丢钱。

0xbow 于 2025 年 3 月 31 日在以太坊主网上线了隐私池。它的规模很小：到 2025 年 11 月约 600 万美元交易量、1,500 多名用户；2026 年 9 月 27 日存款约 930 万美元（DefiLlama）。

**Railgun** 是一个装在合约里的屏蔽余额系统，运行在以太坊、BSC、Polygon 和 Arbitrum 上：用户持有私密的 ERC-20 余额，可以在里面转账，也可以使用 DeFi。它的**私密清白证明**（Private Proofs of Innocence）会检查新存款是否来自 Elliptic、ScamSniffer、SlowMist、Chainalysis 制裁预言机等机构维护的名单上的地址；2025 年 2 月，它因此挡住了 zkLend 攻击者通过它洗钱。Vitalik 曾把约 100 ETH（2024 年 4 月）和 80 ETH（2024 年 5 月）存进 Railgun。2026 年 9 月 27 日，它的存款约 9,800 万美元（DefiLlama）。这两种设计都是**选择性披露**的形式，它们与法律的较量见 [[privacy-law]]。

### ③ 隐身地址：逐字节看 ERC-5564 和 ERC-6538

隐身地址藏住的是*收款人*。两个标准都已**定稿**（Final）：ERC-5564（方案本身）和 ERC-6538（元地址注册表）。

**准备。** 萨姆选两把私钥：花费密钥 \(k_{\text{spend}}\) 和查看密钥 \(k_{\text{view}}\)，并公布两把公钥 \(K_{\text{spend}} = k_{\text{spend}} G\) 和 \(K_{\text{view}} = k_{\text{view}} G\)，作为一个**隐身元地址**：`st:eth:0x` 后面跟 33 + 33 个压缩字节，用 `registerKeys(uint256 schemeId, bytes stealthMetaAddress)`（函数选择器 `0x042c7aa3`）注册一次。

**付款。** 每付一笔钱，付款人都选一把新的临时密钥 \(r\)，并计算

$$
\begin{aligned}
R &= r\,G, \qquad S = r\,K_{\text{view}}, \qquad s_h = \text{keccak256}(S) \\
P_{\text{stealth}} &= K_{\text{spend}} + s_h\,G
\end{aligned}
$$

其中 \(G\) 是 secp256k1 的生成元，\(R\) 是公开的临时公钥，\(S\) 是只有付款人和收款人能算出的共享秘密点，\(s_h\) 是它的哈希（当作一个数），\(P_{\text{stealth}}\) 是一次性公钥。隐身地址就是 \(\text{keccak256}(P_{\text{stealth}})\) 的后 20 字节，和任何地址一样（见 [[wallets-keys]]）。**查看标签**（view tag）是 \(s_h\) 的第一个字节。

**收款。** 萨姆从另一头算出同一个共享秘密：\(k_{\text{view}} R = k_{\text{view}} r\, G = r\, K_{\text{view}} = S\)，再算出隐身地址的私钥：

$$
p_{\text{stealth}} = k_{\text{spend}} + s_h \pmod{n}
$$

其中 \(n\) 是 secp256k1 群的阶。确实 \(p_{\text{stealth}} G = K_{\text{spend}} + s_h G = P_{\text{stealth}}\)。只知道 \(k_{\text{view}}\) 和 \(K_{\text{spend}}\) 的人——比如一个扫描服务——能*发现*这笔付款，却花不了它。

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="隐身地址的推导：萨姆的两把密钥、雷米的临时密钥与共享秘密，以及萨姆怎样恢复一次性私钥">
<defs><marker id="ethereum-privacy-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="24" class="fx-t-b">萨姆，只做一次</text>
<rect x="16" y="34" width="200" height="54" rx="8" class="fx-hl"/><text x="116" y="55" text-anchor="middle" class="fx-t">k_spend → K_spend</text><text x="116" y="75" text-anchor="middle" class="fx-t">k_view → K_view</text>
<line x1="216" y1="61" x2="266" y2="61" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="270" y="40" width="190" height="42" rx="8" class="fx-box2"/><text x="365" y="58" text-anchor="middle" class="fx-t-b">元地址</text><text x="365" y="74" text-anchor="middle" class="fx-t-sm">注册表（ERC-6538）</text>
<text x="16" y="120" class="fx-t-b">雷米，每笔付款</text>
<rect x="16" y="130" width="200" height="54" rx="8" class="fx-box2"/><text x="116" y="151" text-anchor="middle" class="fx-t">选 r，R = r·G</text><text x="116" y="171" text-anchor="middle" class="fx-t">S = r·K_view</text>
<line x1="216" y1="157" x2="266" y2="157" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="270" y="130" width="190" height="54" rx="8" class="fx-box2"/><text x="365" y="151" text-anchor="middle" class="fx-t">s_h = keccak256(S)</text><text x="365" y="171" text-anchor="middle" class="fx-t-sm">查看标签 = 第一个字节（0x42）</text>
<line x1="460" y1="157" x2="496" y2="157" class="fx-line" marker-end="url(#ethereum-privacy-ah2)"/>
<rect x="500" y="124" width="166" height="66" rx="8" class="fx-ok"/><text x="583" y="145" text-anchor="middle" class="fx-t">K_spend + s_h·G</text><text x="583" y="163" text-anchor="middle" class="fx-t-b">0x8e01…1401</text><text x="583" y="180" text-anchor="middle" class="fx-t-sm">收到 0.005 ETH</text>
<line x1="365" y1="82" x2="365" y2="127" class="fx-line-muted fx-dash" marker-end="url(#ethereum-privacy-ah2)"/><text x="372" y="110" class="fx-t-sm">读取 K_spend、K_view</text>
<text x="16" y="222" class="fx-t-b">萨姆，扫描时</text>
<rect x="16" y="232" width="200" height="40" rx="8" class="fx-hl"/><text x="116" y="257" text-anchor="middle" class="fx-t">S = k_view·R（同一个 S）</text>
<line x1="216" y1="252" x2="496" y2="252" class="fx-line-ok" marker-end="url(#ethereum-privacy-ah2)"/><text x="356" y="244" text-anchor="middle" class="fx-t-ok">标签吻合 → 私钥 = k_spend + s_h</text>
<rect x="500" y="232" width="166" height="40" rx="8" class="fx-ok"/><text x="583" y="257" text-anchor="middle" class="fx-t">从 0x8e01… 花钱</text>
<line x1="190" y1="184" x2="190" y2="229" class="fx-line-muted fx-dash" marker-end="url(#ethereum-privacy-ah2)"/><text x="198" y="210" class="fx-t-sm">R 和标签，经由 Announcement 事件</text>
</svg>
<figcaption>图 2 · 隐身地址的推导。雷米把一把新的临时密钥和萨姆的查看公钥结合，得到一个秘密点 \(S\)，萨姆能从 \(R\) 重新算出它。一次性地址取决于 \(S\)，所以每笔付款都是新地址；查看标签让萨姆只做一次哈希，就能跳过每 256 条陌生人公告中的 255 条。</figcaption>
</figure>

**公告。** 付款人通过调用一个单例公告合约的 `announce(uint256 schemeId, address stealthAddress, bytes ephemeralPubKey, bytes metadata)`（函数选择器 `0x4d1f9583`），告诉全世界“有一笔给*某人*的钱”。它触发的事件是：

```solidity
// fragment (topic0 = 0x5f0eab80…f0f4e7)
event Announcement(
    uint256 indexed schemeId,        // 1 = secp256k1 with view tags
    address indexed stealthAddress,
    address indexed caller,
    bytes ephemeralPubKey,           // R, 33 bytes
    bytes metadata                   // first byte = view tag
);
```

收款人扫描每一条公告：每条做一次椭圆曲线乘法 \(k_{\text{view}} R\) 和一次哈希。如果哈希的第一个字节和查看标签不同——陌生人的公告每 256 条里有 255 条如此——就到此为止。只有吻合的才做完整推导，所以面对 \(N\) 条公告，完整推导的期望次数约为 \(N/256\)，再加上真正属于你的那几笔。

> [!EXAMPLE] 萨姆的隐身付款，实算
> 萨姆的密钥是 `demoKey("crypto-path:sam-spend")` 和 `demoKey("crypto-path:sam-view")`；元地址以 `st:eth:0x03932968…` 开头（66 字节的公钥）。雷米的临时密钥 `demoKey("crypto-path:remi-ephemeral-1")` 给出 \(R =\) `0x027d25…7761e8` 和 \(s_h =\) `0x428c96ee…c2a95feb`，所以查看标签是 `0x42`，隐身地址是 `0x8e01fbB1b5D5ca156aF064D40616aD26de7C1401`。萨姆扫描后恢复出 \(p_{\text{stealth}} =\) `0x437406…b9643f`，它对应的地址正好吻合。换一个新 \(r\) 的第二笔付款落在 `0x62f2…F05b`——两者之间毫无关联。

**隐身地址藏不住什么。** 付款人是公开的（`caller` 字段甚至直接写着雷米），金额也是公开的。补 Gas 是最典型的泄露（见上面的 THINK）。用户还会因为归集资金而自我暴露：2023 年的一项研究认出了以太坊上 48.5% 的 Umbra 隐身付款的收款人，在 L2 上是 25.8%–65.7%。采用在增长，但规模不大：基于这一方案的钱包 Fluidkey 自称有 28,000 多名用户、9 亿美元以上的交易量（公司数据，2026 年 9 月）。课后的主演示用真实密钥把七个步骤走一遍。

### ④ 隐私二层网络：Aztec 及其他

混币器或隐身地址只藏一跳。隐私 **Rollup** 想藏住整个应用。**Aztec** 是最知名的尝试：一个 ZK Rollup（见 [[zk-rollups]]），它的状态由 Zcash 式的票据和废止符组成；用户*在自己的设备上*执行私密函数，在客户端生成执行证明，只把证明和新承诺发给网络；公开函数则像在任何 Rollup 里一样由网络执行。

它的历史说明了这件事有多难：

- **Aztec Connect** 是更早的通往 DeFi 的隐私桥，2023 年 3 月 21 日停止接受存款。
- **Ignition Chain**（去中心化排序）于 2025 年 11 月 19 日在主网上线；2025 年 12 月的 AZTEC 代币发售据报道从 16,741 名参与者那里募得 19,476 ETH。
- **Alpha 网络**（2026 年 3 月 31 日）是“一个功能完整、隐私优先的网络”，团队同时称它是“一个存在已知漏洞的早期版本”。Alpha V5（2026 年 7 月 21 日）把客户端证明时间减半，约 2.5 秒。

> [!WARN] Aztec Alpha V5 的可靠性漏洞（2026 年 8 月）
> 7 月 27 日发现、8 月 7 日披露：攻击者可以“构造出一个能通过验证的证明，而它对应的交易本该被网络拒绝”。团队“无法确定是否有人利用了这个缺陷”，要求用户把 V5 里的资金视为“已暴露”，并计划在 2026 年晚些时候的 V6 中修复。和 Zcash 的 Orchard 漏洞一样，它说明了为什么对年轻的证明系统要保持谨慎：在隐私系统里，一个坏掉的证明能把它造成的损害一并藏起来。

别的设计做了不同的取舍：**INTMAX**，一个把大部分数据留在用户手里的 Plasma 式 L2（据其支持方称，2025 年 6 月宣布了“主网”）；**ZKsync Prividium**，面向机构的许可制隐私链（其许可引擎于 2026 年 9 月开源）；以及 **ERC-7984**，OpenZeppelin 和 Zama 提出的机密同质化代币标准草案，余额是被加密的，而不是藏在票据里——这正是 [[confidential-compute]] 的主题。

### ⑤ 路线图与现状（2026 年 9 月）

2025 年 4 月，Vitalik 发表了《一份极简的 L1 隐私路线图》：把隐私池做进普通钱包；默认**每个应用一个地址**（这样你的 DeFi、游戏和捐款就不共用一个地址）；用 FOCIL 让针对隐私交易的审查更难；从 RPC 节点私密地读取数据（先用 TEE，后用私密信息检索）；以及网络层的混合网络。以太坊基金会在 2025 年 9 月把研究团队更名为**以太坊隐私守护者**（Privacy Stewards of Ethereum），并在 2025 年 10 月宣布组建 47 人的隐私团队和隐私钱包工具包 **Kohaku**。Kohaku 的代码仓库打包了隐私池和 Tornado 的库、Railgun（维护中）、Helios 轻客户端接口和一个抗量子的 ERC-4337 账户——并标注着“UNAUDITED CODE”（代码未经审计）。

| 工具 | 藏住 | 现状（截至 2026 年 9 月） |
|---|---|---|
| Tornado Cash | 存款 → 取款的关联 | 运行中；存款约 7.88 亿美元；2025 年 3 月被 OFAC 移出名单 |
| 隐私池（0xbow） | 同上，外加关联集 | 2025 年 3 月 31 日起运行；约 930 万美元 |
| Railgun | 余额与转账，外加清白证明 | 在四条链上运行；约 9,800 万美元 |
| ERC-5564 / ERC-6538 | 收款人 | 已定稿的标准；钱包支持在增加 |
| Aztec | L2 上的私密执行 | Alpha 网络；V5 可靠性漏洞未修复，计划在 V6 修复 |
| ERC-7984 | 代币金额（加密） | 草案 |

（存款数据：DefiLlama，2026 年 9 月 27 日。）

**要记住的规律：**每种工具都只藏一样东西，并留下边缘——存款、补 Gas、时间、付款人——用户还得自己处理。今天以太坊上的隐私是你*拼装*出来的，而基金会的路线图，就是要把这份拼装工作从用户手里交给钱包。

## @analogy
想象一家繁忙的城市邮局。**混币器**是它那一整面一模一样的储物柜：几百个人各往一个格子里投一个密封的 1 ETH 信封，留下一张取件码。之后，任何拿着有效取件码的人都能从另一个窗口取走一个信封——或者派个跑腿的替自己取——而核对取件码、查它是否用过的店员，从不知道信封出自哪个格子。**隐私池**在墙上多贴了一张告示：“这份名单里格子的取件码都没问题”；你可以证明自己的取件码在名单上，却不说出是哪个格子。

**隐身地址**是另一项服务。萨姆在邮局登记了一份公开的“锁的配方”。寄件人按配方让邮局新造一个只有萨姆的钥匙能打开的信箱，把信放进去，再在公告板上钉一张带彩色边角的传单：“新信箱已造好，临时码 R”。萨姆每天路过公告板，扫一眼边角，只在自己颜色的传单前停下。

类比失灵的地方：在真实的邮局，没人会记下是谁抱着信封走进来的——在以太坊上，每一笔存款的发送方都是公开的，钉传单的人叫什么名字也一样。另外，真实的信箱不需要燃料；隐身地址要转走任何东西都需要 Gas，而从你已知的地址给它付 Gas，就像把自家钥匙粘在新信箱上。

## @misconceptions
- **“隐身地址能藏住付款人和金额。”** —— 它只藏住与收款人的关联。付款人的地址和金额都是公开的，公告里甚至记着调用者。
- **“Tornado Cash 仍然处于制裁之下。”** —— 在第五巡回法院作出 *Van Loon* 裁决之后，财政部于 2025 年 3 月 21 日把它移出了名单。对一名开发者的刑事案件是另一回事（见 [[privacy-law]]）。
- **“从混币器取到新地址，我就匿名了。”** —— 前提是时间、池子大小、补 Gas 的来源和你之后的行为都没把你重新连起来。在一个小池子里、刚存完就取，你只藏在寥寥几人中间。
- **“隐私池意味着政府要批准每一笔取款。”** —— 关联集提供方公布集合；用户自己选择证明属于哪个集合；没被批准的人仍可以带着资金公开 ragequit。
- **“Aztec 是一条已上线、审计完备的隐私链。”** —— 截至 2026 年 9 月，它运行的是团队自己承认存在已知漏洞的 Alpha 网络，V5 的可靠性漏洞尚未修复。
- **“以太坊路线图会在协议层让每笔交易都变得隐私。”** —— 2025 年的路线图说的是钱包（隐私池、每个应用一个地址）、抗审查和私密读取；并没有排期把屏蔽池做进协议。

## @takeaways
- 混币器藏住存款 → 取款的关联：\(\text{commitment} = H(\text{nullifier} \,\|\, \text{secret})\) 存进默克尔树，取款时证明成员资格，只公开 \(H(\text{nullifier})\)。
- 固定面额和中继挫败了金额匹配和补 Gas 带来的关联；匿名集是取款那一刻树里的存款。
- 隐私池和 Railgun 加上了选择性披露——关联集、清白证明——让老实用户能把自己和赃款分开。
- 隐身地址（ERC-5564、ERC-6538，已定稿）藏住收款人：\(P_{\text{stealth}} = K_{\text{spend}} + H(r K_{\text{view}})\,G\)；查看标签让扫描很便宜；付款人、金额和补 Gas 仍会泄露。
- Aztec 这样的隐私 L2 能藏住整个应用，但还很年轻——处于 Alpha 阶段，2026 年出过可靠性漏洞；以太坊上的隐私仍要靠零件拼装。

## @quiz
1. 在 Tornado 式的混币器里，一笔取款会在链上公开什么？
   - [ ] 被取出的那笔存款的编号（加密后）
   - [ ] 存款人的地址，以便中继退款
   - [x] 一个近期的树根、废止符哈希、收款地址和中继手续费，外加一个证明
   - [ ] secret 和 nullifier，好让合约重新算出承诺
   > 证明表明知道*某一片*叶子的 secret 和 nullifier，却不说是哪一片。公开 secret 或编号，就会把取款连回它的存款。
2. 为什么收款地址和中继手续费要作为 Tornado 取款证明的公开输入？
   - [ ] 为了让证明更小
   - [x] 这样看到证明的中继或抢跑者就没法换成自己的地址或更高的手续费
   - [ ] 因为默克尔树里存着收款人
   - [ ] 为了让合约检查收款人是否受制裁
   > 把它们绑进证明，任何改动都会让验证失败。否则，替你转发交易的人就能把钱改道。
3. 雷米付钱到萨姆的隐身地址。一个只拿着萨姆的查看密钥 \(k_{\text{view}}\) 和 \(K_{\text{spend}}\) 的扫描服务能做到下面哪件事？
   - [ ] 花掉这 0.005 ETH
   - [ ] 算出隐身地址的私钥
   - [ ] 什么也做不了，因为它没有 \(k_{\text{spend}}\)
   - [x] 通过重新计算 \(S = k_{\text{view}} R\) 和隐身地址，发现这笔钱是萨姆的
   > 发现只需要 \(S\) 和 \(K_{\text{spend}}\)；花钱需要 \(p_{\text{stealth}} = k_{\text{spend}} + s_h\)，也就是需要花费密钥。正因为这样拆开，查看权限才能委托出去。
4. 这个月有 25,600 条隐身公告。多亏一个字节的查看标签，萨姆的钱包大约要做多少次完整的地址推导？
   - [ ] 25,600 次
   - [ ] 12,800 次
   - [x] 约 100 次，再加上萨姆自己的付款
   - [ ] 正好 1 次
   > 每条公告都要做一次乘法 \(k_{\text{view}} R\) 和一次哈希，但陌生人里只有约 1/256 的标签会撞上：\(25{,}600 / 256 = 100\) 个误报会进入完整推导。
5. 在隐私池里，关联集提供方（ASP）做什么？
   - [ ] 保管用户的资金，决定谁能取款
   - [ ] 为执法机关解密取款
   - [ ] 运营代付 Gas 的中继
   - [x] 公布一组经过批准的存款，用户可以证明自己属于其中，却不透露是哪一笔
   > ASP 从不保管资金，也看不到一笔取款来自哪笔存款。不在任何批准集合里的用户，可以公开 ragequit。
6. 截至 2026 年 9 月，下面关于 Aztec 的哪句话准确？
   - [ ] 它是以太坊 L1 上的一个混币合约
   - [x] 它的 Alpha 网络功能完整，但存在已知漏洞，其中包括 2026 年 8 月披露的 V5 可靠性漏洞
   - [ ] Aztec Connect 在 2023 年关闭后，它就停止了运营
   - [ ] 它已经过全面审计，推荐用来存放大额资金
   > Aztec Connect 在 2023 年关闭，但团队随后推出了 Ignition Chain（2025 年）和 Alpha 网络（2026 年 3 月）。V5 的漏洞让无效交易也能通过验证，修复计划放在 V6。

## @further
- [tornado-core（GitHub）](https://github.com/tornadocash/tornado-core) —— 本课所讲混币器背后的合约和 `withdraw.circom` 电路。
- [ERC-5564：隐身地址](https://eips.ethereum.org/EIPS/eip-5564) —— 方案本身、公告事件和查看标签。
- [ERC-6538：隐身元地址注册表](https://eips.ethereum.org/EIPS/eip-6538) —— 收款人在哪里公布自己的元地址。
- [Vitalik：隐身地址不完全指南（2023）](https://vitalik.eth.limo/general/2023/01/20/stealth.html) —— 直觉、Gas 问题和抗量子变体。
- [隐私池文档](https://docs.privacypools.com/) —— 关联集、ASP 和 ragequit。
- [Railgun：私密清白证明](https://docs.railgun.org/wiki/assurance/private-proofs-of-innocence) —— 怎样在不暴露用户身份的前提下筛查存款。
- [Aztec：发布 Alpha 网络](https://aztec.network/blog/announcing-the-alpha-network) —— 这条隐私 L2 的现状，以及它自己列出的注意事项。

## @next
这一课的每件工具都藏住了*谁*或*多少钱*，可总有某处的程序是在真实数值上计算的。如果许多方需要一起在秘密上计算呢——比如为 Harbor 的第一艘传奇船办一场密封出价拍卖、一本加密的订单簿、一次私密投票？[[confidential-compute]] 带你认识 FHE、MPC 和 TEE。
