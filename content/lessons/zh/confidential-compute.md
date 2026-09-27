---
id: confidential-compute
prereqs: ethereum-privacy, commitments, zk-intuition, mev, near
demo: confidential-compute
---

# 在密文上计算：FHE、MPC 与 TEE

## @hook
零知识证明让你展示结果而不展示输入——可总有人在明文上做计算。如果数据谁都不许看，连干活的机器也不行呢？有三种技术在尝试：FHE 在加密后的数字上计算，MPC 把秘密拆给好几方，TEE 把计算锁进一块密封的芯片。每一种都把信任挪到了不同的地方。

## @bridge
[[ethereum-privacy]] 藏住了*谁*付钱给*谁*。[[commitments]] 展示了藏起来也能相加的 Pedersen 承诺，[[zk-intuition]] 证明的是关于你自己手里秘密的事实。这一课处理更难的情形：**共享的私密状态**——密封出价拍卖、加密余额、私密订单流（见 [[mev]]），也就是许多人的秘密要在同一次计算里相遇。这一课落在第 ② 个观念：验证——对每一种技术，你到底要信任什么？这份信任一旦被打破，你怎么知道？第 ③ 个观念紧随其后：谁掌握着能打开数据的钥匙。

## @intuition
假设 Harbor（港湾）DAO 要在理事会里统计一次秘密投票。下面是三种谁也看不到任何一张选票的计法。

1. **会做加法的锁盒（FHE）。** 每个投票人把选票锁进一种特殊的盒子：任何人都能把两个锁着的盒子合成一个锁着的盒子，里面装的是两者之*和*，而不用打开任何一个。计票员把所有盒子加在一起，把最后一个盒子交给持钥人，持钥人只打开总数。
2. **撕碎的选票（MPC）。** 每个投票人把自己的一票写成三个看似随机、加起来正好等于真实票数的数，分给三位计票员各一个。每位计票员把自己收到的数加起来——单看毫无意义——三个和合在一起才揭示总数。除非计票员串通，没有人看得到任何一票。
3. **密封的房间（TEE）。** 大家把选票交给一位在上锁房间里工作的公证人。房间的建造商在里面装了一台摄像机，它会出具一份签了名的证书：“这个房间是密封的，里面运行的正是这套计票程序。”你信任的是这个房间和它的建造商。

**全同态加密**（fully homomorphic encryption，FHE）、**多方安全计算**（secure multi-party computation，MPC）和**可信执行环境**（trusted execution environment，TEE），就是把这三个想法做精确。它们与其说是对手，不如说是三个放置信任的不同位置。

