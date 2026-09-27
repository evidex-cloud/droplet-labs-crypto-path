---
id: near
prereqs: chainlink, intents, signatures, account-abstraction
demo: near
---

# NEAR：分片、链签名与意图

## @hook
萨姆不该每调一次帆都得点一下钱包弹窗。在 NEAR 上，萨姆可以交给游戏一把钥匙：只能调用这个游戏、只能调两个函数、最多烧掉 0.25 NEAR 的 Gas——而同一个账户，借助一个签名网络，还能控制一个比特币地址。限定权限的密钥、十个分片和一个签名网络，是怎样装进同一条链的？

## @bridge
在 [[chainlink]] 里，一组节点替合约给报告签名；在 [[intents]] 里，用户说出想要的结果，由求解器竞价完成；在 [[account-abstraction]] 里，以太坊事后才给账户加上限定权限的密钥。NEAR 把这些想法直接做进了底层：带可读名字、密钥可分权限的账户；切成多个分片、验证者不必存下全部状态也能检查的链；替其他链签名的 MPC 网络；还有一个意图交易场所。这一课落在第 ③ 个观念：所有权——谁能在什么条件下动什么；同时落在第 ② 个观念：验证——分片链和签名委员会怎样保持可检查。

## @intuition
先从账户说起。以太坊的账户是一个 20 字节的哈希，比如 `0x427a…9081`；NEAR 的账户可以是一个名字：`sam.near`，或者挂在 Harbor 自己账户下的合约 `game.harbor.near`。名字不只是装饰。账户是一个对象，里面有余额、可选的合约代码、存储，以及**一串密钥**，每把密钥各有自己的权限。

密钥分两种：

- **全权密钥**（full-access key）什么都能做：转 NEAR、部署代码、增删密钥、删除账户。它是家门钥匙。
- **函数调用密钥**（function-call key）只能调用一个指定的合约，还可以只限其中几个方法；它不能转出 NEAR，并可带一笔允许它烧掉的 **Gas 额度**（allowance）。它是代客泊车钥匙：能发动车子，但打不开手套箱，也不能把你的积蓄开出停车场。

> [!REMI] 给游戏一把钥匙，而不是给钱包
> 雷米在研究 Harbor 如果跑在 NEAR 上会怎样。萨姆登录时，游戏请萨姆的钱包给 `sam.near` 添加一把函数调用密钥：接收方 `game.harbor.near`，方法 `trim_sail` 和 `move_boat`，额度 **0.25 NEAR**。游戏把这把钥匙留在浏览器里。如果每次操作按底价 0.0001 NEAR/Tgas 烧 5 Tgas，一次操作花 \(5 \times 0.0001 = 0.0005\) NEAR，这笔额度够 \(0.25 / 0.0005 = 500\) 次操作——全程没有一个弹窗。买船或转钱仍然需要萨姆的全权密钥和一次确认。

> [!THINK] 马洛里从萨姆的浏览器里偷走了这把函数调用密钥。马洛里最多能做什么？
> 先猜，再点开答案。
> ---
> 以萨姆的名义在 `game.harbor.near` 上调用 `trim_sail` 和 `move_boat`，直到 0.25 NEAR 的额度烧完。马洛里转不走萨姆的 NEAR，调不了别的合约，加不了密钥，也碰不到账户本身。剩下的风险藏在游戏自己的方法里：如果 `move_boat` 能把船交给另一个玩家，泄露的钥匙也能。**限定范围的密钥把损失封顶在范围之内——所以设计范围、以及范围背后的方法时，要把这一点想清楚。**

再看链本身。NEAR 把状态切成**分片**（shard）——截至 2026 年 9 月共 10 个——并行处理。每个区块里每个分片各有一个**区块片**（chunk），就像一家超市开了十条收银通道，每 0.6 秒每条通道打出一张小票。让这一切仍然可以检查的诀窍是**无状态验证**：大多数验证者检查一个区块片时，用的是它碰过的那一小包状态（*状态见证*，state witness），而不是存下整个分片。

最后，NEAR 还往外伸手。**链签名**（Chain Signatures）让一个 NEAR 账户控制比特币、以太坊、Solana 等链上的地址：这些地址的密钥只以碎片形式分散在一个签名节点网络里，由 NEAR 上的合约请它们签名。**NEAR Intents** 则是一个意图交易场所：用户或智能体说出想要的兑换，求解器竞相完成，由 NEAR 上的合约结算。

