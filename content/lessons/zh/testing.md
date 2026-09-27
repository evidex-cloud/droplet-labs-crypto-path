---
id: testing
prereqs: dev-toolchain, solidity-advanced
demo: testing
---

# 测试合约：单元测试、模糊测试与不变量

## @hook
“能编译，我点 buy 的时候也成功了”——这不算证据。测试才算；而最有力的测试，是由机器来挑输入的那种。这一课给 HarborPass 写单元测试，然后让模糊测试器在几毫秒内找出一个代币漏洞——八个手写测试都从它身边径直走了过去。

## @bridge
[[dev-toolchain]] 搭好了 Foundry，`forge test` 跑通了四个测试，却没解释它们。[[solidity-advanced]] 给了我们要测的 HarborPass v2。这一课打开那个测试文件，再往前走：用随机输入的模糊测试、用随机调用序列的不变量测试，以及更远处的工具。这一课落在第 ① 个观念：状态——**不变量**（invariant）是一句关于状态的话，每一次状态转换都必须让它保持成立；也落在第 ④ 个观念：激励——攻击者会在你的代码里搜寻你从没试过的输入，所以你最好先搜一遍。

## @intuition
一个测试就是三步：**布置**一个场景，对合约**动手**，**断言**之后必须成立的事。“给定一份全新的 HarborPass，当萨姆向 `buy()` 转 0.01 ETH，那么萨姆持有一张通行证，合约里有 0.01 ETH。”Foundry 让你用 Solidity 写这些测试，所以测试调用合约的方式和链上完全一样。

测试的种类，取决于场景由谁来挑。

- **单元测试**（unit test）检查*你*挑的例子：萨姆买到了、马洛里被拒绝了、30 天后停售了。快、准，但对你没想到的一切视而不见。
- **模糊测试**（fuzz test）在*机器*挑的输入上检查一条性质：“只要金额不是价格，`buy()` 就回滚”，拿几百个金额去试。
- **不变量测试**（invariant test）在随机的*调用序列*之后检查一条规则：“合约里的 ETH 永远等于买家付的钱减去 owner 取走的钱”，不管之前发生过什么。

<figure>
<svg viewBox="0 0 660 270" role="img" aria-label="测试金字塔：底部是大量单元测试，往上是模糊测试、不变量测试、分叉测试，顶端是少量形式化证明">
<polygon points="330,14 630,250 30,250" class="fx-box2"/>
<line x1="276" y1="56" x2="384" y2="56" class="fx-line-muted"/>
<line x1="222" y1="98" x2="438" y2="98" class="fx-line-muted"/>
<line x1="168" y1="140" x2="492" y2="140" class="fx-line-muted"/>
<line x1="114" y1="182" x2="546" y2="182" class="fx-line-muted"/>
<text x="330" y="46" text-anchor="middle" class="fx-t-sm">形式化</text>
<text x="330" y="84" text-anchor="middle" class="fx-t-b">分叉测试</text>
<text x="330" y="126" text-anchor="middle" class="fx-t-b">不变量测试</text>
<text x="330" y="168" text-anchor="middle" class="fx-t-b">模糊测试</text>
<text x="330" y="222" text-anchor="middle" class="fx-t-b">单元测试</text>
<text x="330" y="240" text-anchor="middle" class="fx-t-sm">test_Buy · test_RevertWhen_SaleClosed · …</text>
<text x="20" y="30" class="fx-t-sm">数量少、慢，</text><text x="20" y="46" class="fx-t-sm">证明得更多</text>
<text x="560" y="214" class="fx-t-sm">数量多、快，</text><text x="560" y="230" class="fx-t-sm">检查例子</text>
</svg>
<figcaption>图 1 · 测试金字塔。底座是大量快速的单元测试；越往上，每个测试覆盖的行为越多，但写起来、跑起来也越费事。顶端的形式化工具试图对每一个输入证明一条性质，而不只是试过的那些。</figcaption>
</figure>

为什么机器更会挑输入？因为漏洞藏在人不去看的地方：边界上（零、最大值、恰好等于余额），不寻常的组合里（给自己转账），长长的序列中（取款之后的第十次调用）。模糊测试器是一个不知疲倦、略带疯狂的测试员，这些它全都试；一旦找到失败，它还会**缩减**（shrink）：删掉调用、把数字调小，直到失败的例子小到不能再小——你拿到的是清清楚楚的一行，而不是一堆乱草。

