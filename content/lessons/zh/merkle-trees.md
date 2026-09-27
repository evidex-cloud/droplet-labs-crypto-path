---
id: merkle-trees
prereqs: hashes, signatures
demo: merkle-trees
---

# 默克尔树：一个哈希承诺一整批数据

## @hook
雷米想给 5,000 名玩家发 10,000,000 HBR。把 5,000 个余额写进合约，花的 Gas 比一整个以太坊区块装得下的还多；只写一个 32 字节的**默克尔根**，只占一个存储插槽——之后每个玩家用 13 个哈希就能证明自己那一份。

## @bridge
[[hashes]] 给了我们一份数据的指纹，[[signatures]] 让我们能证明是谁批准了它。这一课给整份*名单*做指纹，让其中任何一条都能用寥寥几个哈希证明，而不需要整份名单。同一个技巧撑起了默克尔空投（[[airdrops]]）、以太坊的状态根（[[accounts-state]]）、轻客户端和 Rollup。这一课落在第 ② 个观念：验证——便宜地核对一件事，不用下载全部数据，也不用信任把数据递给你的人。

## @intuition
雷米的空投名单有 5,000 行，每行一个地址、一个数额。1,000 名抢先体验通行证持有者（萨姆也在其中）每人 2,500 HBR；另外 4,000 名玩家每人 1,875 HBR；合计正好 10,000,000 HBR。合约怎样才能知道谁可以领多少？

- **把整份名单存进合约。** 新开一个存储插槽至少要 20,000 Gas，5,000 行就要 \(5{,}000 \times 20{,}000 = 10^{8}\) Gas——约是一整个以太坊区块 6,000 万 Gas 上限的 1.7 倍。
- **只存整份名单的一个哈希。** 便宜，但玩家要核对其中一行，就得把 5,000 行全交给合约重新哈希。
- **存一棵默克尔树的根。** 便宜，*而且*每一行都能单独核对。

**默克尔树**（Merkle tree，以 Ralph Merkle 命名，他在 1979 年的一份专利申请里描述了它）的搭法像一张淘汰赛对阵表。先把名单的每一行哈希成一片**叶子**；把叶子两两配对，每一对哈希成一个父节点；再把父节点两两配对、再哈希，一直做下去，直到只剩一个哈希：**根**（root）。下面是 Harbor（港湾）名单里的前 8 名玩家，萨姆排第一：

