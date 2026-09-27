---
id: gas-optimization
prereqs: testing, storage-layout, gas-eip1559, l2-landscape
demo: gas-optimization
---

# Gas 优化：让合约便宜十倍

## @hook
萨姆在 HarborPass v2 上的第一次 `buy()` 花了 91,756 Gas，其中 60,000 是三次存储写入。Gas 优化的大半功夫都在存储上：少用插槽、少开新插槽、少读。在真实字节码上实测，用对了方法，某些操作的执行成本能便宜 4 到 27 倍；而一些有名的技巧，用同样的方法一测，一分钱都没省。

## @bridge
[[testing]] 以一份 Gas 报告收尾；[[storage-layout]] 讲了变量住在哪里、为什么新插槽要 22,100 Gas；[[gas-eip1559]] 讲了 Gas 怎样变成手续费。这一课把三者合在一起：找出一个函数的 Gas 花在了哪里，改布局或改代码，再测一遍。这一课落在第 ④ 个观念：激励——每一单位 Gas 都是用户付的，所以合约的设计也就是它的定价；它建立在第 ① 个观念之上：状态——你往状态里放的东西，正是最贵的东西。

## @intuition
打开萨姆这笔购买的回执，把各项成本排个序。91,756 Gas 里，21,064 是任何带 4 字节 calldata 的交易都要付的固定价格。接下来 **60,000** 花在三次写入全新插槽上：`hasPass[萨姆]`、`holders.length` 和 `holders[0]`。**8,700** 花在读存储上。事件花 1,381。函数做的其他所有事——比较、跳转、算术——加起来约 600。

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="萨姆第一次 buy 在 HarborPass v2 和更精简的 v3 上的 Gas 构成：基础成本、存储写入、存储读取、日志和计算">
<text x="30" y="24" class="fx-t-b">HarborPass v2 · buy() · 91,756 Gas</text>
<rect x="30" y="34" width="137.7" height="36" class="fx-fill-muted"/><rect x="167.7" y="34" width="392.3" height="36" class="fx-fill-red"/><rect x="560" y="34" width="56.9" height="36" class="fx-fill-orange"/><rect x="616.9" y="34" width="9" height="36" class="fx-fill-green"/><rect x="625.9" y="34" width="4" height="36" class="fx-fill-ink"/>
<text x="98" y="57" text-anchor="middle" class="fx-t-inv">21,064 基础</text><text x="364" y="57" text-anchor="middle" class="fx-t-inv">60,000 存储写入（3 个新插槽）</text>
<text x="588" y="88" text-anchor="middle" class="fx-t-sm">8,700 读取</text><text x="630" y="104" text-anchor="end" class="fx-t-sm">日志 1,381 · 计算 611</text>
<text x="30" y="144" class="fx-t-b">HarborPass v3 · buy() · 50,639 Gas</text>
<rect x="30" y="154" width="137.7" height="36" class="fx-fill-muted"/><rect x="167.7" y="154" width="149.7" height="36" class="fx-fill-red"/><rect x="317.4" y="154" width="29.4" height="36" class="fx-fill-orange"/><rect x="346.8" y="154" width="9" height="36" class="fx-fill-green"/><rect x="355.8" y="154" width="5.2" height="36" class="fx-fill-ink"/>
<text x="98" y="177" text-anchor="middle" class="fx-t-inv">21,064 基础</text><text x="242" y="177" text-anchor="middle" class="fx-t-inv">22,900 写入</text>
<text x="372" y="177" class="fx-t-sm">4,500 读取 · 日志 1,381 · 计算 794</text>
<text x="30" y="226" class="fx-t-sm">同一比例尺；在课程 EVM 里用 solc 0.8.37 字节码实测，第一位买家，Base 式交易</text>
</svg>
<figcaption>图 1 · 萨姆的 Gas 花在哪里。灰色块是任何交易都有的固定成本，永远不会变小。红色块——存储写入——是设计能改变的部分：本课后面写出的 v3 规则不变，只写一个新插槽和一个打包的插槽，而不是三个新插槽。</figcaption>
</figure>

