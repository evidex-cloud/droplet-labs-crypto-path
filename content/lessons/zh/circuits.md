---
id: circuits
prereqs: zk-intuition
demo: circuits
---

# 从程序到电路：算术化与 R1CS

## @hook
证明系统读不懂 Python、Solidity 或 Rust。它只会检查一种东西：有限域上的方程。所以每个程序都得先被拍平成方程：\(x^3 + x + 5 = 35\) 变成四条小约束，一次正确的运行变成“一个多项式能整除另一个”。漏掉一条方程，证明就会为一个谎言盖章。

## @bridge
[[zk-intuition]] 证明的是一个精心挑选的事实——知道一个离散对数——用的是专门为它设计的协议。Harbor 需要的是“年满 18 岁并且拥有一艘船”，Rollup 需要的是“这一批 EVM 交易执行正确”（见 [[zk-rollups]]）。谁也不可能为每个陈述都设计一套新协议。通用的办法叫**算术化**（arithmetization）：把任意计算变成一组方程，再为“一组方程”造一套证明系统。这一课落在第 ② 个观念：验证——它讲清楚零知识证明到底在检查什么。

## @intuition
想想老师怎样批改一道长长的计算题。老师不会从头重算一遍。学生把每一行中间结果都写下来，老师检查每一行是否由前面几行推出：“第 3 行 = 第 1 行 × 第 2 行”，“第 4 行 = 第 3 行 + 5”。每一行都对，最后一行写着 35，答案就对了。

**电路**（circuit）正是这张检查单，只不过写成了方程。拿 Vitalik Buterin（维塔利克·布特林）在 2016 年用来讲解 SNARK 的陈述来说：*“我知道一个 \(x\)，使得 \(x^3 + x + 5 = 35\)。”*（答案是 \(x = 3\)，不过假装它是个秘密。）先把表达式**拍平**（flattening）成每步至多一次乘法的若干步：

1. \(\text{sym}_1 = x \cdot x\)
2. \(y = \text{sym}_1 \cdot x\)
3. \(\text{sym}_2 = y + x\)
4. \(\text{out} = \text{sym}_2 + 5\)

每一步是一个**门**（gate），每个门变成一条**约束**（constraint）——一个必须成立的等式。证明者填好的“草稿纸”就是**见证**：每根导线上的值，\(x = 3\)、\(\text{sym}_1 = 9\)、\(y = 27\)、\(\text{sym}_2 = 30\)、\(\text{out} = 35\)。验证方检查这些方程，并检查 \(\text{out}\) 等于公开声明的 35。别的都不管：没有循环、没有内存、没有指令指针，只有一个问题——“这些数满足这些方程吗？”

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="x 的立方加 x 加 5 被拍平成四个门，导线上标着见证的值">
<defs><marker id="circuits-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="92" width="80" height="44" rx="8" class="fx-btc"/>
<text x="60" y="112" text-anchor="middle" class="fx-t-b">x = 3</text>
<text x="60" y="128" text-anchor="middle" class="fx-t-sm">私密</text>
<circle cx="170" cy="60" r="24" class="fx-box"/><text x="170" y="66" text-anchor="middle" class="fx-t-b">×</text>
<circle cx="290" cy="60" r="24" class="fx-box"/><text x="290" y="66" text-anchor="middle" class="fx-t-b">×</text>
<circle cx="410" cy="114" r="24" class="fx-box"/><text x="410" y="120" text-anchor="middle" class="fx-t-b">+</text>
<circle cx="530" cy="114" r="24" class="fx-box"/><text x="530" y="120" text-anchor="middle" class="fx-t-b">+5</text>
<rect x="590" y="92" width="80" height="44" rx="8" class="fx-hl"/>
<text x="630" y="112" text-anchor="middle" class="fx-t-b">35</text>
<text x="630" y="128" text-anchor="middle" class="fx-t-sm">公开</text>
<path d="M100,104 L146,68" class="fx-line" marker-end="url(#circuits-ah)"/>
<path d="M100,110 C130,100 140,80 150,76" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="194" y1="60" x2="262" y2="60" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="228" y="50" text-anchor="middle" class="fx-t-hl">sym₁ = 9</text>
<path d="M100,122 C180,150 240,120 272,78" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="312" y1="70" x2="388" y2="104" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="360" y="72" class="fx-t-hl">y = 27</text>
<path d="M100,130 C200,190 330,170 388,126" fill="none" class="fx-line" marker-end="url(#circuits-ah)"/>
<line x1="434" y1="114" x2="502" y2="114" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="468" y="104" text-anchor="middle" class="fx-t-hl">sym₂ = 30</text>
<line x1="554" y1="114" x2="586" y2="114" class="fx-line-hl" marker-end="url(#circuits-ah)"/>
<text x="170" y="24" text-anchor="middle" class="fx-t-sm">门 1</text>
<text x="290" y="24" text-anchor="middle" class="fx-t-sm">门 2</text>
<text x="410" y="160" text-anchor="middle" class="fx-t-sm">门 3</text>
<text x="530" y="160" text-anchor="middle" class="fx-t-sm">门 4</text>
<text x="340" y="214" text-anchor="middle" class="fx-t-sm">见证 w = [1, x, out, sym₁, y, sym₂] = [1, 3, 35, 9, 27, 30]</text>
</svg>
<figcaption>图 1 · 拍平。程序变成四个门，一次运行变成导线上的数字。验证方从不重跑任何东西：它只检查每个门的方程对这些数字成立，以及输出导线上的值等于公开的 35。</figcaption>
</figure>

