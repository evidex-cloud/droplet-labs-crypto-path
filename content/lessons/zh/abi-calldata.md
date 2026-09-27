---
id: abi-calldata
prereqs: storage-layout, evm, hashes, transactions
demo: abi-calldata
---

# ABI 与 calldata：合约怎样被调用

## @hook
萨姆付 25 USDC 时，钱包发给 USDC 合约的恰好是 68 个字节：`a9059cbb`，然后是撑满 32 字节的雷米地址，再然后是撑满 32 字节的数字 25,000,000。没有函数名，也没有任何标签。这一课教你拼出并读懂这些字节——正是这项本事，把“看得懂的签名”和“盲签”区分开来。

## @bridge
[[evm]] 展示了分发器怎样读出输入的前 4 个字节并跳到某个函数，[[storage-layout]] 展示了这个函数要改的余额存在哪里。还缺的是外部世界和合约之间的那门语言：**应用二进制接口**（Application Binary Interface，ABI），即把函数调用、参数、返回值和错误编码成字节的规则。这一课落在第 ① 个观念：状态——合约做的每一次状态转换都由这些字节驱动；同时服务于第 ③ 个观念：所有权——你签下的内容决定了什么会被转走。函数选择器直接来自 [[hashes]]。

## @intuition
想象政府办事处的一张纸质表格。最上面有一个短短的**表格编号**，办事员一看就知道是哪张表。下面是一列格子，**每个格子一样大**，每格填一个答案。格子上没有印标签：你之所以知道第 1 格是“收款人”、第 2 格是“金额”，只是因为你手上有这张表的填写说明。

calldata——也就是调用合约的那笔交易的 `data` 字段——就是这样一张表：

- **表格编号**就是**函数选择器**（function selector）：函数签名（例如 `transfer(address,uint256)`）的 Keccak-256 哈希的前 4 个字节；
- 每个**格子**是一个 32 字节的字；
- **填写说明**就是合约的 ABI：一份公开的描述，列出它有哪些函数、各自的参数类型。

下面就是萨姆的付款。逐步看一遍，再改改金额或收款人，看看哪些字节会动：

::demo[abi-calldata-sam]

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="萨姆那笔 USDC 付款的 68 个字节">
<rect x="16" y="40" width="72" height="44" rx="6" class="fx-hl"/><text x="52" y="67" text-anchor="middle" class="fx-t fx-mono">a9059cbb</text>
<rect x="92" y="40" width="290" height="44" rx="6" class="fx-blue"/><text x="237" y="59" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000</text><text x="237" y="76" text-anchor="middle" class="fx-t-sm fx-mono">f4fc10bfb8d46b47e50a392c1609a61611200fd8</text>
<rect x="386" y="40" width="278" height="44" rx="6" class="fx-ok"/><text x="525" y="59" text-anchor="middle" class="fx-t-sm fx-mono">00000000000000000000000000000000</text><text x="525" y="76" text-anchor="middle" class="fx-t-sm fx-mono">000000000000000000000000017d7840</text>
<text x="52" y="30" text-anchor="middle" class="fx-t-sm">字节 0–3</text>
<text x="237" y="30" text-anchor="middle" class="fx-t-sm">字节 4–35</text>
<text x="525" y="30" text-anchor="middle" class="fx-t-sm">字节 36–67</text>
<text x="52" y="106" text-anchor="middle" class="fx-t-hl">选择器</text>
<text x="52" y="124" text-anchor="middle" class="fx-t-sm">调用哪个函数</text>
<text x="237" y="106" text-anchor="middle" class="fx-t-blue">to：雷米的地址</text>
<text x="237" y="124" text-anchor="middle" class="fx-t-sm">20 字节，前面补 12 个零字节</text>
<text x="525" y="106" text-anchor="middle" class="fx-t-ok">amount：25,000,000</text>
<text x="525" y="124" text-anchor="middle" class="fx-t-sm">= 25 USDC × 10⁶ = 0x17d7840</text>
<text x="16" y="160" class="fx-t-sm">选择器 = keccak256("transfer(address,uint256)") 的前 4 个字节</text>
<text x="16" y="180" class="fx-t-sm">68 字节 = 4 + 32 + 32 · 其中 40 个是零字节，28 个非零</text>
</svg>
<figcaption>图 1 · 萨姆的 `transfer(Remi, 25000000)` 在交易里的样子。字节里没有一处写着 “transfer” 或 “amount”：含义完全来自选择器和 ABI。</figcaption>
</figure>

