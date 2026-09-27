---
id: launch-mechanisms
prereqs: airdrops, supply-emissions, deploy-token
demo: launch-mechanisms
---

# 发行机制：公开发售、联合曲线与 meme 发射台

## @hook
一个代币的第一个价格是怎么来的？2017 年，谁往合约里打 ETH 就卖给谁——EOS 这样募到了大约 40 亿美元。后来，一个池子的权重慢慢移动，把价格往下推，直到有人接盘。2024 年以来，Solana 上的一条曲线从第一笔交易开始给数以百万计的新 meme 币定价，大约 85 SOL 之后，一枚币就“毕业”了。Harbor 得从中选一种——或者一种也不选。

## @bridge
[[supply-emissions]] 定下了 HBR 的时间表，[[airdrops]] 把 10% 交给了 5,000 名玩家；[[deploy-token]] 把合约部署到了 Base。第 11 阶段的最后一块是第一笔交易：谁定开盘价？谁先拿到代币？谁会受伤？这一课落在第 ④ 个观念：激励——每一种发行机制都是一种拍卖设计，机器人、内部人和后来者读规则读得和设计者一样仔细；它也碰到第 ③ 个观念：所有权——发行方式决定了第一天的流通量握在谁手里。

## @intuition
一个新代币在有人交易之前没有价格。每一种发行机制回答的都是同样五个问题：

1. **谁能买？** 任何人、一张白名单、某个交易所里完成身份验证的客户，或者只有已经持有某样东西的人。
2. **什么价格？** 事先定死、由出价发现，或者由一个随买入上涨的公式决定。
3. **什么顺序？** 先到先得（这奖励机器人）、同时成交（密封出价），或者连续进行。
4. **每人多少？** 单人上限、抽签，或者不设限。
5. **钱去哪儿？** 给团队、进流动性池，或者哪儿也不去（代币是送的）。