还有两个想法，把图补完整。

**一切都活在有限域里。** 这些数不是普通整数，而是 \(\mathbb{F}_p\) 的元素——模一个素数 \(p\) 的整数，你在 [[signatures]] 讲椭圆曲线时见过。有限域给了你除法（每个非零数都有逆元）和固定大小的数，证明系统离不开这两样。代价是算术会“回绕”：在 \(\mathbb{F}_{97}\) 里，\(15 - 18 = 94\)。以太坊的 SNARK 预编译用的是 BN254 标量域，一个 254 位的素数，回绕发生在很远的地方，但它依然会发生，而且会造成真实的漏洞。

**程序失去了控制流。** 电路里没有“如果”，也没有循环。分支变成算术：“若 \(b\) 则 \(u\) 否则 \(v\)”写作 \(b \cdot u + (1 - b) \cdot v\)，再加一条约束 \(b(b-1) = 0\)，逼 \(b\) 只能是 0 或 1。循环按固定的最大次数展开。成本也颠倒过来：一次乘法是一条约束，而“年龄 ≥ 18”这样的比较要先把数拆成二进制位，每一位一条约束。

> [!THINK] 在电路里，哪个更便宜：两个 254 位的数相乘，还是检查一个数不超过 255？
> 先猜，再点开答案。
> ---
> 乘法。它只要一条约束，因为域本身就会乘。“不超过 255”意味着要证明这个数是 8 个二进制位之和：8 条约束说每一位是 0 或 1，再加 1 条说它们加起来等于这个数。为普通 CPU 设计的哈希函数满是位运算，要几千到几万条约束；整个 Tornado Cash 的提款电路约 28,000 条。所以零知识系统偏爱纯粹由域运算构成的“SNARK 友好”哈希，[[zkvms]] 也会为常用操作加专门的查找表。

> [!REMI] Harbor 的第一个电路
> 雷米请了一位外包开发者，为 Harbor 杯的门禁写资格检查。初稿只有几行：把玩家年龄作为私密输入，算 \(d = \text{age} - 18\)，再证明 \(d\) 能用 8 位二进制表示——也就是在 0 到 255 之间，因而不是负数。它能编译，测试全过；到了第 ⑥ 部分，15 岁的马洛里大摇大摆地走了进去。

这一课拆成六块：

- ① 有限域上的算术电路
- ② R1CS：每条约束都是三个矩阵里的一行
- ③ 从 R1CS 到 QAP：四次检查变成一个多项式恒等式
- ④ PLONK 式电路：带选择子的门、导线与查找表
- ⑤ 电路语言：Circom、Noir、Halo2
- ⑥ 约束不足与模回绕：经典漏洞

## @mechanics

### ① 有限域上的算术电路

\(\mathbb{F}_p\) 上的**算术电路**，是由加法门和乘法门组成的有向图，外加常数和输入导线。一个**陈述**把某些导线定为公开的（输出 35），其余留作私密的（输入 \(x\)）。证明者声称：*存在一组对所有导线的赋值，使每一个门都成立。*这组赋值就是见证。

为什么用素数域而不用整数？证明系统要把导线上的值编码进多项式和曲线点，这需要精确的除法和有界的大小。域的大小还决定了一次随机检查会漏掉多少（见 [[snarks-starks]] 里的 Schwartz–Zippel 界），所以真实系统用很大或结构特殊的素数：