<figure>
<svg viewBox="0 0 680 300" role="img" aria-label="一棵 8 片叶子的默克尔树，高亮了萨姆的路径和证明">
<rect x="18" y="12" width="12" height="12" rx="2" class="fx-hl"/><text x="36" y="23" class="fx-t-sm">萨姆的领取要算出的路径</text>
<rect x="18" y="32" width="12" height="12" rx="2" class="fx-btc"/><text x="36" y="43" class="fx-t-sm">证明：萨姆发送的 3 个兄弟哈希</text>
<text x="420" y="36" class="fx-t-b">根，存在链上</text>
<line x1="45" y1="230" x2="87" y2="196" class="fx-line-hl"/><line x1="129" y1="230" x2="87" y2="196" class="fx-line-muted"/><line x1="213" y1="230" x2="255" y2="196" class="fx-line-muted"/><line x1="297" y1="230" x2="255" y2="196" class="fx-line-muted"/><line x1="381" y1="230" x2="423" y2="196" class="fx-line-muted"/><line x1="465" y1="230" x2="423" y2="196" class="fx-line-muted"/><line x1="549" y1="230" x2="591" y2="196" class="fx-line-muted"/><line x1="633" y1="230" x2="591" y2="196" class="fx-line-muted"/>
<line x1="87" y1="160" x2="171" y2="126" class="fx-line-hl"/><line x1="255" y1="160" x2="171" y2="126" class="fx-line-muted"/><line x1="423" y1="160" x2="507" y2="126" class="fx-line-muted"/><line x1="591" y1="160" x2="507" y2="126" class="fx-line-muted"/>
<line x1="171" y1="90" x2="339" y2="56" class="fx-line-hl"/><line x1="507" y1="90" x2="339" y2="56" class="fx-line-muted"/>
<rect x="274" y="20" width="130" height="36" rx="8" class="fx-fill-ink"/><text x="339" y="42" text-anchor="middle" class="fx-t-inv fx-mono">0x5d23…2899</text>
<rect x="116" y="90" width="110" height="36" rx="8" class="fx-hl"/><text x="171" y="112" text-anchor="middle" class="fx-t-sm fx-mono">0xe18c…afdb</text>
<rect x="452" y="90" width="110" height="36" rx="8" class="fx-btc"/><text x="507" y="112" text-anchor="middle" class="fx-t-sm fx-mono">0xdc56…b19a</text>
<rect x="32" y="160" width="110" height="36" rx="8" class="fx-hl"/><text x="87" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x1b0a…fed7</text>
<rect x="200" y="160" width="110" height="36" rx="8" class="fx-btc"/><text x="255" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x2030…897f</text>
<rect x="368" y="160" width="110" height="36" rx="8" class="fx-box"/><text x="423" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0xe87c…d0c6</text>
<rect x="536" y="160" width="110" height="36" rx="8" class="fx-box"/><text x="591" y="182" text-anchor="middle" class="fx-t-sm fx-mono">0x5384…79f2</text>
<rect x="6" y="230" width="78" height="36" rx="7" class="fx-hl"/><text x="45" y="252" text-anchor="middle" class="fx-t-sm fx-mono">a3c6…a282</text>
<rect x="90" y="230" width="78" height="36" rx="7" class="fx-btc"/><text x="129" y="252" text-anchor="middle" class="fx-t-sm fx-mono">ff6f…da42</text>
<rect x="174" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="213" y="252" text-anchor="middle" class="fx-t-sm fx-mono">b325…c026</text>
<rect x="258" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="297" y="252" text-anchor="middle" class="fx-t-sm fx-mono">c6eb…88c1</text>
<rect x="342" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="381" y="252" text-anchor="middle" class="fx-t-sm fx-mono">99a5…2c3d</text>
<rect x="426" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="465" y="252" text-anchor="middle" class="fx-t-sm fx-mono">20a6…1614</text>
<rect x="510" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="549" y="252" text-anchor="middle" class="fx-t-sm fx-mono">f3d0…17b5</text>
<rect x="594" y="230" width="78" height="36" rx="7" class="fx-box"/><text x="633" y="252" text-anchor="middle" class="fx-t-sm fx-mono">f07f…babe</text>
<text x="45" y="284" text-anchor="middle" class="fx-t-b">萨姆</text><text x="129" y="284" text-anchor="middle" class="fx-t-sm">#1</text><text x="213" y="284" text-anchor="middle" class="fx-t-sm">#2</text><text x="297" y="284" text-anchor="middle" class="fx-t-sm">#3</text><text x="381" y="284" text-anchor="middle" class="fx-t-sm">#4</text><text x="465" y="284" text-anchor="middle" class="fx-t-sm">#5</text><text x="549" y="284" text-anchor="middle" class="fx-t-sm">#6</text><text x="633" y="284" text-anchor="middle" class="fx-t-sm">#7</text>
</svg>
<figcaption>图 1 · Harbor 5,000 片空投叶子里的前 8 片（真实的 Keccak-256 值，已缩写）。要证明萨姆那一行，萨姆只需发送三个橙色的兄弟哈希；验证方重新算出蓝色的路径，再把结果和根比对。另外四片叶子根本不用露面。</figcaption>
</figure>

要证明某一行在名单里，你不需要整份名单。你只需要这一行本身，外加往上每一层的**兄弟**哈希——对阵表上一路遇到的对手。验证方把叶子和第一个兄弟一起哈希，再把结果和第二个兄弟一起哈希，依此类推。如果最后得到的哈希等于根，这一行就在名单里。萨姆的数额哪怕只改一个数字，叶子就变了，路径上的每个哈希都会变，顶上就对不上了。

兄弟哈希的个数等于层数，而层数随名单长度的*对数*增长：8 名玩家要 3 个，5,000 名要 13 个，一百万名要 20 个。

