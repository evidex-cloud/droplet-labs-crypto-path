---
id: dapp-frontend
prereqs: deploy-token, account-abstraction, token-features
demo: dapp-frontend
---

# 连接前端：钱包、viem 与签名请求

## @hook
Harbor（港湾）的网上商店从不碰私钥。它只能请求：“是哪个账户？”“在哪条链上？”“请签一下这个”“请发出那个”。dApp 做的每件事，都是向钱包或节点发出的一个礼貌请求——而确切知道每个请求能做什么、不能做什么，正是萨姆用一个签名买季票时，保住自己 HBR 的关键。

## @bridge
[[deploy-token]] 把 HBR 部署到了 Base Sepolia 上的 `0x4D68…Fc53`（主网上是 `0x81e2…DB18`）；[[token-features]] 造出了让签名取代授权交易的 permit；[[account-abstraction]] 展示了能替玩家付 Gas 的智能账户和代付方。这一课搭建把它们和浏览器里的真人连起来的那个网页。这一课落在第 ③ 个观念：所有权——钱包是唯一能签名的组件，所以每个设计决定都关乎“网页请钱包签什么”；同时落在第 ② 个观念：验证——“用以太坊登录”不发交易就能证明对一个地址的控制权。接下来，[[nft-standards]] 会把 Harbor 的船变成代币，由同一个网页来展示。

## @intuition
dApp 前端就是一个普通网页，只是多了一位不寻常的邻居：钱包。三方分工，而且最好把它们严格分开：

- **网页**（来自 `harbor.example` 的 HTML 和 JavaScript）负责画按钮和数字。在钱包看来，它是不可信的代码：可能有 bug、可能被篡改，也可能是假的。
- **钱包**（浏览器插件、手机应用或智能账户）握着私钥。它把每个请求展示给用户，只在得到明确的“同意”之后才签名。它说一种很小的标准接口，叫 **EIP-1193**：只有一个函数，`request({ method, params })`。
- **节点**（一个 RPC 端点）回答关于链的问题，并转发签好名的交易。它什么都签不了。

<figure>
<svg viewBox="0 0 680 280" role="img" aria-label="dApp 架构：网页、钱包、商店服务器、RPC 节点和链；只有钱包持有私钥">
<defs><marker id="dapp-frontend-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="24" width="180" height="62" rx="10" class="fx-box"/><text x="110" y="48" text-anchor="middle" class="fx-t-b">网页</text><text x="110" y="66" text-anchor="middle" class="fx-t-sm">harbor.example · 无私钥</text>
<rect x="8" y="168" width="204" height="94" rx="12" class="fx-line-bad fx-dash" fill="none"/><text x="110" y="256" text-anchor="middle" class="fx-t-bad">私钥永不离开这个框</text>
<rect x="20" y="178" width="180" height="62" rx="10" class="fx-hl"/><text x="110" y="202" text-anchor="middle" class="fx-t-b">钱包（EIP-1193）</text><text x="110" y="220" text-anchor="middle" class="fx-t-sm">私钥 · 展示 · 签名</text>
<rect x="300" y="18" width="160" height="54" rx="10" class="fx-box2"/><text x="380" y="40" text-anchor="middle" class="fx-t-b">商店服务器</text><text x="380" y="58" text-anchor="middle" class="fx-t-sm">nonce · 会话 · 中继</text>
<rect x="300" y="128" width="160" height="54" rx="10" class="fx-box2"/><text x="380" y="150" text-anchor="middle" class="fx-t-b">RPC 节点</text><text x="380" y="168" text-anchor="middle" class="fx-t-sm">读取 · 广播</text>
<rect x="520" y="128" width="145" height="54" rx="10" class="fx-btc"/><text x="592" y="150" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="592" y="168" text-anchor="middle" class="fx-t-sm">HBR · HarborShop</text>
<line x1="110" y1="86" x2="110" y2="176" class="fx-line-hl" marker-end="url(#dapp-frontend-ah)"/><text x="118" y="122" class="fx-t-hl">request()：</text><text x="118" y="138" class="fx-t-sm">连接 · 签名 · 发送</text>
<line x1="200" y1="44" x2="298" y2="44" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="249" y="36" text-anchor="middle" class="fx-t-sm">签名</text>
<line x1="200" y1="76" x2="298" y2="140" class="fx-line fx-dash" marker-end="url(#dapp-frontend-ah)"/><text x="268" y="96" text-anchor="middle" class="fx-t-sm">读取</text>
<line x1="200" y1="210" x2="298" y2="170" class="fx-line-hl" marker-end="url(#dapp-frontend-ah)"/><text x="262" y="212" text-anchor="middle" class="fx-t-sm">签好的交易</text>
<line x1="380" y1="72" x2="380" y2="126" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="388" y="104" class="fx-t-sm">中继交易</text>
<line x1="460" y1="155" x2="518" y2="155" class="fx-line" marker-end="url(#dapp-frontend-ah)"/><text x="489" y="120" text-anchor="middle" class="fx-t-sm">JSON-RPC</text>
</svg>
<figcaption>图 1 · 谁做什么。读取（虚线）从网页直接找节点，不需要任何人许可。凡是让萨姆承担后果的事——透露地址、签名、发送——都必须经过钱包，那是唯一装着私钥的框。商店服务器只会收到签名，永远收不到私钥。</figcaption>
</figure>

