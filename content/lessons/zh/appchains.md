---
id: appchains
prereqs: consensus-problem, data-availability, l2-landscape, parallel-evms
demo: appchains
---

# 应用链：Cosmos、Polkadot 与更多

## @hook
Harbor 可以不再租用别人的区块空间，而是运行一条自己的链：自己的验证者、自己的手续费规则、自己的升级时间表。这换来了控制权和清静——代价是安全、流动性和大量运维。2026 年 9 月，Cosmos 网络最初的枢纽 Cosmos Hub 就不得不暂停了自己的链：一名攻击者先夺取了邻链的治理权，再把偷来的 ATOM 转到了 Hub 上。

## @bridge
[[parallel-evms]] 让一条共享的链对所有人都更快。[[data-availability]] 说明 Rollup 可以把数据发布到另一个层，[[l2-landscape]] 描绘了在以太坊上结算的各条链。这一课走相反的路——一个应用，一条链——并追问：彼此独立的链，怎样还能信任对方发来的消息？这一课落在第 ② 个观念：验证——IBC 轻客户端自己检查另一条链的共识，而不是信任一个中间人；同时落在第 ① 个观念：状态——每条应用链都是一台自主的状态机。

## @intuition
想一想一门生意可以开在哪里。**在共享链上部署智能合约**，就像在热闹的商场里开店：开张便宜，人流从门口经过（别的协议和它们的流动性只隔一次调用），但商场的规矩、营业时间和人潮也都成了你的——隔壁店搞疯狂促销时，你的顾客也得跟着排队。**应用链**是在自己的地皮上盖一栋楼：规矩你定（自定义的订单簿、免 Gas 的游戏动作、自己的手续费政策），没有吵闹的邻居——但保安得自己雇，顾客也得专程跑一趟才能到你这里。**共享安全**则是盖在一个有门卫的园区里：园区的保安守着每一栋楼，你为这份服务交租金。

换成区块链的话说，应用链得到三样东西：

- **自主权**——自己的执行规则、手续费市场、升级时间表和治理。dYdX 把订单簿放在验证者的内存里运行，这是任何智能合约都做不到的。
- **性能隔离**——别人的 memecoin 发行不会塞满你的区块。
- **价值捕获**——手续费和 MEV 归自己的验证者和代币，而不是归宿主链。

它要付出三样代价：

- **安全预算**——必须有人质押价值，让攻击变得昂贵，而一个新代币很少有多少价值可以质押。
- **流动性与可组合性**——稳定币、资金池和用户都在别处；一切都要经跨链桥进来。
- **运维**——要招募验证者、协调升级，还要在凌晨三点处理停链。

<figure>
<svg viewBox="0 0 700 250" role="img" aria-label="应用自有链的四种安全来源">
<text x="87" y="20" text-anchor="middle" class="fx-t-b">自有验证者</text>
<text x="87" y="36" text-anchor="middle" class="fx-t-sm">Cosmos SDK、Avalanche L1</text>
<rect x="15" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="35" y="62" width="105" height="36" rx="6" class="fx-hl"/><text x="87" y="85" text-anchor="middle" class="fx-t-b">应用链</text>
<circle cx="45" cy="130" r="9" class="fx-fill-orange"/><circle cx="75" cy="130" r="9" class="fx-fill-orange"/><circle cx="105" cy="130" r="9" class="fx-fill-orange"/><circle cx="135" cy="130" r="9" class="fx-fill-orange"/>
<text x="87" y="160" text-anchor="middle" class="fx-t-sm">靠自己的质押</text>
<text x="87" y="176" text-anchor="middle" class="fx-t-sm">保护自己</text>
<text x="262" y="20" text-anchor="middle" class="fx-t-b">共享验证者</text>
<text x="262" y="36" text-anchor="middle" class="fx-t-sm">Polkadot 中继链</text>
<rect x="190" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="200" y="62" width="60" height="30" rx="6" class="fx-hl"/><text x="230" y="82" text-anchor="middle" class="fx-t-sm">Rollup A</text>
<rect x="266" y="62" width="60" height="30" rx="6" class="fx-blue"/><text x="296" y="82" text-anchor="middle" class="fx-t-sm">Rollup B</text>
<rect x="205" y="112" width="115" height="30" rx="6" class="fx-btc"/><text x="262" y="132" text-anchor="middle" class="fx-t-sm">中继链验证者</text>
<text x="262" y="164" text-anchor="middle" class="fx-t-sm">同一组验证者</text>
<text x="262" y="180" text-anchor="middle" class="fx-t-sm">检查每一条 Rollup</text>
<text x="437" y="20" text-anchor="middle" class="fx-t-b">Rollup</text>
<text x="437" y="36" text-anchor="middle" class="fx-t-sm">OP Stack、Arbitrum 链</text>
<rect x="365" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="385" y="62" width="105" height="30" rx="6" class="fx-hl"/><text x="437" y="82" text-anchor="middle" class="fx-t-sm">应用 Rollup</text>
<rect x="385" y="120" width="105" height="30" rx="6" class="fx-ok"/><text x="437" y="140" text-anchor="middle" class="fx-t-sm">以太坊</text>
<line x1="437" y1="94" x2="437" y2="116" class="fx-line-ok"/>
<text x="437" y="168" text-anchor="middle" class="fx-t-sm">数据和证明在 L1；</text>
<text x="437" y="184" text-anchor="middle" class="fx-t-sm">排序器自己运行</text>
<text x="612" y="20" text-anchor="middle" class="fx-t-b">主权 Rollup</text>
<text x="612" y="36" text-anchor="middle" class="fx-t-sm">建在 Celestia 上</text>
<rect x="540" y="48" width="145" height="150" rx="10" class="fx-box2 fx-dash"/>
<rect x="560" y="62" width="105" height="30" rx="6" class="fx-hl"/><text x="612" y="82" text-anchor="middle" class="fx-t-sm">Rollup 节点</text>
<rect x="560" y="120" width="105" height="30" rx="6" class="fx-blue"/><text x="612" y="140" text-anchor="middle" class="fx-t-sm">Celestia（DA）</text>
<line x1="612" y1="94" x2="612" y2="116" class="fx-line-blue"/>
<text x="612" y="168" text-anchor="middle" class="fx-t-sm">数据在那里排序；</text>
<text x="612" y="184" text-anchor="middle" class="fx-t-sm">节点自己判定有效性</text>
<text x="350" y="232" text-anchor="middle" class="fx-t-sm">虚线框 = 要让链的状态正确，你必须信任的部分</text>
</svg>
<figcaption>图 1 · 一个应用给自己的链找安全的四种方式。从左往右，应用要么让出一些自主权，要么付租金，来借用别人的安全——主权 Rollup 例外：它只借用数据的排序和可用性，有效性仍由自己判定。</figcaption>
</figure>

