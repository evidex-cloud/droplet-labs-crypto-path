---
id: zkvms
prereqs: snarks-starks, zk-rollups
demo: zkvms
---

# zkVM 与实时证明

## @hook
为整个 EVM 手写电路，就像为每个想运行的程序专门设计一块新芯片。**zkVM** 改为证明一块芯片：把普通的 Rust 编译成 RISC-V，运行它，再证明这次运行。到 2026 年，这种方法能用十六块游戏显卡、在十秒内、花约一美分证明一个完整的以太坊区块——以太坊也打算倚仗它。

## @bridge
[[snarks-starks]] 给了我们证明的机器：对多项式做承诺、在随机点上检验、用 FRI 对折。[[zk-rollups]] 把 zkVM 证明当黑盒来用，从 Base 的 SP1 证明到 Taiko 的“双证明”规则。这一课打开这个黑盒：一个程序怎样变成一张 CPU 状态表，这张表怎样变成约束，要花多少块 GPU，以及以太坊打算怎样用这种方式验证它自己的区块。这一课落在第 ② 个观念：验证——一旦证明变得便宜，验证者不必重新执行就能核对一个区块。

## @intuition
想想 CPU 每一拍在做什么。它读出**程序计数器**（program counter，pc）指向的指令，读几个寄存器，算一件小事（一次加法、一次乘法、一次比较），写回结果，再把 pc 往前挪。每一拍都遵守同样的几条规则。

那就把整次运行写成一张表——**执行轨迹**（execution trace）：每个时钟周期一行，每一份 CPU 状态一列（pc、寄存器、当前指令、内存访问）。于是，证明“这个程序产出了这个输出”，就等于证明关于这张表的三件事：

1. 第一行是正确的初始状态，程序的输入已经装好；
2. 每一对相邻的行，都遵守前一行那条指令的 CPU 规则；
3. 最后一行存着所声称的输出。

第 2 条是魔法所在。“CPU 走一步”的规则对每个程序都一样，所以专家只需把这个电路写**一次**、审计一次，此后任何为这颗 CPU 编译的程序都能被证明，不用任何人再写一条约束。[[circuits]] 里的电路针对一个陈述；zkVM 的电路针对一台机器。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="zkVM 流水线：程序、RISC-V 二进制、执行轨迹、约束、STARK 证明、递归、包装后的证明、验证方">
<defs><marker id="zkvms-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="140" height="50" rx="8" class="fx-box2"/>
<text x="90" y="42" text-anchor="middle" class="fx-t-b">Rust 程序</text>
<text x="90" y="60" text-anchor="middle" class="fx-t-sm">比如一个 EVM 客户端</text>
<rect x="190" y="20" width="140" height="50" rx="8" class="fx-box2"/>
<text x="260" y="42" text-anchor="middle" class="fx-t-b">RISC-V 二进制</text>
<text x="260" y="60" text-anchor="middle" class="fx-t-sm">标准编译器</text>
<rect x="360" y="20" width="140" height="50" rx="8" class="fx-hl"/>
<text x="430" y="42" text-anchor="middle" class="fx-t-b">执行轨迹</text>
<text x="430" y="60" text-anchor="middle" class="fx-t-sm">每个周期一行</text>
<rect x="530" y="20" width="130" height="50" rx="8" class="fx-hl"/>
<text x="595" y="42" text-anchor="middle" class="fx-t-b">约束</text>
<text x="595" y="60" text-anchor="middle" class="fx-t-sm">第 i 行 → 第 i+1 行</text>
<line x1="160" y1="45" x2="186" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="330" y1="45" x2="356" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="500" y1="45" x2="526" y2="45" class="fx-line" marker-end="url(#zkvms-ah)"/>
<rect x="20" y="120" width="190" height="56" rx="8" class="fx-blue"/>
<text x="115" y="143" text-anchor="middle" class="fx-t-b">分段证明</text>
<text x="115" y="162" text-anchor="middle" class="fx-t-sm">STARK，多块 GPU 并行</text>
<rect x="245" y="120" width="190" height="56" rx="8" class="fx-blue"/>
<text x="340" y="143" text-anchor="middle" class="fx-t-b">递归</text>
<text x="340" y="162" text-anchor="middle" class="fx-t-sm">合并成一个证明</text>
<rect x="470" y="120" width="190" height="56" rx="8" class="fx-ok"/>
<text x="565" y="143" text-anchor="middle" class="fx-t-b">包装：Groth16/PLONK</text>
<text x="565" y="162" text-anchor="middle" class="fx-t-sm">约 260 B，约 27 万 Gas</text>
<path d="M595,70 L595,94 L115,94 L115,116" fill="none" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="210" y1="148" x2="241" y2="148" class="fx-line" marker-end="url(#zkvms-ah)"/>
<line x1="435" y1="148" x2="466" y2="148" class="fx-line" marker-end="url(#zkvms-ah)"/>
<rect x="470" y="200" width="190" height="40" rx="8" class="fx-box"/>
<text x="565" y="225" text-anchor="middle" class="fx-t">验证方：合约或客户端</text>
<line x1="565" y1="176" x2="565" y2="196" class="fx-line" marker-end="url(#zkvms-ah)"/>
<text x="20" y="222" class="fx-t-sm">CPU 电路（走一步的规则）只写一次、审计一次，</text>
<text x="20" y="238" class="fx-t-sm">每个编译成 RISC-V 的程序都复用它。</text>
</svg>
<figcaption>图 1 · zkVM 流水线。昂贵且高度并行的部分是证明各段轨迹；递归把它们合并，最后一层 SNARK“包装”让结果小到能上以太坊（见 [[snarks-starks]]）。验证方只看到程序的身份、它的公开输入输出，以及证明。</figcaption>
</figure>