> [!REMI] Harbor 的密封出价拍卖
> Harbor DAO 想用密封出价的方式拍卖第一艘传奇船。[[commitments]] 里的承诺–揭示设计能用，但揭示时每一个落选的出价都会公开，最后一个揭示的人还保留着沉默的选项。用 FHE，合约收到的是*加密的*出价，在加密状态下比较大小，只揭示赢家和成交价；落选的出价永远不会被解密。这不是假想：Zama 在 2026 年 1 月就用一场出价经 FHE 加密的拍卖出售了自己的代币——认购承诺 1.185 亿美元，实际支付 4,400 万美元，以每枚 0.05 美元的价格卖出 8.8 亿枚。

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="FHE、MPC 和 TEE 中数据在哪里可见、你要信任谁">
<rect x="14" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="119" y="38" text-anchor="middle" class="fx-t-b">FHE</text>
<rect x="30" y="52" width="178" height="40" rx="6" class="fx-hl"/><text x="119" y="76" text-anchor="middle" class="fx-t">数据由用户加密</text>
<rect x="30" y="104" width="178" height="40" rx="6" class="fx-box2"/><text x="119" y="122" text-anchor="middle" class="fx-t">任何服务器都能</text><text x="119" y="137" text-anchor="middle" class="fx-t-sm">在密文上计算（慢）</text>
<rect x="30" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="119" y="174" text-anchor="middle" class="fx-t">解密密钥</text><text x="119" y="189" text-anchor="middle" class="fx-t-sm">由一个委员会保管</text>
<text x="119" y="222" text-anchor="middle" class="fx-t-sm">信任：数学，加上</text><text x="119" y="238" text-anchor="middle" class="fx-t-sm">持钥人不串通</text>
<rect x="236" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="341" y="38" text-anchor="middle" class="fx-t-b">MPC</text>
<rect x="252" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="278" y="76" text-anchor="middle" class="fx-t-sm">份额 1</text>
<rect x="315" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="341" y="76" text-anchor="middle" class="fx-t-sm">份额 2</text>
<rect x="378" y="52" width="52" height="40" rx="6" class="fx-hl"/><text x="404" y="76" text-anchor="middle" class="fx-t-sm">份额 3</text>
<rect x="252" y="104" width="178" height="40" rx="6" class="fx-box2"/><text x="341" y="122" text-anchor="middle" class="fx-t">各方一起计算</text><text x="341" y="137" text-anchor="middle" class="fx-t-sm">消息往来很多</text>
<rect x="252" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="341" y="174" text-anchor="middle" class="fx-t">没有哪一方</text><text x="341" y="189" text-anchor="middle" class="fx-t-sm">见过完整的秘密</text>
<text x="341" y="222" text-anchor="middle" class="fx-t-sm">信任：串通或被黑的</text><text x="341" y="238" text-anchor="middle" class="fx-t-sm">不到 t 方</text>
<rect x="458" y="14" width="210" height="250" rx="10" class="fx-box"/><text x="563" y="38" text-anchor="middle" class="fx-t-b">TEE</text>
<rect x="474" y="52" width="178" height="40" rx="6" class="fx-hl"/><text x="563" y="76" text-anchor="middle" class="fx-t">数据加密后发送</text>
<rect x="474" y="104" width="178" height="40" rx="6" class="fx-btc"/><text x="563" y="122" text-anchor="middle" class="fx-t">在芯片内部解密</text><text x="563" y="137" text-anchor="middle" class="fx-t-sm">快，接近原生速度</text>
<rect x="474" y="156" width="178" height="40" rx="6" class="fx-bad"/><text x="563" y="174" text-anchor="middle" class="fx-t">证明报告（quote）</text><text x="563" y="189" text-anchor="middle" class="fx-t-sm">由厂商密钥签名</text>
<text x="563" y="222" text-anchor="middle" class="fx-t-sm">信任：芯片厂商，以及</text><text x="563" y="238" text-anchor="middle" class="fx-t-sm">物理上掌握硬件的人</text>
</svg>
<figcaption>图 1 · 三个放置信任的位置。在 FHE 里，数据处处都是加密的，风险转移到能解密的人身上；在 MPC 里，只要串通的人不够多，没有任何一方持有完整的秘密；在 TEE 里，数据在处理器内部被解密，你信任的是芯片、厂商的签名密钥和机器的物理安全。</figcaption>
</figure>

> [!THINK] 在三位计票员的“撕碎选票”方案里，如果其中两位把手里的数对一对，会怎样？
> 先猜，再点开答案。
> ---
> 每一票被拆成三个加起来等于它的份额，两位计票员仍然缺第三份，所以什么也学不到。三位一起，就能重建每一张票。MPC 的承诺永远是有条件的：“除非 \(n\) 方中至少有 \(t\) 方串通或被黑，否则就是隐私的。”选定 \(t\) 和 \(n\)，并挑选真正彼此独立的参与方，就是全部的安全设计。

这一课拆成五块：

- ① FHE：在密文上计算，以及噪声问题
- ② 链上的 FHE：2026 年的现状
- ③ MPC：秘密分享、门限签名及其代价
- ④ TEE：密封的硬件、远程证明，以及 2025–26 年的攻击
- ⑤ 选择与组合：设计指南

## @mechanics

### ① FHE：在密文上计算，以及噪声问题

**同态**加密让你直接在密文上计算：对加密值做运算，得到的是结果的密文。最简单的例子用的正是你熟悉的曲线运算。**指数 ElGamal** 在公钥 \(K = kG\) 下这样加密一个小整数 \(m\)：

$$
\mathrm{Enc}(m) = (rG,\; mG + rK)
$$

