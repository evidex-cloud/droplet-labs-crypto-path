---
id: erc20
prereqs: abi-calldata, events-logs, solidity-basics
demo: erc20
---

# ERC-20：一个代币到底是什么

## @hook
萨姆“持有”75 USDC，很快还会有 2,500 HBR。这两样都不在萨姆的钱包里。它们各是一个合约里、一张表中、某一行上的一个数字；ERC-20 就是所有这类表格约定好要说的那几个函数和事件——所以任何钱包、交易所或流动性池，都能处理一个它从没见过的代币。

## @bridge
[[abi-calldata]] 把萨姆那笔 25 USDC 的付款拆成了 68 字节的 calldata，[[events-logs]] 展示了它在回执里留下的 `Transfer` 日志。这一课打开这些字节被送去的那个合约。这一课落在第 ① 个观念：状态——代币不过是合约里的一段状态；同时落在第 ③ 个观念：所有权——合约的规则决定谁能动哪一笔余额。它为 [[build-erc20]] 铺路，雷米会在那里一行一行写出 HBR。

## @intuition
从你已经熟悉的那笔付款说起。萨姆在 Base 上付给雷米 25 USDC 时，钱包并没有把“币”推到任何地方。它只向一个地址——USDC 合约 `0x8335…2913`——发了一笔交易，请它执行 `transfer(Remi, 25000000)`。这个合约里住着一张表，每个地址一行：

| 地址 | 之前（最小单位） | 之后（最小单位） |
|---|---|---|
| 萨姆 `0x427a…9081` | 100,000,000 | 75,000,000 |
| 雷米 `0xF4Fc…0fd8` | 0 | 25,000,000 |

合约先查是谁在请求（`msg.sender`，由萨姆的签名证明），再查萨姆那一行是否至少有 25,000,000，然后从萨姆那一行减掉、给雷米那一行加上，最后写一行日志。这就是“付款”的全部。**代币就是合约里的一张表，一笔转账就是对这张表的两处修改。**

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="钱包只保管钥匙；余额表在 USDC 合约里；HBR 将是另一个同样形状的合约">
<defs><marker id="erc20-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="36" width="140" height="44" rx="8" class="fx-hl"/><text x="86" y="55" text-anchor="middle" class="fx-t-b">萨姆</text><text x="86" y="71" text-anchor="middle" class="fx-t-sm">只有钥匙，没有币</text>
<rect x="16" y="110" width="140" height="44" rx="8" class="fx-hl"/><text x="86" y="129" text-anchor="middle" class="fx-t-b">雷米</text><text x="86" y="145" text-anchor="middle" class="fx-t-sm">只有钥匙，没有币</text>
<rect x="16" y="184" width="140" height="44" rx="8" class="fx-box2"/><text x="86" y="203" text-anchor="middle" class="fx-t-b">马洛里</text><text x="86" y="219" text-anchor="middle" class="fx-t-sm">只有钥匙，没有币</text>
<rect x="270" y="16" width="230" height="220" rx="10" class="fx-box"/><text x="385" y="38" text-anchor="middle" class="fx-t-b">USDC 合约</text><text x="385" y="54" text-anchor="middle" class="fx-t-sm">Base 上的 0x8335…2913</text>
<text x="282" y="78" class="fx-t-sm">balanceOf：地址 → 最小单位</text>
<rect x="282" y="88" width="206" height="30" rx="4" class="fx-area-bad"/><text x="292" y="107" class="fx-t">萨姆</text><text x="478" y="107" text-anchor="end" class="fx-mono">75,000,000</text>
<rect x="282" y="124" width="206" height="30" rx="4" class="fx-area-ok"/><text x="292" y="143" class="fx-t">雷米</text><text x="478" y="143" text-anchor="end" class="fx-mono">25,000,000</text>
<rect x="282" y="160" width="206" height="30" rx="4" class="fx-box2"/><text x="292" y="179" class="fx-t">其他所有持有人</text><text x="478" y="179" text-anchor="end" class="fx-mono">…</text>
<text x="385" y="218" text-anchor="middle" class="fx-t-sm">所有行之和 = totalSupply</text>
<line x1="156" y1="58" x2="268" y2="58" class="fx-line-hl" marker-end="url(#erc20-ah)"/><text x="212" y="50" text-anchor="middle" class="fx-t-hl">签名交易</text><text x="212" y="74" text-anchor="middle" class="fx-t-sm">transfer(Remi, …)</text>
<line x1="156" y1="132" x2="268" y2="132" class="fx-line fx-dash" marker-end="url(#erc20-ah)"/><text x="212" y="124" text-anchor="middle" class="fx-t-sm">读：balanceOf</text><text x="212" y="148" text-anchor="middle" class="fx-t-sm">（免费，不发交易）</text>
<rect x="508" y="16" width="164" height="220" rx="10" class="fx-box"/><text x="590" y="38" text-anchor="middle" class="fx-t-b">HBR 合约</text><text x="590" y="54" text-anchor="middle" class="fx-t-sm">计划中，形状相同</text>
<rect x="516" y="88" width="148" height="30" rx="4" class="fx-area-hl"/><text x="522" y="107" class="fx-t">雷米</text><text x="658" y="107" text-anchor="end" class="fx-mono">100,000,000</text>
<rect x="516" y="124" width="148" height="30" rx="4" class="fx-box2"/><text x="522" y="143" class="fx-t">其他人</text><text x="658" y="143" text-anchor="end" class="fx-mono">0</text>
<text x="590" y="218" text-anchor="middle" class="fx-t-sm">总和 = 100,000,000 HBR</text>
</svg>
<figcaption>图 1 · 代币住在哪里。钱包里只有钥匙。每个代币合约各自保管一张表；萨姆那笔付款改了 USDC 表里的两行（红色减少，绿色增加）。钱包“显示”余额，其实是去问合约，这不花钱。HBR 会是又一个同样形状的合约。</figcaption>
</figure>

