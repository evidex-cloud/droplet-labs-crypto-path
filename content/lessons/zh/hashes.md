---
id: hashes
prereqs: what-is-blockchain, wallets-keys, staying-safe
demo: hashes
---

# 哈希函数：数据的指纹

## @hook
哈希函数能把任何数据——一个单词，或者一个 2 GB 的游戏安装包——变成一枚 32 字节的指纹。改动一个字符，指纹的 256 位里大约一半会翻转；而地球上没有人能找到两份指纹相同的不同输入。加密世界里几乎每一句“这没被改过”，都靠这一件工具撑着。

## @bridge
在 [[staying-safe]] 里，马洛里的招数是长得很像的地址和假的 permit。下一招更安静：一个下载站，提供被动过手脚的 Harbor（港湾）安装包。要识破它，玩家需要一种办法确认：数据到手时和发出时一模一样。其实你已经见过这件工具，只是还没正式认识：[[what-is-blockchain]] 用哈希把区块串成链，[[wallets-keys]] 里雷米的地址，就是一个 Keccak-256 哈希的后 20 个字节。这一课把这件工具拆开来看。这一课落在第 ② 个观念：验证——核对必须便宜，而且不需要信任任何人。

## @intuition
把哈希函数（hash function）想成一台机器：顶上一个投入口，正面一块显示屏。你投进去任意一串字节——一句话、一张照片、一整个区块的交易——屏幕上就显示一个固定长度的数。以太坊用的这台机器叫 **Keccak-256**，它给出的数有 256 位，写成 64 个十六进制字符：

- `keccak256("Sam pays Remi 25 USDC")` = `0x3455e8cc…f468064e`
- `keccak256("Sam pays Remi 26 USDC")` = `0x0d0ed690…1cf8a48a`

只改了一个数字，两个输出却看上去毫不相干：256 位里有 134 位不同。这种表现叫**雪崩效应**（avalanche effect），它是一个好的哈希函数作出的五个承诺之一：

1. **确定性。** 同样的输入，永远得到同样的输出，在任何电脑上、任何时候都一样。
2. **长度固定。** 投进 10 个字节还是 10 GB，出来都是 32 字节。
3. **单向。** 从输出倒推不出输入，只能一个一个猜输入、逐个哈希去比对。
4. **抗碰撞。** 没有人能找到两个不同的输入，让它们的输出相同。
5. **雪崩。** 输入的一点点改动，会让大约一半的输出位改变，而且改哪些位看起来完全随机。

第五个承诺，是真正的哈希和“自制校验和”的分水岭。把我们那句话的每个字节的数值加起来，也能得到一个短小的“指纹”：1,665。可是把两个数字对调——写成“52 USDC”而不是“25 USDC”——字节之和仍然是 1,665。这种校验和能抓住手误，却挡不住存心作弊的人。

<figure>
<svg viewBox="0 0 680 260" role="img" aria-label="两个数字对调时，字节求和发生碰撞，Keccak-256 不会">
<defs><marker id="hashes-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="24" class="fx-t-b">输入</text><text x="300" y="24" class="fx-t-b">字节求和</text><text x="448" y="24" class="fx-t-b">Keccak-256</text>
<rect x="20" y="40" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="65" text-anchor="middle" class="fx-t fx-mono">Sam pays Remi 25 USDC</text>
<rect x="20" y="120" width="200" height="40" rx="8" class="fx-box"/><text x="120" y="145" text-anchor="middle" class="fx-t fx-mono">Sam pays Remi 52 USDC</text>
<line x1="220" y1="60" x2="290" y2="60" class="fx-line" marker-end="url(#hashes-ah)"/><line x1="220" y1="140" x2="290" y2="140" class="fx-line" marker-end="url(#hashes-ah)"/>
<rect x="294" y="40" width="120" height="40" rx="8" class="fx-bad"/><text x="354" y="65" text-anchor="middle" class="fx-t-b">1,665</text>
<rect x="294" y="120" width="120" height="40" rx="8" class="fx-bad"/><text x="354" y="145" text-anchor="middle" class="fx-t-b">1,665</text>
<line x1="414" y1="60" x2="440" y2="60" class="fx-line-muted fx-dash"/><line x1="414" y1="140" x2="440" y2="140" class="fx-line-muted fx-dash"/>
<rect x="444" y="40" width="220" height="40" rx="8" class="fx-ok"/><text x="554" y="65" text-anchor="middle" class="fx-t fx-mono">0x3455e8cc…f468064e</text>
<rect x="444" y="120" width="220" height="40" rx="8" class="fx-ok"/><text x="554" y="145" text-anchor="middle" class="fx-t fx-mono">0xaa8fe0fc…dcc7837c</text>
<text x="354" y="186" text-anchor="middle" class="fx-t-bad">输出相同：碰撞</text>
<text x="554" y="186" text-anchor="middle" class="fx-t-ok">256 位中 125 位不同</text>
<rect x="20" y="210" width="640" height="36" rx="8" class="fx-box2"/>
<text x="340" y="233" text-anchor="middle" class="fx-t-sm">校验和只能抓住意外；密码学哈希还能挡住存心作弊的人。</text>
</svg>
<figcaption>图 1 · 两个数字一对调，简单的字节求和纹丝不动（两次都是 1,665），伪造者就能钻这个空子。Keccak-256 却把同样的对调变成毫不相干的输出：256 位里翻转了 125 位。两个哈希都由课程引擎现算。</figcaption>
</figure>

