---
id: storage-layout
prereqs: evm, accounts-state, hashes
demo: storage-layout
---

# 存储：插槽、映射与昂贵的 SSTORE

## @hook
萨姆的 HBR 余额会住在哪里？不在萨姆的钱包里，而在 HBR 合约的存储插槽 `0x1442…061e`——一个由一次 Keccak-256 哈希从 \(2^{256}\) 种可能里挑出来的 32 字节数。第一次写这个插槽要 22,100 Gas，比一整笔 ETH 转账（21,000）还贵。这一课讲清 Solidity 把每个变量放在哪里，以及存储为什么是合约碰的最贵的东西。

## @bridge
在 [[evm]] 里，我们见过 `SLOAD` 和 `SSTORE`——通往合约永久抽屉的两个操作码，价格从 100 到 22,100 Gas 不等。这一课给这些抽屉画地图：Solidity 怎样把变量排进插槽，映射和数组怎样借助 [[hashes]] 找到自己的插槽，任何人怎样直接读出任何一个插槽，每次写入花多少、为什么，以及代理合约依赖的特殊插槽。这一课落在第 ① 个观念：状态——存储*就是*世界状态里属于一个合约的那一部分。

## @intuition
想象一面储物柜墙，柜子从 0 开始编号，每个柜子正好装 32 个字节。这面墙有 \(2^{256}\) 个柜子——一个 78 位的数——而且每个合约都有自己的一面墙。所有柜子一开始都装着 0；装着 0 的柜子不占网络任何成本，因为状态只记录装了东西的柜子。

柜子这么多，Solidity 需要一套规则决定哪个变量放哪儿。规则只有两条：

1. **普通变量按顺序分柜子。** 第一个声明的变量拿 0 号柜，下一个拿 1 号，依此类推。小变量装得下就合用一个柜子，就像一层架子上并排放两只鞋盒。
2. **映射自己算柜子号。** 代币合约没法事先给每个可能的持有人留好柜子——可能的地址有 \(2^{160}\) 个。所以需要萨姆的余额时，它把萨姆的地址和映射自己的柜子号一起*哈希*，用哈希值当柜子号。每个持有人都落在墙上一个看似随机的位置，两个人撞在一起几乎不可能。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="HBR 的数据在 2^256 个存储插槽中的位置">
<text x="50" y="30" class="fx-t-b">插槽 0–4：HBR 的固定变量</text>
<text x="50" y="48" class="fx-t-sm">_balances · _allowances · _totalSupply · _name · _symbol</text>
<line x1="43" y1="54" x2="43" y2="106" class="fx-line"/>
<rect x="40" y="110" width="600" height="26" rx="6" class="fx-box2"/>
<rect x="40" y="106" width="6" height="34" class="fx-fill-orange"/>
<text x="40" y="156" class="fx-t-sm fx-mono">0</text>
<text x="640" y="156" text-anchor="end" class="fx-t-sm fx-mono">2²⁵⁶ − 1</text>
<rect x="86" y="106" width="4" height="34" class="fx-fill-green"/>
<line x1="88" y1="140" x2="88" y2="176" class="fx-line-ok"/>
<text x="60" y="194" class="fx-t-ok">balances[萨姆] = 2,500 HBR</text>
<text x="60" y="212" class="fx-t-sm fx-mono">slot 0x1442…061e</text>
<rect x="167" y="106" width="3" height="34" class="fx-fill-muted"/>
<line x1="168" y1="106" x2="168" y2="90" class="fx-line-muted fx-dash"/>
<text x="200" y="84" text-anchor="middle" class="fx-t-sm">代理合约存实现地址的插槽 0x3608…</text>
<rect x="482" y="106" width="3" height="34" class="fx-fill-blue"/>
<line x1="483" y1="106" x2="483" y2="72" class="fx-line-blue"/>
<text x="483" y="66" text-anchor="middle" class="fx-t-blue">allowances[雷米][萨姆] · 0xbde3…</text>
<rect x="503" y="106" width="4" height="34" class="fx-fill-green"/>
<line x1="505" y1="140" x2="505" y2="176" class="fx-line-ok"/>
<text x="640" y="194" text-anchor="end" class="fx-t-ok">balances[雷米]</text>
<text x="640" y="212" text-anchor="end" class="fx-t-sm fx-mono">slot 0xc662…9428</text>
<text x="40" y="240" class="fx-t-sm">按每个插槽号的第一个字节等比例绘制；插槽 0–4 挤在最左边，几乎看不见。</text>
</svg>
<figcaption>图 1 · 一个合约的存储。五个固定变量在插槽 0–4。每一笔余额和授权额度都住在由 Keccak-256 算出的插槽里，散布在一个大到永远不会意外撞车的空间中。虚线标出的是可升级代理合约存放实现地址的位置（见第 ⑥ 部分）。</figcaption>
</figure>

