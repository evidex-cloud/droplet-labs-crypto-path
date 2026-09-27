---
id: tron
prereqs: xrp-ledger, stablecoins, abi-calldata, storage-layout
demo: tron
---

# TRON：稳定币的高速公路

## @hook
全世界一半的 USDT——2026 年 9 月 27 日约 925 亿美元——躺在同一条链上，而它不是以太坊。TRON 用 27 个选举产生的出块者搬运这些美元，付费方式不是竞拍 Gas，而是消耗“能量”。这套模型怎样给一笔转账定价？依赖它的人，又在信任谁？

## @bridge
在 [[xrp-ledger]] 里，我们见过一本不给验证者发钱的支付账本。TRON 走了反方向：代币持有人选出出块者，并用新增发的 TRX 支付他们。它跑的是以太坊的合约语言，现实中却被一种应用主导：[[stablecoins]] 里的美元稳定币，尤其是 Tether 的 USDT。这一课落在第 ④ 个观念：激励——一套收费模型加一套投票制度，决定了谁来用这条链、谁来运行它；同时触及第 ③ 个观念：所有权——这条高速公路上的美元，可以被发行方冻结。

## @intuition
想象某个本币疲软的国家里，一位店员的工资是用 USDT 发的。朋友转钱给这位店员时，钱包里显示的是一个以 `T` 开头的 TRON 地址，几秒钟就到账。把这个日常场景放大到极大的规模，就是 2026 年的 TRON。Messari 统计，**单是 2026 年第二季度，TRON 上的 USDT 转账就约 2.1 万亿美元**；链上的稳定币里，98.5% 是 USDT。

三个想法就能讲清这台机器。

1. **选举产生的出块者。** 持币人质押 TRX 并投票。得票最多的 27 个候选人成为**超级代表**（Super Representative，SR），轮流每 3 秒出一个块。每 6 小时重新计票一次。
2. **用资源付费，而不是 Gas 竞拍。** 每笔交易都消耗**带宽**（交易的字节数）；如果调用合约，还要消耗**能量**（计算量，相当于 Gas）。这些资源可以靠质押 TRX 获得——每 24 小时恢复——也可以按固定价格烧掉 TRX 来买。没有随需求跳涨的基础费，也没有小费竞拍。
3. **一个合约承载了大部分流量。** TRON 上的 USDT 是一个 TRC-20 合约，也就是 TRON 版的 ERC-20（[[erc20]]）。链上发生的事，大多是人们在调用它的 `transfer` 函数。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="TRON 的资源模型：质押 TRX 换能量和带宽，或者烧掉 TRX">
<defs><marker id="tron-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="90" width="110" height="44" rx="8" class="fx-btc"/><text x="65" y="109" text-anchor="middle" class="fx-t-b">你的 TRX</text><text x="65" y="125" text-anchor="middle" class="fx-t-sm">1 TRX = 10⁶ sun</text>
<rect x="166" y="20" width="182" height="44" rx="8" class="fx-hl"/><text x="257" y="39" text-anchor="middle" class="fx-t-b">质押（解押需 14 天）</text><text x="257" y="55" text-anchor="middle" class="fx-t-sm">1 TRX = 1 票（TRON Power）</text>
<rect x="390" y="10" width="130" height="36" rx="8" class="fx-box"/><text x="455" y="33" text-anchor="middle" class="fx-t">能量</text>
<rect x="390" y="54" width="130" height="36" rx="8" class="fx-box"/><text x="455" y="77" text-anchor="middle" class="fx-t">或带宽</text>
<rect x="160" y="160" width="200" height="44" rx="8" class="fx-bad"/><text x="260" y="179" text-anchor="middle" class="fx-t-b">燃烧 TRX</text><text x="260" y="195" text-anchor="middle" class="fx-t-sm">能量 100 sun，字节 1,000 sun</text>
<rect x="560" y="90" width="110" height="44" rx="8" class="fx-ok"/><text x="615" y="109" text-anchor="middle" class="fx-t-b">交易</text><text x="615" y="125" text-anchor="middle" class="fx-t-sm">USDT 转账</text>
<line x1="120" y1="104" x2="163" y2="52" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="120" y1="120" x2="167" y2="176" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="348" y1="36" x2="387" y2="28" class="fx-line" marker-end="url(#tron-ah)"/><line x1="348" y1="48" x2="387" y2="70" class="fx-line" marker-end="url(#tron-ah)"/>
<line x1="520" y1="36" x2="572" y2="87" class="fx-line-hl" marker-end="url(#tron-ah)"/><line x1="520" y1="76" x2="557" y2="98" class="fx-line-hl" marker-end="url(#tron-ah)"/>
<line x1="360" y1="182" x2="570" y2="136" class="fx-line-bad" marker-end="url(#tron-ah)"/>
<text x="530" y="176" text-anchor="middle" class="fx-t-sm">按量付费</text>
<text x="566" y="60" class="fx-t-sm">24 小时内恢复</text>
<text x="390" y="116" class="fx-t-sm">+ 每个账户每天</text><text x="390" y="131" class="fx-t-sm">600 免费带宽</text>
</svg>
<figcaption>图 1 · 给一笔 TRON 交易付费的两种方式。质押的 TRX 既给你投票权，又给你每天一份能量或带宽额度，24 小时内逐渐恢复；不够的部分按固定价格烧 TRX 补上。价格不随需求波动——没有 Gas 竞拍。</figcaption>
</figure>