这一课拆成六块：

- ① 账户与访问密钥
- ② Nightshade：分片、区块片与无状态验证
- ③ 手续费、30% 返还与存储质押
- ④ NEAR 代币：通胀、质押与治理
- ⑤ 链签名：一个账户，多条链
- ⑥ 意图、AI 与现状（2026 年 9 月）

## @mechanics

### ① 账户与访问密钥

一笔 NEAR 交易写明 `signer_id`（谁签名）、`public_key`（用签名者的哪把钥匙）、这把钥匙的 `nonce`、`receiver_id`（动作作用于哪个账户）、一个近期的 `block_hash`（让交易会过期），以及一串**动作**：`CreateAccount`、`DeployContract`、`FunctionCall`、`Transfer`、`Stake`、`AddKey`、`DeleteKey`、`DeleteAccount`。密钥通常用 ed25519，和 Solana 一样（也支持 secp256k1）。

雷米那一段里添加游戏密钥，就是萨姆用全权密钥签的一个 `AddKey` 动作：

```json
{
  "signer_id": "sam.near",
  "receiver_id": "sam.near",
  "actions": [{
    "AddKey": {
      "public_key": "ed25519:…game session key…",
      "access_key": {
        "nonce": 0,
        "permission": { "FunctionCall": {
          "allowance": "250000000000000000000000",
          "receiver_id": "game.harbor.near",
          "method_names": ["trim_sail", "move_boat"]
        }}
      }
    }
  }]
}
```

金额是以最小单位 **yoctoNEAR** 写的字符串：

$$
1\ \text{NEAR} = 10^{24}\ \text{yoctoNEAR}, \qquad 0.25\ \text{NEAR} = 0.25 \times 10^{24} = 2.5 \times 10^{23}\ \text{yoctoNEAR}
$$

这 24 位小数相当于 ETH 的 18 位（wei）。运行时每次使用函数调用密钥都会检查：接收方必须等于 `receiver_id`；方法必须在 `method_names` 里（空列表表示该合约的任意方法）；Gas 花费必须放得进剩余额度；交易不能附带 NEAR。每把钥匙有自己的 nonce，所以游戏密钥和钱包密钥永远不会撞车。

> [!DEEP] 1 yoctoNEAR 的小技巧
> 既然函数调用密钥不能附带存款，合约就反过来用“存款”来要求全权。同质化代币标准里的 `ft_transfer` 要求恰好附带 **1 yoctoNEAR**（\(10^{-24}\) NEAR，一文不值）。泄露的会话密钥附不上它，所以即便 `ft_transfer` 在它的方法列表里，也转不走代币；用全权密钥签名的钱包则可以。Harbor 的 `sell_boat` 也该加上同样的门槛。

和以太坊比一比。以太坊的 EOA 只有一把掌握全部权力的钥匙，限定权限的“会话密钥”要靠智能账户（[[account-abstraction]]）才能实现。NEAR 上每个账户在协议层面本来就是那种智能账户——这也是为什么 NEAR 账户换钥匙不必换名字。

### ② Nightshade：分片、区块片与无状态验证

**Nightshade** 是 NEAR 的分片设计。链上只有一条区块序列；每个区块为每个分片包含一个**区块片**，由该分片的**区块片生产者**（chunk producer）产出。2026 年 9 月 27 日从实时 RPC 读到的数字：协议版本 **86**，**10 个分片**，每个纪元（epoch）**43,200 个区块**，**417 个验证者**，质押约 **5.415 亿 NEAR**。协议 86（2026 年 7 月 20 日起投票）稳定了**动态重分片**：分片的状态长得太大时会自动一分为二（near.org 上仍写着 9 个分片）。

