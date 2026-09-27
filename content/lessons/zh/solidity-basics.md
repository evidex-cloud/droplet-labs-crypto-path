---
id: solidity-basics
prereqs: smart-contracts, evm, storage-layout, abi-calldata
demo: solidity-basics
---

# Solidity 入门：类型、函数与可见性

## @hook
雷米想让 Harbor（港湾）的抢先体验名单放在一个谁都改不了的地方——包括雷米自己。做到这一点只要四十行 Solidity：几个状态变量、三个函数、一个事件。这一课写出雷米的第一份合约 HarborPass，并把每一行讲清楚。

## @bridge
[[smart-contracts]] 讲了合约是什么：一个地址上的代码加存储。[[evm]] 讲了运行它的机器，[[storage-layout]] 讲了变量住在哪里，[[abi-calldata]] 讲了一次调用怎么编码；[[ethereum-roadmap]] 结束了协议之旅。从这里起进入“构建层”，代码由你亲手写。这一课落在第 ① 个观念：状态——合约是一台小小的状态机，Solidity 就是用来声明它的状态、以及唯一允许的状态转换的语言。

## @intuition
在 [[smart-contracts]] 里，萨姆的 25 USDC 存在 `HarborPassEscrow` 里——一份只为一个买家、一个卖家、一笔交易写的合约。Harbor 真正开卖需要更多：一场人人可买的公开销售，每个地址限一张，还有一份公开的持有者名单。没有合约，这份名单就只能记在雷米的电子表格里。只要大家信任雷米，这就行得通。可是玩家看不到这张表，雷米可能弄丢它、改动它，也没有任何东西能阻止工作室多卖出承诺之外的资格。

智能合约能把名单也变成去信任的。规则（“付恰好这么多钱，每个地址一张，开售 30 天后截止”）变成人人可读的代码，名单变成人人可查的状态。合约一旦部署，谁也改不了这些规则——代码里没有后台管理面板。

> [!REMI] 雷米的第一份合约
> 雷米的计划：一份叫 **HarborPass** 的合约出售抢先体验通行证，每张 **0.01 ETH**（按示意价每 ETH 2,700 美元约合 27 美元，和萨姆当初付的 25 USDC 差不多），每个地址限一张，开售 **30 天**。谁持有通行证，人人都看得到；只有雷米能把 ETH 取走。之后，这份持有者名单会成为 Harbor Boats NFT 系列的早期玩家白名单（[[build-nft]]）。

**Solidity** 是专门为 EVM 设计的编程语言。如果你见过 JavaScript、Python 或 Java 里的“类”（class），Solidity 合约会很眼熟：它把一些数据和“允许动这些数据的函数”捆在一起。**编译器**（`solc`）把合约翻译成 EVM 字节码——也就是你在 [[evm]] 里一步步执行过的那些操作码——外加一份描述接口的 JSON，叫 **ABI**（[[abi-calldata]]）。

想象游戏展会上的抢先体验柜台。柜台上有一块告示板，写着价格和截止日期；有一本签名簿，记下所有买了通行证的人；有一个钱箱；墙上还写着规则：付恰好的价钱，每人签一次，第 30 天关门，只有老板能打开钱箱。HarborPass 就是这个柜台。告示板和签名簿是**状态变量**（state variable），存在链上；墙上的规则是**函数**，是改变状态的唯一入口；“萨姆刚买下第 1 张通行证！”这声吆喝是**事件**（event），一条写进交易回执、供应用订阅的记录。

