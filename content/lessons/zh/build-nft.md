---
id: build-nft
prereqs: nft-standards, merkle-trees, commitments, testing
demo: build-nft
---

# 动手：铸造一个 NFT 系列

## @hook
5,000 艘船。前 1,000 艘免费送给早期玩家——他们用 10 个哈希证明自己在一份合约从不保存的名单上。其他人每艘付 0.002 ETH。每次转售都向 DAO 报告 5% 的版税。而且谁都没法——包括雷米——决定哪位买家拿到稀有的船。这一切装进一个 150 行、能编译的合约里，你会在下面亲手运行它。

## @bridge
[[nft-standards]] 给了我们接口：所有者、授权、`tokenURI`、版税。[[merkle-trees]] 给了我们一种办法：用 32 字节的根核对一份上千人的名单；[[commitments]] 给了我们另一种：现在锁定一样东西，以后打开，并且能证明它没被改过。这一课把三者拼成 `HarborBoats`。它落在第 ③ 个观念：所有权——谁可以铸造、谁能改什么、哪些东西连所有者也碰不得；同时落在第 ④ 个观念：激励——一次发行就是一场赛跑，机器人、内部人和马洛里读的是同一套规则。

## @intuition
雷米的发行计划分三幕。

**第一幕：早期玩家（第 0 天）。** Harbor 最早的 1,000 名玩家——也就是抢先体验的买家，萨姆排第一——每人可以**免费铸造一艘船**。他们正好是 [[merkle-trees]] 里那份标准空投名单上的 0–999 号玩家。把 1,000 个地址写进合约，要占 1,000 个新存储插槽；合约改为只存一个默克尔根，每位玩家自带一份证明。1,000 片叶子，一份证明最多 \(\lceil \log_2 1{,}000 \rceil = 10\) 个哈希。

**第二幕：公开发售（第 1 天起）。** 任何人每笔交易最多铸造 10 艘，每艘 **0.002 ETH**，直到铸满 5,000 艘。第 5,000 艘铸出时，销售自动关闭。

**第三幕：揭示。** 销售关闭之前，每艘船显示的都是同一个“？”占位图。5,000 个元数据文件在第一次铸造*之前*就已定好、并算出了哈希。销售结束后，由一个谁都无法事先知道的区块哈希选出一个随机偏移，第 \(i\) 号船拿到编号为 \(i\) 加上偏移的那个文件。直到这时，雷米才公开文件夹。

<figure>
<svg viewBox="0 0 680 290" role="img" aria-label="HarborBoats 的两条铸造路径，以及每条路径要通过的检查">
<defs><marker id="build-nft-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="170" y="20" text-anchor="middle" class="fx-t-b">第 0 天 · 白名单</text><text x="510" y="20" text-anchor="middle" class="fx-t-b">第 1 天起 · 公开发售</text>
<rect x="20" y="32" width="300" height="36" rx="8" class="fx-hl"/><text x="170" y="55" text-anchor="middle" class="fx-t">早期玩家：allowlistMint(proof)</text>
<rect x="360" y="32" width="300" height="36" rx="8" class="fx-hl"/><text x="510" y="55" text-anchor="middle" class="fx-t">任何人：publicMint(qty) + qty × 0.002 ETH</text>
<rect x="20" y="84" width="300" height="84" rx="8" class="fx-box"/><text x="36" y="106" class="fx-t-sm">✓ 早于 publicStart</text><text x="36" y="126" class="fx-t-sm">✓ 这个地址还没领过</text><text x="36" y="146" class="fx-t-sm">✓ 证明能把 leaf(msg.sender) 一路哈希到</text><text x="36" y="162" class="fx-t-sm">   合约里那个 32 字节的根</text>
<rect x="360" y="84" width="300" height="84" rx="8" class="fx-box"/><text x="376" y="106" class="fx-t-sm">✓ 不早于 publicStart</text><text x="376" y="126" class="fx-t-sm">✓ 1 ≤ qty ≤ 10</text><text x="376" y="146" class="fx-t-sm">✓ msg.value 恰好等于 qty × 0.002 ETH</text>
<line x1="170" y1="68" x2="170" y2="80" class="fx-line" marker-end="url(#build-nft-ah)"/><line x1="510" y1="68" x2="510" y2="80" class="fx-line" marker-end="url(#build-nft-ah)"/>
<line x1="170" y1="168" x2="300" y2="196" class="fx-line" marker-end="url(#build-nft-ah)"/><line x1="510" y1="168" x2="380" y2="196" class="fx-line" marker-end="url(#build-nft-ah)"/>
<rect x="170" y="200" width="340" height="44" rx="8" class="fx-ok"/><text x="340" y="219" text-anchor="middle" class="fx-t-b">_mintNext：id = totalMinted + 1 ≤ 5,000</text><text x="340" y="236" text-anchor="middle" class="fx-t-sm">销售未关闭 → _safeMint(买家, id)</text>
<line x1="340" y1="244" x2="340" y2="258" class="fx-line-bad" marker-end="url(#build-nft-ah)"/>
<text x="340" y="276" text-anchor="middle" class="fx-t-bad">id = 5,000：销售关闭，揭示区块随之确定</text>
</svg>
<figcaption>图 1 · 两扇门，通向同一个铸造函数。每扇门检查自己的规则；两条路都汇入 `_mintNext`，由它守住 5,000 的上限。任何一项检查不过，整笔交易就带着一个具名错误回滚，买家照样要为这次尝试付 Gas。</figcaption>
</figure>

> [!REMI] 这次发行的账
> 如果 1,000 名早期玩家都来领取，公众就买走另外 4,000 艘：收入 \(4{,}000 \times 0.002 = 8\) ETH，按示意价每 ETH 2,700 美元约合 21,600 美元，雷米把它提到工作室。每艘船都向 DAO 金库 `0x31b8…fc6F` 报告 5% 的版税（500 个基点，ERC-2981）。元数据放在 IPFS 上；构造函数只存一个覆盖全部 5,000 个文件的哈希，玩家以后可以核对：雷米揭示的，正是铸造前定下的那一套。

