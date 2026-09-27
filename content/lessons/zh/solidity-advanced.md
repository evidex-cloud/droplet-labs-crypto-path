---
id: solidity-advanced
prereqs: solidity-basics, abi-calldata, storage-layout
demo: solidity-advanced
---

# Solidity 进阶：修饰器、错误、继承与库

## @hook
HarborPass v1 的 owner 永远交不出钥匙，每条错误消息要花 100 个字节，权限检查全靠手抄。专业的合约不是这样写的：它们用审计过的积木搭起来，再用修饰器、自定义错误和继承粘在一起。这一课在 OpenZeppelin 之上用 40 行重建 HarborPass，并让你看清写下 `super` 时到底运行了哪段代码。

## @bridge
在 [[solidity-basics]] 里，雷米写出了 HarborPass v1：类型、函数、`require` 和事件。它的 `withdraw()` 守卫和字符串错误都是手写的，owner 一旦设定就永远不变。这一课补上让合约可复用、更安全的工具：修饰器、自定义错误、继承、接口和库，以及安全调用其他合约的规则。这一课落在第 ① 个观念：状态，同时落在第 ③ 个观念：所有权——代码决定谁能做什么，而这些正是书写这些规则的工具。

## @intuition
用挑剔的眼光再看一遍 HarborPass v1，会发现三个问题。

第一，owner 是刻在石头上的。`owner = msg.sender` 只运行一次，没有任何函数能改它。雷米要是丢了私钥，合约里的 ETH 就永远取不出来；Harbor 要是发展成有联合创始人的公司，合约也没法迁到一个共管的多签钱包（[[opsec]]）。

第二，错误是一句句话。每个 `require(…, "wrong price")` 都把文字存在合约代码里，失败时返回 100 个字节，而且这句话说不出“错的价格”*到底是多少*。

第三，一切都是手工打造。owner 检查今天只有一行，可真实的项目需要转移所有权、分角色、暂停开关、防重入保护。每份合约都重写一遍，就等于把它们的漏洞也重写一遍。

解决办法和各行各业的工程师一样：用认证过的零件来搭。你不会自己打造门锁，而是买一把几千人都试着撬过的锁。**OpenZeppelin Contracts** 就是 Solidity 世界里这种零件的标准目录：`Ownable`、`AccessControl`、`Pausable`、`ReentrancyGuard`、代币标准等等，全都经过审计、被广泛复用。你的合约**继承**（inherit）一个零件，就得到它的状态和函数，就像子类继承父类。

> [!REMI] 雷米为什么需要 v2
> 雷米打算把 Harbor 的管理权限转给工作室的 2-of-3 多签钱包——雷米和两位联合创始人早已共管的那一个（[[custody]]）。用 v1 做不到：owner 在部署时就定死了。用 v2，一次 `transferOwnership(safe)` 调用就能交出钥匙，它发出的事件记录在案，每个玩家都看得到。

三个新概念扛起了大部分分量。

**修饰器**（modifier）是函数门口的守卫。`onlyOwner` 在函数体*之前*运行检查；检查失败，函数体根本不会执行。守卫只写一次，按名字挂到每个需要它的函数上。

**自定义错误**（custom error）是带参数的错误代码。合约不再返回 “wrong price” 这句话，而是返回 `WrongPrice(1000000000000000, 10000000000000000)`：4 个字节标明是哪种错误，再加上解释它的数字。钱包和区块浏览器用 ABI 就能解码。

**继承**让合约建立在别的合约之上。一个合约继承多个父合约、而它们又有共同祖先时，Solidity 会把家谱压平成一条线，叫做**线性化**（linearization）。这条线的顺序决定运行哪个版本的函数、`super` 通向哪里——而且它不一定和家谱给你的直觉一致。

> [!THINK] 合约 C 只继承了 A。在 C 里写 `super.who()`，调用的是 A 的版本，对吧？
> 先猜，再点开答案。
> ---
> 只有 C 单独使用时才是这样。如果合约 D 同时继承 B 和 C，D 的线性化顺序是 D、C、B、A，那么在 D 里，C 代码中的 `super` 调用的是 **B**——一个 C 根本没有继承的合约。下面编译过的例子返回 `"D>C>B>A"`。`super` 的意思是“当前正在运行的对象的线性化顺序里的下一个合约”，而不是“我的父合约”。

这一课拆成六块：

