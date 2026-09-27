---
id: airdrops
prereqs: merkle-trees, gas-optimization, supply-emissions, value-accrual
demo: airdrops
---

# 空投与分发：默克尔空投、积分与女巫

## @hook
给 5,000 名玩家发 10,000,000 枚 HBR——雷米不用付 5,000 笔转账的钱，链上不用存 5,000 个余额，也不让马洛里的 400 个假账号分走一块。配方是：一个 32 字节的默克尔根、一份“谁领过了”的记录、一个截止时间——再加上对最难那个问题的诚实回答：谁才算真正的玩家。

## @bridge
[[merkle-trees]] 已经建好了 Harbor 的空投树——5,000 片叶子、根 `0x242d…a5f8`、13 个哈希的证明；[[gas-optimization]] 展示了位图把 256 个“已领取”标记塞进一个存储插槽；[[supply-emissions]] 把空投定为供应的 10%、在 TGE 时全部解锁，[[value-accrual]] 则解释了流通量握在谁手里为什么要紧。现在雷米把这个根变成一份合约 `HarborAirdrop`，并面对每一次空投背后的经济问题：奖励的是人，而不是钱包。这一课落在第 ④ 个观念：激励——每一条资格规则都是一张邀请别人来钻空子的请柬；同时也落在第 ③ 个观念：所有权——空投是项目把所有权从内部人交到用户手里的方式。

## @intuition
**空投**就是免费把代币发给一张地址清单。项目这样做有四个理由：把所有权撒得更开（这样投票不会被一小撮人控制）、奖励早期用户、让治理一开始就有许多独立的持有人、以及吸引注意力。代价也同样清楚：很多领取者会马上卖掉；有些“领取者”其实是一个人假扮的几百个人；免费代币的法律地位也还在摸索之中。

> [!HISTORY] 来过的人，每人 400 UNI
> 2020 年 9 月 16 日，Uniswap 推出 UNI：总量 10 亿枚，60% 给社区。凡是在 2020 年 9 月 1 日快照之前用过 Uniswap v1 或 v2 的地址，都能领取 **400 UNI**——约 251,534 个地址。Arbitrum 在 2023 年 3 月的空投挑剔得多：按积分给用户发了 11.62 亿枚 ARB（11.62%），每个地址 625 到 10,250 枚不等，而且至少要有 3 分才有资格。

Harbor 的清单简单一些，因为 Harbor 认识自己的玩家。它正是 [[merkle-trees]] 里哈希过的那张清单：

| 分组 | 玩家数 | 每人 HBR | 小计 |
|---|---|---|---|
| 抢先体验通行证持有者（萨姆是第 0 号） | 1,000 | 2,500 | 2,500,000 |
| 其余玩家 | 4,000 | 1,875 | 7,500,000 |
| **合计** | **5,000** | | **10,000,000** |

接下来是“怎么送到”的问题。发 5,000 笔转账，每一笔手续费都由雷米付——包括那些早就不玩了的玩家；把 5,000 份额度存进合约的映射里，在任何人领取之前就要花掉大约 1.1 亿 Gas。默克尔的办法把两样都避开了：雷米在链下公布清单，只把它的**根**放上链；每个玩家想要代币时，自己证明自己那一行。

