---
id: token-features
prereqs: build-erc20, staying-safe, solidity-advanced
demo: token-features
---

# 代币功能：Permit、铸币权限与转账税陷阱

## @hook
萨姆可以一笔交易都不发，就付钱给 Harbor（港湾）商店：一个签名就够了，Gas 由商店来付。可在 2024 年的大额钱包被盗案里，一多半靠的也正是这种签名。HBR v2 加上了 permit、投票和带上限的铸币角色——这一课要学会分辨：哪些功能在为持有人服务，哪些在给持有人设陷阱。

## @bridge
[[build-erc20]] 造出了一个朴素的 HBR：总量固定、五个标准函数，别无其他。[[staying-safe]] 从受害者的角度展示过马洛里的 permit 钓鱼；这里我们换到合约的位置，看清一个 permit 到底授权了什么。代码要用到 [[solidity-advanced]] 里的继承规则。这一课落在第 ③ 个观念：所有权——每个功能都是某人握在持有人余额之上的一种权力；同时落在第 ④ 个观念：激励——手续费、税和投票，正是钱和攻击者会去的地方。这一课的成果，就是 [[deploy-token]] 要部署、[[daos]] 以后用来治理的那个 HBR。

## @intuition
回想一下 [[erc20]] 里商店是怎么收到钱的：萨姆先发一笔 `approve` 交易，再发第二笔交易去购买。两笔交易，都要用 ETH 付费。对一个刚从空投拿到 HBR、手里一点 ETH 都没有的新玩家来说，这是一堵墙。

**permit**（EIP-2612）去掉了第一笔交易。萨姆不再*发送* `approve`，而是*签署*一条简短、结构化的消息：“商店可以从我的余额里转走 1,250 HBR；这是我的第 0 号许可；15:13（UTC）过期。”签名免费，完全在钱包里完成。之后任何人都可以把这个签名交给 HBR 的 `permit` 函数，由它核对签名、写下授权额度，效果和萨姆亲自调用 `approve` 完全一样。商店的服务器就在收款的那同一笔交易里做这件事，并付掉 Gas。

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="Permit 流程：萨姆链下签名，商店的中继者发出一笔交易，依次调用 permit 和 transferFrom">
<defs><marker id="token-features-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="10" width="120" height="38" rx="8" class="fx-hl"/><text x="70" y="34" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<rect x="170" y="10" width="120" height="38" rx="8" class="fx-box2"/><text x="230" y="34" text-anchor="middle" class="fx-t-b">商店服务器</text>
<rect x="340" y="10" width="120" height="38" rx="8" class="fx-box"/><text x="400" y="34" text-anchor="middle" class="fx-t-b">HarborShop</text>
<rect x="530" y="10" width="120" height="38" rx="8" class="fx-btc"/><text x="590" y="34" text-anchor="middle" class="fx-t-b">HBR 合约</text>
<line x1="70" y1="48" x2="70" y2="244" class="fx-line-muted fx-dash"/><line x1="230" y1="48" x2="230" y2="292" class="fx-line-muted fx-dash"/><line x1="400" y1="48" x2="400" y2="292" class="fx-line-muted fx-dash"/><line x1="590" y1="48" x2="590" y2="292" class="fx-line-muted fx-dash"/>
<path d="M70,70 h34 v18 h-31" fill="none" class="fx-line-hl" marker-end="url(#token-features-ah)"/><text x="112" y="76" class="fx-t-hl">① 签 Permit</text><text x="112" y="92" class="fx-t-sm">链下，免费</text>
<line x1="70" y1="126" x2="227" y2="126" class="fx-line fx-dash" marker-end="url(#token-features-ah)"/><text x="150" y="118" text-anchor="middle" class="fx-t-sm">② 65 字节签名</text>
<line x1="230" y1="166" x2="397" y2="166" class="fx-line-btc" marker-end="url(#token-features-ah)"/><text x="315" y="158" text-anchor="middle" class="fx-t-btc">③ 交易：buyWithPermit</text><text x="315" y="182" text-anchor="middle" class="fx-t-sm">服务器付 Gas</text>
<line x1="400" y1="212" x2="587" y2="212" class="fx-line" marker-end="url(#token-features-ah)"/><text x="495" y="204" text-anchor="middle" class="fx-t">④ permit(萨姆, 商店, 1,250 …)</text><text x="495" y="228" text-anchor="middle" class="fx-t-sm">签名人 = 萨姆 ✓ · nonce 0 → 1</text>
<line x1="400" y1="262" x2="587" y2="262" class="fx-line-ok" marker-end="url(#token-features-ah)"/><text x="495" y="254" text-anchor="middle" class="fx-t-ok">⑤ transferFrom(萨姆, …, 1,250)</text>
<text x="70" y="262" text-anchor="middle" class="fx-t-sm">萨姆：0 笔交易</text><text x="70" y="278" text-anchor="middle" class="fx-t-sm">0 Gas</text>
</svg>
<figcaption>图 1 · 一次 permit 购买。萨姆唯一做的事是第 ① 步，全在钱包里。钱在第 ⑤ 步才移动，而那一步所在的交易是别人发的——之所以安全，只因为签名锁死了被授权方（商店）、数量和过期时间。</figcaption>
</figure>

