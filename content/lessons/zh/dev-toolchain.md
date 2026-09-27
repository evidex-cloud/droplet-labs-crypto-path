---
id: dev-toolchain
prereqs: solidity-advanced, deploy-upgrade, nodes-clients
demo: dev-toolchain
---

# 开发工具链：Foundry、测试网与区块浏览器

## @hook
Remix 让 HarborPass 在一个浏览器标签页里跑了起来。真正发布它，需要一间工坊：钉死版本的编译器、几秒钟跑完的测试、一条本地链、一个公开的测试网、一把从不躺在文本文件里的私钥，以及“公开的源码就是链上运行的代码”的证明。2026 年，这间工坊通常就是 Foundry。这一课一条命令一条命令地把它搭起来。

## @bridge
[[solidity-advanced]] 在纸面上完成了 HarborPass v2。[[deploy-upgrade]] 从协议层面解释了什么是部署（初始化代码、`CREATE`、每存一个字节 200 Gas），[[nodes-clients]] 解释了什么是 RPC 端点、为什么你未必该信任它。这一课把这些知识变成一套能用的环境：构建、测试、本地运行、部署到 Base Sepolia、验证源码、再读回结果。这一课落在第 ① 个观念：状态——每条命令要么读取链的状态，要么请求一次状态转换；也涉及第 ③ 个观念，因为部署意味着用私钥签名。

## @intuition
写合约只是一个循环里的一步，专业开发者一天要跑几十遍：**编辑 → 构建 → 测试 → 本地运行 → 部署到测试网 → 验证 → 读回来。** 每一步都需要工具，而这些工具必须在编译器版本、依赖库和网络上保持一致。好的工具链让这个循环跑得快，也让最危险的一步——签署一笔真实交易——变成一个有意识的动作。

本课程使用的工具链是 **Foundry**。它是一组用 Rust 写的命令行程序：

- **forge** 负责构建合约、运行用 Solidity 写的测试、执行部署脚本，以及在区块浏览器上验证源码；
- **cast** 在终端里和任何 EVM 链对话：读一个值、发一笔交易、编码 calldata、换算单位、管理密钥；
- **anvil** 在你的电脑上运行一个私有的以太坊节点，带有充好值的测试账户，每笔交易立刻出一个块；
- **chisel** 是一个交互式的 Solidity 命令行，用来试小段代码。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="开发流程：源码、构建、测试、本地链、测试网、验证、读回">
<defs><marker id="dev-toolchain-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="10" y="30" width="100" height="56" rx="8" class="fx-box"/><text x="60" y="54" text-anchor="middle" class="fx-t-b">src/*.sol</text><text x="60" y="72" text-anchor="middle" class="fx-t-sm">你来编辑</text>
<line x1="110" y1="58" x2="134" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="138" y="30" width="100" height="56" rx="8" class="fx-hl"/><text x="188" y="54" text-anchor="middle" class="fx-t-b">forge build</text><text x="188" y="72" text-anchor="middle" class="fx-t-sm">ABI + 字节码</text>
<line x1="238" y1="58" x2="262" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="266" y="30" width="100" height="56" rx="8" class="fx-hl"/><text x="316" y="54" text-anchor="middle" class="fx-t-b">forge test</text><text x="316" y="72" text-anchor="middle" class="fx-t-sm">几秒钟，离线</text>
<line x1="366" y1="58" x2="390" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="394" y="30" width="120" height="56" rx="8" class="fx-ok"/><text x="454" y="54" text-anchor="middle" class="fx-t-b">anvil</text><text x="454" y="72" text-anchor="middle" class="fx-t-sm">本地链 31337</text>
<line x1="514" y1="58" x2="538" y2="58" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="542" y="30" width="128" height="56" rx="8" class="fx-gold"/><text x="606" y="54" text-anchor="middle" class="fx-t-b">Base Sepolia</text><text x="606" y="72" text-anchor="middle" class="fx-t-sm">测试网 84532</text>
<line x1="606" y1="86" x2="606" y2="126" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="520" y="130" width="150" height="56" rx="8" class="fx-blue"/><text x="595" y="154" text-anchor="middle" class="fx-t-b">验证源码</text><text x="595" y="172" text-anchor="middle" class="fx-t-sm">Sourcify / 浏览器</text>
<line x1="520" y1="158" x2="444" y2="158" class="fx-line" marker-end="url(#dev-toolchain-ah)"/>
<rect x="300" y="130" width="140" height="56" rx="8" class="fx-box"/><text x="370" y="154" text-anchor="middle" class="fx-t-b">cast call / send</text><text x="370" y="172" text-anchor="middle" class="fx-t-sm">读回来</text>
<path d="M300,158 C150,158 200,110 190,90" fill="none" class="fx-line-muted fx-dash" marker-end="url(#dev-toolchain-ah)"/>
<text x="150" y="150" text-anchor="middle" class="fx-t-sm">发现问题？</text><text x="150" y="166" text-anchor="middle" class="fx-t-sm">回到源码</text>
<text x="340" y="222" text-anchor="middle" class="fx-t-sm">测试网之前的每一步都免费且私密；从测试网开始，别人就能看到你做了什么</text>
</svg>
<figcaption>图 1 · 这个循环。大部分时间花在前三个方框里，它们几秒钟就跑完，而且不花钱。只有测试网这一步需要签名交易，也只有验证这一步会公开你的源码。</figcaption>
</figure>

