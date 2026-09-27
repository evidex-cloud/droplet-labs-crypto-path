// regulation — Harbor's jurisdiction checker: activities × places × date → which regime applies and at what stage.
// A simplified educational map built from _research/facts-governance-regulation.md (as of Sept 27, 2026).
// "check" means the lesson's sources do not settle the cell. Not legal advice. No network.
import { seg, onSeg, stats, esc } from "./_viz.js";

const ACTS = [
  ["pay", "作为商家收 USDC（卖通行证）", "Accept USDC for passes (merchant)"],
  ["airdrop", "给玩家空投 HBR", "Airdrop HBR to players"],
  ["sale", "向公众出售 HBR 换钱", "Sell HBR to the public for money"],
  ["custody", "替玩家保管加密资产（托管钱包）", "Hold players' crypto (custodial wallet)"],
  ["exchange", "自营 HBR/USDC 买卖服务", "Run an HBR/USDC trading service"],
  ["stable", "发行“Harbor 美元”稳定币", "Issue a “Harbor dollar” stablecoin"],
  ["market", "真钱 Harbor Cup 预测市场", "Real-money Harbor Cup market"],
  ["agent", "智能体用自有钱包付 API 费（x402）", "Agent pays APIs from its own wallet (x402)"],
];
const PLACES = [["us", "美国", "US"], ["eu", "欧盟", "EU"], ["uk", "英国", "UK"], ["hk", "香港", "Hong Kong"], ["sg", "新加坡", "Singapore"], ["jp", "日本", "Japan"]];
const DATES = [["2026-09-27", "2026-09", "Sep 2026"], ["2027-01-18", "2027-01-18", "Jan 18, 2027"], ["2027-07-10", "2027-07-10", "Jul 10, 2027"], ["2027-10-25", "2027-10-25", "Oct 25, 2027"], ["2028-07-18", "2028-07-18", "Jul 18, 2028"]];
const STATUS = {
  gen: ["一般法律", "general law", "ok"],
  lic: ["需牌照/登记", "licence", "bad"],
  sec: ["证券问题", "securities?", "bad"],
  cont: ["有争议", "contested", "bad"],
  sched: ["已排期", "scheduled", "hl"],
  open: ["未定", "unsettled", "hl"],
  chk: ["待核实", "check", ""],
};
const PRESETS = {
  harbor: ["pay", "airdrop", "market", "agent"],
  wallet: ["pay", "airdrop", "custody", "market", "agent"],
  exchange: ["sale", "custody", "exchange"],
  issuer: ["stable", "custody"],
};

