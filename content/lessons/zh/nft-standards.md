---
id: nft-standards
prereqs: erc20, events-logs, hashes, dapp-frontend
demo: nft-standards
---

# NFT 标准：ERC-721、ERC-1155 与元数据

## @hook
萨姆“拥有”一艘 Harbor 的船时，链上只存了一个事实：`ownerOf(1) = 0x427a…9081`。船的名字、藏青色的帆、钱包里那张图，都在一个代币只是*指向*的文件里。这一课顺着这根指针从代币走到图片，在每一跳都标出：你在信任谁。

## @bridge
在 [[erc20]] 里，一个代币就是一张余额映射——地址对应数量——每一个 HBR 单位都和别的单位一模一样。[[dapp-frontend]] 把这些余额接进了 Harbor 的网店。船不一样：1 号船不是 2 号船。这一课落在第 ③ 个观念：所有权——谁拥有*哪一件*东西、谁能动它、这份记录到底覆盖了什么。它同时依靠第 ① 个观念：状态——因为一个 NFT 不过是一个合约里的几张映射，人人都能读，只有按合约的规则才能改。

## @intuition
想象港口的泊位登记处。港务长手里有一本大册子，每一页有个页码，页上只写一行：“17 号泊位——归萨姆”。泊位卖掉了，就把这一行划掉重写；页码永远不变。HBR 这样的同质化代币是另一种册子——银行账本：它只写“萨姆：2,500”，并不在乎是*哪几枚*币。

**非同质化代币**（non-fungible token，NFT）就是登记处那种册子。以太坊上它的标准叫 **ERC-721**：一个合约把每个**代币编号**（token id，一个数字）映射到唯一一个所有者地址，让所有者能转走它，并且每转一次都发出一个事件。标准里没有任何一句话规定这个代币*是*什么。在 Harbor，1 号代币是一艘船；在 [[concentrated-liquidity]] 里，一个代币编号是一个流动性头寸；在 [[nft-beyond-art]] 里，它是一个域名。

那萨姆的钱包显示的是什么？钱包再问合约一个问题 `tokenURI(1)`，拿回一个链接。链接指向一个小小的 JSON 文件——**元数据**（metadata）——里面有名字、描述、一串属性，还有另一个指向图片的链接。每一跳，都是别人可能改掉、弄丢或屏蔽你所见内容的地方：

<figure>
<svg viewBox="0 0 680 262" role="img" aria-label="从代币到图片：合约、代币 URI、元数据文件、图片，以及每一跳由谁控制">
<defs><marker id="nft-standards-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="20" width="150" height="86" rx="8" class="fx-hl"/><text x="85" y="42" text-anchor="middle" class="fx-t-b">HarborBoats</text><text x="85" y="62" text-anchor="middle" class="fx-t-sm">ownerOf(1) = 萨姆</text><text x="85" y="80" text-anchor="middle" class="fx-t-sm">tokenURI(1) →</text><text x="85" y="97" text-anchor="middle" class="fx-t-sm">Base 上的合约</text>
<rect x="182" y="20" width="148" height="86" rx="8" class="fx-box2"/><text x="256" y="42" text-anchor="middle" class="fx-t-b">代币 URI</text><text x="256" y="62" text-anchor="middle" class="fx-t-sm fx-mono">ipfs://&lt;folder&gt;/</text><text x="256" y="80" text-anchor="middle" class="fx-t-sm fx-mono">3132.json</text>
<rect x="352" y="20" width="150" height="86" rx="8" class="fx-box"/><text x="427" y="42" text-anchor="middle" class="fx-t-b">元数据 JSON</text><text x="427" y="62" text-anchor="middle" class="fx-t-sm">name: Quiet Plover</text><text x="427" y="80" text-anchor="middle" class="fx-t-sm">属性：Sloop、藏青帆</text><text x="427" y="97" text-anchor="middle" class="fx-t-sm">image: ipfs://bafk…</text>
<rect x="524" y="20" width="146" height="86" rx="8" class="fx-box"/><text x="597" y="42" text-anchor="middle" class="fx-t-b">图片</text><text x="597" y="62" text-anchor="middle" class="fx-t-sm">244 字节的 SVG</text><text x="597" y="80" text-anchor="middle" class="fx-t-sm">一艘藏青帆的单桅船</text>
<line x1="160" y1="63" x2="178" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/><line x1="330" y1="63" x2="348" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/><line x1="502" y1="63" x2="520" y2="63" class="fx-line" marker-end="url(#nft-standards-ah)"/>
<rect x="10" y="126" width="150" height="54" rx="8" class="fx-ok"/><text x="85" y="148" text-anchor="middle" class="fx-t-sm">每个节点都会核验；</text><text x="85" y="166" text-anchor="middle" class="fx-t-sm">规则写死在代码里</text>
<rect x="182" y="126" width="148" height="54" rx="8" class="fx-gold"/><text x="256" y="148" text-anchor="middle" class="fx-t-sm">谁有权修改</text><text x="256" y="166" text-anchor="middle" class="fx-t-sm">基础 URI</text>
<rect x="352" y="126" width="318" height="54" rx="8" class="fx-btc"/><text x="511" y="148" text-anchor="middle" class="fx-t-sm">谁在固定（持续提供）这些文件；</text><text x="511" y="166" text-anchor="middle" class="fx-t-sm">链接里的 CID 证明字节没有被换掉</text>
<rect x="10" y="198" width="660" height="50" rx="8" class="fx-bad fx-dash"/><text x="340" y="219" text-anchor="middle" class="fx-t-b">船在游戏里能做什么——速度、比赛、升级</text><text x="340" y="237" text-anchor="middle" class="fx-t-sm">由 Harbor 的游戏服务器决定，不由代币决定</text>
</svg>
<figcaption>图 1 · 顺着萨姆的船从代币走到图片。只有绿色那一格是链强制保证的。链接可以被控制合约基础 URI 的人改掉（Harbor Boats 只允许设定一次，见 [[build-nft]]）；文件得有人一直挂在网上；船*能做*什么，由游戏说了算。</figcaption>
</figure>

