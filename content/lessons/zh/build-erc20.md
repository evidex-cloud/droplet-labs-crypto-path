---
id: build-erc20
prereqs: erc20, testing, gas-optimization
demo: build-erc20
---

# 动手：从零写一个 ERC-20

## @hook
一个空文件，大约八十行之后，变成了 100,000,000 HBR。雷米亲手写出 `HarborToken`，测试到模糊测试再也找不出毛病，然后把大半代码换成 OpenZeppelin 的十行版本——而且能说清楚这十行做了什么、防住了哪些 bug、要花多少 Gas。

## @bridge
[[erc20]] 给出了接口和代币必须守住的规则；[[testing]] 讲了 Foundry 的单元测试、模糊测试和不变量；[[gas-optimization]] 讲了 Gas 花在哪里。现在雷米来写合约本身。这一课落在第 ① 个观念：状态——整个代币就是三个变量和改变它们的规则；同时落在第 ③ 个观念：所有权——每个函数一开头都要问：谁在调用，这个调用者能动什么。接下来，[[token-features]] 会加上 permit 和权限角色，[[deploy-token]] 会把成果部署上链。

## @intuition
代币合约听起来很大，其实不然。HBR 只需要**三块状态**——每个地址的余额、每对（持有人，被授权方）的授权额度、一个总量——外加**两个事件**来广播变化，**四个错误**来解释拒绝原因，以及**五个函数**来读取或修改状态。其余的东西（名称、符号、小数位）都是烤进代码里的常量。

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="HarborToken 的每个函数读写哪个存储插槽、发出哪个事件">
<text x="20" y="30" class="fx-t-b">函数</text>
<text x="250" y="24" text-anchor="middle" class="fx-t-b">插槽 0</text><text x="250" y="38" text-anchor="middle" class="fx-t-sm">balanceOf</text>
<text x="360" y="24" text-anchor="middle" class="fx-t-b">插槽 1</text><text x="360" y="38" text-anchor="middle" class="fx-t-sm">allowance</text>
<text x="470" y="24" text-anchor="middle" class="fx-t-b">插槽 2</text><text x="470" y="38" text-anchor="middle" class="fx-t-sm">totalSupply</text>
<text x="600" y="30" text-anchor="middle" class="fx-t-b">事件</text>
<text x="20" y="72" class="fx-mono">constructor</text>
<rect x="200" y="54" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="72" text-anchor="middle" class="fx-t">写（holder）</text>
<text x="360" y="72" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="420" y="54" width="100" height="28" rx="4" class="fx-area-hl"/><text x="470" y="72" text-anchor="middle" class="fx-t">写</text>
<text x="600" y="72" text-anchor="middle" class="fx-t-sm">来自 0x0 的 Transfer</text>
<text x="20" y="108" class="fx-mono">transfer</text>
<rect x="200" y="90" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="108" text-anchor="middle" class="fx-t">读+写 ×2</text>
<text x="360" y="108" text-anchor="middle" class="fx-t-sm">—</text><text x="470" y="108" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="108" text-anchor="middle" class="fx-t-sm">Transfer</text>
<text x="20" y="144" class="fx-mono">approve</text>
<text x="250" y="144" text-anchor="middle" class="fx-t-sm">—</text>
<rect x="310" y="126" width="100" height="28" rx="4" class="fx-area-hl"/><text x="360" y="144" text-anchor="middle" class="fx-t">写</text>
<text x="470" y="144" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="144" text-anchor="middle" class="fx-t-sm">Approval</text>
<text x="20" y="180" class="fx-mono">transferFrom</text>
<rect x="200" y="162" width="100" height="28" rx="4" class="fx-area-hl"/><text x="250" y="180" text-anchor="middle" class="fx-t">读+写 ×2</text>
<rect x="310" y="162" width="100" height="28" rx="4" class="fx-area-hl"/><text x="360" y="180" text-anchor="middle" class="fx-t">读+写</text>
<text x="470" y="180" text-anchor="middle" class="fx-t-sm">—</text>
<text x="600" y="180" text-anchor="middle" class="fx-t-sm">Transfer</text>
<text x="20" y="216" class="fx-mono">3 个读取函数</text>
<rect x="200" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="250" y="216" text-anchor="middle" class="fx-t">读</text>
<rect x="310" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="360" y="216" text-anchor="middle" class="fx-t">读</text>
<rect x="420" y="198" width="100" height="28" rx="4" class="fx-box2"/><text x="470" y="216" text-anchor="middle" class="fx-t">读</text>
<text x="600" y="216" text-anchor="middle" class="fx-t-sm">—</text>
<text x="20" y="252" class="fx-t-sm">name、symbol、decimals 是字节码里的常量：不占插槽，读取不碰存储</text>
</svg>
<figcaption>图 1 · HarborToken 的代码地图。蓝色格子会写存储，灰色格子只读。只有一个函数碰过插槽 2（constructor），所以部署之后总量永远不会变——还没读一行代码，这张表就已经告诉你“总量固定”。</figcaption>
</figure>