代币发行的历史，就是上一套答案被钻了空子之后换一套答案的历史。The DAO 在 2016 年的众筹从 11,000 多名投资人那里募集了超过 1.5 亿美元的 ETH；一年后，SEC 的《DAO 报告》认定 DAO 代币是证券。2017 年的 **ICO**（首次代币发行）热潮照样来了：EOS 的发售从 2017 年 6 月持续到 2018 年 6 月，募集约 40 亿美元（常被引用为 41 亿）；中国在 2017 年 9 月 4 日禁止了境内 ICO。随后交易所做起了 **IEO**（交易所审核项目、卖币、再上架），DEX 发射台做起了 **IDO**，DeFi 团队用上了**流动性引导池**和拍卖。2024 年，Solana 上一个叫 pump.fun 的网站用**联合曲线**——一个根据已卖出数量决定价格的公式——让发行 meme 币变得免费又即时。

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="一条从上线到毕业的 pump 式联合曲线">
<line x1="70" y1="230" x2="630" y2="230" class="fx-axis"/><line x1="70" y1="230" x2="70" y2="24" class="fx-axis"/>
<line x1="70" y1="182.4" x2="610" y2="182.4" class="fx-grid"/><line x1="70" y1="134.8" x2="610" y2="134.8" class="fx-grid"/><line x1="70" y1="87.1" x2="610" y2="87.1" class="fx-grid"/><line x1="70" y1="39.5" x2="610" y2="39.5" class="fx-grid"/>
<text x="62" y="234" text-anchor="end" class="fx-t-sm">0</text><text x="62" y="186" text-anchor="end" class="fx-t-sm">1</text><text x="62" y="139" text-anchor="end" class="fx-t-sm">2</text><text x="62" y="91" text-anchor="end" class="fx-t-sm">3</text><text x="62" y="44" text-anchor="end" class="fx-t-sm">4</text>
<text x="20" y="130" text-anchor="middle" class="fx-t-sm" transform="rotate(-90 20 130)">价格（10⁻⁷ SOL/枚）</text>
<polygon points="70,230 70,216.7 97,215.6 124,214.5 151,213.2 178,211.7 205,210 232,208 259,205.8 286,203.2 313,200.1 340,196.5 367,192.2 394,187 421,180.7 448,172.8 475,163 502,150.3 529,133.7 556,111.2 583,79.9 596.5,59.4 610,34.3 610,230" class="fx-area-hl"/>
<polyline points="70,216.7 97,215.6 124,214.5 151,213.2 178,211.7 205,210 232,208 259,205.8 286,203.2 313,200.1 340,196.5 367,192.2 394,187 421,180.7 448,172.8 475,163 502,150.3 529,133.7 556,111.2 583,79.9 596.5,59.4 610,34.3" class="fx-line-hl"/>
<circle cx="205" cy="210" r="4" class="fx-fill-orange"/><circle cx="340" cy="196.5" r="4" class="fx-fill-orange"/><circle cx="475" cy="163" r="4" class="fx-fill-orange"/><circle cx="610" cy="34.3" r="5" class="fx-fill-green"/>
<text x="205" y="200" text-anchor="middle" class="fx-t-sm">25%：投入 6.8 SOL</text>
<text x="340" y="186" text-anchor="middle" class="fx-t-sm">50%：17.6 SOL</text>
<text x="470" y="152" text-anchor="end" class="fx-t-sm">75%：37.3 SOL</text>
<text x="600" y="30" text-anchor="end" class="fx-t-ok">毕业：募集 85.0 SOL</text>
<text x="76" y="227" class="fx-t-sm">起点：2.8 × 10⁻⁸</text>
<text x="400" y="222" text-anchor="middle" class="fx-t-hl">阴影面积 = 投入的 SOL</text>
<text x="70" y="248" text-anchor="middle" class="fx-t-sm">0</text><text x="206" y="248" text-anchor="middle" class="fx-t-sm">2 亿</text><text x="342" y="248" text-anchor="middle" class="fx-t-sm">4 亿</text><text x="479" y="248" text-anchor="middle" class="fx-t-sm">6 亿</text><text x="610" y="248" text-anchor="middle" class="fx-t-sm">7.931 亿</text>
<text x="350" y="270" text-anchor="middle" class="fx-t-sm">曲线上已卖出的代币</text>
</svg>
<figcaption>图 1 · 一条 pump.fun 式曲线（虚拟储备 30 SOL 与 1,073,000,000 枚代币）。价格从约 \(2.8 \times 10^{-8}\) SOL 起步，越涨越快；曲线下的面积就是买家付出的 SOL。前四分之一的代币花了 6.8 SOL，最后四分之一约 48 SOL。曲线上的 7.931 亿枚卖完时，已募集约 85 SOL，这枚币毕业，转进一个 AMM 池。</figcaption>
</figure>

> [!THINK] 在这条曲线上，一个买家在第一笔交易时花了 1 SOL。之后一条巨鲸买了 40 SOL，第二个买家再花 1 SOL。第一个买家拿到的代币是第二个的多少倍？
> 先猜，再点开答案。
> ---
> 约 5.5 倍：开盘时 3,461 万枚，巨鲸之后只有 630 万枚。如果第一个买家随后全部卖掉，1 SOL 能换回约 5.04 SOL——多出来的每一个 SOL 都来自后到的买家。联合曲线不创造价值，它只按到达的先后定价。

> [!REMI] Harbor 的第一个价格
> 雷米排除了公开发售：在大多数玩家还没拿到 HBR 之前就把它卖钱，恰好会招来 Harbor 一路避开的证券问题，也会让投机者排在玩家前面。取而代之的是：10% 的空投发到玩家手里，5% 的流动性分配——5,000,000 HBR——与 100,000 USDC 一起放进一个恒定乘积池。这个池子*就是*这次发行：它的储备把第一个价格定在 \(100{,}000 / 5{,}000{,}000 = \$0.02\)，FDV 为 200 万美元。

课后的模拟器让你在发射台曲线上扮演每一个角色：抢先买入、等人群和巨鲸进场、再卖给他们，看这枚币怎样毕业。

这一课拆成五块：

- ① 代币发售：ICO、IEO、IDO 与法律上的教训
- ② 拍卖：荷兰式、批量与流动性引导池
- ③ 联合曲线：价格函数与成本积分
- ④ meme 发射台：pump.fun 的虚拟储备，以及后来发生的事
- ⑤ Harbor 的选择与现状（2026）