<figure>
<svg viewBox="0 0 660 330" role="img" aria-label="HarborPass 合约文件的各个部分，以及编译后各自变成什么">
<defs><marker id="solidity-basics-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="12" width="300" height="306" rx="10" class="fx-box2"/>
<text x="170" y="32" text-anchor="middle" class="fx-t-b">HarborPass.sol</text>
<rect x="36" y="44" width="268" height="34" rx="6" class="fx-box"/><text x="46" y="65" class="fx-mono fx-t-sm">SPDX license · pragma ^0.8.28</text>
<rect x="36" y="86" width="268" height="62" rx="6" class="fx-hl"/><text x="46" y="106" class="fx-t-b">状态变量</text><text x="46" y="124" class="fx-mono fx-t-sm">name, owner, price, saleEnds,</text><text x="46" y="140" class="fx-mono fx-t-sm">holders[], hasPass[address]</text>
<rect x="36" y="156" width="268" height="34" rx="6" class="fx-blue"/><text x="46" y="177" class="fx-t">事件 PassBought</text>
<rect x="36" y="198" width="268" height="34" rx="6" class="fx-gold"/><text x="46" y="219" class="fx-t">构造函数 constructor()</text>
<rect x="36" y="240" width="268" height="62" rx="6" class="fx-ok"/><text x="46" y="260" class="fx-t-b">函数</text><text x="46" y="278" class="fx-mono fx-t-sm">buy() payable · sold() view</text><text x="46" y="294" class="fx-mono fx-t-sm">withdraw() · 自动 getter</text>
<line x1="306" y1="61" x2="386" y2="61" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="57" class="fx-t">告诉工具：许可证是什么，</text><text x="394" y="72" class="fx-t-sm">哪些编译器版本可以编译</text>
<line x1="306" y1="117" x2="386" y2="117" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="113" class="fx-t">存储插槽 0–5</text><text x="394" y="128" class="fx-t-sm">跨调用保留；写入要花 Gas</text>
<line x1="306" y1="173" x2="386" y2="173" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="169" class="fx-t">回执里的一条日志</text><text x="394" y="184" class="fx-t-sm">topic0 = 事件签名的 keccak256</text>
<line x1="306" y1="215" x2="386" y2="215" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="211" class="fx-t">部署时只运行一次</text><text x="394" y="226" class="fx-t-sm">之后丢弃（不在运行时代码里）</text>
<line x1="306" y1="271" x2="386" y2="271" class="fx-line" marker-end="url(#solidity-basics-ah)"/><text x="394" y="267" class="fx-t">ABI 里的入口</text><text x="394" y="282" class="fx-t-sm">各自由 4 字节选择器找到</text>
</svg>
<figcaption>图 1 · 一个合约文件的解剖图。左栏是你写的，右栏是每部分在链上变成的东西。只有函数能改状态变量，而且只能按函数里写好的规则改。</figcaption>
</figure>

先用大白话读一遍 HarborPass，再读代码。这份合约记住六样东西：它的名字、它的 owner（所有者）、价格、开售截止的时刻、持有者名单，以及每个地址是否持有通行证。雷米部署它时，它把雷米记为 owner，并把截止时间设为 30 天后。任何人都可以带着 ETH 调用 `buy()`：如果已经截止、付款不是恰好的价格、或者调用者已经有一张，它就拒绝；否则记下买家并宣布这次购买。任何人都可以免费问 `sold()` 已经卖出多少张。只有 owner 能调用 `withdraw()`，把收到的 ETH 全部转给 owner。

> [!THINK] 萨姆手滑，向 `buy()` 转了 0.02 ETH。萨姆会拿到通行证、白白损失多出的 0.01 ETH 吗？
> 先猜，再点开答案。
> ---
> 两样都不会。价格检查失败，整个调用**回滚**（revert）：所有改动撤销，不记通行证，0.02 ETH 根本没离开萨姆的钱包。不过萨姆要为检查失败之前已经做的计算付费——整笔交易 25,628 Gas，按 Base 上 0.006 gwei 算约 154 gwei，远不到一美分。在 L2 上失败的交易很便宜，但从来不是免费的。

下面的主演示运行的正是这份合约。它不是用 JavaScript 模仿的：它就是 Solidity 编译器产出的字节码，在你浏览器里的一台 EVM 上部署、调用，calldata、存储插槽和 Gas 全都是真实的。

这一课拆成六块：

- ① 逐行读懂这个文件
- ② 类型：一个变量能装什么
- ③ 函数：谁可以调用什么
- ④ 错误与带检查的算术
- ⑤ 从源码到字节码，以及在 Remix 里第一次运行
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 逐行读懂这个文件

完整的合约在这里。有条件的话，自己敲一遍；下面逐行解释。

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title HarborPass: early-access passes for the game Harbor
contract HarborPass {
    string public name = "Harbor Early Access";
    address public owner;                 // who deployed the contract
    uint256 public price = 0.01 ether;    // = 10^16 wei
    uint256 public saleEnds;              // unix time, in seconds
    address[] public holders;             // buyers, in order
    mapping(address => bool) public hasPass;

    event PassBought(address indexed buyer, uint256 number);
    constructor() {
        owner = msg.sender;
        saleEnds = block.timestamp + 30 days;
    }

    /// @notice Buy one pass by sending exactly `price` wei.
    function buy() external payable {
        require(block.timestamp < saleEnds, "sale over");
        require(msg.value == price, "wrong price");
        require(!hasPass[msg.sender], "already has a pass");
        hasPass[msg.sender] = true;
        holders.push(msg.sender);
        emit PassBought(msg.sender, holders.length);
    }

    /// @notice How many passes have been sold so far.
    function sold() external view returns (uint256) {
        return holders.length;
    }

    /// @notice The owner collects the ETH paid for passes.
    function withdraw() external {
        require(msg.sender == owner, "not owner");
        (bool ok, ) = owner.call{value: address(this).balance}("");
        require(ok, "send failed");
    }
}
```

**文件头。** `// SPDX-License-Identifier: MIT` 是机器可读的许可证标签；缺了它编译器会警告，区块浏览器会把它显示在已验证的代码旁边。`pragma solidity ^0.8.28;` 规定哪些编译器可以编译这个文件：`^` 的意思是“0.8.28 或更新，但低于 0.9.0”。本课程以 0.8.28 为最低版本，因为它加入了瞬时存储变量（[[solidity-advanced]]）；最新版是 0.8.37。构建工具通常会在配置里钉死一个确切的编译器版本，保证每个人编出的字节码一模一样（[[dev-toolchain]]）。