亲手单步走一段小小的轨迹。这个程序计算 \(x^3 + x + 5\)——和 [[circuits]] 里是同一个陈述——只不过现在是四条机器指令：

::demo[zkvms-trace]

> [!THINK] 就算目标是证明以太坊区块，为什么大多数 zkVM 实现的是 RISC-V，而不是 EVM 本身？
> 先猜，再点开答案。
> ---
> 三个原因。RISC-V 又小又固定：SP1 团队对它全部 62 个 RISC-V 操作码做了形式化验证，换成 EVM 的 256 位字和 Gas 规则就难得多。普通编译器本来就以它为目标，所以任何 Rust、C 或 Go 程序都能原样运行。而证明一个编译成 RISC-V 的*现成*以太坊客户端，天然就与以太坊完全等价——也就是 [[zk-rollups]] 里的“第 1 类”——不用再维护一份要时刻和 EVM 保持一致的第二套实现。代价是开销：每一步 EVM 操作都会变成许多个 RISC-V 周期。

> [!REMI] Harbor 会用 zkVM 证明什么
> 雷米的外包开发者问：要不要把 Harbor 杯的年龄门禁改写成 zkVM 里的几行 Rust？对这个门禁，答案是不要：手写的电路很小，每位玩家都在手机上生成证明，zkVM 在手机上太重了。但雷米还有另一个问题，正好适合 zkVM。Harbor 杯的比赛结果来自游戏服务器的物理引擎代码，玩家嘀咕服务器可能动手脚。有了 zkVM，服务器用公开的 Rust 物理引擎处理记录下的输入，再发布一份证明：正是*这份代码*得出了*这些结果*——任何人都能在 Base 上核对，花费远低于一美分。

这一课拆成六块：

- ① 从程序到轨迹再到证明
- ② 周期、预编译与分段续证
- ③ 实时证明的预算
- ④ 实时证明的战绩，2025–26
- ⑤ L1 zkEVM 计划：从可选到强制
- ⑥ 漏洞、多重证明与形式化验证

## @mechanics

### ① 从程序到轨迹再到证明

zkVM 由两半组成。**执行器**像任何模拟器一样运行程序，并记下轨迹；**证明器**把轨迹变成证明。夹在中间的是约束系统，通常是一种 **AIR**（algebraic intermediate representation，代数中间表示）：把第 \(i\) 行和第 \(i+1\) 行联系起来的多项式方程。对乘法指令，用一个**选择子**列 \(s_{\text{mul}}\)——在执行乘法的行上为 1，其他行为 0：

$$
s_{\text{mul}}(i)\,\big(r_d(i{+}1) - r_a(i)\,r_b(i)\big) = 0
$$

其中 \(r_a(i)\) 和 \(r_b(i)\) 是第 \(i\) 行的源寄存器，\(r_d(i{+}1)\) 是下一行的目标寄存器；选择子让这条方程在做别的事的行上失效。真实的 zkVM 为每类指令都有这样一组方程，外加约束 pc 正确前进、没被写的寄存器保持不变，以及每次内存读取都返回最后一次写入的值（这用置换或查找论证来检查，而不是逐行检查）。

接下来由 [[snarks-starks]] 里的 STARK 机器接手。每一列都在一个由 \(N\) 个单位根 \(\{1, \omega, \omega^2, \dots\}\) 构成的定义域上插值成多项式，于是“第 \(i+1\) 行”就变成“在 \(\omega x\) 处求值”。一条约束在每一行都成立，意味着约束多项式在整个定义域上为零，而这个定义域的消失多项式就是简单的 \(x^N - 1\)：

$$
C\big(T(x),\, T(\omega x)\big) = Q(x)\,\big(x^{N} - 1\big)
$$

其中 \(T\) 代表各轨迹列，\(C\) 把全部约束组合起来，\(N\) 是行数，\(Q\) 是证明者要承诺的商多项式。这又是 [[circuits]] 里 QAP 的想法，只是选了一个让 \(Z(x)\) 极易求值的定义域。然后 FRI 证明被承诺的各列和 \(Q\) 的次数都很低。

