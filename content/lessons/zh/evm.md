---
id: evm
prereqs: smart-contracts, gas-eip1559
demo: evm
---

# EVM：一台栈式世界计算机

## @hook
以太坊的每个节点里都藏着同一台小机器：一摞 256 位的数字、一块草稿板、一排永久的抽屉和一只 Gas 计量表，它一个字节一个字节地啃字节码。学会它的指令，合约就不再是黑箱：你能一步一步看清萨姆的调用到底做了什么。

## @bridge
[[smart-contracts]] 把合约当作一个密封的盒子，每个节点都以相同方式运行它。这一课打开盒子：**以太坊虚拟机**（Ethereum Virtual Machine，EVM），也就是每个执行客户端里的解释器，它把字节码变成状态改动，并为每一步收取 Gas。这一课落在第 ① 个观念：状态——EVM 就是那本规则手册 \(\Upsilon\)，把“状态 + 交易”映射成下一个状态。值存在哪里（[[storage-layout]]）、输入怎样打包（[[abi-calldata]]），紧接着就讲。

## @intuition
从一台老式的“逆波兰”计算器说起。你不是按 `2 + 3 =`，而是按 `2 ENTER 3 +`。计算器维护一个数字的**栈**（stack），像一摞盘子：输入一个数，就往最上面放一只盘子；按 `+`，就取下最上面两只、相加、再把结果放回去。

EVM 正是这样工作的。下面是一个完整的 11 字节程序：

```text
60 02   PUSH1 2     stack: 2
60 03   PUSH1 3     stack: 2, 3
01      ADD         stack: 5
5f 52   PUSH0 MSTORE        write 5 into memory at byte 0
60 20 5f f3   PUSH1 32 PUSH0 RETURN   return those 32 bytes
```

每条指令占一个字节，叫作**操作码**（opcode）；`PUSH1` 后面还跟着一个字节的数据。机器从第 0 个字节读起，用**程序计数器**（program counter，PC）记住读到了哪里，每个字节说什么就做什么。这次运行一共 8 步，花 22 Gas。Solidity 底下的合约就是这样一长串字节，仅此而已。

为什么设计得这么原始？因为**成千上万个独立的客户端——用 Go、Rust、C#、Java 等不同语言写成——必须在每一步上都完全一致**。一台只有约 150 条简单指令的栈式机器，容易精确定义，也容易被一模一样地实现。为什么用 256 位的数？因为以太坊的积木就是这个尺寸：Keccak-256 哈希是 256 位，secp256k1 的密钥和签名由 256 位的数构成，一个“字”正好能装下一个地址、一笔代币金额或一个哈希。

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="EVM 的各个部件">
<rect x="16" y="36" width="170" height="226" rx="10" class="fx-box2"/>
<text x="101" y="58" text-anchor="middle" class="fx-t-b">代码（只读）</text>
<text x="28" y="86" class="fx-t fx-mono">00 PUSH1 0x02</text>
<text x="28" y="108" class="fx-t fx-mono">02 PUSH1 0x03</text>
<rect x="22" y="115" width="158" height="22" rx="4" class="fx-hl"/>
<text x="28" y="131" class="fx-t fx-mono">04 ADD</text>
<text x="28" y="154" class="fx-t fx-mono">05 PUSH0</text>
<text x="28" y="176" class="fx-t fx-mono">06 MSTORE …</text>
<text x="28" y="214" class="fx-t-sm">程序计数器 = 4：</text>
<text x="28" y="232" class="fx-t-sm">正在执行的指令</text>
<rect x="198" y="36" width="150" height="226" rx="10" class="fx-box"/>
<text x="273" y="58" text-anchor="middle" class="fx-t-b">栈</text>
<rect x="212" y="72" width="122" height="26" rx="4" class="fx-hl"/><text x="273" y="90" text-anchor="middle" class="fx-t fx-mono">0x03 ← 栈顶</text>
<rect x="212" y="102" width="122" height="26" rx="4" class="fx-box2"/><text x="273" y="120" text-anchor="middle" class="fx-t fx-mono">0x02</text>
<rect x="212" y="132" width="122" height="26" rx="4" class="fx-box fx-dash"/>
<rect x="212" y="162" width="122" height="26" rx="4" class="fx-box fx-dash"/>
<text x="273" y="220" text-anchor="middle" class="fx-t-sm">最多 1,024 项，</text>
<text x="273" y="238" text-anchor="middle" class="fx-t-sm">每项 256 位</text>
<rect x="362" y="36" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="53" class="fx-t-b">calldata——输入，只读</text><text x="374" y="69" class="fx-t-sm">CALLDATALOAD · CALLDATASIZE · CALLDATACOPY</text>
<rect x="362" y="82" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="99" class="fx-t-b">内存——本次调用的草稿字节</text><text x="374" y="115" class="fx-t-sm">MLOAD · MSTORE · 以 32 字节为单位增长</text>
<rect x="362" y="128" width="302" height="40" rx="8" class="fx-area-hl"/><text x="374" y="145" class="fx-t-b">存储——2²⁵⁶ 个插槽，永久保存</text><text x="374" y="161" class="fx-t-sm">SLOAD · SSTORE · 合约自己的抽屉</text>
<rect x="362" y="174" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="191" class="fx-t-b">瞬时存储——交易结束即清空</text><text x="374" y="207" class="fx-t-sm">TLOAD · TSTORE（EIP-1153，2024 年）</text>
<rect x="362" y="220" width="302" height="40" rx="8" class="fx-box"/><text x="374" y="237" class="fx-t-b">返回数据——给出的答案</text><text x="374" y="253" class="fx-t-sm">RETURN（成功）· REVERT（撤销 + 原因）</text>
<rect x="16" y="272" width="648" height="30" rx="8" class="fx-btc"/><text x="340" y="292" text-anchor="middle" class="fx-t-b">Gas 计量表：每条指令先付费；Gas 用完，调用停止并被撤销</text>
</svg>
<figcaption>图 1 · EVM 的部件。只有栈参与算术；其余区域都通过专门的操作码访问。内存在调用结束时消失，瞬时存储在交易结束时消失，存储则一直保留，直到代码改动它。</figcaption>
</figure>