> [!THINK] 为什么不在第 0 天就公开船的美术和属性，让买家知道自己买的是什么？
> 先猜，再点开答案。
> ---
> 因为代币编号是按顺序发出去的。如果 17 号文件是一艘 Clipper（快速帆船），而大家都知道 17 号船拿 17 号文件，机器人就会盯着计数器，在轮到 17 号时精准出手——而最先知道文件内容的雷米，也可以替朋友铸下稀有的那几艘。把“编号 → 文件”的对应关系藏到销售结束，再交给一个谁都控制不了的数字决定，铸造就变成了一次公平的抽签：每位买家的船成为稀有船的机会都一样。

这一课末尾的主演示，会在课程 EVM 里运行这一课自己编译出来的合约：真实的证明、真实的 Gas、真实的回滚。这一课拆成六块：

- ① 骨架：状态、常量和构造函数
- ② 白名单铸造：每位玩家一份默克尔证明
- ③ 公开铸造：付款、供应上限与 Gas
- ④ 公平揭示：先承诺文件，再用区块哈希平移
- ⑤ 版税、提款、所有者权限——以及完整文件
- ⑥ 测试、部署与元数据流水线

## @mechanics

### ① 骨架：状态、常量和构造函数

`HarborBoats` 继承三个 OpenZeppelin v5 合约：`ERC721`（所有者、授权、事件）、`ERC2981`（版税报告）和 `Ownable`（一个管理员地址，目前是雷米的）。它自己的状态很少：

```solidity
// fragment: HarborBoats state and constructor
uint256 public constant MAX_SUPPLY = 5_000;
uint256 public constant PRICE = 0.002 ether;
uint256 public constant MAX_PER_TX = 10;
uint256 public constant REVEAL_DELAY = 5; // blocks

bytes32 public immutable allowlistRoot; // 1,000 early players
bytes32 public immutable provenance;   // hash of the 5,000 files
uint256 public immutable publicStart;  // unix time

uint256 public totalMinted;
mapping(address => bool) public claimed; // allowlist used
bool public mintClosed;
uint256 public revealBlock; // future block that picks the shift
uint256 public offset;      // random shift, 0 … 4,999
bool public offsetSet;
string private _hiddenURI;  // one placeholder for every boat
string private _base;       // "ipfs://<folder CID>/" after reveal

constructor(
    bytes32 root,
    bytes32 prov,
    uint256 start,
    address dao,
    string memory hidden
) ERC721("Harbor Boats", "BOAT") Ownable(msg.sender) {
    allowlistRoot = root;
    provenance = prov;
    publicStart = start;
    _hiddenURI = hidden;
    _setDefaultRoyalty(dao, 500); // 500 / 10,000 = 5% to the DAO
}
```

常量和不可变量（immutable）直接烧进字节码，读取只要几个 Gas，而不是 2,100 Gas 的冷存储读取——更重要的是，**部署之后谁也改不了它们**。合约里没有任何函数能换掉白名单的根、溯源哈希或价格。雷米部署时用的参数如下，全部用课程引擎算出：

| 参数 | 值 | 含义 |
|---|---|---|
| `root` | `0x5902ece5…cf68584f` | 0–999 号玩家叶子上的默克尔根 |
| `prov` | `0x8dedc0e6…f1998647` | 5,000 个元数据文件的溯源哈希（第 ④ 部分） |
| `start` | `1,790,086,400` | 公开发售在部署时刻 1,790,000,000 之后 24 小时开始 |
| `dao` | `0x31b8…fc6F` | 版税接收方：DAO 金库 |
| `hidden` | `ipfs://bafkreibcgh…xq4e` | 揭示之前每艘船都显示的占位文件 |

代币编号从 1 到 5,000，由一个计数器依次发出。OpenZeppelin 占用前 9 个存储插槽（ERC721 六个、ERC2981 两个、Ownable 一个），所以 `totalMinted` 位于第 9 号插槽——演示里的“快进”按钮就是直接改写这个插槽。

### ② 白名单铸造：每位玩家一份默克尔证明

每片叶子是一个地址按 OpenZeppelin StandardMerkleTree 格式的编码，哈希两次，免得叶子和内部节点被混淆（[[merkle-trees]]）：

$$
\ell(a) = \text{keccak256}\big(\text{keccak256}(\text{abi.encode}(a))\big)
$$

其中 \(a\) 是玩家地址，`abi.encode` 把它补齐到 32 字节。萨姆的叶子 \(\ell = \) `0xb35f1b0c…8e183697`。1,000 片叶子逐层减半——1,000 → 500 → 250 → 125 → 63 → 32 → 16 → 8 → 4 → 2 → 1——所以一份证明最多有

$$
m = \lceil \log_2 1{,}000 \rceil = \lceil 9.97 \rceil = 10
$$

个哈希，其中 \(m\) 是玩家要提交的兄弟哈希个数。在课程引擎建的这棵树里，992 名玩家需要 10 个哈希，8 名只需要 8 个——因为在 125 个节点那一层，落单的节点被原样提了上去。

```solidity
// fragment: the allowlist mint
/// @notice One free boat per early player, before the public sale.
function allowlistMint(bytes32[] calldata proof) external {
    if (block.timestamp >= publicStart) revert AllowlistClosed();
    if (claimed[msg.sender]) revert AlreadyClaimed();
    bytes32 leaf = keccak256(
        bytes.concat(keccak256(abi.encode(msg.sender)))
    );
    if (!MerkleProof.verifyCalldata(proof, allowlistRoot, leaf))
        revert NotOnAllowlist();
    claimed[msg.sender] = true; // effects before the mint call
    _mintNext(msg.sender);
}
```