> [!REMI] 雷米的测试漏掉的漏洞
> 在动手写 HBR（[[build-erc20]]）之前，雷米先草拟了转账逻辑，写了八个单元测试：雷米转给萨姆，萨姆转给马洛里，超过余额的转账被拒绝。全部通过。接着雷米加了一条不变量——“所有余额加起来等于总供应量”——然后运行模糊测试器。它立刻失败，并把失败缩减成一次调用：萨姆**给萨姆**转 **1 wei**，总供应量就多出了 1 wei。八个测试里，没有一个的发送方等于接收方。

> [!THINK] 某条性质只在金额恰好等于萨姆的余额 1,000 HBR（\(10^{21}\) wei）时才失败。模糊测试器在 0 到这个余额之间均匀地抽 256 个金额。它能找到这个漏洞吗？
> 先猜，再点开答案。
> ---
> 几乎肯定找不到：每次命中的概率是 \(1/(10^{21}+1)\)，256 次都算上也只有约 \(2.6 \times 10^{-19}\)。真实的模糊测试器却能找到，因为它们不是均匀抽样：它们偏爱边界值和合约里出现过的数字，而 forge-std 的 `bound()` 会把极端输入映射到区间的两端。在第 ④ 块的演示里把两种策略都试一下。

这一课拆成六块：

- ① 用 forge-std 写单元测试
- ② 模糊测试：让机器挑输入
- ③ 不变量测试：handler 与幽灵变量
- ④ 一个只有模糊测试才能找到的漏洞
- ⑤ 模糊测试之外：分叉、覆盖率、Gas、符号执行与变异测试
- ⑥ 设计笔记：给 Harbor 的测试计划

## @mechanics

### ① 用 forge-std 写单元测试