> [!REMI] 玩家能留得住的船
> 雷米为 **Harbor Boats**（港湾船只）定的计划：5,000 艘游戏里的船，每艘是 Base 上的一个 ERC-721 代币。玩家可以交易、出售，不玩了也能留着。元数据文件放在 IPFS 上，每次转售的 5% 打算进 DAO 金库。萨姆是第一位早期玩家，将在 [[build-nft]] 里铸造 1 号船；揭示之后，它对应第 3132 号文件，一艘名叫 *Quiet Plover*（静鸻号）的单桅船（Sloop）。这一课讲的，就是萨姆到时候到底拥有什么。

> [!THINK] Harbor 的网站宕机一周。萨姆还拥有 1 号船吗？
> 先猜，再点开答案。
> ---
> 拥有。`ownerOf(1)` 是 Base 上的合约存储，和 Harbor 的网站毫无关系；萨姆照样可以出售或转让这艘船。萨姆可能失去的是*那张图*：如果元数据放在 `https://harbor.example/boats/1.json`，钱包里就只剩一张空白卡片。如果放在 IPFS 上、而且还有人固定着它，任何 IPFS 网关都能把它送出来，任何人都能核对这是不是原来那个文件。至于游戏本身，服务器停了，船也就开不了。

这一课拆成六块：

- ① ERC-721：每个代币编号只有一个所有者
- ② 授权与安全转账
- ③ 元数据：这些字节到底放在哪里
- ④ ERC-1155：一个合约装下许多种物品
- ⑤ 扩展功能和它们的代价
- ⑥ 你拥有什么、不拥有什么，以及现状（2026）

## @mechanics

### ① ERC-721：每个代币编号只有一个所有者

ERC-721（创建于 2018 年 1 月 24 日，已定稿）规定了九个函数和三个事件。去掉注释之后，每个钱包和市场都依赖的接口是这样的：

```solidity
// fragment: the ERC-721 interface (EIP-721), trimmed
event Transfer(address indexed from, address indexed to,
    uint256 indexed tokenId);
event Approval(address indexed owner, address indexed approved,
    uint256 indexed tokenId);
event ApprovalForAll(address indexed owner,
    address indexed operator, bool approved);

function balanceOf(address owner) external view returns (uint256);
function ownerOf(uint256 tokenId) external view returns (address);
function transferFrom(address from, address to, uint256 tokenId)
    external payable;
function safeTransferFrom(address from, address to,
    uint256 tokenId) external payable;
function safeTransferFrom(address from, address to,
    uint256 tokenId, bytes calldata data) external payable;
function approve(address approved, uint256 tokenId)
    external payable;
function setApprovalForAll(address operator, bool approved)
    external;
function getApproved(uint256 tokenId)
    external view returns (address);
function isApprovedForAll(address owner, address operator)
    external view returns (bool);
```

（EIP 把转账函数和 `approve` 标成了 `payable`；OpenZeppelin 的实现没有，标准允许这样做。）在 OpenZeppelin v5 的 `ERC721` 里，状态就是两张映射：`_owners`（代币编号 → 地址）和 `_balances`（地址 → 数量）。和 ERC-20 对比一下，那里唯一的一张映射方向正好相反：

