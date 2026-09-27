---
id: deploy-upgrade
prereqs: accounts-state, transactions, storage-layout, events-logs
demo: deploy-upgrade
---

# 部署与升级：CREATE2、代理与不可变性

## @hook
HBR 还一个字节都没有的时候，它在 Base Sepolia 上的地址就已经定了：`0x4D68…Fc53`，也就是“雷米的地址 + 数字 0”哈希之后的最后 20 字节。部署就是这么可预测，而它留在那个地址上的代码永远改不了。可偏偏很多合约确实会变——靠的是代理合约，而谁握着代理的钥匙，谁就握着这个合约。

## @bridge
[[storage-layout]] 讲了合约把数据放在哪里，[[events-logs]] 讲了每条日志都盖着发出者合约的地址。这一课追问：代码最初是怎么到那个地址上去的？部署交易到底执行了什么？CREATE 和 CREATE2 怎样算出地址？“不可变”的代码又怎样在代理背后被替换？这一课落在第 ① 个观念：状态——代码是世界状态的一部分，只写一次；以及第 ③ 个观念：所有权——谁能升级合约，谁就拥有它的规则。

## @intuition
部署合约用的是一笔普通交易，只有一个古怪之处：它没有接收方。它的数据字段里装的是**初始化代码**（init code），一段 EVM 只执行一次的小程序。初始化代码完成构造函数描述的准备工作——往存储里写入初始值、固定不可变量——最后交出第二段程序：**运行时代码**（runtime code）。EVM 把运行时代码存到一个全新的地址上，从此每次调用这个地址，执行的都是它。之后谁也改不了它：EVM 里根本没有“替换代码”这条指令。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="一次部署：创建交易携带初始化代码，EVM 执行一次，返回的运行时代码存到新地址">
<defs><marker id="deploy-upgrade-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="150" height="100" rx="8" class="fx-box"/>
<text x="85" y="52" text-anchor="middle" class="fx-t-b">创建交易</text>
<text x="85" y="74" text-anchor="middle" class="fx-t-sm">to：（空）</text>
<text x="85" y="92" text-anchor="middle" class="fx-t-sm">data：初始化代码</text>
<text x="85" y="110" text-anchor="middle" class="fx-t-sm">+ 构造参数</text>
<line x1="160" y1="80" x2="186" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="190" y="30" width="150" height="100" rx="8" class="fx-hl"/>
<text x="265" y="52" text-anchor="middle" class="fx-t-b">EVM 执行一次</text>
<text x="265" y="74" text-anchor="middle" class="fx-t-sm">写入初始存储</text>
<text x="265" y="92" text-anchor="middle" class="fx-t-sm">嵌入不可变量</text>
<text x="265" y="110" text-anchor="middle" class="fx-t-sm">RETURN 运行时字节</text>
<line x1="340" y1="80" x2="366" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="370" y="30" width="150" height="100" rx="8" class="fx-box2"/>
<text x="445" y="52" text-anchor="middle" class="fx-t-b">检查</text>
<text x="445" y="74" text-anchor="middle" class="fx-t-sm">≤ 24,576 字节</text>
<text x="445" y="92" text-anchor="middle" class="fx-t-sm">不得以 0xEF 开头</text>
<text x="445" y="110" text-anchor="middle" class="fx-t-sm">每字节 200 Gas</text>
<line x1="520" y1="80" x2="546" y2="80" class="fx-line" marker-end="url(#deploy-upgrade-ah)"/>
<rect x="550" y="30" width="120" height="100" rx="8" class="fx-ok"/>
<text x="610" y="52" text-anchor="middle" class="fx-t-b">新账户</text>
<text x="610" y="74" text-anchor="middle" class="fx-t-sm">代码（固定）</text>
<text x="610" y="92" text-anchor="middle" class="fx-t-sm">存储</text>
<text x="610" y="110" text-anchor="middle" class="fx-t-sm">余额，nonce 1</text>
<text x="175" y="160" text-anchor="middle" class="fx-t-sm">21,000 + 32,000 + calldata</text>
<text x="175" y="176" text-anchor="middle" class="fx-t-sm">+ 每 32 字节初始化代码 2 Gas</text>
<text x="445" y="160" text-anchor="middle" class="fx-t-sm">代码存放费：200 × 运行时大小</text>
<text x="610" y="160" text-anchor="middle" class="fx-t-sm">地址：CREATE</text>
<text x="610" y="176" text-anchor="middle" class="fx-t-sm">或 CREATE2（②）</text>
<text x="340" y="202" text-anchor="middle" class="fx-t-hl">构造函数只存在于初始化代码里，永远不会再执行</text>
</svg>
<figcaption>图 1 · 一次部署。初始化代码执行一次，返回运行时代码，后者成为这个账户永久的代码。大部分费用是存放费：存下的每一个运行时字节 200 Gas。</figcaption>
</figure>

新地址从哪里来？有两种算法，都是纯粹的算术——不需要登记处，也不需要任何人协调：

- **CREATE**（每一笔部署交易，以及 `CREATE` 指令）把部署者的地址和它的 **nonce**（它发过的交易数）一起哈希。它像按顺序发放的门牌号：开发商盖的第一栋楼拿到 0 号。
- **CREATE2**（只有 `CREATE2` 指令，所以只能通过工厂合约）把工厂的地址、一个自选的 32 字节 **salt（盐）**和初始化代码的哈希放在一起哈希。它像提前递交图纸来预订地块：地块编号由谁递交、用什么标签、图纸长什么样唯一决定。

