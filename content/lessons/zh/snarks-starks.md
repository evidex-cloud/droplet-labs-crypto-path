---
id: snarks-starks
prereqs: circuits, data-availability
demo: snarks-starks
---

# SNARK 与 STARK：多项式承诺与可信设置

## @hook
对真实程序来说，上一课那个多项式恒等式的次数高达几百万。SNARK 让以太坊用一份约 256 字节的证明、大约 20 万 Gas 就核对完它；STARK 只用哈希函数、不需要可信设置就做到同样的事，代价是证明长达几百 KB。两者都建立在同一个动作上：先锁定一个多项式，再在一个谁也预料不到的点上检验它。

## @bridge
[[circuits]] 把任意计算归结为一个恒等式：\(A(x)B(x) - C(x) = H(x)Z(x)\)。[[data-availability]] 用一个 48 字节的 KZG 承诺封住每一个 blob，并答应以后讲清它的原理。这一课兑现那个承诺：证明者怎样对一个巨大的多项式做出承诺，又只凭寥寥几个字节就说服验证方；以及 SNARK 和 STARK 这两大家族为什么做出了相反的取舍。这一课落在第 ② 个观念：验证——让核对一段计算比计算本身便宜指数级。

## @intuition
设想雷米交给萨姆一张一百万个数字的表，声称它们全都来自同一个简单公式——一个低次多项式。萨姆读不完一百万个数，更别提把背后的计算重做一遍。两个观察救了萨姆。

**第一，多项式很“硬”。** 两个*不同*的 \(d\) 次多项式，至多在 \(d\) 个点上相等。所以如果雷米的说法是假的，真实的表和任何低次公式都不同，它就会和所声称的那个公式几乎处处不一致。萨姆在一个巨大的域里随机挑一个点比一比：谎言只有在萨姆恰好落在至多 \(d\) 个巧合点之一时才能蒙混过关，而可能的点有 \(|\mathbb{F}|\) 个。\(d\) 为一百万、域为 254 位时，这个机会约为 \(10^{70}\) 分之一。这就是 **Schwartz–Zippel 引理**，也是为什么一次随机求值就能代替检查几百万条约束。

**第二，顺序很要紧。** 如果雷米事先知道萨姆会检验哪个点，雷米就能让表格恰好在那个点上正确、别处全错。所以雷米必须先对整个多项式做**承诺**：公布一个简短的“指纹”，事后不能再把它打开成另一个多项式。然后萨姆才选随机点。最后雷米在这个点上**打开**承诺：给出该点的值，外加一份简短的证明，说明这个值与指纹相符。承诺、挑战、打开——这又是 [[zk-intuition]] 里的山洞，只不过把支路换成了多项式。

亲手做一做随机点检验。看看在一个小域里作弊者多常蒙混过关，而在大域里这个机会怎样消失：

::demo[snarks-starks-sz]

这一课剩下的内容，都是关于*怎样承诺*。主要有两种答案：

- **KZG 承诺**把整个多项式折叠进一个椭圆曲线点，48 字节，再用另外 48 字节打开它。代价是：它需要一个来自**可信设置**（trusted setup）仪式的秘密数，而这个秘密事后必须销毁。Groth16、PLONK 这样的 SNARK 就是这样构造的，以太坊的 blob 也是。
- **FRI 与 Merkle 承诺**把多项式的取值哈希进一棵 Merkle 树，再通过反复把多项式“对折”来检查它的次数很低。没有秘密、没有仪式（系统是**透明的**，transparent），也没有任何理想量子计算机能攻破的东西，但证明有几百 KB。**STARK** 就是这样工作的。

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="SNARK 与 STARK 的流程并排对比">
<defs><marker id="snarks-starks-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="220" y="10" width="240" height="40" rx="8" class="fx-box2"/>
<text x="340" y="35" text-anchor="middle" class="fx-t-b">电路 → 多项式</text>
<line x1="280" y1="50" x2="170" y2="76" class="fx-line" marker-end="url(#snarks-starks-ah)"/>
<line x1="400" y1="50" x2="510" y2="76" class="fx-line" marker-end="url(#snarks-starks-ah)"/>
<text x="170" y="96" text-anchor="middle" class="fx-t-b">SNARK（基于 KZG）</text>
<text x="510" y="96" text-anchor="middle" class="fx-t-b">STARK（基于 FRI）</text>
<rect x="40" y="108" width="260" height="40" rx="8" class="fx-hl"/>
<text x="170" y="133" text-anchor="middle" class="fx-t">承诺：一个曲线点，48 B</text>
<rect x="380" y="108" width="260" height="40" rx="8" class="fx-ok"/>
<text x="510" y="133" text-anchor="middle" class="fx-t">承诺：取值表的 Merkle 根</text>
<rect x="40" y="160" width="260" height="40" rx="8" class="fx-box"/>
<text x="170" y="185" text-anchor="middle" class="fx-t">挑战 τ：对承诺做哈希</text>
<rect x="380" y="160" width="260" height="40" rx="8" class="fx-box"/>
<text x="510" y="185" text-anchor="middle" class="fx-t">挑战 β：对每一层做哈希</text>
<rect x="40" y="212" width="260" height="40" rx="8" class="fx-hl"/>
<text x="170" y="237" text-anchor="middle" class="fx-t">打开，用配对检查</text>
<rect x="380" y="212" width="260" height="40" rx="8" class="fx-ok"/>
<text x="510" y="237" text-anchor="middle" class="fx-t">对折，再用查询抽查</text>
<text x="170" y="274" text-anchor="middle" class="fx-t-sm">证明约 256 B · 约 20–30 万 Gas · 需可信设置</text>
<text x="510" y="274" text-anchor="middle" class="fx-t-sm">几百 KB · 只用哈希 · 无需设置</text>
</svg>
<figcaption>图 1 · 同一个配方，两种承诺方案。两者都把电路变成多项式、做承诺、用哈希推出随机挑战（Fiat–Shamir），再在这些点上打开。KZG 用可信设置和配对友好曲线换来极小的证明；FRI 用更大的证明换来透明性和可能的抗量子安全。</figcaption>
</figure>