速度：10 万个区块用了 59,001 秒，约 **每块 0.59 秒**；near.org 宣传的是 **600 毫秒出块、1.2 秒最终确定**。所以一个纪元约 \(43{,}200 \times 0.59 \approx 25{,}500\) 秒，大约 7 小时。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="一个 NEAR 区块：每个分片一个区块片，无状态的区块片验证者，以及一张跨分片回执">
<defs><marker id="near-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="160" y="18" text-anchor="middle" class="fx-t-b">区块 N</text><text x="500" y="18" text-anchor="middle" class="fx-t-b">区块 N+1（约 0.6 秒后）</text>
<rect x="20" y="28" width="280" height="150" rx="10" fill="none" class="fx-line-muted fx-dash"/><rect x="360" y="28" width="280" height="150" rx="10" fill="none" class="fx-line-muted fx-dash"/>
<rect x="36" y="40" width="248" height="26" rx="6" class="fx-box"/><text x="160" y="58" text-anchor="middle" class="fx-t">区块片 · 分片 0</text>
<rect x="36" y="72" width="248" height="26" rx="6" class="fx-hl"/><text x="160" y="90" text-anchor="middle" class="fx-t">区块片 · 分片 1（sam.near）</text>
<rect x="36" y="104" width="248" height="26" rx="6" class="fx-box"/><text x="160" y="122" text-anchor="middle" class="fx-t">区块片 · 分片 2</text>
<text x="160" y="150" text-anchor="middle" class="fx-t-sm">…… 每个分片一个区块片，共 10 个</text>
<rect x="376" y="40" width="248" height="26" rx="6" class="fx-box"/><text x="500" y="58" text-anchor="middle" class="fx-t">区块片 · 分片 0</text>
<rect x="376" y="72" width="248" height="26" rx="6" class="fx-box"/><text x="500" y="90" text-anchor="middle" class="fx-t">区块片 · 分片 1</text>
<rect x="376" y="104" width="248" height="26" rx="6" class="fx-ok"/><text x="500" y="122" text-anchor="middle" class="fx-t">区块片 · 分片 2（game.harbor.near）</text>
<text x="500" y="150" text-anchor="middle" class="fx-t-sm">…… 每个分片一个区块片，共 10 个</text>
<path d="M284,85 C330,85 330,117 374,117" fill="none" class="fx-line-hl" marker-end="url(#near-ah)"/><text x="330" y="140" text-anchor="middle" class="fx-t-hl">回执</text>
<rect x="36" y="196" width="280" height="42" rx="8" class="fx-box2"/><text x="176" y="214" text-anchor="middle" class="fx-t-b">区块片生产者</text><text x="176" y="230" text-anchor="middle" class="fx-t-sm">保存本分片的完整状态</text>
<rect x="364" y="196" width="296" height="42" rx="8" class="fx-blue"/><text x="512" y="214" text-anchor="middle" class="fx-t-b">区块片验证者</text><text x="512" y="230" text-anchor="middle" class="fx-t-sm">只凭状态见证检查区块片</text>
<line x1="176" y1="194" x2="168" y2="160" class="fx-line fx-dash" marker-end="url(#near-ah)"/>
<line x1="512" y1="194" x2="504" y2="160" class="fx-line fx-dash" marker-end="url(#near-ah)"/>
</svg>
<figcaption>图 1 · 萨姆的交易在区块 N 里于分片 1 执行；它对 <code>game.harbor.near</code>（位于分片 2）的调用变成一张回执，在区块 N+1 里执行。区块片生产者保存分片状态；区块片验证者只凭状态见证检查区块片。注意：跨分片调用要多等一个区块，而且和第一步不是原子的。</figcaption>
</figure>

对开发者来说，这有两个后果。

**吞吐量按分片叠加。** 粗略地说：

$$
T_{\text{chain}} \approx k \times T_{\text{shard}} \times (1 - c_{\times})
$$

其中 \(k\) 是分片数，\(T_{\text{shard}}\) 是一个分片每秒处理的交易数，\(c_{\times}\) 是跨分片工作吃掉的容量比例（一张回执既占发出方的区块片，也占接收方的区块片）。取 \(k = 10\)、示意值 \(T_{\text{shard}} = 1{,}000\)、\(c_{\times} = 0.2\)，得 \(T_{\text{chain}} \approx 8{,}000\) 笔/秒——而某个分片变热时，动态重分片会把 \(k\) 调大。

**跨分片调用是异步的。** 一个分片上的账户调用另一个分片上的合约，会变成一张在之后区块里执行的**回执**（receipt）。第二步失败时，第一步*不会*自动回滚；合约必须在回调里自己处理。这是并行的代价，TON 的异步消息（[[other-networks]]）也做了同样的取舍。相比之下，以太坊单线程执行，一笔涉及多个合约的交易要么全成、要么一起回滚。

