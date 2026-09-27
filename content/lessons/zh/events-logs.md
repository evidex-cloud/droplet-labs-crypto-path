---
id: events-logs
prereqs: evm, storage-layout, abi-calldata
demo: events-logs
---

# 事件与日志：链怎样告诉世界发生了什么

## @hook
萨姆在 Base 上付给雷米 25 USDC，片刻之后雷米的钱包就显示“+25 USDC”，它从头到尾没去读 USDC 合约的存储。它读的是一条日志：USDC 合约运行时写下的三个 32 字节主题和一个数据字。日志是链的“发件箱”——写起来便宜，外界搜起来方便，可任何合约都看不见它，连写它的那个合约也不例外。

## @bridge
在 [[abi-calldata]] 里，我们跟着一次调用**走进**合约：4 字节的函数选择器，加上 ABI 编码的参数。这一课跟着消息**走出来**。合约运行时可以发出事件（event），EVM 把它们记成日志（log），放进交易的收据里——不在 [[storage-layout]] 画过的那张存储地图里。这一课落在第 ① 个观念：状态——日志是状态转换的副产品，而不是状态本身；同时依靠第 ② 个观念：验证——每张收据都被区块头承诺，所以一条日志可以被证明。

## @intuition
把 USDC 合约想成一个金库，旁边拴着一台打印机。金库就是存储：每个账户一个数字，每次转账都被覆盖。萨姆付款之后，金库知道雷米多了 25 USDC，却不知道是什么时候、为什么、从谁那里来的。打印机就是事件：每笔转账打出一行字——“萨姆 → 雷米，25,000,000 个单位”——放进这笔交易的收据（receipt）。钱包、区块浏览器、报税工具和 Harbor 的网店读的都是打印出来的这一行行字，而不是金库。

下面就是萨姆这笔付款打印出来的那一行，字节和下方演示现算的完全一样：

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="萨姆的付款：交易、收据，以及日志的地址、主题和数据">
<defs><marker id="events-logs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="96" rx="8" class="fx-box"/>
<text x="85" y="42" text-anchor="middle" class="fx-t-b">交易</text>
<text x="85" y="62" text-anchor="middle" class="fx-t-sm">发送方：萨姆</text>
<text x="85" y="80" text-anchor="middle" class="fx-t-sm">接收方：USDC 合约</text>
<text x="85" y="98" text-anchor="middle" class="fx-t-sm">transfer(雷米, 25 USDC)</text>
<line x1="160" y1="68" x2="186" y2="68" class="fx-line" marker-end="url(#events-logs-ah)"/>
<rect x="190" y="20" width="150" height="150" rx="8" class="fx-box2"/>
<text x="265" y="42" text-anchor="middle" class="fx-t-b">收据</text>
<text x="205" y="66" class="fx-t-sm">status：1（成功）</text>
<text x="205" y="86" class="fx-t-sm">cumulativeGasUsed</text>
<text x="205" y="106" class="fx-t-sm">logsBloom：256 字节</text>
<text x="205" y="130" class="fx-t-hl">logs：[ 日志 0 ]</text>
<line x1="340" y1="126" x2="366" y2="126" class="fx-line-hl" marker-end="url(#events-logs-ah)"/>
<rect x="370" y="10" width="300" height="200" rx="8" class="fx-box"/>
<text x="520" y="30" text-anchor="middle" class="fx-t-b">日志 0</text>
<rect x="380" y="40" width="280" height="28" rx="5" class="fx-box2"/>
<text x="388" y="58" class="fx-t-sm">address 0x8335…2913 = USDC（EVM 填写）</text>
<rect x="380" y="72" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="90" class="fx-t-sm">topic0 0xddf2…b3ef = keccak256(签名)</text>
<rect x="380" y="104" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="122" class="fx-t-sm">topic1 0x0000…9081 = 萨姆（from，indexed）</text>
<rect x="380" y="136" width="280" height="28" rx="5" class="fx-area-hl"/>
<text x="388" y="154" class="fx-t-sm">topic2 0x0000…0fd8 = 雷米（to，indexed）</text>
<rect x="380" y="168" width="280" height="28" rx="5" class="fx-area-ok"/>
<text x="388" y="186" class="fx-t-sm">data 0x0000…017d7840 = 25,000,000 单位</text>
<rect x="10" y="222" width="330" height="48" rx="8" class="fx-box"/>
<text x="175" y="242" text-anchor="middle" class="fx-t-b">区块头</text>
<text x="175" y="260" text-anchor="middle" class="fx-t-sm">receiptsRoot · logsBloom（所有收据的按位或）</text>
<line x1="265" y1="222" x2="265" y2="174" class="fx-line-muted fx-dash" marker-end="url(#events-logs-ah)"/>
<text x="272" y="200" class="fx-t-sm">承诺</text>
</svg>
<figcaption>图 1 · 萨姆这笔付款的收据里只有一条日志。发出者地址由 EVM 盖章；主题（可搜索）和数据（可读取）由合约自己决定。区块头承诺了每一张收据，所以这一行以后可以被证明。</figcaption>
</figure>

