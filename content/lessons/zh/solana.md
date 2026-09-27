---
id: solana
prereqs: l1-design-space, pow-pos, gas-eip1559, mev
demo: solana
---

# Solana：一个全局状态，并行执行

## @hook
在 Base 上，萨姆的付款约两秒到账。在 Solana 上，每 250 毫秒开始一个新插槽，一笔简单付款只要 5,000 lamport——远不到 0.1 美分——中间没有 Rollup。一条全局的链怎么做到的？又为此放弃了什么？

## @bridge
[[l1-design-space]] 把旋钮交到了我们手里；Solana 几乎把每一个都拧向了速度：一个由账户组成的全局状态、对已声明账户的并行执行、本地费用市场、极短的插槽和性能强劲的验证者。和这一层的每一课网络课一样，这一课依次讲：它要解决的问题、设计、代币、今天在上面跑什么、批评与最有力的辩护，以及对 Harbor 意味着什么。这一课落在第 ② 个观念：验证——验证者怎样快到能在几秒内达成最终确认；同时落在第 ① 个观念：状态——一个被并行执行的全局状态。底下那层靠质押抵御女巫攻击的机制，就是 [[pow-pos]] 讲过的那一套。

## @intuition
**Solana 想解决的问题**是：造一条单独的链，快到、便宜到足以承载互联网规模的交易和支付——而且不把状态拆进分片或 Rollup。它的立足点是一个赌注：电脑、核心和带宽每年都在变便宜，那就写一套能把它们用满的软件，同时保留一个所有应用都能互相组合的全局状态。

跟着萨姆付给雷米的 25 USDC 走一遍，这次是在 Solana 上。这是个思想实验——Harbor 还没上 Solana——但每一步都是这张网络今天真实的运作方式。

1. **签名，并点名每一个账户。** 萨姆的钱包构造一笔交易，列出它要碰的每一个账户：萨姆的 USDC 代币账户（要写）、雷米的 USDC 代币账户（要写）、USDC 铸币账户（只读）、Token 程序（只读），以及作为签名者和手续费支付者的萨姆钱包本身。然后用 ed25519 私钥签名。
2. **直接送到领导者手里。** 这里没有一个公开的、放待处理交易的等候室。哪个验证者在哪个插槽当领导者（leader），大家事先都知道，所以 RPC 节点把萨姆的交易直接转发给接下来要当领导者的验证者。Solana 管这叫 Gulf Stream。
3. **250 毫秒的插槽。** 当前的领导者连续拥有 4 个插槽（slot）——一秒钟。它把收到的交易盖进自己的**历史证明**（Proof of History）流——一条充当时钟的哈希链——然后执行。Sealevel 让碰不同账户的交易在同一时刻跑在不同的核上。
4. **分片。** 领导者把区块切成一个个叫 shred 的小片，加上能重建丢失片段的备用片，沿着一棵验证者树往下发，每个验证者再转给别人。这就是 Turbine。
5. **投票。** 验证者重放区块并为它投票。持有三分之二质押的验证者投过票后，区块就是*已确认*（confirmed）；再往上叠满 32 个插槽的投票，就是*已最终确定*（finalized）——按今天的插槽长度大约 8 秒。