一份合约可以住在三类地方，你要按顺序一路走过去。**本地链**（比如 anvil）只存在于你的电脑上：免费、即时、私密，一关掉就清空。**测试网**（testnet）是一个 ETH 没有价值的公开网络：真实的节点、真实的出块时间、真实的区块浏览器，任何人都能看到你的交易。**主网**上的钱是真的。在第一种地方犯错很便宜，在第二种地方犯错会被看见，在第三种地方犯错无法挽回。

<figure>
<svg viewBox="0 0 660 250" role="img" aria-label="本地链、测试网和主网的对比：谁在运行、ETH 值多少、谁能看到、存续多久">
<rect x="10" y="10" width="200" height="230" rx="10" class="fx-area-ok"/>
<text x="110" y="34" text-anchor="middle" class="fx-t-b">本地：anvil</text><text x="110" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 31337</text>
<text x="24" y="86" class="fx-t">跑在你的电脑上</text><text x="24" y="112" class="fx-t">ETH：假的，每个 10,000</text><text x="24" y="138" class="fx-t">出块：立刻</text><text x="24" y="164" class="fx-t">谁能看到：只有你</text><text x="24" y="190" class="fx-t">关掉就没了</text><text x="110" y="222" text-anchor="middle" class="fx-t-ok">犯错免费</text>
<rect x="230" y="10" width="200" height="230" rx="10" class="fx-area-hl"/>
<text x="330" y="34" text-anchor="middle" class="fx-t-b">测试网：Base Sepolia</text><text x="330" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 84532</text>
<text x="244" y="86" class="fx-t">真实的公共节点</text><text x="244" y="112" class="fx-t">ETH：从水龙头免费领</text><text x="244" y="138" class="fx-t">出块：和 Base 一样</text><text x="244" y="164" class="fx-t">谁能看到：所有人</text><text x="244" y="190" class="fx-t">区块浏览器、源码验证</text><text x="330" y="222" text-anchor="middle" class="fx-t-hl">犯错会被看见</text>
<rect x="450" y="10" width="200" height="230" rx="10" class="fx-area-bad"/>
<text x="550" y="34" text-anchor="middle" class="fx-t-b">主网：Base</text><text x="550" y="52" text-anchor="middle" class="fx-mono fx-t-sm">chain id 8453</text>
<text x="464" y="86" class="fx-t">真实的公共节点</text><text x="464" y="112" class="fx-t">ETH：真金白银</text><text x="464" y="138" class="fx-t">出块：每 2 秒</text><text x="464" y="164" class="fx-t">谁能看到：所有人</text><text x="464" y="190" class="fx-t">攻击者也在看</text><text x="550" y="222" text-anchor="middle" class="fx-t-bad">犯错无法挽回</text>
</svg>
<figcaption>图 2 · 合约能住的三类地方。代码只有通过了前一站能做的全部检查，才往下一站走。</figcaption>
</figure>