这台机器的预算管得很严。每条指令运行之前，它的价格——**Gas**——先从交易的额度里扣掉（见 [[gas-eip1559]]）。简单的算术 2–5 Gas，碰一次存储要几千。Gas 用完，机器就停下，这次调用做过的一切都被撤销，Gas 也不退。正因如此，EVM 才敢运行陌生人的代码：写了死循环的程序拖不垮网络，它只会把钱烧光。

> [!REMI] 一次代币转账的 Gas 花在哪里
> 在雷米用 Solidity 写 HBR 之前，课程的可追踪 EVM 先运行一个手写的 206 字节迷你代币：雷米转 250 个单位给萨姆。这次运行执行了 **66 条指令，花了 29,127 Gas**。其中 **27,100 Gas（93%）花在四次存储访问上**：两次冷读取各 2,100，修改雷米的余额 2,900，新建萨姆的余额 20,000。`Transfer` 事件花 1,756 Gas。至于哈希、比较、倒腾栈这些看上去才像“程序”的部分，加起来不到 300 Gas。

这一课拆成六块：

- ① 机器本身：字、栈、内存、存储、calldata
- ② 一次可追踪的运行：从 2 + 3 到函数分发器
- ③ Gas：每一步都有价格，以及内存为什么会变贵
- ④ 合约之间的调用，以及预编译合约
- ⑤ 一个 EVM，许多条链
- ⑥ 现状（2026 年）：变了什么，没变什么

## @mechanics

### ① 机器本身：字、栈、内存、存储、calldata

EVM 计算的一切都是 256 位（32 字节）的**字**（word），按无符号整数解读：

$$
0 \le x < 2^{256}, \qquad (a + b) \bmod 2^{256}, \qquad 0 - 1 = 2^{256} - 1
$$

其中 \(x\) 是栈上的任意一个值；算术操作码对 \(2^{256}\) 取模回绕，就像汽车的里程表。所以 `PUSH1 3 PUSH1 2 SUB`（计算 \(2 - 3\)）留下的是 `0xfff…fff`——最大的那个字——而不是 \(-1\)。EVM 不在乎这些；Solidity 从 0.8 版起自己加了检查，溢出时以 `Panic(0x11)` 错误回滚（[[abi-calldata]] 会解码它）。有符号操作码（`SDIV`、`SLT`、`SAR`）把同样的比特当作补码来读。

五个数据区的行为截然不同：

| 区域 | 装什么 | 寿命 | 典型成本 |
|---|---|---|---|
| 栈 | 最多 1,024 个字 | 一次调用 | 每次操作 2–5 Gas |
| 内存 | 一个字节数组 | 一次调用 | 每个字 3 Gas，外加平方项 |
| 存储 | 每个合约 \(2^{256}\) 个 32 字节的插槽 | 永久 | 每次访问 100–22,100 Gas |
| 瞬时存储 | 和存储一样的插槽 | 一笔交易 | 100 Gas |
| calldata | 输入的字节 | 只读 | 发送交易时就已付费 |

有两个特点在实践中很要紧。第一，`DUP1`–`DUP16` 和 `SWAP1`–`SWAP16` 只能够到栈顶的 16 项——Solidity 那个臭名昭著的“stack too deep”（栈太深）编译错误就是从这里来的。第二，**没有寄存器，也没有堆**：比一个字大的东西放内存，需要活过这次调用的东西放存储。[[storage-layout]] 整一课讲的就是后一条。