**无状态验证**让很多验证者都能参与检查，却不必每人存下每个分片。排名靠前的验证者负责出块、出区块片并保存状态；**区块片验证者**（排名前 100 以外的验证者）拿到一个区块片和一份*状态见证*——它碰过的那部分状态和默克尔证明——然后重新执行。验证者席位价格的下限是 **25,500 NEAR**。2026 年 NEAR 还提出了“Nightshade 3.0”方向：把共识和执行分开，并加一个由 **7 个许可制验证者**运行、通过 TEE 桥接的**私有分片**，作为“机密意图”（Confidential Intents）的基础——这是一个许可制的例外，值得直说。

### ③ 手续费、30% 返还与存储质押

NEAR 的 Gas 以 **Tgas**（\(10^{12}\) gas）计，1 Tgas 大约相当于 1 毫秒的计算。价格下限是 **每 Tgas 0.0001 NEAR**，价格随需求每块最多变动 ±1%。由此有两条不寻常的规则。

**合约能拿到自己烧掉的 Gas 的 30%。** 你的合约代码运行时，它烧掉的 Gas 有 30% 记入合约账户；其余部分，以及所有其他手续费，都被燃烧。这是协议内置的开发者分成，由协议而不是代币补贴来支付。

**存储靠锁定付费，而不是靠手续费。** 每个账户必须按它存储的字节数保留相应余额：

$$
\text{locked NEAR} = \text{bytes} \times 10^{19}\ \text{yocto} = \frac{\text{bytes}}{100{,}000}\ \text{NEAR}
$$

其中常数“每字节 \(10^{19}\) yoctoNEAR”（已在链上实测确认）意味着**每 100 KB 锁 1 NEAR**。这些 NEAR 并没有花掉：删掉数据，它们就重新可用。合约通常要求用户注册时附带一笔存储押金（存储管理标准 NEP-145），免得一个重度用户让合约替所有人买单。

> [!EXAMPLE] Harbor 在 NEAR 上要锁多少、能挣多少
> 假设游戏合约代码 300 KB，5,000 位玩家每人一条 200 字节的记录。代码：\(300{,}000 / 100{,}000 = 3\) NEAR。玩家：\(5{,}000 \times 200 = 1{,}000{,}000\) 字节，即 10 NEAR，每位玩家 0.002 NEAR。合计锁定 13 NEAR，删除数据即可取回。如果玩家每天操作 20,000 次、每次 5 Tgas，按底价合约每天烧掉 \(20{,}000 \times 5 \times 0.0001 = 10\) NEAR 的 Gas，其中 \(0.3 \times 10 = 3\) NEAR 记入合约。

换成你自己的数字试试：

::demo[near-storage]

### ④ NEAR 代币：通胀、质押与治理

NEAR 创世时有 10 亿枚；2026 年 9 月 27 日供应量约 **13.07 亿**（CoinGecko）。新币来自支付给验证者的通胀；手续费除了给合约的 30%，全部燃烧。

2025 年 10 月，nearcore **2.9.0**（协议 81；2025 年 10 月 28 日起投票，需超过 80% 的质押同意才能生效）把最高通胀率**从 5% 降到 2.5%**。推动这次调整的是 HOT 的 DAO 发起的社区投票（“91% 赞成”）。实时配置显示 `max_inflation_rate` = 1/40，`protocol_reward_rate` = 0：没有金库分成。作为上限，质押者的收益率约为

$$
y \approx \frac{i}{s} = \frac{2.5\%}{541.5 / 1{,}307} = \frac{2.5\%}{0.414} \approx 6.0\%
$$

其中 \(i\) 是年通胀率，\(s\) 是被质押的供应量占比。这是毛收益，未扣验证者佣金，也没算验证者漏做职责的影响；发布说明里给出的估计是：若一半供应量被质押，预期收益约 4.75%（未扣这些损耗前是 \(2.5\% / 0.5 = 5\%\)）。一年最多新增 \(0.025 \times 13.07\text{亿} \approx 3{,}270\text{万}\) NEAR。经济参数正在转交给“House of Stake”治理。**Bitwise NEAR ETF（NRR）**于 2026 年 9 月 24 日提交 8-A 表，Grayscale 于 2026 年 1 月 20 日为其 Near Trust 提交了 S-1。

### ⑤ 链签名：一个账户，多条链

谁能为比特币地址的密钥造出有效签名，谁就控制这个地址。链签名把这种权力交给一个 NEAR 账户，却不让任何人持有这把密钥。流程是：