- ① 修饰器与自定义错误
- ② 继承与 C3 线性化
- ③ 逐行读 HarborPass v2
- ④ 安全地调用其他合约
- ⑤ 库、`using for` 与 OpenZeppelin 工具箱
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 修饰器与自定义错误

修饰器的声明方式像函数，函数体里有一条特殊语句 `_;`，意思是“被守护的函数在这里运行”。OpenZeppelin 的 `onlyOwner` 大致就是：

```solidity
// fragment: OpenZeppelin v5 Ownable, simplified
modifier onlyOwner() {
    _checkOwner();   // reverts OwnableUnauthorizedAccount(sender)
    _;               // the function body runs here
}
```

`_;` 之前的代码在函数体之前运行，之后的代码在函数体之后运行。一个函数可以挂多个修饰器，按书写顺序依次运行：`withdraw() external onlyOwner nonReentrant` 先查 owner，再上重入锁。顺序既影响逻辑也影响成本。如果先上锁，陌生人的调用会先写一次锁（一次存储写入，约 5,000 Gas），然后才被 owner 检查拒绝。两种顺序都走一遍看看：

::demo[solidity-advanced-modifiers]

**自定义错误**取代 `require` 里的字符串。声明一次，用 `revert` 抛出（从 Solidity 0.8.26 起也可以写进 `require`）：

```solidity
// fragment: declaring and raising custom errors
error WrongPrice(uint256 sent, uint256 price);
error SaleClosed();

if (msg.value != price) revert WrongPrice(msg.value, price);
require(block.timestamp < saleEnds, SaleClosed());
```

自定义错误的 ABI 编码和一次函数调用完全一样：4 字节选择器——`WrongPrice(uint256,uint256)` 的 \(\text{keccak256}\) 的前四个字节（`0x6871963e`）——后面跟参数。字符串错误则是对 `Error(string)` 的一次“调用”，文字作为变长参数。两者的大小：

$$
\begin{aligned}
|\,\text{Error(string)}\,| &= 4 + 32 + 32 + 32 \left\lceil \tfrac{\ell}{32} \right\rceil \\
|\,\text{custom error}\,| &= 4 + 32k
\end{aligned}
$$

其中 \(\ell\) 是消息的字节数，\(k\) 是静态参数的个数，两个 32 分别是变长字符串的偏移字和长度字，\(\lceil \cdot \rceil\) 表示向上取整到整数个 32 字节的字。

> [!EXAMPLE] 同一次失败，两种编码
> 马洛里只付了 0.001 ETH。v1 返回 `Error("wrong price")`：\(\ell = 11\)，所以是 \(4 + 32 + 32 + 32 \times 1 = 100\) 字节，而且消息里一个数字都没有。v2 返回 `WrongPrice(1000000000000000, 10000000000000000)`：\(k = 2\)，所以是 \(4 + 64 = 68\) 字节，两个数字都带上了。`SaleClosed()` 的 \(k = 0\)：4 字节。字符串还住在合约代码里：把 v1 的五个字符串换成五个自定义错误、逻辑不变，运行时代码从 1,415 字节缩到 1,262 字节（用 solc 0.8.37 实测），部署时少付 \(153 \times 200 = 30{,}600\) Gas 的代码存储费。

::demo[solidity-advanced-errors]

### ② 继承与 C3 线性化

`contract HarborPass is Ownable` 让 HarborPass 成为 `Ownable` 的子合约：它得到 Ownable 的状态变量（`_owner`）、函数（`owner()`、`transferOwnership`、`renounceOwnership`）、修饰器和错误；编译器先排 Ownable 的存储，所以 `_owner` 在插槽 0（[[storage-layout]]）。几个关键字控制这层关系。允许子合约替换的函数，在父合约里要标 `virtual`，替换它的函数要写 `override`；如果两个父合约都定义了它，子合约要把它们列出来，比如 `override(B, C)`。在重写的函数里，`super.f()` 调用下一个实现。`abstract contract`（抽象合约）可以留着没实现的函数，不能单独部署；`interface`（接口）只有函数签名，没有状态也没有代码，用来描述怎样调用一个不归你管的合约。

一个合约有多个父合约时，编译器必须为它们定出唯一的顺序。Solidity 用 **C3 线性化**算法（就是 Python 用来确定方法解析顺序的那个），只有一处不同：父合约要按“最基础”到“最派生”的顺序写，和 Python 正好相反。

$$
L(C) = [\,C\,] + \text{merge}\big(L(P_n), \dots, L(P_1),\ [P_n, \dots, P_1]\big)
$$

