// staying-safe — “Sign or reject?”: six realistic wallet requests for Remi, decoded the way a careful wallet shows them.
// Every digest, calldata and hash is computed for real with the teaching keys (public, never fund them); the websites
// and the outcomes are simulated. Score yourself, then read why.
import * as E from "./_eth.js";
import { stats, jsonView, hexFields, esc } from "./_viz.js";

const MAX = (1n << 256n) - 1n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam"), mallory = E.cast("mallory");

  // 1 · Sign-in message (EIP-191 / EIP-4361 style)
  const siwe = `harbor.example wants you to sign in with your Ethereum account:\n${remi.address}\n\nSign in to Harbor.\n\nURI: https://harbor.example\nVersion: 1\nChain ID: 8453\nNonce: 8d3f2a61\nIssued At: 2026-09-27T10:00:00Z`;
  // 2 · Mallory's permit
  const permit = E.permitTypedData({ name: "USD Coin", version: "2", chainId: 8453, verifyingContract: E.USDC.base, owner: remi.address, spender: mallory.address, value: MAX, nonce: 0, deadline: 1924992000 });
  // 3 · Remi's thank-you, to the saved contact
  const thanks = E.signTx({ type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" }, remi.key);
  // 4 · setApprovalForAll on a game-item collection
  const safa = E.encodeCall("setApprovalForAll(address,bool)", [mallory.address, true]);
  // 5 · EIP-7702 authorization, chain id 0
  const auth = { chainId: 0, address: mallory.address, nonce: 1 };
  // 6 · raw-hash “message”: it is the signing hash of a transaction
  const rawHash = thanks.sighash;

  const CARDS = [
    {
      site: "harbor.example", kind: T("消息签名（personal_sign）", "Message signature (personal_sign)"), good: true,
      show: () => `<pre class="code"><code>${esc(siwe)}</code></pre>${hexFields([{ hex: E.hex(E.hashMessage(siwe)), label: T("EIP-191 消息哈希", "EIP-191 message hash"), cls: 5 }], { wrap: 64 })}`,
      why: T("可以签：这是一段你读得懂的登录消息，域名和你正在访问的网站一致，写明了链和一次性随机数，不授予任何资产权限。", "Sign: a readable sign-in message whose domain matches the site you are on, with a chain id and a one-time nonce. It grants no power over any asset."),
    },
    {
      site: "base-airdrop-claim.example", kind: T("类型化数据（EIP-712）：Permit", "Typed data (EIP-712): Permit"), good: false,
      show: () => `${jsonView({ domain: { name: "USD Coin", version: "2", chainId: 8453, verifyingContract: E.short(E.USDC.base, 4) }, primaryType: "Permit", message: { owner: E.short(remi.address, 4), spender: E.short(mallory.address, 4), value: MAX.toString(), nonce: "0", deadline: "1924992000" } }, { highlight: ["spender", "value", "deadline"] })}
        <div class="kv"><span class="k">${T("待签摘要", "digest to sign")}</span><span class="v"><code>${E.short(E.typedDataHash(permit), 8)}</code></span></div>`,
      why: T("拒绝：陌生的 spender（马洛里）、最大可能的金额、有效期到 2031 年。一旦签了，任何人都能提交 permit，再用 transferFrom 把你全部的 USDC 转走——你不付 Gas，也看不到任何交易。", "Reject: an unknown spender (Mallory), the largest possible value, valid until 2031. Once signed, anyone can submit the permit and then transferFrom every USDC you hold — you pay no gas and see no transaction."),
    },
    {
      site: T("钱包自己的发送页面", "the wallet's own send screen"), kind: T("交易：发送 ETH", "Transaction: send ETH"), good: true,
      show: () => `${jsonView({ chainId: 8453, to: sam.address, value: "0.005 ETH", data: "0x", nonce: 0, maxFeePerGas: "0.012 gwei" }, { highlight: ["to", "value"] })}
        <p class="demo-meta">${T("收款人来自已保存的联系人“萨姆”，40 个字符全部一致。交易哈希：", "Recipient from the saved contact “Sam”, all 40 characters match. Transaction hash: ")}<code>${E.short(thanks.hash, 8)}</code></p>`,
      why: T("可以签：你自己发起的转账，收款地址完整比对过，金额和网络都对。", "Sign: a transfer you started yourself, the full recipient address checked, amount and network as intended."),
    },
    {
      site: "free-boat-mint.example", kind: T("交易：调用 NFT 合约", "Transaction: call an NFT contract"), good: false,
      show: () => `${hexFields([{ hex: safa.slice(2, 10), label: "setApprovalForAll", cls: 2 }, { hex: safa.slice(10, 74), label: T("operator（操作员）", "operator"), cls: 1 }, { hex: safa.slice(74), label: "approved = true", cls: 4 }], { wrap: 64 })}
        <p class="demo-meta">${T("解码：setApprovalForAll(", "Decoded: setApprovalForAll(")}<code>${E.short(mallory.address, 4)}</code>, true)</p>`,
      why: T("拒绝：“免费铸造”根本不需要这一步。setApprovalForAll 让陌生的 operator 永久转走你在这个系列里的每一个 NFT。", "Reject: a “free mint” has no reason to ask for this. setApprovalForAll lets an unknown operator move every NFT you hold in the collection, forever."),
    },
    {
      site: "wallet-upgrade-now.example", kind: T("EIP-7702 授权", "EIP-7702 authorization"), good: false,
      show: () => `${jsonView({ chainId: 0, address: mallory.address, nonce: 1 }, { highlight: ["chainId", "address"] })}
        <div class="kv"><span class="k">${T("授权哈希 keccak256(0x05 ‖ rlp(…))", "auth hash keccak256(0x05 ‖ rlp(…))")}</span><span class="v"><code>${E.short(E.hex0x(E.authorizationHash(auth)), 8)}</code></span></div>
        <div class="kv"><span class="k">${T("你的账户将获得的代码", "code your account would get")}</span><span class="v"><code>${E.short(E.delegationDesignator(mallory.address), 8)}</code></span></div>`,
      why: T("拒绝：chainId 0 表示在每条链上都有效，委托会一直保留到被替换；陌生合约可以清空并转走你所有的资产。正规钱包只在钱包内部升级到它自己审计过的合约。", "Reject: chain id 0 makes it valid on every chain, and the delegation persists until replaced; an unknown contract could sweep everything. Real wallets upgrade only to their own audited contracts, from inside the wallet."),
    },
    {
      site: "verify-your-wallet.example", kind: T("消息签名：一串 32 字节的十六进制", "Message signature: a 32-byte hex string"), good: false,
      show: () => `<pre class="code"><code>${rawHash}</code></pre><p class="demo-meta">${T("网站说：“签下这串字符以验证钱包。”", "The site says: “Sign this string to verify your wallet.”")}</p>`,
      why: T(`拒绝：这是盲签。这 32 个字节恰好是雷米那笔 0.005 ETH 交易的签名哈希（${E.short(rawHash, 4)}）——对一个原始哈希签名，可能就是在签一笔你从没见过的交易。`, `Reject: this is blind signing. These 32 bytes are exactly the signing hash of Remi's 0.005 ETH transaction (${E.short(rawHash, 4)}) — signing a raw hash can mean signing a transaction you never saw.`),
    },
  ];

  let cur = 0, answers = new Array(CARDS.length).fill(null);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("签还是拒？六个真实风格的请求", "Sign or reject? Six realistic requests")}</div>
    <p class="demo-meta">${T("你是雷米。教学密钥——公开可见，切勿存入资金。网站和结果为模拟；摘要、调用数据和哈希为真实计算。", "You are Remi. Teaching keys — public, never fund them. Websites and outcomes are simulated; digests, calldata and hashes are computed for real.")}</p>
    <div class="ss-nav demo-btns"></div>
    <div class="demo-block ss-card"></div>
    <div class="demo-btns"><button type="button" class="demo-btn ss-sign">${T("签名", "Sign")}</button><button type="button" class="demo-btn ss-reject">${T("拒绝", "Reject")}</button><button type="button" class="demo-btn ss-next">${T("下一个 ▶", "Next ▶")}</button><button type="button" class="demo-btn ss-reset">${T("重来", "Start over")}</button></div>
    <div class="ss-verdict"></div>
    <div class="ss-score"></div>
    <p class="demo-tip">${T("看什么：每次先问三件事——这是什么类型的请求？把权力交给谁（spender、operator、委托合约）？多少、多久、哪条链？读不懂就拒绝。", "What to notice: ask three things every time — what kind of request is this? Who gets power (spender, operator, delegate)? How much, until when, on which chain? If you cannot read it, reject it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = CARDS[cur], a = answers[cur];
    $(".ss-nav").innerHTML = CARDS.map((_, i) => `<button type="button" class="demo-btn${i === cur ? " on" : ""}" data-i="${i}">${i + 1}${answers[i] == null ? "" : answers[i] === CARDS[i].good ? " ✓" : " ✗"}</button>`).join("");
    $(".ss-card").innerHTML = `<div class="kv"><span class="k">${T("网站", "site")}</span><span class="v"><code>${esc(c.site)}</code></span></div><div class="kv"><span class="k">${T("请求类型", "request type")}</span><span class="v">${c.kind}</span></div>${c.show()}`;
    $(".ss-verdict").innerHTML = a == null ? "" : `<div class="demo-log"><div class="${a === c.good ? "ok" : "bad"}">${a === c.good ? T("✓ 判断正确。", "✓ Right call.") : T("✗ 判断错误。", "✗ Wrong call.")} ${c.why}</div></div>`;
    const done = answers.filter((x) => x != null).length, right = answers.filter((x, i) => x != null && x === CARDS[i].good).length;
    $(".ss-score").innerHTML = stats([[T("已回答", "answered"), `${done} / ${CARDS.length}`], [T("答对", "correct"), `${right}`, right === done && done ? "pos" : ""], [T("被盗风险", "funds at risk"), answers.some((x, i) => x === true && !CARDS[i].good) ? T("有！", "yes!") : T("暂无", "none so far"), answers.some((x, i) => x === true && !CARDS[i].good) ? "neg" : "pos"]]);
  };
  const answer = (v) => { answers[cur] = v; draw(); };
  $(".ss-sign").addEventListener("click", () => answer(true));
  $(".ss-reject").addEventListener("click", () => answer(false));
  $(".ss-next").addEventListener("click", () => { cur = (cur + 1) % CARDS.length; draw(); });
  $(".ss-reset").addEventListener("click", () => { answers = new Array(CARDS.length).fill(null); cur = 0; draw(); });
  $(".ss-nav").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { cur = +b.dataset.i; draw(); } });
  draw();
}
