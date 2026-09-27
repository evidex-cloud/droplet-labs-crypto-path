---
id: nodes-clients
prereqs: ethereum-consensus, merkle-trees, staking-economics
demo: nodes-clients
---

# 节点与客户端：全节点、轻客户端与客户端多样性

## @hook
你的钱包说萨姆的付款到账了。是谁告诉它的？几乎总是一台你从没选过的公司服务器。这一课讲自己核对链的机器、它们运行的软件、轻客户端怎样用几 KB 验证一个回答——以及为什么三分之二验证者共用的一个漏洞，就能让以太坊把一个谎言最终确定下来。

## @bridge
[[ethereum-consensus]] 讲了验证者如何为检查点投票，[[merkle-trees]] 讲了一个根怎样承诺一大堆数据，[[staking-economics]] 给验证者的工作标了价。现在我们看底下的软件：节点是什么，它验证了什么，不运行节点时你在信任谁，以及为什么网络的安全只与它的代码多样性相当。这一课落在第 ② 个观念：验证——**“不要信任，去验证”只有在你知道是谁在验证时才有意义。**

## @intuition
萨姆想知道一笔付款到没到账。有三种办法，差别在于萨姆得信任谁。

1. **问别人。**钱包把问题发给一台远程服务器——**RPC 服务商**——然后把返回的结果显示出来。又快又免费，但服务器可能出错、被攻破，或者干脆在撒谎。
2. **拿收据去核对盖过章的账页。****轻客户端**只保留区块头，每个区块头都由一组验证者会签；它会要一份简短的密码学证明，把回答和区块头里的状态根绑在一起。这样萨姆信任的就是委员会的签名和一点数学，而不是那台服务器。
3. **自己保存一份完整的账本。****全节点**下载每一个区块、亲自重新执行每一笔交易，所以每个余额它都是第一手知道的。萨姆只需信任规则——以及桌子底下那台机器。