$$
\text{ownerOf}: \{\text{代币编号}\} \to \{\text{地址}\}, \qquad \text{balanceOf}(a) = \big|\{\, i : \text{ownerOf}(i) = a \,\}\big|
$$

其中 \(i\) 是代币编号，\(a\) 是地址，\(|\cdot|\) 表示数一个集合里有几个元素。`ownerOf` 是数学意义上的**函数**：每个存在的编号恰好对应一个所有者，所以同一艘船永远不可能同时属于两个人。`balanceOf` 由它推出来，把它对所有地址求和，就是现存代币的总数。

> [!EXAMPLE] 铸造完成后的 Harbor 登记册
> 5,000 艘船全部存在时，\(\sum_a \text{balanceOf}(a) = 5{,}000\)。如果萨姆持有 1 号和 2 号船、玩家 #417 持有 3 号，那么 \(\text{balanceOf}(\text{萨姆}) = |\{1, 2\}| = 2\)。ERC-20 会直接存下萨姆的“2”；ERC-721 存的是*哪两艘*。

**事件就是历史。** 铸造是一次从 `address(0)` 发出的 `Transfer`，销毁是一次转给它的 `Transfer`。事件签名和 ERC-20 的字符串完全一样，所以主题 0 就是你在 [[events-logs]] 里见过的那个 `0xddf252ad…b3ef`。区别在第三个参数：`tokenId` 带了 `indexed`，所以 ERC-721 的 `Transfer` 日志有**四个主题、数据为空**；ERC-20 的 `Transfer` 只有三个主题，金额放在数据里。索引器靠数主题的个数把两者分开。把 1 号船铸造给萨姆，留下的日志是：

- 主题 0 `0xddf252ad…523b3ef`（事件签名）
- 主题 1 `0x000…000`（from：没有人）
- 主题 2 `0x000…427a8667…6ba9081`（to：萨姆，左侧补零）
- 主题 3 `0x000…001`（代币编号 1）

这条 LOG4 花 \(375 + 4 \times 375 + 8 \times 0 = 1{,}875\) Gas。钱包里的“我的收藏”页面，就是用这些日志再加一次 `balanceOf` 检查拼出来的。

代币编号不一定是 1、2、3。任何 `uint256` 都行：ENS 用名字标签的 Keccak-256 哈希当编号（[[nft-beyond-art]]），很多游戏也把道具数据哈希成编号。OpenZeppelin v5 用自定义错误报告失败——`ownerOf(99)` 会得到 `ERC721NonexistentToken(uint256)`，还有 `ERC721IncorrectOwner`、`ERC721InsufficientApproval`——下面的主演示会连同选择器一起把它们逐个展示出来。

### ② 授权与安全转账

让别人替你转 NFT，有两种方式：

- `approve(to, tokenId)`——一个代币、一个被授权人。代币一转走，这个授权就自动清除。
- `setApprovalForAll(operator, true)`——你在这个系列里拥有的**每一个**代币，现在的和将来的，直到你撤销为止。市场只要你授权一次，之后每次挂单只需要一个签名（[[nft-markets]]）。

> [!WARN] 一个签名，整个系列
> `setApprovalForAll` 是 NFT 世界里最危险的按钮。一个盗币网站只要骗你把它的合约设为操作员（operator），之后就能在一笔交易里拿走你持有的每一艘船，连你以后铸造的也不例外。马洛里那个“领取免费风帆”的假页面，要的正是这个授权。确认之前看清操作员地址，不再用的操作员要撤销——[[staying-safe]] 里的安全守则一条都不用改。

**为什么会有“安全”转账。** `transferFrom` 把代币转过去就结束了。如果 `to` 是一个根本没有转出 NFT 代码的合约，代币就永远卡在那里。`safeTransferFrom` 多做一项检查：当 `to` 有代码时，代币合约会调用 `to.onERC721Received(operator, from, tokenId, data)`，并要求返回值恰好是这个函数自己的选择器 `0x150b7a02`（`keccak256("onERC721Received(address,address,uint256,bytes)")` 的前 4 个字节）。一个压根不认识 NFT、答不出这个值的合约，会让整笔转账以 `ERC721InvalidReceiver` 回滚。这项检查要付一次外部调用的成本，而且它也是一扇门：接收方在你的转账进行到一半时运行它自己的代码——所以用了 `_safeMint` 的铸造函数，必须先把自己的账记完（[[vulnerabilities]]）。