Foundry 的测试是一份合约，按惯例名字以 `Test` 结尾，继承自 **forge-std**（`forge init` 时装好的标准库）里的 `Test`。`setUp()` 在每个测试之前运行，每个名字以 `test` 开头的函数都是一个测试。在测试里，`vm` 对象上的**作弊码**（cheatcode）可以改写测试链的规则：`vm.prank(sam)` 让*下一次*调用由萨姆发出，`vm.deal(sam, 1 ether)` 设定萨姆的余额，`vm.warp(t)` 拨动区块时间，`vm.expectRevert(…)` 规定下一次调用必须以这个错误回滚，`vm.expectEmit` 规定它必须发出某个事件。`makeAddr("sam")` 把一个标签变成一个确定的地址。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract HarborPassTest is Test {
    HarborPass pass;
    address remi = makeAddr("remi");
    address sam = makeAddr("sam");

    function setUp() public {
        vm.prank(remi);
        pass = new HarborPass();          // remi becomes the owner
        vm.deal(sam, 1 ether);
    }

    function test_Buy() public {
        vm.expectEmit(true, false, false, true);
        emit HarborPass.PassBought(sam, 1);
        vm.prank(sam);
        pass.buy{value: 0.01 ether}();
        assertTrue(pass.hasPass(sam));
        assertEq(address(pass).balance, 0.01 ether);
    }

    function test_RevertWhen_SaleClosed() public {
        vm.warp(block.timestamp + 30 days);
        vm.expectRevert(HarborPass.SaleClosed.selector);
        vm.prank(sam);
        pass.buy{value: 0.01 ether}();
    }

    function test_RevertWhen_NotOwner() public {
        vm.expectRevert(abi.encodeWithSelector(
            Ownable.OwnableUnauthorizedAccount.selector, sam));
        vm.prank(sam);
        pass.withdraw();
    }
}
```

按“布置—动手—断言”的节奏读 `test_Buy`：`setUp` 布置了一份归雷米所有的全新合约，并给了萨姆 1 ETH；测试先声明它期待的事件（第一个 `true` 检查被索引的买家，最后一个 `true` 检查 data），然后以萨姆的身份动手，最后断言新状态的两个事实。回滚测试用的是 [[solidity-advanced]] 里的自定义错误：`SaleClosed.selector` 是 4 字节的错误编号；对带参数的错误，测试把完整的预期回滚数据编码出来，这样*因为错误的原因*回滚也会让测试失败。从 Foundry 1.0 起，旧的 `testFail…` 命名方式被移除了；预期的失败一律用 `vm.expectRevert` 来写。

`forge test` 运行全部测试；`-vvvv` 会为失败的测试打印完整的调用轨迹，`--match-test test_Buy` 只运行一个。

### ② 模糊测试：让机器挑输入

给测试函数加上参数，Foundry 就把它变成**模糊测试**：它会多次调用这个函数（默认 256 次，由 `foundry.toml` 里 `[fuzz]` 下的 `runs` 设定），每次都用生成的参数。

```solidity
// fragment: inside HarborPassTest — any wrong amount must revert
function testFuzz_RejectsWrongPrice(uint256 amount) public {
    amount = bound(amount, 0, 1 ether);     // Sam only has 1 ETH
    vm.assume(amount != 0.01 ether);        // the one right answer
    vm.expectRevert(abi.encodeWithSelector(
        HarborPass.WrongPrice.selector, amount, 0.01 ether));
    vm.prank(sam);
    pass.buy{value: amount}();
}
```

`bound(x, min, max)` 把任意 `uint256` 折进一个区间；`vm.assume(条件)` 丢弃不合要求的输入（丢得太多测试会失败，所以优先用 `bound`）。模糊测试器并不均匀地抽取输入。它把随机值，和一本从你的合约里收集来的**字典**（字节码里的常量、存储里出现过的值、地址），以及 0、1、类型最大值这样的**边界值**混在一起用。`bound` 正是为此设计的：本来就在区间里的输入原样通过，而极端输入 0–3 和 \(2^{256}-4\) … \(2^{256}-1\) 会落在区间的头几个和末几个值上，于是极端输入就测到了你的边界。某次运行失败时，Foundry 会**缩减**输入，并把反例保存下来，下次运行时先重放它。

输入策略到底有多重要？一个漏洞藏在 \(N\) 个可能输入中的 \(m\) 个值里，\(t\) 次独立的均匀尝试找到它的概率是：

$$
\Pr[\text{hit}] = 1 - \left(1 - \frac{m}{N}\right)^{t} \approx \frac{t\,m}{N} \quad \text{when } t\,m \ll N
$$

其中 \(m/N\) 是一个随机输入落进漏洞区域的概率，\(t\) 是运行次数。

> [!EXAMPLE] 为什么边界值胜过随机
> 一个只在金额等于余额时才触发的漏洞，\(m = 1\)。在整个 `uint256` 上，\(N = 2^{256} \approx 1.16 \times 10^{77}\)：256 次运行给出 \(\Pr \approx 2.2 \times 10^{-75}\)。限制在萨姆的 1,000 HBR 以内，\(N = 10^{21} + 1\)：仍然只有 \(2.6 \times 10^{-19}\)。限制在一个只有 1,001 个值的玩具区间：\(1 - (1000/1001)^{256} \approx 22.6\%\)。在真实的区间上，均匀抽样会失败；而用边界值，几十次运行之内就能找到这个漏洞，演示里可以看到。

### ③ 不变量测试：handler 与幽灵变量

模糊测试用随机参数探索一次调用。**不变量测试**探索随机的调用*序列*：Foundry 以随机的顺序、随机的参数调用目标合约上的函数，每次调用之后都检查所有名字以 `invariant` 开头的函数。它会对许多条序列重复这个过程（运行次数和每次运行的调用数都可以在 `[invariant]` 下配置）。

直接拿随机参数调用 HarborPass，大部分调用都浪费在回滚上：随机的发送方没有 ETH，随机的金额几乎从不等于价格。标准做法是写一个 **handler**：一份小合约，只暴露有意义的动作，把它们的输入限制在合理范围内，并维护**幽灵变量**（ghost variable）——只在测试里存在的计数器，记录 handler 做过什么，让不变量有东西可以比对。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract PassHandler is Test {
    HarborPass public pass;
    address[3] public actors;
    uint256 public ghostPaid;       // ETH the handler paid in
    uint256 public ghostWithdrawn;  // ETH the owner took out

    constructor(HarborPass p, address[3] memory a) {
        pass = p;
        actors = a;
    }

    function buy(uint256 who) external {
        address a = actors[bound(who, 0, 2)];
        if (pass.hasPass(a)) return;        // only valid calls
        vm.deal(a, 0.01 ether);
        vm.prank(a);
        pass.buy{value: 0.01 ether}();
        ghostPaid += 0.01 ether;
    }

    function withdraw() external {
        uint256 amount = address(pass).balance;
        vm.prank(pass.owner());
        pass.withdraw();
        ghostWithdrawn += amount;
    }
}
```