彼此独立的链仍然需要对话：Harbor 的玩家会想用别处的 USDC，HBR 也需要到达交易所。Cosmos 的答案是 **IBC**（跨链通信协议，Inter-Blockchain Communication）：每条链都运行对方的一个**轻客户端**——一个跟踪对方验证者集合、核对他们签名的小程序——于是链 B 可以自己验证链 A 确实承诺了某条消息。在链之间送信的叫**中继者**（relayer），它们是不被信任的信使：谁都可以运行一个，而且它们伪造不了任何东西。

> [!REMI] 搞一条 Harbor 链？
> 一位 Cosmos 开发者向雷米推销一个主意：发一条“Harbor 链”，用质押的 HBR 保护，游戏内动作免费，通过 IBC 连到 Cosmos 的其他地方。雷米算了算。如果 HBR 1 亿枚总量的 30% 被质押，按启动资金池示意性的 0.02 美元计，质押总值是 \(30{,}000{,}000 \times \$0.02 = \$600{,}000\)。控制其中三分之一——足以让链停摆——大约只要 20 万美元，比它要保护的金库和资金池还少。Base 继承的是以太坊的安全，同样的三分之一要约 390 亿美元。雷米决定暂时把 Harbor 留在 Base，并记下什么时候应用链才开始说得通（见第 ⑥ 部分）。

> [!THINK] 一个中继者把雷米那 2,500 HBR 的数据包从 Harbor 链送到 Cosmos Hub。这个中继者是马洛里运行的。马洛里能偷走或篡改这笔转账吗？
> 先猜，再点开答案。
> ---
> 不能。Hub 上的轻客户端会检查：Harbor 链超过三分之二的投票权签了这个区块头；一个默克尔证明表明数据包的承诺确实在 Harbor 链的状态里；再用马洛里送来的数据包重新计算承诺。任何改动都会对不上。马洛里只能拖延或拒绝中继——而数据包超时之后，Harbor 链会把钱退给雷米。在第 ② 部分的步进演示里亲手试试。

这一课拆成六块：

- ① Cosmos 技术栈：CometBFT、SDK，以及应用链的安全预算
- ② IBC：两条链怎样互相验证
- ③ 跨链安全（Interchain Security），以及 2026 年 9 月的 Cosmos Hub
- ④ Polkadot：把共享安全当作一项服务
- ⑤ 其他路线：Avalanche L1、应用 Rollup 与主权 Rollup
- ⑥ 怎么选：取舍三角与现状

## @mechanics

### ① Cosmos 技术栈：CometBFT、SDK，以及应用链的安全预算

一条 Cosmos 应用链有两层，中间用一个很窄的接口相连：

- **CometBFT**（2023 年从 Tendermint Core 分叉而来）是共识引擎。验证者按质押加权（称为“投票权”），轮流进行提议 → 预投票 → 预提交（见 [[consensus-problem]]）。只要拜占庭投票权**低于三分之一**，它就既安全又能持续出块；一个区块一旦提交就**立即最终确定**——不存在需要等待的概率性重组。
- **Cosmos SDK** 是应用框架：有银行余额、质押、治理等模块，也可以加上你自己的模块。CometBFT 负责给交易排序，并通过 ABCI（共识引擎与应用之间的接口）交给应用；应用执行交易，返回新的 app hash。

SDK 一直在进步：v0.54（2026 年 4 月起）加入了 Block-STM 并行执行，可持续约每秒 1,000 笔，而过去超过约每秒 200 笔时区块就会变慢甚至停下；还加入了权威证明（PoA）模块。v0.55.0（2026 年 7 月 28 日）加入了共识密钥轮换和后量子密钥类型。Cosmos Labs 的 2026 年路线图，目标是到 2026 年底达到每秒 5,000 笔和 500 毫秒出块——这是目标，不是实测。Cosmos EVM 这个开源的 EVM 模块仍处于 1.0 之前（v0.7.3，2026 年 9 月）。

SDK 给不了的，是被质押的价值。在投票权相等、共有 \(n\) 个验证者时，各个门槛都由“三分之一”规则推出（课程引擎里的 `bftQuorum` 会算出它们）；换算成美元，攻击的成本是全部质押价值的一部分：

$$
\text{cost}_{\text{halt}} = \tfrac{1}{3} \cdot N_{\text{staked}} \cdot P, \qquad \text{cost}_{\text{rewrite}} = \tfrac{2}{3} \cdot N_{\text{staked}} \cdot P
$$