其中 \(C\) 是合约，\(P_1, \dots, P_n\) 是写在 `is` 后面、按书写顺序排列的父合约，\(L(\cdot)\) 表示线性化结果（一个列表，最派生的在最前），**merge** 反复取“不出现在任何其他列表尾部”的第一个表头，把它追加到结果里，并从所有列表中移除。找不到这样的表头，编译就以 `Linearization of inheritance graph impossible` 失败。

下面是经典的菱形继承。它能编译，在课程的 EVM 里运行 `D.who()` 返回 `"D>C>B>A"`：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract A {
    function who() public pure virtual returns (string memory) {
        return "A";
    }
}

contract B is A {
    function who()
        public pure virtual override returns (string memory)
    {
        return string.concat("B>", super.who());
    }
}

contract C is A {
    function who()
        public pure virtual override returns (string memory)
    {
        return string.concat("C>", super.who());
    }
}

contract D is B, C {
    function who()
        public pure override(B, C) returns (string memory)
    {
        return string.concat("D>", super.who());
    }
}
```

> [!EXAMPLE] 手算 D 的线性化
> \(L(A) = [A]\)，\(L(B) = [B, A]\)，\(L(C) = [C, A]\)。对 `D is B, C`：\(L(D) = [D] + \text{merge}([C, A], [B, A], [C, B])\)。第 1 步：表头 C 不在任何尾部，取出，剩下 \([A], [B, A], [B]\)。第 2 步：A 在 \([B, A]\) 的尾部，跳过；B 可以取，取出，剩下 \([A], [A]\)。第 3 步：取 A。结果是 \([D, C, B, A]\)。C 单独部署时返回 `"C>A"`；放进 D 里，它经由 B 返回。

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="菱形继承图，以及它的线性化顺序 D、C、B、A；super 沿着这个顺序调用">
<defs><marker id="solidity-advanced-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker><marker id="solidity-advanced-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>
<text x="130" y="20" text-anchor="middle" class="fx-t-b">家谱（is）</text>
<rect x="100" y="34" width="60" height="32" rx="8" class="fx-box"/><text x="130" y="55" text-anchor="middle" class="fx-t-b">A</text>
<rect x="30" y="104" width="60" height="32" rx="8" class="fx-box"/><text x="60" y="125" text-anchor="middle" class="fx-t-b">B</text>
<rect x="170" y="104" width="60" height="32" rx="8" class="fx-box"/><text x="200" y="125" text-anchor="middle" class="fx-t-b">C</text>
<rect x="100" y="174" width="60" height="32" rx="8" class="fx-hl"/><text x="130" y="195" text-anchor="middle" class="fx-t-b">D</text>
<line x1="60" y1="104" x2="112" y2="68" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="200" y1="104" x2="148" y2="68" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="118" y1="174" x2="72" y2="138" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<line x1="142" y1="174" x2="188" y2="138" class="fx-line" marker-end="url(#solidity-advanced-ah)"/>
<text x="130" y="232" text-anchor="middle" class="fx-t-sm">contract D is B, C</text>
<line x1="280" y1="20" x2="280" y2="230" class="fx-line-muted fx-dash"/>
<text x="460" y="20" text-anchor="middle" class="fx-t-b">线性化顺序 L(D)</text>
<rect x="310" y="60" width="60" height="36" rx="8" class="fx-hl"/><text x="340" y="83" text-anchor="middle" class="fx-t-b">D</text>
<rect x="400" y="60" width="60" height="36" rx="8" class="fx-box"/><text x="430" y="83" text-anchor="middle" class="fx-t-b">C</text>
<rect x="490" y="60" width="60" height="36" rx="8" class="fx-box"/><text x="520" y="83" text-anchor="middle" class="fx-t-b">B</text>
<rect x="580" y="60" width="50" height="36" rx="8" class="fx-box"/><text x="605" y="83" text-anchor="middle" class="fx-t-b">A</text>
<path d="M340,96 C360,130 410,130 426,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<path d="M430,96 C450,130 500,130 516,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<path d="M520,96 C540,130 585,130 601,100" fill="none" class="fx-line-hl" marker-end="url(#solidity-advanced-ah2)"/>
<text x="385" y="140" text-anchor="middle" class="fx-t-hl">super</text><text x="475" y="140" text-anchor="middle" class="fx-t-hl">super</text><text x="562" y="140" text-anchor="middle" class="fx-t-hl">super</text>
<text x="460" y="180" text-anchor="middle" class="fx-t">D.who() 返回 "D&gt;C&gt;B&gt;A"</text>
<text x="460" y="204" text-anchor="middle" class="fx-t-sm">C 的 super 是 B，尽管 C 从没继承 B</text>
</svg>
<figcaption>图 1 · 左半边是继承树，右半边是编译器把它压成的那一条线。`super` 沿着线走，不沿着树走——所以同一段 C 的代码，C 单独存在时调用 A，放进 D 里就调用 B。</figcaption>
</figure>

声明父合约、颠倒它们的顺序，一步步看 merge 怎么运行：

::demo[solidity-advanced]

真实项目在 OpenZeppelin 代币上就会碰到这件事。一个同时继承 `ERC20`、`ERC20Permit` 和 `ERC20Votes` 的代币，必须用 `override(ERC20, ERC20Votes)` 重写 `_update` 并调用 `super._update(...)`，而线性化定下了这条链：先 HarborToken，再 ERC20Votes，最后 ERC20——余额在 ERC20 里先改好，ERC20Votes 再挪动投票权。你会在 [[token-features]] 里亲手写出这段代码。

### ③ 逐行读 HarborPass v2

这就是 v2。它保留 v1 的规则，把销售上限定为 1,000 张，允许 owner 改价，所有权交给 OpenZeppelin：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract HarborPass is Ownable {
    uint256 public constant MAX_PASSES = 1000;
    uint256 public immutable saleEnds;     // fixed in the constructor
    uint256 public price = 0.01 ether;
    address[] public holders;
    mapping(address => bool) public hasPass;
    event PassBought(address indexed buyer, uint256 number);
    event PriceChanged(uint256 oldPrice, uint256 newPrice);
    error SaleClosed();
    error WrongPrice(uint256 sent, uint256 price);
    error AlreadyHolder(address buyer);
    error TransferFailed();
    constructor() Ownable(msg.sender) {
        saleEnds = block.timestamp + 30 days;
    }
    /// @notice Buy one pass by sending exactly `price` wei.
    function buy() external payable {
        if (block.timestamp >= saleEnds) revert SaleClosed();
        if (holders.length >= MAX_PASSES) revert SaleClosed();
        if (msg.value != price) revert WrongPrice(msg.value, price);
        if (hasPass[msg.sender]) revert AlreadyHolder(msg.sender);
        hasPass[msg.sender] = true;
        holders.push(msg.sender);
        emit PassBought(msg.sender, holders.length);
    }
    /// @notice The owner sets the price for future buyers.
    function setPrice(uint256 newPrice) external onlyOwner {
        emit PriceChanged(price, newPrice);
        price = newPrice;
    }
    /// @notice The owner withdraws all collected ETH.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        require(ok, TransferFailed());
    }
}
```

