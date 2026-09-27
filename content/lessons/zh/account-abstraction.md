---
id: account-abstraction
prereqs: custody, staying-safe, transactions, events-logs, deploy-upgrade
demo: account-abstraction
---

# 账户抽象：ERC-4337、EIP-7702 与智能钱包

## @hook
新玩家在手机上打开 Harbor，按一下指纹，买下一张抢先体验通行证：没有助记词，也不用为 Gas 准备 ETH。背后是一个智能账户、一个由 `0x100` 预编译核验的通行密钥签名，和一个雷米出钱的代付方。这一课讲“账户”怎样变成可编程的——以及为什么如今一个签名就能把整个账户交给马洛里。

## @bridge
在 [[custody]] 里，智能钱包只是一个承诺——可恢复、可限额、用通行密钥登录；在 [[staying-safe]] 里，我们见过它的阴暗面：EIP-7702 委托钓鱼。[[deploy-upgrade]] 随后交给我们两件工具：CREATE2 的反事实地址，以及用 `DELEGATECALL` 调用逻辑合约的代理。这一课把它们拼在一起，让账户本身成为代码。这一课落在第 ③ 个观念：所有权——谁能在什么条件下动什么；并建立在第 ① 个观念：状态之上——这些规则如今作为合约住在世界状态里。

## @intuition
以太坊的普通账户——**外部账户**（EOA，externally owned account）——只遵守一条规则：私钥签了什么，什么就有效。这条规则简单而残酷。钥匙丢了，账户永远没了；钥匙泄露了，一切跟着没了。Gas 只能用 ETH 付，所以新手做任何事之前都得先买 ETH。每笔交易只能做一件事。协议唯一认识的签名是 secp256k1 ECDSA（见 [[signatures]]），而手机里的安全芯片偏偏不说这种“语言”。

**账户抽象**（account abstraction）把那条固定的规则换成一段程序。**智能账户**（smart account）是一个合约，由它自己决定什么算有效：一个通行密钥签名、三位家人里的两位同意、一把只能在某个游戏里用一天的会话密钥。Gas 可以由别人付。它能把“授权再购买”合成一步，也能在不换地址的前提下更换钥匙。

截至 2026 年 9 月，通往这里有两条路，而且它们已经汇合：

- **ERC-4337**（不改协议）：账户就是普通合约。用户签的不是交易，而是一个**用户操作**（UserOperation）；**打包者**（bundler）从一个单独的内存池里收集这些操作，成批提交给一个经过审计的合约——**EntryPoint**，由它逐个检查账户自己的规则，并允许**代付方**（paymaster）替用户付 Gas。
- **EIP-7702**（自 2025 年 5 月 7 日 Pectra 升级起上线）：一个现有的 EOA 签一份**授权**（authorization），它原本为空的代码位就被设成一个指针：`0xef0100` 后面接一个合约地址。从此，对这个 EOA 的调用都会在 EOA 自己的上下文里执行那个合约的代码——和代理合约是同一招，只是用在了你的钱包上。地址、余额和历史都不变，私钥也照样有效。

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="ERC-4337：玩家签用户操作，打包者向 EntryPoint 提交 handleOps，EntryPoint 先与账户和代付方完成验证，再执行">
<defs><marker id="account-abstraction-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="40" width="130" height="64" rx="8" class="fx-hl"/>
<text x="75" y="64" text-anchor="middle" class="fx-t-b">玩家的手机</text>
<text x="75" y="82" text-anchor="middle" class="fx-t-sm">通行密钥签一个</text>
<text x="75" y="96" text-anchor="middle" class="fx-t-sm">用户操作</text>
<line x1="140" y1="72" x2="176" y2="72" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="158" y="64" text-anchor="middle" class="fx-t-sm">①</text>
<rect x="180" y="40" width="130" height="64" rx="8" class="fx-box"/>
<text x="245" y="64" text-anchor="middle" class="fx-t-b">打包者</text>
<text x="245" y="82" text-anchor="middle" class="fx-t-sm">专用内存池，</text>
<text x="245" y="96" text-anchor="middle" class="fx-t-sm">先模拟，垫付 Gas</text>
<line x1="310" y1="72" x2="346" y2="72" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="328" y="64" text-anchor="middle" class="fx-t-sm">②</text>
<rect x="350" y="30" width="150" height="190" rx="10" class="fx-box2"/>
<text x="425" y="54" text-anchor="middle" class="fx-t-b">EntryPoint</text>
<text x="425" y="72" text-anchor="middle" class="fx-t-sm">handleOps(ops)</text>
<text x="425" y="100" text-anchor="middle" class="fx-t-sm">1. 验证循环</text>
<text x="425" y="118" text-anchor="middle" class="fx-t-sm">2. 执行循环</text>
<text x="425" y="136" text-anchor="middle" class="fx-t-sm">3. 结算、退款，</text>
<text x="425" y="152" text-anchor="middle" class="fx-t-sm">UserOperationEvent</text>
<rect x="540" y="20" width="130" height="50" rx="8" class="fx-ok"/>
<text x="605" y="42" text-anchor="middle" class="fx-t-b">智能账户</text>
<text x="605" y="58" text-anchor="middle" class="fx-t-sm">validateUserOp</text>
<rect x="540" y="100" width="100" height="50" rx="8" class="fx-btc"/>
<text x="590" y="122" text-anchor="middle" class="fx-t-b">代付方</text>
<text x="590" y="138" text-anchor="middle" class="fx-t-sm">“Harbor 来付”</text>
<rect x="540" y="180" width="130" height="50" rx="8" class="fx-box"/>
<text x="605" y="202" text-anchor="middle" class="fx-t-b">HarborShop</text>
<text x="605" y="218" text-anchor="middle" class="fx-t-sm">buyPass()</text>
<line x1="500" y1="52" x2="536" y2="45" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="518" y="40" text-anchor="middle" class="fx-t-sm">③</text>
<line x1="500" y1="118" x2="536" y2="124" class="fx-line" marker-end="url(#account-abstraction-ah)"/>
<text x="518" y="112" text-anchor="middle" class="fx-t-sm">④</text>
<line x1="655" y1="70" x2="655" y2="176" class="fx-line-hl fx-dash" marker-end="url(#account-abstraction-ah)"/>
<text x="648" y="171" text-anchor="end" class="fx-t-hl">⑤ 执行</text>
<path d="M425,220 C425,258 245,258 245,108" fill="none" class="fx-line-ok fx-dash" marker-end="url(#account-abstraction-ah)"/>
<text x="330" y="262" text-anchor="middle" class="fx-t-ok">⑥ 从代付方的存款里偿还打包者</text>
</svg>
<figcaption>图 1 · 一张图看懂 ERC-4337。玩家从不发送交易，发交易的是打包者，由 EntryPoint 从代付方的存款里偿还。第 ③ 步里，决定签名是否有效的是账户自己的代码，而不是协议。</figcaption>
</figure>