## @mechanics

### ① 代币发售

在固定价格发售里，一份合约（或一个交易所）按事先定好的价格、在上限之内出售代币。如果这个价格低于开盘后市场愿意付的价格，差价就归最先抢到的人：

$$
\text{留在桌上的钱} = (P_{\text{market}} - P_{\text{sale}}) \times Q
$$

其中 \(P_{\text{market}}\) 是开盘后的交易价格，\(P_{\text{sale}}\) 是发售价，\(Q\) 是卖出的数量。以 0.01 美元卖出 5,000,000 HBR，而市场的出清价是 0.02 美元，就等于把 \((0.02 - 0.01) \times 5{,}000{,}000 = \$50{,}000\) 送给最快的买家——所以 2017 年的发售变成了机器人和 Gas 出价的赛跑，后来的发售才加上了上限、白名单、抽签和身份验证。

- **ICO**：任何人把 ETH 打进发售合约，按固定比例收到代币。成本低、面向全世界，而且——监管者一次又一次地认定——当这笔钱是用来资助一个承诺要去开发的团队时，它通常就是一次证券发行。
- **IEO**（交易所首次发行）：交易所挑项目、验证买家身份、主持发售并上架代币。信任从团队转移到了交易所。
- **IDO**（去中心化交易所首次发行）：去中心化交易所上的发射台出售代币，常对发射台自家代币的持有者抽签或分档，然后注入一个池子。

法律上的记录很长。SEC 在 2019 年 9 月 30 日就 EOS 发售与 Block.one 和解，处以 **2,400 万美元**民事罚款。Telegram 在 2020 年 6 月 26 日同意向 171 名 Gram 买家退还 **12.24 亿美元**，并支付 **1,850 万美元**罚款。2022 年 11 月，法院认定 LBRY 以证券的形式发行了它的代币。每一个案子都落在同样的事实上：募集了钱、团队承诺去开发、买家期待从这份工作中获利（[[securities-law]]）。

### ② 拍卖：荷兰式、批量与 LBP

拍卖让出价而不是团队来决定价格。在**荷兰式拍卖**里，价格从高处开始，按时间表下降；出价者在价格降到自己愿付的最高价时承诺购买；承诺的需求盖住全部供应时拍卖结束。价格从 \(p_0\) 在时间 \(T\) 内线性降到 \(p_{\min}\)，并按统一价出清：

$$
p(t) = p_0 - (p_0 - p_{\min})\,\frac{t}{T}, \qquad p^{*} = \max\{\,p : D(p) \ge Q\,\}
$$

其中 \(D(p)\) 是出价不低于 \(p\) 的总数量，\(Q\) 是供应量。每个中标者都付 \(p^{*}\)，哪怕自己出价更高——所以谁抢先都没好处，机器人也就失去了优势。

::demo[launch-mechanisms-dutch]

在演示里那场示意性的 5,000,000 HBR 拍卖中，时钟价格在一小时内从 0.06 美元降到 0.005 美元；在第 41.5 分钟、\(p^{*} = \$0.022\) 时需求盖住了供应，募集 \(5{,}000{,}000 \times 0.022 = \$110{,}000\)。如果让每个中标者按自己的出价付款，账面上能募到 161,300 美元——但出价者知道这一点，就会压低出价，所以通常选统一价。**批量拍卖**在一个时间窗口里收集密封出价，然后一次性按同一个价格出清；逻辑相同，只是没有时钟。

**流动性引导池（LBP）**是用 AMM 搭出来的降价拍卖。它使用一个权重随时间移动的加权池（Balancer 的设计），现货价格为

$$
P = \frac{B_q / w_q}{B_b / w_b}
$$

其中 \(B_b\) 和 \(B_q\) 是池中新代币和报价资产（USDC）的余额，\(w_b\)、\(w_q\) 是它们的权重（\(w_b + w_q = 1\)）。权重相等时，这就是恒定乘积池里熟悉的 \(y/x\)（[[amm]]）。