Harbor 商店页面上的每个按钮，都对应四类请求之一，而它们可能让萨姆付出的代价天差地别：

1. **读取**——“萨姆有多少 HBR？”免费，不需要钱包，什么都不改变。
2. **连接**——“能告诉我你的地址吗？”钱包会问萨姆；不签任何东西。
3. **写入**——“请发出这笔交易。”钱包展示解码后的调用和费用；萨姆同意后签名并广播。它会转移价值，要花 Gas。
4. **签名**——“请签一下这条消息。”免费，在链上看不见，却可能和一笔交易一样有威力（permit），也可能完全无害（登录消息）。决定一切的只有内容。

> [!REMI] 萨姆买季票
> 萨姆打开 `harbor.example`，点“连接”，同意分享地址。网页请钱包切换到 Base Sepolia，读出萨姆的余额——2,500 HBR——再请萨姆签一条简短的文字消息来登录。然后是“购买季票 · 1,250 HBR”：钱包显示一个 Permit，代币 Harbor (HBR)，被授权方是 Harbor 商店，1,250 HBR，一小时内有效。萨姆签名；商店服务器提交 `buyWithPermit`（[[token-features]]）并付掉 Gas。最后萨姆剩 1,250 HBR，多了一张季票，自始至终不需要 ETH。

> [!THINK] 网页弹出“用以太坊登录”的提示。这个签名能被用来转走萨姆的 HBR 吗？
> 先猜，再点开答案。
> ---
> 不能——前提是它真的是一条登录消息。它是纯文本，用 EIP-191 前缀 `0x19 "Ethereum Signed Message:\n"` 做哈希；而 HBR 的 `permit` 只接受以 EIP-712 前缀 `0x19 0x01` 开头、并带有 HBR 自己的域的摘要。任何文字消息都产生不了那样的摘要。危险在于：一个网页*声称*是登录，实际却请求 `eth_signTypedData_v4`，里面装着一个 Permit。钱包会显示出区别——所以要读钱包显示的内容，而不是网页说的话。

这一课拆成六块：

- ① 提供者：EIP-1193、EIP-6963 与 JSON-RPC
- ② 用 viem 读取：客户端、链与最小单位
- ③ 写入：先模拟、再发送、再等待——以及要等多久
- ④ permit 结账
- ⑤ 用以太坊登录（SIWE）
- ⑥ 错误处理、wagmi 与现状（2026）

## @mechanics

### ① 提供者：EIP-1193、EIP-6963 与 JSON-RPC

EIP-1193 定义了钱包注入网页的那个 JavaScript 对象：一个返回 promise 的 `request({ method, params })` 函数，外加 `accountsChanged`、`chainChanged` 等事件。方法名都是 JSON-RPC 的名字，有些由钱包自己回答（`eth_requestAccounts`、`wallet_switchEthereumChain`、`eth_signTypedData_v4`、`eth_sendTransaction`），其余的转发给它的节点（`eth_call`、`eth_getTransactionReceipt`）：

