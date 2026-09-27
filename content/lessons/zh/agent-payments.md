---
id: agent-payments
prereqs: ai-x-crypto, account-abstraction, stablecoins, token-features
demo: agent-payments
---

# 智能体支付：x402、稳定币与链上身份

## @hook
港务长向 Chartroom 要一张潮汐图。Chartroom 回答“402——先付 1 美分”，港务长签下一个 32 字节的摘要，再问一次，海图连同回执一起到了。没有账户，没有银行卡，没有发票——而且沿途没有任何人能改动金额或收款方。这一课拆开这个签名、它周围的通道，以及说明“智能体是谁”的注册表。

## @bridge
[[ai-x-crypto]] 讲了港务长为什么在链上付款，以及为什么它的限额必须放在模型之外。更早的 [[token-features]] 介绍了签名许可（permit），[[account-abstraction]] 给了账户会话密钥。这一课把这些零件装配成智能体真正在用的支付协议：x402。这一课落在第 ③ 个观念：所有权——在 x402 里，签名*就是*付款，它把谁得到什么钉死了；同时落在第 ④ 个观念：激励——结算服务商、卖家、卡组织和攻击者，都在这笔钱怎么走上有自己的利益。

## @intuition
每个网页请求都以一个三位数状态码结束。你熟悉 **200 OK** 和 **404 Not Found**。从 HTTP/1.1（1997 年）起，标准里还列着 **402 Payment Required（需要付款）**，后面注明“保留，供将来使用”，将近三十年里浏览器从没给它赋予过含义。**x402** 就是那个“将来”：一个开放标准，由 Coinbase 在 2025 年 5 月发布，如今由 x402 基金会治理，它把 402 回答变成一张机器能读懂的价签。

整个过程四步：

1. **请求。** 港务长像平常一样请求海图：`GET /v1/tides?area=seal-rock`。
2. **报价。** Chartroom 回 **402**，附上价签：0.01 USDC，Base 链，付到这个地址，60 秒内有效。
3. **签名即付款。** 港务长的钱包先检查策略，再签一份授权：从智能体的账户向 Chartroom 转恰好 10,000 个 USDC 最小单位，有效期一分钟，附一个随机的一次性编号。然后带着签名把同一个请求再发一遍。
4. **交付。** Chartroom 让人核对签名、在 Base 上完成结算，然后回 **200 OK**，附上海图和回执。

<figure>
<svg viewBox="0 0 680 330" role="img" aria-label="港务长、Chartroom、结算服务商与 Base 上的 USDC 之间的 x402 交互">
<defs><marker id="agent-payments-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<rect x="15" y="10" width="140" height="38" rx="8" class="fx-hl"/><text x="85" y="34" text-anchor="middle" class="fx-t-b">港务长</text>
<rect x="235" y="10" width="130" height="38" rx="8" class="fx-box"/><text x="300" y="34" text-anchor="middle" class="fx-t-b">Chartroom</text>
<rect x="405" y="10" width="130" height="38" rx="8" class="fx-box2"/><text x="470" y="34" text-anchor="middle" class="fx-t-b">结算服务商</text>
<rect x="550" y="10" width="120" height="38" rx="8" class="fx-btc"/><text x="610" y="34" text-anchor="middle" class="fx-t-b">Base · USDC</text>
<line x1="85" y1="48" x2="85" y2="320" class="fx-line-muted fx-dash"/><line x1="300" y1="48" x2="300" y2="320" class="fx-line-muted fx-dash"/><line x1="470" y1="48" x2="470" y2="320" class="fx-line-muted fx-dash"/><line x1="610" y1="48" x2="610" y2="320" class="fx-line-muted fx-dash"/>
<line x1="85" y1="74" x2="297" y2="74" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="192" y="67" text-anchor="middle" class="fx-t-sm">① GET /v1/tides</text>
<line x1="300" y1="104" x2="88" y2="104" class="fx-line-bad" marker-end="url(#agent-payments-ah)"/><text x="192" y="97" text-anchor="middle" class="fx-t-bad">② 402 + PAYMENT-REQUIRED</text>
<path d="M85,122 h40 v18 h-37" fill="none" class="fx-line-hl" marker-end="url(#agent-payments-ah)"/><text x="132" y="135" class="fx-t-hl">③ 策略 ✓ · 签名</text>
<line x1="85" y1="166" x2="297" y2="166" class="fx-line-hl" marker-end="url(#agent-payments-ah)"/><text x="192" y="159" text-anchor="middle" class="fx-t-hl">④ GET + PAYMENT-SIGNATURE</text>
<line x1="300" y1="196" x2="467" y2="196" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="385" y="189" text-anchor="middle" class="fx-t-sm">⑤ /verify → 有效</text>
<line x1="300" y1="226" x2="467" y2="226" class="fx-line" marker-end="url(#agent-payments-ah)"/><text x="385" y="219" text-anchor="middle" class="fx-t-sm">⑥ /settle</text>
<line x1="470" y1="256" x2="607" y2="256" class="fx-line-btc" marker-end="url(#agent-payments-ah)"/><text x="540" y="249" text-anchor="middle" class="fx-t-btc">⑦ 转账交易</text>
<line x1="300" y1="290" x2="88" y2="290" class="fx-line-ok" marker-end="url(#agent-payments-ah)"/><text x="192" y="283" text-anchor="middle" class="fx-t-ok">⑧ 200 OK + 海图 + 回执</text>
</svg>
<figcaption>图 1 · 一次 x402 购买。买方只和卖方说话；卖方请结算服务商来核对和结算。钱在第 ⑦ 步才动，但在第 ③ 步就已经定死——结算服务商只能提交港务长签过的那份授权。</figcaption>
</figure>