> [!REMI] HBR 诞生之前的地址
> 雷米在 Base Sepolia 上部署 HBR 时（见 [[deploy-token]]），那是这个账户在该链上的第一笔交易，nonce 为 0，所以 HBR 将住在 `createAddress(Remi, 0)` = `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`。雷米可以在部署之前就把这个地址写进游戏配置、空投脚本和文档。公式里根本没有链 ID，所以在任何一条链上，只要同一个账户用 nonce 0 部署，地址都一样。

> [!THINK] 雷米给萨姆那笔 0.005 ETH 的答谢转账，用掉了 Base 主网上的 nonce 0。HBR 还能落在 Base 主网的 `0x4D68…Fc53` 吗？
> 先猜，再点开答案。
> ---
> 用雷米的账户走 CREATE，不能了。nonce 只增不减，Base 上的 nonce 0 已经用掉，雷米在那里的下一次部署——雷米在 Base 上的第二笔交易——会落在 `createAddress(Remi, 1)` = `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`。事情正是这样发展的：**主网 HBR 住在 `0x81e2…DB18`**，测试网那份留在 `0x4D68…Fc53`；之后所有讲 Base 主网上 Harbor 的课（资金池、DAO、空投）用的都是 `0x81e2…DB18`。想在每条链上都用同一个地址的团队，通常用两种办法避开这个坑：一个**全新的、只用来部署**、别的什么都不发的专用部署密钥，让它在每条链上的 nonce 都对得上；或者通过一个在每条链上地址都相同的**工厂合约走 CREATE2**。Harbor 的主网部署过程见 [[deploy-token]]。

永远改不了的代码是一种优点：HBR 的持有人读一遍代币合约，就永远知道它的规则。它也是一种风险：bug 同样是永久的。标准的逃生口是**代理合约**（proxy）：一个小合约，自己保管存储和余额，把每次调用用 `DELEGATECALL` 转发给另一个**实现合约**（implementation，也叫逻辑合约）——意思是“执行那段代码，但用我的存储”。要升级，管理员把代理指向一个新的实现合约；地址、余额和数据都原地不动。**一个可升级合约的可信程度，恰好等于控制那个指针的人的可信程度。**

这一课拆成六块：

- ① 初始化代码、运行时代码，以及部署的花费
- ② 两个地址公式：CREATE 与 CREATE2
- ③ 代理：`DELEGATECALL` 与 EIP-1967 插槽
- ④ 几种模式：透明代理、UUPS、信标、钻石、克隆
- ⑤ 会出什么错：冲突、初始化函数、SELFDESTRUCT、管理员密钥
- ⑥ 现状（2026 年）与不可变性的取舍

## @mechanics

### ① 初始化代码、运行时代码，以及部署的花费

部署交易的 `to` 字段为空；它的数据就是初始化代码，构造参数只是 ABI 编码后接在后面的字节。EVM 以 nonce 1 创建这个账户（EIP-161），在这个账户的上下文里执行初始化代码，把代码用 `RETURN` 返回的内容当作运行时代码。对这段输出有三条规则：不能以字节 `0xEF` 开头，因为 EIP-3541 保留了这个前缀（今天 EIP-7702 的委托标记 `0xef0100` 用的就是它）；不能超过 **24,576 字节**（EIP-170）；而且每个字节存下来都要付 Gas。初始化代码本身最长 49,152 字节（EIP-3860）。总 Gas 是

$$
\begin{aligned}
g_{\text{deploy}} = {} & 21{,}000 + 32{,}000 + g_{\text{data}} + 2\left\lceil \tfrac{|\text{init}|}{32} \right\rceil \\
& + g_{\text{init}} + 200\,|\text{runtime}|
\end{aligned}
$$

其中 21,000 是每笔交易的基础费，32,000 是创建附加费，\(g_{\text{data}}\) 是初始化代码作为 calldata 的费用（非零字节 16 Gas，零字节 4 Gas），\(2\lceil |\text{init}|/32 \rceil\) 是 EIP-3860 按每 32 字节一个字收的初始化代码费，\(g_{\text{init}}\) 是初始化代码执行时烧掉的 Gas，\(200\,|\text{runtime}|\) 是代码存放费——存下的每一个运行时代码字节 200 Gas。

> [!EXAMPLE] 部署 HarborShopV1（第 ④ 部分的合约）
> 用 solc 0.8.37 编译（开启优化器，200 runs），它的初始化代码 2,484 字节，其中 2,349 个非零；运行时代码 2,235 字节。在教学 EVM 里执行这段初始化代码烧掉 24,057 Gas（主要是一个新存储插槽和一条日志）。合计：\(21{,}000 + 32{,}000 + 38{,}124 + 156 + 24{,}057 + 200 \times 2{,}235 = 562{,}337\) Gas，其中存放费 447,000，占 79%。按雷米那笔转账用的 Base 示意价格 0.006 gwei 算，就是 \(562{,}337 \times 0.006 \text{ gwei} \approx 0.0000034\) ETH——按示意价 2,700 美元算不到 1 美分。按 L1 清闲时约 0.1 gwei 的价格，约 0.000056 ETH，约 15 美分；要是在 2021 年高峰期的 50 gwei，则约 0.028 ETH。一个满尺寸的合约，光存放费就要 \(24{,}576 \times 200 = 4{,}915{,}200\) Gas。

