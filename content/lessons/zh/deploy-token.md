---
id: deploy-token
prereqs: token-features, dev-toolchain, deploy-upgrade
demo: deploy-token
---

# 部署与验证：从测试网到主网

## @hook
HBR 在测试网上的地址，在交易签名之前就已经知道：`0x4D68…Fc53`。在 Base 主网上，同一个部署者的同一份代码却落在 `0x81e2…DB18`。这一课把 HBR v2 发布上链——脚本、演练、广播、验证、交出管理员密钥——最后是一张清单，它挡在测试网代币和真金白银之间。

## @bridge
[[token-features]] 完成了 HarborToken v2；[[dev-toolchain]] 配好了 Foundry、密钥库和 Base Sepolia；[[deploy-upgrade]] 讲了 CREATE 和 CREATE2，并提醒过雷米在 Base 上的 nonce 0 已经用掉了。现在一切要动真格。这一课落在第 ③ 个观念：所有权——部署者密钥和管理员角色是 Harbor（港湾）将要持有的最强大的钥匙，这一课大部分内容就是把它们转移到安全的地方；同时落在第 ① 个观念：状态——一次部署就是一次状态转换，创造出一个装着代码的账户。接下来，[[dapp-frontend]] 会把一个网页连到部署好的代币上。

## @intuition
部署合约没有听起来那么神秘。它就是一笔普通的签名交易，只有两处不同：`to` 字段为空，`data` 字段装着**初始化代码**——编译后的 constructor，后面跟着它将留下的运行时代码，最末尾再追加 constructor 的参数。网络运行一次 constructor，把运行时代码存到一个新地址，并在回执里记下这个地址。从此任何人都能调用它。

之所以要把它当成一个*流程*而不是一条命令，是因为错误是永久的。一个写错的构造参数、一个忘了处理的角色、一把泄露的密钥，事后都没法打补丁——HBR v2 故意设计成不可升级。所以雷米一道关卡一道关卡地过，每道关卡都有一个问题，必须回答“是”才能进入下一步：

<figure>
<svg viewBox="0 0 680 240" role="img" aria-label="部署流程：构建与测试、本地演练、Base Sepolia、验证、交出管理员、Base 主网">
<defs><marker id="deploy-token-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="180" height="56" rx="10" class="fx-box"/><text x="110" y="54" text-anchor="middle" class="fx-t-b">① 构建与测试</text><text x="110" y="72" text-anchor="middle" class="fx-t-sm">forge build · forge test</text>
<rect x="250" y="30" width="180" height="56" rx="10" class="fx-box"/><text x="340" y="54" text-anchor="middle" class="fx-t-b">② 本地演练</text><text x="340" y="72" text-anchor="middle" class="fx-t-sm">anvil · 同一个脚本</text>
<rect x="480" y="30" width="180" height="56" rx="10" class="fx-hl"/><text x="570" y="54" text-anchor="middle" class="fx-t-b">③ Base Sepolia</text><text x="570" y="72" text-anchor="middle" class="fx-t-sm">演练 → 广播</text>
<rect x="480" y="150" width="180" height="56" rx="10" class="fx-box"/><text x="570" y="174" text-anchor="middle" class="fx-t-b">④ 验证</text><text x="570" y="192" text-anchor="middle" class="fx-t-sm">源码 ↔ 字节码</text>
<rect x="250" y="150" width="180" height="56" rx="10" class="fx-box"/><text x="340" y="174" text-anchor="middle" class="fx-t-b">⑤ 交出管理员</text><text x="340" y="192" text-anchor="middle" class="fx-t-sm">授予多签 · 放弃自己</text>
<rect x="20" y="150" width="180" height="56" rx="10" class="fx-btc"/><text x="110" y="174" text-anchor="middle" class="fx-t-b">⑥ Base 主网</text><text x="110" y="192" text-anchor="middle" class="fx-t-sm">部署时 admin = 多签</text>
<line x1="200" y1="58" x2="248" y2="58" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="224" y="104" text-anchor="middle" class="fx-t-sm">全绿？</text>
<line x1="430" y1="58" x2="478" y2="58" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="454" y="104" text-anchor="middle" class="fx-t-sm">地址一致？</text>
<line x1="570" y1="86" x2="570" y2="148" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="580" y="122" class="fx-t-sm">回执正常？</text>
<line x1="480" y1="178" x2="432" y2="178" class="fx-line" marker-end="url(#deploy-token-ah)"/><text x="456" y="226" text-anchor="middle" class="fx-t-sm">完全匹配？</text>
<line x1="250" y1="178" x2="202" y2="178" class="fx-line-btc" marker-end="url(#deploy-token-ah)"/><text x="226" y="226" text-anchor="middle" class="fx-t-sm">雷米已无角色？</text>
</svg>
<figcaption>图 1 · 六个步骤，五道关卡。第 ⑤ 步之前的一切都发生在测试网上，用的是免费的测试 ETH；第 ⑥ 步的主网运行，是在过完清单之后，用同一个脚本换一个 RPC 再跑一遍，只改一处：多签就是 constructor 的 admin 参数，所以第 ⑤ 步演练过的交接在主网上根本用不着。关卡上的问题，只要有一个答“否”，就应该叫停发布。</figcaption>
</figure>