```ts
const [account] = await window.ethereum.request({
  method: "eth_requestAccounts",
});
window.ethereum.on("chainChanged", () => location.reload());
```

多年来，所有钱包都在争夺唯一的 `window.ethereum` 位置。**EIP-6963** 用事件解决了这个问题：网页宣布自己在找钱包，每个已安装的钱包就回复自己的名字、图标、反向域名 ID 和它自己的提供者，于是网页可以为每个钱包显示一个按钮：

```ts
const wallets = new Map<string, any>();
window.addEventListener("eip6963:announceProvider", (e: any) => {
  const { info, provider } = e.detail;   // info: uuid, name, icon, rdns
  wallets.set(info.rdns, provider);      // one button per wallet
});
window.dispatchEvent(new Event("eip6963:requestProvider"));
```

错误以带标准代码的 JSON-RPC 错误对象返回：**4001** 用户拒绝了请求，**4100** 网页没有获得该账户或方法的授权，**4200** 钱包不支持该方法，**4900/4901** 连接断开；此外按惯例，当 `wallet_switchEthereumChain` 指定了钱包不认识的链时返回 **4902**，网页随即用 `wallet_addEthereumChain` 回应。逐个点开看看真实的报文形状——其中的 calldata、返回数据和 permit 签名都是真算出来的：

::demo[dapp-frontend-rpc]

### ② 用 viem 读取：客户端、链与最小单位

各种库把这些原始请求包装起来。2026 年常见的选择是 **viem**（在 React 里配合 **wagmi**），它把三方分工写得明明白白：*公共客户端*跟节点对话，*钱包客户端*跟钱包对话。

```ts
import {
  createPublicClient, createWalletClient, custom, http,
  parseAbi, formatUnits,
} from "viem";
import { baseSepolia } from "viem/chains";

const HBR = "0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53";
const abi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function nonces(address) view returns (uint256)",
  "error ERC20InsufficientBalance(address, uint256, uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 v)",
]);

// Reads go to an RPC node; writes and signatures go to the wallet.
const pub = createPublicClient({
  chain: baseSepolia, transport: http(),
});
const wallet = createWalletClient({
  chain: baseSepolia, transport: custom(window.ethereum!),
});

const [sam] = await wallet.requestAddresses(); // eth_requestAccounts
if ((await wallet.getChainId()) !== baseSepolia.id) {
  try {
    await wallet.switchChain({ id: baseSepolia.id }); // 0x14a34
  } catch {
    await wallet.addChain({ chain: baseSepolia }); // e.g. code 4902
  }
}
const units = await pub.readContract({
  address: HBR, abi, functionName: "balanceOf", args: [sam],
});
console.log(formatUnits(units, 18)); // "2500"
```

链 ID 以十六进制字符串传递：84532 是 `0x14a34`，Base 主网的 8453 是 `0x2105`。余额以最小单位的 `bigint` 返回，把它变成人能读的数字，就是把 [[erc20]] 里的公式倒过来用：

$$
a = \frac{u}{10^{d}}
$$

其中 \(u\) 是合约返回的整数，\(d\) 是代币的小数位，\(a\) 是要显示的数量。对萨姆来说，\(u = 2.5 \times 10^{21}\)、\(d = 18\)，所以 \(a = 2{,}500\) HBR。

> [!EXAMPLE] 为什么网页绝不能用 `Number`
> JavaScript 的 `Number` 只能精确表示到 \(2^{53} = 9{,}007{,}199{,}254{,}740{,}992\)。一个 HBR 就已经是 \(10^{18}\) 个最小单位。假如萨姆持有 2,500 HBR 再多 1 个最小单位，\(u = 2{,}500{,}000{,}000{,}000{,}000{,}000{,}001\)，那么 `Number(u)` 得到的是 `2.5e21`——最后那 1 个单位悄无声息地消失了，拿这种数做算术还会越算越偏。viem 返回的是 `bigint`，`formatUnits` 做精确除法，`parseUnits("1250", 18)` 则反向换算；钱永远不经过浮点数。