其中 \(G\) 是曲线生成元，\(k\) 是秘密的解密密钥，\(r\) 是每次加密都重新选的随机数。后半部分就是一个 Pedersen 承诺（见 [[commitments]]），只不过它的第二个生成元是公钥——而这一次确实有人知道它的离散对数 \(k\)，因此能打开它：\(mG = (mG + rK) - k(rG)\)。把两个密文逐点相加，得到 \(\big((r_1 + r_2)G,\ (m_1 + m_2)G + (r_1 + r_2)K\big)\)——正是 \(m_1 + m_2\) 的密文。动手试试：下面的演示统计一次加密的 Harbor DAO 投票，并把 \(k\) 拆给三位持钥人，只有三人合作才能解出总数。

::demo[confidential-compute-tally]

ElGamal 只会做加法。**全**同态加密同时支持加法和乘法，而任何计算都能用这两种运算写成一个电路（见 [[circuits]]）。克雷格·金特里（Craig Gentry）在 2009 年给出了第一个构造。现代方案建立在“带误差学习”（learning with errors）这类格问题之上，每个密文都带着一点随机**噪声**来掩盖消息。示意地说，消息 \(m\) 被存成 \(\Delta m + e\)，只有当

$$
|e| < \frac{\Delta}{2}
$$

时才能正确解密。其中 \(\Delta\) 是相邻两个编码消息值之间的间距，\(e\) 是累积的噪声。加法把噪声相加；乘法让噪声涨得快得多，在简单的方案里大致与两份噪声的乘积相当。预算一旦耗尽，解密出来的就是乱码。

> [!EXAMPLE] 一份噪声预算
> 假设 \(\Delta = 2^{28}\)，每个新鲜密文的噪声 \(|e| \le B = 2^{10}\)。\(k\) 个密文之和的噪声至多是 \(kB\)，所以只要 \(kB < \Delta/2\)，也就是 \(k < 2^{28} / 2^{11} = 2^{17} = 131{,}072\) 次加法，解密都还正确。相比之下，连续做几次乘法就可能把同样的预算用光。

金特里的关键想法是**自举**（bootstrapping）：在一个噪声很大的密文上同态地运行解密电路，得到同一个值的新密文，噪声又变小了。**TFHE**——意思是“环面（Torus）上的 FHE”，不是“门限 FHE”——在每个逻辑门之后都自举一次；它 2016 年的论文报告每次自举约 13 毫秒。正是这种逐次运算的成本，让 FHE 仍比明文计算慢好几个数量级。

FHE 留下了一个问题：**谁来解密？**谁拿着密钥，谁就能读到一切。所以链上系统用 MPC（见第 ③ 部分）把密钥拆给一个委员会，只有达到门限的成员同意、而且只针对规则允许的值——投票总数、拍卖的赢家、你自己的余额——才会解密。

### ② 链上的 FHE：2026 年的现状

Zama 的协议是最完整的部署。普通链上的合约持有指向加密值的**句柄**；繁重的 FHE 计算在链下的协处理器上运行；解密密钥则放在一个门限 MPC 密钥管理服务里，由“13 个节点按 2/3 多数规则”运作。为这种模式设计的代币标准 **ERC-7984**（机密同质化代币）是 OpenZeppelin 和 Zama 提出的草案：余额和转账金额是密文，地址仍然可见。

> [!FACT] 链上机密计算的现状（截至 2026 年 9 月）
> - **Zama**：“2025 年 12 月 31 日，Zama 协议在主网上线”；据报道，第一笔机密 USDT 转账的 Gas 约 0.13 美元。Zama 自己给出的吞吐量：“CPU 上每秒超过 20 笔交易”，目标是 2026 年底在 GPU 上达到每条链每秒 500–1,000 笔，并计划在 2027–28 年用 ASIC 达到每秒 10 万笔以上（厂商说法）。据报道，Zama 于 2025 年 6 月融资 5,700 万美元，估值超过 10 亿美元。
> - **现实的一面**：2026 年 5–6 月，一纸美国法院命令让 Circle 冻结了 Zama 的机密 USDC 包装合约四天（5 月 29 日至 6 月 2 日）——**机密代币仍然继承发行方的冻结权**。一个机密的 Morpho 借贷金库在七周内超过了 4,000 万美元。
> - **其他**：Fhenix 的 CoFHE 在测试网上运行，主网“即将上线”（它在 2026 年 7 月收购了 Sunscreen）。**Inco Lightning 基于 TEE，而不是 FHE**，2026 年 6 月 15 日在 Base 上线。