> [!REMI] 萨姆的 68 个字节
> `0xa9059cbb` + `000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8` + `00000000000000000000000000000000000000000000000000000000017d7840`。这就是“USDC 合约，把 25 USDC 从我这里转给雷米”的全部指令。萨姆的钱包按 ABI 拼出它，萨姆的私钥签署一笔带着它的交易（见 [[transactions]]），USDC 合约的分发器再一个字一个字地读回来。68 个字节里有 40 个零字节、28 个非零字节——这会影响手续费（见第 ⑥ 部分）。

> [!THINK] calldata 里没有函数名。钱包显示 `0xa9059cbb…` 时，你能确定自己做的是一笔 ERC-20 转账吗？
> 先猜，再点开答案。
> ---
> 不能。你只知道这个选择器*对得上*签名 `transfer(address,uint256)`，也能解出两个参数。但合约收到这些字节后做什么，只取决于它的代码。恶意代币可以把任何函数命名为 `transfer`，在里面做任何事；另一个签名甚至可能和它共用同样的 4 个字节（见第 ⑤ 部分）。解码告诉你*你在请求什么*；只有代码（或经过审计的源码）才告诉你*会发生什么*。

这一课拆成六块：

- ① 选择器：哈希的 4 个字节
- ② 静态参数：头部
- ③ 动态参数：偏移、长度与尾部
- ④ 返回数据与错误
- ⑤ 4 个字节不够用的时候：撞车、冲突与紧凑编码
- ⑥ 为字节付费，以及现状（2026 年）

## @mechanics

### ① 选择器：哈希的 4 个字节

一个函数由它的**规范签名**（canonical signature）识别：函数名，后面括号里是参数类型，用逗号分隔，不带空格，也不带参数名。别名要展开（`uint` 写成 `uint256`），结构体写成元组，例如 `(address,uint256)`。选择器就是它的哈希的前 4 个字节：

$$
\text{selector} = \text{keccak256}\big(\texttt{"transfer(address,uint256)"}\big)_{[0..4)} = \texttt{0xa9059cbb}
$$

其中 keccak256 是以太坊的哈希函数（见 [[hashes]]），作用在签名的 UTF-8 字节上；\([0..4)\) 表示保留 32 字节结果的第 0 到第 3 个字节。用引擎算出的 ERC-20 一家子：`approve(address,uint256)` → `0x095ea7b3`，`transferFrom(address,address,uint256)` → `0x23b872dd`，`balanceOf(address)` → `0x70a08231`。

规范形式一点也不宽容。`transfer(address, uint256)` 只多了一个空格，哈希就成了 `0x9d61d234`；`transfer(address,uint)` 是 `0x6cb927d8`。这两个都不是 USDC 合约认识的函数，用它们拼出来的调用只会回滚。viem、ethers 这类库从 JSON ABI 计算选择器，正因为手敲签名是经典的 bug 来源。事件用的是同样的思路，只不过拿*完整的* 32 字节哈希当第一个主题（见 [[events-logs]]）。

### ② 静态参数：头部

选择器之后是参数，每个参数按它的类型编码。每个**静态**类型——大小固定的类型——正好占一个 32 字节的字：

| 类型 | 在 32 字节字里的编码 | 例子 |
|---|---|---|
| `uint8` … `uint256` | 大端序，左侧补零 | 25,000,000 → `…00017d7840` |
| `int8` … `int256` | 补码，按符号扩展 | −1 → `ffff…ffff` |
| `address` | 20 字节，左侧补 12 个零字节 | 雷米 → `000…00f4fc…0fd8` |
| `bool` | 0 或 1 | true → `…0001` |
| `bytes1` … `bytes32` | 原始字节，**末尾**补零 | `0xdeadbeef` 作为 `bytes4` → `deadbeef000…` |