**`contract HarborPass { … }`** 开启合约，很像其他语言里的 `class`。一个文件里可以有好几个合约。`///` 开头的是 **NatSpec** 注释：文档工具和区块浏览器会读取 `@title` 和 `@notice`，可以把它们展示给用户。

**状态变量**写在合约的最外层，住在**存储**（storage）里——合约永久的键值仓库。编译器按声明顺序分配 32 字节的存储插槽，和 [[storage-layout]] 讲的完全一样：`name` 是插槽 0，`owner` 是 1，`price` 是 2，`saleEnds` 是 3，`holders` 的长度在 4（元素从 \(\text{keccak256}(4)\) 开始），`hasPass` 是 5（地址 \(a\) 的那一项在 \(\text{keccak256}(\text{pad}(a) \,\|\, \text{pad}(5))\)；萨姆那一项是插槽 `0x30e8…87d0`）。写入一个全新的插槽要 22,100 Gas，所以状态是每份合约里最贵的部分（[[gas-optimization]]）。

状态变量上的 **`public`** 让编译器自动写一个同名的、免费的只读 getter 函数。`price()` 返回价格，`holders(0)` 返回第一位买家，`hasPass(addr)` 返回是或否。这些函数你一行都没写，但它们都在 ABI 里。

**事件** `PassBought(address indexed buyer, uint256 number)` 是一种日志格式。`indexed` 把买家放进可以检索的 topic；编号放进日志的 data 字段（[[events-logs]]）。前端监听这些日志，通行证一卖出就能刷新页面。

**构造函数**（constructor）只在部署交易里运行一次，然后被丢弃：它的代码不属于留在链上的部分。这里它把 `msg.sender`——发出部署交易的账户——记为 owner，并把 `saleEnds` 设为当前区块时间加 30 天。

> [!EXAMPLE] 部署时写进了什么
> 雷米在区块时间 1,790,000,000（2026-09-21 14:13:20 UTC）部署，构造函数填了四个全新的插槽：插槽 0 放 “Harbor Early Access” 的 19 个字节，最后一个字节放长度标记 \(2 \times 19 = 38\)（短字符串的存法）；插槽 1 放雷米的地址 `0xF4Fc…0fd8`（教学密钥，公开可见，切勿存入资金）；插槽 2 放数字 \(10^{16}\)；插槽 3 放 \(1{,}790{,}000{,}000 + 30 \times 86{,}400 = 1{,}792{,}592{,}000\)（2026-10-21）。四个新插槽各 22,100 Gas，合计 \(88{,}400\)，占构造函数实测 89,273 Gas 的绝大部分。

### ② 类型：一个变量能装什么

Solidity 是静态类型语言：每个变量在写代码时就定死了类型，编译器不许你随便混用。天天会用到的值类型：

| 类型 | 装什么 | 大小 | 例子 | 初始值 |
|---|---|---|---|---|
| `uint256` | 无符号整数 | 32 字节 | `10**16` | `0` |
| `int256` | 有符号整数 | 32 字节 | `-5` | `0` |
| `uint8` … `uint128` | 更小的无符号整数，以 8 位为一档 | 1–16 字节 | `uint8(255)` | `0` |
| `address` | 20 字节的账户地址 | 20 字节 | `0xF4Fc…0fd8` | `address(0)` |
| `bool` | 真或假 | 1 字节 | `true` | `false` |
| `bytes32` | 恰好 32 个原始字节，比如一个哈希 | 32 字节 | `keccak256("x")` | 32 个零字节 |

N 位整数类型的范围是固定的：

$$
0 \le x \le 2^{N} - 1 \quad (\text{uint}N), \qquad -2^{N-1} \le x \le 2^{N-1} - 1 \quad (\text{int}N)
$$

其中 \(N\) 是类型名里的位数（8、16、……、256）；有符号整数用二进制补码，所以要让出一位表示正负。`uint8` 的范围是 0 到 255，`int8` 是 −128 到 127。`uint256` 的上限是 \(2^{256} - 1 \approx 1.16 \times 10^{77}\)，一个 78 位的十进制数，远远超过 HBR 全部供应量的 \(10^{26}\) 个最小单位（[[erc20]]）。这么大的余量，正是 `uint256` 成为默认选择的原因：EVM 本来就按 256 位的字工作，更小的类型只有在几个变量挤进同一个存储插槽时才省 Gas。