1. `remi.near` 调用 MPC 签名合约，附上载荷（比如一笔比特币交易的哈希）和一个**路径**字符串，比如 `"bitcoin-1"`。
2. 合约根据**调用者账户**和路径推导出要用哪把密钥。比特币上的地址也是这样推导出来的，所以别人的账户没法为雷米的地址索要签名。
3. **MPC 网络**的每个节点持有根密钥的一份份额。至少 \(t\) 个（共 \(n\) 个）节点合作运行门限签名协议，交回一个签名——没有哪个节点见过完整的密钥。
4. 任何人拿着签好的交易广播到比特币网络。比特币看到的，就是一个普通地址的普通签名。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="链签名：NEAR 账户请 MPC 网络为一笔比特币交易签名">
<defs><marker id="near-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="14" y="70" width="120" height="50" rx="8" class="fx-hl"/><text x="74" y="92" text-anchor="middle" class="fx-t-b">remi.near</text><text x="74" y="109" text-anchor="middle" class="fx-t-sm">sign(交易哈希, 路径)</text>
<rect x="170" y="70" width="140" height="50" rx="8" class="fx-box"/><text x="240" y="92" text-anchor="middle" class="fx-t-b">签名合约</text><text x="240" y="109" text-anchor="middle" class="fx-t-sm">密钥 = f(账户, 路径)</text>
<rect x="346" y="20" width="170" height="150" rx="12" fill="none" class="fx-line-blue fx-dash"/><text x="431" y="190" text-anchor="middle" class="fx-t-blue">MPC 网络：任意 t 个（共 n 个）</text>
<circle cx="386" cy="56" r="17" class="fx-blue"/><text x="386" y="61" text-anchor="middle" class="fx-t-sm">#1</text>
<circle cx="446" cy="50" r="17" class="fx-blue"/><text x="446" y="55" text-anchor="middle" class="fx-t-sm">#2</text>
<circle cx="480" cy="100" r="17" class="fx-blue"/><text x="480" y="105" text-anchor="middle" class="fx-t-sm">#3</text>
<circle cx="430" cy="138" r="17" class="fx-box2"/><text x="430" y="143" text-anchor="middle" class="fx-t-sm">#4</text>
<circle cx="378" cy="112" r="17" class="fx-box2"/><text x="378" y="117" text-anchor="middle" class="fx-t-sm">#5</text>
<rect x="552" y="70" width="116" height="50" rx="8" class="fx-btc"/><text x="610" y="92" text-anchor="middle" class="fx-t-b">比特币</text><text x="610" y="109" text-anchor="middle" class="fx-t-sm">普通签名</text>
<line x1="134" y1="95" x2="168" y2="95" class="fx-line" marker-end="url(#near-ah2)"/>
<line x1="310" y1="95" x2="356" y2="95" class="fx-line" marker-end="url(#near-ah2)"/>
<line x1="506" y1="95" x2="550" y2="95" class="fx-line-btc" marker-end="url(#near-ah2)"/><text x="528" y="86" text-anchor="middle" class="fx-t-sm">σ</text>
</svg>
<figcaption>图 2 · 链签名。签名合约把每把派生密钥绑定到调用它的 NEAR 账户；在这张示意图里，五个节点中任意三个（蓝色）就能产出签名，完整的密钥从不在任何一处出现。比特币分辨不出区别——这正是目的，也正是风险：谁控制了 \(t\) 个节点，谁就控制了所有派生地址。</figcaption>
</figure>

门限的想法来自 Shamir：把秘密 \(s\) 藏成一个 \(t - 1\) 次随机多项式的常数项，给第 \(j\) 个节点点值 \(f(j)\)：

$$
f(x) = s + a_1 x + \dots + a_{t-1} x^{t-1}, \qquad s = f(0) = \sum_{j \in S} f(j) \prod_{m \in S,\, m \ne j} \frac{m}{m - j}
$$

其中 \(a_i\) 是随机的域元素，\(S\) 是任意 \(t\) 个节点编号组成的集合，第二个等式就是在 \(x = 0\) 处做拉格朗日插值。任意 \(t\) 份足以确定 \(s\)；任意 \(t - 1\) 份对它一无所知。真正的门限签名协议更进一步：节点们合成的是*部分签名*，\(s\) 从不在任何地方被拼回来。下面的玩具会把它拼回来，好让你看清算术。

每个账户的密钥采用**加法派生**（据文档简化）：网络的根公钥加上一个由账户和路径算出的偏移，