> [!REMI] 把美元存在 TRON 上的玩家
> Harbor 的一些新玩家把积蓄放在 TRON 上的 USDT 里，他们问：能不能直接从那里付 25 USDT 的抢先体验通行证，而不用先跨到 Base？雷米想知道：这样一笔付款要花多少钱？付款人除了 USDT 还需要准备什么？接受它，是否意味着要多信任谁？

> [!THINK] 2026 年 9 月的平静日里，TRON 上一笔 USDT 转账要烧约 6.5 TRX（按每 TRX 0.27 美元的示意价格约 1.76 美元），而以太坊 L1 上同样一笔约 1 美分。那为什么 TRON 上的 USDT 反而比以太坊多？
> 先猜，再点开答案。
> ---
> 因为习惯是在以太坊昂贵的年代养成的。2021 年和 2024 年两轮手续费高峰里，L1 上转一笔代币要好几美元，而且每逢拥挤就跳涨；TRON 的成本稳定，还能完全用质押来的能量覆盖。交易所把 TRC-20 作为提取 USDT 的便宜选项，收款人习惯了报出 `T…` 地址——一笔付款的两端都用同一个网络，它就黏住了。今天的大额发送方用质押或委托来的能量付费，边际成本接近零；燃烧价格主要影响偶尔用一次的人。再加上 Circle 停止在 TRON 上支持 USDC（2024 年 2 月宣布），那里没有别的美元来竞争。

这一课拆成六块：

- ① 委托权益证明：27 个选举产生的出块者
- ② 带宽与能量：没有 Gas 竞拍的付费方式
- ③ TVM 与 TRC-20：以太坊的代码，换了个外壳
- ④ TRON 上的 USDT：美元为什么来了，又留下了
- ⑤ 冻结、执法，以及 TRON 周边的公司
- ⑥ 批评、辩护，以及 Harbor 能用什么

## @mechanics

### ① 委托权益证明：27 个选举产生的出块者

**投票。** 质押 1 TRX 得到 1 **TRON Power**，也就是 1 票。持币人把票投给候选人，链每 **6 小时**重新排名一次（在线维护间隔为 21,600,000 毫秒）。前 **27** 名是超级代表，轮流出块；前 **127** 名候选人分享给选民的奖励。解除质押要 **14 天**，所以选票不能瞬间进出。

**出块与终局。** 截至 2026 年 9 月 27 日（区块 86,609,035），链在 300,084 秒里出了 100,000 个块——**每块 3.0 秒**。一个区块在足够多不同的 SR 在它之后接着出块时，才变成*固化*（不可逆）区块；在线数据显示，固化区块比最新区块落后约 **19 个块**，不到一分钟。这个数字和 [[consensus-problem]] 里的三分之二逻辑一脉相承：

$$
k_{\text{固化}} = \left\lfloor \frac{2 \times 27}{3} \right\rfloor + 1 = 19, \qquad k_{\text{停摆}} = 27 - 19 + 1 = 9
$$

其中 \(k_{\text{固化}}\) 是必须确认一个区块的不同 SR 数（超过 27 的三分之二），\(k_{\text{停摆}}\) 是需要沉默多少个 SR，任何区块都无法固化。每个插槽 3 秒，\(19 \times 3 = 57\) 秒，与在线看到的约一分钟滞后吻合。