一条日志有三个部分：

- **address（地址）**——哪个合约写的。它由 EVM 填写，任何合约都伪造不了。
- **topics（主题）**——最多四个 32 字节的字，节点可以按它们搜索。第一个几乎总是事件签名的指纹 `keccak256("Transfer(address,address,uint256)")`，以 `0xddf2…` 开头。其余的放标了 `indexed` 的参数：这里是作为 `from` 的萨姆和作为 `to` 的雷米，各自补齐到 32 字节。
- **data（数据）**——其余一切，按 [[abi-calldata]] 的规则做 ABI 编码：这里只有一个 32 字节的字 `0x…017d7840` = 25,000,000 个最小单位 = 25 USDC。

为什么不干脆把历史记在存储里？因为存储是链上最贵的资源。往一个新的存储插槽写一个金额要 22,100 Gas；这一整行日志只要 1,756 Gas。**日志是合约通向外部世界的一条便宜、只能追加的通道。**便宜的代价是：日志只能写、不能读。没有任何一条指令能让合约读日志——自己写的也不行，同一笔交易里刚写的也不行。

> [!REMI] 几秒钟之内显示“已付款”
> 雷米希望 Harbor 网店的页面在钱到账的那一刻，就把萨姆的抢先体验通行证从“待付款”翻成“已付款”。页面并不轮询余额。它向一个 Base 节点查询：由 USDC 合约发出、topic0 是 `Transfer`、topic2 是补齐到 32 字节的雷米地址的日志。萨姆的付款正好命中，解码出的数值是 25,000,000，页面随即解锁通行证。等 HBR 诞生之后（见 [[build-erc20]]），页面上显示的每一个 HBR 余额，靠的也是同一招。

> [!THINK] 雷米的第一笔交易在 Base 上给萨姆转了 0.005 ETH。这笔交易的收据里有几条日志？
> 先猜，再点开答案。
> ---
> 零条。单纯的 ETH 转账不执行任何合约代码，而今天只有代码才会发出日志。所以钱包和浏览器追踪 ETH 的流动，靠的是交易本身、余额变化和执行轨迹（trace）。Glamsterdam 升级里的一项提案 EIP-7708（已排期，尚未上线）会让每一笔 ETH 转账都发出一条 ERC-20 风格的 `Transfer` 日志。

课末的主演示让你编码四种事件中的任意一种，然后像节点一样在一串 Harbor 日志里做过滤。这一课拆成六块：

- ① LOG 指令，以及一条日志的价钱
- ② 主题与数据：什么能搜，什么能读
- ③ 收据与布隆过滤器
- ④ 读日志：`eth_getLogs`、订阅、索引器与重组
- ⑤ 日志做不到的事，以及该发出什么事件
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① LOG 指令，以及一条日志的价钱

EVM 有五条记日志的指令，`LOG0` 到 `LOG4`（操作码 `0xa0` 到 `0xa4`），数字就是主题的个数。`LOGn` 先从栈上弹出一个内存偏移和一个长度——也就是数据——再弹出 \(n\) 个主题字。它把记录 `{address, topics, data}` 追加到这笔交易的日志列表里，其中 `address` 是当前正在运行的存储上下文所属的账户。在 `DELEGATECALL` 里，这是发起调用的代理合约，而不是被借用代码的那个库——[[deploy-upgrade]] 会用到这个细节。

在 Solidity 里，你先声明事件，再把它发出去：