| 域 | 大小 | 用在 |
|---|---|---|
| \(\mathbb{F}_{97}\) | 7 位 | 本课程的例子（小到能打印出来） |
| BN254 标量域 | 254 位 | 以太坊上的 Groth16 和 PLONK 验证合约（预编译 `0x06`–`0x08`） |
| BLS12-381 标量域 | 255 位 | Zcash、以太坊 blob 的 KZG 承诺 |
| Goldilocks、BabyBear、Mersenne-31 | 64、31、31 位 | 基于 STARK 的 zkVM，用域的大小换速度 |

> [!EXAMPLE] 两个域里的模回绕
> 一个 15 岁的人，“年龄减 18”：在 \(\mathbb{F}_{97}\) 里，\(15 - 18 \equiv 94\)。在 BN254 域里，\(15 - 18 \equiv r - 3\)，一个 77 位的数。两者都不是负数，因为域里根本没有“负”。一个检查“\(d\) 小不小”的电路，必须精确地说清楚什么叫*小*——这就是第 ⑥ 部分的全部故事。

### ② R1CS：每条约束都是三个矩阵里的一行

第一种被广泛使用的电路格式是**秩一约束系统**（rank-1 constraint system，R1CS），Groth16 和 Circom 都用它。把每根导线放进一个见证向量 \(\mathbf{w}\)，第一项是常数 1。每条约束都说：*（导线的线性组合）×（导线的线性组合）=（导线的线性组合）*。把系数叠成三个矩阵，整个电路就是

$$
(A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}
$$

其中 \(\mathbf{w}\) 是见证向量；\(A\)、\(B\)、\(C\) 是 \(m \times n\) 矩阵（\(m\) 条约束、\(n\) 根导线），每一行挑出一条约束的三个线性组合；\(\circ\) 表示逐项相乘。“秩一”指的是每一行只有一个乘积。

对我们的电路，\(\mathbf{w} = [1, x, \text{out}, \text{sym}_1, y, \text{sym}_2] = [1, 3, 35, 9, 27, 30]\)，各行是：

| 行 | 门 | \(A_i\) | \(B_i\) | \(C_i\) | 代入 \(x = 3\) 检查 |
|---|---|---|---|---|---|
| 1 | \(\text{sym}_1 = x \cdot x\) | [0,1,0,0,0,0] | [0,1,0,0,0,0] | [0,0,0,1,0,0] | \(3 \times 3 = 9\) ✓ |
| 2 | \(y = \text{sym}_1 \cdot x\) | [0,0,0,1,0,0] | [0,1,0,0,0,0] | [0,0,0,0,1,0] | \(9 \times 3 = 27\) ✓ |
| 3 | \(\text{sym}_2 = y + x\) | [0,1,0,0,1,0] | [1,0,0,0,0,0] | [0,0,0,0,0,1] | \(30 \times 1 = 30\) ✓ |
| 4 | \(\text{out} = \text{sym}_2 + 5\) | [5,0,0,0,0,1] | [1,0,0,0,0,0] | [0,0,1,0,0,0] | \(35 \times 1 = 35\) ✓ |

第 3、4 行说明了一件有用的事：加法就是“乘以 1”。在 R1CS 里加法几乎免费，因为一整个线性组合都能塞进同一行；真实的编译器会把它们并进相邻的行，或者直接消掉。真正花钱的是乘法的个数。下面这个迷你编译器按“每个运算一个门”拍平任意表达式，好让你看清结构；注意 \((x + 1)^8\) 这样拍平要 7 次乘法，而反复平方只要 3 次。

::demo[circuits-compile]

### ③ 从 R1CS 到 QAP：四次检查变成一个多项式恒等式

四条约束逐行检查不成问题，一个以太坊区块里的几百万条就没希望了。**二次算术程序**（quadratic arithmetic program，QAP）把所有行打包进多项式。把第 \(i\) 行对应到点 \(x = i\)。对每根导线 \(j\)，把 \(A\) 的那一列插值成多项式 \(A_j(x)\)，使它在 \(x = i\) 处取值 \(A_{ij}\)（拉格朗日插值，也就是 [[data-availability]] 里 Reed–Solomon 编码背后的工具）；\(B\) 和 \(C\) 同理。再按见证加权：

$$
A(x) = \sum_{j} w_j A_j(x), \quad B(x) = \sum_{j} w_j B_j(x), \quad C(x) = \sum_{j} w_j C_j(x)
$$