为什么叫“标准”？ERC-20（“以太坊征求意见稿第 20 号”，2015 年提出）不是一段软件，而是一份清单：代币合约承诺提供哪些函数名、参数类型和事件——就像插头的形状。成千上万的代币共用同一种插头，于是一个钱包界面就能显示它们全部，一个交易所合约能上架其中任何一个，一个比 HBR 早好几年写成的 Uniswap 池子，第一天就能交易 HBR，一行代码都不用改。

这张表做三件事：

- **余额。** `balanceOf(address)` 读取一行；`totalSupply()` 告诉你总共有多少。
- **转账。** `transfer(to, value)` 只能从*调用者自己*那一行往外转。谁也不能替你调用它，因为合约用 `msg.sender` 作为“从哪一行扣”。
- **授权额度。** `approve(spender, value)` 写下一条许可：“这个地址最多可以从我这一行移走 `value`”。之后由被授权方调用 `transferFrom(from, to, value)`。合约就是这样收款的：Harbor（港湾）的商店合约察觉不到有代币到账（代币合约从不通知收款方），所以萨姆先给商店授权一次，买东西时再由商店把价钱“拉”走。

还有一个字段总让人糊涂：`decimals()`。合约里只存整数，即**最小单位（base units）**。`decimals` 只是写给用户界面看的一张便条，告诉它小数点该画在哪儿。USDC 用 6 位，所以 25 USDC 就是 25,000,000 个最小单位；HBR 会像 ETH 一样用 18 位。试几个数字：

::demo[erc20-units]

> [!REMI] 写代码之前的 HBR
> 雷米的计划：名称 “Harbor”，符号 HBR，18 位小数，固定总量 100,000,000 HBR。换成最小单位就是 \(10^{8} \times 10^{18} = 10^{26}\)。诞生那一刻，这张表只有一行不为空——雷米那一行，装着全部 \(10^{26}\)；此后每一笔转账都只是在行与行之间挪动，所以所有行加起来永远是 \(10^{26}\)。

> [!THINK] 萨姆想把 100 HBR 还给雷米，却把 HBR 合约自己的地址粘贴成了收款方。会发生什么？
> 先猜，再点开答案。
> ---
> 转账会成功：合约自己那一行多了 100 HBR。可是 HarborToken 没有任何函数能把它自己那一行里的币转出去，合约地址也没有人持有私钥，这 100 HBR 就永远卡在那里了。标准并不禁止这种转账，它一直是真实损失的来源之一；有些代币会加一道检查，拒绝 `to == address(this)`。

这一课拆成六块：