> [!REMI] 雷米的两个账户
> 雷米的主账户在 Base Sepolia 上从没发过交易，它的 nonce 0 已经预留好了：[[deploy-token]] 会用它部署 Harbor 的代币 HBR，让测试网上的代币落在课程后面一直使用的地址（`0x4D68…Fc53`）。`CREATE` 地址只取决于部署者和它的 nonce（[[deploy-upgrade]]），主账户每做一次练习部署，nonce 就加一，HBR 的地址也就跟着变了。所以练习用的是第二个账户 **remi-dev**（`0x3cA2…2F00`，教学密钥，公开可见，切勿在主网上存入资金），里面有从 Base Sepolia 水龙头领来的测试 ETH。

> [!THINK] 在发出部署交易之前，雷米能知道 HarborPass 会落在 Base Sepolia 的哪个地址吗？
> 先猜，再点开答案。
> ---
> 能。`CREATE` 地址是 \(\text{keccak256}(\text{rlp}(\text{部署者}, \text{nonce}))\) 的后 20 个字节。remi-dev 从没发过交易，nonce 是 0，所以地址是 `0xbE27…FC19`——和合约里写的是什么无关。要是先发了一笔别的交易，nonce 就变了，地址也跟着变。

这一课拆成六块：

- ① 安装 Foundry，搭好项目结构
- ② 构建、运行本地链、摆弄合约
- ③ 密钥、账户与部署脚本
- ④ 网络、水龙头，以及部署要花多少
- ⑤ 区块浏览器与源码验证
- ⑥ 现状（2026 年 9 月）

## @mechanics

### ① 安装 Foundry，搭好项目结构

用 getfoundry.sh 上的一行安装命令装好 Foundry；它会给你 `foundryup`，用来安装、以后也用来更新 forge、cast、anvil 和 chisel。然后新建项目，加上 OpenZeppelin，并钉死在本课程编译所用的版本：

```bash
foundryup
forge init harbor
cd harbor
forge install OpenZeppelin/openzeppelin-contracts@v5.6.1
```

`forge init` 生成一个小而规范的结构：

```text
harbor/
├── foundry.toml        project settings
├── src/                contracts (HarborPass.sol)
├── test/               tests (HarborPass.t.sol), next lesson
├── script/             deployment scripts (DeployPass.s.sol)
└── lib/                dependencies: forge-std, openzeppelin-contracts
```

依赖就是放在 `lib/` 里的 Git 仓库副本。`@openzeppelin/contracts/access/Ownable.sol` 这样的导入能工作，是因为一条**重映射**（remapping）告诉编译器：前缀 `@openzeppelin/contracts/` 指的是 `lib/openzeppelin-contracts/contracts/`。设置写在 `foundry.toml` 里：

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.37"      # pin the compiler: same code, same bytes
evm_version = "osaka"        # must be supported by the target chain
optimizer = true             # off by default since Foundry 1.0
optimizer_runs = 200
remappings = [
  "@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/",
]

