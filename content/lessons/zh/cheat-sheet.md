---
id: cheat-sheet
prereqs: capstone
demo: cheat-sheet
short: true
---

# 速查表：公式、数字与标准

## @hook
这门课用过的每个公式、数字和标准，都在这一页上，每一条都附着 Harbor 的数字和讲解它的那一课的链接。这一页用来查，不是用来学：哪一行看着陌生，就顺着链接回去。

## @bridge
[[capstone]] 把整次发布压成了一页；这一课对背后的工具做同样的事，从 [[hashes]] 里的哈希到 [[market-design]] 里的做市商。它碰到全部四个观念——① 状态、② 验证、③ 所有权、④ 激励——也是 [[open-problems]] 追问“还有什么没解决”之前的最后一站。

## @intuition
下面每一行都回答三个问题：**它算的是什么？Harbor 的数字是多少？在哪一课讲过？**记号沿用全课的约定：\(g\) 是 Gas，\(b\) 是基础费，\(\tau\) 是小费；\(x, y\) 是资金池储备，\(f\) 是手续费；借贷用 \(\mathrm{HF}\)、\(C\)、\(D\)、\(\mathrm{LT}\)；\(S\) 是总量；\(q\) 是攻击者的份额或一个概率；\(n\) 是个数（在签名里也是曲线的阶）。

> [!KEY] 撑起这门课的七个数字
> 1. 雷米的第一笔转账在 Base 上付了 \(21{,}000 \times 0.006 = 126\) gwei，约 0.00034 美元（[[gas-eip1559]]）。
> 2. HBR 的总量是 \(10^{8} \times 10^{18} = 10^{26}\) 个基本单位，固定不变（[[build-erc20]]）。
> 3. 主网 HBR 是 `createAddress(Remi, 1)` = `0x81e2…DB18`，因为 nonce 0 是那笔答谢（[[deploy-token]]）。
> 4. 一个 32 字节的根 `0x242d…a5f8` 给 5,000 名玩家发币；一份证明是 \(\lceil \log_2 5{,}000 \rceil = 13\) 个哈希（[[airdrops]]）。
> 5. 资金池从 \(100{,}000 / 5{,}000{,}000 = \$0.02\) 起步；1,000 USDC 买到 49,357.90 HBR（[[amm]]）。
> 6. 金库那笔借款的 \(\mathrm{HF} = 27{,}000 \times 0.825 / 15{,}000 = 1.485\)（[[lending]]）。
> 7. 一份提案需要 4,000,000 HBR 的赞成加弃权，而且至少 \(1 + 7 + 2 = 10\) 天（[[daos]]）。

> [!THINK] 有一个公式换着装束，至少出现在五课里：在 \(k\) 次独立尝试中某件事**一次都没**被抓到、被包含或被挑战的概率。是哪几课？公式是什么？
> 先猜，再点开答案。
> ---
> \(c^{k}\)，或者当每次成功的概率是 \(p\) 时写成 \((1 - p)^{k}\)。它是 [[tx-lifecycle]] 里的审查延迟（\(c\) 是审查者出块的份额），[[open-problems]] 里 FOCIL 的 16 个列表方，[[data-availability]] 里的数据可用性抽样（\(f^{s}\)），[[optimistic-rollups]] 里没人挑战的欺诈（\((1-h)^{n}\)），[[audits]] 里多位审计者都漏掉的 bug，以及 [[verifiable-ai]] 里的抽查。学会一次，处处都认得出来。

在课文下方的参考工具里可以搜索整张表，并现场运行最常用的公式。这张表本身分七块：

- ① 钥匙、哈希与共识
- ② 交易、Gas 与手续费
- ③ 合约、代币与安全
- ④ DeFi：资金池、借贷、质押与 MEV
- ⑤ 代币经济、治理与市场
- ⑥ 扩容、零知识与隐私
- ⑦ 数字、标准与工具（截至 2026 年 9 月）

## @mechanics

### ① 钥匙、哈希与共识

所有权从这个地址公式开始：

$$
Q = d\,G, \qquad \text{addr} = \text{keccak256}(Q)[12{:}32]
$$