```solidity
// fragment: inside an ERC-20 contract
event Transfer(address indexed from, address indexed to, uint256 value);

function _update(address from, address to, uint256 value) internal {
    // ... move `value` in the balances mapping ...
    emit Transfer(from, to, value); // compiles to LOG3
}
```

日志的 Gas 按主题个数和字节数计价：

$$
g_{\text{LOG}} = 375 + 375\,t + 8\,\ell + g_{\text{mem}}
$$

其中 \(t\) 是主题个数（0 到 4），\(\ell\) 是数据的字节数，\(g_{\text{mem}}\) 是内存扩展费——只有当数据超出已经用到的内存时才收（见 [[evm]]：\(a\) 个字的内存费是 \(3a + \lfloor a^2/512 \rfloor\)）。

> [!EXAMPLE] 萨姆收据里那一行花了多少
> USDC 的 `Transfer` 有三个主题和一个数据字：\(375 + 375 \times 3 + 8 \times 32 = 375 + 1{,}125 + 256 = 1{,}756\) Gas。ERC-721 的 `Transfer` 把代币编号也做成 indexed，于是 \(t = 4\)、\(\ell = 0\)：\(375 + 1{,}500 = 1{,}875\) Gas。如果改成把这三个字存进新的存储插槽，至少要 \(3 \times 22{,}100 = 66{,}300\) Gas——贵了大约 38 倍。

日志的保存方式带出两条规则。第一，**被回滚的调用不留下任何日志**：日志和失败调用的状态改动一起被撤销，而已经烧掉的 Gas 照样烧掉。第二，`LOG` 算作修改状态，所以在只读调用 `STATICCALL` 里执行会失败。在教学 EVM 里真的跑一条 `LOG` 指令，看 Gas 怎样拆成几块：

::demo[events-logs-emit]

### ② 主题与数据：什么能搜，什么能读

主题和数据的分工，是**可搜索**与**可读取**之间的取舍：

| | 主题（topics） | 数据（data） |
|---|---|---|
| 大小 | 最多 4 个 32 字节的字 | 任意长度 |
| 装什么 | topic0 = 签名哈希，然后是 `indexed` 参数 | 其余参数，ABI 编码 |
| 节点能否按它过滤 | 能，按精确值 | 不能 |
| Gas | 每个主题 375 | 每字节 8 |

topic0 里的指纹，就是规范签名的哈希：

$$
\text{topic}_0 = \text{keccak256}\big(\texttt{Transfer(address,address,uint256)}\big)
$$

其中签名是事件名加上各参数的类型，不带空格，也不带参数名——和 [[abi-calldata]] 里函数选择器用的规范形式一样。不同的是，函数选择器只取前 4 字节，事件保留全部 32 字节，所以实际上不必担心意外撞车。萨姆那条日志的哈希是 `0xddf252ad…523b3ef`，在每一条 EVM 链上都一样。

静态类型的 indexed 参数——`address`、`uint256`、`bool`、`bytes32`——按 32 字节的 ABI 字存放，所以地址前面会补 12 个零字节。**动态类型**的 indexed 参数——`string`、`bytes`、数组或结构体——一个字装不下，于是主题里放的是它的 keccak256 哈希。节点仍然能找出“船名恰好是 `Gull` 的日志”，但谁也没法从日志里把名字读回来。Solidity 最多允许三个 indexed 参数，因为 topic0 已经被占用了。

专家会检查的三个细节：

- **ERC-20 和 ERC-721 共用同一个 topic0。**两个标准都把事件命名为 `Transfer(address,address,uint256)`，区别在于索引：ERC-20 把金额放在数据里（3 个主题），ERC-721 把代币编号做成 indexed（4 个主题，数据为空）。解码器必须先数主题个数，再解释第三个值。
- **匿名事件**（用关键字 `anonymous` 声明）省掉 topic0。这样省 375 Gas，还能多出第四个 indexed 位置，但谁也没法按事件名过滤它们。这种事件很少见。
- **并不是每次状态改变都会发事件。**OpenZeppelin v5 的 ERC-20 在 `transferFrom` 消耗授权额度时不再发出 `Approval`。只靠 `Approval` 事件重建授权额度的索引器会越来越不准，必须改为调用 `allowance()`。