> [!THINK] 为什么在证明者承诺多项式的时候，随机点必须是它不知道的？一个事先知道 \(\tau\) 的证明者能做什么？
> 先猜，再点开答案。
> ---
> 它可以干脆绕过真正的多项式。验证方的检查只是四个数之间的一个等式：\(A(\tau)B(\tau) - C(\tau) = H(\tau)Z(\tau)\)。知道 \(\tau\) 的作弊者随便挑 \(A(\tau)\)、\(B(\tau)\)、\(C(\tau)\) 的值，算出 \(Z(\tau)\)，再解出一个让等式成立的“\(H(\tau)\)”——根本不需要有效的见证。所以 KZG 把 \(\tau\) 藏进来自仪式的曲线点里，而 Fiat–Shamir 从承诺的哈希推出挑战，让挑战只在证明者被锁定之后才存在。

> [!REMI] 为 Harbor 挑一套证明系统
> 雷米的外包开发者已经写好了资格电路。现在要决定怎样证明它——在 Base 上，为每一位报名 Harbor 杯的玩家。Groth16 的证明最小、核对最便宜，但需要为这个特定电路办一场仪式。PLONK 类的系统只需一场通用仪式，任何电路都能复用。STARK 完全不需要仪式，但产出的证明太大，没法原样上链。第 ⑥ 部分会用数字做出选择。

这一课拆成六块：

- ① 配方：随机点、承诺与 Fiat–Shamir
- ② KZG：一个曲线点装下整个多项式
- ③ 可信设置：有毒废料与 N 选 1 的仪式
- ④ Groth16 与 PLONK：在以太坊上的大小与 Gas
- ⑤ STARK 与 FRI：把多项式对折
- ⑥ 安全位数、2025 年的可靠性冲击，以及现状

## @mechanics

### ① 配方：随机点、承诺与 Fiat–Shamir

单变量情形下的 Schwartz–Zippel 引理：

$$
\Pr_{r \leftarrow \mathbb{F}}\big[f(r) = g(r)\big] \le \frac{d}{|\mathbb{F}|} \quad \text{当 } f \ne g
$$

其中 \(f\) 和 \(g\) 是两个不同的、次数至多为 \(d\) 的多项式，\(r\) 从域 \(\mathbb{F}\) 中均匀抽取，\(|\mathbb{F}|\) 是域中元素的个数。理由很短：\(f - g\) 是一个次数至多为 \(d\) 的非零多项式，所以至多有 \(d\) 个根。

域要多大才够？用课程引擎算三种情形：

- 电路多项式的次数 \(d = 10^6\)，在 BN254 域上（\(|\mathbb{F}| \approx 2^{254}\)）：\(10^6 / 2^{254} \approx 4.57 \times 10^{-71} \approx 2^{-233.7}\)。一个点就是压倒性的证据。
- \(\mathbb{F}_{97}\) 上次数为 10：\(10/97 \approx 10.3\%\)。毫无用处——所以课程里的玩具例子是给人读的，不是拿来保安全的。
- 31 位的 BabyBear 域上次数为 \(10^6\)：\(10^6 / 2^{31} \approx 4.7 \times 10^{-4}\)，只有约 11 比特。所以建立在小域上的系统会从一个**扩域**（extension field）里抽随机挑战——把四份基础域“粘”在一起，约 124 比特。

现代证明系统把这些串成一个**多项式交互式预言证明**（polynomial IOP），再用 Fiat–Shamir 去掉交互（见 [[zk-intuition]]）：

1. 证明者对自己的多项式做承诺；对 QAP 来说就是 \(A\)、\(B\)、\(C\) 和 \(H\)。
2. 挑战 \(\tau\) 由这些承诺和公开输入的哈希算出。
3. 证明者在 \(\tau\) 处打开每个承诺，给出取值和简短的打开证明。
4. 验证方检查这些打开、自己算出 \(Z(\tau)\)，再检验 \(A(\tau)B(\tau) - C(\tau) = H(\tau)Z(\tau)\)。

各个系统的区别，就在第 1 步和第 3 步所用的承诺方案。

### ② KZG：一个曲线点装下整个多项式

**KZG 承诺**（Kate、Zaverucha 与 Goldberg，2010 年）工作在一条配对友好的椭圆曲线上，生成元为 \(G_1\) 和 \(G_2\)。一场设置仪式产出**结构化参考串**（structured reference string，SRS）：点 \(G_1, \tau G_1, \tau^2 G_1, \dots, \tau^d G_1\) 和 \(\tau G_2\)，其中秘密 \(\tau\) 没有任何人保留。要承诺 \(f(x) = \sum_i f_i x^i\)，证明者把这些公开的点组合起来：

