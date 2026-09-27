---
id: solana-programs
prereqs: solana, erc20, build-erc20
demo: solana-programs
---

# Solana 开发：账户、程序与 PDA

## @hook
在 Base 上，HBR 是一个合约里的一张余额映射。在 Solana 上，它会变成一个铸币账户，外加每个持有人一个 165 字节的账户——雷米的 HBR 账户所在的地址，谁都没有私钥。为什么这样设计？程序又怎么替没有私钥的地址签名？

## @bridge
[[solana]] 从网络的角度讲了账户模型：程序无状态，数据放在单独的账户里，每笔交易都点名它要碰的东西。现在我们在它上面动手搭建：一个字节一个字节地拆开账户，付它的存储押金，发一条真实的指令，派生只有程序能控制的地址，写一个小程序，再为 Solana 设计 HBR——每一步都和 [[erc20]]、[[build-erc20]] 里的 ERC-20 对照。这一课落在第 ① 个观念：状态——一个账户里装着什么、谁可以改它；同时落在第 ③ 个观念：所有权——私钥、所有者程序，以及只有程序才能替它签名的地址。

## @intuition
雷米决定在 Solana 的开发网上试试 HBR，头一个小时就碰到三件意外的事。

**意外一：没有代币合约可部署。** 在 Base 上，雷米写了 `HarborToken` 并部署了它。在 Solana 上，所有代币都用同一个共享的代币程序——最初的 SPL Token 程序，或者它的继任者 Token-2022。要创建 HBR，雷米创建的是一个**铸币账户**（mint account）：82 个字节（外加可选的扩展），记录总供应量、小数位数、谁能铸币、谁能冻结。搬运 HBR 的代码，和搬运 USDC 的是同一套代码。

**意外二：每个持有人都要有自己的账户。** 余额不是映射里的一行，而是一个单独的、165 字节的**代币账户**（token account），上面写着“这个账户替这位所有者，持有这个铸币的这么多个单位”。在（萨姆，HBR）这个代币账户建好之前，萨姆收不了 HBR；而建它的人要在里面锁一笔存储押金——按现行费率是 1,488,440 lamport。

**意外三：这个账户住在一个谁都没有私钥的地址上。** 萨姆的 HBR 账户不在随便一个地址上，而在一个由萨姆的钱包、代币程序和 HBR 铸币账户算出来的地址上——这就是**关联代币账户**（associated token account，ATA）。任何人都能算出它，所以雷米永远不用问萨姆该把 HBR 发到哪里。而且这个地址被刻意选在 ed25519 曲线*之外*，因此不可能存在它的私钥。这样的地址叫**程序派生地址**（program-derived address，PDA）：只有派生它的那个程序才能替它“签名”。

<figure>
<svg viewBox="0 0 700 300" role="img" aria-label="ERC-20 是一个带余额映射的合约；SPL 代币是一个铸币账户加上每个持有人一个代币账户，全都归同一个共享程序所有">
<defs><marker id="solana-programs-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="4" y="4" width="220" height="292" rx="10" class="fx-box2"/><rect x="232" y="4" width="464" height="292" rx="10" class="fx-box2"/>
<text x="14" y="24" class="fx-t-b">Base 上的 ERC-20</text><text x="244" y="24" class="fx-t-b">Solana 上的 SPL / Token-2022</text>
<rect x="14" y="36" width="200" height="176" rx="8" class="fx-hl"/><text x="114" y="56" text-anchor="middle" class="fx-t-b">HarborToken</text><text x="114" y="72" text-anchor="middle" class="fx-t-sm">每个代币一个合约</text>
<text x="26" y="100" class="fx-t-sm fx-mono">totalSupply = 10^26</text><text x="26" y="122" class="fx-t-sm fx-mono">decimals = 18</text><text x="26" y="144" class="fx-t-sm fx-mono">balances[Remi] = …</text><text x="26" y="166" class="fx-t-sm fx-mono">balances[Sam] = 2,500 HBR</text><text x="26" y="188" class="fx-t-sm fx-mono">allowance[owner][spender]</text>
<text x="14" y="244" class="fx-t-sm">一个合约、一张映射：新持有人</text><text x="14" y="260" class="fx-t-sm">只是多出一个存储插槽。</text>
<rect x="244" y="36" width="232" height="62" rx="8" class="fx-gold"/><text x="360" y="55" text-anchor="middle" class="fx-t-b">HBR 铸币账户 · 82 B + 扩展</text><text x="360" y="72" text-anchor="middle" class="fx-t-sm">供应量 · 小数位 = 9</text><text x="360" y="88" text-anchor="middle" class="fx-t-sm">铸币权限与冻结权限</text>
<rect x="488" y="36" width="198" height="62" rx="8" class="fx-blue"/><text x="587" y="55" text-anchor="middle" class="fx-t-b">Token-2022 程序</text><text x="587" y="72" text-anchor="middle" class="fx-t-sm">所有代币共用一个程序</text><text x="587" y="88" text-anchor="middle" class="fx-t-sm">拥有铸币账户和每一个 HBR 账户</text>
<rect x="244" y="126" width="140" height="44" rx="8" class="fx-box"/><text x="314" y="145" text-anchor="middle" class="fx-t-b">雷米的钱包</text><text x="314" y="161" text-anchor="middle" class="fx-t-sm">所有者：System 程序</text><rect x="440" y="118" width="246" height="60" rx="8" class="fx-ok"/><text x="563" y="136" text-anchor="middle" class="fx-t-b">雷米的 HBR 账户 · 165 B</text><text x="563" y="153" text-anchor="middle" class="fx-t-sm">字段：mint · owner · 余额</text><text x="563" y="169" text-anchor="middle" class="fx-t-sm">地址 = ATA(雷米, Token-2022, mint)</text><line x1="440" y1="148" x2="387" y2="148" class="fx-line" marker-end="url(#solana-programs-ah)"/><text x="412" y="142" text-anchor="middle" class="fx-t-sm">owner</text>
<rect x="244" y="206" width="140" height="44" rx="8" class="fx-box"/><text x="314" y="225" text-anchor="middle" class="fx-t-b">萨姆的钱包</text><text x="314" y="241" text-anchor="middle" class="fx-t-sm">所有者：System 程序</text><rect x="440" y="198" width="246" height="60" rx="8" class="fx-ok"/><text x="563" y="216" text-anchor="middle" class="fx-t-b">萨姆的 HBR 账户 · 165 B</text><text x="563" y="233" text-anchor="middle" class="fx-t-sm">字段：mint · owner · 余额</text><text x="563" y="249" text-anchor="middle" class="fx-t-sm">地址 = ATA(萨姆, Token-2022, mint)</text><line x1="440" y1="228" x2="387" y2="228" class="fx-line" marker-end="url(#solana-programs-ah)"/><text x="412" y="222" text-anchor="middle" class="fx-t-sm">owner</text>
<text x="244" y="284" class="fx-t-sm">每个持有人需要一个账户：165 B，押金 1,488,440 lamport。</text>
</svg>
<figcaption>图 1 · 同一个代币的两种模型。在 Base 上，HBR 是一个带映射的合约。在 Solana 上，HBR 是一个铸币账户加上每个持有人一个代币账户；这些账户全归 Token-2022 程序所有，每个代币账户的 `owner` 字段写着有权动用它的那个钱包。每个持有人的账户，都住在由（钱包，代币程序，铸币账户）派生出来的地址上。</figcaption>
</figure>