[rpc_endpoints]
base_sepolia = "${BASE_SEPOLIA_RPC_URL}"
sepolia = "${SEPOLIA_RPC_URL}"
```

有三项设置值得多说一句。**钉死 `solc_version`** 让每个构建这个项目的人得到一模一样的字节码，源码验证就靠这一点。**优化器**（optimizer）多花一点编译时间，换来更便宜的执行；从 Foundry 1.0 起它默认关闭，除非你自己打开——照着老教程抄来的项目，可能悄悄部署了没优化的代码。**`evm_version`** 决定编译器可以用哪些操作码：为较新目标编译的代码可能用到某些操作码（比如 Osaka 新增的 `CLZ`），还没升级的链会拒绝它。`[rpc_endpoints]` 里的名字（`base_sepolia`）可以直接传给 `--rpc-url`；网址本身来自环境变量，所以服务商的密钥不会进入代码仓库。

### ② 构建、运行本地链、摆弄合约

`forge build` 编译 `src/` 里的一切，写出 `out/HarborPass.sol/HarborPass.json`：ABI、初始化代码和运行时代码。前端、脚本和验证工具都读这个文件。在另一个终端里，`anvil` 在 `127.0.0.1:8545` 启动一个本地节点，链 ID 31337，十个账户各有 10,000 个测试 ETH。它打印出来的私钥，全世界每个 anvil 用户看到的都一样：在自己电脑上没问题，在任何别的地方都是致命的。

```bash
forge build
anvil            # in a second terminal; leave it running
cast wallet import anvil0 --interactive
forge create src/HarborPass.sol:HarborPass \
  --rpc-url http://127.0.0.1:8545 --account anvil0 --broadcast
```

`cast wallet import anvil0 --interactive` 会让你粘贴 anvil 为 (0) 号账户打印的私钥，再设一个密码，然后把私钥加密保存（keystore 在 ③ 里细讲）。`forge create` 发送一笔部署交易；不加 `--broadcast` 就只模拟（这是 Foundry 1.x 的安全默认值）。合约会落在哪里？`CREATE` 部署的地址由“谁来部署”和“之前发过多少笔交易”决定：

$$
\text{addr} = \text{keccak256}\big(\text{rlp}(\text{deployer},\ \text{nonce})\big)_{[12:32]}
$$

其中 rlp 是 [[transactions]] 里讲过的列表编码，\(\text{nonce}\) 是部署者当时的交易计数，\({[12:32]}\) 表示取 32 字节哈希的后 20 个字节。anvil 的 0 号账户（`0xf39F…2266`）nonce 为 0，所以 HarborPass 落在 `0x5FbD…0aa3`——每个开发者在全新的 anvil 上部署第一份合约，看到的都是这个地址。现在用 **cast** 和它对话（不写 `--rpc-url` 时，cast 默认连本地节点）。读用 `cast call`，不花钱：节点执行函数、返回结果，不产生交易。写用 `cast send`，它会签名并广播一笔真实的交易（这里用 anvil 的 1 号账户，按导入 0 号的同样方法导入为 `anvil1`）：

```bash
PASS=0x5FbDB2315678afecb367f032d93F642f64180aa3
cast call $PASS "price()(uint256)"
cast send $PASS "buy()" --value 0.01ether --account anvil1
cast storage $PASS 1
cast sig "buy()"
```

字符串 `"price()(uint256)"` 是函数签名后面跟着返回类型，cast 据此解码答案：`10000000000000000 [1e16]`。`cast storage … 1` 直接读插槽 1（price；插槽 0 是 Ownable 的 `_owner`）——任何人都能这样读出 `private` 变量。`cast sig` 根本不需要网络：它对签名做哈希，打印出选择器 `0xa6f2ae3a`。把一整次会话一步步走一遍，输出结果由 HarborPass v2 的真实字节码算出：

::demo[dev-toolchain]

### ③ 密钥、账户与部署脚本

每次写入都需要签名，签名需要私钥。规则很简单：**私钥永远不以明文出现**——不在命令里，不在 `foundry.toml` 里，不在 `.env` 文件里，也不在 shell 历史里。`cast wallet import remi-dev --interactive` 只问一次私钥，用密码加密后存到 `~/.foundry/keystores/` 下。之后命令里只写账户名（`--account remi-dev`），需要签名时再问密码。`cast wallet new` 直接在 keystore 里生成一把新私钥；加上 `--ledger` 或 `--trezor`，就改由硬件钱包签名。

> [!WARN] 部署者的私钥是怎么泄露的
> 粘贴进 `.env` 文件的私钥，迟早会进入某次 Git 提交，而公开仓库一直有机器人在专门扫描这种东西。以 `--private-key 0x…` 形式敲出来的私钥，会留在 shell 历史和 CI 日志里。如果 CI 系统必须签名，就从密钥管理服务里给它一把专用的、低价值的私钥（流水线环境里的 `$PRIVATE_KEY`），绝不用你的部署者或 owner 私钥。另外，owner 角色根本不该留在部署账户上：部署之后就转给多签（[[opsec]]）。

凡是要做不止一次的事，就用 Solidity 写一个**部署脚本**。`forge script` 先模拟运行，加上 `--broadcast` 才会把记录下来的交易发出去：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;
import {Script} from "forge-std/Script.sol";
import {HarborPass} from "../src/HarborPass.sol";

contract DeployPass is Script {
    function run() external returns (HarborPass pass) {
        vm.startBroadcast();      // sign with the --account key
        pass = new HarborPass();
        vm.stopBroadcast();
    }
}
```