<figure>
<svg viewBox="0 0 700 290" role="img" aria-label="从玩家清单到领取与清扫的默克尔空投流程">
<defs><marker id="airdrops-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="8" width="222" height="164" rx="10" class="fx-box2 fx-dash"/><text x="14" y="24" class="fx-t-sm">链下：雷米公布清单</text>
<rect x="10" y="34" width="210" height="40" rx="8" class="fx-box"/><text x="115" y="59" text-anchor="middle" class="fx-t">5,000 行 (地址, HBR)</text>
<rect x="245" y="34" width="210" height="40" rx="8" class="fx-box"/><text x="350" y="59" text-anchor="middle" class="fx-t">默克尔树：13 层</text>
<rect x="480" y="34" width="210" height="40" rx="8" class="fx-hl"/><text x="585" y="59" text-anchor="middle" class="fx-t-b">HarborAirdrop 存下根</text>
<rect x="10" y="124" width="210" height="40" rx="8" class="fx-ok"/><text x="115" y="149" text-anchor="middle" class="fx-t">萨姆的应用取来 13 个哈希</text>
<rect x="245" y="124" width="210" height="40" rx="8" class="fx-box"/><text x="350" y="148" text-anchor="middle" class="fx-t fx-mono">claim(Sam, 2500, proof)</text>
<rect x="480" y="124" width="210" height="40" rx="8" class="fx-hl"/><text x="585" y="149" text-anchor="middle" class="fx-t">检查：截止时间、记录、证明</text>
<rect x="10" y="226" width="210" height="40" rx="8" class="fx-blue"/><text x="115" y="251" text-anchor="middle" class="fx-t-sm">截止后：sweep() 转给 DAO</text>
<rect x="245" y="226" width="210" height="40" rx="8" class="fx-ok"/><text x="350" y="251" text-anchor="middle" class="fx-t">记下萨姆，转出 2,500 HBR</text>
<rect x="480" y="226" width="210" height="40" rx="8" class="fx-bad"/><text x="585" y="251" text-anchor="middle" class="fx-t-sm">否则以自定义错误回滚</text>
<line x1="220" y1="54" x2="243" y2="54" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="455" y1="54" x2="478" y2="54" class="fx-line" marker-end="url(#airdrops-ah)"/><text x="467" y="92" text-anchor="middle" class="fx-t-sm">32 字节</text>
<line x1="585" y1="74" x2="585" y2="122" class="fx-line-hl" marker-end="url(#airdrops-ah)"/>
<line x1="220" y1="144" x2="243" y2="144" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="455" y1="144" x2="478" y2="144" class="fx-line" marker-end="url(#airdrops-ah)"/>
<line x1="540" y1="164" x2="380" y2="224" class="fx-line-ok" marker-end="url(#airdrops-ah)"/>
<line x1="610" y1="164" x2="610" y2="224" class="fx-line-bad" marker-end="url(#airdrops-ah)"/>
<line x1="115" y1="74" x2="115" y2="122" class="fx-line fx-dash" marker-end="url(#airdrops-ah)"/>
</svg>
<figcaption>图 1 · 一次默克尔空投。清单和树都在链下；只有 32 字节的根进入 `HarborAirdrop`。萨姆的应用从公布的清单里下载萨姆的 13 个兄弟哈希，然后调用 `claim`；合约检查截止时间、“谁领过了”的记录和证明，然后付款。截止时还没被领走的，一次清扫进 DAO 金库。</figcaption>
</figure>

> [!REMI] 萨姆来领取
> 萨姆在清单上是第 0 号：第一位抢先体验通行证持有者，2,500 HBR。萨姆在 Base 上打开 Harbor 的领取页面，页面从公布的清单里取来萨姆的 13 个哈希的证明，萨姆签一笔交易。合约用根 `0x242d91e4…5776a5f8` 核对证明，把萨姆记为已领取，转出 2,500 HBR——按示意价 0.02 美元值 50 美元。除了证明本身，萨姆不必信任这个页面任何东西：页面如果谎报数量，根就对不上。

> [!THINK] 雷米完全可以一次性把 10,000,000 HBR 批量推送到 5,000 个地址。为什么几乎所有大型空投都改用“领取”？
> 先猜，再点开答案。
> ---
> 推送要项目方为每一个接收者付 Gas，包括成千上万早已离开、永远不会用这些代币的人——而且清单要是有错，就撤不回来。领取只让活跃玩家付钱（在 Base 上不到一美分），不活跃玩家的那份留着不领，最后被清扫回 DAO，清扫之前还留出一段纠错的窗口。代价是摩擦：总有一些真实玩家从来不来领。

课后的主演示会在你的浏览器里为全部 5,000 名玩家建出真实的树，你可以领取、重复领取、篡改、清扫。在机制部分，你还可以亲自运营一下马洛里的农场。

这一课拆成五块：

- ① 默克尔分发器：叶子、证明，以及证明“没有证明”的东西
- ② 用 Solidity 写 `HarborAirdrop`：领取记录、截止时间与清扫
- ③ 一次领取花多少钱——压缩位图什么时候划算
- ④ 女巫：刷空投的经济账，以及怎么对付
- ⑤ 积分、归属式空投、地域屏蔽与法律——现状（2026）

## @mechanics

### ① 默克尔分发器

清单的每一行变成一片**叶子**：OpenZeppelin 的 StandardMerkleTree 格式把 ABI 编码后的这一行哈希两次（课程引擎里的 `airdropLeaf`），