> [!REMI] 5,000 名玩家，一个插槽
> 雷米的空投合约只存一个 32 字节的根：`0x242d91e4…5776a5f8`，由全部 5,000 片叶子算出（下面的演示会在你的浏览器里一眨眼重建它）。萨姆领取 2,500 HBR 时，萨姆的钱包发送地址、数额和一份 13 个哈希的证明——共 416 字节。合约重新算 13 次哈希，得到根，然后付款。其余 4,999 名玩家那几行，在他们自己来领之前，根本不会碰到链。

> [!THINK] 下一赛季，Harbor 增长到 1,000,000 名玩家。每份证明现在要几个哈希？10 亿名呢？
> 先猜，再点开答案。
> ---
> 20 个和 30 个。名单每翻一倍，只多一层：\(\lceil \log_2 10^{6} \rceil = 20\)，\(\lceil \log_2 10^{9} \rceil = 30\)。名单从 Harbor 的 5,000 人涨了 20 万倍，证明只从 13 个哈希涨到 30 个。

这一课拆成五块：

- ① 精确地看：怎样建树、怎样验证证明
- ② OpenZeppelin 的约定：排序配对、双重哈希的叶子，以及它们挡住的攻击
- ③ 成本：存储、calldata 与哈希的 Gas
- ④ 默克尔–帕特里夏树：以太坊怎样承诺它的整个状态
- ⑤ 变体与现状（2026 年）：稀疏树、求和树，以及转向二叉树

## @mechanics

### ① 怎样建树、怎样验证证明

从 \(n\) 条数据 \(D_1, \dots, D_n\) 开始。每片叶子是一条数据的哈希，\(\ell_i = H(D_i)\)；每个内部节点是它两个子节点的哈希。对一片叶子 \(\ell\) 和它的证明 \(\pi = (p_1, \dots, p_m)\)（从下往上的兄弟哈希），验证就是一个循环：

$$
\begin{aligned}
h_0 &= \ell, \qquad h_j = H\big(\min(h_{j-1}, p_j) \,\|\, \max(h_{j-1}, p_j)\big) \\
&\text{若 } h_m = \text{根，则接受}
\end{aligned}
$$

其中 \(h_j\) 是第 \(j\) 步之后算出的哈希，\(p_j\) 是证明里的第 \(j\) 个兄弟，\(\min\) 和 \(\max\) 按数值大小给两个 32 字节的值排序（即第 ② 部分的“排序配对”规则），\(\|\) 表示把它们拼接起来。步数最多是

$$
m = \lceil \log_2 n \rceil
$$

其中 \(n\) 是叶子数，\(\lceil \cdot \rceil\) 表示向上取整。对 Harbor 来说，\(\lceil \log_2 5{,}000 \rceil = \lceil 12.29 \rceil = 13\)。

> [!EXAMPLE] 萨姆在 8 叶小树里的证明，逐个哈希
> 叶子 \(h_0\) = `0xa3c6…a282`。
> - 第 1 步：兄弟 `0xff6f…da42` → \(h_1\) = `0x1b0a…fed7`
> - 第 2 步：兄弟 `0x2030…897f` → \(h_2\) = `0xe18c…afdb`
> - 第 3 步：兄弟 `0xdc56…b19a` → \(h_3\) = `0x5d23…2899` = 根 ✓
>
> 在完整的 5,000 叶大树里，萨姆的前三个兄弟正是这三个哈希；再往上十个，路径就到达根 `0x242d…a5f8`。

**节点个数是奇数时。** 5,000 减半成 2,500、1,250、625——这时就有一个节点落了单。各家设计在这里分道扬镳。课程引擎让落单的节点原样升上一层（于是各层节点数是 5,000 → 2,500 → 1,250 → 625 → 313 → 157 → 79 → 40 → 20 → 10 → 5 → 3 → 2 → 1；在我们这棵树里，4,096 名玩家的证明有 13 个哈希，896 名有 11 个，8 名只有 7 个）。比特币则把最后一个哈希复制一份去配对，这个选择曾让两份不同的交易列表算出同一个根（CVE-2012-2459）。OpenZeppelin 的 JavaScript 库 `StandardMerkleTree` 用的是存放在数组里的完全二叉树。不同布局算出的根不同；但每种布局的证明，都能用同一套链上检查来验证。

### ② OpenZeppelin 的约定，以及它们挡住的攻击