安全性落在三个细节上：

- **叶子由 `msg.sender` 算出，而不是由参数传入。** 萨姆的交易一进内存池，证明就公开了。马洛里如果抄走证明、用自己的地址提交，合约哈希的是马洛里的地址，爬到的是另一个根，于是以 `NotOnAllowlist` 回滚。这份证明证明的是*萨姆*的成员身份，只有萨姆用得了。
- **`claimed` 防止重复领取。** 默克尔证明永远有效；没有这个标记，萨姆可以一次又一次地铸造。`mapping(address => bool)` 每次领取占一个 22,100 Gas 的新插槽；按名单序号记录的位图更便宜，但那样序号就必须放进叶子里，道理见 [[airdrops]]。
- **标记在 `_mintNext` 之前设好。** 如果接收方是合约，`_safeMint` 会调用它的 `onERC721Received`，所以在外部代码运行时，状态必须已经写着“已领取”——这就是 [[vulnerabilities]] 里的“检查—生效—交互”顺序。

> [!EXAMPLE] 萨姆的领取，在课程 EVM 里实测
> calldata：4（选择器）+ 32（偏移）+ 32（长度）+ \(10 \times 32\) = **388 字节**。执行：97,166 Gas——这是整个系列的第一次铸造，计数器、萨姆的余额、所有者条目全是新插槽。整笔交易：**123,630 Gas**，按 Base 的 0.006 gwei 约 0.0020 美元（ETH 示意价 2,700 美元），按以太坊 L1 的 0.074 gwei 约 0.025 美元，按 2021 年那种 50 gwei 约 16.69 美元。第二个领取的玩家 #417 付 106,548 Gas。马洛里抄来的证明在执行 5,503 Gas 后回滚——那笔 34,660 Gas 的交易费马洛里照付。

还有一项成本在链下：完整名单和整棵树必须**公开**（放在 IPFS 上的一个 JSON 文件，或者由 Harbor 网站提供），否则玩家没法生成证明。公开名单也就公开了 1,000 个“Harbor 最早玩家”的地址。既要证明自己在名单上、又不暴露名单上是谁，这是零知识证明的活儿（[[zk-apps]]）。

### ③ 公开铸造：付款、供应上限与 Gas

```solidity
// fragment: the public mint and the shared mint path
/// @notice From `publicStart`: `qty` boats at 0.002 ETH each.
function publicMint(uint256 qty) external payable {
    if (block.timestamp < publicStart) revert PublicNotOpen();
    if (qty == 0 || qty > MAX_PER_TX) revert BadQuantity();
    uint256 cost = qty * PRICE;
    if (msg.value != cost) revert WrongPayment(cost, msg.value);
    for (uint256 i; i < qty; ++i) _mintNext(msg.sender);
}

function _mintNext(address to) private {
    uint256 id = totalMinted + 1; // ids run 1 … 5,000
    if (id > MAX_SUPPLY) revert SoldOut();
    if (mintClosed) revert MintIsClosed();
    totalMinted = id;
    if (id == MAX_SUPPLY) _closeMint(); // a sell-out starts it
    _safeMint(to, id);
}
```

付款检查用的是 `!=` 而不是 `<`：多付的钱除非另写退款代码，否则会卡在合约里，而退款代码又多一处出 bug 的地方。`WrongPayment(expected, sent)` 会准确告诉钱包哪里错了。`MAX_PER_TX` 让一笔交易的 Gas 可以预估；它**挡不住**一个有五十个钱包的机器人，正如空投的“每人一次”挡不住女巫农场（[[airdrops]]）。一级市场的收入很简单：

$$
R = n_{\text{pub}} \times p = 4{,}000 \times 0.002\ \text{ETH} = 8\ \text{ETH}
$$

其中 \(n_{\text{pub}}\) 是公开卖出的船数（5,000 减去免费领取的数量），\(p\) 是单价。如果只有 700 名早期玩家来领，\(n_{\text{pub}} = 4{,}300\)，\(R = 8.6\) ETH。

买家要付多少 Gas？课程 EVM 运行的是编译后的合约，所以下面是实测，不是估算：

| 交易（新买家） | Gas | Base，0.006 gwei | L1，0.074 gwei | 50 gwei |
|---|---|---|---|---|
| `publicMint(1)` | 76,203 | 0.0012 美元 | 0.015 美元 | 10.29 美元 |
| `publicMint(3)` | 127,675 | 0.0021 美元 | 0.026 美元 | 17.24 美元 |
| `publicMint(10)` | 307,827 | 0.0050 美元 | 0.062 美元 | 41.56 美元 |

这些数字落在一条直线上，\(g(q) \approx 50{,}467 + 25{,}736\,q\)：一个固定部分（21,000 的基础费、calldata、各项检查、买家的余额插槽），加上每艘船约 25,700 Gas，其中大头是那个 22,100 Gas 的新所有者插槽。ERC721A 之类的设计每一批只写一次所有者，其余的等被查询时再推算，从而削减每艘船的那部分；代价是每艘船第一次转让时要补回来。在 Base 上一次铸造只要五分之一美分，雷米保留朴素的 OpenZeppelin 代码——更容易审计，比省下十分之一美分更值钱（什么时候值得优化，见 [[gas-optimization]]）。

### ④ 公平揭示：先承诺文件，再用区块哈希平移

**铸造之前先承诺。** 雷米按固定顺序生成 5,000 个元数据文件，从 1 号到 5,000 号，每个文件里都写着它那张图片自己的 CID。每个文件有一个 SHA-256 摘要 \(d_k\)——正是它 CID 里的那 32 个字节（[[nft-standards]]）。**溯源哈希**（provenance hash）把它们串起来：