$$
\text{leaf} = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(\text{account},\ \text{amount}))\big)
$$

其中 \(\text{account}\) 是玩家地址，\(\text{amount}\) 是以最小单位计的额度（2,500 HBR = \(2{,}500 \times 10^{18}\)）。哈希两次，保证一片 64 字节的叶子永远不会和内部节点混淆——内部节点也是 64 字节数据的哈希（[[merkle-trees]]）。两两配对时按大小排序，所以证明就是一串兄弟哈希，验证时逐个折叠进去：

$$
h_0 = \text{leaf}, \qquad h_{k+1} = H\big(\min(h_k, p_k) \mathbin{\|} \max(h_k, p_k)\big), \qquad \ell = \lceil \log_2 n \rceil
$$

其中 \(p_k\) 是证明里的第 \(k\) 个兄弟哈希，\(H\) 是 Keccak-256；最后得到的 \(h\) 等于根，证明就成立。\(n = 5{,}000\) 片叶子时树有 13 层，所以一份证明最多 \(\ell = \lceil \log_2 5{,}000 \rceil = 13\) 个哈希；由于课程引擎把落单的节点原样上移，4,096 名玩家的证明是 13 个哈希，896 名是 11 个，8 名是 7 个。

用课程引擎给萨姆算一遍：\((\text{Sam},\ 2{,}500 \times 10^{18})\) 的叶子是 `0xa3c61cbc…3b2aa282`，证明是 13 个哈希（416 字节），全部 5,000 行的根是 `0x242d91e4…5776a5f8`——正是 [[merkle-trees]] 里的那个根（其余 4,999 个地址是由哈希生成的占位地址）。把数量改成 25,000 HBR，重新算出的根就对不上：`InvalidProof`。把马洛里的地址放进萨姆那一行，同样失败。

> [!WARN] 排序配对的证明没有证明什么
> 一份证明表明一片叶子*在*树里，却不表明它*在哪儿*。这关系到合约怎样记住“谁领过了”。很容易想到：让领取者报一个索引，在压缩位图里把第 \(i\) 位置 1——可 Harbor 的叶子里没有索引，萨姆就可以拿同一份有效证明，先报第 0 号，再报第 1 号、第 2 号……每次都是一个新的位，一遍又一遍地领取。所以 `HarborAirdrop` **按账户**记录领取，也就是叶子真正承诺了的那个东西。只有把索引哈希进叶子——像 Uniswap 最初的分发器那样用 (index, account, amount)——压缩位图才安全，见 ③。

### ② 用 Solidity 写 HarborAirdrop

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from
    "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {MerkleProof} from
    "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/// @title HarborAirdrop: each listed player claims HBR once
