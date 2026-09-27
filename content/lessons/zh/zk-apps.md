---
id: zk-apps
prereqs: zkvms, merkle-trees
demo: zk-apps
---

# ZK 的应用：身份、协处理器与 zkTLS

## @hook
萨姆带着一份几百字节的证明走进 Harbor 杯，它只说了三件事：年满 18 岁、拥有一艘 Harbor 船、之前没报过名。雷米知道的恰好就是这些，不知道萨姆的生日、名字和钱包。同一个模式——签过名的凭证、私密的证明、再加一个废止符——支撑着护照应用、Google 钱包的年龄核验、zkEmail、zkTLS 和链上协处理器。

## @bridge
前四课造好了机器：[[zk-intuition]] 里的交互式证明、[[circuits]] 里的电路、[[snarks-starks]] 里的多项式承诺，以及 [[zkvms]] 里的整程序证明。[[merkle-trees]] 给了我们成员证明，[[commitments]] 给了我们加盐的哈希。这一课问的是：人们到底用它们造了什么。这一课落在第 ② 个观念：验证——验证那些存在于链下或过去的事实；以及第 ③ 个观念：所有权——这里是对你自己数据的所有权：哪些关于你的事实离开你的设备，由你决定。

## @intuition
几乎每个零知识应用都有三个角色。

- **签发方**（issuer）通过签名为事实担保。国家为护照芯片里的数据签名；银行为对账单签名；邮件服务商为它发出的每封邮件签名（DKIM）；网站通过 TLS 连接为它的回答“签名”；智能合约为“谁拥有哪艘船”作担保。
- **持有人**（holder）把签过名的**凭证**（credential）保存在自己的设备上。
- **验证方**——一个网站或一个合约——想知道一个事实：“这个人满 18 岁了吗？”“这个人拥有 Harbor 船吗？”“这个人收到过银行发来的某封付款邮件吗？”

没有零知识时，持有人要出示整份凭证，验证方看到上面的一切。用 Merkle 承诺的凭证（见 [[merkle-trees]]），持有人可以只公开单个字段，好一些但还不够：要证明“年满 18 岁”，你仍得公开出生日期；而且凭证的根和签名会一起被带出去——在每个网站都是同样的字节——所以任何两个验证方一对照，就能把你的到访串起来。有了零知识，持有人证明的是一个关于隐藏字段的**谓词**（predicate）：*“我持有一份由这个签发方签名的凭证，里面的出生日期不晚于 2008-09-27。”*验证方只学到一个比特。

<figure>
<svg viewBox="0 0 680 250" role="img" aria-label="签发方为凭证签名，持有人在自己设备上证明谓词，验证合约核对证明并记录废止符">
<defs><marker id="zk-apps-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="30" width="170" height="80" rx="10" class="fx-box2"/>
<text x="105" y="56" text-anchor="middle" class="fx-t-b">签发方</text>
<text x="105" y="76" text-anchor="middle" class="fx-t-sm">护照机关、银行、</text>
<text x="105" y="94" text-anchor="middle" class="fx-t-sm">邮件服务器、NFT 合约</text>
<rect x="255" y="30" width="170" height="80" rx="10" class="fx-hl"/>
<text x="340" y="56" text-anchor="middle" class="fx-t-b">持有人的设备</text>
<text x="340" y="76" text-anchor="middle" class="fx-t-sm">保存凭证，</text>
<text x="340" y="94" text-anchor="middle" class="fx-t-sm">在本地生成证明</text>
<rect x="490" y="30" width="170" height="80" rx="10" class="fx-ok"/>
<text x="575" y="56" text-anchor="middle" class="fx-t-b">验证合约</text>
<text x="575" y="76" text-anchor="middle" class="fx-t-sm">核对 π、记录 nf，</text>
<text x="575" y="94" text-anchor="middle" class="fx-t-sm">只知道谓词的结果</text>
<line x1="190" y1="70" x2="251" y2="70" class="fx-line" marker-end="url(#zk-apps-ah)"/>
<text x="222" y="62" text-anchor="middle" class="fx-t-sm">签名</text>
<line x1="425" y1="70" x2="486" y2="70" class="fx-line-hl" marker-end="url(#zk-apps-ah)"/>
<text x="456" y="62" text-anchor="middle" class="fx-t-hl">π, nf</text>
<rect x="20" y="140" width="640" height="96" rx="10" class="fx-box"/>
<text x="40" y="164" class="fx-t-b">私密（在证明内部）</text>
<text x="40" y="184" class="fx-t-sm">凭证的全部字段、签发方签名、盐值、</text>
<text x="40" y="202" class="fx-t-sm">Merkle 路径、持有人的秘密密钥</text>
<text x="360" y="164" class="fx-t-b">公开（陈述本身）</text>
<text x="360" y="184" class="fx-t-sm">签发方公钥、当日的截止日期、应用 ID、</text>
<text x="360" y="202" class="fx-t-sm">集合的根、废止符 nf、谓词的结果</text>
<line x1="340" y1="150" x2="340" y2="226" class="fx-line-muted fx-dash"/>
</svg>
<figcaption>图 1 · 大多数零知识应用背后的模式。对*事实*本身的信任仍然来自签发方的签名；零知识只控制验证方能了解这些事实的多少。废止符 \(\text{nf}\) 让验证方能拒绝第二次报名，却不知道是谁报的名。</figcaption>
</figure>