<figure>
<svg viewBox="0 0 680 190" role="img" aria-label="27 个超级代表轮流出块；19 个确认让区块固化">
<text x="20" y="22" class="fx-t-sm">投票（质押 1 TRX = 1 票）→ 得票前 27 名成为 SR，每 6 小时重排</text>
<rect x="20" y="60" width="20" height="26" rx="3" class="fx-fill-orange"/><rect x="42" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="64" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="86" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="108" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="130" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="152" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="174" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="196" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="218" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="240" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="262" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="284" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="306" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="328" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="350" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="372" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="394" y="60" width="20" height="26" rx="3" class="fx-fill-green"/><rect x="416" y="60" width="20" height="26" rx="3" class="fx-fill-green"/>
<rect x="438" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="460" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="482" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="504" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="526" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="548" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="570" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="592" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/><rect x="614" y="60" width="20" height="26" rx="3" class="fx-fill-muted"/>
<text x="30" y="52" text-anchor="middle" class="fx-t-sm">N</text>
<line x1="20" y1="100" x2="436" y2="100" class="fx-line-ok"/><line x1="20" y1="94" x2="20" y2="106" class="fx-line-ok"/><line x1="436" y1="94" x2="436" y2="106" class="fx-line-ok"/>
<text x="228" y="120" text-anchor="middle" class="fx-t-ok">区块 N 加上后面 18 个区块：19 个不同的 SR（超过 27 的 2/3）</text>
<text x="228" y="137" text-anchor="middle" class="fx-t-sm">→ 约 19 × 3 秒 = 57 秒后，区块 N 被固化</text>
<line x1="438" y1="150" x2="634" y2="150" class="fx-line-bad"/><line x1="438" y1="144" x2="438" y2="156" class="fx-line-bad"/><line x1="634" y1="144" x2="634" y2="156" class="fx-line-bad"/>
<text x="536" y="172" text-anchor="middle" class="fx-t-bad">这 9 个一旦沉默，</text><text x="536" y="186" text-anchor="middle" class="fx-t-bad">什么都固化不了</text>
</svg>
<figcaption>图 2 · 一轮 27 个出块插槽，每个 3 秒。区块 N（橙色）在 19 个不同的 SR 接着出块后变得不可逆。9 个 SR 沉默就足以让这个过程停摆——所以真正的问题是：这 27 个名字背后站着多少个独立的运营方？</figcaption>
</figure>

**奖励。** 2026 年 9 月 27 日的在线链参数是：出块者每块得 **8 TRX**，选民每块共享 **128 TRX**。一天有 \(86{,}400 / 3 = 28{,}800\) 个块：

$$
I_{\text{年}} = (8 + 128) \times 28{,}800 \times 365 \approx 1.43 \times 10^{9}\ \text{TRX}
$$

其中 \(I_{\text{年}}\) 是每年新增的 TRX 总量（未扣除燃烧），约为约 949.7 亿总供应的 **1.5%**。某一年总供应是增是减，取决于用户为能量和带宽烧掉了多少 TRX。每个 SR 从选民奖励里抽取一定的*佣金*（默认 20%），其余转给给它投票的人，所以一个持有 \(t\) 票的选民每天大约能拿到

$$
r_{\text{选民}} \approx 0.8 \times 128 \times 28{,}800 \times \frac{t}{V_{127}}\ \text{TRX}
$$

其中 \(V_{127}\) 是前 127 名候选人的总票数。假设这些候选人合计有 400 亿票，萨姆质押的 10,000 TRX 每天能拿到 \(0.8 \times 3{,}686{,}400 \times 10^{4} / (4 \times 10^{10}) \approx 0.74\) TRX，一年约 2.7%（未计燃烧）。因为奖励池按票数比例分配，只要所投的 SR 保持默认佣金、并留在前 127 名，投给谁对选民的收益几乎没有影响。亲手挪动选票，看看谁会当选（候选人名单是模拟的）：

::demo[tron-votes]

### ② 带宽与能量：没有 Gas 竞拍的付费方式

**带宽**为字节付费，也就是交易的大小。每个账户每天有 **600 点免费带宽**（在线 `getFreeNetLimit`）；超出部分用质押来的带宽，或按**每字节 1,000 sun** 燃烧。**能量**为合约执行付费，是 TVM 版的 Gas。质押换来的能量按质押比例分配：

