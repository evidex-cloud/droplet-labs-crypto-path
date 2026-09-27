---
id: open-problems
prereqs: capstone, signatures, zkvms, ethereum-roadmap
demo: open-problems
---

# 开放问题：量子、去中心化与下一个十年

## @hook
Harbor 已经上线，而撑起它的每一把钥匙都是椭圆曲线密钥：只要有一台足够大的量子计算机，就能从公开的那一半算出私密的那一半。这是这个领域还没解决的十几个问题里最尖锐的一个。这一课把它们画成一张图——什么会坏、什么正在建、什么还只是研究——并给每一项标上日期，因为下一个十年，轮到你上场了。

## @bridge
[[capstone]] 用整门课造出的一切把 Harbor 发布上线，[[cheat-sheet]] 又把它压成了一页纸。可那一页上的每一行，都建立在尚未解决的假设之上：ECDSA（[[signatures]]）能熬过量子计算机；少数几家区块构建者（[[mev]]）会继续打包所有人的交易；上百条 L2（[[l2-landscape]]）有一天会用起来像一条链；普通人仍然跑得动一个节点。这一课同时落在四个观念上，逐一指出它们哪里还没完工：先是第 ② 个观念验证（抗量子签名、证明者、客户端），再是第 ① 个观念状态（状态增长）、第 ③ 个观念所有权（密钥、隐私）和第 ④ 个观念激励（排序、治理、代币模型、智能体）。

## @intuition
到上线那天，雷米的地址 `0xF4Fc…0fd8` 已经在 Base 上发过好几笔交易，头两笔是给萨姆的 0.005 ETH 答谢和 HBR 的部署。每一笔都带着一个签名，而任何人都能从签名里还原出签名者的**公钥**——`ecrecover` 做的正是这件事（[[signatures]]）。今天这对雷米毫无代价：要从公钥倒推私钥，得解椭圆曲线离散对数问题，经典计算机算到宇宙终结也算不完。

一台运行 **Shor 算法**的量子计算机却能很快算出来。截至 2026 年 9 月，这样的机器还不存在。但人们估算它需要多大，这个数字一直在往下掉。2026 年 3 月，Google 的一个团队估算：攻破 256 位椭圆曲线只需不到 1,200 个逻辑量子比特、不到 50 万个物理量子比特，运行几分钟。这是纸面估算，不是演示：到目前为止规模最大的真实攻击（2026 年 4 月拿到 1 BTC 奖金）只破解了一把 15 位的密钥。差距巨大，但在缩小。

把公钥想成一把人人都看得见的挂锁，私钥是唯一能打开它的钥匙。Shor 算法就是一台机器：看一眼任何挂锁，就能配出对应的钥匙。前提是它得**看见**挂锁。以太坊地址只是公钥的哈希，所以一个从没签过名的地址，露出来的只是挂锁的指纹，不是挂锁本身。那台机器问世的那一天叫 **Q-day**。到了 Q-day，所有已经摆在外面的挂锁，会被同时打开。

> [!THINK] 萨姆新建了一个地址，专门用来悄悄接收船只，只往里收过东西。到了 Q-day，这个地址暴露了吗？
> 先猜，再点开答案。
> ---
> 暂时没有。链上只知道地址，也就是公钥 Keccak-256 哈希的后 20 字节，而 Shor 算法需要的是公钥本身。可萨姆第一次从这个地址**花钱**时，签名就会亮出公钥，而普通账户（EOA）之后永远换不了钥匙。所以“从没签过名”只是一块临时的盾牌。长久之计，是把价值放进能换钥匙的账户里：智能账户。

量子是唯一一个带着日期的开放问题，但不是唯一的开放问题。Harbor 的发布至少还依赖另外十个没人彻底解决的假设，每一个都属于四个观念之一：

<figure>
<svg viewBox="0 0 680 318" role="img" aria-label="开放问题地图：每个观念一列，按进展状态着色">
<rect x="10" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="88" y="30" text-anchor="middle" class="fx-t-inv">① 状态</text>
<rect x="178" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="256" y="30" text-anchor="middle" class="fx-t-inv">② 验证</text>
<rect x="346" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="424" y="30" text-anchor="middle" class="fx-t-inv">③ 所有权</text>
<rect x="514" y="10" width="156" height="30" rx="7" class="fx-fill-ink"/><text x="592" y="30" text-anchor="middle" class="fx-t-inv">④ 激励</text>
<rect x="10" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="88" y="71" text-anchor="middle" class="fx-t-b">状态增长</text><text x="88" y="87" text-anchor="middle" class="fx-t-sm">80% 的状态一年未动</text>
<rect x="10" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="88" y="123" text-anchor="middle" class="fx-t-b">L2 碎片化</text><text x="88" y="139" text-anchor="middle" class="fx-t-sm">101 个项目，6 个第 1 阶段</text>
<rect x="178" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="256" y="71" text-anchor="middle" class="fx-t-b">后量子密钥</text><text x="256" y="87" text-anchor="middle" class="fx-t-sm">目标：2029 年 12 月</text>
<rect x="178" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="256" y="123" text-anchor="middle" class="fx-t-b">证明者</text><text x="256" y="139" text-anchor="middle" class="fx-t-sm">强制证明：K* 或更晚</text>
<rect x="178" y="156" width="156" height="44" rx="8" class="fx-ok"/><text x="256" y="175" text-anchor="middle" class="fx-t-b">客户端多样性</text><text x="256" y="191" text-anchor="middle" class="fx-t-sm">Lighthouse ≈ 52%</text>
<rect x="178" y="208" width="156" height="44" rx="8" class="fx-box2"/><text x="256" y="227" text-anchor="middle" class="fx-t-b">排序器</text><text x="256" y="243" text-anchor="middle" class="fx-t-sm">每条 L2 一个运营方</text>
<rect x="346" y="52" width="156" height="44" rx="8" class="fx-ok"/><text x="424" y="71" text-anchor="middle" class="fx-t-b">密钥与体验</text><text x="424" y="87" text-anchor="middle" class="fx-t-sm">钓鱼损失 8,400 万美元</text>
<rect x="346" y="104" width="156" height="44" rx="8" class="fx-gold"/><text x="424" y="123" text-anchor="middle" class="fx-t-b">隐私与合规</text><text x="424" y="139" text-anchor="middle" class="fx-t-sm">Privacy Pools ≈ 900 万美元</text>
<rect x="514" y="52" width="156" height="44" rx="8" class="fx-gold"/><text x="592" y="71" text-anchor="middle" class="fx-t-b">MEV 与审查</text><text x="592" y="87" text-anchor="middle" class="fx-t-sm">前 3 大构建者 91.5%</text>
<rect x="514" y="104" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="123" text-anchor="middle" class="fx-t-b">治理被操纵</text><text x="592" y="139" text-anchor="middle" class="fx-t-sm">投票率低、买票</text>
<rect x="514" y="156" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="175" text-anchor="middle" class="fx-t-b">代币模型</text><text x="592" y="191" text-anchor="middle" class="fx-t-sm">增发 vs 手续费</text>
<rect x="514" y="208" width="156" height="44" rx="8" class="fx-box2"/><text x="592" y="227" text-anchor="middle" class="fx-t-b">智能体安全</text><text x="592" y="243" text-anchor="middle" class="fx-t-sm">软件握着密钥</text>
<rect x="60" y="276" width="18" height="14" rx="3" class="fx-ok"/><text x="84" y="288" class="fx-t-sm">今天已有缓解措施</text>
<rect x="250" y="276" width="18" height="14" rx="3" class="fx-gold"/><text x="274" y="288" class="fx-t-sm">已写成规范、草案或上了测试网</text>
<rect x="480" y="276" width="18" height="14" rx="3" class="fx-box2"/><text x="504" y="288" class="fx-t-sm">仍是开放研究</text>
<text x="340" y="310" text-anchor="middle" class="fx-t-sm">截至 2026 年 9 月的状态</text>
</svg>
<figcaption>图 1 · 开放问题地图。每一列是这门课的一个观念。绿色不代表已经解决，只代表有能用的缓解措施在跑（多种客户端、通行密钥和智能账户）。地图大半是金色：办法写下来了，但还没在主网上运行。</figcaption>
</figure>