注意这里少了什么。港务长从没在 Chartroom 开过账户，也从没交出过会泄露的卡号或 API 密钥。Chartroom 也不需要信任港务长：它看到的是一个 USDC 合约会认账的签名，来自一个确实有钱的地址。**签名就是付款**；因为金额和收款方都在签名里面，谁来传递它，都只能送达或丢掉，改不了它。

> [!REMI] 港务长付费买下的第一张海图
> Chartroom 报价 10,000 个最小单位（1 美分），付到 `0xC723…8D23`。签名之前，港务长的钱包先按 [[ai-x-crypto]] 里的策略检查：收款方在白名单里，价格低于 0.05 美元的单笔上限，今晚花费低于 20 美元。然后才签。用港务长的教学密钥算出的摘要是 `0x85ef…f928`，签名恢复出的地址是 `0xFda7…B1D8`——正是智能体自己的地址。一个忙碌的晚上，这件事要重复约 800 次，每次换一个新的 nonce，共 \(800 \times \$0.01 = \$8\)。

> [!THINK] 一个不诚实的结算服务商在提交之前改了签过名的授权，把金额从 10,000 改成 20,000 个单位。USDC 合约会怎么做？
> 先猜，再点开答案。
> ---
> 拒绝。合约会用收到的字段重新计算摘要，再恢复签名者。金额栏换成 20,000，摘要就变了，同一个签名现在“属于”另一个地址 `0xd76e…7FCe`（下文有计算），它不是 `from` 账户。转账回滚，什么都没动。结算服务商能做的最坏的事，是拒绝或拖延。

这一课拆成六块：

- ① 报价：HTTP 402 与 `PAYMENT-REQUIRED`
- ② 付款：一份 EIP-3009 授权和它的签名
- ③ 结算服务商、结算，以及 1 美分的经济账
- ④ 智能体的钱包：稳定币、会话密钥与层层策略
- ⑤ 这个智能体是谁？ERC-8004 的身份、声誉与验证
- ⑥ 其他通道，以及现状（2026 年 9 月）

## @mechanics

### ① 报价：HTTP 402 与 `PAYMENT-REQUIRED`

在 x402 第 2 版（规范日期为 2025 年 12 月 9 日）里，每一项协议数据都放在一个 **HTTP 头**里，内容是 **Base64 编码的 JSON**。服务器的报价放在 `PAYMENT-REQUIRED` 头。解码之后，Chartroom 的报价长这样：

```json
{
  "x402Version": 2,
  "resource": {
    "url": "https://api.chartroom.example/v1/tides?area=seal-rock",
    "description": "Tide and wind chart, one call",
    "mimeType": "application/json"
  },
  "accepts": [{
    "scheme": "exact",
    "network": "eip155:8453",
    "amount": "10000",
    "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "payTo": "0xC723F63Fd53Ff99f5459f66470A786FeBcC08D23",
    "maxTimeoutSeconds": 60,
    "extra": { "name": "USD Coin", "version": "2" }
  }]
}
```

逐个字段读：

- `accepts` 是一个**列表**：服务器可以给出几种付法（Base 上的 USDC、Solana 上的 USDC、别的代币），由客户端挑一种。
- `scheme: "exact"` 的意思是“现在正好付这么多”。其他方案见第 ③ 部分。
- `network` 用 **CAIP-2** 链标识：`eip155:8453` 是 Base 主网（8453 是它的链 ID），`eip155:84532` 是 Base Sepolia，Solana 有自己的 `solana:…` 标识。
- `amount` 是**以最小单位写的字符串**，绝不写小数。USDC 有 6 位小数，所以

$$
u = a \times 10^{6}, \qquad \$0.01 \;\to\; 0.01 \times 10^{6} = 10{,}000
$$

其中 \(a\) 是美元金额，\(u\) 是代币合约真正转动的整数。所以报价 `"250000"` 就是 \(250{,}000 / 10^{6} = \$0.25\)。用字符串可以避开浮点数舍入误差，也装得下非常大的数。

- `asset` 是代币合约（Base 上的 USDC），`payTo` 是收款地址。
- `extra.name` 和 `extra.version` 不是装饰：它们是代币的 **EIP-712 域**（[[token-features]]），客户端要靠它们重建自己签的那条精确消息。Base 主网上 USDC 的域名称是 `"USD Coin"`，Base Sepolia 上是 `"USDC"`。名字写错，签名就会恢复成一个陌生人的地址——本课末尾的付款构造器会告诉你具体是哪个。