> [!REMI] 萨姆的余额，定位完毕
> 在 [[build-erc20]] 里，雷米会基于 OpenZeppelin 的 `ERC20` 写 HBR，它的第一个状态变量是 `mapping(address => uint256) _balances`。所以 `_balances` 占插槽 0，萨姆的余额在 \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\) = `0x144221af…5fcb061e`。空投给萨姆 2,500 HBR 之后，这个插槽里装的是 \(2{,}500 \times 10^{18}\)，也就是 32 字节的字 `0x…0878678326eac900000`。Base 上任何一个节点都能读出它，用不着 HBR 合约配合。

> [!THINK] HBR 的 `_balances` 声明为 `private`。马洛里不调用 `balanceOf`，能知道萨姆的余额吗？
> 先猜，再点开答案。
> ---
> 能，而且很容易。`private` 只是不让*别的合约*通过 Solidity 读这个变量。JSON-RPC 调用 `eth_getStorageAt(HBR, 0x1442…061e)` 会把这个插槽的原始内容返回给任何人。**合约存储里没有秘密。**

这一课拆成六块：

- ① 固定变量：按顺序分插槽，从右往左打包
- ② 映射、数组和字符串：用 Keccak-256 算出插槽号
- ③ 从外部读取存储
- ④ 一次 SSTORE 花多少，为什么
- ⑤ 瞬时存储：只活一笔交易的“内存”
- ⑥ 代理、命名空间与现状（2026 年）

## @mechanics

### ① 固定变量：按顺序分插槽，从右往左打包

Solidity 按**声明顺序**分配状态变量，遵循几条规则：

- 每种值类型占它需要的字节数：`bool` 1、`address` 20、`uint128` 16、`uint256` 32。
- 一个值如果还能塞进当前的插槽，就**打包**进去，从**最右端**（低位字节）往左填；塞不下，就另起一个新插槽。
- 结构体、定长数组、映射、动态数组和字符串总是从新插槽开始，紧跟在它们后面的变量也从新插槽开始。
- `constant` 和 `immutable` 完全**不占**存储：编译器直接把它们烧进字节码。所以 [[smart-contracts]] 里的托管合约虽然有四个 immutable，却只用了两个插槽（`state` 和 `deadline`）。
- 有继承时，基合约的变量排在前面，顺序按 C3 线性化（见 [[solidity-advanced]]）。