### ③ MPC：秘密分享、门限签名及其代价

MPC 让 \(n\) 方用各自的私密输入共同计算一个函数，而每一方只知道输出。它的基本工具是**秘密分享**（secret sharing）。在**沙米尔方案**（Shamir's scheme）里，分发者把秘密 \(s\) 藏成素数域上一个 \(t - 1\) 次随机多项式的常数项，把点 \((i, f(i))\) 交给第 \(i\) 方：

$$
f(x) = s + a_1 x + \dots + a_{t-1} x^{t-1} \pmod p, \qquad s = f(0) = \sum_{j} y_j \prod_{m \ne j} \frac{x_m}{x_m - x_j}
$$

其中 \(a_1, \dots, a_{t-1}\) 是随机系数，\(p\) 是素数，\((x_j, y_j)\) 是凑到一起的份额，第二个等式是在 \(x = 0\) 处的**拉格朗日插值**。任意 \(t\) 个点能唯一确定一个 \(t-1\) 次多项式；只有 \(t - 1\) 个点时，\(s\) 的*每一个*取值都同样说得通，所以这些份额不泄露任何信息。

> [!EXAMPLE] 一个能手算的 3-of-5 拆分
> 在模 \(p = 97\) 下，取 \(s = 42\)、\(f(x) = 42 + 7x + 3x^2\)。份额是 \(f(1) = 52\)、\(f(2) = 68\)、\(f(3) = 90\)、\(f(4) = 21\)、\(f(5) = 55\)。用前三个点，\(x = 0\) 处的拉格朗日权重分别是 \(\tfrac{2 \cdot 3}{1 \cdot 2} = 3\)、\(\tfrac{1 \cdot 3}{(-1) \cdot 1} = -3\) 和 \(\tfrac{1 \cdot 2}{(-2)(-1)} = 1\)，于是 \(s = 3 \cdot 52 - 3 \cdot 68 + 1 \cdot 90 = 42\)。主演示在素数 \(2^{127} - 1\) 上对 Harbor 120 位的恢复秘密做同样的事。