### ③ 写入：先模拟、再发送、再等待——以及要等多久

写入之前应该先**模拟**。`simulateContract` 按萨姆会发送的样子，在节点上把调用跑一遍；如果会回滚，按 ABI 解码后的错误在钱包弹窗之前就出现了，谁也不用为一笔失败的交易付钱：

```ts
import { parseUnits } from "viem";

// Simulate first: a revert shows up here, before any wallet prompt.
const { request } = await pub.simulateContract({
  account: sam, address: HBR, abi,
  functionName: "transfer", args: [REMI, parseUnits("100", 18)],
});
const hash = await wallet.writeContract(request); // wallet prompt
const receipt = await pub.waitForTransactionReceipt({ hash });
if (receipt.status !== "success") throw new Error("reverted");
```

`waitForTransactionReceipt` 在交易进入区块时就返回。这意味着多少，取决于是哪条链（[[tx-lifecycle]]）。在 Base 上，每 2 秒出一个块，Base 的 Flashblocks 还提供 200 毫秒的预确认；此时的回执只是一个**软确认**——排序器的承诺。只有在包含它的那一批交易被发布到 L1、并且那个 L1 区块被最终确定之后，它才和以太坊本身一样“最终”，大约还要两个纪元：

$$
t_{\text{L1 final}} \approx 2 \times 32 \times 12\,\text{s} = 768\,\text{s} \approx 12.8\,\text{min}
$$

其中 2 是 Casper FFG 最终确定一个检查点所需的纪元数，32 是每个纪元的插槽数，12 秒是插槽时长（[[ethereum-consensus]]）。对一张 1,250 HBR 的季票来说，软确认绰绰有余：页面立刻显示“已支付”。对一笔大额提款，或任何要由跨链桥据此行动的事，页面应该等到 `finalized` 区块标签，viem 用 `getBlock({ blockTag: "finalized" })` 提供它。要在事情发生时更新页面，`pub.watchContractEvent({ address: HBR, abi, eventName: "Transfer", args: { to: sam }, onLogs })` 可以订阅 `Transfer` 日志；区块被重组时日志可能被撤回，所以在最终确定之前，都把它们当作暂定结果（[[events-logs]]）。

### ④ permit 结账

商店的“购买”按钮请求的是一个 EIP-712 签名，而不是一笔授权交易。钱包收到类型化数据，如果它够好，就会把每个字段解码显示出来：代币、链、被授权方、数量、截止时间。

```ts
import { parseSignature } from "viem";

const nonce = await pub.readContract({
  address: HBR, abi, functionName: "nonces", args: [sam],
});
const deadline = BigInt(Math.floor(Date.now() / 1000) + 3600);
const signature = await wallet.signTypedData({
  account: sam,
  domain: { name: "Harbor", version: "1",
    chainId: baseSepolia.id, verifyingContract: HBR },
  types: { Permit: [
    { name: "owner", type: "address" },
    { name: "spender", type: "address" },
    { name: "value", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ] },
  primaryType: "Permit",
  message: { owner: sam, spender: SHOP,
    value: parseUnits("1250", 18), nonce, deadline },
});
const { r, s, v } = parseSignature(signature);
// POST { buyer: sam, deadline, v, r, s } to the shop's server,
// which calls HarborShop.buyWithPermit and pays the gas.
```

域必须与合约完全一致——名称 “Harbor”、版本 “1”、链 ID 84532、验证合约 `0x4D68…Fc53`——否则签名会恢复出一个陌生人，商店的 `permit` 调用就会失败（[[token-features]] 正是针对这条 nonce 为 0 的消息，把摘要 `0x793816a6…914756a3` 逐步算了一遍）。由此得出两条设计规则。**只请求这次购买真正需要的**——1,250 HBR、一小时——绝不为了“方便”要无限额度。并且**在请求签名之前，从链上读取 nonce**：用过时的 nonce 签出来的签名，永远用不了。