**每个变量都从零开始。** 没有 “undefined”，也没有 “null”。从没买过的地址，`hasPass[x]` 都是 `false`；映射（mapping）表现得就像每一个可能的键都已经存在、值为零。反过来说，映射没法告诉你哪些键被设置过、一共有多少个。这就是 HarborPass 另外维护一个 `holders` 数组的原因：映射一次读取就能回答“萨姆有没有通行证”，数组则可以计数、可以列出来。

**没有小数。** ETH 数额是以 **wei**（最小单位）计的整数。Solidity 提供单位后缀，由编译器换算成整数：`1 ether` 是 \(10^{18}\) wei，`1 gwei` 是 \(10^{9}\) wei。所以 \(0.01 \text{ ether} = 0.01 \times 10^{18} = 10^{16}\) wei，正是插槽 2 里存的数（`0x2386f26fc10000`）。编译器接受 `0.01 ether`，是因为结果恰好是整数个 wei；写 `0.5 wei` 会编译报错。时间后缀同理：`1 days` 是 86,400 秒，`30 days` 就是 2,592,000。代币也是同样的思路，只是有各自的 `decimals`（[[erc20]]）。

**引用类型**装的不止一个字。`string` 和 `bytes` 是变长的字节序列。数组有定长的（`uint256[3]`）和变长的（`address[]`，带 `.push()` 和 `.length`）。**映射**（`mapping(K => V)`）是一张不能遍历的查找表。**结构体**（struct）把几个有名字的字段打包在一起，**枚举**（enum）给一小组选项起名字。如果 HarborPass 分档次，可能会写成这样：

```solidity
// fragment: tiers as an enum, a pass as a struct
enum Tier { None, Founder, Early }        // stored as uint8: 0, 1, 2
struct Pass {
    Tier tier;          // 1 byte
    uint64 boughtAt;    // 8 bytes: packs into the same slot
}
mapping(address => Pass) public passes;
```

**数据位置。** 引用类型必须说明自己住在哪里：`storage`（合约的永久插槽）、`memory`（调用结束就清空的临时区）或 `calldata`（本次调用的只读输入）。新手常在这里栽跟头。`Pass storage p = passes[a];` 是指向存储的指针，所以 `p.tier = Tier.Founder;` 会改动链上状态；`Pass memory p = passes[a];` 是一份拷贝，同样的赋值改掉的东西谁也不会看到。

### ③ 函数：谁可以调用什么

每个函数都要声明**可见性**（visibility）：

| 可见性 | 谁能调用 | HarborPass 里的例子 |
|---|---|---|
| `external` | 只能从外部调用：一笔交易或另一份合约 | `buy()`、`withdraw()` |
| `public` | 外部和合约内部都能调用 | 自动 getter，比如 `price()` |
| `internal` | 本合约以及继承它的合约 | 像 `_tierFor(n)` 这样的辅助函数 |
| `private` | 只有本合约 | 不想让子合约用的辅助函数 |

> [!WARN] private 不等于保密
> `private` 只是不让*其他合约*通过 Solidity 调用或读取它。每份合约的每个存储插槽都是公开数据：任何人都能用 `eth_getStorageAt` 或 `cast storage` 读出来（[[storage-layout]]）。千万别因为“它是 private 的”，就把密码、答案或尚未揭晓的秘密放进合约。

函数还要声明**状态可变性**（state mutability）。`view` 函数可以读状态但不能改；`pure` 函数既不读也不改，只根据输入计算；`payable` 函数可以收 ETH。没有 `payable` 的函数会拒收 ETH：编译器在它入口处插了一道检查，向 `sold()` 转 0.01 ETH，会在你的任何代码运行之前就以空的回滚数据失败。

```solidity
// fragment: the four visibilities and three mutabilities
function buy() external payable { /* … */ }         // takes ETH
function sold() public view returns (uint256) { /* … */ }
function _tierFor(uint256 n) internal pure returns (uint8) {
    return n <= 100 ? 1 : 2;     // first 100 buyers: Founder
}
uint256 private _secret;         // still readable by anyone!
```

从外部读，不花钱。钱包或网页让某个节点用 `eth_call` 执行 `sold()`：不签名、不产生交易、不付手续费。`view` 函数的 Gas 只有在另一份合约于*交易之中*调用它时才要算。

三个**全局变量**携带着每次调用的上下文。`msg.sender` 是直接调用者：签署这笔交易的账户；如果是某个合约调用了 HarborPass，那就是那个合约。`msg.value` 是随调用附带的 wei。`block.timestamp` 是当前区块的时间（秒），由出块者在协议允许的范围内决定：用来判断 30 天的窗口没问题，拿来当随机数或精确到秒就不行。你还会遇到 `block.number`、`block.chainid`，以及 `tx.origin`——调用链最开头的那个账户，绝不能拿它做权限判断（[[vulnerabilities]]）。