请把图注再读一遍，因为它用一句话说完了整课：**签名就是一笔你还没发出去的交易。** 谁拿着它，谁就能把它发出去。如果消息写的是“被授权方：商店，1,250 HBR”，那无伤大雅。如果写的是“被授权方：马洛里，无限，永不过期”，那就是一张签好名的空白支票。

> [!REMI] 马洛里的“Harbor 杯奖励”
> 一个假网页宣称要给 Harbor 杯选手发奖励，请萨姆签个名“验证所有权”。萨姆的钱包弹出一个 Permit 请求：代币 **Harbor (HBR)**，链 Base（8453，主网 HBR `0x81e2…DB18`），被授权方 `0x1C95…35af`，数量**无限**，截止时间**永不**——摘要以 `0xc0a4f125…` 开头。萨姆不认识这个被授权方，拒绝了。如果签了，马洛里会先调用 `permit`、再调用 `transferFrom`，拿走萨姆全部 2,500 HBR，而萨姆自始至终没发过一笔会让自己丢钱的交易。

permit 是 HBR v2 新增的四个功能之一。另外三个是：**角色和上限**（谁可以创造新代币、最多能造多少）、**销毁**（持有人可以销毁自己的代币）、**投票**（代币记住每个区块时谁能投票，供 [[daos]] 里的 DAO 使用）。其他代币还会加上 HBR 拒绝的那些功能：转账税、会自己变化的余额、黑名单、可升级代码。每一项都是某个人握在所有人余额之上的一种权力；面对任何代币，要问的问题都一样：**谁能对我的余额做什么，又是什么拦着他们？**

> [!THINK] 萨姆给商店签了一个 permit（1,250 HBR，一小时后过期），可还没付款就关掉了网页。有什么风险吗？
> 先猜，再点开答案。
> ---
> 有一点，而且只对商店有利。在截止时间到来之前，或者在萨姆把第 0 号 nonce 用在别处之前，任何拿到这个签名的人都能提交它——但它只能把*商店*的额度设成 1,250 HBR，之后也只有商店能来拉取。马洛里提交它，什么也得不到。permit 的危险从来不在机制本身，而在于签下一个你不信任的被授权方。

这一课拆成六块：

- ① Permit（EIP-2612），逐字节看
- ② Permit2 与钓鱼经济
- ③ 角色、上限、销毁与投票：HarborToken v2
- ④ 转账税、余额自动变动、黑名单——还有貔貅盘
- ⑤ 可升级代币与管理员密钥
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① Permit（EIP-2612），逐字节看

支持 permit 的代币在 ERC-20 之上加了三个函数：`permit(owner, spender, value, deadline, v, r, s)`（选择器 `0xd505accf`）、`nonces(owner)` 和 `DOMAIN_SEPARATOR()`。OpenZeppelin 的实现短到可以整段读完：

```solidity
// fragment: OpenZeppelin v5 ERC20Permit.permit, lightly trimmed
function permit(address owner, address spender, uint256 value,
    uint256 deadline, uint8 v, bytes32 r, bytes32 s) public virtual
{
    if (block.timestamp > deadline)
        revert ERC2612ExpiredSignature(deadline);
    bytes32 structHash = keccak256(abi.encode(PERMIT_TYPEHASH,
        owner, spender, value, _useNonce(owner), deadline));
    bytes32 hash = _hashTypedDataV4(structHash);
    address signer = ECDSA.recover(hash, v, r, s);
    if (signer != owner) revert ERC2612InvalidSigner(signer, owner);
    _approve(owner, spender, value);
}
```

萨姆签的消息是 EIP-712 类型化数据，分两层哈希：

$$
\begin{aligned}
\text{hashStruct} = \text{keccak256}\big(&\text{typeHash} \,\|\, \text{owner} \,\|\, \text{spender} \\
&\|\, \text{value} \,\|\, \text{nonce} \,\|\, \text{deadline}\big)
\end{aligned}
$$