客户程序（guest program）看起来就是普通的 Rust。下面这段按 SP1 的惯例写成（简化版，未在本课程环境中编译）：从证明者输入里读到的值保持私密，传给 `commit` 的值成为证明的公开输出。

```rust
// guest program: runs inside the zkVM (simplified SP1 style)
#![no_main]
sp1_zkvm::entrypoint!(main);

pub fn main() {
    // private input: stays inside the proof
    let birth_year = sp1_zkvm::io::read::<u32>();
    // this value is also committed, so it becomes public
    let this_year = sp1_zkvm::io::read::<u32>();
    // plain 32-bit arithmetic: the zkVM's circuit already
    // constrains every RISC-V add and compare correctly
    assert!(this_year >= birth_year + 18, "not eligible");
    sp1_zkvm::io::commit(&this_year);
}
```

对比 [[circuits]] 里的年龄门禁：在那里，外包开发者得自己写范围检查，结果漏了一条约束。在这里，比较是一条普通的 RISC-V 指令，它的约束由 zkVM 团队写好、审计过一次。风险从每一位应用开发者身上，转移到一个被广泛审查的电路上。（和 [[circuits]] 里一样，真正的门禁不会轻信一个光秃秃的出生年份：程序还要验证签发方对它的签名，见 [[zk-apps]]。）

### ② 周期、预编译与分段续证

zkVM 的成本按**周期**（cycle）计，也就是轨迹的行数。几个公开的参照点：

- ZKsync 的 Airbender 在一块 H100 GPU 上约每秒 **2,180 万个周期**，并在单块 GPU 上用不到 35 秒证明了一个平均的以太坊区块（2025 年 6 月）。两者合起来意味着，当时一个平均区块至多约 \(35 \times 21.8 \times 10^{6} \approx 7.6 \times 10^{8}\) 个周期——每个区块几亿个周期。
- Jolt（a16z）的 RISC-V 证明器在 32 个 CPU 核上每秒超过 150 万个周期，仍标注为 alpha。

有两项技术让这些数字可控。

**预编译**（precompile）。有些操作用普通 RISC-V 指令来做贵得离谱：一次 Keccak-256 哈希是一长串 64 位的位运算，一次 ECDSA 签名恢复或一次 BN254 配对是成千上万次、按 32 位拆开来做的域乘法。以太坊区块时时刻刻都在哈希（每个 trie 节点、每个存储键），所以 zkVM 会加上专门的表——常叫“芯片”（chip）——把一次 Keccak 置换或一次曲线运算当作一个整体来证明。客户程序像发起系统调用一样调用它们，查找论证把芯片的行和主 CPU 轨迹连起来。zkVM 的速度很大一部分来自预编译，它那些定制的、容易出错的电路也有很多藏在这里。

**分段续证与递归**（continuation and recursion）。几亿行的轨迹被切成固定大小的**段**。每一段单独证明，能用多少块 GPU 就用多少块；每个分界处的机器状态都会被承诺，好让相邻两段必须对得上。然后递归把各段证明一层层合并成一个证明，再包装成 Groth16 或 PLONK 送上以太坊——[[zk-rollups]] 已经推演过这棵聚合树。GPU 足够多时，延迟大致是

$$
T_{\text{证明}} \approx \frac{C}{G\,r\,\eta} + t_{0}
$$

其中 \(C\) 是周期数，\(G\) 是 GPU 数，\(r\) 是每块 GPU 每秒能证明的周期数，\(\eta\) 是并行效率（小于 1，因为不是所有东西都能完美拆分），\(t_0\) 是聚合和包装的固定开销——加多少 GPU 也消除不了。

### ③ 实时证明的预算

2025 年 7 月，以太坊基金会定义了**实时证明**（real-time proving）：在 **99 分位数上 10 秒内**证明主网区块，所用本地硬件不超过 **10 万美元**、功耗不超过 **10 kW**，完全开源，安全性至少 **128 比特**（起初接受 100 比特），证明不超过 **300 KiB**，并且**不需要可信设置**。最后这几条，是在这个场景下最终证明保持为基于哈希的 STARK、而不是包装后的 SNARK 的原因。10 kW 的上限关乎谁能出证明：一个条件不错的家庭或小办公室，而不只是数据中心。

把延迟公式对 GPU 数求解，就得到一份预算：

$$
G = \left\lceil \frac{g \cdot c}{r\,\eta\,(T - t_0)} \right\rceil
$$

其中 \(g\) 是区块里的 Gas，\(c\) 是每单位 Gas 对应的 RISC-V 周期数（一个假设：它取决于 zkVM、客户端和区块内容），\(r\) 与 \(\eta\) 同上，\(T\) 是延迟目标，\(t_0\) 是固定开销。