亲手试试这台机器。输入几个助记符，或者挑一个示例，看看字节码、执行步骤和栈：

::demo[evm-asm]

### ② 一次可追踪的运行：从 2 + 3 到函数分发器

下面的单步执行器把课程的六个教学程序放进一个真正的 EVM 解释器，每执行一条指令就显示栈、内存、存储和 Gas。先看 `add`，再看 `loopSum`，然后是 `counter`：

::demo[evm]

**循环就是跳转。** `loopSum` 计算 \(1 + 2 + \dots + n\)，\(n\) 从 calldata 读出。它用 `JUMPI`（栈顶下面那一项不为 0 就跳）跳出循环，用 `JUMP` 跳回开头。跳转只能落在 `JUMPDEST` 字节上，而且必须是真正的指令，不能是恰好藏在 `PUSH` 数据里的某个 `0x5b`。客户端会事先检查这一点（“jumpdest 分析”），非法跳转会让调用停下。每绕一圈都执行同样的 14 条指令，所以引擎测出的 Gas 恰好落在一条直线上：

$$
g_{\text{loop}}(n) = 43 + 52\,n
$$

其中 \(n\) 是循环次数；52 是一圈的 Gas（`JUMPI` 10、`JUMP` 8、`JUMPDEST` 1，外加 `DUP1`、`ADD`、`SWAP1` 之类 11 条每条 3 Gas 的指令）；43 是固定部分：读取输入、最后一次判断和返回结果。验算一下：\(n = 10\) 时是 \(43 + 520 = 563\) Gas，返回 55；\(n = 100\) 时是 \(5{,}243\) Gas。

> [!THINK] 自 Fusaka 起，一笔交易最多只能用 \(2^{24} = 16{,}777{,}216\) Gas。`loopSum` 在一笔交易里最多能处理多大的 \(n\)？
> 先猜数量级。
> ---
> 大约 32 万。交易本身要 21,000，加上 32 字节输入的 164，剩下 \(16{,}777{,}216 - 21{,}164 = 16{,}756{,}052\) Gas 用于执行，所以 \(n \le (16{,}756{,}052 - 43)/52\)，得到 322,230。要是要求 40 万，机器会中途耗尽 Gas，撤销一切，费用照收。**Gas 把“这个程序会不会停？”变成了“你付不付得起？”**——后一个问题每个节点都答得出。

**函数就是一张跳转表。** EVM 根本不知道“函数”是什么。合约字节码的开头是一个**分发器**（dispatcher）：它读出 calldata 的前 4 个字节——也就是 [[abi-calldata]] 要讲的**函数选择器**——再逐个和自己认识的函数比较。`counter` 程序的结构和 Solidity 生成的完全一样：

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="函数分发器">
<defs><marker id="evm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="12" y="24" width="140" height="56" rx="8" class="fx-box2"/><text x="82" y="46" text-anchor="middle" class="fx-t-b">calldata</text><text x="82" y="66" text-anchor="middle" class="fx-t fx-mono">d09de08a</text>
<line x1="152" y1="52" x2="182" y2="52" class="fx-line" marker-end="url(#evm-ah)"/>
<rect x="186" y="24" width="150" height="56" rx="8" class="fx-box"/><text x="261" y="46" text-anchor="middle" class="fx-t-b">选择器 =</text><text x="261" y="66" text-anchor="middle" class="fx-t-sm">CALLDATALOAD(0) ≫ 224</text>
<line x1="336" y1="52" x2="366" y2="52" class="fx-line" marker-end="url(#evm-ah)"/>
<rect x="370" y="24" width="140" height="56" rx="8" class="fx-hl"/><text x="440" y="46" text-anchor="middle" class="fx-t-b">= d09de08a ?</text><text x="440" y="66" text-anchor="middle" class="fx-t-sm">increment()</text>
<line x1="510" y1="52" x2="536" y2="52" class="fx-line-ok" marker-end="url(#evm-ah)"/><text x="523" y="44" text-anchor="middle" class="fx-t-ok">是</text>
<rect x="540" y="24" width="128" height="56" rx="8" class="fx-ok"/><text x="604" y="46" text-anchor="middle" class="fx-t-b">JUMP 0x1e</text><text x="604" y="66" text-anchor="middle" class="fx-t-sm">22,144 Gas</text>
<line x1="440" y1="80" x2="440" y2="112" class="fx-line-bad" marker-end="url(#evm-ah)"/><text x="448" y="100" class="fx-t-bad">否</text>
<rect x="370" y="116" width="140" height="56" rx="8" class="fx-hl"/><text x="440" y="138" text-anchor="middle" class="fx-t-b">= 06661abd ?</text><text x="440" y="158" text-anchor="middle" class="fx-t-sm">count()</text>
<line x1="510" y1="144" x2="536" y2="144" class="fx-line-ok" marker-end="url(#evm-ah)"/><text x="523" y="136" text-anchor="middle" class="fx-t-ok">是</text>
<rect x="540" y="116" width="128" height="56" rx="8" class="fx-ok"/><text x="604" y="138" text-anchor="middle" class="fx-t-b">JUMP 0x27</text><text x="604" y="158" text-anchor="middle" class="fx-t-sm">2,171 Gas</text>
<line x1="440" y1="172" x2="440" y2="204" class="fx-line-bad" marker-end="url(#evm-ah)"/><text x="448" y="192" class="fx-t-bad">否</text>
<rect x="370" y="208" width="140" height="44" rx="8" class="fx-bad"/><text x="440" y="235" text-anchor="middle" class="fx-t-b">REVERT</text>
<text x="524" y="226" class="fx-t-sm">未知函数：</text><text x="524" y="244" class="fx-t-sm">59 Gas，什么也不改</text>
<text x="12" y="120" class="fx-t-sm">每一次比较都是</text><text x="12" y="138" class="fx-t-sm fx-mono">DUP1 PUSH4 sel EQ</text><text x="12" y="156" class="fx-t-sm fx-mono">PUSH2 dest JUMPI</text><text x="12" y="184" class="fx-t-sm">——每检查一个函数</text><text x="12" y="202" class="fx-t-sm">花 22 Gas、占 11 字节</text>
</svg>
<figcaption>图 2 · 48 字节的 `counter` 合约的分发器，标出了引擎实测的跳转目标和每条路径的 Gas。Solidity 生成的是同样的模式；函数很多的合约，编译器可能把这串比较拆成二分查找来省 Gas。</figcaption>
</figure>