最后一个零件，回答选择性披露引出的一个问题：如果验证方对你是谁一无所知，凭什么阻止你报名两次？答案是**废止符**（nullifier）：一个由你的秘密和应用名称推导出来的值，你每次使用*这个*应用时都一样，和你在其他地方公开的任何东西都毫无关系。验证方保存一份用过的废止符列表，重复的就拒绝。你在私密地花费票据时见过同样的想法，[[zcash]] 更是在它之上建起了一整种货币。

两种出示凭证的方式都试一试，看看验证方在每种方式下都知道了什么：

::demo[zk-apps]

> [!THINK] 雷米最初的想法是：玩家用持有船的那个钱包签一条消息，门禁核对签名和船的所有人。会出什么问题？
> 先猜，再点开答案。
> ---
> 两个问题。签名暴露了钱包，连带暴露这个钱包碰过的每一笔交易、每一笔余额和每一个 NFT——这正是萨姆想避免的。而且所有权是按钱包算的，不是按人算的：一个在三个钱包里各有一艘船的玩家可以报名三次，门禁根本分辨不出来。零知识门禁同时解决这两点：萨姆证明自己属于船主集合，却不说是其中哪一个；再公布一个和萨姆的秘密绑定、而不和任何钱包绑定的废止符。

> [!REMI] 设计 Harbor 杯的门禁
> 雷米最终的设计分三部分。第一，**船主登记**：从持有船的钱包登记一个身份承诺 \(H(\mathsf{sk})\)，这些承诺组成一棵 Merkle 树，树根放在 Base 上的门禁合约里。第二，**年龄**来自一份由认可的签发方签名的身份凭证，用护照类的零知识应用证明“不晚于 2008-09-27 出生”。第三，每次报名公布 \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\)，由合约记录下来。登记时，一个钱包和一个承诺被公开地关联一次；之后的任何一次报名，都无法追溯到它们中的任何一个。

这一课拆成六块：

- ① 凭证证明的解剖：陈述、电路、验证合约
- ② 废止符：一人一次，跨应用无法关联
- ③ 身份：护照、年龄核验、欧盟钱包与 World ID
- ④ 来自网络的事实：zkEmail 与 zkTLS
- ⑤ 关于链的证明：协处理器、轻客户端、储备与投票
- ⑥ 局限、成本与现状（2026）

## @mechanics

### ① 凭证证明的解剖：陈述、电路、验证合约

每个应用都要先把陈述写精确：什么是公开的，什么是私密的，必须满足什么关系。对 Harbor 的门禁：

$$
\begin{aligned}
\exists\, (\mathsf{sk},\ \text{cred},\ \sigma,\ \text{path}):\quad
& \mathrm{Verify}(\mathsf{pk}_{\text{签发方}},\ \text{cred},\ \sigma) \\
\wedge\ & \text{cred.birth} \le \text{cutoff} \\
\wedge\ & H(\mathsf{sk}) \in \text{Tree}(\text{root}_{\text{owners}}) \\
\wedge\ & \text{nf} = H(\mathsf{sk} \,\|\, \text{appId})
\end{aligned}
$$

其中私密见证是持有人的秘密 \(\mathsf{sk}\)、凭证 \(\text{cred}\)、签发方签名 \(\sigma\) 和 Merkle 路径；公开输入是签发方的公钥 \(\mathsf{pk}_{\text{签发方}}\)、截止日期（今天减去 18 年，2026 年 9 月 27 日时为 2008-09-27）、船主树的根、应用 ID 和废止符 \(\text{nf}\)。实践中，年龄凭证和船只成员资格可以来自两份证明，也可以合成一份；逻辑是一样的。