萨姆为一个签名付 5,000 lamport，外加可选的优先费。按示意价 1 SOL = 125 美元算，约合 0.0006 美元。

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="一笔 Solana 交易的路径：钱包、经 Gulf Stream 送到排班中的领导者、历史证明与 Sealevel、Turbine 分片、验证者投票，以及领导者排班">
<defs><marker id="solana-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="24" width="124" height="62" rx="8" class="fx-box"/><text x="70" y="44" text-anchor="middle" class="fx-t-b">萨姆的钱包</text><text x="70" y="61" text-anchor="middle" class="fx-t-sm">用 ed25519 签名，</text><text x="70" y="76" text-anchor="middle" class="fx-t-sm">列出每一个账户</text>
<rect x="196" y="24" width="158" height="62" rx="8" class="fx-hl"/><text x="275" y="44" text-anchor="middle" class="fx-t-b">领导者（本插槽）</text><text x="275" y="61" text-anchor="middle" class="fx-t-sm">PoH 时钟给顺序盖戳，</text><text x="275" y="76" text-anchor="middle" class="fx-t-sm">Sealevel 并行执行</text>
<rect x="410" y="24" width="124" height="62" rx="8" class="fx-blue"/><text x="472" y="44" text-anchor="middle" class="fx-t-b">Turbine</text><text x="472" y="61" text-anchor="middle" class="fx-t-sm">区块切成分片，</text><text x="472" y="76" text-anchor="middle" class="fx-t-sm">32 数据 + 32 纠删</text>
<rect x="578" y="24" width="114" height="62" rx="8" class="fx-ok"/><text x="635" y="44" text-anchor="middle" class="fx-t-b">验证者</text><text x="635" y="61" text-anchor="middle" class="fx-t-sm">重放区块，</text><text x="635" y="76" text-anchor="middle" class="fx-t-sm">然后投票</text>
<line x1="132" y1="55" x2="193" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="164" y="16" text-anchor="middle" class="fx-t-hl">Gulf Stream</text><text x="164" y="102" text-anchor="middle" class="fx-t-sm">没有公开内存池</text>
<line x1="354" y1="55" x2="407" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="381" y="102" text-anchor="middle" class="fx-t-sm">分片</text>
<line x1="534" y1="55" x2="575" y2="55" class="fx-line" marker-end="url(#solana-ah)"/><text x="555" y="102" text-anchor="middle" class="fx-t-sm">树状扇出</text>
<path d="M635,86 V128 H372" fill="none" class="fx-line-ok" marker-end="url(#solana-ah)"/><text x="628" y="122" text-anchor="end" class="fx-t-ok">投票（现在是 Tower BFT）</text>
<rect x="112" y="114" width="258" height="58" rx="8" class="fx-box2"/><text x="124" y="136" class="fx-t">已确认：≥ 2/3 的质押投了票</text><text x="124" y="158" class="fx-t">已最终确定：32 个插槽锁定 ≈ 8 秒</text>
<text x="384" y="152" class="fx-t-blue">Alpenglow（测试网）：</text><text x="384" y="170" class="fx-t-blue">BLS 证书，目标约 150 毫秒</text>
<text x="8" y="204" class="fx-t-b">领导者排班（提前一个纪元公布）</text>
<rect x="8" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="34.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 1</text><rect x="65" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="91.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 2</text><rect x="122" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="148.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 3</text><rect x="179" y="214" width="53" height="28" rx="4" class="fx-hl"/><text x="205.5" y="233" text-anchor="middle" class="fx-t-sm">L1 · 4</text><rect x="236" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="262.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 5</text><rect x="293" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="319.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 6</text><rect x="350" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="376.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 7</text><rect x="407" y="214" width="53" height="28" rx="4" class="fx-blue"/><text x="433.5" y="233" text-anchor="middle" class="fx-t-sm">L2 · 8</text><rect x="464" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="490.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 9</text><rect x="521" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="547.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 10</text><rect x="578" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="604.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 11</text><rect x="635" y="214" width="53" height="28" rx="4" class="fx-ok"/><text x="661.5" y="233" text-anchor="middle" class="fx-t-sm">L3 · 12</text>
<line x1="8" y1="252" x2="61" y2="252" class="fx-line-muted"/><text x="8" y="268" class="fx-t-sm">1 个插槽 = 250 毫秒</text><line x1="236" y1="252" x2="453" y2="252" class="fx-line-muted"/><text x="344" y="268" text-anchor="middle" class="fx-t-sm">1 个领导者 = 4 个插槽 = 1 秒</text><text x="692" y="268" text-anchor="end" class="fx-t-sm">纪元 = 432,000 个插槽 ≈ 30 小时</text>
</svg>
<figcaption>图 1 · 萨姆的付款穿过 Solana。没有东西在公开的池子里排队：领导者排班提前一整个纪元就公布了，所以交易直接送到接下来几个插槽的领导者手里。约 8 秒的最终性是按今天 32 个插槽的锁定、每个插槽 250 毫秒推算的；Alpenglow 在测试网和开发网上，还没上主网（2026 年 9 月 27 日）。</figcaption>
</figure>

注意其中的规律。**Solana 快，是因为它事先知道很多事**：下一个谁当领导者（公开的排班表）、每笔交易要碰什么（声明过的账户）、现在是什么时刻（历史证明时钟）。别的链只能一步一步做的工作，靠这三样就可以并行做，或者提前做。

> [!THINK] 萨姆的钱包忘了列上雷米的 USDC 代币账户。会发生什么？
> 先猜，再点开答案。
> ---
> 交易失败。运行时只把交易列出的账户交给程序，所以 Token 程序根本没地方放这 25 USDC。声明访问不是给调度器的“提示”，而是被强制执行的规则。正因为这么严格，调度器才能相信这份清单，放心地让别的交易和它并排运行。

> [!REMI] Harbor 的玩家能感觉到差别吗？
> Harbor 的玩家经常付小钱——修一次船、交一次港口费、买一张地图——还会互相买卖船只。在 Solana 上，每一笔都只要零点几美分，一秒左右就能确认，而且 USDC 在那里的量已经很大。另一面是：HBR 是 Base 上的 ERC-20，玩家用的是 EVM 钱包，Harbor 的 Solana 版需要一个 Solana 上的 HBR，外加两边之间的一座跨链桥（见 [[bridges]]）。雷米在做决定之前写下了三件要查的事：这条链停过多少次、谁在运行它、把 HBR 搬过去要花什么代价。

这一课拆成七块：

- ① 一个由账户组成的全局状态
- ② 时间：历史证明、插槽、领导者与纪元
- ③ 达成一致：今天的 Tower BFT，接下来的 Alpenglow
- ④ 流水线：Gulf Stream、Sealevel、Turbine 与各项上限
- ⑤ 手续费、本地费用市场与 MEV
- ⑥ SOL：供应、通胀、质押与燃烧
- ⑦ 现状（2026 年 9 月）：使用情况、批评与最有力的辩护

## @mechanics

### ① 一个由账户组成的全局状态

Solana 上的每一份状态都是一个**账户**：一个 32 字节的地址（通常是一个 ed25519 公钥）加五个字段——`lamports`（余额；1 SOL = \(10^{9}\) lamport）、`data`（最多 10 MiB 的字节数组）、`owner`（被允许修改数据、从中取出 lamport 的那个程序）、`executable`（这个账户是不是程序？）和 `rent_epoch`。**程序是无状态的**：一个程序就是一个装着字节码的可执行账户，它要保存的一切都放在它拥有的、单独的数据账户里。