这张图就是整节课的缩影。**存储是最贵的部分**，因为它是对每一个全节点的承诺：把这 32 个字节永远存在磁盘上，随叫随读。内存是一块每次调用结束就擦掉的白板，所以便宜。算术几乎免费。calldata 介于两者之间：每个节点都要下载、并在区块历史里保存的字节。由此得出一条好用的经验法则：数一数函数碰了哪些存储插槽，它们是全新的、被修改的，还是只被读取。这个数能预测账单的大部分。

> [!REMI] 5,000 次领取，两种设计
> Harbor 的空投会让 5,000 名玩家领取 HBR（[[airdrops]]），合约必须记住谁已经领过。在映射里每个玩家一个标记，意味着 5,000 个新插槽，每个 22,100 Gas。**位图**（bitmap）把 256 个标记放进一个插槽：如果玩家编号为 0 到 4,999，只有 20 次领取需要开一个新插槽，其余 4,980 次只是在已存在的插槽里翻转一个比特，每次 5,000 Gas。在编译好的合约上实测，全部领取的执行 Gas 从约 1.129 亿降到约 2,800 万：合约能掌控的那部分便宜了 4 倍。为此值不值得给 Harbor 的空投名单重新编号，由 [[airdrops]] 来回答。

这张图还有另一半：**优化碰不到的部分**。每笔交易在任何代码运行之前就要付 21,000。一个让合约执行便宜 4 倍的改动，只让一笔领取交易便宜约 1.6 倍，因为基础成本还在。“便宜十倍”对某些具体操作是真的：在演示里，把购买历史存成事件而不是存储，执行成本便宜 27 倍。对整笔交易来说，这几乎从不成立。

> [!THINK] 一篇 2021 年的教程说：把每个循环里的 `i++` 包进 `unchecked { … }` 来省 Gas。在 Solidity 0.8.37 上这能省多少？
> 先猜，再点开答案。
> ---
> 一点也不省。从 0.8.22 版起，编译器会自己去掉简单 `for` 循环计数器的溢出检查。在编译后的代码上实测，一个 100 次的循环，用不用这个技巧都是 12,584 Gas。Gas 建议过时得很快；要在你真正使用的编译器上测。

这一课拆成六块：

- ① 价目表：每种操作要多少
- ② 存储布局：打包、常量与缓存
- ③ 位图：一个插槽装 256 个标记
- ④ calldata、内存、事件与锁
- ⑤ 在 L2 上，账单分两部分
- ⑥ HarborPass v3，以及什么时候不该优化

## @mechanics

### ① 价目表：每种操作要多少

主导真实合约的成本，按 2026 年 9 月主网上生效的 Fusaka 规则：

| 操作 | Gas | 原因 |
|---|---|---|
| 任何交易 | 21,000 | 验签、nonce、余额、回执 |
| calldata 每字节 | 4（零）/ 16（非零） | 数据量大的交易有 10 / 40 的底价（EIP-7623） |
| `SLOAD` | 冷 2,100 / 热 100 | 一笔交易里第一次碰某个插槽算“冷”（EIP-2929） |
| `SSTORE` 写全新插槽 | 冷时 22,100 | 每个节点上都多了新状态 |
| `SSTORE` 修改非零插槽 | 冷时 5,000 | 2,900 + 冷访问附加费 |
| `LOG` | 375 + 每个 topic 375 + 每字节 8 | 存在回执里，不在状态里 |
| 内存 | 每个字 3 + 一个二次项 | 调用结束就擦掉的临时区 |
| `CALL` 另一份合约 | 冷 2,600（第一次碰），带 ETH 再加 9,000 | 要把账户加载进来 |
| 部署代码 | 每字节 200 | 代码成为状态的一部分（[[dev-toolchain]]） |

存储写入的规则（EIP-2200，加上 EIP-2929 和 EIP-3529）值得背下来：