<figure>
<svg viewBox="0 0 680 212" role="img" aria-label="从公共 RPC 到轻客户端再到自己的全节点的信任光谱">
<defs><marker id="nodes-clients-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="40" y1="30" x2="636" y2="30" class="fx-line-thick" marker-end="url(#nodes-clients-ah)"/>
<text x="40" y="20" class="fx-t-sm">更多地信任别人</text><text x="636" y="20" text-anchor="end" class="fx-t-sm">更多地自己验证</text>
<rect x="30" y="50" width="190" height="44" rx="8" class="fx-bad"/><text x="125" y="77" text-anchor="middle" class="fx-t-b">公共 RPC</text>
<rect x="245" y="50" width="190" height="44" rx="8" class="fx-gold"/><text x="340" y="77" text-anchor="middle" class="fx-t-b">轻客户端（Helios）</text>
<rect x="460" y="50" width="190" height="44" rx="8" class="fx-ok"/><text x="555" y="77" text-anchor="middle" class="fx-t-b">你自己的全节点</text>
<text x="125" y="116" text-anchor="middle" class="fx-t-sm">信任：服务商</text><text x="125" y="132" text-anchor="middle" class="fx-t-sm">它能撒谎、审查，</text><text x="125" y="148" text-anchor="middle" class="fx-t-sm">还能看到你的 IP</text>
<text x="340" y="116" text-anchor="middle" class="fx-t-sm">信任：一个最近的检查点</text><text x="340" y="132" text-anchor="middle" class="fx-t-sm">+ 512 人同步委员会</text><text x="340" y="148" text-anchor="middle" class="fx-t-sm">中的三分之二</text>
<text x="555" y="116" text-anchor="middle" class="fx-t-sm">信任：一个最近的检查点</text><text x="555" y="132" text-anchor="middle" class="fx-t-sm">+ 你自己的硬件；</text><text x="555" y="148" text-anchor="middle" class="fx-t-sm">重新执行每个区块</text>
<text x="125" y="180" text-anchor="middle" class="fx-t-hl">成本：零</text><text x="340" y="180" text-anchor="middle" class="fx-t-hl">成本：一台笔记本或手机</text><text x="555" y="180" text-anchor="middle" class="fx-t-hl">成本：2 TB 固态盘，常开</text>
<text x="340" y="204" text-anchor="middle" class="fx-t-sm">轻客户端可以用公共 RPC 当数据源，照样能抓住它的谎话</text>
</svg>
<figcaption>图 1 · 信任光谱。越往右，要花的硬件和精力越多，但少了一个你不得不相信的人。中间那个选项最有意思：它保留了远程服务器的便利，同时核对每一个回答。</figcaption>
</figure>

> [!REMI] Harbor（港湾）的网店信任着一台它从没选过的服务器
> Harbor 的网店一看到付款，就为玩家开通抢先体验通行证。今天它向一个公共 RPC 端点询问萨姆的 25 USDC 到没到账。如果马洛里攻破了那个端点——或者劫持了网店连接它所用的域名——网店就可能为根本没发生的付款发出通行证。雷米有两个办法：为网店后台运行一个节点；或者继续用方便的端点，但用默克尔证明把每个回答对照到一个网店自己核验过的区块头上。第 ③ 部分会逐字节演示第二个办法。

自合并以来，一个**节点**不是一个程序而是两个：运行 EVM、保存状态的**执行客户端**（execution client），以及跟随信标链、决定哪些区块属于规范链的**共识客户端**（consensus client）。验证者还要再加第三个部件——保管签名密钥的**验证者客户端**（validator client）。每种客户端都有好几个独立实现，由不同团队用不同语言写成，这不是偶然。

> [!THINK] 假设 70% 的验证者运行同一个共识客户端，而一个漏洞让它接受了一个其他客户端都判为无效的区块。另外 30% 的验证者诚实且在线。会发生什么？
> 先猜，再点开答案。
> ---
> 这 70% 独自就构成了三分之二多数，所以大约两个纪元之内，它们就会把那个无效区块**最终确定**。运行其他客户端的节点都会拒绝这个区块，留在有效的链上，而那里只有 30% 的质押在投票——所以那条链无法最终确定，不活跃泄漏开始抽走缺席的那 70%。漏洞修好之后，这些验证者也没法直接切回来：它们之前投过的票会让这次切换变成一张可被罚没的环绕票。这是以太坊可能遭遇的最坏结果之一，也是为什么任何客户端都不该运行超过三分之二的质押——最好不超过三分之一。第 ⑤ 部分给出门槛，主演示会把它完整跑一遍。

这一课拆成六块：

- ① 两个客户端、一个节点：Engine API
- ② 全节点、归档节点与轻节点
- ③ RPC 能对你做什么，以及怎样用 `eth_getProof` 核对它
- ④ 轻客户端：用几 KB 跟上整条链
- ⑤ 客户端多样性：三分之一线与三分之二线
- ⑥ 现状（2026 年 9 月）与下一步

## @mechanics

### ① 两个客户端、一个节点：Engine API

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="执行客户端与共识客户端通过 Engine API 连接，另有验证者客户端和钱包">
<defs><marker id="nodes-clients-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="fx-t-sm">信标链对等节点（libp2p 广播）</text><text x="510" y="22" text-anchor="middle" class="fx-t-sm">执行层对等节点（devp2p）</text>
<line x1="170" y1="28" x2="170" y2="44" class="fx-line-muted fx-dash"/><line x1="510" y1="28" x2="510" y2="44" class="fx-line-muted fx-dash"/>
<rect x="40" y="46" width="260" height="92" rx="10" class="fx-hl"/><text x="170" y="70" text-anchor="middle" class="fx-t-b">共识客户端</text><text x="170" y="92" text-anchor="middle" class="fx-t-sm">分叉选择 · 认证 · 最终性</text><text x="170" y="110" text-anchor="middle" class="fx-t-sm">Lighthouse、Prysm、Teku、Nimbus、</text><text x="170" y="126" text-anchor="middle" class="fx-t-sm">Lodestar、Grandine</text>
<rect x="380" y="46" width="260" height="92" rx="10" class="fx-box"/><text x="510" y="70" text-anchor="middle" class="fx-t-b">执行客户端</text><text x="510" y="92" text-anchor="middle" class="fx-t-sm">EVM · 状态 · 内存池 · JSON-RPC</text><text x="510" y="110" text-anchor="middle" class="fx-t-sm">Geth、Nethermind、Besu、Erigon、</text><text x="510" y="126" text-anchor="middle" class="fx-t-sm">Reth、Nimbus-EL、ethrex</text>
<line x1="300" y1="74" x2="377" y2="74" class="fx-line-hl" marker-end="url(#nodes-clients-ah2)"/><line x1="380" y1="110" x2="303" y2="110" class="fx-line" marker-end="url(#nodes-clients-ah2)"/>
<text x="340" y="66" text-anchor="middle" class="fx-t-hl">负载</text><text x="340" y="126" text-anchor="middle" class="fx-t-sm">有效？</text>
<text x="340" y="154" text-anchor="middle" class="fx-t-b">Engine API · JWT · 端口 8551</text>
<rect x="40" y="186" width="260" height="56" rx="10" class="fx-ok"/><text x="170" y="208" text-anchor="middle" class="fx-t-b">验证者客户端</text><text x="170" y="228" text-anchor="middle" class="fx-t-sm">密钥 · 签署职责 · 防罚没保护</text>
<rect x="380" y="186" width="260" height="56" rx="10" class="fx-box2"/><text x="510" y="208" text-anchor="middle" class="fx-t-b">你的钱包或应用</text><text x="510" y="228" text-anchor="middle" class="fx-t-sm">eth_getBalance · eth_call · eth_getProof</text>
<line x1="170" y1="186" x2="170" y2="141" class="fx-line" marker-end="url(#nodes-clients-ah2)"/><line x1="510" y1="186" x2="510" y2="141" class="fx-line" marker-end="url(#nodes-clients-ah2)"/>
</svg>
<figcaption>图 2 · 一个节点，两个客户端。共识客户端决定哪个区块是链头；执行客户端决定每个区块里的交易是否有效。谁也替不了谁；验证者的密钥则放在第三个进程里，它拒绝签任何可能被罚没的东西。</figcaption>
</figure>

两个客户端之间讲一种小小的私有协议，叫 **Engine API**：在本地连接上跑的 JSON-RPC，用一个共享的 JWT 密钥认证，惯例端口是 8551。几乎所有工作都由三个调用完成（每个调用随分叉有不同版本，比如 `V3`、`V4`）：

| 调用 | 方向 | 含义 |
|---|---|---|
| `engine_newPayload` | 共识 → 执行 | “这是一个新区块的执行负载。执行它：它有效吗？产出的状态根和区块头里写的一样吗？” |
| `engine_forkchoiceUpdated` | 共识 → 执行 | “现在这个区块是链头，这个是 safe，这个已最终确定。”可选：“为我下一次提议开始构建一个区块。” |
| `engine_getPayload` | 共识 → 执行 | “把你构建好的区块给我，我来签名并发布。” |

分工很严格。共识客户端从不执行交易，它只问。执行客户端从不决定哪条分叉是规范链，它只被告知。一个区块到达时，共识客户端核对提议者签名和选票，调用 `engine_newPayload`，只有答复是 `VALID`，它才把这个区块计入分叉选择。同样这些消息还携带链头、safe 和已最终确定区块的哈希，它们就是你的钱包可以查询的 `latest`、`safe`、`finalized` 标签（[[ethereum-consensus]]）。

**验证者客户端**是有意分开的。它保管密钥，还有一个**防罚没数据库**（slashing-protection database）：记录它签过的每一个区块和每一条认证，于是即使共识客户端要求，它也会拒绝签双重投票或环绕投票——比如在重启、出漏洞或者迁移到新机器时出了岔子之后。

### ② 全节点、归档节点与轻节点

- **全节点**从一个可信的起点开始验证一切。共识客户端通常用**检查点同步**（checkpoint sync）从一个最近的已最终确定状态开始（也就是 [[pow-pos]] 里的弱主观性检查点），执行客户端下载状态，然后从那里起重新执行新区块。它保存当前状态和近期历史。自 2025 年 7 月 8 日起，所有执行客户端都可以丢弃合并之前的区块体和收据（**部分历史过期**，EIP-4444 的一部分），节省 300—500 GB，于是一个节点“可以舒服地放进 2 TB 的硬盘”。ethereum.org 的运行节点指南大致建议：4 核 CPU、16 GB 以上内存、2 TB 的快速固态盘和 25 Mbit/s 的网络。
- **归档节点**（archive node）还保存每一个历史状态，所以能立刻回答“这个余额在第 15,000,000 号区块时是多少”。区块浏览器和分析师需要它；验证链则不需要。归档存储要好几 TB，不同客户端差别很大。
- **轻客户端**只保存区块头和当前的同步委员会，其余一切按需获取、附带证明（见 ④）。它验证的比全节点少得多——它不重新执行交易——但它不再对任何服务器言听计从。

路线图上的两项变化会让这几类节点越来越接近。**滚动历史过期**（完整的 EIP-4444，仍在开发中）会让节点持续丢弃旧历史，而不只是合并之前的数据。**无状态化**（statelessness）则让节点不必保存状态也能验证区块，只需一份“见证”，列出这个区块用到的那部分状态；目前的方案是二叉状态树（EIP-7864，草案），此前以太坊基金会发现约 80% 的状态超过一年没被碰过（[[ethereum-roadmap]]、[[scaling-problem]]）。

### ③ RPC 能对你做什么，以及怎样用 `eth_getProof` 核对它

大多数钱包和应用从不运行节点：它们把 JSON-RPC 调用发给服务商的服务器。这台服务器能做什么？它**不能**动你的钱，因为它从不持有你的密钥，也伪造不了你的签名（[[signatures]]）。它**能**谎报链上的内容（一个错误的余额、一张伪造的回执），能**审查**你——扔掉你发送的交易，还能**监视**你，把你的 IP 地址和你查询的每个地址联系起来。验证能解决第一条；后两条只有你自己的节点或隐私工具才能解决。

验证之所以可行，是因为状态由一个根来承诺。每个区块头里都有一个 `stateRoot`：覆盖全部账户的默克尔-帕特里夏树（Merkle-Patricia trie）的根（[[merkle-trees]]；账户里到底装了什么，见 [[accounts-state]]）。EIP-1186 增加了一个 JSON-RPC 方法，返回一个账户，外加从那个根一路往下到它的路径上的树节点：

```json
{"jsonrpc":"2.0","id":1,"method":"eth_getProof",
 "params":["0xF4Fc…0fd8", [], "finalized"]}
```

回答里有 `balance`、`nonce`、`codeHash` 和 `storageHash`，还有 `accountProof`：一串从根开始的 RLP 编码树节点。验证时，你对每个节点求哈希，检查它与父节点里的引用一致，沿着地址的 Keccak-256 哈希给出的路径往下走，确认叶子里装的正是声称的那个账户。如果每个哈希都对得上，而且最顶上的节点哈希成一个你信任的 `stateRoot`，那服务器就不可能撒谎——余额改一个比特，路径上的每个哈希都会变。这份证据的大小是

$$
|\pi| \approx d \times s, \qquad d \approx \lceil \log_{k} A \rceil
$$

其中 \(|\pi|\) 是证明大小，\(d\) 是树的深度，\(s\) 是每一层要贡献的字节数，\(A\) 是账户数，\(k\) 是分支因子。在以太坊的十六叉树（\(k = 16\)）里，每一层都要带上整个分支节点——最多 16 个 32 字节的哈希再加编码，约 532 字节。在二叉树（\(k = 2\)）里，每一层只需要一个 32 字节的兄弟哈希。

> [!EXAMPLE] 几 KB 对几百 GB
> 为便于说明，假设状态里有 \(A = 2.5 \times 10^{8}\) 个账户。十六叉树：\(\log_{16}(2.5 \times 10^{8}) \approx 7.0\)，所以约 7 层完整分支，\(7 \times 532 \approx 3.7\) KB，外加一个小叶子。二叉树：\(\log_{2}(2.5 \times 10^{8}) \approx 27.9\)，所以 28 层、每层 32 字节，约 0.9 KB。无论哪种，几 KB 就能把一个余额对照到一个 32 字节的根上，而全节点要保存整个状态。这种大小差距，也是以太坊研究为无状态客户端规划二叉树的原因之一。

用一个玩具试试：八个 Harbor 账户放在一棵二叉默克尔树里（不是以太坊真正的树），一个可能撒谎的 RPC，和一个你信任的根：

::demo[nodes-clients-proof]

关键词是*信任*：证明的价值只取决于你拿来对照的那个根。如果区块头也是同一台不可信的服务器给的，它完全可以造一个假状态，再配一个对得上的假根。根必须来自你自己的共识客户端，或者来自轻客户端（见 ④）。

### ④ 轻客户端：用几 KB 跟上整条链

轻客户端需要一串它能相信的区块头。以太坊通过 [[ethereum-consensus]] 里的**同步委员会**提供它：512 个验证者，每 256 个纪元（约 27.3 小时）换一批，为每个区块头签名。

1. **启动。**从一个可信的最近区块根——弱主观性检查点——出发，凭一份针对该区块状态的默克尔证明，取得当前同步委员会的公钥。
2. **跟随。**对每个新区块头，核对委员会的一个聚合 BLS 签名，通常要求至少三分之二的成员签过：\(\lceil \tfrac{2}{3} \times 512 \rceil = 342\)。
3. **交接。**在每个周期快结束时，接受*下一届*委员会的公钥，它由现任委员会签过的某个区块头上的一条默克尔分支证明。

这样每天只花几 KB，而不是一整条链。**Helios** 是 a16z 用 Rust 写的轻客户端，它在本地运行这套协议，在你自己的机器上暴露一个普通的 JSON-RPC 端点，并用 ③ 那样的证明核对它从不可信服务商那里取来的每一个回答。同样的核验还可以用零知识证明来证明：SP1 Helios 让另一条链上的智能合约也能检查以太坊的区块头，一些轻客户端跨链桥就是这样工作的（[[bridges]]）。

它的信任模型比全节点弱。轻客户端依赖起始检查点，以及一个 512 人同步委员会中诚实的三分之二——那是验证者的随机抽样，而不是全部质押——而且同步委员会的签名目前不会被罚没。但比起信任一台服务器，它仍是巨大的进步。

### ⑤ 客户端多样性：三分之一线与三分之二线

以太坊有好几个独立的客户端实现，道理和飞机有多套独立系统一样：一个出错，不该拖垮全部。危险有多大，取决于有多少质押运行着出错的软件。设 \(s\) 为某一客户端背后的质押占比：

$$
s \ge \tfrac{1}{3} \;\Rightarrow\; \text{漏洞可让最终性停摆}, \qquad s \ge \tfrac{2}{3} \;\Rightarrow\; \text{漏洞可被最终确定}
$$

其中三分之一和三分之二这两条线，就是 [[consensus-problem]] 的法定人数算术——只是对象从攻击者换成了软件。说得更细一点：

- **崩溃型漏洞**（客户端停止工作）：低于三分之一时，最终性照常，只有受影响的验证者损失奖励。高于三分之一时，最终性停摆，直到漏洞修好；链照常出块，四个纪元后不活跃泄漏开始。
- **无效区块型漏洞**（客户端接受了规则禁止的东西）：低于三分之一时，出错的节点晃到一条死分支上，网络其余部分最终确定正确的链。在三分之一到三分之二之间，两条分支都无法最终确定；两边都在泄漏，如果漏洞没能在泄漏完成前修好，两条分支可能各自被最终确定——一次需要人来收拾的永久分裂。高于三分之二时，无效分支几分钟内就被最终确定；被困住的验证者没法在不被罚没的情况下投票回来，而在正确的链上，它们会被泄漏抽干。

<figure>
<svg viewBox="0 0 680 196" role="img" aria-label="共识客户端与执行客户端的占比，以及三分之一、二分之一、三分之二线">
<text x="40" y="22" class="fx-t-b">共识客户端（Miga Labs）</text>
<rect x="40" y="30" width="310.8" height="34" class="fx-bad"/><rect x="350.8" y="30" width="115.8" height="34" class="fx-hl"/><rect x="466.6" y="30" width="68.4" height="34" class="fx-ok"/><rect x="535" y="30" width="43.2" height="34" class="fx-blue"/><rect x="578.2" y="30" width="61.8" height="34" class="fx-box2"/>
<text x="140" y="52" text-anchor="middle" class="fx-t-b">Lighthouse 51.8%</text><text x="395" y="52" text-anchor="middle" class="fx-t-sm">Prysm 19.3%</text><text x="501" y="52" text-anchor="middle" class="fx-t-sm">Nimbus</text>
<text x="40" y="82" class="fx-t-sm">其后：Nimbus 11.4% · Teku 7.2% · Lodestar 2.8% · Erigon-Caplin 2.7% · Grandine 1.7% · 未知 3.1%</text>
<text x="40" y="112" class="fx-t-b">执行客户端（Ethernodes 爬取）</text>
<rect x="40" y="120" width="300.6" height="34" class="fx-bad"/><rect x="340.6" y="120" width="153" height="34" class="fx-hl"/><rect x="493.6" y="120" width="57" height="34" class="fx-ok"/><rect x="550.6" y="120" width="46.2" height="34" class="fx-blue"/><rect x="596.8" y="120" width="43.2" height="34" class="fx-box2"/>
<text x="140" y="142" text-anchor="middle" class="fx-t-b">Geth 50.1%</text><text x="390" y="134" text-anchor="middle" class="fx-t-sm">Nethermind</text><text x="390" y="149" text-anchor="middle" class="fx-t-sm">25.5%</text>
<text x="40" y="172" class="fx-t-sm">其后：Besu 9.5% · Reth 7.7% · Erigon 6.5%（一项自报调查则显示 Geth 43%、Nethermind 43%）</text>
<line x1="240" y1="26" x2="240" y2="68" class="fx-line-thick fx-dash"/><line x1="340" y1="26" x2="340" y2="68" class="fx-line-muted fx-dash"/><line x1="440" y1="26" x2="440" y2="68" class="fx-line-thick fx-dash"/><line x1="240" y1="116" x2="240" y2="158" class="fx-line-thick fx-dash"/><line x1="340" y1="116" x2="340" y2="158" class="fx-line-muted fx-dash"/><line x1="440" y1="116" x2="440" y2="158" class="fx-line-thick fx-dash"/>
<text x="240" y="192" text-anchor="middle" class="fx-t-bad">1/3：可让最终性停摆</text><text x="440" y="192" text-anchor="middle" class="fx-t-bad">2/3：可把漏洞最终确定</text>
</svg>
<figcaption>图 3 · 截至 2026 年 9 月 27 日的客户端占比（clientdiversity.org 汇集的来源；数据质量差，来源之间互相矛盾）。单是 Lighthouse 就越过了三分之一线；Lighthouse 加 Prysm，或者 Geth 加 Nethermind，都越过了三分之二线。</figcaption>
</figure>

课程引擎里的两个概括性数字能把这幅图说得更具体。**中本聪系数**（Nakamoto coefficient）数的是合起来越过某条线所需的最少实体数；**赫芬达尔-赫希曼指数**（HHI）衡量集中度：

$$
\mathrm{HHI} = \sum_{i} (100\, s_i)^2, \qquad n_{\text{等效}} = \frac{1}{\sum_i s_i^2}
$$

其中 \(s_i\) 是客户端 \(i\) 的份额（以小数计），HHI 从接近 0（许多很小的客户端）到 10,000（只有一个客户端），\(n_{\text{等效}}\) 是能达到同样集中度的等规模客户端的“等效数量”。

> [!EXAMPLE] 以太坊的软件有多集中？
> 用上面 Miga Labs 的共识客户端占比（把“未知”单独算一组）：越过三分之一线的中本聪系数为 **1**（单是 Lighthouse），越过三分之二线的为 **2**（\(51.8\% + 19.3\% = 71.1\%\)）；\(\mathrm{HHI} \approx 3{,}265\)，所以 \(n_{\text{等效}} \approx 3.1\)——虽然有七个客户端，多样性却只相当于三个等规模的客户端。执行客户端按自报调查（43/43/8/3/3）：三分之一线的中本聪系数为 1，三分之二线为 2，\(\mathrm{HHI} = 3{,}780\)，\(n_{\text{等效}} \approx 2.6\)。（用 `nakamotoCoefficient` 和 `hhi` 计算。）

担忧的对象变了。多年来大家担心的是 Geth 在执行层的绝对多数；到 2026 年 9 月，估计 Geth 约占 43%—50%，而单一客户端的隐忧变成了约占共识层 52% 的 Lighthouse。两起真实事件说明了利害：2025 年 12 月 4 日的 Prysm 漏洞让参与率跌到约 75%，持续两小时，最终性守住了（[[ethereum-consensus]]）；2025 年 2 月，Holešky 测试网上几个客户端的配置问题导致了长时间的最终性丢失。运营者该怎么做？选一对少数派客户端来运行，并且换客户端时一定保留防罚没数据库。

### ⑥ 现状（2026 年 9 月）与下一步

> [!FACT] 节点与客户端（截至 2026 年 9 月）
> - **在役客户端：**执行层——Besu、Geth、Erigon、Nethermind、Reth、Nimbus-EL、ethrex；共识层——Lighthouse、Lodestar、Nimbus、Prysm、Teku、Grandine（2026 年 8 月 Platåberget 测试网上的客户端组合）。Geth 最新版本：v1.17.6（9 月 23 日）。
> - **占比：**共识层——Lighthouse 51.8%、Prysm 19.3%、Nimbus 11.4%、Teku 7.2%（Miga Labs）；执行层——Geth 43%—50%、Nethermind 25%—43%，视来源而定。clientdiversity.org 自己标注数据质量差、部分已过时。
> - **存储：**自 2025 年 7 月 8 日起可以丢弃合并前的历史；一个全节点放得进 2 TB。滚动历史过期仍在开发中。
> - **运营者：**以太坊基金会自 2026 年 2 月起用少数派客户端单独质押约 7 万 ETH，使用 Dirk 和 Vouch 这两个验证者工具，并在本地构建区块。

方向是让验证更便宜。Glamsterdam 的**区块级访问列表**（EIP-7928，尚未上线）会记录每个区块碰过哪些账户和存储插槽，让客户端可以并行加载、并行验证。以太坊基金会的 L1 零知识证明计划从*可选*证明开始：客户端可以检查一份证明来代替重新执行区块（EIP-8025，在基金会 2026 年 9 月的清单里评级很高，尚未排期）；2026 年 7 月，一个证明系统（Brevis 的 Pico Prism）在 16 块 GPU 上为 7,200 个主网区块中的 99.9% 各自在 10 秒内生成了证明。如果这一路走通，一台手机也许就能完成全节点级别的验证。在那之前，实用的建议不变：对你要紧的东西亲自验证，别让一台服务器——或者一个客户端——成为你和真相之间唯一的东西。

## @analogy
想想核对一张支票是否兑现的三种办法。你可以打银行的客服电话，相信接电话的人（公共 RPC）。你可以要一张带编码的收据，拿它去核对当天早上由一组审计师盖过章的那页账（带默克尔证明的轻客户端）。你也可以自己保存每一页账，把每一栏都亲手重加一遍（全节点）。第一种最省事，最后一种最安全。

客户端多样性问的是：加总是谁做的？假设镇上每一家审计所都用同一张电子表格，而表格里有一个公式错误。所有审计所都会在同一个错误的总数上签字，那个章就一文不值。如果三家审计所用三张不同的表格，一张出错只会引发意见分歧，而不是错误的共识——吵是吵了点，但安全。以太坊的各个客户端就是那几张不同的表格；三分之一和三分之二这两条线说的是：要有多少家审计所共享同一个错误，一次分歧才会变成账本停摆，一个错误的总数才会变成正式结论。

类比失效的地方：银行的账本有主人，主人可以改正它；以太坊已最终确定的历史没有主人，一个被最终确定的漏洞只能靠一次协调起来、一团乱麻的社会决定来撤销。还有，审计师的章靠的是声誉，而以太坊的同步委员会用密钥签名——而且就这项工作而言，目前没有押金押在上面。

## @misconceptions
- **“我的钱包就是一个节点。”** —— 大多数钱包只是密钥管理器加一个 RPC 客户端。除非你把它指向自己的节点或轻客户端，否则它是在问别人的节点链上写了什么。
- **“运行节点就得质押 32 ETH。”** —— 任何人都可以运行全节点、验证一切，而不必质押。验证者是同时质押并投票的节点。
- **“轻客户端谁也不信任。”** —— 它信任一个最近的检查点，以及 512 人同步委员会中诚实的三分之二。这比信任一台服务器好得多，但比全节点弱。
- **“占三分之二质押的客户端出了漏洞，其他客户端会把它投票否决。”** —— 做不到：三分之二就是最终性门槛。出错的链可以被最终确定，少数派只能拒绝跟随它。
- **“验证链需要一个归档节点。”** —— 全节点就能验证一切；归档节点只是额外保存每一个历史状态，方便快速查询。
- **“恶意的 RPC 能偷走我的钱。”** —— 它没法替你签名。它能谎报余额、扔掉你的交易、记下你是谁。

## @takeaways
- 一个以太坊节点就是一个共识客户端加一个执行客户端，通过 Engine API 通信；带防罚没数据库的验证者客户端保管密钥。
- 全节点从一个可信检查点起重新执行每个区块（部分历史过期后约 2 TB）；归档节点另存每个历史状态；轻客户端只存区块头，用证明来验证。
- 公共 RPC 能撒谎、审查、监视你；`eth_getProof` 让你用几 KB 的证明，把它的回答对照到一个你信任的状态根上（\(|\pi| \approx d \times s\)）。
- 轻客户端跟随 512 人的同步委员会，每个区块头只核对一个聚合签名；Helios 把这套能力带进任何钱包。
- 占比超过三分之一的客户端出错可以让最终性停摆，超过三分之二则可以把错误最终确定。2026 年 9 月，Lighthouse 约占共识层的 52%。

## @quiz
1. 哪个程序执行区块里的交易并计算新的状态根？
   - [ ] 共识客户端
   - [x] 执行客户端
   - [ ] 验证者客户端
   - [ ] RPC 服务商
   > 共识客户端用 `engine_newPayload` 把每个负载交给执行客户端；执行客户端运行 EVM，回答这个负载是否有效、状态根是否对得上。
2. 一个占 40% 质押的共识客户端在所有运行它的节点上都崩溃了。会发生什么？
   - [ ] 没什么明显影响：另外 60% 是多数
   - [ ] 链完全停止出块
   - [x] 区块照常产出，但最终性停摆；如果故障持续超过四个纪元，不活跃泄漏开始
   - [ ] 崩溃的验证者被罚没
   > 60% 低于三分之二的最终性门槛。健康的 60% 里的提议者照样出块，但没有检查点能被证成。崩溃不会被罚没；如果故障持续，泄漏会让最终性恢复。
3. 一个占 70% 质押的客户端接受了一个无效区块。最坏的结果是什么？
   - [x] 无效分支被最终确定；诚实的客户端拒绝它，而出错的验证者不投出可被罚没的票就回不来，于是在正确的链上被泄漏抽干
   - [ ] 另外 30% 把出错的客户端投票否决，什么都不会被最终确定
   - [ ] 所有客户端都会自动切换到出错的链上
   - [ ] 区块被最终确定，但漏洞修复后会被自动撤销
   > 超过三分之二时，出错的多数独自就达到了最终性门槛。协议无法撤销最终性，切换回来需要投环绕票。所以任何客户端都不该超过三分之二。
4. 一个 RPC 对萨姆的账户回应了 `eth_getProof`，给出余额和证明。你还需要什么，才能知道这个回答是真的？
   - [ ] 另一个返回相同余额的 RPC
   - [ ] 这个 RPC 的 TLS 证书
   - [ ] 萨姆的私钥
   - [x] 一个来自你信任的区块头的状态根——来自你自己的共识客户端或轻客户端——拿证明去对照它
   > 证明只说明这个账户包含在“某个”根之下。如果根也是同一台服务器给的，它可以两样都编出来。一个你独立核验过的根才能补上这个缺口。
5. 像 Helios 这样的轻客户端信任什么？
   - [ ] 什么都不信任
   - [x] 一个最近的检查点，以及当前 512 人同步委员会中诚实的三分之二
   - [ ] 它下载数据的那个 RPC 服务商
   - [ ] 全部质押 ETH 的三分之二，和全节点完全一样
   > 轻客户端对每个区块头核对同步委员会的一个聚合签名，其余数据都用默克尔证明验证。它从不信任数据来源，但依赖同步委员会的诚实，而这是比全部质押小得多的一群人。
6. 一个恶意的公共 RPC 服务商能对你做下面哪件事？
   - [ ] 把你的 ETH 转到它自己的地址
   - [ ] 以你的名义签交易
   - [ ] 改变全节点执行的规则
   - [x] 给你看错误的余额、扔掉你发出的交易、记录你的 IP 地址
   > 它从没拿到你的密钥，所以既不能签名也偷不走钱。它控制的是你看到什么、你发出去什么——这要靠验证（证明、轻客户端）和你自己的节点来解决。

## @further
- [ethereum.org：节点与客户端](https://ethereum.org/en/developers/docs/nodes-and-clients/) —— 节点类型、同步模式、硬件和客户端列表。
- [clientdiversity.org](https://clientdiversity.org/) —— 当前的客户端占比、数据来源，以及为什么它很重要。
- [EIP-1186：获取默克尔证明的 RPC 方法](https://eips.ethereum.org/EIPS/eip-1186) —— `eth_getProof` 的规范。
- [Engine API 规范](https://github.com/ethereum/execution-apis/tree/main/src/engine) —— 共识客户端与执行客户端之间的调用，按分叉逐一列出。
- [Helios](https://github.com/a16z/helios) —— 一个用 Rust 写的、能核验不可信 RPC 的轻客户端。
- [EIP-4444：限制执行客户端中的历史数据](https://eips.ethereum.org/EIPS/eip-4444) —— 2025 年清理合并前历史背后的历史过期计划。

## @next
我们一直在说“状态”：余额、nonce、代码、存储，全都由一个根来承诺。它里面到底装了什么？一笔交易又是怎样改变它的？[[accounts-state]] 会打开以太坊的世界状态，从雷米和萨姆的账户开始。