下面是“成员资格加年龄”核心部分的 Noir 写法——ZKPassport 用的就是这门语言（示意、简化：省略了签发方签名的检查；未在本课程环境中编译）：

```rust
// Noir, illustrative: age + boat-owner membership + nullifier
use std::hash::pedersen_hash;

fn merkle_root(
    leaf: Field, bits: [bool; 3], path: [Field; 3]
) -> Field {
    let mut node = leaf;
    for i in 0..3 {
        node = if bits[i] { pedersen_hash([path[i], node]) }
               else { pedersen_hash([node, path[i]]) };
    }
    node
}

fn main(
    birth: u32,              // private, e.g. 20010314
    secret: Field,           // private identity secret
    bits: [bool; 3],         // private Merkle path directions
    path: [Field; 3],        // private Merkle siblings
    cutoff: pub u32,         // public: 20080927
    owners_root: pub Field,  // public: boat owners' tree
    app_id: pub Field,       // public: the Harbor Cup
    nullifier: pub Field,    // public: one entry per person
    _caller: pub Field,      // public: binds the proof to msg.sender
) {
    assert(birth <= cutoff); // u32 types get range checks
    let leaf = pedersen_hash([secret]);
    assert(merkle_root(leaf, bits, path) == owners_root);
    assert(pedersen_hash([secret, app_id]) == nullifier);
}
```

有两个细节呼应了前面的课。Noir 的 `u32` 类型会让编译器自动插入范围检查——正是 Harbor 第一版 Circom 草稿漏掉的那些（见 [[circuits]]）。而那个没被用到的 `_caller` 输入很要紧：它让证明只在由某一个地址提交时才有效，于是从内存池里抄走萨姆证明的机器人没法抢先使用它。

在链上，一个由电路生成的验证合约负责核对证明，一个小小的门禁合约加上应用逻辑：

```solidity
// fragment: Harbor's Cup gate on Base
interface IVerifier {
    function verify(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external view returns (bool);
}

contract HarborCupGate {
    IVerifier public immutable verifier;
    bytes32 public immutable ownersRoot;
    uint256 public constant CUTOFF = 20080927;
    bytes32 public constant APP_ID = keccak256("harbor-cup-2026");
    mapping(bytes32 => bool) public nullifierUsed;
    event Entered(address indexed player, bytes32 nullifier);
    error AlreadyEntered();
    error BadProof();

    constructor(IVerifier v, bytes32 root) {
        verifier = v;
        ownersRoot = root;
    }

    function enter(bytes calldata proof, bytes32 nf) external {
        if (nullifierUsed[nf]) revert AlreadyEntered();
        bytes32[] memory pub = new bytes32[](5);
        pub[0] = bytes32(CUTOFF);
        pub[1] = ownersRoot;
        pub[2] = APP_ID;
        pub[3] = nf;
        pub[4] = bytes32(uint256(uint160(msg.sender)));
        if (!verifier.verify(proof, pub)) revert BadProof();
        nullifierUsed[nf] = true;
        emit Entered(msg.sender, nf);
    }
}
```

检查的顺序遵循“先检查、再生效”的模式：先读废止符登记表，再验证，最后记录。合约从头到尾看不到出生日期、名字，也看不到持有船的那个钱包。

### ② 废止符：一人一次，跨应用无法关联

**应用级废止符**（application-scoped nullifier）是

$$
\text{nf} = H(\mathsf{sk} \,\|\, \text{appId})
$$

其中 \(\mathsf{sk}\) 是持有人的秘密（永不公开），\(\text{appId}\) 是应用或某个动作的公开名称，\(H\) 是哈希函数，\(\|\) 表示拼接。哈希的性质带来三条性质：

- **确定性**：同一个人用同一个应用，总会得到同一个 \(\text{nf}\)，所以第二次报名一查表就会被发现。
- **不可关联**：换一个 \(\text{appId}\)，输出就毫不相干，两个应用对比各自的列表也学不到任何东西。
- **隐藏性**：\(\text{nf}\) 不会泄露 \(\mathsf{sk}\)，而证明说明它确实是由承诺在树里的那个 \(\mathsf{sk}\) 算出来的。