**导入语句**用的是具名导入（`{Ownable}`），让文件的命名空间保持干净。路径 `@openzeppelin/contracts/...` 由构建工具解析到已安装的库（[[dev-toolchain]]）。

**`constructor() Ownable(msg.sender)`** 调用父合约的构造函数。在 OpenZeppelin v5 里，Ownable 没有默认 owner：你必须传一个进去，传 `address(0)` 会以 `OwnableInvalidOwner` 回滚。owner 存在 Ownable 私有的 `_owner` 变量里；用 `owner()` 读取，用 `onlyOwner` 守护函数。

**`constant` 和 `immutable`** 根本不放在存储里。`constant` 在编译时就固定，被粘贴到每个用到它的地方；读 `MAX_PASSES` 不花什么钱。`immutable` 在构造函数里设定一次，然后被写进运行时代码本身——所以部署 v2 时，代码在存上链之前要先“打补丁”。读两者都只是一条 `PUSH32`：

$$
g_{\text{immutable}} = 3 \quad \text{vs} \quad g_{\text{SLOAD}} = 2{,}100 \ (\text{cold}) \ \text{ or } \ 100 \ (\text{warm})
$$

其中 cold（冷）指本笔交易里第一次访问这个插槽，warm（热）指之后的访问（EIP-2929）。在课程 EVM 里实测，第一次 `buy()` 的执行 Gas 从 v1 的 72,669 降到 v2 的 70,692——尽管 v2 还多检查了一个条件：读 `saleEnds` 从 2,100 Gas 变成了 3。