```bash
forge script script/DeployPass.s.sol \
  --rpc-url base_sepolia --account remi-dev
forge script script/DeployPass.s.sol \
  --rpc-url base_sepolia --account remi-dev --broadcast
```

第一条命令基于 Base Sepolia 的当前状态做模拟，打印预计的 Gas；第二条才真正发送。forge 会把每次广播（交易、哈希、回执、部署出的地址）以 JSON 存到 `broadcast/` 目录下，成为“什么东西部署在了哪里”的记录。

### ④ 网络、水龙头，以及部署要花多少

| 网络 | 链 ID | 用途 |
|---|---|---|
| anvil（本地） | 31337 | 开发和测试，私密、即时 |
| Sepolia | 11155111 | 在以太坊上测试应用和工具 |
| Hoodi | 560048 | 验证者、质押和协议升级测试 |
| Base Sepolia | 84532 | Harbor 的测试网：Base 的行为，免费的 ETH |
| Base | 8453 | Harbor 的正式链 |
| 以太坊 | 1 | 主网 |

Holešky（17000）已于 2025 年 9 月退役，Goerli（5）于 2024 年 4 月退役；还在提它们的教程已经过时了。测试网 ETH 来自**水龙头**（faucet）——发放少量测试币的网站。免费的钱会招来机器人，所以许多水龙头要求登录，或者要求你在主网上有一点余额。**RPC 端点**是你的工具对话的节点：公共端点有频率限制，能看到你的 IP 地址和你查询的每个地址，而且任何端点在原理上都可能给出错误的答案（[[nodes-clients]]）。正式环境要用你信任的服务商或自己的节点，并把网址放在环境变量里。

部署要花多少？一笔创建合约的交易要付常规的 21,000、`CREATE` 附加费、作为 calldata 的初始化代码、构造函数的执行，以及每存一个字节运行时代码 200 Gas：

$$
\begin{aligned}
g_{\text{deploy}} &= 21{,}000 + 32{,}000 + (4z + 16n) + 2\left\lceil \tfrac{z + n}{32} \right\rceil \\
&\quad + g_{\text{ctor}} + 200\,r
\end{aligned}
$$

其中 \(z\) 和 \(n\) 是初始化代码里零字节和非零字节的个数，\(2\lceil \cdot \rceil\) 那一项按初始化代码每 32 字节一个字收 2 Gas（EIP-3860），\(g_{\text{ctor}}\) 是构造函数烧掉的 Gas，\(r\) 是运行时代码的字节数。

