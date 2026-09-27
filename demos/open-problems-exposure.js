// open-problems-exposure — two views of "Q-day" (the day a quantum computer can run Shor's algorithm against 256-bit elliptic
// curves). Part 1: Harbor's own accounts — for Remi's account the public key is recovered for real from the signed 0.005 ETH
// thank-you transaction (_eth.js), which shows why every account that has ever signed is exposed. Part 2: a chain-level
// exposure model: exposed coins E0, of which L can never move (lost keys), the rest migrating at a rate m per year, Y years
// before Q-day: exposed(Y) = L + (E0 − L)(1 − m)^Y. The Bitcoin presets come from the course fact sheet (Google, March 2026;
// Chaincode, May 2025); the supply of about 19.9M BTC is approximate. The model is illustrative, not a forecast.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const remi = E.cast("remi"), sam = E.cast("sam");
  // Remi's first Base transaction (the course's standard example): recover the public key from its signature
  const tx = { type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" };
  const signed = E.signTx(tx, remi.key);
  const pub = E.recoverPubkey(E.unhex(signed.sighash.slice(2)), { r: signed.r, s: signed.s, yParity: signed.yParity });
  const pubHex = "0x" + E.hex(E.concat(E.bigToBytes(pub.x, 32), E.bigToBytes(pub.y, 32)));
  const fromPub = E.addressFromPubkey(pub);

  const ACC = {
    remi: { name: T("雷米的账户 0xF4Fc…0fd8", "Remi's account 0xF4Fc…0fd8"), key: "secp256k1 (ECDSA)", shown: true, rotate: false, verdict: "bad",
      why: T("它签过 0.005 ETH 的答谢交易和主网部署交易。任何人都能从签名里还原出公钥（下面现场还原）。Shor 算法能从公钥算出私钥。外部账户（EOA）换不了密钥，只能在 Q-day 之前把资产搬到新账户。", "It signed the 0.005 ETH thank-you and the mainnet deployment. Anyone can recover its public key from those signatures (recovered live below), and Shor's algorithm turns a public key into the private key. An EOA cannot change its key; the only defense is moving the assets to a new account before Q-day.") },
    sam: { name: T("萨姆的账户 0x427a…9081", "Sam's account 0x427a…9081"), key: "secp256k1 (ECDSA)", shown: true, rotate: false, verdict: "bad",
      why: T("萨姆付过 25 USDC、领过空投、在池子里买过 HBR：公钥早就公开了。萨姆的全部 HBR（至少是空投的 2,500 枚，再加上在池子里买的）都在一把 Q-day 当天可被算出的钥匙后面。", "Sam paid 25 USDC, claimed the airdrop and bought HBR in the pool, so the public key has long been public. All of Sam's HBR (at least the 2,500 airdropped, plus what Sam bought in the pool) sits behind a key that could be computed on Q-day.") },
    fresh: { name: T("只收过款、从没签过名的新地址", "A new address that has only received"), key: "secp256k1 (ECDSA)", shown: false, rotate: false, verdict: "warn",
      why: T("链上只有地址 = Keccak-256(公钥) 的后 20 字节。没有公钥，Shor 无从下手；用 Grover 反推一个 160 位地址约需 2^80 步，每一步都是一整次椭圆曲线乘法加哈希。但它第一次签名时公钥就公开了，从此和雷米的账户一样。", "The chain only knows the address, the last 20 bytes of Keccak-256(public key). Without the public key Shor has nothing to work on, and inverting a 160-bit address with Grover takes about 2^80 steps, each a full elliptic-curve multiplication plus a hash. The moment it signs, though, the key is public and it is in Remi's position.") },
    safe: { name: T("管理员 Safe（3/5 多签）", "Admin Safe (3-of-5)"), key: T("5 个 ECDSA 签名者", "5 ECDSA signers"), shown: true, rotate: true, verdict: "warn",
      why: T("每个签名者都签过 Safe 交易，5 个公钥都已公开；算出其中 3 把就能控制 Safe。好在 Safe 是合约：可以通过一笔交易换掉签名者，比如换成将来的抗量子签名验证合约（ERC-1271）。前提是在 Q-day 之前动手。", "Every signer has signed Safe transactions, so all five public keys are public, and computing three of them controls the Safe. But a Safe is a contract: one transaction can swap its signers, for example to a contract that checks post-quantum signatures (ERC-1271). The catch is doing it before Q-day.") },
    dao: { name: T("DAO 金库（TimelockController）", "DAO treasury (TimelockController)"), key: T("没有私钥", "no private key"), shown: false, rotate: true, verdict: "warn",
      why: T("合约没有私钥可偷，只听 Governor 的。但投票权来自 HBR 持有者，而他们大多是 EOA：谁在 Q-day 算出足够多大户的私钥，谁就能把 400 万 HBR 的法定人数凑出来。风险是间接的。", "A contract has no key to steal; it obeys only the Governor. But votes come from HBR holders, and most of them are EOAs: whoever computes enough large holders' keys on Q-day can assemble the 4,000,000 HBR quorum. The risk is indirect.") },
    hbr: { name: T("HBR 代币合约 0x81e2…DB18", "The HBR contract 0x81e2…DB18"), key: T("没有私钥；管理员角色已在上线时放弃", "no key; admin role renounced at launch"), shown: false, rotate: false, verdict: "ok",
      why: T("不可升级，Safe 在上线时放弃了管理员角色，合约本身没什么可偷的。危险在余额所在的账户，而不在代币合约。", "Non-upgradeable, and the Safe renounced its admin role at launch: there is nothing to take from the contract itself. The danger is in the accounts that hold balances, not in the token.") },
    passkey: { name: T("玩家的通行密钥智能账户", "A player's passkey smart account"), key: "P-256 (ECDSA)", shown: true, rotate: true, verdict: "warn",
      why: T("P-256 也是椭圆曲线，同样会被 Shor 攻破。但智能账户的验证逻辑是代码：可以换成哈希签名或格签名，地址不变（以太坊基金会的 Kohaku 仓库里已经有一个未审计的抗量子 4337 账户）。", "P-256 is an elliptic curve too, so Shor breaks it. But a smart account's validation is code: it can switch to a hash-based or lattice signature and keep its address (the EF's Kohaku repository already holds an unaudited post-quantum 4337 account).") },
    agent: { name: T("港务长的会话密钥", "The harbourmaster's session key"), key: "secp256k1 (ECDSA)", shown: true, rotate: true, verdict: "ok",
      why: T("7 天就过期，每笔最多 0.05 美元、每天最多 20 美元。就算被算出来，损失也被策略封顶。短命、有额度的密钥，天然更经得起慢慢逼近的威胁。", "It expires after 7 days and pays at most $0.05 a call and $20 a day. Even if it were computed, the policy caps the loss. Short-lived, capped keys are naturally robust against a threat that arrives slowly.") },
  };
  const PRESET = {
    google: { e0: 6.9, l: 1.1, label: T("比特币：约 690 万枚公钥可见（Google，2026 年 3 月）", "Bitcoin: ~6.9M BTC behind visible keys (Google, Mar 2026)") },
    chaincode: { e0: 6.26, l: 1.1, label: T("比特币：约 626 万枚（Chaincode，2025 年 5 月）", "Bitcoin: ~6.26M BTC (Chaincode, May 2025)") },
    p2pk: { e0: 1.7, l: 1.1, label: T("只算 P2PK 老输出：约 170 万枚（Google）", "Old P2PK outputs only: ~1.7M BTC (Google)") },
  };
  const SUPPLY = 19.9; // million BTC, approximate
  let acc = "remi", preset = "google";

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Q-day 那天，哪些钥匙会被算出来？", "On Q-day, whose keys can be computed?")}</div>
    <div class="demo-label">${T("① Harbor 的账户", "① Harbor's accounts")}</div>
    ${seg("oe-acc", Object.keys(ACC).map((k) => [k, ACC[k].name]), acc)}
    <div class="demo-block oe-acc-out"></div>
    <div class="demo-label" style="margin-top:14px">${T("② 整条链：Q-day 时还有多少币暴露在外？（示意模型，不是预测）", "② A whole chain: how many coins are still exposed on Q-day? (illustrative model, not a forecast)")}</div>
    ${seg("oe-pre", Object.keys(PRESET).map((k) => [k, PRESET[k].label]), preset)}
    <div class="demo-grid">
      ${slider("oe-y", T("离 Q-day 还有几年 Y", "Years until Q-day, Y"), 1, 15, 1, 5)}
      ${slider("oe-m", T("每年迁走的暴露币比例 m", "Share of exposed coins migrated per year, m"), 0, 60, 5, 20)}
      ${slider("oe-l", T("永远不会动的暴露币 L（百万枚，估计）", "Exposed coins that will never move, L (million, estimate)"), 0, 3, 0.1, 1.1)}
    </div>
    <div class="oe-stats"></div>
    <div class="oe-math"></div>
    <div class="oe-chart"></div>
    <p class="demo-tip">${T("看什么：签过一次名的账户都在上面第 ① 部分标红；能换钥匙的只有合约账户。第 ② 部分里，把迁移速度 m 拉到 60%，暴露量也降不到 L 以下——丢了钥匙的币永远不会自己迁走，这正是比特币社区争论“要不要冻结它们”的原因。", "What to notice: every account that has signed once is red in part ①, and only contract accounts can change their keys. In part ②, even m = 60% a year cannot push the exposure below L: coins whose keys are lost never migrate themselves, which is exactly why Bitcoin is arguing about whether to freeze them.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawAcc = () => {
    const a = ACC[acc];
    const tag = (c, zh, e) => `<span class="tag ${c}">${T(zh, e)}</span>`;
    const verdict = a.verdict === "bad" ? tag("bad", "Q-day 当天可被盗", "stealable on Q-day") : a.verdict === "warn" ? tag("hl", "可以补救，但要提前", "fixable, if done in time") : tag("ok", "损失有上限", "loss bounded");
    let extra = "";
    if (acc === "remi") {
      extra = `<div class="kv"><span class="k">${T("答谢交易的签名哈希", "Thank-you signing hash")}</span><span class="v"><code>${E.short(signed.sighash, 8)}</code></span></div>
        <div class="kv"><span class="k">${T("从 (r, s, yParity) 还原出的公钥（64 字节）", "Public key recovered from (r, s, yParity), 64 bytes")}</span><span class="v"><code style="word-break:break-all">${E.short(pubHex, 14)}</code></span></div>
        <div class="kv"><span class="k">${T("Keccak-256(公钥) 的后 20 字节", "Last 20 bytes of Keccak-256(public key)")}</span><span class="v hl"><code>${fromPub}</code> ${fromPub === remi.address ? "✓" : "✗"}</span></div>
        ${mathLine(String.raw`Q = \text{ecrecover}(z, r, s, v) \;\Rightarrow\; \text{${T("Shor 算法", "Shor")}}: \; Q = d\,G \to d`)}`;
    } else if (acc === "fresh") {
      extra = mathLine(String.raw`\text{${T("地址", "address")}} = \text{keccak256}(Q)[12{:}32], \qquad \text{Grover}: \; 2^{160} \to 2^{80}`);
    }
    $(".oe-acc-out").innerHTML = `<div class="kv"><span class="k">${T("签名算法", "Signature scheme")}</span><span class="v">${esc(a.key)}</span></div>
      <div class="kv"><span class="k">${T("公钥已上链公开？", "Public key already on chain?")}</span><span class="v">${a.shown ? T("是", "yes") : T("否", "no")}</span></div>
      <div class="kv"><span class="k">${T("能不能换钥匙（地址不变）", "Can it change keys (same address)?")}</span><span class="v">${a.rotate ? T("能", "yes") : T("不能", "no")}</span></div>
      <div class="kv"><span class="k">${T("结论", "Verdict")}</span><span class="v">${verdict}</span></div>
      <p>${esc(a.why)}</p>${extra}`;
  };

  let vals = {};
  const drawChain = () => {
    const P = PRESET[preset], Y = vals["oe-y"], m = vals["oe-m"] / 100;
    const L = Math.min(vals["oe-l"], P.e0), E0 = P.e0;
    const at = (y) => L + (E0 - L) * (1 - m) ** y;
    const ex = at(Y);
    $(".oe-stats").innerHTML = stats([
      [T("今天暴露的币 E₀", "Exposed today, E0"), `${E0.toFixed(2)}M`, "acc"],
      [T(`Q-day（${Y} 年后）仍暴露`, `Still exposed on Q-day (${Y} y)`), `${ex.toFixed(2)}M`, ex > 1 ? "neg" : "pos"],
      [T("占总供应量（约 1,990 万枚）", "Share of supply (≈ 19.9M)"), `${((ex / SUPPLY) * 100).toFixed(1)}%`, ex / SUPPLY > 0.05 ? "neg" : "pos"],
      [T("其中永远不会动的", "Of which can never move"), `${L.toFixed(1)}M`, "neg"],
    ]);
    $(".oe-math").innerHTML = mathLine(String.raw`\text{exposed}(Y) = L + (E_0 - L)(1-m)^{Y} = ${L.toFixed(1)} + ${(E0 - L).toFixed(2)} \times ${(1 - m).toFixed(2)}^{${Y}} = ${ex.toFixed(2)}\text{M}`);
    $(".oe-chart").innerHTML = lineChart({
      W: 600, H: 220, xmin: 0, xmax: 15, ymin: 0, ymax: Math.max(7, E0),
      xlabel: T("年", "years from now"), ylabel: T("暴露的币（百万）", "exposed coins (million)"),
      series: [{ f: at, cls: 2, label: T("仍暴露", "still exposed") }, { f: () => L, cls: 5, dashed: true, label: "L" }],
      markers: [{ x: Y, label: "Q-day" }],
      yfmt: (v) => v.toFixed(0) + "M", xfmt: (v) => String(v),
    });
  };

  onSeg(root, "oe-acc", (v) => { acc = v; drawAcc(); });
  onSeg(root, "oe-pre", (v) => { preset = v; drawChain(); });
  bindSliders(root, { "oe-y": (v) => T(`${v} 年`, `${v} y`), "oe-m": (v) => `${v}%`, "oe-l": (v) => `${(+v).toFixed(1)}M` }, (v) => { vals = v; drawChain(); });
  drawAcc();
}