所以带 \(n\) 个静态参数的调用，长度正好是 \(4 + 32n\) 字节：萨姆的是 \(4 + 32 \times 2 = 68\)。合约用 `CALLDATALOAD(4 + 32i)` 读第 \(i\) 个参数——[[evm]] 里的迷你代币就是用 `PUSH1 4 CALLDATALOAD` 和 `PUSH1 36 CALLDATALOAD` 这么读的。Solidity 默认使用的解码器（ABI coder v2，自 0.8.0 起为默认）还会检查填充：一个 `address` 字如果高 12 字节不全为零，调用会回滚，而不是被悄悄截断。

### ③ 动态参数：偏移、长度与尾部

`string`、`bytes`、动态数组 `T[]` 以及包含它们的元组，大小不固定，没法放进头部。于是头部里放一个**偏移**（offset）：从参数区开头（紧跟在选择器之后）算起，这个参数的数据从第几个字节开始。数据本身放在**尾部**，排在所有头部字之后：先是一个 32 字节的长度，再是内容，补齐到 32 字节的整数倍。

以一个注册调用 `register(address,string)`（选择器 `0x32434a2e`）为例，参数是萨姆的地址和昵称 `"SamSails"`：

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="带动态字符串参数的 calldata">
<defs><marker id="abi-calldata-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="16" y="22" class="fx-t-sm">偏移</text><text x="92" y="22" class="fx-t-sm">32 字节的字（十六进制）</text><text x="500" y="22" class="fx-t-sm">含义</text>
<rect x="84" y="30" width="72" height="26" rx="4" class="fx-hl"/><text x="120" y="48" text-anchor="middle" class="fx-t-sm fx-mono">32434a2e</text><text x="500" y="48" class="fx-t-hl">选择器（4 字节）</text>
<text x="16" y="84" class="fx-t-sm fx-mono">0x00</text><rect x="84" y="66" width="400" height="26" rx="4" class="fx-blue"/><text x="92" y="84" class="fx-t-sm fx-mono">000…000427a866721a296fc49f98f137fd6a46b36ba9081</text><text x="500" y="84" class="fx-t-blue">头部：player（地址）</text>
<text x="16" y="120" class="fx-t-sm fx-mono">0x20</text><rect x="84" y="102" width="400" height="26" rx="4" class="fx-btc"/><text x="92" y="120" class="fx-t-sm fx-mono">000…0000000000000000000000000000000000000000040</text><text x="500" y="120" class="fx-t-btc">头部：偏移 = 0x40</text>
<text x="16" y="156" class="fx-t-sm fx-mono">0x40</text><rect x="84" y="138" width="400" height="26" rx="4" class="fx-bad"/><text x="92" y="156" class="fx-t-sm fx-mono">000…0000000000000000000000000000000000000000008</text><text x="500" y="156" class="fx-t-bad">尾部：长度 = 8 字节</text>
<text x="16" y="192" class="fx-t-sm fx-mono">0x60</text><rect x="84" y="174" width="400" height="26" rx="4" class="fx-ok"/><text x="92" y="192" class="fx-t-sm fx-mono">53616d5361696c73000…000</text><text x="500" y="192" class="fx-t-ok">尾部："SamSails"，补零</text>
<path d="M84,115 C60,122 60,144 81,151" fill="none" class="fx-line-btc" marker-end="url(#abi-calldata-ah)"/>
<text x="16" y="226" class="fx-t-sm">4 + 4 × 32 = 132 字节 · 偏移 0x40 = 64 的意思是“我的数据从参数区第 64 个字节开始”</text>
</svg>
<figcaption>图 2 · 一个动态参数被拆成两半：头部里的一个指针，尾部里的数据。解码器读出头部 0x20 处的字，跳到参数区第 0x40 字节，读出长度，再读那么多个字节。</figcaption>
</figure>

calldata 的大小可以直接从这些规则推出：

