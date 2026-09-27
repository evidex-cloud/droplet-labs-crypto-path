---
id: vulnerabilities
prereqs: solidity-advanced, token-features, deploy-upgrade, abi-calldata
demo: vulnerabilities
---

# 经典漏洞：重入、访问控制与签名重放

## @hook
大多数合约失窃并不需要天才。只需要一段先付钱、后记账的代码，一个门上没锁的函数，或者一张能用两次的签名凭证。The DAO 就因为第一种丢了 360 万 ETH。这一课在 Harbor 自己的合约上把经典漏洞逐类拆开，再给出修好每一类的那几行代码。

## @bridge
第 9 阶段结束时，链上已经有了真金白银：HBR、5,000 艘船和 8 ETH 的铸造收入（见 [[nft-beyond-art]]）。在 [[solidity-advanced]] 里，雷米把“检查-生效-交互”和 `nonReentrant` 当作规则记了下来；[[token-features]] 加上了签名授权（permit）；[[deploy-upgrade]] 展示了代理合约和初始化函数会怎样出错。课程的安全部分从这里开始，而且一开始就故意在玩具合约里违反这些规则，看清攻击者到底能拿走什么。这一课落在第 ③ 个观念：所有权——代码决定谁能动什么，哪怕作者并没有这个意思；同时落在第 ④ 个观念：激励——马洛里读的是和你一样的代码，代码里的每个错误都会付钱给对方。

## @intuition
想象 Harbor 杯的报名处的收银台。玩家把报名费的 ETH 交给收银员，账本上记着谁交了多少。马洛里走过来，要回自己的 1 ETH。收银员翻账本——没错，1 ETH——数好钱递过去，然后才去拿笔划掉马洛里那一行。可笔还没落到纸上，马洛里又说了一遍：“我要取回 1 ETH。”账本上仍写着 1 ETH，收银员就又付了一次。再一次，再一次，直到抽屉空了。

这就是**重入**（reentrancy）。在区块链上，“笔还没落下就再问一遍”不是靠手快。一个合约给另一个合约转 ETH 时，接收方合约的代码会在发送方函数*执行到一半*的时候运行。如果这段代码回头再调用发送方，第一个函数还没结束，它尚未写下的东西就仍然“成立”。

<figure>
<svg viewBox="0 0 660 290" role="img" aria-label="有漏洞的 withdraw 先付钱给马洛里的合约，对方在账本更新之前再次调用 withdraw">
<defs><marker id="vulnerabilities-ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="60" y="10" width="170" height="36" rx="8" class="fx-hl"/><text x="145" y="33" text-anchor="middle" class="fx-t-b">HarborVault v0</text>
<rect x="360" y="10" width="170" height="36" rx="8" class="fx-bad"/><text x="445" y="33" text-anchor="middle" class="fx-t-b">马洛里的合约</text>
<line x1="145" y1="46" x2="145" y2="270" class="fx-line-muted fx-dash"/><line x1="445" y1="46" x2="445" y2="270" class="fx-line-muted fx-dash"/>
<line x1="445" y1="72" x2="148" y2="72" class="fx-line" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="65" text-anchor="middle" class="fx-t-sm">1. withdraw()</text>
<line x1="145" y1="104" x2="442" y2="104" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="97" text-anchor="middle" class="fx-t-bad">2. 转出 1 ETH（账本仍记 1）</text>
<line x1="445" y1="136" x2="148" y2="136" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="129" text-anchor="middle" class="fx-t-bad">3. receive() 再次调用 withdraw()</text>
<line x1="145" y1="168" x2="442" y2="168" class="fx-line-bad" marker-end="url(#vulnerabilities-ah1)"/><text x="295" y="161" text-anchor="middle" class="fx-t-bad">4. 检查通过：再转 1 ETH</text>
<text x="295" y="196" text-anchor="middle" class="fx-t-sm">…… 只要金库里还有 ETH 就一直重复 ……</text>
<path d="M145,222 h40 v18 h-37" fill="none" class="fx-line-muted" marker-end="url(#vulnerabilities-ah1)"/><text x="192" y="236" class="fx-t-sm">最后：balanceOf[马洛里] = 0，为时已晚</text>
<rect x="560" y="60" width="90" height="170" rx="8" class="fx-box2"/>
<text x="605" y="80" text-anchor="middle" class="fx-t-sm">金库 ETH</text>
<text x="605" y="108" text-anchor="middle" class="fx-t-b">11</text><text x="605" y="138" text-anchor="middle" class="fx-t-b">10</text><text x="605" y="168" text-anchor="middle" class="fx-t-b">9</text><text x="605" y="196" text-anchor="middle" class="fx-t-sm">…</text><text x="605" y="222" text-anchor="middle" class="fx-t-bad">0</text>
</svg>
<figcaption>图 1 · 重入。金库先付钱、后改账本，而这笔付款会运行马洛里的代码，代码又回头调用金库。每一层嵌套调用看到的都是那行没动过的“马洛里：1 ETH”。修法是先写账本。</figcaption>
</figure>

重入是最出名的漏洞，但大多数经典漏洞都逃不过三个朴素的问题：

1. **顺序。** 函数在把控制权交给别人之前，有没有先把自己的记录改完？没有，就是重入。
2. **谁。** 不该调用的人能不能调到这个函数？能，就是**访问控制**（access control）漏洞——少了一个修饰器、谁都能调用的初始化函数、一个信错了地址的所有者检查。
3. **哪条消息。** 一个签名被人看见之后，能不能再用一次：同一处用两次、换一条链用、换一个合约用？能，就是**签名重放**（signature replay）。

还有两类更安静的问题补全这张清单。一类是*数字*：整数运算会回绕、截断，或者朝错误的方向取整。另一类是*时间与 Gas*：结果取决于谁先进区块的函数，以及一个捣乱的参与者就能让它贵到跑不动的循环。