> [!EXAMPLE] 为一个平均区块配置证明器
> 2026 年 9 月，L1 的 Gas 上限是 6,000 万，区块平均用掉约一半，所以取 \(g = 30 \times 10^{6}\)。假设 \(c = 25\) 个周期/Gas，得到 \(7.5 \times 10^{8}\) 个周期，和 Airbender 数字推出来的量级相同。取 \(r = 21.8 \times 10^{6}\)、\(\eta = 0.8\)、\(T = 10\) 秒、\(t_0 = 1.5\) 秒：
> $$
> G = \left\lceil \frac{7.5 \times 10^{8}}{21.8 \times 10^{6} \times 0.8 \times 8.5} \right\rceil = \lceil 5.06 \rceil = 6
> $$
> 一个 6,000 万 Gas 的满块需要 11 块 GPU。用 16 块 GPU，平均区块约需 \(43/16 + 1.5 \approx 4.2\) 秒，接近 Brevis 在 2026 年 7 月报告的 16 块 GPU 下 4.87 秒的均值。工作量约 43 GPU 秒；假设每 GPU 小时约 0.75 美元（由 Ethproofs 的单证明成本粗略反推），每个区块是 \(43 \times 0.75 / 3{,}600 \approx \$0.009\)，全部 7,200 个区块一天约 65 美元。十六块 RTX 5090 连同配套机器约 10 万美元（Brevis 给出的数字），正好卡在以太坊基金会的上限上。

现在把 Gas 上限推到作为 Glamsterdam 之后目标讨论的 2 亿“下限”：要 34 块 GPU、约 21 万美元的硬件，超出预算。这就是证明与扩容之间真正的耦合：**以太坊能安全地提高 Gas 上限的速度，取决于证明器能否跟得上。**动手改改这些假设：

::demo[zkvms]

### ④ 实时证明的战绩，2025–26

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="2025 年 5 月到 2026 年 9 月实时证明里程碑时间线">
<line x1="40" y1="110" x2="650" y2="110" class="fx-line-thick"/>
<circle cx="70" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="220" cy="110" r="7" class="fx-fill-orange"/>
<circle cx="300" cy="110" r="7" class="fx-fill-blue"/>
<circle cx="500" cy="110" r="7" class="fx-fill-green"/>
<circle cx="620" cy="110" r="7" class="fx-fill-green"/>
<text x="70" y="136" text-anchor="middle" class="fx-t-b">2025 年 5 月</text>
<text x="70" y="154" text-anchor="middle" class="fx-t-sm">SP1 Hypercube</text>
<text x="70" y="170" text-anchor="middle" class="fx-t-sm">93% 的区块 &lt; 12 秒</text>
<text x="70" y="186" text-anchor="middle" class="fx-t-sm">约 160 块 RTX 4090</text>
<text x="220" y="66" text-anchor="middle" class="fx-t-b">2025 年 11 月</text>
<text x="220" y="82" text-anchor="middle" class="fx-t-sm">SP1：99.7% &lt; 12 秒</text>
<text x="220" y="98" text-anchor="middle" class="fx-t-sm">用 16 块 RTX 5090</text>
<text x="300" y="136" text-anchor="middle" class="fx-t-b">2025 年 12 月</text>
<text x="300" y="154" text-anchor="middle" class="fx-t-sm">基金会：“从 16 分钟</text>
<text x="300" y="170" text-anchor="middle" class="fx-t-sm">降到 16 秒”</text>
<text x="500" y="50" text-anchor="middle" class="fx-t-b">2026 年 7 月</text>
<text x="500" y="66" text-anchor="middle" class="fx-t-sm">Pico Prism 2.1：6,000 万 Gas 区块</text>
<text x="500" y="82" text-anchor="middle" class="fx-t-sm">99.9% &lt; 10 秒，16 块 GPU；</text>
<text x="500" y="98" text-anchor="middle" class="fx-t-sm">OpenVM 2.1：4 块 GPU，p99 9.7 秒</text>
<text x="620" y="136" text-anchor="middle" class="fx-t-b">2026 年 9 月</text>
<text x="620" y="154" text-anchor="middle" class="fx-t-sm">Ethproofs：</text>
<text x="620" y="170" text-anchor="middle" class="fx-t-sm">每个区块证明</text>
<text x="620" y="186" text-anchor="middle" class="fx-t-sm">约 0.002–0.014 美元</text>
<text x="345" y="222" text-anchor="middle" class="fx-t-sm">速度已解决；开放问题：可证明的 128 比特安全，且证明 ≤ 300 KiB</text>
</svg>
<figcaption>图 2 · 从第一次公开宣称实时证明，到用几块消费级 GPU 常规地在 10 秒内出证明，只用了十六个月。看任何纪录时，都要连同它的硬件、分位数和所证区块的 Gas 上限一起看。</figcaption>
</figure>