每个会改状态的函数都按同样的三拍、同样的顺序进行：

1. **检查。** 谁在调用（`msg.sender`）？收款方是真实地址吗？余额够吗、额度够吗？不够就停下，用一个说明原因的自定义错误回滚。
2. **更新。** 从一行减掉，给另一行加上（或者写下一个授权额度）。
3. **广播。** 发出 `Transfer` 或 `Approval`，让钱包和索引器知道发生了什么。

雷米的计划分三步。第一，从空文件写起，让合约里没有任何“魔法”。第二，用 Foundry 测试——每种行为一个单元测试，一个针对随机数量的模糊测试，一个检验“所有行加起来等于总量”的不变量。第三，拿它和 OpenZeppelin 的 `ERC20` 比较，决定上线哪一个。

> [!REMI] HBR 诞生了（在笔记本电脑上）
> 雷米在本地的 `anvil` 链上用 `constructor(Remi)` 部署写好的合约。constructor 只运行一次：它写两个存储插槽——插槽 2（`totalSupply`）和雷米的余额插槽 `0xc6626a79…bf809428`——都写成 \(10^{26}\)，并发出 `Transfer(0x0 → Remi, 100,000,000 HBR)`。执行这段初始化代码花 47,068 Gas；存下 1,313 字节的运行时代码再花 \(1{,}313 \times 200 = 262{,}600\)。整笔部署交易：392,840 Gas。

> [!THINK] constructor 计算的是 `100_000_000 * 10 ** 18`。这会让 `uint256` 溢出吗？
> 先猜，再点开答案。
> ---
> 差得远。\(\log_2 10^{26} \approx 86.4\)，HBR 的全部总量只需要 256 位里的 87 位。总量还能再乘以 \(2^{169}\)（约 \(10^{51}\)），`uint256` 才会装不下。就算真的溢出，Solidity 0.8 的检查算术也会让部署以 `Panic(0x11)` 回滚，而不是悄悄绕回去（[[solidity-basics]]）。

这一课拆成六块：

- ① 状态、事件、错误和 constructor
- ② `transfer`：检查、更新、广播
- ③ `approve` 和 `transferFrom`
- ④ 用 OpenZeppelin 写的十行版本
- ⑤ 用 Foundry 测试
- ⑥ 设计笔记：雷米留下什么、舍弃什么

## @mechanics

### ① 状态、事件、错误和 constructor

文件 `src/HarborToken.sol` 以本课程每个合约都有的两行开头：`// SPDX-License-Identifier: MIT` 和 `pragma solidity ^0.8.28;`。合约本体分三段给出；三段拼在一起，可以用 solc 0.8.37 编译通过。

```solidity
// fragment 1 of 3 — src/HarborToken.sol, after SPDX + pragma
/// @title HarborToken (HBR), written from scratch
/// @notice A complete ERC-20 with a fixed supply of 100,000,000 HBR.
contract HarborToken {
    string public constant name = "Harbor";
    string public constant symbol = "HBR";
    uint8 public constant decimals = 18;

    mapping(address => uint256) public balanceOf;        // slot 0
    mapping(address => mapping(address => uint256))
        public allowance;                                // slot 1
    uint256 public totalSupply;                          // slot 2

    event Transfer(address indexed from, address indexed to,
        uint256 value);
    event Approval(address indexed owner, address indexed spender,
        uint256 value);

    // ERC-6093 errors: the same selectors OpenZeppelin uses
    error ERC20InsufficientBalance(address sender, uint256 balance,
        uint256 needed);
    error ERC20InsufficientAllowance(address spender,
        uint256 allowance, uint256 needed);
    error ERC20InvalidReceiver(address receiver);
    error ERC20InvalidSpender(address spender);

    constructor(address holder) {
        if (holder == address(0)) revert ERC20InvalidReceiver(holder);
        uint256 supply = 100_000_000 * 10 ** decimals;   // 10^26
        totalSupply = supply;
        balanceOf[holder] = supply;
        emit Transfer(address(0), holder, supply);
    }
```

从上往下读。三个 `constant` 会被复制进字节码里每个用到它们的地方，所以不占存储，读一次只花几 Gas，而不是读冷存储插槽的 2,100。把两个映射标成 `public`，编译器就会自动生成 `balanceOf(address)` 和 `allowance(address,address)` 两个读取函数，选择器正好是 ERC-20 规定的那两个，不用手写就满足了接口。存储顺序是刻意安排的：`balanceOf` 在插槽 0，`allowance` 在插槽 1，`totalSupply` 在插槽 2——和 OpenZeppelin 的顺序一样，所以无论哪个版本，工具和 [[storage-layout]] 这样的课程都能在同一个插槽 `0x144221af…5fcb061e` 找到萨姆的余额。