其中 \(d\) 是私钥（一个 256 位的数），\(G\) 是 secp256k1 的生成元，\(Q\) 是公钥，\([12{:}32]\) 表示最后 20 字节。雷米的教学密钥得到 `0xF4Fc…0fd8`（[[wallets-keys]]）。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \(12 \times 11 = 132 = 128 + 4\) | 12 个单词的比特数 | 雷米的十二个单词 | [[wallets-keys]] |
| \(\Pr[\text{猜中}] = 2^{-128}\) | 猜中种子的概率 | 永远不会 | [[wallets-keys]] |
| \(\Pr[\text{碰撞}] \approx 1 - e^{-k^{2}/2^{n+1}}\) | 生日界 | 4 字节选择器：约 77,000 个时达到 50% | [[hashes]]、[[abi-calldata]] |
| \(s = k^{-1}(z + r\,d) \bmod n\) | ECDSA 签名 | 重复使用 \(k\) 会泄露 \(d\) | [[signatures]] |
| \(m = \lceil \log_2 n \rceil\) | 默克尔证明长度 | 5,000 名玩家 → 13 | [[merkle-trees]] |
| \(c = H(v \,\|\, s)\)，\(C = vG + rH\) | 承诺 | 开宝箱抽奖 | [[commitments]] |
| \(n \ge 3f + 1\)，法定 \(2f + 1\) | BFT 安全性 | 4 个节点容忍 1 个 | [[consensus-problem]] |
| \(q \times N \times P\) | 攻击权益证明的成本 | \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$39.1\text{B}\) | [[pow-pos]] |
| \(2 \times 32 \times 12\ \text{s} = 12.8\ \text{分钟}\) | 以太坊最终性 | 萨姆的付款何时在 L1 上最终确定 | [[ethereum-consensus]] |
| \(166.3 / \sqrt{N}\) | 质押年化 | 4,340 万 ETH → 2.525% | [[staking-economics]] |

### ② 交易、Gas 与手续费

钱包显示的手续费就是一行：

$$
\text{fee} = g \times \min(\text{maxFee},\ b + \tau_{\max})
$$

其中 \(g\) 是实际消耗 Gas，\(b\) 是基础费，\(\tau_{\max}\) 是发送者最多愿付的小费，maxFee 是发送者签下的总上限；实际付出的小费是 \(\tau = \min(\text{maxFee},\ b + \tau_{\max}) - b\)。雷米：\(21{,}000 \times \min(0.012,\ 0.005 + 0.001) = 126\) gwei（[[gas-eip1559]]）。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \(b_{n+1} = b_n\big(1 + \tfrac18 \cdot \tfrac{g_n - g_{\text{target}}}{g_{\text{target}}}\big)\) | 下一个基础费 | 满块：20 → 22.5 gwei | [[gas-eip1559]] |
| \(\text{keccak256}(\texttt{0x02} \,\|\, \text{rlp}([\dots]))\) | 类型 2 的签名哈希 | 交易 `0x9116…e632` | [[transactions]] |
| \(\text{keccak256}(\text{sig})_{[0..4)}\) | 函数选择器 | `transfer` → `0xa9059cbb` | [[abi-calldata]] |
| \(g_{\text{data}} = 4z + 16n\) | calldata 的 Gas | 萨姆的 68 字节 | [[abi-calldata]] |
| \(3a + \lfloor a^{2}/512 \rfloor\) | 内存开销 | 超过 1,536 个字（48 KiB）后平方项占上风 | [[evm]] |
| \(375 + 375\,t + 8\,\ell\) | 日志的 Gas | 一个 `Transfer` 事件 | [[events-logs]] |
| \(g_{L2}\,p_{L2} + (B\,p_{\text{blob}} + F)/N\) | L2 手续费 | Base 约 0.001 美元 | [[rollups]] |
| \(G / (t \times g_{\text{tx}})\) | 吞吐量 | \(60\text{M} / (12 \times 21{,}000) \approx 238\) | [[scaling-problem]] |
| \(c^{k}\) | \(k\) 个插槽后仍被排除 | \(c = 0.24\)：\(0.24^{5} \approx 0.0008\) | [[tx-lifecycle]] |

### ③ 合约、代币与安全

一个合约落在哪里，只取决于谁部署、什么时候部署：

$$
\text{addr}(n) = \text{keccak256}\big(\text{rlp}([\text{sender},\ n])\big)[12{:}32]
$$