$$
g_{\text{SSTORE}} =
\begin{cases}
20{,}000 & \text{原值为 } 0 \text{，改为非零} \\
2{,}900 & \text{原值非零，被改动} \\
100 & \text{值不变，或本交易里已写过该插槽}
\end{cases}
\;+\; 2{,}100 \ \text{（冷访问时）}
$$

其中“原值”指交易开始时插槽里的值，“冷”（cold）指本笔交易里还没碰过这个插槽。把一个非零插槽改成零，还能拿到 4,800 Gas 的**退款**（refund），在交易结束时返还；但退款最多是整笔交易 Gas 的五分之一，所以它能减轻成本，却永远不能让交易免费。

> [!EXAMPLE] 用这条规则读 v2 的回执
> 第一位买家的 `buy()` 写了三个原本为零的插槽：\(3 \times 20{,}000 = 60{,}000\)。每个插槽都先被读过（映射检查、数组长度），所以 2,100 的冷访问附加费已经由这些读取付掉了，读取合计 8,700。第二位买家新写 `hasPass`（20,000）、把 `holders.length` 从 1 改成 2（2,900）、再写一个全新的数组元素（20,000）：42,900——所以第二次购买比第一次便宜 17,100。

### ② 存储布局：打包、常量与缓存

**把小值打包在一起。** EVM 按整个 32 字节插槽读写；只要装得下，Solidity 会把连续的小变量、以及结构体的各字段，放进同一个插槽（[[storage-layout]]）。一条通行证记录，如果 tier 用 `uint256`、时间戳用 `uint256`、买家用 `address`，要占三个插槽；把 tier 换成 `uint8`、时间戳换成 `uint64`，三个字段一共 \(1 + 8 + 20 = 29\) 字节，挤进一个插槽：

```solidity
// fragment: the same record, unpacked and packed
struct PassWide { uint256 tier; uint256 boughtAt; address buyer; }
struct PassSlim { uint8 tier; uint64 boughtAt; address buyer; }
// passes[id] = PassSlim(2, uint64(block.timestamp), msg.sender);
```

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="未打包的结构体（三个插槽）和打包后的结构体（一个插槽里并排放着 tier、boughtAt 和 buyer）的存储插槽">
<text x="20" y="22" class="fx-t-b">未打包：3 个插槽，创建要 3 × 22,100 Gas</text>
<text x="20" y="52" class="fx-t-sm">插槽 n</text><rect x="100" y="36" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="54" text-anchor="middle" class="fx-t-sm">tier (uint256)：31 个零字节 + 0x02</text>
<text x="20" y="84" class="fx-t-sm">插槽 n+1</text><rect x="100" y="68" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="86" text-anchor="middle" class="fx-t-sm">boughtAt (uint256)：大部分是零字节</text>
<text x="20" y="116" class="fx-t-sm">插槽 n+2</text><rect x="100" y="100" width="512" height="26" rx="4" class="fx-box"/><text x="356" y="118" text-anchor="middle" class="fx-t-sm">buyer (address)：12 个零字节 + 20 字节</text>
<text x="20" y="162" class="fx-t-b">打包：1 个插槽，创建要 22,100 Gas</text>
<text x="20" y="192" class="fx-t-sm">插槽 n</text>
<rect x="100" y="176" width="48" height="26" rx="4" class="fx-box2"/><rect x="148" y="176" width="320" height="26" class="fx-hl"/><rect x="468" y="176" width="128" height="26" class="fx-ok"/><rect x="596" y="176" width="16" height="26" class="fx-gold"/>
<text x="124" y="194" text-anchor="middle" class="fx-t-sm">空闲</text><text x="308" y="194" text-anchor="middle" class="fx-t-sm">buyer · 20 字节</text><text x="532" y="194" text-anchor="middle" class="fx-t-sm">boughtAt · 8</text>
<text x="604" y="222" text-anchor="middle" class="fx-t-sm">tier · 1</text>
<text x="100" y="240" class="fx-t-sm">高位字节</text><text x="612" y="240" text-anchor="end" class="fx-t-sm">低位字节：第一个字段放在这里</text>
</svg>
<figcaption>图 2 · 同一条通行证记录，放在三个插槽里和放在一个插槽里。Solidity 按声明顺序从插槽的低位端开始填；没用上的 3 个字节保持空闲。一个插槽意味着一次新写入、一次冷读取，而不是三次。</figcaption>
</figure>