> [!WARN] 日志只证明是谁写的，不证明写的是真的
> topic0 是公开的，所以任何合约都能发出一条看上去完美无缺的 `Transfer`。在演示的日志流里，第 103 号区块有一条“Harbor DAO 转给雷米 1,000,000 USDC”，写它的是马洛里部署的合约。只按 topic0 过滤的索引器会让雷米以为自己发了大财；同时按 `address` = 真正的 USDC 合约过滤的索引器则会把它忽略。地址投毒（见 [[staying-safe]]）利用的正是这个缺口：假代币和零金额的 `Transfer` 日志，把长得很像的地址塞进受害者的交易历史。**永远按发出者地址过滤。**

### ③ 收据与布隆过滤器

每笔交易都有一张**收据**，其中有四个共识字段：状态（1 表示成功，0 表示失败）、区块到这笔交易为止累计用掉的 Gas（`cumulativeGasUsed`）、一个 256 字节的**日志布隆过滤器**（logs bloom），以及日志列表。区块头通过**收据根**（receipts root）承诺全部收据——它是一棵默克尔-帕特里夏树的根（见 [[merkle-trees]]）——还带着一个区块级布隆，等于所有收据布隆的按位或。失败的交易也有收据：状态为 0，Gas 照扣，没有日志。

布隆过滤器是一种概率性的“可能在这里吗？”索引：一排 \(m = 2{,}048\) 个位，开始时全是 0。每条日志的发出者地址和每个主题都作为“项”加进去。加一项的做法是：用 keccak256 哈希它，取前三对字节，每对只留低 11 位（一个 0 到 2,047 的数），把这 \(k = 3\) 个位置 1。要问“这个区块里会不会有一条发给雷米的 USDC 日志？”，就对 USDC 的地址和补齐后的雷米地址算出同样的位。只要有一位是 0，答案就是确定的**没有**；如果全是 1，答案只是**可能有**，得去读收据才能确定。加入 \(n\) 个不同的项之后，一个不在里面的项被误判为存在的概率是

$$
\Pr[\text{假阳性}] \approx \left(1 - e^{-kn/m}\right)^{k}
$$

其中 \(k = 3\) 是每项置位的个数，\(m = 2{,}048\) 是布隆的位数，\(n\) 是写进去的不同地址和主题的个数，\(e^{-kn/m}\) 是某一个位仍然为 0 的概率。

> [!EXAMPLE] 一笔付款 vs 一个满块
> 萨姆的收据加入 4 项（USDC 地址和三个主题）：\(\left(1 - e^{-12/2048}\right)^{3} \approx 2.0 \times 10^{-7}\)，大约五百万次查询才误报一次。一个有 100 条转账日志、每条带来 4 个新项的区块，\(n = 400\)：\(\left(1 - e^{-1200/2048}\right)^{3} \approx 0.087\)。一个 6,000 万 Gas 的区块若装满每笔约 50,000 Gas 的代币转账，大约有 \(60{,}000{,}000 / 50{,}000 = 1{,}200\) 条日志；\(n = 4{,}800\) 时误报率是 \(\left(1 - e^{-14{,}400/2048}\right)^{3} \approx 0.997\)——布隆对几乎所有查询都回答“可能有”。

下面的演示还会暴露两个弱点。布隆只记录某一项出现过，不记录它**在哪个位置**——雷米作为发送方和作为接收方，置的是同样的位。重复的项，比如每条代币日志里都有的 `Transfer` 主题，不会带来新信息，所以真实区块里不同项的个数少于每条日志 4 个。用真 keccak256 建一个布隆，数数它的假阳性：

::demo[events-logs-bloom]

由于以今天的区块大小，区块布隆早已饱和，节点在回答跨很多区块的日志查询时，依靠的是自己建的日志索引，而不是区块头里的布隆。Fusaka 升级带来的网络协议 eth/69（EIP-7642）甚至不再在节点之间传送收据布隆，需要时由节点自己重算。

### ④ 读日志：eth_getLogs、订阅、索引器与重组

节点用 JSON-RPC 方法 `eth_getLogs` 回答日志查询。过滤条件包括区块范围、可选的发出者地址（或地址列表），以及按位置排列的主题：`null` 表示“这里是什么都行”，数组表示“其中任意一个”。Harbor 网店向 Base 节点查询“发给雷米的 USDC 转账”（这里把主题缩写了，演示里有完整值）：