> [!REMI] 不需要 ETH 的入门
> 雷米为 Harbor 最早的 5,000 名玩家定的方案是：每人一个智能账户，地址在部署之前就用 CREATE2 算好，于是空投——1,000 万枚 HBR 分给 5,000 名玩家——可以直接打进去。账户的钥匙是手机安全芯片生成的**通行密钥**（passkey），不需要抄写任何东西。Harbor 运营一个**代付方**，在每位玩家的月度额度内替游戏操作付 Gas。Harbor 的第一位付费玩家萨姆则保留熟悉的 EOA，以后可以用 EIP-7702 把它指向一个审核过的智能账户合约。

> [!THINK] 雷米的 EOA 用 EIP-7702 委托给一个智能账户合约之后，雷米的账户是不是比以前更安全了？
> 先猜，再点开答案。
> ---
> 单靠这一步，不会。原来的私钥依然拥有全部权力：它可以直接签交易，也可以重新委托给任何别的代码。7702 增加了功能（批量操作、代付 Gas、把通行密钥加作额外的签名人），却没有去掉任何风险——反而多了一个：一份恶意授权就能把整个账户交给别人的代码。真正的换钥匙，需要一个规则**只**由代码决定的账户，比如 ERC-4337 账户，或者未来的原生账户抽象。

这一课拆成六块：

- ① ERC-4337：一个用户操作的旅程和它的 Gas 账单
- ② 验证规则、工厂与代付方
- ③ 智能账户能做什么：通行密钥、会话密钥、批量操作、恢复
- ④ EIP-7702：类型 4 交易与委托指针
- ⑤ 风险：委托钓鱼、扫币合约，以及 4337 的局限
- ⑥ 现状（2026 年 9 月）与原生账户抽象

## @mechanics

### ① ERC-4337：一个用户操作的旅程和它的 Gas 账单

自 EntryPoint v0.7 起，用户操作以打包（packed）形式传递：

| 字段 | 装的是什么 |
|---|---|
| `sender` | 智能账户的地址（可能还没部署） |
| `nonce` | 192 位的键加 64 位的序号，让一个账户能开多条并行的 nonce 通道 |
| `initCode` | 工厂地址 + 调用工厂的数据，只在第一次使用时出现 |
| `callData` | 让账户做什么，比如 `execute(HarborShop, 0, buyPass())` |
| `accountGasLimits` | 验证和调用的 Gas 上限，各 16 字节 |
| `preVerificationGas` | 打包者为 EntryPoint 无法计量的开销（比如 calldata）收取的 Gas |
| `gasFees` | 最高优先费和最高费用，各 16 字节 |
| `paymasterAndData` | 代付方地址、它的 Gas 上限和它的数据（账户自付时为空） |
| `signature` | 账户自己的验证逻辑要求的任何东西 |