<figure>
<svg viewBox="0 0 690 290" role="img" aria-label="萨姆的 buy() 调用在合约里的路径：分发器、检查、状态修改、事件、成功或回滚">
<defs><marker id="solidity-basics-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="86" rx="8" class="fx-hl"/><text x="85" y="42" text-anchor="middle" class="fx-t-b">萨姆的交易</text><text x="20" y="62" class="fx-mono fx-t-sm">to: HarborPass</text><text x="20" y="78" class="fx-mono fx-t-sm">value: 0.01 ETH</text><text x="20" y="94" class="fx-mono fx-t-sm">data: 0xa6f2ae3a</text>
<line x1="160" y1="63" x2="186" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="190" y="20" width="164" height="86" rx="8" class="fx-box2"/><text x="272" y="42" text-anchor="middle" class="fx-t-b">分发器</text><text x="198" y="62" class="fx-t-sm">取前 4 个字节，</text><text x="198" y="78" class="fx-t-sm">和 9 个已知选择器比较</text><text x="198" y="94" class="fx-mono fx-t-sm">0xa6f2ae3a = buy()</text>
<line x1="354" y1="63" x2="384" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="388" y="20" width="130" height="86" rx="8" class="fx-gold"/><text x="453" y="42" text-anchor="middle" class="fx-t-b">检查</text><text x="398" y="62" class="fx-mono fx-t-sm">还在开售？</text><text x="398" y="78" class="fx-mono fx-t-sm">value == price？</text><text x="398" y="94" class="fx-mono fx-t-sm">还没有通行证？</text>
<line x1="518" y1="63" x2="544" y2="63" class="fx-line" marker-end="url(#solidity-basics-ah2)"/>
<rect x="548" y="20" width="130" height="86" rx="8" class="fx-ok"/><text x="613" y="42" text-anchor="middle" class="fx-t-b">修改状态</text><text x="558" y="62" class="fx-mono fx-t-sm">hasPass = true</text><text x="558" y="78" class="fx-mono fx-t-sm">holders.push</text><text x="558" y="94" class="fx-mono fx-t-sm">emit 事件</text>
<line x1="613" y1="106" x2="613" y2="146" class="fx-line-ok" marker-end="url(#solidity-basics-ah2)"/>
<rect x="530" y="150" width="148" height="56" rx="8" class="fx-ok"/><text x="604" y="172" text-anchor="middle" class="fx-t-b">STOP：成功</text><text x="604" y="192" text-anchor="middle" class="fx-t-sm">整笔 93,733 Gas</text>
<line x1="453" y1="106" x2="453" y2="222" class="fx-line-bad fx-dash" marker-end="url(#solidity-basics-ah2)"/>
<text x="445" y="168" text-anchor="end" class="fx-t-bad">任一检查失败</text>
<rect x="300" y="226" width="220" height="52" rx="8" class="fx-bad"/><text x="410" y="248" text-anchor="middle" class="fx-t-b">REVERT：所有改动撤销</text><text x="410" y="266" text-anchor="middle" class="fx-t-sm">已经用掉的 Gas 照付</text>
<line x1="272" y1="106" x2="272" y2="222" class="fx-line-muted fx-dash" marker-end="url(#solidity-basics-ah2)"/>
<text x="264" y="150" text-anchor="end" class="fx-t-sm">未知选择器 → 回滚</text>
<rect x="150" y="226" width="130" height="52" rx="8" class="fx-box"/><text x="215" y="248" text-anchor="middle" class="fx-t-sm">没有匹配的</text><text x="215" y="264" text-anchor="middle" class="fx-t-sm">函数：回滚</text>
</svg>
<figcaption>图 2 · 一次调用的路径。编译出的代码先按选择器挑出函数，再跑检查，然后修改状态、发出事件。任何一道检查失败，EVM 都会撤销这次调用做过的一切；调用者仍要为走到那一步的计算付费。</figcaption>
</figure>

图 2 里的**分发器**（dispatcher）是编译器替你写的代码。它读出 calldata 的前四个字节，和九个可调用函数的选择器逐一比较（`buy()` 是 `0xa6f2ae3a`，`sold()` 是 `0x02c7e7af`，`withdraw()` 是 `0x3ccfd60b`，另有六个 getter），然后跳到匹配的那个。没有匹配、也没有 `fallback` 函数兜底，就回滚。

### ④ 错误与带检查的算术

`require(条件, "消息")` 是最基本的守卫。条件为假，执行立即停止，调用**回滚**：这次调用写过的每个存储插槽、转过的每笔 ETH、发过的每条日志全部撤销，就像什么都没发生。调用者拿回 Gas 上限里没用完的部分，但已经烧掉的 Gas 照付。消息作为**回滚数据**（revert data）按 [[abi-calldata]] 里的 `Error(string)` 格式传回：选择器 `0x08c379a0`、一个偏移量、一个长度，再加上补齐到 32 字节的文字——所以 “wrong price” 要占 100 个字节。在 `if` 里写 `revert("…")` 效果相同。`assert(条件)` 用于“只要代码正确就永远不会为假”的情形；`assert` 失败会产生 `Panic(0x01)`。