```json
{
  "jsonrpc": "2.0", "id": 1,
  "method": "eth_getLogs",
  "params": [{
    "fromBlock": "0x64",
    "toBlock": "latest",
    "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "topics": ["0xddf252ad…523b3ef", null, "0x0000…1611200fd8"]
  }]
}
```

返回的每条日志还带着自己的位置：`blockNumber`、`blockHash`、`transactionHash`、`transactionIndex`、`logIndex` 和 `removed`。WebSocket 订阅（`eth_subscribe` 加上 `"logs"`）会在新区块到来时把匹配的日志推过来；在 TypeScript 里，viem 把这两种方式封装成 `getLogs` 和 `watchContractEvent`（见 [[dapp-frontend]]）。

公共节点会限制一次查询能覆盖的区块数或结果数，所以凡是需要历史的功能——“所有 HBR 持有人”“卖出过的每一张通行证”——都要跑一个**索引器**（indexer）：一个逐块走过链的程序，用合约的 ABI 解码它关心的日志，把结果写成数据库里的行，供应用查询。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="从 Base 节点到 Harbor 网店的索引器流水线，以及重组时的回滚路径">
<defs><marker id="events-logs-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="30" width="336" height="150" rx="10" class="fx-area-hl fx-dash"/>
<text x="176" y="22" text-anchor="middle" class="fx-t-hl">你要信任的：节点给的答案 + 你自己的索引器代码</text>
<rect x="20" y="60" width="130" height="52" rx="8" class="fx-box2"/>
<text x="85" y="82" text-anchor="middle" class="fx-t-b">Base 节点</text>
<text x="85" y="100" text-anchor="middle" class="fx-t-sm">收据、日志</text>
<rect x="200" y="60" width="130" height="52" rx="8" class="fx-hl"/>
<text x="265" y="82" text-anchor="middle" class="fx-t-b">索引器</text>
<text x="265" y="100" text-anchor="middle" class="fx-t-sm">用 ABI 解码</text>
<rect x="370" y="60" width="130" height="52" rx="8" class="fx-box"/>
<text x="435" y="82" text-anchor="middle" class="fx-t-b">数据库</text>
<text x="435" y="100" text-anchor="middle" class="fx-t-sm">通行证、余额</text>
<rect x="540" y="60" width="130" height="52" rx="8" class="fx-ok"/>
<text x="605" y="82" text-anchor="middle" class="fx-t-b">Harbor 网店</text>
<text x="605" y="100" text-anchor="middle" class="fx-t-sm">“通行证：已付款”</text>
<line x1="150" y1="78" x2="196" y2="78" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="175" y="130" text-anchor="middle" class="fx-t-sm">eth_getLogs</text>
<text x="175" y="144" text-anchor="middle" class="fx-t-sm">订阅</text>
<line x1="330" y1="86" x2="366" y2="86" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="350" y="130" text-anchor="middle" class="fx-t-sm">每行的键</text>
<text x="350" y="144" text-anchor="middle" class="fx-t-sm">(交易哈希, logIndex)</text>
<line x1="500" y1="86" x2="536" y2="86" class="fx-line" marker-end="url(#events-logs-ah2)"/>
<text x="520" y="130" text-anchor="middle" class="fx-t-sm">API 查询</text>
<path d="M85,112 C85,200 265,200 265,116" fill="none" class="fx-line-bad fx-dash" marker-end="url(#events-logs-ah2)"/>
<text x="176" y="218" text-anchor="middle" class="fx-t-bad">重组：removed = true → 回滚对应的行</text>
</svg>
<figcaption>图 2 · 索引器把日志变成应用能查询的行。信任边界里有两样东西：节点给的答案，和你自己的解码代码。虚线是重组的情形——一条已经处理过的日志被标记为 removed 重新送来，由它推出的每一行都必须撤销。</figcaption>
</figure>

常见的做法，按“自己动手”的程度从高到低：