| 日期 | 谁 | 结果（据报告） | 硬件 |
|---|---|---|---|
| 2025 年 5 月 20 日 | Succinct SP1 Hypercube | 93% 的主网区块在 12 秒内，平均 10.3 秒 | 约 160 块 RTX 4090（约 30–40 万美元） |
| 2025 年 11 月 18 日 | Succinct SP1 Hypercube | 99.7% 在 12 秒内，95.4% 在 10 秒内 | 16 块 RTX 5090 |
| 2025 年 12 月 18 日 | 以太坊基金会 | “证明延迟从 16 分钟降到 16 秒，成本下降 45 倍” | — |
| 2026 年 7 月 28 日 | Brevis Pico Prism 2.1 | 7,200 个区块（6,000 万 Gas 上限）中 99.9% 在 10 秒内；均值 4.87 秒，P99 9.14 秒 | 16 块 GPU |
| 2026 年 7 月 29 日 | Axiom OpenVM 2.1 预览版 | P99 9.7 秒 | 4 块 RTX 5090 |
| 2026 年 9 月 27 日 | Ethproofs 实时看板 | Axiom 平均 3.5 秒（约 0.011 美元/证明）；ZisK 7.8 秒（约 0.014 美元）；ZisK 用 2 块 GPU 8.3 秒（约 0.0024 美元） | 16 / 8 / 2 块 RTX 5090 |

有两点提醒让这张表保持诚实。第一，纪录不等于平均：在 Ethproofs 自己的看板上，整个群体在 10 秒内完成证明的区块比例是 43.2%，而目标是 70%（2026 年 9 月）。第二，速度已不再是瓶颈。在 2025 年邻近间隙猜想被推翻之后（见 [[snarks-starks]]），以太坊基金会的安全里程碑成了难点：可证明的 100 比特安全、证明不超过 600 KiB，原定 2026 年 5 月底完成，截至 9 月下旬已经延误；128 比特、证明不超过 300 KiB 是 2026 年底的目标。Ethproofs 统计有 1 个 zkVM 达到 128 比特可证明安全，2 个的证明在 300 KiB 以内。看板上的单证明成本每天都在变，还取决于集群怎样计价：同一天（9 月 27 日）的读数里，单个集群约 0.0024–0.014 美元，两个合格的实时证明者约 0.006 美元——统一理解成“约一美分或更少”即可。

2026 年 9 月 Ethproofs 上活跃的 zkVM：ZisK（2025 年从 Polygon 分拆出来）、Axiom 的 OpenVM、Brevis 的 Pico、Succinct 的 SP1、Cysic 的 venus、Zilkworm/Airbender（ZKsync）和 Ziren；RISC Zero 的 R0VM 被标为不活跃。

### ⑤ L1 zkEVM 计划：从可选到强制

今天，以太坊的每个验证者都要重新执行每个区块。这给 Gas 上限设了天花板：大家想保留的最慢的那批验证者，必须来得及跑完（见 [[scaling-problem]]）。如果验证者改为核对每个区块的证明——只要几毫秒——天花板就从“一台家用电脑能执行多少”挪到“一个证明集群能证明多少”，而验证对每个人来说依然便宜。

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="今天每个验证者都重新执行区块；有了执行证明，一个证明者出证明，每个验证者只核对">
<defs><marker id="zkvms-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="22" text-anchor="middle" class="fx-t-b">今天：重新执行</text>
<text x="510" y="22" text-anchor="middle" class="fx-t-b">计划：证明一次，处处核对</text>
<rect x="100" y="36" width="120" height="34" rx="8" class="fx-box2"/><text x="160" y="58" text-anchor="middle" class="fx-t">区块（6,000 万 Gas）</text>
<rect x="30" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="70" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="70" y="156" text-anchor="middle" class="fx-t-sm">全部重跑</text>
<rect x="120" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="160" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="160" y="156" text-anchor="middle" class="fx-t-sm">全部重跑</text>
<rect x="210" y="120" width="80" height="44" rx="8" class="fx-bad"/><text x="250" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="250" y="156" text-anchor="middle" class="fx-t-sm">全部重跑</text>
<line x1="140" y1="70" x2="75" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<line x1="160" y1="70" x2="160" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<line x1="180" y1="70" x2="245" y2="116" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<rect x="360" y="36" width="120" height="34" rx="8" class="fx-box2"/><text x="420" y="58" text-anchor="middle" class="fx-t">区块</text>
<rect x="520" y="36" width="140" height="34" rx="8" class="fx-blue"/><text x="590" y="58" text-anchor="middle" class="fx-t">证明集群</text>
<line x1="480" y1="53" x2="516" y2="53" class="fx-line" marker-end="url(#zkvms-ah2)"/>
<rect x="380" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="420" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="420" y="156" text-anchor="middle" class="fx-t-sm">核对证明</text>
<rect x="470" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="510" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="510" y="156" text-anchor="middle" class="fx-t-sm">核对证明</text>
<rect x="560" y="120" width="80" height="44" rx="8" class="fx-ok"/><text x="600" y="140" text-anchor="middle" class="fx-t-sm">验证者</text><text x="600" y="156" text-anchor="middle" class="fx-t-sm">核对证明</text>
<line x1="570" y1="70" x2="425" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<line x1="585" y1="70" x2="515" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<line x1="600" y1="70" x2="600" y2="116" class="fx-line-hl" marker-end="url(#zkvms-ah2)"/>
<text x="160" y="190" text-anchor="middle" class="fx-t-sm">Gas 上限受最慢的验证者限制</text>
<text x="510" y="190" text-anchor="middle" class="fx-t-sm">Gas 上限受证明者限制；核对依然便宜</text>
</svg>
<figcaption>图 3 · 以太坊为什么想要执行证明。工作量从几千次重复执行变成一次证明，问题也从“家用验证者跟得上吗？”变成“有人能在一个插槽内把它证明出来吗？”</figcaption>
</figure>