<figure>
<svg viewBox="0 0 700 262" role="img" aria-label="以太坊把合约的代码和存储放在一起；Solana 把无状态的程序和它拥有的数据账户分开，每笔交易都要列出这些账户">
<defs><marker id="solana-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="4" width="336" height="254" rx="10" class="fx-box2"/><rect x="348" y="4" width="348" height="254" rx="10" class="fx-box2"/>
<text x="14" y="24" class="fx-t-b">以太坊 / Base：代码和数据在一起</text><text x="358" y="24" class="fx-t-b">Solana：代码与数据分离</text>
<rect x="14" y="60" width="96" height="44" rx="8" class="fx-box"/><text x="62" y="79" text-anchor="middle" class="fx-t-b">萨姆</text><text x="62" y="96" text-anchor="middle" class="fx-t-sm">外部账户（EOA）</text>
<line x1="110" y1="82" x2="147" y2="82" class="fx-line" marker-end="url(#solana-ah2)"/><text x="129" y="74" text-anchor="middle" class="fx-t-sm">swap()</text>
<rect x="150" y="38" width="182" height="152" rx="8" class="fx-hl"/><text x="241" y="57" text-anchor="middle" class="fx-t-b">池子合约</text><text x="241" y="72" text-anchor="middle" class="fx-t-sm">HBR/USDC</text>
<rect x="160" y="82" width="162" height="44" rx="6" class="fx-box"/><text x="170" y="100" class="fx-t-b">代码</text><text x="170" y="117" class="fx-t-sm">swap()、mint()、burn()</text>
<rect x="160" y="134" width="162" height="46" rx="6" class="fx-box"/><text x="170" y="152" class="fx-t-b">存储</text><text x="170" y="170" class="fx-t-sm">储备、LP 份额</text>
<text x="14" y="222" class="fx-t-sm">调用只点名合约；到底改了哪些存储插槽，</text><text x="14" y="238" class="fx-t-sm">要执行完才知道。</text>
<rect x="358" y="38" width="174" height="44" rx="8" class="fx-hl"/><text x="445" y="57" text-anchor="middle" class="fx-t-b">AMM 程序</text><text x="445" y="74" text-anchor="middle" class="fx-t-sm">可执行 · 只有代码</text>
<rect x="358" y="110" width="174" height="42" rx="8" class="fx-box"/><text x="445" y="128" text-anchor="middle" class="fx-t">池子状态（储备）</text><text x="445" y="144" text-anchor="middle" class="fx-t-sm">所有者：AMM 程序</text>
<rect x="358" y="160" width="174" height="42" rx="8" class="fx-box"/><text x="445" y="178" text-anchor="middle" class="fx-t">HBR 金库 · USDC 金库</text><text x="445" y="194" text-anchor="middle" class="fx-t-sm">所有者：Token 程序</text>
<line x1="400" y1="110" x2="400" y2="85" class="fx-line-muted fx-dash" marker-end="url(#solana-ah2)"/><text x="406" y="100" class="fx-t-sm">所有者</text>
<rect x="542" y="38" width="146" height="164" rx="8" class="fx-ok"/><text x="552" y="56" class="fx-t-b">萨姆的兑换交易列出：</text><text x="552" y="76" class="fx-t-sm">萨姆 · 签名者，写</text><text x="552" y="94" class="fx-t-sm">池子状态 · 写</text><text x="552" y="112" class="fx-t-sm">HBR 金库 · 写</text><text x="552" y="130" class="fx-t-sm">USDC 金库 · 写</text><text x="552" y="148" class="fx-t-sm">萨姆的 HBR 账户 · 写</text><text x="552" y="166" class="fx-t-sm">萨姆的 USDC 账户 · 写</text><text x="552" y="184" class="fx-t-sm">AMM、Token · 只读</text>
<text x="358" y="222" class="fx-t-sm">交易运行之前，每个账户都已点名，</text><text x="358" y="238" class="fx-t-sm">所以调度器知道谁会和谁冲突。</text>
</svg>
<figcaption>图 2 · 同一个 HBR/USDC 池子在两条链上的样子。在以太坊上，合约带着自己的存储，一次调用不会事先透露它要碰哪些插槽。在 Solana 上，程序只是代码；储备和代币金库是程序拥有的单独账户，一次兑换必须在运行前点名全部八个账户（包括两个程序）。</figcaption>
</figure>

由此得出两点。第一，数据在程序之外，所以交易必须把程序需要的每个账户都交给它，并说明哪些要写——这恰恰是并行调度器需要的信息。第二，一个程序可以服务成千上万的用户和资产：唯一的那个 Token 程序自己不存任何余额，每个持有人的每一笔代币余额都是一个独立的小账户（[[solana-programs]] 会把它搭出来）。

所有权规则保证了安全：**只有账户的所有者程序才能修改它的数据或从中取出 lamport**；任何人都可以往一个可写账户里加 lamport。每个账户还必须存着一笔与大小成正比的最低押金——2026 年 9 月被大幅下调——[[solana-programs]] 会逐字节算给你看。

一笔**交易**是一组 64 字节的 ed25519 签名，外加一条消息：消息头、账户地址列表、一个最近的区块哈希，以及指令。这个区块哈希充当有效期：它在 150 个插槽内有效。旧版（legacy）和 v0 交易上限 1,232 字节；自 2026 年 9 月 15 日起启用的新 v1 格式允许 4,096 字节。一笔交易里的所有指令要么全部成功，要么全部失败，而且即使交易失败也照收手续费。