注意分发器*没*做的事：它从来看不到函数名。如果两个不同的签名恰好有相同的选择器，合约就分不清它们——这是个真实存在的风险，[[abi-calldata]] 会量一量它有多大。

### ③ Gas：每一步都有价格，以及内存为什么会变贵

定价遵循一条原则：**整个网络要花多少，就收多少**。算术 3–5 Gas（`ADD` 3、`MUL` 5、`PUSH0` 2）；哈希 30 Gas 加每个字 6；读存储在一笔交易里第一次要 2,100（“冷”访问，因为节点可能得去磁盘上取），之后每次 100（“热”访问）；新建一条存储记录要 20,000，因为每个节点都得永远保存它。一条事件日志花 \(375 + 375\,t + 8\,\ell\)，其中 \(t\) 是主题数、\(\ell\) 是数据字节数（见 [[events-logs]]）。部署合约花 32,000，外加每字节代码 200 Gas。

内存起初便宜，越用越贵。它在增长时收费，按目前为止碰到的 32 字节字数 \(a\) 计算：

$$
C_{\text{mem}}(a) = 3a + \left\lfloor \frac{a^{2}}{512} \right\rfloor
$$

其中 \(a\) 是以 32 字节为单位的内存大小（碰到的最高字节，向上取整），\(3a\) 是每个字 3 Gas 的线性部分，\(\lfloor a^2/512 \rfloor\) 是平方项——内存小的时候可以忽略，内存大了就占主导。一条让内存从 \(a_0\) 个字长到 \(a_1\) 个字的指令，支付 \(C_{\text{mem}}(a_1) - C_{\text{mem}}(a_0)\)。

> [!EXAMPLE] 千字节很便宜，兆字节不是
> 1 KiB 是 \(a = 32\) 个字：\(3 \times 32 + \lfloor 1{,}024/512 \rfloor = 96 + 2 = 98\) Gas。32 KiB 是 \(a = 1{,}024\)：\(3{,}072 + 2{,}048 = 5{,}120\) Gas——内存是 32 倍，价格是 52 倍。1 MiB 是 \(a = 32{,}768\)：\(98{,}304 + 2{,}097{,}152 = 2{,}195{,}456\) Gas，95% 是平方项。在单笔交易 \(2^{24}\) Gas 的上限下，一笔交易能碰到的内存永远不超过约 2.8 MiB。

::demo[evm-memory]

**两种停法。** `RETURN` 和 `REVERT` 都是干净地结束一次调用：都交回一段内存，也都退还这次调用没用完的 Gas。`REVERT` 还会撤销这次调用做过的一切状态改动，它的返回数据通常带着一条错误信息。除此之外的一切停止——Gas 耗尽、栈下溢或上溢、非法跳转、未定义的操作码、在只读调用里写状态——都是**异常停止**（exceptional halt）：改动被撤销，*而且*分给这次调用的 Gas 全部烧掉。正因为有这个差别，Solidity 代码出错时会带着信息回滚，而不是直接崩掉。

### ④ 合约之间的调用，以及预编译合约