```solidity
// fragment: the invariant test that drives PassHandler
contract HarborPassInvariants is Test {
    HarborPass pass;
    PassHandler handler;

    function setUp() public {
        vm.prank(makeAddr("remi"));
        pass = new HarborPass();
        handler = new PassHandler(pass, [makeAddr("sam"),
            makeAddr("mallory"), makeAddr("remi")]);
        targetContract(address(handler));   // fuzz only the handler
    }

    function invariant_EthMatchesSales() public view {
        assertEq(address(pass).balance,
            handler.ghostPaid() - handler.ghostWithdrawn());
    }
}
```

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="不变量测试：模糊测试器以随机顺序调用 handler，handler 对合约发起合法调用并更新幽灵变量，每次调用之后检查不变量">
<defs><marker id="testing-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="60" width="130" height="70" rx="10" class="fx-box2"/><text x="75" y="88" text-anchor="middle" class="fx-t-b">模糊测试器</text><text x="75" y="108" text-anchor="middle" class="fx-t-sm">随机顺序，</text><text x="75" y="122" text-anchor="middle" class="fx-t-sm">随机参数</text>
<line x1="140" y1="95" x2="186" y2="95" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="190" y="40" width="190" height="110" rx="10" class="fx-hl"/><text x="285" y="64" text-anchor="middle" class="fx-t-b">handler</text><text x="202" y="86" class="fx-t-sm">限制输入（3 个角色）</text><text x="202" y="104" class="fx-t-sm">跳过无效动作</text><text x="202" y="122" class="fx-t-sm">ghostPaid, ghostWithdrawn</text><text x="202" y="140" class="fx-t-sm">vm.prank / vm.deal</text>
<line x1="380" y1="95" x2="426" y2="95" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="430" y="60" width="120" height="70" rx="10" class="fx-ok"/><text x="490" y="92" text-anchor="middle" class="fx-t-b">HarborPass</text><text x="490" y="112" text-anchor="middle" class="fx-t-sm">真实的合约</text>
<line x1="490" y1="130" x2="490" y2="170" class="fx-line" marker-end="url(#testing-ah)"/>
<rect x="330" y="174" width="340" height="46" rx="10" class="fx-gold"/><text x="500" y="194" text-anchor="middle" class="fx-t-b">每次调用之后：invariant_…()</text><text x="500" y="212" text-anchor="middle" class="fx-t-sm">balance == ghostPaid − ghostWithdrawn ?</text>
<text x="100" y="196" text-anchor="middle" class="fx-t-sm">失败会被缩减成</text><text x="100" y="212" text-anchor="middle" class="fx-t-sm">最短的调用序列</text>
</svg>
<figcaption>图 2 · 带 handler 的不变量测试。模糊测试器只看得见 handler；handler 把随机数变成合法的动作，并记下自己做了什么；每一次调用之后，不变量都拿合约的真实状态和这份记录对比。</figcaption>
</figure>

对代币来说，最重要的不变量是**供应量守恒**：

$$
\sum_{a} \text{bal}(a) = S
$$

其中求和遍历所有持有过代币的地址 \(a\)，\(\text{bal}(a)\) 是它的余额，\(S\) 是 `totalSupply`。铸造让两边一起变大，销毁让两边一起变小；转账只是把价值从求和的一项挪到另一项，总数不变。handler 用一份幽灵名单记下持有者，才能算出这个和。一步步看 handler 发起的随机调用，以及每次调用之后的两条不变量：

::demo[testing-invariant]

### ④ 一个只有模糊测试才能找到的漏洞

下面是故事里 HBR 转账的草稿。仔细读：它看起来是对的。

```solidity
// fragment: a first sketch of HBR's transfer, with a bug
function transfer(address to, uint256 amount) external returns (bool) {
    uint256 fromBal = balanceOf[msg.sender];
    uint256 toBal = balanceOf[to];
    if (fromBal < amount) revert InsufficientBalance();
    balanceOf[msg.sender] = fromBal - amount;
    balanceOf[to] = toBal + amount;   // stale if to == msg.sender
    emit Transfer(msg.sender, to, amount);
    return true;
}
```