状态码也是固定的：需要付款或付款失败回 **402**，付款格式错误回 **400**，成功回 **200**。旧代码还在用第 1 版：用 `X-PAYMENT` 头，报价放在响应体里。

### ② 付款：一份 EIP-3009 授权和它的签名

客户端自己不发交易，怎么付钱？USDC 实现了 **EIP-3009**“凭授权转账”（transfer with authorization；2020 年提出，至今仍是 ERC 草案，但 USDC 已经实现）：代币持有人签一条消息，*任何人*都可以把它提交给代币合约，合约随之转账。被签的消息有六个字段：

| 字段 | 港务长填的值 | 作用 |
|---|---|---|
| `from` | `0xFda7…B1D8` | 谁的代币动 |
| `to` | `0xC723…8D23`（Chartroom 的 `payTo`） | 谁收 |
| `value` | `10000` | 多少，以最小单位计 |
| `validAfter` | `0` | 这个 Unix 时间之前不能用 |
| `validBefore` | `1790510460` | 2026 年 9 月 27 日 12:01:00 UTC 之后作废（60 秒窗口） |
| `nonce` | `0x027d…7216`（32 字节；真实客户端随机生成，这里由一个标签推导，便于复现） | 让每份授权独一无二 |

这条消息按 EIP-712 的方式哈希：

$$
\begin{aligned}
\text{digest} = \text{keccak256}\big(&\texttt{0x19} \,\|\, \texttt{0x01} \\
&\|\, \underbrace{\text{domainSeparator}}_{\text{Base 上的 USDC}} \,\|\, \underbrace{\text{hashStruct}(\text{auth})}_{\text{六个字段}}\big)
\end{aligned}
$$

其中 \(\|\) 表示“把字节拼接起来”，`0x19 0x01` 是 EIP-712 的前缀，**域分隔符**（domain separator）哈希的是代币的名称、版本、链 ID 和合约地址，**hashStruct** 哈希的是类型字符串 `TransferWithAuthorization(address from,address to,uint256 value,uint256 validAfter,uint256 validBefore,bytes32 nonce)`（它的哈希是 `0x7c7c…2267`）连同六个值。

> [!EXAMPLE] 港务长的授权，真实计算
> 用表里的值算：域分隔符 `0x02fa…834f`，结构哈希 `0x02b1…56b6`，摘要 `0x85ef…f928`。用港务长的教学密钥签名，得到 `0x2d27…451b`（65 字节，\(v = 27\)）；从摘要恢复签名者，得到 `0xFda7…B1D8`——正是 `from` 地址，所以这笔付款有效。把 `value` 改成 20,000，同一个签名恢复成 `0xd76e…7FCe`；把 `to` 改成马洛里，恢复成 `0x8d0D…d2f5`；而如果一个有 bug 的客户端用测试网的名字 `"USDC"` 签名，合约却按 `"USD Coin"` 核对，签名恢复出的是 `0x88a8…7E4A`。每一次改动都会得到一个一无所有的签名者，所以合约拒绝执行。如果 Chartroom 心怀不轨，港务长的最坏结果是：它拿走了本来就答应给它的 1 美分。

客户端把它放进 `PAYMENT-SIGNATURE` 头发回去：

```json
{
  "x402Version": 2,
  "accepted": { "scheme": "exact", "amount": "10000", "…": "…" },
  "payload": {
    "signature": "0x2d270000406e…d9f773451b",
    "authorization": {
      "from": "0xFda7CDe893C271e19cE72ED5D057068E0c66B1D8",
      "to": "0xC723F63Fd53Ff99f5459f66470A786FeBcC08D23",
      "value": "10000", "validAfter": "0",
      "validBefore": "1790510460",
      "nonce": "0x027d0f55fb3c…a6cc7216"
    }
  }
}
```

（有删节：`accepted` 会完整回显客户端选中的报价。）三条性质让它对智能体来说是安全的：

1. **谁也改不了。** 金额和收款方在签过名的摘要里，上面的例子已经演示过。
2. **只能用一次。** 代币合约记录每个用过的 nonce（`authorizationState(authorizer, nonce)`），第二次提交会失败。**nonce 由客户端挑选**——402 报价里根本没有 nonce。
3. **会过期。** 过了 `validBefore`，授权就作废了，所以事后泄露的签名一文不值。

在链上，结算服务商调用 `transferWithAuthorization(from, to, value, validAfter, validBefore, nonce, v, r, s)`，函数选择器是 `0xe3ee160e`。2026 年 9 月 Base 上的一次真实调用用了约 86,500 gas，而普通 `transfer` 约 45,000–62,000：多出来的部分是签名检查和 nonce 记账。