$$
E_i = \frac{s_i}{S_E} \times 1.8 \times 10^{11}
$$

其中 \(E_i\) 是账户 \(i\) 每个滚动 24 小时拿到的能量，\(s_i\) 是它为能量质押的 TRX，\(S_E\) 是全网为能量质押的 TRX 总量，\(1.8 \times 10^{11}\)（1,800 亿）是全网每日能量上限（在线 `getTotalEnergyLimit`）。缺的能量用烧 TRX 来补：

$$
\text{燃烧}_{\text{TRX}} = \frac{\Delta E \times 100 + \Delta b \times 1{,}000}{10^{6}}
$$

其中 \(\Delta E\) 是缺少的能量，\(\Delta b\) 是缺少的带宽字节数，100 和 1,000 是以 **sun** 计的价格（1 TRX = 1,000,000 sun）。能量价格由第 104 号提案从 210 sun 降到 **100 sun**，**2025 年 8 月 29 日**生效。

> [!EXAMPLE] 一笔 USDT 转账要烧多少
> - 转给已经持有 USDT 的地址：约 65,000 能量。\(65{,}000 \times 100 = 6{,}500{,}000\) sun \(= 6.5\) TRX。如果当天的免费带宽已经用完，再加约 0.3 KB、每字节 1,000 sun，大约 0.3 TRX：合计 **≈ 6.8 TRX**（降价前约 13.8 TRX）。
> - 转给从没持有过 USDT 的地址：约 130,000 能量，因为合约要写入一条全新的余额记录——和以太坊上“从零写成非零”的存储写入要花 20,000 Gas 而不是 2,900 是同一回事（[[storage-layout]]）。\(130{,}000 \times 100 / 10^{6} = 13\) TRX，加上带宽 **≈ 13.4 TRX**（降价前约 27.7）。
> - 改用质押来的能量：每天一笔 65,000 能量的转账，需要占全网能量质押的 \(65{,}000 / (1.8 \times 10^{11}) \approx 1 / 2{,}770{,}000\)——一点 TRX 都不用烧。
> - “免 Gas”的 USDT：大约从 2025 年 3 月起，JustLend 的 GasFree 允许 TronLink 用户用 USDT 付手续费，每笔约 1 USDT。有中继方替你烧 TRX；它并不免费。

注意*缺了*什么：没有区块满了就上涨的基础费（[[gas-eip1559]]），也没有优先小费。TVM 的 `GASPRICE` 和 `BASEFEE` 两个操作码返回的都是同一个固定的能量价格。价格是一项治理参数，由 SR 通过提案修改（第 104 号提案就是这样），而不是用户在拥挤时竞价抬上去的。发送方要设一个 **`fee_limit`**：自己最多愿意烧多少 TRX。执行需要的更多时，交易失败，已经烧掉的不退——和以太坊上 Gas 用完一样。

> [!WARN] 没有 TRX，USDT 就动不了
> 一位新手在一个全新的 TRON 地址上收到 100 USDT，想转出去。钱包拒绝了：这个地址没有质押的能量，也没有可烧的 TRX，而一笔 USDT 转账要约 65,000 能量。每天 600 点免费带宽管不了合约要的能量。解决办法是先收几个 TRX（或者用 GasFree 这类中继，用 USDT 付费）。马洛里也懂这一点：任何以“免费能量”为名、要你交出助记词的消息，不管许诺什么，都是骗局（[[staying-safe]]）。

### ③ TVM 与 TRC-20：以太坊的代码，换了个外壳

TRON 的虚拟机 **TVM** 运行 Solidity，USDT 合约是一个函数和 ERC-20 相同的 TRC-20 代币。地址在 VM *内部*是 20 字节；在 VM *外部*，TRON 在前面加上 `0x41` 前缀，再把这 21 字节做 base58check 编码——所以 TRON 地址都以 `T` 开头。于是 [[wallets-keys]] 里的同一把 secp256k1 私钥，在两条链上得到同样的 20 字节（TRON 钱包有自己的派生路径，所以同一组*助记词*通常会导出另一把私钥）。

假设萨姆当初不是在 Base 上付 25 USDC，而是在 TRON 上付 25 USDT 买通行证。TRON 上的 USDT 同样是 6 位小数，金额就是 25,000,000 个最小单位，calldata 正是 [[abi-calldata]] 里的 ABI 编码：