马洛里只转 0.001 ETH 时，第二个 `require` 失败：执行 4,564 Gas，整笔交易 25,628 Gas，什么都没改变。马洛里调用 `withdraw()` 时，owner 检查以 “not owner” 失败。到了 [[solidity-advanced]]，这些字符串会换成**自定义错误**（custom error），更便宜，还能带上数字。

**带检查的算术。** 从 0.8 版（2020 年）起，整数的每一次 `+`、`-`、`*` 都会检查：结果超出类型范围就以 `Panic(0x11)` 回滚，而不是悄悄绕回去。0.8 之前算术会静默回绕，谨慎的合约要把每一次运算都包进 SafeMath 库；OpenZeppelin 在第 5 版里删掉了 SafeMath，因为编译器已经替你做了。你仍然可以用 `unchecked { … }` 块要回旧行为，它按 \(2^N\) 取模：

$$
a \oplus b = (a + b) \bmod 2^{N}, \qquad a \ominus b = (a - b) \bmod 2^{N}
$$

其中 \(\oplus\)、\(\ominus\) 是 N 位无符号类型的回绕加法和减法，\(\bmod\) 表示除以 \(2^N\) 后取余数。

> [!EXAMPLE] uint8 里的 200 + 100
> 真实的和是 300，超过了 `uint8` 的上限 255。带检查：调用以 `Panic(0x11)` 回滚。不检查：\(300 \bmod 256 = 44\)，一声不吭地返回。减法朝另一个方向绕：\(0 - 1\) 得到 \((-1) \bmod 256 = 255\)。