$$
\mathsf{pk}_{\text{acct}} = \mathsf{pk}_{\text{root}} + \epsilon\, G, \qquad \epsilon = H(\text{account} \,\|\, \text{path})
$$

其中 \(G\) 是曲线生成元，\(\epsilon\) 是公开的。任何人都能用公开数据算出 `remi.near` 的比特币地址，但只有 MPC 网络、并且只有在 `remi.near` 请求时，才能为它签名。

::demo[near-mpc]

链签名于 2024 年在主网上线，先支持 secp256k1（比特币、EVM 链）；之后加入 EdDSA，支持 Solana、TON、Stellar、Aptos 和 Sui。

> [!WARN] 一个网络，掌管所有派生地址
> 链签名用真实地址上的原生资产取代了跨链桥的包装代币——但信任没有消失，只是搬了家。如果 \(t\) 个 MPC 节点合谋或被攻破，由根密钥派生出的每一个地址会同时暴露。MPC 代码也很微妙：2023 年 8 月，**BitForge** 研究在 15 家以上钱包服务商的门限 ECDSA 实现里找到可提取完整密钥的缺陷，**TSSHOCK** 在几个库里只凭一两次签名就提取出了密钥。要把 MPC 网络的规模、运营方和代码审计，像跨链桥委员会（[[bridges]]）一样写进你的威胁模型。

> [!REMI] 给港务长一个比特币地址
> 雷米设想将来 Harbor 的游戏内智能体要付钱给只收 BTC 的供应商。借助链签名，`harbourmaster.harbor.near` 可以拥有一个比特币地址，没有托管方，也没有包装 BTC。代价是：Harbor 的安全从此包含“被攻破的 MPC 节点少于 \(t\) 个”这一条。雷米在写任何代码之前，先把这一行写进威胁模型（[[agent-payments]]）。

### ⑥ 意图、AI 与现状（2026 年 9 月）

**NEAR Intents**（2024 年 11 月起公测）实现了 [[intents]] 里的模式：用户或 AI 智能体签下想要的结果（“把 Base 上的 1,000 USDC 换成 Solana 上的 SOL”），**求解器**用自己的库存竞相完成，**NEAR 上的 Verifier 合约**负责结算谁欠谁多少。链签名和跨链桥负责在两端搬运资产。

> [!FACT] NEAR 的数字（截至 2026 年 9 月）
> - **链**：协议 86，10 个分片并支持动态重分片，出块约 0.59 秒（实测），最终确定 1.2 秒（官方宣传），417 个验证者，质押约 5.415 亿 NEAR，最高通胀 2.5%。
> - **NEAR Intents 成交额**（DefiLlama，2026 年 9 月 27 日）：自 2024 年 12 月 10 日起累计约 **312 亿美元**；2025 年约 88 亿美元，2026 年至今约 224 亿美元，近 30 天约 44.9 亿美元；累计手续费约 5,040 万美元。Intents 的 TVL 只有约 **2.7 亿美元**——成交额是兑换的流量，不是停在那里的钱。
> - **与 Zcash 的连接**：Zashi（现名 Zodl）的 Swaps 和 CrossPay 自 2025 年 10 月起使用 NEAR Intents，让用户把 BTC、SOL 或 USDC 换成 ZEC 并转入屏蔽池（[[zcash]]）。
> - **NEAR AI**：私密推理与聊天运行在 TEE 里（Intel TDX 加 NVIDIA 机密计算），带实时远程证明；NEAR AI Cloud 于 2025 年 12 月 3 日上线；IronClaw 是它的智能体安全工具。联合创始人 Illia Polosukhin 是《Attention Is All You Need》的作者之一。
> - **Aurora** 是跑在 NEAR 上的 EVM；**HOT**（钱包兼 DAO）主导了 2025 年的降通胀。

争论双方都按最强的版本来说。**批评者**认为，“AI 与链抽象”的叙事跑在了原生 DeFi 前面：Intents 只有 2.7 亿美元 TVL，再加上一个 7 个许可制验证者的私有分片，撑这个故事的地基偏薄。**支持者**则指出：亚秒级的分片区块已在生产环境运行；以太坊还在事后补课的协议级限权密钥，NEAR 早已内置；兑换流量从 2025 年全年约 88 亿美元，增长到 2026 年前九个月约 224 亿美元。两件事可以同时成立。