> [!EXAMPLE] 萨姆的废止符（keccak256，教学秘密）
> 萨姆的身份秘密是教学值 `keccak256("crypto-path:sam-identity")`，公开可见，绝不要用于任何真实用途。它的承诺 \(H(\mathsf{sk})\) = `0x86906e6c…05ee4740`，是演示里船主树 8 个叶子之一，树根 `0xd90451a5…b70d5426`，路径 3 个哈希。
> - \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\) = `0x5fe7ef1f…b99e4edd`
> - \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-airdrop-s2"})\) = `0xc646e299…fd1d00e9`
>
> 第二次报名 Harbor 杯——哪怕换了一个钱包——会再次得到 `0x5fe7…4edd`，于是被拒绝。空投应用看到的是 `0xc646…00e9`，无法判断它和前者属于同一个人。

一次报名有多隐私？证明隐藏了萨姆是树里的*哪一个*成员，所以**匿名集**就是已登记的船主集合。Harbor 船至多 5,000 艘，也就是至多 5,000 个成员，匿名性为 \(\log_2 5{,}000 \approx 12.3\) 比特；登记的船主越少，就越低。[[privacy-problem]] 会把这件事量化清楚。

废止符做不到的是让一个人*唯一*。如果萨姆登记了两个承诺，萨姆在每个应用里就有两个废止符。唯一性必须来自签发方：一艘船一个承诺、一本护照一个、一次虹膜扫描一个——这正是 [[proof-of-personhood]] 要回答的问题。World ID 在大规模上使用这种废止符模式；它的 4.0 版（2026 年 4 月）改用一次性废止符，并支持密钥轮换与恢复。

::demo[zk-apps-nullifier]

### ③ 身份：护照、年龄核验、欧盟钱包与 World ID

零知识在区块链之外最大的实际用途，是证明来自政府证件的事实。

- **护照。** 现代护照带有一枚 NFC 芯片（ICAO 9303 标准），里面的数据——姓名、出生日期、国籍——被签发国哈希并签名。手机读取芯片，零知识电路核对这个国家的签名，再证明一个谓词，比如“年满 18 岁”或“不是某国公民”。**ZKPassport** 用 Noir 电路和 UltraHonk 证明器做这件事；它的应用约在 2025 年 6 月上线，Aztec Labs 于 2026 年 5 月 27 日收购了它。**Self**（Self Labs，前身是 OpenPassport）于 2025 年 2 月 25 日上线，2025 年 7 月与 Google Cloud 合作，2025 年 9 月加入印度的 Aadhaar；它宣称的“700 万”“800 万以上”用户是营销数字，很可能包含早期 Celo 时代的用户。
- **Google 钱包**于 2025 年 5 月 2 日加入零知识年龄证明，并于 2025 年 7 月 3 日开源了它的库 **longfellow-zk**。它证明的是关于 ECDSA 签名身份证件的事实，完全不用区块链。
- **欧盟。** 根据 eIDAS 2.0（2024 年 5 月 20 日生效），每个成员国必须在 2026 年底前提供欧盟数字身份钱包。欧盟的年龄核验蓝图（v1 为 2025 年 7 月，v2 为 2025 年 10 月）包含一个基于同一 Longfellow 方法的零知识选项，但把它标为可选、实验性的，以普通的签名证件作为后备。
- **World ID** 通过 World 的 Orb 扫描虹膜，证明“一个独一无二的真人”：据报道，截至 2026 年 7 月，完成 Orb 验证的超过 1,800 万人，网络成员 3,900 万，World ID 证明 4.75 亿次。肯尼亚、西班牙、葡萄牙、印度尼西亚和菲律宾的监管机构先后暂停或限制过它；[[proof-of-personhood]] 会权衡其中的取舍。

在每一种情形里，证明的可信度都取决于签发方的签名。一份护照证明说明的是*某个*国家的密钥签过这些数据；它无法说明拿着手机的人就是护照上的人——所以有些应用会加上人脸比对，被盗的证件也依然是个问题。

### ④ 来自网络的事实：zkEmail 与 zkTLS

关于你的大多数事实都存在普通网站上：银行余额、网约车评分、粉丝数。有两种技术能把它们变成可证明的凭证。

**zkEmail** 利用了一个事实：邮件服务商本来就用 **DKIM** 为发出的邮件签名——一个覆盖邮件头和正文的 RSA 签名，公钥公布在服务商的 DNS 记录里。电路核对这个签名，证明关于这封邮件的某个事实（“这个地址收到过某交易所发的收据”），同时隐藏其余内容。信任落在邮件服务器和公布在 DNS 里的密钥上。