其中 \(N_{\text{staked}}\) 是被质押的代币数量，\(P\) 是代币价格；“停摆”（halt）指让最终性停下（超过三分之一拒绝签名），“改写”（rewrite）指让攻击者想要的任何东西被最终确定（超过三分之二签名）。在 \(n = 180\) 个投票权相等的验证者下——这是 Cosmos Hub 的上限——可以容忍 \(f = 59\) 个故障，法定签名数是 121，而 60 个验证者就足以让链停摆。

> [!EXAMPLE] Harbor 链对比以太坊
> Harbor 链质押 3,000 万枚 HBR，按示意价 0.02 美元：\(\text{cost}_{\text{halt}} = \tfrac13 \times 30{,}000{,}000 \times \$0.02 = \$200{,}000\)，\(\text{cost}_{\text{rewrite}} = \$400{,}000\)（用 `costToAttack` 计算）。以太坊质押 4,340 万 ETH，按示意价 2,700 美元：让最终性停摆需要 \(\tfrac13 \times 43.4\text{M} \times \$2{,}700 \approx \$391\) 亿——约 19.5 万倍。现实中攻击者不会去市场上买 HBR（启动资金池里只有 500 万枚），贿赂或黑掉几个小验证者还要更便宜。**一条应用链的安全，只取决于它自己的代币能质押多少价值。**

亲手推一推这些数字——再和这条链要保管的价值比一比：

::demo[appchains-attack]

### ② IBC：两条链怎样互相验证

IBC 连接的是从不信任中间人的链。每一方都保存对方的一个**轻客户端**：对方当前的验证者集合，以及一串已经验证过的区块头。区块头承诺了这条链的 **app hash**，也就是覆盖整个状态的一棵默克尔树的根（见 [[merkle-trees]]）。要向链 B 证明链 A 上的某件事，你要给 B 看一个由 A 超过三分之二投票权签名的区块头，再加一个默克尔证明，表明这件事就在该区块头的 app hash 之下。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="一个 IBC 数据包从链 A 到链 B 再返回的过程">
<defs><marker id="appchains-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="15" width="190" height="170" rx="10" class="fx-box2"/>
<text x="110" y="36" text-anchor="middle" class="fx-t-b">链 A（harbor-1）</text>
<rect x="30" y="48" width="160" height="28" rx="6" class="fx-hl"/><text x="110" y="67" text-anchor="middle" class="fx-t-sm">① sendPacket：托管 HBR</text>
<rect x="30" y="84" width="160" height="28" rx="6" class="fx-box"/><text x="110" y="103" text-anchor="middle" class="fx-t-sm">承诺写入状态</text>
<rect x="30" y="120" width="160" height="28" rx="6" class="fx-box"/><text x="110" y="139" text-anchor="middle" class="fx-t-sm">② 区块头签名（&gt; 2/3）</text>
<text x="110" y="172" text-anchor="middle" class="fx-t-sm">⑤ 收到确认：删除承诺</text>
<rect x="255" y="70" width="170" height="60" rx="10" class="fx-box"/>
<text x="340" y="94" text-anchor="middle" class="fx-t-b">中继者</text>
<text x="340" y="112" text-anchor="middle" class="fx-t-sm">不被信任的信使</text>
<rect x="475" y="15" width="190" height="170" rx="10" class="fx-box2"/>
<text x="570" y="36" text-anchor="middle" class="fx-t-b">链 B（Hub）</text>
<rect x="490" y="48" width="160" height="28" rx="6" class="fx-box"/><text x="570" y="67" text-anchor="middle" class="fx-t-sm">③ 轻客户端：签名 ✓</text>
<rect x="490" y="84" width="160" height="28" rx="6" class="fx-box"/><text x="570" y="103" text-anchor="middle" class="fx-t-sm">默克尔证明 ✓</text>
<rect x="490" y="120" width="160" height="28" rx="6" class="fx-ok"/><text x="570" y="139" text-anchor="middle" class="fx-t-sm">④ 铸造凭证 ibc/…</text>
<text x="570" y="172" text-anchor="middle" class="fx-t-sm">写下确认（ack）</text>
<line x1="205" y1="95" x2="251" y2="95" class="fx-line-hl" marker-end="url(#appchains-ah)"/>
<line x1="425" y1="95" x2="471" y2="95" class="fx-line-hl" marker-end="url(#appchains-ah)"/>
<path d="M570,190 C570,215 110,215 110,190" fill="none" class="fx-line-ok fx-dash" marker-end="url(#appchains-ah)"/>
<text x="340" y="226" text-anchor="middle" class="fx-t-sm">确认（或超时后：未收到的证明 → 退款）</text>
</svg>
<figcaption>图 2 · 一次 IBC 转账。链 A 在状态里承诺这个数据包；中继者带着区块头、数据包和默克尔证明过去；链 B 的轻客户端自己检查签名和证明，铸造凭证并写下确认，确认再回到 A。中继者负责送达，不负责信任。</figcaption>
</figure>

下面把雷米从一条假想的 `harbor-1` 链把 2,500 HBR 发给 Cosmos Hub 上的萨姆，一步一步走一遍，用的是经典 IBC v1 通道上的 ICS-20 代币转账应用。数据包承诺按 ibc-go 的格式计算——8 字节的超时时间戳、8 字节的超时修订号、8 字节的超时高度，再接数据的哈希——而凭证的名字记录了代币走过的路径：

