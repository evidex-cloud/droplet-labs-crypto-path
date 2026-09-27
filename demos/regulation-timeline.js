// regulation-timeline — a filterable policy timeline 2021–2028 (US, EU, UK, Asia, global), each entry tagged by status:
// enacted law · starts applying · agency action (final rule, exemption, interpretation, guidance) · proposal · stalled.
// Dates from _research/facts-governance-regulation.md (as of Sept 27, 2026). Educational, not legal advice. No network.
import { seg, onSeg, stats, esc } from "./_viz.js";

const TODAY = "2026-09-27";
// [date, region, kind, zh, en]
const EVENTS = [
  ["2021-09-24", "asia", "law", "中国内地：全面禁止加密交易与挖矿（2017 年 9 月已禁 ICO）", "Mainland China: ban on crypto trading and mining (ICOs banned since Sept 2017)"],
  ["2023-10-08", "uk", "start", "英国：加密资产金融推广规则开始适用", "UK: crypto financial-promotions rules apply"],
  ["2024-06-30", "eu", "start", "欧盟 MiCA：稳定币章节（ART / EMT）开始适用", "EU MiCA: stablecoin titles (ART / EMT) apply"],
  ["2024-12-30", "eu", "start", "欧盟 MiCA 全面适用，包括 CASP 牌照", "EU MiCA applies in full, including CASP authorization"],
  ["2025-01-21", "us", "agency", "美国 SEC 成立加密工作组（Peirce 牵头）", "US SEC forms its Crypto Task Force (led by Peirce)"],
  ["2025-01-30", "us", "agency", "美国 SEC：SAB 122 撤销 SAB 121（银行托管的会计障碍）", "US SEC: SAB 122 rescinds SAB 121 (the custody accounting barrier)"],
  ["2025-02-27", "us", "agency", "美国 SEC 撤回对 Coinbase 的诉讼；员工声明：模因币一般不是证券", "US SEC drops the Coinbase case; staff statement: meme coins generally not securities"],
  ["2025-03-07", "us", "agency", "美国 OCC 第 1183 号解释函：银行可做加密托管", "US OCC Interpretive Letter 1183: banks may offer crypto custody"],
  ["2025-04-07", "us", "agency", "美国司法部备忘录《终结以起诉代替监管》", "US DOJ memo “Ending Regulation By Prosecution”"],
  ["2025-06-30", "asia", "start", "新加坡：只服务海外客户的本地公司也须持牌（MAS 一般不发）", "Singapore: firms serving only overseas customers need a license (MAS generally won't grant one)"],
  ["2025-07-17", "us", "proposal", "美国众议院以 294 比 134 通过 CLARITY 法案", "US House passes the CLARITY Act 294–134"],
  ["2025-07-18", "us", "law", "美国 GENIUS 法案签署成为法律（Pub. L. 119-27）", "US GENIUS Act signed into law (Pub. L. 119-27)"],
  ["2025-08-01", "asia", "start", "香港《稳定币条例》生效：发行须向金管局申领牌照", "Hong Kong Stablecoins Ordinance in effect: issuers need an HKMA license"],
  ["2025-09-17", "us", "agency", "美国 SEC 批准商品信托份额的通用上市标准", "US SEC approves generic listing standards for commodity trust shares"],
  ["2025-12-04", "us", "agency", "美国 CFTC：受监管交易所（DCM）首次上市现货加密交易", "US CFTC: first listed spot crypto trading on registered exchanges (DCMs)"],
  ["2025-12-10", "asia", "proposal", "日本金融厅工作组报告：建议把加密资产移入《金融商品交易法》", "Japan FSA working group recommends moving crypto under the FIEA"],
  ["2025-12-23", "eu", "start", "欧盟：MiCA 白皮书须采用机器可读格式（iXBRL）", "EU: MiCA white papers must be machine-readable (iXBRL)"],
  ["2026-01-01", "eu", "start", "欧盟 DAC8：加密服务商向税务机关报告，2026 为首个报告年", "EU DAC8: crypto service providers report to tax authorities; 2026 is the first year"],
  ["2026-03-11", "us", "agency", "美国 SEC 与 CFTC 签署合作谅解备忘录", "US SEC and CFTC sign a memorandum of understanding"],
  ["2026-03-17", "us", "agency", "美国 SEC 解释性文件：大多数加密资产本身不是证券", "US SEC interpretive release: most crypto assets are not themselves securities"],
  ["2026-04-10", "asia", "start", "香港首批稳定币牌照生效：Anchorpoint、汇丰", "Hong Kong's first stablecoin licenses take effect: Anchorpoint, HSBC"],
  ["2026-06-12", "us", "proposal", "美国 CFTC 发布预测市场规则草案", "US CFTC proposes a prediction-market rule"],
  ["2026-06-30", "uk", "agency", "英国 FCA 发布新加密监管制度的最终规则", "UK FCA publishes final rules for its new crypto regime"],
  ["2026-07-01", "eu", "start", "欧盟 MiCA 过渡期最迟于此日结束", "EU MiCA transitional period ends (at the latest)"],
  ["2026-07-18", "us", "stalled", "美国 GENIUS 实施细则的法定期限到期，只有草案", "US GENIUS rulemaking deadline passes with proposals only"],
  ["2026-08-18", "us", "proposal", "美国 SEC 提出“加密资产监管条例”（豁免与安全港，仅为草案）", "US SEC proposes “Regulation Crypto Assets” (exemptions, safe harbor; proposal only)"],
  ["2026-09-15", "us", "stalled", "美国参议院 CLARITY 法案程序性投票 49 比 50 失败", "US Senate cloture on CLARITY fails 49–50"],
  ["2026-09-17", "us", "agency", "美国 SEC 发布代币化股票“创新豁免”（为期 5 年）", "US SEC issues the tokenized-stock “innovation exemption” (five years)"],
  ["2027-01-18", "us", "start", "美国 GENIUS 法案最迟于此日生效", "US GENIUS Act takes effect (at the latest)"],
  ["2027-07-10", "eu", "start", "欧盟《反洗钱条例》（AMLR）开始适用", "EU AML Regulation (AMLR) applies"],
  ["2027-09-30", "eu", "start", "欧盟 DAC8：成员国之间首次交换数据的期限", "EU DAC8: deadline for the first exchange of data between member states"],
  ["2027-10-25", "uk", "start", "英国新加密监管制度开始（FSMA 授权）", "UK crypto regime starts (FSMA authorization)"],
  ["2028-07-18", "us", "start", "美国 GENIUS：服务商不得再提供未获许可的支付型稳定币", "US GENIUS: service providers may no longer offer non-permitted payment stablecoins"],
];
const KIND = {
  law: ["法律通过", "enacted", "ok"],
  start: ["开始适用", "applies", "ok"],
  agency: ["机构行动", "agency action", "hl"],
  proposal: ["草案 / 建议", "proposal", ""],
  stalled: ["受阻", "stalled", "bad"],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let region = "all", when = "all";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("政策时间线：谁、何时、到了哪一步", "Policy timeline: who, when, and at what stage")}</div>
    <div class="demo-row"><span class="demo-label">${T("地区", "Region")}</span>
      ${seg("rgt-r", [["all", T("全部", "all")], ["us", T("美国", "US")], ["eu", T("欧盟", "EU")], ["uk", T("英国", "UK")], ["asia", T("亚洲", "Asia")]], region)}</div>
    <div class="demo-row"><span class="demo-label">${T("时间", "When")}</span>
      ${seg("rgt-w", [["all", T("全部", "all")], ["past", T("已发生", "already happened")], ["future", T("已排期（未来）", "scheduled (future)")]], when)}</div>
    <div class="rgt-stats"></div>
    <div class="tl rgt-tl"></div>
    <p class="demo-tip">${T("试试：选“已排期（未来）”。2027 年会有一串规则陆续生效——这些日期现在就可以规划。再选“美国”，数一数“机构行动”和“草案”有多少条：美国在立法受阻时，主要靠机构的解释、豁免和草案推进，而这些都可以被改写。仅供教学，不构成法律意见。", "Try it: pick “scheduled (future)”. A cluster of rules switches on in 2027 — dates you can plan around today. Then pick “US” and count the agency actions and proposals: with its market-structure bill stalled, the US moves mostly through interpretations, exemptions and drafts, all of which can be revised. Educational, not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const fmtDate = (d) => {
    const [y, m, day] = d.split("-").map(Number);
    if (!en) return `${y} 年 ${m} 月 ${day} 日`;
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
    return `${M} ${day}, ${y}`;
  };
  const draw = () => {
    const list = EVENTS.filter(([d, r]) => (region === "all" || r === region) && (when === "all" || (when === "past" ? d <= TODAY : d > TODAY)));
    const past = list.filter(([d]) => d <= TODAY).length, fut = list.length - past;
    const byKind = (k) => list.filter((e) => e[2] === k).length;
    $(".rgt-stats").innerHTML = stats([
      [T("条目", "Entries"), String(list.length), "acc"],
      [T("已发生", "Happened"), String(past)],
      [T("已排期", "Scheduled"), String(fut), fut ? "pos" : ""],
      [T("草案或受阻", "Proposals or stalled"), String(byKind("proposal") + byKind("stalled")), byKind("proposal") + byKind("stalled") ? "neg" : ""],
    ]);
    let html = "", markedToday = false;
    for (const [d, , k, z, e] of list) {
      if (!markedToday && d > TODAY && list.some(([dd]) => dd <= TODAY)) {
        html += `<div class="tl-item"><span class="when">${esc(fmtDate(TODAY))}</span><b>${T("今天（本课的数据日期）", "Today (this lesson's data date)")}</b></div>`;
        markedToday = true;
      }
      const [kz, ke, cls] = KIND[k];
      html += `<div class="tl-item${d > TODAY ? " dim" : ""}"><span class="when">${esc(fmtDate(d))}</span><span class="tag ${cls}">${T(kz, ke)}</span> ${esc(T(z, e))}</div>`;
    }
    $(".rgt-tl").innerHTML = html || `<div class="tl-item">${T("这个筛选下没有条目。", "No entries for this filter.")}</div>`;
  };
  onSeg(root, "rgt-r", (v) => { region = v; draw(); });
  onSeg(root, "rgt-w", (v) => { when = v; draw(); });
  draw();
}
