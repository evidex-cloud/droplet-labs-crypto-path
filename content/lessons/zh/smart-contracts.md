---
id: smart-contracts
prereqs: accounts-state, transactions, gas-eip1559, tx-lifecycle
demo: smart-contracts
---

# 智能合约：住在链上的程序

## @hook
游戏还没做出来，萨姆就想花 25 USDC 买一张通行证。萨姆凭什么相信雷米？智能合约给出第三条路：把钱放进一段由成千上万台计算机以完全相同的方式运行的程序里——谁也掰不弯它，雷米也不行。

## @bridge
在 [[tx-lifecycle]] 里，我们跟着雷米的交易从钱包一路走进区块；[[accounts-state]] 说明了世界状态是一张“地址 → 账户”的表，其中有些账户带着代码。这一课就打开这些账户：合约是住在某个地址上的代码、存储和余额，每当有交易调用它，每个节点都以完全相同的方式运行它。这一课落在第 ① 个观念：状态——合约就是共享状态里的一小块，外加改变它的规则；同时触及第 ③ 个观念：所有权——由代码决定谁能动什么。

## @intuition
先想想萨姆到底在买什么。雷米的航海游戏 Harbor（港湾）还在开发，萨姆今天付钱，买的是一张以后才交付的抢先体验通行证。这件事有三种安排方式：

1. **相信雷米。** 萨姆把 25 USDC 直接转给雷米。雷米要是消失了，钱就没了。
2. **相信中间人。** 让一个众筹平台代管这笔钱。行得通，但平台要抽成、能冻结账户，萨姆还得相信平台。
3. **相信一段人人都能读的程序。** 萨姆把钱转进一个**智能合约**（smart contract）——一段存放在区块链上的程序。它的规则写着：钱先锁住，直到雷米交付、萨姆确认；七天内没交付，萨姆可以把钱取回。

第三条路是新东西。这段程序不跑在任何人掌控的服务器上。它像一个账户一样待在共享状态里的某个地址上，每当有交易调用它，网络里的**每一个节点**都会把它运行一遍。上世纪九十年代提出“智能合约”一词的计算机科学家尼克·萨博（Nick Szabo）拿自动售货机作比：规则装在机器里，你不必信任店主。

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="合约账户与普通账户并排">
<defs><marker id="smart-contracts-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="54" width="176" height="120" rx="10" class="fx-box"/>
<rect x="16" y="54" width="176" height="34" rx="10" class="fx-hl"/><text x="104" y="76" text-anchor="middle" class="fx-t-b">萨姆 · 外部账户</text>
<text x="30" y="110" class="fx-t">nonce、ETH 余额</text>
<text x="30" y="132" class="fx-t-sm">由私钥控制</text>
<text x="30" y="152" class="fx-t-sm">没有代码，没有存储</text>
<line x1="192" y1="114" x2="290" y2="114" class="fx-line-hl" marker-end="url(#smart-contracts-ah)"/>
<text x="241" y="104" text-anchor="middle" class="fx-t-hl">交易</text>
<text x="241" y="132" text-anchor="middle" class="fx-t-sm">data = fund()</text>
<rect x="296" y="14" width="348" height="236" rx="12" class="fx-box"/>
<rect x="296" y="14" width="348" height="36" rx="12" class="fx-btc"/><text x="470" y="37" text-anchor="middle" class="fx-t-b">HarborPassEscrow · 合约账户</text>
<text x="312" y="72" class="fx-t">nonce 1 · ETH 余额 0 · 没有私钥</text>
<rect x="312" y="84" width="316" height="68" rx="8" class="fx-box2"/>
<text x="324" y="104" class="fx-t-b">代码——部署时就定死</text>
<text x="324" y="124" class="fx-t fx-mono">fund · deliver · release · timeout</text>
<text x="324" y="142" class="fx-t-sm">1,725 字节的 EVM 字节码</text>
<rect x="312" y="162" width="316" height="72" rx="8" class="fx-area-hl"/>
<text x="324" y="182" class="fx-t-b">存储——合约自己的记忆</text>
<text x="324" y="202" class="fx-t fx-mono">slot 0: state = Funded</text>
<text x="324" y="222" class="fx-t fx-mono">slot 1: deadline</text>
<text x="16" y="278" class="fx-t-sm">每个节点在同样的状态和输入上运行同样的代码，因此每个节点算出同样的新状态。</text>
</svg>
<figcaption>图 1 · 外部账户（EOA）是一把钥匙加一个余额。合约账户没有钥匙：它有永不改变的代码，和只有这段代码能改的存储。没有交易（或别的合约）来调用，它什么也不做。</figcaption>
</figure>