> [!REMI] 空投里藏着的一张账单
> Harbor 的空投要给 5,000 名玩家发 10,000,000 HBR。在 Base 上，第一次转给某位玩家时写一个新的存储插槽，用 Gas 付。在 Solana 上，雷米得先建好 5,000 个代币账户：\(5{,}000 \times 1{,}488{,}440 = 7{,}442{,}200{,}000\) lamport，约 7.44 SOL——按示意价每 SOL 125 美元约合 930 美元——作为押金锁在里面。这笔钱没有丢：账户关闭时押金会退回。但总得有人先垫上，Harbor 的预算里得写清楚由谁来垫。

> [!THINK] 为什么 PDA 必须在曲线之外？如果萨姆的 HBR 账户就放在一个普通的 ed25519 公钥上，会出什么问题？
> 先猜，再点开答案。
> ---
> 谁握着对应的私钥，谁就能以这个地址的身份签名，绕开程序定下的所有规则。一个不是曲线上合法点的 32 字节串，不可能是任何人的公钥，所以私钥根本不存在——不是丢了、不是藏起来了，而是不可能有。能代表这个地址行事的，只有派生它的那个程序，用种子来“签名”。

这一课拆成七块：

- ① 逐字节看账户，以及租金
- ② 指令与交易
- ③ 程序派生地址
- ④ 程序调用程序，以及你必须写的检查
- ⑤ 一个小小的 Anchor 程序：Solana 上的 Harbor 通行证
- ⑥ 代币：SPL Token、Token-2022 与关联代币账户
- ⑦ 现状（2026 年 9 月），以及 Solana 上的 HBR

## @mechanics

### ① 逐字节看账户，以及租金

每个账户都有五个字段：`lamports`、`data`（最多 10 MiB，每条指令最多增长 10 KiB）、`owner`（一个程序 ID）、`executable` 和 `rent_epoch`。有两条规则保证了系统安全。**只有所有者程序才能修改账户的数据或从中取出 lamport**，而任何人都可以往里加 lamport。所有权在账户创建时指定：System 程序创建一个账户，把它交给某个程序，从此只有那个程序的代码能写它。一个钱包，就是一个归 System 程序所有、没有数据的账户。

**租金**其实是一笔存储押金。收租已经被关闭（SIMD-0084），所以每个账户都必须至少存着“免租最低额”（rent-exempt minimum），账户关闭时这笔钱会退回。最低额是：

$$
m = (128 + d) \times \rho, \qquad \rho = 2 \times \rho_{\text{年}}
$$

其中 \(m\) 是以 lamport 计的最低余额，\(d\) 是数据字节数，128 是给账户元数据预留的固定字节数，\(\rho\) 是每字节多少 lamport。过去 \(\rho\) 被解释为“每字节每年”的费率 \(\rho_{\text{年}} = 3{,}480\) lamport 乘以两年，所以 \(\rho = 6{,}960\)；SIMD-0194 把这个常数改名为 `lamports_per_byte`，不再讲“两年”的故事。SIMD-0437 分五步把 \(\rho\) 砍掉 90%：6,960 → 6,333（2026 年 9 月 3 日）→ **5,080（2026 年 9 月 11 日，现行）**→ 2,575 → 1,322 → 696。第三到第五步推迟到 Agave 4.4，计划在 2026 年 11 月。