实测：记录一张通行证，未打包要 66,774 Gas 执行成本，打包后 22,681；把整条记录读回来，6,737 对 2,543。打包只在这些字段被一起写、一起读时才有帮助，而且类型必须足够大：`uint64` 的时间戳能用大约 5,850 亿年，`uint8` 的 tier 最多只有 256 档。为了省一个插槽把类型压得过小，溢出漏洞就是这样生出来的。

**常量和 immutable** 读一次 3 Gas，而不是 2,100，因为它们住在代码里（[[solidity-advanced]]）。函数多次读同一个插槽时，**先缓存到局部变量**：第一次读是冷读（2,100），之后每次热读（100），栈上的变量只要几 Gas。在 100 次的循环里累加存储里的 `price` 要 24,794 Gas；先缓存再累加只要 14,699。还有，**没变的值就别写**：用同样的值 `SSTORE` 仍然要 100（冷时 2,200）。

### ③ 位图：一个插槽装 256 个标记

一个领取标记只有一比特的信息，`mapping(uint256 => bool)` 却给每个标记花掉整整一个 32 字节的插槽。位图把第 \(i\) 个标记存成第 \(\lfloor i / 256 \rfloor\) 个字里的第 \(i \bmod 256\) 个比特：

```solidity
// fragment: what a bitmap does inside
uint256 word = index >> 8;              // index / 256: which slot
uint256 mask = 1 << (index & 0xff);     // index % 256: which bit
bool used = (_data[word] & mask) != 0;  // read the flag
_data[word] |= mask;                    // set the flag
```

OpenZeppelin 把它做成了 `BitMaps` 库。下面就是演示里实测的合约：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {BitMaps}
    from "@openzeppelin/contracts/utils/structs/BitMaps.sol";

error AlreadyClaimed(uint256 index);