钱包对 `userOpHash` 签名——自 EntryPoint v0.8 起它是一个 EIP-712 哈希——再用 `eth_sendUserOperation` 把操作发给打包者。打包者先模拟，然后把 \(N\) 个操作装进一笔普通交易，调用 EntryPoint 的 `handleOps(ops, beneficiary)`，并自己垫付这笔交易的 Gas。EntryPoint 先跑**验证循环**（若有 `initCode` 就先部署账户，调用 `validateUserOp`，再调用代付方的 `validatePaymasterUserOp`），再跑**执行循环**（用 `callData` 调用账户，然后调用代付方的 `postOp`），最后按实际用量从代付方或账户的存款里扣费，付给打包者指定的 beneficiary，并为每个操作发出一条 `UserOperationEvent`（见 [[events-logs]]）——区块浏览器正是靠它显示一个打包交易里“到底是谁在操作”。

这些都是普通交易不需要做的额外工作，而且可以算出价钱：

$$
\begin{aligned}
g_{\text{op}} &\approx \frac{21{,}000}{N} + g_{\text{data}} + g_{\text{verify}} + g_{\text{EP}} + g_{\text{pm}} + g_{\text{exec}} \\
g_{\text{EOA}} &= 21{,}000 + g'_{\text{data}} + g_{\text{exec}}
\end{aligned}
$$

其中 \(N\) 是共用一个打包交易的操作数，\(g_{\text{data}}\) 是这个操作在 `handleOps` 里的 calldata 费用（\(g'_{\text{data}}\) 是直接调用时的 calldata 费用），\(g_{\text{verify}}\) 是账户读公钥和验签的费用，\(g_{\text{EP}}\) 是 EntryPoint 的记账开销（访问账户、更新 nonce、发事件），\(g_{\text{pm}}\) 是代付方的验证和存款记账，外加分摊给打包者的付款，\(g_{\text{exec}}\) 是游戏动作本身——两边完全一样。

> [!EXAMPLE] 一次被代付的购买，按 Gas 表算价钱
> 萨姆的账户买一张通行证（假设 \(g_{\text{exec}} = 50{,}000\)），由 Harbor 的代付方付钱，在 L2 上用通行密钥签名，不是第一次使用，\(N = 1\)。ABI 编码后的 `handleOps` 调用共 964 字节（709 个零，255 个非零）：\(g_{\text{data}} = 709 \times 4 + 255 \times 16 = 6{,}916\)。验证：两次冷读通行密钥公钥 \(2 \times 2{,}100\)，加上 P-256 预编译 3,450，共 7,650。EntryPoint：冷访问账户 2,600 + 更新 nonce 5,000 + 一条 4 个主题、128 字节数据的事件 \(375 + 4 \times 375 + 8 \times 128 = 2{,}899\)，共 10,499。代付方：2,600 + 5,000 + 一次 3,000 Gas 的验签 = 10,600，另加付给打包者的 9,000。合计：\(g_{\text{op}} \approx 115{,}665\)，对比 \(g_{\text{EOA}} = 21{,}064 + 50{,}000 = 71{,}064\)——约多出 44,600 Gas。若 \(N = 10\)，分摊的两项缩到 2,100 和 900，额外开销降到约 17,600。第一次使用要部署账户并存下通行密钥，还要再多约 100,000。这些都是按协议 Gas 表做的估算，真实的 EntryPoint 代码还会多花一点。

一步步走完这个流程，看账单怎样累积起来：

::demo[account-abstraction-flow]

### ② 验证规则、工厂与代付方

打包者先垫付 Gas，只有当操作的验证在链上成功时才能拿回钱。如果验证逻辑可以读任何东西——一个价格、一个时间戳、别的账户的余额——攻击者就能造出在模拟里通过、上链却失败的操作，让打包者白白付钱。所以 **ERC-7562** 限制了验证阶段：不许用 `TIMESTAMP`、`BLOCKHASH` 这类环境操作码，只能访问账户自己的和“关联的”存储插槽；只有在 EntryPoint 里锁定了**质押**、并在打包者那里积累了信誉的实体（工厂、代付方）才能获得更多自由。违反规则的操作，诚实的打包者根本不收。

**工厂**让反事实账户变成真的。`initCode` 写明一个工厂和它的参数；第一次使用时，EntryPoint 调用这个工厂，工厂用 CREATE2 把账户部署到所有人早已知道的那个地址（见 [[deploy-upgrade]]）。账户通常是很小的 ERC-1167 克隆或 ERC-1967 代理，前面挡着同一个经过审计的实现合约，所以每次部署只存几十个字节，外加所有者的公钥。

**代付方**把“谁在操作”和“谁来付钱”分开。常见的设计：

- **赞助型**——由应用付钱，就像 Harbor 为游戏操作付钱；通常代付方还会核对应用服务器的签名，只为服务器批准过的操作付钱（“验证型代付方”）。
- **ERC-20 代付方**——用户用 USDC 这类代币付费；代付方先垫出 ETH，在 `postOp` 里收取代币。
- **存款与质押**——每个代付方都在 EntryPoint 里存一笔 ETH 用来付 Gas，另有一笔质押供打包者参考。

赞助方需要做预算：

$$
B = U \times n \times g \times p
$$

其中 \(U\) 是被赞助的用户数，\(n\) 是每位用户每个周期的操作数，\(g\) 是每个操作的 Gas，\(p\) 是 Gas 价格。

> [!EXAMPLE] Harbor 每月的 Gas 预算
> 5,000 名玩家，每人每月 20 个被赞助的操作，每个操作 150,000 Gas（上面的估算再留些余量），Base 上按第 4 阶段一直用的示意价格 0.006 gwei 计：\(B = 5{,}000 \times 20 \times 150{,}000 \times 0.006 \text{ gwei} = 9 \times 10^{7} \text{ gwei} = 0.09\) ETH 每月——按示意价 2,700 美元约 243 美元，每位玩家不到 5 美分。同样的账单放到 2021 年高峰期约 50 gwei 的 L1 上，要 750 ETH。由于代付方替任何通过规则的人付钱，Harbor 还给每个账户设了每日操作上限，免得一个机器人农场把存款抽干。

::demo[account-abstraction-paymaster]

### ③ 智能账户能做什么：通行密钥、会话密钥、批量操作、恢复

- **通行密钥。**通行密钥是一种 WebAuthn 凭证：在手机或电脑的安全硬件里生成的 P-256（secp256r1）密钥对，用指纹或面容解锁，由平台负责同步。以太坊原生的曲线是 secp256k1，所以过去验证通行密钥得靠一个庞大的纯 Solidity 验证器。现在地址 `0x100` 上的预编译合约 `P256VERIFY` 直接完成：**L2 上 3,450 Gas**（RIP-7212），**L1 上 6,900 Gas**，自 Fusaka 升级（EIP-7951，2025 年 12 月 3 日）起可用。
- **会话密钥**（session key）。一把只允许做一小类事情的临时密钥——比如在周日之前，每天最多花 10 USDC 调用 `HarborShop.buyPass`。游戏客户端拿着它，玩家就不必每走一步都确认一次；同样的思路让 AI 智能体可以在额度内花钱（见 [[agent-payments]]）。
- **批量操作。**“授权 USDC 再买通行证”变成一个要么全部成功、要么全部失败的操作；OpenZeppelin 提供了 ERC-7821 批量执行器。
- **恢复与多签。**守护者（另一台设备、一位朋友、一家服务商）可以在一段延迟之后更换签名密钥；金库可以要求三个签名人里有两个同意。地址始终不变，什么都不用迁移。
- **模块。**ERC-7579 把可插拔的验证器、执行器和钩子标准化，让钱包和应用可以共用组件。

下面是一个通行密钥账户的核心——做了简化：真实的通行密钥签的是包在挑战值外面的 WebAuthn 信封，而不是裸哈希，这部分由专门的 WebAuthn 验证库处理；生产环境的账户还会加上批量操作、nonce 通道和升级能力：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IAccount, PackedUserOperation} from
    "@openzeppelin/contracts/interfaces/draft-IERC4337.sol";