一个合约由三部分组成。**代码**在部署时就定死。**存储**是它自己的持久记忆：一格格编了号的小盒子，叫作存储插槽（storage slot），合约在里面记下“托管款已到账”之类的事。**余额**是它持有的 ETH。代码是公开的，所以萨姆付钱之前就能读到这个托管合约到底会做什么——自己读不懂，也可以请懂代码的人帮忙看。

> [!REMI] Harbor 通行证托管合约
> 在 [[first-transaction]] 里，萨姆直接把钱付给了雷米，相信雷米会交付。下面是雷米不必让人信任自己、也能卖出通行证的做法：Base 上一个叫 `HarborPassEscrow` 的合约。几项设置在部署时写死：代币是 USDC，工作室是雷米，玩家是萨姆，价格是 25 USDC——按 USDC 的最小单位写作 \(25 \times 10^{6} = 25{,}000{,}000\)。萨姆把钱付进合约，雷米交付通行证，萨姆确认，合约把钱付给雷米。雷米如果一直不交付，七天后萨姆就能取回。雷米不能提前拿钱，马洛里根本拿不到钱：**没有任何一行代码允许这样做**。

课末的动手演示里，你可以扮演萨姆、雷米、攻击者马洛里或一位仲裁人，以任意顺序按下合约的函数。错误的操作会被拒绝，钱只能沿着代码允许的路径离开。

> [!THINK] 托管合约的代码是公开的，谁都可以给它发交易。那马洛里为什么不能调用 `release()`，把 25 USDC 拿走？
> 先猜，再点开答案。
> ---
> 挡住马洛里的是代码本身。`release()` 首先检查调用者（`msg.sender`），不是萨姆就回滚。就算是萨姆调用，钱也只会付给部署时写死的 `studio` 地址，绝不会付给调用者。马洛里的交易会被打包进区块、执行失败、什么也没改变——而 Gas 照付。

这一课拆成五块：

- ① 合约是什么：地址上的代码、存储与余额
- ② 托管合约，逐行读
- ③ 调用合约：谁付钱，付多少
- ④ 合约做不到什么——以及为什么
- ⑤ “代码即法律”与现实，以及现状（2026 年）

## @mechanics

### ① 合约是什么：地址上的代码、存储与余额

[[accounts-state]] 列出过每个账户都有的四个字段：`nonce`、`balance`、`codeHash` 和 `storageRoot`。外部账户的代码为空。**合约账户**的 `codeHash` 指向真实的字节码，`storageRoot` 承诺了它的存储。合约地址背后没有私钥，所以合约永远不能自己发起任何事，只有交易或别的合约调用它时，它才动。

合约诞生于一笔**部署交易**：`to` 字段为空，数据是*初始化代码*（init code）。EVM 把初始化代码运行一次，它返回的内容就成了合约永久的代码。新地址不由任何人挑选，而是由部署者的地址和 nonce 算出来：\(\text{address} = \text{keccak256}(\text{rlp}(\text{sender}, \text{nonce}))\) 的后 20 个字节。[[deploy-upgrade]] 会讲这个公式和它的兄弟 `CREATE2`。

部署之后，使用合约就是往它的地址发交易。交易的 `data` 字段说明要运行哪个函数、带什么参数——萨姆那笔 USDC 付款就是 [[abi-calldata]] 要拆开的那 68 个字节。每个节点把代码、已存的状态和这份输入交给**以太坊虚拟机**（Ethereum Virtual Machine，见 [[evm]]），由它逐条指令地执行。用 [[accounts-state]] 的记号：

$$
\sigma_{t+1} = \Upsilon(\sigma_t, T)
$$

其中 \(\sigma_t\) 是交易之前的世界状态（所有账户，包括每个合约的存储），\(T\) 是这笔交易，\(\Upsilon\) 是状态转换函数（EVM 加上手续费规则），\(\sigma_{t+1}\) 是交易之后的状态。调用合约和别的状态转换没有区别，合约代码只是 \(\Upsilon\) 的输入之一。**因为 \(\Upsilon\) 是确定性的，每个诚实节点把同一个 \(T\) 作用在同一个 \(\sigma_t\) 上，得到的 \(\sigma_{t+1}\) 连最后一个比特都一样。** 这正是成千上万个陌生人无需互信、也能就“合约做了什么”达成一致的原因。