**zkTLS** 更难，而难的原因很有启发。TLS 连接用的加密密钥，浏览器和服务器*双方*都知道，所以你录下的一份记录什么也证明不了：你完全可以用自己的密钥伪造它。必须有某样东西阻止用户伪造服务器那一半。现有三类方案：

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="三类 zkTLS：MPC 公证人、代理见证人、TEE">
<defs><marker id="zk-apps-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="20" y="20" width="120" height="44" rx="8" class="fx-hl"/><text x="80" y="47" text-anchor="middle" class="fx-t-b">用户</text>
<rect x="540" y="20" width="120" height="44" rx="8" class="fx-box2"/><text x="600" y="47" text-anchor="middle" class="fx-t-b">网站</text>
<line x1="140" y1="50" x2="536" y2="50" class="fx-line fx-dash" marker-end="url(#zk-apps-ah2)"/>
<text x="340" y="40" text-anchor="middle" class="fx-t-sm">TLS 会话：两端共享密钥，所以光有记录什么也证明不了</text>
<rect x="20" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="120" y="114" text-anchor="middle" class="fx-t-b">MPC（TLSNotary）</text>
<text x="120" y="136" text-anchor="middle" class="fx-t-sm">公证人通过 MPC</text>
<text x="120" y="154" text-anchor="middle" class="fx-t-sm">共同持有会话密钥；</text>
<text x="120" y="172" text-anchor="middle" class="fx-t-sm">不需要可信硬件</text>
<text x="120" y="194" text-anchor="middle" class="fx-t-bad">alpha；仅 TLS 1.2</text>
<rect x="240" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="340" y="114" text-anchor="middle" class="fx-t-b">代理（Reclaim）</text>
<text x="340" y="136" text-anchor="middle" class="fx-t-sm">见证人转发加密流量，</text>
<text x="340" y="154" text-anchor="middle" class="fx-t-sm">并为用户的主张</text>
<text x="340" y="172" text-anchor="middle" class="fx-t-sm">签名</text>
<text x="340" y="194" text-anchor="middle" class="fx-t-bad">信任：见证人不合谋</text>
<rect x="460" y="90" width="200" height="120" rx="10" class="fx-box"/>
<text x="560" y="114" text-anchor="middle" class="fx-t-b">TEE</text>
<text x="560" y="136" text-anchor="middle" class="fx-t-sm">会话在经过远程证明的</text>
<text x="560" y="154" text-anchor="middle" class="fx-t-sm">硬件里运行，由它</text>
<text x="560" y="172" text-anchor="middle" class="fx-t-sm">报告看到了什么</text>
<text x="560" y="194" text-anchor="middle" class="fx-t-bad">信任：芯片厂商</text>
</svg>
<figcaption>图 2 · 各类 zkTLS 的区别只在于*由谁*阻止用户伪造服务器那一半对话。每一类里，随后都由一份零知识证明从响应中披露一个事实（余额高于某个门槛、账户注册满多久），隐藏其余一切。</figcaption>
</figure>

- **基于 MPC**（以太坊基金会隐私团队的 TLSNotary，以及 DECO）：公证人通过多方计算与用户共同持有会话密钥，谁也无法单独伪造。TLSNotary 不需要可信硬件；它更便宜的代理模式假设网络路径没被劫持。它只支持 TLS 1.2，仍是 alpha 版（v0.1.0-alpha.15，2026 年 5 月）。
- **基于代理**（Reclaim、zkPass）：一个**见证人**（attestor）转发加密流量，看到是哪个服务器在回答，再为用户的主张签名。它假设见证人诚实、不与服务器合谋。
- **基于 TEE**：会话在可信硬件里运行，由硬件证明它观察到了什么——用对芯片厂商的信任换掉密码学（见 [[confidential-compute]]）。

### ⑤ 关于链的证明：协处理器、轻客户端、储备与投票

