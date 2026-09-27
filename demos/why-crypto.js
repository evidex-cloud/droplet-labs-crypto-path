// why-crypto — "Do you need a blockchain?": walk a four-question decision tree (adapted from Wüst & Gervais 2018) for six
// Harbor scenarios or your own project. Each scenario pre-fills answers with Remi's reasoning; flip any answer and the path,
// the verdict and the lesson that builds it update. Pure logic, no network.
import { COURSE } from "../content/manifest.js?v=1";
import { flowDiagram, seg, onSeg, esc } from "./_viz.js";

const Q = [
  { id: "q1", zh: ["1 · 多方写入？", "多个参与方要更新同一份状态"], en: ["1 · Many writers?", "several parties update shared state"] },
  { id: "q2", zh: ["2 · 可以交给一个可信运营方？", "大家都愿意让一方来管"], en: ["2 · One trusted operator OK?", "all would let one party run it"] },
  { id: "q3", zh: ["3 · 需要所有权或公开核验？", "用户持有资产 / 任何人可核对"], en: ["3 · Ownership or public audit?", "users hold assets / anyone verifies"] },
  { id: "q4", zh: ["4 · 数据可以公开？", "链上的一切都读得到"], en: ["4 · Fine for data to be public?", "everything on-chain is readable"] },
];
const OUT = {
  o1: { zh: ["用数据库", "不需要区块链"], en: ["Use a database", "no blockchain needed"], chain: false },
  o2: { zh: ["那个运营方的数据库", "更便宜、更快、可撤销"], en: ["That operator's database", "cheaper, faster, reversible"], chain: false },
  o3: { zh: ["共享数据库或签名日志", "联盟或审计日志"], en: ["Shared DB or signed log", "consortium or audit log"], chain: false },
  o4: { zh: ["公共区块链", "比如 L2 上的稳定币"], en: ["Public blockchain", "e.g. stablecoins on an L2"], chain: true },
  o5: { zh: ["只把承诺上链", "数据在链下，哈希或证明上链"], en: ["Commit on-chain only", "data off-chain, hash or proof on-chain"], chain: true },
};
// Harbor scenarios: answers [q1..q4] (true = yes) + reasons + where the course builds it
const SCN = {
  pay: { zh: "玩家付款", en: "Player payments", a: [true, false, true, true], link: "stablecoins",
    r: { zh: ["几十个国家的玩家和雷米都在转钱", "没有一家银行能服务所有玩家；收单机构会拒绝某些国家、还能撤销付款", "玩家要不经许可就能持有和转移美元", "小额购买公开可以接受；地址是假名"],
      en: ["players in dozens of countries and Remi all move money", "no single bank serves every player; processors refuse countries and reverse payments", "players must hold and move dollars without anyone's permission", "small purchases in public are acceptable; addresses are pseudonymous"] },
    v: { zh: "用 L2 上的稳定币收款（Harbor 选了 Base 上的 USDC），同时为偏好刷卡的玩家保留卡支付。", en: "Accept stablecoins on an L2 (Harbor chose USDC on Base), and keep cards for players who prefer them." } },
  boats: { zh: "游戏船只的所有权", en: "Owning in-game boats", a: [true, false, true, true], link: "nft-standards",
    r: { zh: ["玩家之间要互相交易船只", "玩家不希望只有工作室保存唯一的副本：工作室可能关门或改主意", "拥有和转手道具正是目的", "谁拥有哪条船可以公开"],
      en: ["players trade boats with each other", "players don't want the studio to hold the only copy: it could close or change its mind", "owning and reselling items is the whole point", "who owns which boat can be public"] },
    v: { zh: "做成 NFT 收藏（Harbor Boats）。保留意见：一条船在游戏里能做什么，仍由工作室的服务器决定。", en: "Make them an NFT collection (Harbor Boats). Caveat: what a boat can do in the game is still decided by the studio's servers." } },
  board: { zh: "排行榜", en: "The leaderboard", a: [false, true, false, true], link: "commitments",
    r: { zh: ["只有游戏服务器在写分数", "玩家本来就信任工作室来运营游戏", "没有人要“持有”一个分数", "分数可以公开"],
      en: ["only the game server writes scores", "players already trust the studio to run the game", "nobody needs to own a score", "scores can be public"] },
    v: { zh: "用数据库。想防止事后篡改，就公布最终排名的哈希（一个承诺）。", en: "Use a database. To make later tampering evident, publish a hash of the final standings (a commitment)." } },
  data: { zh: "玩家资料（邮箱、聊天）", en: "Player data (email, chat)", a: [true, true, false, false], link: "privacy-problem",
    r: { zh: ["每位玩家写自己的资料", "玩家已经把资料托付给工作室，法律也要求工作室对此负责", "不需要公开核验，也谈不上“持有资产”", "这是隐私数据，而且必须能被删除"],
      en: ["each player writes their own profile", "players already entrust the studio, and the law holds the studio responsible", "no public audit or asset ownership needed", "it is private and must be deletable"] },
    v: { zh: "放在工作室的数据库里，绝不上公共链。", en: "Keep it in the studio's database; never on a public chain." } },
  cup: { zh: "Harbor 杯奖池", en: "The Harbor Cup prize pot", a: [true, false, true, true], link: "smart-contracts",
    r: { zh: ["各队交报名费，赞助商追加奖金，最后向冠军付款", "来自各国的队伍不愿让工作室独自保管奖池", "任何人都要能核对奖池和派奖规则", "奖池和派奖可以公开"],
      en: ["teams pay entry fees, sponsors add prizes, the winner is paid", "teams from many countries don't want the studio alone to hold the pot", "anyone must be able to verify the pot and the payout rules", "the pot and payouts can be public"] },
    v: { zh: "用一个托管合约持有奖池，按公开规则派奖。", en: "Hold the pot in an escrow contract that pays out by public rules." } },
  age: { zh: "证明玩家已满 18 岁", en: "Proving a player is over 18", a: [true, false, true, false], link: "zk-apps",
    r: { zh: ["证件由各国政府签发，由许多应用核验", "没有哪一个运营方能被所有签发者和应用接受", "任何应用都要能自己核验，而不是轮流打电话问", "出生日期是隐私，不能上链"],
      en: ["IDs are issued by many governments and checked by many apps", "no single operator is acceptable to every issuer and app", "any app must verify for itself, not phone around", "birth dates are private and must stay off-chain"] },
    v: { zh: "数据留在链下，只提交一个零知识证明：“已满 18 岁”，不暴露生日，也不暴露是哪个钱包。", en: "Keep the data off-chain and submit only a zero-knowledge proof of “over 18”, revealing neither the birthday nor which wallet." } },
  mine: { zh: "你自己的项目", en: "Your own project", a: [true, true, true, true], link: "design-method",
    r: { zh: ["按你的项目回答", "按你的项目回答", "按你的项目回答", "按你的项目回答"], en: ["answer for your project", "answer for your project", "answer for your project", "answer for your project"] },
    v: { zh: "把每个问题都认真答一遍，并写下理由。“设计方法”一课会把这个测试扩展成一套完整的方法。", en: "Answer each question honestly and write down why. The design-method lesson grows this test into a full method." } },
};