- ① 接口：逐个函数看
- ② 最小单位、decimals，以及余额存在哪里
- ③ 授权额度：approve、transferFrom 和它们的风险
- ④ 事件：钱包和区块浏览器怎样看见你的代币
- ⑤ 那些打破“大家默认规则”的代币
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 接口：逐个函数看

EIP-20 由 Fabian Vogelsteller 和 Vitalik Buterin 在 2015 年 11 月提出，规定了六个函数、两个事件，外加三个可选的元数据函数。你对任何代币发出的任何调用，都以下面某个 4 字节函数选择器开头（[[abi-calldata]]）：

| 函数 | 选择器 | 作用 |
|---|---|---|
| `totalSupply()` | `0x18160ddd` | 现存的最小单位总数 |
| `balanceOf(address)` | `0x70a08231` | 表中的一行 |
| `transfer(address,uint256)` | `0xa9059cbb` | 转出调用者自己的单位 |
| `approve(address,uint256)` | `0x095ea7b3` | 设置某个被授权方的额度 |
| `allowance(address,address)` | `0xdd62ed3e` | 读取一个授权额度 |
| `transferFrom(address,address,uint256)` | `0x23b872dd` | 在额度内转走别人的单位 |
| `name()`、`symbol()`、`decimals()` | `0x06fdde03`、`0x95d89b41`、`0x313ce567` | 可选的标签 |

用 Solidity 写，整个承诺一屏就放得下：

```solidity
// fragment: the six functions and two events of EIP-20
interface IERC20 {
    event Transfer(address indexed from, address indexed to,
        uint256 value);
    event Approval(address indexed owner,
        address indexed spender, uint256 value);

    function totalSupply() external view returns (uint256);
    function balanceOf(address owner)
        external view returns (uint256);
    function transfer(address to, uint256 value)
        external returns (bool);
    function allowance(address owner, address spender)
        external view returns (uint256);
    function approve(address spender, uint256 value)
        external returns (bool);
    function transferFrom(address from, address to, uint256 value)
        external returns (bool);
}
```

规范还用文字补充了几条规则：金额为 0 的转账必须当作普通转账处理，并且照样发出事件；创建代币的合约应当发出一条 `from` 为零地址的 `Transfer`；三个会改状态的函数成功时返回 `true`。现代代币大多在失败时直接回滚，而不是返回 `false`，但严谨的调用方两种情况都要处理。

标准*没说*的东西同样重要。它没规定余额怎么存、谁能增发、转账能不能抽成。它甚至没有强制那条最基本的承诺——这条只能靠实现自己守住：

$$
\sum_{a} \mathrm{bal}(a) = S
$$

其中 \(a\) 取遍所有地址，\(\mathrm{bal}(a)\) 是该地址那一行的余额，\(S\) 是 `totalSupply()`。转账从一行减掉 \(v\)、给另一行加上 \(v\)，总和不变；铸造 \(v\) 同时加到某一行*和* \(S\) 上；销毁则从两边同时减去。

> [!EXAMPLE] 一笔转账之后的不变量
> 转账前：雷米 \(10^{26}\)，其余地址都是 0，总和 \(10^{26} = S\)。雷米转给萨姆 2,500 HBR，即 \(2{,}500 \times 10^{18} = 2.5 \times 10^{21}\) 个最小单位。转账后：\((10^{26} - 2.5 \times 10^{21}) + 2.5 \times 10^{21} = 10^{26}\)。一个忘了做减法的有 bug 代币，总和会变成 \(10^{26} + 2.5 \times 10^{21}\)——凭空多出了钱。[[build-erc20]] 会用模糊测试来检验这条不变量。

### ② 最小单位、decimals，以及余额存在哪里

合约里的每个数量都是若干个最小单位的整数：

$$
u = a \times 10^{d}
$$

其中 \(a\) 是给人看的数量（钱包里显示的数字），\(d\) 是代币的 `decimals()`，\(u\) 是合约存储和转移的整数。萨姆的 25 USDC 是 \(25 \times 10^{6} = 25{,}000{,}000\) 个单位；2,500 HBR 是 \(2{,}500 \times 10^{18} = 2.5 \times 10^{21}\) 个单位；HBR 能表示的最小数量是 1 个单位，即 \(10^{-18}\) HBR。常见的选择有 18 位（ETH 和大多数代币）、6 位（USDC 和 USDT）、8 位（包装比特币，沿用比特币的“聪”）。