### ② 时间：历史证明、插槽、领导者与纪元

**历史证明（PoH）**是每个领导者在出块期间一直跑着的一条 SHA-256 哈希链：

$$
h_{i+1} = \mathrm{SHA256}(h_i), \qquad h_{j+1} = \mathrm{SHA256}\big(h_j \,\|\, H(\text{tx})\big)
$$

其中 \(h_i\) 是链上第 \(i\) 个哈希，\(\|\) 表示拼接，\(H(\text{tx})\) 是在第 \(j\) 步混入链中的一笔交易的哈希。每一步都要用到上一步的输出，所以不把前面 \(n-1\) 个哈希一个接一个算出来，就算不出第 \(n\) 个。于是两个事件之间的哈希次数衡量了流逝的时间，而在第 \(j\) 步混入的交易可以被证明发生在 \(h_j\) 之后、之后一切之前。**生成这条链只能按顺序来；检查它却不必**：有了记录下来的检查点，验证者可以在不同的核上同时验证许多段。

这要算多少次哈希？每个插槽有 64 个刻（tick）。在最初 400 毫秒的插槽下，一个刻是 62,500 次哈希，所以一个插槽是 \(64 \times 62{,}500 = 4{,}000{,}000\) 次哈希，这个时钟的速度是 \(4{,}000{,}000 / 0.4\,\text{秒} = 10{,}000{,}000\) 次 SHA-256 每秒。插槽变短之后，每个刻的哈希次数按比例缩小，一个插槽仍然是 64 个刻。

在浏览器里用真实的 SHA-256 试一试——生成一条链，把萨姆的交易混进去，再试着挪动它：

::demo[solana-poh]

**插槽。**一个插槽就是一个领导者出一个块的回合。SIMD-0525 把目标插槽时间从 400 毫秒分步缩短：350 毫秒（2026 年 8 月 19 日）、300 毫秒（8 月 26 日）和 **250 毫秒（2026 年 9 月 16 日）**；截至 9 月 27 日，200 毫秒这一步还没有启用。**领导者**按质押加权、一次为整个纪元选出；每个领导者连续拿 4 个插槽，排班提前一个纪元公布。一个**纪元**（epoch）是 432,000 个插槽：

$$
\begin{aligned}
\frac{1}{t_{\text{插槽}}} &= \frac{1}{0.25\ \text{秒}} = 4\ \text{个插槽每秒} \\
T_{\text{纪元}} &= 432{,}000 \times t_{\text{插槽}} = 108{,}000\ \text{秒} = 30\ \text{小时}
\end{aligned}
$$

其中 \(t_{\text{插槽}}\) 是插槽时间，\(T_{\text{纪元}}\) 是一个纪元的长度。400 毫秒时，一个纪元是 48 小时；现在大约 30 小时。一个领导者的回合是 \(4 \times 250\ \text{毫秒} = 1\ \text{秒}\)，最近区块哈希的有效期也从 60 秒缩短到 \(150 \times 0.25 = 37.5\) 秒。协议相应调整了“每年多少个插槽”这个常数，所以每个日历年的通胀没有变。

> [!DEEP] 是时钟，不是共识
> PoH 并不决定哪条分叉胜出。它让领导者证明自己出块时过去了多少时间，让每个验证者无需相信任何人的挂钟，就能把事件排到同一条时间线上。真正做决定的是投票（见下一节）。Alpenglow 的投票则完全不再按 PoH 来计时。

### ③ 达成一致：今天的 Tower BFT，接下来的 Alpenglow

**Tower BFT** 是今天主网上的投票规则。验证者通过发送投票交易为插槽投票。一票会把这个验证者锁住 2 个插槽，期间不能给冲突的分叉投票；在它之上每多投一票，这个锁定期就翻一倍：

$$
\text{锁定期}(n) = 2^{n}\ \text{个插槽}, \qquad T_{\text{最终}} \approx 32 \times t_{\text{插槽}}
$$

其中 \(n\) 是叠在这一票之上的票数，\(T_{\text{最终}}\) 是达成最终性的时间。一票累积 32 次确认后达到最大锁定，被“扎根”（rooted）——这需要持有至少三分之二质押的验证者参与。400 毫秒时，这就是著名的 \(32 \times 0.4 = 12.8\) 秒；250 毫秒时，同样的深度约为 \(32 \times 0.25 = 8\) 秒（推算值——官方尚未公布数字）。应用读取三个确认级别：*processed*（节点已经看到）、*confirmed*（持有三分之二质押的验证者已为该块投票）和 *finalized*（已扎根）。很多钱包显示的是“confirmed”。

这样投票很贵。每个验证者每个插槽都投票，每一票都是一笔付 5,000 lamport 基础费的交易：\(432{,}000 \times 5{,}000 = 2.16 \times 10^{9}\) lamport，每个验证者每个纪元约 2.16 SOL。投票也占了大部分流量：\(687 \times 4 \approx 2{,}750\) 笔投票交易每秒，这就是为什么 2026 年 9 月 27 日网络每秒约有 4,000–4,300 笔交易，其中非投票交易只有约 1,300–1,800 笔。