> [!EXAMPLE] 一个代币账户，降费前后
> 代币账户有 \(d = 165\) 个字节。现在：\((128 + 165) \times 5{,}080 = 293 \times 5{,}080 = 1{,}488{,}440\) lamport = 0.00148844 SOL——正是 2026 年 9 月 27 日 `getMinimumBalanceForRentExemption(165)` 返回的值。9 月 3 日之前：\(293 \times 6{,}960 = 2{,}039{,}280\) lamport，也就是那个广为流传的 0.00203928 SOL，现在已经过时 27%。五步全部完成后：\(293 \times 696 = 203{,}928\) lamport。一个 82 字节的铸币账户现在需要 \(210 \times 5{,}080 = 1{,}066{,}800\) lamport，一个空账户需要 \(128 \times 5{,}080 = 650{,}240\)。在课程引擎里，这就是 `rentExemptLamports(165, 2540)`。

::demo[solana-programs-rent]

对照以太坊：新建一个存储插槽一次性花 20,000 Gas，除非之后把它清零，否则永远拿不回来（见 [[storage-layout]]）。Solana 把存储收成一笔能拿回来的押金，这也是为什么规矩的程序会把不再需要的账户关掉。

### ② 指令与交易

调用一个程序要用一条**指令**（instruction）：程序 ID、一组账户，以及若干字节的数据。在 Rust 里，SDK 的类型大致是这样（简化）：

```rust
// The instruction types from the Solana SDK (simplified)
pub struct Instruction {
    pub program_id: Pubkey,
    pub accounts: Vec<AccountMeta>,
    pub data: Vec<u8>,
}

pub struct AccountMeta {
    pub pubkey: Pubkey,
    pub is_signer: bool,
    pub is_writable: bool,
}
```

下面是萨姆在 Solana 上给雷米转 100 HBR，HBR 是一个 9 位小数的 Token-2022 铸币。指令是 `TransferChecked`，在代币指令集里是第 12 号。它的数据只有十个字节：标签、以小端序 64 位整数表示的金额（\(100 \times 10^{9} = \texttt{0x174876E800}\)），以及小数位数。把铸币账户和小数位数写进指令，程序就能拒绝一笔钱包把小数位搞错的转账，而不是多转出一千倍。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="一条 Solana 指令的结构：一个程序 ID、一组带签名者与可写标记的账户，以及几个字节的数据">
<rect x="8" y="10" width="120" height="36" rx="8" class="fx-blue"/><text x="68" y="33" text-anchor="middle" class="fx-t-b">程序 ID</text><rect x="136" y="10" width="556" height="36" rx="8" class="fx-box"/><text x="150" y="33" class="fx-t">Token-2022（消息里的第 4 号）</text>
<rect x="8" y="56" width="120" height="98" rx="8" class="fx-ok"/><text x="68" y="110" text-anchor="middle" class="fx-t-b">账户</text>
<rect x="136" y="56" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="72" class="fx-t-b">#1</text><text x="190" y="72" class="fx-t">萨姆的 HBR 账户</text><text x="680" y="72" text-anchor="end" class="fx-t-hl">可写</text><rect x="136" y="81" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="97" class="fx-t-b">#3</text><text x="190" y="97" class="fx-t">HBR 铸币账户</text><text x="680" y="97" text-anchor="end" class="fx-t-sm">只读</text><rect x="136" y="106" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="122" class="fx-t-b">#2</text><text x="190" y="122" class="fx-t">雷米的 HBR 账户</text><text x="680" y="122" text-anchor="end" class="fx-t-hl">可写</text><rect x="136" y="131" width="556" height="23" rx="4" class="fx-box"/><text x="150" y="147" class="fx-t-b">#0</text><text x="190" y="147" class="fx-t">萨姆的钱包</text><text x="680" y="147" text-anchor="end" class="fx-t-ok">签名者</text>
<rect x="8" y="166" width="120" height="50" rx="8" class="fx-hl"/><text x="68" y="196" text-anchor="middle" class="fx-t-b">数据（10 字节）</text>
<rect x="136" y="166" width="150" height="50" rx="6" class="fx-bad"/><text x="211" y="186" text-anchor="middle" class="fx-mono fx-t-b">0c</text><text x="211" y="206" text-anchor="middle" class="fx-t-sm">标签 12 = TransferChecked</text>
<rect x="292" y="166" width="300" height="50" rx="6" class="fx-hl"/><text x="442" y="186" text-anchor="middle" class="fx-mono fx-t-b">00 e8 76 48 17 00 00 00</text><text x="442" y="206" text-anchor="middle" class="fx-t-sm">金额 = 100 × 10^9 · u64，小端序</text>
<rect x="598" y="166" width="94" height="50" rx="6" class="fx-ok"/><text x="645" y="186" text-anchor="middle" class="fx-mono fx-t-b">09</text><text x="645" y="206" text-anchor="middle" class="fx-t-sm">小数位</text>
<text x="8" y="240" class="fx-t-sm">同一笔付款写成 ERC-20 调用：选择器 + 地址 + 金额 = 68 字节，账户是隐含的。</text>
</svg>
<figcaption>图 2 · 一条指令，三个部分。四个账户按 `TransferChecked` 要求的顺序出现——转出方、铸币账户、转入方、所有者——都以索引的形式指向交易的账户表。对照萨姆在 Base 上的 USDC 转账（见 [[abi-calldata]]）：68 字节的 calldata，合约自己搞清楚要碰哪些存储。</figcaption>
</figure>

一笔**交易**把指令包进一条消息：三个字节的消息头（需要几个签名、签名账户里有几个只读、非签名账户里有几个只读）、账户表、一个 150 个插槽后过期的最近区块哈希，以及编译成索引的指令。签名者和可写账户排在账户表的最前面，所以光看消息头，运行时就知道该加哪些锁。萨姆这笔转账是 214 字节的消息加一个 64 字节的签名——总共 279 字节，远低于旧版格式 1,232 字节的上限——而交易的 ID 就是它的第一个签名的 Base58 写法。所有指令要么一起成功、要么一起失败，手续费照付不误。亲手构造并签一次：