**`PriceChanged` 在旧价格被覆盖之前发出**，所以日志里同时有旧值和新值。配置变更值得一个事件：玩家、索引器和监控机器人能在改价的那一刻就知道，而不是到结账时才发现。

> [!WARN] Ownable 的两个陷阱
> `transferOwnership(newOwner)` 立即生效：地址打错一位，合约就归了一个谁也用不了的地址。OpenZeppelin 的 `Ownable2Step` 用两步交接解决它（先提名，新 owner 再接受）。`renounceOwnership()` 则把 owner 永久设成 `address(0)`。在 HarborPass 里，这会把合约里剩下的每一个 wei 永远锁死，因为只有 owner 能 `withdraw()`。很多团队会重写 `renounceOwnership` 让它直接回滚，或者先取款再放弃。

v2 的部署约 413,000 Gas，v1 约 456,000，主要因为构造函数只写两个存储插槽而不是四个（name 删掉了，`saleEnds` 搬进了代码）。[[dev-toolchain]] 会把它部署出去。

### ④ 安全地调用其他合约

**接收 ETH。** 合约可以声明 `receive() external payable`（ETH 随空 calldata 到达时运行）和 `fallback() external payable`（没有函数选择器匹配时运行）。HarborPass v2 故意两者都没有：直接转给它的 ETH 会被退回，付款只能经由 `buy()` 进来。（ETH 仍然可以不经任何函数被“硬塞”进来，比如作为 `SELFDESTRUCT` 的余款，所以永远不要假设 `address(this).balance` 等于 `buy()` 收到的钱；HarborPass 只是把现有的余额全部取走。）

**低级调用。** `withdraw()` 用 `address.call{value: amount}("")` 转 ETH。低级调用在对方失败时不会回滚，而是返回 `(bool success, bytes memory returnData)`——**你必须检查 `success`**。忽略它是经典漏洞：转账失败了，合约却当作成功继续执行。老代码用 `payable(to).transfer(amount)`，只转发 2,300 Gas；以太坊基金会在 2026 年 8 月提醒，Glamsterdam 的 Gas 重新定价可能让依赖这笔补贴的合约失灵，所以现代代码用 `call`，再自己防住重入。

**带类型的调用、接口与 `try/catch`。** 要调用另一份合约的函数，声明它的接口，像调用方法一样调用；编译器负责编码 calldata、解码返回值。被调用方回滚时，回滚会向上冒泡，你的调用也跟着回滚——除非你接住它：

```solidity
// fragment: a Harbor game contract asking HarborPass, safely
interface IHarborPass {
    function hasPass(address who) external view returns (bool);
}
// …inside the game contract:
try pass.hasPass(player) returns (bool ok) {
    allowed = ok;
} catch {
    allowed = false;   // HarborPass reverted or is not a contract
}
```

**检查-生效-交互**（checks-effects-interactions，CEI）。一个函数既改状态、又调用外部地址时，按这个顺序写：先做全部**检查**，再做全部**生效**（更新自己的状态），最后才**交互**（外部调用、转 ETH）。外部地址可能是一份合约，它的 `receive()` 会在你的函数结束前回调你；如果你的状态已经更新好了，重入进来也无机可乘。这是 2016 年 The DAO 事件留下的教训，[[vulnerabilities]] 会把它拆开来讲。

<figure>
<svg viewBox="0 0 660 230" role="img" aria-label="顺序写错的退款会让重入的调用者被付两次；检查-生效-交互的顺序能防住它">
<defs><marker id="solidity-advanced-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="12" width="300" height="206" rx="10" class="fx-area-bad"/>
<text x="164" y="34" text-anchor="middle" class="fx-t-bad">顺序错误</text>
<rect x="30" y="48" width="268" height="32" rx="6" class="fx-box"/><text x="42" y="69" class="fx-t">1. 检查：调用者持有通行证</text>
<rect x="30" y="90" width="268" height="32" rx="6" class="fx-bad"/><text x="42" y="111" class="fx-t">2. 给调用者转 0.01 ETH</text>
<rect x="30" y="132" width="268" height="32" rx="6" class="fx-box"/><text x="42" y="153" class="fx-t">3. 把通行证标记为已退款</text>
<path d="M298,106 C340,106 340,64 302,64" fill="none" class="fx-line-bad" marker-end="url(#solidity-advanced-ah3)"/>
<text x="164" y="190" text-anchor="middle" class="fx-t-sm">调用者的 receive() 在第 2 步重入：</text>
<text x="164" y="206" text-anchor="middle" class="fx-t-sm">第 1 步仍然通过，又被付一次</text>
<rect x="346" y="12" width="300" height="206" rx="10" class="fx-area-ok"/>
<text x="496" y="34" text-anchor="middle" class="fx-t-ok">检查 → 生效 → 交互</text>
<rect x="362" y="48" width="268" height="32" rx="6" class="fx-box"/><text x="374" y="69" class="fx-t">1. 检查：调用者持有通行证</text>
<rect x="362" y="90" width="268" height="32" rx="6" class="fx-ok"/><text x="374" y="111" class="fx-t">2. 把通行证标记为已退款</text>
<rect x="362" y="132" width="268" height="32" rx="6" class="fx-box"/><text x="374" y="153" class="fx-t">3. 给调用者转 0.01 ETH</text>
<text x="496" y="190" text-anchor="middle" class="fx-t-sm">在第 3 步重入会卡在检查上：</text>
<text x="496" y="206" text-anchor="middle" class="fx-t-sm">通行证已经标记过了</text>
</svg>
<figcaption>图 2 · 同一个退款函数的两种顺序。先更新自己的状态、再向外调用，回调就无害了；重入锁在此之上再加一道锁。</figcaption>
</figure>