其中 \(n\) 是发送者在那条链上的 nonce。雷米：Base Sepolia 上 \(n = 0\) → `0x4D68…Fc53`；Base 上 \(n = 1\) → `0x81e2…DB18`；\(n = 2\) → Harbor Boats `0x8a10…1E6C`（[[deploy-upgrade]]）。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \(\text{keccak256}(\text{pad}(k) \,\|\, \text{pad}(p))\) | 映射的插槽 | 萨姆的 HBR 在 `0x1442…061e` | [[storage-layout]] |
| \(\text{keccak256}(\texttt{0xff} \,\|\, \text{dep} \,\|\, \text{salt} \,\|\, H(\text{init}))\) | CREATE2 地址 | 每条链上同一个地址 | [[deploy-upgrade]] |
| \(\sum_a \mathrm{bal}(a) = S\) | 供应量不变式 | \(S = 10^{26}\) | [[erc20]]、[[testing]] |
| \(u = a \times 10^{d}\) | 基本单位 | 25 USDC = 25,000,000 | [[erc20]] |
| \(\text{keccak256}(\texttt{0x1901} \,\|\, \text{DS} \,\|\, \text{hashStruct})\) | EIP-712 摘要 | 商店的 permit | [[token-features]] |
| \(\min(A,\ \mathrm{bal}) \times P\) | 授权暴露 | 无限授权 = 全部余额 | [[erc20]]、[[staying-safe]] |
| \(n_{\text{pub}} \times p\) | 铸造收入 | \(4{,}000 \times 0.002 = 8\) ETH | [[build-nft]] |
| \(\sum_{i \ge m} \binom{n}{i} c^{i}(1-c)^{n-i}\) | 多签被盗 | 3/5、\(c = 5\%\)：0.12% | [[opsec]] |
| \(T_{\text{lock}} > t_{\text{detect}} + t_{\text{respond}}\) | 时间锁规则 | 48 小时 | [[opsec]] |
| \(R = L \times I\) | 风险分数 | 剩余风险最高：合约 bug（8） | [[threat-model]] |

### ④ DeFi：资金池、借贷、质押与 MEV

恒定乘积兑换是每个首发资金池的发动机：

$$
\Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}
$$

其中，和 [[amm]] 一样，\(x\) 是付进去那种代币的储备，\(y\) 是换出来那种代币的储备，\(\Delta x\) 是付进去的数量，\(\Delta y\) 是收到的数量，\(f = 0.003\)。萨姆付的是 USDC，所以 \(x = 100{,}000\)、\(y = 5{,}000{,}000\)：1,000 USDC → 49,357.90 HBR。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \(xy = k\)，\(P = y/x\) | 池子的不变量与价格 | \(k = 5 \times 10^{11}\)，0.02 美元 | [[amm]] |
| \(\frac{2\sqrt{r}}{1+r} - 1\) | 无常损失 | 价格翻倍 → −5.72% | [[lp-economics]] |
| 每单位时间 \(\frac{\sigma^{2}}{8}\,V\) | LVR | LP 看不见的成本 | [[lp-economics]] |
| \(1 / (1 - (P_a/P_b)^{1/4})\) | 区间的资本效率 | 0.01–0.04 美元 → 3.41 | [[concentrated-liquidity]] |
| \(\sum C_i\,\mathrm{LT}_i / D\) | 健康因子 | 1.485 | [[lending]] |
| \(D / (n \cdot \mathrm{LT})\) | 清算价 | 1,818.18 美元 | [[lending]] |
| \(r_b \cdot U \cdot (1 - \text{rf})\) | 存款利率 | 在 \(U^{*}\) 处拐弯 | [[lending]] |
| \((c(t_2) - c(t_1)) / (t_2 - t_1)\) | TWAP | 比现货价难操纵 | [[oracles]] |
| 损失 \(\le s \cdot v\) | 夹子攻击上限 | 10,000 的 0.5% → 50 美元 | [[mev]] |
| \(P + \operatorname{clamp}(I - P, \pm 0.05\%)\) | 永续合约资金费率 | 每小时 0.00125% | [[perps]] |

### ⑤ 代币经济、治理与市场

两个定义让代币的讨论保持诚实：

$$
\mathrm{FDV} = P \cdot S_{\max}, \qquad \mathrm{MC} = P \cdot S_{\text{circ}}
$$