这一课的大部分内容，靠三个想法撑起来。

**地址在部署之前就已确定。** 由某个账户的交易创建的合约，住在 \(\text{keccak256}(\text{rlp}([\text{sender}, \text{nonce}]))\) 的后 20 字节，其中 nonce 是发送者在*那条链*上此前发过的交易数（[[deploy-upgrade]]）。雷米的账户在 Base Sepolia 上从没发过任何交易，所以 HBR 落在 `createAddress(Remi, 0)` = `0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53`。在 Base 主网上，雷米的 nonce 0 在第 1 阶段给了那笔 0.005 ETH 的感谢转账，所以主网 HBR——雷米在 Base 上的第二笔交易——落在 `createAddress(Remi, 1)` = `0x81e2C92a587A37f44643a76CbBC472c7fE97DB18`。

**验证是一份公开证明，不是一枚徽章。** 区块浏览器只存字节码。“已验证”的意思是：有人上传了源码和编译设置，浏览器（或 Sourcify）重新编译，得到的字节和地址上的一模一样。此后任何人都能读懂 HBR 做了什么——包括确认其中没有藏着的 `mint`。

**部署者会带着权力离开。** HBR v2 的 constructor 把 `DEFAULT_ADMIN_ROLE` 给了作为 `admin` 传入的地址，在测试网上就是雷米日常用的那把钥匙。在这个角色转到多签之前，一台被钓鱼的笔记本电脑就能给自己授予 `MINTER_ROLE`。所以测试网上的最后一步是交接——授予多签、核对、放弃——趁什么都不值钱时先演练一遍。到了主网，雷米干脆跳过交接：把多签作为 `admin` 传给 constructor，这个角色从来不在笔记本电脑上，连一个区块都没有。

> [!REMI] Base Sepolia 上的部署日
> 雷米把私钥导入一个名为 `remi` 的加密 Foundry 密钥库，从一个 Base Sepolia 水龙头领了一点测试 ETH，然后把部署脚本跑两遍：一遍不带 `--broadcast`（演练：打印出预测地址 `0x4D68…Fc53` 和约 210 万 Gas），一遍带上它。回执里的 `contractAddress` 与预测一致。按 Base 约 0.006 gwei 的价格，这次部署约花 \(0.0000128\) ETH——按示意性的 2,700 美元计约 3.5 美分；而在测试网上，它不花任何真钱。

> [!THINK] 萨姆在区块浏览器上找到 HBR，看到“合约源码未验证”。萨姆应该敬而远之吗？
> 先猜，再点开答案。
> ---
> 未验证并不证明有恶意——也许只是还没提交验证。但它意味着没人能读懂这个代币在做什么；藏起来的增发或貔貅盘规则（[[token-features]]）都看不见。对于一个要你购买、授权或签 permit 的代币，在团队公开源码、并且匹配成功之前，都应该把“未验证”当作危险信号。

这一课拆成六块：

- ① 项目、脚本与广播
- ② 地址：一个部署者，两条链，三条路线
- ③ 构造参数，以及部署要花多少
- ④ 验证：证明地址上放的是哪一份源码
- ⑤ 广播之后：读取、登记、交出钥匙
- ⑥ 从测试网到主网：清单与现状（2026）

## @mechanics

### ① 项目、脚本与广播

Foundry 从 `foundry.toml` 读取设置。其中两行比看上去更重要：从 Foundry 1.0 起，优化器**默认关闭**，而之后的验证要求设置和这里完全一致，所以雷米把它们写死。RPC 地址和浏览器的 API 密钥来自环境变量，绝不写进文件：

```toml
[profile.default]
src = "src"
libs = ["lib"]
optimizer = true
optimizer_runs = 200
remappings = [
  "@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/",
]

[rpc_endpoints]
base_sepolia = "${BASE_SEPOLIA_RPC_URL}"
base = "${BASE_RPC_URL}"
```

部署本身是 `script/DeployHarbor.s.sol` 里的一个 Solidity 脚本。它先预测地址，再部署，如果两者不一致就拒绝报告成功：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script, console} from "forge-std/Script.sol";
import {HarborToken} from "../src/HarborToken.sol";

