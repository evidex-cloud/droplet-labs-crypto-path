---
id: amm
prereqs: defi-intro, erc20
demo: amm
---

# 自动做市商：x · y = k

## @hook
HBR 上线第一天就需要一个市场，可没有哪家专业做市商愿意在凌晨三点给一枚两美分的游戏代币报价。自动做市商（AMM）用一个装着两种代币的池子和一条规则——永远不让 \(x \cdot y\) 变小——取代了订单簿。任何人随时都能交易，价格自己会动。

## @bridge
在 [[defi-intro]] 里，DeFi 是一组可以自由拼接的开放合约；[[erc20]] 告诉我们，代币不过是合约里的一张余额表。那么，一个合约怎样才能在没有对手方的情况下，把一种代币“换”成另一种？这一课拆开最简单的答案：Harbor（港湾）发行时用的恒定乘积池。这一课落在第 ④ 个观念：激励——没有人拿钱专门报价，但流动性提供者（LP）赚手续费，套利者让价格保持诚实；同时依靠第 ① 个观念：状态——一个池子就是两个数，每一笔兑换都是一次状态转换。

## @intuition
先想想证券交易所怎么运作。买家挂出买价，卖家挂出卖价，**订单簿**把它们撮合起来。专业做市商站在中间，整天同时报出买卖两边，赚取买卖价差。这套办法对苹果公司的股票很好用，对上线第一天的 HBR 却很糟：代币是新的，成交稀少，做市商得备着库存、跑着服务器、日夜盯盘——就为了一枚只值两美分的代币。

**自动做市商**（automated market maker，AMM）干脆不要订单簿。它是一个持有两种代币、只遵守一条规则的合约。雷米用流动性分配里的 5,000,000 HBR 和 100,000 USDC 给 Harbor 的发行池注入资金。池子的价格就是它持有的两样东西之比：

$$
P = \frac{y}{x} = \frac{100{,}000 \text{ USDC}}{5{,}000{,}000 \text{ HBR}} = \$0.02 \text{ / HBR}
$$

其中 \(x\) 是池里的 HBR 储备，\(y\) 是池里的 USDC 储备，\(P\) 是以“每枚 HBR 值多少 USDC”表示的价格。按这个价格，1 亿枚 HBR 的完全稀释估值（FDV）是 200 万美元。

规则叫**恒定乘积**：任何一笔交易之后，乘积 \(x \cdot y\) 都不能变小。还没人交易时，它等于 \(k = 5{,}000{,}000 \times 100{,}000 = 5 \times 10^{11}\)。萨姆往里放 USDC，合约就只让 HBR 流出到乘积允许的程度为止。没有管理员，没有报价源，也没有对手方——只有这条曲线。

