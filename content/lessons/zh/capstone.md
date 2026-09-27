---
id: capstone
prereqs: threat-model, design-method, choosing-a-chain, build-erc20, airdrops, amm, daos
demo: capstone
---

# 毕业项目：从零发布 Harbor

## @hook
一张纸上的十二个单词：Harbor 就是从这里开始的。这一课把从那里到“上线、有安全保障、由 DAO 治理的 Harbor”的整条路走一遍，一共十步，每一步都以一件产物收尾——一个地址、一个根、一个价格、一个签名——任何陌生人都能自己复算。每件产物都对得上，Harbor 就上线；有一件对不上，你会确切知道该回去重读哪一课。

## @bridge
[[threat-model]] 攻击了 [[design-method]] 画出、[[choosing-a-chain]] 放到 Base 上的设计。剩下的就是按顺序、用课程自己的数字把它做出来：[[build-erc20]] 里的代币，[[airdrops]] 里的名单，[[amm]] 里的资金池，[[daos]] 里的 DAO。这一课同时落在全部四个观念上，并让每一个最后再亮一次相：① 状态（余额、储备、金库），② 验证（任何人都能复算的根、签名和地址），③ 所有权（钥匙、Safe、时间锁、DAO），④ 激励（归属、资金池、MEV、投票和金库的借款）。

## @intuition
发布感觉像是某一天的事。其实它是一串大约十几笔交易，其中大多数会把某样东西永远定下来。HBR 的构造函数一跑完，1 亿枚 HBR 就存在了，任何投票都改不了。空投合约一存下它的根，5,000 名玩家的名单就定了。资金池一注入，0.02 美元就是全世界起步的价格。部署者一放弃角色，工作室里就没有任何人能把它们拿回来。发布这门手艺，就是把这些不可逆的步骤排对顺序，并且每做下一步之前，先把上一步核对清楚。

要瞄准的标准一句话就能说完：**当每一件产物都能被一个陌生人复算出来时，发布就准备好了。**萨姆不需要相信雷米的网站，也能确认空投是公平的：萨姆可以用公布的名单自己重建那个根。记者不需要相信工作室的说法，也能确认团队的代币确实被锁着：归属合约就在链上。这就是把第 ② 个观念用在整次发布上。

> [!REMI] 从十二个单词到一个 DAO
> 雷米写下十二个单词，得到账户 #0：`0xF4Fc…0fd8`（[[wallets-keys]]）。萨姆花 25 USDC 买了抢先体验通行证；雷米回赠 0.005 ETH，交易 `0x9116…e632`，是雷米在 Base 上的 nonce 0（[[transactions]]）。雷米学了 Solidity，写出 HBR，一直测到供应量不变式成立（[[testing]]），把它部署到 Base Sepolia 的 `0x4D68…Fc53`（[[deploy-token]]），造了 5,000 艘 Harbor Boats（[[build-nft]]），挺过了马洛里的钓鱼、夹子攻击和假奖励页面，设计了代币经济、空投、资金池和 DAO，又把每一把要紧的钥匙都搬进了带延迟的多签（[[opsec]]）。发布这一周，就是所有这些要一起运转的时候。