这些问题的性质各不相同。量子是**密码学加时间**的问题：替代算法已经有了，难在迁移一个正在运行、背后压着几十亿美元旧密钥的系统。排序、证明者和排序器，问的是一个能用的系统里**权力在谁手上**。密钥、隐私和治理问的是**人**，这正是单靠代码关不上它们的原因。

这一课拆成六块：

- ① 量子：什么会坏，什么不会，离我们多近
- ② 哈希签名与“一次性”规则
- ③ 迁移一条正在运行的链：暴露的密钥、比特币与以太坊
- ④ 排序：MEV、构建者与审查
- ⑤ 大规模验证：碎片化、状态、证明者与客户端
- ⑥ 人的问题：密钥、隐私、治理、代币与智能体

## @mechanics

### ① 量子：什么会坏，什么不会，离我们多近

对这门课来说，有两个量子算法要紧，它们造成的破坏完全不同。

**Shor 算法**能在多项式时间内解决大数分解和离散对数问题。凡是安全性建立在这两个问题上的东西都会倒下：secp256k1 上的 ECDSA（以太坊和比特币账户）、Schnorr（Taproot）、Ed25519（Solana、Sui、Aptos、NEAR）、BLS（以太坊验证者的投票）、P-256（[[account-abstraction]] 里的通行密钥），还有基于配对的工具：blob 用的 KZG 承诺和 Groth16 证明（[[snarks-starks]]）。

**Grover 算法**能加速暴力搜索，但只是平方级的加速：

$$
T_{\text{经典}} = 2^{n} \quad\longrightarrow\quad T_{\text{量子}} \approx 2^{n/2}
$$

其中 \(n\) 是攻击者要猜中的位数，\(T\) 是所需步数。Keccak-256 的原像从 \(2^{256}\) 步降到约 \(2^{128}\) 步，依然遥不可及（实际代价还更高，因为 Grover 的每一步都慢，而且很难并行）。所以**哈希能活下来，基于曲线的签名活不下来**。比特币挖矿也不是主要风险；风险在于那些公钥已经公开的签名账户。

| 方案 | 用在哪里 | Shor 能攻破吗？ |
|---|---|---|
| ECDSA（secp256k1） | 以太坊与比特币账户 | 能 |
| Ed25519、Schnorr | Solana、Sui、Aptos、NEAR；Taproot | 能 |
| BLS12-381 | 以太坊验证者投票 | 能 |
| P-256 | 通行密钥 | 能 |
| KZG、Groth16 | blob 承诺、许多 SNARK | 能 |
| Keccak-256、SHA-256 | 地址、默克尔树、挖矿 | 不能；Grover 只让安全位数减半 |
| STARK（FRI） | zkVM 证明 | 大概率不能 |
| ML-DSA、SLH-DSA、Falcon | NIST 后量子签名 | 目前没有已知攻击 |

> [!FACT] 能破密码的量子计算机离我们多近？（截至 2026 年 9 月）
> - **标准。** NIST 在 2024 年 8 月 13 日批准了 FIPS 203（ML-KEM）、FIPS 204（ML-DSA）和 FIPS 205（SLH-DSA）；FIPS 206（FN-DSA，即 Falcon）尚未定稿。NIST 的一份草案（IR 8547）打算在 2030 年后弃用 112 位安全强度的 RSA 和椭圆曲线密钥，2035 年后禁用一切怕量子的算法。
> - **估算**（全部是理论）：不到 100 万个含噪量子比特、不到一周破解 RSA-2048（Gidney，2025 年 5 月）；不到 1,200 个逻辑量子比特、不到 9,000 万个 Toffoli 门、不到 50 万个物理量子比特，几分钟攻破 256 位椭圆曲线（Google，2026 年 3 月）；用 19,397 个离子阱量子比特约 25.7 天攻破 secp256k1（2026 年 9 月）。
> - **硬件。** Google 的 Willow 芯片有 105 个量子比特（2024 年 12 月）；Quantinuum 的 Helios 有 98 个物理、48 个纠错后的逻辑量子比特（2025 年 11 月）；IBM 的目标是 2029 年用 Starling 做到 200 个逻辑量子比特。
> - **专家看法。** 全球风险研究所（Global Risk Institute）2024 年 12 月的调查中，专家认为 10 年内出现这种机器（24 小时内破解 RSA-2048）的概率乐观读数约 34%，悲观读数约 19%。