**重入锁**（reentrancy guard）在 CEI 之外再加一道保险：`nonReentrant` 进门时上锁，锁已上就回滚，出门时解锁。从 OpenZeppelin 5.1 起有了 `ReentrancyGuardTransient`，它把锁放在**瞬时存储**（transient storage，EIP-1153）里：一块每次读写 100 Gas、每笔交易结束就清空的临时区域。从 Solidity 0.8.28 起，你也可以自己声明这样的变量：

```solidity
// fragment: a hand-made lock in transient storage (0.8.28+)
error Reentry();
bool transient locked;
modifier noReentry() {
    if (locked) revert Reentry();
    locked = true;
    _;
    locked = false;
}
```

### ⑤ 库、`using for` 与 OpenZeppelin 工具箱

**库**（library）是一组没有自己状态的函数。它的 `internal` 函数在编译时被复制进你的合约；`external` 函数住在单独部署的库合约里，通过 `DELEGATECALL` 调用。写上 `using L for T;`，库里的函数就变成类型 `T` 的方法：

```solidity
// fragment: a library attached to uint256 with `using for`
library Fees {
    function plusBps(uint256 p, uint256 bps)
        internal pure returns (uint256)
    {
        return p + (p * bps) / 10_000;   // bps = 1/100 of a percent
    }
}
// inside a contract:  using Fees for uint256;
//                     uint256 total = price.plusBps(250); // +2.5%
```

这门课里最常用到的 OpenZeppelin 零件：

| 零件 | 提供什么 | 出现在哪里 |
|---|---|---|
| `Ownable` / `Ownable2Step` | 单一 owner、`onlyOwner`、安全交接 | HarborPass v2 |
| `AccessControl` | 有名字的角色（`bytes32` 编号，比如 `keccak256("MINTER_ROLE")`）和 `onlyRole` | [[token-features]] |
| `Pausable` | `whenNotPaused`，紧急暂停开关 | [[opsec]] |
| `ReentrancyGuard(Transient)` | `nonReentrant` | [[vulnerabilities]] |
| `ERC20`、`ERC721`、`BitMaps`、`MerkleProof` | 标准代币和数据结构 | [[build-erc20]]、[[build-nft]]、[[gas-optimization]] |

**`unchecked`** 也属于这一节：一旦你证明了某个运算不可能溢出——比如刚检查过 `balance >= amount` 之后的 `balance - amount`——把它包进 `unchecked { … }` 就能去掉编译器的检查，省下几十 Gas。OpenZeppelin 的 `ERC20` 正是这么做的。只在旁边写着证明的时候才用它。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 截至 2026 年 9 月的工具箱
> - **OpenZeppelin Contracts 5.x。** 截至 2026 年 9 月 27 日，npm 上的 `latest` 仍指向 **5.6.1**；**5.7.0**（2026 年 7 月 29 日，新增 `Create3`、`RateLimiter` 和 `BlockHeader`）在 GitHub 和 npm 的 `dev` 标签上。本课程以 5.6.1 编译。
> - 5.0 版（2023 年 10 月）让 OpenZeppelin 改用自定义错误，要求 `Ownable` 显式传入初始 owner，删除了 `SafeMath`，并把 Solidity 最低版本定为 0.8.20。5.1（2024 年 10 月）新增 `ReentrancyGuardTransient`；5.4（2025 年 7 月）新增智能账户的积木（[[account-abstraction]]）。
> - **Solidity**：从 0.8.26 起支持 `require(条件, CustomError())`；从 0.8.28 起支持 `transient` 状态变量；从 0.8.35 起有用于命名空间存储的 `erc7201(...)` 内置函数；最新版本 0.8.37。
> - **Glamsterdam**（2026 年 10 月 6 日上 Sepolia；主网目标 2026 年第四季度，尚无具体日期）会重新定价存储和访问的 Gas；以太坊基金会请开发者检查那些写死了 Gas 数额的合约，比如 `transfer` 和 `send` 的 2,300 Gas 补贴。