智能合约只能读取当前状态，而且只能便宜地读一小部分。**零知识协处理器**（ZK coprocessor）在链下读取链的历史，在上面做计算（“萨姆在过去 30 天里一直持有至少 1,000 HBR”“这个地址在 HBR/USDC 池里交易过 10 次”），再把答案连同一份合约能核对的证明一起交回来。Axiom 开创了这个方向，并在 2024 年 12 月转向打造 OpenVM zkVM；Brevis 把协处理器和它的 Pico zkVM 结合起来；Lagrange 运营一个证明者网络和一款 zkML 产品。每一种情形里，证明都是一份 zkVM 或电路证明，说的是“链上承诺过的数据就是这么说的”（见 [[zkvms]]）。

**轻客户端与跨链桥。** Helios（a16z）让钱包能对照以太坊的同步委员会，核对一个不可信 RPC 的回答；SP1 Helios 在 zkVM 里证明这些同步委员会的更新，于是另一条链上的*合约*也能跟随以太坊的共识。这就是 [[bridges]] 里“轻客户端 / ZK”那一行。信任从委员会挪到了代码上，而代码也会出错：2026 年 4 月的 Hyperbridge 攻击源于证明*验证*环节的一个漏洞，在以太坊一侧凭空铸出约 10 亿枚 DOT（约 250 万美元）。

**储备证明。** 交易所可以公布一棵客户余额的 Merkle 求和树（见 [[custody]]），并用零知识证明总负债低于它的链上资产、每笔余额都非负，同时每位客户都能核对自己被包含在内——却不公开任何人的余额。

**隐私投票。** 在 MACI（出自以太坊基金会的隐私团队）这样的设计里，投票者把选票加密发给一个协调人，协调人在链下计票，再发布一份零知识证明，说明公布的结果是有效选票的正确计票。协调人能看到选票，却伪造不了计数；投票者也无法向贿选者证明自己投了什么，因为之后的一条加密消息可以改掉他们的票。

### ⑥ 局限、成本与现状（2026）

链上验证如今很便宜。一份约 30 万 Gas 的 PLONK 类证明，成本是

$$
c_{\text{验证}} = g_{\text{验证}} \times p
$$

其中 \(g_{\text{验证}}\) 是验证合约的 Gas，\(p\) 是 Gas 价格：在 Base 上按 0.012 gwei，\(300{,}000 \times 0.012 = 3{,}600\) gwei，按每 ETH 2,700 美元的示意价约为 \(\$0.0097\)；在 L1 平静期按 0.074 gwei，是 \(22{,}200\) gwei \(\approx \$0.060\)。真正的难处在别的地方。

> [!WARN] 零知识凭证解决不了的事
> - **签发方是被信任的。** 证明说明的是某把密钥签过这些数据，而不是数据为真，也不是拿手机的人就是证件的主人。被盗或重复的证件一样能通过。
> - **电路会有漏洞。** zkSecurity 的 zkbugs 目录收录了 139 个可复现的电路漏洞；2026 年 8 月，Aztec 披露了一个严重的证明系统缺陷。门禁的可靠性，取决于它的电路和验证合约。
> - **元数据会泄露。** 提交证明的那笔交易有发送方、Gas 付款方、时间戳和 IP 地址。如果萨姆从持有船的钱包给一个新地址打钱，关联就又回来了。中继者和代付方（见 [[account-abstraction]]）有帮助，细心的习惯帮助更大。
> - **吊销与体验。** 过期或被吊销的凭证需要电路能检查的吊销列表；在手机上生成证明，也必须足够快、足够易懂，普通用户才会用。

> [!FACT] 零知识应用现状（截至 2026 年 9 月）
> - 基于护照和身份证件的证明已经上线（ZKPassport，现属 Aztec；Self；Google 钱包的年龄证明）；欧盟的零知识年龄核验选项仍是实验性的，欧盟身份钱包要在 2026 年底前到位。
> - World ID 报告完成 Orb 验证的超过 1,800 万人（2026 年 7 月）；zkTLS 以代理形式上线（Reclaim），MPC 形式仍是 alpha（TLSNotary）。
> - 协处理器和零知识轻客户端都跑在 zkVM 上；2026 年造成损失的漏洞出在证明验证和证明系统上，而不在底层数学上。

> [!REMI] 萨姆走进 Harbor 杯
> 萨姆从持有船的钱包登记一个承诺，在手机上用身份凭证证明“不晚于 2008-09-27 出生”，再通过 Harbor 的代付方、从一个新地址提交证明——这样就不必从一个已知钱包往新地址打 ETH。Base 上的门禁花约 30 万 Gas（不到一美分）核对证明，记下废止符 `0x5fe7…4edd`，发出 `Entered` 事件。雷米知道：一位合格的玩家报了名，只报了一次。没有船、或者只有 15 岁凭证的马洛里，根本造不出证明。