$$
P = \text{keccak256}(d_1 \,\|\, d_2 \,\|\, \cdots \,\|\, d_{5000})
$$

其中 \(d_k\) 是第 \(k\) 个文件的摘要，\(\|\) 把 5,000 个摘要拼成 160,000 字节。Harbor 这批文件的 \(P = \) `0x8dedc0e6…f1998647`，作为不可变量传进构造函数。对调任意两个文件，或者改动任何一个属性里的一个字节，\(P\) 都会变。

**铸造之后再平移。** 销售关闭时，`_closeMint` 记下 `revealBlock = block.number + 5`。五个区块之后，任何人都可以调用 `setOffset`，它读取那个区块的哈希：

$$
o = \text{blockhash}(B_{\text{reveal}}) \bmod 5{,}000, \qquad \text{file}(i) = \big((i - 1 + o) \bmod 5{,}000\big) + 1
$$

其中 \(B_{\text{reveal}}\) 是关闭时定下的区块号，\(o\) 是偏移，\(i\) 是代币编号。每艘船都平移同一个 \(o\)，所以对应关系仍是一一对应：5,000 艘船、5,000 个文件，没有哪个文件被用两次。

```solidity
// fragment: fixing the offset and serving the shifted file
/// @notice Anyone: derive the shift from a block fixed in advance.
function setOffset() external {
    if (revealBlock == 0 || offsetSet) revert RevealNotReady();
    if (block.number <= revealBlock) revert RevealNotReady();
    bytes32 h = blockhash(revealBlock);
    if (h == bytes32(0)) { // older than 256 blocks: pick a new one
        revealBlock = block.number + REVEAL_DELAY;
        emit RevealBlockSet(revealBlock);
        return;
    }
    offset = uint256(h) % MAX_SUPPLY;
    offsetSet = true;
    emit OffsetSet(offset);
}

/// @notice Placeholder before the reveal; the shifted file after.
function tokenURI(uint256 id)
    public view override returns (string memory)
{
    _requireOwned(id);
    if (bytes(_base).length == 0) return _hiddenURI;
    uint256 file = (id - 1 + offset) % MAX_SUPPLY + 1;
    return string.concat(_base, file.toString(), ".json");
}
```

> [!EXAMPLE] 萨姆的船揭晓了（模拟链）
> 第 5,000 艘船在区块 25,000,000 铸出，所以 `revealBlock` = 25,000,005。在课程 EVM 里，这个区块的哈希是引擎的替身值 `0xac1d8f42…e03971ab`，对 5,000 取模得到 \(o = 3{,}131\)。于是萨姆的 1 号船显示文件 \(((1 - 1 + 3{,}131) \bmod 5{,}000) + 1 = 3{,}132\)——*Quiet Plover*（静鸻号），一艘松木船身、藏青色帆的单桅船，CID 是 `bafkreihr55…znoe`。5,000 号船拿到 3,131 号文件。换到真实的链上，哈希不同，这里的每个数字也都会不同。