其中 \(w_j\) 是第 \(j\) 根导线的值。在 \(x = i\) 处，\(A(i)B(i) - C(i)\) 恰好就是第 \(i\) 行的检查。所以*所有行都成立*，当且仅当 \(A(x)B(x) - C(x)\) 在 \(x = 1, 2, 3, 4\) 处都为零，也就是能被**消失多项式**（vanishing polynomial）\(Z(x) = (x-1)(x-2)(x-3)(x-4)\) 整除：

$$
A(x)\,B(x) - C(x) = H(x)\,Z(x)
$$

其中 \(H(x)\) 是证明者算出并（以承诺的形式）交出的**商多项式**。一个整除关系，就承载了全部 \(m\) 条约束。

> [!EXAMPLE] 在 \(\mathbb{F}_{97}\) 上的具体数字
> 取 \(\mathbf{w} = [1, 3, 35, 9, 27, 30]\)，用课程引擎计算：
> $$
> \begin{aligned}
> A(x) &= 11x^3 + 87x^2 + 56x + 43 \\
> B(x) &= 33x^3 + 92x^2 + 75x + 94 \\
> C(x) &= 19x^3 + 24x^2 + 7x + 56 \\
> Z(x) &= x^4 + 87x^3 + 35x^2 + 47x + 24 \\
> H(x) &= 72x^2 + 44x + 61 \quad (\text{余式 } 0)
> \end{aligned}
> $$
> 这些就是 Vitalik 2016 年那些有理系数多项式模 97 之后的样子。Vitalik 的商是 \(H = -3.444x^2 + 17.055x - 3.666\)，即 \(-\tfrac{31}{9}x^2 + \tfrac{307}{18}x - \tfrac{11}{3}\)，每个分数都约化成上面的一个系数：\(-\tfrac{31}{9} \equiv 72\)，\(\tfrac{307}{18} \equiv 44\)，\(-\tfrac{11}{3} \equiv 61 \pmod{97}\)。在 \(x = 5\) 处抽查：\(A(5)B(5) - C(5) = 90 \times 7 - 59 = 571 \equiv 86\)，而 \(H(5)Z(5) = 44 \times 24 = 1{,}056 \equiv 86\)。相等。
>
> 再看一个拿 \(x = 4\) 却仍声称 35 的作弊者：第 1–3 行成立（16、64、68），第 4 行说 \(68 + 5 = 73 \ne 35\)。用 \(Z(x)\) 去除，留下余式 \(71x^3 + 59x^2 + 5x + 59 \ne 0\)；在 \(x = 5\) 处，两边分别是 50 和 92。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="示意：诚实的 T(x) 在 x = 1、2、3、4 处过零；作弊者的在 x = 4 处没过零">
<defs><marker id="circuits-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="120" x2="640" y2="120" class="fx-axis" marker-end="url(#circuits-ah2)"/>
<text x="630" y="140" text-anchor="end" class="fx-t-sm">x</text>
<line x1="140" y1="114" x2="140" y2="126" class="fx-line"/><text x="140" y="142" text-anchor="middle" class="fx-t-sm">1</text>
<line x1="260" y1="114" x2="260" y2="126" class="fx-line"/><text x="260" y="142" text-anchor="middle" class="fx-t-sm">2</text>
<line x1="380" y1="114" x2="380" y2="126" class="fx-line"/><text x="380" y="142" text-anchor="middle" class="fx-t-sm">3</text>
<line x1="500" y1="114" x2="500" y2="126" class="fx-line"/><text x="500" y="142" text-anchor="middle" class="fx-t-sm">4</text>
<path d="M80,30 C110,90 125,120 140,120 C170,120 200,40 260,120 C300,190 340,180 380,120 C420,60 460,70 500,120 C520,150 560,200 600,210" fill="none" class="fx-line-ok"/>
<path d="M380,120 C420,40 470,30 500,58 C520,80 560,120 600,150" fill="none" class="fx-line-bad fx-dash"/>
<circle cx="140" cy="120" r="5" class="fx-fill-green"/><circle cx="260" cy="120" r="5" class="fx-fill-green"/><circle cx="380" cy="120" r="5" class="fx-fill-green"/><circle cx="500" cy="120" r="5" class="fx-fill-green"/>
<circle cx="500" cy="58" r="5" class="fx-fill-red"/>
<text x="512" y="52" class="fx-t-bad">作弊者：T(4) ≠ 0</text>
<text x="60" y="20" class="fx-t-ok">诚实的 T(x) = A·B − C：在每个约束点上都为零</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">在 1、2、3、4 处为零 ⇔ 能被 Z(x) = (x−1)(x−2)(x−3)(x−4) 整除</text>
</svg>
<figcaption>图 2 · 在实数上画的示意（真实的运算是模 \(p\) 的）。每个约束点都是 \(T(x) = A(x)B(x) - C(x)\) 必须为零的地方。诚实的见证让 \(T\) 成为 \(Z\) 的倍数；作弊者的 \(T\) 至少漏掉一个根，于是不存在满足 \(T = H \cdot Z\) 的多项式 \(H\)。</figcaption>
</figure>

这为什么是进步？因为多项式恒等式可以只在**一个随机点**上检验。两个不同的 \(d\) 次多项式至多在 \(d\) 个点上相等，所以验证方在一个巨大的域里随机取一个 \(\tau\)，若两边在 \(\tau\) 处相等，恒等式几乎一定成立。把这次单点检查“蒙着眼”放进椭圆曲线点里做，让证明者没法瞄准 \(\tau\)——这就是 Groth16 的核心。下面的工作台把 \(\tau\) 摊开给你看：

::demo[circuits]

### ④ PLONK 式电路：带选择子的门、导线与查找表

R1CS 每一行只有一种形状。**PLONK**（2019 年）及其后继——统称 **PLONK 式**（PLONKish）算术化——每一行都用同一个通用的门方程，由固定的**选择子**（selector）来切换：

$$
q_L\,a + q_R\,b + q_O\,c + q_M\,a\,b + q_C = 0
$$

其中 \(a\)、\(b\)、\(c\) 是这一行的左输入、右输入和输出导线；选择子 \(q_L, q_R, q_O, q_M, q_C\) 是在构造电路时就定好的常数：\((q_M, q_O) = (1, -1)\) 构成乘法门，\((q_L, q_R, q_O) = (1, 1, -1)\) 构成加法门，\(q_C\) 用来加常数。我们的陈述变成五行：

| 行 | 门 | \(a, b, c\) | 选择子 | 值 |
|---|---|---|---|---|
| 1 | 乘法 | 3, 3, 9 | \(q_M = 1,\ q_O = -1\) | \(9 - 9 = 0\) ✓ |
| 2 | 乘法 | 9, 3, 27 | \(q_M = 1,\ q_O = -1\) | 0 ✓ |
| 3 | 加法 | 27, 3, 30 | \(q_L = q_R = 1,\ q_O = -1\) | 0 ✓ |
| 4 | 加常数 5 | 30, 0, 35 | \(q_L = 1,\ q_O = -1,\ q_C = 5\) | \(30 - 35 + 5 = 0\) ✓ |
| 5 | 公开输出 | 35, 0, 0 | \(q_L = 1,\ q_C = -35\) | 0 ✓ |

光有门还不够：还没有任何东西说明第 1 行输出的那个 9，就是进入第 2 行的那个 9。**复制约束**（copy constraint，即“接线”）补上的正是这一点，这里一共七个等式，比如 \(a_1 = b_1 = b_2 = b_3\)（\(x\) 的每一次使用）和 \(c_1 = a_2\)。PLONK 用一个置换论证一次性证明它们全部成立。

两项扩展让 PLONK 式系统成了主流。**自定义门**多加一些项（比如哈希轮函数里的 \(a^5\)），让一行干更多的活。**查找论证**（lookup argument；plookup 2020 年、LogUp 2022 年、Lasso 2023 年）证明“这个值出现在一张固定的表里”：范围检查“\(d\) 在 0 到 255 之间”变成对表 \(\{0, \dots, 255\}\) 的一次查找，而不是九条约束；zkVM 用查找来实现整条 CPU 指令（见 [[zkvms]]）。

### ⑤ 电路语言：Circom、Noir、Halo2

没人手写矩阵。主流工具有三类：

- **Circom**（iden3）：一门由*信号*（signal）和*模板*（template）构成的语言，编译成 R1CS，通常经 snarkjs 用 Groth16 或 PLONK 证明。Tornado Cash 的电路就是用它写的。
- **Noir**（Aztec）：一门类似 Rust 的语言，编译成一种中间形式（ACIR），再交给可插拔的后端证明，比如 Aztec 的 UltraHonk。ZKPassport 的护照电路就是用 Noir 写的。
- **Halo2**（Zcash）：一个写 PLONK 式电路的 Rust 库，支持自定义门和查找，用在 Zcash 的 Orchard 池里。

下面是那个三次方程陈述的 Circom 写法（示意，未在本课程环境中编译）：

```circom
pragma circom 2.1.0;

// Prove knowledge of x with x^3 + x + 5 = out (out is public)
template Cubic() {
    signal input x;       // private input: the witness
    signal output out;    // public: the verifier plugs in 35
    signal x2;
    signal x3;
    x2 <== x * x;         // constraint: x2 = x * x
    x3 <== x2 * x;        // constraint: x3 = x2 * x
    out <== x3 + x + 5;   // linear: no multiplication needed
}

component main = Cubic();
```

运算符 `<==` 同时做两件事：为见证算出值，*并且*把这个等式加为约束。Circom 还有一个 `<--`，它只算值、不加约束。这个运算符有正当的用途——有些值（比如二进制拆分或求逆）容易检查、却很难只用域运算算出来——而第 ⑥ 部分那个经典漏洞，正是它造成的。

> [!DEEP] 电路与 zkVM
> 手写电路是证明一个固定陈述最快的办法：一次护照检查或一次隐私池提款，可能只有几万条约束。对以太坊客户端这样又大又常变的程序，业界转向了 **zkVM**：一个一次性实现整颗 CPU（通常是 RISC-V）的电路，于是普通的 Rust 程序不用写任何约束就能被证明（见 [[zkvms]]）。代价是开销：zkVM 每执行一条指令，都要为整颗 CPU 付费。

### ⑥ 约束不足与模回绕：经典漏洞

证明只说明*约束*成立。如果约束允许一个程序员从没打算允许的见证，证明就会为它盖章。这叫**约束不足的电路**（under-constrained circuit），是零知识领域的经典漏洞。下面是 Harbor 年龄门禁的初稿：

```circom
// fragment: Harbor's age gate, first draft (BUGGY)
signal input age;               // private
signal d;
signal bits[8];
d <== age - 18;
for (var i = 0; i < 8; i++) {
    bits[i] <-- (d >> i) & 1;   // computed, NOT constrained
}
var sum = 0;
for (var i = 0; i < 8; i++) {
    sum += bits[i] * (1 << i);
}
d === sum;                      // the sum is constrained ...
// ... but nothing forces each bit to be 0 or 1. Missing:
// bits[i] * (bits[i] - 1) === 0;
```

诚实的证明者会把每一位都填对，一切看起来都没问题。但验证方只检查方程，而 15 岁的马洛里可以随意挑选见证。马洛里令 \(d = 15 - 18 = r - 3\)（一个巨大的域元素），\(\text{bits}_0 = d\)，其余各位都填 0。各位之和等于 \(d\)，关于这些位的唯一一条约束成立，门就开了。（在最终的门禁里，年龄并不是随便填的输入：它来自一份由签发方签名的凭证，电路还会检查这个签名，见 [[zk-apps]]。这里只单独看范围检查，因为漏洞就出在这里。）

修复办法是给每一位补上缺失的布尔约束：

$$
b_i\,(b_i - 1) = 0 \quad \text{对 } i = 0, \dots, n-1, \qquad d = \sum_{i=0}^{n-1} 2^i\, b_i
$$

其中 \(b_i\) 是各个二进制位，\(n\) 是位数（这里是 8）。第一个方程在域里只有两个解：0 和 1。实践中应当用经过审计的组件，比如 circomlib 的 `Num2Bits`，它把两行都包含了。

第二个陷阱藏在 \(n\) 的选择里。范围检查证明的是*作为域元素*的 \(0 \le d < 2^n\)。只有当 \(2^n\) 远小于 \(p\) 时，这才等于“不是负数”。在 BN254 上用 8 位是安全的；在 \(\mathbb{F}_{97}\) 上用 7 位就不安全：\(2^7 = 128 > 97\)，于是 \(15 - 18 \equiv 94 = 1011110_2\) 能用 7 个完全诚实的二进制位写出来，15 岁的人也过关了。两个漏洞都亲手试试：

::demo[circuits-underconstrained]

> [!WARN] 可靠性漏洞真实而频繁
> zkSecurity 公开的 zkbugs 目录收录了 139 个可复现的电路漏洞，约束不足的信号是其中反复出现的模式。漏洞也会进入生产级的证明系统：2026 年，SP1 的一个指令漏洞被一致性测试发现；2026 年 8 月，Aztec 披露了其 Alpha V5 网络中的一个严重可靠性缺陷。防御手段按成本从低到高：使用经过审计的组件、逐个审查每一处 `<--`、用故意错误的见证做测试、对守护最多价值的电路做形式化验证。

> [!FACT] 2026 年的电路
> - 对小而固定的陈述，R1CS 加 Groth16 依然常见，因为它的证明在以太坊上最小、验证最便宜（见 [[snarks-starks]]）。
> - 带查找表的 PLONK 式系统（Halo2、UltraHonk 等）主导了较新的应用电路；基于 STARK 的 zkVM 用自己的表格格式（AIR），主导了大型程序。
> - 以太坊基金会支持的 Verified-zkEVM 等项目用 Lean 这样的证明助手证明电路的正确性；形式化验证正在从研究走向实践。

## @analogy
电路就像一张**报税表**。空白表格就是电路：一行行编好号，旁边印着规则，“第 3 行 = 第 1 行 × 第 2 行”，“第 4 行 = 第 3 行 + 5”。你填好的那一份就是见证。审计员从不看你的收据，也不重算你的账；审计员只检查每一行是否遵守印在旁边的规则，以及最后一行是否等于你申报的数。

对应关系很贴切。每一行是导线，印好的规则是约束，申报的总数是公开输出，而你的收据是审计员永远看不到的私密输入。少印了一条规则的表格，就是约束不足的电路：如果第 7 行没有规则，你往那里填什么数都行，审计照样通过。聪明的表格会在一行里塞进好几条规则，这就是 PLONK 的选择子；有的规则写着“这一行必须和官方表格里的某个值一致”，这就是查找。

类比在两处失效，而这两处都很要紧。第一，表格的算术是模一个素数的，所以“负数”其实是一个巨大的正数，“这一行很小”这样的规则必须一位一位地写清楚。第二，真实的审计员逐行检查；SNARK 审计员一次检查所有行——在一个随机点上检验一个多项式恒等式——所以表格可以有几百万行，审计仍然只要几毫秒。

## @misconceptions
- **“电路是一块硬件。”** —— 在零知识里，电路是有限域上的一组方程。没有任何东西被焊接或被时钟驱动；“门”和“导线”只是乘法和变量的名字。
- **“电路里每种运算的成本都差不多。”** —— 乘法和加法很便宜（加法几乎免费）；比较、位运算和为 CPU 设计的哈希都很贵，因为它们必须被拆成二进制位。SNARK 友好的哈希和查找表正是为此而生。
- **“证明通过了，程序就一定运行正确。”** —— 证明说明的是*约束*成立。约束不足的电路会接受程序员从没打算接受的见证，而证明会忠实地为它们盖章。
- **“减到零以下会得到一个负数。”** —— \(\mathbb{F}_p\) 里没有负数：\(15 - 18\) 会回绕成 \(p - 3\)。范围检查的位数必须远小于域的位数。
- **“R1CS 是写电路的唯一方式。”** —— R1CS 只是一种格式。带查找表的 PLONK 式门、STARK 用的 AIR 表格和更新的形式同时存在，而 zkVM 把格式藏在了普通的编程语言后面。

## @takeaways
- 算术化把一段计算变成 \(\mathbb{F}_p\) 上的方程；证明者的见证是每根导线的值，验证方检查的是方程，不是代码。
- R1CS 把每条约束写成一行：\((A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}\)；乘法要花成本，加法几乎免费。
- QAP 把各行插值成多项式，所有约束成立恰好等价于 \(A(x)B(x) - C(x) = H(x)Z(x)\)，而这可以在一个随机点上检验。
- PLONK 式电路用一个由选择子切换的门方程、用复制约束接线，并用查找表做廉价的范围检查。
- 经典漏洞是约束不足：每个用提示算出来的值（Circom 的 `<--`）都需要一条配套的约束，范围检查还必须考虑域的回绕。

## @quiz
1. 在 Vitalik 的例子里，见证是 \([1, 3, 35, 9, 27, 30]\)。开头那个 1 起什么作用？
   - [ ] 它标记这个向量是一个有效的见证
   - [ ] 它等于约束条数除以四
   - [x] 它让线性组合能包含常数，比如第 4 行里的 \(+5\)
   - [ ] 它就是私密输入 \(x\)
   > 每一行都是 \(\mathbf{w}\) 的线性组合相乘。向量里有了常数 1，组合 \(5 \cdot 1 + \text{sym}_2\) 就能表达“加 5”。私密输入是第二项 3。
2. 为什么在 R1CS 里加法几乎免费，而每次乘法要花一条约束？
   - [x] 因为一行可以包含一整个线性组合（任意导线之和），却只能有一个两组合之间的乘积
   - [ ] 因为验证方会跳过加法门
   - [ ] 因为加法在域外计算
   - [ ] 因为加法永远不会溢出
   > “秩一”意味着每行一个乘积。求和可以放进线性组合 \(A\mathbf{w}\)、\(B\mathbf{w}\)、\(C\mathbf{w}\) 里，所以编译器会把加法并进相邻的行。
3. 一个证明者声称 \(x = 4\) 满足 \(x^3 + x + 5 = 35\)，并算出了 QAP。用 \(Z(x)\) 去除 \(A(x)B(x) - C(x)\) 时会怎样？
   - [ ] 能整除，只是 \(H(x)\) 的次数更高
   - [ ] 除法做不下去，因为 \(Z(4) = 0\)
   - [x] 会留下非零余式，因为这个多项式在失败约束对应的点 \(x = 4\) 处不为零
   - [ ] 什么也不变：QAP 只编码门，不编码见证
   > 第 4 行给出 \(73 \ne 35\)，所以 \(T(4) \ne 0\)，\(Z(x)\) 不可能整除 \(T(x)\)。在 \(\mathbb{F}_{97}\) 上余式是 \(71x^3 + 59x^2 + 5x + 59\)。
4. 在 PLONK 里，复制约束补上了门方程本身做不到的什么？
   - [ ] 把证明复制给好几个验证方
   - [x] 强制同一根导线的值在各行之间保持一致，比如第 1 行的输出就是第 2 行的输入
   - [ ] 把每个门复制一份作冗余
   - [ ] 把公开输入复制进可信设置
   > 每一行都是单独检查的；没有接线，证明者就能在第 2 行里用一个和第 1 行产出不同的“9”。置换论证把各行绑在一起。
5. Harbor 的初稿用 Circom 的 `<--` 算出每一位，只约束了 \(d = \sum 2^i b_i\)。15 岁的马洛里能做什么？
   - [ ] 什么也做不了：求和约束已经逼得每一位只能是二进制
   - [ ] 只有知道验证方的秘密时才能过关
   - [ ] 让证明者崩溃，根本造不出证明
   - [x] 令 \(b_0 = d\)、其余位为 0，即使 \(d\) 是“负数”，所有约束也都成立
   > 没有任何东西把各位限制在 \(\{0, 1\}\) 里，所以任何域元素都能塞进 \(b_0\)。缺的约束是对每一位的 \(b_i(b_i - 1) = 0\)，circomlib 的 `Num2Bits` 里就有。
6. 在 \(\mathbb{F}_{97}\) 上，为什么一个正确的 7 位范围检查，仍会让 15 岁的人通过“年龄 − 18 ≥ 0”？
   - [ ] 因为 7 位表示不了 18
   - [x] 因为 \(2^7 = 128 > 97\)，所以 \(15 - 18 \equiv 94\) 能用 7 个诚实的二进制位写出来
   - [ ] 因为布尔约束在小域里不起作用
   - [ ] 因为 97 不是素数
   > 范围检查证明的是作为域元素的 \(0 \le d < 2^n\)；只有当 \(2^n\) 远小于 \(p\) 时，它才意味着“非负”。用 6 位（\(< 64\)）时，回绕出来的 94 会被拒绝。

## @further
- [Vitalik Buterin：Quadratic Arithmetic Programs: from Zero to Hero（2016）](https://vitalik.eth.limo/general/2016/12/10/qap.html) —— 本课在 \(\mathbb{F}_{97}\) 上重现的 \(x^3 + x + 5 = 35\) 推导。
- [PLONK 论文（Gabizon、Williamson、Ciobotaru，eprint 2019/953）](https://eprint.iacr.org/2019/953) —— 选择子门方程，以及证明复制约束的置换论证。
- [plookup（eprint 2020/315）](https://eprint.iacr.org/2020/315) —— 第一个实用的查找论证，廉价范围检查背后的想法。
- [Circom 文档](https://docs.circom.io/) —— 信号、模板，以及 `<==` 与 `<--` 的区别。
- [Noir 文档](https://noir-lang.org/docs) —— ZKPassport 和 Aztec 使用的类 Rust 电路语言。
- [zkbugs：可复现的零知识电路漏洞（zkSecurity）](https://github.com/zksecurity/zkbugs) —— 真实的约束不足漏洞，附修复方法。

## @next
我们现在有了一个多项式恒等式 \(A(x)B(x) - C(x) = H(x)Z(x)\)，对真实程序来说次数高达几百万。验证方读不了这么大的多项式，而证明者也不能在看到挑战之后再改动它们。怎样只凭几个字节核对一个巨大的多项式？[[snarks-starks]] 给出的答案是多项式承诺：需要可信设置的 KZG，以及只用哈希的 FRI。