智能账户改变的是管道，不是规则。有了批量调用（[[account-abstraction]]），网页可以在一次确认里请求“恰好授权 1,250 HBR”加上购买，代付方还能承担 Gas；钱包照样要显示被授权的是什么。

### ⑤ 用以太坊登录（SIWE）

大多数网页还需要知道来访者*是谁*——好显示萨姆的购买记录，而不是马洛里的。密码意味着又多一个秘密；签名更好。**用以太坊登录**（Sign-In with Ethereum，EIP-4361）把这条消息标准化，好让钱包能解析它、并在不一致时发出警告：

<figure>
<svg viewBox="0 0 680 270" role="img" aria-label="用以太坊登录：nonce、签名、验证、会话">
<defs><marker id="dapp-frontend-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="90" y="34" text-anchor="middle" class="fx-t-b">萨姆的钱包</text>
<rect x="270" y="10" width="140" height="38" rx="8" class="fx-box"/><text x="340" y="34" text-anchor="middle" class="fx-t-b">harbor.example</text>
<rect x="520" y="10" width="140" height="38" rx="8" class="fx-box2"/><text x="590" y="34" text-anchor="middle" class="fx-t-b">商店服务器</text>
<line x1="90" y1="48" x2="90" y2="262" class="fx-line-muted fx-dash"/><line x1="340" y1="48" x2="340" y2="262" class="fx-line-muted fx-dash"/><line x1="590" y1="48" x2="590" y2="262" class="fx-line-muted fx-dash"/>
<line x1="340" y1="76" x2="587" y2="76" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="68" text-anchor="middle" class="fx-t-sm">① GET /api/nonce</text>
<line x1="590" y1="104" x2="343" y2="104" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="96" text-anchor="middle" class="fx-t-sm">nonce k7Rj2m9QpX（已记录）</text>
<line x1="340" y1="138" x2="93" y2="138" class="fx-line-hl" marker-end="url(#dapp-frontend-ah2)"/><text x="215" y="130" text-anchor="middle" class="fx-t-hl">② personal_sign(消息)</text>
<line x1="90" y1="172" x2="337" y2="172" class="fx-line-hl" marker-end="url(#dapp-frontend-ah2)"/><text x="215" y="164" text-anchor="middle" class="fx-t-sm">③ 萨姆阅读、同意 → 65 字节</text>
<line x1="340" y1="206" x2="587" y2="206" class="fx-line" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="198" text-anchor="middle" class="fx-t-sm">④ POST 消息 + 签名</text>
<line x1="590" y1="240" x2="343" y2="240" class="fx-line-ok" marker-end="url(#dapp-frontend-ah2)"/><text x="465" y="232" text-anchor="middle" class="fx-t-ok">⑤ 检查通过 → 会话 cookie</text>
</svg>
<figcaption>图 2 · 用以太坊登录。服务器发的 nonce 让每个签名只能用一次；域那一行让钱包能识破“请你登录别处”的网页；服务器从签名里恢复地址，而不是相信网页的一面之词。</figcaption>
</figure>

这条消息是固定格式的纯文本。Harbor 给萨姆的这一条：

```text
harbor.example wants you to sign in with your Ethereum account:
0x427a866721a296fC49F98F137FD6a46B36Ba9081

Sign in to the Harbor shop.

URI: https://harbor.example/login
Version: 1
Chain ID: 84532
Nonce: k7Rj2m9QpX
Issued At: 2026-09-21T14:13:20Z
Expiration Time: 2026-09-21T14:23:20Z
```

钱包用 `personal_sign` 签它，按 EIP-191 的方式做哈希：

$$
h = \text{keccak256}\big(\texttt{0x19} \,\|\, \text{"Ethereum Signed Message:"} \,\|\, \texttt{0x0a} \,\|\, \text{len}(m) \,\|\, m\big)
$$

其中 \(m\) 是消息的字节，\(\text{len}(m)\) 是它的长度（写成十进制 ASCII 数字），\(\texttt{0x0a}\) 是换行符。开头的 `0x19` 字节是特意选的：这样签名消息永远不会被误当成一笔 RLP 编码的交易。