$$
|\text{calldata}| = 4 + 32\,h + \sum_{\text{dynamic}} \Big(32 + 32 \left\lceil \tfrac{\ell}{32} \right\rceil\Big)
$$

其中 \(h\) 是头部字的个数（每个静态参数一个，每个动态参数一个偏移），每个长 \(\ell\) 字节的动态参数再加一个长度字，外加向上取整到整字的数据。`register` 是 \(4 + 32 \times 2 + (32 + 32) = 132\) 字节。雷米将在 [[airdrops]] 里写的空投领取函数 `claim(address,uint256,bytes32[])`，带上萨姆 13 个哈希的默克尔证明，是 \(4 + 32 \times 3 + 32 + 13 \times 32 = 548\) 字节。

> [!DEEP] 为什么用偏移，而不是直接把数据写在原位？
> 偏移让头部保持固定大小，解码器一步就能找到第 \(i\) 个参数，不必先解析它前面的所有内容。偏移还能嵌套：一个 `string[]` 参数在头部留一个指向尾部的偏移，那段尾部里先是数组长度，然后是每个字符串各自的偏移，继续指向同一段尾部更深的位置。这是一种小小的、基于指针的格式——所以解码器必须检查每个偏移和长度都没越出 calldata 的边界。畸形的偏移曾被用来迷惑手写的解码器。

下面的工作台能把这些调用编码成带标注的字，把原始 calldata 解回去，还能解码回滚数据：

::demo[abi-calldata]

### ④ 返回数据与错误

结果按同样的方式传回来，只是没有选择器。`transfer` 返回一个 `bool`，调用成功就返回 32 字节的字 `0x…0001`；`balanceOf` 返回一个 `uint256` 字。调用方用 `RETURNDATACOPY` 读取，钱包则通过 JSON-RPC 的 `eth_call` 读取。有个历史遗留问题：一些老代币——最有名的是以太坊上的 USDT——`transfer` 什么也不返回，期待一个 `bool` 的合约在解码时就会回滚。这就是 [[smart-contracts]] 里的托管合约要用 OpenZeppelin 的 `SafeERC20` 的原因，它两种情况都接受（见 [[erc20]]）。

调用以 `REVERT` 失败时，返回数据会说明原因，有三种标准形态：

| 形态 | 选择器 | 内容 | 大小示例 |
|---|---|---|---|
| `Error(string)` | `0x08c379a0` | 一条 ABI 编码的信息 | “insufficient balance” 为 100 字节 |
| `Panic(uint256)` | `0x4e487b71` | 一个代码：`0x01` 断言失败、`0x11` 溢出、`0x12` 除以零、`0x32` 下标越界 | 36 字节 |
| 自定义错误 | 它自己的选择器 | 带类型的参数 | `ERC20InsufficientBalance(Sam, 0, 2.5e21)` 为 100 字节 |

> [!EXAMPLE] 三次回滚，逐一解码
> - 迷你代币的一次真实运行：余额 1,000 的雷米想转 5,000，回滚数据是 `0x08c379a0` + 偏移 `0x20` + 长度 `0x14`（20）+ “insufficient balance” 的字节：4 + 3 × 32 = 100 字节。
> - Solidity ≥ 0.8 里的溢出返回 `0x4e487b71` + `0x…11`：36 字节，钱包会显示为“算术上溢或下溢”。
> - OpenZeppelin 5 的代币用自定义错误：一分 HBR 都没有的萨姆想转 2,500 HBR，得到 `0xe450d38c` + 萨姆的地址 + `0` + `2500000000000000000000`。信息是结构化的：前端可以直接显示“你有 0 HBR，却想转 2,500”。
>
> 自定义错误——OpenZeppelin 5 处处在用，Solidity 0.8.26 起还能写在 `require` 里——让错误字符串不必存进部署后的字节码，并能携带带类型的数据。钱包只有知道错误的签名才能解码它，否则只能显示原始十六进制。

### ⑤ 4 个字节不够用的时候：撞车、冲突与紧凑编码