/// Deploys HBR v2: Remi holds the supply; ADMIN is Remi on
/// testnet (handover rehearsal) and the Safe on mainnet.
contract DeployHarbor is Script {
    function run() external returns (HarborToken hbr) {
        address remi = vm.envAddress("REMI");
        address admin = vm.envAddress("ADMIN");
        address predicted =
            vm.computeCreateAddress(remi, vm.getNonce(remi));
        vm.startBroadcast(remi);
        hbr = new HarborToken(admin, remi);
        vm.stopBroadcast();
        require(address(hbr) == predicted, "unexpected address");
        console.log("HBR deployed at", address(hbr));
    }
}
```

然后在项目目录里：

```bash
cast wallet import remi --interactive
export REMI=0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8
export ADMIN=$REMI
cast nonce $REMI --rpc-url base_sepolia
forge script script/DeployHarbor.s.sol --rpc-url base_sepolia \
  --account remi --sender $REMI
forge script script/DeployHarbor.s.sol --rpc-url base_sepolia \
  --account remi --sender $REMI --broadcast
```

`cast wallet import` 用一个密码把私钥加密保存；私钥永远不会出现在文件、命令历史或环境变量里（雷米的地址是公开的，导出它没问题——锁起来的是私钥）。第一次 `forge script` 是**演练**：Foundry 分叉链的当前状态，在本地跑一遍脚本，打印日志和估算的 Gas，什么都不发送。第二次加上 `--broadcast`：Foundry 用密钥库签名交易、发出去（默认把 Gas 上限设为模拟值的 130%）、等待回执，并把一切存进 `broadcast/DeployHarbor.s.sol/84532/run-latest.json`。这个文件就是这次部署的档案：交易哈希、合约地址、实际消耗 Gas——把它提交进代码库。

### ② 地址：一个部署者，两条链，三条路线

$$
\text{addr} = \text{keccak256}\big(\text{rlp}([\text{sender}, \text{nonce}])\big)[12{:}32]
$$

其中 sender 是部署账户，nonce 是它此前在*这条*链上发过的交易数，rlp 是 [[transactions]] 里的字节编码，\([12{:}32]\) 表示“保留最后 20 字节”。公式里既没有链 ID，也没有代码，所以结果只取决于部署者的历史：

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="雷米在 Base Sepolia 和 Base 主网上的交易历史，以及让两条链地址一致的 CREATE2 路线">
<text x="20" y="26" class="fx-t-b">Base Sepolia（84532）</text>
<rect x="20" y="36" width="190" height="44" rx="8" class="fx-hl"/><text x="115" y="55" text-anchor="middle" class="fx-t-b">nonce 0：部署 HBR</text><text x="115" y="71" text-anchor="middle" class="fx-t-sm">→ 0x4D68…Fc53</text>
<rect x="222" y="36" width="190" height="44" rx="8" class="fx-box2"/><text x="317" y="55" text-anchor="middle" class="fx-t">nonce 1：授予多签</text><text x="317" y="71" text-anchor="middle" class="fx-t-sm">管理员 → 多签</text>
<rect x="424" y="36" width="190" height="44" rx="8" class="fx-box2"/><text x="519" y="55" text-anchor="middle" class="fx-t">nonce 2：renounceRole</text><text x="519" y="71" text-anchor="middle" class="fx-t-sm">雷米放弃管理员</text>
<text x="20" y="112" class="fx-t-b">Base 主网（8453）</text>
<rect x="20" y="122" width="190" height="44" rx="8" class="fx-box2"/><text x="115" y="141" text-anchor="middle" class="fx-t">nonce 0：0.005 ETH 给萨姆</text><text x="115" y="157" text-anchor="middle" class="fx-t-sm">交易 0x9116…e632 · 无合约</text>
<rect x="222" y="122" width="190" height="44" rx="8" class="fx-btc"/><text x="317" y="141" text-anchor="middle" class="fx-t-b">nonce 1：部署 HBR</text><text x="317" y="157" text-anchor="middle" class="fx-t-sm">→ 0x81e2…DB18</text>
<rect x="424" y="122" width="190" height="44" rx="8" class="fx-box2"/><text x="519" y="141" text-anchor="middle" class="fx-t">constructor 里 admin = 多签</text><text x="519" y="157" text-anchor="middle" class="fx-t-sm">无交接交易 · nonce 2 留空</text>
<rect x="20" y="190" width="594" height="46" rx="8" class="fx-area-ok"/><text x="317" y="209" text-anchor="middle" class="fx-t">CREATE2 路线：工厂 0x4e59…956C，盐 "harbor-v1"，两条链参数都是（多签, 雷米）</text><text x="317" y="226" text-anchor="middle" class="fx-t-ok">→ 两条链上都是 0x7dEc…D725（任何有这个工厂的链都一样）</text>
</svg>
<figcaption>图 2 · 一个部署者，两段历史。在测试网上，雷米的第一笔交易就是部署；在主网上，感谢转账排在前面，于是同一个脚本产生了不同的地址。Base 主网上的 createAddress(Remi, 0) 这个地址永远不会有代码。主网上多签就是 constructor 的 admin，不需要交接交易，nonce 2 留给 HarborBoats。CREATE2 工厂无视部署者的历史，在所有链上给出同一个地址——前提是两条链上的构造参数相同。</figcaption>
</figure>

| 路线 | Base Sepolia | Base 主网 | 前提 |
|---|---|---|---|
| 雷米的账户（CREATE） | `0x4D68…Fc53`（nonce 0） | `0x81e2…DB18`（nonce 1） | 无；两地址不同 |
| 全新部署者密钥（CREATE） | `0xE83d…b6A3`（nonce 0） | `0xE83d…b6A3`（nonce 0） | 一把只用于部署的密钥，在每条链上按同样顺序使用 |
| CREATE2 工厂 | `0x7dEc…D725` | `0x7dEc…D725` | 两条链上都有这个工厂，且初始化代码逐字节相同——包括相同的参数，这里是（多签, 雷米） |

这次发布，Harbor 沿用雷米账户的 CREATE 路线：两个地址，都写进文档——`0x4D68…Fc53` 用于测试，`0x81e2…DB18` 承载真实价值。后面每一课凡是讲 Base 主网上的 HBR——流动性池、DAO、空投——用的都是 `0x81e2…DB18`。想在所有链上用同一个地址的团队，必须在*第一次*部署之前选好另外两条路线之一，事后没法再换。用 CREATE2 时要记住，“逐字节相同的初始化代码”包括什么：源码文本、每一项编译设置、元数据哈希和构造参数。改一行注释，地址就变了。依赖某个地址之前，先在终端里核对：

```bash
cast compute-address $REMI --nonce 1
cast code 0x81e2C92a587A37f44643a76CbBC472c7fE97DB18 --rpc-url base
```

下面的主演示让你在链、路线和 nonce 之间切换，看地址怎么变。

> [!WARN] 同一个地址，不同的链，不同的合约
> 地址跨链什么也证明不了。在 Base Sepolia 上，`0x81e2…DB18` 是雷米*第二笔*测试网交易创建的东西（如果那是一笔角色授予，那里就什么都没有）。马洛里也可以在任何链上部署仿冒代币。钱包、流动性池和跨链桥都必须用（链 ID，地址）来识别代币；用户也应该在自己实际使用的那条链上，核对代码和已验证的源码。

### ③ 构造参数，以及部署要花多少

参数 `(admin, holder)` 按 ABI 编码——两个 32 字节的字，各是一个左侧补了 12 个零字节的地址——追加在编译出的初始化代码后面。对测试网的 `(Remi, Remi)` 来说，就是两遍 `000…00f4fc10bf…11200fd8`，共 64 字节；主网的 `(Safe, Remi)` 则把第一个字换成 `000…00a4a290f8…c748740a`。CREATE 地址不受影响（两种都是 `0x81e2…DB18`），初始化代码哈希却变了：用 `(Remi, Remi)`，上面的 CREATE2 路线会得到 `0xF276…7cAC`；用 `(Safe, Remi)`，得到 `0x7dEc…D725`。参数是交易数据的一部分，是验证者必须复现的内容之一，也是 CREATE2 地址所依赖的初始化代码哈希的一部分：

::demo[deploy-token-args]

总 Gas 用的是 [[deploy-upgrade]] 里的公式，这次代入 HBR v2 的实测数字（solc 0.8.37，优化器 200 轮，constructor 在课程 EVM 里运行）：

$$
\begin{aligned}
g &= 21{,}000 + 32{,}000 + \underbrace{185{,}516}_{\text{初始化代码作为数据}} + \underbrace{744}_{\text{EIP-3860}} \\
&\quad + \underbrace{169{,}982}_{\text{constructor}} + \underbrace{200 \times 8{,}632}_{\text{代码存储费}} = 2{,}135{,}642
\end{aligned}
$$

其中 21,000 是任何交易的基础费用，32,000 是创建附加费，185,516 是 11,888 字节初始化代码作为 calldata 的价格（11,497 个非零字节每个 16 Gas，391 个零字节每个 4 Gas），744 是 EIP-3860 对初始化代码每 32 字节收的 2 Gas，169,982 是 constructor 运行时烧掉的（授予角色、铸造 1 亿、投票检查点、名称和符号），1,726,400 是存下 8,632 字节运行时代码的押金。**存代码占了账单的 80.8%**，而代码只用了 24,576 字节上限的 35%。主网的初始化代码以多签为 `admin`，长度和零字节数都相同，实测同样是 2,135,642 Gas。这些 Gas 值多少钱，只取决于价格：

$$
\text{cost} = g \times p
$$

其中 \(g\) 是实际消耗的 Gas，\(p\) 是每单位的有效 Gas 价格。

> [!EXAMPLE] 同一次部署，三种价格
> 在 Base 上按约 0.006 gwei（2026 年 9 月 27 日）：\(2{,}135{,}642 \times 0.006 \approx 12{,}814\) gwei \(\approx 0.0000128\) ETH，按示意性的 2,700 美元约 0.035 美元，另加初始化代码的少量 L1 数据费——按 2026 年 9 月的 blob 价格，不到 1 美分。在平静的以太坊 L1 上按 0.074 gwei（基础费中位数加一点小费）：\(\approx 158{,}000\) gwei \(\approx 0.000158\) ETH \(\approx\) 0.43 美元。在 2021 年高峰期的 50 gwei 下：\(\approx 0.107\) ETH \(\approx\) 288 美元。三种情况的字节码完全相同，不同的只是区块空间的价格。

### ④ 验证：证明地址上放的是哪一份源码

验证之所以可行，是因为编译是确定性的。给编译器同样的源码、同样的版本、同样的设置，它就产出同样的字节。区块浏览器比较的，是地址上的运行时代码（以及创建数据，包括你的构造参数）和它自己编译出来的结果。

Solidity 还留了一枚指纹。HBR v2 运行时代码的最后 53 个字节，是一个用 CBOR 编码的指针：`a2 64 "ipfs" 58 22`，接着是**元数据 JSON** 的 34 字节 IPFS 哈希（元数据里记着每个源文件的哈希、编译器版本和全部设置），然后是 `64 "solc" 43 00 08 25`——编译器版本 0.8.37——以及长度 `00 33`。如果连元数据哈希也对上了，浏览器就得到一个**完全（精确）匹配**：一模一样的源文件，连注释都相同。如果只有可执行部分对上，就是**部分匹配**：代码等价，元数据不同。

主要有两条路：

- **Sourcify** —— 一个开放、免费的验证服务（如今和 Solidity 一样归 Argot Collective 管理），把已验证的源码和元数据存在 IPFS 上，提供给任何区块浏览器或钱包。
- **Etherscan 的 API V2** —— 一把 API 密钥覆盖 60 多条链，用 `chainid` 参数选择。截至 2026 年 9 月，Etherscan 的文档把 Base（以及 BNB Chain、OP Mainnet、Avalanche 和 Gnosis）列为需要付费套餐才能使用 API 的链；测试网是否有免费额度，用之前先查文档。

```bash
forge verify-contract 0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53 \
  src/HarborToken.sol:HarborToken --chain base-sepolia \
  --verifier sourcify \
  --constructor-args $(cast abi-encode \
    "constructor(address,address)" $REMI $REMI)