- **自己写脚本**：分页调用 `eth_getLogs`，解码，按 `(transactionHash, logIndex)` 作为键插入数据行，这样同一条日志处理两次也不会出错。
- **Ponder**：一个开源的 TypeScript 框架。你为每种事件写一个处理函数，它负责回填历史、实时更新和处理重组，并对外提供查询。
- **The Graph**：运行“子图”（subgraph）——一份清单（合约地址、事件、起始区块）加上映射代码，由索引运营方执行，用 GraphQL 查询。

不管选哪种，都要处理**重组**（reorg）。节点已经给你看过的区块，可能被一个竞争区块取代；那时它的日志会带着 `removed: true` 再送来一次，你由它们推出的一切都必须撤销。在以太坊 L1 上，一个区块一旦最终确定就不会再被重组，通常大约两个 epoch，约 12.8 分钟（见 [[ethereum-consensus]]）。在 Base 上，先来的是排序器的快速确认，由 L1 背书的保证要晚一些（见 [[rollups]]）。卖一张 25 美元通行证的网店可以按快速确认行事；放行 2,500 万美元的跨链桥就应该等最终性。在每一行旁边存下 `blockHash`；当新区块的父哈希和你存的对不上时，回滚到分叉点。

### ⑤ 日志做不到的事，以及该发出什么事件

- **合约读不了日志。**没有任何操作码做这件事。如果网店合约之后需要知道萨姆已经买过通行证，就必须把这件事写进存储；日志是给外面所有人看的。
- **日志不是状态。**它们不在状态根里，节点验证新区块也用不着旧日志。因此客户端可以修剪历史：从 2025 年 7 月起，执行层客户端可以丢弃合并（Merge）之前的区块体和收据（部分历史过期），滚动式的历史过期仍在开发中。长期的历史由归档节点和索引器保存。
- **日志依然可以被证明。**收据挂在区块头的收据根下面，区块头哈希之后就是区块哈希。一个知道近期区块哈希的合约——`BLOCKHASH` 覆盖最近 256 个区块，Pectra 的 EIP-2935 又在状态里保存了一段更长的历史区块哈希——可以验证一份默克尔证明，确认“日志 X 是在区块 B 里发出的”。跨链桥、协处理器和轻客户端走的正是这条路（见 [[bridges]]）。

好的事件设计就从这些事实里推出来。凡是链下观察者需要知道的变化，都发一个事件——余额、所有权、配置、升级。把人们会拿来搜索的字段（地址、编号）设为 indexed，金额和自由文本放进数据。能推导出来的就别再发，也永远别让合约自身的逻辑依赖它发出的事件。你会在 [[erc20]] 和 [[nft-standards]] 里遇到的代币标准，把事件规定得一清二楚，正是为了让全世界的钱包不用写专门代码就能读懂。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 日志与索引（截至 2026 年 9 月）
> - **ETH 转账仍然不发日志。**EIP-7708 会让每一笔 ETH 转账从保留地址 `0xff…fe` 发出一条 ERC-20 风格的 `Transfer` 日志。它已排进 Glamsterdam 升级：该升级将于 2026 年 10 月 6 日在 Sepolia 测试网激活，主网目标是 2026 年第四季度，尚无具体日期。
> - **布隆正在退场。**自 Fusaka 升级（2025 年 12 月 3 日）起，网络协议 eth/69（EIP-7642）不再在节点之间传送收据布隆；区块头里仍保留布隆，但在 6,000 万的 Gas 上限下，繁忙的区块会把它填满。
> - **旧历史正在离开普通节点。**部分（合并之前的）历史过期自 2025 年 7 月 8 日起可用；滚动式历史过期仍在开发中。
> - **账户抽象带来了自己的日志。**ERC-4337 的 EntryPoint 为每个用户操作发出一条 `UserOperationEvent`，区块浏览器正是靠它显示一个打包交易里“到底是谁在操作”——见 [[account-abstraction]]。

## @analogy
Harbor 里每条船都有一本航海日志。船长——也就是合约——每发生一件事就写一行：“07:40，从萨姆的船上装了 25 箱货。”货舱——也就是存储——只装着此刻船上有的东西。港务局——也就是索引器——收集每条船的航海日志，把一行行记录抄进自己的总账，于是“这周有哪些船给雷米送过货？”这种问题，查总账就能回答，不必爬进任何一个货舱。每一页日志的页眉都盖着船名的钢印——也就是地址——港务局按这个钢印归档。造假的人当然可以在自己的本子上写“给雷米送了 1,000,000 箱货”，但这一行只会被归到造假者自己的船名下，而不是 USDC 的名下。

