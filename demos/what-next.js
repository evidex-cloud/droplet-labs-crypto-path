// what-next — a personalized next-steps generator for the end of the course. Pick a path (builder, researcher, founder,
// analyst), hours per week and the idea you feel least sure of; it returns a concrete six-task plan with hour estimates,
// the number of weeks it takes (W = ⌈H / h⌉), the lessons to revisit (linked, titles from content/manifest.js), a dated
// watch list of events after September 2026 (from the course fact sheets) and a five-step fact-check routine. No network.
import { COURSE } from "../content/manifest.js?v=1";
import { seg, onSeg, slider, bindSliders, stats, mathLine, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const link = (id) => { const l = LES.get(id); return l ? `<a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a>` : ""; };

  // [hours, zh, en, lesson ids]
  const PLANS = {
    builder: [
      [4, "复刻 Harbor：给代币换个名字，用 forge script 部署到 Base Sepolia，并在 Sourcify 上验证", "Fork Harbor: rename the token, deploy it to Base Sepolia with forge script, verify it on Sourcify", ["deploy-token", "dev-toolchain"]],
      [4, "写出供应量不变式和一个模糊测试：先让它失败，再让它通过", "Write the supply invariant and one fuzz test; make it fail first, then pass", ["testing", "build-erc20"]],
      [5, "用你自己的名单做一次空投：算出默克尔根，再用证明领取一次", "Run an airdrop from your own list: compute the Merkle root, then claim once with a proof", ["airdrops", "merkle-trees"]],
      [6, "做一个前端：连接钱包、读余额、签一个 permit", "Build a front end: connect a wallet, read a balance, sign a permit", ["dapp-frontend", "token-features"]],
      [6, "安全过一遍：用漏洞清单查自己的代码，再做三道攻防练习题", "A security pass: run the vulnerability checklist on your code, then solve three capture-the-flag levels", ["vulnerabilities", "audits"]],
      [3, "给你的复刻版画一棵攻击树，并演练一次事故响应", "Draw one attack tree for your fork and rehearse one incident response", ["threat-model", "opsec"]],
    ],
    researcher: [
      [3, "从开放问题地图里挑一个，读它的 EIP 或 BIP，记下状态（草案、审阅、定稿）", "Pick one problem from the open-problem map; read its EIP or BIP and note its status (Draft, Review, Final)", ["open-problems"]],
      [3, "用课程引擎复算一个数：比如 FOCIL 的 c^16，或 Lamport 的伪造次数", "Recompute one number with the course engines, e.g. FOCIL's c^16 or the Lamport forgery count", ["open-problems", "tx-lifecycle"]],
      [6, "从头到尾读完一篇论文（PLONK、STARK 或一篇量子资源估算）", "Read one paper end to end (PLONK, STARKs or a quantum resource estimate)", ["snarks-starks", "signatures"]],
      [4, "旁听一次全体核心开发者会议，跟一条 ethresear.ch 讨论帖，写一页摘要", "Follow one All Core Devs call and one ethresear.ch thread; write a one-page summary", ["ethereum-roadmap", "nodes-clients"]],
      [6, "实现一个玩具（WOTS、一次 FRI 折叠或默克尔证明），用规范里的测试向量核对", "Implement a toy (WOTS, one FRI fold or a Merkle proof) and check it against a spec test vector", ["zkvms", "merkle-trees"]],
      [2, "把摘要公开发出来，请人挑错", "Publish your summary and ask for criticism", ["open-problems"]],
    ],
    founder: [
      [2, "用数字写需求：多少用户、每次操作多少钱、多快确认", "Write your requirements in numbers: how many users, what each action may cost, how fast it must confirm", ["design-method"]],
      [3, "做“你需要区块链吗？”测试，再给候选链按权重打分", "Run the “do you need a blockchain?” test, then score candidate chains with weights", ["why-crypto", "choosing-a-chain"]],
      [4, "列信任登记表：每一种权力、价值风险和腐化成本", "Build the trust register: every power, its value at risk and its cost of corruption", ["design-method", "custody"]],
      [4, "要不要发代币？要的话，写出分配表和归属计划", "Token or no token? If yes, write the allocation table and the vesting calendar", ["token-types", "supply-emissions"]],
      [3, "画合规地图：业务 × 国家；然后去找律师（本课不是法律意见）", "Draw the compliance map, activities by countries, then talk to a lawyer (this course is not legal advice)", ["regulation", "securities-law"]],
      [6, "在测试网上跟 20 个用户试运行，定下 5 个指标", "Pilot on a testnet with 20 users and fix five metrics", ["capstone", "account-abstraction"]],
    ],
    analyst: [
      [3, "建一张带日期的表：10 个指标，每个写清来源、定义和日期", "Build a dated sheet: ten metrics, each with its source, definition and date", ["landscape-2026"]],
      [3, "给一个代币复算 FDV、流通比例和解锁日历", "Recompute FDV, float and the unlock calendar for one token", ["supply-emissions", "launch-mechanisms"]],
      [3, "在 L2BEAT 上读一条 L2 的信任档案，解释它为什么是这个阶段", "Read one L2's trust profile on L2BEAT and explain its stage", ["l2-landscape", "rollups"]],
      [3, "读一家稳定币发行方的储备报告，看储备放在哪里", "Read one stablecoin issuer's reserve report and see where the reserves sit", ["stablecoins"]],
      [3, "在公开看板里找出一个指标陷阱（重复计算的 TVL、对倒成交量）", "Find one metric trap in a public dashboard (double-counted TVL, wash volume)", ["defi-intro", "nft-markets"]],
      [3, "写一篇带来源和日期的笔记；不做价格预测，不给投资建议", "Write a note with sources and dates; no price predictions, no investment advice", ["institutions"]],
    ],
  };
  const PATH_NAME = { builder: T("开发者", "Builder"), researcher: T("研究者", "Researcher"), founder: T("创业者与产品", "Founder / product"), analyst: T("分析师", "Analyst") };
  const WEAK = {
    s: [T("① 状态", "① State"), ["accounts-state", "evm", "storage-layout"]],
    v: [T("② 验证", "② Verification"), ["hashes", "consensus-problem", "rollups"]],
    o: [T("③ 所有权", "③ Ownership"), ["wallets-keys", "account-abstraction", "opsec"]],
    i: [T("④ 激励", "④ Incentives"), ["gas-eip1559", "amm", "governance"]],
  };
  const SISTER = {
    builder: ["Agent Path · 智能体之路", "https://evidex-cloud.github.io/droplet-labs-agent-path/", T("给 Harbor 的港务长这样的智能体做钱包和支付", "wallets and payments for agents like Harbor's harbourmaster")],
    researcher: ["Satoshi Path · 聪之路", "https://evidex-cloud.github.io/nextdawn-satoshi-path/", T("比特币那一侧的脚本、闪电网络和后量子之争", "Bitcoin's side: Script, Lightning and the post-quantum debate")],
    founder: ["RWA Path · RWA 之路", "https://evidex-cloud.github.io/droplet-labs-rwa-path/", T("代币化、证券与托管的法律细节", "the legal detail of tokenization, securities and custody")],
    analyst: ["New Finance Path · 新金融之路", "https://evidex-cloud.github.io/droplet-labs-finance-path/", T("宏观、ETF 和数字资产财库公司", "macro, ETFs and digital-asset treasury companies")],
  };
  // dated watch list (as of September 2026, from the fact sheets); which paths care most
  const WATCH = [
    ["Oct 2026", T("Glamsterdam 在 Sepolia 分叉（10 月 6 日）；主网目标 2026 年第四季度，未定日期", "Glamsterdam forks Sepolia (Oct 6); mainnet targeted Q4 2026, no date"), ["builder", "researcher", "analyst", "founder"]],
    ["Oct 2026", T("Solana Alpenglow：官方写“预计 2026 年 10 月”，截至 9 月 27 日未上主网", "Solana Alpenglow: “expected October 2026”, not on mainnet as of Sep 27"), ["researcher", "analyst", "builder"]],
    ["Jan 2027", T("以太坊基金会重新评估后量子时间表（目标 2029 年 12 月）", "The EF reassesses its post-quantum timeline (goal: Dec 2029)"), ["researcher", "builder"]],
    ["≤ Jan 18, 2027", T("美国 GENIUS 法案生效：1 月 18 日与最终规则后 120 天，取较早者", "US GENIUS Act takes effect: the earlier of Jan 18 or 120 days after final rules"), ["founder", "analyst"]],
    ["2027", T("Hegotá 分叉（FOCIL + frame 交易），ethereum.org 列为 2027 年", "Hegotá fork (FOCIL + frame transactions), listed for 2027 by ethereum.org"), ["builder", "researcher"]],
    ["2027", T("欧盟反洗钱法规（AMLR）：服务商禁止匿名账户和隐私币", "EU AMLR: no anonymous accounts or privacy coins at regulated providers"), ["founder", "analyst", "researcher"]],
    ["Oct 25, 2027", T("英国加密资产监管制度开始实施", "The UK crypto-asset regime starts"), ["founder", "analyst"]],
    ["TBD", T("Roman Storm 余下罪名的重审：已排期、尚未开庭", "Roman Storm's retrial on the remaining counts: scheduled, not yet held"), ["founder", "researcher"]],
  ];
  const WHEN_ZH = { "Oct 2026": "2026 年 10 月", "Jan 2027": "2027 年 1 月", "≤ Jan 18, 2027": "不晚于 2027 年 1 月 18 日", "2027": "2027 年", "Oct 25, 2027": "2027 年 10 月 25 日", "TBD": "待定" };
  let path = "builder", weak = "v", mode = "full";

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("你的下一步：一份按你的情况生成的计划", "Your next step: a plan built for you")}</div>
    <div class="demo-row"><span class="demo-label">${T("我想走的路", "My path")}</span>${seg("wn-path", Object.keys(PATH_NAME).map((k) => [k, PATH_NAME[k]]), path)}</div>
    <div class="demo-row"><span class="demo-label">${T("我最没把握的观念", "The idea I'm least sure of")}</span>${seg("wn-weak", Object.keys(WEAK).map((k) => [k, WEAK[k][0]]), weak)}</div>
    <div class="demo-row"><span class="demo-label">${T("我这门课读到了", "How I read this course")}</span>${seg("wn-mode", [["intuition", T("只读了直觉部分", "intuition only")], ["full", T("直觉 + 机制", "intuition + mechanics")]], mode)}</div>
    <div class="demo-grid">${slider("wn-h", T("每周能投入的小时数 h", "Hours per week, h"), 2, 20, 1, 5)}</div>
    <div class="wn-stats"></div>
    <div class="wn-math"></div>
    <div class="demo-block wn-plan"></div>
    <div class="demo-block wn-extra"></div>
    <p class="demo-tip">${T("试试：换一条路、换一个“最没把握”的观念，看计划和要重读的课怎么变。把每周小时数拖到 2，看同样的计划要拖多少周。计划只是起点：挑第一项，这周就开始。", "Try it: switch paths and switch your weakest idea, and watch the plan and the lessons to revisit change. Drag the hours down to 2 and see how many weeks the same plan takes. A plan is only a start: pick the first task and begin this week.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let h = 5;

  const draw = () => {
    const tasks = PLANS[path].map(([hrs, zh, e, ids]) => ({ hrs, text: T(zh, e), ids }));
    const review = mode === "intuition" ? 4 : 0; // re-reading mechanics of the weak idea's lessons
    const H = tasks.reduce((s, t) => s + t.hrs, 0) + review;
    const W = Math.ceil(H / h);
    $(".wn-stats").innerHTML = stats([
      [T("计划总时长 H", "Total hours, H"), `${H} h`, "acc"],
      [T("每周 h", "Per week, h"), `${h} h`, ""],
      [T("需要的周数 W", "Weeks needed, W"), String(W), W <= 6 ? "pos" : "neg"],
    ]);
    $(".wn-math").innerHTML = mathLine(String.raw`W = \left\lceil \frac{H}{h} \right\rceil = \left\lceil \frac{${H}}{${h}} \right\rceil = ${W} \text{ ${T("周", "weeks")}}`);
    let week = 1, acc = 0;
    const rows = tasks.map((t, i) => {
      const startWeek = week;
      acc += t.hrs;
      while (acc > h * week) week++;
      return `<div class="tl-item"><span class="when">${T(`第 ${startWeek} 周`, `week ${startWeek}`)}</span> <b>${i + 1}.</b> ${esc(t.text)} <small>· ${t.hrs} h · ${t.ids.map(link).filter(Boolean).join(" · ")}</small></div>`;
    });
    const revRow = review ? `<div class="tl-item"><span class="when">${T("开始前", "first")}</span> ${T(`重读 ${WEAK[weak][0]} 那几课的机制部分`, `Re-read the mechanics of the ${WEAK[weak][0]} lessons`)} <small>· ${review} h</small></div>` : "";
    $(".wn-plan").innerHTML = `<div class="demo-label">${T(`${PATH_NAME[path]}的六步计划`, `A six-step plan for the ${PATH_NAME[path].toLowerCase()} path`)}</div><div class="tl">${revRow}${rows.join("")}</div>`;
    const sis = SISTER[path];
    const watch = WATCH.filter((w) => w[2].includes(path));
    $(".wn-extra").innerHTML = `
      <div class="demo-label">${T(`先补 ${WEAK[weak][0]}：重读这三课`, `Shore up ${WEAK[weak][0]}: revisit these three lessons`)}</div>
      <div>${WEAK[weak][1].map(link).join("<br>")}</div>
      <div class="demo-label" style="margin-top:10px">${T("接下来要盯的事（截至 2026 年 9 月）", "What to watch next (as of September 2026)")}</div>
      <div class="tl">${watch.map((w) => `<div class="tl-item"><span class="when">${esc(en ? w[0] : WHEN_ZH[w[0]])}</span> ${esc(w[1])}</div>`).join("")}</div>
      <div class="demo-label" style="margin-top:10px">${T("每个数字都走一遍的五步核查", "A five-step check for every number")}</div>
      <div class="demo-log">
        <div>1. ${T("找到一手来源：规范、链上数据、监管机构的原文", "Find the primary source: the spec, on-chain data, the regulator's own text")}</div>
        <div>2. ${T("写下日期：“截至某年某月”", "Write the date: “as of month year”")}</div>
        <div>3. ${T("看状态：草案、测试网还是主网；提案、规则还是法律", "Check the status: draft, testnet or mainnet; proposal, rule or law")}</div>
        <div>4. ${T("自己复算：用课程引擎或一行代码", "Recompute it yourself, with the course engines or one line of code")}</div>
        <div>5. ${T("问清定义：谁在数、怎么数、有没有重复计算", "Ask for the definition: who counts, how, and whether anything is double-counted")}</div>
      </div>
      <div class="demo-label" style="margin-top:10px">${T("姊妹课程", "Sister course")}</div>
      <div><a href="${sis[1]}" target="_blank" rel="noopener">${esc(sis[0].split(" · ")[en ? 0 : 1] || sis[0])}</a> — ${esc(sis[2])}</div>`;
  };

  onSeg(root, "wn-path", (v) => { path = v; draw(); });
  onSeg(root, "wn-weak", (v) => { weak = v; draw(); });
  onSeg(root, "wn-mode", (v) => { mode = v; draw(); });
  bindSliders(root, { "wn-h": (v) => `${v} h` }, (v) => { h = v["wn-h"]; draw(); });
}