Solidity 的 `constructor` 只存在于初始化代码里：它不会出现在运行时代码中，也永远不能再次执行。声明为 `immutable` 的值在初始化时算好，直接写进运行时字节，所以读它只要 3 Gas，而读一次存储要 2,100 Gas。

### ② 两个地址公式：CREATE 与 CREATE2

$$
\text{addr}_{\text{CREATE}} = \text{keccak256}\big(\text{rlp}([\text{sender}, \text{nonce}])\big)[12{:}32]
$$

其中 rlp 是 [[transactions]] 里讲过的以太坊字节编码，sender 是部署者（发送创建交易的外部账户，或执行 `CREATE` 的合约），nonce 是它当时的 nonce，\([12{:}32]\) 表示“32 个字节里只留最后 20 个”。

$$
\begin{aligned}
\text{addr}_{\text{CREATE2}} = \text{keccak256}\big(& \texttt{0xff} \,\|\, \text{deployer} \,\|\, \text{salt} \\
& \|\, \text{keccak256}(\text{init})\big)[12{:}32]
\end{aligned}
$$

其中 \(\|\) 表示把字节拼接起来，deployer 是执行 `CREATE2` 的合约，salt 是它任选的 32 字节值，init 是完整的初始化代码（包括构造参数）。开头的 `0xff` 字节保证这段输入永远不可能等于某个 `[sender, nonce]` 的 RLP 编码，于是两种算法永远不会哈希到同一串字节。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="CREATE 哈希发送方和 nonce；CREATE2 哈希 0xff、工厂、salt 和初始化代码的哈希">
<defs><marker id="deploy-upgrade-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="165" y="20" text-anchor="middle" class="fx-t-b">CREATE</text>
<text x="505" y="20" text-anchor="middle" class="fx-t-b">CREATE2</text>
<rect x="30" y="34" width="130" height="34" rx="6" class="fx-hl"/><text x="95" y="56" text-anchor="middle" class="fx-t-sm">发送方 0xF4Fc…0fd8</text>
<rect x="170" y="34" width="130" height="34" rx="6" class="fx-ok"/><text x="235" y="56" text-anchor="middle" class="fx-t-sm">nonce 0</text>
<rect x="360" y="34" width="50" height="34" rx="6" class="fx-box2"/><text x="385" y="56" text-anchor="middle" class="fx-t-sm">0xff</text>
<rect x="416" y="34" width="84" height="34" rx="6" class="fx-hl"/><text x="458" y="56" text-anchor="middle" class="fx-t-sm">工厂</text>
<rect x="506" y="34" width="70" height="34" rx="6" class="fx-ok"/><text x="541" y="56" text-anchor="middle" class="fx-t-sm">salt</text>
<rect x="582" y="34" width="90" height="34" rx="6" class="fx-gold"/><text x="627" y="56" text-anchor="middle" class="fx-t-sm">H(初始化代码)</text>
<line x1="165" y1="68" x2="165" y2="96" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<line x1="515" y1="68" x2="515" y2="96" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<rect x="60" y="100" width="210" height="34" rx="6" class="fx-box"/><text x="165" y="122" text-anchor="middle" class="fx-t-sm">rlp → keccak256 → 后 20 字节</text>
<rect x="410" y="100" width="210" height="34" rx="6" class="fx-box"/><text x="515" y="122" text-anchor="middle" class="fx-t-sm">拼接 → keccak256 → 后 20 字节</text>
<line x1="165" y1="134" x2="165" y2="162" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<line x1="515" y1="134" x2="515" y2="162" class="fx-line" marker-end="url(#deploy-upgrade-ah2)"/>
<rect x="60" y="166" width="210" height="34" rx="6" class="fx-box2"/><text x="165" y="188" text-anchor="middle" class="fx-t-b">0x4D68…Fc53（HBR）</text>
<rect x="410" y="166" width="210" height="34" rx="6" class="fx-box2"/><text x="515" y="188" text-anchor="middle" class="fx-t-b">0x7c38…437a</text>
<text x="165" y="226" text-anchor="middle" class="fx-t-sm">取决于历史：之前发过几笔交易</text>
<text x="515" y="226" text-anchor="middle" class="fx-t-sm">取决于内容：谁、哪个 salt、哪段代码</text>
<line x1="340" y1="30" x2="340" y2="236" class="fx-line-muted fx-dash"/>
</svg>
<figcaption>图 2 · 两种算法。两者都不含链 ID。CREATE 跟着部署者的历史（它的 nonce）走；CREATE2 跟着内容（工厂、salt、初始化代码）走，所以不管部署者还做过什么，都能事先算出、并在各条链上重复出同一个地址。</figcaption>
</figure>