合约之间用四个操作码互相调用。它们的区别在于：被调用的代码碰的是谁的存储，看到的调用者又是谁。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="CALL 与 DELEGATECALL 的对比">
<defs><marker id="evm-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-b">CALL：B 的代码作用在 B 的存储上</text>
<rect x="16" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="76" y="58" text-anchor="middle" class="fx-t-b">托管合约</text><rect x="28" y="70" width="96" height="30" rx="6" class="fx-box2"/><text x="76" y="90" text-anchor="middle" class="fx-t-sm">代码</text><rect x="28" y="110" width="96" height="30" rx="6" class="fx-box2"/><text x="76" y="130" text-anchor="middle" class="fx-t-sm">存储</text>
<line x1="136" y1="85" x2="200" y2="85" class="fx-line" marker-end="url(#evm-ah2)"/><text x="168" y="77" text-anchor="middle" class="fx-t-sm">CALL</text>
<rect x="204" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="264" y="58" text-anchor="middle" class="fx-t-b">USDC</text><rect x="216" y="70" width="96" height="30" rx="6" class="fx-hl"/><text x="264" y="90" text-anchor="middle" class="fx-t-sm">代码在运行</text><rect x="216" y="110" width="96" height="30" rx="6" class="fx-area-hl"/><text x="264" y="130" text-anchor="middle" class="fx-t-sm">存储被改</text>
<text x="16" y="182" class="fx-t-sm">在 USDC 里，msg.sender = 托管合约。</text>
<text x="16" y="200" class="fx-t-sm">STATICCALL：同上，但任何写操作</text>
<text x="16" y="218" class="fx-t-sm">都会让调用停下（用于只读函数）。</text>
<line x1="340" y1="14" x2="340" y2="236" class="fx-line-muted fx-dash"/>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">DELEGATECALL：B 的代码作用在 A 的存储上</text>
<rect x="356" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="416" y="58" text-anchor="middle" class="fx-t-b">代理合约 A</text><rect x="368" y="70" width="96" height="30" rx="6" class="fx-box2"/><text x="416" y="90" text-anchor="middle" class="fx-t-sm">代码</text><rect x="368" y="110" width="96" height="30" rx="6" class="fx-area-hl"/><text x="416" y="130" text-anchor="middle" class="fx-t-sm">存储被改</text>
<line x1="476" y1="85" x2="540" y2="85" class="fx-line-hl" marker-end="url(#evm-ah2)"/><text x="508" y="77" text-anchor="middle" class="fx-t-hl">DELEGATE</text>
<rect x="544" y="36" width="120" height="120" rx="10" class="fx-box"/><text x="604" y="58" text-anchor="middle" class="fx-t-b">逻辑合约 B</text><rect x="556" y="70" width="96" height="30" rx="6" class="fx-hl"/><text x="604" y="90" text-anchor="middle" class="fx-t-sm">代码在运行</text><rect x="556" y="110" width="96" height="30" rx="6" class="fx-box2"/><text x="604" y="130" text-anchor="middle" class="fx-t-sm">不受影响</text>
<path d="M604,158 C604,190 430,190 422,146" fill="none" class="fx-line-hl fx-dash" marker-end="url(#evm-ah2)"/>
<text x="356" y="206" class="fx-t-sm">msg.sender 和 msg.value 仍是</text>
<text x="356" y="222" class="fx-t-sm">最初调用者的：代理合约和</text>
<text x="356" y="238" class="fx-t-sm">库合约就是这样工作的。</text>
</svg>
<figcaption>图 3 · 同一段逻辑，两种上下文。用 CALL，被调用方的代码改的是被调用方的存储；用 DELEGATECALL，被调用方的代码是“借来的”，作用在调用方的存储上，就像调用方自己的代码一样。</figcaption>
</figure>

- **`CALL`** 在对方的上下文里运行对方的代码，还可以顺带发送 ETH。托管合约对 USDC 的 `transferFrom` 就是一次 `CALL`。
- **`STATICCALL`** 是不允许任何状态改动的 `CALL`；Solidity 调用别的合约的 `view` 函数时用它。
- **`DELEGATECALL`** 在*调用方的上下文*里运行别的合约的代码：用的是调用方的存储、余额、`msg.sender` 和 `msg.value`。可升级代理和共享库因此成为可能（见 [[deploy-upgrade]]），危险也由此而来。
- `CREATE` 和 `CREATE2` 让合约在内部部署新合约（见 [[deploy-upgrade]]）。

> [!WARN] 一次 DELEGATECALL 就能交出一切
> 通过 `DELEGATECALL` 到达的代码，可以改写调用方的*任何*一个插槽，包括记录“谁是所有者”或“逻辑在哪”的那个插槽。2017 年的 Parity 钱包冻结和 2025 年 2 月的 Bybit 被盗（约 14.4–15 亿美元）都是从这扇门进来的。在 Bybit 事件里，签名者批准的是屏幕上显示的一笔常规转账，但真正的载荷是一次 `delegatecall`，把多签钱包的逻辑换成了攻击者的。