> [!THINK] HarborVault v0 里有 11 ETH：10 ETH 是其他玩家的报名费，1 ETH 是马洛里存的。马洛里通过一个“每收一笔钱就回调一次”的合约来取款。金库最多会流出多少？
> 先猜，再点开答案。
> ---
> 全部 11 ETH。每一层嵌套调用都读到“马洛里：1 ETH”，都付出 1 ETH，直到金库再也付不出一笔为止，没有任何东西让循环停下。马洛里净赚 10 ETH，也就是其余每位玩家的全部存款。公式和修法见下面第 ① 部分。

这些都用不到什么高深的密码学。每一个漏洞，都是代码忘了说的一句话：“我已经付过你了”“只有时间锁能调用这个函数”“这张凭证只在 Base 主网、合约 0xa7A1…D2f7 上有效，而且只能用一次”。这一课剩下的部分，就是用 Solidity 把这些话写出来。

这一课拆成七块：

- ① 重入，精确地说
- ② 重入的亲戚：别的函数、别的合约、只读函数和代币钩子
- ③ 访问控制：谁可以调用它？
- ④ 签名重放：nonce、链 ID 与域
- ⑤ 算术与取整
- ⑥ 顺序与拒绝服务
- ⑦ 现状（2026）：哪些漏洞还在咬人

## @mechanics

### ① 重入，精确地说

下面是 HarborVault v0 的核心，也就是直觉部分里那个报名费金库。它是一个故意写错的玩具：

```solidity
// fragment: HarborVault v0, the vulnerable order (do NOT ship)
function withdraw() external {
    uint256 amount = balanceOf[msg.sender];
    if (amount == 0) revert NothingToWithdraw();
    (bool ok, ) = msg.sender.call{value: amount}("");  // pays…
    if (!ok) revert TransferFailed();
    balanceOf[msg.sender] = 0;                          // …then records
}
```

按 EVM 的执行顺序读一遍。`msg.sender.call{value: amount}("")` 是一次 calldata 为空的消息调用。如果 `msg.sender` 是外部账户（EOA），它只是收到 ETH；如果它是合约，它的 `receive()` 函数就会运行，而 `call` 会把剩下的几乎全部 Gas 都交给它。没有任何规则禁止这段代码再次调用 `withdraw()`。第二次调用从头开始，读 `balanceOf[msg.sender]`——仍是 1 ETH，因为清零的那一行还没执行——于是又付一次。只有最内层的调用返回之后，最后那一行才会执行，每层执行一次，把零写在一个早已被付出很多次的余额上。

会流出多少？每一层付出攻击者的记账余额 \(d\)，直到金库付不出下一个 \(d\)，或者 Gas 用完：

$$
D = d \times \min\!\left(k,\ \left\lfloor \frac{V}{d} \right\rfloor\right)
$$

其中 \(D\) 是被抽走的 ETH，\(d\) 是攻击者的记账余额（每层付一次），\(V\) 是攻击开始时金库持有的 ETH（包括攻击者自己的 \(d\)），\(k\) 是 Gas 允许的嵌套调用层数。攻击者的利润是 \(D - d\)。

> [!EXAMPLE] 掏空 HarborVault v0
> \(V = 11\) ETH（玩家的 10 ETH 报名费加上马洛里的 1 ETH），\(d = 1\) ETH。于是 \(\lfloor 11 / 1 \rfloor = 11\) 层，远低于 Gas 上限，所以 \(D = 1 \times 11 = 11\) ETH，利润 \(11 - 1 = 10\) ETH；按示意价格计算是 \(10 \times \$2{,}700 = \$27{,}000\)。合约自己的偿付不变量——“金库持有的 ETH 不少于所有记账余额之和”——在第二次付款时就破了：那之后金库只有 9 ETH，账上却记着 11 ETH。

Gas 能不能让循环停下？几乎不能。自 EIP-150 起，一次调用最多只能转交剩余 Gas 的 63/64，所以第 \(j\) 层能用的 Gas 按几何级数缩小：

$$
g_j \approx G \left(\frac{63}{64}\right)^{j}
\quad\Rightarrow\quad
k \lesssim \frac{\ln(G/g)}{\ln(64/63)}
$$

其中 \(G\) 是交易顶层的 Gas，\(g\) 是一层需要的 Gas，\(\ln\) 是自然对数。按单笔交易上限 \(G = 2^{24} = 16{,}777{,}216\) Gas（EIP-7825）、示意性的每层 \(g = 30{,}000\) Gas 计算，\(k \lesssim \ln(559)/0.01575 \approx 402\) 层。1,024 层的调用深度上限根本碰不到。**Gas 上限不是防线**，它只决定攻击者能拿到多少层，而几百层已经绰绰有余。

> [!HISTORY] The DAO，2016 年 6 月
> The DAO 是一个由合约运营的投资基金。2016 年 6 月 17 日，一名攻击者利用正是这种形状的递归调用漏洞，抽走了 **360 万 ETH**，约占它持有的 1,150 万 ETH 的三分之一（当时约 5,000 万美元）。以太坊在 2016 年 7 月 20 日、区块 1,920,000 处硬分叉，把资金退了回去；没有分叉的那条链延续为以太坊经典（Ethereum Classic）。此后每一门 Solidity 课都要教下面这个顺序，原因就在这里。

修法有三层。第一层是**检查-生效-交互**（checks-effects-interactions，CEI）：先做检查，再改自己的状态，最后才对外调用。第二层是**重入锁**（reentrancy guard）：进入时上锁、退出时解锁，任何嵌套进入都会回滚。第三层，能做到的话，**让人来取，而不是主动去付**：每个玩家自己取自己的钱，而不是一个循环里连发很多笔付款。HarborVault v1 用了前两层：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {ReentrancyGuardTransient} from
    "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