function walk(a) { // returns {visited: [...ids], edges: [[from,to]], out}
  if (!a[0]) return { visited: ["q1"], edges: [["q1", "o1"]], out: "o1" };
  if (a[1]) return { visited: ["q1", "q2"], edges: [["q1", "q2"], ["q2", "o2"]], out: "o2" };
  if (!a[2]) return { visited: ["q1", "q2", "q3"], edges: [["q1", "q2"], ["q2", "q3"], ["q3", "o3"]], out: "o3" };
  const out = a[3] ? "o4" : "o5";
  return { visited: ["q1", "q2", "q3", "q4"], edges: [["q1", "q2"], ["q2", "q3"], ["q3", "q4"], ["q4", out]], out };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let key = "pay", ans = [...SCN.pay.a];
  const LES = new Map(COURSE.stages.flatMap((st) => st.lessons.map((l) => [l.id, l])));
  const titleOf = (id) => { const l = LES.get(id); return l ? (en ? l.titleEn : l.title) : id; };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("你需要区块链吗？拿 Harbor 逐项判断", "Do you need a blockchain? Test Harbor's ideas one by one")}</div>
    <div class="demo-row"><span class="demo-label">${T("场景", "Scenario")}</span>
      ${seg("wc-scn", Object.entries(SCN).map(([k, s]) => [k, en ? s.en : s.zh]), key)}</div>
    <div class="wc-qs"></div>
    <div class="wc-flow"></div>
    <div class="wc-verdict"></div>
    <p class="demo-tip">${T("试试：先看“排行榜”只走一步就到了“数据库”；再看“证明玩家已满 18 岁”怎样在第 4 问转向“只把承诺上链”。然后随意翻转答案：任何一个“是/否”都会改变路径。", "Try it: see how “The leaderboard” reaches “database” after one question, and how “Proving a player is over 18” turns at question 4 to “commit on-chain only”. Then flip any answer: every yes or no changes the path.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const s = SCN[key], w = walk(ans), R = en ? s.r.en : s.r.zh;
    $(".wc-qs").innerHTML = Q.map((q, i) => {
      const reached = w.visited.includes(q.id);
      return `<div class="scn" style="${reached ? "" : "opacity:.45"}">
        <div class="demo-row" style="margin:0"><span><b>${(en ? q.en : q.zh)[0]}</b> <small>· ${(en ? q.en : q.zh)[1]}</small></span>
        <span class="demo-btns" style="margin:0"><button type="button" class="demo-btn wc-a${ans[i] ? " on" : ""}" data-i="${i}" data-v="1">${T("是", "Yes")}</button><button type="button" class="demo-btn wc-a${ans[i] ? "" : " on"}" data-i="${i}" data-v="0">${T("否", "No")}</button></span></div>
        <div class="scn-meta">${R[i]}</div></div>`;
    }).join("");
    root.querySelectorAll(".wc-a").forEach((b) => b.addEventListener("click", () => { ans[+b.dataset.i] = b.dataset.v === "1"; draw(); }));
    const taken = new Set(w.edges.map(([a, b]) => a + ">" + b));
    const nodes = [
      ...Q.map((q, i) => ({ id: q.id, label: (en ? q.en : q.zh)[0], sub: (en ? q.en : q.zh)[1], x: 150, y: 40 + i * 88, w: 250, h: 48, cls: w.visited.includes(q.id) ? "hl" : "" })),
      ...["o1", "o2", "o3", "o4"].map((o, i) => ({ id: o, label: (en ? OUT[o].en : OUT[o].zh)[0], sub: (en ? OUT[o].en : OUT[o].zh)[1], x: 500, y: 40 + i * 88, w: 230, h: 48, cls: w.out === o ? (OUT[o].chain ? "ok" : "box2") : "" })),
      { id: "o5", label: (en ? OUT.o5.en : OUT.o5.zh)[0], sub: (en ? OUT.o5.en : OUT.o5.zh)[1], x: 330, y: 402, w: 280, h: 44, cls: w.out === "o5" ? "gold" : "" },
    ];
    const E2 = [["q1", "o1", "no"], ["q1", "q2", "yes"], ["q2", "o2", "yes"], ["q2", "q3", "no"], ["q3", "o3", "no"], ["q3", "q4", "yes"], ["q4", "o4", "yes"], ["q4", "o5", "no"]];
    $(".wc-flow").innerHTML = flowDiagram({ W: 660, H: 440, nodes, edges: E2.map(([a, b, l]) => ({ from: a, to: b, label: l === "yes" ? T("是", "yes") : T("否", "no"), cls: taken.has(a + ">" + b) ? "ok" : "muted", dashed: !taken.has(a + ">" + b) })) });
    const o = OUT[w.out], verdict = en ? s.v.en : s.v.zh;
    $(".wc-verdict").innerHTML = `<div class="detail"><b>${(en ? o.en : o.zh)[0]}</b> ${o.chain ? `<span class="tag ok">${T("区块链值得它的成本", "a chain earns its cost")}</span>` : `<span class="tag">${T("不需要区块链", "no blockchain needed")}</span>`}<br>${verdict}${key !== "mine" && ans.join() !== s.a.join() ? `<br><small>${T("（你改动了雷米的答案。）", "(You changed Remi's answers.)")}</small>` : ""}<br><small>${T("课程里在这里讲：", "Built in the course here:")} <a href="#lesson/${s.link}">${esc(titleOf(s.link))}</a></small></div>`;
  };
  onSeg(root, "wc-scn", (v) => { key = v; ans = [...SCN[v].a]; draw(); });
  draw();
}