4 个字节只有 \(2^{32} \approx 43\) 亿种选择器。根据**生日界**（birthday bound），\(n\) 个随机签名里出现某两个选择器相同的概率是：

$$
\Pr[\text{collision}] \approx 1 - e^{-n^2 / 2^{33}},
\qquad
n_{50\%} \approx \sqrt{2 \ln 2 \cdot 2^{32}} \approx 77{,}000
$$

其中 \(n\) 是互不相同的签名个数；\(2^{33} = 2 \times 2^{32}\) 来自近似式 \(1 - e^{-n^2/(2N)}\)，这里 \(N = 2^{32}\) 个等可能取值；\(n_{50\%}\) 是让概率达到 50% 的 \(n\)，约为 \(1.18 \times 2^{16}\)。1 万个签名时，概率是 \(1 - e^{-10^8/2^{33}} \approx 1.2\%\)。要撞上*某一个指定的*选择器难一些，大约要试 \(2^{32}\) 次，但在一台普通笔记本上也最多是几小时的计算量。

从真实合约里收集的签名数据库里，确实存在撞车。有名的一例完全撞车：`burn(uint256)` 和 `collate_propagate_storage(bytes16)` 的选择器都是 `0x42966c68`。下面就在你的浏览器里现算：

::demo[abi-calldata-collide]

撞车在三个地方要紧：

- **解码。** 区块浏览器或钱包看到 `0x42966c68`，无法知道原本指的是哪个签名，只能从数据库里猜。工作台的解码页会把两个候选都列出来。
- **代理合约。** 如果代理合约自己的管理函数和逻辑合约的某个函数共用选择器，本该调用这个的请求就会落到那个上。透明代理模式（管理调用只对管理员处理）和 UUPS 之所以存在，部分就是为此（见 [[deploy-upgrade]]）。
- **欺骗。** 攻击者可以故意给恶意函数挑一个选择器，让它在签名库不全的钱包里看起来像个无害的函数。

> [!WARN] `abi.encodePacked` 能让两个不同的输入变得一模一样
> `abi.encode` 会给每个值补齐、加上长度，所以不同的输入一定得到不同的字节。`abi.encodePacked` 只是把原始字节直接粘在一起。于是 `encodePacked("ab", "c")` 和 `encodePacked("a", "bc")` 都是 `0x616263`，哈希都是 `0x4e03657a…12d6c45`。如果合约用 `keccak256(abi.encodePacked(name, role))` 来校验签名，给一对值的签名对另一对值同样有效。换成 `abi.encode`，两个输入就成了不同的 192 字节编码，哈希也不同（`0x8c98d572…` 与 `0x68cd083d…`）。经验法则：凡是要哈希后用于授权的，一律用 `abi.encode`；紧凑编码里最多只放一个动态值（见 [[vulnerabilities]]）。

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="紧凑编码让两个输入撞在一起">
<text x="16" y="22" class="fx-t-b">abi.encodePacked</text>
<rect x="16" y="32" width="44" height="26" rx="4" class="fx-hl"/><text x="38" y="50" text-anchor="middle" class="fx-t-sm fx-mono">6162</text><rect x="62" y="32" width="26" height="26" rx="4" class="fx-blue"/><text x="75" y="50" text-anchor="middle" class="fx-t-sm fx-mono">63</text><text x="100" y="50" class="fx-t-sm">"ab" ‖ "c" → 616263</text>
<rect x="16" y="66" width="26" height="26" rx="4" class="fx-hl"/><text x="29" y="84" text-anchor="middle" class="fx-t-sm fx-mono">61</text><rect x="44" y="66" width="44" height="26" rx="4" class="fx-blue"/><text x="66" y="84" text-anchor="middle" class="fx-t-sm fx-mono">6263</text><text x="100" y="84" class="fx-t-sm">"a" ‖ "bc" → 616263</text>
<text x="270" y="68" class="fx-t-bad">字节相同 → 哈希相同 0x4e03…6c45</text>
<text x="16" y="126" class="fx-t-b">abi.encode</text>
<text x="16" y="150" class="fx-t-sm">偏移 0x40、0x80 · 长度 2 "ab" · 长度 1 "c" → 192 字节 → 哈希 0x8c98…b7c6</text>
<text x="16" y="172" class="fx-t-sm">偏移 0x40、0x80 · 长度 1 "a" · 长度 2 "bc" → 192 字节 → 哈希 0x68cd…532c</text>
</svg>
<figcaption>图 3 · 紧凑编码丢掉了值与值之间的边界，不同的输入可能产生一模一样的字节。标准编码记下了每个长度，两个输入就始终不同。</figcaption>
</figure>