> [!THINK] 哈希只有 \(2^{256}\) 种可能的输出，可能的输入却有无穷多个。所以一定存在两个哈希相同的输入。为什么这不成问题？
> 先猜，再点开答案。
> ---
> “存在”不等于“找得到”。碰撞肯定存在（鸽子比鸽笼多，总有两只挤一个笼），但已知最好的找法，是哈希大约 \(2^{128}\) 个随机输入。就算每秒算十亿亿（\(10^{18}\)）次，也要约 10 万亿年。“抗碰撞”的意思是“没人找得到”，不是“一个都没有”。

> [!REMI] 核对下载文件
> 马洛里在 [[staying-safe]] 里搞的假空投页面是一个警告：仿冒一个真网站几乎不花钱。从现在起，工作室在每个下载链接旁边都公布这个版本的 SHA-256 指纹。演示里我们用一段简短的替代文本代替真正 2 GB 的安装包：`SHA-256("Harbor early-access build 0.9.0")` = `0x45c1f297…2ef9f3d3`。玩家的电脑把下载到的文件哈希一遍，和公布的值比对。马洛里哪怕只改了一个字节，结果也和公布的值毫无相似之处：换成 0.9.1 的文本，256 位里就有 138 位不同。还剩一个隐患，它引出了下一课：玩家必须从一个马洛里改不了的地方拿到这枚指纹本身。

哈希在以太坊里到处默默干活：地址、交易 ID、区块之间的链接、函数选择器、存储位置，还有把整个状态浓缩起来的那些树。记住上面五个承诺，这些用法就都成了同一个想法在不同地方的应用。

这一课拆成六块：

- ① 哈希函数到底承诺了什么，每种攻击要花多大代价
- ② SHA-256 与 Keccak-256：两种设计，以及“SHA-3”陷阱
- ③ 生日界：为什么是 256 位
- ④ 暴力破解算给你看：原像、靓号地址、工作量证明
- ⑤ 哈希住在以太坊的哪些地方
- ⑥ 现状（2026 年）：被攻破的哈希、量子计算机、什么是安全的

## @mechanics

### ① 哈希函数到底承诺了什么

严格地说，哈希函数把任意长度的字节串映射成恰好 \(n\) 位的串：

$$
H : \{0,1\}^{*} \longrightarrow \{0,1\}^{n}, \qquad n = 256 \text{（SHA-256 与 Keccak-256）}
$$

其中 \(\{0,1\}^{*}\) 表示“任意长度的比特串”，\(\{0,1\}^{n}\) 表示“恰好 \(n\) 位的比特串”。“难以倒推”被精确地表述为三种攻击游戏。每种游戏要求攻击者找到某样东西；安全强度，就是已知最好的攻击需要算多少次哈希：

| 攻击 | 已知 | 要找 | 通用代价 |
|---|---|---|---|
| 原像攻击 | 一个输出 \(y\) | 任意 \(x\)，使 \(H(x) = y\) | \(2^{n}\) |
| 第二原像攻击 | 一个输入 \(x\) | 另一个 \(x'\)，使 \(H(x') = H(x)\) | \(2^{n}\) |
| 碰撞攻击 | 什么都没有 | 任意一对 \(x \ne x'\)，使 \(H(x) = H(x')\) | \(2^{n/2}\) |

\(n = 256\) 时，三者分别是 \(2^{256}\)、\(2^{256}\) 和 \(2^{128}\)。马洛里的假安装包属于**第二原像**问题：马洛里必须做出一个*不同*的文件，让它的 SHA-256 与雷米的版本*相同*。碰撞游戏看起来差不多，对攻击者却容易得多，因为两个输入都可以自己挑；第 ③ 部分会解释为什么差距恰好是一个平方根。