> [!EXAMPLE] 一场 Harbor 没有采用的 HBR LBP
> 放入 5,000,000 HBR 和 50,000 USDC，权重 80/20，三天内移到 50/50。没有交易时，价格一路滑落：
> | 权重（HBR/USDC） | 现货价格 |
> |---|---|
> | 80/20 | \(\dfrac{50{,}000/0.2}{5{,}000{,}000/0.8} = \$0.040\) |
> | 70/30 | \(\$0.0233\) |
> | 60/40 | \(\$0.015\) |
> | 50/50 | \(\$0.010\) |
>
> 买家会等价格落到自己认为公道的位置；第一分钟就冲进去的机器人只会多付钱。团队只要拿出 50,000 USDC 就能开局，远少于按 0.04 美元开一个 50/50 池子所需的资金。

LBP 终究还是在为团队募钱，所以和任何发售一样面对法律问题；资金雄厚的买家也仍然可以在窗口期内推动价格。

### ③ 联合曲线

**联合曲线**是一份永远报价的合约，价格由一个关于已售供应量 \(s\) 的公式决定：它向买家铸造（或释放）代币，把他们付的钱留作储备。从 \(s_0\) 买到 \(s_1\) 的成本，就是价格曲线下的面积：

$$
C(s_0, s_1) = \int_{s_0}^{s_1} p(s)\,\mathrm{d}s
$$

对**线性**曲线 \(p(s) = p_0 + m\,s\) 和**指数**曲线 \(p(s) = a\,e^{b s}\)：

$$
\begin{aligned}
C_{\text{lin}} &= p_0 (s_1 - s_0) + \tfrac{m}{2}\,(s_1^2 - s_0^2) \\
C_{\text{exp}} &= \tfrac{a}{b}\,\big(e^{b s_1} - e^{b s_0}\big)
\end{aligned}
$$

其中 \(p_0\) 是起始价格，\(m\) 是斜率，\(a, b\) 是指数曲线的尺度和增长率。取 \(p_0 = \$0.01\)、\(m = 10^{-8}\) 美元/枚，前一百万枚花 \(\$15{,}000\)（均价 \(\$0.015\)），第二个一百万枚花 \(\$25{,}000\)（均价 \(\$0.025\)）。取 \(a = 0.01\)、\(b = 10^{-6}\) 的指数曲线，第一个一百万枚收 \(\$17{,}183\)，第二个一百万枚收 \(\$46{,}708\)。

因为储备留着每一笔付款，曲线随时可以按同一个公式回购代币——一个永远不缺流动性的代币。但这份流动性是后来的买家买单的：最后卖的人卖在最低点，而任何看到大单要来的人都可以抢在它前面买入。曲线给的是到达顺序的价格；它自己不添加任何价值。

### ④ meme 发射台

pump.fun 在 2024 年 1 月 19 日于 Solana 上线，把联合曲线变成了 meme 币工厂：任何人一键就能创建代币，总量固定为 1,000,000,000 枚，分给曲线和日后的池子。它的曲线是建在**虚拟储备**上的恒定乘积——这些储备只存在于公式里——起点是 30 SOL 和 1,073,000,000 枚代币：

$$
(v_S + \Delta S)(v_T - \Delta T) = k = 30 \times 1{,}073{,}000{,}000, \qquad p = \frac{v_S}{v_T}
$$

其中 \(v_S\) 和 \(v_T\) 是虚拟的 SOL 与代币储备，\(\Delta S\) 是买家付的 SOL，\(\Delta T\) 是他们收到的代币。曲线上只卖 793,100,000 枚；其余 206,900,000 枚留给这枚币日后迁入的池子。

> [!EXAMPLE] 早期买家、巨鲸、毕业
> - 起点：\(p = 30 / 1{,}073{,}000{,}000 = 2.796 \times 10^{-8}\) SOL，市值 27.96 SOL。
> - 第一个买家付 1 SOL：\(\Delta T = 1{,}073{,}000{,}000 - k/31 = 34{,}612{,}903\) 枚。
> - 巨鲸付 40 SOL：得到 5.850 亿枚，均价 \(6.84 \times 10^{-8}\) SOL。此后 1 SOL 只能买到 630 万枚。
> - 第一个买家卖出：拿回 5.04 SOL，涨了 5 倍，钱来自巨鲸多付的部分。
> - 毕业：曲线上的 7.931 亿枚卖完时，\(v_T = 279{,}900{,}000\)，\(v_S = k / v_T = 115.005\)，所以已募集 85.005 个真实的 SOL；最终价格 \(4.109 \times 10^{-7}\) SOL，市值约 410.9 SOL（按示意价 1 SOL = 125 美元约 51,000 美元）。