错误名刻意沿用 ERC-6093。自定义错误的选择器是其签名的 Keccak-256，所以 `ERC20InsufficientBalance(address,uint256,uint256)` 在这里和在所有 OpenZeppelin 代币里都是 `0xe450d38c`；认识这个标准的钱包和区块浏览器，能用文字解释 HBR 的回滚原因。

constructor 一次性铸造全部总量：

$$
S = 10^{8} \times 10^{18} = 10^{26}
$$

其中 \(10^{8}\) 是 100,000,000 个完整的 HBR，\(10^{18}\) 把 HBR 换算成最小单位（18 位小数，[[erc20]]），\(S\) 就是 `totalSupply` 存的数：32 字节的字 `0x…52b7d2dcc80cd2e4000000`。接着把同一个数写进 holder 那一行，并发出一条来自零地址的 `Transfer`——区块浏览器正是靠它认出“铸造”。在课程 EVM 里运行这份合约，看这几次写入——以及之后每一次写入——是怎样发生的：

::demo[build-erc20-storage]

### ② `transfer`：检查、更新、广播

```solidity
// fragment 2 of 3 — moving tokens
    /// @notice Move `value` base units from the caller to `to`.
    function transfer(address to, uint256 value)
        external returns (bool)
    {
        _move(msg.sender, to, value);
        return true;
    }

    function _move(address from, address to, uint256 value) internal {
        if (to == address(0)) revert ERC20InvalidReceiver(to);
        uint256 bal = balanceOf[from];
        if (bal < value)
            revert ERC20InsufficientBalance(from, bal, value);
        unchecked {
            balanceOf[from] = bal - value;   // safe: bal >= value
            balanceOf[to] += value;          // safe: sum <= supply
        }
        emit Transfer(from, to, value);
    }
```

`transfer` 把 `msg.sender` 当作 `from` 那一行传下去——这就是 ERC-20 访问控制的全部：你只能从自己那一行花钱。内部函数 `_move` 与 `transferFrom` 共用，检查只写在一个地方。

`unchecked` 块是雷米唯一关掉 Solidity 0.8 溢出检查的地方，每一行都附带了证明。减法不会下溢，因为上一行已经在 `bal < value` 时回滚了。加法不会上溢，因为收款方余额加上 `value`，最多等于所有余额之和，也就是 \(S = 10^{26}\)，离 \(2^{256}\) 远得很。省掉这两个检查，每笔转账少花 213 Gas（执行 Gas 29,754 而不是 29,967，是在课程 EVM 里把两个版本都跑一遍量出来的），代码也小 110 字节。**只有在能把证明写进注释的地方，`unchecked` 才是安全的。**

转给自己可以（先减再加回来）。转 0 也可以，而且会发事件，这是 EIP-20 的要求。转给零地址会回滚，因为转到那里的币会丢失，而 `totalSupply` 还在把它们算进去。

> [!EXAMPLE] 雷米第一次转给萨姆要花多少
> 雷米转给萨姆 2,500 HBR。calldata 共 68 字节：31 个非零、37 个零，所以在 21,000 的基础之上再加 \(31 \times 16 + 37 \times 4 = 644\) Gas。执行部分在课程 EVM 里逐步量出来是 29,754 Gas。钱花在这些地方：
> $$
> \begin{aligned}
> g &= 21{,}000 + 644 + \underbrace{2 \times 2{,}100}_{\text{冷读取}} + \underbrace{2{,}900}_{\text{雷米那一行}} \\
> &\quad + \underbrace{20{,}000}_{\text{萨姆的新行}} + \underbrace{1{,}756}_{\text{LOG3}} + \underbrace{126}_{\text{哈希}} + \underbrace{772}_{\text{其余}} = 51{,}398
> \end{aligned}
> $$
> 其中“冷读取”是每个余额插槽的第一次 `SLOAD`；2,900 是改写一个非零插槽；20,000 是填满一个空插槽；LOG3 是 \(375 + 3 \times 375 + 8 \times 32\)（[[events-logs]]）；“其余”是栈、内存和跳转。第二笔同样 2,500 HBR 的转账，萨姆的插槽已经非零：\(51{,}398 - 20{,}000 + 2{,}900 = 34{,}298\) Gas。**玩家收到的第一个代币，投递成本最高。**

### ③ `approve` 和 `transferFrom`