顺序很重要。下面是一个通行证合约的草图——[[solidity-basics]] 里 `HarborPass` 的预览——先随手排，再合理地排：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="同样的变量，随手排序与打包排序">
<text x="20" y="24" class="fx-t-b">随手排序：5 个插槽</text>
<text x="360" y="24" class="fx-t-b">打包排序：4 个插槽</text>
<text x="4" y="68" class="fx-t-sm">0</text><rect x="20" y="50" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="268" y="50" width="8" height="26" class="fx-fill-orange"/><text x="282" y="68" class="fx-t-sm">paused</text>
<text x="4" y="102" class="fx-t-sm">1</text><rect x="20" y="84" width="256" height="26" rx="3" class="fx-blue"/><text x="148" y="102" text-anchor="middle" class="fx-t-sm">sold (uint256)</text>
<text x="4" y="136" class="fx-t-sm">2</text><rect x="20" y="118" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="116" y="118" width="160" height="26" rx="3" class="fx-ok"/><text x="196" y="136" text-anchor="middle" class="fx-t-sm">owner (address)</text>
<text x="4" y="170" class="fx-t-sm">3</text><rect x="20" y="152" width="128" height="26" rx="3" class="fx-gold"/><text x="84" y="170" text-anchor="middle" class="fx-t-sm">maxSupply</text><rect x="148" y="152" width="128" height="26" rx="3" class="fx-btc"/><text x="212" y="170" text-anchor="middle" class="fx-t-sm">price</text>
<text x="4" y="204" class="fx-t-sm">4</text><rect x="20" y="186" width="256" height="26" rx="3" class="fx-box2"/><text x="148" y="204" text-anchor="middle" class="fx-t-sm">holders.length</text>
<text x="344" y="68" class="fx-t-sm">0</text><rect x="360" y="50" width="256" height="26" rx="3" class="fx-box fx-dash"/><rect x="448" y="50" width="8" height="26" class="fx-fill-orange"/><rect x="456" y="50" width="160" height="26" rx="3" class="fx-ok"/><text x="536" y="68" text-anchor="middle" class="fx-t-sm">owner</text><text x="440" y="68" text-anchor="end" class="fx-t-sm">paused →</text>
<text x="344" y="102" class="fx-t-sm">1</text><rect x="360" y="84" width="128" height="26" rx="3" class="fx-gold"/><text x="424" y="102" text-anchor="middle" class="fx-t-sm">maxSupply</text><rect x="488" y="84" width="128" height="26" rx="3" class="fx-btc"/><text x="552" y="102" text-anchor="middle" class="fx-t-sm">price</text>
<text x="344" y="136" class="fx-t-sm">2</text><rect x="360" y="118" width="256" height="26" rx="3" class="fx-blue"/><text x="488" y="136" text-anchor="middle" class="fx-t-sm">sold (uint256)</text>
<text x="344" y="170" class="fx-t-sm">3</text><rect x="360" y="152" width="256" height="26" rx="3" class="fx-box2"/><text x="488" y="170" text-anchor="middle" class="fx-t-sm">holders.length</text>
<text x="20" y="236" class="fx-t-sm">一根条 = 一个 32 字节的插槽（每字节 8 像素），从右往左填；虚线 = 没用上的字节。</text>
</svg>
<figcaption>图 2 · 同样六个变量，两种顺序。把 `owner` 和 `paused` 挨着声明，它们就能共用插槽 0；两个 `uint128` 在两种布局里都共用一个插槽。打包版省下一个插槽，而一个同时检查 `owner` 和 `paused` 的函数，现在只需一次冷读取（2,100 Gas），而不是两次。</figcaption>
</figure>

打包不是免费的魔法：读一个打包的值，要多花几 Gas 把它从字里移位、掩码取出来。只有当打包的变量一起读、一起写时才划算。主演示用真实的 32 字节字展示这些布局，以及对照 Solidity 编译器核对过的 HBR 实际布局：

::demo[storage-layout]

### ② 映射、数组和字符串：用 Keccak-256 算出插槽号

声明在插槽 \(p\) 的映射，会把插槽 \(p\) 本身留空，把键 \(k\) 对应的值存在：

$$
\text{slot}(k) = \text{keccak256}\big(\text{pad}_{32}(k) \,\|\, \text{pad}_{32}(p)\big)
$$

其中 \(\text{pad}_{32}\) 把值左侧补零到 32 字节（地址前面补 12 个零字节），\(\|\) 表示拼接，所以哈希的输入正好 64 字节，得到的 32 字节哈希就当作插槽号。`string` 或 `bytes` 类型的键不补零。映射套映射——比如 ERC-20 的授权额度——就把规则用两次：

$$
\text{slot}(o, s) = \text{keccak256}\Big(\text{pad}_{32}(s) \,\|\, \text{keccak256}\big(\text{pad}_{32}(o) \,\|\, \text{pad}_{32}(1)\big)\Big)
$$

其中 \(o\) 是所有者，\(s\) 是花费者，1 是 OpenZeppelin `ERC20` 里 `_allowances` 的插槽号。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="萨姆余额所在插槽的推导">
<defs><marker id="storage-layout-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="16" width="318" height="50" rx="8" class="fx-hl"/><text x="175" y="36" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000 427a…9081</text><text x="175" y="56" text-anchor="middle" class="fx-t-sm">pad(k)：萨姆的地址，前面补 12 个零字节</text>
<text x="340" y="46" class="fx-t-b">‖</text>
<rect x="352" y="16" width="312" height="50" rx="8" class="fx-blue"/><text x="508" y="36" text-anchor="middle" class="fx-t-sm fx-mono">0000 … 0000（32 字节）</text><text x="508" y="56" text-anchor="middle" class="fx-t-sm">pad(p)：插槽 0，_balances 声明的位置</text>
<line x1="340" y1="66" x2="340" y2="92" class="fx-line" marker-end="url(#storage-layout-ah)"/>
<rect x="250" y="96" width="180" height="32" rx="8" class="fx-box2"/><text x="340" y="117" text-anchor="middle" class="fx-t-b">keccak256（输入 64 字节）</text>
<line x1="340" y1="128" x2="340" y2="154" class="fx-line" marker-end="url(#storage-layout-ah)"/>
<rect x="120" y="158" width="440" height="30" rx="8" class="fx-ok"/><text x="340" y="178" text-anchor="middle" class="fx-t fx-mono">slot 0x144221af…5fcb061e</text>
<text x="340" y="212" text-anchor="middle" class="fx-t-sm">空投之后这个插槽里的值：0x…0878678326eac900000 = 2,500 × 10¹⁸</text>
</svg>
<figcaption>图 3 · 找到萨姆的 HBR 余额。地址改一个字符，插槽号就跳到毫不相干的位置——这正是 [[hashes]] 里的雪崩效应。</figcaption>
</figure>