> [!EXAMPLE] 部署 HarborPass v2
> 根据编译器输出（初始化代码 1,683 字节：97 个零字节、1,586 个非零字节；运行时代码 1,441 字节），加上在课程 EVM 里实测的构造函数（46,309 Gas）：
> \(21{,}000 + 32{,}000 + (4 \times 97 + 16 \times 1{,}586) + 2 \times 53 + 46{,}309 + 200 \times 1{,}441 = 413{,}379\) Gas。
> 在 Base 上按 0.006 gwei 算是 2,480 gwei，约 0.0067 美元，另加一小笔 L1 数据费；在以太坊 L1 上按 0.074 gwei 算约 0.083 美元；遇到 2021 或 2024 年那样 50 gwei 的高峰，是 0.0207 ETH，约 56 美元（ETH 按示意价 2,700 美元）。代码本身占了 \(200 \times 1{,}441 = 288{,}200\) Gas，是账单的 70%。你自己算出来的数会差几十 Gas：字节码末尾的元数据哈希取决于文件路径和编译设置。

::demo[dev-toolchain-cost]

### ⑤ 区块浏览器与源码验证

区块浏览器会显示一个地址上的每笔交易、每条日志、每次存储变化；但对合约，它只能显示字节码——除非有人**验证**（verify）了源码。验证的意思是：拿公开的源文件和确切的编译设置去编译，检查结果和链上的字节码是否一致。一致的话，浏览器就显示源码、ABI 和“读/写合约”页面，用户可以对照真实代码，看清自己要签的是什么。

- **Sourcify**（现在归属 Argot Collective）开放且免费。它把源码和编译器的元数据文件存在一起。由于元数据哈希嵌在字节码末尾，连它也一致的匹配是*完全*匹配：同样的源文件、同样的文件名、同样的设置。
- **Etherscan 的 API V2** 用一个 API 密钥覆盖 60 多条链，靠 `chainid` 参数选择。截至 2026 年 9 月，其中 Base、OP 主网、BNB Chain、Avalanche 和 Gnosis 需要付费套餐；你用的测试网是否也在此列，请自行查证。

```bash
PASS=0xbE27a0d3e929cbD1494e854D4db4afF733e0FC19
forge verify-contract $PASS src/HarborPass.sol:HarborPass \
  --chain base-sepolia --verifier sourcify
cast call $PASS "owner()(address)" --rpc-url base_sepolia
```

验证证明的是：这个地址上的代码*就是*这份源码。它不证明源码是安全的，不证明 owner 是诚实的，也不证明合约不能藏在代理合约后面被升级（[[deploy-upgrade]]）。读一读验证过的代码，查一查谁握着管理员密钥，这仍然是你自己的事。

### ⑥ 现状（2026 年 9 月）

> [!FACT] 截至 2026 年 9 月的工具
> - **Foundry**：1.0 于 2025 年 2 月 10 日发布（优化器改为默认关闭，`testFail*` 测试被移除）；最新稳定版是 **v1.8.3**（2026 年 9 月 15 日），扩展了对 Glamsterdam 的支持。
> - **Hardhat 3**（3.0.0 于 2025 年 8 月 13 日发布）是主要的 JavaScript 系替代品：它加入了用 Solidity 写的测试、多链支持、Rust 写的运行时和 Ignition 部署系统；npm 上的 `latest` 是 3.18.0（2026 年 9 月 24 日），Hardhat 2 保留在 `hh2` 标签上。二选一即可；同样的设置下，两者编出的字节码相同。
> - **前端库**：viem 2.56.9（v3 处于预发布），wagmi 3.7.7，ethers 6.17.0；web3.js 自 2024 年 12 月起没有新版本（[[dapp-frontend]]）。
> - **测试网**：Glamsterdam 于 **2026 年 10 月 6 日在 Sepolia 上激活**，它的 Gas 重新定价会先于主网（目标 2026 年第四季度，尚无具体日期）到达测试网；从 2026 年 8 月起还有一个公开的 Glamsterdam 测试网络 Platåberget。Holešky 已退役；Hoodi（计划于 2028-09-30 停止）用于质押。
> - Solidity、Sourcify 和几个相关工具现在归属独立的 **Argot Collective**；Remix 仍是浏览器里的 IDE。

