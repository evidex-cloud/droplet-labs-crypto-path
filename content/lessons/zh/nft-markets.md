---
id: nft-markets
prereqs: build-nft, signatures, dapp-frontend
demo: nft-markets
---

# NFT 市场、版税与泡沫

## @hook
萨姆以 0.005 ETH 挂出 1 号船，一分钱 Gas 都没付：只签了一个名。买家付钱，链核对签名，ETH 分成三份。DAO 那 5% 在不在这三份里，由这个签名决定，而不是由船的合约决定。这就是一句话讲完的版税战争——而它争夺的那个市场，已经从约 170 亿美元缩到了约 20 亿美元。

## @bridge
[[build-nft]] 铸出了 5,000 艘船，它们的合约通过 ERC-2981 *报告* 5% 的版税。[[signatures]] 和 [[dapp-frontend]] 讲了钱包怎样签合约能核对的类型化数据。这一课把两者拼成人们真正在用的东西：交易市场。它落在第 ④ 个观念：激励——手续费、版税、奖励计划和刷量交易，全都取决于谁为什么事拿钱；同时依靠第 ③ 个观念：所有权——挂单是你的钥匙签下的一个承诺，授权是你留着没关的一扇门。

## @intuition
给船搭一个市场，有两种办法。最直接的是把每张挂单都放上链：萨姆发一笔交易“1 号船，0.005 ETH”，付一次 Gas；改价或撤单，再付一次。早期的 NFT 市场就是这样，又贵又慢。

最后胜出的是**链下签单、链上结算**。萨姆签一条消息，大意是：“谁在某日之前，把这些钱付给这些收款人，谁就可以拿走我的 1 号船。”签名不花钱。市场的服务器存下这条消息、展示给买家。玩家 #417 点“购买”时，#417 的交易把萨姆签好的消息连同货款一起交给市场合约；合约核对签名、转移船只、付给清单上的每个人——全部在一笔交易里完成，要么全成，要么全不成。

<figure>
<svg viewBox="0 0 680 320" role="img" aria-label="签好的挂单存在链下，在一笔链上交易里成交">
<defs><marker id="nft-markets-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="36" rx="8" class="fx-hl"/><text x="80" y="33" text-anchor="middle" class="fx-t-b">萨姆</text>
<rect x="190" y="10" width="130" height="36" rx="8" class="fx-box2"/><text x="255" y="33" text-anchor="middle" class="fx-t-b">市场服务器</text>
<rect x="370" y="10" width="120" height="36" rx="8" class="fx-blue"/><text x="430" y="33" text-anchor="middle" class="fx-t-b">玩家 #417</text>
<rect x="540" y="10" width="130" height="36" rx="8" class="fx-btc"/><text x="605" y="33" text-anchor="middle" class="fx-t-b">市场合约</text>
<line x1="80" y1="46" x2="80" y2="310" class="fx-line-muted fx-dash"/><line x1="255" y1="46" x2="255" y2="310" class="fx-line-muted fx-dash"/><line x1="430" y1="46" x2="430" y2="310" class="fx-line-muted fx-dash"/><line x1="605" y1="46" x2="605" y2="310" class="fx-line-muted fx-dash"/>
<line x1="80" y1="72" x2="602" y2="72" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="340" y="66" text-anchor="middle" class="fx-t-sm">① setApprovalForAll(市场)——一笔交易，只做一次</text>
<path d="M80,92 h36 v16 h-33" fill="none" class="fx-line-hl" marker-end="url(#nft-markets-ah)"/><text x="124" y="104" class="fx-t-hl">② 签订单（EIP-712，不花 Gas）</text>
<line x1="80" y1="130" x2="252" y2="130" class="fx-line-hl" marker-end="url(#nft-markets-ah)"/><text x="166" y="124" text-anchor="middle" class="fx-t-sm">订单 + 签名</text>
<line x1="255" y1="160" x2="427" y2="160" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="340" y="154" text-anchor="middle" class="fx-t-sm">③ 展示给买家</text>
<line x1="430" y1="190" x2="602" y2="190" class="fx-line-blue" marker-end="url(#nft-markets-ah)"/><text x="516" y="184" text-anchor="middle" class="fx-t-blue">④ fill(order, sig) + 0.005 ETH</text>
<path d="M605,206 h36 v16 h-33" fill="none" class="fx-line" marker-end="url(#nft-markets-ah)"/><text x="596" y="216" text-anchor="end" class="fx-t-sm">⑤ 签名者是萨姆？未成交？</text><text x="596" y="231" text-anchor="end" class="fx-t-sm">counter？在有效期内？</text>
<line x1="602" y1="256" x2="433" y2="256" class="fx-line-ok" marker-end="url(#nft-markets-ah)"/><text x="516" y="250" text-anchor="middle" class="fx-t-ok">⑥ 1 号船 → #417</text>
<line x1="602" y1="290" x2="83" y2="290" class="fx-line-ok" marker-end="url(#nft-markets-ah)"/><text x="340" y="284" text-anchor="middle" class="fx-t-ok">⑦ 0.0047 → 萨姆 · 0.00005 → 市场 · 0.00025 → DAO</text>
</svg>
<figcaption>图 1 · 一笔成交。只有 ① 和 ④ 是交易；挂单本身免费。服务器可以把萨姆的订单藏起来，却改不了它：价格和每个收款人都在签过名的摘要里。⑤–⑦ 发生在同一笔交易里，所以船绝不会在钱没到的情况下挪动。</figcaption>
</figure>