> [!EXAMPLE] 三个插槽，由引擎算出
> - `_balances[萨姆]`，\(p = 0\)：`0x144221af5c17a55b711cdf1309379691ece3c42629e0fdd03a181af55fcb061e`。
> - `_balances[雷米]`：`0xc6626a79…bf809428`——和萨姆的毫无相似之处，尽管两个地址都是 20 字节。
> - `_allowances[雷米][萨姆]`，\(p = 1\)：`0xbde372b5…5f037426`。
>
> 马洛里能不能挑一个地址，让它的余额插槽恰好等于插槽 2（`_totalSupply`）？那等于要为 Keccak-256 找一个输出指定的输入——原像——大约要试 \(2^{256}\) 次。映射的插槽之所以安全，是因为哈希安全。

**动态数组**（`T[]`）把长度存在自己的插槽 \(p\) 里，元素从一个哈希出来的位置开始依次排列：

$$
\text{slot}(i) = \text{keccak256}\big(\text{pad}_{32}(p)\big) + i
$$

其中 \(i\) 是元素下标（适用于 32 字节的元素；更小的元素会几个打包进一个插槽），加法对 \(2^{256}\) 取模。在打包版的通行证草图里，`holders` 在 \(p = 3\)，所以 `holders[0]` 住在 `keccak256(pad(3))`，之后每个元素往后挪一个插槽。

**字符串和 `bytes`** 有两种形态。短的（不超过 31 字节）整个装在自己的插槽里：数据靠左，最后一个字节放 \(2 \times \text{长度}\)。HBR 的名字 “Harbor”（6 字节）就是字 `0x486172626f72…0c`，因为 \(0\text{x}0c = 12 = 2 \times 6\)。长的则在插槽里存 \(2 \times \text{长度} + 1\)（奇数标志着长形态），数据从 `keccak256(pad(p))` 开始往后存。

### ③ 从外部读取存储

布局是确定的，所以读一个合约的状态不需要它配合。每个以太坊节点都响应 JSON-RPC 方法 `eth_getStorageAt(address, slot, block)`，Foundry 的 `cast` 把它包装好了：

```bash
SLOT=$(cast index address 0x427a866721a296fC49F98F137FD6a46B36Ba9081 0)
cast storage $HBR $SLOT --rpc-url $RPC
cast storage $HBR 3 --rpc-url $RPC
forge inspect HarborToken storageLayout
```

第一行算出萨姆的余额插槽（`cast index` 就是上面那个映射公式）。第二行读出那里的原始 32 字节值。第三行读插槽 3，也就是短字符串 “Harbor”。最后一行打印编译器给出的、你项目里某个合约的布局表。`$HBR` 和 `$RPC` 是占位符：HBR 要到 [[deploy-token]] 才部署。

由此有两个推论。链上没有隐私：把出价明文存进合约的密封拍卖，会立刻泄露所有出价；把谜底存进合约的游戏也一样。另一方面，轻客户端可以*验证*一个插槽而不必信任 RPC 服务器：`eth_getProof` 返回从这个插槽一直到区块状态根的默克尔证明（见 [[nodes-clients]]）。

### ④ 一次 SSTORE 花多少，为什么

存储按它给每个节点带来的负担定价。一条记录一旦创建，每个全节点都得保存它，可能永远保存；第一次从磁盘读它很慢，缓存之后就快了。所以一次 `SSTORE` 的价格取决于这个插槽的三个值——交易开始时的**原值** \(o\)、这次写入之前的**现值** \(c\)、以及**新值** \(v\)——还取决于这是不是本交易第一次碰这个插槽：