有了 Foundry，这个循环几秒钟就能跑一圈。最需要动脑筋的那一步，这一课只是提了一句：`forge test`。下一课讲的是那些能找出你想不到的漏洞的测试。

## @analogy
想象排一出话剧。排练室就是 anvil：私密、免费，一场戏可以重来一百遍；外人看不到你的失误，每晚收工房间就清空。彩排是测试网：真正的舞台、真正的灯光，台下坐着一小撮不花钱的朋友；一切都会像首演那样运作，人人可以旁观，但演砸了只丢面子。首演之夜是主网：观众买了票，有剧评，不能重来。封好、印在节目单上的剧本就是源码验证：台下任何观众都能核对，演员说的每句话是不是剧本上写的原话。

舞台监督的工具箱就是 Foundry。forge 负责排练和核对剧本，cast 是让你在侧台和任何一座舞台通话的耳麦，keystore 是锁总钥匙的柜子，钥匙从不随手放在道具桌上。CREATE 地址则像你票上的座位号，开演前就按部署者和它之前演过几场印好了。

这个比喻在哪里失效：话剧可以在两场演出之间改剧本，部署到主网的合约却改不了，只能换掉。彩排观众看不到后台藏着的东西，而测试网上的每个字节从一开始就是公开的。还有，丢失的私钥没有替补演员：谁拿到它，谁就能登台。

## @misconceptions
- **“把私钥放进 `.env` 很安全，因为 Git 会忽略 `.env`。”** —— 一次误提交、一个被复制的文件夹或一份 CI 日志就足以让它泄露。用加密的 keystore（`cast wallet import`）或硬件钱包，自动化任务另配一把低价值的私钥。
- **“合约地址是随机的，部署完才知道。”** —— `CREATE` 地址由部署者地址和 nonce 决定，可以提前算出；同一个部署者、同一个 nonce，在每条链上得到的都是同一个地址。
- **“验证过的合约就是安全的合约。”** —— 验证只证明公开的源码能编译出链上的字节码。源码里照样可能有漏洞、管理员后门，或者一个可升级的代理。
- **“测试网的结果能告诉你主网要花多少。”** —— 测试网能复现*用掉*多少 Gas，复现不了付多少钱。费用取决于各网络的基础费，在 L2 上还取决于 L1 数据成本；而且像 Glamsterdam 重新定价这样的升级，会先到测试网、后到主网。
- **“该用的测试网是 Holešky。”** —— Holešky 已于 2025 年 9 月退役。应用用 Sepolia 或 Base Sepolia 这样的 L2 测试网，质押用 Hoodi。

## @takeaways
- Foundry 的 forge 负责构建、测试、脚本和验证；cast 负责读、写、编码和管理密钥；anvil 运行本地链。
- 钉死编译器版本，显式打开优化器，选一个目标链支持的 `evm_version`。
- 私钥放进加密的 keystore 或硬件钱包，绝不写进文件或命令；部署者、owner 和自动化用的密钥要分开。
- 部署 Gas = 21,000 + 32,000 + 作为 calldata 的初始化代码 + 构造函数 + 每个运行时字节 200；HarborPass v2 是 413,379 Gas，其中 70% 是存代码。
- 源码验证（Sourcify、Etherscan V2）证明源码和字节码一致；它对代码是否安全只字未提。

## @quiz
1. 你想读取已部署的 HarborPass 当前的 `price`，而且一分钱都不花。用哪条命令？
   - [ ] `cast send <address> "price()"`
   - [x] `cast call <address> "price()(uint256)"`
   - [ ] `forge create --price`
   - [ ] `anvil --read price`
   > `cast call` 请节点在本地执行这个函数（`eth_call`）并返回结果：不签名、不产生交易、不付手续费。`cast send` 即使面对只读函数，也会创建并签署一笔交易。