::demo[solana-programs-tx]

### ③ 程序派生地址

找一个 PDA，就是把一串种子、一个叫 *bump* 的额外字节、程序 ID 和一个固定的标记字符串放在一起哈希，只有当结果**不是**合法的 ed25519 点时才留下：

$$
\text{PDA} = \mathrm{SHA256}\big(s_1 \,\|\, \cdots \,\|\, s_n \,\|\, b \,\|\, \text{programId} \,\|\, \texttt{"ProgramDerivedAddress"}\big) \notin \mathcal{E}
$$

其中 \(s_1 \dots s_n\) 是种子（算上 bump 最多 16 个，每个最多 32 字节），\(b\) 是 bump 字节，\(\|\) 表示拼接，\(\mathcal{E}\) 是所有能解码成 ed25519 曲线上点的 32 字节串构成的集合。`find_program_address` 依次尝试 \(b = 255, 254, \dots\)，返回第一个落在曲线外的结果；这个 \(b\) 叫**规范 bump**（canonical bump）。所有 32 字节串里大约一半能解码成曲线上的点，所以每试一次都像抛一次硬币：

$$
\Pr[\text{不在曲线上}] \approx \tfrac12, \qquad \E[\text{尝试次数}] = \sum_{k \ge 1} k \left(\tfrac12\right)^{k} = 2
$$

其中 \(k\) 是第一次落在曲线外的那一次尝试；256 个 bump 全部失败的概率是 \(2^{-256}\)。

<figure>
<svg viewBox="0 0 700 230" role="img" aria-label="寻找 PDA：把种子、bump、程序 ID 和一个固定标记一起哈希，取第一个不在 ed25519 曲线上的结果">
<defs><marker id="solana-programs-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="8" y="20" width="70" height="34" rx="6" class="fx-blue"/><text x="43" y="42" text-anchor="middle" class="fx-t-sm">种子</text><text x="83" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="88" y="20" width="60" height="34" rx="6" class="fx-bad"/><text x="118" y="42" text-anchor="middle" class="fx-t-sm">bump</text><text x="153" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="158" y="20" width="86" height="34" rx="6" class="fx-btc"/><text x="201" y="42" text-anchor="middle" class="fx-t-sm">程序 ID</text><text x="249" y="42" text-anchor="middle" class="fx-t-b">‖</text><rect x="254" y="20" width="176" height="34" rx="6" class="fx-box"/><text x="342" y="42" text-anchor="middle" class="fx-t-sm">"ProgramDerivedAddress"</text>
<line x1="440" y1="37" x2="470" y2="37" class="fx-line" marker-end="url(#solana-programs-ah3)"/><rect x="474" y="20" width="96" height="34" rx="6" class="fx-hl"/><text x="522" y="42" text-anchor="middle" class="fx-t-b">SHA-256</text>
<line x1="522" y1="54" x2="522" y2="80" class="fx-line" marker-end="url(#solana-programs-ah3)"/><rect x="412" y="82" width="220" height="36" rx="18" class="fx-gold"/><text x="522" y="105" text-anchor="middle" class="fx-t-b">是合法的 ed25519 点吗？</text>
<path d="M412,100 H113 V58" fill="none" class="fx-line-bad fx-dash" marker-end="url(#solana-programs-ah3)"/><text x="402" y="136" text-anchor="end" class="fx-t-bad">是：可能存在私钥</text><text x="402" y="154" text-anchor="end" class="fx-t-bad">→ bump − 1，再试</text>
<line x1="522" y1="118" x2="522" y2="160" class="fx-line-ok" marker-end="url(#solana-programs-ah3)"/><rect x="372" y="162" width="300" height="30" rx="8" class="fx-ok"/><text x="522" y="182" text-anchor="middle" class="fx-t-ok">否：PDA ✓——谁都没有它的私钥</text>
<text x="8" y="218" class="fx-t-sm">Harbor 金库 ["vault"]：bump 255 在曲线上 · 254 在曲线上 · 253 不在 → PDA 3M49…jVst</text>
</svg>
<figcaption>图 3 · PDA 循环。每个 bump 就是一次 SHA-256 加一次曲线检查；落在曲线上意味着可能存在私钥，于是继续往下试。下面的主演示用真实的 ed25519 检查跑的正是这个循环。</figcaption>
</figure>

> [!EXAMPLE] 三个现场算出来的 PDA
> - 教科书例子：种子 `["vault", Remi]` 在 Token 程序 ID 下，第一次就得到 `Dt4DrczbUoRwjX5R12iKPCo9fasrHXhXmsfFQ1kkGkrX`（bump 255）。（纯粹是演示派生——Token 程序自己从不使用这个地址。）
> - Harbor 通行证的金库：种子 `["vault"]`，在教学用的程序 ID `AhC4…2rAj` 下。bump 255 和 254 都落在曲线上，253 才在曲线外：`3M49FMjCW7N8pC8cCqWkStRsC4bMxtvZV4oF4B3FjVst`，试了三次。
> - 萨姆的通行证：同一个程序下的 `["pass", Sam]` 得到 `DyeemPmEqTDJoqrRFHX393vAbhVdXnRv6LxRQXrDC4Y9`，bump 254。
> 在 2,000 组随机种子上，引擎平均试了 1.99 次，其中 1,014 组第一次就成功——正是抛硬币模型的样子。三个地址都与 @solana/web3.js 的结果一致。