被调用方最多能拿到多少 Gas？自 EIP-150（2016 年）起，一次调用最多转交调用方剩余 Gas 的**六十四分之六十三**：

$$
g_{\text{callee}} \le g_{\text{left}} - \left\lfloor \frac{g_{\text{left}}}{64} \right\rfloor
$$

其中 \(g_{\text{left}}\) 是调用那一刻调用方还剩的 Gas。每嵌套一层就扣下 1/64，所以 Gas 随深度按几何级数缩小：嵌套 100 层之后，最多只剩原来的 \((63/64)^{100} \approx 21\%\)。形式上的 1,024 层深度上限因此从来不是真正卡住的那一个——Gas 会先用完。这条规则还保证调用方总能留下一点 Gas 来处理失败的调用。

**预编译合约**（precompile）是固定地址上的“合约”，其逻辑直接内置在每个客户端里，因为用 EVM 字节码做同样的数学运算太贵了。截至 2026 年 9 月，主网上有：`0x01` **ecrecover**（从签名恢复出签名者地址，3,000 Gas——每一次 permit 和元交易背后都是它，见 [[signatures]]）、`0x02` SHA-256、`0x03` RIPEMD-160、`0x04` 恒等复制、`0x05` 模幂运算、`0x06`–`0x08` BN254 曲线运算（zk-SNARK 验证合约要用）、`0x09` BLAKE2、`0x0a` 为 blob 服务的 KZG 点求值、`0x0b`–`0x11` BLS12-381 运算（Pectra，2025 年 5 月），以及 **`0x100` P256VERIFY**（Fusaka，2025 年 12 月；6,900 Gas）。最后这个验证手机和电脑上通行密钥（passkey）产生的 P-256 签名，智能钱包能用指纹登录就靠它（见 [[account-abstraction]]）。

### ⑤ 一个 EVM，许多条链

EVM 已经成了加密世界里被复制最多的执行环境。Base、OP Mainnet、Arbitrum 等许多 L2，以及 BNB Chain、Avalanche 的 C 链等 L1，都运行 EVM 字节码。所以 HBR 编译一次，之后就能原封不动地部署到 Base Sepolia、Base 主网和其他 EVM 链上（见 [[deploy-token]]）。不过“兼容”有程度之分：

- **操作码相同，价格和附加功能不同。** L2 要额外收一笔把数据发布到 L1 的费用（见 [[rollups]]），有的还加了自己的预编译合约。比如 Base 在 Azul 升级（2026 年 5 月）中对齐了以太坊的 Osaka 规则，包括单笔交易 \(2^{24}\) Gas 的上限；它的 Beryl 升级（2026 年 6 月）又加入了一个基于预编译的原生代币标准 B20。把 Gas 数写死、或者依赖某条链特有预编译的合约，换一条链可能表现不同。
- **zkEVM** 用零知识证明来证明 EVM 的执行。按 Vitalik Buterin（维塔利克·布特林）的分类，从类型 1（与以太坊完全等价）一直到类型 4（把 Solidity 编译到另一台机器上）。差别体现在少用的操作码、预编译和 Gas 成本上（见 [[zk-rollups]]）。
- **并行 EVM**（如 Monad）在多个核心上执行同样的字节码，但结果必须和串行执行分毫不差（见 [[parallel-evms]]）。

> [!DEEP] 为什么这套设计如此保守
> 每一个操作码都是多个独立客户端实现要永远兑现的承诺，因为老合约永远不会停止运行。所以新操作码来得很慢（Fusaka 只加了一个：`CLZ`，数前导零比特，`PUSH1 1 CLZ` 得到 255），删掉旧行为更难。自 EIP-6780（2024 年）起，`SELFDESTRUCT` 只会转走合约的 ETH，不再删除代码（同一笔交易里刚创建的合约除外）；Glamsterdam 里的 EIP-8246 还会去掉它烧毁 ETH 的那个怪癖。

### ⑥ 现状（2026 年）：变了什么，没变什么