> [!REMI] Harbor 自己的市场
> 雷米在各大市场之外还开了一个游戏内市场。它收 1% 的手续费（示意）给工作室，挂单页面会预先填好一行给 DAO 金库的 5% 版税——正是 `royaltyInfo` 报告的比例。萨姆把 1 号船 *Quiet Plover* 挂在 0.005 ETH；玩家 #417 买下了它。这一课末尾的演示，会用萨姆的教学密钥签下这张一模一样的订单。

> [!THINK] 萨姆的挂单只是市场服务器上的一条签名消息。有什么能阻止服务器把萨姆的船以 0.0001 ETH 卖给自己的朋友？
> 先猜，再点开答案。
> ---
> 签名。价格和每个收款人都在萨姆签过的摘要里；改掉任何一项，签名就会恢复出另一个地址，合约拒绝成交。服务器真正的权力是*审查*：它可以把萨姆的挂单藏起来，或者晚点再展示。它改写不了挂单。

这一课拆成六块：

- ① 签名订单，链上结算
- ② 手续费和版税：谁拿多少
- ③ 版税战争
- ④ 流动性：地板价、出价与价差
- ⑤ 刷量交易与奖励计划
- ⑥ 繁荣、崩塌与现状（2026 年 9 月）

## @mechanics

### ① 签名订单，链上结算

OpenSea 的 **Seaport** 协议（2022 年 5 月 20 日发布）定义了以太坊上大部分 NFT 交易所用的订单。它的字段读起来就像一份买卖合同：**提供方**（offerer）；**要约**（offer，提供方给出的东西：这里是一个 ERC-721 代币）；**对价**（consideration，必须付出的东西，是一个列表，每一项都有自己的**收款人**）；开始和结束时间；一个让内容相同的订单也各不相同的 **salt**；一个提供方可以调高、从而一次撤销全部未成交订单的 **counter**（计数器）；另外还有可以加做检查的 **zone**，以及托管代币授权的 **conduit**。资产种类用编号表示：0 是链的原生币，2 是 ERC-721，3 是 ERC-1155。

演示用的是一个形状相同的简化订单（不是 Seaport 的原始类型字符串），和 [[token-features]] 里一样按 EIP-712 签名：