import {P256} from
    "@openzeppelin/contracts/utils/cryptography/P256.sol";

/// @title HarborAccount: a minimal passkey smart account (teaching)
contract HarborAccount is IAccount {
    error NotEntryPoint(address caller);
    error CallFailed(bytes reason);
    address public immutable entryPoint; // e.g. EntryPoint v0.9
    bytes32 public immutable qx; // passkey public key (P-256), x
    bytes32 public immutable qy; // passkey public key (P-256), y
    constructor(address ep, bytes32 x, bytes32 y) {
        (entryPoint, qx, qy) = (ep, x, y);
    }

    /// @notice Called by the EntryPoint: 0 = valid, 1 = bad signature
    function validateUserOp(PackedUserOperation calldata op,
        bytes32 opHash, uint256 missingFunds) external returns (uint256)
    {
        if (msg.sender != entryPoint) revert NotEntryPoint(msg.sender);
        (bytes32 r, bytes32 s) =
            abi.decode(op.signature, (bytes32, bytes32));
        if (missingFunds > 0) { // prefund when there is no paymaster
            (bool paid, ) = msg.sender.call{value: missingFunds}("");
            if (!paid) revert CallFailed("");
        }
        return P256.verify(opHash, r, s, qx, qy) ? 0 : 1;
    }

    /// @notice Runs one call; only the EntryPoint may trigger it
    function execute(address to, uint256 v, bytes calldata d) external {
        if (msg.sender != entryPoint) revert NotEntryPoint(msg.sender);
        (bool ok, bytes memory ret) = to.call{value: v}(d);
        if (!ok) revert CallFailed(ret);
    }
}
```

注意这里**没有**什么：没有 `tx.origin`，没有 ECDSA，也没有任何关于钥匙的协议规则。账户返回 0 或 1，EntryPoint 照办。`P256.verify` 在有预编译的链上调用预编译，没有的地方退回到 Solidity 实现。

### ④ EIP-7702：类型 4 交易与委托指针

EIP-7702 新增了交易类型 `0x04`（见 [[transactions]]）：在 EIP-1559 交易的字段之外，多一个 `authorization_list`。其中每一项是 `[chain_id, address, nonce, y_parity, r, s]`，由想要代码的那个账户——**授权人**（authority）——对下面这个摘要签名：

$$
\text{digest} = \text{keccak256}\big(\texttt{0x05} \,\|\, \text{rlp}([\text{chain\_id}, \text{address}, \text{nonce}])\big)
$$

其中 `0x05` 是一个领域字节，保证授权永远不会和交易签名混淆；`chain_id` 是授权生效的链（0 表示所有链）；address 是委托目标合约；nonce 是处理这份授权那一刻授权人的 nonce。

节点按顺序处理这个列表。对每一项，它检查 `chain_id` 是 0 或当前链，从签名恢复出授权人，检查授权人的代码为空或已经是一个委托标记，再检查 nonce。全部通过，就把授权人的代码设为 23 字节的**委托标记**（delegation designator）`0xef0100 ‖ address`，并把授权人的 nonce 加一；任何一项不通过，这一项就被**跳过**，交易照常执行。用 `0xef` 做前缀是安全的，因为 EIP-3541 禁止普通合约以它开头（见 [[deploy-upgrade]]）。委托给地址 0 会把代码清掉。

<figure>
<svg viewBox="0 0 680 220" role="img" aria-label="EIP-7702：雷米的账户保留私钥、nonce、余额和存储；它的代码是一个指向委托合约的指针">
<defs><marker id="account-abstraction-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="310" height="180" rx="10" class="fx-hl"/>
<text x="165" y="42" text-anchor="middle" class="fx-t-b">雷米的账户 0xF4Fc…0fd8</text>
<rect x="24" y="54" width="282" height="28" rx="5" class="fx-box"/><text x="32" y="72" class="fx-t-sm">私钥：依然有效，依然是信任的根</text>
<rect x="24" y="88" width="282" height="28" rx="5" class="fx-box"/><text x="32" y="106" class="fx-t-sm">nonce · 余额 · 存储 · 历史：不变</text>
<rect x="24" y="122" width="282" height="28" rx="5" class="fx-area-hl"/><text x="32" y="140" class="fx-t-sm">代码：0xef0100 ‖ 0xE83d…b6A3（23 字节）</text>
<text x="165" y="180" text-anchor="middle" class="fx-t-sm">由一份签名授权设置；一直有效，</text>
<text x="165" y="194" text-anchor="middle" class="fx-t-sm">直到被替换或清除</text>
<line x1="306" y1="136" x2="386" y2="80" class="fx-line-hl" marker-end="url(#account-abstraction-ah2)"/>
<rect x="390" y="40" width="280" height="64" rx="8" class="fx-box2"/>
<text x="530" y="64" text-anchor="middle" class="fx-t-b">委托合约（只有代码）</text>
<text x="530" y="82" text-anchor="middle" class="fx-t-sm">调用雷米的地址，执行的是这段代码</text>
<text x="530" y="96" text-anchor="middle" class="fx-t-sm">在雷米的上下文里：雷米的存储和 ETH</text>
<line x1="306" y1="140" x2="386" y2="162" class="fx-line-bad fx-dash" marker-end="url(#account-abstraction-ah2)"/>
<rect x="390" y="136" width="280" height="56" rx="8" class="fx-bad"/>
<text x="530" y="158" text-anchor="middle" class="fx-t-b">马洛里的扫币合约</text>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">一个钓鱼签名就能让指针指向这里</text>
</svg>
<figcaption>图 2 · EIP-7702 把一个 EOA 变成了它自己的代理。让这个账户属于你的一切都还在，包括私钥——所以一次委托只增加能力、不增加保护；而一次恶意委托会拿走一切。</figcaption>
</figure>

> [!EXAMPLE] 雷米的授权和类型 4 交易，真的签一遍
> 在 Base 上，雷米的 nonce 是 1（那笔 0.005 ETH 的答谢转账用掉了 0）。如果雷米亲自发送这笔类型 4 交易，交易会在处理授权列表**之前**先用掉 nonce 1，所以授权里必须写 nonce **2**——7702 最常见的错误，就是签了 nonce 1，然后授权被悄悄跳过。`chain_id` 取 8453、委托给 Harbor 的合约 `0xE83d…b6A3`（教学地址）时，摘要是 `0x7971…0c04`，签名恢复出来正是雷米的地址。签好的交易共 205 字节，以 `0x04f8ca…` 开头，哈希为 `0x31e5…e136`。固有 Gas：\(21{,}000 + 25{,}000 \times 1 = 46{,}000\)；由于雷米的账户已经存在，每份授权的费用里有 12,500 被退回，但退款不能超过实际用量的五分之一：若没有别的代码执行，就是 \(46{,}000 - \min(12{,}500,\ 9{,}200) = 36{,}800\)。之后雷米的代码是那 23 字节的委托标记，nonce 变成 3。如果改由 Harbor 的中继账户发送交易（并付 Gas），雷米只需签授权，nonce 写 1。无论哪种方式，这份授权都会用掉雷米的 nonce 1，所以雷米只把这一切当作演练签出来，从不广播：在 Base 上，nonce 1 要留给 HBR 的部署（见 [[deploy-token]]）。

实践中有四个性质最要紧。委托会**一直有效**，跨越后续所有交易，直到被替换或清除。**私钥保有全部控制权**：它仍能签普通交易，也能签新的授权。委托合约的代码使用的是 **EOA 自己的存储**，所以在布局不同的委托合约之间切换可能把状态搞乱——做得好的委托合约会把变量放进 ERC-7201 命名空间（见 [[deploy-upgrade]]）。另外，EntryPoint v0.8 加入了对 7702 的原生支持，于是一个做过委托的 EOA 也可以作为 ERC-4337 操作的 `sender`，用上打包者和代付方。

### ⑤ 风险：委托钓鱼、扫币合约，以及 4337 的局限

> [!WARN] 一个签名，整个账户
> 一次 ERC-20 授权只暴露一种代币、一个额度；一份 7702 授权交出去的是账户的**代码**。如果马洛里骗萨姆签下一份指向马洛里“扫币合约”的授权，之后任何人调用萨姆的地址，执行的都是马洛里的代码，它可以转走每一枚代币、每一个 wei——包括以后才转进来的钱。`chain_id` 为 0 的授权，在 nonce 对得上的每一条链上都有效。所以一个谨慎的钱包绝不让网站发起委托请求，只委托给一小份经过审计的合约名单；用户也永远不该在网页上签这种东西。

数字说明了规律。2025 年 6 月初，Wintermute 报告说，超过 97% 的 7702 委托指向了复制粘贴的扫币合约，而且大多发生在早已泄露的私钥上：手握被盗私钥的攻击者先做委托，让机器人自动扫走任何转进来的钱，连受害者为了抢救代币而打进去的 ETH 也不放过。截至 2026 年 9 月，BundleBear 仍把一个外号“CrimeEnjoyor”的扫币合约列为最常用的委托目标之一，统计到的委托约 234 万次。Scam Sniffer 的 2025 年报告把 7702“批量”签名列为新兴的钓鱼手法，2025 年 8 月有一起损失据报道约 154 万美元。

ERC-4337 也有自己的取舍：

- **成本。**按 ① 的算法，打包规模小的时候，一个简单操作大约多花 40,000 Gas——而实际上规模确实小：BundleBear 统计了 12.98 亿个用户操作、8.55 亿笔打包交易，平均每个打包交易约 1.5 个操作。在 Gas 便宜、数据费占大头的 L2 上，这一点没有在 L1 上那么要紧。
- **中心化节点。**少数几个打包者承担了大部分流量，专用内存池规模很小，而每个 EntryPoint 版本都是一个所有人都必须信任的合约——新版本意味着迁移。
- **账户 bug。**账户就是代码；验证逻辑里的 bug，就是锁上的 bug。经过审计的实现和模块标准能降低、但不能消除这种风险（见 [[audits]]）。
- **7702 里的 EOA 根。**一个 7702 账户没法把泄露的私钥“换掉”。今天这要靠纯合约账户，明天要靠原生账户抽象。

### ⑥ 现状（2026 年 9 月）与原生账户抽象

> [!FACT] 账户抽象（截至 2026 年 9 月）
> - **ERC-4337** 已是最终版（Final）。EntryPoint 各版本：v0.6（2023 年 4 月，`0x5FF1…2789`）、v0.7（2024 年 2 月，`0x0000000071727De22E5E9d8BAf0edAc6f37da032`，打包格式）、v0.8（2025 年 3 月，`0x4337084d9e255ff0702461cf8895ce9e3b5ff108`，原生支持 7702）、v0.9（2025 年 11 月，`0x433709009B8330FDa32311DF1C2AFA402eD8D009`）。BundleBear 统计：约 6,780 万个发过至少一个操作的账户、12.98 亿个操作，代付方共付 Gas 1,439 万美元，其中 Base 和 Polygon 占主导。
> - **EIP-7702**（Pectra，2025 年 5 月 7 日）：BundleBear 统计各条被追踪的链上约有 6,120 万个在用的 7702 智能账户；以太坊主网上约 1,230 万个在用账户、2,620 万份授权、685 万笔设置代码的交易。最常用的委托目标包括 Simple7702Account、TokenPocket、Coinbase Wallet 和 MetaMask 的委托合约——还有 CrimeEnjoyor 扫币合约。
> - **通行密钥**：P-256 验证位于 `0x100`，在 L2 上（RIP-7212）和自 Fusaka 起的 L1 上（EIP-7951，6,900 Gas）都可用。
> - **产品**：Safe 自报 5,700 万个以上的 Safe、保管资产 600 亿美元以上；Coinbase 的通行密钥智能钱包以 Base Account 的名义发布；MetaMask 的 Smart Accounts Kit 提供混合型、多签型和用 7702 升级的账户，并支持 ERC-7715 权限；OpenZeppelin Contracts 5.4 起包含 `Account`、ECDSA/P-256/RSA/7702 签名器，以及 ERC-7579 和 ERC-7821 支持。
> - **原生账户抽象**：EIP-7701 已撤回（Withdrawn），RIP-7560 仍是面向 Rollup 的草案。L1 的路线是 **EIP-8141“帧交易”（Frame Transactions）**（交易类型 `0x06`，草案），它与 FOCIL 一起被选为 Hegotá 升级的核心提案。客户端团队可在 2026 年第四季度末开始实现，ethereum.org 把 Hegotá 列在 2027 年。

帧交易的意义不止于方便：以太坊基金会的协议团队的目标，是在 2029 年 12 月之前让 L1 在执行、共识和数据三层都具备抗量子能力，而原生账户抽象正是执行层计划中的迁移路径——让账户在不换地址的前提下，从 ECDSA 迁到后量子签名（见 [[open-problems]]）。

对 Harbor 来说，设计就这样定下来：新玩家拿到反事实地址的通行密钥账户，加上一个有每人额度的代付方，于是第一次进游戏既不需要助记词，也不需要 ETH。Harbor 的管理员密钥放在一个多签里，前面挡着时间锁（见 [[opsec]]）。雷米自己的 EOA 仍是放在硬件钱包里的 EOA——或者只委托给审核过的合约，绝不应网站的请求去委托。[[dapp-frontend]] 会把这些账户接进 Harbor 的网店。

## @analogy
EOA 是一把大门钥匙。谁拿着它就能进门，门什么别的都不问。钥匙丢了，你只能永远睡在门外；钥匙被复制了，小偷就能冒充你走进来。每次收快递你还得自己备好现金，因为这扇门只收硬币。

智能账户则是一栋有前台和成文规章的大楼。规章写着谁可以进：你的指纹，或者三位家人中的两位，或者保洁员——只在周二、只能进厨房（会话密钥）。物业——代付方——可以替住户付快递费，访客不必带现金。快递员——打包者——把许多包裹合成一趟送，中央邮局——EntryPoint——按每栋楼的规章核对每一件包裹，核对通过才交付。

EIP-7702 则是你留着原来的大门钥匙，同时在自家门口安排了一位前台。现在你能享受规章带来的便利——但旧钥匙依然能打开一切；而如果一个能说会道的陌生人说服你签约请**他们的**前台，那位前台会放任何人把你的家具搬走。

类比失效的地方：大楼的规章是公开的代码，任何人都能提前读到，而且由数学执行，而不是由一个可能被收买、可能犯困的人执行。中央邮局也没法讨价还价：一个操作要么完全符合账户的代码，要么根本不会发生。

## @misconceptions
- **“智能钱包意味着别人替我保管币。”** —— 账户是你自己的合约，它的签名密钥（比如通行密钥）留在你的设备上。只有当恢复机制把控制权交给某家公司时，它才变成托管的。
- **“免 Gas 就是免费。”** —— 总有人付钱：要么是应用出资的代付方，比如 Harbor 每月约 0.09 ETH；要么是向你收 USDC 的代币代付方。
- **“EIP-7702 把我的 EOA 变成合约，私钥就作废了。”** —— 私钥保有全部控制权；委托一直有效，直到被替换；委托给地址 0 就会清除。
- **“ERC-4337 需要硬分叉。”** —— 它完全运行在合约和一个专用内存池之上。起到助力作用的分叉是 EIP-7702（Pectra）和 P-256 预编译（Fusaka）。
- **“签一份 7702 授权，就像授权一种代币。”** —— 它委托出去的是整个账户的代码：现在和将来的每一项资产，直到撤销为止。
- **“通行密钥不过是手机里的助记词。”** —— 它是放在安全硬件里、由平台同步的 P-256 密钥；信任转移到了设备和平台的账户恢复机制上，那是另一套风险。

## @takeaways
- 账户抽象把“私钥签了什么就算什么”换成合约的规则：任意签名方案、代付 Gas、批量操作、额度和恢复。
- ERC-4337 不需要分叉：用户操作 → 打包者 → 一个 EntryPoint → 账户的 `validateUserOp` 和可选的代付方；打包规模小时，一个简单操作大约多花 40,000 Gas。
- 代付方预算是 \(B = U \times n \times g \times p\)——Harbor 在 Base 上为 5,000 名玩家每月约 0.09 ETH。
- EIP-7702 的类型 4 交易，通过一份对 keccak256(0x05 ‖ rlp([chain_id, address, nonce])) 的签名授权，把 EOA 的代码设成 `0xef0100 ‖ 委托合约`；私钥依然说了算，委托一直有效。
- 7702 的滥用大多是扫币合约和委托钓鱼；钱包应只委托给审核过的合约，绝不应网站的请求去委托，也绝不签 chain_id 为 0 的授权。
- L1 的原生账户抽象计划以 EIP-8141 帧交易的形式进入 Hegotá，它也是从 ECDSA 走向后量子签名的路径。

## @quiz
1. 雷米用 nonce 1 发送一笔类型 4 交易，其中包含雷米自己签的授权。授权里必须写哪个 nonce？
   - [ ] 0，雷米第一笔交易的 nonce
   - [ ] 1，和交易一样
   - [x] 2，因为交易在处理授权列表之前先用掉了 nonce 1
   - [ ] 随便写，授权不看 nonce
   > 发送方的 nonce 先加一；之后每份授权都必须和授权人当时的 nonce 一致。签成 1 是经典错误：授权被跳过，交易照常执行，却什么代码也没设上。如果由中继账户发送交易，雷米的授权就写 nonce 1。
2. 在 ERC-4337 里，一个用户操作被打包上链的那一刻，是谁向网络支付 Gas？
   - [ ] 用户的 EOA，它必须持有 ETH
   - [x] 打包者，之后由 EntryPoint 从账户或代付方的存款里偿还
   - [ ] EntryPoint 合约，用它自己的金库
   - [ ] 没有人：用户操作不需要 Gas
   > 发送 `handleOps` 交易并为之付费的是打包者；EntryPoint 从存款里向它的 beneficiary 偿还。这正是打包者要先模拟、ERC-7562 要限制验证逻辑的原因。
3. ERC-7562 为什么禁止验证代码读取 `TIMESTAMP` 或别的账户的存储？
   - [ ] 为了让账户部署得更便宜
   - [ ] 因为 EVM 在合约账户里执行不了这些操作码
   - [ ] 为了向打包者隐藏用户的身份
   - [x] 为了让一个在打包者模拟中通过的操作，无法被设计成上链时失败、让打包者白白付钱
   > 依赖可变状态的验证，可能在模拟和上链之间失效。限制它，就保护了打包者不被恶意消耗；有质押的工厂和代付方可以获得更多自由。
4. 为什么在 2025 年 12 月之后，通行密钥钱包在以太坊 L1 上变得便宜了？
   - [ ] 通行密钥改用了 secp256k1 曲线
   - [x] Fusaka 在 `0x100` 加入了 P256VERIFY 预编译（EIP-7951），验证一个 P-256 签名只要 6,900 Gas
   - [ ] ERC-4337 把验签挪到了链下
   - [ ] 打包者开始免费替人验签
   > 通行密钥用的是 P-256（secp256r1），不是以太坊的 secp256k1。有预编译之前，账户需要一个庞大的 Solidity 验证器；现在只是一次预编译调用——L1 上 6,900 Gas，L2 上按 RIP-7212 为 3,450。
5. 一个网站请萨姆为一个“Harbor 奖励加速器”合约签一份 chain_id 为 0 的 EIP-7702 授权。主要危险是什么？
   - [x] 这份授权在萨姆 nonce 对得上的每一条链上都有效，那个合约会在那些链上完全控制萨姆的账户
   - [ ] 它只让合约读取萨姆的余额
   - [ ] 它一个区块后就过期，所以没有危险
   - [ ] 它只能花页面上写着的那种代币 HBR
   > 委托交给代码的是整个账户，而不是一种代币；chain_id 为 0 又把范围扩大到所有链。扫币钓鱼正是这样得手的；钱包绝不应该转交来自网站的这种请求。
6. Harbor 在 Base 上赞助 5,000 名玩家 × 每月 20 个操作 × 每个 150,000 Gas，价格 0.006 gwei。每月预算是多少？
   - [ ] 0.9 ETH
   - [ ] 0.009 ETH
   - [x] 0.09 ETH
   - [ ] 90 ETH
   > \(5{,}000 \times 20 \times 150{,}000 = 1.5 \times 10^{10}\) Gas；\(\times\, 0.006\) gwei \(= 9 \times 10^{7}\) gwei \(= 0.09\) ETH，按示意价 2,700 美元约 243 美元。

## @further
- [ERC-4337：基于专用内存池的账户抽象](https://github.com/ethereum/ERCs/blob/master/ERCS/erc-4337.md) —— 用户操作、EntryPoint、打包者和代付方的规范。
- [EIP-7702：为 EOA 设置代码](https://eips.ethereum.org/EIPS/eip-7702) —— 类型 4 交易、授权摘要和处理规则。
- [EIP-7951：P-256 预编译](https://eips.ethereum.org/EIPS/eip-7951) —— 自 Fusaka 起在 L1 上验证通行密钥。
- [EIP-8141：帧交易](https://eips.ethereum.org/EIPS/eip-8141) —— 被选入 Hegotá 的原生账户抽象草案。
- [eth-infinitism account-abstraction 发布记录](https://github.com/eth-infinitism/account-abstraction/releases) —— EntryPoint 各版本及其变化。
- [BundleBear](https://www.bundlebear.com/) —— ERC-4337 和 EIP-7702 采用情况的实时看板。
- [智能体之路 · Agent Path](https://evidex-cloud.github.io/droplet-labs-agent-path/) —— 姊妹课程，讲 AI 智能体的智能账户、会话密钥和花费策略。

## @next
每一个用户操作、每一条日志、每一次部署，都在争抢以太坊每个区块里同样的 6,000 万 Gas——而代付方之所以划算，只因为 Harbor 跑在一条 Gas 只要零点几美分的链上。为什么不干脆把以太坊的区块做大，省掉 L2？[[scaling-problem]] 揭开扩容三难。