> [!FACT] 截至 2026 年 9 月的 EVM
> - **Fusaka**（2025 年 12 月 3 日上主网）加入了 `CLZ` 操作码（`0x1e`，EIP-7939）、`0x100` 处的 P-256 预编译（EIP-7951，6,900 Gas；L2 更早就通过 RIP-7212 以 3,450 Gas 提供）、单笔交易 \(2^{24}\) Gas 的上限（EIP-7825），以及模幂运算的界限和新价格（EIP-7823、EIP-7883）。
> - **EOF 被否决了。** “EVM 对象格式”（EVM Object Format）是讨论多年的字节码重构方案，带有经过验证的代码分段；它没能进入 Fusaka，也不在 Glamsterdam 和 Hegotá 里。Solidity 0.8.36（2026 年 7 月 9 日）删除了实验性的 EOF 后端。
> - **Glamsterdam 尚未上线。** 它计划 2026 年 10 月 6 日在 Sepolia 激活，主网目标是 2026 年第四季度，尚无日期。它会加入更深的栈访问（`SWAPN`/`DUPN`/`EXCHANGE`，EIP-8024）和 `SLOTNUM` 操作码（EIP-7843），允许 64 KiB 的合约（EIP-7954），并重新给状态访问定价（EIP-8037、EIP-8038）。以太坊基金会提醒：依赖写死的 Gas 数（比如 `transfer` 那 2,300 Gas 的津贴）的合约可能会出问题。
> - **更远的将来**：Vitalik 的《简化 L1》（Simplifying the L1，2025 年 5 月）提出长期可以用 RISC-V 取代 EVM。这是讨论中的想法，不是排了期的改动。

对开发者来说，要点是稳定：**2026 年运行雷米合约的那台机器，一条指令一条指令地，就是这一课描述的这一台**；任何改动都会提前很久宣布。

## @analogy
想象一位极其死板的办事员坐在公共大厅的一张桌前；世界各地的大厅里，还有一千位一模一样的办事员坐在一模一样的桌前。每位办事员有一根插便条的钉子（栈——只有最上面那张最好拿），一块办完事就擦掉的白板（内存），还有一整面墙上了锁、编了号的档案抽屉，属于办事员所在的那间办公室（存储）。顾客从桌上递过来一张写着指令的单子（calldata），外加一沓预付的邮票（Gas）。办事员照着办公室的规则手册（字节码）一行一行地办，每办一行就撕下几张邮票：加个数撕两张，打开一个抽屉撕一大沓，往新抽屉里放东西撕得更多。办完之后，递回一个答复（返回数据）和没用完的邮票。要是邮票用光了，或者规则写着“拒绝”，这次办事期间写在白板*和*抽屉里的一切都会被擦掉。

因为每位办事员拿着同一本规则手册、面对同一面抽屉墙，每个大厅最后的档案墙都一模一样。谁也不用信任哪一位办事员。

类比失效的地方：真的办事员会自己判断，EVM 不会。它逐字执行规则手册，连 bug 一起执行，你没法劝它别犯错。真的办事员干活快慢各不相同，而 EVM 的“邮票”在每台机器上度量的是同一种抽象的工作量——这也正是为什么 Gas 价格有时会跟不上硬件真实的难处，需要在 Glamsterdam 这样的升级里重新定价。

## @misconceptions
- **“EVM 运行的是 Solidity。”** —— 它运行的是字节码。Solidity、Vyper 等语言都编译成同一套操作码；机器从来看不到变量名、函数名或类型。
- **“数可以是负的，溢出会报错。”** —— EVM 的字是无符号的，模 \(2^{256}\) 静默回绕。溢出报错来自 Solidity 编译器（0.8 起）插入的检查，而不是机器本身。
- **“Gas 用完，交易就停在原地。”** —— 失败的调用做过的一切改动都会被撤销，分给它的 Gas 全部耗尽；只有 `REVERT` 会退还没用完的 Gas。
- **“内存和存储一样贵。”** —— 1 KB 内存约 100 Gas，调用结束就消失；一个新存储插槽要 20,000 Gas（冷访问 22,100），而且永远存在。两者承担的负担完全不同，定价也完全不同。
- **“`DELEGATECALL` 只是更便宜的 `CALL`。”** —— 它用你自己的存储和身份去运行别人的代码。用得不小心，那段代码就能改写你拥有的一切。

## @takeaways
- EVM 是一台 256 位的栈式机器：操作码弹出和压入字；内存、存储、瞬时存储、calldata 和返回数据都通过专门的操作码访问。
- 每条指令在运行前先付 Gas；Gas 保证每次执行都会结束，并按每一步给所有节点带来的负担定价。
- 循环就是跳转，函数就是一个比较 4 字节选择器的分发器；机器从来看不到名字和类型。
- 内存对 \(a\) 个字收取 \(3a + \lfloor a^2/512 \rfloor\) Gas，所以按 KB 算很便宜，按 MB 算贵得离谱。
- `CALL` 在被调用方的上下文里运行代码，`DELEGATECALL` 在调用方的上下文里运行；ecrecover（`0x01`）、P-256（`0x100`）等预编译合约原生提供繁重的密码学运算。
- 截至 2026 年 9 月，EVM 是 Fusaka/Osaka 版本（带 `CLZ` 和 P-256）；EOF 被否决，Glamsterdam 的改动尚未上线。