HarborPass v2 已经写在纸上、过了编译器。下一步是让它走一遍真正的工作流程：构建、测试、部署到本地链和测试网，再验证源码，让所有人都能读。

## @analogy
想象一栋公寓楼。楼规（HarborPass）不会重新发明大门：它装上一把认证过的锁（`Ownable`），几千栋楼都在用；总钥匙可以交给新的物业经理（`transferOwnership`），也可能被随手扔进河里（`renounceOwnership`）。每个要紧的房间门口都站着门卫（修饰器），进门前先查你；两位门卫排成一列时，谁先查很重要，因为后一位可能已经让你在访客簿上签了名。门卫拒绝你时，递给你的是一张写着代码和具体情况的表格（自定义错误），而不是一段手写的长话。

这栋楼还有家族史。它按一栋老楼的图纸建，老楼又按更老的图纸建；当两位祖先对电梯的说明不一致时，市政规则书规定了查阅它们的唯一顺序（线性化）。“去问上一份图纸”（`super`）指的是那条官方顺序里的下一份，未必是你心目中的“父辈”。

这个比喻在哪里失效：真的门卫会见机行事，修饰器只做代码写了的事，一点不多。真的总钥匙丢了还能找锁匠配；放弃了的 owner 永远回不来。真的楼可以改建；部署后的合约代码改不了，所以父合约的顺序、检查的顺序、调用的顺序，都必须在部署前就写对。

## @misconceptions
- **“修饰器本身就是一种安全机制。”** —— 修饰器只是贴在函数体前后的代码。它只保护它检查的东西，按书写顺序执行，别的一概不管。
- **“`super` 调用的是父合约。”** —— `super` 调用的是当前实际运行的合约，其线性化顺序里的下一个合约。在菱形继承里，它可能是当前合约从没继承过的“兄弟”。
- **“自定义错误只是省 Gas。”** —— 它还携带数据。`WrongPrice(sent, price)` 能准确告诉钱包、区块浏览器或测试出了什么错，只要 68 字节，而不是一句没有数字的 100 字节的话。
- **“低级 `call` 转账失败时会回滚。”** —— 它返回 `false`。不检查这个布尔值，失败就悄无声息。
- **“`immutable` 的值和其他变量一样存在存储里。”** —— 它在部署时被写进运行时代码。读一次 3 Gas，而冷读一个存储插槽要 2,100。
- **“`renounceOwnership` 是证明去中心化的无害做法。”** —— 它会永久废掉所有 `onlyOwner` 函数。在 HarborPass 里，它会把收到的 ETH 永远锁死。

## @takeaways
- 修饰器把守卫代码包在函数体前后；它们按书写顺序运行，所以把便宜的检查放前面。
- 自定义错误的编码和调用一样（4 字节选择器 + 参数）：在 HarborPass 里是 4 到 68 字节，字符串要 100 字节，而且它们让部署的代码变小。
- 多重继承由 C3 线性化压平；`super` 沿着这条线走，父合约顺序写错就无法编译。
- HarborPass v2 = OpenZeppelin `Ownable` + 一个常量上限 + 一个 immutable 截止时间 + 自定义错误 + 改价事件；所有权以后可以转给多签。
- 最后才调用外部合约（检查-生效-交互），检查每次低级调用的返回值，在有钱流出的地方加上重入锁。