`decimals` 从不参与合约内部的算术。它只对在 \(a\) 和 \(u\) 之间换算的软件有意义——而 bug 恰恰出在这里。如果某个价格源或前端把 USDC 当成 18 位小数，就会差出 \(10^{18-6} = 10^{12}\) 倍：萨姆的 75,000,000 个单位会显示成 0.000000000075 USDC。另一个经典失误是用 JavaScript 的普通数字，它只能精确表示到 \(2^{53} \approx 9 \times 10^{15}\)；HBR 总量 \(10^{26}\) 个单位远远超出这个范围，所以前端必须用 `BigInt`（[[dapp-frontend]]）。

萨姆那一行实际存在哪里？在代币合约的存储里。作为合约第一个变量声明的 `mapping(address => uint256)` 位于插槽 0，某个地址对应的值放在一个由哈希算出的插槽里（[[storage-layout]]）：

$$
\text{slot}(\text{Sam}) = \text{keccak256}\big(\text{pad}_{32}(\text{Sam}) \,\|\, \text{pad}_{32}(0)\big)
$$

其中 \(\text{pad}_{32}\) 把一个值左侧补零到 32 字节，\(\|\) 表示字节串拼接。对 HBR 来说，结果是 `0x144221af…5fcb061e`。授权额度表是插槽 1 上的“映射套映射”，所以萨姆给 Harbor 商店的额度位于 \(\text{keccak256}(\text{pad}(\text{shop}) \,\|\, \allowbreak \text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \allowbreak \text{pad}(1)))\) = `0xfa280851…033bc262`（商店的教学地址是 `0x5778…87A5`）。任何人都能直接读这些插槽；`balanceOf` 只是一个方便的读取函数。

### ③ 授权额度：approve、transferFrom 和它们的风险

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="萨姆先给商店授权，商店再用 transferFrom 拉走价款">
<defs><marker id="erc20-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="120" height="38" rx="8" class="fx-hl"/><text x="80" y="34" text-anchor="middle" class="fx-t-b">萨姆</text>
<rect x="240" y="10" width="120" height="38" rx="8" class="fx-box"/><text x="300" y="34" text-anchor="middle" class="fx-t-b">HBR 合约</text>
<rect x="540" y="10" width="120" height="38" rx="8" class="fx-box2"/><text x="600" y="34" text-anchor="middle" class="fx-t-b">商店合约</text>
<line x1="80" y1="48" x2="80" y2="292" class="fx-line-muted fx-dash"/><line x1="300" y1="48" x2="300" y2="292" class="fx-line-muted fx-dash"/><line x1="600" y1="48" x2="600" y2="292" class="fx-line-muted fx-dash"/>
<line x1="80" y1="80" x2="297" y2="80" class="fx-line-hl" marker-end="url(#erc20-ah2)"/><text x="190" y="72" text-anchor="middle" class="fx-t-hl">① approve(商店, 1,250 HBR)</text>
<text x="310" y="108" class="fx-t-sm">allowance[萨姆][商店] = 1,250 HBR</text><text x="310" y="124" class="fx-t-sm">发出 Approval 事件；没有币移动</text>
<line x1="80" y1="160" x2="597" y2="160" class="fx-line" marker-end="url(#erc20-ah2)"/><text x="450" y="152" text-anchor="middle" class="fx-t">② buyPass()</text>
<line x1="600" y1="200" x2="303" y2="200" class="fx-line-btc" marker-end="url(#erc20-ah2)"/><text x="450" y="192" text-anchor="middle" class="fx-t-btc">③ transferFrom(萨姆, 商店, 1,250 HBR)</text>
<text x="310" y="228" class="fx-t-sm">额度 1,250 → 0</text><text x="310" y="244" class="fx-t-sm">萨姆 −1,250 · 商店 +1,250 · Transfer 事件</text>
<line x1="300" y1="276" x2="597" y2="276" class="fx-line-ok" marker-end="url(#erc20-ah2)"/><text x="450" y="268" text-anchor="middle" class="fx-t-ok">④ 返回 true → 发放通行证</text>
</svg>
<figcaption>图 2 · 先授权、后拉取。第 ① 步只写下一条许可。币在第 ③ 步才移动，而这一步发生在萨姆第 ② 步发起的那笔交易里——是商店合约自己去调用 HBR 合约，HBR 检查的是授权额度，而不是萨姆的签名。</figcaption>
</figure>