**Alpenglow**（SIMD-0326）用 **Votor** 取代 Tower BFT。验证者直接互相发送选票，而不是发交易，并把选票聚合成 BLS 证书。一个区块在一轮拿到 80% 的质押（快路径）或两轮拿到 60%（慢路径）后就是终局，两条路径同时进行。目标是中位数约 150 毫秒的最终性，设计上可以容忍最多 20% 的恶意质押外加 20% 的离线质押。Turbine 的替代者 Rotor 会在单独的提案里推出。投票手续费将被**验证者准入票**（Validator Admission Ticket）取代：每个纪元一笔固定费用，直接燃烧——250 毫秒插槽下是每纪元 1.0 SOL，约合每天 0.8 SOL。治理投票在 2025 年 9 月以 98.27% 的赞成票通过 Alpenglow，约 52% 的质押参与；投票账户里的 BLS 公钥（2026 年 7 月 8 日）和准入票（2026 年 7 月 22 日）都已上线。

**状态（截至 2026 年 9 月 27 日）：尚未在主网上线。**Alpenglow 在 2026 年 9 月 23–24 日上了公开测试网，9 月 25 日上了开发网；它随 Agave v4.3 发布，solana.com 标注为“预计 2026 年 10 月”。Firedancer 和 Frankendancer 还不支持向 Alpenglow 的迁移，Anza 已通知测试网运营者切换到 Agave v4.3.0。

### ④ 流水线：Gulf Stream、Sealevel、Turbine 与各项上限

- **Gulf Stream**——没有全局内存池。因为领导者排班是公开的，RPC 节点和验证者把交易直接转发给当前和即将上任的领导者。
- **Sealevel**——并行运行时。对每个账户，交易要么拿读锁（很多交易可以同时读），要么拿写锁（只能一笔交易写，写的时候谁都不能读）。锁不冲突的交易在不同线程上运行，其余的等轮到自己。**SVM** 是围绕它的执行环境，运行编译成 sBPF 的程序。
- **Turbine**——区块传播。领导者把区块切成分片，加上 Reed–Solomon 纠删码，通常每组 32 个数据片加 32 个编码片，64 片中任意 32 片都能重建整组。分片沿着一棵按质押加权的验证者分层树扇出，领导者永远不用亲自把整个区块发给每一个验证者。

拿几笔 Harbor 的交易，自己当一回调度器：

::demo[solana-sealevel]

**各项上限（截至 2026 年 9 月）。**一个区块最多可用 **1 亿计算单元**（从 4,800 万，经 2025 年 4 月的 5,000 万、2025 年 7 月的 6,000 万，到 2026 年 7 月 29 日提到 1 亿）；这些每块上限按 400 毫秒的基准定义，如今随插槽时间按比例缩小，所以每秒吞吐量大致不变。单个可写账户每块最多用 1,200 万单元（2026 年 7 月的数字）——这就是围住热点的那道篱笆。一笔交易最多申请 140 万单元，每条指令默认 20 万。提到 1 亿这一步，要求超过 70% 的质押启用内核旁路网络（XDP）。迄今的纪录是一天 2.16 亿笔非投票交易（2026 年 8 月）。

### ⑤ 手续费、本地费用市场与 MEV

Solana 的手续费有两部分：

$$
\text{手续费} = \underbrace{s \times 5{,}000}_{\text{基础费}} \;+\; \underbrace{\left\lceil \frac{\mu \times L}{10^{6}} \right\rceil}_{\text{优先费}} \quad \text{lamport}
$$

其中 \(s\) 是签名个数，\(\mu\) 是发送者对每个计算单元出的价，单位是微 lamport（百万分之一 lamport），\(L\) 是交易**申请的计算单元上限**——不是它最后实际用了多少。基础费一半燃烧、一半给领导者；自 SIMD-0096（2025 年 2 月 12 日）起，优先费 100% 给领导者。

> [!EXAMPLE] 萨姆的付款：平静日和繁忙日
> 平静日：一个签名，上限 20,000 计算单元，出价 10,000 微 lamport。
> $$
> \text{手续费} = 5{,}000 + \left\lceil \frac{10{,}000 \times 20{,}000}{10^{6}} \right\rceil = 5{,}000 + 200 = 5{,}200 \text{ lamport}
> $$
> 也就是 0.0000052 SOL，按示意价每 SOL 125 美元约合 0.00065 美元；其中 2,500 lamport 被燃烧，2,700 给领导者。繁忙日：改出 1,000,000 微 lamport，优先费就变成 \(1{,}000{,}000 \times 20{,}000 / 10^{6} = 20{,}000\) lamport，合计 25,000 lamport ≈ 0.003 美元。作为对照，2026 年 9 月 26 日 Base 上交易成本的中位数约为 0.001 美元。要是“保险起见”申请 200,000 个单元，繁忙日的优先费就会变成十倍——这就是钱包在设上限之前先模拟一遍交易的原因。

**本地费用市场**正是从声明账户里长出来的：优先费在每个可写账户自己的队列里竞争，而每账户 1,200 万单元的上限不让一个池子吞掉整个区块，所以一次迷因币发行只会抬高写那个池子的交易的价格——不会抬高萨姆的。一份草案 SIMD-0553 打算把基础费改成 2,500 lamport 的“收录费”外加一笔全部燃烧的“资源费”；它在 2026 年 8–9 月被付诸治理投票，但结果无法核实，截至 9 月 27 日它的功能开关一个都没有启用。