```

Foundry 会组装出**标准 JSON 输入**——全部 33 个源文件（HBR 自己的，加上它引入的 32 个 OpenZeppelin 文件）、优化器设置、EVM 版本和重映射——连同构造参数一起提交。也可以在部署时直接给 `forge script … --broadcast` 加上 `--verify`（以及 `--verifier sourcify`）。主演示展示了这份 JSON 的节选和那段 CBOR 尾巴。

> [!DEEP] 验证失败，多半是因为这个
> 几乎每次验证失败都是设置不一致：本地开了优化器、提交时却没开（Foundry 1.x 默认关闭，所以 `foundry.toml` 必须写明你用了什么）、`optimizer_runs` 不同、EVM 版本不同、漏了重映射，或者构造参数写错。部署后只改了注释，只会破坏*完全*匹配；改了代码，两种匹配都会失败。

### ⑤ 广播之后：读取、登记、交出钥匙

第一，在终端里读一读部署好的合约。`cast call` 让节点执行一个函数，但不发交易（[[dev-toolchain]]）：

```bash
export HBR=0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53
cast call $HBR "totalSupply()(uint256)" --rpc-url base_sepolia
cast call $HBR "balanceOf(address)(uint256)" $REMI \
  --rpc-url base_sepolia
cast call $HBR "CLOCK_MODE()(string)" --rpc-url base_sepolia
```

应该得到 `100000000000000000000000000`（\(10^{26}\)）、雷米的余额也是这个数，以及 `mode=blocknumber&from=default`——[[daos]] 所依赖的那种时钟。

第二，让 HBR 出现在钱包里。代币合约没法自我宣传；网页用 EIP-747 的 `wallet_watchAsset` 请钱包跟踪它（[[dapp-frontend]] 会把它接到一个按钮上）：

```json
{
  "method": "wallet_watchAsset",
  "params": {
    "type": "ERC20",
    "options": {
      "address": "0x4D6865Ed3D96D7c30f6cdD24A579cbb0e6fcFc53",
      "symbol": "HBR",
      "decimals": 18
    }
  }
}
```

第三——最要紧的一步——让管理员角色离开雷米的笔记本电脑。在 Base Sepolia 上它确实在那里，因为测试网部署传的是 `admin = Remi`，而这是故意的：测试网正是雷米**演练交接**的地方。顺序至关重要：先授予，再核对，最后放弃。先放弃的话，HBR 就永远没有管理员了。

```bash
export SAFE=0xa4A290f8CB9586062Ed5fCF65E658b81c748740a
ROLE=$(cast call $HBR "DEFAULT_ADMIN_ROLE()(bytes32)" \
  --rpc-url base_sepolia)