```text
a9059cbb
000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8
00000000000000000000000000000000000000000000000000000000017d7840
```

第一行是 `transfer(address,uint256)` 的函数选择器，第二行是补齐成 32 字节的雷米的 20 字节，第三行是金额 \(25{,}000{,}000 = \texttt{0x17d7840}\)。这 68 字节与萨姆在 Base 上付 25 USDC 时的 calldata **逐字节相同**，因为雷米的 20 字节在两条链上是一样的。不同的是外面那层壳：

- **没有 nonce。** TRON 交易引用一个最近的区块（`ref_block_bytes`、`ref_block_hash`），并带有 `expiration`（过期时间）；靠这种 *TAPOS* 引用加上过期时间来防重放，而不是账户 nonce。
- **`fee_limit`**，即第 ② 部分的燃烧上限。
- **每笔交易 80 毫秒的真实时间上限**，在能量之外再加一道闸。
- **额外的操作码**，用于 TRC-10 代币（TRON 更早的原生代币标准）、质押和投票。在线参数显示 Cancun、Prague 和 Osaka 的操作码集都已启用（2026 年 9 月）。

::demo[tron-calldata]

### ④ TRON 上的 USDT：美元为什么来了，又留下了

<figure>
<svg viewBox="0 0 680 200" role="img" aria-label="2026 年 9 月 27 日各链上的 USDT">
<text x="20" y="20" class="fx-t-b">各链上的 USDT，2026-09-27（DefiLlama；总计 1,837.5 亿美元）</text>
<text x="140" y="52" text-anchor="end" class="fx-t">TRON</text><rect x="150" y="38" width="380" height="20" rx="3" class="fx-fill-orange"/><text x="538" y="53" class="fx-t-b">924.8 亿 · 50.3%</text>
<text x="140" y="82" text-anchor="end" class="fx-t">以太坊</text><rect x="150" y="68" width="301" height="20" rx="3" class="fx-fill-blue"/><text x="459" y="83" class="fx-t">733.5 亿 · 39.9%</text>
<text x="140" y="112" text-anchor="end" class="fx-t">BSC</text><rect x="150" y="98" width="38" height="20" rx="3" class="fx-fill-muted"/><text x="196" y="113" class="fx-t">91.8 亿 · 5.0%</text>
<text x="140" y="142" text-anchor="end" class="fx-t">Solana</text><rect x="150" y="128" width="11" height="20" rx="3" class="fx-fill-muted"/><text x="169" y="143" class="fx-t">26.7 亿</text>
<text x="140" y="172" text-anchor="end" class="fx-t">其他全部</text><rect x="150" y="158" width="25" height="20" rx="3" class="fx-fill-muted"/><text x="183" y="173" class="fx-t">60.7 亿</text>
</svg>
<figcaption>图 3 · 一半的 USDT 在 TRON 上（单位：美元）。Tether 自己的数据把以太坊算得更高（约 865 亿美元），可能是因为跨链桥过去的 USDT 统计口径不同；但两个来源里 TRON 都排第一。算上所有稳定币，TRON 上约有 940 亿美元，占市场 30.6%，仅次于以太坊。</figcaption>
</figure>

图 3 里的份额只是简单的除法：\(92.48 / 183.75 \approx 0.503\)。更说明问题的，是这些美元有多“忙”。用一个季度的转账量除以供应量：

$$
v = \frac{\text{转账量}}{\text{供应量}} \approx \frac{2.1 \times 10^{12}}{9.25 \times 10^{10}} \approx 23\ \text{次/季度}
$$

其中 \(v\) 是 TRON 上平均每一枚 USDT 每季度易手的次数（粗略数字：季度内供应量在变化，交易所内部的腾挪也会把转账量抬高）。约 91 天里转手 23 次，意味着**大约每四天一次**：这是在被花掉、被结算的钱，而不是躺着不动的钱。

为什么是这里？四个原因互相加强：稳定、可预期的费用，大额发送方还能用质押能量覆盖；交易所把 TRC-20 作为便宜的 USDT 网络；在美元难以获得的国家被大量使用；以及收款人只报 `T…` 地址带来的网络效应。竞争也变少了：Circle 停止在 TRON 上支持 USDC（2024 年 2 月宣布），TRON 实际上成了一条“只有一种美元”的链。