> [!WARN] 没有公开内存池，不等于没有抢跑
> 领导者看得见转发给它的每一笔交易，并在自己的插槽里决定顺序。Jito 修改过的验证者客户端在 2025 年初跑在约 92% 的质押上；它通过带小费的交易包（bundle）出售排序权（2024 年小费合计 375 万 SOL）。Jito 在 2024 年 3 月关掉了自己的公开内存池，但据一项研究估计，在截至 2025 年 5 月的 16 个月里，夹子机器人仍通过私有内存池榨取了约 3.7 亿至 5 亿美元。Jito 新的 BAM 设计把排序搬进可信硬件（TEE）。[[mev]] 讲了夹子攻击的算术；在 Solana 上，滑点限制和在任何地方一样重要。

### ⑥ SOL：供应、通胀、质押与燃烧

2026 年 9 月 27 日，SOL 总供应量是 **6.3476 亿枚**（流通 5.8771 亿枚），其中约 **4.375 亿枚——占总量的 68.9%——处于质押状态**。新 SOL 按上线时定好的时间表发给质押者：2021 年 2 月时每年 8%，此后每年按自身下降 15%，直到 1.5% 的下限：

$$
i(y) = \max\big(0.08 \times 0.85^{\,y},\ 0.015\big), \qquad r \approx \frac{i}{s}
$$

其中 \(y\) 是通胀开始以来的协议年数（按插槽计，不按日历天数），\(i\) 是年通胀率，\(s\) 是被质押的供应占比，\(r\) 是质押者在扣除验证者佣金之前拿到的收益率（不计手续费和 MEV）。实时通胀率是 **3.63%**，对应 \(y \approx 4.9\) 个协议年。质押率 68.9% 时，\(r \approx 3.63\% / 0.689 \approx 5.3\%\)（未扣佣金）。不质押的持有人会被稀释：他们占总供应的份额每年缩小 \(1 - 1/1.0363 \approx 3.5\%\)。

增发远远大于燃烧。\(3.63\% \times 6.3476\text{亿} \approx 2{,}300\) 万 SOL 一年，约合每天 63,000 SOL；而签名手续费每天只燃烧约 648 SOL（数字来自 SIMD-0553）。**SOL 是净通胀的**，没有人认真地声称不是。

治理这些年很忙。SIMD-0228 想把增发与质押率挂钩，2025 年 3 月虽获多数支持但仍未通过。2026 年 8 月，按质押加权的投票 SGP-0001 通过了一部“Solana 宪法”（86% 赞成），SGP-0002 以 67% 通过：把每年的降幅从 15% 翻倍到 30%。按每年 \(0.85\) 算，离 1.5% 的下限还有 \(\ln(0.015/0.0363)/\ln 0.85 \approx 5.4\) 年；按 \(0.7\) 算，只有 \(\ln(0.015/0.0363)/\ln 0.7 \approx 2.5\) 年（提案自己从 2026 年 6 月起算的预测是约 2.8 年对 5.7 年，6 年内少发约 1,890 万枚 SOL）。**截至 2026 年 9 月 27 日，这项改动尚未生效**——链上通胀参数仍显示每年下降 15%。把区块收入分给委托人（SIMD-0123）仍在审议中。

### ⑦ 现状（2026 年 9 月）：使用情况、批评与最有力的辩护

> [!FACT] Solana 的数字（截至 2026 年 9 月 27 日）
> - **DeFi 锁仓** 66.4 亿美元（排第 2，仅次于以太坊的 538 亿美元）。**稳定币** 175.3 亿美元（排第 3，在以太坊和 TRON 之后）：USDC 83.8 亿、USDT 26.7 亿、USDG 14.1 亿、USD1 13.9 亿、贝莱德的 BUIDL 9.9 亿、PYUSD 7.6 亿美元。
> - **DEX 交易量** 30 天 767 亿美元，所有链中最多（以太坊 419 亿、BSC 347 亿、Base 270 亿美元）；最繁忙的场所包括 PumpSwap 和几家由做市商运营的“自营 AMM”（prop AMM）。
> - **客户端**：Agave 系约占质押的 84.9%，完整版 Firedancer 约 9.8%，Frankendancer 约 5.2%（由链上数据推算）。**687 个投票账户**。
> - 代币化现实世界资产在 2026 年 8 月达到 40 亿美元；美国现货 SOL 产品自 2025 年 10 月 28 日开始交易，到 2026 年 8 月，九只美国 SOL 产品累计净流入 13.4 亿美元。

批评都很严肃，每一条也都有严肃的回应：