这个画面也说明了局限。写一行字又快又便宜，装卸货物又慢又贵——这就是 1,756 Gas 和 22,100 Gas 之间的差距。船长决定下一步做什么时从不翻看日志，只看货舱里有什么，正如合约逻辑只依赖存储。要是港务长裁定昨天那趟航行根本没发生过——也就是重组——港务局就得把抄进去的那几行撕掉，重做总账。

类比失效的地方：纸质日志事后可以涂改，而一条已经最终确定的链上日志永远固定，还能用默克尔证明对照区块头来验证。另外，真实的港口只有一个可信的港务局，而链上任何人都可以跑自己的索引器，拿每一行去对照收据根，而不必相信别人的总账。

## @misconceptions
- **“合约可以查它过去发出的事件。”** —— 没有任何操作码能读日志。合约之后要用的数据必须放在存储里；日志服务的是外部世界和链下证明。
- **“钱包里出现了 Transfer 事件，代币就一定真的转了。”** —— 前提是这条日志来自真正的代币合约。任何合约都能发出带任意数值的 `Transfer`；要核对发出者地址。
- **“`indexed` 能让参数保密。”** —— indexed 的静态值明明白白地躺在主题里。indexed 的字符串和字节串被换成了哈希，但任何人都可以拿猜测去比对。数据部分同样是公开的。
- **“事件不要钱，所以什么都发。”** —— 每条日志要 \(375 + 375t + 8\ell\) Gas，外加内存费。和存储比很便宜，但不是免费。
- **“ETH 转账也会显示成事件。”** —— 今天不会：单纯的 ETH 转账不产生日志。浏览器是从交易和执行轨迹里还原 ETH 流动的；EIP-7708（Glamsterdam，尚未上线）打算改变这一点。
- **“区块头的布隆能告诉我哪些区块有我要的日志。”** —— 它只能说“肯定没有”或“可能有”。繁忙的区块会把它填满，于是几乎总是回答“可能有”。

## @takeaways
- 一条日志 = 发出者地址 + 最多四个 32 字节主题 + ABI 编码的数据；topic0 是事件签名的 keccak256，indexed 参数填进其余主题。
- 一条日志花 \(375 + 375t + 8\ell\) Gas——萨姆那条 USDC `Transfer` 花 1,756——远比存储便宜，但任何合约都永远读不到它。
- 收据（状态、Gas、布隆、日志）被收据根承诺，所以任何日志都能被证明；2,048 位的布隆只会回答“没有”或“可能有”，繁忙的区块会把它填满。
- 应用通过 `eth_getLogs`、订阅和索引器读日志；必须按发出者地址过滤，并在重组把日志标记为 `removed` 时撤销已做的处理。
- 今天单纯的 ETH 转账不发日志；Glamsterdam 的 EIP-7708（截至 2026 年 9 月尚未上线）会加上一条。

## @quiz
1. 萨姆在 Base 上那笔 25 USDC 的付款产生了一条日志。它里面有什么？
   - [ ] 1 个主题（事件哈希），外加 96 字节数据：from、to 和 value
   - [x] 3 个主题（事件哈希、萨姆、雷米），外加 32 字节数据（25,000,000）
   - [ ] 4 个主题（事件哈希、萨姆、雷米、25,000,000），没有数据
   - [ ] 2 个主题（萨姆、雷米），数据里是字符串形式的事件名
   > USDC 的 `Transfer` 把 `from` 和 `to` 设为 indexed，所以日志有 topic0（签名的 keccak256）加两个补齐的地址；没有 indexed 的 `value` 被 ABI 编码成一个数据字。4 个主题、数据为空，是 ERC-721 的样子——它把代币编号也做成了 indexed。
2. 一条 ERC-721 的 `Transfer` 日志（4 个主题、没有数据、没有内存增长）要多少 Gas？
   - [ ] 1,756
   - [ ] 1,500
   - [x] 1,875
   - [ ] 22,100
   > \(375 + 375 \times 4 + 8 \times 0 = 1{,}875\)。1,756 是 ERC-20 版本（3 个主题加 32 字节数据）；22,100 是一个新存储插槽的价钱，而日志恰恰省掉了它。
