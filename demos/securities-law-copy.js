// securities-law-copy — Remi's first draft of Harbor's launch page: click each sentence to see which Howey term
// (M money · E common enterprise · P expected profits · O efforts of others) it feeds, and a safer rewrite.
// An educational heuristic, not legal advice. Pure logic, no network.
import { meters, stats, esc } from "./_viz.js";

// [zh sentence, en sentence, terms fed, zh note, en note, zh rewrite, en rewrite]
const LINES = [
  ["HBR 让你对 Harbor DAO 金库怎么花钱投票。", "HBR lets you vote on how the Harbor DAO treasury is spent.", "",
    "描述一项权利（治理），不承诺收益。", "Describes a right (governance); promises no return.", "", ""],
  ["通过打赛季和参加 Harbor 杯赚取 HBR。", "Earn HBR by playing seasons and entering the Harbor Cup.", "",
    "靠使用获得，没有投入金钱（M 为否）。", "Earned by use; no money invested (M is false).", "", ""],
  ["趁早上车——等我们上了大交易所，HBR 可能涨 10 倍。", "Get in early — HBR could be worth 10× once we list on major exchanges.", "PO",
    "价格承诺（P），而且靠团队去争取上所（O）。", "A price promise (P) that depends on the team arranging listings (O).",
    "删掉。只写 HBR 能做什么。", "Delete it. Say what HBR does, not what it may be worth."],
  ["工作室会拿游戏收入的 20% 回购 HBR。", "The studio will use 20% of game revenue to buy back HBR.", "PO",
    "由团队出钱托价（P），把代币和工作室的业绩绑在一起（O）。", "Team-funded price support (P) that ties the token to the studio's results (O).",
    "删掉。回购若有，也应由 DAO 公开投票决定，而不是写成价格承诺。", "Delete it. Any buyback belongs to a public DAO vote, not a price promise."],
  ["用 HBR 买装饰帆和锦标赛门票。", "Spend HBR on cosmetic sails and tournament entry.", "",
    "消费用途，削弱“期待利润”（P）。", "A consumptive use; it weakens expectation of profits (P).", "", ""],
  ["我们五人团队全职工作，就为了让 HBR 增值。", "Our team of five works full-time to grow HBR's value.", "PO",
    "把代币价值和团队的努力直接挂钩（O），并暗示回报（P）。", "Ties the token's value to the team's efforts (O) and implies a return (P).",
    "“我们五人团队全职开发 Harbor 这款游戏。”", "“Our team of five works full-time on the game.”"],
  ["预售：游戏上线前以 6 折买入 HBR。", "Presale: buy HBR now at a 40% discount before the game launches.", "MEPO",
    "上线前收钱（M），钱汇入项目（E），折扣暗示利润（P），价值全靠团队交付（O）——四项全中。", "Money before launch (M), pooled into the project (E), a discount implying profit (P), value resting on the team's delivery (O) — all four terms.",
    "删掉。真要融资，就按证券发行走豁免（例如只面向合格投资人的私募），并锁定代币。", "Delete it. If money must be raised, do it as an exempt securities offering (for example a private sale to accredited investors) with a lock-up."],
  ["HBR 合约已在 Base 上验证，总量上限 100,000,000 枚。", "HBR's contract is verified on Base and its supply is capped at 100,000,000.", "",
    "事实披露：这是好文案。", "A factual disclosure: good copy.", "", ""],
];
const TERMS = [["M", "投入金钱", "money"], ["E", "共同事业", "common enterprise"], ["P", "期待利润", "expected profits"], ["O", "他人努力", "others' efforts"]];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const open = new Set();
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("雷米的发行页初稿：哪句话在喂 Howey 测试？", "Remi's first launch-page draft: which sentences feed the Howey test?")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn slc-all">${T("全部揭晓", "Reveal all")}</button><button type="button" class="demo-btn slc-reset">${T("重来", "Reset")}</button></div>
    <div class="slc-lines"></div>
    <div class="slc-stats"></div>
    <div class="slc-meters"></div>
    <p class="demo-tip">${T("试试：先自己猜每句是否有风险，再点开。红色句子都在暗示“你会从团队的努力里赚钱”（P 和 O）；真正需要融资的那句（预售）四项全中。教学用的启发式判断，不构成法律意见。", "Try it: guess each sentence's risk before you click. The red ones all suggest “you will profit from the team's work” (P and O); the presale line hits all four terms. An educational heuristic, not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    $(".slc-lines").innerHTML = LINES.map(([z, e, terms, nz, ne, rz, re], i) => {
      const shown = open.has(i), risky = terms.length > 0;
      const tag = !shown ? `<span class="tag">${T("点开看", "click")}</span>` : risky ? `<span class="tag bad">${terms.split("").join(" · ")}</span>` : `<span class="tag ok">${T("没问题", "fine")}</span>`;
      const body = shown ? `<div class="demo-out-sm">${esc(T(nz, ne))}${risky ? `<br><b>${T("改写：", "Rewrite: ")}</b>${esc(T(rz, re))}` : ""}</div>` : "";
      return `<div class="scn"><button type="button" class="demo-btn" style="text-align:left;width:100%" aria-expanded="${shown}" data-line="${i}">${tag} ${esc(T(z, e))}</button>${body}</div>`;
    }).join("");
    const opened = [...open].map((i) => LINES[i]);
    const risky = opened.filter((l) => l[2]).length;
    $(".slc-stats").innerHTML = stats([
      [T("已揭晓", "Revealed"), `${open.size} / ${LINES.length}`, "acc"],
      [T("有风险的句子", "Risky sentences"), String(risky), risky ? "neg" : "pos"],
      [T("安全的句子", "Safe sentences"), String(opened.length - risky), "pos"],
    ]);
    $(".slc-meters").innerHTML = meters(TERMS.map(([k, z, e], j) => {
      const n = opened.filter((l) => l[2].includes(k)).length;
      return [`${k} · ${T(z, e)}`, n, 4, n ? 2 : 3, T(`${n} 句`, `${n} line${n === 1 ? "" : "s"}`)];
    }));
  };
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-line]");
    if (b) { const i = +b.dataset.line; open.has(i) ? open.delete(i) : open.add(i); draw(); return; }
    if (ev.target.closest(".slc-all")) { LINES.forEach((_, i) => open.add(i)); draw(); }
    if (ev.target.closest(".slc-reset")) { open.clear(); draw(); }
  });
  draw();
}