| 批评 | 证据 | 最有力的辩护 |
|---|---|---|
| 它会停 | 2020–2024 年七次重大宕机，包括 2021 年 9 月 14 日约 17 小时和 2023 年 2 月 25 日约 19 小时 | 自 2024 年 2 月 6 日以来没有过全网停机——约两年七个月——不过降级运行仍可能发生 |
| 验证者少、机器大 | 验证者从约 2,560 个（2023 年 3 月）降到 687 个；2026 年 1 月按实体算的中本聪系数为 20，现在按投票账户算为 18 | 质押分散在大量委托人手里（68.9% 的供应在质押）；Alpenglow 的准入票大约把每个验证者的投票成本减半（每纪元 2.16 → 1.0 SOL） |
| 一个客户端独大 | Agave 系跑着约 85% 的质押；那里的一个漏洞就可能让链停下 | 完整版 Firedancer 是一套独立的 C 语言实现，自 2025 年 12 月 12 日起在主网运行——只是它还不支持 Alpenglow |
| 一座带 MEV 的赌场 | 迷因币和夹子攻击（16 个月 3.7 亿至 5 亿美元） | 用户用脚投票：DEX 交易量第 1、稳定币第 3；BAM 等排序改革正在推进 |
| 通胀远大于燃烧 | 每天约增发 63,000 SOL，燃烧约 648 SOL | 增发给了持有 68.9% 的质押者；更快的下降路径已经投票通过 |

> [!HISTORY] 宕机的那几年
> Solana 最难熬的是 2021–2022 年：机器人涌入一次 IDO（约 17 小时，2021 年 9 月），NFT 铸造机器人刷屏（约 7–8 小时，2022 年 4–5 月），同年晚些时候一个持久 nonce 漏洞和一个分叉选择漏洞，然后是一个超大区块上的 Turbine 故障（约 19 小时，2023 年 2 月），以及一个即时编译器死循环（约 5 小时，2024 年 2 月 6 日）。每次全网停机，最后都是验证者们一起重启网络才结束。随后是一系列修补——本地费用市场、验证者接收流量方式的调整、新的客户端代码——状态页面上此后再没有全网停机的记录。

链没出事，应用也可能出事：在 DefiLlama 的数据库里，2026 年 Solana 协议上损失最大的一次是 Drift（2.95 亿美元，2026 年 4 月 1 日，被归类为访问控制 / 升级劫持）；2024 年 12 月，`@solana/web3.js` 库的两个恶意版本从安装了它们的项目里偷走了私钥。

对 Harbor 来说，这张收支表现在具体了。有利的：高频小额付款只要零点几美分、不到一秒就能确认，USDC 在那里量很大，最繁忙的 DEX 场所也在那里。不利的：代币、钱包和代码库都要和 Harbor 在 Base 上的部署分开一套，要信任一座跨链桥，验证者和客户端也比以太坊更集中。[[solana-programs]] 会展示在 Solana 上搭 HBR 要做些什么；[[choosing-a-chain]] 会把它和其他选项放在一起权衡。

## @analogy
想象一个给整座城市供餐的巨型厨房。墙上钉着一张提前一天半写好的排班表，写明了营业期间每一秒由哪位主厨掌管出菜口；每位主厨只掌管整整一秒，然后交班。点单不在大厅里排队——服务员把每张单子直接送给下一位要掌管出菜口的主厨（Gulf Stream）。每张单子都写明了要用哪些工位，所以不同工位的厨师可以同时开工（Sealevel）；但想用那唯一一台炭烤炉的人都得排队，而插队烤炉有它自己的价格，沙拉台却照样便宜（本地费用市场）。主厨手边有个一直在走的厨房计时器，每张单子到达时都被盖上当时的刻度，谁也没法事后声称某张单子来得更早（历史证明）。做好的菜被分成若干份，沿着一串传菜员往下传，每人再传给好几个人（Turbine）。店主们派来的品鉴员尝每一道菜并摇铃；一道菜上面叠了足够多的铃声，它就再也不能退回（最终性）。

类比失效的地方：品鉴员并不信任主厨——每个人都会照着单子把菜重做一遍来核对。排班表也不是员工值班表，而是一场按每位品鉴员押了多少钱来加权的抽签。还有，这家厨房从不打烊；它真正停下的那几次，全城的供餐也跟着停了。

## @misconceptions
- **“Solana 的最终性是 12.8 秒。”** —— 那是 32 个 400 毫秒的插槽。自 2026 年 9 月 16 日起插槽是 250 毫秒（推算约 8 秒），而 Alpenglow 约 150 毫秒的目标截至 2026 年 9 月 27 日还在测试网和开发网上，没有上主网。
- **“Solana 会燃烧一半的手续费。”** —— 只燃烧 5,000 lamport 基础费的一半。自 2025 年 2 月起，优先费 100% 给领导者。
- **“没有内存池，就没有抢跑。”** —— 领导者仍在自己的插槽里给交易排序；据估计，夹子机器人通过私有订单流在 16 个月里榨取了 3.7 亿至 5 亿美元。
- **“历史证明就是 Solana 的共识。”** —— PoH 是一个可验证的时钟。决定哪些区块终局的，是按质押加权的投票（现在是 Tower BFT，Alpenglow 之后是 Votor）。
- **“Solana 还是每隔几个月就宕机一次。”** —— 2020 到 2024 年确实有七次重大宕机，但自 2024 年 2 月 6 日以来没有过全网停机。
- **“Solana 有几千个验证者。”** —— 2026 年 9 月 27 日有 687 个投票账户，2023 年 3 月时约有 2,560 个。