沙米尔**备份**有一个薄弱时刻：要用这个秘密时，得有人在一台机器上把它重建出来。**门限签名**（threshold signature）避开了这个时刻。每一方持有签名密钥的一份，各方运行一个协议，输出一个对群公钥有效的普通签名；完整的私钥在任何地方都不存在。对 Schnorr 式签名来说这很简单，因为签名方程是线性的（\(s = r + cx\) 可以在各方之间相加——主演示就用三份密钥签了名）。ECDSA 不是线性的，所以门限 ECDSA 需要更重的机器；Fireblocks 的 MPC-CMP 协议基于 Canetti、Makriyannis 和 Peled 2020 年的设计，一轮在线交互就能签名。MPC 钱包、交易所托管系统，以及 NEAR 的链签名（chain signatures，见 [[near]]，让一个 NEAR 账户替别的链签交易），都建立在这之上。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="三位理事用密钥份额签名；合成的签名对群公钥有效，完整密钥从未出现">
<defs><marker id="confidential-compute-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="16" y="16" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="35" text-anchor="middle" class="fx-t-b">雷米 · x₁</text><text x="96" y="51" text-anchor="middle" class="fx-t-sm">密钥的一份</text>
<rect x="16" y="76" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="95" text-anchor="middle" class="fx-t-b">萨姆 · x₂</text><text x="96" y="111" text-anchor="middle" class="fx-t-sm">密钥的一份</text>
<rect x="16" y="136" width="160" height="44" rx="8" class="fx-hl"/><text x="96" y="155" text-anchor="middle" class="fx-t-b">理事 3 · x₃</text><text x="96" y="171" text-anchor="middle" class="fx-t-sm">密钥的一份</text>
<rect x="240" y="30" width="200" height="44" rx="8" class="fx-box2"/><text x="340" y="49" text-anchor="middle" class="fx-t">第 1 轮：公布 Rᵢ = rᵢG</text><text x="340" y="65" text-anchor="middle" class="fx-t-sm">R = R₁ + R₂ + R₃，c = H(R‖P‖m)</text>
<rect x="240" y="116" width="200" height="44" rx="8" class="fx-box2"/><text x="340" y="135" text-anchor="middle" class="fx-t">第 2 轮：sᵢ = rᵢ + c·xᵢ</text><text x="340" y="151" text-anchor="middle" class="fx-t-sm">s = s₁ + s₂ + s₃</text>
<line x1="176" y1="38" x2="237" y2="50" class="fx-line" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="98" x2="237" y2="58" class="fx-line" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="158" x2="237" y2="66" class="fx-line" marker-end="url(#confidential-compute-ah)"/>
<line x1="176" y1="46" x2="237" y2="128" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="106" x2="237" y2="136" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/><line x1="176" y1="166" x2="237" y2="144" class="fx-line-muted" marker-end="url(#confidential-compute-ah)"/>
<line x1="340" y1="74" x2="340" y2="113" class="fx-line" marker-end="url(#confidential-compute-ah)"/>
<rect x="490" y="72" width="176" height="60" rx="8" class="fx-ok"/><text x="578" y="94" text-anchor="middle" class="fx-t-b">签名 (R, s)</text><text x="578" y="112" text-anchor="middle" class="fx-t-sm">有效：sG = R + cP</text><text x="578" y="126" text-anchor="middle" class="fx-t-sm">P = P₁ + P₂ + P₃</text>
<line x1="440" y1="138" x2="487" y2="112" class="fx-line-ok" marker-end="url(#confidential-compute-ah)"/>
<text x="340" y="206" text-anchor="middle" class="fx-t-bad">x = x₁ + x₂ + x₃ 从来没有被任何人、在任何地方算出来过</text>
</svg>
<figcaption>图 2 · 一个 3-of-3 的门限 Schnorr 签名，和主演示里一样。每位成员在第 1 轮贡献一个随机数，在第 2 轮贡献一份部分签名；它们的和对群公钥 \(P\) 有效，而 \(P\) 由公开的公钥份额拼成。FROST 等方案加入沙米尔份额和拉格朗日权重，让 \(n\) 人中任意 \(t\) 人就能签名。</figcaption>
</figure>

**代价。** MPC 用通信换计算。在经典的“诚实多数”协议里，每一个乘法门都要求每一方给其余每一方发一条消息：

$$
\text{每个乘法门的消息数} \approx n(n-1)
$$

其中 \(n\) 是参与方的数量。13 方每做一次乘法要交换 \(13 \times 12 = 156\) 条消息，于是一个含一百万个乘法门的电路需要约 1.56 亿条消息，速度的瓶颈在网络，而不在处理器。两方计算则常用**混淆电路**（garbled circuits），这种方法可以追溯到 20 世纪 80 年代。

**实现也会出错。** 2023 年 8 月，两次披露击中了 MPC 钱包：**BitForge**（Fireblocks）在超过 15 家钱包服务商的 GG18、GG20 和 Lindell17 实现里发现了缺陷；**TSSHOCK**（Verichains）展示了在一两次签名之后就能提取密钥。数学本身没问题；是实现漏掉了检查。

> [!HISTORY] 甜菜拍卖（2008 年）
> MPC 第一次大规模的实际应用来自农业。2008 年 1 月，丹麦农民通过一场双向拍卖交易甜菜种植合同，出价被秘密分享给三方——农民协会、制糖公司和研究项目——于是市场出清价格被算了出来，却没有任何人看到一份具体的出价。

2026 年，好几个网络把 MPC 当作基础设施出售：Solana 上的 Arcium（2026 年 2 月 2 日起 Mainnet Alpha）、Sui 上的 Ika（2025 年 7 月上线主网）以及 Nillion 等。

### ④ TEE：密封的硬件、远程证明，以及 2025–26 年的攻击

**可信执行环境**是处理器里一块隔离的区域，它的内存是加密的，对操作系统、虚拟机管理程序乃至机器主人都不可见。Intel SGX 隔离的是小型飞地（enclave，在客户端 CPU 上已被弃用）；**Intel TDX** 和 **AMD SEV-SNP** 保护整台虚拟机；AWS 提供 Nitro Enclaves；NVIDIA 的 H100 及之后的 GPU 为 AI 负载加入了机密计算，需要搭配一台机密 CPU 虚拟机。