> [!DEEP] 不只有 EIP-3009
> 任何看到签名授权的人都可以抢先提交；钱照样去到指定的 `to`，所以没有东西被偷，但一个本来打算自己提交的合约会因此失败。EIP-3009 的 `receiveWithAuthorization` 加了一条规则：只有收款方能提交。没有实现 EIP-3009 的代币也能用：x402 在 EVM 上的 `exact` 方案还接受 **Permit2**（任何 ERC-20，需要先一次性授权 Permit2 合约）和来自智能账户的 **ERC-7710** 委托。`upto` 方案——先授权一个上限，事后按实际金额扣款，比如按生成的 token 计费——只用 Permit2，因为 EIP-3009 在签名那一刻就把金额定死了。

### ③ 结算服务商、结算，以及 1 美分的经济账

Chartroom 可以自己核签名、自己发交易，但大多数卖家不想运营区块链基础设施。它们会调用一个**结算服务商**（facilitator）——一个只有几个接口的 REST 服务：

- `POST /verify`——恢复签名者，检查它是否等于 `from`，`to` 和 `value` 是否与报价一致，时间窗是否有效，nonce 是否没用过，余额是否足够。返回 `{isValid, invalidReason?, payer}`。**只读**：它不能在链上写任何东西。
- `POST /settle`——提交 `transferWithAuthorization`，付 gas，返回 `{success, transaction, network, payer}`。
- `GET /supported`——它支持哪些版本、方案和网络。

顺序由卖家决定。默认的 **authorization** 流程是：核验、执行处理逻辑、结算、再响应——所以 200 里带着真实的交易哈希。**upfront** 流程先结算再干活；**escrow** 流程先把钱结算进托管，干完活再从托管结算出去。卖家要在什么事情上信任结算服务商？不是钱：它只能提交买方签过的东西。它*能*拒绝、拖延，或者在 `/verify` 里撒谎——所以卖家会挑有信誉的结算服务商，也可以自己运营一个，还可以去链上查回执里的交易哈希。Coinbase 的结算服务（2026 年 9 月）每月前 1,000 笔免费，之后每笔 0.001 美元，并且会用制裁名单筛查地址——这提醒我们：结算服务商也是一个策略执行点。

再看经济账。2026 年 9 月下旬，在 Base 上执行一次 `transferWithAuthorization` 的 gas 约 0.0013 美元：占 1 美分付款的 13%。标准答案是**把许多笔付款合在一起结算**。x402 定义了四种方案：`exact`、`upto`、`batch-settlement`（现在签承诺，以后成批转钱——凭证、支付通道或信用额度）和 `auth-capture`（授权、扣款、撤销、退款，并允许买方在截止时间后自行收回）。有了批量结算，每次调用分摊的开销是

$$
c(n) = \frac{F}{n} + v, \qquad X = n \times p
$$

其中 \(c(n)\) 是 \(n\) 次调用共用一次结算时、每次调用的支付开销，\(F\) 是一批结算的链上成本，\(v\) 是链下核对一张签名凭证的单次成本（几乎为零），\(X\) 是这批结算之前卖家先赊出去的额度，\(p\) 是每次调用的价格。

> [!EXAMPLE] 每晚结算一次
> 假设结算一批需要三笔交易（存入托管、领取、退回余额），每笔约 0.0013 美元，所以 \(F \approx \$0.004\)。当 \(n = 800\) 次调用：\(c = 0.004 / 800 = \$0.000005\)，每次调用的开销只有 1 美分海图的 0.05%，而不是 13%。代价是：钱动之前，Chartroom 最多被欠 \(X = 800 \times \$0.01 = \$8\)。批次越大，付款越便宜，信用风险也越大；托管里的押金，就是让这份信用变安全的东西。

拖动批次大小，看手续费怎样下降、未结算的敞口又怎样上升：

::demo[agent-payments-batch]

别的设计也殊途同归：Circle 的 Gateway Nanopayments 文档描述了小到 0.000001 USDC 的付款，由买方签链下授权，Gateway 轧差后成批结算；Tempo 的机器支付协议有一个建立在支付通道上的 `session` 意图。**它们都是把一次链上结算，摊到许多笔极小的付款上。**

### ④ 智能体的钱包：稳定币、会话密钥与层层策略

**钱。** 智能体用稳定币付款，因为价格明天必须还是同一个意思。USDC 有 6 位小数，在许多链上都有原生合约；在 Base 上是 `0x8335…2913`。它也是发行方的负债，带着发行方的权力：美国法律（GENIUS 法案，2025 年 7 月）要求稳定币发行方必须具备封锁和冻结的能力；2026 年 5 月到 6 月，一纸美国法院命令让 Circle 冻结了 Zama 的保密 cUSDC 包装合约四天——连隐私包装也继承了发行方的冻结按钮。新的链正在围绕这类钱来建：Tempo（2026 年 3 月 18 日主网）允许用稳定币付手续费，Circle 的 Arc（2026 年 9 月 16 日主网）直接用 USDC 做 gas，并由一组经过许可的创始验证者运行（[[stablecoins]]）。