```ts
// IBC v1 (ibc-go) packet commitment and ICS-20 voucher denom
import { concat, numberToBytes, sha256, stringToBytes } from "viem";

const data = stringToBytes(JSON.stringify({   // keys sorted
  amount: "2500000000000000000000", denom: "ahbr", memo: "",
  receiver: "cosmos1sam…", sender: "harbor1remi…",
}));

const commitment = sha256(concat([
  numberToBytes(1790000600000000000n, { size: 8 }), // timeout ns
  numberToBytes(0n, { size: 8 }),   // timeout revision number
  numberToBytes(0n, { size: 8 }),   // timeout revision height
  sha256(data, "bytes"),            // hash of the packet data
]));
// stored on harbor-1 under the key
// commitments/ports/transfer/channels/channel-0/sequences/1

// the token Sam receives on the Hub (channel-1100 is hypothetical)
const voucher = "ibc/" + sha256(
  stringToBytes("transfer/channel-1100/ahbr"),
).slice(2).toUpperCase();
```

一步一步来：① `harbor-1` 的转账模块把 2,500 HBR 托管起来，并存下承诺。② 它的验证者为下一个区块头签名，区块头承诺了新的 app hash。③ 一个中继者向 Hub 提交 `MsgUpdateClient`（区块头和签名）和 `MsgRecvPacket`（数据包和默克尔证明）。④ Hub 的轻客户端检查签名和证明，从收到的数据包重新计算承诺，转账模块铸造 2,500 个名为 `ibc/277C…20BD` 的凭证。⑤ Hub 写下确认；中继者把它带回去，`harbor-1` 删除承诺。如果超时之前没有人送达，任何人都可以向 `harbor-1` 证明 Hub 从未收到这个数据包，托管的代币随即退回。真实的代币也按同一条规则命名：Osmosis 上的 ATOM 凭证 `ibc/27394FB092D2ECCD56123C74F36E4C1F926001CEADA9CA97EA622B25F41E5EB2`，恰好就是 `transfer/channel-0/uatom` 的 SHA-256。

::demo[appchains-ibc]

链 B 检查一个区块头要花多少？大致是：为凑够三分之二所需的每个验证者各验一次签名：

$$
C_{\text{header}} \approx m \cdot c_{\text{sig}}, \qquad m = \left\lfloor \tfrac{2n}{3} \right\rfloor + 1 \ \text{(equal power)}
$$

其中 \(m\) 是必须验证的签名数，\(n\) 是对方链的验证者数，\(c_{\text{sig}}\) 是在验证方链上检查一个 ed25519 签名的成本。在 Cosmos 链之间，这很便宜：一条有 180 个验证者的链，\(m = 121\) 次原生 ed25519 检查，CPU 时间远不到一秒。在以太坊上就不是这样了：以太坊没有 ed25519 预编译合约（签名类预编译只覆盖 secp256k1 的 `ecrecover`、Fusaka 之后的 P-256 和 Pectra 之后的 BLS12-381），用 EVM 代码做 121 次检查贵得无法承受。解决办法是去验证“验证过程”的证明：链下的证明者检查这些签名，以太坊上的合约只检查一个简洁证明。SP1 用 Groth16 包装后的证明，验证约需 270,000 Gas（SP1 文档）——按安静日子 0.074 gwei 的 L1 费用，就是 \(270{,}000 \times 0.074 = 19{,}980\) gwei，按示意价 2,700 美元/ETH 约 0.05 美元。**IBC v2（“Eureka”）**正是这样上线的：它去掉了连接和通道握手，好适配按 Gas 计费的链，于 2025 年 4 月 10 日在以太坊和 Cosmos 之间上线，经由 Cosmos Hub 路由，用 Succinct 的 SP1 证明来做轻客户端验证，据报道手续费不到 1 美元。

> [!DEEP] 跳跃验证与信任期
> 一个离线了一段时间的轻客户端，不必检查中间的每一个区块头。CometBFT 的轻客户端可以直接跳到一个新区块头，条件是：它上次信任的验证者中，持有超过三分之一投票权的人也签了这个新区块头——至少有一个诚实验证者为这次跳跃担保——并且新验证者集合中超过三分之二签了名。这只在一个比解绑期短的**信任期**内有效（Hub 的解绑期是 21 天）：过了信任期，签过假历史的验证者可能早已取回质押，罚没就吓不住他们了。

### ③ 跨链安全（Interchain Security），以及 2026 年 9 月的 Cosmos Hub

多年来，Cosmos Hub 一直尝试出租自己的安全。**跨链安全**（Interchain Security）以“复制安全”（Replicated Security）的名义于 2023 年 3 月 15 日上线（Hub v9“Lambda”）：Hub 的验证者同时验证 Neutron（2023 年 5 月）、Stride（2023 年 7 月）等**消费者链**，消费者链向 ATOM 质押者支付费用。Neutron 在 2025 年 4 月离开。2026 年 2 月 20 日，Cosmos Labs 宣布逐步关停，理由是找不到产品与市场的契合点；Gaia v27 在 2026 年 3 月禁止新的消费者链加入，**Gaia v28（第 1052 号提案，2026 年 9 月）删除了提供方模块**。Hub 不再为任何别的链提供安全。

> [!WARN] 2026 年 9 月 22 日：邻链遭袭，波及 Hub
> 一名攻击者通过 Neutron 的治理夺取了管理员权限，并把偷来的 ATOM 转到了 Cosmos Hub。Hub 的验证者**在第 33,086,741 个区块暂停了 Hub**，并以 Gaia v28.3.0 重新启动，附带一个补丁，把 **1,227,121 枚 ATOM** 转进一个由验证者持有的 4-of-6 恢复多签。Cosmos Labs 表示：“Cosmos Hub 上不存在漏洞。”（Cosmos 论坛，2026 年 9 月 24 日。）