毕业时任何人都可以调用 `migrate`，把流动性转进 **PumpSwap** AMM，并销毁 LP 代币，于是这个池子无法被撤走（PumpSwap 在 2025 年 3 月上线之前，毕业的币迁往 Raydium）。官方程序收取 100 个基点的手续费。写成代码，一次买入只有四行（Rust，简化版；单位是 lamport 和 6 位小数的代币单位）：

```rust
// simplified: a pump-style buy on virtual reserves (u128 math)
fn tokens_out(v_sol: u128, v_tok: u128, sol_in: u128) -> u128 {
    let k = v_sol * v_tok;                    // constant product
    let new_v_sol = v_sol + sol_in;
    let new_v_tok = (k + new_v_sol - 1) / new_v_sol; // round up
    v_tok - new_v_tok                         // tokens to the buyer
}
```

发射台让创建代币几乎免费——到 2024 年 7 月 pump.fun 上已有 100 多万个代币，到 2025 年 1 月超过 600 万个——而结果大多昙花一现。按公开来源的报道，2025 年的两件事展示了两个极端：

- **TRUMP**（2025 年 1 月 17 日在 Solana 上线）：总量 10 亿，上线时释放 2 亿，80% 在两家关联公司手里，分三年解锁。在很薄的流通量上，它在大约一天之内市值突破 270 亿美元。到 2026 年年中，它比峰值低了约 97%；《纽约时报》（2026 年 7 月）报道，约 99 万名买家合计亏损约 38.1 亿美元，关联实体则赚了约 6.36 亿美元。
- **LIBRA**（2025 年 2 月 14 日）：创建几分钟后就被阿根廷总统推广，大约 40 分钟涨到 5.20 美元（市值约 46 亿美元），几小时内跌去约 85%；投资人损失估计约 2.51 亿美元，阿根廷国会随后展开调查。

> [!WARN] 发射台保护不了你的地方
> 曲线本身没法被“跑路”——储备在迁移前一直留在程序里，池子的 LP 代币也会被销毁。但创建者和内部人可以用许多钱包在第一个区块买入，握住大块流通量，再卖给后来的买家；推广可以是串通好的；一枚没有任何权利的币，价格背后只有注意力。SEC 在 2025 年 2 月的工作人员声明里说 meme 币一般不是证券——这也意味着信息披露这类证券法保护并不适用。反欺诈法仍然适用：2025 年 1 月在纽约提起的一宗集体诉讼指称 pump.fun 是一个未注册的证券交易所（这是指控，不是判决）；英国 FCA 的警告则让 pump.fun 在 2024 年 12 月屏蔽了英国用户。

