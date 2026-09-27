// securities-law — Howey analyser for Harbor launch variants. Toggle the facts of a sale; each Howey term
// (M money · E common enterprise · P expected profits · O efforts of others) gets a 0–1 indication, and because
// Howey is a conjunction the overall reading is the MINIMUM of the four. Shows the case it resembles and the routes
// (existing exemptions; SEC proposals of 2026 marked as proposals). An educational heuristic, NOT legal advice.
import { seg, onSeg, meters, stats, mathLine, esc } from "./_viz.js";

// factor: [key, term, weight, zh, en]
const FACTORS = [
  ["m_pay", "M", 1, "买家为 HBR 付了钱或加密资产", "Buyers pay money or crypto for HBR"],
  ["m_task", "M", 0.5, "领取者要做推广任务（转发、拉新）", "Recipients must do promotional tasks (posts, referrals)"],
  ["e_pool", "E", 1, "募来的钱汇总起来资助项目", "Proceeds are pooled to fund the project"],
  ["e_fung", "E", 0.6, "所有持有人的代币同涨同跌", "All holders' tokens rise and fall together"],
  ["p_market", "P", 0.5, "宣传谈价格、回报或上所", "Marketing talks about price, returns or listings"],
  ["p_buyback", "P", 0.35, "团队出钱回购或销毁来托价", "Team-funded buybacks or burns to support the price"],
  ["p_share", "P", 0.7, "持有人分享收入或利润", "Holders share revenue or profits"],
  ["p_disc", "P", 0.25, "以折扣价卖给投资人或内部人", "Sold at a discount to investors or insiders"],
  ["p_inv", "P", 0.3, "买家主要是投资人，而不是玩家", "Buyers are mainly investors, not players"],
  ["p_use", "P", -0.2, "HBR 今天就能在游戏里用", "HBR has real uses in the game today"],
  ["o_build", "O", 0.6, "工作室的工作对 HBR 的价值至关重要", "The studio's work is essential to HBR's value"],
  ["o_ctrl", "O", 0.25, "工作室控制供应或金库", "The studio controls supply or the treasury"],
  ["o_pre", "O", 0.25, "游戏还不能玩", "The game does not work yet"],
  ["o_dao", "O", -0.25, "DAO 掌管金库，工作室没有特权", "The DAO controls the treasury; the studio has no special powers"],
  ["o_done", "O", 0, "核心管理工作已完成或永久停止", "Essential managerial efforts are completed or permanently ceased"],
];
const PRESETS = {
  airdrop: ["e_fung", "p_use", "o_build", "o_dao"],
  presale: ["m_pay", "e_pool", "e_fung", "p_market", "p_disc", "p_inv", "o_build", "o_ctrl", "o_pre"],
  launchpad: ["m_pay", "e_pool", "e_fung", "p_market", "p_buyback", "p_use", "o_build", "o_ctrl"],
  backers: ["m_pay", "e_pool", "e_fung", "p_disc", "p_inv", "o_build", "o_ctrl", "o_pre"],
  secondary: ["m_pay", "e_fung", "p_use", "o_build", "o_dao"],
  revshare: ["m_pay", "e_pool", "e_fung", "p_share", "p_use", "o_build", "o_ctrl"],
};
const TERMS = [["M", "投入金钱", "money"], ["E", "共同事业", "common enterprise"], ["P", "期待利润", "expected profits"], ["O", "他人努力", "others' efforts"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let preset = "airdrop";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Howey 分析器：Harbor 的几种发行方案（教学用，不构成法律意见）", "Howey analyzer: Harbor launch variants (educational, not legal advice)")}</div>
    <div class="demo-row"><span class="demo-label">${T("方案", "Variant")}</span>
      ${seg("sl-pre", [["airdrop", T("按玩法空投（Harbor 方案）", "airdrop for play (Harbor)")], ["presale", T("上线前预售", "pre-launch presale")], ["launchpad", T("公开发售 + 回购承诺", "public sale + buybacks")], ["backers", T("支持者私募", "private backer round")], ["secondary", T("上线后在池子里买", "buying in the pool later")], ["revshare", T("分红型 HBR", "revenue-share HBR")]], preset)}</div>
    <div class="demo-grid">
      ${TERMS.map(([k, z, e]) => `<div class="demo-block"><span class="demo-label">${k} · ${T(z, e)}</span>${FACTORS.filter((f) => f[1] === k).map(([key, , , fz, fe]) => `<label class="demo-check"><input type="checkbox" data-f="${key}"> ${T(fz, fe)}</label>`).join("")}</div>`).join("")}
    </div>
    <div class="sl-meters"></div>
    <div class="sl-math"></div>
    <div class="sl-stats"></div>
    <div class="detail sl-out"></div>
    <p class="demo-tip">${T("试试：从“按玩法空投”出发，只勾上“买家为 HBR 付了钱”和“宣传谈价格”，看最弱的一环从 M 移到哪里。再选“支持者私募”：四项都成立——那不是违法，而是一笔要走豁免的证券发行。最后勾上“核心管理工作已完成”，看 SEC 2026 年“合同可以终结”的观点怎样起作用（仍是解释和草案）。", "Try it: start from “airdrop for play”, tick only “buyers pay money” and “marketing talks about price”, and watch the weakest link move away from M. Then pick “private backer round”: all four terms hold — not illegal, but a securities offering that needs an exemption. Finally tick “essential managerial efforts completed” to see the SEC's 2026 “the contract can end” view at work (still an interpretation and a proposal).")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const boxes = [...root.querySelectorAll("input[data-f]")];
  const on = (k) => boxes.find((b) => b.dataset.f === k).checked;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const apply = (p) => { boxes.forEach((b) => { b.checked = PRESETS[p].includes(b.dataset.f); }); draw(); };

  const draw = () => {
    const M = on("m_pay") ? 1 : on("m_task") ? 0.5 : 0;
    const E = Math.max(on("e_pool") ? 1 : 0, on("e_fung") ? 0.6 : 0, 0.1);
    const sum = (t) => FACTORS.filter((f) => f[1] === t && on(f[0])).reduce((a, f) => a + f[2], 0);
    const P = clamp01(0.2 + sum("P"));
    let O = clamp01(0.1 + sum("O"));
    if (on("o_done")) O = Math.min(O, 0.15);
    const vals = { M, E, P, O };
    const ic = Math.min(M, E, P, O);
    const weakest = Object.entries(vals).sort((a, b) => a[1] - b[1])[0][0];
    $(".sl-meters").innerHTML = meters(TERMS.map(([k, z, e]) => [`${k} · ${T(z, e)}`, vals[k], 1, vals[k] >= 0.6 ? 2 : vals[k] >= 0.35 ? 4 : 3, vals[k].toFixed(2)]));
    $(".sl-math").innerHTML = mathLine(String.raw`\begin{aligned} \mathrm{IC} &\approx \min(M, E, P, O) \\ &= \min(${M.toFixed(2)}, ${E.toFixed(2)}, ${P.toFixed(2)}, ${O.toFixed(2)}) = ${ic.toFixed(2)} \end{aligned}`);
    const verdict = ic >= 0.6 ? T("看起来像投资合同", "looks like an investment contract") : ic >= 0.35 ? T("灰色地带", "gray zone") : T("按此启发式不太像", "unlikely on this heuristic");
    $(".sl-stats").innerHTML = stats([
      [T("整体读数", "Overall reading"), ic.toFixed(2), ic >= 0.6 ? "neg" : ic >= 0.35 ? "" : "pos"],
      [T("判断", "Verdict"), verdict, ic >= 0.6 ? "neg" : ic >= 0.35 ? "" : "pos"],
      [T("最弱的一环", "Weakest link"), `${weakest} · ${T(...TERMS.find((t) => t[0] === weakest).slice(1))}`, "acc"],
    ]);
    // the case this resembles
    let cz, ce;
    if (on("m_pay") && on("p_inv") && !on("p_market")) [cz, ce] = ["支持者私募：四项都成立，所以按证券发行走豁免并锁定代币。Telegram 的 171 名买家也是私募——SEC 把那次发售和上线后的公开交易视为同一个计划。", "A private investor round: all four terms hold, so it is done as an exempt offering with a lock-up. Telegram's 171 buyers were a private round too — the SEC treated that sale and the planned public trading at launch as one scheme."];
    else if (on("m_pay") && on("o_pre") && on("p_inv")) [cz, ce] = ["Telegram（2020）：上线前卖给 171 名买家，约 12.24 亿美元，全部退还并罚款 1,850 万美元。", "Telegram (2020): a pre-launch sale of about $1.224B to 171 buyers, unwound with an $18.5M penalty."];
    else if (on("p_share")) [cz, ce] = ["分红型代币：持有人分享利润，看起来就像股份——很难落在 Howey 之外。", "A revenue-share token: holders share profits, which looks like a share — hard to keep outside Howey."];
    else if (on("m_pay") && on("e_pool") && !on("o_pre") && (on("p_market") || on("p_buyback"))) [cz, ce] = ["LBRY（2022）：网络能用，但为开发募资、并暗示增值的销售，仍被认定为证券发行。", "LBRY (2022): the network worked, yet sales that funded development and implied growth were still offerings."];
    else if (on("m_pay") && !on("e_pool") && !on("p_market")) [cz, ce] = ["Ripple 的程序化销售（2023）：交易所里的匿名买家不知道卖家是谁，法院认定不是投资合同。", "Ripple's programmatic sales (2023): anonymous exchange buyers could not know who sold, so the court found no investment contract."];
    else if (!on("m_pay")) [cz, ce] = ["SEC 对模因币和空投的思路：没有投入金钱，或利润只来自投机；但怎样宣传依然重要。", "The SEC's reasoning on meme coins and airdrops: no money invested, or profits from speculation alone; promotion still matters."];
    else [cz, ce] = ["没有特别接近的判例：法院会看交易的整体经济实质。", "No close precedent: courts weigh the economic reality of the whole deal."];
    let rz, re;
    if (on("o_done") && ic < 0.35) [rz, re] = ["按 SEC 2026 年的观点，核心管理工作完成后投资合同可以终结，代币作为非证券交易。这是解释和草案中的安全港，法院不受约束。", "Under the SEC's 2026 view, the investment contract ends once essential managerial efforts are done and the token trades as a non-security. That is an interpretation and a proposed safe harbor; courts are not bound."];
    else if (ic >= 0.6) [rz, re] = ["不是违法，而是证券发行：注册，或走现有豁免（Reg D 面向合格投资人、代币受限；Reg S 面向境外；Reg A+ 二级每 12 个月最多 7,500 万美元）。SEC 2026 年 8 月提出的加密豁免（4 年 500 万 / 每 12 个月 7,500 万美元）只是草案。欧盟公开发售另需 MiCA 白皮书。", "Not illegal, but a securities offering: register, or use an existing exemption (Reg D for accredited investors with restricted tokens; Reg S offshore; Reg A+ Tier 2 up to $75M per 12 months). The SEC's August 2026 crypto exemptions ($5M over 4 years / $75M per 12 months) are only proposed. A public offer in the EU also needs a MiCA white paper."];
    else if (ic >= 0.35) [rz, re] = ["灰色地带：改设计比赌解释更便宜——去掉价格宣传、改成按使用分发，或把募资那部分拆出来走豁免。", "Gray zone: changing the design is cheaper than betting on an interpretation — drop price talk, distribute by use, or split the fundraising part into an exempt offering."];
    else [rz, re] = ["按这个启发式，至少有一项明显不成立。欺诈、消费者保护、博彩和税法照常适用；欧盟公开发售仍可能需要白皮书。", "On this heuristic at least one term clearly fails. Fraud, consumer, gambling and tax law still apply; a public offer in the EU may still need a white paper."];
    $(".sl-out").innerHTML = `<b>${T("相似的判例：", "Resembles: ")}</b>${esc(T(cz, ce))}<br><b>${T("路径：", "Route: ")}</b>${esc(T(rz, re))}`;
  };
  root.addEventListener("change", (ev) => { if (ev.target.matches("input[data-f]")) draw(); });
  onSeg(root, "sl-pre", (v) => { preset = v; apply(v); });
  apply(preset);
}