$$
C = \sum_{i=0}^{d} f_i \,(\tau^i G_1) = f(\tau)\,G_1
$$

其中 \(f_i\) 是系数，\(\tau^i G_1\) 是设置给出的点。证明者算出了 \(f(\tau)G_1\)，却从来不知道 \(\tau\)：秘密一直藏“在指数上”。

要在点 \(z\) 处**打开**，证明者声称 \(y = f(z)\)。如果声称为真，\(f(x) - y\) 在 \(z\) 处有一个根，于是能被 \(x - z\) 整除，得到商多项式 \(q(x) = (f(x) - y)/(x - z)\)。证明就是另一个点 \(\pi = q(\tau)G_1\)。验证方检查

$$
e\big(C - y\,G_1,\; G_2\big) = e\big(\pi,\; \tau G_2 - z\,G_2\big)
$$

其中 \(e\) 是**配对**（pairing）：一个定义在曲线点上的函数，只有一条性质 \(e(aG_1, bG_2) = e(G_1, G_2)^{ab}\)。“在指数上”，两边说的都是 \(f(\tau) - y = q(\tau)(\tau - z)\)。如果 \(y\) 是错的，就不存在这样的多项式 \(q\)，作弊者只能去猜 \(\tau\)。

> [!EXAMPLE] 把数字摊开来看 KZG
> 取 [[circuits]] 里的商多项式 \(f(x) = 72x^2 + 44x + 61\)（在 \(\mathbb{F}_{97}\) 上），在 \(z = 5\) 处打开：
> - 声称的值是 \(y = f(5) = 44\)；
> - 商是 \(q(x) = (f(x) - 44)/(x - 5) = 72x + 16\)，没有余式；
> - 取一个玩具秘密 \(\tau = 11\)：\(f(11) = 42\)，\(q(11) = 32\)；
> - 检查：\(f(\tau) - y = 42 - 44 \equiv 95\)，而 \(q(\tau)(\tau - z) = 32 \times 6 = 192 \equiv 95\)。相等。
>
> 在真实的 KZG 里，验证方永远看不到 42 或 32，只看到曲线点 \(42\,G_1\)、\(32\,G_1\) 和配对检查。在 BLS12-381 上，每个点压缩后是 **48 字节**——恰好就是 EIP-4844 blob 承诺及其证明的大小。以太坊位于 `0x0A` 的点值预编译用 50,000 Gas 执行这个检查，ZK Rollup 用它把自己的有效性证明绑定到所发布的 blob 数据上（见 [[data-availability]]）。

### ③ 可信设置：有毒废料与 N 选 1 的仪式

KZG 的一切都取决于没有人知道 \(\tau\)。一旦有人知道，伪造就轻而易举。沿用玩具数字，假设马洛里知道 \(\tau = 11\)，想“证明”一个假的声称 \(f(5) = 50\)。马洛里需要一个 \(\pi\) 满足 \(f(\tau) - 50 = \pi(\tau - 5)\)，于是 \(\pi = (42 - 50)/6 \equiv 31\)。检查：\(31 \times 6 = 186 \equiv 89\)，而 \(42 - 50 \equiv 89\)。伪造的打开通过了。对 SNARK 来说，这意味着假陈述的证明；放在隐私币里，就是凭空造钱。所以 \(\tau\) 被称为**有毒废料**（toxic waste）。

**仪式**（ceremony）让这份废料消失，又不必信任任何一个人。参与者轮流上场：每人把一个新鲜的秘密 \(\tau_k\) 混进当前的点（把第 \(i\) 个点乘以 \(\tau_k^i\)），公布结果并附上计算正确的证明，然后删掉 \(\tau_k\)。最终的秘密是所有人的乘积：

$$
\tau = \tau_1 \cdot \tau_2 \cdots \tau_N
$$