<figure>
<svg viewBox="0 0 640 320" role="img" aria-label="恒定乘积曲线，标出发行池和萨姆的兑换">
<defs><marker id="amm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="70" y1="270" x2="628" y2="270" class="fx-axis" marker-end="url(#amm-ah)"/>
<line x1="70" y1="270" x2="70" y2="24" class="fx-axis" marker-end="url(#amm-ah)"/>
<text x="70" y="288" text-anchor="middle" class="fx-t-sm">250 万</text>
<text x="250" y="288" text-anchor="middle" class="fx-t-sm">500 万</text>
<text x="430" y="288" text-anchor="middle" class="fx-t-sm">750 万</text>
<text x="610" y="288" text-anchor="middle" class="fx-t-sm">1,000 万</text>
<text x="62" y="260" text-anchor="end" class="fx-t-sm">5 万</text>
<text x="62" y="194" text-anchor="end" class="fx-t-sm">10 万</text>
<text x="62" y="127" text-anchor="end" class="fx-t-sm">15 万</text>
<text x="62" y="61" text-anchor="end" class="fx-t-sm">20 万</text>
<text x="620" y="310" text-anchor="end" class="fx-t-sm">池中 HBR（x）</text>
<text x="80" y="20" class="fx-t-sm">池中 USDC（y）</text>
<polyline points="70.0,56.7 79.0,69.4 88.0,80.9 97.0,91.4 106.0,101.1 115.0,110.0 124.0,118.2 133.0,125.8 142.0,132.9 151.0,139.4 160.0,145.6 169.0,151.3 178.0,156.7 187.0,161.7 196.0,166.5 205.0,171.0 214.0,175.2 223.0,179.2 232.0,183.0 241.0,186.6 250.0,190.0 259.0,193.3 268.0,196.3 277.0,199.3 286.0,202.1 295.0,204.8 304.0,207.4 313.0,209.9 322.0,212.2 331.0,214.5 340.0,216.7 349.0,218.8 358.0,220.8 367.0,222.7 376.0,224.6 385.0,226.4 394.0,228.1 403.0,229.8 412.0,231.4 421.0,232.9 430.0,234.4 439.0,235.9 448.0,237.3 457.0,238.7 466.0,240.0 475.0,241.3 484.0,242.5 493.0,243.7 502.0,244.9 511.0,246.0 520.0,247.1 529.0,248.2 538.0,249.3 547.0,250.3 556.0,251.3 565.0,252.2 574.0,253.2 583.0,254.1 592.0,255.0 601.0,255.8 610.0,256.7" fill="none" class="fx-line-hl"/>
<line x1="142" y1="150" x2="358" y2="230" class="fx-line-muted fx-dash"/>
<line x1="250" y1="190" x2="217.4" y2="176.7" class="fx-line-bad"/>
<circle cx="250" cy="190" r="5" class="fx-fill-orange"/>
<circle cx="217.4" cy="176.7" r="5" class="fx-fill-red"/>
<circle cx="144.6" cy="134.8" r="4" class="fx-fill-muted"/>
<text x="256" y="183" class="fx-t-b">A</text>
<text x="222" y="167" class="fx-t-b">C</text>
<text x="152" y="120" class="fx-t-sm">D · 价格翻倍：141,421 USDC</text>
<rect x="392" y="34" width="238" height="106" rx="8" class="fx-box"/>
<text x="404" y="54" class="fx-t-sm">A · 发行：500 万 HBR、10 万 USDC</text>
<text x="404" y="72" class="fx-t-sm">C · 萨姆用 10,000 USDC 买入后：</text>
<text x="404" y="88" class="fx-t-sm">     455 万 HBR、11 万 USDC</text>
<text x="404" y="108" class="fx-t-sm">A 点虚线切线：斜率 $0.0200</text>
<text x="404" y="126" class="fx-t-bad">红色弦 A→C：斜率 $0.0221</text>
</svg>
<figcaption>图 1 · 发行池就住在曲线 \(x \cdot y = 5 \times 10^{11}\) 上。一笔兑换让池子沿着曲线移动：切线的斜率是现价，弦的斜率是萨姆实际付出的平均价。把价格推到两倍（D 点）要花 41,421 USDC（不含手续费）。曲线永远碰不到坐标轴，所以池子永远不会被掏空。</figcaption>
</figure>

> [!REMI] 萨姆的第一笔 HBR
> 萨姆想买些 HBR 在游戏商店里用，先问了两个问题：1,000 USDC 能买多少？10,000 USDC 呢？池子的回答是：1,000 USDC 换 **49,357.90 HBR**（均价 0.02026 美元，比 0.02 美元的现价高 1.3%）；10,000 USDC 换 **453,305.45 HBR**（均价 0.02206 美元，比现价高 9.3%）。钱多了十倍，买到的代币只多了 9.2 倍。

> [!THINK] 池子报价 0.02 美元。为什么 10,000 USDC 买不到 500,000 HBR？
> 先猜，再点开答案。
> ---
> 因为萨姆每拿走一枚 HBR，剩下的就更稀缺。池子从不按同一个价格卖：它沿着曲线一步步走，每一步都比上一步贵一点。如果没有手续费，池子会给 454,545 HBR。少掉的 45,455 HBR 是价格朝萨姆不利的方向移动造成的；手续费只占约 1,240 HBR。一直买下去，价格会无限上涨：曲线永远碰不到坐标轴，多少 USDC 都拿不走最后一枚 HBR。

让这台机器转起来的有两群人，机器也给这两群人付钱。**流动性提供者**（liquidity provider，LP）存入两种代币；每笔交易付 0.30% 的手续费，留在池子里，于是他们在池中的份额越来越值钱。**套利者**拿池子的价格和别的市场比较：萨姆的大单把池价抬到了外面的价格之上，就会有人把 HBR 卖进池子赚一笔，这笔交易又把价格拉了回来。合约根本不知道 HBR“值”多少，它只知道自己的两个储备；剩下的由外面的市场补齐。

这一课拆成六块：

- ① 不变量与兑换公式
- ② 价格冲击、滑点和路由合约的保护
- ③ 链上的精确算法：用整数算的 Uniswap v2
- ④ 流动性提供者与 LP 份额
- ⑤ 套利：谁让价格保持诚实
- ⑥ 别的曲线，以及现状（2026 年）

## @mechanics

### ① 不变量与兑换公式

池子的状态就是两个数：储备 \((x, y)\)。一笔兑换付进 \(\Delta x\) 的一种代币，取走 \(\Delta y\) 的另一种。手续费 \(f\) 从付进来的那一侧收：只有 \(\Delta x(1-f)\) 计入不变量，而整笔 \(\Delta x\) 都留在池里。令 \((x + \Delta x(1-f))(y - \Delta y) = xy\)，解出输出量，就得到兑换公式：

$$
\Delta y = \frac{y \cdot \Delta x\,(1-f)}{x + \Delta x\,(1-f)}
$$

其中 \(x\) 是你付出的那种代币的储备，\(y\) 是你收到的那种代币的储备，\(\Delta x\) 是你付出的数量，\(\Delta y\) 是你拿到的数量，\(f = 0.003\) 是手续费率。萨姆付 USDC、收 HBR，所以在萨姆的交易里，USDC 储备扮演 \(x\) 的角色。

> [!EXAMPLE] 萨姆的两笔买入，一步一步算
> 付进 1,000 USDC；扣掉手续费后，计入的是 \(1{,}000 \times 0.997 = 997\) USDC：
> $$
> \Delta_{\text{HBR}} = \frac{5{,}000{,}000 \times 997}{100{,}000 + 997} = 49{,}357.90 \text{ HBR}
> $$
> 付进 10,000 USDC：\(\dfrac{5{,}000{,}000 \times 9{,}970}{109{,}970} = 453{,}305.45\) HBR。
>
> | 买入 | 得到的 HBR | 平均价 | 价格冲击（不含手续费） | 交易后的现价 |
> |---|---|---|---|---|
> | 1,000 USDC | 49,357.90 | 0.0202602 美元 | 0.987% | 0.0204014 美元（+2.01%） |
> | 10,000 USDC | 453,305.45 | 0.0220602 美元 | 9.066% | 0.0241934 美元（+20.97%） |
>
> 两笔手续费分别是 3 美元和 30 美元。它们留在池里，所以 \(k\) 变大了：1,000 USDC 那笔之后，\(k = 4{,}950{,}642.10 \times 101{,}000 \approx 5.00015 \times 10^{11}\)。

这里同时有三个价格，最好分清楚。**现价** \(P = y/x\) 是池子当前所在点的切线斜率（图 1），也就是一笔无穷小交易的价格。**成交价**是一笔真实交易的平均价——萨姆那笔大单是 \(10{,}000 / 453{,}305.45 = 0.02206\) 美元，即起点与终点之间那条弦的斜率。**新现价**是交易把池子留在的位置，下一个交易者面对的就是它。

### ② 价格冲击、滑点和路由合约的保护

**价格冲击**（price impact）是你自己的交易把价格往不利方向推了多远。不算手续费时，它和现价的变化都有干净的形式：

$$
I = \frac{\Delta_{\text{in}}(1-f)}{R_{\text{in}} + \Delta_{\text{in}}(1-f)}, \qquad \frac{P'}{P} \approx \left(1 + \frac{\Delta_{\text{in}}}{R_{\text{in}}}\right)^{2}
$$

其中 \(\Delta_{\text{in}}\) 是你付出的数量，\(R_{\text{in}}\) 是池里同一种代币的储备，\(I\) 是平均成交价相对现价的差距（不含手续费），\(P'/P\) 是现价变动的倍数。萨姆付 10,000 USDC 时，\(I = 9{,}970 / 109{,}970 = 9.066\%\)，现价大约涨到原来的 \((1.1)^{2} = 1.21\) 倍；池子实际显示 +20.97%，那一点差距来自手续费。小额交易的经验法则：**价格冲击 ≈ 交易额 ÷ 储备，现价的变动大约是它的两倍。**

**滑点**（slippage）是另一回事：从萨姆的钱包报价到交易真正执行之间，因为别人的交易先上了链，价格动了。萨姆管不了别人，所以路由合约让萨姆给损失设个上限。Uniswap v2 路由合约的入口是：

```solidity
// fragment — IUniswapV2Router02
function swapExactTokensForTokens(
    uint amountIn,            // 10,000 USDC in base units
    uint amountOutMin,        // revert if fewer HBR arrive
    address[] calldata path,  // [USDC, HBR]
    address to,               // who receives the HBR
    uint deadline             // revert if mined after this
) external returns (uint[] memory amounts);
```

容忍度设为 1% 时，萨姆的钱包把 `amountOutMin` 设成 \(453{,}305.45 \times 0.99 = 448{,}772.39\) HBR。如果池子付的比这少，整笔交易回滚，萨姆的 USDC 原封不动。`deadline` 则防止一笔签好的交易在内存池里滞留，几个小时后按过时的价格成交。

> [!WARN] 你的滑点容忍度，是别人可以花的预算
> 容忍度不只是安全网：它等于告诉所有盯着内存池的人，萨姆最多能接受多差的价格。马洛里可以抢在萨姆前面买入（抢跑），把价格正好推到萨姆的底线，再在萨姆之后卖出（尾随）。对这笔 10,000 USDC、容忍度 1% 的买单，引擎算出的抢跑额是 528.54 USDC：萨姆正好收到 448,772.39 HBR——少了 4,533.05 HBR，约合 100 美元——马洛里在扣 Gas 之前赚 106.07 美元。[[mev]] 会把这种夹子攻击拆开讲；简短的结论是：容忍度设紧一点，大单走私有通道。

<figure>
<svg viewBox="0 0 660 330" role="img" aria-label="萨姆的兑换经过路由合约和交易对合约的路径">
<defs><marker id="amm-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="90" y="34" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<rect x="260" y="10" width="140" height="38" rx="8" class="fx-box"/><text x="330" y="34" text-anchor="middle" class="fx-t-b">路由合约</text>
<rect x="500" y="10" width="140" height="38" rx="8" class="fx-box2"/><text x="570" y="34" text-anchor="middle" class="fx-t-b">HBR/USDC 交易对</text>
<line x1="90" y1="48" x2="90" y2="292" class="fx-line-muted fx-dash"/><line x1="330" y1="48" x2="330" y2="292" class="fx-line-muted fx-dash"/><line x1="570" y1="48" x2="570" y2="292" class="fx-line-muted fx-dash"/>
<line x1="90" y1="76" x2="327" y2="76" class="fx-line-hl" marker-end="url(#amm-ah2)"/>
<text x="210" y="69" text-anchor="middle" class="fx-t-hl">① swapExactTokensForTokens</text>
<text x="210" y="92" text-anchor="middle" class="fx-t-sm">付 10,000 USDC · 至少 448,772 HBR</text>
<path d="M330,110 h40 v16 h-37" fill="none" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="378" y="123" class="fx-t-sm">② 未过期 · 报价 453,305 ≥ 下限</text>
<line x1="330" y1="160" x2="567" y2="160" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="450" y="153" text-anchor="middle" class="fx-t-sm">③ USDC.transferFrom(萨姆 → 交易对)</text>
<line x1="330" y1="196" x2="567" y2="196" class="fx-line" marker-end="url(#amm-ah2)"/>
<text x="450" y="189" text-anchor="middle" class="fx-t-sm">④ swap(453,305 HBR, 0, 萨姆, "")</text>
<path d="M570,224 h40 v16 h-37" fill="none" class="fx-line-bad" marker-end="url(#amm-ah2)"/>
<text x="560" y="238" text-anchor="end" class="fx-t-bad">⑤ 先转出 HBR，再检查 K</text>
<line x1="570" y1="276" x2="93" y2="276" class="fx-line-ok" marker-end="url(#amm-ah2)"/>
<text x="330" y="269" text-anchor="middle" class="fx-t-ok">⑥ 453,305 HBR 到账 · Swap 与 Sync 事件</text>
<text x="330" y="314" text-anchor="middle" class="fx-t-sm">任何一步检查失败，整笔交易回滚，萨姆的 10,000 USDC 原封不动。</text>
</svg>
<figcaption>图 2 · 一笔兑换，三个合约。路由合约检查截止时间和最低输出，把萨姆的 USDC 转进交易对，再向交易对要 HBR。交易对先转出、后检查不变量——正是这个顺序让闪电兑换成为可能。</figcaption>
</figure>

### ③ 链上的精确算法：用整数算的 Uniswap v2

EVM 里没有小数。代币以整数的**最小单位**移动：USDC 有 6 位小数，HBR 有 18 位（见 [[erc20]]）。萨姆的 1,000 USDC 是 1,000,000,000 个最小单位，池里的 5,000,000 HBR 是 \(5 \times 10^{24}\) 个。Uniswap v2 把手续费写成 997/1000，最后才做除法，并向下取整。下面把同一个函数写成一个能用 Solidity 0.8 编译的小库：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Constant-product swap math (Uniswap v2 style, 0.30% fee)
library HarborAmmMath {
    error InsufficientInput();
    error InsufficientLiquidity();

    /// @notice Output for an exact input, rounded down
    /// @param amountIn Base units paid into the pool
    /// @param reserveIn Pool reserve of the token paid in
    /// @param reserveOut Pool reserve of the token paid out
    function getAmountOut(
        uint256 amountIn,
        uint256 reserveIn,
        uint256 reserveOut
    ) internal pure returns (uint256) {
        if (amountIn == 0) revert InsufficientInput();
        if (reserveIn == 0 || reserveOut == 0) {
            revert InsufficientLiquidity();
        }
        uint256 inWithFee = amountIn * 997;
        return (inWithFee * reserveOut)
            / (reserveIn * 1000 + inWithFee);
    }
}
```

代入萨姆的 1,000 USDC：

$$
\begin{aligned}
\text{out} &= \left\lfloor \frac{997 \times 10^{9} \times 5 \times 10^{24}}{10^{11} \times 1000 + 997 \times 10^{9}} \right\rfloor \\
&= 49{,}357{,}901{,}719{,}853{,}064{,}942{,}523 \text{ 个最小单位}
\end{aligned}
$$

也就是 49,357.901719853064942523 HBR——还是前面那个 49,357.90，只是现在 18 位小数全部精确。向下取整很关键：舍入永远偏向池子，所以 \(k\) 绝不会因为舍入而变小。（萨姆那笔 10,000 USDC 的买单，正是 Uniswap v2-core 自带的测试向量 \((1, 10, 5) \to 0.453305446940074565\) 按比例放大。）

交易对合约并不相信这个计算结果。`UniswapV2Pair.swap` **先**把请求的输出转出去，然后用扣掉手续费的余额检查不变量：

$$
\big(1000\,x_1 - 3\,\Delta x_{\text{in}}\big)\big(1000\,y_1 - 3\,\Delta y_{\text{in}}\big) \ge 1000^{2} \cdot x_0\,y_0
$$

其中 \(x_0, y_0\) 是兑换前记录的储备，\(x_1, y_1\) 是兑换后交易对实际持有的代币余额，\(\Delta x_{\text{in}}, \Delta y_{\text{in}}\) 是付进来的数量。检查不通过，调用就以 `UniswapV2: K` 回滚。先转出、后检查，正是**闪电兑换**（flash swap）成立的原因：你可以先收到 HBR、拿去用，再在同一次调用里付钱——也就是 [[defi-intro]] 里以闪电贷形式出现过的原子性。

为什么用余额而不是参数？交易对用 `balanceOf` 读出自己真实的代币余额，和记录下来的储备比较；自上次更新以来多出来的部分都算作输入。所以路由合约要先把萨姆的 USDC **转进交易对**，再调用 `swap`；也所以转账扣税的代币（见 [[token-features]]）需要专门的路由函数：交易对只认真正到账的那部分。在 Base 上 Harbor 的交易对里，HBR 的地址（`0x81e2…DB18`，雷米在主网上的部署）排在 USDC（`0x8335…2913`）前面，所以 HBR 是 `token0`，调用写成 `swap(453,305 HBR, 0, …)`。

### ④ 流动性提供者与 LP 份额

池子归谁？归 LP，按他们持有的 **LP 代币**分——这是交易对合约自己铸造的一种 ERC-20。第一笔存款把份额总量设为两种数量的几何平均，并把一小部分永久锁死；之后的存款按比例拿份额：

$$
s_0 = \sqrt{\Delta x \cdot \Delta y} - 1{,}000, \qquad s = \min\!\left(\frac{\Delta x}{x},\ \frac{\Delta y}{y}\right) \cdot T
$$

其中 \(s_0\) 是第一位存款人得到的 LP 代币（以最小单位计），1,000 个最小单位是 `MINIMUM_LIQUIDITY`（转给零地址，让份额总量永远回不到零，从而堵住空池时操纵每份价格的手法），\(s\) 是后来者得到的份额，\(x, y\) 是存款前的储备，\(T\) 是存款前的 LP 代币总量。

> [!EXAMPLE] 雷米注资，萨姆加入
> 雷米存入 \(5 \times 10^{24}\) 个 HBR 最小单位和 \(10^{11}\) 个 USDC 最小单位：\(\sqrt{5 \times 10^{35}} = 707{,}106{,}781{,}186{,}547{,}524\)，所以雷米拿到 707,106,781,186,546,524 个最小单位（0.7071 枚 LP 代币，雷米随后把它们交给 DAO 金库），另有 1,000 个被锁死。上线后不久，萨姆把空投得到的 2,500 HBR 连同等值的 50 USDC 存进去——正好是储备的 \(2{,}500 / 5{,}000{,}000 = 0.05\%\)——拿到 353,553,390,593,273 个最小单位，占池子的 \(0.0005 / 1.0005 = 0.04998\%\)。

几何平均让份额数量与池子开张时的价格无关，而且它等于 \(\sqrt{k}\)：池子的**流动性** \(L\)，下一课就建立在这个量上。取回流动性时销毁份额，按同样比例拿回两种储备。手续费留在储备里，所以每笔交易之后，每份 LP 代币都能多换回一点。

代价是：每一笔交易都在给 LP 重新配仓。当 HBR 的价格变成原来的 \(r\) 倍，一个全价格区间的 LP 最后的价值，会低于只把两种代币拿在手里的人：

$$
\mathrm{IL}(r) = \frac{2\sqrt{r}}{1+r} - 1
$$

其中 \(r = P_{\text{新}}/P_{\text{旧}}\)，\(\mathrm{IL}\) 是 LP 相对“拿着不动”的价值比再减一，即无常损失（impermanent loss）。HBR 翻倍时 \(\mathrm{IL}(2) = -5.72\%\)；涨到 5 倍时 \(-25.46\%\)；跌一半时又是 \(-5.72\%\)。手续费能不能补回来，是 [[lp-economics]] 要回答的问题。

### ⑤ 套利：谁让价格保持诚实

池子没有报价源。假设 HBR 在别处都卖 0.02 美元，而萨姆那笔 10,000 USDC 的买单让池价停在 0.0241934 美元。套利者在别处按 0.02 美元买进 HBR，再卖进池子。卖进 \(d\) 枚 HBR 能换回 \(\gamma d y / (x + \gamma d)\) USDC，每多卖一枚换到的都比上一枚少。套利者会停在“下一枚正好只能换到外部价格 \(P_{\text{ext}}\)”的地方：

$$
d^{*} = \frac{\sqrt{\gamma\,x\,y / P_{\text{ext}}} - x}{\gamma}
$$

其中 \(\gamma = 1 - f = 0.997\)，\(x = 4{,}546{,}694.55\) HBR 和 \(y = 110{,}000\) USDC 是萨姆买入后的储备，\(P_{\text{ext}} = \$0.02\) 是外部价格。

> [!EXAMPLE] 萨姆多付的 934 美元去了哪里
> \(d^{*} = 447{,}824\) HBR，池子为此付出 9,836.00 USDC。这些 HBR 在别处买只要 \(447{,}824 \times 0.02 = 8{,}956.48\) 美元，所以套利者赚 **879.52 美元**。池价停在 0.020055 美元，落在手续费带 \(0.02 / 0.997 = 0.02006\) 美元以内，再套利就不划算了。
> 按 0.02 美元计，萨姆比这些代币的实际价值多付了 \(10{,}000 - 453{,}305.45 \times 0.02 = 933.89\) 美元。这笔钱正好分成两份：**879.52 美元**给套利者，**54.37 美元**给 LP（两笔交易的手续费）。没有什么凭空消失：价格冲击是一种转移。

::demo[amm-arb]

<figure>
<svg viewBox="0 0 640 250" role="img" aria-label="发行时、萨姆买入后、套利后的池子储备">
<defs><marker id="amm-ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="110" y="24" text-anchor="middle" class="fx-t-b">① 发行</text>
<text x="320" y="24" text-anchor="middle" class="fx-t-b">② 萨姆买入后</text>
<text x="530" y="24" text-anchor="middle" class="fx-t-b">③ 套利后</text>
<rect x="64" y="70" width="40" height="120" rx="3" class="fx-fill-blue"/><rect x="116" y="70" width="40" height="120" rx="3" class="fx-fill-green"/>
<rect x="274" y="80.9" width="40" height="109.1" rx="3" class="fx-fill-blue"/><rect x="326" y="58" width="40" height="132" rx="3" class="fx-fill-green"/>
<rect x="484" y="70.1" width="40" height="119.9" rx="3" class="fx-fill-blue"/><rect x="536" y="69.8" width="40" height="120.2" rx="3" class="fx-fill-green"/>
<text x="84" y="64" text-anchor="middle" class="fx-t-sm">500 万</text><text x="136" y="64" text-anchor="middle" class="fx-t-sm">10 万</text>
<text x="294" y="75" text-anchor="middle" class="fx-t-sm">455 万</text><text x="346" y="52" text-anchor="middle" class="fx-t-sm">11 万</text>
<text x="504" y="64" text-anchor="middle" class="fx-t-sm">499 万</text><text x="556" y="64" text-anchor="middle" class="fx-t-sm">10.02 万</text>
<text x="84" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="136" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="294" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="346" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="504" y="206" text-anchor="middle" class="fx-t-sm">HBR</text><text x="556" y="206" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="110" y="226" text-anchor="middle" class="fx-t-b">现价 $0.02000</text>
<text x="320" y="226" text-anchor="middle" class="fx-t-bad">现价 $0.02419</text>
<text x="530" y="226" text-anchor="middle" class="fx-t-ok">现价 $0.02005</text>
<text x="110" y="244" text-anchor="middle" class="fx-t-sm">k = 5,000.0 亿</text>
<text x="320" y="244" text-anchor="middle" class="fx-t-sm">k = 5,001.4 亿</text>
<text x="530" y="244" text-anchor="middle" class="fx-t-sm">k = 5,002.7 亿</text>
<line x1="162" y1="110" x2="266" y2="110" class="fx-line-hl" marker-end="url(#amm-ah3)"/>
<text x="214" y="88" text-anchor="middle" class="fx-t-sm">萨姆付出</text><text x="214" y="102" text-anchor="middle" class="fx-t-sm">10,000 USDC</text>
<line x1="372" y1="110" x2="476" y2="110" class="fx-line-ok" marker-end="url(#amm-ah3)"/>
<text x="424" y="88" text-anchor="middle" class="fx-t-sm">套利者卖进</text><text x="424" y="102" text-anchor="middle" class="fx-t-sm">447,824 HBR</text>
</svg>
<figcaption>图 3 · 池子就是两个状态数。萨姆的买单抽走 HBR、放进 USDC，把价格抬高 21%；套利者再把它推回 0.02 美元附近的手续费带之内。\(k\) 只会变大——增加的正是手续费。</figcaption>
</figure>

这有两个深远的后果。第一，LP 总是按池子的**旧**价格，和已经知道新价格的人交易；这种系统性的损失叫“相对再平衡的损失”（loss-versus-rebalancing，LVR），[[lp-economics]] 会度量它。第二，池子的价格只和围绕它的套利一样可靠。浅的池子可以在一瞬间被推离市场价很远，所以把它当成报价源来读很危险——这正是 [[oracles]] 的主题。

### ⑥ 别的曲线，以及现状（2026 年）

恒定乘积只是曲线的一种选择。别的设计用不同方式做同一个取舍：

- **恒定和** \(x + y = k\)：固定价格、零冲击——直到某一边被掏空为止；外部价格一动，套利者就会立刻把它掏空。
- **StableSwap**（Curve）：给本该按 1:1 交易的资产用，是恒定和与恒定乘积的混合，由放大系数 \(A\) 控制：
  $$
  A\,n^{n} \sum_i x_i + D = A\,D\,n^{n} + \frac{D^{\,n+1}}{n^{n} \prod_i x_i}
  $$
  其中 \(n\) 是币种数，\(x_i\) 是各币种余额，\(D\) 是池子平衡时的总价值。（Curve 合约里存的是 \(A \cdot n^{n-1}\)；下面的数字用的是链上值 100。）往一个 1,000,000/1,000,000 的稳定币池里换 100,000 USDC，能拿回 **99,860.15** 枚另一种币；同样的交易在恒定乘积池里只能拿回 **90,876.03**（两者手续费都是 0.04%）。
- **加权池**（Balancer）：\(\prod_i x_i^{w_i} = k\)，比如 80/20，让池子多持有某一种代币。
- **虚拟储备**：pump.fun 式的发行曲线，是在“部分并不存在”的储备上做恒定乘积（见 [[launch-mechanisms]]）。
- **集中流动性**：把恒定乘积限制在一个价格区间里，下一课的主题。

::demo[amm-curve]

> [!FACT] 截至 2026 年 9 月的 DEX
> - 2026 年 9 月（月初至今，The Block），DEX 的现货成交量相当于中心化交易所的 **25.88%**，创历史新高；2024 年 12 月这个比例是 9.07%。
> - 2025 年 DEX 成交量约 **4.7 万亿美元**（DefiLlama）。截至 2026 年 9 月 27 日的 30 天里，成交量最大的场所是：Uniswap v3（472 亿美元）、Uniswap v4（425 亿美元）、PancakeSwap v3（197 亿美元）、PumpSwap（163 亿美元）。
> - Uniswap v2 自 2020 年 5 月 18 日运行至今，手续费固定为 0.30%。“UNIfication”手续费开关执行（2025 年 12 月 28 日）之后，开关打开的 v2 池子把这 0.30% 拆成 0.25% 给 LP、0.05% 给协议；这一课 Harbor 的数字仍按经典的 0.30% 全归 LP 计算。
> - StableSwap 的开创者 Curve 目前锁仓 14.2 亿美元，远低于 2022 年 1 月 243 亿美元的峰值。

对 Harbor 来说，一个朴素的恒定乘积池是站得住的发行选择：不用管理区间，不用猜价格，池子永远掏不空。它的弱点是深度。USDC 那一侧只有 100,000，10,000 USDC 的交易就要付出 9% 的代价——这正是 [[concentrated-liquidity]] 要解决的问题。

## @analogy
想象 Harbor 的码头上有一个无人值守的兑换亭，放着两个玻璃罐：一罐弹珠（HBR），一罐硬币（USDC）。墙上只写了一条规则：*弹珠数乘以硬币数，永远不能变小。* 你想拿弹珠，就得投进足够的硬币，让乘积保持原样，外加一点小费，小费也留在罐里。

抓一把弹珠，规则几乎察觉不到；舀一桶，每多拿一颗就要比上一颗多付硬币，因为弹珠罐快空了。最后一颗弹珠永远拿不走：那需要无穷多的硬币。兑换亭的“价格”不过是两个罐子各装了多满。有位旅客拿走了一部分弹珠，兑换亭的弹珠就比街对面的店贵了；眼尖的商人在对面买进弹珠，倒进这里换硬币，罐子又慢慢回到街面上的价格。当初装满罐子的人共同拥有它们，小费也为他们攒着。

这幅画面有三处不对。在公开的内存池里，所有人都能在旅客走到兑换亭之前就看见，有人会抢先一步插到前面——这就是夹子攻击。罐子的主人拿回的永远不是当初放进去的原样；商人的交易一直在给罐子重新配比，无常损失就是这么来的。还有，真的兑换亭晚上会关门，而这一个是代码，只要链在运行，它就一直开着。

## @misconceptions
- **“价格是 Uniswap 或者池子的创建者定的。”** —— 没有人定价。价格就是两个储备之比；交易推动它，套利者再把它拉回到别的市场附近。
- **“价格冲击和滑点是一回事。”** —— 价格冲击是你自己的交易造成的变动，签名之前就知道（萨姆那笔 10,000 USDC 是 9.066%）。滑点是报价到成交之间别人造成的额外变动，由 `amountOutMin` 设上限。
- **“买单够大就能把池子掏空。”** —— 在 \(x \cdot y = k\) 上，每一枚 HBR 都比上一枚贵；要拿走一半的 HBR，就得付出和池里现有 USDC 差不多多的 USDC，最后一枚 HBR 则无限贵。池子被掏空，靠的是漏洞和糟糕的预言机，而不是曲线本身。
- **“滑点容忍度设高一点，只是为了保证成交。”** —— 它同时告诉夹子机器人最多能拿走多少。10,000 USDC 的单子设 1%，桌上就摆着大约 100 美元。
- **“LP 无风险地赚 0.30%。”** —— 每笔交易都在按市场给 LP 重新配仓，价格一动，LP 手里就会多出跌了的那种代币。手续费必须跑赢无常损失和套利损失（见 [[lp-economics]]）。
- **“池子的价格是可靠的报价源。”** —— 只有在套利完成之后、而且池子够深时它才准；在一笔交易之内，任何拥有足够资金（哪怕是借来的）的人都能推动它。

## @takeaways
- 恒定乘积池持有储备 \(x, y\)，报价 \(P = y/x\)，只允许不让 \(x \cdot y\) 变小的交易；手续费留在池里，所以 \(k\) 会变大。
- 一笔兑换付出 \(\Delta y = \dfrac{y\,\Delta x(1-f)}{x + \Delta x(1-f)}\)：1,000 USDC 买到 49,357.90 HBR，10,000 USDC 买到 453,305.45 HBR——交易相对储备越大，平均价越差。
- 价格冲击来自你自己的规模，滑点来自别人。`amountOutMin` 和 `deadline` 防的是后者，而宽松的容忍度会招来夹子攻击。
- 链上用整数计算，手续费写成 997/1000，舍入偏向池子；交易对先转出、后检查不变量。
- LP 通过 LP 份额拥有池子（第一次铸造是 \(\sqrt{xy}\) 减去锁死的 1,000 个单位），每笔交易都在给他们重新配仓；套利者让价格与外部对齐，报酬来自别人的价格冲击。

## @quiz
1. 萨姆用 10,000 USDC 只买到 453,305 HBR，而不是按现价算出的 500,000。差额主要来自哪里？
   - [ ] 0.30% 的手续费
   - [x] 池里的 HBR 越来越少，价格沿曲线上移
   - [ ] Solidity 整数运算的向下取整
   - [ ] 同一区块里的套利者
   > 如果完全没有手续费，池子会付 \(5{,}000{,}000 \times 10{,}000 / 110{,}000 = 454{,}545\) HBR。手续费只让萨姆少拿约 1,240 HBR，曲线则让萨姆少拿约 45,455 HBR——价格冲击才是大头；取整只影响最后一个最小单位。
2. 萨姆把滑点容忍度设为 1%，于是 `amountOutMin` 是 448,772 HBR。它防的是什么？
   - [ ] 萨姆自己这笔交易 9% 的价格冲击
   - [ ] 无常损失
   - [x] 在兑换执行之前，价格朝萨姆不利的方向移动超过 1%
   - [ ] 池子里的 HBR 被买光
   > 报价里已经包含了萨姆自己的冲击。最低输出防的是别人的交易先上链：如果它们把输出压到 448,772 HBR 以下，兑换就回滚。反过来说，夹子机器人正好可以拿到这个底线为止。
3. 萨姆买完后，池子报价 0.0242 美元，而 HBR 在别处只卖 0.02 美元。是什么让池价回来的？
   - [ ] 池子合约每个区块都会重置价格
   - [ ] 创建池子的雷米去调整储备
   - [ ] 什么也没有：价格会停在 0.0242 美元，直到下一个买家出现
   - [x] 套利者在别处按 0.02 美元买进 HBR，再卖进池子赚差价
   > 没有人控制储备。卖进约 447,824 HBR，套利者赚约 880 美元，并把价格推回 0.02 美元附近的手续费带以内。萨姆多付的钱，分给了这位套利者和 LP 的手续费。
4. 刚上线时，萨姆往 5,000,000 HBR / 100,000 USDC 的池子里存入 2,500 HBR 和 50 USDC。萨姆占池子多少份额？
   - [x] 约 0.05%
   - [ ] 约 2.5%
   - [ ] 50%，因为萨姆两种代币都存了
   - [ ] 取决于雷米那次存款锁死了多少 LP 代币
   > 份额按比例计算：\(2{,}500 / 5{,}000{,}000 = 0.05\%\) 的储备，所以萨姆最后占 \(0.0005/1.0005 = 0.04998\%\)。第一次铸造时锁死的 1,000 个最小单位小到可以忽略。
5. 你要为 USDC/USDT 设计一个池子，这两种币本该按 1:1 交易。哪种曲线能在平衡点附近给交易者最好的价格？
   - [ ] 恒定乘积 \(x \cdot y = k\)
   - [x] StableSwap：在平衡点附近像恒定和，远离平衡时像恒定乘积
   - [ ] 不设任何限制的恒定和 \(x + y = k\)
   - [ ] 80/20 的加权池
   > 取 Curve 链上的 \(A = 100\)，往 1,000,000/1,000,000 的池子里换 100,000，StableSwap 付 99,860，恒定乘积只付 90,876。纯恒定和池则会在某个币稍一脱锚时就被掏空。
6. `getAmountOut` 向下取整。这对谁有利？为什么重要？
   - [ ] 对交易者有利，这样小额交易不会被拒绝
   - [x] 对池子有利，这样舍入永远不会让 \(k\) 变小
   - [ ] 对路由合约有利，它把舍入误差当手续费留下
   - [ ] 对谁都没影响——EVM 会四舍五入
   > 整数除法直接截断。付给交易者的比精确的实数结果略少一点，不变量就至少和原来一样大，任何一连串小额交易都没法靠舍入把价值抠出来。别处的舍入漏洞确实被人用来偷过真金白银——见 [[hack-casebook]]。

## @further
- [Uniswap v2 核心合约（GitHub）](https://github.com/Uniswap/v2-core) —— `UniswapV2Pair.sol`：`swap`、K 检查、`mint` 和 `MINIMUM_LIQUIDITY`，大约 200 行。
- [Uniswap：Uniswap v2 上线（2020 年 5 月）](https://blog.uniswap.org/launch-uniswap-v2) —— 闪电兑换、价格预言机和 v2 的设计目标。
- [Uniswap 文档：手续费](https://developers.uniswap.org/llms.mdx/docs/get-started/concepts/fees) —— 手续费去了哪里，包括协议分成。
- [StableSwap 白皮书（Egorov，2019）](https://docs.curve.finance/pdf/whitepapers/whitepaper_stableswap.pdf) —— Curve 背后的不变量，以及 \(A\) 的作用。
- [The Block：DEX 与 CEX 现货成交量之比](https://www.theblock.co/data/decentralized-finance/dex-non-custodial/dex-to-cex-spot-trade-volume) —— 上文那个带日期的占比数字的出处。
- [恒定函数做市商（维基百科）](https://en.wikipedia.org/wiki/Constant_function_market_maker) —— 各种 AMM 曲线汇总在一处。

## @next
雷米的池子把 100,000 USDC 摊在从零到无穷大的每一个价格上，大部分钱都在等 HBR 永远到不了的价格。要是每个 LP 都能自己选一段让钱干活的价格区间呢？[[concentrated-liquidity]] 讲 Uniswap v3 和 v4 怎样做到——以及代价是什么。