大多数以太坊合约用 OpenZeppelin 的 `MerkleProof` 库来验证证明，它定下了两条约定。

**排序配对。** 哈希两个子节点之前，库会把数值较小的那个放在前面。于是证明里不需要“左还是右”的标记。代价是：排序配对的证明只能说明一片叶子*在*树里，却说明不了它*在第几个位置*。空投用它没问题；如果名单的位置本身有意义（比如“第 17 名获奖者”），就要把序号放进叶子里。

**双重哈希的叶子。** 对 \((\text{账户}, \text{数额})\) 形式的空投，推荐的叶子是

$$
\ell = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(\text{账户}, \text{数额}))\big)
$$

其中 `abi.encode` 把每个值补齐到 32 字节。对萨姆来说是 64 字节：`0x000…0427a8667…6ba9081`（萨姆的地址，左侧补零），后面跟着 `0x000…0878678326eac900000`（2,500 HBR = \(2{,}500 \times 10^{18}\) 个最小单位）。为什么要哈希两次？因为一个内部节点恰好也是 64 个字节的哈希——两个子哈希并排放在一起。如果叶子只哈希一次，攻击者就能把某个内部节点的两个子节点当成一条 64 字节的“记录”交上来，再附上从这个内部节点往上的证明，于是一条从未出现在名单里的记录也能通过验证。叶子哈希两次，叶子和内部节点就成了两种不同的东西，这种混淆也就不可能发生。

> [!WARN] 一个你可以亲手跑的第二原像攻击
> 主演示里的“马洛里的把戏”按钮，会在“只哈希一次的 64 字节记录”上建一棵树，让马洛里把某个内部节点的原像当成记录提交，你会看到 `verify` 返回 `true`；换成双重哈希，它返回 `false`。对这里这种空投格式，伪造的记录还得在地址补零的位置凑出 12 个零字节（约 \(2^{96}\) 次尝试）；可如果记录由两个 32 字节的数值组成，这一招毫无门槛。双重哈希把这一整类攻击一次性堵死。

下面是一次领取的核心逻辑，写法和 [[airdrops]] 里完整搭建时一致（只是片段，不是完整合约）：

```solidity
// fragment: the core of a Merkle airdrop claim (OpenZeppelin v5)
bytes32 public immutable root;   // one slot for 5,000 players
mapping(address => bool) public claimed;   // a bitmap is cheaper

function claim(
    address account,
    uint256 amount,
    bytes32[] calldata proof
) external {
    if (claimed[account]) revert AlreadyClaimed();
    bytes32 leaf = keccak256(
        bytes.concat(keccak256(abi.encode(account, amount)))
    );
    if (!MerkleProof.verify(proof, root, leaf)) revert InvalidProof();
    claimed[account] = true;
    token.transfer(account, amount);
}
```

有两个细节很要紧。叶子把账户和数额*一起*绑定了，所以萨姆既领不了别人那一行，也领不了更大的数。`claimed` 记录也必不可少：默克尔证明永远有效，没有这条记录，萨姆可以拿同一行一遍又一遍地领。

### ③ 成本

合约只存 32 个字节。每次领取为自己的证明买单：证明作为 calldata 传进来，合约每一层做一次哈希。

$$
g_{\text{证明}} \approx \lceil \log_2 n \rceil \times \big(\underbrace{32 \times 16}_{\text{calldata}} + \underbrace{30 + 6 \times 2}_{\text{对 64 字节做 KECCAK256}}\big)
$$

其中 \(n\) 是叶子数；16 Gas 是一个非零 calldata 字节的价格（随机的哈希几乎不会出现零字节）；KECCAK256 操作码的价格是 30 Gas，外加每 32 字节一个字 6 Gas。循环本身的开销还会再加一点。

> [!EXAMPLE] Harbor 的账
> - 把每一行都存下来：\(5{,}000 \times 20{,}000 = 10^{8}\) Gas，按 6,000 万的 Gas 上限约等于 1.7 个满区块。
> - 只存根：新开一个插槽，20,000 Gas，只付一次。
> - 萨姆的证明：\(13 \times 32 = 416\) 字节，calldata 约 \(13 \times 512 = 6{,}656\) Gas，再加 \(13 \times 42 = 546\) Gas 的哈希——在领取的其他开销之上，多出约 7,200 Gas。
>
> 占大头的是数据，不是哈希。在 Base 这样的 L2 上，同样一次领取只要零点几美分：L2 的 Gas 很便宜，calldata 也是压缩成批次后才送到 L1 的（见 [[rollups]]）。