cast send $HBR "grantRole(bytes32,address)" $ROLE $SAFE \
  --account remi --rpc-url base_sepolia
cast call $HBR "hasRole(bytes32,address)(bool)" $ROLE $SAFE \
  --rpc-url base_sepolia
cast send $HBR "renounceRole(bytes32,address)" $ROLE $REMI \
  --account remi --rpc-url base_sepolia
```

（`$SAFE` 是 Harbor 的多签——这里用的是教学地址；它的签名人和门槛在 [[opsec]] 里设计。）这两笔是雷米在 Base Sepolia 上的 nonce 1 和 2。授予一次约花 51,500 Gas，并发出 `RoleGranted` 事件；OpenZeppelin v5 的 `renounceRole` 要求第二个参数必须等于调用者，以防手滑放弃了错误的账户。完成之后，`hasRole(ROLE, REMI)` 返回 `false`，任何人都能在区块浏览器上确认：没有哪一把单独的钥匙控制 HBR。

这次演练证明了步骤顺序没错、多签地址没写错——`hasRole` 认得它。要证明多签真的能*行使*管理员权力，它的签名人还会在 Base Sepolia 上用它签一笔无害的管理员交易（把一个测试角色授予某个地址，再撤销）；那是多签自己的交易，不是雷米的，所以雷米的 nonce 不受影响。**到了主网，雷米干脆把这段危险窗口整个去掉**：部署时把 `ADMIN` 设成多签，constructor 直接把 `DEFAULT_ADMIN_ROLE` 授予多签。雷米的笔记本电脑从来没有持有过这个角色，连一个区块都没有；也不需要任何交接交易：主网部署就是雷米在 nonce 1 上的唯一一笔交易，nonce 2 留给 [[build-nft]] 里部署 HarborBoats。以后若要更换管理员，OpenZeppelin 的 `AccessControlDefaultAdminRules` 能把每一次转移变成两步走、并带一段延迟。

### ⑥ 从测试网到主网：清单与现状（2026）

主网上跑的是同一个脚本，只是换成 `--rpc-url base`、以多签为 `ADMIN`，并换一个签名方式：

```bash
export ADMIN=$SAFE
cast nonce $REMI --rpc-url base   # must print 1
forge script script/DeployHarbor.s.sol --rpc-url base \
  --ledger --sender $REMI --broadcast \
  --verify --verifier sourcify