### ⑥ 为字节付费，以及现状（2026 年）

calldata 的每一个字节都由每个节点携带，所以交易在 21,000 的基础上还要为它付费：

$$
g_{\text{data}} = 4z + 16n,
\qquad
g_{\text{floor}} = 21{,}000 + 10\,(z + 4n)
$$

其中 \(z\) 是零字节个数，\(n\) 是非零字节个数，\(g_{\text{data}}\) 是正常的 calldata 费用（EIP-2028），\(g_{\text{floor}}\) 是 EIP-7623 之后一笔交易至少要付的下限：每个零字节 10 Gas、每个非零字节 40 Gas——它只对“几乎全是数据、没什么计算”的交易起作用。萨姆的交易：\(z = 40\)，\(n = 28\)，所以 \(g_{\text{data}} = 160 + 448 = 608\)，固有成本 21,608。下限是 \(21{,}000 + 10 \times 152 = 22{,}520\)，但 USDC 转账的执行还要在 21,608 之上再加几万 Gas，所以下限用不上。零字节比非零字节便宜四倍，这也是补零几乎不花钱的原因。在 Rollup 上，calldata 是主要成本之一，因为它要发布到 L1（见 [[rollups]]），紧凑的编码在那里很重要（见 [[gas-optimization]]）。

**JSON ABI** 是“填写说明”的机器可读版本。`transfer` 的条目是这样的：

```json
{
  "type": "function",
  "name": "transfer",
  "inputs": [
    { "name": "to", "type": "address" },
    { "name": "value", "type": "uint256" }
  ],
  "outputs": [{ "name": "", "type": "bool" }],
  "stateMutability": "nonpayable"
}
```

编译器生成它，经过验证的合约在区块浏览器和 Sourcify 上公开它，viem 等前端库用它来编码调用、解码结果（见 [[dapp-frontend]]）。

ABI 也是一条安全边界。2025 年 2 月的 Bybit 被盗案（约 14.4–15 亿美元）里，签名者屏幕上显示的是一笔常规转账，他们批准的载荷却是一次 `delegatecall`，把多签钱包的逻辑换掉了。签名设备解不出这段载荷，就提供不了第二道检查。业界的回应是**明文签名**（clear signing）：钱包和硬件设备用 ABI 解码 calldata（用 EIP-712 解码结构化消息），在你签名之前把*会发生什么*显示出来（见 [[staying-safe]]、[[opsec]]）。

> [!FACT] calldata 与 ABI（截至 2026 年 9 月）
> - EIP-7623 的下限（每字节 10/40 Gas）自 Pectra（2025 年 5 月 7 日）起生效。Glamsterdam 的 EIP-7976 会把下限提高到每字节 64 Gas，零字节与非零字节一样；它计划 2026 年 10 月 6 日在 Sepolia 激活，主网尚未上线。
> - 当前是 Solidity 0.8.37；ABI coder v2 自 0.8.0 起为默认；`require(condition, CustomError())` 自 0.8.26 起可用。OpenZeppelin Contracts 5 全面使用自定义错误。
> - 合约验证：Sourcify 由 Argot Collective 维护；Etherscan 的 API V2 用一个密钥、通过 `chainid` 参数覆盖 60 多条链（Base 需要付费套餐）。

## @analogy
calldata 就像一张格式严格、一个字都不印的报关单。右上角是一个四位数的表格代码，比如 1432 代表“货物出口”。下面是一模一样的格子，没有印任何标签：第 1 格是目的地、第 2 格是数量，只有规则手册告诉你。短的答案靠右写，前面补零，好让每格一样宽。长的答案——比如货物描述——一格装不下，格子里就只写一个页码（“见第 3 页”），描述写在附页上，前面先注明长度。