/// @title Claim flags packed 256 to a storage slot
contract ClaimsBitmap {
    using BitMaps for BitMaps.BitMap;
    BitMaps.BitMap private _claimed;

    /// @notice Mark claim number `index` as used, once.
    function claim(uint256 index) external {
        if (_claimed.get(index)) revert AlreadyClaimed(index);
        _claimed.set(index);
    }
}
```

对照组是同一个函数改用 `mapping(uint256 => bool) public claimed;` 和 `claimed[index] = true;`。领取编号为 0、1、2、……时，每个字里的第一次领取要为新插槽付费，后面 255 次只是翻转一个比特：

$$
\bar g_{\text{bitmap}} \approx \tfrac{1}{256}\,(22{,}100) + \tfrac{255}{256}\,(5{,}000) \approx 5{,}067 \quad \text{vs} \quad g_{\text{mapping}} = 22{,}100
$$

其中 \(\bar g\) 是每次领取的平均存储成本，22,100 是冷写一个全新插槽，5,000 是冷写一个已经非零的插槽。在编译好的合约上实测：用映射，一次领取执行 22,583 Gas；用位图，字里的第一次是 22,624，其余每次 5,524。有两点要注意。省钱的前提是编号*密集*：以地址为键、或编号四散的领取，会落在不同的字里，好处就没了。而且在空投里，编号必须写进默克尔叶子，比如 \((i, \text{account}, \text{amount})\)：如果叶子里只有账户和金额，领取者可以拿同一份证明先当 0 号、再当 1 号、再当 2 号，一次次重复领取。[[airdrops]] 给出了安全的写法，并解释了为什么在 Base 上的 Harbor 选择更简单的按账户记录。

把两个版本并排运行，用真实的字节码和精确的 Gas，还可以切换到本课的其他场景：

::demo[gas-optimization]

### ④ calldata、内存、事件与锁

**只读输入用 `calldata`，胜过 `memory`。** 一个接受 `uint256[] memory` 的 `external` 函数，要先把整个数组从 calldata 复制进内存；写成 `uint256[] calldata`，就能原地读取输入。对一个 50 个元素的数组：执行成本 13,691 对 9,303 Gas。

**自定义错误**让回滚字符串不进代码：在 [[solidity-advanced]] 里，把 HarborPass v1 的五个字符串换掉，运行时代码小了 153 字节，部署少付 30,600 Gas，每次回滚返回 4 到 68 字节，而不是 100。

**用事件而不是存储保存历史。** 如果一条记录只会被前端和索引器读、从不被合约读，它就不该放在存储里。第一次往存储数组里追加一笔销售要 44,417 Gas 执行成本（一个新的长度插槽加一个新元素）；发出 `Sale(buyer, amount)` 只要 1,636，因为一条日志的成本是 \(375 + 375\,t + 8\,\ell\)（\(t\) 个 topic、\(\ell\) 个数据字节），这里是 \(375 + 750 + 256 = 1{,}381\)。相差 27 倍。代价是实打实的：合约读不到日志（[[events-logs]]）。

**锁用瞬时存储。** 重入锁只需要在一笔交易期间存在。OpenZeppelin 基于存储的 `ReentrancyGuard` 每次调用写两次插槽（冷时 5,000，然后 100 并退款 2,800）；`ReentrancyGuardTransient` 用的 `TSTORE`/`TLOAD` 每次 100。对一个同时更新计数器的调用实测：执行成本 10,402 对 5,712 Gas。

**循环。** 从 Solidity 0.8.22 起，简单 `for` 循环的计数器自增会自动去掉溢出检查，所以手写 `unchecked { ++i; }` 什么也不省（实测完全相同）。比计数器更要命的，是遍历长度无界的存储数组：它可能长到超过区块 Gas 上限，把某个函数永远锁死（[[vulnerabilities]]）。

**优化器设置。** `optimizer_runs` 告诉编译器你预计每个函数会被调用多少次：数字大，代码更大、运行更便宜；数字小，代码更小、部署更便宜。默认的 200 是个折中；要跑几百万次转账的代币，常常用大得多的值。较新的 via-IR 管线有时优化得更好，代价是编译更慢；在 0.8.37 里它仍然默认关闭。

量一量一次调用要运多少字节，看看 EIP-7623 的底价什么时候生效：

::demo[gas-optimization-calldata]

### ⑤ 在 L2 上，账单分两部分

在 Base 这样的 Rollup 上，一笔交易的手续费有执行部分——按 L2 的 Gas 价格、像 L1 那样计价——还有数据部分，用来支付把交易字节发到以太坊上的费用（[[rollups]]）：

$$
\text{fee}_{L2} = \underbrace{g \times p_{L2}}_{\text{执行}} + \underbrace{F_{L1}(\text{字节})}_{\text{发往 L1 的数据}}
$$

其中 \(g\) 是交易用掉的 Gas，\(p_{L2}\) 是 L2 的 Gas 价格（2026 年 9 月下旬 Base 上约 0.006 gwei），\(F_{L1}\) 是这笔交易所在批次的 L1 成本分到它头上的份额，取决于它压缩后的大小和 L1 的 blob 价格。

多年来的规矩是：在 L2 上“数据占大头”，所以抠 calldata 的字节最要紧。blob 便宜之后，这一点暂时反过来了。2026 年 9 月 26 日，Base 的 L1 总成本约 357 美元（其中 blob 费约 14 美元），而它的用户付了约 66,600 美元手续费：数据部分大约只占账单的百分之零点五。萨姆的 `buy()` 91,756 Gas，按 0.006 gwei 约 550 gwei、0.0015 美元，几乎全是执行成本——这意味着在今天的 Base 上，② 和 ③ 讲的存储优化才是要紧的。calldata 压缩在 L1 上很重要（非零字节 16 Gas，底价下是 40），如果 blob 空间变得紧张，在 L2 上也会重新变得重要。

> [!FACT] 即将到来的 Gas 规则（截至 2026 年 9 月）
> - **Glamsterdam**（2026 年 10 月 6 日在 Sepolia 激活；主网目标 2026 年第四季度，尚无日期）会重新给状态定价。按 EIP-8037，一个新存储插槽将花 \(64 \times 1{,}530 = 97{,}920\) “状态 Gas”，而不是 20,000；EIP-8038 把冷账户访问从 2,600 提高到 3,000，并让存储写入更贵。两者都已排进 Glamsterdam，但都还不是生效的规则。
> - 如果按现在的写法上线，相对于计算，新存储会贵大约 5 倍，本课里每一种避免开新插槽的技巧（打包、位图、事件）都会更值钱。以太坊基金会请各团队先在 Platåberget 测试网络上、再在 Sepolia 上，按新规则重跑 Gas 测试。

### ⑥ HarborPass v3，以及什么时候不该优化

把这一课用到雷米自己的合约上。v3 保留 v2 的每一条规则，只改两处：去掉 `holders` 数组（前端从 `PassBought` 事件重建名单；Boats 的白名单反正是链下算出的默克尔根，见 [[build-nft]]），并把销售计数和价格打包进同一个插槽。只要价格不为零，这个插槽就永远不为零，所以写计数器是一次“非零 → 非零”的更新，第一位买家也不例外：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
contract HarborPass is Ownable {
    uint256 public constant MAX_PASSES = 1000;
    uint256 public immutable saleEnds;
    uint128 public price = 0.01 ether;  // price and sold share
    uint128 public sold;                // one 32-byte slot
    mapping(address => bool) public hasPass;
    event PassBought(address indexed buyer, uint256 number);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);
    error SaleClosed();
    error WrongPrice(uint256 sent, uint256 price);
    error AlreadyHolder(address buyer);
    error TransferFailed();
    constructor() Ownable(msg.sender) {
        saleEnds = block.timestamp + 30 days;
    }
    /// @notice Buy one pass. The holder list lives in the logs.
    function buy() external payable {
        uint256 n = sold + 1;           // reads price and sold at once
        if (block.timestamp >= saleEnds || n > MAX_PASSES)
            revert SaleClosed();
        if (msg.value != price) revert WrongPrice(msg.value, price);
        if (hasPass[msg.sender]) revert AlreadyHolder(msg.sender);
        hasPass[msg.sender] = true;
        sold = uint128(n);
        emit PassBought(msg.sender, n);
    }
    /// @notice The owner sets the price for future buyers.
    function setPrice(uint128 newPrice) external onlyOwner {
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }
    /// @notice The owner withdraws all collected ETH.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        require(ok, TransferFailed());
    }
}
```