## @analogy
想想**夜店门口的查证件**，然后把它重新设计一遍。今天，保安接过你的驾照，上面的一切都看了个遍：姓名、住址、确切生日、证件号；门上方的摄像头还录下了你的脸。而保安需要的，只是一个比特：“满 18 岁了吗”。

现在想象门边有一台密封的机器，由独立实验室制造并检验过。你插入驾照；机器核对政府的防伪标（签发方的签名），在内部读取出生日期，亮起绿灯或红灯。它还在你手背上盖一个隐形墨水的戳，只有这家店的灯能照出来，而戳的图案对你*和这家店*是独一无二的。如果你出去再想冒充第二个人进来、多领一杯免费饮料，灯一照就会显示一个见过的图案。到了街对面那家店，你手上的东西它们的灯一个也认不出，所以两家店没法对比谁来过。绿灯就是零知识证明，只认本店的戳就是废止符。

这个类比也照出了局限。机器的诚实程度，取决于它的设计和检验它的实验室：电路漏洞就是一台会对错误证件亮绿灯的机器。防伪标证明驾照是真的，不证明它是你的。而门上方的摄像头仍在工作：零知识证明藏起了凭证的内容，却藏不住承载它的那笔交易的 IP 地址、钱包和时间。

## @misconceptions
- **“零知识身份证明证明了我就是我所说的那个人。”** —— 它证明的是：某个签发方签过一些满足某条规则的数据。拿手机的人是不是证件上的人，是另一个问题（人脸比对、活体检测）。
- **“废止符让每个人都独一无二。”** —— 它让每个*秘密*在每个应用里只能用一次。一个人登记了两个秘密，就有两个废止符；唯一性必须来自签发方或某种人格证明方案。
- **“零知识身份离不开区块链。”** —— Google 钱包的年龄证明和欧盟实验性的零知识选项都不用链。区块链只是验证方的一种：公开的、自动的那种。
- **“zkTLS 能毫无信任地证明任何网站说过任何话。”** —— 因为 TLS 密钥两端共享，每种 zkTLS 设计都要加一方来防止伪造：MPC 公证人、代理见证人或可信硬件。你信任的就是这一方。
- **“数据一旦进了零知识证明，我就匿名了。”** —— 证明藏起了凭证的内容；承载它的交易仍会暴露发送方、Gas 付款方、时间，往往还有 IP 地址。而且匿名集只和你所证明属于的那个群体一样大。

## @takeaways
- 大多数零知识应用都遵循同一个模式：签发方为事实签名，持有人在自己的设备上证明关于它们的谓词，验证方核对证明、只学到一个比特。
- 基于 Merkle 的选择性披露能公开选定的字段，却会泄露一个可关联的根，而且不公开数值就证明不了谓词；零知识能证明关于隐藏字段的谓词。
- 应用级废止符 \(\text{nf} = H(\mathsf{sk} \,\|\, \text{appId})\) 在一个应用内阻止重复使用，跨应用又无法关联；唯一性本身必须来自签发方。
- 2026 年已上线的用途：护照与年龄证明（ZKPassport、Self、Google 钱包）、World ID、zkEmail、zkTLS（代理形式已上线，MPC 形式为 alpha）、协处理器与零知识轻客户端。
- 在 Base 上验证花不到一美分；真正的局限是对签发方的信任、电路与验证合约的漏洞、元数据泄露和易用性。

## @quiz
1. 萨姆只公开 Merkle 承诺凭证里的出生日期字段及其 Merkle 证明，以此证明“年满 18 岁”。还剩下什么问题，是零知识证明能解决的？
   - [ ] Merkle 证明无法说明这个字段属于那份签过名的凭证
   - [x] 确切的出生日期被公开了，而且凭证的根和签名在每个验证方那里都一样，到访记录可以被串起来
   - [ ] 没有其他字段，就核对不了签发方的签名
   - [ ] Merkle 证明太大，放不上 Base
   > Merkle 披露完全能证明包含关系，但它亮出了数值本身，还带着一个不变的、可关联的标识。零知识证明私下做同样的包含与签名检查，只透露谓词的结果。