把 \(n\) 从 Harbor 的 5,000 拖到 10 亿，看证明怎样每翻一倍才多一个哈希，而“全部存下来”的成本怎样爆炸：

::demo[merkle-trees-size]

### ④ 默克尔–帕特里夏树：以太坊怎样承诺它的整个状态

每个以太坊区块头都带着三个默克尔承诺：**`stateRoot`**（所有账户）、**`transactionsRoot`**（本区块的交易）和 **`receiptsRoot`**（交易的结果与日志）。状态是一张从地址到账户的映射——nonce、余额、`storageRoot`（这个账户自己存储树的根）和 `codeHash`——它存放在一棵**默克尔–帕特里夏树**（Merkle–Patricia trie）里：

- 键是 \(\text{keccak256}(\text{地址})\)，按 64 个十六进制数字来读。雷米的键以 `4`、`9`、`0`、`f`……开头；萨姆的以 `f`、`c`、`a`、`d`……开头。
- **分支节点**有 16 个子节点槽位，每个十六进制数字一个，所以这棵树是*十六叉*的，不是二叉的。**扩展节点**和**叶子节点**把只有一个键经过的长段路径压缩起来。
- 每个节点都用它的 Keccak-256 哈希来引用，所以根哈希承诺了每一个账户，道理和默克尔根完全一样。

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="简化的默克尔–帕特里夏树：16 个槽位的分支节点一路通向雷米的账户叶子">
<text x="20" y="26" class="fx-t-b">stateRoot = H(根节点)</text>
<rect x="100" y="40" width="480" height="28" rx="4" class="fx-box2"/>
<rect x="220" y="40" width="30" height="28" class="fx-hl"/><rect x="550" y="40" width="30" height="28" class="fx-blue"/>
<text x="115" y="59" text-anchor="middle" class="fx-t-sm">0</text><text x="145" y="59" text-anchor="middle" class="fx-t-sm">1</text><text x="175" y="59" text-anchor="middle" class="fx-t-sm">2</text><text x="205" y="59" text-anchor="middle" class="fx-t-sm">3</text><text x="235" y="59" text-anchor="middle" class="fx-t-b">4</text><text x="265" y="59" text-anchor="middle" class="fx-t-sm">5</text><text x="295" y="59" text-anchor="middle" class="fx-t-sm">6</text><text x="325" y="59" text-anchor="middle" class="fx-t-sm">7</text><text x="355" y="59" text-anchor="middle" class="fx-t-sm">8</text><text x="385" y="59" text-anchor="middle" class="fx-t-sm">9</text><text x="415" y="59" text-anchor="middle" class="fx-t-sm">a</text><text x="445" y="59" text-anchor="middle" class="fx-t-sm">b</text><text x="475" y="59" text-anchor="middle" class="fx-t-sm">c</text><text x="505" y="59" text-anchor="middle" class="fx-t-sm">d</text><text x="535" y="59" text-anchor="middle" class="fx-t-sm">e</text><text x="565" y="59" text-anchor="middle" class="fx-t-b">f</text>
<text x="590" y="59" class="fx-t-sm">分支</text>
<line x1="235" y1="68" x2="235" y2="120" class="fx-line-hl"/><line x1="565" y1="68" x2="600" y2="120" class="fx-line-blue"/>
<rect x="60" y="120" width="480" height="28" rx="4" class="fx-box2"/>
<rect x="330" y="120" width="30" height="28" class="fx-hl"/>
<text x="75" y="139" text-anchor="middle" class="fx-t-sm">0</text><text x="105" y="139" text-anchor="middle" class="fx-t-sm">1</text><text x="135" y="139" text-anchor="middle" class="fx-t-sm">2</text><text x="165" y="139" text-anchor="middle" class="fx-t-sm">3</text><text x="195" y="139" text-anchor="middle" class="fx-t-sm">4</text><text x="225" y="139" text-anchor="middle" class="fx-t-sm">5</text><text x="255" y="139" text-anchor="middle" class="fx-t-sm">6</text><text x="285" y="139" text-anchor="middle" class="fx-t-sm">7</text><text x="315" y="139" text-anchor="middle" class="fx-t-sm">8</text><text x="345" y="139" text-anchor="middle" class="fx-t-b">9</text><text x="375" y="139" text-anchor="middle" class="fx-t-sm">a</text><text x="405" y="139" text-anchor="middle" class="fx-t-sm">b</text><text x="435" y="139" text-anchor="middle" class="fx-t-sm">c</text><text x="465" y="139" text-anchor="middle" class="fx-t-sm">d</text><text x="495" y="139" text-anchor="middle" class="fx-t-sm">e</text><text x="525" y="139" text-anchor="middle" class="fx-t-sm">f</text>
<rect x="556" y="120" width="116" height="44" rx="8" class="fx-blue"/><text x="614" y="138" text-anchor="middle" class="fx-t-sm">萨姆的分支</text><text x="614" y="155" text-anchor="middle" class="fx-t-sm">（路径 f c a d…）</text>
<line x1="345" y1="148" x2="345" y2="200" class="fx-line-hl"/>
<rect x="120" y="200" width="450" height="52" rx="8" class="fx-hl"/>
<text x="345" y="222" text-anchor="middle" class="fx-t-b">叶子：剩余路径 0ff8b3…6d2fff</text>
<text x="345" y="241" text-anchor="middle" class="fx-t-sm">值 = 0xF4Fc…0fd8 的 RLP(nonce, 余额, storageRoot, codeHash)</text>
<text x="340" y="278" text-anchor="middle" class="fx-t-sm">雷米的证明 = 这条路径上的三个节点。已简化：主网的真实路径会经过更多分支层。</text>
</svg>
<figcaption>图 2 · 简化的默克尔–帕特里夏树。雷米的键 \(\text{keccak256}(\text{地址})\) 以 4、9……开头，于是路径先走 4 号槽，再走 9 号槽，最后落在存放雷米账户的叶子上。证明就是路径上的节点列表；每个节点的哈希都出现在它的父节点里，一直到区块头里的状态根。</figcaption>
</figure>