仔细读这段话。IBC 完全按设计工作：Hub 的轻客户端正确地验证了 Neutron 链确实授权了这些转账。失守的是 Neutron 的治理，而 IBC 忠实地把后果送了过来。**轻客户端证明的是对方链做了什么决定，而不是这个决定做得对不对**——每一条通过 IBC 接收资产的链，都会从资产来源链那里继承一部分治理风险。随后 Hub 的应对，用的正是我们在 [[move-chains]] 里 Sui 冻结 Cetus 资金时见过的那种社会权力：验证者协调一致，停下链，在没有持有人密钥的情况下挪走资金。支持者看到的是被盗资金几天之内就被追回；批评者看到的是一个枢纽凭验证者的约定改写余额的先例。

截至 2026 年 9 月 27 日 Hub 自身的状况：gaia v28.3.0，运行在 CometBFT v0.38.x 上，ibc-go v10.7.0；最多 180 个验证者；21 天解绑期；没有 EVM。ATOM 的通胀率在 7% 到 10% 之间浮动，目标是让 67% 的供应量处于质押状态；由于只有约 63% 被质押，通胀停在 10% 的上限，总量约 5.329 亿枚 ATOM。一项代币经济重新设计正在进行，但尚未落地任何内容。周边生态也在变薄：Osmosis 曾是 Cosmos 的 DEX 中心，2022 年 3 月锁仓 18.3 亿美元，如今约 1,160 万美元，而把它并入 Hub 的提案在 2026 年 4 月被否决；Circle 正在逐步停止 Noble（Cosmos 的原生 USDC 发行链）上的 USDC，旧版 CCTP 的支持在 2026 年 10 月 31 日至 12 月 1 日之间结束；Sei 则在 2026 年 7 月彻底关闭了 IBC，走向只支持 EVM（见 [[parallel-evms]]）。

### ④ Polkadot：把共享安全当作一项服务

Polkadot 的出发点正好相反：一组验证者保护许多条链。**中继链**上的验证者检查每条接入链的区块（这些链叫平行链，Polkadot 现在也称之为 Rollup），并保证它们的数据可用，于是一条小链不必招募自己的验证者，就能得到整个验证者集合的保护。**Polkadot 2.0** 包含三项改动，到 2025 年底都已上线，它们重塑了各条链租用这项服务的方式：

- **敏捷核心时间**（Agile Coretime）取代了平行链插槽拍卖和众贷（已于 2024 年 3 月取消）。一条链可以按 28 天的区域购买**批量核心时间**（以 NFT 形式出售），也可以**按需**逐块付费。2024 年 9 月 19 日在 Polkadot 上线。
- **异步支持**（async backing，Polkadot 上 2024 年 4–5 月启用）把平行链出块时间从 12 秒缩短到 6 秒，每个区块的执行时间从 0.5 秒提高到 2 秒。
- **弹性扩容**（elastic scaling，2025 年 10 月 23 日上线）让一条链可以同时使用多个核心。

$$
B = c \cdot \frac{t_{\text{exec}}}{t_{\text{block}}}
$$

其中 \(B\) 是一条链的区块空间，以“每秒墙钟时间里有多少秒执行时间”计，\(c\) 是它租用的核心数，\(t_{\text{exec}}\) 是每个区块允许的执行时间，\(t_{\text{block}}\) 是出块时间。异步支持之前，\(B = 1 \times 0.5/12 \approx 0.042\)；之后，\(B = 1 \times 2/6 \approx 0.33\)——多了八倍，与 Polkadot 维基的说法一致。租三个核心时，\(B = 3 \times 2/6 = 1.0\)：每秒都有整整一秒的执行时间，以 2 秒一块的形式交付。

余额、质押和治理在 2025 年 11 月 4 日从中继链迁到了 **Polkadot Hub**，截至 2026 年 9 月那里选出 600 个验证者；自 2026 年 1 月起，Hub 还通过 `pallet_revive` 运行智能合约，后端有两个：不做改动的 EVM（REVM），以及 PolkaVM——一台 RISC-V 虚拟机，Solidity 经 `resolc` 编译器到达它——两者都提供以太坊的 JSON-RPC 接口。

代币也变了。**第 1710 号公投**（2025 年 9 月 14 日确认，81.1% 赞成）给 DOT 设了 21 亿枚的上限，用分阶梯的发行取代了过去每年固定 1.2 亿枚：每两年，把年发行量重设为“上限之下剩余空间”的 13.14%（这是我们对公投条文的解读，下面两个有日期的数字与之吻合）。

$$
I = 0.1314 \times \left(S_{\max} - S_{\text{step}}\right)
$$

其中 \(I\) 是到下一个台阶之前的年发行量，\(S_{\max} = 2{,}100\)M DOT 是上限，\(S_{\text{step}}\) 是台阶生效时的供应量。第一个台阶（2026 年 3 月 14 日）把发行削减了约 53.6%，从每年 1.2 亿降到约 5,570 万 DOT，由此可推出 \(S_{\text{step}} \approx 2{,}100 - 55.7/0.1314 \approx 1{,}676\)M。这与 2026 年 9 月 27 日测得的约 17.05 亿供应量一致（\(1{,}676 + 55.7 \times 0.54 \approx 1{,}706\)M，由这两个带日期的事实推算而来）。如果规则不变，2028 年的下一个台阶将给出 \(0.1314 \times (2{,}100 - 1{,}787) \approx 41\)M DOT 的年发行量。