> [!EXAMPLE] 萨姆的登录，算出来
> 上面这条消息长 285 字节，所以前缀以 `"285"` 结尾。哈希是 `0x85dc495e…4309684c`。用萨姆的教学密钥（公开可见，切勿存入资金）签名：\(r\) = `0x28623273…c504b441`，\(s\) = `0x4cdbbb2f…e905b426`，\(v = 28\)——和 ethers v6 算出的完全一致。服务器恢复出 `0x427a…9081`，与地址那一行相符。签完之后在声明末尾加一个“!”，恢复出的就变成 `0x52D8…b501`：登录失败。

服务器在建立会话之前必须检查五件事：**恢复出的地址**等于消息里的地址；**域**是自己的；**链 ID** 是自己接受的；**nonce** 是自己发出、且没见过被用过的；**过期时间**还没到。在 viem 里，发出时用 `viem/siwe` 的 `createSiweMessage` 和 `generateSiweNonce`，服务器端用 `verifySiweMessage`。智能账户无法为自己的地址生成 ECDSA 签名，所以验证时要退而询问账户合约本身，通过 ERC-1271（对还没部署的账户用 ERC-6492）；viem 的验证函数两种都能处理。在本课下方的演示里，把整个流程完整走一遍，包括重放、篡改消息、过期和钓鱼页面。

### ⑥ 错误处理、wagmi 与现状（2026）

好的错误处理，大半是翻译：把一个错误代码或一次回滚，变成一句话和一个下一步。

| 发生了什么 | 以什么形式到达 | 页面应该说什么 |
|---|---|---|
| 萨姆点了“拒绝” | 代码 4001 / `UserRejectedRequestError` | “已取消——什么都没发出。” |
| 钱包在错误的链上 | 链 ID ≠ 84532；不认识则 4902 | 提供“切换到 Base Sepolia” |
| ETH 不够付 Gas | 发送时报余额不足 | 解释 Gas；提供代付方流程 |
| 合约会回滚 | 模拟时抛出 `ContractFunctionRevertedError` | 解码它：`ERC20InsufficientBalance` →“你有 2,500 HBR，这需要 5,000。” |
| permit 过期或过时 | 回滚 `ERC2612ExpiredSignature` / `ERC2612InvalidSigner` | 重新读取 nonce，请用户再签一次 |

在 React 里，**wagmi** 把这些调用包成 hook，缓存读取结果、跟踪待处理的写入。显示余额只需几行：

```ts
import { useReadContract } from "wagmi";

function HbrBalance({ owner }: { owner: `0x${string}` }) {
  const { data, isLoading } = useReadContract({
    address: HBR, abi, functionName: "balanceOf", args: [owner],
  });
  if (isLoading || data === undefined) return <span>…</span>;
  return <span>{formatUnits(data, 18)} HBR</span>;
}
```

> [!WARN] 网页是最容易被攻破的一环
> Harbor 的合约可以完美无缺，萨姆却仍然可能丢钱——只要网页在撒谎。2025 年 2 月，攻击者先攻破了一名 Safe{Wallet} 开发者的电脑，再往 Safe 的网页应用里植入恶意 JavaScript；Bybit 的签名人在界面上看到的是一笔例行转账，他们的硬件钱包被要求批准的却是一次合约升级，约 14.4 亿至 15 亿美元被盗。锁定依赖版本，配置严格的内容安全策略（CSP），用解码后的数据生成提示——并教会用户：真相以钱包的屏幕为准，而不是网页（[[opsec]]）。

> [!FACT] 2026 年 9 月的前端工具
> - 库（npm）：viem 2.56.9，v3 处于预发布；wagmi 3.7.7；ethers 6.17.0。web3.js 自 2024 年 12 月以来没有新版本。Scaffold-ETH 2（`create-eth`）把它们打包成一个起步模板。
> - 钱包：Coinbase 的通行密钥智能钱包以 Base Account（`@base-org/account`）的形式发布；MetaMask 的 Smart Accounts Kit 提供通过 EIP-7702 升级的账户。BundleBear 统计，各链上约有 6,120 万个活跃的 EIP-7702 智能账户。
> - Base：2 秒出块，Flashblocks 提供 200 毫秒的预确认；一笔简单转账大约 0.001 美元。