一个账户的证明，就是它路径上的那些节点。JSON-RPC 方法 `eth_getProof` 会把它们返回给你；任何手握一个可信区块头的人，都能核对 RPC 服务商关于某个余额或存储插槽的回答，而不必信任这个服务商（[[nodes-clients]] 会在一棵玩具树上跑这个检查）。因为一个分支节点最多装 16 个子哈希，单个证明节点就可能超过 500 字节，一份完整的账户证明有好几 KB——这也是以太坊研究者想换成二叉树的原因之一（见第 ⑤ 部分）。

别处的例子：比特币把本区块交易的默克尔根放进 80 字节的区块头，轻钱包因此能核对一笔付款确实在某个区块里（姊妹课程 [Satoshi Path · 聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/) 讲了这种“SPV”）。Rollup 把自己的状态根提交到 L1，提款就用默克尔证明对照这些根来证明（见 [[rollups]]）。

### ⑤ 变体与现状（2026 年）

- **稀疏默克尔树。** 给每一个可能的键都留一个叶子位置——\(2^{256}\) 片叶子，几乎全是空的。空子树的哈希都是已知、可以预先算好的，所以这棵树存起来很便宜，还能证明**不存在**：“这个键上的叶子是空的”。许多零知识系统和 Rollup 都用它。
- **默克尔求和树。** 每个节点还带着它下面所有余额的总和，于是交易所可以为全体客户余额公布一个根，每个客户都能核对自己的余额被算了进去——也就是 [[custody]] 里那个储备证明的小玩具。它证明的是负债被计入，并不证明资产真的存在。
- **大规模空投。** Uniswap 在 2020 年 9 月的 UNI 分发中，通过一个默克尔分发合约，给约 251,534 个地址每个 400 UNI；每次领取都带着一份 \(\lceil \log_2 251{,}534 \rceil = 18\) 个哈希的证明。
- **以太坊的下一代状态树。** Verkle 树（建立在多项式承诺之上）已经不再是计划。截至 2026 年，方案是一棵统一的**二叉树**（EIP-7864，仍是草案），目标是让无状态客户端拿到很小的证明；以太坊基金会的一个团队发现，约 80% 的状态超过一年没被碰过（2025 年 12 月），这也是重组状态的理由之一。基金会预计迁移将从 Hegotá 之后的那次分叉（暂称 `I*`）开始，并延续到更往后。
- **在零知识证明里用。** 在零知识电路*里面*证明默克尔成员身份——“我是这 5,000 名玩家之一，但不告诉你是哪一个”——是匿名凭证和混币器的核心；电路里通常把 Keccak 换成一种算术运算上便宜的哈希（见 [[zk-apps]]）。