按以太坊基金会在 2025–26 年的描述，这个计划分阶段推进：

- **可选证明。** **EIP-8025“可选执行证明”**（Optional Execution Proofs；2025 年 9 月 17 日创建，状态为**草案**）让共识客户端可以核对执行证明、而不必重新执行。证明通过共识网络传播，不经过 EVM；每个载荷至多 4 个证明，`MAX_PROOF_SIZE` 为 400 KiB。2026 年 9 月，基金会把它列入 Hegotá 愿望清单的 A 档（仅次于 FOCIL），作为自愿参与的“zkAttester”；是否纳入尚未决定。
- **先是期望，再是强制。** Ethproofs 列出的阶段是：性能（已完成）、安全（进行中），然后是延迟证明、强制证明，最后是“内置”（enshrined）证明。基金会 2026 年 9 月的优先级文件把强制执行证明暂定在一个代号为 K\* 或更晚的分叉里，远在 Hegotá（2027 年）之后。
- **同时用多个 zkVM。** 验证者可以核对来自几个独立 zkVM 的证明，这样单个 zkVM 的漏洞无法独自让一个坏区块被最终确定。下面的小模型展示了安全与活性之间的取舍：

::demo[zkvms-multiproof]

更长远的弧线是**精简以太坊**（lean Ethereum，2025 年 7 月）：共识、数据和执行都在基于哈希的后量子密码学上重建，其中“精简执行”是一个 SNARK 友好的虚拟机，“可能是 RISC-V”，目标是 L1 约每秒十亿 Gas。这些都还没有上线。截至 2026 年 9 月，以太坊仍然重新执行每一个区块，[[ethereum-roadmap]] 跟踪着各个分叉。

### ⑥ 漏洞、多重证明与形式化验证

zkVM 把风险集中起来：一个电路守护着所有用它证明的程序。所以它的漏洞非常要紧，而漏洞确实会发生。

> [!WARN] zkVM 与证明器漏洞，2025–26
> - **SP1**：6.0.2 版中 `JALR` 指令的一个漏洞被一致性测试发现，在 6.1.0 版中修复（2026 年 5 月 20 日）。
> - **Aztec**：其 Alpha V5 证明系统的一个严重可靠性缺陷于 2026 年 8 月 7 日披露——攻击者本可以造出一份能通过验证、对应网络本应拒绝的交易的证明；团队表示无法确定是否有人利用过。
> - **Taiko**：2026 年 6 月，其 SGX（TEE）证明路径被利用，损失约 170 万美元；此后它要求每一段被证明的区间至少有一份 SP1 或 RISC Zero 的零知识证明。
> - zkSecurity 的 zkbugs 目录收录了 139 个可复现的电路漏洞；2025 年邻近间隙猜想被推翻后，连宣称的安全等级本身都得重新推导。

防线层层叠加：

- **形式化验证。** SP1 Hypercube 于 2026 年 2 月在主网上线，全部 62 个 RISC-V 操作码都对照规范做了形式化验证。以太坊基金会支持的 Verified-zkEVM 项目（ArkLib、用 Lean 写的 RISC-V 规范），以及基金会的“better.codes”挑战（2026 年 8 月，由 AI 智能体提交 Lean 证明），都在往同一个方向推。
- **多个独立的证明者。** Base 的 Azul 升级（2026 年 5 月）把一份 TEE 证明和一份 SP1 零知识证明配成一对，两者一致时提款约一天就能最终确定；Taiko 要求两份不同类型的证明。在 L1 上，就是上面的 k-of-n 规则。
- **被证明对象的多样性。** 如果每个 zkVM 证明的都是*同一个* Rust EVM 客户端，这个客户端的漏洞就是“共模”的，演示里的 \(q\) 滑块展示的正是这一点。客户端多样性（见 [[nodes-clients]]）在 zkVM 内部同样重要。