**识别。** 市场怎么知道一个合约是不是 ERC-721？它调用 **EIP-165** 的 `supportsInterface(bytes4)`。一个接口的编号，是这个接口所有函数选择器的异或：

$$
\text{id}_{721} = \bigoplus_{k=1}^{9} \text{sel}_k = \texttt{0x80ac58cd}
$$

其中 \(\text{sel}_k\) 是上面九个函数各自的 4 字节选择器（`balanceOf` 是 `0x70a08231`，`ownerOf` 是 `0x6352211e`……），\(\oplus\) 是按位异或。元数据扩展（`name`、`symbol`、`tokenURI`）得出 `0x5b5e139f`，EIP-165 本身是 `0x01ffc9a7`。用课程引擎重算，结果与公布的值完全一致；[[build-nft]] 里编译出来的 HarborBoats 合约对这三个编号都回答 `true`。

### ③ 元数据：这些字节到底放在哪里

`tokenURI(tokenId)` 返回一个字符串。EIP 为它指向的内容定了一个小小的 JSON 规范——`name`、`description`、`image`——市场又约定俗成地加上了表示属性的 `attributes`。1 号船揭示后对应的第 3132 号文件，一共 314 字节：

```json
{"name":"Quiet Plover",
 "description":"A boat from the sailing game Harbor.",
 "image":"ipfs://bafkreiggbuvrvcje3zq…htbahbt3cf6gi",
 "attributes":[{"trait_type":"Class","value":"Sloop"},
  {"trait_type":"Hull","value":"Pine"},
  {"trait_type":"Sail","value":"navy"},
  {"trait_type":"Speed","value":4}]}
```

（为了好读，这里加了换行，图片的 CID 也缩写了；真实文件只有一行。）这些字节放在哪里，决定了谁能改掉它、谁能弄丢它：

| 放在哪里 | 链接的样子 | 谁能改 | 谁得让它一直在线 |
|---|---|---|---|
| 网站服务器 | `https://harbor.example/1.json` | 服务器主人，随时可以 | 服务器主人 |
| IPFS | `ipfs://bafkrei…` | 谁也改不了：新字节就是新链接 | 任何固定它的人 |
| Arweave | `ar://…` | 谁也改不了 | 网络本身，一次付清 |
| 链上 | `data:application/json;base64,…` | 只有合约自己的代码 | 链本身 |

**IPFS** 按内容给文件编地址。链接里是一个**内容标识符**（content identifier，CID），对一个用 CIDv1 添加的小文件来说，它是：

$$
\text{CID} = \underbrace{\texttt{0x01}}_{\text{版本}} \,\|\, \underbrace{\texttt{0x55}}_{\text{raw}} \,\|\, \underbrace{\texttt{0x12} \,\|\, \texttt{0x20} \,\|\, \text{SHA-256}(\text{文件})}_{\text{多重哈希}}
$$

其中 `0x01` 是 CID 的版本号，`0x55` 表示“原始字节”（raw），`0x12` 指明哈希函数是 SHA-256，`0x20` 给出摘要长度（32 字节），\(\|\) 表示拼接。这 36 个字节用 base32 写出来，前面加一个字母 `b`。

> [!EXAMPLE] 第 3132 号文件的地址
> 314 个字节的 SHA-256 是 `0xf1ef616c…193b2d71`。前面加上 `01 55 12 20`，把 36 个字节做 base32 编码（\(36 \times 8 / 5 = 57.6\)，所以是 58 个字符），再加上 `b`：**`bafkreihr55qwya3x5rfzlshoaxzxsxtwycfvwgkt34qwiwsl2z6bsoznoe`**，共 59 个字符。把 `navy` 改成 `Navy`，就是一个完全不同的 CID——指向旧 CID 的链接，永远不可能返回新字节。

动手试试——改文件，看 CID 和存储账单怎么变：

::demo[nft-standards-cid]

CID 是一个*承诺*，不是一份*存储合同*。IPFS 本身什么也不存：只有至少一个节点**固定**（pin）着这个文件——保存它、对外提供它——文件才能被取到，这通常意味着付钱给固定服务，或者自己运行节点。Filecoin 在此之上加了付费、可证明的存储交易。**Arweave** 一次收费，按“存储成本每年至少下降 0.5%”的假设，覆盖至少 200 年。**Walrus**（在 Sui 上）一次最多卖大约两年的存储，可以续期——不是永久的。以太坊的 blob 大约 18 天后就被裁剪：它们是给 Rollup 数据用的，从来不是放 NFT 文件的地方（[[data-availability]]）。