<figure>
<svg viewBox="0 0 680 210" role="img" aria-label="揭示时间线：承诺、铸造、关闭、揭示区块、setOffset、揭示">
<defs><marker id="build-nft-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="100" x2="662" y2="100" class="fx-line-thick" marker-end="url(#build-nft-ah2)"/>
<circle cx="50" cy="100" r="7" class="fx-fill-orange"/><text x="50" y="80" text-anchor="middle" class="fx-t-b">部署</text><text x="50" y="126" text-anchor="middle" class="fx-t-sm">承诺 P</text>
<rect x="95" y="88" width="205" height="24" rx="6" class="fx-area-hl"/><text x="197" y="80" text-anchor="middle" class="fx-t-b">铸造（1 … 5,000 号）</text><text x="197" y="126" text-anchor="middle" class="fx-t-sm">每艘船都显示“？”</text>
<circle cx="330" cy="100" r="7" class="fx-fill-red"/><text x="330" y="80" text-anchor="middle" class="fx-t-b">关闭</text><text x="330" y="126" text-anchor="middle" class="fx-t-sm">区块 B</text>
<circle cx="420" cy="100" r="7" class="fx-fill-btc"/><text x="420" y="80" text-anchor="middle" class="fx-t-b">B + 5</text><text x="420" y="126" text-anchor="middle" class="fx-t-sm">它的哈希定出 o</text>
<circle cx="510" cy="100" r="7" class="fx-fill-green"/><text x="510" y="80" text-anchor="middle" class="fx-t-b">setOffset</text><text x="510" y="126" text-anchor="middle" class="fx-t-sm">任何人</text>
<circle cx="610" cy="100" r="7" class="fx-fill-blue"/><text x="610" y="80" text-anchor="middle" class="fx-t-b">reveal</text><text x="610" y="126" text-anchor="middle" class="fx-t-sm">所有者，一次</text>
<rect x="330" y="146" width="180" height="50" rx="8" class="fx-bad fx-dash"/><text x="420" y="166" text-anchor="middle" class="fx-t-sm">窗口 256 个区块；</text><text x="420" y="184" text-anchor="middle" class="fx-t-sm">错过 → 换一个未来区块</text>
<text x="20" y="30" class="fx-t-sm">买的时候谁都不知道 o：决定它的那个区块还不存在。</text>
<text x="20" y="48" class="fx-t-sm">揭示之后，任何人都能重新哈希 5,000 个文件，和 P 比对。</text>
</svg>
<figcaption>图 2 · 揭示时间线。文件在第一次铸造前就已固定；决定平移量的区块在销售关闭时确定，那时它的哈希还不存在；setOffset 任何人都能调用；所有者只能公开与 \(P\) 相符的那个文件夹，而且只有一次。</figcaption>
</figure>

**谁还能影响结果？** 按 [[commitments]] 教的办法，把最后行动的人挨个过一遍：

- **雷米** 在知道任何哈希之前就定好了文件；选不了揭示区块（它就是“关闭 + 5”）；没法重抽（只有 256 个区块的窗口无人认领才会换一个新区块，而任何玩家都可以抢先调用 `setOffset`）；只能公开与 \(P\) 相符的文件——对调两个文件，任何重新哈希的人都会发现。
- **区块 \(B_{\text{reveal}}\) 的生产者** 最先看到它的哈希。在以太坊 L1 上，提议者可以扣下这个区块（一比特的影响力，代价是这个区块的奖励）。在 Base 上，每个区块都由排序器产出、每笔交易都由它排序，所以 Harbor 在这里对排序器的信任，和在 Base 上其他任何地方一样（[[l2-landscape]]）。如果一个系列的价值超过了这份信任，偏移就该来自 VRF——[[chainlink]] 正是为这次揭示搭建它的。
- **买家** 不会比别人占便宜：每艘船平移的量都一样。

公平值多少钱？假设一个内部人持有 \(m\) 艘船，\(N = 5{,}000\) 个文件里有 \(L\) 个是稀有的 Clipper（Harbor 这批里是 151 个）。偏移均匀分布时，每艘船落到 Clipper 上的概率是 \(L/N\)，所以

$$
\E[\text{Clipper 数}] = m \cdot \frac{L}{N} = 20 \times \frac{151}{5{,}000} = 0.604
$$

其中 \(m = 20\) 是内部人持有的船数。把全部 5,000 种可能的偏移精确地数一遍：内部人有 52.8% 的情况一艘 Clipper 也拿不到，最多拿到 4 艘。如果内部人能重试，在 \(k\) 个偏移里留下最好的那个——比如在区块哈希可见时自己挑*什么时候*揭示——期望值就升到 \(k = 8\) 时的 1.74、\(k = 64\) 时的 2.66；能随意指定偏移时是 4；根本没有承诺时，20 艘可以全是 Clipper。自己试试：

::demo[build-nft-reveal]

> [!WARN] 偏移定下到揭示之间的空档
> `setOffset` 之后，对应关系已经确定，但文件还没公开——而雷米手里有文件。在这几分钟里，雷米知道哪些船稀有、买家却不知道，雷米可以在市场上低价把它们买走。雷米给自己定的规矩：下一个区块就调用 `reveal`，或者在定下偏移的同一刻公开文件夹。更严格的合约会在 `setOffset` 时就要求提交文件夹的 CID，并和事先承诺过的 CID 字符串哈希比对，让偏移和文件同时公开。

### ⑤ 版税、提款、所有者权限——以及完整文件

构造函数里的 `_setDefaultRoyalty(dao, 500)` 让每艘船的 `royaltyInfo(id, price)` 都返回 DAO 金库和 \(\text{price} \times 500 / 10{,}000\)。问编译好的合约一次 0.005 ETH 的转售，它答 `(0x31b8…fc6F, 0.00025 ETH)`。合约里没有修改它的函数：雷米改不了，偷到雷米钥匙的攻击者也改不了版税去向。买家到底付不付，由市场决定，不由这个合约决定（[[nft-markets]]）。`withdraw` 把全部 ETH 余额转给所有者；`supportsInterface` 合并了 ERC721 和 ERC2981 的回答，所以编译出的合约对 `0x80ac58cd`（ERC-721）、`0x5b5e139f`（元数据）、`0x2a55205a`（ERC-2981）和 `0x01ffc9a7`（ERC-165）都回答 `true`。

老老实实列出**所有者**能做的事：提前结束一场没卖完的销售；公开文件夹（只能一次，且在偏移定下之后）；提取收入；转让或放弃所有权。所有者**做不到**的事：在白名单之外免费铸造；修改价格、根、溯源哈希、供应上限或版税；揭示后修改元数据；暂停转账。上线之前，所有权要从雷米的热钱包转到多签（[[opsec]]）；审计师读的就是这张清单（[[audits]]）。

完整文件——这就是放进 `src/HarborBoats.sol` 的内容，也是下面的演示用 solc 0.8.37 和 OpenZeppelin 5.6.1 编译后运行的内容（运行时代码 7,768 字节，远低于 24,576 字节的上限）：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC721} from
    "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from
    "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {MerkleProof} from
    "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title HarborBoats: 5,000 boats of the game Harbor (ERC-721)