关键特性是**远程证明**（remote attestation）。处理器对它加载的代码做度量（哈希），并生成一份**证明报告**（quote）：这份度量值，加上一个能追溯到厂商的密钥签名。远程用户核对报告，只把秘密发给正在运行预期代码的那个飞地。TEE 很快——调校好的 GPU-TEE 开销只有个位数百分比——所以凡是在乎延迟的地方都能看到它。

速度换来的是另一种信任模型。你信任厂商的密钥和设计，也信任机器的物理安全。2025–26 年的研究表明，后一项有多要紧：

> [!WARN] 针对 TEE 的物理攻击（2025–26 年）
> **Battering RAM**（2025 年 10 月）用了一个约 50 美元的 DDR4 内存插入器。**WireTap** 在约 45 分钟内提取出一把 SGX 证明密钥。**TEE.fail**（2025 年 10 月 28 日）用一个不到 1,000 美元的 DDR5 插入器伪造了 TDX 证明报告，并从 Secret Network 提取出共识种子、从 BuilderNet 提取出秘密。**DDRop**（2026 年 9 月）成本约 159 美元。Intel 的立场是：物理插入器“不在威胁模型范围之内”，所以没有 CVE。正如 Flashbots 在 2026 年 4 月所说，证明报告“不能提供处理器物理位置的任何证据”——一份有效的报告，并不能证明这台机器没被放在攻击者的工作台上。

尽管如此，TEE 已经投入生产，通常用在失败可以挽回、或者有别的检查兜底的地方：

- **私密订单流**：Flashbots 的 **BuilderNet** 在 TDX 机器里构建以太坊区块，搜索者可以提交交易包而不必向构建者的运营方暴露内容；在截至 2026 年 9 月 27 日的一周里，它构建了约 19% 经中继交付的区块（见 [[mev]]）。Unichain 从 2025 年 5 月起运行着一个 TEE 区块构建者。
- **证明系统**：Taiko 要求两份证明，其中至少一份是 ZK——“只有 TEE 的组合……不被接受”；Base 的 Azul 升级把 TEE 证明和 ZK 证明结合在一起。
- **私密 AI**：NEAR AI 在 Intel TDX 加 NVIDIA 机密计算里运行私密推理（见 [[verifiable-ai]]）。
- **隐私链**：Secret Network（SGX，如今也支持 TDX/SEV）和 Oasis（Sapphire；ROFL 于 2025 年 7 月上线主网）。

### ⑤ 选择与组合：设计指南

| | FHE | MPC | TEE | ZK 证明 |
|---|---|---|---|---|
| 谁看得见数据 | 谁也看不见（直到解密） | 没有哪一方单独看得见 | 芯片 | 只有证明者 |
| 你信任 | 数学 + 密钥委员会 | 串通的不到 \(t\) 方 | 厂商 + 物理安全 | 数学（+ 设置，如果有的话） |
| 速度 | 每步运算都很慢 | 受网络限制 | 接近原生 | 证明慢，验证快 |
| 典型失败 | 密钥委员会串通 | 多方串通；实现有漏洞 | 侧信道、插入器 | 电路漏洞 |
| 2026 年的例子 | Zama、ERC-7984 | MPC 钱包、Arcium、链签名 | BuilderNet、Unichain、NEAR AI | Rollup、Zcash、Aztec |

每种技术一句话：**ZK 验证别人的计算；FHE 在密文上计算，但仍需要有人解密；MPC 共同计算，前提是各方不串通；TEE 很快，但要信任芯片厂商和物理上托管它的人。**

真实的系统会把它们组合起来。Zama 把 FHE 和负责解密的 MPC 委员会配在一起。Taiko 和 Base 把 TEE 和 ZK 证明配在一起，这样光攻破 TEE 还不够。MPC 钱包常常把每一份密钥放在 TEE 里运行。对 Harbor 来说：密封出价拍卖适合 FHE（出价不多，隐藏落选出价有价值）；金库的签名密钥适合在彼此独立的理事之间做门限签名；而任何握着真金白银的东西，都不该只靠一个 TEE。