2. 为什么要用 `cast wallet import … --interactive` 导入部署私钥，而不是在 `.env` 里写 `PRIVATE_KEY=0x…`？
   - [ ] keystore 能让交易更便宜
   - [ ] Foundry 不读取环境变量
   - [x] 私钥加密存放，从不出现在文件、命令或 shell 历史里，文件夹或日志泄露也不会暴露它
   - [ ] keystore 里的私钥不能用在测试网上
   > keystore 用密码加密保存私钥；命令里只写账户名。`.env` 文件和命令行里的明文私钥，是部署私钥泄露最常见的途径之一。
3. remi-dev 从没发过交易。雷米用它在 Base Sepolia 上部署 HarborPass。合约地址由什么决定？
   - [ ] 合约的字节码和区块高度
   - [ ] 排序器挑的一个随机数
   - [ ] 链 ID，所以每条链上地址都不同
   - [x] 只由部署者地址和它的 nonce（这里是 0）决定，所以雷米可以在部署前算出来
   > `CREATE` 地址是 keccak256(rlp(部署者, nonce)) 的后 20 个字节。代码和链都不在公式里——这就是为什么一个新账户在两条链上都先做部署，会在两边得到同一个地址。
4. 2026 年 9 月，一个团队在部署到 Base 之前，应该用哪个网络测试新的 dApp？
   - [x] Base Sepolia（链 ID 84532）
   - [ ] Holešky
   - [ ] Goerli
   - [ ] Hoodi
   > Holešky 和 Goerli 都已退役，Hoodi 是给验证者和质押用的。Base Sepolia 用免费的测试 ETH 复现 Base 的行为；Sepolia 是以太坊 L1 上的对应物。
5. 在 Sourcify 或区块浏览器上验证源码成功，证明了什么？
   - [ ] 有审计师审查过这份合约
   - [ ] 这份合约不能被升级
   - [x] 用公布的设置编译公开的源码，得到的恰好是这个地址上的字节码
   - [ ] owner 私钥由多签持有
   > 验证只是一次可复现性检查，仅此而已。安全性、可升级性以及谁握着管理员密钥，都要另外检查。
6. HarborPass v2 部署共 413,379 Gas，哪一部分最大？
   - [ ] 交易的 21,000 基础成本
   - [ ] 构造函数的存储写入
   - [x] 以每字节 200 Gas 存储 1,441 字节的运行时代码
   - [ ] 作为 calldata 发送的初始化代码
   > \(200 \times 1{,}441 = 288{,}200\) Gas，约占总数的 70%。构造函数花 46,309，初始化代码的 calldata 约 25,800。运行时代码越小（自定义错误、更少的函数），部署就越便宜。

## @further
- [Foundry 文档](https://getfoundry.sh/) —— 安装、forge、cast、anvil、脚本和配置。
- [Foundry v1.8.3 发布说明](https://github.com/foundry-rs/foundry/releases/tag/v1.8.3) —— 当前的稳定版本。
- [Hardhat](https://hardhat.org/) —— JavaScript 系的替代品，现在是第 3 版。
- [ethereum.org：网络](https://ethereum.org/developers/docs/networks/) —— 主网、Sepolia、Hoodi 和水龙头。
- [Etherscan API 文档](https://docs.etherscan.io/) —— V2 API：一个密钥覆盖多条链，以及哪些链需要付费套餐。
- [Sourcify](https://sourcify.dev/) —— 开放的、基于元数据的源码验证。

## @next
合约能构建，也能部署了。可它对每一种输入、每一个调用者、每一种调用顺序，都能做对吗？[[testing]] 会写单元测试，让模糊测试器朝代码扔成千上万个随机输入，并检查那些无论如何都必须成立的不变量。