### ⑤ Harbor 的选择与现状（2026）

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="五种发行机制在五项标准上的比较">
<text x="231" y="30" text-anchor="middle" class="fx-t-sm">价格发现</text><text x="325" y="30" text-anchor="middle" class="fx-t-sm">抗机器人</text><text x="419" y="30" text-anchor="middle" class="fx-t-sm">对小买家</text><text x="513" y="30" text-anchor="middle" class="fx-t-sm">能否募资</text><text x="607" y="30" text-anchor="middle" class="fx-t-sm">法律风险</text>
<text x="10" y="62" class="fx-t-b">固定价格发售</text>
<rect x="188" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="231" y="63" text-anchor="middle" class="fx-t">低</text><rect x="282" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="325" y="63" text-anchor="middle" class="fx-t">低</text><rect x="376" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="419" y="63" text-anchor="middle" class="fx-t">低</text><rect x="470" y="44" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="63" text-anchor="middle" class="fx-t">能</text><rect x="564" y="44" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="63" text-anchor="middle" class="fx-t">高</text>
<text x="10" y="102" class="fx-t-b">荷兰式 / 批量拍卖</text>
<rect x="188" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="231" y="103" text-anchor="middle" class="fx-t">高</text><rect x="282" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="325" y="103" text-anchor="middle" class="fx-t">高</text><rect x="376" y="84" width="86" height="28" rx="6" class="fx-gold"/><text x="419" y="103" text-anchor="middle" class="fx-t">中</text><rect x="470" y="84" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="103" text-anchor="middle" class="fx-t">能</text><rect x="564" y="84" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="103" text-anchor="middle" class="fx-t">高</text>
<text x="10" y="142" class="fx-t-b">LBP</text>
<rect x="188" y="124" width="86" height="28" rx="6" class="fx-ok"/><text x="231" y="143" text-anchor="middle" class="fx-t">高</text><rect x="282" y="124" width="86" height="28" rx="6" class="fx-gold"/><text x="325" y="143" text-anchor="middle" class="fx-t">中</text><rect x="376" y="124" width="86" height="28" rx="6" class="fx-gold"/><text x="419" y="143" text-anchor="middle" class="fx-t">中</text><rect x="470" y="124" width="86" height="28" rx="6" class="fx-ok"/><text x="513" y="143" text-anchor="middle" class="fx-t">能</text><rect x="564" y="124" width="86" height="28" rx="6" class="fx-bad"/><text x="607" y="143" text-anchor="middle" class="fx-t">高</text>
<text x="10" y="182" class="fx-t-b">联合曲线发射台</text>
<rect x="188" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="231" y="183" text-anchor="middle" class="fx-t">中</text><rect x="282" y="164" width="86" height="28" rx="6" class="fx-bad"/><text x="325" y="183" text-anchor="middle" class="fx-t">低</text><rect x="376" y="164" width="86" height="28" rx="6" class="fx-bad"/><text x="419" y="183" text-anchor="middle" class="fx-t">低</text><rect x="470" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="513" y="183" text-anchor="middle" class="fx-t">少</text><rect x="564" y="164" width="86" height="28" rx="6" class="fx-gold"/><text x="607" y="183" text-anchor="middle" class="fx-t">欺诈风险</text>
<text x="10" y="222" class="fx-t-b">空投 + 池子（Harbor）</text>
<rect x="188" y="204" width="86" height="28" rx="6" class="fx-gold"/><text x="231" y="223" text-anchor="middle" class="fx-t">中</text><rect x="282" y="204" width="86" height="28" rx="6" class="fx-gold"/><text x="325" y="223" text-anchor="middle" class="fx-t">中</text><rect x="376" y="204" width="86" height="28" rx="6" class="fx-ok"/><text x="419" y="223" text-anchor="middle" class="fx-t">高</text><rect x="470" y="204" width="86" height="28" rx="6" class="fx-bad"/><text x="513" y="223" text-anchor="middle" class="fx-t">不能</text><rect x="564" y="204" width="86" height="28" rx="6" class="fx-ok"/><text x="607" y="223" text-anchor="middle" class="fx-t">较低</text>
</svg>
<figcaption>图 2 · 课程对五种发行设计的评估（绿色 = 在这一项上好，红色 = 差）。没有一种设计在每一列都赢：拍卖最善于发现价格，但本质是卖钱；空投加池子一分钱不募，却把代币放进用户手里；发射台对所有人开放，却奖励最快的那个人。</figcaption>
</figure>

Harbor 的上线步骤：玩家领取空投（[[airdrops]]）；雷米在 Base 上用 5,000,000 HBR（`0x81e2…DB18`）和 100,000 USDC（`0x8335…2913`）、按 0.30% 手续费开一个恒定乘积池，计划把 LP 代币交给 DAO，使流动性归协议所有（[[value-accrual]]）；团队和支持者的代币留在归属合约里（[[supply-emissions]]）；谁也不会带着承诺被卖 HBR。之后由池子来发现价格。萨姆用 1,000 USDC 买入时，得到 49,357.90 HBR，均价约 0.02026 美元——价格冲击 0.99%；一笔 10,000 USDC 的买入价格冲击为 9.07%，会把现货价格抬高约 21%，还会成为夹子机器人的目标（[[amm]]、[[mev]]）。开盘池子偏浅，就是不卖币换钱的代价。