海关官员（合约）看一眼表格代码，翻到规则手册的对应页（分发器的那一跳），按顺序读格子。有问题就把单子退回，盖上一个理由：一段自由书写的说明（`Error(string)`），一个标准代码（`Panic`），或者一张预先印好、填了空的退单（自定义错误）。

这个类比连弱点也对得上。四位数的代码会重复，所以两张不同的表可能共用一个代码，只看代码的官员就可能被骗。一个不用格子、直接把答案订在一起的办事员（`encodePacked`），会把“AB, C”和“A, BC”写成同一串字。

类比失效的地方：海关官员可以打电话问你到底什么意思，合约手里只有字节。真实的表格是由熟悉规则手册的人来读的，而你的钱包只有拿到正确的 ABI 才能解码 calldata——拿不到，你就是在一张自己读不懂的、盖了章的单子上签名。

## @misconceptions
- **“calldata 按名字告诉合约要调用哪个函数。”** —— 传过去的只有 4 字节的选择器。名字、参数名和类型只存在于 ABI 和源代码里。
- **“一个选择器唯一对应一个函数。”** —— 4 个字节会撞：`burn(uint256)` 和 `collate_propagate_storage(bytes16)` 共用 `0x42966c68`；随便凑约 77,000 个签名，很可能就有一对撞车。
- **“解码出来是 `transfer`，那就是一笔无害的转账。”** —— 解码告诉你请求了什么，而不是合约代码会拿它做什么；恶意合约可以给函数起任何名字。
- **“`abi.encodePacked` 只是更便宜的 `abi.encode`。”** —— 它去掉了填充和长度，不同的输入可能得到相同的字节；用在签名或权限用的哈希里很危险。
- **“每个函数都会按标准返回一个 `bool`。”** —— 有些已部署的代币的 `transfer` 什么也不返回；稳健的调用方会用 `SafeERC20` 这样的包装。

## @takeaways
- calldata = 4 字节选择器（规范签名的 keccak256 的前 4 个字节）+ 按 ABI 编码、以 32 字节为一个字的参数。
- 静态值各占一个字（数字在开头补零，`bytesN` 在末尾补零）；动态值在头部放偏移，在尾部放长度和数据。
- 萨姆的付款是 4 + 32 + 32 = 68 字节：`a9059cbb`、补齐的雷米地址，以及 25,000,000 = `0x17d7840`。
- 回滚会返回 `Error(string)`、`Panic(uint256)` 或自定义错误，都是 ABI 编码，只有知道对应签名才能解码。
- 选择器会撞车（生日界：约 77,000 个签名就有 50% 的概率），`encodePacked` 能让不同输入变得相同——两者都是真实的攻击面。
- calldata 每个零字节 4 Gas、非零字节 16 Gas，数据密集的交易还有 EIP-7623 下限；签名之前先解码。

## @quiz
1. 选择器 `0xa9059cbb` 是怎么来的？
   - [ ] 它是 ERC-20 标准分配给转账函数的编号
   - [x] 它是文本 `transfer(address,uint256)` 的 keccak256 的前 4 个字节
   - [ ] 它是这个函数在合约字节码里的位置
   - [ ] 它是单词 `transfer` 本身的哈希
   > 选择器由规范签名推出：函数名加参数类型，不带空格，不带参数名。没有任何机构分配它，谁都能算——这也是它会撞车的原因。
2. 在 `register(address,string)` 的 calldata 里，选择器之后的第二个 32 字节字装的是什么？
   - [ ] 字符串的前 32 个字节
   - [ ] 字符串的长度
   - [x] 偏移（`0x40`）：从参数区开头算起，字符串的长度和数据从这里开始
   - [ ] 字符串的哈希
   > 动态参数在头部留下一个指针。解码器顺着它跳到参数区第 64 个字节，读出长度（8），再读出 “SamSails” 的 8 个字节（补齐到 32）。