3. 网店合约必须拒绝卖给萨姆第二张抢先体验通行证。合约应该检查什么？
   - [ ] 通过某个读日志的操作码，检查自己过去发出的 `PassBought` 事件
   - [ ] 在交易执行中调用 `eth_getLogs` 的结果
   - [ ] 区块日志布隆里有没有萨姆的地址
   - [x] 卖出第一张通行证时写进存储的一个值
   > 合约既读不了日志，也调用不了 RPC 方法，布隆又只会说“可能有”。凡是合约自身逻辑依赖的东西，都必须放在存储里；事件是给外部世界看的。
4. 马洛里的合约用真正的 USDC topic0 发出一条 `Transfer` 日志，声称 Harbor DAO 给雷米转了 1,000,000 USDC。什么能保护 Harbor 的索引器？
   - [x] 按日志的 address 字段过滤，这个字段由 EVM 设成发出日志的那个合约
   - [ ] 什么也保护不了——topic0 对了，日志就一定是真的
   - [ ] 布隆过滤器，它会拒绝伪造的事件
   - [ ] 收据的状态字段，伪造事件的状态是 0
   > 谁都可以写任意的主题和数据；只有 address 字段由 EVM 填写，伪造不了。马洛里的交易执行成功（状态 1），它的项也都在布隆里——只不过这条日志来自错误的合约。
5. 区块 B 的区块头布隆，对“USDC 地址 + 补齐的雷米地址”回答“可能有”。你能知道什么？
   - [ ] 区块 B 里肯定有一笔发给雷米的 USDC 转账
   - [ ] 区块 B 里肯定没有这样的转账
   - [x] 区块 B 里也许有；只有它的收据能给出答案
   - [ ] 雷米是区块 B 里某笔转账的接收方
   > 布隆没有假阴性，但有假阳性，而且它不管主题的位置——雷米作为发送方和作为接收方置的是同样的位。要靠收据来定论。
6. 你的订阅第二次推来了萨姆那条付款日志，这次带着 `removed: true`。发生了什么，你该怎么做？
   - [ ] 萨姆取消了付款；请萨姆再付一次
   - [x] 那个区块被重组掉了；撤销由这条日志推出的处理，然后看这笔交易会不会被重新打包
   - [ ] USDC 冻结了这笔钱；把通行证标记为冻结
   - [ ] 节点修剪了旧历史；忽略这条消息
   > `removed: true` 表示装着这条日志的区块离开了规范链。这笔交易可能出现在一个新区块里，区块哈希和日志位置都会变——所以索引器按 (transactionHash, logIndex) 给行做键，并按区块哈希回滚。

## @further
- [Solidity 文档：事件](https://docs.soliditylang.org/en/latest/contracts.html#events) —— 怎样声明、索引和发出事件，包括匿名事件。
- [以太坊 JSON-RPC API（ethereum.org）](https://ethereum.org/developers/docs/apis/json-rpc/) —— `eth_getLogs`、过滤器和收据，逐个字段说明。
- [以太坊黄皮书](https://ethereum.github.io/yellowpaper/paper.pdf) —— 收据、日志布隆和 LOG 指令 Gas 的形式化定义。
- [EIP-7708：ETH 转账发出日志](https://eips.ethereum.org/EIPS/eip-7708) —— 让雷米那 0.005 ETH 也出现在日志里的 Glamsterdam 提案。
- [EIP-7642：eth/69](https://eips.ethereum.org/EIPS/eip-7642) —— Fusaka 的网络协议，把收据布隆从节点间消息里拿掉了。
- [viem：getLogs](https://viem.sh/docs/actions/public/getLogs) —— Harbor 前端将用来读日志的 TypeScript 调用。
- [Ponder](https://ponder.sh/) —— 一个开源的 TypeScript 索引器；可以和 [The Graph 文档](https://thegraph.com/docs/en/) 对照着看。

## @next
每条日志都盖着写它的那个合约的地址，马洛里的伪造之所以被识破，正是因为这个地址造不了假。那么，合约的地址从哪里来？能不能在合约还不存在时就知道它？地址背后的代码又能不能改？[[deploy-upgrade]] 用 CREATE、CREATE2 和代理合约来回答。