```text
Order(address offerer,OfferItem[] offer,
  ConsiderationItem[] consideration,uint256 startTime,
  uint256 endTime,uint256 salt,uint256 counter)
ConsiderationItem(uint8 itemType,address token,
  uint256 identifier,uint256 amount,address recipient)
OfferItem(uint8 itemType,address token,uint256 identifier,
  uint256 amount)
```

钱包把整张订单——包括结构体数组——哈希成一个 32 字节的摘要：

$$
\text{摘要} = \text{keccak256}\big(\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \,\|\, \text{hashStruct}(\text{订单})\big)
$$

其中**域分隔符**（domain separator）哈希的是市场的名称、版本、链 ID（8453，Base）和合约地址，所以给某条链上某个市场的签名，在别处毫无用处；**hashStruct** 把上面的类型字符串和每个字段一起哈希，数组则逐个元素哈希。

> [!EXAMPLE] 萨姆的挂单，逐字节
> 要约：资产类型 2，Base 上的 Harbor Boats 合约（演示里是雷米第 2 个 nonce 部署出的 `0x8a10…1E6C`，示意），编号 1，数量 1。对价：0.0047 ETH 给萨姆，0.00005 ETH 给工作室，0.00025 ETH 给 DAO。从时间 1,790,000,000 起有效 30 天；counter 为 0。摘要是 `0xc3eca6c4…84341e2d`；萨姆的签名以 `0x56eb70ed…`（r）开头，接着是 s，再是 v = 27——共 65 字节，用萨姆的教学密钥（公开可见，切勿存入资金）算出，并用 ethers v6 交叉核对过。把 0.0047 改成任何别的数，这同样的 65 个字节就会恢复出另一个地址。

在链上，一次成交按顺序做五件事：从摘要恢复出签名者，与 `offerer` 比对；检查订单没有成交或撤销过、counter 与提供方当前的 counter 一致；检查有效期；转移代币；付清每一行对价。一个简化版：

```solidity
// fragment: the heart of a fill (simplified, Seaport-style)
function fill(Order calldata o, bytes calldata sig)
    external payable
{
    bytes32 digest = _hashTypedDataV4(_hashOrder(o));
    if (ECDSA.recover(digest, sig) != o.offerer)
        revert BadSignature();
    if (filled[digest]) revert AlreadyFilled();
    if (o.counter != counter[o.offerer]) revert Cancelled();
    if (block.timestamp < o.startTime || block.timestamp > o.endTime)
        revert Expired();
    if (msg.value != _total(o.consideration)) revert WrongPayment();
    filled[digest] = true; // effects before any external call
    IERC721(o.offer[0].token).transferFrom(
        o.offerer, msg.sender, o.offer[0].identifier);
    for (uint256 i; i < o.consideration.length; ++i) {
        (bool ok, ) = o.consideration[i].recipient.call{
            value: o.consideration[i].amount}("");
        if (!ok) revert PaymentFailed();
    }
}
```

合约之所以能对萨姆的船调用 `transferFrom`，只因为萨姆曾经发过一次 `setApprovalForAll(market, true)`（[[nft-standards]]）。这一次授权，就是免费挂单的代价：从此以后，**萨姆的任何一个有效签名，都足以让这个市场转走萨姆的任何一艘船**。

> [!WARN] 一次把你的船白送出去的“登录”
> NFT 盗币者很少去黑合约。他们弹出一个看起来像普通登录的签名框，其实那是一张订单：要约是你全部的船，对价是 0 ETH（或者一行付给马洛里的钱）。因为你早就授权过市场，马洛里可以立刻成交。签类型化数据之前，读一读要约和对价清单；只给你看一串十六进制摘要的钱包，是在让你盲签（[[staying-safe]]）。

撤单要花 Gas：`cancel(order)` 让一张订单作废；调高 counter 则让所有用旧 counter 签的订单一起作废。把船转走，实际上也会让挂单失效，因为成交时里面那次转账会失败。

### ② 手续费和版税：谁拿多少