另一条路是把字节直接放上链。合约存储每个新的 32 字节插槽要 22,100 Gas（冷访问加写入新值），所以

$$
g_{\text{store}} \approx \left\lceil \frac{b}{32} \right\rceil \times 22{,}100
$$

其中 \(b\) 是文件的字节数，\(\lceil \cdot \rceil\) 表示向上取整到整数个插槽。

> [!EXAMPLE] 把船的元数据存上链
> 第 3132 号文件：\(\lceil 314/32 \rceil = 10\) 个插槽，\(10 \times 22{,}100 = 221{,}000\) Gas。按 Base 的 0.006 gwei 算是 1,326 gwei，约 0.0036 美元；按以太坊 L1 的 0.074 gwei 约 0.044 美元；按 2021 年那种 50 gwei 约 29.84 美元（ETH 示意价 2,700 美元）。5,000 艘船合计：约 18 美元、221 美元，或 149,000 美元。一张 24 KB 的图要 768 个插槽，\(768 \times 22{,}100 = 16{,}972{,}800\) Gas——超过了 Fusaka 之后每笔交易 16,777,216 的上限，只能拆成几笔交易来存。

这笔账解释了 2021 年大家为什么只把一个链接放上链——也解释了为什么按 2026 年的费用，小体积的链上 SVG 系列又变得负担得起了。

### ④ ERC-1155：一个合约装下许多种物品

Harbor 还想要风帆、旗帜和修理包。修理包会有成千上万个一模一样的：每个都铸成一个 ERC-721 太浪费。**ERC-1155**（创建于 2018 年 6 月 17 日，已定稿）在一个合约里装下许多种代币*类型*。它的状态是“每个（编号，账户）对应一个余额”，所以每个编号既可以是同质化的（10,000 个修理包），也可以是独一无二的（只有一座的 Harbor 杯奖杯）：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="ERC-721 把每个编号映射到一个所有者；ERC-1155 为每个编号和账户记一个余额">
<text x="160" y="22" text-anchor="middle" class="fx-t-b">ERC-721 · HarborBoats</text><text x="510" y="22" text-anchor="middle" class="fx-t-b">ERC-1155 · 未来的 HarborGear</text>
<rect x="30" y="36" width="260" height="30" rx="6" class="fx-box2"/><text x="160" y="56" text-anchor="middle" class="fx-t-sm">_owners：代币编号 → 所有者</text>
<rect x="30" y="76" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="96" text-anchor="middle" class="fx-t">#1</text><rect x="130" y="76" width="160" height="30" rx="6" class="fx-hl"/><text x="210" y="96" text-anchor="middle" class="fx-t">萨姆</text>
<rect x="30" y="112" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="132" text-anchor="middle" class="fx-t">#2</text><rect x="130" y="112" width="160" height="30" rx="6" class="fx-hl"/><text x="210" y="132" text-anchor="middle" class="fx-t">萨姆</text>
<rect x="30" y="148" width="80" height="30" rx="6" class="fx-box"/><text x="70" y="168" text-anchor="middle" class="fx-t">#3</text><rect x="130" y="148" width="160" height="30" rx="6" class="fx-blue"/><text x="210" y="168" text-anchor="middle" class="fx-t">玩家 #417</text>
<text x="160" y="206" text-anchor="middle" class="fx-t-sm">每个编号：恰好一个所有者</text>
<rect x="360" y="36" width="300" height="30" rx="6" class="fx-box2"/><text x="510" y="56" text-anchor="middle" class="fx-t-sm">_balances：编号 → （账户 → 数量）</text>
<rect x="360" y="76" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="96" text-anchor="middle" class="fx-t">7 · 红帆</text><rect x="490" y="76" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="96" text-anchor="middle" class="fx-t">萨姆：3</text><rect x="580" y="76" width="80" height="30" rx="6" class="fx-blue"/><text x="620" y="96" text-anchor="middle" class="fx-t">#417：1</text>
<rect x="360" y="112" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="132" text-anchor="middle" class="fx-t">8 · 修理包</text><rect x="490" y="112" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="132" text-anchor="middle" class="fx-t">萨姆：20</text>
<rect x="360" y="148" width="120" height="30" rx="6" class="fx-box"/><text x="420" y="168" text-anchor="middle" class="fx-t">9 · Harbor 杯</text><rect x="490" y="148" width="80" height="30" rx="6" class="fx-hl"/><text x="530" y="168" text-anchor="middle" class="fx-t">萨姆：1</text>
<text x="510" y="206" text-anchor="middle" class="fx-t-sm">每个编号：每个账户一个余额（供应量 1 = 独一无二）</text>
</svg>
<figcaption>图 2 · 两个标准的状态。ERC-721 回答“3 号归谁？”，答案是一个地址。ERC-1155 回答“萨姆有几个 7 号物品？”，答案是一个数字——所以同一个合约既能装 10,000 个一样的修理包，也能装一座独一无二的奖杯。</figcaption>
</figure>