其中 \(P\) 是价格，\(S_{\max}\) 是最大供应量，\(S_{\text{circ}}\) 是能交易的那部分。HBR 按示意的 0.02 美元：FDV 200 万美元；TGE 时流通市值 40 万美元（流通 2,000 万），第 12 个月 82 万美元（4,100 万）（[[supply-emissions]]）。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \(v(t)\)：先锁定，再线性 | 归属 | 团队第 12 个月：450 万 | [[supply-emissions]] |
| \(y_{\text{bb}} = R \cdot s_{\text{bb}} / \mathrm{MC}\) | 回购收益率 | \(60{,}000 / 820{,}000 = 7.3\%\) | [[value-accrual]] |
| \(n\,(r(1-d) - c)\) | 女巫农场利润 | 马洛里：400 个账户，每个 8 美元 → 3,200 美元 | [[airdrops]] |
| \(\int p(s)\,ds\) | 联合曲线成本 | pump 式曲线 | [[launch-mechanisms]] |
| 赞成 + 弃权 \(\ge 0.04\,S\)，赞成 > 反对 | 法定人数检验 | 4,000,000 HBR | [[daos]] |
| \(C(v) = v^{2}\)；\((\sum \sqrt{c_i})^{2} - \sum c_i\) | 二次方投票与资助 | 项目 A：9,166.67 美元 | [[governance]] |
| \(b \ln \sum_i e^{q_i/b}\) | LMSR 成本 | \(b = 1{,}000\)：最大亏损 693.15 美元 | [[market-design]] |
| \((p - \pi)/(1 - \pi)\) | 凯利比例 | 萨姆：500 美元里押 94.59 | [[prediction-markets]] |
| \(\mathrm{CoC} / \mathrm{VaR}\) | 安全余量 | DAO：1.77 | [[design-method]] |
| \(\min_k c_k\)（或），\(\sum_k c_k\)（且） | 攻击树成本 | 金库：23 万美元 | [[threat-model]] |

### ⑥ 扩容、零知识与隐私

抽样让轻节点能信任它从没下载过的数据：

$$
\Pr[\text{被骗}] \le f^{\,s}
$$

其中 \(f\) 是扣留者能藏起来而不被发现的比例，\(s\) 是随机抽样次数。\(f = 0.5\) 时，抽 30 次只剩 \(9.3 \times 10^{-10}\) 的机会（[[data-availability]]）。

| 公式 | 算的是什么 | Harbor 的数字 | 课程 |
|---|---|---|---|
| \((1 - h)^{n}\) | 欺诈没人挑战 | 一个诚实的观察者就够 | [[optimistic-rollups]] |
| \(\lceil \log_2 N \rceil\) | 二分的轮数 | 整个区块也只要几十轮 | [[optimistic-rollups]] |
| \(q^{k}\) | 零知识的可靠性误差 | \(2^{-20} \approx 9.5 \times 10^{-7}\) | [[zk-intuition]] |
| \((A\mathbf{w}) \circ (B\mathbf{w}) = C\mathbf{w}\) | R1CS | \(x^{3} + x + 5 = 35\) | [[circuits]] |
| \(d / |\mathbb{F}|\) | Schwartz–Zippel | 为什么一个随机点就够 | [[snarks-starks]] |
| \(H(\mathsf{sk} \,\|\, \text{appId})\) | 废止符 | Harbor 杯的门槛 | [[zk-apps]] |
| \(H(v \,\|\, \mathsf{pk} \,\|\, \rho \,\|\, r)\) | 票据承诺 | 屏蔽池 | [[zcash]] |
| \(K_{\text{spend}} + s_h G\) | 隐身地址 | 萨姆的一次性地址 | [[ethereum-privacy]] |
| \(\log_2 n\) 位 | 匿名集 | 10,000 → 13.29 | [[privacy-problem]] |
| \(2^{n} \to 2^{n/2}\) | Grover 算法 | 256 位哈希 → 128 位 | [[open-problems]] |

### ⑦ 数字、标准与工具（截至 2026 年 9 月）