再往后是 **JAM**（Join-Accumulate Machine），计划作为中继链的继任者：平行链将成为 RISC-V 虚拟机上众多“服务”中的一种，DOT 仍是原生代币。它的灰皮书在 2026 年 6 月 3 日更新到 v0.8.0；**截至 2026 年 9 月，JAM 尚未上主网**，关于上线日期的说法都未经核实。

### ⑤ 其他路线：Avalanche L1、应用 Rollup 与主权 Rollup

**Avalanche L1。** Etna 升级（2024 年 12 月 16 日）把 Avalanche 的“子网”变成了 **Avalanche L1**（ACP-77）：它们的验证者不再需要质押 2,000 AVAX 或验证主网络，而是持续向 P 链支付至少每秒 512 nAVAX 的费用。每个验证者每 30 天：\(512 \times 10^{-9}\ \text{AVAX/s} \times 2{,}592{,}000\ \text{s} \approx 1.33\) AVAX。一条有 5 个验证者的 Harbor L1，每月要付约 6.6 AVAX 的协议费用——但它的安全仍然只取决于自己的验证者质押了多少，和第 ① 部分完全一样。Avalanche 的共识和它 2026 年 9 月的 Helicon 升级，见 [[other-networks]]。

**以太坊上的应用 Rollup。** 一个应用可以用 OP Stack 或 Arbitrum 技术栈（Orbit 现在的文档名称是“Arbitrum 链”）运行自己的 Rollup：排序器和手续费规则都是自己的，数据和证明则在以太坊上结算（见 [[l2-landscape]]）。**Robinhood Chain** 基于“Arbitrum Dedicated Blockchains”构建，用于代币化股票，2026 年 7 月 1 日向公众开放主网，到 9 月 27 日约有 28.8 亿美元；L2BEAT 甚至还没有把它评为阶段 0——欺诈证明只限两个白名单主体，而且交易过滤可能拦下强制交易。**Lighter** 是一条专门做永续合约的应用 ZK Rollup，2025 年 10 月上线，产生了 L2BEAT 所追踪全部交易的约 70%。**Unichain** 是 Uniswap 的 Rollup，处于 L2BEAT 阶段 1。它的吸引力在于“控制权 + 以太坊结算”；代价是要自己运行排序器，而且在达到阶段 1 之前，用户要信任你的升级密钥。

**建在 Celestia 上的主权 Rollup。** Celestia（2023 年 10 月 31 日主网测试版上线，本身基于 Cosmos SDK 和 CometBFT 的分叉）负责排序和存储数据：6 秒一个区块，最大 32 MB。**主权 Rollup** 把区块发布到那里，但在任何地方都没有结算合约；它自己的节点读取数据、应用 Rollup 的规则，所以有效性——以及升级——都由 Rollup 自己的社区决定，就像一条 L1。截至 2026 年 9 月，Celestia 远未用满容量（只用了约 0.16%，其中 84% 来自 Eclipse），约有 2.64 亿美元的价值依赖于它。

各条链也会在模式之间迁移。Celo 在 2025 年 3 月 26 日离开自己的 L1，成为一条 OP Stack L2；Sei 放弃了 Cosmos 的 IBC 和 CosmWasm，改为只支持 EVM；dYdX 则反向而行，从 v3 时代的以太坊 L2，搬到了 v4 时代自己的 Cosmos 链（创世区块 2023 年 10 月 26 日，今天锁仓约 7,260 万美元）；Hyperliquid 则围绕自己的交易所建了一条 L1（见 [[hyperliquid]]）。

### ⑥ 怎么选：取舍三角与现状

<figure>
<svg viewBox="0 0 640 290" role="img" aria-label="应用链取舍三角，以及各种部署方式的位置">
<polygon points="320,30 80,250 560,250" class="fx-box2"/>
<text x="320" y="20" text-anchor="middle" class="fx-t-b">自主权</text>
<text x="70" y="272" text-anchor="middle" class="fx-t-b">共享安全</text>
<text x="630" y="272" text-anchor="end" class="fx-t-b">流动性与可组合性</text>
<circle cx="320" cy="72" r="7" class="fx-fill-orange"/><text x="332" y="76" class="fx-t">Cosmos 应用链</text>
<circle cx="300" cy="96" r="7" class="fx-fill-orange"/><text x="312" y="100" class="fx-t">Avalanche L1</text>
<circle cx="230" cy="150" r="7" class="fx-fill-blue"/><text x="242" y="154" class="fx-t">主权 Rollup</text>
<circle cx="180" cy="190" r="7" class="fx-fill-blue"/><text x="192" y="194" class="fx-t">Polkadot Rollup</text>
<circle cx="350" cy="205" r="7" class="fx-fill-green"/><text x="362" y="209" class="fx-t">以太坊上的应用 Rollup</text>
<circle cx="330" cy="238" r="7" class="fx-fill-green"/><text x="342" y="242" class="fx-t">Base 上的合约</text>
</svg>
<figcaption>图 3 · 取舍三角（定性示意，不是测量）。往“自主权”一角移动，就意味着放弃借来的安全、放弃现成的流动性，或者两者都放弃。Base 上的合约位于共享安全与流动性之间，几乎没有自主权；Cosmos 应用链位于自主权一角，另外两样都得自己挣。</figcaption>
</figure>

没有哪种设计能同时占据三个角。实际要问的，正是这一课末尾的决策工具里的那些问题：这个应用需要合约做不到的自定义执行或手续费规则吗？需要和以太坊 DeFi 在同一区块内组合吗？负载有多大、邻居有多吵？团队能 7×24 运维基础设施吗？必须控制谁能交易吗？有没有足够的价值可以质押——和这条链将要保管的价值相比够不够？