3. 一个脚本用签名 `transfer(address, uint256)`（多了一个空格）拼出 USDC 的 calldata。发出去会怎样？
   - [x] 选择器变成 `0x9d61d234`，USDC 没有这个函数，调用回滚
   - [ ] EVM 会忽略空格，转账照常成功
   - [ ] USDC 会猜一个最接近的函数名，运行 `transfer`
   - [ ] 钱包在签名之前就拒绝这笔交易
   > 选择器是对精确文本求哈希。一个空格就让哈希完全改变（[[hashes]] 里的雪崩效应），分发器找不到匹配。库从 JSON ABI 计算选择器，就是为了避免这类错误。
4. 大约多少个随机函数签名，就有 50% 的概率其中两个共用同一个选择器？
   - [ ] 大约 256 个
   - [ ] 大约 43 亿个（\(2^{32}\)）
   - [ ] 恰好 \(2^{31}\) 个
   - [x] 大约 77,000 个（约 \(1.18 \times 2^{16}\)）
   > 生日界：\(n_{50\%} \approx \sqrt{2 \ln 2 \cdot 2^{32}} \approx 77{,}000\)。撞上某一个*指定的*选择器要试约 \(2^{32}\) 次；任意两个互撞只需要它的平方根那么多。
5. 某合约通过校验对 `keccak256(abi.encodePacked(name, role))` 的签名来授权操作，两个参数都是字符串。风险在哪里？
   - [ ] 没有风险：keccak256 没有已知的碰撞
   - [x] ("ab", "c") 和 ("a", "bc") 这样的不同组合会产生相同的字节和哈希，一个签名就能授权另一组值
   - [ ] 紧凑编码会让哈希只有 4 个字节长
   - [ ] 合约对字符串求哈希会耗尽 Gas
   > 哈希本身没问题，问题出在输入有歧义。紧凑编码丢掉了长度和填充，两个字符串之间的边界就没了。`abi.encode` 保留长度，两个输入就始终不同。
6. 一次失败的调用返回了 `0x4e487b71`，后面跟着一个以 `11` 结尾的字。这是什么意思？
   - [ ] 函数选择器 `0x4e487b71` 不存在
   - [ ] OpenZeppelin 定义的一个自定义错误
   - [x] 代码为 `0x11` 的 `Panic`：Solidity 的检查捕获到了算术上溢或下溢
   - [ ] 一个信息为 “11” 的 `Error(string)`
   > `0x4e487b71` 是 `Panic(uint256)` 的选择器；代码 `0x11` 表示带检查的算术运算失败。`Error(string)` 会以 `0x08c379a0` 开头，自定义错误则以它自己的选择器开头。

## @further
- [合约 ABI 规范（Solidity 文档）](https://docs.soliditylang.org/en/latest/abi-spec.html) —— 完整的编码规则，包括嵌套的动态类型和 JSON ABI。
- [EIP-7623：提高 calldata 成本](https://eips.ethereum.org/EIPS/eip-7623) —— 每字节 10/40 Gas 的下限，自 Pectra 起生效。
- [EIP-2028：降低 calldata 的 Gas 成本](https://eips.ethereum.org/EIPS/eip-2028) —— 每个非零字节 16 Gas 的由来。
- [4byte.directory](https://www.4byte.directory/) —— 把选择器映射到已知签名的公共数据库，撞车的也收录在内。
- [错误与 revert 语句（Solidity 文档）](https://docs.soliditylang.org/en/latest/control-structures.html#error-handling-assert-require-revert-and-exceptions) —— `Error`、`Panic` 代码与自定义错误。
- [viem：encodeFunctionData](https://viem.sh/docs/contract/encodeFunctionData) —— 现代前端怎样根据 JSON ABI 构造 calldata。

## @next
一次成功的调用悄无声息地改了存储：返回数据里没有任何东西告诉外界“萨姆刚刚付钱给了雷米”。钱包、区块浏览器和 Harbor 的网上商店是怎么知道的？[[events-logs]] 会跟着 `Transfer` 事件，从合约一路走到你的屏幕上。