查找是要花计算量的：`create_program_address` 花 1,500 个计算单元，`find_program_address` 每失败一个 bump 再加 1,500，所以程序会把规范 bump 存下来，之后低成本地复核。

> [!WARN] 两个经典的 PDA 漏洞
> **非规范 bump。** 比规范 bump 更小的 bump，对同一组种子也可能得到合法的曲线外地址。一个程序如果接受用户随便给的 bump，就等于让一个用户能开出好几个“唯一”的账户；务必自己派生或核验规范 bump。**有歧义的种子。** 种子拼接时不带长度前缀，所以 `["ab", "c"]` 和 `["a", "bc"]` 是同样的字节，得到同一个地址（在 Harbor 程序下是 `6o11…FdNi`）。两个变长的用户输入直接当种子，就可能撞车；请用定长种子，比如 32 字节的公钥，或者加上分隔符。

### ④ 程序调用程序，以及你必须写的检查

一个程序可以通过**跨程序调用**（cross-program invocation，CPI）去调用另一个程序。权限会一路传下去：在外层交易里签过名的账户，在被调用的程序里仍然是签名者；可写的账户仍然可写。`invoke_signed` 再多给一种能力：调用方程序可以递上一个由*它自己*的 ID 派生出来的 PDA 的种子和 bump，运行时就把这个 PDA 当作签名者。程序拥有的金库就是这样在没人持有私钥的情况下付款的。文档列出嵌套调用的指令栈深度为 5（启用 SIMD-0268 后为 9），重入只允许程序直接调用自己。

显式传入账户的另一面是：**账户由攻击者挑选**。在以太坊上，合约的存储是私有的，`msg.sender` 由协议提供（见 [[vulnerabilities]]）。在 Solana 上，程序必须对收到的每一个账户做检查：

- **所有者**——这个账户真的归我预期的那个程序（我自己，或者代币程序）所有吗？
- **签名者**——有权限的那一方真的签名了吗？
- **类型**——它真是我以为的那种账户，而不是另一个布局恰好兼容的账户吗？
- **地址**——这个 PDA 真是由我预期的种子和规范 bump 派生出来的吗？
- **程序 ID**——我要调用的真是代币程序，而不是用户塞进来的冒牌货吗？
- **关闭**——关闭账户时，数据清空了、lamport 转走了吗？免得它在同一笔交易里被“复活”。

程序还有一把管理员钥匙。用可升级加载器部署的程序，可以被持有**升级权限**（upgrade authority）的人整个替换；撤销这项权限，程序就不可更改了。这项权限的威力和以太坊上的代理合约管理员一样大（见 [[deploy-upgrade]]），应当受同样的多签和时间锁约束。DefiLlama 把 2026 年 Solana 协议上最大的一次损失——Drift，2026 年 4 月 1 日约 2.95 亿美元——归类为访问控制与升级劫持。

### ⑤ 一个小小的 Anchor 程序：Solana 上的 Harbor 通行证

**Anchor** 是写 Solana 程序的主流框架：它生成样板代码，并把上面大部分检查变成声明。下面是 [[solidity-basics]] 里 `HarborPass` 合约在 Solana 上的表亲：玩家往金库里付 0.1 SOL，就在属于自己的 PDA 上得到一个通行证账户。代码是简化过的，按 Anchor 长期以来的写法编写，这里没有编译——v1 的确切语法请查看最新的 Anchor 文档。程序 ID 和管理员钥匙都是教学密钥：公开可见，切勿存入资金。

```rust
// Simplified Anchor program (classic Anchor style; not compiled here)
use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

declare_id!("AhC4KEUx6mg552wNuAjt4qvL5cZgaDPEazNVLGZR2rAj");

const PRICE: u64 = 100_000_000; // 0.1 SOL in lamports
const ADMIN: Pubkey =
    pubkey!("FQL3x5pyKC1GA4f9PRpXuKoq1ntAippDrHz1su6cyG36");

#[program]
pub mod harbor_pass {
    use super::*;

    pub fn buy_pass(ctx: Context<BuyPass>) -> Result<()> {
        // player → vault PDA, through the System program
        let cpi = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            Transfer {
                from: ctx.accounts.player.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        );
        transfer(cpi, PRICE)?;
        let pass = &mut ctx.accounts.pass;
        pass.owner = ctx.accounts.player.key();
        pass.bought_at = Clock::get()?.unix_timestamp;
        pass.bump = ctx.bumps.pass;
        Ok(())
    }
    // … withdraw (next block)
}
```

金库是一个没有私钥的 PDA，所以付款出去需要 `invoke_signed`，在 Anchor 里写作 `CpiContext::new_with_signer`：

```rust
// fragment: inside `pub mod harbor_pass`
pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
    let bump = [ctx.bumps.vault];
    let seeds: &[&[u8]] = &[b"vault".as_ref(), bump.as_ref()];
    let signer = &[seeds];
    let cpi = CpiContext::new_with_signer(
        ctx.accounts.system_program.to_account_info(),
        Transfer {
            from: ctx.accounts.vault.to_account_info(),
            to: ctx.accounts.admin.to_account_info(),
        },
        signer,
    );
    transfer(cpi, amount) // the vault signs with its seeds
}
```

安全检查写在账户声明里：