### ⑤ 冻结、执法，以及 TRON 周边的公司

**发行方可以冻结。** USDT 是 Tether 控制的合约，和以太坊版本一样，它能冻结任何地址的余额。2024 年 9 月，TRON、Tether 和 TRM Labs 成立了 **T3 金融犯罪部门**（T3 Financial Crime Unit）；它冻结的总额从 1 亿美元（2025 年 1 月）增长到 3 亿美元（2025 年 10 月），再到 **2026 年 5 月的逾 4.5 亿美元**。另据报道，Tether 在 2026 年 4 月单独冻结了约 3.44 亿美元与伊朗央行有关的资金。对诚实用户来说，这是一把双刃剑：被盗的钱能被拦下，而任何余额也都可能因为一家公司的决定被冻结（[[stablecoins]]）。

**SEC 的案子已经了结。** SEC 在 2023 年 3 月起诉 TRON 创始人孙宇晨（Justin Sun）。**2026 年 3 月 5 日**双方和解：Rainberry 支付 **1,000 万美元**，针对孙宇晨和相关基金会的指控被驳回，且不承认有过错。

**华尔街的包装。** SRM Entertainment 在 2025 年 6 月接受了一笔**以 TRX 出资的 1 亿美元投资**，更名为 **Tron Inc.**（自 2025 年 7 月 17 日起纳斯达克代码 TRON），并由孙宇晨的父亲 Weike Sun 出任董事长；截至 2025 年 6 月 30 日，公司持有 365,096,845 TRX。Canary 的**质押 TRX ETF（TRXS）**在 2026 年 9 月 8 日提交了上市登记（[[institutions]]）。

### ⑥ 批评、辩护，以及 Harbor 能用什么

**非法资金。** *批评：*TRM Labs 把 2024 年约 450 亿美元非法加密资金流中的**逾 260 亿美元**归到 TRON 上；联合国毒品和犯罪问题办公室（UNODC）2024 年的一份报告称 TRON 是亚洲洗钱者的“首选”。*辩护：*犯罪分子用 TRON 的理由和所有人一样——USDT 转账便宜；2025 年非法活动约占全部加密交易量的 1.2%（TRM）；TRON 上的 USDT 可以被冻结，T3 已经冻结了逾 4.5 亿美元。两句话可以同时成立：一条数百万诚实用户走的高速公路，也会有走私者；而拦住走私者的工具，恰恰是发行方的控制权。

**中心化与创始人影响力。** *批评：*只有 27 个出块者；交易所位列得票最多的候选人之中（2026 年 9 月 27 日的在线名单里有 Poloniex、HTX、Binance 和 OKX）；孙宇晨对整个生态的影响力很大；项目早年还被指抄袭代码。当一个运营方运行好几个 SR 时，让固化停摆所需的独立方会少于九个（投票演示里能看到）。*辩护：*SR 每六小时按质押重新选举一次，选民可以很快把它们换掉；而且这套设计交付了支付真正需要的东西——3 秒出块、一分钟终局、可预期的费用。

> [!REMI] Harbor 该不该接受 TRON 上的 USDT？
> 在 TRON 上付 25 USDT 的通行证，要烧约 6.5 TRX；按每 TRX 0.27 美元的示意价格（Tron Inc. 2025 年 6 月那笔交易的隐含价——在演示里设你自己的价格），约为 \(6.5 \times 0.27 \approx \$1.76\)，占通行证价格的 7%，由萨姆承担。在 Base 上同样一笔约 0.0007 美元。雷米的决定：不把 HBR 和船只部署到 TRON——游戏的合约、DAO 和资金池都在 Base 上——但可以让一家支付服务商接收 TRON 上的 USDT，再以 USDC 结算给 Harbor。多出来的信任对象是这家服务商，加上 Tether 的冻结权；而 Base 上的 USDC 本来就同样受 Circle 的冻结权约束。

> [!FACT] 现状（2026 年 9 月）
> TRON 上约有 925 亿美元 USDT（50.3%），稳定币合计约 940 亿美元；约 3 秒出块、约 1 分钟固化；27 个 SR 每 6 小时重排；能量价格自 2025 年 8 月 29 日起为 100 sun；每个账户每天 600 点免费带宽。SEC 诉孙宇晨案已和解（2026 年 3 月 5 日，1,000 万美元）。一只质押 TRX 的 ETF 已提交上市登记（2026 年 9 月 8 日）。TRON 上不支持 USDC。