这个函数先读两个余额，再写两个余额。发送方和接收方不同时，这没问题。两者是**同一个**地址时，第二次写入用的是过期的副本：余额为 \(b\) 的萨姆给萨姆转 \(v\)，最后余额是 \(b + v\) 而不是 \(b\)。每一次自转账都凭空造出 \(v\) 个代币，供应量不变量恰好被打破 \(v\)：\(\sum_a \text{bal}(a) = S + v\)。雷米的单元测试总是用两个不同的人，因为在人的脑子里，转账“本来就是”这样。模糊测试器没有这种成见。有三个角色时，随机的发送方有三分之一的机会等于随机的接收方；缩减之后，整个反例就是 `transfer(萨姆 → 萨姆, 1 wei)`。亲手运行一次模糊测试器：

::demo[testing]

演示里藏着两条教训。第一，角色的选取很重要：如果模糊测试器从全部 \(2^{160}\) 个地址里抽发送方和接收方，两者永远不会相同，同一个漏洞能扛过几十万次调用。handler 之所以只用一小组固定的角色，正是这个原因。第二，输入策略很重要：在“性质”页上，一个差一错误（写成 `require(balance > amount)` 而不是 `>=`）只在金额等于余额时才失败，均匀抽样永远找不到，偏爱边界值的抽样几十次就能找到。

> [!WARN] 全绿的测试是一种声明，不是证明
> 测试只检查它断言了的东西，只在它试过的输入上检查。没有断言的测试永远通过；`vm.assume` 扔掉大部分输入的模糊测试几乎什么都没查；handler 从不调用 `withdraw()` 的不变量测试就从没测过它。像审视合约一样审视你的测试，确认每一个测试都*能够*失败——比如故意把代码改坏，看测试会不会变红。

### ⑤ 模糊测试之外：分叉、覆盖率、Gas、符号执行与变异测试

**分叉测试**（fork test）在一条真实链的状态副本上运行你的测试，状态按需从某个 RPC 端点拉取：`forge test --fork-url $BASE_RPC_URL`，或者在测试里写 `vm.createSelectFork("base")`（需要在 `foundry.toml` 的 `[rpc_endpoints]` 下加一条 `base`）。与真实合约打交道的代码就这样测试，比如用 Base 上真实的 USDC 付款、在真实的池子里兑换，而不需要部署任何东西。

**覆盖率**（`forge coverage`）报告你的测试执行了哪些行、哪些分支。它能找出没测过的代码，却不能证明测过的代码是对的：一行代码可以被执行，却没有任何断言检查它的效果。

**Gas 快照**（`forge snapshot`）把每个测试的 Gas 写进 `.gas-snapshot` 文件，`forge test --gas-report` 打印每个函数的 Gas。把快照提交进仓库，以后每次修改在代码评审时都会显示它对 Gas 的影响；[[gas-optimization]] 靠的正是这个。

**符号执行**（symbolic execution）比抽样更进一步：像 Halmos 这样的工具把输入当作未知数，请求解器回答“有没有*任何*输入能让断言失败”。对小函数，它能对全部 \(2^{256}\) 个值证明一条性质；遇到循环和大量状态，它会算不完。**变异测试**（mutation testing）检查的是测试本身：工具对你的合约做一些小改动（把 `>` 换成 `>=`、删掉一行），再跑一遍测试；没有被任何测试抓住的“变异体”，就标出了测试的漏洞。用专门的证明器做形式化验证，以及“已验证”到底意味着什么，属于 [[audits]]。

### ⑥ 设计笔记：给 Harbor 的测试计划

有用的测试计划列的是性质，而不是函数：

| 性质 | 测试类型 |
|---|---|
| 付恰好价格的买家得到恰好一张通行证和一个事件 | 单元 |
| 任何其他金额都以 `WrongPrice(amount, price)` 回滚 | 模糊 |
| 30 天后或卖满 1,000 张后，`buy()` 以 `SaleClosed` 回滚 | 单元 |
| 只有 owner 能 `setPrice` 和 `withdraw` | 单元 + 对调用者做模糊 |
| 任意调用序列之后，合约 ETH = 付入 − 取出 | 不变量 |
| 对 HBR：\(\sum_a \text{bal}(a) = S\)，且任何余额都不超过 \(S\) | 不变量 |
| HBR 能和 Base 上的真实合约（池子、USDC）协作 | 分叉 |