对第一位买家实测：执行 Gas 从 v2 的 70,692 降到 v3 的 29,575，2.4 倍；整笔交易从 91,756 降到 50,639，1.8 倍。规则、事件和错误都没变，[[testing]] 里的测试也照样适用——读 `holders` 的那几个测试除外，而这正是一次 Gas 改动必须摆到明面上的那种取舍。

> [!WARN] 得不偿失的优化
> 每一个去掉检查、绕开编译器的技巧，都把风险挪到了你自己身上。`unchecked` 块、内联汇编和手写的数学，正是隐蔽漏洞的藏身之处：2025 年 5 月，一个数学库里手写的溢出检查有缺陷，据报道让攻击者从 Sui 上的 Cetus 池子里卷走约 2.23 亿美元（[[hack-casebook]]）。去优化成千上万用户都会调用的热点路径（`buy`、`claim`、`transfer`），让管理员函数保持平淡无奇，用 `forge snapshot` 测量每一次改动，永远不要为了几百 Gas 拿掉一道安全检查。

优化到底什么时候值得？给省下的钱标个价。位图每次领取省约 17,100 Gas：在 Base 上按 0.006 gwei 是约 103 gwei，每位玩家万分之三美元，5,000 次领取加起来约 1.4 美元；在以太坊 L1 上遇到 50 gwei 的高峰，是每位玩家约 0.00086 ETH，约 2.3 美元（ETH 按示意价 2,700 美元）。在便宜的 L2 上，最有力的优化理由是规模（几百万次调用）、手续费飙升和即将到来的状态重新定价，而不是今天的账单。