每笔成交都把价格 \(p\) 分给卖家、市场，以及——如果订单里写了——创作者：

$$
s = p\,(1 - f_m - r\,\chi)
$$

其中 \(s\) 是卖家到手的钱，\(f_m\) 是市场的手续费率，\(r\) 是版税率（Harbor Boats 为 0.05），\(\chi\) 在签过名的对价里写了版税行时为 1，没写时为 0。

> [!EXAMPLE] 1 号船卖 0.005 ETH
> 按 Harbor 示意的 1% 手续费、并写上版税行：\(s = 0.005 \times (1 - 0.01 - 0.05) = 0.0047\) ETH（按示意价每 ETH 2,700 美元约合 12.69 美元），0.00005 ETH 给市场，0.00025 ETH 给 DAO。不写版税行，萨姆拿到 0.00495 ETH——多出的 0.00025 ETH 正是从 DAO 那里拿走的。

对 DAO 来说，版税只有汇总起来才算一笔收入：

$$
I = r \cdot c \cdot V
$$

其中 \(I\) 是每期的版税收入，\(V\) 是二级市场成交额，\(c\) 是这些成交里实际付了版税的比例。如果船每月易手 1,000 次、平均 0.005 ETH，\(V = 5\) ETH；每笔都付，\(I = 0.05 \times 1 \times 5 = 0.25\) ETH 一个月；只有 30% 付，就是 0.075 ETH。雷米的计划把版税当作额外收入，从不把它当预算。

### ③ 版税战争

ERC-2981 统一的是*问题*（“这个代币想要多少版税？”），而且明确说支付“必须是自愿的”：代币合约根本看不到成交价，市场可以成交卖家签过的任何订单。整个 2021 年，大市场按惯例支付创作者版税。随着 2022–2023 年争夺交易者的竞争加剧，好几家把版税改成了可选或极低；卖家一旦能选，大多把钱留给了自己。

创作者的回应，是在代币层面强制执行：

- **操作员过滤器**（operator filter）。NFT 合约拒绝通过黑名单上那些不付版税的市场进行授权和转账。OpenSea 曾一度推广一个共享的注册表；它启用和退役的确切日期，这里未经核实。
- **ERC721-C**（Limit Break 的设计，不是 EIP）。每次转账都要问一个**转账验证器**（transfer validator）合约：调用者是否被允许。系列可以只把付版税的交易所列入白名单。

两边都有有力的论据。**支持强制的一方：** 美术和游戏是创作者出钱做的；版税是他们的商业模式；一条最有钱的玩家可以无视的惯例，算不上规则。**反对的一方：** 一个转账要看守门人脸色的 NFT，就没那么“属于你”了——它会弄坏钱包、借贷协议和点对点转账，还把凌驾于每个持有人之上的权力交给了验证器（以及控制验证器的人）。交易也可以伪装：萨姆可以在市场外收钱，再用一次普通转账把船送过去，任何合约都分不清这和送礼有什么区别。

Harbor 的选择：一个朴素的 ERC-721 加 ERC-2981，不限制转账，游戏内市场尊重版税，等 DAO 成立后把这个问题交给它（[[daos]]）。**代码决定什么是可能的；规范和市场决定什么会被支付。**

### ④ 流动性：地板价、出价与价差

市场显示两边。**卖单**是签过名的挂单，最低的那张就是**地板价**（floor price）。**买单**是签过名的购买出价——常常是**系列出价**（collection offer），接受这个系列里的*任何*代币，或者编号落在某个集合里的任何代币。Seaport 用“条件”（criteria）类资产来表达这种集合：一个覆盖可接受编号的默克尔根，成交时附上证明——和 [[build-nft]] 里白名单用的是同一件工具。两个数字描述交易有多容易：

$$
\text{价差} = \frac{P_{\text{ask}} - P_{\text{bid}}}{P_{\text{ask}}}
$$