```solidity
// fragment 3 of 3 — allowances
    /// @notice Let `spender` move up to `value` of your HBR.
    function approve(address spender, uint256 value)
        external returns (bool)
    {
        if (spender == address(0)) revert ERC20InvalidSpender(spender);
        allowance[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    /// @notice Move `value` from `from` to `to`, using your allowance.
    function transferFrom(address from, address to, uint256 value)
        external returns (bool)
    {
        uint256 allowed = allowance[from][msg.sender];
        if (allowed != type(uint256).max) {          // max = unlimited
            if (allowed < value) revert ERC20InsufficientAllowance(
                msg.sender, allowed, value);
            unchecked { allowance[from][msg.sender] = allowed - value; }
        }
        _move(from, to, value);
        return true;
    }
}
```

注意两个键的顺序：`allowance[owner][spender]`。在 `approve` 里，owner 是调用者；在 `transferFrom` 里，*被授权方*是调用者，owner 是参数 `from`。把两者写反，合约照样能编译、看上去也说得通——却把每一笔授权都给错了人。下面演示里的变异体之一就是它。

授权额度的更新是简单的算术，外加一个特例：

$$
A' = A - v \quad \text{除非 } A = 2^{256} - 1
$$

其中 \(A\) 是调用前的 `allowance[from][msg.sender]`，\(v\) 是转走的数量，\(A'\) 是调用后的额度。最大值代表“无限”，永远不写回，每次拉取都省一次存储写入（OpenZeppelin 也这么做）。

> [!EXAMPLE] 萨姆、商店和三次调用
> 雷米转给萨姆 2,500 HBR。萨姆调用 `approve(shop, 1,250 HBR)`：填满一个空插槽，总计 46,181 Gas。萨姆买季票时，商店调用 `transferFrom(Sam, shop, 1,000 HBR)`：\(A' = 1{,}250 - 1{,}000 = 250\) HBR，花 57,257 Gas（商店的余额插槽是新的，所以又付了一次 20,000）。第二次拉 300 HBR 会以 `ERC20InsufficientAllowance(shop, 250e18, 300e18)` 回滚，只用了 2,913 执行 Gas。

### ④ 用 OpenZeppelin 写的十行版本

上面写的一切，OpenZeppelin 的 `ERC20` 里都有——写过一次、审计过、被成千上万个代币使用。HBR 第一版的正式代码就是下面这个完整文件，可以编译：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title HarborToken (HBR) on OpenZeppelin's audited ERC20
/// @notice Fixed supply: 100,000,000 HBR minted once, to `holder`.
contract HarborToken is ERC20 {
    constructor(address holder) ERC20("Harbor", "HBR") {
        _mint(holder, 100_000_000 * 10 ** decimals());
    }
}
```

`ERC20` 不是运行时去调用的库：继承会在编译时把它的代码复制进 `HarborToken`，所以部署后的合约不依赖链上任何别的东西。在 Foundry 项目里，执行 `forge install OpenZeppelin/openzeppelin-contracts@v5.6.1` 并加一行重映射之后，这个 import 会解析到 `lib/openzeppelin-contracts/contracts/…`（[[dev-toolchain]]）。

两个版本的对比，全部是在课程 EVM 里对编译后的字节码（solc 0.8.37，优化器 200 轮）实测的：

| | 从零写 | OpenZeppelin v5 |
|---|---|---|
| 运行时代码 | 1,313 字节 | 1,764 字节 |
| 部署 Gas | 392,840 | 546,958 |
| 第一次转给新持有人 | 51,398 | 51,625 |
| `approve` | 46,181 | 46,378 |
| `name` / `symbol` | 代码里的常量 | 插槽 3 和 4 里的字符串 |
| 额外检查 | 收款方、被授权方 | 还查发送方和授权方不为零 |
| 扩展钩子 | 无 | 铸造、销毁、转账共用一个内部 `_update` |

OpenZeppelin 版本每笔转账大约多花 227 Gas，部署多花约 154,000（任何部署 Gas 数字的最后几十 Gas 都取决于字节码末尾的元数据哈希，它随文件名和注释而变），主要花在存名称和符号、以及额外的零地址检查上。换来的是 [[token-features]] 里每个扩展都要接入的 `_update` 钩子、多年的审计，以及一种共同语言：审计师看到 `is ERC20`，就确切知道基础部分做了什么，只需要读你加的那些。**亲手写一遍去理解它；上线时用审计过的那一版。**

HBR 的总量之所以固定，是因为 constructor 之外没有任何 `_mint`。雷米否决的另一种写法长这样：

```solidity
// fragment: the mintable variant Remi does not ship
contract MintableHBR is ERC20, Ownable {
    constructor() ERC20("Harbor", "HBR") Ownable(msg.sender) {}

    function mint(address to, uint256 v) external onlyOwner {
        _mint(to, v);   // no cap: the supply is whatever the owner says
    }
}
```

有了这个 `mint`，“100,000,000 HBR”就只是一句承诺，背后撑着的只有 owner 密钥的持有人。[[supply-emissions]] 的整张 HBR 时间表，都建立在总量固定这一点上；[[token-features]] 会展示怎样加一个仍受硬上限约束的铸币角色。

### ⑤ 用 Foundry 测试

测试文件放在 `test/HarborToken.t.sol`（`setUp`、`vm.prank` 和 `vm.expectRevert` 的用法见 [[testing]]）：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Test} from "forge-std/Test.sol";
import {HarborToken} from "../src/HarborToken.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Errors} from
    "@openzeppelin/contracts/interfaces/draft-IERC6093.sol";

contract HarborTokenTest is Test {
    HarborToken hbr;
    address remi = makeAddr("remi");
    address sam = makeAddr("sam");
    address shop = makeAddr("shop");
    uint256 constant SUPPLY = 100_000_000e18;

    function setUp() public { hbr = new HarborToken(remi); }

    function test_InitialSupply() public view {
        assertEq(hbr.totalSupply(), SUPPLY);
        assertEq(hbr.balanceOf(remi), SUPPLY);
    }

    function test_Transfer() public {
        vm.expectEmit(true, true, false, true);
        emit IERC20.Transfer(remi, sam, 2_500e18);
        vm.prank(remi);
        hbr.transfer(sam, 2_500e18);
        assertEq(hbr.balanceOf(sam), 2_500e18);
        assertEq(hbr.balanceOf(remi), SUPPLY - 2_500e18);
    }

    function test_RevertWhen_BalanceTooLow() public {
        vm.prank(sam);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InsufficientBalance.selector, sam, 0, 1));
        hbr.transfer(remi, 1);
    }
    // … the tests below go here, then the closing brace
}
```

```solidity
// fragment: allowances, the zero address and a fuzz test
    function test_ApproveAndTransferFrom() public {
        vm.prank(remi);
        hbr.transfer(sam, 2_500e18);
        vm.prank(sam);
        hbr.approve(shop, 1_250e18);
        vm.prank(shop);
        hbr.transferFrom(sam, shop, 1_000e18);
        assertEq(hbr.allowance(sam, shop), 250e18);
        assertEq(hbr.balanceOf(shop), 1_000e18);
    }

    function test_RevertWhen_AllowanceTooLow() public {
        vm.prank(sam);
        hbr.approve(shop, 1_250e18);
        vm.prank(shop);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InsufficientAllowance.selector,
            shop, 1_250e18, 1_251e18));
        hbr.transferFrom(sam, shop, 1_251e18);
    }

    function test_RevertWhen_ToZeroAddress() public {
        vm.prank(remi);
        vm.expectRevert(abi.encodeWithSelector(
            IERC20Errors.ERC20InvalidReceiver.selector, address(0)));
        hbr.transfer(address(0), 1);
    }

    function testFuzz_Transfer(uint256 amount) public {
        amount = bound(amount, 0, SUPPLY);
        vm.prank(remi);
        hbr.transfer(sam, amount);
        assertEq(hbr.balanceOf(sam), amount);
        assertEq(hbr.balanceOf(remi) + hbr.balanceOf(sam), SUPPLY);
    }
```

测试通过 OpenZeppelin 的接口（`IERC20`、`IERC20Errors`）来引用事件和错误，而不是写 `HarborToken.Transfer`：对于只是继承了这些事件的 OpenZeppelin 版本，Solidity 不允许用 `HarborToken.` 去访问它们。选择器和 topic 完全相同，所以同一个测试文件既能测亲手写的版本，也能测雷米最终上线的版本。

单元测试一次钉住一种行为；模糊测试把“2,500 HBR”换成 256 个随机数量，`bound` 把每个随机 `uint256` 折叠进区间 \([0, S]\)，同时把最极端的输入映射到区间的两端。最后一层是不变量：在*任意*一串调用之后都必须成立的性质。Foundry 随机调用一个 *handler* 合约上的函数，每调用一次就检查一次这条性质：

```solidity
// fragment: test/HarborInvariants.t.sol — the supply invariant
contract Handler is Test {
    HarborToken public hbr;
    address[3] public actors;

    constructor() {
        actors = [address(this), makeAddr("sam"), makeAddr("shop")];
        hbr = new HarborToken(address(this));
    }

    /// Random but valid transfers between the three actors
    function transfer(uint256 i, uint256 j, uint256 amt) external {
        address from = actors[i % 3];
        amt = bound(amt, 0, hbr.balanceOf(from));
        vm.prank(from);
        hbr.transfer(actors[j % 3], amt);
    }

    function sumOfBalances() external view returns (uint256 s) {
        for (uint256 k; k < 3; k++) s += hbr.balanceOf(actors[k]);
    }
}

contract HarborInvariants is Test {
    Handler handler;

    function setUp() public {
        handler = new Handler();
        targetContract(address(handler));
    }

    function invariant_BalancesSumToSupply() public view {
        assertEq(handler.sumOfBalances(), handler.hbr().totalSupply());
    }
}
```

它检查的，正是 [[erc20]] 里的守恒律，只不过限定在 handler 的三个参与者上（在这个测试里，别人不可能持有 HBR）：

$$
\sum_{a \in \{\text{holder},\, \text{Sam},\, \text{shop}\}} \mathrm{bal}(a) = S = 10^{26}
$$

其中每次调用之后用 `balanceOf` 读 \(\mathrm{bal}(a)\)，用 `totalSupply` 读 \(S\)。在项目目录里运行：

```bash
forge build
forge test
forge test --match-test testFuzz -vvv
forge test --gas-report
```

Foundry 默认把每个模糊测试跑 256 次，每个不变量跑 256 轮、每轮 500 次调用。全绿时，每个测试打印一行 `[PASS]`，最后是 `Suite result: ok`。不过全绿不等于正确：测试只检查你想到要问的东西。评判一套测试最诚实的办法，是故意把代码改坏，看哪些测试能发现。本课下面的演示正是这么做的：真实合约的五个“单行变异体”：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="哪一类测试能抓住哪一个单行 bug">
<text x="20" y="28" class="fx-t-b">单行 bug（变异体）</text>
<text x="335" y="28" text-anchor="middle" class="fx-t-b">单元测试</text>
<text x="465" y="28" text-anchor="middle" class="fx-t-b">模糊测试</text>
<text x="595" y="28" text-anchor="middle" class="fx-t-b">不变量</text>
<text x="20" y="64" class="fx-t">忘了扣款</text>
<rect x="275" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="64" text-anchor="middle" class="fx-t-ok">抓到</text>
<rect x="405" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="465" y="64" text-anchor="middle" class="fx-t-ok">抓到</text>
<rect x="535" y="46" width="120" height="28" rx="4" class="fx-area-ok"/><text x="595" y="64" text-anchor="middle" class="fx-t-ok">抓到</text>
<text x="20" y="102" class="fx-t">额度从不减少</text>
<rect x="275" y="84" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="102" text-anchor="middle" class="fx-t-ok">抓到</text>
<rect x="405" y="84" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="102" text-anchor="middle" class="fx-t-bad">放过</text>
<rect x="535" y="84" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="102" text-anchor="middle" class="fx-t-bad">放过</text>
<text x="20" y="140" class="fx-t">差一错误：bal &lt;= value</text>
<rect x="275" y="122" width="120" height="28" rx="4" class="fx-area-bad"/><text x="335" y="140" text-anchor="middle" class="fx-t-bad">放过</text>
<rect x="405" y="122" width="120" height="28" rx="4" class="fx-area-ok"/><text x="465" y="140" text-anchor="middle" class="fx-t-ok">在 S 处抓到</text>
<rect x="535" y="122" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="140" text-anchor="middle" class="fx-t-bad">放过</text>
<text x="20" y="178" class="fx-t">没查零地址</text>
<rect x="275" y="160" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="178" text-anchor="middle" class="fx-t-ok">抓到</text>
<rect x="405" y="160" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="178" text-anchor="middle" class="fx-t-bad">放过</text>
<rect x="535" y="160" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="178" text-anchor="middle" class="fx-t-bad">放过</text>
<text x="20" y="216" class="fx-t">approve 的键写反</text>
<rect x="275" y="198" width="120" height="28" rx="4" class="fx-area-ok"/><text x="335" y="216" text-anchor="middle" class="fx-t-ok">抓到</text>
<rect x="405" y="198" width="120" height="28" rx="4" class="fx-area-bad"/><text x="465" y="216" text-anchor="middle" class="fx-t-bad">放过</text>
<rect x="535" y="198" width="120" height="28" rx="4" class="fx-area-bad"/><text x="595" y="216" text-anchor="middle" class="fx-t-bad">放过</text>
<text x="20" y="244" class="fx-t-sm">结果来自：把每个变异体编译后的字节码，放进课程 EVM 跑本课的测试</text>
</svg>
<figcaption>图 2 · 没有哪一层能抓住一切。差一错误能骗过所有单元测试，只有当模糊测试尝试转出全部余额（数量 \(= S\)）时才失败；在不变量测试里，它只让部分调用回滚，而 Foundry 默认忽略回滚。只有“忘了扣款”——凭空造币——三层都会触发。</figcaption>
</figure>

> [!WARN] 回滚不算失败——除非你这么规定
> 在差一错误的变异体里，演示的 512 次不变量调用中有 142 次回滚（每一次想转出全部余额的尝试），不变量却照样通过：回滚的调用什么都不改变，而 Foundry 的 `fail_on_revert` 默认是关的。一个像这里这样只生成*合法*调用的 handler，可以把它打开：这样一来，任何回滚都意味着代币拒绝了本该允许的操作。

### ⑥ 设计笔记：雷米留下什么、舍弃什么

雷米上线 OpenZeppelin 版本，同时把从零写的文件留在代码库里当文档。几个决定和理由：

- **总量固定，没有 owner。** 没有 `mint`，没有 `Ownable`，没有代理合约。部署之后，谁——包括雷米——都改不了规则和总量（[[deploy-upgrade]] 对 HBR 的代码也做了同样的决定）。
- **标准错误名。** 使用 ERC-6093 的名字，每个钱包都能解码 HBR 的失败原因。
- **不抽成、不加钩子、不自动变动余额。** 每个流动性池、借贷市场和钱包都默认朴素行为；别的花样都会弄坏它们（[[erc20]]）。
- **18 位小数。** 和 ETH 及大多数代币一样，价格计算没有意外。
- **会故意失败的测试。** 变异体、模糊测试和总量不变量都放进持续集成，而不是只跑一次。

缺的东西也是刻意的：没有免 Gas 授权用的 permit，没有给未来 DAO 读取的投票检查点，也没办法销毁代币。这些都是真正的功能，也带着真正的风险，在部署任何东西之前，它们有自己的一课。最终合约在 Base 和以太坊上的真实部署成本，在 [[deploy-token]] 里揭晓。

## @analogy
先用 OpenZeppelin 之前亲手写一遍 HBR，就像去好店里买新鲜意面之前，先用面粉和鸡蛋自己做一次。自己做的那一锅会教你面团到底是什么：三样原料（状态变量），一套永远按同样顺序进行的手法（检查、更新、广播），还有几种经典失败——太湿、太薄、面皮撕破（那些变异体）。做过之后，店里的意面就不再神秘。你看得懂它的配料表，看得出它多加了一个蛋黄和一撮盐（额外的零地址检查、存储起来的名称），也能判断这些值不值那个价钱（每笔转账 227 Gas）。

测试就是试吃。单元测试一次尝一盘：这道菜对不对？模糊测试端出 256 份随机分量，发现机器只在最大的那一份上卡住。不变量在每一单之后把整个厨房称一遍，检查进去的面粉等于出来的意面。

这个比喻在两处失效。一顿失败的意面晚餐第二天就忘了；部署出去的代币却没法回锅重做——代码是永久的，一个 bug 会把真金白银扣作人质。而这里“店里的意面”是免费的、审计过的、被成千上万间厨房使用：在软件世界里，“买来的”那一版通常*更安全*，而不是一种将就。

## @misconceptions
- **“OpenZeppelin 的 ERC20 是我的代币在运行时去调用的合约。”** —— 继承在编译时就把代码复制进你的合约。部署后的 HBR 自成一体，不调用任何别的合约。
- **“`unchecked` 会让代码不安全。”** —— 它去掉的是编译器本来会加的检查。只要前面的检查或某条不变量证明了边界，它就是安全的，比如在 `bal < value` 已经回滚之后做 `bal - value`。
- **“`forge test` 全绿，代币就是对的。”** —— 测试只检查你问到的东西。差一错误的变异体能通过全部六个单元测试，只有模糊测试的边界值才暴露了它。
- **“可以再调用一次 constructor 来多铸一些。”** —— constructor 的代码只存在于初始化代码里，部署时运行一次，根本不在运行时代码中。
- **“总量固定需要一个特殊关键字。”** —— 它只是“部署之后，没有任何代码路径会写 `totalSupply`”——在代码地图上一眼就能看出来。

## @takeaways
- 一个 ERC-20 就是三个状态变量（余额、授权额度、总量）、两个事件、几个错误，以及五个按“检查 → 更新 → 广播”进行的函数。
- constructor 一次性铸造 \(S = 10^{26}\)；此后没有任何地方写 `totalSupply`，总量就是固定的。
- 第一次转给新持有人花 51,398 Gas，重复一次花 34,298：填满空插槽的 20,000 占了大头。
- OpenZeppelin 版本多花一点 Gas，却带来审计、`_update` 钩子和共同语言；亲手写一次去理解，上线用审计过的那一版。
- 单元测试、模糊测试和不变量抓的是不同的 bug；故意把代码改坏，才知道你的测试到底查了什么。

## @quiz
1. 为什么 `balanceOf[from] = bal - value;` 放在 `unchecked` 里是安全的？
   - [ ] 因为 Solidity 从不检查对映射的减法
   - [ ] 因为 `value` 总是小于 `2^255`
   - [x] 因为前一行已经在 `bal < value` 时回滚了
   - [ ] 因为 `unchecked` 会让失败的减法回滚而不是绕回
   > 证明就是上面那道检查：过了它，`bal >= value` 一定成立，减法不可能下溢。`unchecked` 本身会让算术悄悄绕回——只有在存在这样的证明时才安全。
2. constructor 以 `holder = Remi` 运行。它写了哪些存储插槽？
   - [x] 插槽 2，以及 \(\text{keccak256}(\text{pad}(\text{Remi}) \,\|\, \text{pad}(0))\)
   - [ ] 插槽 0 和插槽 2
   - [ ] 插槽 0、1、2，再加名称、符号、小数位各一个插槽
   - [ ] 只有插槽 2；余额是从事件里算出来的
   > `totalSupply` 在插槽 2；映射自己的插槽 0 保持为空，每个键各有一个哈希出来的插槽。在从零写的版本里，名称、符号和小数位是字节码里的常量，不占存储。
3. 某个变异体在 `transferFrom` 里忘了减少授权额度。本课的哪个测试会失败？
   - [ ] 总量不变量
   - [ ] 针对 `transfer` 的模糊测试
   - [ ] `test_RevertWhen_AllowanceTooLow`
   - [x] `test_ApproveAndTransferFrom`，它断言额度还剩 250 HBR
   > 余额依然守恒，所以不变量和模糊测试都能通过。只有在拉取之后检查额度的测试，才会发现额度仍是 1,250 HBR。
4. 某个变异体写成了 `if (bal <= value) revert …`。模糊测试会报告什么？
   - [x] 当约束后的数量正好等于雷米的全部余额 \(S\) 时失败
   - [ ] 第一个随机数量就失败
   - [ ] 什么都不报：模糊测试只能找出溢出
   - [ ] 只有数量为 0 时才失败
   > 雷米持有 \(S\)，所以任何小于 \(S\) 的数量都照常成功。`bound` 会把极端的随机输入映射到 \([0, S]\) 的两端，而在数量 \(= S\) 时，变异体错误地回滚了。用 2,500 HBR 的单元测试永远碰不到这个边界。
5. 雷米第一次转给萨姆 2,500 HBR 花了 51,398 Gas；第二次一模一样的转账只花 34,298。为什么？
   - [ ] 第二次转账跳过了签名检查
   - [ ] Base 对重复的 calldata 打折
   - [x] 第一次要填满萨姆的空余额插槽（20,000 Gas）；第二次只是改写一个非零插槽（2,900）
   - [ ] LOG3 事件对每个收款方只收一次费
   > 存储定价（EIP-2200/2929）规定：把零插槽变成非零要 20,000，改一个非零插槽要 2,900：\(51{,}398 - 20{,}000 + 2{,}900 = 34{,}298\)。
6. 关于 OpenZeppelin 版本与从零写的版本，哪句话是对的？
   - [ ] 它部署更便宜，因为代码在链上共享
   - [x] 它把名称和符号存在插槽 3 和 4，部署多花约 154,000 Gas，换来审计过的代码和 `_update` 钩子
   - [ ] 它的错误选择器不同，钱包因此解码不了 HBR 的回滚
   - [ ] 它加了一个 owner 以后可以调用的 `mint` 函数
   > OpenZeppelin 的代码是复制进 HBR 的，并不共享，所以更大的字节码和存储的字符串让部署更贵（546,958 对 392,840 Gas）。两者都用 ERC-6093 的名字，选择器完全相同；朴素的 `ERC20` 也没有公开的 `mint`。

## @further
- [OpenZeppelin Contracts 5.x：ERC-20](https://docs.openzeppelin.com/contracts/5.x/erc20) —— HBR 上线所用的基础合约，以及如何扩展它。
- [OpenZeppelin ERC20.sol 源码（GitHub）](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/contracts/token/ERC20/ERC20.sol) —— 把真正的 `_update`、`_spendAllowance` 和错误定义，与雷米的版本对照着读。
- [Foundry Book：编写测试](https://getfoundry.sh/) —— `setUp`、作弊码、模糊测试、不变量和 Gas 报告。
- [EIP-20：代币标准](https://eips.ethereum.org/EIPS/eip-20) —— 从零写的版本逐行实现的那些规则。
- [Solidity 文档：检查与不检查的算术](https://docs.soliditylang.org/) —— 编译器什么时候插入溢出检查，什么时候适合用 `unchecked`。

## @next
HBR 能用了，但还很简陋：授权仍然要萨姆发一笔交易、付 ETH 当 Gas；未来的 DAO 没有票数可读；也没人能销毁代币。[[token-features]] 会加上 permit、投票和带上限的铸币角色——并告诉你，别的代币里有哪些“功能”其实是陷阱。