## @takeaways
- Solana 保留一个由账户组成的全局状态；程序无状态，每笔交易都点名它要读写的账户，这让 Sealevel 能并行执行不冲突的交易。
- 它快，是因为事先知道很多事：提前一个纪元公布的领导者排班（没有公开内存池）、声明过的账户、历史证明时钟；自 2026 年 9 月起插槽是 250 毫秒。
- 今天的最终性来自 Tower BFT 的 32 个插槽锁定（250 毫秒下约 8 秒）；Alpenglow 目标约 150 毫秒，但截至 2026 年 9 月 27 日尚未上主网。
- 手续费是每个签名 5,000 lamport（一半燃烧），加上按申请的计算上限收取的优先费（全部给领导者）；每账户上限让费用市场变成本地的。
- 取舍是真实的——过去的宕机、不断缩小且集中的验证者集合、客户端集中、MEV、净通胀——辩护也是真实的：自 2024 年 2 月以来没有停机、Firedancer、DEX 交易量领先的实际使用。

## @quiz
1. 为什么 Solana 可以不要公开内存池？
   - [ ] 验证者只接受白名单钱包发来的交易
   - [x] 领导者排班提前一个纪元就知道，交易可以直接转发给即将上任的领导者
   - [ ] 历史证明在任何人看到交易之前就给它们排好了序
   - [ ] 每笔交易都同时发给全部 687 个验证者
   > Gulf Stream 依靠的是公开的排班：RPC 节点知道接下来几个插槽谁当领导者，就把交易直接发过去。它去掉的是等候室，而不是领导者对到手交易的排序权。
2. 一笔交易有 2 个签名，申请 200,000 计算单元的上限，每单元出价 50,000 微 lamport。有多少 lamport 被燃烧？
   - [ ] 20,000
   - [ ] 10,000
   - [x] 5,000
   - [ ] 0
   > 基础费 \(2 \times 5{,}000 = 10{,}000\)，燃烧一半 = 5,000。优先费 \(\lceil 50{,}000 \times 200{,}000 / 10^{6} \rceil = 10{,}000\) 自 SIMD-0096 起全部归领导者，一点都不燃烧。
3. 插槽从 400 毫秒缩短到 250 毫秒，Tower BFT 下的最终性怎样变化？
   - [x] 从约 12.8 秒降到约 8 秒，因为最终性是固定的 32 个插槽的投票深度
   - [ ] 不变——最终性以秒计，而不是以插槽计
   - [ ] 变成 250 毫秒，因为现在每个插槽都是终局
   - [ ] 变长了，因为验证者要更频繁地投票
   > 扎根需要叠满 32 次确认：以前 \(32 \times 0.4 = 12.8\) 秒，现在 \(32 \times 0.25 = 8\) 秒（推算）。要做到亚秒级最终性，需要新的投票协议——Alpenglow——而不只是更短的插槽。
4. 历史证明到底证明了什么？
   - [ ] 多数质押同意了某个区块
   - [ ] 某笔交易是有效的
   - [ ] 领导者持有足够的质押
   - [x] 一串哈希是一个接一个算出来的，所以混入其中的事件按这个顺序发生，而且之间的时间可以度量
   > PoH 是一个可验证的时钟：每个哈希都需要上一个，所以次数衡量时间，并固定了混入事件的先后。哪些区块终局，由投票达成一致。
5. 一次迷因币发行挤爆了 Solana 上的一个池子。萨姆付给雷米的那笔 USDC 转账会怎样？
   - [ ] 和池子的交易者付同样被抬高的价格，因为一个基础费覆盖整个区块
   - [ ] 被推迟到发行结束
   - [x] 基本不受影响：池子的账户每块有上限，优先费竞价发生在那个账户自己的队列里
   - [ ] 失败，因为领导者的核全都在忙
   > 声明过的写锁让运行时能按账户给拥挤定价、设上限。萨姆的转账写的是别的账户，既不用在池子的队列里等，也不用付那里的优先费。
6. 你持有 SOL 但不质押。年通胀 3.63% 时，一年后你占总供应的份额大约会怎样？
   - [ ] 不变——通胀只影响价格
   - [x] 缩小约 3.5%，因为新增的 SOL 都发给了质押者
   - [ ] 缩小 68.9%
   - [ ] 变大，因为被稀释的是质押者
   > 供应增长 3.63%，新增的 SOL 一枚都到不了你手里：你的份额变成原来的 \(1/1.0363\)，小了约 3.5%。增发归质押者，在 68.9% 的质押率下，未扣佣金每年约 5.3%。

## @further
- [Solana 文档：手续费](https://solana.com/docs/core/fees) —— 基础费、优先费公式和计算上限。
- [SIMD-0525：缩短插槽时间](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0525-reduce-slot-times.md) —— 从 400 毫秒到 200 毫秒的计划，以及每插槽参数怎样随之缩放。
- [Anza：Alpenglow，Solana 的新共识](https://www.anza.xyz/blog/alpenglow-a-new-consensus-for-solana) —— Votor、Rotor、80%/60% 两条路径和“20+20”的容错。
- [Anza 文档：Turbine 区块传播](https://docs.anza.xyz/consensus/turbine-block-propagation) —— 分片、纠删码和扇出树。
- [Helius：Solana 宕机全史](https://www.helius.dev/blog/solana-outages-complete-history) —— 每一次重大停机、原因和修复。
- [Helius：Solana MEV 报告](https://www.helius.dev/blog/solana-mev-report) —— Jito、交易包、小费和被关掉的公开内存池。

## @next
萨姆的交易点名了五个账户。每个账户里装着什么？谁有权修改它？雷米要怎样在 Solana 上创建 HBR——让代币账户住在一个谁都没有私钥的地址上？[[solana-programs]] 会一个字节一个字节地把它搭出来。