## @quiz
1. 栈是空的。EVM 执行 `PUSH1 2`、`PUSH1 3`、`SUB`。现在栈顶是什么？
   - [x] 1，因为 `SUB` 用栈顶减去它下面那一项
   - [ ] \(2^{256} - 1\)，因为 \(2 - 3\) 回绕了
   - [ ] 5，因为两个值被合在一起
   - [ ] 什么也没有：栈里只有两项时 `SUB` 会失败
   > 栈顶是 `a`，下一项是 `b`，`SUB` 压入 \(a - b = 3 - 2 = 1\)。换个顺序压栈（`PUSH1 3 PUSH1 2 SUB`）算的就是 \(2 - 3\)，会回绕成 \(2^{256} - 1\)：EVM 没有负数。
2. 用 1 KiB 内存要 98 Gas。用 32 KiB 大约要多少？
   - [ ] \(32 \times 98 = 3{,}136\) Gas，因为内存按字计价
   - [ ] 98 Gas，因为第一次扩展之后内存就免费了
   - [x] 5,120 Gas，因为平方项开始起作用
   - [ ] 2,195,456 Gas，因为内存和存储一样计价
   > \(a = 1{,}024\) 个字：\(3 \times 1{,}024 + \lfloor 1{,}024^2/512 \rfloor = 3{,}072 + 2{,}048 = 5{,}120\)。光是线性部分只有 3,072；平方项又加了三分之二，到了兆字节级别就占主导（2,195,456 是 1 MiB 的价格）。
3. 一个代理合约用 `DELEGATECALL` 运行逻辑合约的 `setOwner`。哪个合约的存储插槽会改变？
   - [ ] 逻辑合约的，因为运行的是它的代码
   - [x] 代理合约的，因为被委托的代码作用在调用方的存储上
   - [ ] 两个都变，因为 EVM 会让它们保持同步
   - [ ] 都不变，因为 `DELEGATECALL` 是只读的
   > `DELEGATECALL` 借用代码，但保留调用方的上下文：它的存储、余额、`msg.sender` 和 `msg.value`。代理合约就是这样工作的，这也是恶意的委托目标能改写代理任何一个插槽的原因。
4. 有人用未知选择器 `0x12345678` 调用 `counter` 合约。会发生什么？
   - [ ] EVM 会在代码里搜索名字相近的函数
   - [ ] 调用以“非法操作码”停止，烧掉全部 Gas
   - [ ] 运行 `count()`，因为它是默认函数
   - [x] 分发器找不到匹配，执行 `REVERT`：什么也不变，用掉 59 Gas，其余退回
   > 分发器把选择器和 `0xd09de08a`、`0x06661abd` 比较，都不匹配，于是走到 `PUSH0 PUSH0 REVERT`。`REVERT` 会撤销改动，但和异常停止不同，它会退还没用完的 Gas。
5. EVM 为什么要给每条指令计 Gas，而不是简单地限制一个区块能运行多久？
   - [ ] 因为矿工按指令条数领报酬
   - [x] 因为节点无法事先判断任意代码会不会停，所以每一步都必须预付，预算用完执行就结束
   - [ ] 因为 Gas 让存储更便宜
   - [ ] 因为每台机器的时钟不同，所以 Gas 只是个没有实际作用的计量单位
   > 一般而言，程序会不会停是不可判定的。Gas 让每次运行都是有限的，并让发送者为所有节点所做的工作付费。按时间限制还会让快机器和慢机器得出不同的结果，破坏共识。

## @further
- [EVM 简介（ethereum.org）](https://ethereum.org/en/developers/docs/evm/) —— 关于这台机器、它的数据区和操作码的官方概述。
- [evm.codes](https://www.evm.codes/) —— 每个操作码和预编译合约的交互式参考，附 Gas 规则和练习场。
- [以太坊执行层规范（GitHub）](https://github.com/ethereum/execution-specs) —— 可执行的 Python 规范，按分叉逐一列出；本课的教学 EVM 以它为准。
- [以太坊黄皮书](https://ethereum.github.io/yellowpaper/paper.pdf) —— 形式化定义，包括内存成本函数 \(C_{\text{mem}}\)。
- [EIP-7939：CLZ 操作码](https://eips.ethereum.org/EIPS/eip-7939) 与 [EIP-7951：P-256 预编译](https://eips.ethereum.org/EIPS/eip-7951) —— Fusaka 对 EVM 的两项新增。
- [EIP-150](https://eips.ethereum.org/EIPS/eip-150) —— 子调用转交 Gas 的 63/64 规则。

## @next
单步执行器里，往空插槽 `SSTORE` 一次要 22,100 Gas，紧接着把同一个插槽读回来却只要 100；代币的余额住在一些奇怪的 32 字节地址上。Solidity 到底把每个变量放在哪里？为什么写存储是合约做的最贵的事？[[storage-layout]] 一并回答。