接口顺着这种形状而来：`balanceOf(account, id)`、`balanceOfBatch`、`safeTransferFrom(from, to, id, amount, data)` 和 `safeBatchTransferFrom(from, to, ids, amounts, data)`。没有针对单个代币的 `approve`，只有 `setApprovalForAll`。每一次转账都是“安全”的：接收方合约必须实现 `onERC1155Received`（选择器 `0xf23a6e61`）或它的批量版本。事件是 `TransferSingle` 和 `TransferBatch`。元数据只用一个 `uri(id)` 模板，客户端把其中的 `{id}` 换成 64 位小写十六进制的编号，所以 7 号物品的文件在 `…/0000…0007.json`。

好处在于批量。一笔交易的 21,000 Gas 基础费只付一次，不管它搬了多少种物品：

$$
g_{\text{batch}} \approx 21{,}000 + k\, g_{\text{item}} \qquad \text{对比} \qquad k\,(21{,}000 + g_{\text{item}})
$$

其中 \(k\) 是发送的物品种类数，\(g_{\text{item}}\) 是一种物品的存储开销。一次批量给萨姆发 5 种风帆，光基础费就省下 \(4 \times 21{,}000 = 84{,}000\) Gas——这就是为什么游戏喜欢用 ERC-1155 装消耗品，而把 ERC-721 留给船这种独一无二、有名有姓的东西。

### ⑤ 扩展功能和它们的代价

- **ERC-2981 版税（2020 年定稿）。** 只有一个只读函数 `royaltyInfo(tokenId, salePrice)` → `(receiver, amount)`。对 Harbor Boats，金额是 \(\text{salePrice} \times 500 / 10{,}000\)：一艘以 0.005 ETH 转售的船，报告给 DAO 的版税是 0.00025 ETH。这个 EIP 只统一了*信息*；它明确说付款“必须是自愿的”，因为 NFT 合约根本看不到成交价。市场付不付，就是 [[nft-markets]] 里那场版税战争。
- **ERC721Enumerable。** 加上 `totalSupply`、`tokenByIndex` 和 `tokenOfOwnerByIndex`，让合约能在链上列出一个钱包的全部代币。代价是：每次铸造大约多写四个存储插槽（所有者名下两个索引、全局列表两个），插槽是新的时约 \(4 \times 22{,}100 = 88{,}400\) Gas，每次转账也要多写几次。大多数系列都不用它，让索引器去读 `Transfer` 日志。
- **元数据更新。** 美术变了——比如揭示、升级——一个 ERC-4906 的 `MetadataUpdate` 或 `BatchMetadataUpdate` 事件会通知市场重新抓取文件。Harbor Boats 在揭示时发出一次批量版本。
- **更便宜的批量铸造。** ERC721A 这类设计每一批只写一次所有者，而不是每个代币写一次，其余的等到被查询时再推算出来——用更便宜的铸造，换更贵的第一次转账。[[build-nft]] 会实测一次普通的 OpenZeppelin 铸造要花多少。
- **不可转让的代币。** ERC-5192 加上 `locked(tokenId)`，用于“灵魂绑定”徽章——见 [[nft-beyond-art]]。

下面的演示按 OpenZeppelin v5 的规则运行一个 ERC-721。按编号顺序点：马洛里被拒的转账、一次操作员授权就能搬走所有船、一艘被 `safeTransferFrom` 救下的船——以及被普通 `transferFrom` 弄丢的船。

### ⑥ 你拥有什么、不拥有什么，以及现状（2026）

拥有一个 NFT，你得到三样东西：`_owners` 里的那一条记录、按合约规则转移它的权利，以及一根指针。你**得不到**：

- **版权或授权许可**，除非创作者给了。条款从“保留所有权利”到 CC0，再到“持有人享有商业使用权”，各不相同，而且都写在链下的文件里。CryptoPunks 早于 ERC-721、用的是自己的合约（Larva Labs，2017 年 6 月），它说明了这两样东西可以分得多开：Yuga Labs 在 2022 年 3 月买下了这个品牌，又在 2025 年 5 月把知识产权卖给了非营利的 NODE Foundation，而代币一直留在持有人手里（据报道）。
- **那张图**，除非它的字节在链上，或者按内容寻址并且有人固定着。
- **游戏里的功能。** 一艘船的速度，是 Harbor 数据库里以代币编号为键的一行。Harbor 可以尊重它、修改它，也可以停止运营。
- **免受合约自身规则影响的保护。** 如果管理员能改基础 URI、暂停转账或升级代码，你的代币就只和那把管理员钥匙一样稳（[[deploy-upgrade]]、[[opsec]]）。