其中 \(P_{\text{ask}}\) 是地板价，\(P_{\text{bid}}\) 是最高出价。在演示的模拟订单簿里，地板价 0.0042 ETH，最高系列出价 0.0038 ETH：\((0.0042 - 0.0038)/0.0042 = 9.5\%\)。一个必须*马上*卖掉三艘船的人，拿到的是最高的三个出价，\(0.0038 + 0.0036 + 0.0035 = 0.0109\) ETH——而不是 \(3 \times 0.0042 = 0.0126\)。

由此有三条提醒。地板价由唯一一张最便宜的挂单决定，所以一个卖家就能挪动它；按 \(5{,}000 \times\) 地板价给整个系列估值，前提是 5,000 艘都有人买。NFT 是很薄的市场：一艘船可能挂好几天，什么价都卖不掉。还有，“地板价涨了”可以靠买走最便宜的那几张挂单来制造——刷量交易就是从这里开始的。

### ⑤ 刷量交易与奖励计划

**刷量交易**（wash trading）就是自己和自己交易：你控制的两个钱包把同一艘船来回倒手。它制造出成交额和“最近成交价”，价格随你定。为什么要付手续费做这种事？因为有别的东西付得比手续费多：按成交额发放的市场代币奖励、按活跃度计算的空投，或者一个被假成交记录骗到的买家。每刷一单位成交额，刷量者赚到

$$
\pi = \rho - f_m - r\,\chi
$$

其中 \(\rho\) 是每单位成交额的奖励，\(f_m\) 是手续费，\(r\chi\) 是被强制时的版税（在 L2 上，这个规模的 Gas 可以忽略）。奖励相当于成交额的 2%、手续费 0.5%、版税可选时，\(\pi = +1.5\%\)：每刷 1 ETH 赚 0.015 ETH，这个策略可以一直放大，直到奖励池见底。强制 5% 的版税，\(\pi = 2\% - 0.5\% - 5\% = -3.5\%\)。那些按成交额、后来又按挂单和出价活动发放代币奖励的市场（Blur 就是这样壮大起来的），招来的正是这笔账。

识别只能靠启发式规则。常见信号有：同一个代币几天之内回到卖出它的钱包；买家和卖家的资金来自同一个来源；价格远离地板价；整数金额、固定间隔。没有哪一条是铁证——朋友之间确实会回购，大户确实会出高价——所以各家统计工具的数字对不上。Chainalysis 统计 2021 年至少有 442 亿美元流入 NFT 合约，这个数*包含*刷量；过滤掉刷量的统计工具报出的数字要小得多。试试这些规则和这笔账：

::demo[nft-markets-wash]

### ⑥ 繁荣、崩塌与现状（2026 年 9 月）

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="2022 年初到 2026 年 9 月的 NFT 总市值">
<line x1="60" y1="200" x2="620" y2="200" class="fx-axis"/><line x1="60" y1="20" x2="60" y2="200" class="fx-axis"/>
<text x="52" y="204" text-anchor="end" class="fx-t-sm">0</text><text x="52" y="154" text-anchor="end" class="fx-t-sm">50 亿</text><text x="52" y="104" text-anchor="end" class="fx-t-sm">100 亿</text><text x="52" y="54" text-anchor="end" class="fx-t-sm">150 亿</text>
<line x1="60" y1="150" x2="620" y2="150" class="fx-grid"/><line x1="60" y1="100" x2="620" y2="100" class="fx-grid"/><line x1="60" y1="50" x2="620" y2="50" class="fx-grid"/>
<rect x="95" y="30" width="80" height="170" class="fx-fill-orange"/><text x="135" y="24" text-anchor="middle" class="fx-t-b">约 170 亿</text><text x="135" y="220" text-anchor="middle" class="fx-t-sm">2022 年初</text>
<rect x="235" y="140" width="80" height="60" class="fx-fill-muted"/><text x="275" y="134" text-anchor="middle" class="fx-t-b">60 亿</text><text x="275" y="220" text-anchor="middle" class="fx-t-sm">2025 年 7 月</text>
<rect x="375" y="172" width="80" height="28" class="fx-fill-muted"/><text x="415" y="166" text-anchor="middle" class="fx-t-b">28 亿</text><text x="415" y="220" text-anchor="middle" class="fx-t-sm">2026 年 1 月</text>
<rect x="515" y="179.5" width="80" height="20.5" class="fx-fill-red"/><text x="555" y="173" text-anchor="middle" class="fx-t-b">20.5 亿</text><text x="555" y="220" text-anchor="middle" class="fx-t-sm">2026 年 9 月 27 日</text>
<text x="340" y="242" text-anchor="middle" class="fx-t-sm">NFT 总市值，美元（CoinGecko 与媒体报道；只是四个数据点，不是连续序列）</text>
</svg>
<figcaption>图 2 · 用四个数据点看崩塌：到 2026 年 9 月，比 2022 年初的高峰低了约 88%。20.5 亿美元里，CryptoPunks 一家就占约 9.12 亿。</figcaption>
</figure>