> [!FACT] 各应用链生态（截至 2026 年 9 月 27 日）
> - **Cosmos：** 链注册表列出 226 条处于运行状态的主网链；技术栈由 Cosmos Labs 维护（2025 年 9 月 4 日由 Interchain Labs 更名）。dYdX Chain 锁仓约 7,260 万美元，Osmosis 约 1,160 万美元，Cosmos Hub 的 DeFi 约 20 万美元。2026 年 8 月 24 日，Nesa 的一个 Cosmos EVM 漏洞被利用，损失约 5,000 万美元，资金经一座通往以太坊的跨链桥转出。
> - **Polkadot：** DOT 上限 21 亿枚，已发行约 17.05 亿；JAM 尚未上主网；最大的 DeFi 应用 Hydration 锁仓约 5,950 万美元；通往以太坊的 Hyperbridge 在 2026 年 4 月因一个证明验证漏洞损失约 250 万美元（在以太坊一侧凭空铸出 10 亿 DOT）。
> - **Avalanche：** Avalanche L1 的验证者每月约付 1.33 AVAX；Helicon 升级（2026 年 9 月 22 日）把主网络的最短质押期缩短到 48 小时。
> - **以太坊应用 Rollup：** 按价值或活跃度，Robinhood Chain（约 28.8 亿美元）、Lighter（约 14.1 亿美元）和 Unichain 是领先的应用专用 L2。

平衡地看：当一个应用需要共享链给不了的规则——内存里的订单簿、有自己排序器的受监管交易场所——并且有足够的用户和价值来保护它时，应用链是对的工具。对大多数应用而言，包括今天的 Harbor，代价占了上风：单薄的安全预算、需要跨链引入的流动性、以及运行一条链的负担。近来的趋势是双向的——Celo 和 Sei 向以太坊和 EVM 靠拢，而交易所纷纷搬上自己的链——这本身就说明，答案取决于应用，而不是潮流。

## @analogy
想象一条商业街和一座私人小岛。共享链上的合约，是繁华大街上的一间铺子：市政府定规矩、维持治安，顾客从一家店走到另一家不用出示护照——可隔壁铺子搞一场疯狂大促时，你的门口也被堵住了。应用链是一座私人小岛：法律你来写，渡轮时刻你来排，海滩清清静静。但海岸警卫队也得你来养，每位访客都要坐渡轮——也就是跨链桥——才能到你这里。

IBC 是岛与岛之间的外交邮件。每座岛都保存着另一座岛的官方印章登记册（轻客户端）。送信的信使可能是任何人，也可能是个骗子，他带着封好的信件；收信的岛拿印章和登记册核对，再拿信件内容和寄信方档案的核证副本核对。骗子信使可以把信弄丢，却永远伪造不了。Polkadot 是一个联邦，所有岛共用一支海岸警卫队，每座岛按巡逻时长交租（核心时间）。

类比失效的地方：真正的岛屿不能被暂停和倒带，链却可以——Cosmos Hub 的验证者在 2026 年 9 月正是这么做的。而且外交邮件只能证明一封信确实来自对方岛屿的政府，不能证明那个政府是合法的：当 Neutron 的治理被夺取时，IBC 忠实地送达了小偷的信。

## @misconceptions
- **“应用链更安全，因为上面没有别人。”** —— 隔离挡住的是吵闹的邻居，不是攻击者。安全来自质押：一条靠 60 万美元自家代币保护的链，约 20 万美元就能让它停摆。
- **“IBC 中继者是受信任的跨链桥运营方。”** —— 中继者是不被信任的信使。收信链的轻客户端自己检查签名和默克尔证明；中继者只能拖延或拒绝，超时后发送方会被退款。
- **“IBC 只连接 Cosmos 链。”** —— 自 2025 年 4 月 10 日起，IBC v2（“Eureka”）连接了以太坊和 Cosmos，经由 Cosmos Hub 路由，用 SP1 零知识证明来做轻客户端验证。
- **“Cosmos Hub 通过跨链安全保护消费者链。”** —— 已经不是了：2026 年 3 月起禁止新的消费者链加入，Gaia v28（2026 年 9 月）删除了提供方模块。
- **“Polkadot 的链要靠拍卖和众贷赢得插槽。”** —— 敏捷核心时间取代了拍卖和众贷；各条链按 28 天的区域或按需购买核心时间，弹性扩容还让一条链能用多个核心。
- **“主权 Rollup 在所有方面都继承了 DA 层的安全。”** —— Celestia 负责排序和存储数据；哪个状态有效，由 Rollup 自己的节点决定，没有结算合约来强制执行。

## @takeaways
- 应用链用借来的安全和现成的流动性，换取自主权、性能隔离和价值捕获——取舍三角里没有哪种设计能同时占据三个角。
- CometBFT 提供即时最终性，能容忍低于三分之一的拜占庭投票权；但一条 Cosmos 链以美元计的安全，是它自身质押价值的三分之一：质押 60 万美元的 Harbor 链，20 万美元就能让它停摆。
- IBC 通过轻客户端和不被信任的中继者连接各条链：一个超过三分之二签名的区块头、一个默克尔证明、一个重新计算的承诺；中继者能拖延，永远伪造不了。
- Cosmos Hub 在 2026 年终止了跨链安全，又在 2026 年 9 月因经由 Neutron 治理发起的攻击而停链打补丁——轻客户端证明的是对方链做了什么决定，而不是决定得对不对。
- Polkadot 通过核心时间出租共享安全（DOT 现已封顶 21 亿枚），Avalanche L1 按验证者付费，应用 Rollup 在以太坊上结算，主权 Rollup 只从 Celestia 借用数据层。