其中 \(\tau_k\) 是第 \(k\) 位参与者的贡献，\(N\) 是参与人数。除非*每一位*参与者都留下并交出了自己那一份，否则没有人知道 \(\tau\)。安全性是 **N 选 1**：只要有一位诚实的参与者真的删掉了秘密，就足够了。

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="τ 的幂次仪式：每位参与者乘入一个秘密再删掉它">
<defs><marker id="snarks-starks-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="40" width="110" height="60" rx="8" class="fx-box2"/>
<text x="75" y="66" text-anchor="middle" class="fx-t-b">起点</text>
<text x="75" y="86" text-anchor="middle" class="fx-t-sm">τ = 1</text>
<rect x="170" y="40" width="110" height="60" rx="8" class="fx-box"/>
<text x="225" y="66" text-anchor="middle" class="fx-t-b">参与者 1</text>
<text x="225" y="86" text-anchor="middle" class="fx-t-sm">× τ₁，删掉 τ₁</text>
<rect x="320" y="40" width="110" height="60" rx="8" class="fx-box"/>
<text x="375" y="66" text-anchor="middle" class="fx-t-b">参与者 2</text>
<text x="375" y="86" text-anchor="middle" class="fx-t-sm">× τ₂，删掉 τ₂</text>
<text x="465" y="74" text-anchor="middle" class="fx-t-b">…</text>
<rect x="500" y="40" width="160" height="60" rx="8" class="fx-hl"/>
<text x="580" y="66" text-anchor="middle" class="fx-t-b">最终的 SRS</text>
<text x="580" y="86" text-anchor="middle" class="fx-t-sm">τ = τ₁ · τ₂ ⋯ τ_N</text>
<line x1="130" y1="70" x2="166" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="280" y1="70" x2="316" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="430" y1="70" x2="452" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<line x1="478" y1="70" x2="496" y2="70" class="fx-line" marker-end="url(#snarks-starks-ah2)"/>
<rect x="20" y="126" width="640" height="46" rx="8" class="fx-area-ok"/>
<text x="340" y="146" text-anchor="middle" class="fx-t-b">只要至少一位参与者真的删掉了秘密，就是安全的</text>
<text x="340" y="164" text-anchor="middle" class="fx-t-sm">以太坊的 KZG 仪式（2023）：141,416 份贡献——伪造者得拿到全部</text>
</svg>
<figcaption>图 2 · τ 的幂次仪式。每一份贡献都把秘密重新随机化一次；公布的点永远不会泄露它。信任假设是“N 个里至少一个”，所以参与者越多只会越好。</figcaption>
</figure>

带日期的历史：

| 仪式 | 时间 | 参与 | 备注 |
|---|---|---|---|
| Zcash Sprout | 2016 年 | 6 人 | 事后销毁了机器 |
| Zcash Powers of Tau | 2017–18 年 | 87 份贡献 | 为 Sapling 提供通用的第一阶段 |
| 以太坊 KZG Summoning | 2023 年 1 月 13 日 – 8 月 8 日（208 天） | **141,416** 份贡献 | 服务于 EIP-4844 blob；N 选 1 |

对开发者来说有两种设置要分清。Groth16 需要**针对电路**的设置：电路一改，就要重做第二阶段。PLONK 和基于 KZG 的系统用**通用**设置：一场仪式服务所有不超过某个规模的电路，而且它**可更新**，任何人以后都能再添一份贡献。

**一个本可以凭空印出 Zcash 的设置漏洞。** 2018 年 3 月 1 日，一位密码学家发现，为 Zcash 最初的证明系统（BCTV14）生成的参数里多出了一些元素，攻击者本可以借此伪造证明、造出假的屏蔽币。修复随 2018 年 10 月 28 日的 Sapling 升级悄悄上线，漏洞于 2019 年 2 月 5 日披露；没有证据表明它被利用过。教训是：设置本身是安全证明的一部分，它公布的内容出一点错，和泄露 \(\tau\) 一样危险。

### ④ Groth16 与 PLONK：在以太坊上的大小与 Gas

**Groth16**（2016 年）是广泛使用的基于配对的 SNARK 里最小的一种。一份证明是三个曲线点：\(G_1\) 中的 \(A\) 和 \(C\)、\(G_2\) 中的 \(B\)；验证是一个配对乘积等式。大小取决于曲线和编码：BN254 上压缩后 128 字节，BLS12-381 上 192 字节（Zcash 的常量），作为未压缩 calldata 交给以太坊验证合约时是 **256 字节**。自 2019 年（EIP-1108）起，BN254 上 \(k\) 次配对的检查花 \(34{,}000k + 45{,}000\) Gas。Groth16 需要四次配对，外加每个公开输入一次椭圆曲线乘法和一次加法：

$$
g_{\text{验证}} \approx \underbrace{34{,}000 \times 4 + 45{,}000}_{181{,}000} + 6{,}150\,\ell
$$

其中 \(\ell\) 是公开输入的个数，6,150 Gas 是一次 ECMUL（6,000）加一次 ECADD（150）。有 4 个公开输入时是 205,600 Gas；真实的验证合约大约在 20 万到 30 万之间。生成出来的验证合约会暴露类似下面的接口（来自 snarkjs）：

```solidity
// fragment: the interface of a snarkjs-generated Groth16 verifier
interface IGroth16Verifier {
    // pA and pC are points in G1, pB is a point in G2:
    // 8 numbers of 32 bytes = the 256-byte proof
    function verifyProof(
        uint256[2] calldata pA,
        uint256[2][2] calldata pB,
        uint256[2] calldata pC,
        uint256[1] calldata pubSignals // e.g. out = 35
    ) external view returns (bool);
}
```

**PLONK**（2019 年）用稍大一点的证明换来通用设置：对导线多项式、用于复制约束的置换多项式和商多项式做承诺，全部用 KZG 在一个随机点上打开。UltraHonk 等后继加入了查找表和自定义门（见 [[circuits]]）。作为参考：SP1 的 PLONK 包装证明约 868 字节、验证约 30 万 Gas；它的 Groth16 包装约 260 字节、27 万 Gas（SP1 文档，2026 年 9 月）。

一次验证要花多少钱？一份 Groth16 包装的证明按 270,000 Gas 算：