## @analogy
想象三种办法，让一个你不希望读到你财务状况的人帮你做报税。

用 **FHE**，你把文件锁在一个手套箱里寄过去。会计隔着橡胶手套干活，一页也看不到，再把装着完成的报税表、依旧锁着的箱子寄回来。这行得通，但每件事都要慢上一百倍——而且最后总得有人拿着能打开箱子的钥匙。

用 **MPC**，你把每一页撕成三叠看似随机的纸条，给三位会计各寄一叠。每位会计都在毫无意义的纸条上干活；只有三人把各自的部分结果交回来，完整的报税表才会出现。只要三位会计不约着喝咖啡、互相对纸条，你就是安全的——而他们大部分时间都在互相打电话。

用 **TEE**，你把文件寄到一栋大楼里的密封办公室，大楼的建造商担保：“这间办公室是锁着的，里面的会计严格按这份清单办事。”又快又方便。但你信任的是大楼的建造商，而且曾有一个带着 1,000 美元工具的窃贼进过这样的办公室。

类比失灵的地方：这些都不是靠某个人的自觉。FHE 和 MPC 的保证是数学上的，只要持钥人或参与方的行为符合假设；TEE 的证书也是真正的密码学签名——只不过它的含义取决于你无法亲自检查的硬件。

## @misconceptions
- **“FHE 太慢，没法在链上用。”** —— Zama 的主网从 2025 年 12 月 31 日起运行，按它自己的数据每秒约 20 笔交易。和明文相比很慢，但对付款、拍卖和机密余额已经够用。
- **“FHE 让你不必再信任任何人。”** —— 总得有人解密结果。在链上，这把密钥由一个门限委员会保管；而监管者或法院仍可以对包装代币的发行方采取行动，cUSDC 被冻结就是例子。
- **“连主机都读不到 TEE 的内存。”** —— 2025–26 年，价值 50 到 1,000 美元的物理插入器提取出了秘密、伪造了证明。TEE 抬高了攻击成本，却没有让主机变得无关紧要。
- **“MPC 钱包不可能泄露密钥。”** —— BitForge 和 TSSHOCK（2023 年）从有缺陷的实现中提取出了密钥。协议是可靠的；是代码漏掉了检查。
- **“沙米尔秘密分享和门限签名是一回事。”** —— 沙米尔备份在使用时要在一台机器上重建密钥；门限签名则在完整密钥从未出现的情况下产出有效签名。
- **“TFHE 就是门限 FHE，而且所有机密链都用 FHE。”** —— TFHE 是环面上的 FHE；门限解密是另外加上去的。比如 Inco Lightning 就是基于 TEE 的。

## @takeaways
- FHE 在密文上计算：对加密数据做加法和乘法，受噪声限制（\(|e| < \Delta/2\)），靠自举突破限制——代价是速度大减，而由一个密钥委员会决定解密什么。
- 指数 ElGamal \((rG,\ mG + rK)\) 是加法同态的：一个有人掌握钥匙的 Pedersen 承诺。
- MPC 把秘密拆给多方：沙米尔份额、拉格朗日重建，以及从不拼合密钥的门限签名；它受网络限制（每个乘法门约 \(n(n-1)\) 条消息），在 \(t\) 方串通或代码有误时失效。
- TEE 在经过证明的硬件里运行明文——快，但你要信任厂商和物理安全；2025–26 年的插入器攻击攻破了真实的部署。
- 严肃的系统会把它们组合起来（FHE + MPC 密钥管理、TEE + ZK 证明），让每一种信任假设和所承担的风险相匹配。

## @quiz
1. 六张加密的赞成/反对票，以指数 ElGamal 密文的形式加在一起。持钥人解密这个和时能知道什么？
   - [ ] 每一张票，因为和里面包含了它们全部
   - [x] 只有赞成票的总数
   - [ ] 什么也不知道，因为密文之和无法解密
   - [ ] 总数，以及最后一位投票人是谁
   > 密文相加得到的是 \(\sum v_i\) 的密文，随机数也合并在一起。解密它只揭示总数；任何一个单独的密文都从未被解密。