## @analogy
想象酒店的礼宾台。礼宾员（网页）热情周到，熟悉菜单，能随时查阅酒店的目录（节点）——房价、营业时间、你到目前为止的账单——不必打扰你。可礼宾员不能刷你的卡。要刷卡，他们会把一张单子推到你面前，由你用自己的笔签字（钱包）。你读的是那张单子，而不是礼宾员对它的概括。

有的单子会动钱：“为 427 房间扣 1,250 HBR 购买季票，一小时内有效”（permit），或“转 100 HBR 给雷米”（交易）。有的只证明你是谁：“我是今天 14:13 住在这家酒店 427 房间的客人”（用以太坊登录）。酒店的值班经理（服务器）先把签名和住客登记簿、日期、单据编号核对一遍，才发给你房卡（会话）。编号是昨天的、酒店名字不对、或者被改过一行的单子，一律拒收。

这个比喻在这里失效：现实中的礼宾台是钉在真酒店地板上的。在网上，任何人都能在街对面造一个一模一样的礼宾台——同样的标志、同样亲切的话术——然后推给你一张写着“全部记在马洛里账上”的单子。唯一可靠的防御，是每一次都读清楚你自己的笔即将签下的内容。

## @misconceptions
- **“连接钱包就等于让网站能动我的钱。”** —— 连接只是分享地址。钱只会通过钱包展示给你、并经你批准的交易或签名移动。
- **“签消息总是无害的，因为它不是交易。”** —— 登录文字无害；EIP-712 的 Permit 和授权一样有威力。告诉你签的是哪一种的，是钱包的显示，而不是网页的标签。
- **“拿到回执，付款就最终确定了。”** —— 在 Base 上，回执是排序器的软确认；完全的最终性要等这批交易发布到以太坊并被最终确定，大约再过 12.8 分钟的 L1 时间。
- **“余额用 JavaScript 的数字表示就行。”** —— 最小单位一下子就超过 \(2^{53}\)；要用 `bigint` 和 `formatUnits`/`parseUnits`，绝不用浮点数。
- **“网页被黑了，钱包会自动保护我。”** —— 钱包只签你批准的东西。被攻破的网页可以编一个令人信服的故事，请你签一个恶意签名；读清钱包的提示才是防线。

## @takeaways
- 三方分工：网页负责画和请求，钱包（EIP-1193，经 EIP-6963 发现）握私钥并签名，节点负责读取和广播。
- 用公共客户端读，用钱包客户端写；发送前先模拟；把 4001、错链和解码后的回滚翻译成人话。
- 用 `bigint` 显示 \(a = u / 10^{d}\)；把 Base 上的回执当作软确认，要紧时等最终确定（约 12.8 分钟的 L1 时间）。
- permit 结账只请求一个精确、短时效的 EIP-712 签名；域必须与代币一致，nonce 必须是最新的。
- 用以太坊登录（EIP-4361）用一个 EIP-191 文字签名证明对地址的控制权；服务器检查地址、域、链、nonce 和过期时间。

## @quiz
1. 商店页面发出的哪个请求，完全不需要萨姆的钱包参与？
   - [x] 向节点发 `eth_call`，读取萨姆的 HBR 余额
   - [ ] 发 `eth_requestAccounts` 获取萨姆的地址
   - [ ] 为季票 permit 发 `eth_signTypedData_v4`
   - [ ] 发 `eth_sendTransaction` 转出 100 HBR
   > 读取是公开的：任何节点都会回答 `eth_call`。获取地址需要萨姆同意，而每个签名或交易都需要钱包的私钥和萨姆的批准。