## @analogy
想象一座大图书馆，想向任何访客证明某本书就在馆里——又不让访客挨个书架去查。

馆员给每本书做一枚指纹。每一层书板上的两本书，合成这层书板的指纹；每个书柜的两层书板，合成书柜的指纹；每条过道的两个书柜，合成过道的指纹……一直做到整座图书馆只剩一枚指纹，刻在大门上方。要证明《Harbor·卷一》在馆里，馆员把这本书，外加每一层的一枚指纹交给访客：旁边那本书的、旁边那层书板的、旁边那个书柜的……5,000 本书只要 13 枚指纹。访客把它们重新合成，和大门上刻的那枚比对。

这个类比说明了为什么证明很短、为什么值得信任：访客从头到尾没有信任馆员，只信任门上的刻字。它在三处失效。真实的图书馆可以悄悄拿走一本书而不改门上的字；默克尔树里，任何一本书的任何改动都会改变根，所以门上的刻字永远精确。门上的刻字也说不出馆里*没有*什么，除非书被放在固定的位置上（稀疏树）。最后，刻字里一本书都没有：如果馆员把目录烧了，根还在，却再也没人能出示证明——数据本身必须在某个地方保持可取用，这就是 [[data-availability]] 要解决的问题。

## @misconceptions
- **“有了默克尔根就能重建名单。”** —— 根是一个 32 字节的承诺，不是压缩后的副本。名单必须公开或另外保存；没有它，谁也造不出证明。
- **“证明需要整份名单。”** —— 只需要每层一个兄弟哈希：\(\lceil \log_2 n \rceil\) 个，5,000 名玩家就是 13 个。
- **“默克尔证明能说明一项在第几位，还能说明别的项不存在。”** —— 排序配对的证明只能说明成员身份。位置要把序号放进叶子；“不存在”要用有序树或稀疏树。
- **“每片叶子哈希一次就够了。”** —— 如果叶子和内部节点都是 64 字节的哈希，内部节点就能冒充叶子。叶子要哈希两次（或加前缀），把两者分开。
- **“证明有效，就该付款。”** —— 证明永远有效。合约还必须记下谁已经领过，否则同一份证明会一遍遍地付钱。
- **“以太坊今天的状态是一棵二叉默克尔树。”** —— 它是十六叉的默克尔–帕特里夏树。二叉树（EIP-7864）还是草案；Verkle 树已被放弃。

## @takeaways
- 默克尔树把一份名单两两哈希到一个根；根承诺了其中每一项。
- 包含证明就是每层一个兄弟哈希：\(\lceil \log_2 n \rceil\) 个（5,000 名玩家 13 个，一百万名 20 个）。
- OpenZeppelin 的 `MerkleProof` 对排序后的两个子节点做哈希（只证明成员身份，不证明位置），并要求叶子双重哈希，以挡住第二原像把戏。
- 存下 5,000 行约需 \(10^{8}\) Gas；根只占一个插槽，每次领取的证明约 7,200 Gas，大头是 calldata。
- 以太坊用十六叉的默克尔–帕特里夏树承诺状态、交易和收据；`eth_getProof` 让任何人都能拿可信的状态根核对 RPC 的回答。
- 根不存数据：名单必须保持可取用，领取也必须记录下来，防止重复付款。

## @quiz
1. 雷米给 5,000 名玩家的空投证明有 13 个哈希。如果是 1,000,000 名玩家，证明大约有：
   - [ ] 200 个哈希
   - [x] 20 个哈希
   - [ ] 13 个哈希，因为证明长度是固定的
   - [ ] 1,000 个哈希
   > 证明长度是 \(\lceil \log_2 n \rceil\)：\(\lceil \log_2 10^{6} \rceil = 20\)。名单翻一倍只多一个哈希，证明不会成倍增长。