最后一个问题是：谁来运行证明者？出证明是一项竞争性服务：Succinct 在官网上报告已用 SP1 生成约 630 万份证明，Lagrange 等证明者网络出售证明算力。以太坊基金会设下 10 kW、10 万美元的上限和“在家出证明”的目标，就是为了在证明变成强制之后，证明一个以太坊区块不至于依赖少数几个数据中心。

同样的机器也延伸到了以太坊区块之外。证明一个机器学习模型被正确运行，是规模大得多的 zkVM 式问题，小模型至今也只有每*分钟*几十到几百个词元（见 [[verifiable-ai]]）；而由于最后的 STARK 只用哈希，zkVM 证明是通往 [[open-problems]] 里讨论的后量子以太坊的路线之一。

> [!FACT] zkVM 现状（截至 2026 年 9 月）
> - 以太坊区块的实时证明已经在约 16 块 RTX 5090 上实现（预览版用 4 块），每个区块约一美分或更少；开放问题是在证明很小的前提下达到可证明的 128 比特安全。
> - Ethproofs 上有七个活跃的 zkVM；Base、Taiko 和 Mantle 已经用 zkVM 证明（SP1、RISC Zero）来保护 L2 提款。
> - L1 执行证明还只是计划：EIP-8025 是草案，强制证明排在 Hegotá 之后的一个占位分叉里。

## @analogy
想象一台**会打印纸带的收银机**。店主不想让审计员把每笔销售重数一遍，审计员也不想信任店主。于是双方约定用一台认证过的收银机：它的操作手册——每按一个键，屏幕和钱箱怎样变化——由监管部门检查过一次。每笔交易都在纸带上打出一行，纸带就是轨迹。要审计一天的账，你不必重做那些销售；只要检查纸带上的每一行都按手册从上一行推出、当天从零开始、底部的合计等于声称的数。

zkVM 把这场审计压缩成一枚印章。证明者走完整条纸带，产出一份证明——几百字节——说明*每一行*都遵守手册；任何人几毫秒就能核对这枚印章。新商品不需要新的检查，因为收银机从来不变：这就是 zkVM 和手写电路的区别，后者相当于每卖一种新商品就认证一台新机器。

类比失效的地方很有启发。真实收银机的纸带有几千行，一个以太坊区块的纸带有几亿行，所以审计要拆给许多块 GPU，再用递归缝回去。认证过的手册本身也可能有错，那样每一天的审计都会以同样的方式出错——这就是 zkVM 要做形式化验证、以太坊想要几台独立收银机的原因。还有，印章证明的是纸带前后一致，而不是程序选对了：一个被正确证明的有漏洞的程序，依然有漏洞。

## @misconceptions
- **“zkVM 证明了我的程序是正确的。”** —— 它证明的是：*这个*二进制文件，在*这些*输入上运行，产出了*这个*输出。程序有漏洞，证明就会忠实地为有漏洞的结果盖章。
- **“以太坊已经在用零知识证明验证区块了。”** —— 截至 2026 年 9 月，每个验证者仍在重新执行。EIP-8025（可选证明）是草案，强制证明排在 Hegotá 之后的占位分叉里。
- **“实时证明需要一个数据中心。”** —— 2026 年的纪录用的是 16 块消费级 RTX 5090，某个预览版只用了 4 块；以太坊基金会的目标把硬件限制在 10 万美元、10 kW 以内。
- **“写 Rust 而不写电路，就没有电路漏洞了。”** —— 漏洞被挪进了 zkVM 本身，一出问题就影响所有人（2026 年 SP1 的 `JALR` 漏洞）；这就是形式化验证和多个 zkVM 为什么重要。
- **“剩下的问题是速度。”** —— 速度在 2025–26 年基本解决了。开放问题是：证明不超过 300 KiB 时达到可证明的 128 比特安全，以及让出证明这件事保持去中心化。

## @takeaways
- zkVM 证明的是一颗 CPU：一次运行变成执行轨迹（每个周期一行），约束检查每一对相邻的行，以及第一行和最后一行。
- RISC-V 让普通编译器和现成软件（包括以太坊客户端）原样运行；预编译处理哈希和曲线运算，分段续证加递归把工作分给多块 GPU。
- 成本随周期数增长：所需 GPU 约为 \(\lceil gc / (r\eta(T - t_0)) \rceil\)；一个平均 3,000 万 Gas 的区块要在 10 秒内证明，大约需要 6–11 块 GPU，成本约一美分。
- 实时证明已经实现（2026 年 7 月，16 块 GPU 上 99.9% 的 6,000 万 Gas 区块在 10 秒内）；安全里程碑（先 100、再 128 个可证明比特）是尚未完成的工作。
- 以太坊的计划把执行证明从可选（EIP-8025，草案）推向强制（K\* 或更晚），并用多个 zkVM 和形式化验证来约束漏洞。