实践中还有两条性质很重要。**伪随机性：**每个输出位看上去都像一次公平的抛硬币，所以密码学家常把哈希建模成“随机预言机”（random oracle）——一个理想化的函数，对每个新问题都用新鲜的随机比特作答。**只有猜不到的输入才藏得住：**如果输入只是少数几个候选之一（“是”或“否”、一个四位数 PIN、一个小于 10,000 的金额），攻击者把每个候选都哈希一遍、逐个比对就行。这正是 [[commitments]] 要加一个随机“盐”（salt）的原因。

### ② SHA-256 与 Keccak-256：两种设计，以及“SHA-3”陷阱

**SHA-256**（由美国国家安全局设计，NIST 于 2002 年标准化，现行标准为 FIPS 180-4）是一种 **Merkle–Damgård** 结构的哈希。它先把消息填充到 64 字节的整数倍，再把数据块一个一个喂给压缩函数，每块经过 64 轮运算更新一个 256 位的内部状态。最后的状态*就是*输出。比特币把它连用两次来算区块和交易的 ID；以太坊的共识层用它构建自己的数据结构，执行层则在地址 `0x02` 提供它作为预编译合约。

这种设计有一个出名的怪癖：**长度扩展**（length extension）。因为输出就等于内部状态，任何人只要知道 \(H(\text{秘密} \,\|\, m)\) 和秘密的长度，就能算出 \(H(\text{秘密} \,\|\, m \,\|\, \text{填充} \,\|\, m')\)，而不需要知道秘密本身。它会破坏“把秘密和消息拼起来哈希”这种天真的认证方式，HMAC 就是为此而生的。

**Keccak-256** 是一块**海绵**（sponge）。它的状态有 1,600 位：1,088 位（136 字节）的“速率”部分，和 512 位藏起来的“容量”部分。消息每次吸收 136 字节：先异或进速率部分，再用 24 轮 Keccak-f 置换把整个状态彻底搅乱；最后从中挤出前 256 位作为输出。容量部分的比特永远不会输出，所以海绵结构没有长度扩展的问题。

<figure>
<svg viewBox="0 0 680 230" role="img" aria-label="Merkle–Damgård 链与海绵结构的对比">
<defs><marker id="hashes-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="20" y="22" class="fx-t-b">SHA-256（Merkle–Damgård）</text>
<rect x="20" y="40" width="70" height="36" rx="6" class="fx-box2"/><text x="55" y="63" text-anchor="middle" class="fx-t-sm">IV</text>
<rect x="140" y="40" width="70" height="36" rx="6" class="fx-hl"/><text x="175" y="63" text-anchor="middle" class="fx-t-b">f</text>
<rect x="260" y="40" width="70" height="36" rx="6" class="fx-hl"/><text x="295" y="63" text-anchor="middle" class="fx-t-b">f</text>
<rect x="380" y="40" width="120" height="36" rx="6" class="fx-ok"/><text x="440" y="63" text-anchor="middle" class="fx-t-sm">状态 = 输出</text>
<line x1="90" y1="58" x2="136" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="210" y1="58" x2="256" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="330" y1="58" x2="376" y2="58" class="fx-line" marker-end="url(#hashes-ah2)"/>
<text x="175" y="98" text-anchor="middle" class="fx-t-sm">数据块 1（64 B）</text><text x="295" y="98" text-anchor="middle" class="fx-t-sm">数据块 2（64 B）</text>
<text x="520" y="63" class="fx-t-bad">长度扩展</text>
<text x="20" y="136" class="fx-t-b">Keccak-256（海绵结构）</text>
<rect x="20" y="150" width="140" height="28" rx="6" class="fx-hl"/><text x="90" y="169" text-anchor="middle" class="fx-t-sm">速率 1,088 位</text>
<rect x="20" y="180" width="140" height="28" rx="6" class="fx-box2"/><text x="90" y="199" text-anchor="middle" class="fx-t-sm">容量 512 位</text>
<rect x="200" y="150" width="90" height="58" rx="6" class="fx-blue"/><text x="245" y="184" text-anchor="middle" class="fx-t-b">Keccak-f</text>
<rect x="330" y="150" width="140" height="28" rx="6" class="fx-hl"/><text x="400" y="169" text-anchor="middle" class="fx-t-sm">吸收下一块</text>
<rect x="330" y="180" width="140" height="28" rx="6" class="fx-box2"/><text x="400" y="199" text-anchor="middle" class="fx-t-sm">藏起来，永不输出</text>
<rect x="510" y="150" width="150" height="28" rx="6" class="fx-ok"/><text x="585" y="169" text-anchor="middle" class="fx-t-sm">挤出 256 位</text>
<line x1="160" y1="179" x2="196" y2="179" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="290" y1="179" x2="326" y2="179" class="fx-line" marker-end="url(#hashes-ah2)"/><line x1="470" y1="164" x2="506" y2="164" class="fx-line" marker-end="url(#hashes-ah2)"/>
</svg>
<figcaption>图 2 · SHA-256 在 64 字节的数据块上串起一个压缩函数，最后的状态就是输出。Keccak-256 把 136 字节的数据块吸收进 1,600 位的状态，并始终藏起其中 512 位，所以它没有长度扩展的弱点。</figcaption>
</figure>

**SHA-3 陷阱。** Keccak 在 2012 年赢得了 NIST 的 SHA-3 竞赛。NIST 在 2015 年发布 SHA-3 标准（FIPS 202）时改了填充规则：一个用来区分用途的字节，从 Keccak 原版的 `0x01` 改成了 `0x06`。以太坊在那之前就已经采用了原版 Keccak，所以**以太坊的“SHA3”不是 FIPS 标准里的 SHA-3**。Solidity 早年的 `sha3()` 函数后来改名为 `keccak256()`（这个别名在 0.5.0 版被删除），操作码 `0x20` 现在通常也叫 `KECCAK256` 而不是 `SHA3`。拿空字符串一比就清楚了：

| 函数 | 空字符串的哈希 |
|---|---|
| Keccak-256（以太坊） | `0xc5d24601…5d85a470` |
| SHA3-256（FIPS 202） | `0xa7ffc6f8…80f8434a` |
| SHA-256 | `0xe3b0c442…7852b855` |

```python
import hashlib
hashlib.sha3_256(b"").hexdigest()   # FIPS 202 SHA3-256, NOT Ethereum's
# 'a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a'
```

> [!WARN] 用对函数库
> Python 的 `hashlib.sha3_256`，以及许多其他语言里名叫“SHA3”的函数，实现的都是 FIPS 202。把以太坊的数据交给它们，每一个函数选择器、地址和签名摘要都会算错。请用明确写着“Keccak-256”的库（例如 viem 或 ethers 里的 `keccak256`，Foundry 里的 `cast keccak`）。

### ③ 生日界：为什么是 256 位

为什么找碰撞只要 \(2^{n/2}\) 的工作量，而找原像要 \(2^{n}\)？答案是生日悖论。一个房间里有 23 个人时，*某两个人*同一天生日的概率就已经约为 50%，因为 23 个人能组成 \(23 \times 22 / 2 = 253\) 对，每一对都是一次新的机会。对 \(k\) 个随机的 \(n\) 位哈希：

$$
\Pr[k \text{ 个哈希中出现碰撞}] \approx 1 - e^{-k^{2}/2^{\,n+1}}
$$

其中 \(k\) 是算过哈希的输入个数，\(n\) 是输出的位数（于是共有 \(2^{n}\) 种可能的输出），\(e \approx 2.718\)。令概率等于二分之一，解出 \(k\)：

$$
k_{50\%} \approx \sqrt{2 \ln 2}\,\cdot 2^{n/2} \approx 1.18 \times 2^{n/2}
$$

> [!EXAMPLE] 三种尺寸的“生日”
> - **生日本身**（把 \(2^{n}\) 换成 365 天，\(k = 23\)）：\(1 - e^{-529/730} = 1 - e^{-0.725} \approx 0.52\)。精确答案是 0.507，近似公式相当准。
> - **函数选择器**（\(n = 32\)，哈希的前 4 个字节）：\(k_{50\%} \approx 1.18 \times 2^{16} \approx 77{,}000\) 个随机函数名。所以选择器撞车是真实存在的，而且有人专门制造过（见 [[abi-calldata]]）。
> - **完整的 Keccak-256**（\(n = 256\)）：\(k_{50\%} \approx 1.18 \times 2^{128} \approx 4 \times 10^{38}\) 个哈希。没有人算得完这么多。

在一个被截短的哈希上亲手跑一遍这个攻击。位数每多 4 位，工作量只乘 4，而不是 16：

::demo[hashes-birthday]

这也是密码学家谈论**安全位数**的原因：256 位的哈希提供 128 位的抗碰撞强度，而 128 位正是今天任何打算长期使用的系统的标准。160 位的哈希（SHA-1、RIPEMD-160）只有 80 位的抗碰撞强度——第 ④ 部分会让你看到这意味着什么。

### ④ 暴力破解算给你看

没有捷径时，攻击者只能一个一个地试。所需时间就是工作量除以速度：

$$
t = \frac{2^{b}}{R}
$$

其中 \(2^{b}\) 是攻击需要计算的哈希次数（\(b\) 就是它的安全位数），\(R\) 是攻击者每秒能算的哈希次数。我们故意取一个荒唐的 \(R = 10^{18}\) 次/秒，远超今天任何一个机构的能力：

> [!EXAMPLE] \(2^{128}\) 到底有多长？
> \(2^{128} \approx 3.4 \times 10^{38}\) 次哈希，按每秒 \(10^{18}\) 次，需要 \(3.4 \times 10^{20}\) 秒 \(\approx 1.08 \times 10^{13}\) 年——约是宇宙年龄的 781 倍。换成 80 位，同一台机器只要 \(2^{80}/10^{18} \approx 1.2 \times 10^{6}\) 秒，**大约两周**。“被攻破”和“安全”之间，差的就是这一截。

**部分原像很便宜——有时是故意的，有时是意外。**有时攻击者只需要输出的一部分对上。[[staying-safe]] 里马洛里的“地址投毒”，用的就是“磨”出来的靓号地址，它的首 4 位和末 4 位都和一个真实地址相同：每个十六进制字符是 4 位，所以只需 \(16^{8} = 2^{32} \approx 4.3 \times 10^{9}\) 次尝试——在消费级硬件上几秒到几分钟（按假设的每秒 \(10^{9}\) 次，约 4 秒）。要把 40 个字符全部对上，则需要 \(16^{40} = 2^{160} \approx 1.5 \times 10^{48}\) 次尝试，按每秒 \(10^{18}\) 次约 \(4.6 \times 10^{22}\) 年。**永远核对完整的地址，不要只看首尾。**

工作量证明正是有意利用了同一笔账。比特币矿工寻找一个区块头，让它的两次 SHA-256 结果低于某个目标值；如果目标要求开头有 \(b\) 个零比特，每次尝试成功的概率是 \(2^{-b}\)，全网平均每个区块需要约 \(2^{b}\) 次尝试。“难度”不过是一次部分原像搜索上的旋钮（细节见姊妹课程 [Satoshi Path · 聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/)；以太坊已经用权益证明取代了它，见 [[pow-pos]]）。

### ⑤ 哈希住在以太坊的哪些地方

只要留心，你会发现 Keccak-256 遍布执行层：

<figure>
<svg viewBox="0 0 680 336" role="img" aria-label="Keccak-256 在以太坊中的用途">
<rect x="250" y="130" width="180" height="50" rx="10" class="fx-fill-orange"/><text x="340" y="160" text-anchor="middle" class="fx-t-inv">keccak256(·)</text>
<rect x="10" y="10" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="29" class="fx-t-b">地址</text><text x="20" y="47" class="fx-t-sm">H(公钥) 的后 20 字节</text>
<rect x="10" y="80" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="99" class="fx-t-b">交易哈希</text><text x="20" y="117" class="fx-t-sm">H(原始交易) = 0x9116…e632</text>
<rect x="10" y="150" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="169" class="fx-t-b">区块哈希</text><text x="20" y="187" class="fx-t-sm">H(区块头) → 下一块的 parentHash</text>
<rect x="10" y="220" width="210" height="46" rx="8" class="fx-box"/><text x="20" y="239" class="fx-t-b">树根</text><text x="20" y="257" class="fx-t-sm">状态、交易、收据</text>
<rect x="460" y="10" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="29" class="fx-t-b">函数选择器</text><text x="470" y="47" class="fx-t-sm">H(函数签名) 的前 4 字节</text>
<rect x="460" y="80" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="99" class="fx-t-b">事件 topic0</text><text x="470" y="117" class="fx-t-sm">H(事件签名)</text>
<rect x="460" y="150" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="169" class="fx-t-b">存储插槽</text><text x="470" y="187" class="fx-t-sm">mapping：H(键 ‖ 槽号)</text>
<rect x="460" y="220" width="210" height="46" rx="8" class="fx-box"/><text x="470" y="239" class="fx-t-b">合约地址</text><text x="470" y="257" class="fx-t-sm">H(RLP(发送者, nonce)) 后 20 B</text>
<rect x="130" y="284" width="200" height="46" rx="8" class="fx-box2"/><text x="140" y="303" class="fx-t-b">你签的是什么</text><text x="140" y="321" class="fx-t-sm">H(前缀 ‖ 消息)</text>
<rect x="350" y="284" width="200" height="46" rx="8" class="fx-box2"/><text x="360" y="303" class="fx-t-b">承诺</text><text x="360" y="321" class="fx-t-sm">H(值 ‖ 盐)</text>
<line x1="220" y1="33" x2="262" y2="130" class="fx-line-muted"/><line x1="220" y1="103" x2="250" y2="142" class="fx-line-muted"/><line x1="220" y1="173" x2="250" y2="165" class="fx-line-muted"/><line x1="220" y1="243" x2="262" y2="180" class="fx-line-muted"/>
<line x1="460" y1="33" x2="418" y2="130" class="fx-line-muted"/><line x1="460" y1="103" x2="430" y2="142" class="fx-line-muted"/><line x1="460" y1="173" x2="430" y2="165" class="fx-line-muted"/><line x1="460" y1="243" x2="418" y2="180" class="fx-line-muted"/>
<line x1="260" y1="284" x2="310" y2="180" class="fx-line-muted"/><line x1="420" y1="284" x2="370" y2="180" class="fx-line-muted"/>
</svg>
<figcaption>图 3 · 一个函数，十份工作。每个方框都是同一个 Keccak-256，只是喂进去的字节不同；每一项都会在后面的课里拆开细讲（地址见 [[wallets-keys]]，树根见 [[merkle-trees]]，签名见 [[signatures]]，承诺见 [[commitments]]）。</figcaption>
</figure>

挑几项配上真实数字：

- **雷米的地址。** 雷米 64 字节公钥的 Keccak-256 是 `0x000e577d999c0449ea6335e3`，后面接着 `f4fc10bfb8d46b47e50a392c1609a61611200fd8`。去掉前 12 个字节，剩下的后 20 个字节正好是雷米的地址 `0xF4Fc…0fd8`。
- **雷米的第一笔交易。** 它的 ID 就是已签名原始字节的 Keccak-256：`0x9116b689…ba07e632`（[[transactions]] 会逐字节拆开这串字节）。
- **函数选择器。** 一次合约调用以 4 个字节开头，用来点名要调用的函数：

$$
\begin{aligned}
s &= \texttt{"transfer(address,uint256)"} \\
\text{选择器} &= \text{keccak256}(s) \text{ 的前 4 字节} = \texttt{0xa9059cbb}
\end{aligned}
$$

其中 \(s\) 是函数的**规范签名**：函数名加参数类型，不带空格、不带参数名，写 `uint256` 而不是 `uint`。这正是 [[first-transaction]] 里萨姆那笔 25 USDC 付款的开头 4 个字节。输入你自己的函数签名，看看规范形式为什么要紧：

::demo[hashes-selector]

```bash
cast keccak "transfer(address,uint256)"
# 0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b
cast sig "transfer(address,uint256)"
# 0xa9059cbb
```

事件用的是同样的办法，只是保留完整的 32 字节（`Transfer(address,address,uint256)` 得到 topic0 `0xddf252ad…f523b3ef`，见 [[events-logs]]）；存储位置也一样：代币合约里一个 `mapping` 中的余额，存放在 `keccak256(键 ‖ 槽号)` 这个插槽，区块浏览器就是这样找到萨姆的 HBR 余额的（见 [[storage-layout]]）。

### ⑥ 现状（2026 年）

> [!HISTORY] 倒下的哈希
> 2004 年，王小云团队公布了 MD5 碰撞，很快就变得实用；2012 年，间谍软件 Flame 利用一次 MD5 碰撞伪造了代码签名证书。SHA-1 撑得久一些：2017 年 2 月，Google 与荷兰 CWI 公布了两个 SHA-1 相同的不同 PDF 文件（“SHAttered”攻击，约 \(2^{63}\) 次 SHA-1 计算——远低于 \(2^{80}\) 的通用上限）。浏览器在同年早些时候就已不再信任 SHA-1 证书，Git 后来也加上了 SHA-256 模式。

截至 2026 年，SHA-256 和 Keccak-256 都还没有已知的碰撞或实用的第二原像攻击——SHA-2 已经被攻了二十多年，Keccak 也有十多年。有三件事值得知道：

- **量子计算机。** Grover 算法能把暴力搜索平方级加速，于是 256 位的原像攻击降到约 \(2^{128}\) 次量子运算——依然遥不可及。在整个密码学里，哈希是最能扛住量子计算机的部分；基于哈希的签名（SLH-DSA，NIST 于 2024 年 8 月发布为 FIPS 205）正是今天签名算法的后量子替代方案之一（见 [[open-problems]]）。
- **对零知识友好的哈希。** 在零知识电路里，Keccak 由大量比特运算构成，代价很高。所以电路里常用专门为素数域算术设计的哈希，比如 Poseidon（见 [[circuits]]）。
- **截短是一种取舍。** 协议每次只保留哈希的一部分（4 字节的选择器、20 字节的地址、1 字节的视图标签），都是在拿安全换空间，生日界会告诉你到底换掉了多少：20 字节的地址只有约 \(2^{80}\) 的抗碰撞强度。没人能专门瞄准*你的*地址（那是 \(2^{160}\) 的第二原像搜索），但研究者已经警告过：资金极其雄厚的攻击者，有可能找到两个新生成、却彼此碰撞的地址，比如两次合约部署。

## @analogy
哈希就是**数据的指纹扫描仪**。同一根手指永远留下同样的指纹（确定性）；不管是孩子还是巨人，指纹都印在一张同样大小的卡片上（长度固定）；你没法从指纹还原出一个人（单向）；世上没有两个人指纹相同——不是因为不可能，而是因为没人找得到这样一对（抗碰撞）。

雷米公布的版本哈希，就是一枚存档的指纹。玩家下载 Harbor 时，电脑给下载到的文件现场按一次指纹，再和存档那枚对照。对得上，说明“这就是同一个文件”；对不上，说明“有人调了包”——哪怕只是藏在 2 GB 里的一个字节。

这个类比在哪里失效，本身就很有启发。真实的指纹长在身体上，几乎不变；数据指纹只要改一个字节就面目全非——雪崩效应在皮肤上找不到对应物。真实的指纹可能相似（鉴定专家会为部分匹配争论不休）；哈希输出却是全有或全无，“看起来有点像”毫无意义。最后，存档的指纹能告诉你是*谁*留下的，前提是你信任那份档案。而哈希对“谁生成了这份数据”*一无所知*：马洛里给假安装包算指纹一样容易，再把那枚贴出来就行。要证明是谁公布了指纹，需要签名——那是下一课。

## @misconceptions
- **“哈希是一种加密。”** —— 加密要用密钥，持有密钥的人可以解开。哈希没有密钥，也没有逆过程；它是指纹，不是上了锁的盒子。
- **“以太坊用的是 SHA-3。”** —— 它用的是原版 Keccak-256，填充方式和 FIPS 202 的 SHA3-256 不同。两者对每一个输入的输出都不一样，混用函数库会把选择器、地址和签名全算错。
- **“哈希能证明数据是谁做的。”** —— 任何人都能哈希任何东西。哈希证明的是完整性（没被改过）；证明作者身份，需要对哈希签名。
- **“哈希一下就能把值藏起来。”** —— 只有值猜不到时才行。哈希“是”、一个 PIN 或者一个小金额，别人把所有候选都哈希一遍就能还原；承诺之所以要加随机的盐，就是这个原因。
- **“碰撞是不可能的。”** —— 碰撞必然存在，因为无穷多的输入共用 \(2^{256}\) 种输出。真正的说法是没人*找得到*：256 位的哈希约需 \(2^{128}\) 的工作量。
- **“量子计算机会像破解签名一样破解哈希。”** —— Grover 算法只能把安全指数减半（256 位原像 → 128 位），依然遥不可及。受量子计算机威胁的，是基于椭圆曲线的签名。

## @takeaways
- 密码学哈希把任何数据映射成长度固定的指纹：确定、单向、抗碰撞，并且有雪崩效应。
- 通用攻击代价：原像和第二原像是 \(2^{n}\)，碰撞只要 \(2^{n/2}\)（生日界），所以 256 位哈希提供 128 位的抗碰撞强度。
- 以太坊的哈希是原版 Keccak-256，不是 FIPS 202 的 SHA3-256；差一个填充字节，所有输出都不同。
- 截短哈希就是削减安全：4 字节选择器在约 77,000 个随机函数名后就会撞车，对上地址首尾各 4 个字符只要约 43 亿次尝试。
- 地址、交易 ID、区块链接、选择器、事件 topic、存储插槽和各种树根，全都是对不同字节算的 Keccak-256。
- 哈希证明数据没被改过，却证明不了是谁公布的。

## @quiz
1. 雷米公布了 0.9.0 版的 SHA-256。马洛里想让一个被改过的安装包冒充正版，需要找到什么？
   - [ ] 一次碰撞：任意两个哈希相同的文件
   - [x] 一个第二原像：一个与雷米的版本哈希相同的不同文件
   - [ ] 某个随机哈希值的原像
   - [ ] 雷米的私钥
   > 雷米的文件是固定的，马洛里需要一个不同的文件去匹配这个确定的哈希。这是第二原像，约需 \(2^{256}\) 的工作量。碰撞更容易（\(2^{128}\)），但只有当马洛里能同时挑选两个文件时才有用——比如设法让雷米去公布一个马洛里准备好的文件。
2. 平均要哈希多少个随机的函数签名，才有 50% 的概率出现两个相同的 4 字节选择器？
   - [x] 约 77,000 个
   - [ ] 约 43 亿个
   - [ ] 约 21 亿个
   - [ ] 恰好 256 个
   > 生日界：\(k_{50\%} \approx 1.18 \times 2^{32/2} \approx 77{,}000\)。43 亿（\(2^{32}\)）是去匹配*某一个指定*选择器的工作量。
3. 一位开发者用 Python 的 `hashlib.sha3_256` 计算函数选择器，结果和 Solidity 的不一样。为什么？
   - [ ] Solidity 在哈希前会拼上合约地址
   - [ ] Python 把文本当作 UTF-16 来哈希
   - [x] 以太坊用的是原版 Keccak-256，它的填充方式和 FIPS 202 的 SHA3-256 不同
   - [ ] 选择器用的是 SHA-256，而不是 SHA-3 家族的函数
   > Keccak 赢得了 SHA-3 竞赛，但最终的 FIPS 202 标准改了一个填充字节。以太坊冻结在原版 Keccak 上，所以每一个输出都和 `sha3_256` 不同。
4. 一个 DAO 投票要求成员现在公布 `keccak256("yes")` 或 `keccak256("no")`，以后再揭晓。问题在哪里？
   - [ ] Keccak-256 太慢，不适合投票
   - [x] 任何人都能把“yes”和“no”各哈希一遍，立刻读出每一票
   - [ ] 两个成员投了同样的票，会引发碰撞错误
   - [ ] 哈希太长，存不上链
   > 单向性只保护猜不到的输入。只有两个候选时，旁观者把两个都哈希一遍一比就知道了。加一个随机的盐就能解决——见 [[commitments]]。
5. 你改动了消息里的一个字符。Keccak-256 的 256 个输出位里，大约会有多少位改变？
   - [ ] 1 位
   - [ ] 大约 8 位
   - [x] 大约 128 位
   - [ ] 全部 256 位
   > 雪崩效应：每个输出位翻转的概率约为一半，所以大约 128 位会变（本课的例子里是 125 到 138 位），而且变哪些位无法预测。
6. 区块链为什么用 256 位的哈希，而不是 128 位的？
   - [ ] 128 位的哈希没法在 64 位处理器上计算
   - [ ] 256 位的哈希算得更快
   - [ ] 128 位的哈希没有确定性
   - [x] 抗碰撞强度只有输出长度的一半，128 位的哈希只能提供 64 位的抗碰撞强度
   > 生日界把指数减半。\(2^{64}\) 次哈希在大型算力预算之内；\(2^{128}\) 次即使按每秒 \(10^{18}\) 次也要约 10 万亿年。

## @further
- [FIPS 180-4：安全哈希标准（NIST）](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) —— SHA-256 及其同族算法的官方定义。
- [FIPS 202：SHA-3 标准（NIST）](https://csrc.nist.gov/pubs/fips/202/final) —— 填充方式与以太坊所用 Keccak 不同的那份标准。
- [Keccak 团队：Keccak 规范](https://keccak.team/keccak.html) —— 设计者亲自讲解海绵结构。
- [SHAttered：第一次 SHA-1 碰撞](https://shattered.io/) —— 一个“安全”的哈希如何在实践中倒下，附两份碰撞的 PDF。
- [生日攻击（维基百科）](https://en.wikipedia.org/wiki/Birthday_attack) —— \(2^{n/2}\) 这条界限背后的概率推导。
- [Satoshi Path · 聪之路](https://evidex-cloud.github.io/nextdawn-satoshi-path/) —— 姊妹课程，讲 SHA-256 在比特币工作量证明中的用法。

## @next
哈希能说明数据没被改过，却说明不了谁为它背书：马洛里给假版本算一枚指纹同样容易。雷米怎样才能给指纹盖一个章，让任何人都能核对这个章，而别人谁也仿造不了？[[signatures]] 会用一条椭圆曲线把这个章造出来。