```

这一笔交易会把全部 100,000,000 HBR 交到雷米的账户（`holder` 参数）上，所以主网上用硬件钱包签名（`--ledger`），而不是演练时笔记本电脑上的密钥库，并且先在终端里核对 nonce。变化最大的，是命令周围的一切。雷米用真 ETH 广播之前：

| 方面 | 问题 | Harbor 的答案 |
|---|---|---|
| 代码 | 审查或审计过吗？测试、模糊测试、不变量都绿了吗？ | HBR v2 做了外部审查（[[audits]]）；持续集成里跑着 [[build-erc20]] 的测试 |
| 演练 | 同样的脚本、同样的设置，在测试网上验证过吗？ | 是：`0x4D68…Fc53`，Sourcify 完全匹配 |
| 密钥 | 谁来部署，用哪台设备，在哪个 nonce？ | 雷米的账户用硬件钱包签名（`--ledger`），Base 上 nonce 1 → `0x81e2…DB18`；nonce 2 留给 HarborBoats |
| 管理员 | `DEFAULT_ADMIN_ROLE` 从哪里开始、最终归谁？ | 交接在测试网上演练过；主网上多签从第一个区块起就是 constructor 的 `admin`，以后再放到时间锁后面（[[opsec]]） |
| 资金 | HBR 怎样到达持有人和市场？ | 空投领取（[[airdrops]]），发行流动性池（[[launch-mechanisms]]） |
| 法律 | 在玩家所在的地方，发行合法吗？ | 任何销售之前，先就 [[securities-law]] 咨询律师 |
| 监控 | `RoleGranted`、大额转账、异常授权，谁会收到警报？ | 一个带警报的索引器（[[events-logs]]） |

> [!FACT] 2026 年 9 月的部署工具
> - Foundry 最新稳定版是 v1.8.3（2026 年 9 月 15 日）；自 v1.0 起优化器默认关闭。Hardhat 3（npm 最新 3.18.0）是主要的替代品。Solidity 0.8.37（2026 年 9 月 10 日）是当前版本，默认 EVM 版本为 `osaka`。
> - OpenZeppelin Contracts：npm 的 `latest` 是 5.6.1；GitHub 上是 5.7.0。
> - Etherscan 用一套 API（V2）覆盖 60 多条链；Base、OP Mainnet、BNB Chain、Avalanche 和 Gnosis 需要付费套餐。Sourcify 和 Solidity 如今都归 Argot Collective。
> - 尚未上线：Glamsterdam（Sepolia 分叉定于 2026 年 10 月 6 日；主网目标 2026 年第四季度）会把合约大小上限提高到 64 KiB（EIP-7954），对状态创建重新定价、让新存储插槽贵得多（EIP-8037），并内置一个确定性 CREATE2 工厂（EIP-7997）。它上线后，本课的部署 Gas 数字会随之变化。

## @analogy
部署 HBR，就像在一座规划好的城市里开一家新店。城市按顺序分配门牌号：你在某条街上拿到的第一张建筑许可证是 0 号，第二张是 1 号。雷米在主街（Base 主网）上已经把 0 号许可证用在一个小售货亭上——那笔感谢转账——所以店开在 1 号；而在演练街（Base Sepolia）上，它拿到的是 0 号。CREATE2 工厂则像一位在每条街上都有编号地块的开发商，照着备案的蓝图盖房，于是门牌取决于蓝图，而不是你的历史。

验证就是把经过公证的蓝图贴在店门上。建筑检查员（区块浏览器）把蓝图和房子一根梁一根梁地对照，盖上“相符”的章。顾客从此能读到里面到底有什么——也能注意到哪位店主拒绝张贴蓝图。把管理员角色交给多签，就像把总钥匙交给一个五人董事会，任何一扇门要改都得其中三人同意；然后当着见证人的面，扔掉你自己那把。在主街上雷米做得更彻底：钥匙直接为董事会配好，雷米手里从来没有过。

这个比喻在这里失效：真实的建筑可以翻修、重新检查，甚至拆掉。HBR 的代码一旦立起来就永远不能改，而且没有哪位检查员能在你丢了总钥匙、或把它交错人时替你收回。这就是为什么每一步都要先在一条没什么值得偷的街上演练。

## @misconceptions
- **“同一个人部署同一个合约，地址总是一样的。”** —— 只有当部署者在两条链上的 nonce 相同时才成立。雷米的感谢转账把主网 HBR 挪到了 `0x81e2…DB18`。
- **“已验证的合约就是安全的合约。”** —— 验证证明的是哪份源码产生了这些字节。源码里照样可能有貔貅盘规则或无上限的增发；验证只是让你*看得见*它。
- **“在测试网上部署要花真钱。”** —— 测试 ETH 来自水龙头，没有价值。同样的字节码在 Base 主网上花几美分，在以太坊 L1 上视拥堵程度从几美分到几百美元不等。
- **“部署之后，还能改掉写错的构造参数。”** —— constructor 代码只运行一次。写错的 holder 或 admin 是永久的，除非合约有专门修改它的函数；对 HBR 来说，那意味着换个新地址重新部署。
- **“先放弃管理员角色是最安全的顺序。”** —— 在授予之前放弃，合约就永远没有管理员了。先授予，用 `hasRole` 核对，再放弃。

## @takeaways
- 部署是一笔 `to` 为空、以初始化代码（外加 ABI 编码的构造参数）为数据的交易；它的地址由发送者和 nonce 决定。
- HBR 在 Base Sepolia 上是 `0x4D68…Fc53`（雷米的 nonce 0），在 Base 主网上是 `0x81e2…DB18`（nonce 1）；想在所有链上用同一个地址，需要事先选好全新部署者或 CREATE2 工厂。
- 部署 HBR v2 花 2,135,642 Gas，其中 81% 用于存下 8,632 字节的代码：在 Base 上约 3.5 美分，在平静的 L1 上约 43 美分。
- 验证就是用完全相同的源码和设置重新编译、比对字节；CBOR 元数据哈希让完全匹配成为可能。Sourcify 免费；Etherscan 对 Base 的 API 需要付费。
- 在测试网上演练管理员交接（授予、核对、放弃）；主网上把多签作为 constructor 的 `admin` 传入，角色从不落在笔记本电脑上，也不需要交接交易。然后过一遍清单。

## @quiz
1. 雷米部署的是同一份字节码，为什么 HBR 在 Base 主网上落在 `0x81e2…DB18`，在 Base Sepolia 上却是 `0x4D68…Fc53`？
   - [ ] 因为链 ID 是 CREATE 地址的一部分
   - [ ] 因为 Base 主网收取的 Gas 价格不同
   - [x] 因为雷米在 Base 主网上的 nonce 0 被感谢转账用掉了，那里的部署是 nonce 1
   - [ ] 因为两条链上的构造参数不同
   > CREATE 只用发送者和它在那条链上的 nonce。在 Base Sepolia 上，部署是雷米的第一笔交易（nonce 0）；在 Base 主网上是第二笔（nonce 1）。
2. 哪种改动会让 HBR 的 CREATE2 部署换一个地址，却不影响雷米的 CREATE 地址？
   - [x] 把 constructor 的 `holder` 从雷米换成多签
   - [ ] 先从雷米的账户多发一笔交易
   - [ ] 部署到另一条有同样工厂的链上
   - [ ] 付更高的 Gas 价格
   > 构造参数是初始化代码的一部分，会改变它的哈希，从而改变 CREATE2 地址。CREATE 根本不看代码；多发一笔交易会改变 CREATE 地址，而不是 CREATE2 地址。
3. HBR v2 部署的 2,135,642 Gas 里，约 81% 花在一件事上。是哪件？
   - [ ] 交易 21,000 Gas 的基础费用
   - [ ] 运行铸造 1 亿 HBR 的 constructor
   - [x] 按每字节 200 Gas 存下 8,632 字节的运行时代码
   - [ ] 构造参数的 calldata 费用
   > \(200 \times 8{,}632 = 1{,}726{,}400\)，约占总数的 80.8%。64 字节的参数几乎不花钱；整段初始化代码作为 calldata 花 185,516。
4. 源码和部署的完全一样，雷米在区块浏览器上的验证却失败了。最可能的原因是什么？
   - [ ] 合约太大，无法验证
   - [ ] 区块浏览器无法验证引入了 OpenZeppelin 的合约
   - [ ] 只有部署者签名的请求才能验证
   - [x] 提交时用的编译设置不同（比如没开优化器，因为 Foundry 1.x 默认关闭）
   > 确定性编译意味着同样的输入得到同样的字节。大多数失败都是设置不一致——优化器、轮数、EVM 版本、重映射——或者构造参数写错。
5. 在 Base Sepolia 的演练里，constructor 把管理员角色给了雷米。雷米应该按什么顺序把它交给多签？
   - [ ] 先放弃雷米的角色，再授予多签
   - [x] 先授予多签，用 `hasRole` 核对多签，再放弃雷米的角色
   - [ ] 把 HBR 全部供应量转给多签，角色会随之转移
   - [ ] 用多签的地址调用 `renounceRole`，把雷米的角色转给它
   > 只有管理员才能授予角色。先放弃的话，就永远没人能授予任何东西了；`renounceRole` 只会移除，从不转交。中间那一步核对，能发现多签地址的笔误。到了主网，这个问题就不存在了：多签就是 constructor 的 `admin`，没有什么需要交接。
6. Sourcify 上的“完全匹配”证明了什么，是部分匹配证明不了的？
   - [ ] 合约经过了审计
   - [ ] 合约不可升级
   - [x] 元数据哈希背后那一模一样的源文件（包括注释）和设置已经公开
   - [ ] 部署者的身份已知
   > 部分匹配意味着可执行字节一致；完全匹配还对上了 CBOR 尾巴里的元数据哈希，而它承诺了每个源文件的哈希和每一项设置。两者都不涉及安全性或身份。

## @further
- [Foundry Book](https://getfoundry.sh/) —— `forge script`、`forge verify-contract`、密钥库和 `cast`，与本课使用的 Foundry 版本对应。
- [Etherscan API V2：支持的链](https://docs.etherscan.io/supported-chains.md) —— 一把密钥覆盖哪些链，哪些链需要付费。
- [Solidity 文档：合约元数据](https://docs.soliditylang.org/) —— CBOR 尾巴、元数据 JSON，以及完全匹配是怎么实现的。
- [EIP-747：wallet_watchAsset](https://eips.ethereum.org/EIPS/eip-747) —— 网页如何请钱包跟踪一个代币。
- [EIP-7954：提高合约大小上限](https://eips.ethereum.org/EIPS/eip-7954) —— 计划中的 64 KiB 上限（Glamsterdam，截至 2026 年 9 月尚未上线）。

## @next
HBR 已经上线、通过验证，没有哪把单独的钥匙能控制它。可玩家不用终端——他们用浏览器。[[dapp-frontend]] 会搭起那个网页：连接钱包、确认它在 Base Sepolia 上、显示萨姆的余额，并用一个 permit 签名卖出一张用 HBR 付款的季票。