> [!FACT] 标准与市场（截至 2026 年 9 月）
> ERC-721 和 ERC-1155 已定稿（2018 年），ERC-2981 也已定稿（2020 年）；ERC-5192（最小灵魂绑定）于 2022 年 7 月定稿。ERC-6551（代币绑定账户）仍在同行评审中，“ERC-404”根本不是 EIP，只是一个实验性、未经审计的合约。OpenZeppelin Contracts 5.x 实现了 721、1155 和 2981（npm 上 `latest` 标签是 5.6.1）。2026 年 9 月 27 日，NFT 总市值约 20.5 亿美元（CoinGecko），2022 年初约为 170 亿美元；其中 CryptoPunks 一家就约占 9.12 亿美元。

## @analogy
NFT 就像港口的泊位登记处。登记册（合约）有编了号的页（代币编号），每页写着一个所有者。港务长（EVM）只有在现任所有者、或者所有者书面授权的人提出要求时，才会改写这一页——每次改写都会在广场上当众宣读（`Transfer` 事件）。一张写着“港务长可以替这位代理人转移我名下*任何*泊位”的签字便条，就是 `setApprovalForAll`：对经纪人很方便，遇上骗子就是灾难。

每一页还写着一个编号，对应镇档案馆里的一张图纸：这就是代币 URI。如果档案馆按每张图纸的精确指纹（CID）来归档，谁也没法悄悄把你的图纸换成另一张——但档案馆还得一直留着那个抽屉，否则这一页就指向了空气。而泊位有没有用——能不能停船、水有多深——取决于经营港口的港务局（游戏）。

这个类比在几处失效，而且失效得很有启发。镇上的登记册可以被法院更正；NFT 合约只能按代码允许的方式改变。真的港务长会核对身份；合约只核对一把钥匙的签名，所以谁拿着萨姆的钥匙，谁*就是*萨姆。泊位契约通常附带土地的法律权利，而 NFT 只附带创作者写在别处的那份许可——很多时候根本没有。

## @misconceptions
- **“NFT 就是那张图。”** —— 代币是合约里一个带着所有者的编号。图片是元数据链接到的另一个文件，放在创作者选定的任何地方。
- **“文件一旦放上 IPFS 就永久保存。”** —— IPFS 给文件的是一个永久的*地址*，不是永久的存储。必须有人一直固定它，否则链接什么也取不到。
- **“`setApprovalForAll` 只是图方便的 `approve`。”** —— 它覆盖你现在和将来持有的整个系列的每一个代币，直到撤销为止。盗币者要的就是这个权限。
- **“ERC-721 会强制收取版税。”** —— ERC-2981 只是*报告*一个版税数字；付不付是自愿的，取决于市场。
- **“买了 NFT 就拥有了版权。”** —— 只有创作者的许可条款这么写时才有。拥有代币和拥有作品的权利是两回事。
- **“ERC-1155 只能表示同质化物品。”** —— 每个编号有自己的供应量；供应量为 1 的编号和任何一个 ERC-721 代币一样独一无二。

## @takeaways
- ERC-721 把每个代币编号映射到唯一一个所有者；`balanceOf` 由它推出，每次变动都是一条有四个主题的 `Transfer` 日志。
- `approve` 只管一个代币、转移后自动清除；`setApprovalForAll` 管整个系列，是盗币者最想要的权限。
- `safeTransferFrom` 会调用 `onERC721Received`，接收方不回答 `0x150b7a02` 就回滚，免得代币卡死在转不出来的合约里。
- `tokenURI` 指向 JSON 元数据；IPFS 的 CID 是基于哈希的地址，能证明字节没变，但证明不了有人一直保存着它。
- ERC-1155 按（编号，账户）记余额，一个合约能同时装同质化和独一无二的物品，还能批量转账。
- NFT 给你的是一条记录和一根指针；授权许可、图片能否取到、游戏里的功能，都取决于代币之外的人和代码。