contract HarborBoats is ERC721, ERC2981, Ownable {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 5_000;
    uint256 public constant PRICE = 0.002 ether;
    uint256 public constant MAX_PER_TX = 10;
    uint256 public constant REVEAL_DELAY = 5; // blocks

    bytes32 public immutable allowlistRoot; // 1,000 early players
    bytes32 public immutable provenance;   // hash of the 5,000 files
    uint256 public immutable publicStart;  // unix time

    uint256 public totalMinted;
    mapping(address => bool) public claimed; // allowlist used
    bool public mintClosed;
    uint256 public revealBlock; // future block that picks the shift
    uint256 public offset;      // random shift, 0 … 4,999
    bool public offsetSet;
    string private _hiddenURI;  // one placeholder for every boat
    string private _base;       // "ipfs://<folder CID>/" after reveal

    event RevealBlockSet(uint256 blockNumber);
    event OffsetSet(uint256 offset);
    event BatchMetadataUpdate(uint256 fromTokenId, uint256 toTokenId);

    error AllowlistClosed();
    error PublicNotOpen();
    error AlreadyClaimed();
    error NotOnAllowlist();
    error BadQuantity();
    error WrongPayment(uint256 expected, uint256 sent);
    error SoldOut();
    error MintIsClosed();
    error RevealNotReady();
    error AlreadyRevealed();
    error WithdrawFailed();

    constructor(
        bytes32 root,
        bytes32 prov,
        uint256 start,
        address dao,
        string memory hidden
    ) ERC721("Harbor Boats", "BOAT") Ownable(msg.sender) {
        allowlistRoot = root;
        provenance = prov;
        publicStart = start;
        _hiddenURI = hidden;
        _setDefaultRoyalty(dao, 500); // 500 / 10,000 = 5% to the DAO
    }

    /// @notice One free boat per early player, before the public sale.
    function allowlistMint(bytes32[] calldata proof) external {
        if (block.timestamp >= publicStart) revert AllowlistClosed();
        if (claimed[msg.sender]) revert AlreadyClaimed();
        bytes32 leaf = keccak256(
            bytes.concat(keccak256(abi.encode(msg.sender)))
        );
        if (!MerkleProof.verifyCalldata(proof, allowlistRoot, leaf))
            revert NotOnAllowlist();
        claimed[msg.sender] = true; // effects before the mint call
        _mintNext(msg.sender);
    }

    /// @notice From `publicStart`: `qty` boats at 0.002 ETH each.
    function publicMint(uint256 qty) external payable {
        if (block.timestamp < publicStart) revert PublicNotOpen();
        if (qty == 0 || qty > MAX_PER_TX) revert BadQuantity();
        uint256 cost = qty * PRICE;
        if (msg.value != cost) revert WrongPayment(cost, msg.value);
        for (uint256 i; i < qty; ++i) _mintNext(msg.sender);
    }

    function _mintNext(address to) private {
        uint256 id = totalMinted + 1; // ids run 1 … 5,000
        if (id > MAX_SUPPLY) revert SoldOut();
        if (mintClosed) revert MintIsClosed();
        totalMinted = id;
        if (id == MAX_SUPPLY) _closeMint(); // a sell-out starts it
        _safeMint(to, id);
    }

    /// @notice Owner may end an unfinished sale; starts the reveal.
    function closeMint() external onlyOwner {
        if (mintClosed) revert MintIsClosed();
        _closeMint();
    }

    function _closeMint() private {
        mintClosed = true;
        revealBlock = block.number + REVEAL_DELAY;
        emit RevealBlockSet(revealBlock);
    }

    /// @notice Anyone: derive the shift from a block fixed in advance.
    function setOffset() external {
        if (revealBlock == 0 || offsetSet) revert RevealNotReady();
        if (block.number <= revealBlock) revert RevealNotReady();
        bytes32 h = blockhash(revealBlock);
        if (h == bytes32(0)) { // older than 256 blocks: pick a new one
            revealBlock = block.number + REVEAL_DELAY;
            emit RevealBlockSet(revealBlock);
            return;
        }
        offset = uint256(h) % MAX_SUPPLY;
        offsetSet = true;
        emit OffsetSet(offset);
    }

    /// @notice Owner publishes the committed metadata folder, once.
    function reveal(string calldata base) external onlyOwner {
        if (!offsetSet) revert RevealNotReady();
        if (bytes(_base).length != 0) revert AlreadyRevealed();
        _base = base;
        emit BatchMetadataUpdate(1, MAX_SUPPLY); // ERC-4906 refresh
    }

    /// @notice Placeholder before the reveal; the shifted file after.
    function tokenURI(uint256 id)
        public view override returns (string memory)
    {
        _requireOwned(id);
        if (bytes(_base).length == 0) return _hiddenURI;
        uint256 file = (id - 1 + offset) % MAX_SUPPLY + 1;
        return string.concat(_base, file.toString(), ".json");
    }

    /// @notice Owner collects the mint revenue.
    function withdraw() external onlyOwner {
        (bool ok, ) = owner().call{value: address(this).balance}("");
        if (!ok) revert WithdrawFailed();
    }

    function supportsInterface(bytes4 id)
        public view override(ERC721, ERC2981) returns (bool)
    {
        return super.supportsInterface(id);
    }
}
```

### ⑥ 测试、部署与元数据流水线

在碰任何网络之前，先用一个测试文件把上面每条规则钉死（[[testing]]）。这个页面编译不了 `forge-std`，所以下面是核心用例的草稿：

```solidity
// fragment — test/HarborBoats.t.sol (forge-std, sketch)
function test_AllowlistMintOnce() public {
    vm.prank(sam);
    boats.allowlistMint(samProof);
    assertEq(boats.ownerOf(1), sam);
    vm.prank(sam);
    vm.expectRevert(HarborBoats.AlreadyClaimed.selector);
    boats.allowlistMint(samProof);
}

function test_RevertWhen_ProofIsCopied() public {
    vm.prank(mallory);
    vm.expectRevert(HarborBoats.NotOnAllowlist.selector);
    boats.allowlistMint(samProof);
}

function testFuzz_ExactPayment(uint256 q, uint256 v) public {
    uint256 qty = bound(q, 1, 10);
    v = bound(v, 0, 1 ether);
    vm.assume(v != qty * 0.002 ether);
    vm.warp(boats.publicStart());
    vm.deal(mallory, v);
    vm.prank(mallory);
    vm.expectRevert(abi.encodeWithSelector(
        HarborBoats.WrongPayment.selector, qty * 0.002 ether, v));
    boats.publicMint{value: v}(qty);
}

function test_RoyaltyIsFivePercent() public view {
    (address to, uint256 amt) = boats.royaltyInfo(1, 0.005 ether);
    assertEq(to, dao);
    assertEq(amt, 0.00025 ether);
}
```

还值得加上：一个售罄测试（铸到 5,000，检查 `revealBlock`，用 `vm.roll` 跳过它，`setOffset`、`reveal`，再确认 `tokenURI(1)` 以预期的文件结尾），以及一条“`totalMinted` 永远不超过 5,000”的不变量。然后是部署，用 [[dev-toolchain]] 里的工具。部署脚本从环境变量读取构造函数的五个参数，所以同一个文件既能做测试网彩排，也能做正式发行：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script} from "forge-std/Script.sol";
import {HarborBoats} from "../src/HarborBoats.sol";

contract DeployBoats is Script {
    function run() external returns (HarborBoats boats) {
        vm.startBroadcast();      // sign with the --account key
        boats = new HarborBoats(
            vm.envBytes32("ALLOWLIST_ROOT"),  // 0x5902…584f
            vm.envBytes32("PROVENANCE"),      // 0x8ded…8647
            vm.envUint("PUBLIC_START"),       // unix time
            vm.envAddress("DAO"),             // royalty receiver
            vm.envString("HIDDEN_URI")        // placeholder file
        );
        vm.stopBroadcast();
    }
}
```

