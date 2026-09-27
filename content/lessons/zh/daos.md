---
id: daos
prereqs: token-features, opsec, rwa
demo: daos
---

# DAO：没有老板的组织

## @hook
Harbor 的金库里有 DAO 那一份 20% 的 HBR（目前已解锁 5,000,000）和 100,000 USDC（示意）。直到今天，动这笔钱只需要几个人在多签上签字。DAO 把“谁握着钥匙谁说了算”换成“投票说了算，合约照办”：提交提案，等一天，投一周，再等两天，执行。谁也跳不过其中任何一步，雷米也不行。

## @bridge
在 [[rwa]] 里，金库考虑把闲置的 100,000 USDC 放进代币化国债基金——可这件事该由谁拍板？到目前为止，是 [[opsec]] 里那个带 48 小时时间锁的管理员多签。[[token-features]] 给 HBR 补上了缺的那一块：`ERC20Votes` 检查点，记得每个区块上谁有多少票。这一课用这些零件组装出 Harbor DAO，并跟着一份提案从想法走到执行。这一课落在第 ④ 个观念：激励——DAO 是一本“谁因为做什么而得到报酬”的规则书；同时依靠第 ③ 个观念：所有权——决定谁能动金库的，是代码而不是某个人。

## @intuition
名字听起来很宏大——去中心化自治组织（decentralized autonomous organization，DAO）——东西本身却很简单。**DAO 就是一个金库，加上一套决定怎么用它的规则，而这些规则由智能合约执行，不由董事会执行。**成员持有代币，代币就是选票，通过的投票由合约自己执行。

任何组织都要回答三个问题：谁能把一件事拿出来表决？一个决定需要多少票？谁去执行？公司的答案是：董事会、股东大会上的多数股份、CEO。Harbor DAO 用数字回答：

1. **谁能提案：**投票权至少 100,000 HBR 的任何人（总量的 0.1%）。
2. **怎样算通过：**赞成票多于反对票，并且投“赞成”或“弃权”的票合计至少 4,000,000 HBR（总量的 4%）。
3. **谁来执行：**一个叫时间锁（timelock）的合约。钱在它手里；投票通过两天后，它原样执行被表决过的那几笔调用，一笔不多。

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="Harbor DAO 的结构：持有人委托投票，Governor 计票，时间锁持有金库并执行">
<defs><marker id="daos-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="48" rx="8" class="fx-box"/><text x="90" y="40" text-anchor="middle" class="fx-t-b">HBR 持有人</text><text x="90" y="57" text-anchor="middle" class="fx-t-sm">玩家 · 团队 · 投资人</text>
<rect x="20" y="130" width="140" height="48" rx="8" class="fx-hl"/><text x="90" y="150" text-anchor="middle" class="fx-t-b">代表</text><text x="90" y="167" text-anchor="middle" class="fx-t-sm">比如萨姆</text>
<rect x="20" y="240" width="140" height="48" rx="8" class="fx-box2"/><text x="90" y="260" text-anchor="middle" class="fx-t-b">HBR 代币</text><text x="90" y="277" text-anchor="middle" class="fx-t-sm">ERC20Votes 检查点</text>
<line x1="90" y1="68" x2="90" y2="128" class="fx-line" marker-end="url(#daos-ah)"/><text x="98" y="102" class="fx-t-sm">delegate()</text>
<rect x="208" y="88" width="408" height="128" rx="12" class="fx-line-muted fx-dash" fill="none"/>
<text x="412" y="82" text-anchor="middle" class="fx-t-sm">没有管理员私钥：只有通过的投票能动金库</text>
<rect x="222" y="112" width="170" height="90" rx="8" class="fx-blue"/><text x="307" y="134" text-anchor="middle" class="fx-t-b">HarborGovernor</text><text x="307" y="153" text-anchor="middle" class="fx-t-sm">提案门槛 100,000 HBR</text><text x="307" y="169" text-anchor="middle" class="fx-t-sm">法定人数：总量的 4%</text><text x="307" y="185" text-anchor="middle" class="fx-t-sm">延迟 1 天 · 投票 7 天</text>
<rect x="444" y="112" width="160" height="90" rx="8" class="fx-gold"/><text x="524" y="134" text-anchor="middle" class="fx-t-b">TimelockController</text><text x="524" y="153" text-anchor="middle" class="fx-t-sm">= 金库 0x31b8…fc6F</text><text x="524" y="169" text-anchor="middle" class="fx-t-sm">最短延迟 2 天</text><text x="524" y="185" text-anchor="middle" class="fx-t-sm">持有 HBR + USDC</text>
<line x1="160" y1="154" x2="220" y2="154" class="fx-line-hl" marker-end="url(#daos-ah)"/><text x="190" y="146" text-anchor="middle" class="fx-t-sm">投票</text>
<path d="M160,264 C200,264 240,240 262,204" fill="none" class="fx-line fx-dash" marker-end="url(#daos-ah)"/><text x="214" y="284" class="fx-t-sm">getPastVotes(voter, snapshot)</text>
<line x1="392" y1="157" x2="442" y2="157" class="fx-line" marker-end="url(#daos-ah)"/><text x="418" y="149" text-anchor="middle" class="fx-t-sm">排队</text>
<rect x="430" y="246" width="230" height="48" rx="8" class="fx-ok"/><text x="545" y="266" text-anchor="middle" class="fx-t">HBR.transfer(奖池, 50,000)</text><text x="545" y="283" text-anchor="middle" class="fx-t">USDC.transfer(市场, 700)</text>
<line x1="524" y1="202" x2="524" y2="244" class="fx-line-ok" marker-end="url(#daos-ah)"/><text x="532" y="236" class="fx-t-ok">执行（2 天后）</text>
</svg>
<figcaption>图 1 · Harbor DAO。持有人把票“借”给代表，Governor 从代币的历史记录里读出每位投票者的票重，而时间锁——它就是金库——只执行通过的内容。虚线框里没有任何所有者私钥。</figcaption>
</figure>