- 在以太坊 L1 的平静期，0.074 gwei：\(270{,}000 \times 0.074 = 19{,}980\) gwei \(\approx 2.0 \times 10^{-5}\) ETH，按示意价 2,700 美元约为 \(\$0.054\)；
- 在 2021 年式的 50 gwei 下：\(270{,}000 \times 50\) gwei \(= 0.0135\) ETH \(\approx \$36\)；
- 在 Base 上按 0.012 gwei（雷米在 [[first-transaction]] 里设的最高费用）：\(270{,}000 \times 0.012 = 3{,}240\) gwei \(\approx \$0.0087\)。

下面的演示把常见的几种证明放在一起比较，也算上把它们发上链的 calldata 成本。

::demo[snarks-starks-cost]

### ⑤ STARK 与 FRI：把多项式对折

**STARK**（Ben-Sasson 等人，2018 年）不用曲线，也不用设置。证明者在一个比次数界大好几倍的定义域上对每个多项式求值——这个倍数叫**扩张倍数**（blowup，这里是 4，所以**码率** \(\rho = 1/4\)）——再用一棵 Merkle 树对这串取值做承诺。现在证明者必须让验证方相信：这些被承诺的值确实来自一个*低次*多项式，而不是一串随意的数。这是 **FRI**（Fast Reed–Solomon Interactive Oracle Proof of Proximity，快速 Reed–Solomon 邻近性交互式预言证明）的工作。

关键的恒等式把任何多项式拆成偶次项和奇次项：

$$
f(x) = f_e(x^2) + x\,f_o(x^2) \;\longrightarrow\; f'(x) = f_e(x) + \beta\,f_o(x)
$$