2021 年的繁荣，乘的是新进场的资金、名人系列，以及看起来像创作者养老金的版税。无聊猿游艇俱乐部（BAYC）在 2021 年 4 月 30 日发行；2022 年 3 月，持有人获得了 ApeCoin 空投；据报道，它的地板价在那年 5 月接近 128 ETH 的高点。随后，价格、成交额和奖励计划一起退潮，市场也跟着退场。

> [!FACT] NFT 市场（截至 2026 年 9 月）
> - **规模。** 2026 年 9 月 27 日，NFT 总市值约 **20.5 亿美元**（CoinGecko），其中 CryptoPunks 约 9.12 亿（约 45%），BAYC 1.73 亿，Pudgy Penguins 7,900 万。2026 年 8–9 月，每周成交额在 3,750 万到 9,550 万美元之间（CryptoSlam，已剔除刷量）；截至 9 月 26 日的那一周为 5,550 万美元，其中以太坊 3,030 万、Polygon 740 万、比特币 510 万。2025 年第二季度，成交额下降 45% 至 8.67 亿美元，成交笔数却增加了 78%——NFT 更便宜了，数量更多了。
> - **交易场所。** 2026 年 9 月截至当时，OpenSea 占以太坊市场成交额的约 78%（约 3,970 万美元，Blur 为 1,100 万），扭转了 2023 年 12 月 Blur 约 76% 的份额。OpenSea 的 SEC 调查（2024 年 8 月收到 Wells 通知）已于 2025 年 2 月结案；它在 2025 年 2 月宣布的 SEA 代币于 2026 年 3 月推迟，截至 2026 年 9 月仍未发行；2025 年 10 月，它 26 亿美元的成交额里有九成以上是同质化代币交易；2026 年 8 月 31 日它加入了 Solana NFT。Magic Eden 在 2026 年 3 月底放弃了比特币和以太坊，专注于 Solana。
> - **关停。** X2Y2（2025 年 4 月 30 日）、Kraken 的 NFT 市场（2025 年 2 月）、佳士得的数字艺术部门（2025 年 9 月）、DappRadar（2025 年 11 月 17 日）、Nifty Gateway（2026 年 2 月 23 日）；币安结束了交易所的 NFT 业务（提取截止到 2026 年 7 月 3 日）。
> - **法律。** SEC 2026 年 3 月的解释性文件把数字收藏品列为五类加密资产之一，并称大多数加密资产本身不是证券；带着“发行方努力会让你赚钱”的承诺出售 NFT，仍然可能构成投资合同（[[securities-law]]）。不构成法律意见。

老实地总结：把 NFT 当投机收藏品来炒，是一场泡沫，其中大部分已经消失。留下来的更小、也更稳——几个蓝筹系列、便宜的大众物品，以及被其他软件当作记录来依赖的 NFT，也就是下一课的内容。