## @analogy
把 Gas 想成一座地皮稀缺的城市里的租金。存储就是买地：一块新地（全新插槽）很贵；改动你已有地块上的东西便宜些；今天第一次去看自己的地要穿过半个城（冷读），再看一眼只需朝窗外瞥一下（热读）。内存是租来的白板，每晚擦干净。事件是钉在市政厅公告栏上的告示：贴起来便宜、人人都看得见，可你自己的房子读不到它。

优化就是精打细算的城里人的生活习惯。打包，是把床、书桌和衣柜塞进一个房间，而不是租三间。位图，是一页带 256 个勾选框的账本，而不是为每一个“是”都买一块地。缓存，是把地址写在手背上，而不是每次都跑一趟登记处。而 21,000 的基础成本是进城费：你在自家屋里再怎么节省，城门口的过路费一分也不会少。

这个比喻在哪里失效：真实的地有市场价，而 Gas 价格由协议规则决定，规则会随升级改变；一套在旧规则下很省钱的做法（比如 `unchecked` 循环），到了新规则下可能毫无意义。真实的租金由房主付；这里的大部分租金由你的用户付，而且每次调用都付。真实的房子可以翻修；部署后的合约布局被冻结了，所以优化的时机是部署之前、带着测量数据，而不是部署之后。

## @misconceptions
- **“优化能让交易便宜十倍。”** —— 它能让具体操作的*执行*便宜 4 到 27 倍。每笔交易仍然要付 21,000 加 calldata，所以整笔交易通常只省 1.5 到 3 倍。
- **“`uint8` 这样的小类型总能省 Gas。”** —— 只有当几个值共享一个插槽、并且被一起读写时才省。孤零零的一个 `uint8` 照样占满一个插槽，编译器还要加上掩码运算来处理它。
- **“每个循环都必须写 `unchecked { ++i; }`。”** —— 从 Solidity 0.8.22 起，编译器会对简单 `for` 循环自动这样做；在 0.8.37 上这个技巧省不下任何可测量的 Gas。
- **“在 L2 上，你付的是 calldata 的钱。”** —— 那是 blob 出现之前的事。2026 年 9 月，Base 的 L1 数据成本约为用户手续费的百分之零点五；占大头的是执行，而执行里最重的是存储。
- **“有 Gas 退款，清空存储就是免费的。”** —— 清空一个插槽退 4,800 Gas，但退款最多是交易 Gas 的五分之一，而且只在最后返还。
- **“把数据挪到事件里毫无损失。”** —— 合约读不到日志。如果别的合约需要在链上用到这些数据，它就必须留在存储里。

## @takeaways
- 存储占主导：新插槽 22,100 Gas，冷时修改一个插槽 5,000，读取冷 2,100、热 100；数一数函数碰了哪些插槽。
- 把一起使用的字段打包，读常量和 immutable 而不是存储，缓存重复读取，不写没变的值。
- 位图每个插槽存 256 个领取标记：只要编号密集（在空投里还要写进默克尔叶子），平均每次领取约 5,067 Gas，而不是 22,100。
- 只读输入用 `calldata`，失败用自定义错误，合约从不读取的历史用事件，锁用瞬时存储；先测量，再相信老建议。
- 在 2026 年的 Base 上，手续费以执行为主；21,000 的基础成本永远不会缩小；带着测量数据去优化热点路径，绝不以安全检查为代价。