2. 萨姆提交了正确的 13 个哈希的证明，却把领取数额从 2,500 改成了 25,000 HBR。结果会怎样？
   - [ ] 领取成功，因为证明本身是真的
   - [ ] 领取成功，但只按树里的 2,500 HBR 发放
   - [ ] 合约请雷米确认新的数额
   - [x] 叶子变了，重新算出的根对不上，领取被回滚
   > 叶子把账户和数额放在一起哈希。数额不同，叶子就不同，路径上每个哈希都跟着变，最后的值就对不上存着的根。
3. OpenZeppelin 为什么建议把空投叶子哈希两次？
   - [x] 让内部节点那 64 字节的原像没法冒充成叶子
   - [ ] 因为单次 Keccak-256 不抗碰撞
   - [ ] 为了让证明更短
   - [ ] 让叶子同时编码它在树里的位置
   > 内部节点是两个 32 字节子节点的哈希。如果叶子只是一条 64 字节记录的单次哈希，攻击者就能把某个内部节点的两个子节点当成一条“记录”交上来。双重哈希让叶子和内部节点成为两种不同的值。
4. 为了这次空投，雷米的合约需要在链上存什么？
   - [ ] 全部 5,000 个地址和数额
   - [ ] 每名玩家一个签名
   - [x] 32 字节的默克尔根，外加一份“谁已经领过”的记录
   - [ ] 什么都不用存：证明里什么都有
   > 有了根，合约就能核对任何一行；“已领取”记录挡住同一份有效证明重复付款。完整名单放在链下公开，玩家才能造出自己的证明。
5. 一个轻客户端手里有一个可信的区块头。它怎样在不信任 RPC 服务商的前提下，核对服务商报告的萨姆余额？
   - [ ] 做不到；余额只能靠信任 RPC 服务商来获取
   - [x] 要一份默克尔–帕特里夏证明（`eth_getProof`），对照区块头里的 `stateRoot` 核对
   - [ ] 问两家不同的服务商，取平均值
   - [ ] 验证萨姆对这个余额的签名
   > 状态根承诺了每一个账户。通往萨姆账户那条路径上的节点，要么能哈希到这个根，要么不能；撒谎的服务商造不出一个假余额的有效证明。
6. 排序配对的默克尔证明*不能*说明什么？
   - [ ] 叶子包含在树里
   - [ ] 根是用 Keccak-256 算的
   - [x] 叶子在名单里的位置（序号）
   - [ ] 证明很短
   > 哈希前先给每一对排序，就丢掉了左右信息，所以证明只能说明成员身份。如果位置重要，就把序号放进叶子里。

## @further
- [OpenZeppelin MerkleProof.sol](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/master/contracts/utils/cryptography/MerkleProof.sol) —— 大多数合约使用的链上验证器，含排序配对规则。
- [OpenZeppelin merkle-tree 库](https://github.com/OpenZeppelin/merkle-tree) —— `StandardMerkleTree` JavaScript 库，以及叶子要双重哈希的理由。
- [默克尔–帕特里夏树（ethereum.org）](https://ethereum.org/developers/docs/data-structures-and-encoding/patricia-merkle-trie/) —— 以太坊里的分支、扩展与叶子节点。
- [EIP-7864：用统一的二叉树存放以太坊状态](https://eips.ethereum.org/EIPS/eip-7864) —— 取代 Verkle 计划的那份草案。
- [比特币白皮书](https://bitcoin.org/bitcoin.pdf) —— 第 7–8 节引入了交易默克尔树和简化支付验证。
- [默克尔树（维基百科）](https://en.wikipedia.org/wiki/Merkle_tree) —— 历史与第二原像问题，一处看全。

## @next
默克尔根在任何人看到细节之前，就把整份名单锁定了。如果你想锁定的是一个秘密——抽奖箱的种子、一份密封出价、一张选票——并且以后再揭晓，还要证明它从没改过呢？在一台一切都公开的计算机上，又怎样得到公平的随机数？[[commitments]] 会回答这两个问题。
