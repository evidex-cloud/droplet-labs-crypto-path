// hack-casebook-defence — "which defense would have stopped it?" A matching quiz over nine publicly reported incidents.
// Each round shows what happened (high level, as reported) and four candidate defenses; the answer explains why the right
// defense cuts the root cause and names the lesson in this course that teaches it. No attack code, no network.
import { COURSE } from "../content/manifest.js?v=1";
import { stats, esc } from "./_viz.js";

const DEF = {
  cei: { zh: "检查-生效-交互，加重入锁", en: "Checks-effects-interactions plus a reentrancy guard", lesson: "vulnerabilities" },
  init: { zh: "锁住初始化函数，收紧访问控制", en: "Locked initializers and strict access control", lesson: "vulnerabilities" },
  verify: { zh: "在可信设备上核对交易内容和哈希", en: "Verify the transaction content and hash on a trusted device", lesson: "opsec" },
  indep: { zh: "真正独立的签名人、撤销过期权限、监控流出", en: "Truly independent signers, revoked stale permissions, outflow monitoring", lesson: "opsec" },
  oracle: { zh: "难以操纵的预言机价格和借款上限", en: "Manipulation-resistant oracle prices and borrow caps", lesson: "oracles" },
  multi: { zh: "多个相互独立的跨链验证方", en: "Several independent bridge verifiers", lesson: "bridges" },
  review: { zh: "像审新代码一样审每次升级，加不变量测试", en: "Review every upgrade like new code, with invariant tests", lesson: "audits" },
  round: { zh: "舍入永远偏向协议", en: "Round in the protocol's favor", lesson: "vulnerabilities" },
  lock: { zh: "更高的多签阈值加足够长的时间锁", en: "A higher multisig threshold plus a long enough timelock", lesson: "opsec" },
  bounty: { zh: "把漏洞赏金翻倍", en: "Double the bug bounty", lesson: "audits" },
  immut: { zh: "把合约改成不可升级", en: "Make the contracts immutable", lesson: "deploy-upgrade" },
};