contract HarborAirdrop {
    using SafeERC20 for IERC20;

    IERC20 public immutable hbr;
    bytes32 public immutable merkleRoot; // leaves: (account, amount)
    uint256 public immutable deadline;   // claims close after this
    address public immutable dao;        // receives the leftovers
    mapping(address => bool) public claimed;

    event Claimed(address indexed account, uint256 amount);
    error AlreadyClaimed(address account);
    error InvalidProof();
    error ClaimsClosed();
    error ClaimsOpen();

    constructor(IERC20 t, bytes32 root, uint256 end, address dao_) {
        hbr = t; merkleRoot = root; deadline = end; dao = dao_;
    }

    /// @notice Pay `account` its HBR; anyone may submit the proof.
    function claim(address account, uint256 amount,
        bytes32[] calldata proof) external {
        if (block.timestamp > deadline) revert ClaimsClosed();
        if (claimed[account]) revert AlreadyClaimed(account);
        bytes32 leaf = keccak256(bytes.concat(
            keccak256(abi.encode(account, amount))));
        if (!MerkleProof.verifyCalldata(proof, merkleRoot, leaf))
            revert InvalidProof();
        claimed[account] = true;             // effects first
        emit Claimed(account, amount);
        hbr.safeTransfer(account, amount);   // interaction last
    }

    /// @notice After the deadline, send all unclaimed HBR to the DAO.
    function sweep() external {
        if (block.timestamp <= deadline) revert ClaimsOpen();
        hbr.safeTransfer(dao, hbr.balanceOf(address(this)));
    }
}
```

从上往下读：

- **不可变量。** 代币、根、截止时间和 DAO 地址在部署时固定，存在字节码里，读它们只花几点 Gas，而不是 2,100 Gas 的冷存储读取。合约没有所有者，也没有修改根的函数：一旦部署，清单就不能改——雷米改不了，偷走雷米私钥的攻击者也改不了。雷米在 Base 上部署它，代币填 HBR（`0x81e2…DB18`，即 [[deploy-token]] 里 Harbor 在主网的部署），根填 `0x242d…a5f8`，再把 10,000,000 HBR 转进去。
- **领取记录。** `claimed[account]` 为每个领取者占一个存储插槽，第一次成功领取时设为 `true`；公开的 getter 让任何应用都能显示“已领取”。
- **检查、生效、交互。** 先写记录、先发事件，*再*去调用外部的代币合约——这是 [[vulnerabilities]] 里的模式，让重入 `claim` 毫无用处。
- **谁都可以提交。** `claim` 把钱付给 `account`，而不是 `msg.sender`，所以中继者或 Harbor 自己的后端可以替玩家提交领取并代付 Gas——免 Gas 领取。陌生人提交萨姆的证明，也只会把萨姆的代币送到萨姆手里。
- **截止与清扫。** 过了 `deadline`，领取以 `ClaimsClosed` 回滚，任何人都可以调用 `sweep()`，把剩余的全部余额转进 Harbor DAO 金库（`0x31b8…fc6F`）。

一份 Foundry 测试文件把这些行为钉死（`forge-std` 在这里无法编译，所以只是一个草图）：

```solidity
// fragment — test/HarborAirdrop.t.sol (forge-std)
function test_SamClaimsOnce() public {
    drop.claim(SAM, 2_500e18, samProof);
    assertEq(hbr.balanceOf(SAM), 2_500e18);
    vm.expectRevert(abi.encodeWithSelector(
        HarborAirdrop.AlreadyClaimed.selector, SAM));
    drop.claim(SAM, 2_500e18, samProof);
}

function test_MalloryCannotReuseSamsProof() public {
    vm.expectRevert(HarborAirdrop.InvalidProof.selector);
    drop.claim(MALLORY, 2_500e18, samProof);
}

function test_SweepAfterDeadline() public {
    vm.warp(drop.deadline() + 1);
    drop.sweep();
    assertEq(hbr.balanceOf(DAO), 10_000_000e18);
}
```

### ③ 一次领取花多少钱——压缩位图什么时候划算

一次领取的 Gas 由几块大头相加而成，全部取自课程的 EVM 引擎：21,000 的固有 Gas；548 字节的 calldata（4 字节选择器、两个 32 字节参数、数组的偏移和长度、13 个证明哈希）；领取记录；代币转账；两个事件。

> [!EXAMPLE] 萨姆这次领取，逐项拆开（估算）
> - 固有部分：\(21{,}000 + 16 \times 447 + 4 \times 101 = 28{,}556\) Gas（calldata 里 447 个非零字节、101 个零字节）。
> - 领取记录：一个新插槽，冷，从零到非零：\(22{,}100\)。
> - HBR 转账：调用一个冷合约 \(2{,}600\)，减少空投合约的余额 \(5{,}000\)，创建萨姆的余额插槽 \(22{,}100\)，`Transfer` 日志 \(1{,}756\)；`Claimed` 事件再加 \(1{,}381\)。
> - 证明与杂项：每层证明约 \(100\) Gas，另加约 \(1{,}400\)。
>
> 合计约 \(86{,}000\) Gas。在以太坊 L1 上按 2021 年那种 50 gwei 算，是 \(86{,}000 \times 50 = 4{,}300{,}000\) gwei \(= 0.0043\) ETH，按示意价 2,700 美元约 11.61 美元；按 2026 年 9 月下旬的 L1 手续费（约 0.074 gwei）约 0.017 美元；在 Base 上，不到一美分的零头。

其中约四分之一花在领取记录上。[[gas-optimization]] 展示过更便宜的结构：**位图**把第 \(i\) 个标记存在第 \(\lfloor i/256 \rfloor\) 个字的第 \(i \bmod 256\) 位，5,000 个标记只需要 \(\lceil 5{,}000/256 \rceil = 20\) 个插槽。一个字里的第一次领取付 22,100；之后每次只是在非零的字里翻一位，5,000。平均每次领取

$$
\text{节省} \approx (22{,}100 - 5{,}000) \times \frac{255}{256} \approx 17{,}000 \text{ Gas}
$$

要注意的就是 ① 里的警告：位图的键必须是叶子承诺过的索引。清单的第 2 版要哈希 \((i, \text{account}, \text{amount})\)——那是另一个根——并改动三处：

```solidity
// fragment — HarborAirdrop v2: index in the leaf, packed bitmap
using BitMaps for BitMaps.BitMap;   // OpenZeppelin utils/structs
BitMaps.BitMap private claimedBits; // 256 claim flags per slot