```rust
#[derive(Accounts)]
pub struct BuyPass<'info> {
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(
        init,
        payer = player,
        space = 8 + Pass::INIT_SPACE,
        seeds = [b"pass", player.key().as_ref()],
        bump
    )]
    pub pass: Account<'info, Pass>,
    #[account(mut, seeds = [b"vault"], bump)]
    pub vault: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut, address = ADMIN @ HarborError::NotAdmin)]
    pub admin: Signer<'info>,
    #[account(mut, seeds = [b"vault"], bump)]
    pub vault: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Pass {
    pub owner: Pubkey,  // 32 bytes
    pub bought_at: i64, // 8 bytes
    pub bump: u8,       // 1 byte
}

#[error_code]
pub enum HarborError {
    #[msg("only the Harbor admin may withdraw")]
    NotAdmin,
}
```

把这些声明当成一张检查清单来读。`Signer` 核验签名。`init` 通过 System 程序创建通行证账户，由玩家付押金；账户已存在时直接失败——所以每个钱包最多只能有一张通行证，不需要额外记账。`seeds` 和 `bump` 让 Anchor 重新派生 PDA，拒绝任何别的地址。`Account<'info, Pass>` 检查账户归这个程序所有，并且带着 `Pass` 的类型标签。通行证占 \(8 + 32 + 8 + 1 = 49\) 字节，押金是 \((128 + 49) \times 5{,}080 = 899{,}160\) lamport，由玩家支付，通行证若被关闭就退回。还有一条运行时规则容易踩坑：提款之后，金库里要么是零，要么至少留下空账户的最低额 650,240 lamport，因为账户不允许落入“欠租”状态。

> [!DEEP] Anchor 往每个账户里写了什么
> Anchor 在每个账户开头放一个 8 字节的*判别符*（discriminator）：默认是 \(\mathrm{SHA256}(\texttt{"account:Pass"})\) 的前 8 个字节，也就是 `28f78c71380e392c`。指令也有：\(\mathrm{SHA256}(\texttt{"global:buy\_pass"})\) 的前 8 个字节 = `3990dab6432aea7c`，放在每次 `buy_pass` 调用数据的最前面，作用相当于 Solidity 的 4 字节函数选择器（见 [[abi-calldata]]）。账户判别符防的是“类型冒充”（type cosplay）：拿另一个恰好长得像 `Pass` 的 49 字节账户来冒名顶替。

### ⑥ 代币：SPL Token、Token-2022 与关联代币账户

两个代币程序并存：最初的 **SPL Token** 程序（`TokenkegQ…VQ5DA`）和 **Token-2022**，又叫代币扩展（Token Extensions，`TokenzQd…uEb`）。关联代币账户来自 ATA 程序（`ATokenGP…8knL`），种子是 `[钱包, 代币程序 ID, 铸币账户]`。两种账户的布局是固定的：

| 账户 | 字段 | 字节 | 含义 |
|---|---|---|---|
| 铸币账户（82 B） | mint authority | 36 | 可选的铸币权限密钥（4 字节标志 + 32） |
| | supply | 8 | 现存的总单位数（u64） |
| | decimals | 1 | 显示用的小数位 |
| | is_initialized | 1 | 只设置一次 |
| | freeze authority | 36 | 可选的冻结权限密钥 |
| 代币账户（165 B） | mint · owner | 32 + 32 | 哪个代币、由哪个钱包控制 |
| | amount | 8 | 以最小单位计的余额（u64） |
| | delegate · state | 36 + 1 | 一个可选的委托人；已初始化或已冻结 |
| | is_native · delegated amount | 12 + 8 | 包装 SOL 标记；委托人的额度 |
| | close authority | 36 | 可选的关闭权限密钥 |

和 ERC-20（见 [[erc20]]）放在一起，差别非常鲜明：

| 问题 | Base 上的 ERC-20 | Solana 上的 SPL / Token-2022 |
|---|---|---|
| 代码在哪？ | 每个代币一个合约 | 所有代币共用一个程序 |
| 萨姆的余额在哪？ | 代币合约里映射的一项 | 萨姆自己的 165 字节代币账户 |
| 新持有人的成本 | 一个新存储插槽（Gas，不退） | 1,488,440 lamport 押金（可退） |
| 授权别人花钱 | 按花费方 `approve`，可以同时有很多个 | 每个代币账户一个委托人，带额度 |
| 最大金额 | `uint256` | `u64`：最多 \(2^{64} - 1\) 个最小单位 |

最后一行决定了 HBR 在 Solana 上的小数位数。最小单位的总数必须放得进 64 位：

$$
10^{8} \times 10^{d} \le 2^{64} - 1 \approx 1.8 \times 10^{19} \quad\Longrightarrow\quad d \le 11
$$

其中 \(10^{8}\) 是 HBR 以整枚计的最大供应量，\(d\) 是小数位数。用 18 位小数，HBR 需要 \(10^{26}\) 个最小单位——是 `u64` 所能容纳的五百多万倍（\(10^{26} / 1.8 \times 10^{19} \approx 5.4 \times 10^{6}\)）。所以 Solana 上的 HBR 要用比如 9 位小数（\(10^{17}\) 个最小单位），而 Base 与 Solana 之间的任何跨链桥都必须在 18 位和 9 位小数之间换算，并处理 \(10^{-9}\) HBR 以下的零头（见 [[bridges]]）。

**Token-2022 扩展**给铸币账户或代币账户加功能；大多数必须在创建铸币账户时就选定。铸币扩展包括转账手续费、转账钩子（每次转账时调用一个程序）、元数据指针和铸币账户内的元数据、不可转让代币、永久委托人、生息与缩放显示金额、默认冻结状态，以及暂停。其中好几项正是 [[token-features]] 里的危险信号：永久委托人可以动任何人的代币，转账手续费会搞乱池子和借贷市场的记账。**机密转账**（用零知识证明加密金额）在 2025 年 6 月因为 ZK ElGamal 证明程序里发现了一个漏洞而被关闭；截至 2026 年 9 月，它是否重新可用无法核实，所以别指望用它。