// cell(activity, place, date) → [status, zh, en]
function cell(a, p, d) {
  const genius = d >= "2027-01-18", genius2 = d >= "2028-07-18", amlr = d >= "2027-07-10", ukNew = d >= "2027-10-25";
  const ukLic = ukNew
    ? ["lic", "2027 年 10 月 25 日起：新制度下须取得 FSMA 授权。", "From Oct 25, 2027: authorization under the new FSMA regime."]
    : ["lic", "目前：向 FCA 做反洗钱登记；完整授权制度 2027 年 10 月 25 日开始。", "Today: FCA anti-money-laundering registration; the full authorization regime starts Oct 25, 2027."];
  switch (a) {
    case "pay":
      return ["gen", "作为商家为自己的商品收稳定币：通常不需要加密牌照；税法、消费者保护和制裁规定照常适用。", "Being paid in stablecoins for your own product: usually no crypto license; tax, consumer and sanctions law still apply."];
    case "agent":
      return ["gen", p === "us" ? "从自己的钱包为服务付费：一般法律；收款方要做 OFAC 制裁筛查。" : "从自己的钱包为服务付费：一般法律；收款方要做当地制裁名单筛查。", p === "us" ? "Paying for services from your own wallet: general law; screen payees against OFAC sanctions lists." : "Paying for services from your own wallet: general law; screen payees against local sanctions lists."];
    case "airdrop":
      if (p === "us") return ["open", "SEC 2026 年 3 月的解释性文件涵盖空投；怎样宣传仍然重要；领取者可能要在收到时报税。见“证券法”一课。", "Covered by the SEC's March 2026 interpretation; how the airdrop is promoted still matters; recipients may owe tax on receipt. See the securities-law lesson."];
      if (p === "eu") return ["chk", "要核实：空投是否构成需要 MiCA 白皮书的“向公众发售”。", "Check whether the airdrop counts as an offer to the public that needs a MiCA white paper."];
      if (p === "uk") return ["chk", "要核实：面向英国消费者的宣传可能受金融推广规则约束。", "Check: marketing it to UK consumers may fall under the financial-promotions rules."];
      return ["chk", "本课资料未覆盖：核实当地证券与税务规则。", "Not covered by this lesson's sources: check local securities and tax rules."];
    case "sale":
      if (p === "us") return ["sec", "证券法问题（Howey）：注册，或使用豁免（Reg D、Reg S）。SEC 2026 年 8 月提出的 500 万 / 7,500 万美元豁免只是草案。", "A securities-law question (Howey): register, or use an exemption (Reg D, Reg S). The SEC's August 2026 $5M / $75M exemptions are only proposed."];
      if (p === "eu") return ["lic", "向公众发售须发布 MiCA 加密资产白皮书并通知本国监管机构（不做事前批准）。", "A public offer needs a MiCA crypto-asset white paper notified to the national authority (not pre-approved)."];
      if (p === "uk") return ukNew ? ["lic", "新制度（2027 年 10 月 25 日起）加上 2023 年起的金融推广规则。", "New regime (from Oct 25, 2027) on top of the promotions rules in place since 2023."] : ["lic", "自 2023 年 10 月 8 日起，面向英国消费者的加密推广受监管。", "Crypto promotions to UK consumers regulated since Oct 8, 2023."];
      if (p === "jp") return ["open", "2025 年 12 月的改革建议：发行人披露（白皮书）并入《金融商品交易法》；是否已立法尚未确认。", "The Dec 2025 reform plan adds issuer disclosure (white papers) under the FIEA; whether it passed is not confirmed."];
      return ["chk", "本课资料未覆盖：核实当地证券发行规则。", "Not covered by this lesson's sources: check local offering rules."];
    case "custody":
      if (p === "us") return ["lic", "替客户持有并转移资金：向 FinCEN 登记为资金转移业务，并取得各州牌照；银行执照是另一条路。", "Holding and moving customers' funds: FinCEN registration as a money transmitter plus state licenses; a bank charter is another route."];
      if (p === "eu") return ["lic", `MiCA CASP 授权（托管），过渡期 2026 年 7 月 1 日结束后必须持有；一张授权通行全欧盟。${amlr ? "AMLR（2027 年 7 月 10 日起）：不得开设匿名账户。" : ""}`, `MiCA CASP authorization (custody), required since the transition ended Jul 1, 2026; passported EU-wide.${amlr ? " AMLR (from Jul 10, 2027): no anonymous accounts." : ""}`];
      if (p === "uk") return ukLic;
      if (p === "hk") return ["lic", "通过证监会（SFC）的虚拟资产发牌制度（核实具体范围）。", "Licensing through the SFC's virtual-asset regime (check the exact scope)."];
      if (p === "sg") return ["lic", "需要 MAS 牌照；只服务海外客户的本地公司一般拿不到。", "Needs a MAS license; firms serving only overseas customers are generally not licensed."];
      return ["lic", "按《资金结算法》登记；改到《金融商品交易法》的方案已提出。", "Registration under the Payment Services Act; a move to the FIEA is proposed."];
    case "exchange":
      if (p === "us") return ["open", "没有市场结构法（CLARITY 受阻）：代币若是证券归证券法，衍生品归 CFTC，另需各州资金转移牌照。", "No market-structure statute (CLARITY stalled): securities law if the tokens are securities, CFTC rules for derivatives, plus state money-transmitter licenses."];
      if (p === "eu") return ["lic", `MiCA CASP 授权（交易平台 / 兑换），一张授权通行全欧盟。${amlr ? "AMLR：不得开设匿名账户。" : ""}`, `MiCA CASP authorization (trading platform / exchange), passported EU-wide.${amlr ? " AMLR: no anonymous accounts." : ""}`];
      if (p === "uk") return ukLic;
      if (p === "hk") return ["lic", "证监会（SFC）虚拟资产交易平台牌照。", "An SFC license for virtual-asset trading platforms."];
      if (p === "sg") return ["lic", "需要 MAS 牌照。", "Needs a MAS license."];
      return ["lic", "按《资金结算法》登记为加密资产交易服务商；改革方案已提出。", "Registration as a crypto-asset exchange under the Payment Services Act; reform proposed."];
    case "stable":
      if (p === "us") {
        if (!genius) return ["sched", "GENIUS 已立法，最迟 2027 年 1 月 18 日生效；实施细则只有草案。目前适用各州资金转移规则。", "GENIUS is enacted and takes effect by Jan 18, 2027 at the latest; rules are only proposed. Today: state money-transmission rules."];
        return ["lic", `只有获许可的发行人：1:1 储备、不付利息、能冻结和销毁；州监管路径上限 100 亿美元。${genius2 ? "2028 年 7 月 18 日起：服务商不得再提供未获许可的稳定币。" : ""}`, `Permitted issuers only: 1:1 reserves, no interest, freeze and burn; a state route up to $10B outstanding.${genius2 ? " From Jul 18, 2028: service providers may not offer non-permitted coins." : ""}`];
      }
      if (p === "eu") return ["lic", "电子货币代币（EMT）：发行人须持电子货币机构或信贷机构牌照；USDT 就因缺少授权在欧盟平台受限。", "An e-money token: the issuer needs an e-money or credit-institution license; USDT was restricted on EU venues for lacking an authorization."];
      if (p === "hk") return ["lic", "《稳定币条例》（2025 年 8 月 1 日起）要求金管局牌照；首批牌照 2026 年 4 月 10 日生效。", "An HKMA license under the Stablecoins Ordinance (since Aug 1, 2025); first licenses Apr 10, 2026."];
      if (p === "jp") return ["chk", "《资金结算法》下有稳定币框架，且不并入拟议的加密资产新定义；核实谁可以发行。", "A Payment Services Act stablecoin framework exists and stays outside the proposed new crypto definition; check who may issue."];
      return ["chk", "本课资料未覆盖：核实当地稳定币规则。", "Not covered by this lesson's sources: check local stablecoin rules."];
    case "market":
      if (p === "us") return ["cont", "CFTC 认为 DCM 上的事件合约是掉期；各州认为体育类合约是博彩。第三巡回法院（2026 年 4 月）支持 Kalshi，第九巡回（2026 年 8 月）支持内华达；CFTC 规则仍是草案。", "The CFTC treats event contracts on a DCM as swaps; states treat sports-style contracts as gambling. 3rd Circuit (Apr 2026) for Kalshi, 9th (Aug 2026) for Nevada; the CFTC rule is only proposed."];
      return ["chk", "多半涉及博彩或衍生品法律；本课资料无法定论，需咨询当地律师。", "Likely gambling or derivatives law; this lesson's sources don't settle it — ask local counsel."];
  }
  return ["chk", "", ""];
}
const QUESTIONS = {
  pay: ["收入怎样记账和报税？收款地址要不要做制裁筛查？", "How is the revenue booked and taxed? Do incoming addresses need sanctions screening?"],
  airdrop: ["空投怎样宣传？领取者在哪些国家要报税？要不要地域限制？", "How is the airdrop promoted? Where do recipients owe tax? Should some places be geo-blocked?"],
  sale: ["HBR 是否被当作投资出售？用哪条豁免？欧盟要不要白皮书？", "Is HBR sold as an investment? Which exemption? Does the EU need a white paper?"],
  custody: ["能不能改成玩家自托管，从而不碰客户资金？", "Could players self-custody instead, so Harbor never holds customer funds?"],
  exchange: ["能不能只用链上资金池，而不自营交易服务？", "Could an on-chain pool replace a trading service Harbor runs itself?"],
  stable: ["为什么不直接用已受监管的 USDC？", "Why not use USDC, whose issuer is already regulated?"],
  market: ["谁可以交易？在玩家所在地算不算博彩？裁决出错谁负责？", "Who may trade? Is it gambling where players live? Who is liable if it resolves wrongly?"],
  agent: ["收款方是谁？花费上限写在钱包策略里了吗？", "Who is being paid? Is the spending limit enforced by the wallet policy?"],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let date = "2026-09-27", preset = "harbor", sel = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 的司法辖区检查表（教学用，不构成法律意见）", "Harbor's jurisdiction checker (educational, not legal advice)")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("rg-pre", [["harbor", T("Harbor 现在", "Harbor today")], ["wallet", T("+ 托管钱包", "+ custodial wallet")], ["exchange", T("交易所业务", "exchange business")], ["issuer", T("稳定币发行人", "stablecoin issuer")]], preset)}</div>
    <div class="demo-grid">
      <div class="demo-block"><span class="demo-label">${T("活动", "Activities")}</span>
        ${ACTS.map(([k, z, e]) => `<label class="demo-check"><input type="checkbox" data-a="${k}"> ${T(z, e)}</label>`).join("")}</div>
      <div class="demo-block"><span class="demo-label">${T("玩家所在地", "Where players are")}</span>
        ${PLACES.map(([k, z, e]) => `<label class="demo-check"><input type="checkbox" data-p="${k}"> ${T(z, e)}</label>`).join("")}</div>
    </div>
    <div class="demo-row"><span class="demo-label">${T("日期", "As of")}</span>
      ${seg("rg-d", DATES.map(([v, z, e]) => [v, T(z, e)]), date)}</div>
    <div class="rg-stats"></div>
    <div class="rg-table" style="overflow-x:auto"></div>
    <div class="detail rg-detail"></div>
    <p class="demo-tip">${T("试试：从“Harbor 现在”切到“+ 托管钱包”，数一数多出来的红色格子；再选“稳定币发行人”，把日期拨过 2027 年 1 月 18 日，美国那格会从“已排期”变成“需牌照”。点任意格子看理由——英国和欧盟格子的说明也会随日期变化。这是按 2026 年 9 月资料简化的教学地图，“待核实”表示本课资料无法定论，不构成法律意见。", "Try it: switch from “Harbor today” to “+ custodial wallet” and count the new red cells; then pick “stablecoin issuer” and move the date past Jan 18, 2027 — the US cell turns from scheduled to license. Click any cell for the reason; the UK and EU explanations also change with the date. This is a simplified teaching map from Sept 2026 sources; “check” means the lesson's sources don't settle it. Not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const actBoxes = [...root.querySelectorAll("input[data-a]")], placeBoxes = [...root.querySelectorAll("input[data-p]")];
  const applyPreset = (k) => {
    actBoxes.forEach((b) => { b.checked = PRESETS[k].includes(b.dataset.a); });
    placeBoxes.forEach((b) => { b.checked = true; });
    sel = null;
    draw();
  };
  const draw = () => {
    const acts = ACTS.filter(([k]) => actBoxes.find((b) => b.dataset.a === k).checked);
    const places = PLACES.filter(([k]) => placeBoxes.find((b) => b.dataset.p === k).checked);
    const count = { gen: 0, lic: 0, sec: 0, cont: 0, sched: 0, open: 0, chk: 0 };
    let first = null;
    let html = `<table style="font-size:13px"><thead><tr><th>${T("活动", "Activity")}</th>${places.map(([, z, e]) => `<th>${T(z, e)}</th>`).join("")}</tr></thead><tbody>`;
    for (const [ak, az, ae] of acts) {
      html += `<tr><td style="min-width:${en ? 128 : 96}px">${T(az, ae)}</td>`;
      for (const [pk] of places) {
        const [s] = cell(ak, pk, date);
        count[s]++;
        if (!first && s !== "gen") first = [ak, pk];
        const [lz, le, cls] = STATUS[s];
        const on = sel && sel[0] === ak && sel[1] === pk;
        html += `<td><button type="button" class="demo-btn${on ? " on" : ""}" style="padding:3px 5px;white-space:nowrap" data-cell="${ak}|${pk}" aria-label="${esc(T(az, ae))}"><span class="tag ${cls}" style="white-space:nowrap">${T(lz, le)}</span></button></td>`;
      }
      html += `</tr>`;
    }
    html += `</tbody></table>`;
    $(".rg-table").innerHTML = acts.length && places.length ? html : `<div class="demo-warn">${T("至少选一项活动和一个地方。", "Pick at least one activity and one place.")}</div>`;
    const n = acts.length * places.length;
    $(".rg-stats").innerHTML = stats([
      [T("格子", "Cells"), String(n), "acc"],
      [T("需牌照/登记", "License needed"), String(count.lic), count.lic ? "neg" : "pos"],
      [T("证券或争议", "Securities / contested"), String(count.sec + count.cont), count.sec + count.cont ? "neg" : "pos"],
      [T("已排期或未定", "Scheduled / unsettled"), String(count.sched + count.open)],
      [T("一般法律", "General law"), String(count.gen), "pos"],
      [T("待核实", "Check"), String(count.chk)],
    ]);
    const pick = sel && acts.some(([k]) => k === sel[0]) && places.some(([k]) => k === sel[1]) ? sel : first || (acts.length && places.length ? [acts[0][0], places[0][0]] : null);
    if (!pick) { $(".rg-detail").innerHTML = T("选择活动和地方后，这里显示说明。", "Pick activities and places to see the explanation here."); return; }
    const [s, z, e] = cell(pick[0], pick[1], date);
    const A = ACTS.find(([k]) => k === pick[0]), P = PLACES.find(([k]) => k === pick[1]);
    const [lz, le, cls] = STATUS[s];
    const Q = QUESTIONS[pick[0]];
    $(".rg-detail").innerHTML = `<b>${esc(T(A[1], A[2]))} · ${esc(T(P[1], P[2]))}</b> <span class="tag ${cls}">${T(lz, le)}</span><br>${esc(T(z, e))}<br><small>${T("要问律师：", "Ask counsel: ")}${esc(T(Q[0], Q[1]))}</small>`;
  };
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-cell]"); if (!b) return;
    sel = b.dataset.cell.split("|");
    draw();
  });
  root.addEventListener("change", (ev) => { if (ev.target.matches("input[data-a], input[data-p]")) { sel = null; draw(); } });
  onSeg(root, "rg-pre", (v) => { preset = v; applyPreset(v); });
  onSeg(root, "rg-d", (v) => { date = v; draw(); });
  applyPreset(preset);
}