其中每个字段都按 ABI 编码成 32 字节，\(\|\) 表示拼接，typeHash 是类型字符串 `Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)` 的 Keccak-256，即 `0x6e71edae…5d6126c9`。真正被签名的摘要，把这个结构绑定到某一条链上的某一个代币：

$$
\text{digest} = \text{keccak256}\big(\texttt{0x19} \,\|\, \texttt{0x01} \,\|\, \text{domainSeparator} \,\|\, \text{hashStruct}\big)
$$

其中 `0x19 0x01` 是 EIP-712 前缀（这样选，是为了让被签名的字节永远不会被误当成一笔 RLP 编码的交易），域分隔符则是代币名称、版本、链 ID 和合约地址的哈希。

> [!EXAMPLE] 萨姆给商店的 permit，算出来
> 域：名称 “Harbor”，版本 “1”，链 ID 84532（Base Sepolia），验证合约 `0x4D68…Fc53` → 域分隔符 `0x398a2644…28fe8b40`。消息：owner 萨姆 `0x427a…9081`，spender 商店 `0x5778…87A5`，value \(1{,}250 \times 10^{18}\)，nonce 0，deadline 1,790,003,600（2026 年 9 月 21 日 15:13:20 UTC，比示例时钟晚一小时）→ 结构哈希 `0x25b98ec9…f05c4827` → 摘要 `0x793816a6…914756a3`。用萨姆的教学密钥（公开可见，切勿存入资金）签名：\(r\) = `0xd1abbc0e…8f6b7216`，\(s\) = `0x79cf5f91…96e14d6b`，\(v = 27\)。把它提交给在课程 EVM 里运行的 HarborToken v2，permit 恢复出萨姆、把 nonce 从 0 推到 1、写下授权额度，花费 74,826 Gas——由提交者支付。

有四个字段让这个签名只能派一种用场。**nonce** 让它只能用一次：第一次提交后 `nonces(Sam)` 变成 1，第二次提交会哈希出一个不同的摘要，ECDSA 恢复出一个毫不相干的地址（例子里是 `0x3060…3773`），调用以 `ERC2612InvalidSigner(0x3060…3773, Sam)` 回滚。**deadline** 让它会过期（`ERC2612ExpiredSignature`）。域里的**链 ID** 和**验证合约**，让它无法拿到 HBR 在主网上的那份合约 `0x81e2…DB18`（链 8453）去重放——那边的域分隔符是 `0x9cea4ec6…94a6d590`，摘要完全不同。而且每个字段都在哈希之内，所以把 value 从 1,250 改成 2,500 HBR，同样会恢复出一个陌生人（按尚未使用的 nonce 0 计算，是 `0xA0f4…BaE1`）。下面的演示让你逐一试这些攻击。

还有一个实际的小麻烦：permit 可能被抢跑。如果马洛里从一笔待处理交易里复制了萨姆的签名，抢先提交 `permit`，商店自己的 `permit` 调用就会回滚（nonce 已被用掉），连带整笔购买一起失败。反正额度已经写好了，所以合约会把这一步包起来：

```solidity
// fragment: HarborShop takes payment with one permit signature
function buyWithPermit(address buyer, uint256 deadline,
    uint8 v, bytes32 r, bytes32 s) external
{
    // Someone may have submitted this permit already: that is fine,
    // the allowance exists either way.
    try hbr.permit(buyer, address(this), PRICE, deadline, v, r, s)
    {} catch {}
    hbr.transferFrom(buyer, treasury, PRICE);   // needs the allowance
    hasPass[buyer] = true;
    emit PassBought(buyer);
}
```

### ② Permit2 与钓鱼经济

EIP-2612 只对实现了它的代币有效。USDC 实现了；以太坊上的 USDT 和许多老代币没有。Uniswap 的 **Permit2**（2022 年）把这个思路推广开：你给 Permit2 合约每个代币授权一次（通常是无限额度），此后任何接入 Permit2 的应用，都能凭你的签名转走这个代币。它有两种模式：*SignatureTransfer*，为一个具体数量签的一次性转账，nonce 只能用一次；*AllowanceTransfer*，一份签了名的额度，自带数量和过期时间。这很方便——也意味着一个签名，如今可以转走那些根本没有 permit 的代币，甚至一次签名批量覆盖好几个代币。

正是这种方便，让签名成了钱包盗窃者最爱的工具。Scam Sniffer 的 2024 年报告统计：从 33.2 万个地址盗走 4.94 亿美元，在大额案例中，**Permit 签名占 56.7%**；2025 年的报告统计为 8,385 万美元（−83%），最大的单笔损失 650 万美元，同样是通过 Permit。下降主要来自钱包的改进和用户警觉，机制本身并没有变。