> [!EXAMPLE] 两个公式，逐字节算一遍
> **CREATE。**`rlp([Remi, 0])` 共 23 字节：`0xd6`（一个 22 字节的列表）、`0x94`（一个 20 字节的字符串）、雷米地址的 20 个字节，以及 `0x80`（nonce 0 编码为空字符串）。它的 keccak256 是 `0x1e81c7cfa09c91c396cdf227` 后面接 `4d6865ed…e6fcfc53`；丢掉前 12 字节，就得到 HBR 在 Base Sepolia 上的地址 `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`。换成 nonce 1，RLP 最后一个字节变成 `0x01`，地址变成 `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`——这就是 HBR 在 Base 主网上的地址。
> **CREATE2。**部署者 `0x4e59…956C`（一个被广泛使用的确定性部署工厂），salt = keccak256("harbor-v1") = `0xc287…9fb5`，初始化代码 = 演示里那段 62 字节的计数器，它的 keccak256 是 `0x859f…46c2`。结果：`0x7c3874D224dB96Be22d7371927c76B8f5784437a`，在每一条有这个工厂的链上都一样。把初始化代码里的构造参数从 0 改成 1，地址就变成 `0xFbD0…3eB5`。

CREATE2 带来的可能：

- **反事实地址（counterfactual address）。**地址在部署之前就已知，可以先收钱，等到第一次使用时才部署。ERC-4337 智能账户正依赖这一点：新玩家的账户地址早已存在——可以显示、可以充值、可以接收空投——而账户合约要到玩家的第一笔交易才部署（见 [[account-abstraction]]）。
- **多条链上同一个地址。**这需要每条链上的工厂地址、salt 和初始化代码都相同。工厂本身也得先到达各链的同一个地址。Foundry 默认使用的那个确定性部署工厂，是用一笔预先签好、不带链 ID 的传统交易创建的，发送方是一个一次性地址，没有人知道它的私钥，因此任何人都可以在一条新链上重放这笔一模一样的交易。已排进 Glamsterdam 的 EIP-7997 打算把一个确定性工厂直接做成协议预置合约。
- **按内容唯一。**构造参数、编译器版本或设置有一点不同，初始化代码就不同，地址也就不同。同一个工厂、同一个 salt、同一段初始化代码只能部署一次：第二次会发现地址上已经有代码，`CREATE2` 返回 0（在下面的演示里试试）。

**同一个地址，不等于同一个合约。**一条链上的地址，说明不了另一条链上同一地址的任何事：那里可能是空的，可能是别的代码，也可能属于抢先在那里部署的人。往“另一条链上的同一个地址”转钱之前，先看看那里实际放着什么代码。

### ③ 代理：DELEGATECALL 与 EIP-1967 插槽

`DELEGATECALL` 在调用者的上下文里运行另一个合约的代码：用调用者的存储、调用者的地址，保留原来的 `msg.sender` 和 `msg.value`。代理合约的回退函数（fallback）只做一件事——复制 calldata，`DELEGATECALL` 实现合约，再把对方返回或回滚的内容原样传回。由于逻辑是在代理的存储上运行的，所有状态和余额都留在代理里，每一个事件也都以代理的地址发出（见 [[events-logs]]）。

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="代理保管存储，用 DELEGATECALL 把调用转发给逻辑合约；管理员可以修改指针">
<defs><marker id="deploy-upgrade-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="80" width="110" height="44" rx="8" class="fx-box"/>
<text x="65" y="100" text-anchor="middle" class="fx-t-b">雷米</text>
<text x="65" y="116" text-anchor="middle" class="fx-t-sm">setPrice(…)</text>
<line x1="120" y1="102" x2="176" y2="102" class="fx-line" marker-end="url(#deploy-upgrade-ah3)"/>
<rect x="180" y="30" width="220" height="170" rx="10" class="fx-hl"/>
<text x="290" y="52" text-anchor="middle" class="fx-t-b">代理（用户认识的地址）</text>
<rect x="194" y="64" width="192" height="26" rx="5" class="fx-box"/><text x="202" y="81" class="fx-t-sm">插槽 0 · owner = 雷米</text>
<rect x="194" y="94" width="192" height="26" rx="5" class="fx-box"/><text x="202" y="111" class="fx-t-sm">插槽 1 · price = 25,000,000</text>
<rect x="194" y="124" width="192" height="26" rx="5" class="fx-box2"/><text x="202" y="141" class="fx-t-sm">插槽 0x3608…2bbc · → V1</text>
<text x="290" y="172" text-anchor="middle" class="fx-t-sm">存储 · 余额 · 事件</text>
<text x="290" y="188" text-anchor="middle" class="fx-t-sm">回退函数：DELEGATECALL</text>
<line x1="400" y1="102" x2="486" y2="102" class="fx-line-hl" marker-end="url(#deploy-upgrade-ah3)"/>
<text x="443" y="94" text-anchor="middle" class="fx-t-sm">DELEGATECALL</text>
<rect x="490" y="72" width="180" height="60" rx="8" class="fx-box2"/>
<text x="580" y="96" text-anchor="middle" class="fx-t-b">HarborShopV1</text>
<text x="580" y="114" text-anchor="middle" class="fx-t-sm">只有代码（逻辑）</text>
<rect x="490" y="160" width="180" height="46" rx="8" class="fx-box"/>
<text x="580" y="180" text-anchor="middle" class="fx-t-b">HarborShopV2</text>
<text x="580" y="196" text-anchor="middle" class="fx-t-sm">新逻辑，同样的布局</text>
<line x1="386" y1="137" x2="486" y2="178" class="fx-line-bad fx-dash" marker-end="url(#deploy-upgrade-ah3)"/>
<rect x="10" y="212" width="370" height="40" rx="8" class="fx-area-bad"/>
<text x="195" y="236" text-anchor="middle" class="fx-t-bad">管理员（多签 → 时间锁）改写指针 = 升级</text>
</svg>
<figcaption>图 3 · 代码来自逻辑合约，但存储、余额、地址和事件都属于代理。改一个字——实现合约指针——就改变了所有使用这个地址的人所面对的规则。</figcaption>
</figure>