## @quiz
1. 一个函数把一个当前为 0（本笔交易里还没碰过）的存储插槽设为 7。这次 `SSTORE` 要多少 Gas？
   - [ ] 2,900
   - [ ] 5,000
   - [x] 22,100
   - [ ] 100
   > 零插槽变成非零要 20,000，冷插槽再加 2,100（如果函数先读过它，这 2,100 已经由那次读取付掉了）。修改一个已经非零的插槽，是 2,900，冷时再加 2,100。
2. 为什么 5,000 次空投领取用位图比用 `mapping(uint256 => bool)` 便宜？
   - [ ] 比特的哈希比布尔值便宜
   - [x] 256 个标记共享一个插槽，所以大约每 256 次领取才开一个新插槽；其余只是以 5,000 而不是 22,100 更新一个非零插槽
   - [ ] 位图把数据存在日志里，而不是存储里
   - [ ] 编译器会跳过对单个比特的存储写入
   > 成本按插槽算，不按比特算。编号密集地从 0 排到 4,999 时，只有 20 次领取会开新插槽；其余 4,980 次付的是“非零 → 非零”的价格。
3. 一个合约把存储数组换成事件后，`record()` 的执行 Gas 从 44,417 降到 1,636。整笔交易便宜了多少？
   - [ ] 27 倍，和执行成本一样
   - [ ] 完全没便宜，因为事件和存储一样贵
   - [x] 约 2.9 倍，因为 21,000 的基础成本和 calldata 不会变小
   - [ ] 约 100 倍，因为事件在 L2 上免费
   > \(65{,}669 / 22{,}888 \approx 2.9\)。优化只作用于代码能掌控的那部分账单；每笔交易的固定成本限制了整笔交易能省下的比例。
4. 2026 年 9 月下旬在 Base 上，哪一种改动最能降低 HarborPass `buy()` 的手续费？
   - [x] 每次购买少写几个全新的存储插槽
   - [ ] 把函数名改短，减少 calldata
   - [ ] 把循环计数器包进 `unchecked`
   - [ ] 在存储写入之前发出事件
   > blob 很便宜，所以在 Base 上 L1 数据部分大约只占手续费的百分之零点五；手续费主要是执行，而执行主要是存储写入。`buy()` 里没有循环，事件放在哪里也不改变它的成本。
5. 关于用 Solidity 0.8.37 编译的 `for` 循环里的 `unchecked { ++i; }`，哪种说法正确？
   - [ ] 每次迭代省约 30 Gas
   - [ ] 它是必需的，否则循环到 255 次就会回滚
   - [x] 它省不下可测量的 Gas，因为编译器已经去掉了简单循环计数器的溢出检查
   - [ ] 它让循环变得不安全，所以编译器会拒绝
   > 从 0.8.22 起，编译器会跳过简单 `for` 循环计数器自增时的溢出检查。在编译后的代码上实测，两个版本的成本分毫不差。

## @further
- [EIP-2929：状态访问操作码的 Gas 上调](https://eips.ethereum.org/EIPS/eip-2929) —— “冷”和“热”的出处。
- [EIP-3529：减少退款](https://eips.ethereum.org/EIPS/eip-3529) —— 五分之一的退款上限。
- [EIP-7623：提高 calldata 成本](https://eips.ethereum.org/EIPS/eip-7623) —— 数据量大的交易的 10/40 底价。
- [EIP-8037：状态 Gas（已排进 Glamsterdam）](https://eips.ethereum.org/EIPS/eip-8037) —— 对新存储重新定价的提案。
- [OpenZeppelin BitMaps](https://docs.openzeppelin.com/contracts/5.x/api/utils#BitMaps) —— 领取位图背后的库。
- [Solidity 文档：状态变量在存储中的布局](https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html) —— ② 里用到的打包规则。

## @next
雷米现在会写、会测、会部署，也会给合约瘦身了。是时候构建 Harbor 真正需要的那一个了：代币。[[erc20]] 讲清一个代币到底是什么（一份合约里的余额映射，而不是躺在钱包里的硬币），[[build-erc20]] 从零写出 HBR，并把 [[testing]] 里的供应量不变量作为它的第一个测试。