**权力。** 在 [[ai-x-crypto]] 里，港务长的限额是账户里的一条规则。具体说，**会话密钥**（session key）是智能账户只在很窄的范围内才认可的一把钥匙：这个代币、这些收款方、每笔和每天各多少、到什么时间为止。x402 的 `exact` 方案可以通过 ERC-7710 委托从这样的账户付款，MetaMask 的 Smart Accounts Kit 则提供 ERC-7715 权限来授予它们。把这一整套打包给智能体的产品，有 Coinbase 的 Agentic Wallets（2026 年 2 月）——支出上限智能体改不了，密钥放在 AWS Nitro Enclaves 里——还有 Turnkey，它在 Nitro 里签名，运行的是一个可复现构建的操作系统。

<figure>
<svg viewBox="0 0 680 310" role="img" aria-label="智能体一次付款外面的层层策略，从不可信的模型一直到协议自身的保证">
<defs><marker id="agent-payments-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker></defs>
<text x="28" y="14" text-anchor="middle" class="fx-t-sm">请求</text>
<line x1="28" y1="22" x2="28" y2="262" class="fx-line-thick" marker-end="url(#agent-payments-ah2)"/>
<text x="28" y="280" text-anchor="middle" class="fx-t-sm">USDC</text>
<text x="28" y="294" text-anchor="middle" class="fx-t-sm">转出</text>
<rect x="60" y="20" width="610" height="40" rx="8" class="fx-bad"/>
<text x="76" y="45" class="fx-t-b">模型——读进不可信的文字，输出计划</text>
<text x="656" y="45" text-anchor="end" class="fx-t-sm">什么也挡不住：会被骗</text>
<rect x="60" y="68" width="610" height="40" rx="8" class="fx-box"/>
<text x="76" y="93" class="fx-t-b">钱包策略——链下，签名之前</text>
<text x="656" y="93" text-anchor="end" class="fx-t-sm">挡住：注入的收款方、突然涨价</text>
<rect x="60" y="116" width="610" height="40" rx="8" class="fx-ok"/>
<text x="76" y="141" class="fx-t-b">会话密钥规则——链上，在账户里</text>
<text x="656" y="141" text-anchor="end" class="fx-t-sm">挡住：被偷的智能体密钥</text>
<rect x="60" y="164" width="610" height="40" rx="8" class="fx-box2"/>
<text x="76" y="189" class="fx-t-b">注资上限——账户里只放这么多</text>
<text x="656" y="189" text-anchor="end" class="fx-t-sm">给最坏情况封顶</text>
<rect x="60" y="212" width="610" height="40" rx="8" class="fx-hl"/>
<text x="76" y="237" class="fx-t-b">协议——签名、一次性 nonce、有效期</text>
<text x="656" y="237" text-anchor="end" class="fx-t-sm">挡住：篡改、重放、过期使用</text>
<text x="365" y="285" text-anchor="middle" class="fx-t-sm">事后：链上回执、声誉（ERC-8004）、托管或“先授权后扣款”的退款</text>
</svg>
<figcaption>图 2 · 智能体一次付款外面的几层。只有最上面一层能被说服去做任何事；下面每一层都由模型改写不了的代码执行。注意没有任何一层检查的东西：海图到底好不好——那要交给声誉和托管。</figcaption>
</figure>

选一种攻击，把各层开开关关，看是哪一层拦住了它，以及全都关掉时要损失多少：

::demo[agent-payments-policy]

> [!WARN] 智能体的密钥放在哪里
> 放在智能体服务器内存里的会话密钥，任何攻破这台服务器的人都读得到，而提示注入并不是唯一的入口。所以生产级的智能体钱包会在硬件隔离环境里签名，或者拆分密钥（比如 2-of-2 分片，其中一片在 TEE 里），让运行模型的机器从不持有完整的密钥。这把信任挪到了隔离环境的厂商和托管方身上，连同 [[confidential-compute]] 里讲过的物理攻击——这也正是为什么即使密钥保管得很好，链上的会话密钥限额依然重要。

### ⑤ 这个智能体是谁？ERC-8004 的身份、声誉与验证

x402 负责转钱；它刻意不管对面*是谁*。**ERC-8004“Trustless Agents”**（2025 年 8 月 13 日提出，截至 2026 年 9 月仍是**草案**，2026 年 1 月 29 日以 `0x8004…` 单例合约的形式部署到了 30 多条链的主网上）提出了三个注册表：

- **身份注册表**（Identity Registry）——一个 ERC-721 合约：每个智能体是一枚 NFT，它的 `agentURI` 指向一份**注册文件**，里面列出它的各个端点（A2A 智能体名片、MCP 服务器、ENS 名称、钱包）和它支持的信任模型。
- **声誉注册表**（Reputation Registry）——客户用 `giveFeedback(agentId, value, valueDecimals, tag1, tag2, endpoint, feedbackURI, feedbackHash)` 提交反馈；分值是一个带自己小数位数的有符号 128 位整数，智能体的所有者或操作者不能给自己打分。
- **验证注册表**（Validation Registry）——`validationRequest` / `validationResponse`，给出 0 到 100 的分数，供独立的核查方使用（重新执行、TEE 证明、ZK）。截至 2026 年 9 月，它**没有部署到主网**，正在修订。