代理必须记住实现合约在哪里，而这个指针绝不能和实现合约声明的变量撞车——实现合约会把代理的插槽 0、1、2 …… 当成自己的来写。EIP-1967 规定了标准的、不会冲突的插槽：

$$
s = \text{keccak256}(\text{label}) - 1
$$

其中 label 是一个固定字符串，减法把哈希当作 256 位整数来做。对 `"eip1967.proxy.implementation"`，插槽是 `0x3608…2bbc`（哈希本身以 `…2bbd` 结尾）；`"eip1967.proxy.admin"` 是 `0xb531…6103`，`"eip1967.proxy.beacon"` 是 `0xa3f0…3d50`。减 1 之后的数没有已知的 keccak256 原像，所以 Solidity 的映射项和动态数组元素——它们的插槽都是 keccak256 的输出（见 [[storage-layout]]）——永远不可能落到这里。区块浏览器读这些插槽来提供“作为代理读取”（Read as Proxy），标准的 `Upgraded(address indexed implementation)` 事件则告诉索引器指针什么时候变了。

实现合约自己的变量，也越来越多地放进命名空间。OpenZeppelin v5 使用 ERC-7201 命名空间存储：

$$
s = \text{keccak256}\big(\text{keccak256}(\text{id}) - 1\big) \mathbin{\&} \lnot\,\texttt{0xff}
$$

其中 id 是命名空间的名字，内层结果先按 256 位整数做 ABI 编码再做外层哈希，最后的掩码把最低一个字节清零，好让一个最多 256 个插槽的结构体放得进这个命名空间。对 OpenZeppelin 的 `Initializable`（id 为 `openzeppelin.storage.Initializable`），公式给出 `0xf0c5…6a00`；Solidity 0.8.35 新增了内置函数 `erc7201(...)`，在编译时算出它。

现在在教学 EVM 里，让一个朴素代理和一个 EIP-1967 代理同台较量。下面的委托调用、存储写入和 Gas 都是真实执行的结果：

::demo[deploy-upgrade-proxy]

### ④ 几种模式：透明代理、UUPS、信标、钻石、克隆

| 模式 | 升级函数放在哪里 | 优点 | 典型风险 |
|---|---|---|---|
| 透明代理（OZ `TransparentUpgradeableProxy`） | 在代理里；只有管理员（一个 `ProxyAdmin` 合约）能调用 | 管理员和用户永远不会误触对方的函数 | 每次调用多一次管理员检查 |
| UUPS（ERC-1822，OZ `UUPSUpgradeable`） | 在实现合约里（`upgradeToAndCall`） | 代理精简，调用更便宜 | 升级到一个没有升级函数的逻辑合约，代理就永远冻住了 |
| 信标（Beacon） | 所有代理都向同一个信标合约询问实现地址 | 一步升级成千上万个代理 | 一把钥匙控制所有代理 |
| 钻石（ERC-2535） | 一张表把每个函数选择器映射到一个“切面”合约 | 模块化，突破单个合约的大小上限 | 很难审计 |
| 最小克隆（ERC-1167） | 没有：45 字节的代理，实现地址写死 | 复制成本极低 | 不能升级，这是有意设计 |

Harbor 网店卖的就是萨姆花 25 USDC 买的那种抢先体验通行证。价格、商品和付款方式都会变，所以它写成 UUPS 逻辑合约：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Initializable} from
    "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import {UUPSUpgradeable} from
    "@openzeppelin/contracts/proxy/utils/UUPSUpgradeable.sol";