> [!FACT] 截至 2026 年 9 月的测试工具
> - **Foundry** 1.x（v1.8.3，2026 年 9 月 15 日）运行用 Solidity 写的单元、模糊和不变量测试；1.0 版（2025 年 2 月）移除了 `testFail*` 写法，改用 `vm.expectRevert`。
> - **Hardhat 3**（3.0.0，2025 年 8 月）在 JavaScript 测试之外，也能运行用 Solidity 写的测试。
> - Glamsterdam 的 Gas 重新定价（2026 年 10 月 6 日上 Sepolia）会改变存储和访问的成本；以太坊基金会请团队在新规则下重跑测试，尤其是那些断言了确切 Gas 数字的测试。

供应量不变量会是雷米为真正的 HBR 写下的第一个测试（[[build-erc20]]），handler 模式还会在 [[audits]] 里再次出现。不过先来回答 Gas 快照一直在提的问题：`buy()` 为什么这么贵，又能做些什么？

## @analogy
想象一家店的收银抽屉。单元测试是店长在自己挑的三笔交易之后清点抽屉：一杯咖啡、一块蛋糕、一次退款。模糊测试是雇来一群古怪的顾客，他们付的钱五花八门：零、恰好等于抽屉里的数、二十位数的数字。不变量测试是每个收银员都学过的规矩：任何时候，抽屉里的现金都等于开店时的备用金加上销售额减去退款——无论每位顾客做了什么，每接待一位就核对一次。handler 是店门，只放可能真会买东西的顾客进来；幽灵变量是收银小票卷，记下每一笔交易以供比对。

自转账漏洞就是一位“付钱给自己”的顾客：递过去 10 美元，又从同一叠钱里拿回 10 美元的找零。一个走神的收银员按旧的数记下“收入 +10”，又按旧的数记下“支出 +10”，账上就多出了 10 美元根本不存在的钱。没有哪位店长会特意测试这种情形；而抽屉那条规矩第一次遇到它就会抓住，缩减还会告诉你：只需要一位这样的顾客。

这个比喻在哪里失效：真实的人群受时间和金钱限制，模糊测试器几秒钟就能接待几十万位顾客，而且从不厌倦。真实的抽屉由会累的人来核对；不变量由代码核对，每次都核。真实的商店很少遇到事先读过收银规则的顾客，而每一份部署出去的合约都会遇到：攻击者会拿同样的工具对付你的代码——所以你要先用。

## @misconceptions
- **“覆盖率 100% 就说明合约被完整测试了。”** —— 覆盖率说明每一行都*运行*过，不说明有任何东西检查了它的结果。一行写错值的代码，只要运行过就算被覆盖。
- **“模糊测试器试随机数，总有一天能找到任何漏洞。”** —— 均匀抽样几乎永远碰不上一个需要在 \(10^{21}\) 或 \(2^{256}\) 个值里恰好命中一个的漏洞。模糊测试器之所以管用，靠的是边界值、字典、`bound`，以及让罕见组合变得常见的 handler。
- **“单元测试全部通过，不变量就一定成立。”** —— 单元测试只检查你写的例子。自转账漏洞能通过每一个用两个不同地址的测试，却在第一次自转账时就打破供应量守恒。
- **“不变量测试应该直接用随机输入调用合约。”** —— 这样的调用大多会回滚，什么也没测到。带有限定输入、少量角色和幽灵变量的 handler，才能把随机数变成有意义的序列。
- **“测试证明了代码是正确的。”** —— 测试和模糊测试能证明漏洞存在，不能证明漏洞不存在。符号执行和形式化验证能证明某些具体性质，也仅限于那些性质。

## @takeaways
- 测试就是布置状态、动手、断言；forge-std 的作弊码（`vm.prank`、`vm.deal`、`vm.warp`、`vm.expectRevert`、`vm.expectEmit`）控制由谁调用、带什么、在什么时候。
- 模糊测试在生成的输入上检查性质；优先用 `bound` 而不是 `vm.assume`，并依靠边界值和字典，因为均匀抽样会漏掉“恰好某个值”的漏洞（\(\Pr \approx tm/N\)）。
- 不变量测试在随机调用序列之后检查规则；handler 限定输入，并维护幽灵变量用于比对。
- 对代币来说，核心不变量是 \(\sum_a \text{bal}(a) = S\)；它能抓住单元测试漏掉的自转账增发，缩减会把失败化成一次调用。
- 分叉测试、覆盖率、Gas 快照、符号执行和变异测试各自回答不同的问题；单靠其中任何一个都不能证明合约安全。