其中 \(f_e\) 收集偶次幂的系数，\(f_o\) 收集奇次幂的系数，\(\beta\) 是随机挑战。折叠后的 \(f'\) 次数*减半*，定义域也缩小一半。按次数界的 \(\log_2\) 折叠若干次，诚实的证明者最后会得到一个常数。

> [!EXAMPLE] 把一个多项式折成常数（在 \(\mathbb{F}_{97}\) 上，\(\beta = 5\)）
> 从 \(f(x) = 6x^7 + 2x^6 + 9x^5 + 5x^4 + x^3 + 4x^2 + x + 3\) 出发，声称次数小于 8。
> - 拆分：\(f_e(x) = 2x^3 + 5x^2 + 4x + 3\)，\(f_o(x) = 6x^3 + 9x^2 + x + 1\)。
> - 折叠：\(f_e + 5 f_o = 32x^3 + 50x^2 + 9x + 8\)（3 次），接着是 \(16x + 53\)（1 次），最后是常数 **36**。
>
> 在取值视角下，定义域依次缩小 \(32 \to 16 \to 8 \to 4\)，最后一层是 \([36, 36, 36, 36]\)。一个拿 11 次多项式却声称“小于 8”的作弊者，会折成 \(11 \to 5 \to 2 \to 1\)，最后剩下 \(89x + 36\)，不是常数：被拒绝。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="FRI 各层：次数 7 到 3 到 1 到 0，定义域 32 到 16 到 8 到 4">
<defs><marker id="snarks-starks-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="260" height="34" rx="6" class="fx-hl"/>
<text x="150" y="52" text-anchor="middle" class="fx-t">第 0 层 · 7 次 · 32 个值</text>
<rect x="20" y="80" width="150" height="34" rx="6" class="fx-hl"/>
<text x="95" y="102" text-anchor="middle" class="fx-t">第 1 层 · 3 次 · 16</text>
<rect x="20" y="130" width="76" height="34" rx="6" class="fx-hl"/>
<text x="58" y="152" text-anchor="middle" class="fx-t-sm">1 次 · 8</text>
<rect x="20" y="180" width="40" height="26" rx="6" class="fx-ok"/>
<text x="40" y="198" text-anchor="middle" class="fx-t-b">36</text>
<text x="70" y="198" class="fx-t-sm">0 次 · 4 个值，全都相等</text>
<text x="290" y="52" class="fx-t-sm">用 β₀ 折叠</text>
<text x="190" y="102" class="fx-t-sm">用 β₁ 折叠</text>
<text x="112" y="152" class="fx-t-sm">用 β₂ 折叠</text>
<rect x="400" y="30" width="260" height="34" rx="6" class="fx-bad"/>
<text x="530" y="52" text-anchor="middle" class="fx-t">作弊者 · 11 次（声称 &lt; 8）</text>
<rect x="400" y="80" width="200" height="34" rx="6" class="fx-bad"/>
<text x="500" y="102" text-anchor="middle" class="fx-t">5 次</text>
<rect x="400" y="130" width="140" height="34" rx="6" class="fx-bad"/>
<text x="470" y="152" text-anchor="middle" class="fx-t">2 次</text>
<rect x="400" y="176" width="140" height="30" rx="6" class="fx-bad"/>
<text x="470" y="196" text-anchor="middle" class="fx-t-b">89x + 36 ✗</text>
<text x="552" y="196" class="fx-t-bad">不是常数</text>
</svg>
<figcaption>图 3 · 标准例子上的 FRI。每折一次，次数和定义域都减半。诚实的 7 次多项式在 \(\log_2 8 = 3\) 次折叠后变成常数；11 次的作弊者最后还剩一条直线，所以最终检查失败。</figcaption>
</figure>

聪明的作弊者不会老老实实地折叠；它会承诺一个*伪造*的常数最后一层。验证方用**查询**（query）抓住它：随机挑一些位置，要来每一层在 \(x\) 和 \(-x\) 处的值（附 Merkle 路径），再检查每一层是否确实是上一层的正确折叠，依据是

$$
f'(x^2) = \frac{f(x) + f(-x)}{2} + \beta\,\frac{f(x) - f(-x)}{2x}
$$

其中 \(f\) 是某一层，\(f'\) 是下一层，这个公式用 \(f\) 的两个值重新算出折叠结果。伪造的一层必然在许多位置上与真实的折叠不符，所以每次查询都有不小的机会落在其中之一上。在主演示里，作弊者把最后一层伪造成 \([28, 28, 28, 28]\)，而真实的折叠是 \([28, 54, 44, 18]\)：每次查询蒙混过关的概率是 \(1/4\)，十次查询是 \((1/4)^{10} \approx 10^{-6}\)。

::demo[snarks-starks]

因为 FRI 只用哈希，STARK 是**透明的**（无需设置），并且**可能抗量子**：Shor 算法能攻破 KZG 和 Groth16 底下的离散对数与配对，却攻不破哈希函数。代价是体积：RISC Zero 的简洁回执约 200 kB，OpenVM 2.0 的证明在 300 kB 以内（2026 年）。现代 STARK 还跑在又小又快的域上：BabyBear 和 Mersenne-31 都是 31 位素数，StarkWare 的 S-two 证明器建立在 Mersenne-31 上的 Circle STARK 之上，据 L2BEAT，如今为 Starknet 出证明。

### ⑥ 安全位数、2025 年的可靠性冲击，以及现状

FRI 要做多少次查询才够？对于一串离任何低次多项式都很远的值，一次查询蒙混过关的概率，按“达到容量”（up-to-capacity）猜想约为 \(\rho\)，按目前能*证明*的界（Johnson 界）约为 \(\sqrt{\rho}\)。做 \(s\) 次查询，简化地说：

$$
\begin{aligned}
\lambda_{\text{猜想}} &\approx s \log_2 \frac{1}{\rho} \\
\lambda_{\text{已证}} &\approx \frac{s}{2} \log_2 \frac{1}{\rho}
\end{aligned}
$$

其中 \(\lambda\) 是以比特计的安全性，\(s\) 是查询次数，\(\rho\) 是码率（扩张 4 倍时为 \(1/4\)）。要在 \(\rho = 1/4\) 下达到 100 比特，按猜想要 50 次查询，按已证的界要 100 次——证明大小和验证工作量翻倍。

> [!WARN] 2025 年的可靠性冲击
> 2025 年 10 月到 11 月，三篇论文（eprint 2025/2010、2025/2046 和 2025/2055）推翻了“达到容量”的邻近间隙（proximity gap）猜想，而许多基于哈希的系统正是靠这些猜想来设定参数的。以太坊基金会对影响的概括是：宣称的 100 比特，实际可能只有 80。改用可证明安全的参数，证明大小和验证时间大约翻倍，证明者的额外成本不大；基金会如今要求 L1 证明具备*可证明的*安全性：先是 100 比特（原定 2026 年 5 月完成的里程碑，截至 9 月已经延误），再是 2026 年底前的 **128 比特、证明不超过 300 KiB**。它还为底层数学的进展设立了 100 万美元的“邻近奖”（Proximity Prize），截止到 2027 年底。

**递归与包装。** 一个证明可以在它的电路里验证另一个证明。生产级 zkVM 正是利用这一点：先用小域上的 STARK 快速出证明，再递归地把许多证明压成一个，最后用一个 Groth16 或 PLONK 的 SNARK 把它**包装**起来，于是以太坊只付约 27 万 Gas，而不是几百万（见 [[zk-rollups]]）。可信设置只在最后那个很小的步骤里重新出现；SP1 的包装复用了 Aztec 的 Ignition 仪式产出的设置。至于证明以太坊自己的区块，EIP-8025（草案）干脆绕开了 EVM：不超过 400 KiB 的证明通过共识网络传播，由客户端直接检查（见 [[zkvms]]）。

**sum-check 的复兴。** 第三个家族用 **sum-check 协议**（1990 年）来验证关于超立方体上求和的声称。证明者声称：在 \(\mathbb{F}_{97}\) 上，对表 \(g = [1, \dots, 8]\) 有 \(\sum_{b \in \{0,1\}^3} g(b) = 36\)。每一轮它发出一个单变量的限制多项式，验证方拿它核对上一轮的声称，再回一个随机挑战（这里是 11、22、33）：各轮发出的是 \((g_0, g_1) = (10, 26), (91, 95), (89, 90)\)，最终值 25 与 \(g\) 的多线性扩展的一次求值相符。声称 40 的证明者可以通过每一轮的局部检查，但它的最终值是 14，不是 25。Jolt、Binius 和 SP1 Hypercube 都建立在 sum-check 和 GKR 之上——这就是 2023–25 年的“sum-check 复兴”。

| 家族 | 证明大小 | 在以太坊上验证 | 设置 | 抗量子？ |
|---|---|---|---|---|
| Groth16 | 128–256 B | 约 20–30 万 Gas | 每个电路一次 | 否（配对） |
| PLONK（KZG） | 约 0.9 KB（SP1 包装） | 约 30 万 Gas | 通用、可更新 | 否 |
| STARK（FRI） | 约 100–300 kB | 不直接验证；先包装 | 无 | 可能是 |
| 基于格（研究中） | 例如约 58 KB（LaBRADOR） | 尚未投入生产 | 无 | 按设计是 |

> [!FACT] 证明系统现状（截至 2026 年 9 月）
> - Groth16（2016）和 PLONK 家族的 SNARK 主导链上验证；STARK 主导大规模证明，上以太坊时通常包一层 SNARK。
> - 以太坊的 KZG 仪式（2023 年，141,416 份贡献）保护着 blob 承诺；KZG、Groth16 和 PLONK 都会被未来的量子计算机攻破，STARK 可能不会。
> - 2025 年的反驳之后，开放的研究问题是：让基于哈希的系统在 128 比特下具备可证明的可靠性，同时保持证明很小。

> [!REMI] Harbor 的选择
> 对 Base 上的 Harbor 杯门禁来说，不论选哪种，验证一份证明都花不到一美分：按 0.012 gwei，30 万 Gas 是 \(300{,}000 \times 0.012 = 3{,}600\) gwei \(\approx \$0.0097\)。雷米的外包开发者选了一个带通用设置的 PLONK 类系统，因为资格规则每个赛季都会变，每改一次就办一场针对电路的仪式，本身就是负担。Groth16 每次报名能省约 3 万 Gas；一份原始的 STARK 则大到根本不值得塞进一笔交易。

## @analogy
想象一场用**密封信封**的笔试。学生写下全部答案——一百万道题——封进信封交上去。直到这时，考官才随机挑一道题，要学生只拆开信封里那一道的答案。学生的答案本应遵循同一条简单规则，所以伪造答案的学生只能在寥寥几道题上和规则对得上；随机的一道题几乎一定会落在假答案上。这就是加上承诺的 Schwartz–Zippel。

两大家族是两种信封。KZG 的信封是一枚魔法火漆印：它让学生亮出一道题的答案，并证明它属于封好的那一组，却不用拆开任何别的东西。这枚印章是在一场仪式上铸成的，铸模事后必须销毁——谁要是留着铸模，就能伪造任何答案。FRI 的信封是一叠用指纹封好的小信封，也就是 Merkle 树。为了证明答案遵循简单的规则，学生按考官的随机指令把这叠信封一次又一次地对折，考官抽查几处折痕。不需要铸模，但这叠信封很厚。

类比失效的地方很有用。真实的考试里，抓住作弊的概率是你能感觉到的；这里的数字小到天文级，比如 \(10^{-70}\)，可它们依然是概率——而且在 2025 年，对“对折信封”的一些估计被证明过于乐观。另外，真实的考官看得到被拆开的那道答案；在零知识 SNARK 里，连打开本身都可以被遮掩，让被检查的值也不透露见证的任何信息。

## @misconceptions
- **“Groth16 证明永远是 128 字节。”** —— 取决于曲线和编码：BN254 上压缩后 128 字节，BLS12-381 上 192 字节，作为未压缩 calldata 交给以太坊验证合约时 256 字节。
- **“PLONK 不需要可信设置。”** —— 它需要一个通用、可更新的设置（结构化参考串）。只有 STARK 这类基于哈希的系统和 Halo 2 这类基于内积论证的系统是透明的。
- **“可信设置就是信任几个人。”** —— 仪式是 N 选 1 的：一份诚实且已删除的贡献就够了，而以太坊的 KZG 仪式有 141,416 份。
- **“STARK 太大，永远没法和以太坊一起用。”** —— zkVM 把它们包装成几百字节的 Groth16 或 PLONK 证明；EIP-8025（草案）会通过共识网络、而不是在 EVM 里，传输不超过 400 KiB 的证明。
- **“基于哈希的证明的安全性已成定论。”** —— 2025 年末，许多参数选择背后的猜想被推翻；可证明安全的参数要付出约两倍的证明大小。

## @takeaways
- 只要证明者在点被选定之前已经做出承诺，一次随机求值就能抓住一个假的多项式恒等式，漏网概率为 \(d/|\mathbb{F}|\)：BN254 上 \(10^6\) 次约为 \(2^{-234}\)。
- KZG 用一个曲线点 \(C = f(\tau)G_1\) 承诺一个多项式，用另一个点打开，并用配对检查；代价是一次可信设置，其秘密 \(\tau\) 必须销毁。
- 仪式是 N 选 1 的；以太坊 2023 年的 KZG 仪式有 141,416 份贡献。Groth16 需要针对电路的设置，PLONK 需要通用设置。
- Groth16 证明 128–256 字节，验证约需 181,000 Gas 加每个公开输入 6,150 Gas；PLONK 家族的证明稍大，验证约 30 万 Gas。
- STARK 用 Merkle 树承诺、用 FRI 折叠证明低次：透明、可能抗量子，但有几百 KB，所以上以太坊前要包成 SNARK；2025 年之后，它们的可证明安全性是开放问题。

## @quiz
1. 在 BN254 域里的一个随机点上比较两个不同的、次数至多为 \(10^6\) 的多项式。它们在那里恰好相等的可能性大约是多少？
   - [ ] 约 50%，因为每个点要么相等要么不等
   - [ ] 约 \(10^{-6}\)
   - [x] 至多约 \(4.6 \times 10^{-71}\)
   - [ ] 恰好为零
   > Schwartz–Zippel：\(\Pr \le d/|\mathbb{F}| = 10^6 / 2^{254} \approx 4.57 \times 10^{-71}\)。它不是零——差多项式最多有 \(10^6\) 个根——但小到天文级。
2. 在 KZG 里，证明者为什么不知道 \(\tau\) 也能算出承诺 \(f(\tau)G_1\)？
   - [ ] 因为验证方在承诺之后才发来 \(\tau\)
   - [x] 因为设置公布了每个幂次的 \(\tau^i G_1\)，承诺就是这些点按 \(f\) 的系数加权的组合
   - [ ] 因为实践中 \(\tau\) 总是零
   - [ ] 因为证明者用暴力猜出了 \(\tau\)
   > \(C = \sum_i f_i(\tau^i G_1)\)。秘密藏在公开点的“指数”里；要把它找回来，就得解一个离散对数。
3. 马洛里得到了某个 KZG 设置的有毒废料 \(\tau\)。马洛里能做什么？
   - [ ] 什么也做不了，只要验证合约审计过
   - [ ] 读出每一位证明者的见证
   - [ ] 只能拖慢证明验证
   - [x] 把已承诺的多项式伪造地“打开”成假的值，让假陈述被接受
   > 知道 \(\tau\) 后，对任何声称的值 \(y\)，“证明”就是 \(\pi = (f(\tau) - y)/(\tau - z)\)——就像玩具例子里，假的 \(f(5) = 50\) 用 \(\pi = 31\) 通过了检查。丢掉的是可靠性，零知识性并没有丢。
4. 以太坊的 KZG 仪式有 141,416 份贡献。它的设置要安全，必须满足什么？
   - [x] 至少有一位贡献者生成了随机秘密并删掉了它
   - [ ] 大多数贡献者是诚实的
   - [ ] 所有贡献者都删掉了秘密
   - [ ] 以太坊基金会妥善保管了最终的 \(\tau\)
   > 最终的秘密是乘积 \(\tau_1 \tau_2 \cdots \tau_N\)。重建它需要每一个因子，所以只要有一个秘密被删掉，所有人就都受到保护：N 选 1 的信任。
5. 在 FRI 里，诚实证明者的 7 次多项式在三次折叠后变成常数。作弊者承诺了一个伪造的常数最后一层。验证方怎样抓住它？
   - [ ] 把每一层都完整下载下来
   - [ ] 检查 Merkle 根是否短于 32 字节
   - [x] 随机查询一些位置，检查每一层是否是上一层的正确折叠；伪造的一层会在许多位置上对不上
   - [ ] 抓不住：常数的最后一层总能通过
   > 每次查询都用 \(f(x)\) 和 \(f(-x)\) 重新算出 \(f'(x^2)\)，再和承诺的下一层比较。在演示里，伪造层只在 4 个位置中的 1 个上能通过，所以 \(s\) 次查询后还剩 \((1/4)^s\) 的机会。
6. 2025 年末之后，基于哈希的系统改用“可证明”的安全性，为什么证明大小大约翻倍？
   - [ ] 因为 Merkle 树必须从 Keccak 换成 SHA-256
   - [ ] 因为量子计算机攻破了 FRI
   - [ ] 因为以太坊提高了 calldata 的价格
   - [x] 因为允许每次查询约 \(\log_2(1/\rho)\) 比特的猜想被推翻了，而已证明的界每次查询只给出约一半的比特
   > 当 \(\rho = 1/4\) 时：按猜想每次查询 2 比特，按已证的界 1 比特，所以 100 比特要约 100 次查询，而不是 50 次。以太坊基金会的概括是：“宣称的 100 比特，实际可能只有 80”。

## @further
- [Groth16：On the Size of Pairing-based Non-interactive Arguments（eprint 2016/260）](https://eprint.iacr.org/2016/260) —— 三个群元素和一个配对等式。
- [STARK：Scalable, transparent, and post-quantum secure computational integrity（eprint 2018/046）](https://eprint.iacr.org/2018/046) —— 以 FRI 为核心的 STARK 原始论文。
- [以太坊基金会：KZG 仪式总结（2024 年 1 月）](https://blog.ethereum.org/2024/01/23/kzg-wrap) —— 141,416 份贡献是怎样收集和核验的。
- [EIP-4844：分片 Blob 交易](https://eips.ethereum.org/EIPS/eip-4844) —— KZG 承诺、点值预编译及其 50,000 Gas 的价格。
- [以太坊基金会：Shipping an L1 zkEVM #2: The Security Foundations（2025 年 12 月）](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) —— 邻近间隙猜想被推翻，以及 100 比特与 128 比特的里程碑。
- [Justin Thaler：《Proofs, Arguments, and Zero-Knowledge》](https://people.cs.georgetown.edu/jthaler/ProofsArgsAndZK.html) —— 给有志读者的 sum-check、KZG、FRI 及其安全性证明。

## @next
我们现在能证明任何电路了，但为以太坊客户端这么大的东西手写电路，要花好几年，还会招来漏洞。要是我们改为证明一颗 CPU，再在它上面跑普通程序呢？[[zkvms]] 讲 RISC-V zkVM 怎样证明整个程序，以及它怎样快到能实时证明以太坊的每一个区块。