下面的演示在 EVM 里运行编译好的这份合约。试着让它溢出：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Overflow: the same sums, checked and unchecked
contract Overflow {
    /// @notice uint8 addition; reverts with Panic(0x11) above 255.
    function add(uint8 a, uint8 b) external pure returns (uint8) {
        return a + b;
    }

    /// @notice uint8 addition that wraps around modulo 256.
    function addUnchecked(uint8 a, uint8 b)
        external pure returns (uint8)
    {
        unchecked { return a + b; }
    }

    /// @notice uint8 subtraction; reverts below zero.
    function sub(uint8 a, uint8 b) external pure returns (uint8) {
        return a - b;
    }

    /// @notice uint8 subtraction that wraps: 0 - 1 = 255.
    function subUnchecked(uint8 a, uint8 b)
        external pure returns (uint8)
    {
        unchecked { return a - b; }
    }
}
```

::demo[solidity-basics-overflow]

编译后的代码里还藏着一道检查：ABI 解码器。输入以 32 字节的字到达；如果有人伪造 calldata，在 `uint8` 参数里塞进 300，函数会在你的第一行代码运行前就以空的回滚数据失败。类型不仅在算术里生效，在门口也会被检查。

### ⑤ 从源码到字节码，以及在 Remix 里第一次运行

编译 HarborPass 会得到三样东西。**ABI** 是一份 JSON，列出每个函数、事件和错误及其类型；钱包和代码库靠它编码调用、解码结果。**初始化代码**（init code，这里是 1,940 字节）是部署交易携带的东西：它先运行构造函数，再返回**运行时代码**（runtime code，1,415 字节）——链上存在新地址、每次调用都会执行的正是后者。运行时代码末尾有几十个字节的元数据（编译器版本，以及源码和设置的哈希），所以同一份代码换个文件名编译，字节会略有不同。部署要为交易本身、作为数据的初始化代码、构造函数的存储写入以及每字节 200 Gas 的代码存储付费，这一版合计约 455,800 Gas；[[dev-toolchain]] 会把这个公式拆开来讲。

> [!EXAMPLE] 萨姆这次购买花了多少
> 在课程的 EVM 里实测：第一次 `buy()` 执行耗 72,669 Gas，其中 60,000 是三次写入全新插槽（`hasPass[萨姆]`、`holders.length`、`holders[0]`），10,700 是存储读取。再加交易基础费 21,000 和 4 字节 calldata 的 64：合计 93,733 Gas。在 Base 上按 0.006 gwei 算是 \(93{,}733 \times 0.006 = 562\) gwei，约 0.0015 美元；在以太坊 L1 上按 0.074 gwei 算，约 0.019 美元（2026 年 9 月下旬水平，ETH 按示意价 2,700 美元）。第二位买家付 76,633，因为那时 `holders.length` 已经不是零了。

最快的上手方式是 **Remix**，一个运行在浏览器里的 Solidity 开发环境，网址 remix.ethereum.org。新建 `HarborPass.sol`，粘贴合约，用 0.8.37 编译。在 “Deploy & run” 面板里选浏览器内的 “Remix VM”：一条带测试账户和假 ETH 的私有链。部署后，把 VALUE 设成 0.01 ether，点 `buy`，再点 `sold`。换一个账户，付错金额，读一读报错。Remix 很适合第一个小时；真正的项目需要测试和可重复的部署，你会在 [[dev-toolchain]] 里换到终端工具链。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 2026 年 9 月的 Solidity
> - **Solidity 0.8.37**（2026 年 9 月 10 日）是最新版，一个修复性版本。默认 EVM 目标是 **osaka**（Fusaka 升级）；`amsterdam` 作为实验性目标提供给尚未上主网的 Glamsterdam。via-IR 管线默认仍然关闭。
> - 2026 年 7–9 月，漏洞赏金发现了几个错误编译的 bug，已在 0.8.36 和 0.8.37 修复：请用最新的补丁版本。
> - EOF（一种计划中的新字节码格式）没能进入 Fusaka 升级，0.8.36 删掉了它的实验性 EOF 后端。从 0.8.31 起，编译器会对 0.9 版将移除的功能给出弃用警告。
> - 编译器、Sourcify 以及几个相关工具现在归属 **Argot Collective**，一个独立的非营利组织（`github.com/argotorg/solidity`）。
> - **Vyper** 是一种类似 Python 的替代语言，版本 0.4.3（2026 年 9 月 1 日出了 0.5.0 测试版）。本课程使用 Solidity——你将读到的几乎每一份合约都用它写成。

HarborPass v1 能用，演示已经一个字节一个字节地证明了这一点。它也有明显的弱点：owner 永远没法把钥匙交给别人；每个错误都在代码里带着一句文字、返回 100 个字节；每加一个功能，都要把别人早就写好、审计过的代码再抄一遍。下一课把这三点全部修掉。

## @analogy
HarborPass 是一个由发条店员看守的售票柜台。店员手里有一本塑封的规则手册，永远不能改写：价格 0.01 ETH，每人一张，第 30 天关门，只有老板能清空钱箱。店员旁边摆着一本签名簿，谁都可以随时翻看。顾客把钱放上柜台，店员就一条条对照规则。全部通过，店员把名字写进簿子，再摇一下铃（事件）；只要有一条不通过，店员就把钱原数推回去，把写了一半的东西撕掉，铃也不摇——但会收下一点点手续费，算作核对规则花的工夫。

这些部件一一对应。规则手册是部署时就固定下来的编译代码；签名簿和钱箱是存储和合约余额；铃声是应用监听的日志；被拒绝时收的那点手续费，是回滚之前已经用掉的 Gas；老板的钥匙，就是 `require(msg.sender == owner)` 那一行。

这个比喻在哪里失效：真实的店员认得人脸，合约只认地址——对这个柜台来说，谁握着雷米的私钥，谁*就是*雷米。真实的店员能纠正明显的错误，合约不能，一个漏洞会一直留着，直到换上新合约。真实的柜台只接待屋里的客人，这个柜台同时服务全世界。真实的店员还能朝窗外看一眼；合约看不到链外的任何东西，所以价格和外部事实需要预言机（[[oracles]]）。

## @misconceptions
- **“`private` 变量对外是隐藏的。”** —— `private` 只限制其他合约的 Solidity 代码。所有存储都是公开数据，任何人都能一个插槽一个插槽地读出来。
- **“失败的交易不花钱。”** —— 回滚撤销的是状态改动，不是已经做的计算。调用者要为失败之前用掉的全部 Gas 付费，只有 Gas 上限里没用完的部分会退回。
- **“调用 `view` 函数要花 Gas。”** —— 从外部用 `eth_call` 读取是免费的：没有交易，也不用签名。只有合约在交易中调用 view 函数时，它的 Gas 才要算。
- **“Solidity 用小数存 0.01 ETH。”** —— 没有浮点数，也没有小数类型。`0.01 ether` 就是整数 \(10^{16}\)，以 wei 计。
- **“整数会静默溢出，所以离不开 SafeMath。”** —— 从 0.8 起溢出会以 `Panic(0x11)` 回滚；只有在显式的 `unchecked` 块里才会回绕。
- **“往任何合约都能转 ETH。”** —— 只有 `payable` 函数（或 `receive`/`fallback` 函数）收 ETH；其他情况一律回滚，ETH 留在发送方手里。

## @takeaways
- Solidity 合约由状态变量（存在插槽里）、函数（改变状态的唯一入口）和事件（给应用看的日志）组成；构造函数只在部署时运行一次。
- 类型是固定且有界的：`uint256` 从 0 到 \(2^{256} - 1\)，没有小数，每个变量都从零开始。
- 可见性（`external`、`public`、`internal`、`private`）决定谁能调用；可变性（`view`、`pure`、`payable`）决定函数能做什么。`private` 不等于保密。
- `require` 让整个调用回滚并返回错误；从 0.8 起算术带检查，溢出以 `Panic(0x11)` 回滚。
- 编译器把文件变成 ABI、初始化代码和运行时代码；萨姆的第一次 `buy()` 花 93,733 Gas，大头是三个新存储插槽。

## @quiz
1. 在 Solidity 0.8.37 里、任何 `unchecked` 块之外，一个函数执行 `uint8 x = 250; x += 10;`。会发生什么？
   - [ ] `x` 变成 4，因为数值按 256 取模回绕
   - [ ] `x` 变成 260，因为编译器会自动把它加宽
   - [x] 调用以 `Panic(0x11)` 回滚，它做过的一切都不保留
   - [ ] 合约编译失败
   > 从 0.8 起整数算术带检查：260 超出了 `uint8` 的范围 0–255，所以调用以溢出错误码 0x11 回滚。只有在 `unchecked { … }` 里才会回绕成 4；编译器事先不知道运行时的值，所以能正常编译。
2. HarborPass 为什么同时保留 `holders` 数组和 `hasPass` 映射？
   - [ ] 读映射比读数组贵得多
   - [x] 映射没法列出或统计自己的键；数组可以，而映射一次读取就能回答“这个地址有没有通行证”
   - [ ] 数组存不了地址，所以要由映射来存
   - [ ] 编译器要求每个映射都配一个数组
   > 映射表现得像每个键都存在、值为零，所以它没有长度，也没有键列表。数组提供有序、可计数的买家名单；映射提供成本固定的成员查询。两者并用是常见模式（也是一个成本取舍，[[gas-optimization]] 会再回来讨论）。
3. 马洛里调用 HarborPass v1 的 `withdraw()`。结果如何？
   - [ ] ETH 转给马洛里，因为 `withdraw()` 是 `external`
   - [ ] ETH 转给雷米，因为合约总是付给 owner
   - [x] 调用以 “not owner” 回滚；没有 ETH 移动，马洛里为用掉的 Gas 付费
   - [ ] 交易上链之前就被拒绝了，所以不花钱
   > `external` 只说明函数能从外部调用；决定谁能用它的是 `require(msg.sender == owner, "not owner")` 这一行。回滚撤销了一切，但马洛里的交易确实被执行了，它的 Gas（演示里是 23,516）照付。
4. 萨姆调用 `sold()` 时，不小心附带了 0.01 ETH。会发生什么？
   - [ ] `sold()` 返回数量，0.01 ETH 留在合约里
   - [x] 调用在 `sold()` 运行之前就回滚，因为非 payable 函数拒收 ETH；0.01 ETH 仍归萨姆
   - [ ] `sold()` 返回后，0.01 ETH 会自动退回
   - [ ] ETH 被销毁，因为 view 函数不能持有价值
   > 没有 `payable` 的函数带着一道编译器插入的检查：`msg.value` 必须为零。检查失败，调用以空的回滚数据回滚，ETH 根本没动。花掉的只是这道检查的 Gas。
5. 萨姆用钱包直接向 HarborPass 发交易购买。在 `buy()` 里，`msg.sender` 是什么？
   - [x] 萨姆的地址，也就是签署这笔交易的账户
   - [ ] HarborPass 自己的地址
   - [ ] 出块者的地址
   - [ ] 雷米的地址，因为合约是雷米部署的
   > `msg.sender` 是直接调用者。账户签名一笔直接发给合约的交易，调用者就是这个账户。如果萨姆经由另一份合约来买，`msg.sender` 就是那份合约——所以权限判断用 `msg.sender`，永远不用 `tx.origin`。

## @further
- [Solidity 文档](https://docs.soliditylang.org/) —— 语言参考，包括这里用到的类型、单位和存储布局规则。
- [Solidity 0.8.37 发布公告](https://soliditylang.org/blog/2026/09/10/solidity-0.8.37-release-announcement/) —— 当前编译器改了什么。
- [Solidity 文档：类型](https://docs.soliditylang.org/en/latest/types.html) —— 所有值类型和引用类型，以及它们的范围与转换。
- [Remix IDE](https://remix.ethereum.org/) —— 不用安装，在浏览器里编译并部署 HarborPass。
- [evm.codes](https://www.evm.codes/) —— 合约编译成的操作码及其 Gas 成本。

## @next
HarborPass v1 换不了 owner，每条错误消息都花 100 个字节，还把审计过的库早已提供的逻辑重写了一遍。[[solidity-advanced]] 用修饰器、自定义错误、继承和 OpenZeppelin 的 Ownable 重建它，并让你看清 `super` 到底调用了谁。