> [!FACT] 现状，截至 2026 年 9 月
> - 代币发售以“精选”的形式回来了：据报道，Coinbase 在 2025 年底推出了代币发售平台；据报道，MetaDAO 以未来治理（futarchy）方式进行的募资，到 2025 年 12 月底共完成 8 次、合计约 2,560 万美元。
> - pump.fun 在 2025 年 7 月出售了自家的 PUMP 代币——据报道公开发售部分约 12 分钟募得约 6 亿美元——毕业的币如今迁往 PumpSwap。
> - SEC 在 2026 年 8 月 18 日*提议*“Regulation Crypto Assets”：四年内最多募集 500 万美元、或每十二个月最多 7,500 万美元的豁免，外加一个安全港。它只是提案。在欧盟，公开发售需要一份 MiCA 加密资产白皮书。
> - meme 币合计约 367 亿美元（CoinGecko，2026 年 9 月 27 日）。

## @analogy
想象给一场从没办过的演唱会卖票。**固定价格发售**是中午在网上挂出 5,000 张 10 美元的票；黄牛的机器人几秒钟抢走大半，再以 20 美元转卖——那 5 万美元的差价归了最快的人。**荷兰式拍卖**是票价从 60 美元开始，每分钟往下降；歌迷在价格降到自己愿意付的数时点下去，票全部有主时，所有人都按最后那个价付款——谁也不必抢第一。**LBP** 是同样的降价过程，只是交给一台还能回收门票的自动售票机来办。**联合曲线**是一个每张票都比上一张贵一点点的售票亭：最早的歌迷几分钱就拿到座位，还能加价转给后来的人。**meme 发射台**是一整条街的这种售票亭，每个都在卖五分钟前才编出来的演唱会的票。而 Harbor 的做法，是把前几排免费送给已经跟乐队排练了四个赛季的人，再让一个售票处给其余所有人定价。

比喻在哪里失效：演唱会最终会举行，门票能让你进场；很多代币根本不承诺任何“演出”。演唱会门票受场馆大小限制，发射台却可以每秒印出一场新的“演唱会”。而且售票亭通常不会同时是你转卖门票的唯一去处——在联合曲线上，它恰恰就是。

## @misconceptions
- **“公平发行就是每个人付同样的价格。”** — 在联合曲线上，价格取决于到达的先后；第一个区块通常被机器人或内部人拿走。统一价拍卖最接近“人人同价”。
- **“联合曲线永远会回购，所以不会亏。”** — 它按曲线上当前的、更低的位置回购；早卖的人由后来的买家买单，最后的持有人承担损失。
- **“毕业的 pump.fun 币在 Raydium 上交易。”** — 自 2025 年 3 月 PumpSwap 上线以来，它们迁往 PumpSwap，LP 代币被销毁。
- **“ICO 是违法的。”** — 卖币换钱本身并没有被禁止，但大多数 ICO 被认定为未注册的证券发行；2026 年 SEC 提议了豁免（尚非法律），欧盟则要求发布白皮书。
- **“上线时 FDV 越高，发行越成功。”** — FDV 是拿薄流通量的价格去乘全部供应；TRUMP 在 20% 的流通量上突破 270 亿美元市值，后来跌去约 97%。

## @takeaways
- 每一种发行都回答五个问题：谁能买、什么价格、什么顺序、每人多少、钱去哪儿。
- 固定价格发售把 \((P_{\text{market}} - P_{\text{sale}}) \times Q\) 留给最快的买家；统一价的荷兰式和批量拍卖消除了赛跑。
- LBP 是用加权池搭出来的降价拍卖：\(P = (B_q/w_q)/(B_b/w_b)\)。
- 联合曲线的成本是 \(p(s)\) 下的面积；pump.fun 的虚拟储备曲线在 7.931 亿枚代币上募集约 85 SOL，然后迁往 PumpSwap。
- Harbor 用空投加一个 DAO 持有的池子上线，价格 0.02 美元，不发售代币——用放弃募资换来广泛的所有权和更低的法律风险。