诚实的总结是：“还没有，也没人知道什么时候。”做规划的人照样把它当截止日期，因为迁移一条区块链要好几年。有一点不对称对我们有利：“先存下来，以后再解密”威胁的是今天录下来的**加密数据**，而签名只有在机器造出来之后才能伪造。反过来说，到了 Q-day，**所有暴露的密钥会在同一天变得可以被偷**。

### ② 哈希签名与“一次性”规则

既然哈希能活下来，能不能只用哈希签名？[莱斯利·兰波特（Leslie Lamport）](https://en.wikipedia.org/wiki/Leslie_Lamport) 1979 年就给出了办法，完全不需要曲线。

**生成密钥。** 随机选 256 对 32 字节的秘密 \((s_{i,0}, s_{i,1})\)。公钥就是它们的哈希列表，\(\mathsf{pk}_{i,b} = H(s_{i,b})\)。

**签名。** 把消息哈希成 256 位 \(b_0 \dots b_{255}\)。在每个位置 \(i\) 上公开一个秘密：编号为 \(b_i\) 的那一个。

**验证。** 把每个公开的秘密哈希一遍，再比对：

$$
\sigma_i = s_{i,\,b_i}, \qquad \text{有效} \iff H(\sigma_i) = \mathsf{pk}_{i,\,b_i} \;\text{ 对所有 } i \in \{0, \dots, 255\}
$$

其中 \(\sigma_i\) 是签名的第 \(i\) 块，\(b_i\) 是消息摘要的第 \(i\) 位，\(H\) 是 SHA-256。伪造者手里只有公钥，就得找出一个哈希成指定值的秘密，也就是原像攻击：经典要 \(2^{256}\) 步，量子要 \(2^{128}\) 步。代价是体积：

$$
|\mathsf{pk}| = 2 \times 256 \times 32 = 16{,}384 \text{ B}, \qquad |\sigma| = 256 \times 32 = 8{,}192 \text{ B}
$$

一个 Lamport 签名是 ECDSA 签名的 \(8{,}192 / 65 \approx 126\) 倍。公钥可以再哈希成 32 字节，但那样每次签名都得把整张列表附上。

真正的麻烦就写在名字里：**一次性签名**（one-time signature）。每签一次，就公开一半的秘密。用同一把钥匙再签第二条消息，两个摘要不同的每一个位置上，**两个**秘密都公开了——平均是一半的位置。用雷米的教学密钥先签 “pay sam 1 ETH”、再签 “pay remi 2 ETH”，256 个位置里有 141 个两边的秘密都泄露了。马洛里立刻就能拼出一个“从没有人签过”的摘要的有效签名。要伪造一条**指定**的消息，马洛里得找到一条消息，它的摘要每一位都落在已知秘密上：

$$
\E[\text{尝试次数}] = 2^{c}
$$

其中 \(c\) 是只知道一个秘密的位置数（那一位被锁定了）。这里 \(c = 256 - 141 = 115\)，约需 \(2^{115} \approx 4.2 \times 10^{34}\) 次尝试：暂时安全。但每多签一次，\(c\) 大约再减半，重复用几次之后这道余量就没了。换成 16 位的玩具摘要，你能亲眼看着它发生：11 个位置泄露，\(c = 5\)，下面的演示试到第 42 次就找到了付款 “pay mallory 1000 ETH #41”，而期望值是 \(2^{5} = 32\) 次。

**Winternitz 签名（WOTS）**用哈希次数换体积。把摘要写成 64 个十六进制位 \(d_i \in \{0, \dots, 15\}\)。每一位只保存一个秘密，公布一条 15 步哈希链的终点 \(\mathsf{pk}_i = H^{15}(\mathsf{sk}_i)\)。签第 \(i\) 位时，公开这条链走了 \(d_i\) 步之后的值；验证时把链走完：

$$
\sigma_i = H^{d_i}(\mathsf{sk}_i), \qquad H^{\,15 - d_i}(\sigma_i) \overset{?}{=} \mathsf{pk}_i, \qquad C = \sum_{i=0}^{63} (15 - d_i)
$$

其中 \(H^{k}\) 表示“连续哈希 \(k\) 次”，\(C\) 是**校验和**，作为额外 3 位一起签名。没有它，任何人都能把公开的值再哈希一次，把 3 改成 4：往前哈希不需要任何秘密。可是把任何一位消息位调高，\(C\) 就会变小；而要把校验和的某一位调低，就得把链**往回**走，那需要秘密。“pay sam 1 ETH” 的 \(C = 543\)，写成三位就是 \([2, 1, 15]\)。67 条链、每条 32 字节，密钥和签名都是 \(67 \times 32 = 2{,}144\) 字节，是 Lamport 的四分之一。

下面三种都试一遍：用 Lamport 签名；签两次把它弄坏；再看 Winternitz 的校验和怎样拦住一个没有它就能得逞的伪造。

::demo[open-problems]

一次性密钥可以叠成多次签名方案。**XMSS** 把成千上万把 WOTS 密钥挂在一个默克尔根下面（[[merkle-trees]]）；它是**有状态的**：签名者绝不能把同一片叶子用两次。**SLH-DSA**（SPHINCS+）用超树和随机选叶去掉了状态，代价是小参数版本每个签名 7,856 字节。另一大家族是格密码：**ML-DSA-44** 公钥 1,312 字节、签名 2,420 字节，约是 ECDSA 签名的 38 倍；**Falcon-512** 分别是 897 和 666 字节。**后量子签名不是拿来就能替换的零件**：在链上，每多一个字节都是有人要付钱的区块空间。

> [!DEEP] 为什么以太坊验证者适合哈希签名
> 一个验证者大约每个插槽签一次，而插槽是编了号的。这让有状态方案最危险的那部分——绝不重复使用叶子——几乎不花成本：第 \(i\) 片叶子就对应第 \(i\) 个插槽。精简以太坊（lean Ethereum）的共识开发网正是这么做的：leanSig（XMSS 风格的哈希签名）加上 leanMultisig 聚合，好让几十万个大签名仍能当作一个证明来检查。

### ③ 迁移一条正在运行的链：暴露的密钥、比特币与以太坊

有了算法不等于完成了迁移。难的是已经压在旧密钥后面的价值，尤其是那些主人再也不会回来的密钥。

**比特币。** 据 Google 的一篇论文（2026 年 3 月），约 690 万枚 BTC 躺在公钥已经在链上可见的地址里，其中“略多于 170 万枚”在老式的 P2PK 输出里；Chaincode Labs 的估计是 626 万枚（2025 年 5 月）；两边的定义不一样。这大约是全部比特币的三分之一（总量不到 2,000 万枚）。中本聪时代的币据估计约 110 万枚，十五年多没动过。Google 还模拟了一种在币**正被花出时**下手的攻击，约需 9 到 12 分钟，足以和一笔等待 10 分钟出块的交易赛跑。

一个简单的模型就能说明，为什么光靠迁移速度救不了所有人：

$$
\text{暴露量}(Y) = L + (E_0 - L)\,(1 - m)^{Y}
$$

其中 \(E_0\) 是今天暴露的价值，\(L\) 是因为密钥丢失而永远不会动的那部分，\(m\) 是其余部分每年迁走的比例，\(Y\) 是离 Q-day 还有几年。取 \(E_0 = 6.9\text{M}\)、\(L = 1.1\text{M}\)、\(m = 20\%\)、\(Y = 5\)：\(1.1 + 5.8 \times 0.8^{5} = 1.1 + 1.90 \approx 3.0\)M BTC，约占总量的 15%，仍然暴露。\(m\) 调多高都行，\(L\) 永远不动。所以比特币争论的是一个政策问题，而不是技术问题：冻结丢失的币，还是让第一个拥有量子计算机的攻击者拿走。

截至 2026 年 9 月的具体提案：**BIP-360** 已改名为“支付到默克尔根”（Pay-to-Merkle-Root，P2MR），是一种新的 SegWit 第 2 版输出（`bc1z…`），相当于去掉密钥路径花费的 Taproot。它能藏住原本会暴露多年的公钥，但**没有**加入任何后量子签名方案；它是草案，2026 年 2 月 11 日并入 BIP 仓库。**BIP-361**（草案，2026 年 4 月）打算在激活约三年后禁止向怕量子的地址转账，之后把老式花费限制在一个抗量子的“救援协议”里——这是 2025 年那版被批评为“没收”的草案的软化版。深入的讨论在姊妹课程 [Satoshi Path · 聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/) 里。

**以太坊**面对的暴露问题更难，修补办法却更容易。更难，是因为账户一用就是一辈子：发出第一笔交易之后，几乎每个活跃的 EOA 都在链上留下了公钥，而 EOA 永远换不了钥匙。更容易，是因为账户可以变成代码。计划如下：

- **执行层。** 把价值挪进签名检查是一段程序的账户：今天用 ERC-4337 智能账户，将来用协议原生的 frame 交易（EIP-8141，草案，排进了 Hegotá）作为告别 ECDSA 的出口。智能账户可以换成哈希签名或格签名，而地址不变。
- **共识层。** 用哈希签名加聚合取代 BLS（精简共识）。Hegotá 里唯一排定的后量子项目，是退役旧的 BLS 提款凭证（EIP-8365）。
- **数据与证明。** 用基于哈希的承诺取代 KZG blob 承诺（精简数据）；基于 STARK 的 zkVM 已经大概率抗量子（[[zkvms]]）。
- **应急方案。** 2024 年 Vitalik Buterin（维塔利克·布特林）设想过一次“量子应急硬分叉”：回滚盗窃，停用普通 EOA 签名，让主人用一个 STARK 证明自己知道助记词来取回资金。这之所以可行，是因为从助记词到私钥的路径要经过哈希函数，而 STARK 可以在不泄露助记词的情况下证明这一点（[[wallets-keys]]）。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="后量子迁移时间线：轴上方是标准与估算，下方是各条链的计划">
<line x1="88" y1="125" x2="100" y2="125" class="fx-axis"/><line x1="168" y1="125" x2="180" y2="125" class="fx-axis"/><line x1="248" y1="125" x2="260" y2="125" class="fx-axis"/><line x1="328" y1="125" x2="340" y2="125" class="fx-axis"/><line x1="408" y1="125" x2="420" y2="125" class="fx-axis"/><line x1="488" y1="125" x2="500" y2="125" class="fx-axis"/><line x1="568" y1="125" x2="580" y2="125" class="fx-axis"/><line x1="648" y1="125" x2="660" y2="125" class="fx-axis"/>
<text x="20" y="22" class="fx-t-b">标准与估算</text>
<text x="20" y="244" class="fx-t-b">各条链</text>
<rect x="20" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="54" y="130" text-anchor="middle" class="fx-t-sm">2024</text>
<rect x="100" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="134" y="130" text-anchor="middle" class="fx-t-sm">2025</text>
<rect x="180" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="214" y="130" text-anchor="middle" class="fx-t-sm">2026 年初</text>
<rect x="260" y="113" width="68" height="24" rx="5" class="fx-hl"/><text x="294" y="130" text-anchor="middle" class="fx-t-sm">2026 年 9 月</text>
<rect x="340" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="374" y="130" text-anchor="middle" class="fx-t-sm">2027</text>
<rect x="420" y="113" width="68" height="24" rx="5" class="fx-box2"/><text x="454" y="130" text-anchor="middle" class="fx-t-sm">2029</text>
<rect x="500" y="113" width="68" height="24" rx="5" class="fx-bad"/><text x="534" y="130" text-anchor="middle" class="fx-t-sm">2030</text>
<rect x="580" y="113" width="68" height="24" rx="5" class="fx-bad"/><text x="614" y="130" text-anchor="middle" class="fx-t-sm">2035</text>
<text x="54" y="70" text-anchor="middle" class="fx-t-sm">FIPS 203–205</text><text x="54" y="86" text-anchor="middle" class="fx-t-sm">定稿（8 月）</text>
<text x="134" y="70" text-anchor="middle" class="fx-t-sm">RSA-2048：</text><text x="134" y="86" text-anchor="middle" class="fx-t-sm">&lt;100 万量子位</text>
<text x="214" y="70" text-anchor="middle" class="fx-t-sm">ECC-256：</text><text x="214" y="86" text-anchor="middle" class="fx-t-sm">&lt;50 万量子位</text>
<text x="454" y="70" text-anchor="middle" class="fx-t-sm">IBM 目标：</text><text x="454" y="86" text-anchor="middle" class="fx-t-sm">200 逻辑位</text>
<text x="534" y="70" text-anchor="middle" class="fx-t-bad">NIST 草案：</text><text x="534" y="86" text-anchor="middle" class="fx-t-bad">ECC 弃用</text>
<text x="614" y="70" text-anchor="middle" class="fx-t-bad">NIST 草案：</text><text x="614" y="86" text-anchor="middle" class="fx-t-bad">全面禁用</text>
<line x1="54" y1="92" x2="54" y2="111" class="fx-line-muted"/><line x1="134" y1="92" x2="134" y2="111" class="fx-line-muted"/><line x1="214" y1="92" x2="214" y2="111" class="fx-line-muted"/><line x1="454" y1="92" x2="454" y2="111" class="fx-line-muted"/><line x1="534" y1="92" x2="534" y2="111" class="fx-line-muted"/><line x1="614" y1="92" x2="614" y2="111" class="fx-line-muted"/>
<text x="54" y="170" text-anchor="middle" class="fx-t-sm">应急分叉</text><text x="54" y="186" text-anchor="middle" class="fx-t-sm">设想</text>
<text x="134" y="170" text-anchor="middle" class="fx-t-sm">lean</text><text x="134" y="186" text-anchor="middle" class="fx-t-sm">Ethereum</text>
<text x="214" y="170" text-anchor="middle" class="fx-t-sm">EF 后量子组；</text><text x="214" y="186" text-anchor="middle" class="fx-t-sm">BIP-360</text><text x="214" y="202" text-anchor="middle" class="fx-t-sm">P2MR</text>
<text x="294" y="170" text-anchor="middle" class="fx-t-hl">后量子 L1：</text><text x="294" y="186" text-anchor="middle" class="fx-t-hl">2029 年 12 月</text>
<text x="374" y="170" text-anchor="middle" class="fx-t-sm">Hegotá：</text><text x="374" y="186" text-anchor="middle" class="fx-t-sm">frame 交易</text>
<text x="454" y="170" text-anchor="middle" class="fx-t-sm">I* – L* 分叉：</text><text x="454" y="186" text-anchor="middle" class="fx-t-sm">后量子就绪</text>
<text x="534" y="170" text-anchor="middle" class="fx-t-sm">按 2030 年起</text><text x="534" y="186" text-anchor="middle" class="fx-t-sm">有 Q-day 规划</text>
<line x1="54" y1="139" x2="54" y2="158" class="fx-line-muted"/><line x1="134" y1="139" x2="134" y2="158" class="fx-line-muted"/><line x1="214" y1="139" x2="214" y2="158" class="fx-line-muted"/><line x1="294" y1="139" x2="294" y2="158" class="fx-line-hl"/><line x1="374" y1="139" x2="374" y2="158" class="fx-line-muted"/><line x1="454" y1="139" x2="454" y2="158" class="fx-line-muted"/><line x1="534" y1="139" x2="534" y2="158" class="fx-line-muted"/>
<text x="294" y="210" text-anchor="middle" class="fx-t-hl">你在这里</text>
</svg>
<figcaption>图 2 · 后量子时间线。轴上方：标准与已发表的估算（全部是理论）；NIST 的日期来自一份草案。轴下方：计划，不是承诺。以太坊基金会 2026 年 9 月定下 2029 年 12 月的目标，把“最早 2030 年出现 Q-day”当作刻意激进的规划假设，并将在 2027 年 1 月重新评估。间距按事件排列，不按比例。</figcaption>
</figure>

> [!FACT] 后量子计划（截至 2026 年 9 月）
> - **以太坊：** 以太坊基金会的后量子团队 2026 年 1 月成立。2026 年 9 月 7 日，基金会协议团队定下目标：到 **2029 年 12 月**，让 L1 在执行、共识、数据三层都抗量子。Strawmap 把后量子公钥登记放在 I\* 分叉，把“最小可行的后量子以太坊”放在 J\*，把全面就绪放在 L\*；这些都是占位名，不是日期。
> - **其他链：** Solana 的 Winternitz 保险库（Winternitz Vault，2025 年 1 月）是自愿使用的合约，不是协议改动；Algorand 有 Falcon 状态证明（2022）和原生 Falcon-1024 账户（2026 年 8 月）；QRL 从 2018 年起就用 XMSS；Aptos 在 2025 年 12 月合并了 SLH-DSA 提案（AIP-136）。

Harbor 的哪些账户到了 Q-day 会被偷？下面逐个检查。雷米的公钥，是从那笔签过名的答谢交易里现场还原出来的：

::demo[open-problems-exposure]

> [!REMI] Harbor 的 Q-day 预案
> 雷米把清单过了一遍。HBR 不可升级，Safe 也在上线时放弃了它的管理员角色，代币合约本身没什么可偷。DAO 金库是一个没有私钥的合约。管理员 Safe 和玩家的通行密钥账户也是合约，等钱包支持后，签名者可以换成后量子的。薄弱点是普通账户：雷米的 `0xF4Fc…0fd8` 和萨姆的 `0x427a…9081`，它们签过名，而且永远换不了钥匙。雷米给工作室定了一条规矩：上线之后，任何签过名的 EOA 后面都不放值钱的东西。部署账户只留付 Gas 的零钱，其余一切放在能换钥匙的合约后面。

### ④ 排序：MEV、构建者与审查

谁给交易排序，谁就能从顺序里获利，也能把交易晾在外面。在 [[mev]] 里，马洛里的夹子攻击在 1% 容差下从萨姆 10,000 USDC 的买单里拿走了 100 美元。结构性的问题是集中。截至 2026 年 9 月 27 日的一周里，以太坊约 91% 到 92% 的区块来自 MEV-Boost 中继，其中约 91.5% 出自三家构建者：Titan 54.4%、BuilderNet 19.3%、Quasar 17.8%。中继是要被信任的中间人。独家订单流让最大的构建者手里有更多 MEV 可以出价，于是赢下更多拍卖，于是拿到更多订单流：这是一种均衡，不是一个 bug。

在这种集中之下，审查意味着延迟，而不是拒绝。如果所有区块里有比例为 \(c\) 的一部分会拒绝某笔交易，那么它在 \(k\) 个插槽之后仍被排除在外的概率是 \(c^{k}\)（[[tx-lifecycle]]）。假如三大构建者都拒绝它，\(c \approx 0.92 \times 0.915 \approx 0.84\)，10 个插槽（2 分钟）之后是 \(0.84^{10} \approx 0.17\)。协议计划中的修补，改掉的正是这个幂的底数：

$$
\Pr[\text{不在任何一张列表里}] = c^{\,16}
$$

其中 16 是 FOCIL 委员会的人数：每个插槽有 16 个验证者公布自己看到的交易**包含列表**（inclusion list），无视列表交易的区块会在分叉选择里落败。此时 \(c\) 变成单个列表方审查的概率。就算一半列表方都审查（\(c = 0.5\)），也只有 \(0.5^{16} = 1/65{,}536 \approx 0.0015\%\)。

截至 2026 年 9 月的进展：**ePBS**（EIP-7732）把构建者拍卖搬进协议，中继不再是要信任的一方。它排进了 Glamsterdam：2026 年 10 月 6 日在 Sepolia 测试网分叉，主网目标是 2026 年第四季度；还没上线。**FOCIL**（EIP-7805，草案）是下一次分叉 Hegotá 的主打功能，ethereum.org 把 Hegotá 列在 2027 年。**加密内存池**，比如 EIP-8105（草案，2025 年 12 月），会在交易位置确定之前隐藏它的内容，代价是要信任一个持有密钥的委员会。在 L2 上问题更直接：Base 只有一个排序器，由一家公司运营；强制包含最长可能要等 12 小时；2026 年 6 月 25 日这个排序器停了 116 分钟（[[l2-landscape]]）。共享排序和基于 L1 的排序（based sequencing）是研究上的答案，还不是部署了的答案。

### ⑤ 大规模验证：碎片化、状态、证明者与客户端

**L2 碎片化。** 靠 Rollup 扩容是成功的：截至 2026 年 9 月 27 日，L2BEAT 跟踪着 101 个活跃项目（87 条 L2 和 14 条 L3）。可它也把用户和流动性拆散了。把 HBR 从 Base 挪到 Arbitrum，需要跨链桥或意图（[[bridges]]、[[intents]]）。只有 6 个项目达到第 1 阶段，4 个小项目达到第 2 阶段，71 个还停在第 0 阶段。标准化的工作是真的，但没完成：跨链意图（ERC-7683，草案，自称约有 70 个协议支持）、开放意图框架（Open Intents Framework）、可互操作的地址和名字（ERC-7930、ERC-7828，处于审阅阶段），以及以太坊基金会的以太坊互操作层（Ethereum Interop Layer）提案（2025 年 11 月）。Optimism 的超级链互操作在主网上还没上线。开放的问题是：几百条链能不能有一天用起来像一台计算机——一个地址、一份余额、跨链的原子调用。

**状态增长。** 每个写过的账户和存储插槽，每个全节点都要永远保存。以太坊基金会的一个团队发现，以太坊约 80% 的状态一年多没被碰过（2025 年 12 月）。长远的答案是**无状态**（statelessness）：验证者用“这个区块碰到了哪些状态”的小证明来检查区块，而不用存下全部状态。这需要一棵证明很短的树。Verkle 树已经被放弃；统一二叉树（EIP-7864，草案）是现在的计划，迁移最早从 I\* 分叉开始。历史数据要容易些：从 2025 年 7 月起，客户端可以丢掉合并之前的区块，省下 300 到 500 GB，一个节点放得进 2 TB 的硬盘。

**证明者。** 对以太坊区块的实时证明已经能做到：2026 年 9 月 27 日，Ethproofs 上 8 到 16 块 RTX 5090 显卡组成的集群，平均每个区块 3.5 到 7.8 秒，每个证明约 1 美分。开放的有两件事。安全：以太坊基金会冲刺“可证明 100 位安全”的目标错过了 2026 年 5 月的日期，128 位定在 2026 年底；可靠性漏洞还在不断被找到（SP1 在 2026 年 5 月修了一个；zkbugs 目录收录了 139 个）。权力：强制证明最早排在 K\* 分叉或更晚，而证明者市场有可能集中到少数几家运营方手里。

**客户端多样性。** 一个共识 bug 的伤害，和跑那个有 bug 客户端的验证者份额成正比：

$$
s > \tfrac{1}{3} \;\Rightarrow\; \text{最终性停止}, \qquad s > \tfrac{2}{3} \;\Rightarrow\; \text{一条无效的链可能被最终确定}
$$

其中 \(s\) 是该客户端占质押的份额（[[nodes-clients]]）。按一种统计，Lighthouse 占共识客户端约 51.8%（2026 年 9 月；数据质量不佳）：它出 bug 会让最终性停下，但单凭它自己无法最终确定一条无效的链。执行层方面，估计 Geth 占 43% 到 50%。多样性是社会工作，不是协议工作：运营者一个个自己选客户端。

### ⑥ 人的问题：密钥、隐私、治理、代币与智能体

**密钥与用户体验。** 大部分钱丢在密钥和人身上，而不是数学被攻破。2024 年被盗的 22 亿美元里，私钥泄露占 43.8%；2025 年被盗超过 34 亿美元，其中朝鲜黑客组织拿走 20.2 亿美元，最大的一案是 Bybit 的约 14.4 亿到 15 亿美元（[[hack-casebook]]）。2026 年 4 月，Drift 因一个没有时间锁的 2/5 多签损失了 2.8526 亿美元。进步也是有的：钓鱼盗币工具造成的损失从 4.94 亿美元（2024）降到约 8,400 万美元（2025），通行密钥加智能账户把助记词从日常使用里拿掉了。仍然开放的：不依赖托管方的找回、真正让人看得懂的签名提示，以及能用几十年的密钥。

**隐私与合规。** 公开账本会把萨姆的整个财务生活公之于众（[[privacy-problem]]）。工具已经有了：Privacy Pools（2025 年 3 月上线，规模约 930 万美元）、带“清白证明”的 Railgun（约 9,800 万美元）、隐身地址（[[ethereum-privacy]]）。法律也在动：Tornado Cash 在 2025 年 3 月被移出制裁名单；Roman Storm 2025 年 8 月被判一项罪名成立，尚未量刑，截至 2026 年 9 月，针对其余罪名的重审已排期但尚未开庭；欧盟的反洗钱法规从 2027 年起将禁止受监管服务商提供匿名账户和隐私币。开放的问题是：监管机构能接受的选择性披露，加上大到足以保护任何人的匿名集（[[privacy-law]]）。

**治理被操纵。** 代币投票天然偏向大户，投票率又低。2024 年 7 月，一个大户带头的团体以 51.84% 对 48.16% 通过了 Compound 第 289 号提案，要把 499,000 枚 COMP（约 2,400 万美元）挪进他们控制的金库，后来在一笔交易里撤回。Harbor 自己的法定人数，用 401,203.61 美元就能从资金池里买到（[[design-method]]）。按委托投票权计算的法定人数、双重治理和预测市场治理（futarchy）都是实验，不是答案（[[governance]]）。

**可持续的代币模型。** 许多代币仍然用新增发的代币来回报持有人。手续费能不能取代增发——无论是 DeFi、DePIN，还是 Harbor 这样的游戏——仍然没有定论（[[value-accrual]]、[[depin]]）。

**智能体安全。** 智能体现在握着密钥，按次付费（[[agent-payments]]）。模型什么话都可能被说服，所以唯一靠得住的限制，是在模型之外强制执行的那些：会话密钥、额度和白名单。身份与声誉登记（ERC-8004）仍是草案，支付量的数据也很嘈杂：2026 年的一项分析发现，x402 的流量里约一半是对倒或自我交易。

> [!KEY] 十二个问题背后的同一个模式
> 每一个开放问题，都是 [[design-method]] 里的一个信任点，只是这个领域还没能把它的价格压得足够低：一把不能换的钥匙、一个绕不开的构建者、一个没有对手的排序器、一个份额过大的客户端、一张买得到的选票。修补办法沿着这门课的四个观念展开：让**状态**变小，让**验证**更便宜并且抗量子，让**所有权**可以换钥匙，把**激励**指向“包含交易”而不是“榨取”。

## @analogy
想象一座古老的港口小镇，大家都知道海平面在上涨。小镇今天运转良好：船照样靠岸，店照样开门，人照样做买卖。工程师们都同意水会涨上来，但说不准是五年还是十五年，而且它可能不是慢慢漫上来，而是一次风暴潮就到。于是他们拿着地图走遍街巷。有些房子建在高脚桩上，一个周末就能把桩顶高：这是智能账户，钥匙可以换成后量子的。有些是贴着街面砌的石头小屋：普通账户，主人只能在水来之前搬走。还有些小屋十五年没人住了，门锁着，钥匙丢了。小镇必须决定：是把它们封起来，还是让第一个划船来的拾荒者走进去。

海水不是小镇唯一的麻烦。进港只有一条大路，由三家货运公司把持（构建者）。小镇已经散到上百座小岛上，岛与岛之间靠渡船（L2）。镇公所的档案馆每天都在变厚，一页都不准扔（状态增长）。还有些房子的墙是玻璃做的（公开账本）。镇议会对每一件事都在想办法，有些方案已经画在图纸上了。

这个类比在哪里不成立：真实的海面涨得慢，人人看得见；量子计算机却可能在暗中造出来，Q-day 也许不是由新闻发布会宣布，而是由第一起盗窃宣布。另一方面，区块链小镇可以在自己的复制品——测试网和开发网——上把整套撤离演练一遍，然后才让第一座真房子搬家。没有哪座海边小镇有过这种奢侈。

## @misconceptions
- **“量子计算机会攻破比特币挖矿和所有哈希。”** —— Grover 算法只让哈希的安全位数减半，Keccak-256 仍有约 128 位。真正的威胁是 Shor 算法对那些公钥已经可见的签名下手。
- **“后量子密码学还没有标准化。”** —— NIST 在 2024 年 8 月就批准了 ML-KEM、ML-DSA 和 SLH-DSA（FIPS 203–205）。缺的是迁移：钱包、协议，以及装得下更大签名的区块空间。
- **“哈希签名抗量子，直接换上就行。”** —— Lamport 和 Winternitz 密钥是一次性的：签两次就会泄露秘密、允许伪造。多次签名方案（XMSS、SLH-DSA）和格签名方案，每个签名都要以 KB 计。
- **“地址收过钱，它的密钥就暴露了。”** —— 收款只暴露地址，而地址是一个哈希。公钥要等账户第一次签名才出现；之后 EOA 就再也换不了它。
- **“以太坊对量子没有计划。”** —— 以太坊基金会的后量子团队从 2026 年 1 月起就在了，公开目标是到 2029 年 12 月让 L1 的执行、共识、数据三层都抗量子，告别 ECDSA 的路径是智能账户和 frame 交易。
- **“有了 ePBS，MEV 和审查就解决了。”** —— ePBS 去掉了要信任的中继，但没去掉构建者的集中；针对审查的是 FOCIL 的包含列表。截至 2026 年 9 月，两者都还是草案或测试网功能。

## @takeaways
- Shor 算法能攻破这门课里所有基于椭圆曲线和配对的方案（ECDSA、Ed25519、BLS、P-256、KZG、Groth16）；Grover 只让哈希的安全位数减半，所以哈希和 STARK 能活下来。
- 地址在第一次签名之前藏着公钥；签过之后，EOA 一辈子都是暴露的，而合约账户可以换钥匙。
- Lamport 和 Winternitz 签名只需要哈希，但它们是一次性的：重复使用会泄露秘密，而校验和是阻止 Winternitz 数位被“往上推”的关键。
- 难在迁移：约三分之一的比特币躺在公钥可见的地址里，丢失的币永远不会动；以太坊的目标是 2029 年 12 月实现抗量子的 L1。
- 量子之外，开放问题要么是权力的集中，要么是人的问题：构建者、排序器、客户端和证明者；状态增长和碎片化；密钥、隐私、治理、代币模型和智能体。

## @quiz
1. 下面哪一项会被一台运行 Shor 算法的大型量子计算机攻破？
   - [ ] Keccak-256 的抗原像性
   - [x] 控制以太坊账户的 ECDSA 签名
   - [ ] 基于 FRI 的 STARK 证明
   - [ ] 比特币的工作量证明挖矿
   > Shor 算法能解开所有椭圆曲线签名背后的离散对数问题。哈希、基于 FRI 的 STARK 和挖矿只面对 Grover 的平方级加速，安全位数减半，依然遥不可及。
2. 为什么一个只收过款的地址，在 Q-day 比雷米的账户更安全？
   - [ ] 因为收款会把地址加密
   - [ ] 因为 Base 会隐藏没发过交易的地址
   - [x] 因为链上只有它公钥的哈希，而 Shor 算法需要的是公钥本身
   - [ ] 因为量子计算机读不了 Base
   > 地址是公钥 Keccak-256 哈希的后 20 字节。账户第一次花钱时，公钥就出现在签名里；从那以后 EOA 一直暴露，因为它换不了钥匙。
3. 雷米用同一把 Lamport 密钥签了两条不同的消息。会出什么问题？
   - [ ] 没问题：Lamport 密钥最多能签 256 条消息
   - [ ] 第二个签名直接无效
   - [ ] 私钥可以用 Shor 算法重新算出来
   - [x] 两个摘要不同的每个位置上，两个秘密都公开了，于是雷米从没签过的摘要也能被伪造签名
   > 用雷米的教学密钥，256 个位置里有 141 个两边的秘密都泄露了。一个没人签过的摘要立刻就能伪造；指定消息仍需约 \(2^{115}\) 次尝试，而每多用一次，这件事就容易得多。
4. Winternitz 的校验和防的是什么？
   - [x] 把公开的链值再哈希一次，从而把某一位消息数位调高
   - [ ] 同一把钥匙用两次
   - [ ] 对 SHA-256 的量子攻击
   - [ ] 把签名拿到另一条链上重放
   > 往前哈希不需要秘密，所以没有校验和，谁都能把 3 改成 4。调高一位消息数位会让校验和变小，而要调低校验和的某一位就得把链往回走，那需要私钥。
5. FOCIL 每个插槽有 16 个列表方。如果每一个都独立地以 0.5 的概率审查某笔交易，它不出现在任何一张包含列表里的概率是多少？
   - [ ] 50%
   - [ ] \(1/16 \approx 6\%\)，每个列表方一次机会
   - [x] \(0.5^{16} \approx 0.0015\%\)，约 65,536 分之一
   - [ ] 0%，因为列表方不能审查
   > 只有 16 个都把它漏掉，它才会被排除：\(c^{16}\)。对比今天的构建者市场：一个集中的小团体决定了大多数区块里装什么。
6. 某个共识客户端占质押的 51.8%，一个 bug 让它跟上了一个无效区块。会发生什么？
   - [ ] 无效区块立刻被最终确定
   - [x] 最终性停止，因为超过三分之一的质押站在错误的分叉上；但没有三分之二，无效的链无法被最终确定
   - [ ] 什么都不会发生，因为客户端从不会意见不一
   - [ ] 其他客户端会自动切换到有 bug 的分叉
   > 超过三分之一后，剩下的质押凑不齐三分之二的绝对多数，于是最终性停下。只有占比超过三分之二的客户端才能独自最终确定一条无效的链，所以多样性的目标是让每个客户端都低于三分之一。

## @further
- [NIST：首批三项后量子标准获批（2024 年 8 月）](https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved) —— FIPS 203、204、205，各条链正在迁往的算法。
- [以太坊后量子路线图](https://pq.ethereum.org/) —— 以太坊基金会实现抗量子 L1 的计划和开发网。
- [以太坊基金会：协议优先事项（2026 年 9 月）](https://blog.ethereum.org/2026/09/07/protocol-priorities) —— 2029 年 12 月的目标、FOCIL、frame 交易和五条研究主线。
- [Google Quantum AI：256 位椭圆曲线的资源估算（arXiv 2603.28846）](https://arxiv.org/abs/2603.28846) —— 2026 年 3 月的估算和对暴露比特币的分析。
- [BIP-360：支付到默克尔根](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki) —— 比特币针对长期暴露攻击的草案输出类型。
- [量子紧急情况下如何硬分叉以保住大多数用户的资金（ethresear.ch）](https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901) —— 基于 STARK 的资金找回设想。
- [Satoshi Path · 聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/) —— 姊妹课程，讲比特币那一侧的迁移之争。

## @next
你已经看到了还没解决的事，而地图上的每一个问题都需要人。最后一课问的是：接下来你要做什么——做开发者、研究者、创业者还是分析师？它把整门课变成一份计划：[[what-next]]。