### ⑦ 现状（2026 年 9 月），以及 Solana 上的 HBR

> [!FACT] Solana 开发工具栈（截至 2026 年 9 月）
> - **Anchor** 已迁到 `solana-foundation/anchor`；v1.0.0 这个“第一个稳定大版本”于 2026 年 4 月 2 日发布，v1.2.0 于 2026 年 9 月 4 日发布。更底层的选择是 Pinocchio 和原生 Rust。
> - **p-token**（SIMD-0266）是 SPL Token 的向后兼容重写版，被列为 2026 年 5 月已上线：一次转账只花 76 个计算单元，而不是 4,645 个。
> - **Token-2022** v11.1.0 于 2026 年 9 月 23 日发布。**v1 交易**（4,096 字节，最多 64 个内联账户）自 2026 年 9 月 15 日起启用。
> - **租金**：SIMD-0437 的第 2 步已生效（每字节 5,080 lamport）；第 3–5 步计划随 Agave 4.4 推出，最早 2026 年 11 月。
> - **供应链风险**：2024 年 12 月，`@solana/web3.js` 的两个恶意版本 1.95.6 和 1.95.7 从安装了它们的项目里偷走了私钥。依赖的版本要锁死。

合起来，Solana 上的 HBR 大概是这个样子。一个 Token-2022 铸币账户，带元数据指针和铸币账户内的元数据（名称“Harbor”、符号 HBR、一个 URI），9 位小数，不设转账手续费、转账钩子和永久委托人——没有任何会吓到交易所、池子或谨慎持有人的东西。不设冻结权限，持有人不必相信 Harbor 不会冻结他们。铸币权限交给跨链桥的铸币程序并置于多签之下，或者在供应量定下来之后直接撤销，就像 Base 合约里的各种角色都放在多签后面一样。玩家账户用 ATA，空投那 7.44 SOL 的押金列进预算。通行证、船只这些游戏逻辑放在一个 Anchor 程序里，它的升级权限和 Base 上的合约一样，放在同一套多签和时间锁后面。值不值得为此多维护一套代码，是 [[choosing-a-chain]] 要回答的问题。

## @analogy
想象一座巨大的公共储物柜大厅。每个柜子上都钉着一块小铜牌，写着四件事：里面放了多少枚押金硬币（`lamports`）、抽屉里装着什么（`data`）、哪台机器有权打开这个抽屉（`owner`），以及这个柜子本身是不是一台机器（`executable`）。机器自己什么都不存；要让它干活，你得把它需要的柜子推到它跟前，而任何铜牌上写着别的机器名字的抽屉，它都拒绝打开。

一种代币就是一台机器——代币机——所有人共用。HBR 是一个“铸币”柜子，写着一共有多少 HBR；每位玩家的 HBR 放在各自的柜子里，铜牌上写着“代币机”，抽屉里写着“属于萨姆”。租一个柜子要交押金，把柜子还回去时押金退还。还有一些柜子根本没有锁孔：它们的编号是特意挑的，保证没有任何钥匙能插进去；只有给它们编号的那台机器递上正确的手续（种子），它们才会打开。这就是 PDA。

类比失效的地方：真实的大厅里，小偷可以撬柜子、伪造手续；这里的规则由每一个验证者核查，“没有锁孔”是一个数学事实，而不是一个日后能被推翻的设计决定。薄弱环节转移到了机器本身：一台打开抽屉前忘了看铜牌的机器，正是第 ④ 部分警告的那种漏洞。

## @misconceptions
- **“在 Solana 上发币，就是部署一个代币合约。”** —— 所有 SPL 代币都用同一个共享程序；你创建的是一个铸币账户（82 字节加扩展），而不是新代码。
- **“租金是一笔慢慢扣光账户的持续费用。”** —— 收租已经关闭；每个账户都必须存一笔押金，关闭时退回。而且它在 2026 年 9 月下调了：一个代币账户现在需要 1,488,440 lamport，而不是 0.00203928 SOL。
- **“PDA 是一个由程序保管私钥的地址。”** —— 私钥根本不存在：PDA 是特意选在 ed25519 曲线外的。程序通过 `invoke_signed` 递上种子和 bump 来代表它行事。
- **“HBR 可以直接发到任何 Solana 钱包地址。”** —— 代币放在代币账户里，而不在钱包账户里。收款人的关联代币账户必须存在；通常由发送方创建并支付押金。
- **“HBR 在 Solana 上可以保留 18 位小数。”** —— 代币金额是 `u64`；1 亿枚代币最多只能有 11 位小数，所以跨链桥必须在 18 位和更少的位数之间换算。
- **“用了 Anchor，程序就安全了。”** —— 它把常见检查变成了声明，但程序仍然要声明正确的所有者、签名者、种子和 CPI 目标；升级权限依然是管理员钥匙。