## @analogy
把 TRON 想成一条专为送货车修的收费高速。路由 27 家收费站公司经营，每六小时由这条路的股东选一次；各家轮流放行下一批车，一批车要等 19 家不同的公司先后放行，才算送达。这里没有高峰时段涨价，而是按固定价格卖两种燃料：按车身大小收的*带宽*，按货物需要多少力气收的*能量*。把股份锁起来的股东，每天能领一份燃料额度，隔夜补满；其他人去加油站买，付的钱直接烧掉，不给任何人。

几乎每辆车都拉着同一种货：一家公司——Tether——印的装美元的密封信封；它手里有每个信封的钥匙，能当场锁住其中任何一个。沿途的商店都收这种信封，因为别人也都收。

类比失效的地方：真正的高速公路运营方可以封一条车道、让一辆车掉头，而 TRON 的出块者改不了已经固化的区块。所谓“燃料额度”也不是公路的补贴，而是由你锁住、14 天内用不了的那部分价值换来的。还有，那家信封公司的锁在任何一条路上都管用——以太坊上的 USDT 同样能被冻结。

## @misconceptions
- **“TRON 转账是免费的。”** —— 只有在质押或被委托了足够能量时才是。否则一笔 USDT 转账要烧约 6.5 TRX（转给新地址约 13 TRX），而“免 Gas”服务每笔收约 1 USDT。
- **“大部分 USDT 在以太坊上。”** —— 按 DefiLlama 的统计，2026 年 9 月 27 日 TRON 上约 925 亿美元（50.3%），以太坊约 734 亿美元。
- **“TRON 和以太坊是完全不同的技术。”** —— TVM 运行 Solidity，TRC-20 对应 ERC-20，私钥用 secp256k1，USDT 转账的 calldata 和 ERC-20 调用逐字节相同。不同的是共识、收费模型和交易外壳。
- **“SEC 还在起诉孙宇晨。”** —— 案子在 2026 年 3 月 5 日和解：Rainberry 付 1,000 万美元，其余指控被驳回，不承认过错。
- **“烧掉的 TRX 归超级代表。”** —— 烧掉的 TRX 被销毁。SR 的收入来自新增发：出块者每块 8 TRX，选民每块共享 128 TRX。
- **“TRON 上的 USDT 冻结不了，因为那是另一条链。”** —— Tether 同样控制 TRON 上的合约；截至 2026 年 5 月，单是 T3 就冻结了逾 4.5 亿美元。

## @takeaways
- TRON 是委托权益证明链：质押的 TRX 每 6 小时选出 27 个超级代表；约 3 秒一个块，经 19 个不同 SR 确认后不可逆（约 1 分钟），9 个 SR 沉默就能让它停摆。
- 不竞拍 Gas，而是消耗带宽和能量：靠质押 TRX 获得，或按固定价格燃烧（自 2025 年 8 月 29 日起每能量 100 sun）——一笔 USDT 转账约 6.5 TRX，转给新持有人约 13 TRX。
- TVM 运行 Solidity：TRON 地址就是以太坊那 20 字节加上 `0x41` 前缀、做 base58check 编码；USDT 的 `transfer` calldata 与 ERC-20 调用完全相同。
- TRON 承载了约一半的 USDT（2026 年 9 月约 925 亿美元），每季度转账约 2.1 万亿美元；高费用年代养成的习惯、交易所的支持和质押能量让它留在那里。
- 代价真实存在：发行方冻结（T3 已冻结逾 4.5 亿美元）、日常支付旁边大量的非法资金，以及权力集中在 27 个出块者和一位创始人的圈子里。

## @quiz
1. 一笔转给已持有 USDT 的地址的 USDT 转账需要约 65,000 能量。发送方没有质押能量，但还有免费带宽。要烧多少 TRX？
   - [x] 6.5 TRX
   - [ ] 65 TRX
   - [ ] 0.65 TRX
   - [ ] 13 TRX
   > \(65{,}000 \times 100 \text{ sun} = 6{,}500{,}000\) sun，而 1 TRX = 1,000,000 sun，所以是 6.5 TRX。13 TRX 是转给全新持有人的成本；带宽由每天的免费额度覆盖。