> [!REMI] 交出钥匙
> 上线之前，Harbor 的金库放在工作室的多签后面，外加 48 小时时间锁（见 [[opsec]]）。上线那一周，雷米的团队部署 `HarborGovernor`，把金库——DAO 那 20% 的 HBR 份额（TGE 时解锁 5,000,000，其余 15,000,000 在 48 个月内陆续归属进来）和它的 100,000 USDC（示意）——转进地址为 `0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F` 的 TimelockController，把提案者角色交给 Governor，并放弃管理员角色。从那个区块起，工作室里没有任何人能不经投票从金库里拿走一个 HBR。（教学地址，公开可见，切勿存入资金。）

第一个点子来自萨姆——Harbor 第一位付费玩家。萨姆希望 DAO 出钱办 Harbor 杯决赛：50,000 HBR 作为奖池，再拿 700 USDC 给“谁会夺冠”的预测市场做启动补贴（那个市场是 [[prediction-markets]] 的主题）。萨姆在空投里拿到了 2,500 HBR。

> [!THINK] 提案门槛是 100,000 HBR，萨姆只有 2,500。萨姆能提交这份提案吗？
> 先猜，再点开答案。
> ---
> 单靠自己不行——但 HBR 的票可以**委托**（delegate）。如果另外 39 位同样领到 2,500 HBR 的玩家把票委托给萨姆，萨姆的投票权就是 \(40 \times 2{,}500 = 100{,}000\) HBR，正好够门槛。委托转移的是票，不是代币：每位玩家的 HBR 仍在自己手里，随时可以把票收回。

提交之后，提案的一生是固定的：投票开始前**停一天**，**投票七天**，计票，在时间锁里**再等两天**，然后执行。最少十天。听起来很慢，而且是故意这么慢。第一次停顿让大家注意到提案、安排好委托；投票期给每个人一周时间；最后的等待让讨厌这个结果的人能在它生效之前卖出或撤出。每一段延迟都是一道防线。

> [!HISTORY] 最早的“The DAO”
> 这个名字来自 2016 年一个就叫 The DAO 的实验：2016 年 4 月 30 日开始众筹，从 11,000 多名投资人那里募集了价值超过 1.5 亿美元的 ETH，打算由代币投票决定投资哪些项目。2016 年 6 月 17 日，攻击者利用重入漏洞（见 [[vulnerabilities]]）抽走了 360 万 ETH；以太坊在 2016 年 7 月 20 日硬分叉追回资金，没有分叉的那条链延续为以太坊经典（Ethereum Classic）。2017 年 7 月，SEC 认定 The DAO 的代币属于证券。今天的 DAO 都是它的后代——只是换成了审计过的模块化合约和刻意设计的延迟。

并不是每个 DAO 都在链上投票。很多 DAO 在 Snapshot 上做免费的链下投票，一票就是一条签名消息，再由一个多签去执行结果。这样更便宜、更快，但你得相信多签会照办。链上治理让投票本身触发执行，省掉了这层信任——这正是 Harbor 的选择。

这一课拆成六块：

- ① 机器本身：Governor、时间锁与 Solidity 里的 `HarborGovernor`
- ② 一份提案的一生
- ③ 票从哪里来：委托、检查点与法定人数
- ④ 真实的 DAO，真实的参数
- ⑤ 链下投票、多签与否决权
- ⑥ 法律外壳与现状（2026）

## @mechanics

### ① 机器本身：Governor、时间锁与 HarborGovernor

在 EVM 链上，标准的积木是 **OpenZeppelin 的 Governor**。它是模块化的，需要什么就继承什么：

- `Governor`——核心：提案、提案状态、哈希和投票入口。
- `GovernorSettings`——投票延迟、投票期和提案门槛，之后可以由治理投票修改。
- `GovernorCountingSimple`——三种票：反对（0）、赞成（1）、弃权（2）。
- `GovernorVotes`——从实现了 `IVotes` 的代币（HBR 的 `ERC20Votes`）读取投票权。
- `GovernorVotesQuorumFraction`——法定人数（quorum）按快照时代币总量的百分比计算。
- `GovernorTimelockControl`——让执行经过一个 `TimelockController`。

下面是 Harbor 的 Governor，用 Solidity 0.8.x 和 OpenZeppelin Contracts 5 可以编译通过：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IVotes} from
  "@openzeppelin/contracts/governance/utils/IVotes.sol";
import {TimelockController} from
  "@openzeppelin/contracts/governance/TimelockController.sol";
import {Governor} from
  "@openzeppelin/contracts/governance/Governor.sol";
import {GovernorSettings} from
  "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import {GovernorCountingSimple} from
  "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import {GovernorVotes} from
  "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import {GovernorVotesQuorumFraction} from
  "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import {GovernorTimelockControl} from
  "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";