2. Zama 为什么把 FHE 解密密钥放在一个门限 MPC 委员会里（13 个节点，2/3 规则）？
   - [ ] 因为 FHE 密文只能由委员会相加
   - [ ] 为了让加密更快
   - [x] 因为谁拿着这把密钥就能读到每一个加密值，所以不应该由任何单独一方持有
   - [ ] 因为这条链要求 13 个验证者
   > FHE 对干活的计算机隐藏数据，但解密密钥能看到一切。把它拆开，就意味着只有独立节点的绝对多数同意时才会解密。
3. 一个 3-of-5 的沙米尔拆分，马洛里偷到了两份。马洛里对秘密知道了多少？
   - [ ] 三分之二的比特
   - [ ] 足以约 50% 的概率猜中
   - [ ] 如果两份相邻，就知道整个秘密
   - [x] 什么也不知道：只有两个点时，每一个可能的秘密都能和某个 2 次多项式对得上
   > 一个 \(t-1\) 次多项式的 \(t - 1\) 个份额，完全无法确定 \(f(0)\)。这是信息论意义上的安全，而不只是计算上困难。
4. TEE.fail（2025 年 10 月）证明了什么？
   - [x] 一个不到 1,000 美元的内存插入器，就能伪造 TDX 证明报告，并从已部署的系统里提取秘密
   - [ ] FHE 的自举可以在 13 毫秒内被攻破
   - [ ] MPC 钱包在一次签名后就会泄露密钥
   - [ ] 远程证明无法在 GPU 上实现
   > 它提取出了 Secret Network 的共识种子和 BuilderNet 的秘密。Intel 认为物理插入器不在其威胁模型之内，这就是为什么 TEE 设计要把硬件和别的保障搭配在一起。
5. 对 Harbor 金库密钥做沙米尔备份，和由理事会做门限签名，关键区别是什么？
   - [ ] 沙米尔比门限签名需要更多份额
   - [ ] 门限签名用哈希，沙米尔用曲线
   - [ ] 沙米尔只适用于比特币密钥
   - [x] 使用沙米尔备份时要在一台机器上重建完整密钥；门限签名则在完整密钥从未存在的情况下产出
   > 重建的那一刻，就是备份的薄弱点。门限签名把整个签名过程搬进 MPC，所以从来不存在一把可偷的完整密钥。
6. 一个有 13 个参与方的 MPC 网络，用经典的诚实多数协议计算一个乘法门，大约需要多少条消息？
   - [ ] 13 条
   - [x] 156 条
   - [ ] 26 条
   - [ ] 169 条
   > 每一方给其余 12 方各发一条：\(13 \times 12 = 156\)。再乘以乘法门的个数，瓶颈就变成了网络，而不是 CPU。

## @further
- [Zama 协议简版白皮书](https://docs.zama.org/protocol/zama-protocol-litepaper) —— FHE 协处理器和门限密钥服务怎样拼在一起，以及吞吐量的说法。
- [Gentry：基于理想格的全同态加密（STOC 2009）](https://dl.acm.org/doi/10.1145/1536414.1536440) —— 第一个 FHE 构造和自举的思想。
- [多方安全计算走向实用（eprint 2008/068）](https://eprint.iacr.org/2008/068) —— 丹麦的甜菜拍卖。
- [Canetti、Makriyannis、Peled：门限 ECDSA（eprint 2020/492）](https://eprint.iacr.org/2020/492) —— 一轮 MPC 签名的基础。
- [Fireblocks：BitForge](https://www.fireblocks.com/blog/bitforge-fireblocks-researchers-uncover-vulnerabilities-in-over-15-major-wallet-providers/) —— 可靠的 MPC 协议怎样因为实现走捷径而泄露密钥。
- [TEE.fail](https://tee.fail/) —— 针对 Intel TDX 和 AMD SEV-SNP 的 DDR5 插入器攻击。
- [Flashbots：Mind the gap](https://writings.flashbots.net/mind-the-gap-tee-poc) —— TEE 证明能证明什么，不能证明什么。

## @next
隐私工具已经好用到这个地步：难题不再只是技术问题。政府能制裁一段代码吗？一个非托管混币器的开发者算不算货币转移商？用户怎样既保持隐私，又证明自己的钱是干净的？[[privacy-law]] 追踪 Tornado Cash 的几起案件，以及回应这些问题的选择性披露设计。