## @quiz
1. 一个函数声明为 `function withdraw() external nonReentrant onlyOwner`。不是 owner 的马洛里调用它。会发生什么？
   - [ ] owner 检查先运行，所以调用在碰存储之前就回滚
   - [x] 先写入锁，然后 owner 检查回滚；一切撤销，但马洛里也为那次写锁付了 Gas
   - [ ] 两个修饰器并行运行，由更便宜的那个决定
   - [ ] 调用成功，因为修饰器只对 owner 生效
   > 修饰器按书写顺序运行。`nonReentrant` 先上锁（一次存储写入），然后 `onlyOwner` 回滚。回滚撤销了锁，但已经花掉的 Gas 回不来。把 `onlyOwner` 写在前面，失败的调用会便宜些。
2. 为什么 `revert WrongPrice(msg.value, price)` 比 `require(msg.value == price, "wrong price")` 更好？
   - [ ] 在 Solidity 0.8 里，自定义错误是停止执行的唯一方式
   - [ ] 自定义错误无法被 `try/catch` 捕获
   - [ ] 字符串错误不会撤销状态修改
   - [x] 自定义错误更短（68 对 100 字节），不把文字放进部署的代码，还带着实际的数字
   > 两者都会回滚、撤销一切。区别在携带的内容：4 字节选择器加两个 32 字节参数，对比带偏移、长度和补齐文字的 `Error(string)` 编码。删掉 v1 的五个字符串，运行时代码小了 153 字节。
3. `contract D is B, C`，其中 B 和 C 都继承 A，每个合约都重写了 `who()` 并调用 `super.who()`。在 D 里，C 的 `super.who()` 会走到哪个合约？
   - [x] B
   - [ ] A，因为 C 直接继承 A
   - [ ] D，因为 D 是最派生的合约
   - [ ] 哪儿也不去：编译器拒绝菱形继承
   > D 的线性化是 [D, C, B, A]。`super` 的意思是“列表里的下一个”，所以从 C 走到 B，再走到 A。这就是 D.who() 返回 "D>C>B>A" 的原因。
4. 在 HarborPass v2 上调用 `renounceOwnership()`，主要风险是什么？
   - [ ] 之后任何人都能调用 `withdraw()` 把 ETH 拿走
   - [ ] 合约自毁，存储被清空
   - [x] 再也没人能调用 `withdraw()`，合约里剩下的 ETH 永远取不出来
   - [ ] 价格会被重置为零，因为 `setPrice` 失去了守卫
   > `renounceOwnership` 把 owner 设为 `address(0)`。此后 `onlyOwner` 函数对任何调用者都会回滚，永远如此。先取款，或者重写 `renounceOwnership` 让它回滚。
5. 一个退款函数先检查调用者持有通行证，用 `call` 给对方转 0.01 ETH，最后才设置 `hasPass[caller] = false`。问题在哪？
   - [ ] 没问题：`call` 会返回布尔值，所以是安全的
   - [ ] `call` 只能给钱包转 ETH，不能给合约转
   - [x] 调用者如果是合约，可以在标记清除之前从它的 `receive()` 重入、再退一次款；状态更新必须放在调用之前
   - [ ] 这个函数必须是 `view`，因为它读了 `hasPass`
   > 这违反了检查-生效-交互。外部调用期间，控制权交给了调用者的代码，它可以在 `hasPass` 仍为 true 时再次调用 `refund()`。先清除标记（生效先于交互），再加上 `nonReentrant` 作为第二道防线。

## @further
- [OpenZeppelin Contracts 5.x 文档](https://docs.openzeppelin.com/contracts/5.x/) —— Ownable、AccessControl、ReentrancyGuard 以及工具箱里的其他零件。
- [OpenZeppelin Contracts 更新日志](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/CHANGELOG.md) —— 5.0、5.1、5.4 和 5.7 分别改了什么。
- [Solidity 文档：继承](https://docs.soliditylang.org/en/latest/contracts.html#inheritance) —— virtual、override、super 和线性化规则。
- [Solidity 文档：错误与 revert 语句](https://docs.soliditylang.org/en/latest/control-structures.html#revert) —— 自定义错误、`require` 和 panic 错误码。
- [EIP-1153：瞬时存储操作码](https://eips.ethereum.org/EIPS/eip-1153) —— 瞬时锁背后的存储。
- [Glamsterdam 重新定价：测试你的合约](https://blog.ethereum.org/en/2026/08/24/glamsterdam-repricing-testing) —— 为什么写死 Gas 补贴有风险。

## @next
HarborPass v2 已经能编译了。接下来要像专业团队那样构建、测试和部署它：在终端里，用本地链、测试网，用加密的 keystore 而不是粘贴私钥，最后得到一份人人可读的已验证合约。[[dev-toolchain]] 用 Foundry 把这一切搭起来。