## @analogy
把 NEAR 想成一家大酒店。每位客人的房间有名字——`sam.near`——而不是号码。前台可以为这个房间发两种房卡。万能卡什么门都能开，还能替你退房。另一种卡是你交给健身房的那种：只开一扇门，也许只开两台器械，卡里有一小笔预付额度；它付不了你的账单，也开不了你的保险箱。健身房员工把它弄丢了，你最多损失那笔额度。

酒店太大，一个前台忙不过来，于是开了十个，各记各的账，每 0.6 秒每个前台交给经理一页。稽查员检查这些页面，却不必给每本账都留副本：前台每交一页，就附上这一页涉及的那几行账和印章。1 号前台的客人要 2 号前台的服务，请求会以一张便条传过去，在下一页里处理——2 号前台拒绝了，1 号前台得自己善后，没有什么会魔法般地自动撤销。

酒店还在国外养着一个公证人小组。每人手里有一块印章碎片。客人一开口，五个人中任意三个把碎片合在一起盖下去，外国银行就把这个印记当成客人本人的签名。

这个类比在哪里失效：丢了的房卡可以马上在前台作废，而泄露的函数调用密钥会一直有效，直到萨姆用全权密钥删掉它，或者额度用完。公证人也不是锁在保险库里：只要三个人串通，他们就能同时替*每一位*客人签字——真实酒店里任何一个腐败的公证人都做不到这一点。

## @misconceptions
- **“函数调用密钥就是一把拥有全部权力的 API 密钥。”** —— 它只能调用一个合约（可限定方法），不能转出 NEAR、不能附带存款，最多烧掉自己的额度。泄露造成的损失被这个范围封顶。
- **“NEAR 有 4 个分片、5% 通胀。”** —— 截至 2026 年 9 月，它运行 10 个分片并支持动态重分片（协议 86）；自 nearcore 2.9.0（2025 年 10 月）起最高通胀率为 2.5%。
- **“NEAR 上的跨合约调用和一笔以太坊交易一样是原子的。”** —— 合约之间的调用，尤其是跨分片调用，以回执形式在之后的区块里执行。第二步失败不会回滚第一步；合约必须处理回调。
- **“链签名不像跨链桥，不需要信任。”** —— 它去掉了包装代币和托管方，但你转而信任被攻破的 MPC 节点少于 \(t\) 个、MPC 代码正确——而且这一信任同时覆盖所有派生地址。
- **“Intents 成交 312 亿美元，说明有 312 亿美元躺在 NEAR 的 DeFi 里。”** —— 成交额是兑换的累计流量。2026 年 9 月 27 日 Intents 的 TVL 约为 2.7 亿美元。

## @takeaways
- NEAR 账户是带名字的对象，可以有多把密钥：全权密钥掌控一切；函数调用密钥只能调用一个合约、不能转 NEAR、最多烧掉一笔额度——这是协议级的会话密钥。
- Nightshade 把状态分片（2026 年为 10 个，并会动态拆分）；每个区块为每个分片带一个区块片；区块片验证者无状态地检查；跨分片调用是异步回执。
- 合约能拿到自己烧掉的 Gas 的 30%；存储靠锁定付费，每 100 KB 锁 1 NEAR；最高通胀 2.5%，没有金库分成。
- 链签名让 NEAR 账户借 MPC 网络的门限签名控制其他链上的地址：资产是原生的，但多了一条覆盖所有派生地址的 \(t\)-of-\(n\) 信任假设。
- 到 2026 年 9 月，NEAR Intents 结算了约 312 亿美元的兑换，却只持有约 2.7 亿美元 TVL；流量和存量要分开看。

## @quiz
1. 萨姆的游戏密钥：接收方 `game.harbor.near`，方法 `trim_sail` 和 `move_boat`，额度 0.25 NEAR。马洛里偷走了它，能做什么？
   - [ ] 把萨姆的 NEAR 转给 `mallory.near`，因为这把钥匙挂在萨姆的账户上
   - [x] 以萨姆的名义在 `game.harbor.near` 上调用这两个方法，直到额度烧完
   - [ ] 给萨姆的账户加一把新的全权密钥
   - [ ] 在萨姆持有的任意代币合约上调用 `ft_transfer`
   > 函数调用密钥绑定一个接收方，这里还限定了两个方法；它不能转 NEAR、不能加密钥，也附不上代币转账要求的 1 yoctoNEAR 存款。损失被额度和这两个游戏方法能做的事封顶。