> [!WARN] 签名就是一笔你还没发的交易
> 签任何 Permit 或 Permit2 消息之前，读四个字段：**代币和链**（域）、**被授权方**、**数量**、**截止时间**。陌生的被授权方、无限的数量、远在数年之后的截止时间，三者合在一起的意思就是“把你的余额交出去”。签出去的 permit 没有“撤销”按钮：想在它被使用之前让它作废，就先把它的 nonce 用掉（比如给自己提交一个数量为 0 的 permit），或者把资金转走。

一个已签 permit 的暴露风险，与一笔授权相同（[[erc20]]）：\(\min(A, \mathrm{bal}) \times P\)。马洛里那份无限 permit 会暴露萨姆全部 2,500 HBR；给商店的 1,250 HBR 的 permit，最多只会损失 1,250 HBR，而且只会流向商店。

### ③ 角色、上限、销毁与投票：HarborToken v2

下面是完整的 v2 合约，可以用 solc 0.8.37 和 OpenZeppelin 5.6.1 编译：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {ERC20Capped, ERC20} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Capped.sol";
import {ERC20Permit, Nonces} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {ERC20Votes} from
  "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import {AccessControl} from
  "@openzeppelin/contracts/access/AccessControl.sol";

/// @title HarborToken v2: permit, votes and a capped mint role
contract HarborToken is
    ERC20, ERC20Capped, ERC20Permit, ERC20Votes, AccessControl
{
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    constructor(address admin, address holder)
        ERC20("Harbor", "HBR")
        ERC20Capped(100_000_000e18)
        ERC20Permit("Harbor")
    {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _mint(holder, 100_000_000e18);
    }
    /// @notice Mint new HBR; reverts above the 100M cap.
    function mint(address to, uint256 v)
        external onlyRole(MINTER_ROLE) { _mint(to, v); }

    /// @notice Burn your own HBR (frees room under the cap).
    function burn(uint256 v) external { _burn(msg.sender, v); }

    function _update(address from, address to, uint256 v) internal
        override(ERC20, ERC20Capped, ERC20Votes)
    { super._update(from, to, v); }

    function nonces(address o) public view
        override(ERC20Permit, Nonces) returns (uint256)
    { return super.nonces(o); }
}
```

**角色。** `AccessControl` 用具名角色取代单一的 owner。一个角色就是一个 `bytes32`；`MINTER_ROLE` 等于 \(\text{keccak256}(\text{"MINTER\_ROLE"})\) = `0x9f2df0fe…1c8956a6`。特殊的 `DEFAULT_ADMIN_ROLE`（32 个零字节）可以授予和撤销所有角色。没有相应角色的地址发起调用，会以 `AccessControlUnauthorizedAccount(account, role)` 回滚，选择器 `0xe2517d3f`。constructor 把管理员角色给了 `admin`，除此之外没把任何角色给任何人。

**上限。** `ERC20Capped` 在每次铸造之后检查：

$$
\text{mint}(v) \text{ 仅当 } S + v \le S_{\max} = 10^{26} \text{ 时成功}
$$

其中 \(S\) 是铸造前的 `totalSupply()`，\(v\) 是铸造数量。因为 constructor 一次就铸满了 \(10^{26}\)，`mint` 处于休眠状态：在课程 EVM 里，把角色授予雷米、再铸造哪怕 1 个最小单位，都会以 `ERC20ExceededCap(100000000000000000000000001, 100000000000000000000000000)` 回滚。只有在持有人**销毁**代币之后才会腾出空间：销毁 1,000 HBR（47,245 Gas），铸币者就能再铸 1,000（50,350 Gas），一分都不能多。Harbor 不把 `MINTER_ROLE` 给任何人。持有管理员角色的人以后可以授予它——比如给一座“销毁—铸造”式跨链桥（[[bridges]]）——而上限依然保证这条链上“最多 100,000,000 HBR”；Harbor 最终的上线方案走得更远：Safe 在上线时放弃管理员角色，总量从此彻底固定（[[capstone]]）。

**投票。** `ERC20Votes` 维护检查点：每个账户投票权的历史，在余额或委托变化时写入。只有在账户**委托**之后——委托给自己或别人——投票权才会被计算：

$$
\text{votes}_d(t) = \sum_{a \,:\, \text{delegate}(a) = d} \mathrm{bal}_a(t)
$$

其中 \(d\) 是一个受托人，\(a\) 取遍选择了 \(d\) 的账户，\(t\) 是代币时钟上的某个时刻。HBR 保留 OpenZeppelin 默认的 ERC-6372 时钟——**区块号**，所以 Harbor 的 Governor 把 1 天的投票延迟写成 43,200 个 Base 区块（[[daos]]）。雷米转给萨姆 2,500 HBR、萨姆调用 `delegate(Sam)`（95,688 Gas）之后，`getVotes(Sam)` 就是 2,500 HBR——而持有 99,997,500 HBR、却从没委托过的雷米，票数是零。因为 Governor 读取的是*过去*某个区块的投票权，借来的代币没法在借入的那个区块里投票（[[governance]]）。

**代价。** 现在每笔转账还要更新投票账本：第一次转给新持有人要 56,420 Gas，而朴素的 OpenZeppelin 版本是 51,625（多 4,795），运行时代码也涨到 8,632 字节。

**两个 override。** 三个父合约都实现了 `_update`，所以 Solidity 强制你把它们一一列出，由 C3 线性化决定 `super` 的走向（[[solidity-advanced]]）：上限检查和投票记账都包在 OpenZeppelin 核心的余额更新周围。`nonces` 同时存在于 `ERC20Permit` 和 `Nonces` 中；这个 override 确认它们是同一个计数器。这有一个值得知道的后果：`delegateBySig`（签名委托）和 `permit` 消耗的是**同一个** nonce 序列。

Harbor 的设置，明明白白：

| 权力 | HBR v2 有吗？ | 谁持有 | 它能对持有人做什么 |
|---|---|---|---|
| 授予/撤销角色 | 有 | Base Sepolia：雷米，用来演练移交给 Safe；主网：Harbor 的 3-of-5 Safe，从 constructor 起就是（[[deploy-token]]） | 授予 `MINTER_ROLE`——受上限约束 |
| 铸造 | 有，带上限 | 无人持有 | 重新铸出已销毁的 HBR，永不超过 \(10^{26}\) |
| 销毁 | 有 | 每个持有人，只能销毁自己的 | 对别人无影响 |
| 暂停、黑名单、手续费 | 无 | — | — |
| 升级代码 | 无（不是代理合约） | — | — |

### ④ 转账税、余额自动变动、黑名单——还有貔貅盘

**转账税**代币会从每笔转账里扣下比例 \(t\)。收款方得到

$$
r = a\,(1 - t), \qquad \text{gap} = a - r = a\,t
$$

其中 \(a\) 是调用里的 `value`，\(r\) 是实际到账的数量。任何按 \(a\) 记账、而不是去量 \(r\) 的合约，每笔存款都会少 \(a\,t\)。当 \(t = 5\%\) 时，一个收了 100 笔、每笔 1,000 个代币的金库，记下了 100,000，手里却只有 \(100 \times 950 = 95{,}000\)：最后来提款的五个人会发现什么都不剩。Uniswap v2 之所以能扛住这类代币，只是因为它的交易对合约读取余额而不相信数量，而且路由合约需要专门的“支持转账税”的兑换函数；许多别的协议干脆拒收这类代币。拖动滑块看看：

::demo[token-features-fot]

**余额自动变动（rebasing）**的代币，不经转账就会改变余额。Lido 的 stETH 每次预言机报告都会更新所有持有人的余额；这会弄坏跨链桥和许多 DeFi 合约，所以 Lido 提供了 wstETH——一种不变动余额的包装代币，余额代表池子里的份额（[[restaking]]）。

**黑名单**让发行方能冻结地址。USDC 和 USDT 都能；TRON、Tether 和 TRM 组成的 “T3 金融犯罪部门”报告称，截至 2026 年 5 月已冻结超过 4.5 亿美元。支持的理由：被盗资金和受制裁者可以被拦下，受监管的发行方必须有能力合规。反对的理由：每个持有人都得承受发行方的裁量权，冻结同样也是一种审查工具（[[stablecoins]]）。对稳定币来说，这是产品的一部分；放在游戏代币里，就是一项解释不通的权力。

诈骗代币用的是同样的钩子来困住买家。模式总是一样：一个 owner 随时能改的数字或名单，接在转账路径上：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="貔貅盘的构造：从池子买入成功，卖回池子则回滚，除非卖家是 owner">
<defs><marker id="token-features-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="70" width="150" height="80" rx="10" class="fx-box2"/><text x="95" y="104" text-anchor="middle" class="fx-t-b">池子（pair）</text><text x="95" y="122" text-anchor="middle" class="fx-t-sm">代币 / USDC</text>
<rect x="510" y="70" width="150" height="80" rx="10" class="fx-hl"/><text x="585" y="104" text-anchor="middle" class="fx-t-b">买家</text><text x="585" y="122" text-anchor="middle" class="fx-t-sm">比如萨姆</text>
<line x1="170" y1="84" x2="508" y2="84" class="fx-line-ok" marker-end="url(#token-features-ah2)"/><text x="340" y="76" text-anchor="middle" class="fx-t-ok">买入：from = pair 的转账 ✓</text>
<line x1="510" y1="136" x2="172" y2="136" class="fx-line-bad fx-dash" marker-end="url(#token-features-ah2)"/><text x="340" y="154" text-anchor="middle" class="fx-t-bad">卖出：to = pair 的转账 ✗ 回滚</text>
<rect x="190" y="172" width="300" height="46" rx="8" class="fx-area-bad"/><text x="340" y="191" text-anchor="middle" class="fx-mono">if (to == pair &amp;&amp; from != owner())</text><text x="340" y="208" text-anchor="middle" class="fx-mono">    revert();</text>
<rect x="190" y="14" width="300" height="40" rx="8" class="fx-box"/><text x="340" y="31" text-anchor="middle" class="fx-t-sm">owner 不受限制：把币卖进池子</text><text x="340" y="46" text-anchor="middle" class="fx-t-sm">带走买家付的 USDC</text>
</svg>
<figcaption>图 2 · 一行代码的貔貅盘。K 线只会上涨，因为除了 owner 谁都卖不出去；owner 最终把币卖进池子，带着买家的钱离开。同样的构造，也藏在“防机器人”名单、可调税率和单笔上限开关后面。</figcaption>
</figure>

危险信号，大致按常见顺序：没有上限的铸币函数；owner 能不设硬上限地调高的税（卖出税可以高到 100%）；owner 随意往里加人的黑名单或“机器人名单”；owner 能调成 0 的单笔上限；只有 owner 才能打开的交易开关；对池子区别对待的转账规则；以及可升级的代理合约——它能在以后加上以上任何一项。如果另一个角色、代理管理员或写死的地址保留着同样的权力，“已放弃所有权”就证明不了什么。试着把它们找出来：

::demo[token-features-honeypot]

### ⑤ 可升级代币与管理员密钥

一个躲在代理合约后面的代币（[[deploy-upgrade]]），明天就可能长出上面任何一项功能：掌握升级权的人可以把 `transfer` 本身换掉。USDC 就是这样一个代理合约，由一家受监管、并公开披露这一点的发行方运营；许多诈骗代币也是，只是不说。对任何代币来说，真正的权力清单是它的角色、owner 函数和升级路径三者的并集——而每项权力的安全程度，恰好等于握着它的那把钥匙。

这就是为什么 HBR v2 不可升级，也是为什么它唯一强大的权力 `DEFAULT_ADMIN_ROLE` 不能一直留在雷米的笔记本电脑上。计划分两部分（[[deploy-token]]）。在 Base Sepolia 上，雷米以自己为管理员部署，并演练移交：把角色授予多签，核对，再用雷米的密钥放弃它。在主网上则无需移交：constructor 的 `admin` 参数就是 Harbor 的 Safe，这个角色从不经过笔记本电脑；Safe 的操作还要经过时间锁，让持有人在任何授权生效之前都能提前得到警告（[[opsec]]）。OpenZeppelin 还提供 `AccessControlDefaultAdminRules`，把管理员转移变成两步走、并内置一段延迟——在一次失误的转移就会致命时很有用。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 2026 年 9 月的代币功能
> - 签名钓鱼：Scam Sniffer 报告 2024 年被盗 4.94 亿美元（33.2 万个地址；大额案例中 Permit 签名占 56.7%），2025 年 8,385 万美元（10.6 万名受害者，−83%），最大单笔 650 万美元，经由 Permit。Pectra 之后，恶意的 EIP-7702“批量”签名成了新的手法（[[account-abstraction]]）。
> - USDC 实现了 EIP-2612（在 Base 主网上它的域是 “USD Coin”、版本 “2”）；以太坊上的 USDT 没有实现，这正是 Permit2 的用武之地。
> - OpenZeppelin Contracts 5.x（npm 上 5.6.1，GitHub 上 5.7.0）提供 `ERC20Permit`、`ERC20Votes`、`ERC20Capped`、`ERC20Burnable`、`ERC20Pausable`，并自 5.4 起提供实现 ERC-7802 的草案扩展 `ERC20Bridgeable`，用于“销毁—铸造”式跨链桥。
> - 冻结是现行政策：T3 金融犯罪部门报告，截至 2026 年 5 月已冻结超过 4.5 亿美元。

方向很清楚。钱包越来越多地在你签名之前解码类型化数据、并模拟它的效果；智能账户能把“只授权这么多，然后付款”打包成一步，这削弱了无限授权存在的理由（[[account-abstraction]]）。但这些都没有改变核心规则：代币功能就是一种权力，签名就是一笔你还没发的交易。

## @analogy
把 HBR 想成一家公司的股东名册，由一位一丝不苟的登记员保管。**permit** 是一张签了名的股份转让单：授权一位指名的买方，在某个日期之前领走固定数量的股份。你可以把这张单子寄出去；谁都可以把它交给登记员；登记员核对签名，把单子的流水号盖上“已使用”，然后记下这项授权。马洛里的版本是同一张表格，只不过买方一栏写着“马洛里”，数量写着“全部”，日期一栏空着。

**角色和上限**是公司章程。章程规定一个最高股本（上限）；董事会只能在这个上限之内增发新股，而且得先注销旧股（销毁）。**投票**像“股权登记日”：算数的是会议召集那一刻谁持有股份——并且登记了代理人——而不是谁在当天早上借来了股份。**转账税、黑名单和貔貅盘**，则是别家公司章程里埋着的可疑条款：每次卖出都收一笔费，一份不准卖出的股东名单，一条只有创始人能向市场卖出的规定。

这个比喻在要紧的地方失效。现实中的登记员可以拒收明显伪造或欺诈的单据，法院也可以撤销一笔转让；HBR 的登记员是代码，任何签名正确的单子都会被立即、永久地执行。而现实中的章程修改需要股东投票和备案；可升级代币的规则，一把钥匙就能改。

## @misconceptions
- **“签 permit 没什么危险，它又不是交易。”** —— permit 和 `approve` 一样授权一个被授权方。在过期或 nonce 被用掉之前，任何拿着签名的人都能提交它。
- **“用了 permit，就没人付 Gas 了。”** —— 总有人付：提交它的中继者或合约（HBR 的 permit 约 74,826 Gas）。只是签名人不用付。
- **“带上限的代币永远不能再铸造。”** —— 上限约束的是 `totalSupply`。代币被销毁后，铸币者可以在上限之内再铸；HBR 的上限保证的是“最多 100,000,000”，不是“永不再铸”。
- **“持有 HBR 就能投票。”** —— 在 `ERC20Votes` 下，只有委托之后（给自己或别人）投票权才算数。没有委托的余额票数为零。
- **“已放弃所有权，代币就安全了。”** —— 别的角色、代理管理员或写死的地址可能保留同样的权力。要检查每一条特权路径，而不只是 `owner()`。
- **“转账税只影响付税的那个人。”** —— 按 `value` 参数记账的合约，每笔存款都会亏空 \(a\,t\)，最后提款的用户为此买单。

## @takeaways
- EIP-2612 permit 把 `approve` 变成对（owner, spender, value, nonce, deadline）的一个签名，并绑定到某条链上的某个代币；任何人都能提交，只能用一次，而且必须在截止时间之前。
- 签名就是一笔你还没发的交易：读清被授权方、数量和截止时间；2024 年的大额被盗案中 Permit 签名占了大头。
- HBR v2 = ERC20 + ERC20Capped + ERC20Permit + ERC20Votes + AccessControl：铸造受 \(S + v \le 10^{26}\) 约束，投票需要委托，时钟用区块号。
- 转账税代币只送达 \(a(1-t)\)；代码必须量余额，而不是相信数量。余额自动变动和黑名单同样会打破默认假设。
- 每个功能都是一种权力：在信任一个代币之前，列清每项权力（角色、owner 函数、升级密钥）由谁持有。

## @quiz
1. 马洛里手里有萨姆的一个有效 permit 签名：被授权方马洛里，数量无限，截止时间远在未来。还有什么能阻止马洛里？
   - [ ] 什么都不能；这个签名永远有效，谁都能用
   - [ ] HBR 合约，它会拒绝无限额度的 permit
   - [x] 萨姆抢先用掉这个 nonce（比如给自己提交一个数量为 0 的 permit），或者在马洛里提交之前把 HBR 转走
   - [ ] 萨姆调用 `approve(Mallory, 0)`，这会作废那条签名消息
   > 这个 permit 只对萨姆当前的 nonce 有效。把这个 nonce 用在任何别的 permit 上，马洛里的摘要就会恢复出一个陌生人。`approve(Mallory, 0)` 不碰 nonce：马洛里之后仍然可以提交 permit，把额度重新设成无限。
2. 商店的中继者成功提交了萨姆的 permit，接着又把同一个签名提交了一次。第二次会怎样？
   - [ ] 成功，再次设置同样的额度
   - [x] 以 `ERC2612InvalidSigner` 回滚，因为 nonce 已是 1，摘要恢复出另一个地址
   - [ ] 以 `ERC2612ExpiredSignature` 回滚
   - [ ] 把额度翻倍到 2,500 HBR
   > `permit` 把*当前*的 nonce 哈希进摘要。第一次使用后 nonce 变成 1，同样的 \((r, s, v)\) 会恢复出一个不相干的地址（`0x3060…3773`），`signer == owner` 的检查失败。
3. HBR v2 的总量等于上限。假设管理员把 `MINTER_ROLE` 授予一座跨链桥，桥随后调用 `mint(x, 1)`。会发生什么？
   - [ ] 铸造成功，因为桥持有这个角色
   - [ ] 铸造成功，上限自动调高
   - [ ] 以 `AccessControlUnauthorizedAccount` 回滚
   - [x] 以 `ERC20ExceededCap` 回滚，除非持有人先销毁过代币
   > 角色检查通过了，但 `ERC20Capped` 会拒绝任何让 `totalSupply` 超过 \(10^{26}\) 的铸造。只有被销毁的代币才能腾出空间。
4. 萨姆持有 2,500 HBR，从没调用过 `delegate`。Governor 做快照时，萨姆有多少票？
   - [ ] 2,500 HBR
   - [x] 0
   - [ ] 如果萨姆的余额一天没变过，就是 2,500 HBR
   - [ ] 取决于萨姆投票那一刻持有多少
   > `ERC20Votes` 只计算已委托的余额，并在提案的快照区块读取。萨姆必须在快照之前委托——给自己或别人。
5. 一个借贷金库按 `value` 参数给存款记账。某代币每笔转账扣下 5%。收了 100 笔、每笔 1,000 个代币之后，金库处境如何？
   - [ ] 没问题：手续费由存款人承担
   - [ ] 多赚了 5%，因为手续费归它
   - [x] 缺 5,000 个代币：记了 100,000，只持有 95,000
   - [ ] 缺 50 个代币
   > 每笔存款只送达 \(r = 1{,}000 \times 0.95 = 950\)，却被记作 1,000。缺口是 \(n\,a\,t = 100 \times 1{,}000 \times 0.05 = 5{,}000\)。在每次转账前后各量一次余额，就能避免。
6. 在代币的 `_update` 里，哪一行是典型的貔貅盘？
   - [ ] `super._update(from, to, v);`
   - [ ] `if (from == address(0)) totalMinted += v;`
   - [ ] `emit Transfer(from, to, v);`
   - [x] `if (to == pair && from != owner()) revert();`
   > 买入是*从*池子转出，放行；卖出是转*进*池子，除了 owner 之外一律回滚——owner 最终可以把币卖进池子，带走买家的钱。

## @further
- [EIP-2612：EIP-20 的签名授权扩展](https://eips.ethereum.org/EIPS/eip-2612) —— permit 函数、类型化数据格式及其安全说明。
- [EIP-712：类型化结构数据的哈希与签名](https://eips.ethereum.org/EIPS/eip-712) —— 域分隔符和 `hashStruct`，permit、Permit2 和 SIWE 式登录都用到它。
- [OpenZeppelin Contracts 5.x：ERC-20 扩展与访问控制](https://docs.openzeppelin.com/contracts/5.x/erc20) —— HBR v2 里用到的 `ERC20Permit`、`ERC20Votes`、`ERC20Capped` 和 `AccessControl`。
- [Scam Sniffer 2025 年钓鱼报告](https://drops.scamsniffer.io/scam-sniffer-2025-crypto-phishing-losses-fall-83-to-84-million/) —— 按签名类型划分的损失，包括 Permit 和 EIP-7702 批量签名。
- [ERC-7802：跨链代币接口](https://eips.ethereum.org/EIPS/eip-7802) —— OpenZeppelin 草案扩展 `ERC20Bridgeable` 背后的“销毁—铸造”跨链桥标准。

## @next
HBR v2 能编译、测试通过、权力清单也列清楚了。现在它得离开笔记本电脑，存在于别处。[[deploy-token]] 会把它部署到 Base Sepolia 上一个事先就知道的地址，在区块浏览器上证明那里放的是哪一份源码，并演练把管理员密钥交给一个多签——全都在动用任何一块真钱之前。