/// @title HarborGovernor: HBR holders govern the Harbor DAO treasury
/// @notice Votes come from HBR's ERC20Votes checkpoints; passed
///         proposals wait 2 days in the TimelockController.
contract HarborGovernor is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{
    // HBR counts time in Base blocks (2 s): 1 day = 43,200 blocks
    uint48 public constant VOTING_DELAY = 43_200; // 1 day
    uint32 public constant VOTING_PERIOD = 302_400; // 7 days
    uint256 public constant THRESHOLD = 100_000e18; // 100,000 HBR

    /// @param hbr the HBR token (ERC20Votes)
    /// @param treasury the TimelockController (min delay 2 days)
    constructor(IVotes hbr, TimelockController treasury)
        Governor("HarborGovernor")
        GovernorSettings(VOTING_DELAY, VOTING_PERIOD, THRESHOLD)
        GovernorVotes(hbr)
        GovernorVotesQuorumFraction(4) // 4% of total supply
        GovernorTimelockControl(treasury)
    {}

    // Overrides Solidity requires: two parents implement these.
    function state(uint256 id) public view
        override(Governor, GovernorTimelockControl)
        returns (ProposalState) { return super.state(id); }

    function proposalNeedsQueuing(uint256 id) public view
        override(Governor, GovernorTimelockControl)
        returns (bool) { return super.proposalNeedsQueuing(id); }

    function proposalThreshold() public view
        override(Governor, GovernorSettings)
        returns (uint256) { return super.proposalThreshold(); }

    function _queueOperations(uint256 id, address[] memory t,
        uint256[] memory v, bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
        returns (uint48) {
        return super._queueOperations(id, t, v, c, d);
    }

    function _executeOperations(uint256 id, address[] memory t,
        uint256[] memory v, bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
    { super._executeOperations(id, t, v, c, d); }

    function _cancel(address[] memory t, uint256[] memory v,
        bytes[] memory c, bytes32 d)
        internal override(Governor, GovernorTimelockControl)
        returns (uint256) { return super._cancel(t, v, c, d); }

    function _executor() internal view
        override(Governor, GovernorTimelockControl)
        returns (address) { return super._executor(); }
}
```

底部七个重写函数里没有任何逻辑。Solidity 要求写出它们，是因为 `Governor` 和 `GovernorTimelockControl`（或 `GovernorSettings`）都实现了同一个函数，编译器要你明确确认调用顺序；`super` 沿着你在 [[solidity-advanced]] 里见过的线性化继承链往上走。

| 参数 | Harbor 的取值 | 合约里的写法 |
|---|---|---|
| 提案门槛 | 100,000 HBR = 总量的 0.1% | `100_000e18`（HBR 有 18 位小数） |
| 法定人数 | 总量的 4% = 4,000,000 HBR | `GovernorVotesQuorumFraction(4)` |
| 投票延迟 | 1 天 | 43,200 个区块 |
| 投票期 | 7 天 | 302,400 个区块 |
| 时间锁 | 2 天 | `TimelockController` 最短延迟 172,800 秒 |

> [!DEEP] 用区块还是用秒？ERC-6372 时钟
> Governor 向代币询问“现在几点”（`clock()`，由 ERC-6372 标准化）。除非代币重写了 `clock()`，`ERC20Votes` 按区块号计时，此时它的 `CLOCK_MODE()` 返回 `mode=blocknumber&from=default`。所以延迟和投票期的单位是区块：Base 每 2 秒出一个块，一天就是 \(86{,}400 / 2 = 43{,}200\) 个块。如果 HBR 改成返回 `block.timestamp`，你就该写 `1 days` 和 `7 days`。时间锁则永远按秒计。把两种单位搞混是经典的部署错误：在区块时钟上把“一天”写成 86,400，在 Base 上会变成两天。

Governor 自己从不持有资金，持有资金的是 **TimelockController**，而它的角色决定谁能碰这笔钱。Harbor 这样接线（部署脚本的片段）：

```solidity
// fragment: deployment wiring (Foundry script, simplified)
address[] memory none = new address[](0);
TimelockController treasury =
    new TimelockController(2 days, none, none, msg.sender);
HarborGovernor gov = new HarborGovernor(IVotes(hbr), treasury);

treasury.grantRole(treasury.PROPOSER_ROLE(), address(gov));
treasury.grantRole(treasury.CANCELLER_ROLE(), guardianSafe);
treasury.grantRole(treasury.EXECUTOR_ROLE(), address(0));
treasury.renounceRole(treasury.DEFAULT_ADMIN_ROLE(), msg.sender);
```

提案者角色只给 Governor，所以只有通过的投票才能往时间锁里排任何操作。把 `EXECUTOR_ROLE` 给 `address(0)`，意思是延迟期满后任何人都可以执行。守护者多签可以取消排队中的操作，却不能创建操作（第 ⑤ 部分细讲）。最要紧的是最后一行。

> [!WARN] 名义上的 DAO
> 如果部署者始终不放弃 `DEFAULT_ADMIN_ROLE`，这把私钥就能给自己授予提案者角色、安排任意转账——代币投票就成了一场表演。相信任何一个“DAO”之前，先在区块浏览器上读一读它时间锁的 `RoleGranted` 和 `RoleRevoked` 事件：谁能提案、谁能取消、除了时间锁自己之外还剩不剩管理员。

### ② 一份提案的一生

提案不是一段文字，而是**一串合约调用**。萨姆提交的是 `propose(targets, values, calldatas, description)`：要调用哪些合约、每次调用附带多少 ETH、ABI 编码好的 calldata（见 [[abi-calldata]]），以及一段给人看的描述。Governor 把这些全部哈希起来，作为提案的名字：

$$
\text{proposalId} = \text{uint256}\Big(\text{keccak256}\big(\text{abi.encode}(\mathbf{t},\, \mathbf{v},\, \mathbf{c},\, H(\text{desc}))\big)\Big)
$$

其中 \(\mathbf{t}\) 是目标地址数组，\(\mathbf{v}\) 是 ETH 金额数组，\(\mathbf{c}\) 是 calldata 字节串数组，\(H(\text{desc})\) 是描述文字的 Keccak-256 哈希。因为这个 ID 锁定了每一个字节，**投票者表决的是精确的调用，而不是标题**。

> [!EXAMPLE] 逐字节看 HIP-1
> 目标：主网 HBR，地址 `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`（= `createAddress(Remi, 1)`，见 [[deploy-token]]），以及 Base 上的 USDC `0x8335…2913`。金额：\([0, 0]\)。
> calldata 1：`transfer(奖池, 50,000 × 10^18)` = `0xa9059cbb` + 32 字节地址 + `0x…0a968163f0a57b400000`。
> calldata 2：`transfer(市场, 700 × 10^6)` = `0xa9059cbb` + 32 字节地址 + `0x…29b92700`。
> （奖池和市场合约都是教学地址——公开可见，切勿存入资金。）
> 描述：“HIP-1: Fund the Harbor Cup final”，其哈希为 `0x2b4367d7…d41081f1`。
> 结果：proposalId = `0x5ca39d669d4d0ee0…a5c63ff2b9`（用 `_eth.js` 计算，并与 ethers v6 交叉核对）。把 700 USDC 改成 7,000，就得到另一个 ID——那是另一份提案，得重新投票。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="提案的状态机与 Harbor 的时间安排">
<defs><marker id="daos-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="30" width="110" height="40" rx="8" class="fx-box"/><text x="69" y="55" text-anchor="middle" class="fx-t-b">待投票</text>
<rect x="150" y="30" width="110" height="40" rx="8" class="fx-hl"/><text x="205" y="55" text-anchor="middle" class="fx-t-b">投票中</text>
<rect x="286" y="30" width="110" height="40" rx="8" class="fx-ok"/><text x="341" y="55" text-anchor="middle" class="fx-t-b">已通过</text>
<rect x="422" y="30" width="110" height="40" rx="8" class="fx-gold"/><text x="477" y="55" text-anchor="middle" class="fx-t-b">排队中</text>
<rect x="558" y="30" width="110" height="40" rx="8" class="fx-ok"/><text x="613" y="55" text-anchor="middle" class="fx-t-b">已执行</text>
<rect x="14" y="130" width="110" height="40" rx="8" class="fx-box2"/><text x="69" y="155" text-anchor="middle" class="fx-t-b">已取消</text>
<rect x="286" y="130" width="110" height="40" rx="8" class="fx-bad"/><text x="341" y="155" text-anchor="middle" class="fx-t-b">未通过</text>
<line x1="124" y1="50" x2="148" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="260" y1="50" x2="284" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="396" y1="50" x2="420" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="532" y1="50" x2="556" y2="50" class="fx-line" marker-end="url(#daos-ah2)"/>
<line x1="69" y1="70" x2="69" y2="128" class="fx-line fx-dash" marker-end="url(#daos-ah2)"/><text x="76" y="104" class="fx-t-sm">提案人撤回</text>
<line x1="230" y1="70" x2="300" y2="128" class="fx-line-bad" marker-end="url(#daos-ah2)"/><text x="286" y="96" class="fx-t-bad">人数不足，或</text><text x="286" y="110" class="fx-t-bad">赞成 ≤ 反对</text>
<text x="69" y="20" text-anchor="middle" class="fx-t-sm">第 0 → 1 天</text><text x="205" y="20" text-anchor="middle" class="fx-t-sm">第 1 → 8 天</text><text x="341" y="20" text-anchor="middle" class="fx-t-sm">第 8 天</text><text x="477" y="20" text-anchor="middle" class="fx-t-sm">第 8 → 10 天</text><text x="613" y="20" text-anchor="middle" class="fx-t-sm">第 10 天起</text>
<text x="410" y="120" class="fx-t-sm">queue()：timelock.scheduleBatch(…, 2 天)</text>
<text x="410" y="140" class="fx-t-sm">execute()：timelock.executeBatch(…)</text>
<text x="410" y="160" class="fx-t-sm">queue() 和 execute() 谁都可以调用</text>
<line x1="14" y1="205" x2="668" y2="205" class="fx-axis"/>
<text x="14" y="222" class="fx-t-sm">提交</text><text x="150" y="222" class="fx-t-sm">快照 t<tspan dy="3">s</tspan></text><text x="286" y="222" class="fx-t-sm">截止</text><text x="560" y="222" class="fx-t-sm">eta = 排队 + 2 天</text>
</svg>
<figcaption>图 2 · 一份提案会经过的各个状态，以及 Harbor 的时间安排。票重在快照点（一天投票延迟结束时）读取；没够法定人数或没赢得多数的提案，就永久停在“未通过”。</figcaption>
</figure>

这些状态是 `IGovernor` 里的一个枚举：**待投票**（Pending，已创建，等快照）、**投票中**（Active）、截止后的**未通过**（Defeated）或**已通过**（Succeeded）、**排队中**（Queued，在时间锁里）、**已执行**（Executed）、**已取消**（Canceled）。还有一个**已过期**（Expired），给那些允许排队操作过期作废的时间锁用；OpenZeppelin 的 TimelockController 没有过期机制，所以 Harbor 永远不会出现这个状态。提案人只能在“待投票”阶段撤回；进入“排队中”之后，持有时间锁取消者角色的人可以叫停。

最快的决定需要多久？

$$
T_{\min} = T_{\text{delay}} + T_{\text{vote}} + T_{\text{lock}}
$$

其中 \(T_{\text{delay}}\) 是投票延迟，\(T_{\text{vote}}\) 是投票期，\(T_{\text{lock}}\) 是时间锁的最短延迟。对 Harbor：\(T_{\min} = 1 + 7 + 2 = 10\) 天，也就是 \(43{,}200 + 302{,}400 = 345{,}600\) 个区块，再加 172,800 秒。Uniswap 的链上流程是 \(2 + 7 + 2 = 11\) 天，Compound 是 \(2 + 3 + 2 = 7\) 天（它的文档写着“至少一周”）。速度的代价是安全：一个一小时就能行动的 DAO，也可能在一小时内被掏空。

推动提案往前走，不需要任何特殊身份。提案“已通过”之后谁都能调用 `queue(...)`，时间锁延迟期满之后谁都能调用 `execute(...)`；两者都接收同样四个参数，重新算出 proposalId，再检查状态。

### ③ 票从哪里来：委托、检查点与法定人数

在 HBR 里，**余额不等于选票**。`ERC20Votes` 只给已经委托出去的代币计投票权——委托给别人或者委托给自己都行——所以从没调用过 `delegate` 的玩家票数为零。一位代表在时刻 \(t\) 的投票权是

$$
V_d(t) = \sum_{h \,:\, \delta_h(t) = d} \text{bal}_h(t)
$$

其中 \(V_d(t)\) 是代表 \(d\) 在时刻 \(t\) 的投票权；求和遍历所有在该时刻选择 \(d\) 作为代表（\(\delta_h(t) = d\)）的持有人 \(h\)；\(\text{bal}_h(t)\) 是该持有人的 HBR 余额。每一次改变某位代表票数总和的转账或改委托，都会往代币的存储里写一个**检查点**（checkpoint）——一对（区块，新总数）——而 `getPastVotes(d, t)` 用二分查找回答“\(d\) 在区块 \(t\) 有多少票”。萨姆的情况：\(V_{\text{萨姆}} = 2{,}500 + 39 \times 2{,}500 = 100{,}000\) HBR，正好过门槛，因为 `propose` 检查的是 `getVotes(proposer, clock() - 1) >= threshold`。

在终端里，一位玩家的委托和萨姆由此得到的投票权是这样的（`$HBR` 和 `$SAM` 保存地址，`ETH_RPC_URL` 指向一个 Base 的 RPC，`--account` 使用 Foundry 的密钥库，绝不用明文私钥）：

```bash
cast send $HBR "delegate(address)" $SAM --account player
cast call $HBR "getVotes(address)(uint256)" $SAM
```

Governor 在**快照点** \(t_s = t_0 + T_{\text{delay}}\) 称量每一张票，而不是在投票者点按钮的那一刻。快照之后买入、借入或收到的代币，对这份提案没有任何分量。就这一条规则，挡住了 2022 年掏空 Beanstalk 的闪电贷攻击——故事在 [[governance]] 里。

然后计票做两道检查：

$$
\underbrace{\text{For} + \text{Abstain}}_{\text{计入法定人数}} \;\ge\; \frac{4}{100} \times S(t_s) \qquad\text{且}\qquad \text{For} > \text{Against}
$$

其中 For、Against、Abstain 分别是赞成、反对、弃权的票数，\(S(t_s)\) 是快照时 HBR 的总量（100,000,000，所以法定人数是 4,000,000 HBR）。赞成 5.2M、反对 1.1M、弃权 0.3M 时：\(5.2\text{M} + 0.3\text{M} = 5.5\text{M} \ge 4\text{M}\)，且 \(5.2\text{M} > 1.1\text{M}\)，HIP-1 通过。赞成 3.6M、反对 0.1M、弃权 0.2M 时，赞成占了 97%，可是 \(3.6\text{M} + 0.2\text{M} = 3.8\text{M} < 4\text{M}\)：未通过。

注意漏掉了什么：**反对票永远不计入法定人数。**反对者投弃权，会帮提案凑人数；投反对则不会。所以反对者要么投反对，要么干脆不来——而一个冷清的 DAO 什么也决定不了。

法定人数是*总量*的 4%，可总量里有很多代币根本投不了票。金库的 HBR 在时间锁里，时间锁从不委托；启动流动性锁在 HBR/USDC 池子里。上线当天流通的 20,000,000 HBR 里，只有空投给玩家的 10,000,000 能投票——也就是全部玩家代币的 40% 都得来投赞成或弃权。到第 12 个月，大约 27,250,000 HBR 可以投票，而团队和早期投资人解锁的 8,500,000 HBR 单独就超过了法定人数。自己试试：

::demo[daos-quorum]

这种张力——早期法定人数高到真实投票率够不着，后期却又低到挡不住大户——正是 Arbitrum 如今改用*已委托*投票权来设定法定人数的原因（见第 ④ 部分），也是 [[governance]] 要用一整课讨论“财阀统治”的原因。

### ④ 真实的 DAO，真实的参数

Harbor 的数字不是凭空编的：它照搬了 Uniswap 的比例（0.1% 提案，4% 通过）。下面是几个大型 DAO 的配置，取自它们自己的文档：

| DAO | 提案门槛 | 通过条件 | 最短时间 |
|---|---|---|---|
| Uniswap | 已委托 1M UNI | 赞成 40M UNI（约为 1B 的 4%）且赞成 > 反对 | 论坛 RFC 7 天；Snapshot 5 天、需 10M UNI 赞成；然后延迟 2 天、投票 7 天、时间锁 2 天 |
| Compound（GovernorBravo） | 超过 25,000 COMP（或锁 100 COMP 发起“自主提案”） | 赞成 ≥ 400,000 票且过半 | 审阅 2 天、投票 3 天、时间锁 2 天 |
| Arbitrum | 已委托 ≥ 1M ARB | 法定人数随已委托投票权（DVP）变化：宪法类提案 \(0.5 \times\) DVP，限定在 150–450M ARB；其他提案 \(0.4 \times\) DVP，限定在 100–300M | 投票 14 天（若在最后阶段才达到法定人数则延长 2 天）；全程 27 或 42 天 |
| Harbor | 100,000 HBR（0.1%） | 4,000,000 HBR（4%）且赞成 > 反对 | 1 + 7 + 2 = 10 天 |

Arbitrum 的规则值得多看一眼，因为它回答了第 ③ 部分的问题。非宪法类提案的法定人数是 \(Q = \min(\max(0.4 \times \text{DVP},\ 100\text{M}),\ 300\text{M})\) ARB：它跟踪的是真实存在的票，而不是总量；下限防止极少数人就能通过提案，上限防止委托越来越多时法定人数变得够不着。Arbitrum 由 12 名成员组成的安全委员会在紧急情况下凭 12 人中 9 人签名即可行动——这是对“只有投票说了算”的一个刻意而有边界的例外。

有两个 DAO 加了第二个议院。**Optimism** 把权力分给代币院（Token House，按代币加权）和公民院（Citizens' House，一人一票；自 2025 年第 8 季起由终端用户、应用和链三类成员组成）；多数决定以“乐观通过”方式生效，除非被否决，而每一类利益相关方都可以否决对自己不公平的决定。**Lido** 运行*双重治理*（dual governance，自 2025 年 7 月 4 日起在以太坊主网上线）：stETH 持有人——他们受 LDO 投票的影响，却不持有 LDO——可以把 stETH 锁进一个托管合约。锁仓达到 stETH 总量的 1% 时，提案会被一个 5 到 45 天的动态时间锁推迟（“否决信号”）；达到 10% 时触发“愤怒退出”（rage quit），治理被冻结，直到托管的 stETH 全部取回。核心想法是：承担决定后果的人，应该有刹车，也有出口。

这套机器确实被用来做大决定。Uniswap 的“UNIfication”提案——开启协议费并从金库销毁 1 亿 UNI——以 125,342,017 UNI 赞成、742 反对通过（法定人数 4,000 万），2025 年 12 月 25 日投票结束，12 月 28 日执行。

### ⑤ 链下投票、多签与否决权

**Snapshot** 是用得最多的非链上投票工具。一票就是一条存放在链下的签名消息，所以不花 Gas；票重由“投票策略”决定（某个区块时的代币余额、已委托余额、NFT 等）。代价写在 Snapshot 自己的文档里：除非 DAO 加一座执行桥，否则结果**不在链上强制执行**——比如 Safe 的 oSnap/SafeSnap，它在一段乐观挑战期后执行通过的结果；或者 Snapshot X，在 EVM 链和 Starknet 上做完全链上的投票。没有这样的桥，就得由一个多签读取结果、手动执行，而你得相信签名人会照办。

**Safe 多签**（M-of-N）几乎出现在每一个 DAO 里，担任三种角色之一：持有金库（对 Snapshot 治理的 DAO 而言），充当可以否决或暂停的*守护者*（guardian），或者像 Arbitrum 那样充当紧急委员会。设计问题永远是同一个：它不经投票能用多大的权力？

| 方案 | 靠什么执行 | 每次投票的成本 | 额外引入的信任 |
|---|---|---|---|
| 链上 Governor + 时间锁 | 合约 | 每位投票者付 Gas（Base 上几美分） | 只有代码及其管理员角色 |
| Snapshot + 多签执行 | 签名人的诚实 | 无 | M-of-N 签名人 |
| Snapshot + oSnap 类执行桥 | 乐观挑战 | 无 | 会对错误执行提出异议的监督者 |
| Governor + 可取消的守护者 | 合约，外加否决权 | Gas | 守护者能拦，不能偷 |

Harbor 选的是最后一行。它的守护者多签只持有 `CANCELLER_ROLE`：在排队的两天里，它可以拦下一次攻击（比如一份 calldata 与描述不符的提案），但永远不能安排或执行任何操作。DAO 自己也可以通过投票撤掉守护者。在这之上是一条常见的流程：先在论坛发帖讨论，可选地在 Snapshot 做一次“温度测试”，再进行链上投票——和 Uniswap 的顺序一模一样。

### ⑥ 法律外壳与现状（2026）

代码决定谁能动金库，却决定不了谁会被起诉。在 **Ooki DAO** 案中，美国联邦法院（加州北区，Orrick 法官）于 2023 年 6 月 8 日作出有利于 CFTC 的缺席判决：该 DAO 是一个可以被送达的*非法人团体*（unincorporated association），并且是《商品交易法》意义上的“人”。处罚包括 643,542 美元民事罚款、永久禁令和关闭网站，理由是在未注册、未做 KYC 的情况下提供非法的场外杠杆交易。给代币持有人的教训是：参与投票可能让你成为一个团体的成员——甚至承担个人责任——除非 DAO 套了一层法律外壳。

这样的外壳现在有了。怀俄明州的 **DUNA**（去中心化非法人非营利协会法，2024 年 3 月 7 日签署，2024 年 7 月 1 日生效）要求至少 100 名成员，允许治理规则写在智能合约里，成员少于 100 人时退回为普通的非法人团体。Uniswap 治理投票决定成为一个 DUNA——“DUNI”，约于 2025 年 9 月 9 日通过——以便签合同、纳税并保护参与者。马绍尔群岛提供 **DAO LLC**（2022 年法案，2023 年修订）；开曼的**基金会公司**（foundation company）是最常见的离岸外壳：没有股东，可以拥有知识产权、签署合同。以上都不是法律建议；其余内容交给 [[securities-law]] 和 [[regulation]]。

> [!FACT] 现状（截至 2026 年 9 月）
> - **工具：**OpenZeppelin Governor（兼容 Tally）是默认的链上方案；链下投票以 Snapshot 为主；很多金库放在 Safe 多签里。
> - **钱：**DAO 金库合计数百亿美元，**大部分是 DAO 自己的代币**，所以美元价值随币价大起大落。
> - **参与度：**学术综述一再发现投票率低、投票权集中；委托是标准的补救办法。
> - **规则在演化：**Arbitrum 的法定人数已改为按已委托投票权计算（2026 年）；Lido 的双重治理自 2025 年 7 月 4 日上线；Uniswap 通过投票开启了 v4 协议费（第 100 号提案：赞成 46.6M、反对 1.27M，2026 年 7 月 27 日执行）。

Harbor 最后得到的是：一个任何拥有 100,000 HBR 已委托票数的人都能使用的 Governor，一个没有任何单把私钥能控制的金库，从想法到执行至少十天，外加一个只能说“停”、永远不能说“付”的守护者。

## @analogy
想象一栋合作公寓楼有一个公共银行账户。每位住户持有股份；开不了会的住户把签好字的委托书交给邻居。持有足够股份或委托书的住户，可以把一项动议列入议程。动议必须写成精确的付款指令——“付 50,000 到比赛主办方的账户”——而不是一个愿望。表决之后，银行只在会议纪要提交两天后执行指令，而且只执行纪要里写的那几笔，一分不差。

各个部件对得很整齐。股份是 HBR，委托书是委托，议程规则是提案门槛，出席规则是法定人数，带两天冻结期的银行是时间锁。纪要里精确的付款指令就是 calldata，而它们的指纹就是 proposalId。楼里那位能拒绝处理一份明显伪造的纪要、但自己写不了纪要的管理员，就是只拿着取消角色的守护者。

类比失效的地方：合作公寓有法院、董事会和登记处来纠错；链上通过的提案会原样执行，哪怕它是个错误。公寓的股份没法借来用一个下午，代币却可以——所以票要按投票开始前的快照来数。还有，世界上任何人都能在公开市场上买入 HBR，参加下一次“业主大会”，这是合作公寓的章程绝不会允许的。

## @misconceptions
- **“DAO 里没有人说了算。”** —— 总有人手握权力：大户、活跃的代表，以及在时间锁里持有角色的人。先看角色，再信标签。
- **“我持有代币，就等于在投票。”** —— 在 `ERC20Votes` 里，没有委托的代币没有票。你必须委托一次，给自己或给别人。
- **“90% 赞成就能通过。”** —— 前提是赞成加弃权达到法定人数（Harbor 是 4,000,000 HBR），并且赞成多于反对。投票率低的“压倒性胜利”一样会失败。
- **“Snapshot 上的投票会动金库。”** —— Snapshot 在链下。总得有人——一个多签或一座执行桥——去把结果落实。
- **“DAO 能让成员免于法律责任。”** —— 在 Ooki 案中，法院把 DAO 当成了非法人团体。DUNA 这类外壳之所以存在，正是因为默认状态说不清楚。
- **“时间锁只是走个形式。”** —— 它是反应窗口：钱动之前，最后的机会去退出、去发现恶意 calldata，或者让守护者取消。

## @takeaways
- DAO 是一个金库加上由合约执行的规则；在 OpenZeppelin 方案里，Governor 负责计票，TimelockController 持有资金并执行。
- 提案是一串调用；它的 ID 是目标、金额、calldata 和描述哈希的 Keccak 哈希，所以投票者批准的是精确的字节。
- 投票权来自委托，并在快照点（提交后过一个投票延迟）从检查点读取。
- 提案只有在赞成加弃权达到法定人数、且赞成多于反对时才通过；Harbor 最短流程是 1 + 7 + 2 = 10 天。
- 真实的 DAO 用不同方式调这些参数（Uniswap、Compound、Arbitrum 的 DVP 法定人数），还会加第二议院或否决权（Optimism、Lido）。
- 代码控制金库，却管不了法律：DUNA 这类法律外壳回答的是 Ooki 案提出的责任问题。

## @quiz
1. 萨姆持有 2,500 HBR，Harbor 的提案门槛是 100,000 HBR。什么能让萨姆提交 HIP-1？
   - [ ] 在调用 `propose` 的同一笔交易里买入 97,500 HBR
   - [x] 在萨姆提交提案的那个区块之前，有足够多的玩家把票委托给萨姆
   - [ ] 请守护者多签共同签署这份提案
   - [ ] 先在 Snapshot 上发布，这样门槛会降低
   > `propose` 检查的是 `getVotes(proposer, clock() - 1)`，也就是萨姆在上一个区块的投票权。同一笔交易里买的代币来得太晚，守护者和 Snapshot 也改变不了门槛。39 位各有 2,500 HBR 的玩家委托就够了。
2. 一次投票结束时，赞成 3.6M、反对 0.1M、弃权 0.2M；法定人数是 1 亿 HBR 的 4%。结果如何？
   - [ ] 通过——97% 的票是赞成
   - [ ] 通过，因为弃权票不算
   - [x] 未通过——赞成加弃权为 3.8M，低于 4M 的法定人数
   - [ ] 未通过，因为反对票也计入法定人数
   > 法定人数只数赞成加弃权：\(3.6\text{M} + 0.2\text{M} = 3.8\text{M} < 4\text{M}\)。在 `GovernorCountingSimple` 里，反对票永远不计入法定人数。
3. 马洛里在 Harbor 投票的第 3 天买入 3M HBR，并立刻委托给自己。这给这份提案增加了多少票？
   - [x] 一票也没有——票数在快照点，也就是一天投票延迟结束时读取
   - [ ] 3M，因为委托立即生效
   - [ ] 1.5M，因为迟到的票按一半计算
   - [ ] 3M，但只在马洛里投反对时有效
   > Governor 调用的是 `getPastVotes(voter, snapshot)`。快照（提交后一天）之后发生的任何事，都影响不了这份提案。（它会在下一份提案里生效。）
4. 在 Harbor 的设置里，哪个合约真正持有金库，并执行通过的提案里的转账？
   - [ ] HarborGovernor
   - [ ] HBR 代币合约
   - [x] 地址为 `0x31b8…fc6F` 的 TimelockController
   - [ ] 守护者多签
   > Governor 只负责计票和安排操作；`_executor()` 是时间锁，它持有资金，并在 2 天延迟之后执行整批调用。守护者能取消，不能执行。
5. 在 Harbor DAO 里，从 `propose` 到 `execute` 最短要多久？
   - [ ] 7 天
   - [ ] 8 天
   - [x] 10 天
   - [ ] 2 天
   > \(T_{\min} = 1 + 7 + 2\) 天：一天投票延迟、七天投票、两天时间锁。
6. Ooki DAO 判决（2023 年 6 月）对 DAO 参与者意味着什么？
   - [ ] DAO 在法律上是隐形的，因为它只是代码
   - [x] DAO 可能被当作非法人团体，没有法律外壳时，投票者可能要承担责任
   - [ ] 所有治理代币都是证券
   - [ ] 链上投票在美国是违法的
   > 法院认定 Ooki DAO 是非法人团体，也是《商品交易法》意义上的“人”，罚款 643,542 美元并命令关闭网站。怀俄明州 DUNA 这类外壳就是对这种风险的回应。

## @further
- [OpenZeppelin Contracts 5.x：治理](https://docs.openzeppelin.com/contracts/5.x/governance) —— 本课用到的 Governor 模块、`ERC20Votes` 检查点和时间锁角色。
- [Uniswap 治理流程](https://developers.uniswap.org/docs/ecosystem/governance/governance-process) —— 从论坛帖子到时间锁的真实流程，每个门槛都写得清清楚楚。
- [Arbitrum DAO 章程](https://docs.arbitrum.foundation/dao-constitution) —— 按已委托投票权计算的法定人数、长延迟和安全委员会。
- [Lido：双重治理概览](https://blog.lido.fi/dual-governance-overview/) —— stETH 持有人怎样推迟 LDO 的决定、怎样退出。
- [Snapshot 文档](https://docs.snapshot.box/) —— 链下投票、投票策略和执行桥。
- [CFTC：对 Ooki DAO 的判决](https://www.cftc.gov/PressRoom/PressReleases/8715-23) —— 把 DAO 投票和法律责任联系起来的那个案子。

## @next
Harbor DAO 能运转了——可它公平吗？团队和早期投资人持有 30% 的 HBR，玩家手里是空投，而马洛里可以只借一个区块就借来一百万个代币。[[governance]] 要问：一个 DAO 该用哪种投票规则——代币投票、二次方投票、信念投票、未来治理（futarchy）——以及每一种会怎样被攻击。