## @analogy
一张签过名的挂单，就像钉在公告栏上的一张经过公证的出售单。萨姆写道：“1 号船归那个在月底前带来这些钱的人：给我 0.0047 ETH，给港务办公室 0.00005 ETH，给造船行会 0.00025 ETH。”然后签名。任何人都可以拿着这张单子和钱去找港口登记员。登记员比对萨姆的签名，确认这张单子没用过、没撤回，把钱分别数进单子上写的三个钱袋，再改写登记册那一页——都在同一张桌子上，一次办完。

行会那一份之所以被付，只因为萨姆写了那一行。登记员照单付款；它没有任何关于行会的规定。这就是版税战争：有些行会请愿，要登记员拒收没写他们那一行的单子（ERC721-C）；批评者回应说，一个要审查每次交接的登记员，经营的是特许行业，而不是自由市场。

这个类比在几处失效，而且很有用。公证人会核对身份；合约只核对签名是不是来自萨姆的钥匙，所以一个骗萨姆签下零元单子的钓鱼页面，拥有萨姆的全部权限。纸质单子没法完美复制、反复使用；签名订单在任何有效的地方都可以被重放，所以订单才要带上 counter、状态记录，以及只认一条链上一个市场的域。还有，公告栏上不会有假成交——区块链上却会有：同一个人名下的两个钱包可以整周倒卖同一艘船，而每一笔交易都千真万确。

## @misconceptions
- **“挂单 NFT 要花 Gas。”** —— 挂单只是一个签名。给市场的一次性授权要 Gas，撤单和购买也要。
- **“挂单期间，市场替我保管 NFT。”** —— 它一直在你的钱包里。市场拿着的是一个授权——所以一个恶意签名就能把它转走。
- **“ERC-2981 强制买家支付版税。”** —— 它只报告一个比例。只有签过名的订单里写了，版税才会被支付；强制执行需要 ERC721-C 这类转账限制，而它们有自己的代价。
- **“地板价就是这个系列的价值。”** —— 地板价只是薄市场里最便宜的那一张挂单。一次卖很多艘，碰到的是出价，不是地板价。
- **“成交额高就说明需求真实。”** —— 成交额可以靠自己和自己交易制造出来，尤其是奖励计划按成交额付钱的时候。
- **“NFT 在 2022 年就死了。”** —— 市值确实跌了约 88%，但每周仍有数千万美元的成交；作为记录的 NFT（域名、头寸、身份）还在增长。

## @takeaways
- 交易市场用的是链下签名、链上结算的订单：挂单免费；成交时核对签名者、状态、counter 和时间，然后原子地转移代币、付清每一行对价。
- 卖家到手 \(p(1 - f_m - r\chi)\)；只有签过名的订单里写了版税，版税才会被支付。
- ERC-2981 只报告版税；强制执行（操作员过滤器、ERC721-C）会限制转账，用所有权的完整性去换创作者收入。
- 地板价、最高出价和价差描述流动性；NFT 市场很薄，地板价很容易被挪动。
- 只要每单位成交额的奖励超过手续费和版税，刷量就有利可图：\(\pi = \rho - f_m - r\chi\)。
- NFT 市值从约 170 亿美元（2022 年初）跌到约 20.5 亿美元（2026 年 9 月）；许多场所关停，留下来的更小，也更看重实际用途。

## @quiz
1. 马洛里截获了萨姆 0.005 ETH 的签名挂单，把价格改成 0.0001 ETH 后提交。会发生什么？
   - [ ] 以 0.0001 ETH 成交，因为签名是萨姆的
   - [x] 成交回滚：改过的订单哈希出另一个摘要，签名恢复出的是另一个地址
   - [ ] 合约请萨姆确认新价格
   - [ ] 以原价 0.005 ETH 成交
   > 价格是签名摘要的一部分。订单不同，摘要就不同；拿萨姆的签名去恢复，得到一个毫不相干的地址，过不了 `offerer` 检查。