// inside claim(uint256 index, address account, uint256 amount, …):
if (claimedBits.get(index)) revert AlreadyClaimed(account);
bytes32 leaf = keccak256(bytes.concat(
    keccak256(abi.encode(index, account, amount))));
claimedBits.set(index);
```

在演示模拟的领取季里，3,459 名玩家（约 70%）来领取：按账户记录总共约 2.978 亿 Gas（每次约 86,100），带索引的位图约 2.390 亿（每次约 69,100）——写入 3,459 个插槽对 20 个。Harbor 保留第 1 版：在 Base 上，整个领取季的差额只值几美元，而且所有应用和课程都已经用着公布的这个根。要是在繁忙年份的以太坊 L1 上，第 2 版显然是更好的选择。

对 Harbor 来说，替代方案都更糟。把 5,000 份额度全部存进映射要 \(5{,}000 \times 22{,}100 = 110{,}500{,}000\) Gas——是单笔交易 16,777,216 Gas 上限（EIP-7825）的六倍多，光是写清单就至少要七笔交易，全部由雷米付钱。直接推送代币，每个接收者的 Gas 也差不多，同样由雷米付，而且代币会落进可能永远不再使用的钱包。

### ④ 女巫：刷空投的经济账

**女巫**（Sybil）是一个人冒充许多身份；这个名字来自 John Douceur 2002 年的论文，它证明了：没有中心化的权威时，除非做出不现实的假设，这种攻击总是可能的。对空投来说，刷子创建 \(n\) 个账号，每个花 \(c\) 让它看起来够资格，并期望每个没被识别出来的账号（概率 \(1 - d\)）拿到奖励 \(r\)：

$$
\Pi = n\,\big(r(1-d) - c\big), \qquad d^{*} = 1 - \frac{c}{r}
$$

其中 \(\Pi\) 是农场的预期利润，\(d^{*}\) 是让它刚好不赚不赔的识别率。

> [!EXAMPLE] 马洛里的 400 个账号
> 每个假账号用机器人玩一个赛季，Gas 加机器时间约 \(c = \$8\)，期望拿到平均额度 2,000 HBR：\(r = 2{,}000 \times \$0.02 = \$40\)。如果 Harbor 的过滤能抓出 \(d = 60\%\)：
> \(\Pi = 400 \times (40 \times 0.4 - 8) = 400 \times 8 = \$3{,}200\)。盈亏平衡：\(d^{*} = 1 - 8/40 = 80\%\)。
> 如果资格还要求持有一张 25 USDC 的抢先体验通行证（和萨姆那张一样），\(c = \$33\)，\(d^{*} = 1 - 33/40 = 17.5\%\)：识别率 60% 时，农场亏损 \(400 \times (16 - 33) = -\$6{,}800\)。

::demo[airdrops-sybil]

公式给出的教训是：**让造假账号变贵，往往比把它们一个不漏地识别出来更有用。** 项目通常把几种防线组合起来，每一种都会让真实用户付出一点代价：

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="一个由同一地址出资的女巫簇，旁边是彼此独立的真实玩家">
<circle cx="150" cy="130" r="20" class="fx-bad"/><text x="150" y="134" text-anchor="middle" class="fx-t-b">M</text>
<line x1="170" y1="130" x2="222" y2="130" class="fx-line-bad"/><line x1="164" y1="144" x2="201" y2="181" class="fx-line-bad"/><line x1="150" y1="150" x2="150" y2="202" class="fx-line-bad"/><line x1="136" y1="144" x2="99" y2="181" class="fx-line-bad"/><line x1="130" y1="130" x2="78" y2="130" class="fx-line-bad"/><line x1="136" y1="116" x2="99" y2="79" class="fx-line-bad"/><line x1="150" y1="110" x2="150" y2="58" class="fx-line-bad"/><line x1="164" y1="116" x2="201" y2="79" class="fx-line-bad"/>
<circle cx="230" cy="130" r="8" class="fx-bad"/><circle cx="207" cy="187" r="8" class="fx-bad"/><circle cx="150" cy="210" r="8" class="fx-bad"/><circle cx="93" cy="187" r="8" class="fx-bad"/><circle cx="70" cy="130" r="8" class="fx-bad"/><circle cx="93" cy="73" r="8" class="fx-bad"/><circle cx="150" cy="50" r="8" class="fx-bad"/><circle cx="207" cy="73" r="8" class="fx-bad"/>
<text x="150" y="238" text-anchor="middle" class="fx-t-bad">同一个出资人、同一分钟、同样的操作</text>
<text x="150" y="254" text-anchor="middle" class="fx-t-sm">领完后全部归集到一个地址</text>
<line x1="330" y1="20" x2="330" y2="250" class="fx-line-muted fx-dash"/>
<rect x="380" y="20" width="90" height="28" rx="6" class="fx-box2"/><text x="425" y="39" text-anchor="middle" class="fx-t-sm">交易所 A</text>
<rect x="490" y="20" width="80" height="28" rx="6" class="fx-box2"/><text x="530" y="39" text-anchor="middle" class="fx-t-sm">跨链桥</text>
<rect x="590" y="20" width="80" height="28" rx="6" class="fx-box2"/><text x="630" y="39" text-anchor="middle" class="fx-t-sm">交易所 B</text>
<line x1="410" y1="48" x2="380" y2="110" class="fx-line-ok"/><line x1="440" y1="48" x2="470" y2="150" class="fx-line-ok"/><line x1="520" y1="48" x2="540" y2="100" class="fx-line-ok"/><line x1="540" y1="48" x2="600" y2="170" class="fx-line-ok"/><line x1="620" y1="48" x2="640" y2="120" class="fx-line-ok"/><line x1="610" y1="48" x2="520" y2="200" class="fx-line-ok"/><line x1="430" y1="48" x2="410" y2="200" class="fx-line-ok"/>
<circle cx="380" cy="118" r="8" class="fx-ok"/><circle cx="472" cy="158" r="8" class="fx-ok"/><circle cx="542" cy="108" r="8" class="fx-ok"/><circle cx="602" cy="178" r="8" class="fx-ok"/><circle cx="642" cy="128" r="8" class="fx-ok"/><circle cx="518" cy="208" r="8" class="fx-ok"/><circle cx="408" cy="208" r="8" class="fx-ok"/>
<text x="510" y="238" text-anchor="middle" class="fx-t-ok">真实玩家：出资来源多样，时间各不相同</text>
</svg>
<figcaption>图 2 · 女巫识别在找什么。左半部分：一个星形簇——一个地址给许多钱包出资，这些钱包步调一致，事后又把代币归集回去。右半部分：从不同来源、在不同时间出资的独立玩家。聚类工具会标出星形；老练的刷子会随机化，装成独立玩家的样子——所以识别永远做不到完美。</figcaption>
</figure>

- **有代价的资格。** 要求那些很难造假的东西：玩过的赛季、付费通行证、持有一艘 Harbor 船、跨越好几个月的链上活动。
- **聚类。** 通过共同的出资来源、一模一样的时间和一模一样的操作序列把钱包连起来，就像图 2。误判会伤到共用同一个交易所出资的家人和朋友。
- **人格证明。** 要求一种一个人只能持有一次的凭证——World ID 到 2026 年 7 月有 1,800 多万经过 Orb 验证的用户；Human Passport 在 2026 年 9 月统计约 218 万个已验证账户——代价是隐私，以及把不愿意或无法验证的人排除在外（[[proof-of-personhood]]）。
- **自首。** 给刷子一个更小但“干净”的份额，换取坦白。据报道，LayerZero 在 2024 年 ZRO 空投之前就这么做过。
- **门槛与上限。** 最低分数（Arbitrum 的 3 分）和每个地址的最高数量，都会压低每个假账号的收益。

### ⑤ 积分、归属式空投、地域屏蔽与法律

**积分计划**成了空投前常见的序曲：用户因为活跃而赚取链下积分，项目方到最后才公布积分换代币的比例。积分让用户在没有代币的时候也保持投入，并且避开了“出售”；它也招来刷子，不透明的规则常常让人觉得“球门一直在挪”。**归属式空投**把领到的代币分期释放；有些空投一开始**不可转让**；**地域屏蔽**则把某些国家的用户排除在外。据广泛报道，EigenLayer 2024 年的 EIGEN 质押空投两样都做了——代币起初不能转让，条款把受限司法辖区的用户挡在门外——也因此招来批评。

法律方面：SEC 2026 年 3 月 17 日的解释性文件涵盖了空投，并指出大多数加密资产本身不是证券，但项目怎样推广一次空投、承诺了什么，仍然要紧（[[securities-law]]）；税务处理因国家而异，有的地方会把收到的空投代币算作收入。这不是法律或税务意见。

> [!FACT] 现状，截至 2026 年 9 月
> - “最大的空投”取决于算法：CoinGecko 的排名（按历史最高价值，只统计 2020–2023 年）把 UNI 排第一，64.3 亿美元，其后是 APE、DYDX、ARB（19.7 亿美元）和 ENS——它的时间窗口不包括 Hyperliquid 在 2024 年 11 月 29 日的 HYPE 创世分发，那次分到约 94,000 个地址（据报道约占供应的 31%）。
> - 人格证明凭证在增长，但离普及还很远（World ID 经 Orb 验证 1,800 多万，2026 年 7 月）。
> - Harbor 的方案：10,000,000 HBR、5,000 名玩家、一个根 `0x242d…a5f8`、每位玩家一条领取记录，截止后未领取的 HBR 清扫进 DAO。

## @analogy
一个小镇要把新社区菜园的份额发给每位居民。镇上没有寄出 5,000 张证书（推送），而是由镇务员把居民名单封存起来，只把它的指纹钉在镇公所门上（根）。想领份额的居民，带着名单上自己那一行，再加一串盖了章的 13 张回执，证明这一行怎样一路连到那个指纹（证明）。镇务员核对这串回执，在登记簿上勾掉这位居民的名字（领取记录），然后交出份额。截止日之后，剩下的份额交给菜园委员会（清扫给 DAO）。与此同时，有人用假名租了 400 个信箱想多领几份（女巫），小镇只好决定要不要查借书证、水电账单，或者本人到场（有代价的资格、人格证明）。

比喻在哪里失效：这里的镇务员是一份合约，完全没有判断力。它听不懂“我的回执丢了”或者“那是我的旧地址”；名单上写的是谁，它就付给谁，哪怕带着文件来的是别人；指纹一旦钉上，谁也不能修改名单——镇长也不行。这种死板恰恰是重点：没人能在事后悄悄把朋友加进名单。

## @misconceptions
- **“默克尔空投把每个人的额度都存在链上。”** — 链上只存 32 字节的根；清单在链下公布，每个领取者自己提供证明。
- **“默克尔根能让名单保密。”** — 根是承诺，不是加密。空投名单通常会公开，好让应用能生成证明。
- **“压缩的已领取位图总是更好的选择。”** — 它每次领取能省约 17,000 Gas，但只有索引在叶子里时才安全；叶子是 (account, amount) 时，一份证明可以用许多个索引反复领取。
- **“女巫识别可以做到完美。”** — 每一道过滤都在“漏掉的刷子”和“误伤的真实用户”之间取舍；抬高造假成本往往比追着抓更有效。
- **“空投代币是没有任何附带条件的白给的钱。”** — 领取者可能要交税、受地域限制或归属期约束，而且往往一起涌进一个很浅的市场卖出。

## @takeaways
- 默克尔分发器只存一个根；每次领取用最多 \(\lceil \log_2 n \rceil\) 个哈希证明一片叶子 \((\text{account}, \text{amount})\)——Harbor 的 5,000 名玩家是 13 个，根 `0x242d…a5f8`。
- `HarborAirdrop` 组合了 `MerkleProof.verifyCalldata`、按账户的领取记录、截止时间和清扫给 DAO。
- 一次领取约 86,000 Gas——按 2026 年的费率在 L1 上几美分，在 Base 上不到一美分的零头；压缩位图能省约 17,000，但需要把索引放进叶子。
- 当 \(r(1-d) > c\) 时女巫农场就赚钱；用有代价的资格抬高 \(c\)，往往比提高 \(d\) 更有力。
- 积分、归属、不可转让和地域屏蔽，共同决定了代币最终真正落在谁手里。

## @quiz
1. 在 HarborAirdrop 那棵 5,000 片叶子的树里，证明一条记录最多需要多少个兄弟哈希？
   - [ ] 5,000
   - [ ] 256
   - [x] 13
   - [ ] 1
   > \(\lceil \log_2 5{,}000 \rceil = 13\)。每个哈希把证明往上推一层；合约只存根。
2. HarborAirdrop 的叶子是 (account, amount)。为什么按领取者自报的索引，把领取记在压缩位图里是不安全的？
   - [ ] 位图最多只能存 256 个标记
   - [x] 证明并不固定索引，同一份有效证明可以用第 0、1、2……号来领，每次都是一个新的位
   - [ ] 马洛里可以改数量而不破坏证明
   - [ ] 位图比映射更贵
   > 排序配对的证明只证明成员身份，不证明位置。按账户（叶子承诺过的东西）记录是安全的；压缩位图需要把索引哈希进叶子，那会得到另一个根。
3. 马洛里运营 400 个假账号，每个成本 8 美元，每个期望拿到 40 美元的 HBR。Harbor 的过滤能抓出 60%。预期利润和盈亏平衡识别率各是多少？
   - [ ] 利润 16,000 美元；盈亏平衡在 100%
   - [ ] 亏损 3,200 美元；盈亏平衡在 20%
   - [ ] 利润 6,400 美元；盈亏平衡在 60%
   - [x] 利润 3,200 美元；盈亏平衡在 80%
   > \(\Pi = 400 \times (40 \times 0.4 - 8) = \$3{,}200\)；\(d^{*} = 1 - 8/40 = 80\%\)。要求一张 25 USDC 的通行证，就能把盈亏平衡点压到 17.5%。
4. 在叶子带索引、使用压缩位图的版本里，为什么同一个位图字里的第 23 次领取，比第一次便宜约 17,000 Gas？
   - [x] 第一次领取把这个字从零写成非零（22,100 Gas）；之后的领取只是修改一个非零的字（5,000）
   - [ ] 之后的领取证明更短
   - [ ] 合约在第一次领取后缓存了根
   - [ ] Base 对重复交易打折
   > SSTORE 定价：冷的从零到非零写入 22,100；冷的非零到非零写入 5,000。每个字容纳 256 个标记，所以 5,000 名玩家只需 20 个插槽。
5. 截止之后，HarborAirdrop 里还剩 3,078,750 HBR。会发生什么？
   - [ ] 它们会被自动销毁
   - [ ] 雷米的地址可以把它们提走
   - [x] 任何人都可以调用 `sweep()`，把全部余额转进 DAO 金库
   - [ ] 它们永远锁在里面
   > `sweep` 检查截止时间已过，然后把全部余额转给不可变的 `dao` 地址。迟到的领取以 `ClaimsClosed` 回滚。

## @further
- [Uniswap：推出 UNI（2020）](https://blog.uniswap.org/uni) — 400 UNI 的追溯空投及其快照规则。
- [Arbitrum：空投资格与分配](https://docs.arbitrum.foundation/airdrop-eligibility-distribution) — 一次带女巫过滤的积分制空投，文档写得很细。
- [OpenZeppelin merkle-tree 库](https://github.com/OpenZeppelin/merkle-tree) — 这里用到的 StandardMerkleTree 叶子格式。
- [OpenZeppelin Contracts：工具库（MerkleProof、BitMaps）](https://docs.openzeppelin.com/contracts/5.x/api/utils) — 证明验证与位图库。
- [Uniswap merkle-distributor](https://github.com/Uniswap/merkle-distributor) — 经典的领取合约：叶子里有索引、地址和数量，配一张压缩位图。
- [Douceur，《女巫攻击》（2002）](https://www.microsoft.com/en-us/research/publication/the-sybil-attack/) — 为什么没有中心权威时身份如此廉价。

## @next
空投把 10% 交给了玩家；池子还要再拿 5%。可是 HBR 的第一个价格由什么决定——一次发售、一场拍卖，还是一条曲线？[[launch-mechanisms]] 比较代币发售、荷兰式拍卖、联合曲线和 meme 发射台，并替 Harbor 做出选择。