// right answer + three distractors, in display order (the right one sits in a different place each round)
const ROUNDS = [
  { name: "The DAO · 2016", opts: ["verify", "cei", "oracle", "multi"], ok: "cei",
    what: ["合约先把 ETH 转给提款人、之后才更新账本；提款人的合约在收款回调里再次提款，一遍又一遍。", "The contract sent ETH to the withdrawer before updating its ledger; the withdrawer's contract withdrew again from inside the payment callback, again and again."],
    why: ["先记账、再转账（检查-生效-交互），嵌套的调用就只会读到 0；重入锁再补上一层。", "Write the ledger first, pay last (checks-effects-interactions), and a nested call reads zero; a reentrancy guard adds a second layer."] },
  { name: "Ronin · 2022", opts: ["round", "oracle", "cei", "indep"], ok: "indep",
    what: ["跨链桥需要 9 个验证者签名中的 5 个。攻击者拿到同一家公司的 4 把密钥，外加一份早该撤销却从未撤销的白名单签名。", "The bridge needed 5 of 9 validator signatures. The attacker obtained 4 keys held by one company, plus an allowlist signature that should have been revoked long before."],
    why: ["阈值只在签名人真正独立时才有意义；4 把密钥在一个组织手里，再加一份过期权限，5-of-9 就只剩一道门。监控流出本可以缩短 6 天的发现时间。", "A threshold only means something when signers are truly independent; 4 keys in one organization plus a stale permission left one door. Outflow monitoring would have cut the 6 days it took to notice."] },
  { name: "Bybit · 2025", opts: ["verify", "immut", "bounty", "round"], ok: "verify",
    what: ["签名人用硬件钱包批准了一笔界面上看起来很正常的转账。被攻破的网页前端换掉了载荷：真正签下的是一个替换多签实现合约的 delegatecall。", "Signers approved, on hardware wallets, a transfer that looked normal in the web interface. A compromised front end had swapped the payload: what they actually signed was a delegatecall that replaced the multisig's implementation."],
    why: ["合约本身没有漏洞，赏金和不可升级都帮不上忙。唯一切中根因的是：在可信设备上独立核对交易内容和哈希，而不是相信网页显示的内容。", "The contracts had no bug, so a bounty or immutability would not help. What cuts the root cause is independently checking the transaction content and hash on a trusted device instead of trusting what the web page shows."] },
  { name: "Mango Markets · 2022", opts: ["multi", "init", "oracle", "verify"], ok: "oracle",
    what: ["一个流动性很浅的市场价格被推高，协议按这个价格给抵押品估值，于是借出远超真实价值的资金。", "A thin market's price was pushed up; the protocol valued collateral at that price and lent far more than the collateral was really worth."],
    why: ["协议信任了一个可以被便宜地推动的价格。难以操纵的预言机价格和对浅流动性抵押品的借款上限，直接切断这条路。", "The protocol trusted a price that was cheap to move. Manipulation-resistant oracle prices and borrow caps on thin collateral cut that path directly."] },
  { name: "Parity multisig · 2017", opts: ["init", "lock", "multi", "oracle"], ok: "init",
    what: ["钱包的初始化函数在初始化之后还能被再次调用（通过一个转发任意调用的兜底函数），调用者就成了所有者。", "The wallet's initialization function could be called again after initialization (through a fallback that forwarded arbitrary calls), and the caller became the owner."],
    why: ["这是访问控制问题：初始化只能跑一次，特权函数必须写明谁能调用。", "It is an access-control failure: initialization must run exactly once, and every privileged function must say who may call it."] },
  { name: "KelpDAO rsETH · 2026", opts: ["cei", "round", "bounty", "multi"], ok: "multi",
    what: ["据 rekt.news，这条跨链路由只配置了一个验证方。攻击者攻破了它依赖的 RPC 节点，喂给它伪造的链状态，它就签下了一条假消息。", "According to rekt.news, the bridge route was configured with a single verifier. The attacker compromised the RPC nodes it relied on and fed it forged chain state, so it signed a fake message."],
    why: ["消息层本来支持多个验证方，应用把它配成了 1-of-1。多个相互独立的验证方（和独立的数据源）意味着攻击者要同时骗过几个。", "The messaging layer supported several verifiers; the application configured one. Several independent verifiers (and independent data sources) mean the attacker must fool several at once."] },
  { name: "Nomad · 2022", opts: ["oracle", "indep", "review", "cei"], ok: "review",
    what: ["一次常规升级在初始化时把一个全零值设成了“可信根”，结果任何消息都被当作已经证明过；很多人照抄了第一笔攻击交易。", "A routine upgrade initialized an all-zero value as a trusted root, so every message counted as proven; many people copied the first attack transaction."],
    why: ["升级就是新代码。像审新代码一样审它，再加一条不变量测试——“未经证明的消息永远不被接受”——就能在上线前抓住它。", "An upgrade is new code. Reviewing it like new code, with an invariant test that an unproven message is never accepted, would have caught it before launch."] },
  { name: "Balancer v2 · 2025", opts: ["lock", "verify", "indep", "round"], ok: "round",
    what: ["每次兑换在缩放金额时都向下取整，误差不到一个最小单位；攻击者先把池子余额压得很小，再在一笔批量兑换里串起许多步。", "Every swap rounded down while scaling amounts, an error below one base unit; the attacker first shrank the pool's balances, then chained many steps in one batch swap."],
    why: ["单次误差无害，前提是它永远落在协议一侧。舍入偏向协议，重复操作就一无所获。", "One tiny error is harmless if it always falls on the protocol's side. Round in the protocol's favor and repetition gains nothing."] },
  { name: "Drift · 2026", opts: ["round", "lock", "oracle", "init"], ok: "lock",
    what: ["据 rekt.news，一场约六个月的社会工程攻击拿下了贡献者密钥。管理员是 2-of-5 多签，没有时间锁，攻击者拿到两把密钥就能立刻动手。", "According to rekt.news, a roughly six-month social-engineering campaign compromised contributor keys. The admin was a 2-of-5 multisig with no timelock, so two keys let the attacker act at once."],
    why: ["更高的阈值让攻击者需要更多密钥；长于“发现 + 响应”的时间锁把一次无声的盗窃变成一次公开、可取消的操作。", "A higher threshold means the attacker needs more keys; a timelock longer than detection plus response turns a silent theft into a public, cancellable action."] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const link = (id) => { const l = LES.get(id); return l ? `<a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a>` : ""; };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("哪条防线本可以挡住它？", "Which defense would have stopped it?")}</div>
    <p class="demo-meta">${T("九个公开报道的事件，只描述高层经过。每轮选一条最能切中根因的防线。", "Nine publicly reported incidents, described at a high level. In each round, pick the defense that cuts the root cause.")}</p>
    <div class="hd-stats"></div>
    <div class="hd-q demo-block"></div>
    <div class="hd-opts demo-btns"></div>
    <div class="hd-fb demo-out" style="font-family:inherit"></div>
    <div class="demo-btns"><button type="button" class="demo-btn hd-next">${T("下一题 ▶", "Next ▶")}</button><button type="button" class="demo-btn hd-reset">${T("重新开始", "Start over")}</button></div>
    <p class="demo-tip">${T("看什么：有几轮会出现“听起来很安全”的错误选项（比如加赏金、改成不可升级）。它们都是好习惯，却碰不到那次事故的根因——防线要对准信任被打破的那一层。",
      "What to notice: some rounds offer wrong options that sound safe (a bigger bounty, immutability). They are good habits, but they do not touch that incident's root cause; a defense has to aim at the layer where trust broke.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  let i = 0, score = 0, answered = 0, done = false;

  function head() {
    $(".hd-stats").innerHTML = stats([
      [T("第几题", "Round"), `${Math.min(i + 1, ROUNDS.length)} / ${ROUNDS.length}`, "acc"],
      [T("答对", "Correct"), `${score} / ${answered}`, score === answered ? "pos" : "neg"],
    ]);
  }
  function show() {
    const r = ROUNDS[i];
    done = false;
    head();
    $(".hd-q").innerHTML = `<b>${esc(r.name)}</b><p>${esc(en ? r.what[1] : r.what[0])}</p>`;
    $(".hd-opts").innerHTML = r.opts.map((k) => `<button type="button" class="demo-btn" data-opt="${k}">${esc(en ? DEF[k].en : DEF[k].zh)}</button>`).join("");
    $(".hd-fb").innerHTML = `<span class="demo-meta">${T("选一个答案。", "Pick an answer.")}</span>`;
    root.querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.opt)));
  }
  function pick(k) {
    const r = ROUNDS[i];
    if (!done) { done = true; answered++; if (k === r.ok) score++; }
    root.querySelectorAll("[data-opt]").forEach((b) => {
      b.classList.toggle("on", b.dataset.opt === r.ok);
      b.disabled = true;
    });
    const right = k === r.ok;
    $(".hd-fb").innerHTML = `<p><span class="pill ${right ? "ok" : "bad"}">${right ? T("对", "Right") : T("不对", "Not quite")}</span>
      <b>${esc(en ? DEF[r.ok].en : DEF[r.ok].zh)}</b></p>
      <p>${esc(en ? r.why[1] : r.why[0])}</p>
      <p>${T("讲这条防线的课：", "Where the course teaches it: ")}${link(DEF[r.ok].lesson)}</p>`;
    head();
  }
  $(".hd-next").addEventListener("click", () => {
    if (i < ROUNDS.length - 1) { i++; show(); return; }
    $(".hd-q").innerHTML = `<b>${T("完成", "Done")}</b><p>${T(`九题答对 ${score} 题。密钥类事故对应运维安全，代码类对应漏洞与审计，价格类对应预言机。`, `${score} of 9 correct. Key incidents map to operational security, code incidents to vulnerabilities and audits, price incidents to oracles.`)}</p>`;
    $(".hd-opts").innerHTML = "";
    $(".hd-fb").innerHTML = "";
  });
  $(".hd-reset").addEventListener("click", () => { i = 0; score = 0; answered = 0; show(); });
  show();
}