ERC-8004 **不**使用以太坊证明服务（EAS），它定义了自己的合约。而且注册一条记录很便宜：2026 年 9 月 26 日，8004scan 浏览器统计到约 53.9 万个注册智能体——那是铸造出来的身份 NFT，不是在干活的智能体——规范本身也警告，女巫攻击是可能的。

这个警告是有分量的。一个显而易见的防御是：只计入那些能证明自己付过钱的客户的反馈，毕竟 x402 的回执都在链上。但如果马洛里同时拥有这个智能体和那些“客户”，每一笔付款只是从马洛里的一个钱包转到另一个钱包，真正的成本只有手续费：

$$
C_{\text{fake}} = k\,(g + \phi)
$$

其中 \(C_{\text{fake}}\) 是用对倒付款伪造 \(k\) 条“已付费”评价的成本，\(g\) 是每笔付款的 gas，\(\phi\) 是结算服务商可能收的费用——价格本身又回到了攻击者手里。取 \(k = 1{,}000\)、\(g = \$0.0013\)、\(\phi = 0\)：\(C_{\text{fake}} = 1{,}000 \times 0.0013 = \$1.30\)，就能买到一千条“付过钱”的五星好评。这正是 Artemis 判定为人为制造的那部分 x402 流量背后的机制。**按付款金额加权，只有和“是谁付的”结合起来才有用**：彼此独立的身份、可以被罚没的质押，或者证明每个客户背后都是一个不同的真人（[[proof-of-personhood]]）。

对于比一张海图更大的活儿，**ERC-8183“Agentic Commerce”**（草案，2026 年 2 月 25 日）加入了带托管的任务：有委托方（Client）、服务方（Provider）和评估方（Evaluator），由评估方决定放款还是退款；Virtuals 的智能体商务协议用的就是它。

### ⑥ 其他通道，以及现状（2026 年 9 月）

x402 不是唯一的设计，而且其余几种里有好几种来自卡组织和大平台：

| 通道 | 谁 | 智能体怎样证明自己有权付款 | 什么在转钱 |
|---|---|---|---|
| x402 | x402 基金会（源自 Coinbase） | 每笔付款一个 EIP-712 签名 | 签名的稳定币转账，几秒内上链 |
| 机器支付协议（MPP） | Tempo 与 Stripe（2026 年 3 月） | `WWW-Authenticate: Payment` 质询与凭证 | `charge`、`session`（支付通道）或 `subscription` |
| AP2 | Google（2025 年 9 月；v0.2 于 2026 年 4 月） | 签名的**授权书**（mandate）：结账授权书与支付授权书，以 SD-JWT 凭证形式 | 商户原有的支付处理商；另有 A2A x402 扩展用于加密支付 |
| 智能体商务协议（ACP） | OpenAI 与 Stripe（2025 年 9 月 29 日） | 限定于一个商户和一个金额的共享支付令牌（Shared Payment Token） | 卡网络 |
| 卡组织项目 | Visa Intelligent Commerce、Mastercard Agent Pay（2025 年 4 月） | 代币化的卡凭证；Visa 的 Trusted Agent Protocol 还加了带签名的 HTTP 请求（RFC 9421） | 卡网络，带拒付机制 |

AP2 区分**开放式**授权书（用户签下约束：收款方、预算、周期）和**封闭式**授权书（由智能体的密钥签下具体内容），这和港务长的会话密钥是同一个想法，只不过写成了凭证而不是合约代码；它的核心规范在 2026 年 4 月移交给了 FIDO 联盟。Google 还在 2026 年 1 月和零售商一起推出了通用商务协议（Universal Commerce Protocol）；OpenAI 则在 2026 年 3 月表示，ChatGPT 的 Instant Checkout 正在“转向应用”。

> [!FACT] x402 的现状（截至 2026 年 9 月）
> - **治理。** Coinbase 和 Cloudflare 在 2025 年 9 月 23 日宣布成立 x402 基金会；Linux 基金会在 2026 年 4 月 2 日宣布接手，基金会于 2026 年 7 月 14 日正式运作，有 40 家成员，包括 AWS、American Express、Circle、Cloudflare、Coinbase、Google、Mastercard、Stripe 和 Visa。正式代码库是 `x402-foundation/x402`。
> - **用量取决于谁在数。** x402.org 自报截至 2026 年 9 月 26 日的 30 天里有 7,541 万笔交易、2,424 万美元成交额、约 9.4 万个买方和 2.2 万个卖方。一个把测试也算进去的追踪器，统计到截至 9 月 23 日累计约 1.88 亿笔。Artemis 的分析（2026 年 3 月）发现约一半可观测交易是人为制造的；CoinDesk 估计典型的每日活动约 13.1 万笔、2.8 万美元，平均每笔约 0.20 美元。Chainalysis 发现，在 Base 的 x402 成交额里，1 美元及以上的付款占比从 2025 年初的 49% 升到了 2026 年初的 95%。
> - **基础设施。** Cloudflare 宣布了 Monetization Gateway（2026 年 7 月 1 日，抢先体验），通过 x402 为网页、API 和 MCP 工具收费；据报道，AWS 在 2026 年年中让 CloudFront 支持了 x402 付款。