$$
\begin{aligned}
\text{SSTORE}(o, c, v) = {}& 2{,}100 \cdot [\text{cold}] \\
&+ \begin{cases}
100 & v = c \ \text{ 或 } \ c \ne o \\
20{,}000 & o = c = 0,\ v \ne 0 \\
2{,}900 & o = c \ne 0,\ v \ne c
\end{cases}
\end{aligned}
$$

其中 \([\text{cold}]\) 在本交易还没访问过这个插槽时取 1，否则取 0（EIP-2929）；100 那一行覆盖“值没变”和“本交易里已经写过”（这个插槽是*脏*的，额外成本在第一次写时已经付过）；20,000 是新建一条状态记录的价格，2,900 是修改一条已有记录的价格（EIP-2200 加 EIP-2929）。有些写入还能拿到**退款**（EIP-3529）：把交易开始时非零的插槽清零（\(o \ne 0,\ v = 0\)）退 4,800；在同一笔交易里把插槽改回原值，退 19,900（\(o = 0\) 时）或 2,800（\(o \ne 0\) 时）。退款在交易结束时结算，而且有上限：

$$
r_{\text{applied}} = \min\!\left(r,\ \left\lfloor \frac{g_{\text{used}}}{5} \right\rfloor\right)
$$

其中 \(r\) 是退款计数器，\(g_{\text{used}}\) 是退款前交易用掉的 Gas。比如一笔用了 31,000 Gas、退款计数 19,900 的交易，实际只能拿回 \(\lfloor 31{,}000/5 \rfloor = 6{,}200\)。设上限是因为退款曾被人钻空子：Gas 便宜时往插槽里塞数据，贵的时候再清空换退款。EIP-3529（2021 年）削减了退款并加上上限，堵住了这条路。

每种情况都可以自己量——下面每个数都是把这次写入真正放进教学 EVM 跑出来的：

::demo[storage-layout-sstore]

> [!EXAMPLE] 为什么第一次给某人转代币更贵
> 在课程的迷你代币里，雷米转 250 个单位给萨姆。第一次，萨姆的插槽从 0 变成 250：收款方这一次写入就要 20,000，整个调用花 29,127 Gas（整笔交易 50,699）。在新的一笔交易里再转 250，萨姆的插槽从 250 变成 500，只要 2,900：调用花 12,027 Gas（整笔交易 33,599）。**付给一个从没持有过这个代币的人，要多花 17,100 Gas。** 空投和代币发行会大规模地感受到这一点（[[gas-optimization]] 会讲缓解它的位图技巧）。

还有一条 2019 年留下来的规则（EIP-2200）：剩余 Gas 不超过 2,300 时，`SSTORE` 直接失败。这使得在 Solidity 的 `transfer` 和 `send` 转交的 2,300 Gas 津贴里不可能写存储——多年来它被当作一种粗糙的重入防护，这也是 Glamsterdam 重新定价时要提醒“写死 Gas 数的合约”的原因。

### ⑤ 瞬时存储：只活一笔交易的“内存”