/// @title HarborVault v1: players park ETH for Harbor Cup fees
contract HarborVault is ReentrancyGuardTransient {
    mapping(address => uint256) public balanceOf;
    event Deposited(address indexed player, uint256 amount);
    event Withdrawn(address indexed player, uint256 amount);
    error NothingToWithdraw();
    error TransferFailed();

    /// @notice Deposit ETH for the caller.
    function deposit() external payable {
        balanceOf[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    /// @notice Withdraw everything the caller deposited.
    function withdraw() external nonReentrant {
        uint256 amount = balanceOf[msg.sender];       // checks
        if (amount == 0) revert NothingToWithdraw();
        balanceOf[msg.sender] = 0;                     // effects
        emit Withdrawn(msg.sender, amount);
        (bool ok, ) = msg.sender.call{value: amount}(""); // call
        if (!ok) revert TransferFailed();
    }
}
```

只用 CEI 时，嵌套的 `withdraw()` 读到余额为零，以 `NothingToWithdraw` 回滚。只用锁时，嵌套调用以 OpenZeppelin 的 `ReentrancyGuardReentrantCall` 回滚。两者都用，以后改代码时犯一个错，也不会把洞重新打开。`ReentrancyGuardTransient` 把锁放在瞬态存储（transient storage，EIP-1153）里，上锁、解锁各约 100 Gas，而不是一次存储写入；交易结束时锁会被自动清空。

> [!DEEP] 两个算不上防线的“意外刹车”
> 在 Solidity 0.8 及以后，如果在调用*之后*写 `balanceOf[msg.sender] -= amount`，外层的调用帧往往会下溢，以 `Panic(0x11)` 回滚。这是检查算术带来的意外，不是锁；一旦有人改写成 `= 0`，它就消失了。第二个意外是 `transfer()` 和 `send()`：它们只转交 2,300 Gas，接收方不够用来回调。可 Gas 价格是会变的：以太坊基金会在 2026 年 8 月 24 日提醒，依赖 2,300 Gas 补贴的合约可能在 Glamsterdam 的 Gas 重新定价下出错。转 ETH 请用 `call`，再用 CEI 和锁保护函数。

### ② 重入的亲戚：别的函数、别的合约、只读函数和代币钩子

`withdraw()` 上的锁只保护 `withdraw()`。回调可以去别的地方。

**跨函数重入。** 假设 HarborVault 还有一个没上锁的 `transferBalance(to, amount)`，用来在两个玩家之间转移报名费。在 v0 的回调里，马洛里的合约调用 `transferBalance`，把账上仍记着的 1 ETH 挪到第二个账户；外层的 `withdraw` 随后把一个“已经付出去、又被挪走”的余额清零。OpenZeppelin 的锁是整个合约共用一把，所以给每个改状态的函数都加上 `nonReentrant` 就能堵上。**2023 年 7 月 30 日的 Curve/Vyper 事件**是个警示：Vyper 0.2.15、0.2.16 和 0.3.0 给同一个 `@nonreentrant` 键下的每个函数分配了各自的存储插槽，“一把锁”其实变成了好几把，几个 Curve 池合计损失约 6,930 万美元。合约本身写得没错，是编译器把锁弄坏了。

**跨合约重入。** 共享状态的两个合约（一个金库和它的记账模块，一个池子和它的价格计算器）可以从没上锁的那一个被重入。2025 年 7 月 9 日，Arbitrum 上的 GMX v1 就这样损失了 4,200 万美元：一条经过 `executeDecreaseOrder` 的重入路径，让攻击者操纵了 `globalShortAveragePrices`，抬高了 GLP 池代币的价格。这个漏洞是 2022 年的一次修复引入的。约 3,700 万美元以 500 万美元赏金为条件被退回。

**只读重入。** `view` 函数改不了状态，所以没人给它上锁。但*另一个*协议可能在你的回调里调用你的只读函数（比如“一份池子份额值多少？”），而此时你的更新只做了一半：代币已经转出，份额总量还没减少。只读函数返回一个错误的数字，另一个协议就按它放贷。防线在两边：池子可以让只读函数在上锁期间回滚（OpenZeppelin 为此提供了 `_reentrancyGuardEntered()`），集成方也不应信任池子标明“调用中不安全”的只读函数。

**代币钩子。** 所谓“安全”转账也是外部调用。ERC-721 的 `safeTransferFrom` 和 `_safeMint` 会在接收方合约上调用 `onERC721Received`，ERC-1155 调用 `onERC1155Received`，更早的 ERC-777 则在每次转账时调用钩子。每一个都是回调的入口。

| 变体 | 被重入的是什么 | 管用的防线 | 事件 |
|---|---|---|---|
| 单函数 | 同一个函数 | CEI + 锁 | The DAO（2016） |
| 跨函数 | 共享状态的另一个函数 | 所有写状态的函数共用一把锁 | Curve/Vyper（2023） |
| 跨合约 | 一个兄弟合约 | 共享的锁，或调用前先把状态改完 | GMX v1（2025） |
| 只读 | 另一个协议读取的 `view` | 上锁期间只读函数回滚 | （模式） |
| 代币钩子 | 铸造或转账逻辑 | 在 `_safeMint` 前后遵守 CEI | （模式） |

> [!REMI] 清单上的 HarborBoats
> 雷米给 [[build-nft|HarborBoats]] 列的审计清单上标出了一行：白名单铸造调用了 `_safeMint`，而它会在铸造者身上调用 `onERC721Received`。如果“这位玩家已领取”的标记写在 `_safeMint` *之后*，一个在白名单上的合约就能在回调里再铸一次，用一份默克尔证明拿走好几条船。修法和金库一样：先记下已领取，最后再铸造，并给两个铸造函数都加上 `nonReentrant`。

### ③ 访问控制：谁可以调用它？

访问控制漏洞是最朴素的一类，也是代价最高的几类之一。对每一个改状态的函数都要问：*谁*可以调用它？代码在哪里写明了这一点？

**缺少检查。** 没有 `onlyRole(MINTER_ROLE)` 的 `mint(to, amount)`，没有 `onlyOwner` 的 `setPrice`，没有 `_authorizeUpgrade` 的 `upgradeToAndCall`。除非代码另有规定，Solidity 函数谁都能调用；在 0.5 版之前，函数甚至默认就是 `public`。一个好用的审计习惯是：把每个写状态的 `external` 和 `public` 函数列出来，旁边写上允许调用它的角色。哪一格空着，哪里就是一条发现。

**初始化函数。** 代理合约从不运行实现合约的构造函数，所以可升级合约改用 `initialize`；一个能执行两次的初始化函数，或者实现合约本身没人初始化过，都会把所有权交给第一个调用者。[[deploy-upgrade]] 讲过 2017 年 Parity 的故事（7 月被盗 153,037 ETH，11 月冻结超过 50 万 ETH）。防线是 `initializer` 修饰器、实现合约构造函数里的 `_disableInitializers()`，以及在同一笔交易里部署代理并调用 `initialize`，让谁也插不进中间（见第 ⑥ 部分）。

**`tx.origin` 是错的地址。** `msg.sender` 是调用*这个*合约的直接调用者；`tx.origin` 是签署这笔交易的账户，不管中间隔了多少个合约。

```solidity
// fragment: an owner check that trusts the wrong address
function sweep(address to) external {
    require(tx.origin == owner, "not owner"); // WRONG
    payable(to).transfer(address(this).balance);
}
// Remi calls Mallory's "free boat" contract, which calls
// sweep(mallory): tx.origin is Remi, so the check passes.
// RIGHT: require(msg.sender == owner) or onlyOwner
```

只要雷米能被骗去调用马洛里写的任何一个合约（一个假空投、一个“领取你的船”的页面），那个合约就能调用 `sweep`，检查照样通过，因为这笔交易的发起者仍是雷米。EIP-7702 之后还有第二个不信 `tx.origin` 的理由：外部账户现在可以带着委托代码，`msg.sender == tx.origin` 已经不能证明“没有合约代码在运行”（见 [[account-abstraction]]）。

**糊涂的代理人（confused deputy）。** 一个替别人执行调用的特权合约，可能被引导去调用它自己或它的邻居。2021 年 8 月 10 日，Poly Network 在三条链上损失约 6.11 亿美元：精心构造的跨链消息让它的 `EthCrossChainManager` 去调用 `EthCrossChainData`，替换了守护者（keeper）密钥；攻击者在 8 月 25 日前把资金全部退回。对一个用户能影响的地址做 `delegatecall` 是最极端的版本：它用*你的*存储和*你的*余额运行别人的代码，Bybit 那次的恶意载荷正是这样（见 [[opsec]]）。

**最小权限。** 每个角色只给它需要的最小权力，把危险的权力交给最慢、检查最多的持有者。在 Harbor：HBR 不可升级，1 亿枚的上限在部署时已全部铸出，所以它唯一的管理权（授予角色）最多只能让被销毁的 HBR 重新铸出来，而这项权力放在 Harbor 的多签手里（见 [[deploy-token]]）；商店的升级权放在多签和 48 小时时间锁后面；暂停角色能让商店停下，但动不了资金。[[opsec]] 会设计这套结构。

### ④ 签名重放：nonce、链 ID 与域

Harbor 的游戏服务器用 HBR 奖励任务。服务器不为每笔奖励发一笔交易，而是签一张凭证（“萨姆可以领取 250 HBR”），萨姆把它提交给 HarborRewards 合约，合约核对签名后付款。v0 版只哈希了看上去显然要哈希的东西：

```solidity
// fragment: HarborRewards v0 (do NOT ship)
function claim(uint256 amount, bytes calldata sig) external {
    bytes32 h = keccak256(abi.encodePacked(msg.sender, amount));
    bytes32 digest = MessageHashUtils.toEthSignedMessageHash(h);
    require(ECDSA.recover(digest, sig) == server, "bad sig");
    hbr.transfer(msg.sender, amount); // return value unchecked
}
```

这个签名只证明了一件事：服务器曾经签过“（萨姆，250 HBR）”。它没说*能用几次*、*在哪条链*、*给哪个合约*、*到什么时候为止*。少一个词，就多一种重放：

1. **没有 nonce：在同一个合约里重放。** 萨姆把同一张凭证再提交一次、再一次。每次都能恢复出服务器的地址。
2. **没有链 ID：在另一条链上重放。** Harbor 的部署账户在 Base Sepolia 和 Base 上跑了同一个部署脚本，所以 HarborRewards 在两条链上都位于 `0xa7A1…D2f7`（地址为什么相同，见 [[deploy-upgrade]]）。测试网试玩期间签的凭证，在主网上同样有效。以太坊在协议层面吃过同样的亏：2016 年分叉之后，为一条链签的交易在另一条链上也有效，于是 EIP-155（2016 年底）把链 ID 放进了每一笔交易的签名里（见 [[transactions]]）。
3. **没有合约地址：在兄弟合约里重放。** 如果第二个奖励合约用同一个签名者、同样的消息格式，凭证在两个合约里都能用。
4. **没有截止时间：** 泄露的凭证永不过期。

EIP-712 就是为了把这些全部放进被签的摘要里：

$$
\begin{aligned}
\text{摘要} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \\
&\|\, \text{hashStruct}(\text{Claim})\big)
\end{aligned}
$$

其中 \(\|\) 表示字节拼接；**域分隔符**（domain separator）是域 `{name: "HarborRewards", version: "1", chainId, verifyingContract}` 的哈希，所以每条链、每个合约都不同；\(\text{hashStruct}(\text{Claim})\) 把类型字符串 `Claim(address player,uint256 amount,uint256 nonce,uint256 deadline)` 和四个值一起哈希。nonce 让每张凭证只能用一次，截止时间给它一个有效期。

> [!EXAMPLE] 一张凭证，两条链，两个摘要
> 萨姆的凭证：250 HBR（\(250 \times 10^{18}\) 个最小单位），nonce 0，截止时间 \(1{,}790{,}000{,}000 + 7 \times 86{,}400 = 1{,}790{,}604{,}800\)，合约 `0xa7A1…D2f7`。用课程引擎计算，并与 ethers v6 交叉核对：
> - 链 ID 84532（Base Sepolia）：域分隔符 `0xb3b3…e43a`，摘要 `0x80d7…3a65`
> - 链 ID 8453（Base）：域分隔符 `0x52c2…7fd2`，摘要 `0xdafb…3a78`
>
> 对第一个摘要的签名，拿到第二个摘要下恢复出来的是一个看似随机的地址，所以主网合约会拒绝它。v0 的摘要 `0x75e5…14b9` 在每条链上都一样。

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="没有链 ID 时一张凭证在两条链上都有效；有了 EIP-712 域，两条链上的摘要不同">
<defs><marker id="vulnerabilities-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="240" y="10" width="180" height="46" rx="8" class="fx-hl"/><text x="330" y="30" text-anchor="middle" class="fx-t-b">服务器的凭证</text><text x="330" y="47" text-anchor="middle" class="fx-t-sm">萨姆 · 250 HBR · 只签一次</text>
<rect x="20" y="100" width="200" height="56" rx="8" class="fx-box"/><text x="120" y="122" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="120" y="141" text-anchor="middle" class="fx-t-sm">HarborRewards 0xa7A1…D2f7</text>
<rect x="440" y="100" width="200" height="56" rx="8" class="fx-box"/><text x="540" y="122" text-anchor="middle" class="fx-t-b">Base 主网</text><text x="540" y="141" text-anchor="middle" class="fx-t-sm">HarborRewards 0xa7A1…D2f7</text>
<line x1="290" y1="56" x2="150" y2="98" class="fx-line" marker-end="url(#vulnerabilities-ah2)"/>
<line x1="370" y1="56" x2="510" y2="98" class="fx-line-bad" marker-end="url(#vulnerabilities-ah2)"/>
<text x="470" y="72" class="fx-t-bad">被重放</text>
<rect x="20" y="176" width="300" height="62" rx="8" class="fx-area-bad"/><text x="170" y="198" text-anchor="middle" class="fx-t-bad">v0：keccak(player, amount)</text><text x="170" y="218" text-anchor="middle" class="fx-t-sm">每条链上摘要都是 0x75e5…14b9</text>
<rect x="340" y="176" width="300" height="62" rx="8" class="fx-area-ok"/><text x="490" y="198" text-anchor="middle" class="fx-t-ok">v1：EIP-712 域 + nonce</text><text x="490" y="218" text-anchor="middle" class="fx-t-sm">这里 0x80d7…3a65，那里 0xdafb…3a78</text>
</svg>
<figcaption>图 2 · 跨链重放。同一个部署脚本，两条链上同一个地址：不写明链的摘要在两条链上都有效。把链 ID 和合约放进签名的域，把 nonce 放进消息。</figcaption>
</figure>

动手试试：用服务器的教学密钥签一张凭证，然后分别在打开和关闭各项保护的情况下，提交两次、再到另一条链上提交：

::demo[vulnerabilities-replay]

HarborRewards v1 用 OpenZeppelin 的 `EIP712`、`ECDSA` 和 `Nonces` 把事情做对：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {EIP712} from
    "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ECDSA} from
    "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {Nonces} from "@openzeppelin/contracts/utils/Nonces.sol";

/// @title HarborRewards v1: HBR quest rewards signed by the server
contract HarborRewards is EIP712, Nonces {
    using SafeERC20 for IERC20;
    bytes32 private constant CLAIM_TYPEHASH = keccak256(
        "Claim(address player,uint256 amount,"
        "uint256 nonce,uint256 deadline)"
    );
    IERC20 public immutable hbr;
    address public immutable server;
    error Expired(uint256 deadline);
    error BadSigner(address recovered);

    constructor(IERC20 hbr_, address server_)
        EIP712("HarborRewards", "1")
    { hbr = hbr_; server = server_; }

    /// @notice Claim a server-signed voucher; each works once.
    function claim(uint256 amount, uint256 deadline, bytes calldata sig)
        external
    {
        if (block.timestamp > deadline) revert Expired(deadline);
        bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
            CLAIM_TYPEHASH, msg.sender, amount,
            _useNonce(msg.sender), deadline)));
        address signer = ECDSA.recover(digest, sig);
        if (signer != server) revert BadSigner(signer);
        hbr.safeTransfer(msg.sender, amount);
    }
}
```

安全靠的是四个细节。`EIP712("HarborRewards", "1")` 用名称、版本、`block.chainid` 和 `address(this)` 构造域分隔符，链 ID 一旦改变（比如分叉之后）还会重新计算。摘要用 `msg.sender` 当作玩家，所以从萨姆屏幕上泄露出去的凭证，马洛里也领不走。`_useNonce` 返回当前的 nonce 并加一，所以每张凭证只能用一次，而且必须按顺序使用。`ECDSA.recover` 会拒绝“高 s”签名：对任意有效的 \((r, s)\)，\((r, n - s)\)（\(n\) 为曲线的阶）在原始 `ecrecover` 下同样能通过验证（EIP-2 只对交易禁止了这种形式），所以**永远不要拿签名字节本身当“已使用”的标记**，要标记的是 nonce 或消息。

> [!REMI] 试玩期的凭证
> 在 Base Sepolia 的试玩期间，Harbor 的服务器签了几千张测试凭证，为了测边界情况，有些金额还很大。如果 v0 在 Base 上位于同一个地址，这些凭证在上线当天全都是现金，而且可以反复领取，直到奖励池被领空。雷米的清单上现在写着：“每条签名消息都要写明链 ID、合约、nonce 和截止时间；测试方法是把一个 Sepolia 签名拿到主网分叉上重放。”

### ⑤ 算术与取整

**溢出。** 在 Solidity 0.8 之前，`uint8(255) + 1` 会悄悄变成 0；从 0.8 开始，它以 `Panic(0x11)` 回滚。`unchecked { … }` 代码块会为了省 Gas 把旧行为打开，只有写下“不可能溢出”的证明时才安全。检查算术之下还有两个陷阱。**向下类型转换会悄悄截断**：对一个更大的 `x`，`uint128(x)` 只保留低 128 位，不会回滚（OpenZeppelin 的 `SafeCast` 则会回滚）。而且手写的溢出检查可能检查错了东西：2025 年 5 月 22 日，Sui 上的 Cetus 交易所损失约 2.23 亿美元，原因是一个共享数学库里的溢出保护检查了错误的边界，于是在一个很窄的区间里存入 1 个单位，就能铸出巨量流动性（见 [[move-chains]]）。

**除法会截断。** 整数除法扔掉余数，所以运算顺序很重要。对 999 个最小单位收 30 个基点的手续费：\(999 \times 30 / 10{,}000 = 2\)（精确值 2.997 被截断），但 \(999 / 10{,}000 \times 30 = 0 \times 30 = 0\)。**先乘后除**；乘积可能超过 256 位时，用 `Math.mulDiv`。

**取整方向。** 份额金库用 \(s = \lfloor a \cdot S / A \rfloor\) 把资产换成份额，其中 \(a\) 是存入额，\(S\) 是份额总量，\(A\) 是持有的资产。每一次这样的除法，误差都小于一个最小单位。这没什么害处——*前提是*误差总落在协议这一边。如果落在用户那一边，每次操作最多漏掉一个单位，而攻击者可以反复操作：

$$
|E_n| < n \cdot u, \qquad \frac{|E_n|}{b} < \frac{n}{b}
$$

其中 \(E_n\) 是 \(n\) 次同向取整之后的总误差，\(u\) 是一个最小单位，\(b\) 是池子以最小单位计的余额。\(b = 10^{18}\)、\(n = 1{,}000\) 时，相对误差小于 \(10^{-15}\)，完全看不见。可如果先把池子抽到只剩 \(b = 100\) 个单位，50 次有利的取整就能挪走一半价值。2025 年 11 月 3 日 Balancer v2 的漏洞（六条链上约 1.16 亿至 1.28 亿美元）就是这个形状：精确输出的兑换在缩放时向下取整，攻击者把许多步串进一次 `batchSwap`。[[defi-attacks]] 会完整走一遍这个案例。

规则是：**付出去的向下取整，收进来的向上取整。** ERC-4626 金库正是这样做的：`deposit` 铸出 \(\lfloor a S / A \rfloor\) 份，`withdraw` 销毁 \(\lceil a S / A \rceil\) 份：

```solidity
// fragment: rounding in the vault's favour (OpenZeppelin Math)
using Math for uint256;
uint256 sharesOut = assets.mulDiv(supply, total, Math.Rounding.Floor);
uint256 sharesIn  = assets.mulDiv(supply, total, Math.Rounding.Ceil);
```

::demo[vulnerabilities-rounding]

### ⑥ 顺序与拒绝服务

**顺序。** 每一笔待处理的交易在被打包之前都是公开的，谁出价更高、谁控制区块，谁就决定顺序（见 [[mev]]）。任何结果取决于“谁先到”的函数都暴露在外。三个经典例子：

- *授权竞态（approve race）。* 萨姆给某个花费方授权了 100 HBR，想降到 50。花费方看到待处理的 `approve(50)`，抢先把 100 花掉，再花新的 50：一共 \(100 + 50 = 150\) HBR，而不是最多 100。修法：先把授权额度设为 0 再设新值，在使用前才授权精确金额，或者用写明金额、nonce 和截止时间的 permit（见 [[token-features]]）。
- *部署后再初始化。* 如果代理合约在一笔交易里部署、在下一笔交易里初始化，任何人都能在中间抢先初始化。把初始化调用作为代理构造函数的数据传进去，让两件事原子地一起发生。
- *可猜的结果。* 用 `block.timestamp` 或 `blockhash` 当随机数的战利品箱，等于让出块者来选结果。改用承诺-揭示或 VRF（见 [[commitments]]）。

**拒绝服务（DoS）。** 不偷任何东西，也能让合约无法使用。两种模式：

- *无上限的循环。* 一个遍历“任何人都能加长的列表”的函数，迟早会贵过一笔交易允许的 Gas：
  $$
  n_{\max} \approx \frac{G_{\text{cap}}}{g_{\text{iter}}}
  $$
  其中 \(n_{\max}\) 是一笔交易最多能跑的迭代次数，\(G_{\text{cap}}\) 是单笔交易的 Gas 上限（\(2^{24} = 16{,}777{,}216\)），\(g_{\text{iter}}\) 是每次迭代的 Gas。一个“给每位 HarborPass 持有者退款”的循环，每次要读一个冷存储插槽、向一个冷地址转 ETH，每位持有者约 15,000 Gas（示意），于是 \(n_{\max} \approx 16{,}777{,}216 / 15{,}000 \approx 1{,}118\)：今天 1,000 张通行证刚好塞得下，但一次 Gas 重新定价或一张更长的名单，就会让这个函数冻住。
- *会回滚的接收方。* 在同一个循环里，只要有一个持有者是 `receive()` 会回滚的合约，整个退款就会回滚，对所有人都一样，永远如此。

两者的解药都是“让人来取”：记下每个持有者应得多少，让每个人自己来取。这样一个慢吞吞或怀有敌意的接收方，只会卡住它自己。

### ⑦ 现状（2026）：哪些漏洞还在咬人

> [!FACT] 放在大背景里看代码漏洞（截至 2026 年 9 月）
> - **密钥的损失已经超过代码。** Chainalysis 统计 2024 年被盗 22 亿美元，其中私钥泄露占被盗价值的 43.8%；2025 年被盗超过 34 亿美元，以 Bybit 的密钥与前端被攻破为主；它形容 DeFi 黑客损失相对锁仓价值“仍被压制”。完整图景见 [[hack-casebook]]。
> - **经典类别仍在出现。** GMX v1（2025 年 7 月，重入，4,200 万美元）、Cetus（2025 年 5 月，溢出边界写错，约 2.23 亿美元）和 Balancer v2（2025 年 11 月，取整，约 1.16 亿至 1.28 亿美元），都是成熟、经过审查的协议里的代码漏洞。
> - **工具。** Solidity 0.8.37（2026 年 9 月 10 日）是最新编译器；`transient` 变量从 0.8.28 起可用。2026 年 9 月 27 日，npm 上 OpenZeppelin Contracts 的 `latest` 是 5.6.1；`ReentrancyGuardTransient` 从 5.1（2024 年 10 月）起提供。Glamsterdam 的 Gas 重新定价还在公开测试中，没有上主网；以太坊基金会请开发者检查写死 Gas 数量的合约。

一张覆盖这一课的简明清单，以及审计者对每一行会问的问题：

| 类别 | 要问的问题 | 标准修法 |
|---|---|---|
| 重入 | 每次外部调用或钩子之前，状态是否都已写完？ | CEI、所有写状态的函数加 `nonReentrant`、让人来取 |
| 访问控制 | 每个改状态的函数谁能调用？代码在哪里写明？ | 角色、`msg.sender`、锁住的初始化函数 |
| 签名重放 | 摘要是否写明链 ID、合约、nonce 和截止时间？ | EIP-712 + `Nonces` + 有效期 |
| 算术 | 每次除法朝哪个方向取整？类型转换会不会截断？ | 朝协议一侧取整、`mulDiv`、`SafeCast` |
| 顺序 | 结果是否取决于谁先到？ | 滑点上限、承诺-揭示、原子初始化 |
| 拒绝服务 | 有没有人能加长循环或卡住一笔付款？ | 有上限的循环、让人来取 |

每一行都可以测试：显而易见的路径用单元测试，其余的用模糊测试和不变量，比如“金库 ETH ≥ 所有余额之和”（见 [[testing]]）。[[audits]] 会把这张表变成一套审查流程。

## @analogy
想象一家很忙的银行网点，里面有个粗心的柜员。柜员先把现金递出去，之后才在取款单上盖章；于是一个在盖章落下之前不停说“还有我的取款”的客户，就能被一次又一次地付钱：这是重入。通往金库的“员工专用”门上挂着牌子，却没有锁：这是缺失的访问控制。一个客户拿来一张经理写的字条，“付给持条人 250 枚币”，字条上没写哪个网点、没有编号、没有日期，于是今天在这个网点能兑，明天在城那头的网点也能兑，连复印件都能兑：这是签名重放。每次换汇都向客户那边多取整零点几枚硬币，看不出来，直到有人做一百万次小额兑换：这是取整。还有一条规定“队伍里所有人办完之前谁都不许走”，于是一个拒绝收下零钱的客户，就能把整个网点锁住：这是拒绝服务。

修法一一对应：先盖章再付现金；给门上锁，钥匙交给对的人；每张字条写明网点、编号和有效期；每次兑换都朝银行这边取整；让每个客户自己来取自己的钱。

类比失效的地方：真正的银行有经理，会注意到同一个客户被付了十一次；有摄像头；明天还能撤销一笔付款。合约什么都没有。整个攻击发生在一笔交易之内，几秒钟就结束；柜员手册（代码）是公开的，攻击者可以在副本上反复排练；区块一旦最终确定，就没有拒付，只有 [[hack-casebook]] 里那些少见而又充满争议的紧急回滚。

## @misconceptions
- **“Solidity 0.8 修好了溢出，算术漏洞就没了。”** —— 检查算术阻止的是悄悄回绕。它挡不住错误的取整方向、先除后乘、悄悄截断的向下转换，也挡不住 `unchecked` 代码块；Balancer 2025 年的损失就是一个取整漏洞。
- **“用 `transfer()` 发 ETH 就能防重入。”** —— 它 2,300 Gas 的补贴是意外地挡住了回调，而 Gas 价格会变；以太坊基金会在 2026 年 8 月提醒，依赖它的合约可能在 Glamsterdam 的重新定价下出错。请用 CEI 加锁，并用 `call` 发送。
- **“`withdraw` 加了 `nonReentrant`，合约就安全了。”** —— 锁只覆盖带着它的函数。共享状态的其他函数、兄弟合约，以及被其他协议读取的 `view` 函数，仍然可能在更新进行到一半时被进入。
- **“服务器的有效签名就证明这笔领取是正当的。”** —— 它只证明谁签了一条消息，不证明这是第一次使用、是对的链、是对的合约。nonce、链 ID、合约地址和截止时间必须在被签的摘要里。
- **“`tx.origin == owner` 比 `msg.sender` 检查得更严。”** —— 恰恰更弱：所有者被骗去调用的任何合约都能通过它，因为交易的发起者仍是所有者。

## @takeaways
- 只要合约在自己的记录定稿之前把控制权交给别人，就会发生重入；先把顺序改对（检查 → 生效 → 交互），再给每个改状态的函数加锁。
- 每个改状态的函数都要明确回答“谁可以调用它”，用 `msg.sender` 和角色来执行，并把初始化函数锁住。
- 签名消息必须写明链 ID、合约、nonce 和截止时间——EIP-712 的域加上 nonce 给的正是这些——否则它就能被重放。
- 检查算术不等于正确的算术：先乘后除，朝协议一侧取整，把极小的余额当作攻击面。
- 遍历不断变长的列表、主动推送付款，都可能被一个参与者冻住；“让人来取”让坏人的麻烦只属于坏人自己。

## @quiz
1. HarborVault v0 先用 `call` 付款，之后才设置 `balanceOf[msg.sender] = 0`。金库里有 11 ETH，其中 1 ETH 是马洛里的。马洛里通过一个合约取款，该合约的 `receive()` 在金库还有 ETH 时会再次调用 `withdraw()`。会发生什么？
   - [ ] 第二次调用回滚，因为马洛里的余额已经是零
   - [x] 每一层嵌套调用看到的仍是记账的 1 ETH，所以金库一直付到空为止
   - [ ] 只流出 2 ETH，因为一笔交易只能重入一个合约一次
   - [ ] 什么也不会发生：Solidity 0.8 禁止递归调用
   > 账本那一行要等调用返回后才写，所以每一层嵌套的 `withdraw()` 都读到同样的 1 ETH 并付出去。循环在金库付不出下一个 1 ETH 时才结束：\(D = 1 \times \lfloor 11/1 \rfloor = 11\) ETH。Gas 允许几百层，Solidity 也没有禁止递归的规则。
2. 哪一处改动单独就能修好 HarborVault v0 的顺序漏洞，即使不加修饰器？
   - [ ] 用 `transfer()` 代替 `call` 发送 ETH
   - [ ] 在 `withdraw` 开头检查 `tx.origin == msg.sender`
   - [ ] 把 `Withdrawn` 事件挪到调用之前
   - [x] 在发起调用之前先设置 `balanceOf[msg.sender] = 0`
   > 这就是检查-生效-交互：嵌套调用现在读到零，以 `NothingToWithdraw` 回滚。`transfer()` 只是因为 Gas 定价而意外地挡住回调；EIP-7702 之后 `tx.origin` 检查已不可靠，还会误伤正常的合约用户；挪动事件对状态没有任何影响。
3. HarborRewards v0 接受服务器对 `keccak256(abi.encodePacked(player, amount))` 的签名。合约在 Base Sepolia 和 Base 上位于同一个地址。萨姆拿着一张测试网凭证能做什么？
   - [x] 也能在 Base 主网上领取，而且只要合约里还有 HBR 就能一直重复领取
   - [ ] 什么也做不了：签名只绑定在签名时所在的链上
   - [ ] 在主网上领取一次，因为合约会记住用过的签名
   - [ ] 只有服务器用主网密钥重签之后才能领取
   > 摘要里没有链 ID、没有合约地址、没有 nonce，所以它在每条链上都一样，也从不被标记为已使用。EIP-712 的域分隔符（链 ID、合约）加上每位玩家的 nonce 和截止时间，三个洞一起堵上。
4. 一个金库用整数除法计算份额，\(s = a \cdot S / A\)。哪条取整规则能保护金库里的其他存款人？
   - [ ] 一律向上取整，这样用户永远不会损失零头
   - [ ] 四舍五入，这样误差平均下来会相互抵消
   - [x] 铸造份额或付出资产时向下取整，为取款销毁份额时向上取整
   - [ ] 代币有 18 位小数时，取整无所谓
   > 每次操作的误差不到一个最小单位，但攻击者可以反复操作，还可以先把余额压小，让一个单位变得举足轻重。把每次误差都取向协议一侧，重复多少次也赚不到；“平均抵消”不成立，因为攻击者只挑有利的情况做。
5. 为什么 `require(tx.origin == owner)` 是一个危险的所有者检查？
   - [ ] 任何人签一笔交易就能伪造 `tx.origin`
   - [x] 只要所有者调用了任何一个恶意合约，那个合约就能调用你的合约，而检查照样通过
   - [ ] 在合约调用中 `tx.origin` 永远是零地址
   - [ ] 它比读取 `msg.sender` 贵得多
   > `tx.origin` 是签署交易的账户，不管中间隔了多少个合约。所有者调用的钓鱼合约可以把调用转发过来，继承所有者的发起者身份。`msg.sender` 是直接调用者，授权检查要看的正是它。

## @further
- [Solidity 文档：安全考量](https://docs.soliditylang.org/en/latest/security-considerations.html) —— 语言团队自己整理的陷阱清单，包括重入、`tx.origin` 和 Gas。
- [EIP-712：类型化结构数据的哈希与签名](https://eips.ethereum.org/EIPS/eip-712) —— 每一条安全签名消息背后的域分隔符与 `hashStruct`。
- [EIP-155：简单的重放攻击防护](https://eips.ethereum.org/EIPS/eip-155) —— 以太坊怎样把链 ID 放进交易签名。
- [OpenZeppelin Contracts 5.x：工具库](https://docs.openzeppelin.com/contracts/5.x/api/utils) —— `ReentrancyGuard`、`ReentrancyGuardTransient`、`Nonces`、`Math.mulDiv` 和 `SafeCast`。
- [Vyper：重入锁漏洞复盘](https://hackmd.io/@vyperlang/HJUgNMhs2) —— 一个编译器漏洞怎样把一把锁拆成了好几把（Curve，2023 年 7 月）。
- [OpenZeppelin：解读 Balancer v2 漏洞](https://www.openzeppelin.com/news/understanding-the-balancer-v2-exploit) —— 取整方向怎样变成九位数的损失。
- [以太坊基金会：Glamsterdam 重新定价测试](https://blog.ethereum.org/en/2026/08/24/glamsterdam-repricing-testing) —— 为什么 2,300 Gas 补贴这类写死的 Gas 假设可能失效。

## @next
这一课里的每个漏洞都只有几行，前提是你知道往哪里看。专业人士怎样在成千上万行代码里系统地找？模糊测试、形式化证明和 AI 审查员，又能给人的眼睛补上什么？[[audits]] 会为 Harbor 搭起一条审查流水线。