```bash
forge build
forge test
forge script script/DeployBoats.s.sol \
  --rpc-url base_sepolia --account remi-dev --broadcast
BOATS=0x…   # paste the address the script printed
forge verify-contract $BOATS src/HarborBoats.sol:HarborBoats \
  --chain base-sepolia --verifier sourcify
```

彩排在 Base Sepolia 上用练习账户 remi-dev 进行。正式的系列由雷米的主账户部署在 Base 主网上，是它在 Base 上的第三笔交易（nonce 0 是那笔感谢转账，nonce 1 是主网 HBR），所以落在 `createAddress(Remi, 2)` = `0x8a10…1E6C`——一个示意地址，演示和 [[nft-markets]] 里用的都是它。

部署要花多少？套用 dev-toolchain 那一课的公式，代入这个合约的真实数字——初始化代码连同参数 9,200 字节（368 个零字节、8,832 个非零字节），构造函数消耗 182,691 Gas（它要存名称、符号、所有者、版税和那条很长的占位字符串），运行时代码 7,768 字节：

$$
\begin{aligned}
g_{\text{deploy}} &= 21{,}000 + 32{,}000 + (4 \times 368 + 16 \times 8{,}832) + 2 \times 288 \\
&\quad + 182{,}691 + 200 \times 7{,}768 = 1{,}932{,}651
\end{aligned}
$$

各项依次是基础费、`CREATE` 附加费、calldata、初始化代码按字计的费用、构造函数的执行，以及代码存放费。按 Base 的 0.006 gwei 约 0.031 美元（外加一点 L1 数据费），按 L1 的 0.074 gwei 约 0.39 美元，按 50 gwei 是 0.097 ETH（约 261 美元）。光代码存放费 \(200 \times 7{,}768 = 1{,}553{,}600\) Gas 就占了 80%。

**元数据流水线**，按顺序：生成 5,000 张图并上传（每张有自己的 CID）；写出 5,000 个 JSON 文件，里面填上这些图片 CID；算出各个摘要和 \(P\)；带着 \(P\) 部署；进行销售；`setOffset` 之后上传 JSON 文件夹，至少找两家独立的服务固定它，调用 `reveal("ipfs://<folder CID>/")`，并公开这些文件，让任何人都能重新哈希。雷米的合约在揭示时发出 `BatchMetadataUpdate(1, 5000)`，市场会立刻重新抓取元数据。

## @analogy
把这次发行想成港口节上的一场纸牌游戏。开门之前，雷米把 5,000 张画好的牌洗好，背面朝上叠成一摞，请公证人给牌摞的侧面拍一张照片，钉在墙上：这张照片就是溯源哈希。桌边的座位按顺序出售——前一千个座位留给戴节日手环的人（白名单），他们的手环号要和门口一份封好的总名单对得上（默克尔根）。最后一个座位卖掉时，大家约定：在明天报纸上印出的那个数字处切牌（未来的区块哈希）。1 号座位拿切口处的那张牌，2 号座位拿下一张，依此类推。事后，任何人都可以拿牌摞的侧面去和墙上的照片比一比。

谁也没法把稀有的牌塞给朋友：顺序在任何人落座之前就定了，切牌点来自一个桌边谁都控制不了的数字。这个类比有三处失效。报纸可以被收买，印出某个特定数字；在 Base 上，“报纸”就是排序器，而 VRF 要消除的正是这个信任点。公证人给牌摞侧面拍的照片是很弱的指纹；覆盖 5,000 个 SHA-256 摘要的 Keccak-256 哈希，哪怕挪动一个字节都会改变。还有，真正的牌局里，庄家不能把钱锁进一个只为一个人打开的箱子——而这里的 `withdraw` 函数恰恰就是这样，它的安全只取决于雷米那把钥匙。

## @misconceptions
- **“默克尔白名单能让名单保密。”** —— 玩家需要完整名单才能生成证明，所以名单是公开的。名单一公开，根就什么也藏不住；要想在不暴露成员的前提下证明成员身份，得用零知识证明。
- **“铸造后再揭示，本身就公平。”** —— 如果铸造前没有做承诺，创作者可以在看到谁买了哪个编号之后再分配文件。溯源哈希加上一个谁都控制不了的偏移，才让揭示变得公平。
- **“用当前区块的 `blockhash` 当随机源就行。”** —— 调用者可以挑时机，发送前就能看到结果。哈希必须来自一个事先定好的区块，而即便如此，这个区块的生产者（在 Base 上就是排序器）仍能施加影响。
- **“单笔交易上限能挡住机器人。”** —— 它只限制一笔交易。机器人会用很多钱包；抵御女巫要靠伪造成本高的东西。
- **“合约里写了版税，DAO 就有了稳定收入。”** —— ERC-2981 只是报告版税。付不付由市场决定。
- **“NFT 一旦部署，美术就永远改不了。”** —— 只有合约这么规定时才是。HarborBoats 的基础 URI 只能设一次，并且承诺了文件内容；很多系列保留了一个所有者随时可以调用的 `setBaseURI`。