| 数字 | 数值 | 课程 |
|---|---|---|
| 以太坊插槽、周期、最终性 | 12 秒；32 个插槽 = 6.4 分钟；约 12.8 分钟 | [[ethereum-consensus]] |
| L1 Gas 上限；单笔上限 | 60,000,000（目标 3,000 万）；\(2^{24} = 16{,}777{,}216\) | [[gas-eip1559]] |
| L1 基础费 | 中位数约 0.064 gwei（2026 年 9 月 27 日） | [[gas-eip1559]] |
| blob | 目标 14、最多 21；每个 128 KiB；保留约 18 天 | [[data-availability]] |
| 质押的 ETH | 4,340 万 ETH（占供应量 35.5%）；年化约 2.52% | [[staking-economics]] |
| ETH 供应量 | 1.2208 亿，12 个月 +0.82% | [[staking-economics]] |
| Base | 链 ID 8453；2 秒出块；中位手续费约 0.001 美元；第 1 阶段 | [[l2-landscape]] |
| Solana | 250 毫秒插槽；每个签名 5,000 lamports；Alpenglow 尚未上主网 | [[solana]] |
| MEV-Boost | 约 91%–92% 的区块；前三大构建者约 91.5% | [[mev]] |
| 稳定币 | 约 3,116 亿美元；USDT 约 59%，USDC 约 24.5% | [[stablecoins]] |
| 被盗金额 | 2024 年 22 亿美元；2025 年超过 34 亿美元 | [[hack-casebook]] |
| Base 上的 USDC | `0x8335…2913`，6 位小数 | [[stablecoins]] |

| 标准 | 一句话 | 状态 | 课程 |
|---|---|---|---|
| ERC-20 / ERC-721 / ERC-1155 | 同质化代币 / NFT / 多代币 | 定稿 | [[erc20]]、[[nft-standards]] |
| EIP-712 / EIP-2612 | 结构化数据签名 / permit | 内置于 OpenZeppelin 代币 | [[token-features]] |
| ERC-2981 | 版税信息（付不付自愿） | 定稿 | [[build-nft]] |
| EIP-1559 | 基础费 + 小费，基础费燃烧 | 2021 年 8 月起上线 | [[gas-eip1559]] |
| EIP-4844 | 给 Rollup 数据用的 blob | 2024 年 3 月起上线 | [[data-availability]] |
| ERC-4337 | 智能账户、打包者、代付方 | 定稿 | [[account-abstraction]] |
| EIP-7702 | EOA 委托给代码 | 2025 年 5 月 7 日起上线 | [[account-abstraction]] |
| ERC-5564 / ERC-6538 | 隐身地址 / 登记合约 | 定稿 | [[ethereum-privacy]] |
| ERC-6551 | 代币绑定账户 | 审阅中 | [[nft-beyond-art]] |
| ERC-7683 | 跨链意图 | 草案 | [[intents]] |
| ERC-8004 | 智能体身份与声誉 | 草案，已部署到主网 | [[agent-payments]] |
| EIP-7732 / EIP-7805 / EIP-8141 | ePBS / FOCIL / frame 交易 | Glamsterdam，未上线 / 已排进 Hegotá，没有日期 | [[ethereum-roadmap]] |

**课程用到的工具：**Solidity 0.8.37、Foundry 1.8.3（`forge init/build/test/script/verify-contract`、`cast call/send/storage/compute-address`、`anvil`）、npm 上的 OpenZeppelin Contracts 5.6.1、viem 2 和 wagmi 3（[[dev-toolchain]]、[[dapp-frontend]]）。

## @analogy
水手口袋里的速查卡不教人航海。它放在海图桌上，在要紧的时刻飞快地回答一个窄问题：某个浮标的灯光节奏、该用哪个无线电频道、低潮时有多深。**为什么**是这样，是一整季训练学来的；速查卡只是让你不必在暴风里重新推算一遍。

这张表也是这样。健康因子、法定人数检验、默克尔证明，每一个都花了一整课才讲透。在这里它们被压成一行，旁边放着 Harbor 的数字，好让你设计系统、审别人的方案、或者和一份融资演示文稿争论时，几秒钟就能核对一个说法：“用 10 ETH 抵押借 20,000 USDC 很安全”——\(27{,}000 \times 0.825 / 20{,}000 = 1.11\)，差一个糟糕的星期就会被清算。

这个类比在哪里不成立：口袋卡经过认证，很少改动；而这张表的数字那一块是 2026 年 9 月的快照，几个月内就会过时。公式会一直对；数字在用之前，请先对照来源重新核对。