`transferFrom` 先检查并花掉授权额度，再移动任何东西。设 \(A\) 是调用前的额度，\(v\) 是请求的数量，OpenZeppelin 的规则（今天大多数代币都用它）是

$$
A' = \begin{cases} A - v & \text{若 } v \le A < 2^{256}-1 \\ A & \text{若 } A = 2^{256}-1 \\ \text{回滚} & \text{若 } v > A \end{cases}
$$

其中 \(A'\) 是调用后的额度；\(2^{256}-1\) 是最大的 `uint256`，被当作“无限”，永远不减少（省掉每次拉取时的一次存储写入）。

> [!EXAMPLE] 萨姆和商店
> 萨姆给商店授权 1,250 HBR。商店拉走 1,000 HBR：\(A' = 1{,}250 - 1{,}000 = 250\) HBR。接着它又要 300 HBR：\(300 > 250\)，调用以 `ERC20InsufficientAllowance(shop, 250e18, 300e18)` 回滚，什么都不变。如果萨姆当初授权的是 \(2^{256}-1\)，只要余额够，两次拉取都会成功。

无限授权很流行，因为它每笔交易都能省掉一次 approve。代价是一直悬着的风险。一个授权暴露的风险，以它背后的余额为上限：

$$
\text{exposure} = \min(A,\ \mathrm{bal}) \times P
$$

其中 \(A\) 是授权额度，\(\mathrm{bal}\) 是持有人的余额，\(P\) 是代币价格。如果萨姆给某个合约无限授权，而这个合约后来被攻破，萨姆全部 2,500 HBR 都暴露在外：按示意性的发行价 0.02 美元算，是 \(2{,}500 \times \$0.02 = \$50\)。如果是一笔精确授权 1,250 HBR、而且商店已经用掉了，暴露就是零。[[staying-safe]] 把这变成习惯：只授权精确数量；要撤销，就调用 `approve(spender, 0)`。

授权模型还有一个经典的竞态问题。假设萨姆先前给某个服务授权了 1,000 HBR，现在发出 `approve(service, 500)` 想把它调低。一个盯着公开内存池的服务，可以抢在新授权之前，先用 `transferFrom` 拉走旧的 1,000；等新授权上链，再拉 500：总共 1,500 HBR，而不是 500。安全的做法是：先把额度设为 0 并确认，再设新值；只授权马上要花的数量；或者使用带签名、受 nonce 保护的 permit（[[token-features]]）。OpenZeppelin v5 删掉了旧的 `increaseAllowance`/`decreaseAllowance` 辅助函数，它们只修好了这个竞态的一半。

> [!WARN] 授权比网页活得久
> 授权额度会一直留在代币的表里，直到被花掉或被重置——没人动它的话，可以留好几年。关掉网页并不会撤销它，你睡着的时候币也可以被转走，而你不需要再签任何东西。大多数钱包被盗，起点都是一笔受害者早就忘了的授权或 permit。

### ④ 事件：钱包和区块浏览器怎样看见你的代币

代币合约从不通知你的钱包“你收到了东西”。钱包和区块浏览器通过三种途径了解代币：扫描回执里主题（topic）中含有你地址的 `Transfer` 日志，维护一份整理过的代币列表，以及对列表上的每个代币调用 `balanceOf`。`Transfer` 日志的 topic0 是 `0xddf252ad…b3ef`（`Transfer(address,address,uint256)` 的 Keccak-256），两个地址分别是 topic1 和 topic2，数量放在 data 字段里（[[events-logs]]）。铸造就是一条从零地址出发的 `Transfer`，销毁则是发往零地址；浏览器的“持有人”页面，不过是把这些日志加总起来。

这在实践中有两个后果。第一，OpenZeppelin v5 在 `transferFrom` 花掉授权额度时不发 `Approval` 事件，所以索引器没法只靠日志重建当前的授权额度，要直接读 `allowance(owner, spender)`。第二，**日志只是发出它的那个合约的一种说法，不能证明价值真的转移了。** 谁都可以部署一个叫 “USDC” 的代币，然后发出写着你地址的 `Transfer` 事件——钱包里那些垃圾“空投”就是这么来的。更糟的是，按标准规则，任何人都可以对一个真正的代币调用 `transferFrom(Sam, x, 0)`——额度 0 足以覆盖数量 0 的请求——于是萨姆的记录里就出现一条“萨姆转出”到某个相似地址的零金额转账。这就是地址投毒的核心：2025 年 USENIX Security 的一项研究统计，两年间以太坊和 BSC 上约有 2.7 亿次这类尝试，针对 1,700 万名受害者，造成至少 8,380 万美元的损失。

### ⑤ 那些打破“大家默认规则”的代币

“它是 ERC-20”只保证函数名，不保证行为。要处理*任意*代币的代码，必须扛得住下面这些变体：

| 变体 | 例子 | 会弄坏什么 | 常见防御 |
|---|---|---|---|
| 没有返回值 | 以太坊上的 USDT | 期待 `bool` 的调用方回滚 | OpenZeppelin `SafeERC20` |
| approve 前必须先归零 | 以太坊上的 USDT | 第二次 approve 回滚 | `SafeERC20.forceApprove` |
| 转账抽成 | “带税”代币 | 收到的比 `value` 少 | 转账前后各量一次余额 |
| 余额自动变动（rebasing） | stETH | 没有转账余额也会变 | 包装成份额代币（wstETH） |
| 小数位不寻常 | USDC 6 位、WBTC 8 位 | 价格算错 10 的若干次方倍 | 读 `decimals()` 并统一换算 |
| 黑名单或暂停 | USDC、USDT | 与被冻结地址之间的转账回滚 | 当作发行方风险对待 |
| 可升级 | USDC（代理合约） | 规则以后可能改变 | 查清谁握着管理员密钥 |
| 转账钩子 | ERC-777 | 回调引发重入 | OpenZeppelin v5 已移除 ERC-777 |

前两行来自以太坊上 USDT 的早期代码，它比“返回 true”这个惯例还早；`SafeERC20` 接受没有返回值的情况，同时在明确返回 `false` 时回滚。转账抽成代币和自动变动余额的代币，会弄坏任何按 `value` 参数记账、而不是按实际到账数量记账的合约——[[token-features]] 会把账算清楚。黑名单和可升级性不是 bug，而是某个人握在所有持有人头上的权力；对稳定币来说，它们本身就是产品的一部分。**一个协议在接受某个代币之前，总得有人读过那个代币的代码。**

### ⑥ 现状（2026 年 9 月）

> [!FACT] 2026 年 9 月的 ERC-20
> - 美元稳定币总量约 3,116 亿美元（DefiLlama，2026 年 9 月 26 日），其中 USDT 约 59%，USDC 约 25%。这些价值大多存在以太坊及其 L2 上的 ERC-20 合约里；TRON 上的 USDT 用的是 TRC-20，即 TRON 对同一接口的复刻（[[tron]]）。
> - USDC 实现了 EIP-2612 permit（它在 Base 主网上的域是名称 “USD Coin”、版本 “2”）；以太坊上的 USDT 没有实现，这也是 Uniswap 的 Permit2 存在的原因之一（[[token-features]]）。
> - OpenZeppelin Contracts 5.x（npm 上是 5.6.1，GitHub 上是 5.7.0）用标准化的 ERC-6093 错误回滚，例如 `ERC20InsufficientBalance`，选择器 `0xe450d38c`，于是钱包能用文字解释失败原因。
> - 据 Base 的公告，Beryl 升级（2026 年 6 月 25 日）加入了 “B20”，一种以预编译合约实现的原生代币标准；普通的 ERC-20 合约照常工作，不受影响。
> - Solana 根本不为每个代币部署一个合约：一个共享的代币程序，为每个持有人单独保存一个账户（[[solana-programs]]）。

雷米对 HBR 的选择就从这一课里来：像 ETH 一样用 18 位小数；采用 OpenZeppelin 的朴素行为（返回 `true`，用 ERC-6093 错误回滚）；不抽转账税，不自动变动余额；总量在诞生时就固定。这样每个钱包、区块浏览器和流动性池，都能把 HBR 当成它本来就该是的那张无聊、可预测的表。

## @analogy
想象一家会员俱乐部，它的筹码从不离开大楼。前台坐着一位办事员，手里一本大账簿：每位会员一行，写着这一行有多少筹码。你从不随身带筹码。去吧台付账时，你出示会员卡（你的钥匙），说“从我这一行转 25 到吧台那一行”。办事员核对会员卡，核对你那一行确实有 25，划掉、写上，再在门口那本公开日记里添一句话（`Transfer` 事件）。你的“余额”就是你那一行写着的数字；问办事员查一下，不花一分钱。

授权额度是你留给办事员的一封长期有效的信：“吧台最多可以从我这一行转走 1,250。”此后吧台不再需要你的会员卡；它出示这封信，办事员从信上的数字里扣减，再挪动筹码。如果你留下一封写着“无限”的信然后忘了，那么吧台——或者偷走吧台印章的人——几年后都可以把你那一行搬空。decimals 则是办事员的一个习惯：所有数字都用极小的分单位记账；会员手册只是告诉你，读出来时小数点该点在哪儿。

这个比喻在几个有用的地方失效。这位办事员完全没有自由裁量权：规则就是代码，对每个人一模一样地执行，没有哪位经理能撤销一笔记错的账。账簿全世界都能读，不止会员能看。而且每家俱乐部都有自己的办事员和自己的规则手册：大多数照着标准手册办事，但有些会悄悄从每笔转账里抽成、拒绝某些会员，或者能在一夜之间改写自己的规则。知道一个代币叫什么，什么也说明不了；读一读它那位办事员的规则手册，才能知道一切。

## @misconceptions
- **“我的代币存在我的钱包里。”** —— 钱包存的是钥匙。余额是代币合约存储里的一行；钱包用 `balanceOf` 读它，并签署请求合约修改它的交易。
- **“decimals 会改变代币值多少钱。”** —— `decimals` 只是显示提示。合约数的是整数；25 USDC 和 25,000,000 个最小单位是同一笔钱的两种写法。
- **“给合约授权，就是把代币发给它。”** —— `approve` 不移动任何东西。它写下一条许可，危险在于被授权方以后会怎样使用它。
- **“撤销授权能把被偷的币要回来。”** —— 把额度设为 0 只能挡住以后的 `transferFrom`。已经发生的转账是最终的。
- **“所有 ERC-20 的行为都一样。”** —— 标准只固定了名字和类型。没有返回值、转账抽成、余额自动变动、黑名单和可升级代码，都能藏在同一个接口后面。
- **“某条 `Transfer` 日志显示我是发送方，那就是我转出的。”** —— 任何合约都能发出任何日志，零金额的 `transferFrom` 也不需要授权。在相信自己的交易记录之前，先核对代币合约和金额。

## @takeaways
- 代币是一个合约里“地址 → 整数”的映射；一笔转账修改两行，所有行之和永远等于 `totalSupply`。
- 数量以最小单位计，\(u = a \times 10^{d}\)；`decimals` 只告诉软件小数点在哪。
- `approve` 加 `transferFrom` 让合约能拉取付款；授权额度在花掉或重置之前一直存在，暴露风险是 \(\min(A, \mathrm{bal}) \times P\)。
- 钱包和区块浏览器通过 `Transfer` 日志和 `balanceOf` 调用看见代币；日志是发出它的合约的说法，不是证明。
- “ERC-20”固定的是接口，不是行为：信任一个代币之前，先查返回值、抽成、余额变动、小数位和管理员权力。

## @quiz
1. 萨姆的钱包显示 2,500 HBR。这个数字实际存在哪里？
   - [ ] 萨姆的钱包应用里，每笔交易后由它更新
   - [x] HBR 合约的存储里，一个由萨姆的地址算出来的插槽中
   - [ ] 萨姆的私钥里
   - [ ] 萨姆最近收到的那笔交易的 `Transfer` 日志里
   > 余额是代币 `balanceOf` 映射中的一项，对 HBR 来说位于 \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\)。钱包通过调用 `balanceOf` 读它。日志记录的是历史，不是余额存放的地方。
2. USDC 有 6 位小数。一次调用移动了 1,500,000 个最小单位。这是多少 USDC？
   - [x] 1.5 USDC
   - [ ] 1,500,000 USDC
   - [ ] 0.0000000000015 USDC
   - [ ] 15 USDC
   > \(a = u / 10^{d} = 1{,}500{,}000 / 10^{6} = 1.5\)。如果应用错把小数位当成 18，就会显示 0.0000000000015 USDC——这正是经典的小数位失误。
3. 萨姆给商店授权 1,250 HBR。商店拉走 1,000 HBR，接着又要 300 HBR。第二次请求会怎样？
   - [ ] 成功，因为萨姆的余额还超过 300 HBR
   - [ ] 成功，并把额度设为 −50 HBR
   - [x] 以 `ERC20InsufficientAllowance` 回滚，额度还剩 250 HBR
   - [ ] 转走 250 HBR，也就是额度允许的上限
   > 授权额度是独立于余额的另一道上限。第一次拉取后 \(A = 250\) HBR；300 超过了它，整笔调用回滚，什么都不变。代币的 `transferFrom` 从不“部分成交”。
4. 哪一种调用，能在没有萨姆签名、也没有任何授权额度的情况下，让萨姆的记录里出现一条“萨姆转出”的 `Transfer` 日志？
   - [ ] 马洛里发出的 `transfer(Mallory, 0)`
   - [ ] 马洛里发出的 `approve(Sam, 0)`
   - [ ] 马洛里调用 `balanceOf(Sam)`
   - [x] 马洛里发出的 `transferFrom(Sam, lookalike, 0)`
   > 按标准规则，额度 0 足以覆盖数量 0 的请求，所以零金额的 `transferFrom` 会成功，并记下一条从萨姆出发的转账。地址投毒正是用这一招，把相似地址种进受害者的交易记录里。
5. 一个借贷金库按 `transferFrom` 的 `value` 参数给每笔存款记账。哪种代币会弄坏它的账？
   - [x] 每笔转账都扣下 5% 作为手续费的代币
   - [ ] 用 6 位而不是 18 位小数的代币
   - [ ] 持有人习惯无限授权的代币
   - [ ] 每次 `approve` 都发出 `Approval` 事件的代币
   > 抽成 5% 时，金库实际收到 \(0.95\,v\)，却记了 \(v\)，于是每笔存款都留下 \(0.05\,v\) 的窟窿。小数位和授权方式不改变到账数量。安全的代码会在转账前后各量一次自己的余额。
6. 为什么很多协议调用 OpenZeppelin 的 `SafeERC20.safeTransfer`，而不是直接调用 `token.transfer`？
   - [ ] 它让每笔转账都更省 Gas
   - [x] 有些代币（例如以太坊上的 USDT）不返回 `bool`；`SafeERC20` 接受这种情况，同时在明确返回 `false` 时照样回滚
   - [ ] 它会在 6 位和 18 位小数之间换算数量
   - [ ] 它能阻止转账抽成代币收取手续费
   > 通过 `IERC20` 接口直接调用时，调用方期待 32 字节的返回数据，代币什么都不返回就会回滚。`SafeERC20` 两种行为都能处理；它对手续费和小数位无能为力。

## @further
- [EIP-20：代币标准](https://eips.ethereum.org/EIPS/eip-20) —— 最初的六个函数、两个事件，以及用文字写成的规则。
- [ERC-6093：常用代币的自定义错误](https://eips.ethereum.org/EIPS/eip-6093) —— OpenZeppelin v5 和 HBR 使用的错误名（`ERC20InsufficientBalance` 等）。
- [OpenZeppelin Contracts 5.x：ERC-20](https://docs.openzeppelin.com/contracts/5.x/erc20) —— 雷米所依赖的经过审计的实现，含关于 decimals 和扩展的说明。
- [ethereum.org：ERC-20 代币标准](https://ethereum.org/developers/docs/standards/tokens/erc-20/) —— 一篇简短导览，附接口和调用示例。
- [区块链地址投毒（USENIX Security 2025）](https://arxiv.org/abs/2501.16681) —— 零金额转账和相似地址是怎样被大规模利用的，附实测损失。

## @next
HBR 目前还只是一份计划：一个名字、一个符号、纸面上的 \(10^{26}\) 个最小单位。[[build-erc20]] 会把它写出来——每一行，从空文件一直写到一个经得起模糊测试的合约。