2. Harbor 的门禁为什么记录 \(\text{nf} = H(\mathsf{sk} \,\|\, \text{"harbor-cup-2026"})\)，而不是报名者的钱包地址？
   - [ ] 因为钱包地址不能存进 mapping
   - [ ] 因为废止符比地址短
   - [x] 因为同一个秘密在这个应用里会得到同一个废止符（无论从哪个钱包都挡得住重复报名），同时不透露任何能关联到钱包或其他应用的信息
   - [ ] 因为废止符加密了报名者的年龄
   > 钱包创建起来很便宜，记录钱包挡不住重复报名，还会暴露玩家。废止符绑定的是承诺在船主树里的那个秘密，换一个应用 ID 就完全变样。
3. 萨姆在 Harbor 杯和一个 Harbor 空投应用里用了同一个秘密。两个应用对比各自的废止符列表，能知道什么？
   - [ ] 萨姆两个都用了，因为两个废止符有相同的前缀
   - [ ] 萨姆的秘密，把两个废止符相减就行
   - [ ] 萨姆持有船的那个钱包
   - [x] 什么也不知道：不同应用 ID 下的哈希看起来毫不相干
   > 在秘密 \(\mathsf{sk}\) 保密的前提下，\(H(\mathsf{sk} \,\|\, \text{appId})\) 对每个应用 ID 都表现得像一个随机值；没有 \(\mathsf{sk}\)，谁也没法把 `0x5fe7…4edd` 和 `0xc646…00e9` 联系起来。
4. 为什么 zkTLS 需要公证人、代理见证人或可信硬件，而 zkEmail 不需要？
   - [x] 因为 TLS 会话的两端共享加密密钥，用户可以伪造记录；而 DKIM 是只有邮件服务器才能产生的签名
   - [ ] 因为网站会拒绝来自零知识证明者的连接
   - [ ] 因为 TLS 用的哈希函数电路处理不了
   - [ ] 因为电子邮件总是不加密的
   > DKIM 签名是可公开核验的来源证明。TLS 不提供这样的签名：它的对称密钥用户也知道，所以必须有第三方阻止用户凭空编出服务器那一半对话。
5. 门禁把 `msg.sender` 作为证明的一个公开输入。这防住了什么攻击？
   - [ ] 马洛里把萨姆的承诺拿到另一棵树里重用
   - [ ] 马洛里算出萨姆的废止符
   - [ ] 马洛里证明一个假的年龄
   - [x] 机器人从内存池里抄走萨姆的有效证明，用自己的地址抢先提交
   > 没有这层绑定，证明就是一张不记名票据：谁先让它上链，谁就用掉了萨姆的废止符。把 `msg.sender` 放进陈述之后，证明只在由萨姆选定的地址发送时才有效。
6. 一个零知识护照应用用一枚真实的护照芯片证明“年满 18 岁”。这份证明*没有*确立什么？
   - [ ] 签发国的密钥签过这些数据
   - [ ] 里面的出生日期满足规则
   - [x] 拿着手机的人就是护照的主人
   - [ ] 数据在签名之后没有被改动过
   > 电路核对了国家的签名和谓词。持有权是另一个问题：借来的或偷来的护照同样能生成有效证明——所以有些应用会加人脸比对，而对签发方的信任始终是地基。

## @further
- [ZKPassport 文档](https://docs.zkpassport.id/faq) —— 护照芯片、Noir 电路和设备端证明怎样组合在一起。
- [Google：为年龄核验开放零知识证明技术](https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/) —— longfellow-zk 的发布及其设计目标。
- [google/longfellow-zk](https://github.com/google/longfellow-zk) —— Google 钱包零知识年龄证明背后的开源库。
- [TLSNotary 常见问题](https://tlsnotary.org/docs/faq/) —— TLS 为什么需要公证人，MPC 与代理模式的区别，以及目前的局限。
- [zkEmail：DKIM 验证](https://docs.zk.email/architecture/dkim-verification) —— 邮件服务商的签名怎样变成一份零知识凭证。
- [欧盟年龄核验蓝图：零知识证明附录](https://ageverification.dev/av-doc-technical-specification/docs/annexes/annex-B/annex-B-zkp/) —— 欧盟可选的零知识模式是怎样规定的。

## @next
萨姆的报名什么都没透露，可萨姆在 Base 上的日常付款依然透露一切：每一笔转账、每一笔余额、每一个交易对手，永远对任何人公开。一个陌生人能从公开账本上看出多少？这为什么要紧？[[privacy-problem]] 以一场链上分析游戏，开启关于隐私的这一阶段。