## @quiz
1. 链 B 接受来自链 A 的一个 IBC 数据包之前，B 的轻客户端要检查什么？
   - [ ] 送来数据包的中继者在不在批准名单上
   - [ ] 一个跨链桥运营方多签是否签了这个数据包
   - [x] A 超过三分之二的投票权签了区块头，并且一个默克尔证明表明数据包的承诺在 A 的状态里
   - [ ] A 的验证者是否同时也是 B 的验证者
   > B 只信任 A 的共识，并由自己的轻客户端来检查：区块头上的签名、针对区块头 app hash 的默克尔证明，以及从实际送达的数据包重新计算出的承诺。
2. 马洛里运行着两条链之间唯一的中继者，想破坏一笔转账。马洛里最坏能做什么？
   - [x] 拖延或拒绝中继，直到它超时，之后发送方会被退款
   - [ ] 修改数据包里的收款地址
   - [ ] 在接收链上多铸造一些凭证
   - [ ] 把数据包送达两次，让金额翻倍
   > 任何改动都会让承诺对不上，而且数据包带有序号，重放会失败。中继者负责送达，不负责信任——而且任何人都可以另外启动一个中继者。
3. 一条“Harbor 链”由 3,000 万枚质押的 HBR 保护，示意价格 0.02 美元。让它的最终性停摆大约要花多少钱？
   - [ ] 60 万美元
   - [ ] 40 万美元
   - [ ] 390 亿美元
   - [x] 20 万美元
   > 停摆需要超过三分之一的质押：\(\tfrac13 \times 30{,}000{,}000 \times \$0.02 = \$200{,}000\)。40 万美元是三分之二（足以最终确定任何东西）；60 万美元是全部；390 亿美元是攻击以太坊的成本。
4. 2026 年 9 月，Cosmos Hub 上发生了什么？
   - [ ] Hub 的 IBC 代码里有个漏洞，让攻击者凭空铸造了 ATOM
   - [x] 一名攻击者夺取了 Neutron 的治理并把偷来的 ATOM 转到 Hub 后，验证者在第 33,086,741 个区块暂停了 Hub，以 Gaia v28.3.0 重启，并把 1,227,121 枚 ATOM 转进一个 4-of-6 恢复多签
   - [ ] 跨链安全因 Hub 验证者在 Neutron 上双签而罚没了他们
   - [ ] 经过治理投票，Hub 与 Osmosis 合并了
   > Cosmos Labs 表示 Hub 上没有漏洞；攻击来自 Neutron 的治理，IBC 把后果送了过来。追回靠的是验证者协调的停链和补丁，而跨链安全早已被移除。
5. Polkadot 的敏捷核心时间取代了什么？
   - [x] 平行链插槽拍卖和众贷——各条链现在按 28 天的区域购买批量核心时间，或按块按需付费
   - [ ] 中继链的验证者，他们被 JAM 取代了
   - [ ] DOT 质押，它被转成了核心时间 NFT
   - [ ] 异步支持，它被回滚了
   > 核心时间把在拍卖中赢得的多年插槽租约，变成了一个买卖执行时间的市场。异步支持和弹性扩容是 Polkadot 2.0 的另外两项改动，而 JAM 尚未上主网。
6. 一款游戏发布了一条把区块发到 Celestia 的主权 Rollup。这条游戏链的哪个状态有效，由谁决定？
   - [ ] Celestia 的验证者，他们执行 Rollup 的交易
   - [ ] 以太坊上的一个结算合约
   - [x] Rollup 自己的节点，把它的规则应用到在 Celestia 上排好序的数据上
   - [ ] 运行排序器的人，而且无从核查
   > Celestia 只提供排序和数据可用性。没有结算合约，有效性——以及升级——由 Rollup 自己的节点和社区决定，和 L1 很像；因为数据是可用的，任何人都能核查。

## @further
- [IBC 文档（Cosmos）](https://docs.cosmos.network/ibc/) —— 轻客户端、数据包、确认以及 IBC v2。
- [CometBFT（GitHub）](https://github.com/cometbft/cometbft) —— Cosmos 应用链背后的共识引擎，附轻客户端规范。
- [Cosmos 论坛：2026 年 9 月的 Hub 事件](https://forum.cosmos.network/t/17364) —— 维护者亲自讲述停链、补丁和恢复多签。
- [Polkadot 维基：Polkadot 2.0](https://wiki.polkadot.com/learn/learn-polkadot-2/) —— 异步支持、敏捷核心时间和弹性扩容。
- [Polkadot 第 1710 号公投](https://polkadot.subsquare.io/referenda/1710) —— 把 DOT 封顶在 21 亿枚的那次投票。
- [ACP-77：重塑子网](https://github.com/avalanche-foundation/ACPs/blob/main/ACPs/77-reinventing-subnets/README.md) —— Avalanche 子网怎样变成按验证者持续付费的 L1。
- [Celestia：主网上线](https://blog.celestia.org/celestia-mainnet-is-live/) —— 主权 Rollup 背后的数据可用性链。

## @next
这一阶段比较的是设计；下一阶段巡礼那些靠这些设计赢得了真实用户的网络。第一站比以太坊还老：XRP 账本，2012 年起运行至今，没有挖矿，也没有质押——每台服务器自己选择听哪些验证者的。这样怎么可能达成一致？[[xrp-ledger]] 开启这趟巡礼。