## @quiz
1. 在 Foundry 测试里，`vm.prank(sam)` 做什么？
   - [ ] 在测试剩下的部分里给萨姆 1 ETH
   - [x] 让下一次对合约的调用由萨姆发出，于是 `msg.sender` 是萨姆的地址
   - [ ] 让测试里之后的每一次调用都由萨姆发出
   - [ ] 检查下一次调用是否对萨姆回滚
   > `vm.prank` 只改变恰好一次调用的 `msg.sender`。覆盖多次调用用 `vm.startPrank`，设定余额用 `vm.deal`，检查回滚用 `vm.expectRevert`。
2. 雷米的八个单元测试为什么漏掉了自转账漏洞？
   - [ ] 单元测试不能调用 `transfer`
   - [ ] 这个漏洞只在主网上出现
   - [x] 没有一个测试让发送方和接收方是同一个地址；用一小组角色的模糊测试器会不停地尝试这种组合
   - [ ] 这个漏洞需要超过 \(2^{128}\) 的金额
   > 代码只在 `to == msg.sender` 时出错。人很少写这种测试；有三个角色时，随机的一对有三分之一的机会相同，供应量不变量立刻失败。
3. 一串 14 次的随机调用之后，不变量 \(\sum_a \text{bal}(a) = S\) 失败了。缩减会给你什么？
   - [ ] 倒过来的那 14 次调用
   - [ ] 这些调用执行过的每一行代码的列表
   - [ ] 一份证明该漏洞能在主网被利用的证据
   - [x] 仍然能打破不变量的最短序列和最小数值，这里就是一次 1 wei 的自转账
   > 缩减会在失败仍然出现的前提下删掉调用、调小参数，让你调试的是一个清清楚楚的例子，而不是一堆随机的乱草。
4. 某条性质只在金额等于 \(10^{21}\) wei 的余额时失败。模糊测试器在 0 到这个余额之间均匀抽 256 个金额。结果会怎样？
   - [x] 几乎肯定漏掉这个漏洞（概率约 \(2.6 \times 10^{-19}\)）；要找到它，需要边界值或字典
   - [ ] 大约一半的运行能找到这个漏洞
   - [ ] 一定能找到，因为 256 次运行覆盖了整个区间
   - [ ] 数字太大，测试无法编译
   > \(\Pr \approx t\,m/N = 256/(10^{21}+1)\)。这就是为什么 Foundry 会混入边界值和字典值，也是为什么 `bound` 会把极端输入映射到区间两端。
5. 分叉测试是用来做什么的？
   - [ ] 让你合约的两个版本互相对照测试
   - [ ] 把测试分到两台机器上跑
   - [x] 在真实链状态的副本上运行测试，比如和 Base 上真实的 USDC 合约交互
   - [ ] 检查链分叉成两条时会发生什么
   > 用 `--fork-url` 或 `vm.createSelectFork`，测试链会按需拉取真实状态，你的合约就能和它将来真正要用的合约一起测试，而不需要部署任何东西。

## @further
- [Foundry 文档：测试](https://getfoundry.sh/) —— 作弊码、模糊与不变量配置、分叉测试和 Gas 报告。
- [forge-std](https://github.com/foundry-rs/forge-std) —— `Test` 基础合约、`bound`、`makeAddr` 以及作弊码接口。
- [Halmos](https://github.com/a16z/halmos) —— 面向 Foundry 风格测试的符号测试工具。
- [Echidna](https://github.com/crytic/echidna) —— Trail of Bits 出品的 Solidity 性质模糊测试器。
- [Building Secure Contracts](https://secure-contracts.com/) —— Trail of Bits 关于不变量、模糊测试和测试策略的指南。

## @next
在 HarborPass v2 上实测，萨姆的第一次 `buy()` 要花 91,756 Gas，其中四分之三是存储。这是做生意避不开的代价，还是同样的规则可以只花一小部分？[[gas-optimization]] 会测出每一单位 Gas 都花在了哪里。