x402 刻意留给其他层去做的东西，本身就是一课：卖家**是谁**（身份与声誉）、智能体总共**能花多少**（钱包策略、会话密钥、授权书），以及**货好不好**（托管、`auth-capture` 和验证）。姊妹课程[智能体之路](https://evidex-cloud.github.io/droplet-labs-agent-path/)为其中每一项都专门用了一个阶段。

## @analogy
想象在集市摊位上用一张只能兑付一次的签名支票付钱。摊主报价：“1 美分，付给 Chartroom 的摊位，一分钟内兑付。”你写下一张恰好这个金额、恰好这个收款人的支票，编一个流水号，把有效期写成六十秒，然后签字。一个跑腿的——结算服务商——拿着它跑去银行，摊主同时把货递给你。

各部分一一对应。报价就是 402 报价。支票就是 EIP-3009 授权：金额和收款人用墨水写死了，摊主和跑腿的都改不了；流水号就是 nonce，所以银行拒绝兑付第二次；有效期就是 `validBefore`。跑腿的可能把支票弄丢，也可能不肯跑，所以摊主会挑自己信得过的跑腿人，但没有哪个跑腿的能改写支票。你钱袋上的规矩——哪些摊位、每张支票多少、每天多少——就是会话密钥；一个把一整天的支票攒起来一趟送去银行的摊位，就是批量结算。

这个比喻在哪里失效：纸质支票几天后可能被退票，银行也可能把钱追回来，而链上转账要么几秒内到账、要么失败，一旦到账就不可逆。这里的银行核对的是数学签名，比笔迹难伪造得多，核对成本也几乎为零。还有，支票上没有任何东西能告诉你鱼新不新鲜：付款是诚实的，货却要靠声誉、托管或验证。

## @misconceptions
- **“x402 是一条新链或者一种新代币。”** —— 它是一种放在 HTTP 头里（也可以放在 MCP 和 A2A 消息里）的消息格式。钱是现有的稳定币，通常是 USDC，跑在 Base 或 Solana 这样的现有链上。
- **“中间这段时间，结算服务商替智能体保管着钱。”** —— 在 `exact` 方案里，结算服务商从不托管资金。它提交买方签过的授权，代币合约把钱从付款方直接转给收款方；它改不了金额，也改不了收款人。
- **“服务器发一个 nonce 给客户端来签。”** —— 402 报价里没有 nonce。客户端在 EIP-3009 授权里自己生成 32 个随机字节，代币合约拒绝重复使用。
- **“x402 付款是免费的。”** —— 协议本身不收钱，但总有人付 gas（2026 年 9 月在 Base 上一次 `transferWithAuthorization` 约 0.0013 美元），结算服务商也可能收费；让 1 美分付款变便宜的，是批量结算。
- **“ERC-8004 给了智能体可信的声誉。”** —— 它是一份草案，提供可以记录声誉的注册表。注册、乃至“付过钱”的评价，伪造起来都很便宜；如何用彼此独立、代价高昂的身份来给反馈加权，仍是一个没有解决的问题。
- **“AP2 和 x402 是对手，终究只能活一个。”** —— 它们解决的是不同的部分：AP2 证明用户授权了智能体买什么；x402 通过 HTTP 转钱。Google 的 AP2 上线时就带着一个 A2A x402 扩展，让两者可以一起用。

## @takeaways
- x402 让 HTTP 402 复活：报价放在 `PAYMENT-REQUIRED`，签名的付款放在 `PAYMENT-SIGNATURE`，回执放在 `PAYMENT-RESPONSE`，全是 Base64 编码的 JSON。
- 默认的付款是一份按 EIP-712 哈希的 EIP-3009 授权：金额、收款方、一分钟的时间窗和客户端挑的 nonce 都被签名钉死，所以篡改和重放都会失败。
- 结算服务商负责核验（只读）和结算（提交并付 gas）；它能拖延或拒绝，但不能改变钱的去向。
- 在 1 美分这一档，约 0.0013 美元的 gas 占付款的 13%；批量结算给出 \(c(n) = F/n + v\)，代价是 \(X = n \times p\) 的未结算信用。
- 智能体的安全来自模型之外的几层——钱包策略、链上会话密钥、注资上限——再加上协议自身的保证。
- ERC-8004 是一套身份、声誉与验证注册表的草案；对倒付款刷出来的评价只花 gas，\(C_{\text{fake}} = k(g + \phi)\)，所以声誉需要代价高昂、彼此独立的身份。

## @quiz
1. 一份报价写着 USDC `"amount": "250000"`。这是多少钱？
   - [ ] 250,000 美元
   - [ ] 2.50 美元
   - [x] 0.25 美元
   - [ ] 0.0025 美元
   > USDC 有 6 位小数：\(250{,}000 / 10^{6} = 0.25\)。金额用最小单位的整数字符串表示，正是为了避免小数和舍入错误。
2. 在一笔 EVM 上的 `exact` x402 付款里，nonce 由哪一方挑选？
   - [x] 客户端，作为 EIP-3009 授权里的 32 个随机字节
   - [ ] 服务器，放在 402 报价里
   - [ ] 结算服务商，在调用 `/verify` 时
   - [ ] USDC 合约，在转账被打包时
   > 报价里没有 nonce。客户端随机挑一个；代币合约记录用过的 nonce，于是每份授权只能用一次。
3. 一个恶意的结算服务商收到了港务长签好的授权：向 Chartroom 付 10,000 个单位。它最坏能做什么？
   - [ ] 提交前把金额改成 1,000,000 个单位
   - [ ] 把付款改到自己的地址
   - [ ] 明天再用同一份授权向港务长收一次钱
   - [x] 拒绝或拖延提交，让 Chartroom 不能按时收到钱
   > 金额和收款方在签过名的摘要里（一改就恢复出别的签名者），nonce 只能用一次，`validBefore` 一分钟后让授权作废。剩下的只有审查或拖延。
4. 一位开发者在 Base 主网上测试，却用 `"USDC"`（Base Sepolia 的名字）构造 EIP-712 域。会发生什么？
   - [ ] 没事：域名称只是给钱包看的标签
   - [x] 摘要和合约算出的不一样，签名恢复出另一个地址，验证失败
   - [ ] 付款被发到了 Base Sepolia
   - [ ] USDC 合约接受了，但收一笔罚款
   > 名称是域分隔符的一部分，域分隔符又是摘要的一部分。按 `"USDC"` 签名、按 `"USD Coin"` 核对，港务长的签名恢复出的是 `0x88a8…7E4A`，而不是 `0xFda7…B1D8`，所以合约拒绝。
5. Chartroom 把港务长的 800 次调用合成一批结算，链上成本 \(F = \$0.004\)。每次调用的支付开销是多少？结算之前 Chartroom 赊出多少信用？
   - [ ] 每次 0.0013 美元，不赊账
   - [ ] 每次 0.004 美元，赊 0.01 美元
   - [x] 每次 0.000005 美元，最多赊 8 美元
   - [ ] 每次 0.00005 美元，最多赊 800 美元
   > \(c = F/n = 0.004 / 800 = \$0.000005\)；敞口是 \(X = n \times p = 800 \times \$0.01 = \$8\)。批量结算是用信用风险换手续费。
6. 截至 2026 年 9 月，下面关于 ERC-8004 的哪种说法准确？
   - [ ] 它是一个建立在以太坊证明服务（EAS）之上的正式标准
   - [x] 它是草案，身份和声誉注册表已经部署，验证注册表不在主网上
   - [ ] 它在链上为每个智能体计算一个官方声誉分
   - [ ] 它要求每个注册的智能体都通过身份核验
   > ERC-8004 在 2026 年 1 月 29 日部署，但仍是草案；它定义自己的合约（不用 EAS）；验证注册表正在修订。注册很便宜，规范也警告了女巫攻击。

## @further
- [x402 第 2 版规范（x402 基金会）](https://github.com/x402-foundation/x402/blob/main/specs/x402-specification-v2.md) —— 本课用到的对象、HTTP 头、流程和错误码的原文。
- [EIP-3009：Transfer With Authorization](https://eips.ethereum.org/EIPS/eip-3009) —— `exact` EVM 付款背后的签名转账标准。
- [EIP-8004：Trustless Agents](https://eips.ethereum.org/EIPS/eip-8004) —— 身份、声誉与验证注册表的草案。
- [Coinbase CDP 结算服务文档](https://docs.cdp.coinbase.com/x402/seller/facilitator) —— 一个生产级结算服务商的网络、收费和筛查。
- [AP2 代码库（Google）](https://github.com/google-agentic-commerce/AP2) —— 授权书、角色和 v0.2 规范。
- [机器支付协议（MPP）](https://mpp.dev/protocol) —— Tempo 与 Stripe 的 HTTP 402 支付方案，用来对照。
- [智能体之路 · 姊妹课程](https://evidex-cloud.github.io/droplet-labs-agent-path/) —— 深入讲 x402、结算服务商、会话密钥和 ERC-8004。

## @next
Chartroom 为海图收到了钱，而且这笔付款没法伪造。可是，有没有人能判断港务长给的航线真的出自雷米宣传的那个模型？一个收了钱的推理服务，是否真的跑了它收费的那个模型？[[verifiable-ai]] 沿着验证的阶梯往上爬：声誉、TEE、重新执行和零知识证明。