## @quiz
1. zkVM 执行轨迹里的每一行代表什么？
   - [ ] 区块里的一笔交易
   - [x] 机器在一个时钟周期的状态：pc、寄存器和正在执行的指令
   - [ ] 电路的一条约束
   - [ ] 证明集群里的一块 GPU
   > 约束再按指令的规则，把每一行和下一行联系起来；行数就是周期数，证明成本正是按它增长的。
2. 在玩具轨迹里，马洛里改了某一个周期的结果，之后的一切都照实计算。会发生什么？
   - [ ] 之后所有的转移约束都失败
   - [ ] 什么也不会发生：后面的行是一致的，所以证明能通过
   - [x] 恰好一条转移约束失败，而这一条失败就足以让有效证明不可能存在
   - [ ] 只有第一行的边界约束失败
   > 被改的那一行不是由它的上一行推出来的，所以那一次转移的方程被违反；后面的行则是从被改的那行正确推出的。证明要求每条约束都成立，一处违反就够了。
3. zkVM 为什么要为 Keccak-256 和椭圆曲线运算加预编译？
   - [x] 因为这类操作要花非常多的 RISC-V 周期，而一张专门的表把每次调用当作一个整体来证明，便宜得多
   - [ ] 因为 RISC-V 根本算不了哈希
   - [ ] 因为以太坊的规则要求单独证明预编译
   - [ ] 因为预编译不需要任何约束
   > 一次 Keccak 置换是一长串按 32 位拆开来做的 64 位位运算；一个专门的芯片，经查找论证与 CPU 轨迹相连，要便宜得多。预编译依然是电路，依然可能有漏洞。
4. 一个区块用了 \(6 \times 10^{7}\) Gas；假设每单位 Gas 25 个周期，\(r = 21.8 \times 10^{6}\) 周期/GPU 秒，\(\eta = 0.8\)，目标 10 秒，固定开销 1.5 秒。大约需要多少块 GPU？
   - [ ] 2
   - [ ] 69
   - [ ] 160
   - [x] 11
   > \(G = \lceil (6 \times 10^7 \times 25) / (21.8 \times 10^6 \times 0.8 \times 8.5) \rceil = \lceil 10.1 \rceil = 11\)。160 是 2025 年 5 月第一次公开实时证明演示所用的 RTX 4090 数量。
5. 为什么要求来自不同 zkVM 的 2-of-3 证明，也不能完全防住它们共同证明的那个 Rust EVM 客户端里的漏洞？
   - [ ] 因为 2-of-3 比 1-of-1 更弱
   - [x] 因为共享客户端里的漏洞是“共模”的：三个 zkVM 会忠实地证明同一个错误的执行
   - [ ] 因为同一时间只能运行一个 zkVM
   - [ ] 因为 EIP-8025 禁止每个区块有一个以上的证明
   > k-of-n 稀释的是各 zkVM 彼此独立的漏洞（各自 2% 在 2-of-3 下变成约 0.12%），而不是它们共享组件里的漏洞。多样性必须延伸到被证明的对象上。
6. 截至 2026 年 9 月，L1 执行证明处于什么状态？
   - [ ] 自 Fusaka 升级起就是强制的
   - [ ] 已作为选项在每个共识客户端里上线
   - [x] EIP-8025（可选证明）是提议纳入 Hegotá 的草案；强制证明暂定在之后的一个占位分叉里
   - [ ] 在 2025 年的可靠性冲击之后被放弃了
   > 速度目标已经达到，但以太坊基金会还在推进它的安全里程碑。每个验证者仍然重新执行区块。

## @further
- [以太坊基金会：Shipping an L1 zkEVM #1: Realtime Proving（2025 年 7 月）](https://blog.ethereum.org/2025/07/10/realtime-proving) —— 实时证明的定义，以及走向基于证明的验证的路径。
- [以太坊基金会：Shipping an L1 zkEVM #2: The Security Foundations（2025 年 12 月）](https://blog.ethereum.org/en/2025/12/18/zkevm-security-foundations) —— 可靠性冲击之后的 100 比特与 128 比特里程碑。
- [EIP-8025：可选执行证明](https://eips.ethereum.org/EIPS/eip-8025) —— 让共识客户端核对证明而不必重新执行的草案。
- [Ethproofs](https://ethproofs.org/) —— 各 zkVM 与集群的实时证明时间、成本和安全等级。
- [ZKsync Airbender](https://www.zksync.io/airbender) —— 一个 RISC-V zkVM 公布的每秒周期数和单 GPU 区块证明数据。
- [a16z Jolt](https://github.com/a16z/jolt) —— 一个建立在查找论证和 sum-check 之上的 zkVM，代码开放可读。

## @next
我们现在能证明一个口令、一个电路、一个多项式和一整个程序。人们真正用它来做什么？[[zk-apps]] 转向身份、协处理器和 zkTLS，最后让萨姆带着一份关于年龄和船只所有权、却对两者都只字不提的证明，走进 Harbor 杯。