## @takeaways
- 一个默克尔根让 1,000 名玩家可以依据一份合约从不保存的名单铸造；每份证明最多 \(\lceil \log_2 1{,}000 \rceil = 10\) 个哈希，而且叶子必须由 `msg.sender` 算出。
- 精确付款、在唯一一条共享铸造路径里执行供应上限、在 `_safeMint` 之前更新状态——这是安全铸造的三个习惯。
- 编译后合约的实测 Gas：公开铸造一艘约 76,000，每多一艘约加 25,700；在 Base 上约五分之一美分。
- 公平揭示需要两半：铸造前承诺全部文件（溯源哈希），铸造后用一个事先定好、谁也控制不了的数字把它们平移。
- 所有者的权限应当列清楚、尽量少：这里是关闭销售、揭示一次、提款；没有任何办法改价格、根、溯源哈希、版税或元数据。

## @quiz
1. 为什么萨姆的白名单证明有 10 个哈希？
   - [ ] 因为证明里包含在萨姆之前铸造的每位早期玩家各一个哈希
   - [ ] 因为 OpenZeppelin 把证明固定为 10 个哈希
   - [x] 因为 1,000 片叶子上面的树有 \(\lceil \log_2 1{,}000 \rceil = 10\) 层
   - [ ] 因为合约里存了 10 个根
   > 树每往上一层，节点数减半：1,000 → 500 → … → 1 要走 10 步，每步一个兄弟哈希。长度取决于名单的大小，和谁先铸造无关。
2. 马洛里从内存池里抄走萨姆的证明，拿它调用 `allowlistMint`。会发生什么？
   - [ ] 马洛里白拿一艘船，因为证明是有效的
   - [ ] 萨姆的名额被用掉，萨姆再也铸不了
   - [x] 以 `NotOnAllowlist` 回滚：合约哈希的是马洛里的地址，算出的是另一个根
   - [ ] 以 `AlreadyClaimed` 回滚
   > 叶子由 `msg.sender` 构造。萨姆的兄弟哈希配上马洛里的叶子，算出的根和 `allowlistRoot` 对不上。失败交易的 Gas 马洛里照付。
3. 第 2 天，一位买家调用 `publicMint(2)` 并发送 0.005 ETH。会发生什么？
   - [ ] 铸出两艘船，退回 0.001 ETH
   - [ ] 铸出两艘船，多出的 0.001 ETH 留在合约里
   - [ ] 铸出一艘船
   - [x] 调用以 `WrongPayment(0.004 ETH, 0.005 ETH)` 回滚
   > 合约要求 `msg.value == qty × PRICE` 严格相等：\(2 \times 0.002 = 0.004\) ETH。拒绝多付，既省掉了退款代码，也避免了 ETH 被困在合约里。
4. 为什么合约在关闭时就定下 `revealBlock = block.number + 5`，而不是在雷米调用 `reveal` 时用 `blockhash`？
   - [ ] 因为当前区块的 `blockhash` 总是零
   - [x] 因为如果由雷米挑时机，雷米可以等一个有利的哈希；一个在它的哈希出现之前就定好的区块，消除了这种选择
   - [ ] 因为上传元数据需要五个区块
   - [ ] 因为 ERC-721 要求五个区块的延迟
   > 谁挑时机，谁就在结果之间挑选。在销售关闭时定下一个未来区块，意味着在还有东西可挑的时候，谁也不知道偏移。（当前区块的 `blockhash` 确实是零，这是用过去区块的又一个理由——但要点是公平性。）
5. 揭示之后，溯源哈希让玩家能核对什么？
   - [ ] 随机偏移是公平选出的
   - [ ] 图片固定在了 IPFS 上
   - [x] 揭示出来的 5,000 个文件及其顺序，正是第一次铸造前定下的那一套
   - [ ] 雷米提走的金额是对的
   > \(P = \text{keccak256}(d_1 \| \cdots \| d_{5000})\) 在部署时就存下了。重新哈希公开的文件必须得到同一个 \(P\)；任何被对调或修改的文件都会让它改变。偏移是否公平，是另一套论证。
6. 一个内部人持有 20 艘船；5,000 个文件里有 151 个 Clipper，偏移来自一个事先定好的区块。内部人期望拿到几艘 Clipper？
   - [x] 约 0.6 艘
   - [ ] 约 3 艘
   - [ ] 20 艘，因为内部人知道文件内容
   - [ ] 正好 1 艘
   > \(m \cdot L/N = 20 \times 151/5{,}000 = 0.604\)——和任何买家的比例一样。当对应关系取决于一个铸造时谁都不知道的哈希时，知道文件内容也没用。

## @further
- [OpenZeppelin Contracts 5.x：ERC-721 指南](https://docs.openzeppelin.com/contracts/5.x/erc721) —— 基础合约、`_safeMint`，以及 HarborBoats 重写的扩展点。
- [OpenZeppelin merkle-tree 库](https://github.com/OpenZeppelin/merkle-tree) —— 怎样用同样的叶子编码在链下构建白名单树和证明。
- [ERC-2981：NFT 版税标准](https://eips.ethereum.org/EIPS/eip-2981) —— 版税报告，以及为什么支付是自愿的。
- [EIP-4906：EIP-721 元数据更新扩展](https://eips.ethereum.org/EIPS/eip-4906) —— 揭示之后通知市场刷新的事件。
- [Foundry 文档](https://getfoundry.sh/) —— `forge test`、`vm.prank` 和 `vm.roll` 这类作弊码，以及 `forge script`。
- [Chainlink VRF 文档](https://docs.chain.link/vrf) —— 用可验证随机数替换区块哈希偏移。

## @next
船已经铸出，美术已经揭晓，萨姆手里是 *Quiet Plover*。现在玩家想交易了。萨姆怎样不花 Gas 就挂单？价格由谁核对？为什么 DAO 的 5% 取决于卖家的签名，而不是这个合约？[[nft-markets]] 跟着一笔成交，从签名走到结算。