2. 一个合约存了 2 MB（2,000,000 字节）的状态。它的账户要为存储锁定多少 NEAR？
   - [ ] 2 NEAR
   - [ ] 0.2 NEAR
   - [x] 20 NEAR
   - [ ] 200 NEAR
   > 每字节 \(10^{19}\) yoctoNEAR，即每 100,000 字节 1 NEAR：\(2{,}000{,}000 / 100{,}000 = 20\) NEAR。这是锁定而不是花掉，删除数据后就重新可用。
3. 为什么分片 2 上的调用失败，不会自动撤销同一笔用户交易在分片 1 上做过的事？
   - [x] 因为跨分片调用稍后以回执形式执行，两步不是一次原子执行
   - [ ] 因为 NEAR 没有“失败交易”的概念
   - [ ] 因为区块片验证者拒绝重新执行失败的回执
   - [ ] 因为每个分片用的是不同的虚拟机
   > 跨分片（以及跨合约）调用是异步的：第一步在它的区块里提交，回执在之后的区块里执行。合约必须在回调里处理失败——这是分片并行的代价。
4. 借助链签名，`remi.near` 在没有包装 BTC 的情况下控制了一个比特币地址。雷米转而信任的是什么？
   - [ ] 什么都不用信任：比特币会直接验证 NEAR 账户
   - [ ] 一个持有比特币密钥的单一托管方
   - [x] 被攻破或合谋的 MPC 节点少于 \(t\) 个，并且签名合约与 MPC 代码正确
   - [ ] 比特币矿工会检查 NEAR 的状态根
   > 比特币看到的是一个普通签名，对 NEAR 一无所知。密钥只以份额存在；安全取决于门限假设和实现——而且同时覆盖所有派生地址。
5. 2026 年 9 月 27 日，NEAR Intents 累计成交约 312 亿美元，TVL 却约 2.7 亿美元。正确的解读是？
   - [ ] 成交额数据一定错了，因为它不可能超过 TVL
   - [ ] 有 312 亿美元锁在 NEAR 的 DeFi 合约里
   - [ ] 求解器从 Intents 合约里借走了 312 亿美元
   - [x] 成交额是已结算兑换的累计流量；TVL 是某一时刻停在合约里的价值
   > 一个交易场所结算的价值可以远超它任何时刻持有的价值，就像外币兑换柜台的周转额远大于钱箱里的现金。流量和流量比，存量和存量比。
6. 截至 2026 年 9 月，关于 NEAR 的代币经济，哪一项正确？
   - [ ] 通胀率每年 5%，其中 10% 拨给协议金库
   - [x] 自 nearcore 2.9.0 起最高通胀率 2.5%，没有金库分成；手续费除给合约的 30% 外全部燃烧
   - [ ] NEAR 总量固定为 10 亿，没有通胀
   - [ ] 所有交易手续费都归验证者
   > 2025 年 10 月的升级（协议 81）把最高通胀从 5% 降到 2.5%；实时配置显示协议奖励率为 0。2026 年 9 月 27 日供应量约 13.07 亿枚。

## @further
- [NEAR 文档：访问密钥](https://docs.near.org/protocol/accounts-contracts/access-keys) —— 全权密钥与函数调用密钥、额度和方法列表。
- [NEAR 文档：链签名](https://docs.near.org/chain-abstraction/chain-signatures) —— 签名合约、派生路径与支持的链。
- [NEAR 文档：存储质押](https://docs.near.org/protocol/storage/storage-staking) —— 为什么合约每存一个字节都要锁定 NEAR。
- [NEAR 文档：Gas](https://docs.near.org/protocol/transactions/gas) —— Tgas、价格下限与 30% 的合约返还。
- [NEAR Intents 概览](https://docs.near.org/chain-abstraction/intents/overview) —— 意图、求解器与 Verifier 合约。
- [nearcore 版本发布](https://github.com/near/nearcore/releases) —— 各协议版本，包括 2.5% 通胀调整和动态重分片。

## @next
NEAR 只是“怎样扩容、怎样够到别的链”的一种答案。BNB Chain、TON、Avalanche、Cardano、Stellar 和新一批稳定币链各有各的答法。[[other-networks]] 用同一张评估卡片把它们逐一填好，让你十分钟就能比较任何一条链。