## @quiz
1. 为什么同一艘 Harbor 的船永远不可能同时属于两个地址？
   - [ ] 因为市场在成交前会检查重复
   - [x] 因为合约为每个代币编号只存一个所有者，所有权是编号的函数
   - [ ] 因为每艘船的图片都不一样
   - [ ] 因为元数据文件里写着所有者
   > `_owners` 把每个编号映射到唯一一个地址，每次转账都会覆盖这一项。图片和元数据与所有权无关；另一个合约里的同一张图，是另一个代币。
2. ERC-721 的 `Transfer` 日志和 ERC-20 的 `Transfer` 日志主题 0 相同。索引器怎么区分它们？
   - [ ] ERC-721 的日志由另一个操作码发出
   - [ ] ERC-721 的日志把代币编号放在数据字段里
   - [x] ERC-721 的日志有四个主题（代币编号带索引）、数据为空；ERC-20 的日志有三个主题，金额在数据里
   - [ ] 它们无法区分
   > 两个事件哈希的是同一个签名字符串。ERC-721 给 `tokenId` 加了索引，多出第四个主题；ERC-20 的 `value` 不带索引，所以放在数据字段里。
3. 萨姆用 `safeTransferFrom` 把 2 号船发给一个没有 `onERC721Received` 函数的保险库合约。会发生什么？
   - [ ] 船到了保险库，从此永远卡住
   - [x] 整笔转账以 `ERC721InvalidReceiver` 回滚，船还在萨姆手里
   - [ ] 船被销毁
   - [ ] 因为保险库是合约，转账成功
   > 安全版本会调用回调，并要求返回魔数 `0x150b7a02`。答不出来，转账就回滚。普通的 `transferFrom` 则会成功——然后把船困在里面。
4. 一个元数据文件的 CID 是 `bafkreihr55…znoe`。有人把文件里的 `"navy"` 改成了 `"Navy"`。链接 `ipfs://bafkreihr55…znoe` 会怎样？
   - [ ] 现在返回修改后的文件
   - [ ] 在所有者更新合约之前返回错误
   - [ ] 还能用 18 天，然后过期
   - [x] 它仍然只指向原来的字节；修改后的文件有一个不同的 CID
   > CID 里包含精确字节的 SHA-256。新字节、新哈希、新 CID。旧链接永远只能返回原文件——前提是还有人固定着它。
5. 把第 3132 号文件（314 字节）存进合约存储，大约要多少 Gas？
   - [ ] 21,000
   - [ ] 22,100
   - [x] 221,000
   - [ ] 6,940,000
   > \(\lceil 314/32 \rceil = 10\) 个新插槽，每个约 22,100 Gas：\(10 \times 22{,}100 = 221{,}000\)。22,100 只是一个插槽；6,940,000 相当于 314 个插槽。
6. 关于 ERC-1155，下面哪一条正确？
   - [ ] 它只能表示同质化物品
   - [ ] 它像 ERC-721 一样有针对单个代币的 `approve`
   - [ ] 它的转账从不调用接收方
   - [x] 它按（编号，账户）记余额，所以一个合约既能装 10,000 个一样的修理包，也能装一座独一无二的奖杯
   > 每个编号有自己的供应量：消耗品的很大，独一无二的物品就是 1。ERC-1155 的授权只有全部或没有（`setApprovalForAll`），它的所有转账都是安全转账。

## @further
- [EIP-721：非同质化代币标准](https://eips.ethereum.org/EIPS/eip-721) —— 接口、元数据 JSON 规范，以及安全转账背后的理由。
- [EIP-1155：多代币标准](https://eips.ethereum.org/EIPS/eip-1155) —— 批量转账、`{id}` URI 规则和接收方回调。
- [ERC-2981：NFT 版税标准](https://eips.ethereum.org/EIPS/eip-2981) —— 为什么版税只是信息、付款是自愿的。
- [EIP-165：标准接口识别](https://eips.ethereum.org/EIPS/eip-165) —— `supportsInterface` 的编号是怎样算出来的。
- [OpenZeppelin Contracts 5.x：ERC-721](https://docs.openzeppelin.com/contracts/5.x/erc721) —— Harbor Boats 所基于的实现。
- [IPFS 文档：内容寻址与 CID](https://docs.ipfs.tech/concepts/content-addressing/) —— CID 的版本、编码和多重哈希。

## @next
雷米现在知道一个船代币是什么了。要发行 5,000 艘，问题就难了：怎样让 1,000 名早期玩家免费铸造，又不把 1,000 个地址塞进合约？其他人怎样付钱？雷米又怎样证明，谁都没法——包括雷米自己——把稀有的船偷偷分给熟人？[[build-nft]] 会把整个合约写出来、跑起来。