## @takeaways
- Solana 账户有五个字段；只有所有者程序能改它的数据或取走它的 lamport，而程序是无状态的代码，操作的是显式传入的账户。
- 存储是一笔可退的押金：\(m = (128 + d) \times \rho\)，自 2026 年 9 月 11 日起 \(\rho = 5{,}080\) lamport 每字节——165 字节的代币账户需要 1,488,440 lamport。
- 一条指令 = 程序 ID + 带签名者与可写标记的账户元数据 + 数据；萨姆转 100 HBR 的 `TransferChecked` 只有 10 字节数据，整笔交易 279 字节。
- PDA 是种子、bump、程序 ID 和一个标记的 SHA-256，并且落在 ed25519 曲线之外；每试一次像抛一次硬币，平均约 2 次，只有程序能用 `invoke_signed` 替它签名。
- SPL 代币 = 一个铸币账户 + 每个持有人一个代币账户，地址由关联代币账户规则派生；金额是 `u64`，所以 Solana 上的 HBR 最多 11 位小数，需要跨链桥做换算。
- 因为账户由调用方挑选，程序必须检查所有者、签名者、类型、种子和 CPI 目标；Anchor 把其中大部分变成声明，而升级权限仍是管理员钥匙。

## @quiz
1. 雷米在 Solana 上给萨姆空投 2,500 HBR，萨姆此前从未持有过 HBR。必须先发生什么？
   - [ ] 萨姆要签一笔交易，授权雷米为花费方
   - [ ] 什么都不用——代币可以发到任何钱包地址
   - [x] 必须先创建萨姆的 HBR 关联代币账户，并由某人支付它的可退押金
   - [ ] 雷米要为 HBR 部署一份代币程序的副本
   > 余额放在代币账户里。通常由发送方创建收款人的 ATA（它的地址可以由萨姆的钱包、代币程序和铸币账户算出来），并支付 1,488,440 lamport 的押金。
2. 为什么 PDA 必须在 ed25519 曲线之外？
   - [x] 这样就不可能存在它的私钥，只有派生它的程序能替它签名
   - [ ] 这样它比普通地址更短
   - [ ] 这样它的租金更低
   - [ ] 这样验证者能更快找到它
   > 曲线外的 32 字节串不是任何人的公钥，所以私钥根本不存在。程序在 `invoke_signed` 里递上种子和 bump，就能替它签名。
3. 一个程序用种子 `[玩家名, 船名]` 派生玩家的金库，两者都是随意填写的字符串。会出什么问题？
   - [ ] 名字超过 8 个字符时派生会失败
   - [ ] 什么问题都没有：种子会被哈希，不可能碰撞
   - [ ] 金库会落在曲线上，从而有了私钥
   - [x] 不同玩家可能撞上同一个金库，因为种子拼接时不带长度：“ab” + “c” 等于 “a” + “bc”
   > 哈希只看见拼接后的字节。请用定长种子（公钥、定长整数）或分隔符，并且始终核验规范 bump。
4. 2026 年 9 月 27 日，一个 165 字节的代币账户里存着 1,488,440 lamport。账户关闭时这笔钱会怎样？
   - [ ] 作为最后一笔存储费被燃烧
   - [x] 退回——最低余额是押金，不是费用
   - [ ] 归处理这次关闭的验证者
   - [ ] 锁住，直到下一步降费
   > 收租已经关闭；免租最低额是一笔可退的押金。关闭账户时，lamport 会转到关闭权限指定的地址。
5. HBR 在 Base 上有 18 位小数，最大供应 100,000,000 枚。为什么 Solana 上的 HBR 铸币账户不能也用 18 位小数？
   - [ ] Token-2022 禁止任何代币超过 9 位小数
   - [ ] Solana 上的最小单位是用 lamport 计的
   - [x] 金额是 u64：\(10^{26}\) 个最小单位超过了 \(2^{64} - 1 \approx 1.8 \times 10^{19}\)，最多只放得下 11 位小数
   - [ ] 跨链桥运不了 18 位小数的代币
   > \(10^{8} \times 10^{d} \le 1.8 \times 10^{19}\) 得出 \(d \le 11\)。于是跨链桥必须在 18 位和 Solana 上的小数位之间换算。
6. 在 Anchor 里，把账户声明成 `Account<'info, Pass>`，会检查哪些原始 `AccountInfo` 不检查的东西？
   - [ ] 这个账户签了这笔交易
   - [x] 这个账户归本程序所有，并且以 `Pass` 的 8 字节判别符开头
   - [ ] 这个账户里至少有 0.1 SOL
   - [ ] 这个账户的地址在 ed25519 曲线上
   > 所有者和判别符检查，防止攻击者塞进另一个布局兼容的账户（类型冒充）。签名由 `Signer` 检查，PDA 由 `seeds` 和 `bump` 检查。

## @further
- [Solana 文档：账户](https://solana.com/docs/core/accounts) —— 五个字段、所有权规则和大小上限。
- [Solana 文档：程序派生地址](https://solana.com/docs/core/pda) —— 种子、bump、规范 bump 和计算成本。
- [Solana 文档：代币扩展](https://solana.com/docs/tokens/extensions) —— Token-2022 的每一种扩展，以及必须在什么时候启用。
- [SIMD-0437：分步降低租金](https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0437-incremental-rent-reduction.md) —— 从每字节 6,960 降到 696 lamport 的五步计划。
- [Anchor 发布记录](https://github.com/solana-foundation/anchor/releases) —— v1.0（2026 年 4 月）及之后的版本和迁移说明。
- [Token-2022 源码](https://github.com/solana-program/token-2022) —— 程序本身、各项扩展和发布版本。

## @next
在 Solana 上，程序得亲手检查每个账户是不是归自己、签名的是不是对的人、同一份资产有没有被算两次；漏掉一项就是漏洞。如果语言本身就拒绝复制或弄丢资产呢？[[move-chains]] 会看 Sui 和 Aptos：在那里，代币是编译器不许你复制、也不许你丢掉的“资源”。