## @quiz
1. 为什么 2017 年的固定价格代币发售常常变成机器人赢的赛跑？
   - [ ] 因为机器人可以不付钱就铸造代币
   - [ ] 因为发售合约只接受来自交易所的交易
   - [ ] 因为发售价通常高于市场价
   - [x] 因为发售价低于市场愿意付的价格，谁先抢到谁就拿走差价
   > 差价 \((P_{\text{market}} - P_{\text{sale}}) \times Q\) 归最先买到的人。上限、白名单、抽签和拍卖，都是为了阻止这场赛跑。
2. 在一场统一价的荷兰式拍卖里，基金 A 的最高出价是 0.045 美元，拍卖以 0.022 美元出清。基金 A 每枚 HBR 付多少？
   - [x] 0.022 美元
   - [ ] 0.045 美元
   - [ ] 两者的平均数，0.0335 美元
   - [ ] 不付钱——只有出价最低的中标者付款
   > 每个中标者都付出清价 \(p^{*}\)。高出价不会多花钱，所以出价者可以报出真实估值，也没人能靠抢先获利。
3. 一个 LBP 里有 5,000,000 HBR 和 50,000 USDC，权重 80/20（HBR/USDC）。它的现货价格是多少？
   - [ ] 0.01 美元
   - [ ] 0.0025 美元
   - [x] 0.04 美元
   - [ ] 0.25 美元
   > \(P = (B_q/w_q)/(B_b/w_b) = (50{,}000/0.2)/(5{,}000{,}000/0.8) = 250{,}000/6{,}250{,}000 = \$0.04\)。权重移向 50/50 时，除非有人买入，价格会跌向 0.01 美元。
4. 一枚 pump.fun 币卖完了曲线上的 7.931 亿枚，已募集约 85 SOL。接下来会发生什么？
   - [ ] 创建者提走这 85 SOL
   - [x] 流动性迁入一个 PumpSwap 池，LP 代币被销毁
   - [ ] 曲线以更高的价格重新开始
   - [ ] 剩下的 2.069 亿枚被销毁
   > 任何人都可以调用 `migrate`；募集到的 SOL 和预留的代币注入一个 PumpSwap AMM 池，池子的 LP 代币被销毁，所以流动性无法被抽走。
5. 为什么 Harbor 用空投加 DAO 持有的池子上线，而不做公开发售？
   - [ ] 因为池子给的价格总比发售高
   - [ ] 因为空投保证不是证券
   - [x] 因为这样能把代币交到玩家手里，而不必在获利预期下卖 HBR 换钱；代价是一分钱不募、开盘池子偏浅
   - [ ] 因为 Base 不允许代币发售
   > 取舍是明摆着的：不募资，池子只有 5M HBR / 100k USDC，大单能推动价格；换来的是广泛的所有权和更低的法律风险。法律上没有任何保证；这不是法律意见。

## @further
- [pump.fun 程序说明](https://github.com/pump-fun/pump-public-docs/blob/main/docs/PUMP_PROGRAM_README.md) — 官方的曲线参数、手续费与迁移。
- [SEC：Block.one（EOS）和解，2019](https://www.sec.gov/news/press-release/2019-202) — 最大的 ICO 与 2,400 万美元罚款。
- [SEC：Telegram 退还 12 亿美元，2020](https://www.sec.gov/news/press-release/2020-146) — 一次被撤销的上线前发售。
- [SEC：Regulation Crypto Assets 提案（2026 年 8 月）](https://www.sec.gov/newsroom/press-releases/2026-76-sec-proposes-new-regulation-crypto-assets) — 提议中的豁免与安全港。
- [SEC 工作人员关于 meme 币的声明](https://www.sec.gov/newsroom/speeches-statements/staff-statement-meme-coins) — 为什么 meme 币落在证券法之外，以及这留下了什么。
- [维基百科：首次代币发行](https://en.wikipedia.org/wiki/Initial_coin_offering) — 2017 年的热潮、禁令与余波。

## @next
HBR 现在和 USDC 配对交易了。可是链上的那个美元到底是什么？谁在背后支撑？它为什么能一直保持 1 美元？[[stablecoins]] 打开第 12 阶段。