下面是整次发布的一条线。每个方框是这一课的一步，每一步都以一件人人都能核对的东西收尾：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Harbor 的发布时间线：从测试网到第一次 DAO 投票">
<defs><marker id="capstone-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<line x1="20" y1="40" x2="660" y2="40" class="fx-line-thick" marker-end="url(#capstone-ah)"/>
<text x="68" y="28" text-anchor="middle" class="fx-t-sm">T − 60 天</text><text x="178" y="28" text-anchor="middle" class="fx-t-sm">T − 7 天</text><text x="288" y="28" text-anchor="middle" class="fx-t-sm">T − 3 天</text><text x="398" y="28" text-anchor="middle" class="fx-t-sm">T − 1 天</text><text x="508" y="28" text-anchor="middle" class="fx-t-b">T = TGE</text><text x="614" y="28" text-anchor="middle" class="fx-t-sm">T + 10 天</text>
<circle cx="68" cy="40" r="5" class="fx-fill-muted"/><circle cx="178" cy="40" r="5" class="fx-fill-orange"/><circle cx="288" cy="40" r="5" class="fx-fill-orange"/><circle cx="398" cy="40" r="5" class="fx-fill-orange"/><circle cx="508" cy="40" r="7" class="fx-fill-green"/><circle cx="614" cy="40" r="5" class="fx-fill-muted"/>
<rect x="18" y="58" width="100" height="112" rx="8" class="fx-box2"/><text x="68" y="78" text-anchor="middle" class="fx-t-b">测试网</text><text x="68" y="98" text-anchor="middle" class="fx-t-sm">HBR 地址</text><text x="68" y="114" text-anchor="middle" class="fx-t-sm">0x4D68…Fc53</text><text x="68" y="134" text-anchor="middle" class="fx-t-sm">测试、审计、</text><text x="68" y="150" text-anchor="middle" class="fx-t-sm">试玩</text>
<rect x="128" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="178" y="78" text-anchor="middle" class="fx-t-b">部署</text><text x="178" y="98" text-anchor="middle" class="fx-t-sm">HBR，nonce 1</text><text x="178" y="114" text-anchor="middle" class="fx-t-sm">0x81e2…DB18</text><text x="178" y="134" text-anchor="middle" class="fx-t-sm">Boats，nonce 2</text><text x="178" y="150" text-anchor="middle" class="fx-t-sm">0x8a10…1E6C</text>
<rect x="238" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="288" y="78" text-anchor="middle" class="fx-t-b">接线</text><text x="288" y="98" text-anchor="middle" class="fx-t-sm">归属钱包</text><text x="288" y="114" text-anchor="middle" class="fx-t-sm">空投的根</text><text x="288" y="134" text-anchor="middle" class="fx-t-sm">Governor 与</text><text x="288" y="150" text-anchor="middle" class="fx-t-sm">时间锁</text>
<rect x="348" y="58" width="100" height="112" rx="8" class="fx-hl"/><text x="398" y="78" text-anchor="middle" class="fx-t-b">移交</text><text x="398" y="98" text-anchor="middle" class="fx-t-sm">Safe 放弃</text><text x="398" y="114" text-anchor="middle" class="fx-t-sm">HBR 管理员</text><text x="398" y="134" text-anchor="middle" class="fx-t-sm">部署者放弃</text><text x="398" y="150" text-anchor="middle" class="fx-t-sm">时间锁管理员</text>
<rect x="458" y="58" width="100" height="112" rx="8" class="fx-ok"/><text x="508" y="78" text-anchor="middle" class="fx-t-b">上线</text><text x="508" y="98" text-anchor="middle" class="fx-t-sm">注入资金池：</text><text x="508" y="114" text-anchor="middle" class="fx-t-sm">0.02 美元/HBR</text><text x="508" y="134" text-anchor="middle" class="fx-t-sm">然后开放</text><text x="508" y="150" text-anchor="middle" class="fx-t-sm">空投领取</text>
<rect x="568" y="58" width="100" height="112" rx="8" class="fx-box2"/><text x="618" y="78" text-anchor="middle" class="fx-t-b">运行</text><text x="618" y="98" text-anchor="middle" class="fx-t-sm">check() = true</text><text x="618" y="114" text-anchor="middle" class="fx-t-sm">监控开启</text><text x="618" y="134" text-anchor="middle" class="fx-t-sm">HIP-1：第一</text><text x="618" y="150" text-anchor="middle" class="fx-t-sm">次投票</text>
<rect x="128" y="186" width="320" height="34" rx="8" class="fx-area-hl"/><text x="288" y="208" text-anchor="middle" class="fx-t-hl">不可逆：地址、总量、根、角色</text>
<rect x="458" y="186" width="100" height="34" rx="8" class="fx-area-ok"/><text x="508" y="208" text-anchor="middle" class="fx-t-ok">首个价格</text>
</svg>
<figcaption>图 1 · Harbor 的发布时间线。HBR 的管理员从构造函数起就是 3/5 Safe；交接演练在测试网上做过了。蓝色带里的一切一经广播就是永久的：地址、总量、根或角色分配错了，改不了，只能换一个新合约，再通知所有人。资金池排在空投领取之前，核查排在所有事情之后。</figcaption>
</figure>

> [!THINK] 雷米最初的计划是周一开放空投领取、周二再注入 HBR/USDC 资金池。为什么设计评审把顺序调换了？
> 先猜，再点开答案。
> ---
> 谁创建资金池，谁就定下它的第一个价格。周一晚上，任何一个已经领到 2,500 HBR 的玩家都能先创建 HBR/USDC 交易对，比如放进 2,500 HBR 和 10 USDC，价格就成了 0.004 美元。机器人和钱包会按这个池子路由，雷米的 5,000,000 HBR 和 100,000 USDC 就得按攻击者定的比例加进去，或者先花钱把价格套利回来。先注入，第一个价格才是储备本来设计的那个：\(100{,}000 / 5{,}000{,}000 = \$0.02\)（[[launch-mechanisms]]）。**顺序本身就是设计的一部分。**

这一课结尾的发布模拟器会把十步走一遍，每一步都现场算出一件产物，还允许你故意犯错。这一课拆成七块：

- ① 钥匙与代码（第 1–2 步）
- ② 部署与移交（第 3 步）
- ③ 资产：船、代币经济与空投（第 4–6 步）
- ④ 市场与治理：资金池与 DAO（第 7–8 步）
- ⑤ 金库、选链、智能体与隐私（第 9 步）
- ⑥ 安全、合规与上线日（第 10 步）
- ⑦ 复习卡，以及你自己的发布

## @mechanics

### ① 钥匙与代码（第 1–2 步）

**第 1 步：钥匙。** 一切始于 128 个随机比特，写成十二个单词。种子是这些单词经过 2,048 轮 \(\text{PBKDF2}\) 得到的；账户 #0 在路径 `m/44'/60'/0'/0/0` 上，就是 `0xF4Fc…0fd8`（教学密钥：公开的，切勿存入资金）。第 1 步的产物，就是从这些单词重新算出的这个地址，加上雷米签的第一笔交易——它的哈希 `0x9116…e632` 任何人都能逐字节复算（[[transactions]]）。它的手续费：最多 \(21{,}000 \times 0.012 = 252\) gwei，实付 \(21{,}000 \times 0.006 = 126\) gwei（[[gas-eip1559]]）。发布层面的决定，是这十二个单词放在哪里：纸上或金属板上，离线保存，绝不拍照，绝不存进云笔记。

**第 2 步：代码与测试。** HBR 就是 [[token-features]] 里的 `HarborToken` v2：OpenZeppelin 的 `ERC20`，加上 `ERC20Permit`、`ERC20Votes`、上限和 `AccessControl`，全部供应量在构造函数里一次铸出。它唯一的产物就是总量：

$$
S = 10^{8} \times 10^{18} = 10^{26} \text{ 个基本单位}, \qquad \sum_{a} \mathrm{bal}(a) = S
$$

其中 \(10^{8}\) 是 HBR 的枚数，\(10^{18}\) 是每枚 HBR 的基本单位数（18 位小数），\(\mathrm{bal}(a)\) 是账户 \(a\) 的余额，求和遍历每一个账户。第二个等式就是供应量不变式：[[testing]] 里的模糊测试在几千次随机转账之后反复检查它，并在任何代码上线之前抓到了那个“给自己转 1 wei”的 bug。HBR v2 还有 `burn` 和带上限的 `mint`：`MINTER_ROLE` 存在，但没有授予任何人；上线时管理员角色一放弃（第 3 步），就再也没人能授予它，所以销毁的 HBR 永远铸不回来，\(S\) 只会变小（[[token-features]]）。因为 HBR 继承了 OpenZeppelin 的存储布局，萨姆的余额就在存储插槽 \(\text{keccak256}(\text{pad}(\text{Sam}) \,\|\, \text{pad}(0))\) = `0x1442…061e` 里，任何节点不经合约配合就能读到（[[storage-layout]]）。

### ② 部署与移交（第 3 步）

HBR 用普通的 `CREATE` 部署，它的地址只取决于部署者和它的 nonce：

$$
\text{addr}(n) = \text{keccak256}\big(\text{rlp}([\text{Remi},\ n])\big)[12{:}32]
$$

其中 \(n\) 是雷米的账户在那条链上已经发出的交易数，\([12{:}32]\) 表示保留最后 20 字节。在 Base Sepolia 上雷米的账户是新的，\(n = 0\) 得到 `0x4D68…Fc53`。在 Base 主网上，nonce 0 是给萨姆的答谢，所以 HBR 落在 \(n = 1\)：**`0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`**；Harbor Boats 落在 \(n = 2\)：`0x8a10…1E6C`。主网上的 `0x4D68…Fc53` 永远不会有代码；配置文件要是指向那里，玩家的代币就会掉进虚空（[[deploy-token]]、[[deploy-upgrade]]）。

> [!EXAMPLE] 主网部署要花多少钱
> 部署 HBR v2 要用 2,135,642 Gas，其中 81% 用来存 8,632 字节的代码。在 Base 上按约 0.006 gwei（2026 年 9 月）：\(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei \(\approx 0.0000128\) ETH，按示意的 2,700 美元约 3.5 美分。同样的字节放到清闲时的以太坊 L1（0.074 gwei）约 43 美分，放到 2021 年那种 50 gwei 的高峰约 288 美元。

发布脚本要跑两遍：第一遍不带 `--broadcast`，打印出预测的地址和 Gas；第二遍才带上它。然后验证源码，让任何人都能拿它和字节码比对：

```bash
forge script script/Launch.s.sol --rpc-url base --account remi
forge script script/Launch.s.sol --rpc-url base --account remi \
  --broadcast
forge verify-contract $HBR src/HarborToken.sol:HarborToken \
  --chain base --verifier sourcify
cast call $HBR "totalSupply()(uint256)" --rpc-url base
```

接下来是**移交**，这一步把“雷米的代币”变成 Harbor 的代币。雷米在 Base Sepolia 上照 [[deploy-token]] 教的顺序演练过：把管理员角色授予 Safe，用 `hasRole` 确认，然后才放弃——因为先放弃会让代币意外地失去管理员。到了主网，演练以最简单的方式派上用场：HBR v2 部署时就把 Harbor 的 3/5 Safe `0xa4A2…740a` 作为构造函数的 `admin` 传进去，这个角色从没碰过雷米的笔记本，主网上根本没有移交交易。最后一步属于 Safe 自己：上线前一天，它的签名者用一笔 Safe 交易放弃 HBR 的 `DEFAULT_ADMIN_ROLE`。从此没人能授予 `MINTER_ROLE`，“总量固定”成了代码的性质，而不是三个签名者的承诺。金库的 `TimelockController` 也照此办理：Governor 是唯一的提案者，守护者 Safe 只能取消，延迟过后任何人都能执行，部署者放弃 `DEFAULT_ADMIN_ROLE`（[[daos]]）。图 2 是最后的样子。

<figure>
<svg viewBox="0 0 680 350" role="img" aria-label="上线后的 Harbor 全系统：用户、Base 上的合约、外部服务和以太坊">
<defs><marker id="capstone-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="25" text-anchor="middle" class="fx-t-b">玩家</text><text x="120" y="41" text-anchor="middle" class="fx-t-sm">通行密钥账户、EOA</text>
<rect x="240" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="340" y="25" text-anchor="middle" class="fx-t-b">前端</text><text x="340" y="41" text-anchor="middle" class="fx-t-sm">IPFS + ENS，签名构建</text>
<rect x="460" y="8" width="200" height="40" rx="8" class="fx-box"/><text x="560" y="25" text-anchor="middle" class="fx-t-b">游戏服务器</text><text x="560" y="41" text-anchor="middle" class="fx-t-sm">和港务长智能体</text>
<rect x="12" y="60" width="656" height="236" rx="12" fill="none" class="fx-line-muted fx-dash"/>
<text x="24" y="78" class="fx-t-sm">Base（链 ID 8453）</text>
<rect x="20" y="86" width="120" height="46" rx="8" class="fx-ok"/><text x="80" y="105" text-anchor="middle" class="fx-t-b">HBR</text><text x="80" y="122" text-anchor="middle" class="fx-t-sm">0x81e2…DB18</text>
<rect x="148" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="208" y="105" text-anchor="middle" class="fx-t-b">Harbor Boats</text><text x="208" y="122" text-anchor="middle" class="fx-t-sm">0x8a10…1E6C</text>
<rect x="276" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="336" y="105" text-anchor="middle" class="fx-t-b">空投</text><text x="336" y="122" text-anchor="middle" class="fx-t-sm">根 0x242d…a5f8</text>
<rect x="404" y="86" width="120" height="46" rx="8" class="fx-box"/><text x="464" y="105" text-anchor="middle" class="fx-t-b">HBR/USDC 池</text><text x="464" y="122" text-anchor="middle" class="fx-t-sm">LP 锁到第 48 月</text>
<rect x="532" y="86" width="126" height="46" rx="8" class="fx-box"/><text x="595" y="105" text-anchor="middle" class="fx-t-b">商店</text><text x="595" y="122" text-anchor="middle" class="fx-t-sm">UUPS 代理</text>
<rect x="20" y="150" width="150" height="46" rx="8" class="fx-box2"/><text x="95" y="169" text-anchor="middle" class="fx-t-b">归属钱包</text><text x="95" y="186" text-anchor="middle" class="fx-t-sm">12 个月锁定期</text>
<rect x="190" y="150" width="130" height="46" rx="8" class="fx-blue"/><text x="255" y="169" text-anchor="middle" class="fx-t-b">Governor</text><text x="255" y="186" text-anchor="middle" class="fx-t-sm">法定人数 400 万 HBR</text>
<rect x="340" y="150" width="150" height="46" rx="8" class="fx-gold"/><text x="415" y="169" text-anchor="middle" class="fx-t-b">金库</text><text x="415" y="186" text-anchor="middle" class="fx-t-sm">时间锁，2 天</text>
<rect x="510" y="150" width="148" height="46" rx="8" class="fx-gold"/><text x="584" y="169" text-anchor="middle" class="fx-t-b">管理员 Safe 3/5</text><text x="584" y="186" text-anchor="middle" class="fx-t-sm">48 小时时间锁</text>
<line x1="320" y1="173" x2="338" y2="173" class="fx-line" marker-end="url(#capstone-ah2)"/>
<line x1="595" y1="150" x2="595" y2="134" class="fx-line" marker-end="url(#capstone-ah2)"/>
<rect x="20" y="214" width="150" height="46" rx="8" class="fx-btc"/><text x="95" y="233" text-anchor="middle" class="fx-t-b">USDC</text><text x="95" y="250" text-anchor="middle" class="fx-t-sm">发行方可以冻结</text>
<rect x="190" y="214" width="130" height="46" rx="8" class="fx-box2"/><text x="255" y="233" text-anchor="middle" class="fx-t-b">借贷市场</text><text x="255" y="250" text-anchor="middle" class="fx-t-sm">10 ETH，HF 1.485</text>
<rect x="340" y="214" width="150" height="46" rx="8" class="fx-box2"/><text x="415" y="233" text-anchor="middle" class="fx-t-b">国库券基金</text><text x="415" y="250" text-anchor="middle" class="fx-t-sm">闲置的 USDC</text>
<rect x="510" y="214" width="148" height="46" rx="8" class="fx-box2"/><text x="584" y="233" text-anchor="middle" class="fx-t-b">Chartroom</text><text x="584" y="250" text-anchor="middle" class="fx-t-sm">x402，每次 0.01 美元</text>
<line x1="380" y1="196" x2="280" y2="212" class="fx-line fx-dash" marker-end="url(#capstone-ah2)"/>
<line x1="430" y1="196" x2="430" y2="212" class="fx-line fx-dash" marker-end="url(#capstone-ah2)"/>
<path d="M660,48 H672 V237 H660" fill="none" class="fx-line-btc" marker-end="url(#capstone-ah2)"/>
<text x="340" y="282" text-anchor="middle" class="fx-t-sm">虚线：DAO 自己的头寸 · 橙色：智能体按次付费</text>
<rect x="12" y="308" width="656" height="34" rx="8" class="fx-fill-ink"/><text x="340" y="330" text-anchor="middle" class="fx-t-inv">以太坊 L1：上面一切的数据、证明与最终结算</text>
</svg>
<figcaption>图 2 · 上线后的 Harbor。绿色：HBR，没人能改它的总量。金色：只剩两处还有人握着权力，而且都在公开的延迟后面：DAO 的金库（先投票，再等 2 天）和能升级商店的管理员 Safe（5 个签名者里要 3 个，再等 48 小时）。最下面一行的方框，都是 Harbor 选择信任的别人的合约，并且写明了这一点。</figcaption>
</figure>

### ③ 资产：船、代币经济与空投（第 4–6 步）

**第 4 步：Harbor Boats。** `0x8a10…1E6C` 上的 `HarborBoats` 装着 5,000 艘船。它的产物在构造函数里就定死了：前 1,000 名玩家的白名单根 `0x5902…584f`（一份证明是 \(\lceil \log_2 1{,}000 \rceil = 10\) 个哈希），全部 5,000 个元数据文件的来源哈希 `0x8ded…8647`，以及给金库的 5% 版税（500 个基点）。如果 1,000 名早期玩家全部领取，公众以 0.002 ETH 的价格买下另外 4,000 艘：\(4{,}000 \times 0.002 = 8\) ETH（[[build-nft]]）。这里有一条顺序规则比别处都要紧：先记下“已领取”，再调用 `_safeMint`，因为 `_safeMint` 会回调接收方（[[vulnerabilities]]）。

**第 5 步：代币经济。** [[supply-emissions]] 里的分配表变成了合约：团队和早期投资人放进带 12 个月锁定期的 `HarborTeamVesting` 钱包；DAO 剩下的 15,000,000 HBR 放进一个受益人是金库的归属钱包；社区奖励由游戏的奖励合约发放。几个头条数字来自两个定义：

$$
\mathrm{FDV} = P \cdot S_{\max}, \qquad \mathrm{MC} = P \cdot S_{\text{circ}}
$$

其中 \(P\) 是价格（示意值 0.02 美元，由资金池决定），\(S_{\max} = 100{,}000{,}000\)，\(S_{\text{circ}}\) 是真正能交易的 HBR。TGE 时 \(S_{\text{circ}} = 20{,}000{,}000\)（空投 1,000 万、流动性 500 万、金库的第一笔 500 万），所以 FDV 是 200 万美元，流通市值 40 万美元；第 12 个月锁定期结束后，流通量是 41,000,000 HBR，同样按示意价格就是 82 万美元的流通市值。HBR 怎样到人们手里，也是一个法律上的选择：空投给玩家、由资金池定价，绝不做许诺涨幅的公开发售（[[securities-law]]）。

**第 6 步：空投。** `HarborAirdrop` 用一个 32 字节的根承诺 5,000 行名单：第 0–999 号玩家各得 2,500 HBR，第 1,000–4,999 号各得 1,875 HBR，合计 \(1{,}000 \times 2{,}500 + 4{,}000 \times 1{,}875 = 10{,}000{,}000\) HBR。每片叶子是 \(\text{keccak256}(\allowbreak \text{keccak256}(\allowbreak \text{abi.encode}(\text{account}, \allowbreak \text{amount})))\)，根是 `0x242d…a5f8`，一份证明最多

$$
\ell = \lceil \log_2 5{,}000 \rceil = 13 \text{ 个哈希}
$$

其中 \(\ell\) 是证明长度：萨姆的证明是 13 个哈希（416 字节），整段 `claim(address,uint256,bytes32[])` 的 calldata 是 548 字节（[[airdrops]]、[[merkle-trees]]）。领取记录按账户存在 `mapping(address => bool)` 里，因为叶子里没有序号；截止之后，`sweep()` 把剩下的发给金库。空投是发布标准最好的例子：把名单公布出来，任何人都能重建那个根，再和链上的 `merkleRoot()` 比一比。

### ④ 市场与治理：资金池与 DAO（第 7–8 步）

**第 7 步：资金池。** TGE 时，5% 的流动性份额和 100,000 USDC 一起放进一个手续费 0.30% 的恒定乘积池。它的价格是储备之比：\(P = y/x = 100{,}000 / 5{,}000{,}000 = \$0.02\)，其中 \(x\) 是 HBR 储备，\(y\) 是 USDC 储备；一笔兑换付出

$$
\Delta_{\text{出}} = \frac{R_{\text{出}}\,\Delta_{\text{入}}\,(1 - f)}{R_{\text{入}} + \Delta_{\text{入}}\,(1 - f)}
$$

其中 \(R_{\text{入}}\) 和 \(R_{\text{出}}\) 是付进去的那种代币和换出来的那种代币的储备，\(\Delta_{\text{入}}\) 是付进去的数量，\(f = 0.003\) 是手续费，\(\Delta_{\text{出}}\) 是收到的数量。萨姆的 1,000 USDC（\(R_{\text{入}} = 100{,}000\) USDC，\(R_{\text{出}} = 5{,}000{,}000\) HBR）买到 \(5{,}000{,}000 \times 997 / (100{,}000 + 997) = 49{,}357.90\) HBR，均价 0.02026 美元（[[amm]]）。商店默认 0.5% 的滑点，把萨姆的最低到手量定在 49,111.11 HBR，也把夹子攻击能从一笔 10,000 USDC 买单里拿走的上限封在 50 美元（[[mev]]）。LP 代币进一个锁仓合约，第 48 个月才释放给 DAO。

> [!WARN] 设计评审发现的那个闭环
> 雷米最初的计划是把 LP 代币直接交给金库。可是从池子里买下 4,000,000 HBR 的法定人数要花 401,203.61 美元，这些 USDC 会流**进**这个池子。如果一份通过的提案能把 LP 代币交出去，攻击者就能把自己的钱连同池子原有的 100,000 USDC 一起提走：攻击自己给自己付账。锁仓打断了这个闭环；第 48 个月之前，任何投票都动不了 LP 代币（[[design-method]]）。

**第 8 步：DAO。** `HarborGovernor` 的提案门槛是 100,000 HBR，法定人数是总量的 4%，投票延迟 1 天、投票期 7 天，按 Base 每 2 秒一个区块计算（43,200 和 302,400 个区块），因为 HBR 的 `ERC20Votes` 按区块计时。一份提案只有满足下面两条才通过：

$$
\text{赞成} + \text{弃权} \ge 0.04 \times S = 4{,}000{,}000 \text{ HBR} \quad\text{且}\quad \text{赞成} > \text{反对}
$$

其中赞成、反对、弃权是三类票的合计，每一票按投票者在快照点（提交后一个投票延迟）持有的 HBR 计权。第一份提案 HIP-1（给 Harbor 杯奖池 50,000 HBR，给预测市场补贴 700 USDC）的 proposalId 是 `0x5ca3…f2b9`；赞成 520 万、反对 110 万、弃权 30 万时它通过，\(5.5\text{M} \ge 4\text{M}\)，最早在提交后 \(1 + 7 + 2 = 10\) 天执行（[[daos]]）。Harbor 信任登记表里按市场价计算最薄的余量就在这里（管理员 Safe 是 1.2，但那是按假设的私钥价格算的——见 [[design-method]]）：\(\$401{,}203.61 / \$227{,}000 \approx 1.77\)，这正是时间锁和只能取消的守护者存在的原因。

### ⑤ 金库、选链、智能体与隐私（第 9 步）

**金库**里有 DAO 的 HBR、一笔示意的 100,000 USDC（计划放进代币化国库券基金，示意净收益 3.6%，一年约 3,600 美元，[[rwa]]），还有存进借贷市场、借出 15,000 USDC 的 10 ETH：

$$
\mathrm{HF} = \frac{C \cdot \mathrm{LT}}{D} = \frac{27{,}000 \times 0.825}{15{,}000} = 1.485
$$

其中 \(C\) 是抵押品价值（10 ETH，按示意的 2,700 美元），\(\mathrm{LT}\) 是清算阈值，\(D\) 是债务。ETH 跌到 \(15{,}000 / (10 \times 0.825) = \$1{,}818.18\)，也就是比现在低 32.7% 时，头寸会被清算（[[lending]]）。要是借 20,000，HF 会掉到 1.114，缓冲只剩 10.2%。论坛上的质押方案最多只做到流动性质押（一年约 2.2%）：不做再质押，也不循环借贷（[[restaking]]）。

**选链。** [[choosing-a-chain]] 里的 ADR-001 让 Base 继续做家：它得 4.29 分，领先 Arbitrum（4.14）、以太坊（3.96）、Solana（3.61）和 HyperEVM（2.89），应用链在门槛那一关就被排除了。每个玩家每月的代付 Gas 约 0.0486 美元，5,000 名玩家每月 243 美元。会让这个决定重新打开的触发条件都写下来了：Base 跌到第 1 阶段以下、出现伤到玩家的审查、中位手续费连续 30 天高于 0.01 美元、停摆超过 24 小时。

**智能体。** 港务长通过 x402 向 Chartroom 每张海图付 1 美分（[[agent-payments]]）：繁忙的一晚大约 800 次调用，8 美元。它的会话密钥每笔最多 0.05 美元、每天最多 20 美元、只能付给 Chartroom 的地址、7 天后过期；这个账户每周注资 150 USDC。就算智能体被劫持，最坏情况是 \(\min(20 \times 7,\ 150) = \$140\)，而不是整个金库。

**隐私。** 上线时带着两项隐私功能：萨姆的隐身元地址让雷米付款给萨姆时不会和萨姆的公开钱包关联起来（[[ethereum-privacy]]）；Harbor 杯的门槛用零知识证明检查“拥有一艘船并且年满 18 岁”，配上每个赛季一个的废止符，不保存任何证件（[[zk-apps]]）。

### ⑥ 安全、合规与上线日（第 10 步）

**管理员设置**就是 [[opsec]] 里那一套：一个 3/5 Safe，五个签名者在不同地方、各用一台硬件钱包；每次升级和资金挪动都经过 48 小时时间锁；一个 2/3 的暂停角色，除了暂停什么都做不了；签名者在设备上逐位核对 Safe 交易哈希。门槛背后的算术：如果每把钥匙被攻破的概率是 \(c\)，且彼此独立，窃贼需要 \(n\) 把里的至少 \(m\) 把：

$$
P_{\text{被盗}} = \sum_{i=m}^{n} \binom{n}{i}\, c^{i} (1 - c)^{n-i}
$$

其中 \(m\) 是门槛，\(n\) 是签名者人数。取 \(c = 5\%\)（假设），3/5 Safe 被攻破的概率约 0.12%，2/5 约 2.26%——Drift 用 2/5 多签、不设时间锁，2026 年 4 月损失 2.8526 亿美元（[[hack-casebook]]）。这个公式假设彼此独立；一台共用的电脑或一个共用的界面就能打破它。

**用户签什么。** 商店请萨姆签的 EIP-2612 permit，金额恰好是商品价格——一张赛季通行证 1,250 HBR（按 0.02 美元约 25 美元）——1 小时后过期，绝不要无限额的。一个 permit 的暴露是 \(\min(\text{授权额度}, \text{余额}) \times P\)：精确的 permit 最多赔 25 美元，而无限额、永不过期的 permit 会让萨姆的全部 HBR（至少是空投得来的 2,500 枚，按 0.02 美元即 50 美元），以及萨姆以后收到的一切，都处在风险之中（[[token-features]]、[[staying-safe]]）。

**合规。** 上线页只写 HBR 能做什么，不写它会值多少；一份白皮书式的披露列出总量、分配、归属、风险以及谁控制什么；早期投资人那一轮是豁免的私募，带锁定期；雷米表格上六个地方的律师逐一审过空投（[[securities-law]]、[[regulation]]）。在审查结论出来之前，Harbor 杯的预测只用不可转让的积分。这些都不是法律意见。

**上线日**就是一张清单，而清单只有在“任何一项关键未完成就全部停下”时才有用。给 Harbor 的清单打个分：

::demo[capstone-checklist]

广播之后，任何人还能再跑一件产物：一个在链上复核发布承诺的小合约。它用 solc 0.8.37 和 OpenZeppelin 5.6.1 编译通过：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IAccessControl as AC} from
    "@openzeppelin/contracts/access/IAccessControl.sol";
import {TimelockController as TL} from
    "@openzeppelin/contracts/governance/TimelockController.sol";
import {IGovernor} from
    "@openzeppelin/contracts/governance/IGovernor.sol";

/// @title HarborLaunchCheck: anyone can re-check the launch on chain
contract HarborLaunchCheck {
    IERC20 public immutable hbr;
    address public immutable deployer;
    address public immutable safe;
    TL public immutable treasury;
    IGovernor public immutable gov;

    constructor(IERC20 h, address d, address s, TL t, IGovernor g) {
        (hbr, deployer, safe, treasury, gov) = (h, d, s, t, g);
    }

    /// @notice One flag per launch promise; all must be true.
    function check() external view returns (bool[6] memory ok) {
        bytes32 admin = 0x00; // DEFAULT_ADMIN_ROLE
        ok[0] = hbr.totalSupply() == 100_000_000e18         // cap
            && !AC(address(hbr)).hasRole(admin, safe)       // renounced
            && !AC(address(hbr)).hasRole(admin, deployer);
        ok[1] = hbr.balanceOf(deployer) == 0;
        ok[2] = treasury.getMinDelay() == 2 days;
        ok[3] = treasury.hasRole(treasury.PROPOSER_ROLE(), address(gov))
            && !treasury.hasRole(admin, deployer);
        ok[4] = gov.votingDelay() == 43_200      // 1 day of Base blocks
            && gov.votingPeriod() == 302_400;     // 7 days
        ok[5] = gov.quorum(block.number - 1) == 4_000_000e18;
    }
}
```

六个标志，六条承诺：总量等于上限，而且 Safe 和部署者都不持有 HBR 的管理员角色，所以再没人能授予铸造角色；部署者没留 HBR；金库要等两天；只有 Governor 能向金库提案，部署者也不是它的管理员；Governor 按 Base 区块计出一天和七天；法定人数正是告诉投票者的 4,000,000 HBR。（第一个和最后一个标志是上线当天的检查：持有人一销毁 HBR，总量就低于上限，4% 的法定人数也跟着变小。第一个标志里管理员那一半，保证总量再也涨不回去。）它不持有资金，没有所有者；`cast call $CHECK "check()(bool[6])"` 在任何节点上都能得到答案。

**上线之后**，[[threat-model]] 里的监控每个区块都在看：供应量不变式（第二阶段通往 Solana 的跨链桥上线后，还要看 Solana 上的 HBR 加上在途的 HBR 从不超过 Base 锁仓合约里锁着的量，因为 HBR 在 Base 上永不增发，[[bridges]]）；`CallScheduled` 和 `Upgraded` 事件；新提案和委托票数的突然跳涨；资金池价格与其他交易场所的偏离，以及金库的健康因子；网站实际提供的代码包哈希；Base 的状态。任何一个报警响起，五步预案就启动：发现并宣布、遏制（暂停、取消、把网站回滚到最近一次签名发布）、沟通、经由时间锁清除并恢复、公开事后复盘。

> [!FACT] Harbor 上线所依托的平台（截至 2026 年 9 月）
> Base 是 L2BEAT 评定的第 1 阶段 Rollup：它的安全委员会可以即时升级，强制包含最长要 12 小时，提款回 L1 要 5 天，两套证明系统一致时约 1 天。2026 年 6 月 25 日排序器停了 116 分钟，第二天又停了 20 分钟。Base 上一笔交易的中位成本约 0.001 美元。这些是 Harbor 信任登记表里“接受”的那几行（[[l2-landscape]]）；复用之前请重新核对。

### ⑦ 复习卡，以及你自己的发布

整次发布主要靠五个公式撑着。拖动它们的输入，看引擎怎么回答：

::demo[capstone-recap]

> [!FORMULA] Harbor 的复习卡
> 总量与价值：\(S = 10^{26}\) 个基本单位，\(\mathrm{FDV} = 0.02 \times 10^{8} = \$2{,}000{,}000\)，\(\mathrm{MC}_0 = 0.02 \times 2 \times 10^{7} = \$400{,}000\)。资金池：\(xy = k = 5 \times 10^{11}\)，\(P = \$0.02\)，1,000 USDC \(\to\) 49,357.90 HBR。金库：\(\mathrm{HF} = 1.485\)，清算价 1,818.18 美元。DAO：法定人数 4,000,000 HBR，\(T_{\min} = 10\) 天，“买下法定人数”的余量 \(\approx 1.77\)。手续费：雷米那笔转账 \(21{,}000 \times 0.006 = 126\) gwei；部署 HBR \(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei。证明：\(\lceil \log_2 5{,}000 \rceil = 13\) 个哈希。

**把它复刻成你自己的项目。** 真正掌握这一课最快的办法，是用你自己的名字在测试网上发布一个小东西：

1. 用数字写下需求，填好设计画布：参与者、资产、五种权力、信任登记表（[[design-method]]）。
2. 给代币改名，部署到 Base Sepolia，广播之前先预测它的地址。
3. 生成一份 100 个地址的空投名单，算出根，用证明领取一次。
4. 注入一个测试资金池，然后分别在 5% 和 0.5% 的滑点下试着夹自己的兑换。
5. 用你自己的参数部署 Governor 和时间锁，提一笔转账，一路跑到执行。
6. 画一棵攻击树，并把 `HarborLaunchCheck` 指向你自己的合约，直到六个标志全是 `true`。

> [!REMI] 上线这一周
> 上线前七天，雷米在 UTC 时间 09:00 运行脚本。空跑预测出 `0x81e2…DB18` 和 `0x8a10…1E6C`；正式广播恰好落在那里。接下来几天，归属钱包注资，空投合约凭根 `0x242d…a5f8` 持有 10,000,000 HBR，时间锁只听 Governor 的。上线前一天，雷米的钥匙放弃了最后一个角色，Safe 的签名者也放弃了 HBR 的管理员角色，总量再也不会增加。上线当天 15:00，资金池以 0.02 美元开盘，十分钟后领取页面上线。萨姆又是第一个：13 个哈希、一笔交易、2,500 HBR。16:00 雷米调用 `check()`：六个 `true`。然后雷米打开监控，几个月来第一次合上了笔记本。

## @analogy
发布 Harbor 就像让一艘船下水。船体在船坞里造好、测过（测试网），由没参与建造的验船师检查过（审计），装上了船员能核对读数的仪表（验证过的源码和监控）。下水那天顺序很要紧：船先滑下滑道，然后才装货；引航员在船驶出防波堤之前登船；船东把钥匙交给船长和船员，而不是亲自掌舵。船的文件——登记、吨位、船旗——都是公开的，任何港口都能拿来和眼前这艘船对照。这就是发布标准：每件产物都能被一个陌生人复算。

船员就是 DAO，航海日志就是链，出港前港务长规定的等待就是时间锁，保险公司的验船清单就是上线前检查清单。

这个类比在哪里不成立：船可以开回船坞重新改装，而 Harbor 的发布大多在广播那一刻就成了定局——总量、根、地址、放弃掉的角色。另一方面，没有哪座船厂能造一片一模一样的海来排练；测试网和分叉出来的主网却能让雷米把整段航程——从第一笔交易到第一次投票——完整预演一遍，然后才让第一块真钱出海。

## @misconceptions
- **“发布就是一天的事。”** —— 它是分散在好几周里的一串不可逆交易，顺序本身就是设计：部署、接线、移交钥匙、注入资金池，最后才开放领取。
- **“代码一样，HBR 在每条链上的地址就一样。”** —— `CREATE` 地址取决于部署者的 nonce。雷米在 Base 上的 nonce 0 是那笔答谢，所以 HBR 在那里是 `0x81e2…DB18`，在 Base Sepolia 上是 `0x4D68…Fc53`；想要处处同一个地址，需要 CREATE2 工厂或一个全新的部署账户。
- **“合约审计过，发布就安全了。”** —— 近年最大的损失来自钥匙、配置和签名界面。移交、Safe 的门槛、时间锁和监控，和审计一样重要。
- **“DAO 一建立，就再没有人握着权力了。”** —— 权力是转移了，不是消失了：大户和受托人在投票，管理员 Safe 仍能在 48 小时延迟后升级商店，守护者可以取消。设计做的，是让每一种权力都公开、都变慢。
- **“池子里的价格就是 HBR 值多少钱。”** —— 0.02 美元是雷米给 5,000,000 HBR 和 100,000 USDC 选定的比例；每笔交易都会让它变动，一笔 10,000 USDC 的买单均价就到了约 0.0221 美元，比它高 10%。它是起点，不是估值，更不是预测。

## @takeaways
- 当每件产物都能被陌生人复算时，发布才算准备好：地址来自 nonce，根来自名单，价格来自储备，角色来自链上。
- 不可逆的步骤有设计好的顺序：部署（HBR `0x81e2…DB18` 在 nonce 1、管理员是 Safe，Boats `0x8a10…1E6C` 在 nonce 2）、接线、移交（Safe 放弃 HBR 的管理员，部署者放弃时间锁的）、以 0.02 美元注入资金池，最后才开放领取。
- 所有权最终落在两个又慢又公开的地方：DAO（法定人数 4,000,000 HBR，最少 10 天）和 48 小时时间锁后面的 3/5 Safe；部署者什么都不留，也再没人能增发 HBR。
- 激励用数字检查：12 个月锁定期、LP 代币锁到第 48 个月、0.5% 默认滑点、1.485 的健康因子、1.77 的“买下法定人数”余量。
- 上线之后的工作是监控和演练过的响应；学会这一切最快的办法，是在测试网上复刻 Harbor，发布你自己的项目。

## @quiz
1. 为什么 Base 主网的游戏配置用 `0x81e2…DB18`，而不是 HBR 在测试网上的地址 `0x4D68…Fc53`？
   - [ ] 因为 Base 主网会把链 ID 加进每个合约地址
   - [ ] 因为主网部署用了 CREATE2 工厂
   - [x] 因为雷米在 Base 主网上的 nonce 0 是那笔 0.005 ETH 的答谢，部署用的是 nonce 1
   - [ ] 因为在 Sourcify 上验证会改变地址
   > `CREATE` 地址是 keccak256(rlp([sender, nonce]))[12:32]：没有链 ID，也没有代码。在测试网上部署是雷米的第一笔交易；在主网上是第二笔。主网上的 `0x4D68…Fc53` 永远不会有代码。
2. 为什么 Harbor 要先注入 HBR/USDC 资金池，再开放空投领取？
   - [x] 因为谁创建资金池谁就定下第一个价格，否则一个早早领到币的人可能定出一个离谱的价格
   - [ ] 因为空投合约要读资金池的价格来决定付多少
   - [ ] 因为有了资金池之后领取更省 Gas
   - [ ] 因为 Governor 需要 LP 代币来计票
   > 第一个流动性提供者定下储备的比例。先放进 5,000,000 HBR 和 100,000 USDC，市场就从设计好的 \(\$0.02\) 起步，而不是从第一个领币的玩家选的比例起步。
3. 雷米的初稿把资金池的 LP 代币直接交给 DAO 金库。设计评审反对的是什么？
   - [ ] DAO 在法律上不能持有 LP 代币
   - [ ] 金库赚的手续费会变少
   - [ ] 锁住 LP 代币会抬高 HBR 的价格
   - [x] 买下法定人数的攻击者会把 USDC 付进这个池子，而一次胜出的投票能把 LP 代币交出去，于是攻击自己给自己付账
   > 买 4,000,000 HBR 要花 401,203.61 美元，这笔钱会流进池子。如果治理能把流动性提走，攻击者就能拿回这笔钱，外加池子原有的 100,000 USDC。把 LP 代币锁到第 48 个月，就打断了这个闭环。
4. 金库存入 10 ETH（示意价 2,700 美元），清算阈值 82.5%，借出 15,000 USDC。ETH 跌到多少会被清算？
   - [ ] 2,250.00 美元
   - [x] 1,818.18 美元
   - [ ] 1,500.00 美元
   - [ ] 2,424.24 美元
   > HF 降到 1 时清算：\(10 \times P \times 0.825 = 15{,}000\)，所以 \(P = \$1{,}818.18\)，比 2,700 美元低 32.7%。2,424.24 美元是金库借 20,000 时的清算价。
5. 萨姆想在不信任 Harbor 网站的前提下确认空投名单是公平的。萨姆该怎么做？
   - [ ] 请工作室出一份签名声明
   - [ ] 等到 Harbor 杯再去比余额
   - [x] 下载公布的名单，重建默克尔根，再和合约的 `merkleRoot()` 比较
   - [ ] 确认空投合约经过了审计
   > 合约只存一个 32 字节的根。用公布的 5,000 行重建出的根如果等于链上的 `0x242d…a5f8`，名单就正是合约要付的那一份，而且以后谁也改不了：根是不可变的。
6. 商店想让萨姆用一个 permit 授权扣款。哪一种请求是安全的？
   - [ ] 无限额、永不过期，这样萨姆以后就不用再签了
   - [x] 恰好是商品价格、1 小时后过期、付给商店公布的地址
   - [ ] 无限额，但只在 Base 上有效
   - [ ] 金额随意，只要网站显示了小锁图标
   > 一个 permit 的暴露是 \(\min(\text{授权额度}, \text{余额}) \times P\)。精确金额加短截止时间，把被盗或被钓鱼的签名限制在这一次购买上；无限额、永不过期的签名会让萨姆的全部持仓都暴露在外。

## @further
- [OpenZeppelin Contracts 5.x 文档](https://docs.openzeppelin.com/contracts/5.x/) —— ERC20、ERC20Votes、VestingWallet、Governor 和 TimelockController，Harbor 就是用这些零件搭起来的。
- [Safe 文档](https://docs.safe.global/) —— 管理员 Safe 的门槛、所有者和交易哈希。
- [L2BEAT：Base](https://l2beat.com/scaling/projects/base) —— Harbor 上线所在那条链的实时信任档案。
- [EIP-2612：Permit](https://eips.ethereum.org/EIPS/eip-2612) —— 商店请求的签名授权。
- [Uniswap v2 核心白皮书](https://uniswap.org/whitepaper.pdf) —— 决定上线价格的恒定乘积池。
- [Sourcify](https://sourcify.dev/) —— 源码验证：让陌生人读懂部署了什么的那一步。

## @next
你已经把 Harbor 从头到尾发布了一遍。你用过的每个公式、数字和标准都值得放在手边——所以下一页正是这样一张表：[[cheat-sheet]]，每一行都链回讲解它的那一课。