2. 为什么把 USDT 转给从没持有过它的地址，能量消耗大约翻倍？
   - [ ] TRON 为了防垃圾交易，对新账户加收一笔税
   - [ ] 收款方那一半费用被转嫁给了发送方
   - [x] 合约要写入一条全新的余额记录，而“从零写成非零”的存储写入比修改已有记录贵得多
   - [ ] 超级代表对陌生地址收双倍价格
   > TVM 对存储的定价和 EVM 一样：新建一个余额插槽比修改它贵得多（以太坊上是 20,000 对 2,900 Gas）。能量的单价对所有人都一样。
3. 需要多少个超级代表沉默，任何区块都无法固化？
   - [ ] 14 个
   - [x] 9 个
   - [ ] 19 个
   - [ ] 27 个
   > 固化需要 19 个不同的 SR（超过 27 的三分之二）。沉默 9 个后只剩 18 个：\(27 - 19 + 1 = 9\)。19 是确认数，不是停摆数。
4. 萨姆的 TRON 地址（`TG2i…ahKf`）和以太坊地址（`0x427a…9081`）来自同一把教学密钥。它们是什么关系？
   - [ ] 毫无关系，因为 TRON 用的是另一条椭圆曲线
   - [ ] TRON 地址是以太坊地址的 Keccak 哈希
   - [ ] TRON 地址是以太坊地址的 base64 写法
   - [x] 同样的 20 字节；TRON 加上 0x41 前缀并做 base58check 编码
   > 两条链都用 secp256k1，都取公钥 Keccak-256 哈希的最后 20 字节。TRON 把它包装成 \(\texttt{0x41} \,\|\, \text{20 字节}\) 加校验和，再用 base58 编码。
5. 关于 2026 年 9 月 TRON 上的 USDT，哪一项说法准确？
   - [x] 约 925 亿美元——大约是全部 USDT 的一半，比以太坊上还多
   - [ ] 只占一小部分；大多数 USDT 在以太坊上
   - [ ] TRON 上最主要的稳定币是 USDC
   - [ ] 它冻结不了，因为 TRON 没有智能合约
   > DefiLlama 统计 1,837.5 亿美元 USDT 中有 924.8 亿在 TRON 上（50.3%），以太坊为 733.5 亿。Circle 在 2024 年停止在 TRON 上支持 USDC；TRON 上的 USDT 是一个可以冻结的 TRC-20 合约。
6. 批评者指出 TRON 上有大量非法资金。按事实材料，最有力的辩护是哪一条？
   - [ ] TRON 上从来没有流过非法资金
   - [ ] TRON 交易是隐私的，所以无法追踪
   - [x] 犯罪分子用 TRON 是因为 USDT 转账便宜，而那里的 USDT 可以冻结——T3 已冻结逾 4.5 亿美元
   - [ ] SEC 的和解证明了 TRON 是合规的
   > 这个辩护承认资金流（按 TRM，2024 年约 450 亿美元中逾 260 亿），但从原因和补救两方面论证：便宜的转账吸引所有人，而发行方冻结确实管用。TRON 完全透明，SEC 的和解也没有证明任何合规。

## @further
- [TRON 开发者文档：带宽与能量](https://developers.tron.network/docs/bandwidth-and-energy) —— 资源怎样获得、消耗和燃烧。
- [TRON 开发者文档：TVM 与 EVM 的区别](https://developers.tron.network/docs/tvm-vs-evm) —— 两台虚拟机的所有差异。
- [TRON 开发者文档：超级代表](https://developers.tron.network/docs/super-representatives) —— 选举、奖励和佣金。
- [TronGrid：在线链参数](https://api.trongrid.io/wallet/getchainparameters) —— 本课引用的能量价格、奖励和上限。
- [DefiLlama：各链稳定币](https://stablecoins.llama.fi/stablecoins) —— USDT 数字的出处，看看今天的值。
- [Tether：T3 金融犯罪部门进展](https://tether.io/news/450-million-frozen-and-counting-t3-financial-crime-unit-continues-global-crackdown-on-illicit-crypto-flows/) —— 稳定币高速公路上“冻结”的那一面。

## @next
TRON 和 XRPL 都是支付通道。下一个网络把一条链变成了完全不同的东西：一家交易所——链上有永续合约的订单簿、有自己的验证者，还有一个用交易手续费回购的代币。撮合引擎怎么能住在共识里？[[hyperliquid]] 来拆开看。