2. 萨姆以 0.005 ETH 挂出 1 号船，手续费 1%，写了 5% 的版税行。萨姆到手多少？
   - [ ] 0.005 ETH
   - [ ] 0.00495 ETH
   - [x] 0.0047 ETH
   - [ ] 0.00475 ETH
   > \(0.005 \times (1 - 0.01 - 0.05) = 0.0047\)。不写版税行，萨姆拿 0.00495；0.00475 是只扣了版税的结果。
3. 为什么说 ERC-2981 的版税是自愿的？
   - [x] 代币合约只报告一个比例；付不付，取决于卖家签的订单和成交它的市场
   - [ ] 因为 EIP-2981 从未定稿
   - [ ] 因为版税用另一种代币支付
   - [ ] 因为只有第一次出售才付版税
   > ERC-2981 已经定稿，但它统一的是信息，不是支付。NFT 合约根本看不到价格；市场合约照卖家签过的对价付款。
4. Harbor Boats 最便宜的挂单是 0.0042 ETH，最高的系列出价是 0.0038 ETH。价差是多少？
   - [ ] 0.4%
   - [x] 约 9.5%
   - [ ] 约 10.5%
   - [ ] 38%
   > \((0.0042 - 0.0038)/0.0042 = 0.0952\)。用出价做分母会得到 10.5%；这里的惯例是用卖价做分母。
5. 一个市场按成交额的 2% 发奖励，收 0.5% 手续费，版税可选。刷量者每刷 1 ETH 赚多少？
   - [ ] 什么也赚不到：手续费总是高于奖励
   - [ ] 成交额的 2%
   - [x] 约为成交额的 1.5%
   - [ ] 成交额的 −3.5%
   > \(\pi = \rho - f_m - r\chi = 2\% - 0.5\% - 0 = 1.5\%\)。如果强制 5% 版税，就是 −3.5%——这也是强制版税能抑制刷量的原因。
6. 萨姆曾经用 `setApprovalForAll` 授权过一个市场。随之而来的主要风险是什么？
   - [ ] 市场可以不经萨姆签名就挂出萨姆的船
   - [x] 萨姆被骗签下的任何一个有效订单签名，都能让这个市场转走萨姆的船
   - [ ] 萨姆的船再也不能转到别处
   - [ ] 授权每月过期，需要续期
   > 这个授权让每一个签名都可能变成一次转账。盗币者利用的正是这一点：弹出看似登录、实为零元订单的签名框。市场仍然需要萨姆的签名，萨姆也仍然可以随意转到别处。

## @further
- [Seaport 协议（OpenSea，GitHub）](https://github.com/ProjectOpenSea/seaport) —— 以太坊上大部分 NFT 交易背后的订单结构、条件类资产和 conduit。
- [EIP-712：类型化结构数据的哈希与签名](https://eips.ethereum.org/EIPS/eip-712) —— 订单、域和结构体数组怎样被哈希和签名。
- [ERC-2981：NFT 版税标准](https://eips.ethereum.org/EIPS/eip-2981) —— 版税报告和那条“自愿”条款。
- [CoinGecko NFT 市场数据](https://www.coingecko.com/en/nft) —— 按系列的市值，2026 年数字的来源。
- [SEC 关于加密资产的解释性文件（2026 年 3 月）](https://www.sec.gov/newsroom/press-releases/2026-30-sec-clarifies-application-federal-securities-laws-crypto-assets) —— 五个类别，包括数字收藏品。
- [对敲交易（维基百科）](https://en.wikipedia.org/wiki/Wash_trade) —— 传统市场里的这种做法，以及监管者为什么禁止它。

## @next
艺术和投机是 NFT 最早、也最喧闹的用途。在它下面，同样的标准悄悄变成了那些*有用*的东西的记录：游戏道具、门票、`remi.harbor.eth` 这样的名字、谁也买不走的徽章，甚至由一个代币拥有的账户。哪些在 2026 年站住了，哪些关门了？[[nft-beyond-art]]。