## @misconceptions
- **“速查表能代替课程。”** —— 每一行都压缩了一段论证。没有那一课，你会把 \(c^{k}\) 用在并不独立的事件上，或者把资金池价格当成估值。
- **“这里的数字都是常数。”** —— 公式是稳定的；手续费、质押量、阶段、状态和法律日期都会变。这里每个会变的数字都标了 2026 年 9 月。
- **“同一个字母到处都是同一个意思。”** —— \(n\) 既是个数、又是曲线的阶、还是 nonce；\(q\) 既是攻击者份额、又是概率；\(f\) 既是池子手续费、又是故障节点数。看这一行的含义，而不只是看字母。
- **“公式精确，答案就精确。”** —— 很多输入（价格、投票率、每把钥匙被攻破的概率、攻击者的成本）都是估计。公式告诉你哪个输入最要紧，但不会把猜测变成精确值。

## @takeaways
- 七个数字撑起这门课：126 gwei、\(10^{26}\)、`0x81e2…DB18`、13 个哈希的证明、0.02 美元、1.485 的健康因子，以及至少 10 天、4,000,000 HBR 的投票。
- 一个模式——“\(k\) 次都没被抓到” \(= c^{k}\)——覆盖了审查、抽样、欺诈证明、审计和抽查。
- 公式是稳定的；第 ⑦ 块里标着 2026 年 9 月的一切，用之前都要重新核对。
- 每一行都链回它的那一课；哪一行让你意外，就顺着链接回去。

## @quiz
1. 雷米的转账用了 21,000 Gas，基础费 0.005 gwei，小费 0.001 gwei，最高费用 0.012 gwei。实际付了多少？
   - [ ] 252 gwei
   - [x] 126 gwei
   - [ ] 105 gwei
   - [ ] 21 gwei
   > \(21{,}000 \times \min(0.012,\ 0.005 + 0.001) = 126\) gwei。252 gwei 是雷米签下的上限；105 gwei 只是基础费那一部分。
2. 5,000 片空投叶子，最长的默克尔证明有几个哈希？
   - [ ] 5
   - [ ] 12
   - [x] 13
   - [ ] 5,000
   > \(\lceil \log_2 5{,}000 \rceil = \lceil 12.29 \rceil = 13\)。证明随名单长度的对数增长，所以一个 32 字节的根就能服务所有玩家。
3. 如果比例为 \(c\) 的出块者会审查某笔交易，哪个公式给出它在 \(k\) 个插槽后仍被排除的概率？
   - [x] \(c^{k}\)
   - [ ] \(1 - c^{k}\)
   - [ ] \(k\,c\)
   - [ ] \((1 - c)^{k}\)
   > 只有 \(k\) 个插槽全由审查者出块，它才会一直在外面：\(c^{k}\)。它的补数就是到那时已经被包含的概率。
4. 按示意的 0.02 美元，流通 20,000,000 HBR 时，HBR 的 FDV 和 TGE 时的流通市值分别是多少？
   - [ ] 40 万美元和 200 万美元
   - [ ] 200 万美元和 200 万美元
   - [ ] 2,000 万美元和 40 万美元
   - [x] 200 万美元和 40 万美元
   > \(\mathrm{FDV} = 0.02 \times 10^{8} = \$2{,}000{,}000\) 按全部供应量算；\(\mathrm{MC} = 0.02 \times 2 \times 10^{7} = \$400{,}000\) 只算能交易的部分。差额就是还没解锁的供应量。

## @further
- [以太坊改进提案（EIPs）](https://eips.ethereum.org/) —— 第 ⑦ 块里每个标准的状态。
- [OpenZeppelin Contracts 5.x 文档](https://docs.openzeppelin.com/contracts/5.x/) —— 第 ③ 块各行背后的积木。
- [L2BEAT](https://l2beat.com/) —— Rollup 的阶段和保障价值，用来重新核对第 ⑦ 块的数字。
- [ultrasound.money](https://ultrasound.money/) —— 带日期的 ETH 供应、增发和燃烧。

## @next
这张表记下的是这个领域已经解决的事。下一课画出它还没解决的：量子计算机对今天签名的威胁、集中的区块构建、上百条 L2，以及钥匙和隐私上那些关于人的问题——[[open-problems]]。