下面的演示用本课程的可追踪 EVM，在三个模拟节点上运行一个真实的 48 字节合约，它有两个函数：`increment()` 和 `count()`：

::demo[smart-contracts-counter]

有两点很显眼。第一，**读是免费的**：`count()` 由一个节点从自己那份状态副本里直接回答（RPC 方法 `eth_call`），不需要交易，也不收费。第二，**写要花一笔交易**：`increment()` 会改存储，所以必须进区块，每个节点都要重新执行，发送者要为这些工作付 Gas。

### ② 托管合约，逐行读

下面是雷米的托管合约，用 Solidity 写成——[[solidity-basics]] 会从零教这门语言。现在不必看懂每个关键字，把它当菜谱读：存了什么、谁能调用什么、钱往哪里走。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// @title HarborPassEscrow: Sam's USDC waits here for the pass
contract HarborPassEscrow {
    using SafeERC20 for IERC20;
    enum State { Created, Funded, Delivered, Released, Refunded }

    IERC20 public immutable usdc;
    address public immutable studio; // Remi: delivers, gets paid
    address public immutable player; // Sam: pays, may be refunded
    uint256 public immutable price;  // 25_000_000 = 25 USDC
    State public state;
    uint256 public deadline;         // 7 days after fund or deliver

    error NotAllowed(address caller);
    error WrongState(State current);
    error TooEarly(uint256 deadline);

    constructor(IERC20 t, address s, address p, uint256 amount) {
        (usdc, studio, player, price) = (t, s, p, amount);
    }

    /// @notice Sam pays (Sam first approves this contract for `price`).
    function fund() external {
        _move(player, State.Created, State.Funded);
        usdc.safeTransferFrom(player, address(this), price);
    }
    /// @notice Remi marks the pass as delivered.
    function deliver() external {
        _move(studio, State.Funded, State.Delivered);
    }
    /// @notice Sam confirms delivery; the USDC goes to Remi.
    function release() external {
        _move(player, State.Delivered, State.Released);
        usdc.safeTransfer(studio, price);
    }
    /// @notice After the deadline anyone may settle: nothing delivered
    /// → refund Sam; delivered but no answer → pay Remi.
    function timeout() external {
        if (block.timestamp < deadline) revert TooEarly(deadline);
        bool done = state == State.Delivered;
        _move(msg.sender, done ? State.Delivered : State.Funded,
            done ? State.Released : State.Refunded);
        usdc.safeTransfer(done ? studio : player, price);
    }

    function _move(address who, State from, State to) private {
        if (msg.sender != who) revert NotAllowed(msg.sender);
        if (state != from) revert WrongState(state);
        (state, deadline) = (to, block.timestamp + 7 days);
    }
}
```

整个合约靠四个想法撑起来：

- **状态机。** `state` 只能沿着箭头走：Created → Funded → Delivered → Released，或 Funded → Refunded。私有辅助函数 `_move` 负责把关：先查调用者（`msg.sender` 就是调用这个函数的地址），再查当前状态，然后写入新状态和新的截止时间。`timeout()` 把 `msg.sender` 自己当作“允许的调用者”传进去——“任何人都能调用”就是这样写出来的。
- **自定义错误。** 检查不通过就执行 `revert NotAllowed(msg.sender)`。**回滚**（revert）会撤销这次调用做过的一切改动，并返回一条简短的错误信息，编码方式见 [[abi-calldata]]。
- **不可变的设置。** `usdc`、`studio`、`player` 和 `price` 在构造函数里设一次，就被烧进代码，连雷米也改不了收款人。它们甚至不占存储：只有 `state`（插槽 0）和 `deadline`（插槽 1）占，原因见 [[storage-layout]]。
- **钱最后才动。** 每个函数都*先*更新 `state`，再转移代币。这个顺序叫“检查—生效—交互”（checks-effects-interactions），是防御重入攻击的标准做法（见 [[vulnerabilities]]）。

钱遵守一条简单的**守恒规则**，演示在每次点击后都会核对它：

$$
b_{\text{Sam}} + b_{\text{escrow}} + b_{\text{Remi}} = P,
\qquad
b_{\text{escrow}} =
\begin{cases}
P & \text{Funded 或 Delivered} \\
0 & \text{其他状态}
\end{cases}
$$

其中 \(b_{\text{Sam}}\)、\(b_{\text{escrow}}\)、\(b_{\text{Remi}}\) 分别是萨姆、托管合约和雷米的 USDC 余额（最小单位，只算这张通行证的钱），\(P = 25{,}000{,}000\) 是价格。第一个等式说：没有哪条路径能凭空造钱或毁钱。第二个说：交易进行中，托管合约恰好持有全部价款。

> [!EXAMPLE] 一次诚实的流程，逐个余额看
> 开始：\(25{,}000{,}000 + 0 + 0 = 25{,}000{,}000\)。`fund()` 之后：\(0 + 25{,}000{,}000 + 0\)，状态为 Funded。`deliver()` 之后钱不动——只有 `state` 变了。`release()` 之后：\(0 + 0 + 25{,}000{,}000\)。如果雷米一直不交付，截止时间过后调用 `timeout()`，又回到 \(25{,}000{,}000 + 0 + 0\)。无论处于哪个状态，三个余额之和都是 \(P\)。

有一个细节几乎让所有人意外：**托管合约从来没有“装着”这些 USDC。** USDC 本身也是 Base 上的一个合约（`0x8335…2913`），它的存储里有一张余额表。“托管合约持有 25 USDC”的意思是：USDC 的表里有一行“托管合约地址 → 25,000,000”。所以 `fund()` 并不是在收钱，而是在*调用* USDC 合约，请它把 25,000,000 个单位从萨姆那一行挪到托管合约那一行。能这么做，是因为萨姆事先授权过托管合约（授权的机制见 [[erc20]]）。

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="一笔交易调用两个合约">
<defs><marker id="smart-contracts-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="8" width="644" height="190" rx="12" class="fx-area-ok fx-dash"/>
<text x="20" y="28" class="fx-t-ok">一笔交易：要么每一步都成功，要么全部当作没发生</text>
<rect x="20" y="60" width="110" height="46" rx="8" class="fx-hl"/><text x="75" y="80" text-anchor="middle" class="fx-t-b">萨姆</text><text x="75" y="97" text-anchor="middle" class="fx-t-sm">签署交易</text>
<line x1="130" y1="83" x2="222" y2="83" class="fx-line-hl" marker-end="url(#smart-contracts-ah2)"/><text x="176" y="74" text-anchor="middle" class="fx-t-hl">fund()</text>
<rect x="226" y="52" width="180" height="62" rx="8" class="fx-btc"/><text x="316" y="76" text-anchor="middle" class="fx-t-b">HarborPassEscrow</text><text x="316" y="96" text-anchor="middle" class="fx-t-sm">state: Created → Funded</text>
<line x1="406" y1="83" x2="490" y2="83" class="fx-line" marker-end="url(#smart-contracts-ah2)"/><text x="448" y="74" text-anchor="middle" class="fx-t-sm">transferFrom</text>
<rect x="494" y="52" width="150" height="62" rx="8" class="fx-box2"/><text x="569" y="76" text-anchor="middle" class="fx-t-b">USDC 合约</text><text x="569" y="96" text-anchor="middle" class="fx-t-sm">0x8335…2913</text>
<text x="474" y="140" class="fx-t-sm fx-mono">bal[Sam]    − 25,000,000</text>
<text x="474" y="160" class="fx-t-sm fx-mono">bal[escrow] + 25,000,000</text>
<text x="226" y="140" class="fx-t-sm">写自己的存储</text>
<text x="226" y="160" class="fx-t-sm">（插槽 0 = Funded，插槽 1 = 截止时间）</text>
<text x="20" y="222" class="fx-t-bad">萨姆如果没授权过托管合约，transferFrom 会回滚——</text>
<text x="20" y="240" class="fx-t-bad">托管合约自己的状态改动也一起撤销：状态仍是 Created。</text>
</svg>
<figcaption>图 2 · 可组合性。萨姆的一笔交易调用托管合约，托管合约再调用 USDC。每个合约只改自己的存储，整条调用链是原子的。像这样自由互相调用的程序，就是 DeFi 开发者说的“货币乐高”（见 [[defi-intro]]）。</figcaption>
</figure>

### ③ 调用合约：谁付钱，付多少

每笔交易都要为它引发的工作付费，而只有外部账户能签交易。所以**发送者要为整条调用链付钱**，包括托管合约对 USDC 的那次调用（除非有赞助方代付，这个技巧见 [[account-abstraction]]）。Gas 账单由三部分组成：

$$
g_{\text{tx}} = \max\!\big(21{,}000 + g_{\text{data}} + g_{\text{exec}} - r,\;\; g_{\text{floor}}\big)
$$

其中 \(21{,}000\) 是任何交易的固定成本，\(g_{\text{data}}\) 是 calldata 的费用（零字节 4 Gas，非零字节 16 Gas），\(g_{\text{exec}}\) 是 EVM 运行代码烧掉的 Gas，\(r\) 是存储退款（最多抵总额的五分之一，见 [[storage-layout]]），\(g_{\text{floor}}\) 是 EIP-7623 给数据密集型交易设的下限。手续费就是 \(g_{\text{tx}}\) 乘以 [[gas-eip1559]] 里的实际 Gas 价格。

> [!EXAMPLE] 计数器的 Gas，由引擎算出
> 第一次 `increment()` 把一个为 0 的插槽写成 1：\(g_{\text{exec}} = 22{,}144\)。它的 4 字节 calldata 全是非零字节：\(g_{\text{data}} = 4 \times 16 = 64\)。合计 \(21{,}000 + 64 + 22{,}144 = 43{,}208\) Gas。按雷米在 Base 上设的最高费用 0.012 gwei，最多是 \(43{,}208 \times 0.012 = 518.5\) gwei \(\approx 0.00000052\) ETH，以示意价 1 ETH = 2,700 美元计约 0.0014 美元。*第二次* `increment()` 只是修改一个非零插槽：\(21{,}064 + 5{,}044 = 26{,}108\) Gas。**新建状态才是贵的部分**——这正是 [[storage-layout]] 的主题。

真实合约做的事更多。一次真实的 USDC `transfer` 通常要用 40,000–65,000 Gas 左右；按 [[gas-eip1559]] 里 Base 上每单位 Gas 0.006 gwei 的示意价格，就是 240–390 gwei，约合 0.0007–0.0011 美元。同样的 Gas 放到以太坊主网，按 2026 年 9 月下旬约 0.074 gwei 的中位价格（基础费加小费）算，大约贵 12 倍——也只是 1 美分左右；而在 2021 年和 2024 年的手续费高峰期，要贵 100–1,000 倍。（Base 还会收一小笔把数据发布到 L1 的费用，见 [[rollups]]。）

“发送者付钱”引出两条规则：

- **失败的调用也要付费。** `release()` 回滚时，所有状态改动都被撤销，但已经烧掉的 Gas 不退——节点确实干了活。所以马洛里失败的尝试并不免费。
- **读免费，写要钱。** 钱包或网页可以通过 `eth_call` 随意调用 `state()`、`price()` 这类只读函数。只有改变状态才需要交易。

### ④ 合约做不到什么——以及为什么

智能合约的每一条限制都来自同一个要求：**成千上万个节点必须重新运行同一段代码，并得到逐比特相同的结果**——今天如此，多年后新节点重放历史时也必须如此。

<figure>
<svg viewBox="0 0 660 210" role="img" aria-label="合约做不到的四件事，以及各自的绕行办法">
<rect x="10" y="10" width="315" height="90" rx="10" class="fx-box"/><text x="24" y="34" class="fx-t-b">不能上网</text><text x="24" y="56" class="fx-t-sm">每个节点会得到不同的答案</text><text x="24" y="84" class="fx-t-ok">→ 预言机把数据写进交易</text>
<rect x="335" y="10" width="315" height="90" rx="10" class="fx-box"/><text x="349" y="34" class="fx-t-b">不能保密</text><text x="349" y="56" class="fx-t-sm">代码和存储全部公开</text><text x="349" y="84" class="fx-t-ok">→ 承诺、零知识证明、链下密钥</text>
<rect x="10" y="110" width="315" height="90" rx="10" class="fx-box"/><text x="24" y="134" class="fx-t-b">自己掷不出公平的骰子</text><text x="24" y="156" class="fx-t-sm">区块数据要么已知，要么可被操纵</text><text x="24" y="184" class="fx-t-ok">→ 承诺—揭示、RANDAO、VRF</text>
<rect x="335" y="110" width="315" height="90" rx="10" class="fx-box"/><text x="349" y="134" class="fx-t-b">没有闹钟</text><text x="349" y="156" class="fx-t-sm">有人调用，代码才会运行</text><text x="349" y="184" class="fx-t-ok">→ 用户或付费的守护者来调用</text>
</svg>
<figcaption>图 3 · 沙盒的四面墙。每一面都来自确定性和公开性；每一面都有标准的绕行办法，而每种办法都会把一点点信任带回来。</figcaption>
</figure>

**不能上网。** 假设托管合约想按“当前价格折合 25 美元的 ETH”收款，并且能调用一个价格 API。每个节点调用的时刻略有不同，拿到的数也略有不同；明年才同步的节点拿到的是那时的价格。节点会算出不同的状态，永远无法达成一致。自己跑一遍看看：

::demo[smart-contracts-oracle]

解决办法是**预言机**（oracle）：有人把价格*写进一笔交易*提交上链，从此它只是链上的数据，每个节点读到的都一样。合约没法检验这个价格是真是假——该信任谁来发布它，正是 [[oracles]] 整一课的主题。

**不能保密。** 合约存的一切，任何运行节点的人都看得见。把 Solidity 变量标成 `private`，只是不让*别的合约*读它；用 `eth_getStorageAt` 可以直接读出任何一个插槽（[[storage-layout]] 会演示）。在合约里校验密码，什么也保护不了。需要隐藏的值，要靠承诺（[[commitments]]）或零知识证明（[[zk-intuition]]）。

**自己掷不出公平的骰子。** 最顺手的随机来源——区块哈希、时间戳——要么事先可知，要么能被出块者操纵。像 Harbor 的战利品箱这样的玩法，需要承诺—揭示方案或可验证随机函数（VRF）。

**没有闹钟。** 没有交易，什么都不会发生。托管合约的七天期限不会自己触发，必须有人调用 `timeout()`——所以合约允许*任何人*调用它。真实的协议会付钱给“守护者”（keeper），请它们按时发起这类调用。

协议还规定了**硬性的大小上限**：合约运行时代码最多 24,576 字节（EIP-170）；自 Fusaka 升级（2025 年 12 月）起，单笔交易最多用 \(2^{24} = 16{,}777{,}216\) Gas（EIP-7825）。托管合约的 1,725 字节远在第一条上限之下。

> [!WARN] Bug 永远都在——除非有人留了钥匙
> 部署后的代码不能编辑。如果 `timeout()` 有 bug，用这份代码部署的每一个托管合约都带着它。常见的补救是**可升级代理**：用户调用一个小合约，由它转发给可替换的逻辑合约（见 [[deploy-upgrade]]）。但能升级的人也能改规则——包括钱往哪里去。读一个合约时，永远要问：有谁能改这段代码？那把钥匙在谁手里？

### ⑤ “代码即法律”与现实，以及现状（2026 年）

以太坊早期有句口号：**代码即法律**（code is law）——代码允许的，按定义就是被允许的。历史检验过这句话。

> [!HISTORY] The DAO，2016 年
> The DAO 是一个完全由合约运作的投资基金。2016 年 6 月 17 日，攻击者利用一个重入漏洞（合约*先*发出 ETH、*后*更新账目，于是能在付款中途被再次调用）转走了 **360 万 ETH**，约占基金的三分之一。按“代码即法律”，这是合法的；以太坊社区不这么看：2016 年 7 月 20 日在区块 1,920,000 进行硬分叉，把资金还给投资者。拒绝分叉的少数派让原来的链继续运行，那就是**以太坊经典**（Ethereum Classic）。2017 年 11 月，一名用户取得了 Parity 多签钱包背后那个共享库合约的所有权，并让它自毁；所有依赖它的钱包都变成了砖头，冻结了超过 50 万 ETH。这一次没有分叉来救。

坦白地说，**代码是第一条法律，但不是唯一一条**。在 2025–26 年：

- 许多合约保留着**管理员密钥**：升级权、暂停开关、黑名单。USDC 的发行方能冻结地址；美国的 GENIUS 法案要求稳定币发行方能按合法命令冻结和销毁代币。
- **链本身也出手过**：Cetus 被攻击后（2025 年 5 月），Sui 验证者冻结了约 1.62 亿美元；KelpDAO 事件后（2026 年），Arbitrum 安全委员会冻结了 30,766 ETH。
- **大部分损失发生在代码周围，而不在代码里。** Chainalysis 统计，2024 年被盗 22 亿美元，2025 年超过 34 亿美元。单笔最大的一次——Bybit（约 14.4–15 亿美元，2025 年 2 月）——源于一个被攻破的钱包界面：它给签名者看的是一笔无害的交易，而不是某个合约漏洞。

> [!FACT] 工具与上限（截至 2026 年 9 月）
> - **语言**：当前是 Solidity 0.8.37（2026 年 9 月 10 日），默认编译目标是 `osaka` 版 EVM，由 Argot Collective 维护。Vyper 0.4.3 是稳定的替代选择。
> - **工具**：Foundry v1.8.3、Hardhat 3.18.0；OpenZeppelin Contracts 在 npm 上是 5.6.1（GitHub 已发布 5.7.0）。
> - **EVM 变化**：筹划多年的字节码格式大改 EOF 没能进入 Fusaka，也不在接下来两次计划中的升级里。
> - **下一次升级**：Glamsterdam 会把合约大小上限提高到 64 KiB（EIP-7954），并重新给存储定价。它计划 2026 年 10 月 6 日在 Sepolia 上激活；主网目标是 2026 年第四季度，尚无日期——所以还没有上线。

## @analogy
想象镇广场上立着一台装在玻璃柜里的自动售货机。规则印在正面：“投入 25 枚硬币。货到了，按雷米的按钮。七天内没到货，按萨姆的按钮取回硬币。”玻璃是透明的，任何人都能看清里面的齿轮。而且不止一台：全国每个镇都有一台一模一样的复制品。有人按下按钮时，所有复制品同步转动齿轮，各镇再对一对结果；哪台机器声称硬币去了别处，其他机器就当它不存在。

硬币其实也不在机器里。它们记在镇银行（USDC 合约）的账本上，那一行写着“由售货机持有”。机器能做的，只是请银行挪动它们。

这幅画面装下了这一课的大半内容。印出来的规则和齿轮，就是公开的代码；硬币在银行账本上多出的那一行，就是存储；同步转动的复制品，就是重新执行每次调用的节点；玻璃柜就是透明——里面没有秘密。按钮只在有人按的时候才动，而且按一下就要付一点小钱，哪怕机器拒绝了你。

类比失效的地方：真的售货机有主人，主人有钥匙，能打开柜子修好卡住的齿轮。合约通常没有这把钥匙——这既是它的长处（雷米没法作弊），也是它的短处（有 bug 没人能修）；除非开发者特意装了一把钥匙，那时你就得信任持钥匙的人。真的售货机还能“看见”世界，比如你投进去的硬币；合约只能看见交易里带进来的东西。

## @misconceptions
- **“智能合约就是用代码写成的、有法律效力的合同。”** —— 它是程序，不是法律协议。链上安排能否在法庭上执行，取决于当地法律；以太坊上的大多数合约（代币、资金池、托管）只是带着规则的软件。
- **“合约会自己运行，像一台服务器。”** —— 只有在调用它的交易里，它才会运行。截止时间、利息支付、清算，全都需要有人发交易。
- **“`private` 变量是保密的。”** —— `private` 只是不让别的合约读。存储的每一个字节，对任何运行节点或调用 `eth_getStorageAt` 的人都是公开的。
- **“合约一旦部署就永远不能改。”** —— 某个地址上的字节码不能编辑，但很多合约是代理，管理员可以换掉背后的逻辑。先查清楚升级钥匙在谁手里。
- **“失败的交易不花钱。”** —— 状态改动会回滚，但执行到失败为止烧掉的 Gas 仍然付给了网络。

## @takeaways
- 智能合约是某个地址上的代码、存储和余额；它没有私钥，只有交易或别的合约调用它时才会行动。
- 每个节点都重新执行每一次调用，同样的状态加同样的输入永远得到同样的结果——正是这种确定性让陌生人能达成一致。
- 合约可以组合：一笔交易能调用很多合约，整条调用链要么一起成功，要么一起回滚。
- 发送者为全部工作付 Gas，调用失败也一样；通过 `eth_call` 读取是免费的。
- 合约不能上网、不能保密、自己掷不出公平的骰子、也不会自己醒来；预言机、承诺、随机信标和守护者填补了这些空缺，也带回了一些信任。
- “代码即法律”只在管理员密钥、分叉、冻结或法院介入之前成立；信任一个合约之前，先查清谁能改它。

## @quiz
1. 托管合约处于 Delivered 状态。马洛里发送一笔调用 `release()` 的交易。会发生什么？
   - [ ] 25 USDC 转给马洛里，因为谁都能调用公开函数
   - [x] 调用以 `NotAllowed` 回滚，什么也没变，但马洛里照样付 Gas
   - [ ] 交易在进区块之前就被拒绝，所以马洛里一分钱不花
   - [ ] 25 USDC 转给雷米，因为 `release()` 总是付给工作室
   > `_move` 先检查 `msg.sender`，调用者不是萨姆就回滚。回滚撤销所有状态改动，但交易仍被打包，Gas 照付。就算是萨姆调用，钱也只付给部署时写死的工作室地址，绝不付给调用者。
2. 萨姆调用 `fund()` 之后，这 25 USDC 记在哪里？
   - [ ] 托管合约自己的存储插槽 0
   - [ ] 托管合约账户的 ETH 余额字段
   - [x] USDC 合约的余额表里，托管合约地址那一行
   - [ ] 萨姆的钱包里，标记为已锁定
   > 代币余额是代币合约存储里的一条记录。`fund()` 请 USDC 把 25,000,000 个单位从萨姆那一行挪到托管合约那一行。托管合约自己的存储里只有 `state` 和 `deadline`。
3. 合约为什么不能直接调用网络 API 查 ETH 价格？
   - [x] 每个节点都必须重新执行这次调用并得到相同的结果，而网络上的答案因节点和时间而异
   - [ ] API 对 12 秒一个的区块来说太慢
   - [ ] 合约不允许使用浮点数
   - [ ] 打开网络连接要花太多 Gas
   > 原因是确定性。节点在不同时刻调用 API，或者多年后重放历史时再调用，会算出不同的状态，无法达成共识。预言机的办法是先把数值写进一笔交易。
4. 计数器第一次 `increment()` 花 43,208 Gas，第二次只花 26,108。差别从哪来？
   - [ ] 第一次调用还顺便付了部署合约的钱
   - [ ] 两个区块之间基础费下降了
   - [ ] 第二次调用的 calldata 更少
   - [x] 第一次把新值写进一个空的存储插槽，这比修改一个非零插槽贵得多
   > 两次调用的固有 Gas 都是 21,064，差别在执行：把插槽 0 从 0 改成 1 要 22,144，从 1 改成 2 只要 5,044。新状态要被每个节点永久保存，所以定价最高。
5. 截至 2026 年，关于“代码即法律”，哪种说法最准确？
   - [ ] 它是有保证的：从来没有哪个已部署合约的结果被逆转或冻结过
   - [x] 代码定下第一层规则，但管理员密钥、验证者或安全委员会的冻结、以及 2016 年 The DAO 那样的分叉表明，人可以推翻它
   - [ ] 它已经过时了：所有主要合约现在都由法院控制
   - [ ] 它只在以太坊经典上失效
   > The DAO 硬分叉（2016）、Cetus 之后 Sui 的冻结（2025）、Arbitrum 安全委员会的冻结（2026），以及稳定币发行方的冻结权，都说明代码之上还有人的层级。大多数合约仍严格按代码运行；关键是要知道谁能介入。

## @further
- [智能合约简介（ethereum.org）](https://ethereum.org/en/developers/docs/smart-contracts/) —— 关于合约账户、部署和调用的官方概述。
- [以太坊白皮书（ethereum.org）](https://ethereum.org/en/whitepaper/) —— 最早提出“内置图灵完备编程语言的区块链”，其中就有托管类的例子。
- [Solidity 文档](https://docs.soliditylang.org/) —— 本课托管合约以及整个构建层所用的语言。
- [OpenZeppelin Contracts 5.x 文档](https://docs.openzeppelin.com/contracts/5.x/) —— `IERC20` 与 `SafeERC20` 所在的、经过审计的合约库。
- [以太坊历史（ethereum.org）](https://ethereum.org/en/history/) —— 官方记录的区块 1,920,000 处的 The DAO 分叉。
- [EIP-170：合约代码大小上限](https://eips.ethereum.org/EIPS/eip-170) —— 运行时代码为什么止步于 24,576 字节。

## @next
萨姆调用 `fund()` 的那一刻，每个节点内部到底发生了什么？下一课 [[evm]] 打开这台机器：一个 256 位的栈、内存、存储和一只 Gas 计量表，一次执行一条操作码。
