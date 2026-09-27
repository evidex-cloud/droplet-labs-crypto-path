// crypto-history-keys — "who held the keys?": classify nine famous failures (2014–2026) by root cause — custody, keys &
// infrastructure, code bug, or mechanism design — and see whether self-custody would have protected ordinary users.
// Facts per case come from the course fact sheets (dated); no computation beyond the score.
const CATS = {
  custody: ["托管：别人替用户保管资金", "Custody: someone else held users' funds"],
  keys: ["私钥与基础设施：签名人、服务器或验证者被攻破", "Keys & infrastructure: signers, servers or verifiers compromised"],
  code: ["代码漏洞：合约照写的执行，而不是照想的", "Code bug: the contract did what was written, not what was meant"],
  design: ["机制设计：机制本身不稳定", "Design: the mechanism itself was unstable"],
};
const CASES = [
  { name: "Mt. Gox", year: 2014, cat: "custody", self: "yes",
    zh: "曾经最大的比特币交易所暂停提现并倒闭，据报道约 850,000 枚 BTC 不翼而飞。", en: "Once the largest bitcoin exchange, it halted withdrawals and collapsed; about 850,000 BTC were reported missing.",
    whyZh: "币在交易所手里；提到自己钱包里的人不受影响。", whyEn: "The coins sat with the exchange; users who had withdrawn to their own wallets were unaffected." },
  { name: "The DAO", year: 2016, cat: "code", self: "no",
    zh: "一个投资合约的重入漏洞，让攻击者抽走了 360 万枚 ETH，约占其持有量的三分之一。", en: "A reentrancy bug in an investment contract let an attacker drain 3.6M ETH, about a third of its holdings.",
    whyZh: "资金按设计就锁在合约里；问题出在代码本身，谁持有私钥都一样。", whyEn: "The funds were in the contract by design; the flaw was in the code, whoever held keys." },
  { name: "Terra UST", year: 2022, cat: "design", self: "no",
    zh: "UST 靠铸造 LUNA 来维持 1 美元锚定；一场挤兑不断铸造 LUNA，直到两者一起崩溃。", en: "UST held its $1 peg by minting LUNA; a run kept minting LUNA until both collapsed.",
    whyZh: "币本身失去了价值；放在谁的钱包里都没用。", whyEn: "The coin itself lost its value; whose wallet it sat in made no difference." },
  { name: "Celsius", year: 2022, cat: "custody", self: "yes",
    zh: "一家支付高收益的加密借贷平台冻结提现，随后申请破产。", en: "A crypto lender paying high yields froze withdrawals and then filed for bankruptcy.",
    whyZh: "储户把币交给平台去放贷；平台把钱压在了高风险的地方。自己保管的币不受影响。", whyEn: "Depositors handed coins to the lender, which took risks with them; self-held coins were unaffected." },
  { name: "FTX", year: 2022, cat: "custody", self: "yes",
    zh: "交易所的客户存款被一家关联交易公司动用，几天之内崩溃。", en: "An exchange's customer deposits had been used by an affiliated trading firm; it collapsed within days.",
    whyZh: "典型的托管失败：提走的币是安全的。", whyEn: "A textbook custody failure: withdrawn coins were safe." },
  { name: "Ronin bridge", year: 2022, cat: "keys", self: "no",
    zh: "攻击者控制了跨链桥 9 把验证者密钥中的 5 把，提走约 6.24 亿美元。", en: "Attackers controlled 5 of the bridge's 9 validator keys and withdrew about $624M.",
    whyZh: "被偷的是桥里锁着的资产；持有桥上“包装”代币的用户，不管钱包在谁手里都失去了支撑。", whyEn: "The stolen assets were locked in the bridge; holders of the bridged tokens lost their backing whoever held the wallet." },
  { name: "Euler", year: 2023, cat: "code", self: "no",
    zh: "donateToReserves 函数缺少健康度检查，攻击者让自己的仓位资不抵债再清算它，约 1.97 亿美元（后来归还）。", en: "A missing health check in donateToReserves let an attacker bankrupt its own position and liquidate it: about $197M (later returned).",
    whyZh: "存进协议的资金暴露在合约漏洞之下，这是使用 DeFi 的固有风险。", whyEn: "Funds deposited in a protocol are exposed to its bugs; that is the inherent risk of using DeFi." },
  { name: "Bybit", year: 2025, cat: "keys", self: "yes",
    zh: "Safe{Wallet} 一名开发者的电脑被入侵，恶意界面让签名人批准了一次升级，交出约 15 亿美元的 ETH。", en: "A compromised Safe{Wallet} developer machine served a malicious interface; signers approved an upgrade that handed over about $1.5B of ETH.",
    whyZh: "被盗的是交易所自己的冷钱包；自己保管 ETH 的人不受影响。攻击手段是私钥与基础设施，受害形式是托管。", whyEn: "The exchange's own cold wallet was drained; people holding their own ETH were unaffected. The attack was on keys and infrastructure; the exposure was custody." },
  { name: "KelpDAO rsETH", year: 2026, cat: "keys", self: "no",
    zh: "一条只由单个验证者把关的跨链路线被喂了伪造数据，放出 116,500 枚 rsETH（约 2.9 亿美元）。", en: "A bridge route secured by a single verifier was fed forged data and released 116,500 rsETH (about $290M).",
    whyZh: "失去支撑的是 rsETH 这个代币本身；自托管挡不住。", whyEn: "The rsETH token itself lost backing; self-custody could not help." },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let i = 0, score = 0, mine = 0, answered = new Map();
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("谁握着私钥？给九次著名的失败归类", "Who held the keys? Classify nine famous failures")}</div>
    <div class="chx-card"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn chx-next">${T("下一个案例 ▶", "Next case ▶")}</button>
      <button type="button" class="demo-btn chx-all">${T("显示全部答案", "Show all answers")}</button>
      <button type="button" class="demo-btn chx-reset">${T("重来", "Start over")}</button>
    </div>
    <div class="chx-sum"></div>
    <p class="demo-tip">${T("看什么：托管类失败，只要把币放在自己钱包里就能躲开；代码漏洞和机制设计的失败，自托管救不了你。这就是为什么先要弄清你暴露在哪一种风险之下。", "What to notice: custody failures are avoided by holding your own coins; code bugs and design failures are not. That is why the first question is always which kind of risk you are exposed to.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawCard = () => {
    const c = CASES[i], a = answered.get(i);
    $(".chx-card").innerHTML = `<div class="scn">
      <div class="scn-q"><span class="tag hl">${c.year}</span> <b>${c.name}</b> · ${T(c.zh, c.en)} <small>(${i + 1}/${CASES.length})</small></div>
      <div class="demo-btns">${Object.entries(CATS).map(([k, lbl]) => `<button type="button" class="demo-btn chx-cat${a && k === c.cat ? " on" : ""}" data-k="${k}">${T(lbl[0], lbl[1])}</button>`).join("")}</div>
      ${a ? `<div class="scn-meta">${a === c.cat ? `<span class="pill ok">${T("答对了", "Correct")}</span>` : `<span class="pill bad">${T("不对", "Not quite")}</span> ${T("正确答案：", "Answer: ")}${T(CATS[c.cat][0], CATS[c.cat][1])}`}<br>
        <b>${T("自托管能保护普通用户吗？", "Would self-custody have protected ordinary users?")}</b> ${c.self === "yes" ? `<span class="tag ok">${T("能", "yes")}</span>` : `<span class="tag bad">${T("不能", "no")}</span>`} ${T(c.whyZh, c.whyEn)}</div>` : ""}
    </div>`;
    root.querySelectorAll(".chx-cat").forEach((b) => b.addEventListener("click", () => {
      if (answered.has(i)) return;
      answered.set(i, b.dataset.k); mine++; if (b.dataset.k === CASES[i].cat) score++;
      drawCard(); drawSum();
    }));
  };
  const drawSum = () => {
    const n = answered.size;
    $(".chx-sum").innerHTML = n ? `<div class="demo-out-sm">${T(`你答了 ${mine} 题，答对 ${score} 题`, `You answered ${mine}, ${score} correct`)}</div>` + (n === CASES.length ? `<table><thead><tr><th>${T("案例", "Case")}</th><th>${T("根因", "Root cause")}</th><th>${T("自托管有用？", "Self-custody helps?")}</th></tr></thead><tbody>${CASES.map((c) => `<tr><td>${c.year} · ${c.name}</td><td>${T(CATS[c.cat][0].split("：")[0], CATS[c.cat][1].split(":")[0])}</td><td>${c.self === "yes" ? T("能", "yes") : T("不能", "no")}</td></tr>`).join("")}</tbody></table>` : "") : "";
  };
  $(".chx-next").addEventListener("click", () => { i = (i + 1) % CASES.length; drawCard(); });
  $(".chx-all").addEventListener("click", () => { CASES.forEach((c, k) => { if (!answered.has(k)) answered.set(k, c.cat); }); drawCard(); drawSum(); });
  $(".chx-reset").addEventListener("click", () => { i = 0; score = 0; mine = 0; answered = new Map(); drawCard(); drawSum(); });
  drawCard(); drawSum();
}