2. `wallet_switchEthereumChain` 请求 `0x14a34`，返回错误 4902。网页应该怎么做？
   - [ ] 反复重发同一个请求，直到成功
   - [ ] 继续留在 Base 主网，反正地址差不多
   - [x] 用 `wallet_addEthereumChain` 请钱包添加 Base Sepolia，然后再切换
   - [ ] 请萨姆把私钥输入网页
   > 4902 表示钱包不认识 84532 这条链。网页提供这条链的信息，请钱包添加它。留在主网就会和另一个 HBR（`0x81e2…DB18`）打交道——而网页永远不该索要私钥。
3. 某网页用 `Number(units) / 1e18` 计算萨姆的余额。会出什么问题？
   - [ ] 没问题，只要余额低于 1 亿 HBR
   - [x] 最小单位超过了 \(2^{53}\)，低位数字会悄悄丢失，算术会越来越偏
   - [ ] 结果差 \(10^{12}\) 倍
   - [ ] `Number` 无法表示零
   > 一个 HBR 就是 \(10^{18}\) 个单位，远超浮点数能精确表示整数的 \(2^{53}\) 上限。要用 `bigint` 配合 `formatUnits`；差 \(10^{12}\) 倍是小数位写错造成的，和 `Number` 无关。
4. 马洛里的网页 `harbor-cup-rewards.example` 请萨姆签一条 SIWE 消息，消息的域那一行写着 `harbor.example`。萨姆签了会有什么风险？
   - [ ] 马洛里能用它转走萨姆的 HBR
   - [ ] 没有风险，因为消息里的域是真的
   - [ ] 萨姆的钱包私钥会泄露给马洛里
   - [x] 在 nonce 被用掉或过期之前，马洛里可以把这个签名交给真正的商店，冒充萨姆登录
   > SIWE 签名动不了代币，但它是所写那个域的登录凭证。正因如此，钱包会比较消息里的域和发出请求的网页，不一致时发出警告。
5. 萨姆在 Base 上的购买，`waitForTransactionReceipt` 返回了。这个回执保证了什么？
   - [ ] 交易已在以太坊 L1 上最终确定
   - [x] 排序器已把它打包进一个 Base 区块——这是软确认；L1 最终性在后面
   - [ ] 什么都不保证；回执只是估计
   - [ ] 交易在任何情况下都不可能再被重组
   > 在 L2 上，回执反映的是排序器的区块。等这批交易上了 L1、那个 L1 区块被最终确定之后（发布后约 \(2 \times 32 \times 12\) 秒），它才是最终的。对季票来说，软确认就够了。
6. 为什么结账流程要在请求 permit 签名之前，从链上读取 `nonces(sam)`？
   - [ ] 为了支付 permit 的 Gas
   - [ ] 因为不给 nonce 钱包就拒绝签名
   - [x] 因为 permit 摘要包含当前的 nonce；过时的 nonce 会让签名恢复出陌生人，`permit` 随之回滚
   - [ ] 为了防止萨姆买两张季票
   > `permit` 哈希的是链上存储的 nonce。如果萨姆在此期间签过别的 permit，基于旧 nonce 的签名就毫无用处。现读现用，签名才有效。

## @further
- [EIP-1193：以太坊提供者 JavaScript API](https://eips.ethereum.org/EIPS/eip-1193) —— `request`、事件和错误代码。
- [EIP-6963：多注入提供者发现](https://eips.ethereum.org/EIPS/eip-6963) —— 网页如何找到每一个已安装的钱包。
- [EIP-4361：用以太坊登录](https://eips.ethereum.org/EIPS/eip-4361) —— 消息格式，以及服务器必须做的检查。
- [viem 文档](https://viem.sh/) —— 公共客户端与钱包客户端、合约读写、类型化数据和 SIWE 工具。
- [EIP-712：类型化结构数据的哈希与签名](https://eips.ethereum.org/EIPS/eip-712) —— permit 结账时钱包显示的那些内容。

## @next
商店能卖季票了，可 Harbor 的玩家真正想拥有的是船——每一艘都不一样，各有名字、图片和经历。一张余额表表达不了“是这艘船，不是那艘”。[[nft-standards]] 会介绍 ERC-721：在那里，每个代币都有自己的编号和自己的主人。
