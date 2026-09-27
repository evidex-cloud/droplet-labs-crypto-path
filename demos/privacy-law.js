// privacy-law — compliance-design lab. Harbor wants to let Harbor Cup winners withdraw prizes privately. Tick design choices and
// watch three things move: privacy from the public (bits of anonymity), whether hacked funds can exit privately, and the
// questions a lawyer will ask the developer. An educational model with illustrative numbers — not legal advice.
import { stats, meters, mathLine } from "./_viz.js";

const N = 1024, FLAGGED = 12, ALLOW = 50;   // illustrative pool: 1,024 deposits, 12 traced to a hack

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const OPTS = [
    ["fixed", T("固定面额", "Fixed denominations"), true, "p"],
    ["relay", T("中继 / 代付方替新地址付 Gas", "Relayers / paymaster pay the fresh address's gas"), true, "p"],
    ["assoc", T("关联集：排除被标记的存款", "Association set: exclude flagged deposits"), false, "c"],
    ["poi", T("存入时做清白证明（筛查名单）", "Proof of innocence at deposit (screening lists)"), false, "c"],
    ["vk", T("用户可以把查看密钥交给审计者", "Users can hand a viewing key to an auditor"), false, "c"],
    ["front", T("网站前端做制裁筛查", "Sanctions screening on the website front end"), false, "c"],
    ["kyc", T("Harbor 的入金通道做 KYC", "KYC at Harbor's on-ramp"), false, "c"],
    ["allow", T("只接受 50 个已 KYC 的存款", "Accept only 50 KYC'd deposits"), false, "c"],
    ["custody", T("Harbor 替用户保管资金（托管池）", "Harbor holds users' funds (custodial pool)"), false, "r"],
    ["admin", T("管理员密钥能冻结或升级池子", "An admin key can freeze or upgrade the pool"), false, "r"],
    ["fee", T("Harbor 对每笔取款抽成", "Harbor takes a fee on each withdrawal"), false, "r"],
  ];
  const on = Object.fromEntries(OPTS.map(([k, , d]) => [k, d]));
  const group = (g, title) => `<div class="demo-block"><span class="demo-label">${title}</span><br>${OPTS.filter((o) => o[3] === g).map(([k, lab]) => `<label class="demo-check"><input type="checkbox" class="pl-o" data-k="${k}"${on[k] ? " checked" : ""}> ${lab}</label>`).join("<br>")}</div>`;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("合规设计实验室：Harbor 杯奖金的私密取款", "Compliance-design lab: private withdrawals of Harbor Cup prizes")}</div>
    <div class="demo-grid">
      ${group("p", T("隐私机制", "Privacy mechanisms"))}
      ${group("c", T("合规机制", "Compliance mechanisms"))}
    </div>
    ${group("r", T("控制权与商业模式", "Control and business model"))}
    <div class="pl-stats"></div>
    <div class="pl-meters"></div>
    <div class="pl-math"></div>
    <div class="demo-out pl-out"></div>
    <p class="demo-meta">${T(`教学模型：池中 ${N} 笔存款，其中 ${FLAGGED} 笔追溯到一次黑客事件；缩减系数为示意。不是法律意见——规则因国家而异。`, `Educational model: ${N} deposits in the pool, ${FLAGGED} of them traced to a hack; the shrink factors are illustrative. Not legal advice — the rules differ by country.`)}</p>
    <p class="demo-tip">${T("试试：先只开两个隐私机制，看赃款能不能私密地出去；再加上关联集——隐私几乎不变，赃款却被挡住了。然后勾上“托管池”和“管理员密钥”：隐私和合规分数都没变，律师要问的问题却多了一串。", "Try it: start with only the two privacy mechanisms and see whether stolen funds can leave privately; add the association set — privacy barely moves, but the stolen funds are blocked. Then tick “custodial pool” and “admin key”: the privacy and compliance numbers stay put, but the list of questions a lawyer will ask grows.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    // who is in Sam's crowd, as seen by the public
    let set = on.allow ? ALLOW : on.assoc ? N - FLAGGED : N;
    const shrink = [];
    if (!on.fixed) { set /= 20; shrink.push(T("金额可匹配 ÷20", "amounts matchable ÷20")); }
    if (!on.relay) { set /= 10; shrink.push(T("补 Gas 泄露 ÷10", "gas funding leaks ÷10")); }
    set = Math.max(1, set);
    const bits = Math.log2(set);
    const blocked = on.allow || on.assoc || on.poi;
    const stolenOut = blocked ? 0 : FLAGGED;
    const canProve = on.assoc || on.poi || on.vk || on.allow;
    const insiders = [];
    if (on.kyc || on.allow) insiders.push(T("Harbor（以及能强制 Harbor 交出记录的人）知道存款人的身份", "Harbor — and anyone who can compel Harbor — knows depositors' identities"));
    if (on.custody) insiders.push(T("Harbor 看得到每个账户，也能动用资金", "Harbor sees every account and can move the funds"));
    if (on.admin) insiders.push(T("管理员能冻结资金或换掉合约代码", "the admin can freeze funds or swap the contract code"));
    if (on.vk) insiders.push(T("用户自己选定的审计者（事后、逐人）", "auditors that each user chooses (after the fact, one user at a time)"));
    if (on.assoc) insiders.push(T("ASP 看得到存款标签，但看不到谁取了哪笔", "the ASP sees deposit labels, not who withdrew which"));
    const q = [];
    if (on.custody) q.push(T("托管他人资金：这通常就是货币转移/托管业务的定义——需要牌照吗？", "Holding other people's funds is the textbook case of money transmission or custody — does Harbor need a license?"));
    if (on.admin) q.push(T("能冻结或升级，就不再是“不可变的代码”：Van Loon 案的推理正是建立在不可变性之上。", "Code that can be frozen or upgraded is no longer “immutable”: the Van Loon reasoning rested on immutability."));
    if (on.fee) q.push(T("按笔抽成，让这项服务看起来更像一门为他人转移资金的生意。", "A fee per transfer makes the service look more like a business moving money for others."));
    if (!blocked && !on.front) q.push(T("没有任何筛查：受制裁的人或黑客都能用它，而与受制裁者交易本身就是被禁止的。", "No screening at all: sanctioned persons and hackers can use it, and dealing with sanctioned persons is prohibited whatever the tool."));
    if (on.front && !blocked) q.push(T("前端筛查只拦住走 Harbor 网站的人；直接调用合约就能绕过。", "Front-end screening stops only people who use Harbor's website; calling the contract directly bypasses it."));
    if (on.kyc || on.allow) q.push(T("收集身份数据：数据保护义务；若 Harbor 是受监管的服务商（欧盟的 CASP），旅行规则和 2027 年起的 AMLR 都适用。", "Collecting identities brings data-protection duties; if Harbor is a regulated provider (a CASP in the EU), the travel rule and, from 2027, the AMLR apply."));
    $(".pl-stats").innerHTML = stats([
      [T("公众眼中的匿名性", "Anonymity from the public"), `${bits.toFixed(2)} ${T("位", "bits")}`, bits >= 8 ? "pos" : bits < 4 ? "neg" : ""],
      [T("赃款能私密取出？", "Can stolen funds exit privately?"), stolenOut ? T(`能（${FLAGGED} 笔）`, `yes (${FLAGGED} deposits)`) : T("不能——只能公开退出", "no — public exit only"), stolenOut ? "neg" : "pos"],
      [T("老实用户能证明清白？", "Can honest users prove they are clean?"), canProve ? T("能", "yes") : T("不能", "no"), canProve ? "pos" : "neg"],
      [T("律师会追问的点", "Points a lawyer will press"), String(q.length), q.length > 2 ? "neg" : ""],
    ]);
    $(".pl-meters").innerHTML = meters([
      [T("隐私（位，满分 10）", "Privacy (bits, of 10)"), bits, 10, bits >= 8 ? 3 : 2, bits.toFixed(2)],
      [T("挡住赃款", "Stolen funds kept out"), stolenOut ? 0 : 1, 1, 3, stolenOut ? "0%" : "100%"],
      [T("开发者的法律疑问", "Developer's legal questions"), q.length, 6, 2, String(q.length)],
    ]);
    $(".pl-math").innerHTML = mathLine(String.raw`H = \log_2 ${Number.isInteger(set) ? set : set.toFixed(1)} = ${bits.toFixed(2)}\ \text{${T("位", "bits")}}`)
      + (shrink.length ? `<p class="demo-meta">${T("匿名集缩水：", "Crowd shrinks: ")}${shrink.join(en ? ", " : "，")}</p>` : "");
    $(".pl-out").innerHTML = `<b>${T("除了公众，还有谁看得更多：", "Who sees more than the public:")}</b> ${insiders.length ? insiders.join(en ? "; " : "；") : T("没有人——链上只有公开数据。", "nobody — only the public data exists.")}`
      + (q.length ? `<br><b>${T("律师会问：", "A lawyer will ask:")}</b><br>` + q.map((x) => "· " + x).join("<br>") : "");
  };
  root.querySelectorAll(".pl-o").forEach((el) => el.addEventListener("change", () => { on[el.dataset.k] = el.checked; draw(); }));
  draw();
}