有些值只需要活一笔交易。重入锁（“我是不是已经在这个函数里面了？”）是经典例子，多步兑换里的中间余额也是。把它们写进真正的存储、事后再清掉，很浪费。**瞬时存储**（transient storage，EIP-1153，自 2024 年 3 月的 Dencun 升级起上线）给每个合约第二套插槽，用 `TLOAD` 读、`TSTORE` 写，每次 100 Gas，交易结束时由协议清空。Solidity 从 0.8.28 起支持值类型的 `transient` 状态变量：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title HarborLock: a re-entrancy lock in transient storage
contract HarborLock {
    bool transient locked; // wiped at the end of every transaction
    uint256 public claims;  // ordinary storage, slot 0

    error Reentered();

    modifier nonReentrant() {
        if (locked) revert Reentered();
        locked = true;
        _;
        locked = false;
    }

    /// @notice Example entry point protected by the lock.
    function claim() external nonReentrant {
        claims += 1;
    }
}
```

在教学 EVM 里实测：锁放在普通存储里（读标志位、从 1 改成 2、再改回 1），要 5,114 Gas，其中 2,800 在交易结束时退回；同样的锁放在瞬时存储里，只要 313 Gas。注意 `locked` 不占存储插槽：`claims` 是插槽 0。OpenZeppelin 把这种写法做成了 `ReentrancyGuardTransient`（5.1 起）。有一个微妙之处：瞬时值在*同一笔交易的多次调用之间*是保留的，所以合约必须自己把它复位——就像上面的修饰器那样——否则同一笔交易里后面的调用会看到过时的值。

### ⑥ 代理、命名空间与现状（2026 年）

可升级代理（见 [[deploy-upgrade]]）保存状态，但通过 `DELEGATECALL`（见 [[evm]]）从另一个逻辑合约借用代码。于是逻辑合约的布局被套用到*代理合约的*存储上，有两样东西可能撞车：

1. **代理自己的记账。** 代理必须把逻辑合约的地址存在某处。如果用插槽 0，逻辑合约的第一个变量就会覆盖它。**EIP-1967** 的解决办法是用一个任何布局都够不着的插槽：\(\text{keccak256}(\allowbreak \texttt{"eip1967.proxy.implementation"})\allowbreak  - 1\) = `0x360894a1…3d382bbc`。“减 1”让这个插槽号不再是任何已知输入的哈希输出，于是没人能构造出一个映射键刚好落到这里。
2. **新旧版本。** 合约第 2 版必须保留第 1 版的布局，只能在后面**追加**新变量。

> [!WARN] 插进一个变量，丢掉整个合约
> 假设 `HarborPass` 第 1 版声明了 `address owner`（插槽 0，自右数第 0–19 字节）和 `uint256 price`（插槽 1），而一个粗心的第 2 版在*最前面*插入了 `bool paused`。第 2 版的布局把 `paused` 放在插槽 0 的第 0 字节，`owner` 放在第 1–20 字节——正是第 1 版存雷米地址的那个插槽。升级之后，`paused` 读到的是 `0xd8`，也就是雷米地址的最后一个字节，于是合约认为自己处于暂停状态；`owner` 读到的是右移了一个字节的地址 `0x00F4fc10…11200F`，没有人控制它，所以谁也没法解除暂停。链上的数据一个字节都没动，变的是代码对它的“地图”。这正是 OpenZeppelin 的升级插件拒绝不安全布局改动、审计要逐行比对存储布局的原因（见 [[audits]]）。

OpenZeppelin 5 的可升级合约更进一步，采用 **ERC-7201 命名空间存储**：每个模块把自己的变量放进一个结构体，结构体的位置是 \(\text{keccak256}\big(\text{pad}(\text{keccak256}(\text{id}) - 1)\big)\)，再把最后一个字节清零。对 id `openzeppelin.storage.ERC20`，结果是 `0x52c63247…20bace00`。这样模块可以随意增加或重排，互不冲突。Solidity 0.8.35 加入了内置函数 `erc7201(...)` 来计算这些插槽。

> [!FACT] 2026 年 9 月的存储
> - **现行价格**（Fusaka 规则）：冷访问插槽 2,100；热访问 100；新建插槽 20,000；修改 2,900；清零退款 4,800；退款最多抵交易 Gas 的五分之一。
> - **Glamsterdam 会大幅重新给存储定价。** EIP-8037 引入“状态 Gas”：按每个状态字节 1,530 Gas 计，新建一个 64 字节的插槽要 \(64 \times 1{,}530 = 97{,}920\) 状态 Gas，而今天是 20,000。EIP-8038 把修改操作里的“写入”部分（今天 2,900 里的 2,800）提高到 10,000。冷 `SLOAD` 仍是 2,100，热访问仍是 100。Glamsterdam 计划 2026 年 10 月 6 日在 Sepolia 激活，主网目标是 2026 年第四季度、尚无日期——所以这些都还没有上线。
> - **为什么要这么做**：以太坊基金会的一个团队发现，约 80% 的状态超过一年没被碰过（2025 年 12 月）。长期计划是把状态迁移到二叉树（EIP-7864，草案），并走向无状态验证。Glamsterdam 的区块级访问列表（EIP-7928）会记录一个区块碰过的每一个插槽，让客户端可以并行加载。

## @analogy
想象一座巨大的仓库，托盘都编了号，每家公司各有一座。公司的固定档案——老板的名字、价目表——按登记顺序放在 0、1、2 号托盘上，小件装得下就合放一个托盘。客户账户没法预先分配，因为客户可能有几十亿。于是仓库定了一条规则：把客户编号和账本所在的托盘号一起送进一台固定的“粉碎盖章机”（Keccak-256），机器吐出哪个号，这位客户的余额就放在哪个托盘上。谁手里有同样的机器，谁就能找到任何一位客户的托盘，用不着问公司。

仓库的定价跟着成本走。一个班次里第一次走到某个托盘很慢（冷），再看一眼就快了（热）。往*空*托盘上放东西最贵，因为仓库得永远保管这个托盘——而且是全世界每一家分店都要保管。改一改已占用托盘上的东西便宜些。清空一个托盘能拿回一点返利，但有上限，谁也没法靠这个套利。门口还有一块白板，每个班次结束就擦掉（瞬时存储），用来记那些不值得占一个托盘的便条。

类比失效的地方：真的仓库是私密的，工作人员可以不让你看某个托盘；而以太坊合约的每一个托盘，任何人永远都看得见。真的仓库可以悄悄挪动托盘，而合约的托盘号由代码固定。代码升级时，货物原地不动，变的只是地图——存储冲突正是这样发生的。

## @misconceptions
- **“代币余额存在你的钱包里。”** —— 它们是代币合约存储里的记录，插槽号由你的地址算出。钱包只是读它们。
- **“`private` 变量是隐藏的。”** —— `private` 限制的是别的合约，不是人。`eth_getStorageAt` 或 `cast storage` 能读出任何一个插槽。
- **“映射会存下它的键，所以能列出所有持有人。”** —— 映射只把值存在哈希出来的插槽里，键本身不记录。持有人列表来自事件（见 [[events-logs]]）或单独的数组。
- **“删除数据能退回大部分存储成本。”** —— 清空一个插槽退 4,800，而新建它要 20,000（冷访问 22,100）；而且退款最多抵交易 Gas 的五分之一。
- **“打包变量总能省 Gas。”** —— 它省的是插槽，打包的值一起用时才有帮助；单独读一个打包的值，要多花几 Gas 把它掩码取出。
- **“升级可以随意重排存储。”** —— 新版本必须保留旧布局，只能追加。重排或插入会让后面的每个变量都对到错误的数据上。

## @takeaways
- 每个合约有 \(2^{256}\) 个 32 字节的插槽；固定变量按声明顺序占插槽 0、1、2……，小类型从右往左打包。
- 插槽 \(p\) 上的映射，把键 \(k\) 的值存在 \(\text{keccak256}(\text{pad}(k) \,\|\, \text{pad}(p))\)；动态数组从 \(\text{keccak256}(\text{pad}(p))\) 开始。
- 所有存储都是公开的，可以用 `eth_getStorageAt` 或 `cast storage` 直接读取，并能对照状态根证明。
- 一次 `SSTORE` 冷访问多 2,100；新建记录 20,000，修改 2,900，本交易已写过的只要 100；退款（4,800、2,800、19,900）最多抵交易 Gas 的五分之一。
- 瞬时存储（EIP-1153）提供 100 Gas 的插槽，交易结束即消失——做锁再合适不过。
- 代理合约用 EIP-1967 和 ERC-7201 的插槽避开冲突，升级只能追加变量；Glamsterdam 的存储重新定价已排期但尚未上线（2026 年 9 月）。

## @quiz
1. 一个合约声明了 `uint128 a; uint256 b; uint128 c;`。它们占几个插槽？怎样省下一个？
   - [ ] 一个插槽；编译器会自动重排变量
   - [x] 三个插槽；把 `a` 和 `c` 挨着声明，它们就能共用一个，总共两个
   - [ ] 两个插槽；不管顺序如何，`a` 和 `c` 总会被打包
   - [ ] 四个插槽；每个 `uint128` 都要占满一个插槽再加填充
   > Solidity 从不重排变量。`a`（16 字节）在插槽 0，`b`（32 字节）挤不进去，占插槽 1，`c` 另起插槽 2。写成 `a, c, b`，两个 16 字节的值共用插槽 0，`b` 占插槽 1。
2. HBR 用的是 OpenZeppelin 的 `ERC20`，`_balances` 是第一个状态变量。萨姆的余额在哪个插槽？
   - [ ] 插槽 0
   - [ ] 插槽号等于萨姆地址的那个插槽
   - [ ] \(\text{keccak256}(\text{Sam})\)，只对地址本身求哈希
   - [x] \(\text{keccak256}(\text{pad}_{32}(\text{Sam}) \,\|\, \text{pad}_{32}(0))\)
   > 插槽 0 是映射自己的插槽，保持为空。每个值都住在“补齐的键”拼接“补齐的插槽号”的哈希处：萨姆的是 `0x1442…061e`。把 \(p\) 放进去，是为了让两个键相同的映射彼此分开。
3. 某个插槽在交易开始时为 0，这是本交易第一次访问它。合约往里写 7。这次 `SSTORE` 花多少？
   - [x] 22,100 Gas：冷访问 2,100，加上新建记录 20,000
   - [ ] 2,900 Gas，任何修改都是这个价
   - [ ] 100 Gas，因为 7 是个小数
   - [ ] 5,000 Gas：冷访问 2,100 加修改 2,900
   > 数的大小无关紧要，要紧的只是零与非零。从 0 变成非零会新建一条每个节点都得保存的状态，所以要 20,000，再加第一次（冷）访问的 2,100。5,000 是修改一个已有非零值的价格。
4. 为什么不能趁 Gas 便宜时往插槽里塞数据、以后再清空换退款来赚 Gas？
   - [ ] 插槽一旦写过就禁止清空
   - [ ] 退款用另一种代币支付
   - [x] 清空只退 4,800，而新建要花 20,000，并且退款最多抵交易 Gas 的五分之一
   - [ ] 退款只适用于瞬时存储
   > EIP-3529（2021 年）正是因为有人这样钻空子，才削减了退款并把它限制在 \(\lfloor g_{\text{used}}/5 \rfloor\) 以内。比如用了 31,000 Gas、退款计数 19,900 的交易，只能拿回 6,200。
5. 交易结束时，合约的瞬时存储会怎样？
   - [ ] 被复制进普通存储
   - [x] 被清空，下一笔交易看到的都是 0
   - [ ] 一直保留，直到合约自己清掉
   - [ ] 像 blob 一样保留 18 天
   > `TSTORE` 写入的值恰好活一笔交易（EIP-1153）。在交易内部，它在多次调用之间是保留的——所以锁必须由代码自己复位——但下一笔交易总是从 0 开始。
6. 一个代理合约的逻辑从第 1 版（`owner`、`price`）升级到在 `owner` *之前*加了 `bool paused` 的第 2 版。会出什么问题？
   - [ ] 没问题：代理会自动迁移数据
   - [ ] 升级交易会回滚
   - [ ] 只有 `paused` 的初值不对，`owner` 不受影响
   - [x] 第 2 版透过一张错位的地图读第 1 版的数据：`paused` 和 `owner` 都是从原先存旧 owner 地址的那个插槽里切出来的
   > 升级时存储不会移动，变的只是代码的地图。这里 `paused` 读到雷米地址的最后一个字节（非零，于是“已暂停”），`owner` 读到一个错位一个字节、无人控制的地址。升级只能追加变量，代理合约把自己的地址放在 EIP-1967 插槽里，逻辑合约才覆盖不到。

## @further
- [状态变量在存储中的布局（Solidity 文档）](https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html) —— 打包、映射、数组和字符串的精确规则。
- [EIP-2929：提高状态访问的 Gas 成本](https://eips.ethereum.org/EIPS/eip-2929) —— 冷访问（2,100）和热访问（100）的出处。
- [EIP-3529：削减退款](https://eips.ethereum.org/EIPS/eip-3529) —— 退款为什么被限制在五分之一。
- [EIP-1153：瞬时存储操作码](https://eips.ethereum.org/EIPS/eip-1153) —— `TLOAD`/`TSTORE`，自 Dencun 起上线。
- [EIP-1967：代理存储插槽](https://eips.ethereum.org/EIPS/eip-1967) 与 [ERC-7201：命名空间存储布局](https://eips.ethereum.org/EIPS/eip-7201) —— 可升级合约背后的特殊插槽。
- [EIP-8037：提高状态创建的 Gas 成本](https://eips.ethereum.org/EIPS/eip-8037) —— Glamsterdam 提出的重新定价（截至 2026 年 9 月尚未上线）。

## @next
我们知道萨姆的余额在哪儿了。可一次调用怎样告诉合约，要改*哪一笔*余额、改多少？每次调用到达时都是一串字节，就像萨姆那笔 68 字节的付款。[[abi-calldata]] 讲这些字节怎样拼出来、又怎样解开。