/// @title HarborShopV1: sells early-access passes (UUPS logic)
contract HarborShopV1 is Initializable, UUPSUpgradeable {
    error NotOwner(address caller);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);

    address public owner; // slot 0
    uint256 public price; // slot 1, in USDC base units

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers(); // the logic copy can never be set up
    }

    /// @notice Runs once, through the proxy, instead of a constructor
    function initialize(address owner_, uint256 price_)
        external initializer
    {
        (owner, price) = (owner_, price_);
    }

    /// @notice The owner sets a new pass price
    function setPrice(uint256 newPrice) external {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }

    /// @dev UUPS: the upgrade check lives in the logic contract
    function _authorizeUpgrade(address) internal view override {
        if (msg.sender != owner) revert NotOwner(msg.sender);
    }
}
```

部署它需要两个合约，而且初始化函数在代理自己的部署交易里就执行掉了，谁也没机会抢先调用 `initialize`：

```solidity
// fragment: deploy the logic, then the proxy, initialised atomically
HarborShopV1 logic = new HarborShopV1();
ERC1967Proxy proxy = new ERC1967Proxy(
    address(logic),
    abi.encodeCall(HarborShopV1.initialize, (remi, 25_000_000))
);
// from now on, talk to the proxy's address only
HarborShopV1 shop = HarborShopV1(address(proxy));
```

### ⑤ 会出什么错：冲突、初始化函数、SELFDESTRUCT、管理员密钥

**存储冲突。**有两种。一种是代理自己的变量放在普通插槽里——演示里的朴素代理把指针放在插槽 1，第一次 `setPrice` 就把它覆盖了。另一种是升级时调换了实现合约变量的顺序：

```solidity
// fragment: HarborShopV2 storage, wrong and right
// WRONG: a new variable inserted in the middle
address public owner;       // slot 0
uint256 public discountBps; // slot 1  <- reads V1's price
uint256 public price;       // slot 2  <- reads 0: passes are free
// RIGHT: append only
address public owner;       // slot 0
uint256 public price;       // slot 1  (unchanged)
bool public paused;         // slot 2  (new)
```

在错误的 V2 里，`discountBps` 读到的是旧价格——25,000,000 个基点，也就是 250,000% 的折扣——而 `price` 读到的是空插槽，于是每张通行证都免费。OpenZeppelin 的升级插件会在升级前比对存储布局，拒绝不兼容的版本；命名空间存储（见 ③）则把大部分风险从根上去掉了。

**初始化函数。**代理永远不会执行实现合约的构造函数，所以可升级合约改用一个只能执行一次的 `initialize` 函数。忘了加这道锁，或者让实现合约本身一直处于未初始化状态，代价曾经极其惨重。

> [!HISTORY] Parity，2017 年：两次没关好的初始化函数
> 2017 年 7 月，Parity 多签钱包的 `initWallet` 可以通过钱包那个“什么都转给 `delegatecall`”的回退函数被再次调用；攻击者把自己设成了所有者，拿走了 153,037 ETH（当时约 3,000 万美元）。2017 年 11 月，有人对所有 Parity 钱包共同委托的那个**共享库合约**本身调用了初始化函数，成了它的所有者，然后让它自毁。所有指向这个库的钱包都变成了“砖头”；OpenZeppelin 统计被冻结的 ETH 超过 500,000 枚。今天的防线只是实现合约构造函数里的一行：`_disableInitializers()`。

**EIP-6780 之后的 SELFDESTRUCT。**自 Dencun 升级（2024 年 3 月 13 日）起，`SELFDESTRUCT` 只有在创建该合约的同一笔交易里执行时，才会删除合约的代码和存储；否则它只是把合约里的 ETH 转走。由此带来两个结果：Parity 式的“杀掉库合约”不再能抹掉代码；**变形合约**（metamorphic contract）——用 CREATE2 部署、自毁、再在同一地址部署另一段代码——在跨交易的情况下也不再可行。在今天的以太坊上，地址背后的代码只能通过代理指针或 EIP-7702 委托来改变（见 [[account-abstraction]]）。

**管理员密钥。**一次升级可以改变一切，所以能升级的那把钥匙**就是**这个合约：

- **Nomad（2022 年 8 月 1–2 日）。**一次例行升级把跨链桥 Replica 合约的可信根初始化成了 `0x00`，于是任何消息都算“已证明”；攻击者和一大群跟风者在大约 2.5 小时内卷走了约 1.9 亿美元。
- **Bybit（2025 年 2 月 21 日）。**签名人在屏幕上看到的是一笔例行转账，实际批准的载荷却是一个 `delegatecall`，把 Bybit 的 Safe 换成了恶意实现。约 14.4–15 亿美元，史上最大的一次盗窃。
- **Drift（2026 年 4 月 1 日）。**管理权握在一个 2/5 多签手里，**没有任何时间锁**；一场持续数月的社会工程攻击拿下了贡献者的密钥之后，约 2.85 亿美元损失。

**时间锁**（timelock）让每一次升级先公开等待一段时间才生效，给用户留出离场的窗口：

$$
T_{\text{lock}} > t_{\text{detect}} + t_{\text{exit}}
$$

其中 \(T_{\text{lock}}\) 是从宣布升级到执行升级之间的延迟，\(t_{\text{detect}}\) 是用户或监控者发现并看懂它所需的时间，\(t_{\text{exit}}\) 是他们撤出资金所需的时间。Harbor 网店设 48 小时的时间锁：如果识破一次恶意升级要 12 小时，撤出要 1 小时，那么 \(48 > 12 + 1\)，用户来得及离开。时间锁为零——就像 Drift——这个不等式对任何诚实用户都不成立。[[opsec]] 会设计 Harbor 的管理员架构（多签 → 时间锁 → 合约）；[[l2-landscape]] 会在 L2BEAT 的阶段划分里看到同一个不等式。

### ⑥ 现状（2026 年）与不可变性的取舍

> [!FACT] 部署与升级（截至 2026 年 9 月）
> - **大小上限。**主网仍把合约代码限制在 24,576 字节。Glamsterdam 的 EIP-7954 会把它提高到 64 KiB（65,536 字节），初始化代码提高到 128 KiB。Glamsterdam 尚未上线：它将于 2026 年 10 月 6 日在 Sepolia 激活，主网目标是 2026 年第四季度，尚无具体日期。
> - **确定性部署。**Glamsterdam 还排进了 EIP-7997——一个确定性工厂预置合约。OpenZeppelin Contracts 5.7.0（GitHub 发布于 2026 年 7 月 29 日；截至 9 月 27 日 npm 的 `latest` 仍是 5.6.1）新增了 `Create3` 库。
> - **工具。**Solidity 0.8.35（2026 年 4 月 29 日）新增了内置函数 `erc7201(...)`；最新编译器是 0.8.37（2026 年 9 月 10 日）。
> - **SELFDESTRUCT** 自 Dencun（2024 年 3 月 13 日）起按 EIP-6780 的规则运行。

> [!REMI] 两个合约，两种策略
> 雷米决定让 HBR 保持**不可变**：1 亿枚 HBR 的固定总量，只有在没人能事后把一个 `mint` 函数“升级”进去时才可信；持有人应该读一遍代币合约就能放心。网店放在一个 **UUPS 代理**后面，因为价格和商品会变——但升级权属于一个多签，外加 48 小时的时间锁，Harbor 的索引器对每一个 `Upgraded` 事件都会拉响警报。

把取舍说白了：不可变性给用户确定性，也拿掉了最危险的那把钥匙，但 bug 会变成永久的，修复只能迁移到新地址。可升级性让团队能打补丁、加功能，代价是一个常驻的信任假设，它的强度只取决于钥匙、延迟和监控。常见的路径是：先以可升级的形式上线，把管理员架构加固，等代码经受住考验之后，再延长时间锁或干脆放弃升级权。无论选哪条路，都要在文档里说清楚——用户有权知道谁能改规则。

## @analogy
合约是一艘在船坞里造出来的船。施工方案（初始化代码）只用一次；漂出船坞的（运行时代码）才是船本身，船体在海上再也不能重建。港口登记号（地址）有两种来法：一种按船厂的订单顺序分配——船厂造的第五艘船拿到 5 号（CREATE，靠 nonce）；另一种是提前把精确的图纸用自选的标签备案（CREATE2），于是龙骨还没铺，任何人就都能算出这个号码。

代理合约则是一艘船体、货物和登记号都不动、只有船长可以换的船。乘客照旧在同一个泊位登上同一艘船，变的只是掌舵的人。前提是每一任新船长都按老顺序读货物清单——请来一个把 2 号货箱当成 1 号的船长，货就全贴错了标签（存储冲突）。而谁有权任命船长，谁实际上就拥有这艘船：如果任命在深夜秘密完成，乘客醒来时可能已经驶向一个自己从没同意过的地方。时间锁就是这样一条规矩：新船长的名字必须提前两天贴在码头上，信不过的人可以先下船。

类比失效的地方：真的船长会随机应变，而逻辑合约只做代码写明的事，一步不多。再者，真实的登记号由一个你必须信任的机构发放，合约地址却是任何人都能用公开的输入算出来的——没有机构，也不需要谁批准。

## @misconceptions
- **“智能合约不可变，所以这个代币不会变。”** —— 只有当它不在代理后面时才成立。去查 EIP-1967 的实现插槽，或看浏览器上的代理标记；一个可升级的代币可以被彻底改掉。
- **“两条链上的同一个地址就是同一个合约。”** —— 只有用同样的输入在那里部署过才是。它可能是空的、是别的代码，或者属于别人；转钱之前先检查。
- **“CREATE2 地址取决于部署者的 nonce。”** —— 它只取决于工厂的地址、salt 和初始化代码的哈希。与 nonce 无关，恰恰是它的意义所在。
- **“实现合约的构造函数会把代理设置好。”** —— 构造函数只在实现合约自己部署时执行。代理用的是 `initialize` 函数，最好就在部署代理的同一笔交易里调用。
- **“SELFDESTRUCT 会删除合约。”** —— 自 EIP-6780（2024 年 3 月）起，只有在创建合约的同一笔交易里执行才会删除；否则它只是把 ETH 转走。
- **“可升级总是更安全，因为 bug 可以修。”** —— 升级密钥往往才是最大的攻击面：Bybit 和 Drift 都是栽在管理权上，而不是逻辑代码里的 bug。

## @takeaways
- 部署时初始化代码执行一次，返回的运行时代码成为账户永久的代码，每字节 200 Gas，今天最多 24,576 字节。
- CREATE 地址是 keccak256(rlp([sender, nonce]))，跟着部署者的历史走；CREATE2 地址哈希 0xff、工厂、salt 和初始化代码哈希，跟着内容走，可以事先算出并在各链上重复。
- HBR 在 Base Sepolia 上位于 createAddress(Remi, 0) = 0x4D68…Fc53；在 Base 主网上，nonce 0 已经给了答谢转账，所以它位于 createAddress(Remi, 1) = 0x81e2…DB18。想在每条链上用同一个地址，需要一个在各链上 nonce 一致的全新部署密钥，或者 CREATE2 工厂。
- 代理保管存储、用 DELEGATECALL 转发调用；EIP-1967 插槽（keccak256(label) − 1）和“只在末尾追加”的布局防止冲突，初始化函数必须锁住。
- 可升级性是一个信任假设：用多签加时间锁保护指针，时间锁要长到用户来得及发现并撤离。

## @quiz
1. 雷米用一笔普通的创建交易部署合约时，合约地址由哪些输入决定？
   - [ ] 雷米的地址、链 ID 和初始化代码的哈希
   - [x] 雷米的地址和雷米当时的 nonce
   - [ ] 初始化代码的哈希和雷米选的一个 salt
   - [ ] 区块号和交易在区块中的序号
   > CREATE 只哈希 rlp([sender, nonce])，别的一概不管：没有链 ID，没有代码，没有区块数据。所以同一个账户用同一个 nonce 在每条链上得到同一个地址，而一个用掉的 nonce 永远找不回来。
2. Harbor 在 Base 和 Arbitrum 上，用同一个 CREATE2 工厂、同一个 salt 部署同一份网店逻辑，但在 Arbitrum 上给构造函数传了一个不同的 owner 地址。结果如何？
   - [ ] 两次部署落在同一个地址，因为 salt 相同
   - [ ] Arbitrum 上的部署因地址冲突而失败
   - [x] 两个地址不同，因为构造参数是 CREATE2 所哈希的初始化代码的一部分
   - [ ] 两个地址不同，因为 CREATE2 包含链 ID
   > CREATE2 哈希的是 keccak256(初始化代码)，而构造参数接在初始化代码后面。改一个参数，地址就变；链 ID 不起任何作用。
3. 一个朴素代理把实现合约地址存在插槽 1，而实现合约在插槽 0 声明 `owner`、在插槽 1 声明 `price`。雷米通过代理调用 `setPrice(25,000,000)`。接下来会怎样？
   - [ ] 价格被安全存下；代理和实现合约的存储是分开的
   - [ ] 调用回滚，因为代理会保护插槽 1
   - [ ] 更新的是实现合约自己的存储
   - [x] 代理的指针变成 0x…017d7840；之后的调用都被转发到一个没有代码的地址，悄无声息地什么也不做
   > 通过 DELEGATECALL，逻辑写的是代理的存储，于是它的 `price` 落在了代理的指针上。调用一个没有代码的地址会“成功”并且什么也不返回——代理实际上成了砖头。EIP-1967 的哈希插槽就是为了防止这种事。
4. 为什么 EIP-1967 的实现插槽是 keccak256("eip1967.proxy.implementation") 减 1，而不是哈希本身？
   - [x] 这样它没有已知的 keccak256 原像，任何映射或动态数组的插槽都不可能撞上它
   - [ ] 这样它能装进 255 位
   - [ ] 因为 EVM 的插槽编号从 1 开始
   - [ ] 为了让读这个插槽更便宜
   > 映射和动态数组的插槽都是已知输入的 keccak256 输出。“某个哈希减 1”这样的插槽没有已知原像，Solidity 算出来的任何插槽都不会意外落到它上面。
5. 一个团队把 UUPS 代理升级到一个忘了继承 `UUPSUpgradeable` 的新实现。后果是什么？
   - [ ] 没有影响；代理保留着自己的升级函数
   - [x] 代理再也无法升级，因为升级函数原本就在实现合约里
   - [ ] 所有存储被清空
   - [ ] 代理会自动退回到上一个实现
   > 在 UUPS 里，升级函数是逻辑合约的一部分。去掉它，就再也没有任何代码路径能改指针——所以 OpenZeppelin 的 `upgradeToAndCall` 会检查新实现本身是否兼容 UUPS。
6. 在 EIP-6780 之后，一年前部署的合约执行 `SELFDESTRUCT` 会怎样？
   - [ ] 和以前一样，删除它的代码和存储
   - [ ] 让整笔交易回滚
   - [x] 把合约里的 ETH 转给目标地址，但代码和存储原封不动
   - [ ] 删除代码但保留存储
   > 自 Dencun 起，只有在创建合约的同一笔交易里执行 `SELFDESTRUCT` 才会删除。这终结了“杀掉库合约”式的变砖，也终结了在同一地址重新部署不同代码的变形合约。

## @further
- [EIP-1014：Skinny CREATE2](https://eips.ethereum.org/EIPS/eip-1014) —— CREATE2 公式，以及 0xff 前缀为什么存在。
- [EIP-1967：代理存储插槽](https://eips.ethereum.org/EIPS/eip-1967) —— 标准的实现、管理员、信标插槽及其事件。
- [ERC-7201：命名空间存储布局](https://eips.ethereum.org/EIPS/eip-7201) —— OpenZeppelin v5 使用的命名空间公式。
- [EIP-6780：SELFDESTRUCT 仅限同一交易](https://eips.ethereum.org/EIPS/eip-6780) —— 终结变形合约的那次 Dencun 改动。
- [OpenZeppelin Contracts 5.x：代理](https://docs.openzeppelin.com/contracts/5.x/api/proxy) —— 透明代理、UUPS、信标和 ERC-1167 克隆，以及各自的注意事项。
- [OpenZeppelin：Parity 钱包漏洞再现](https://www.openzeppelin.com/news/parity-wallet-hack-reloaded) —— 一个未初始化的库合约怎样冻结了钱包。
- [EIP-7954（合约大小上限提高到 64 KiB）](https://eips.ethereum.org/EIPS/eip-7954) —— Glamsterdam 中放大合约和初始化代码的提案。

## @next
代理让一个地址在代码改变时保住自己的身份。现在把这个想法用到你最重要的那个地址上：你的钱包。如果一个账户能自己决定什么算有效签名、谁替它付 Gas、丢了钥匙怎么找回，会怎样？EIP-7702 真的把一个指针——`0xef0100` 加上一个实现合约地址——写进了普通账户。[[account-abstraction]] 打开智能钱包。
