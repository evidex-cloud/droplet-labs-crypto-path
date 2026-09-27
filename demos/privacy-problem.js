// privacy-problem — the chain-analysis game. Sam's main wallet A (0x427a…9081) is public. Sam funds a fresh wallet B to buy
// Harbor Boats. You play the analyst: apply heuristics to a simulated population of 1,000 fresh wallets that minted a boat this
// week and watch the candidate set shrink (or lose Sam entirely). Simulated, no network; deterministic (rng seed 18).
import * as E from "./_eth.js";
import * as Z from "./_zk.js";
import { seg, onSeg, stats, meters, mathLine, flowDiagram, fmt } from "./_viz.js";

const WEEK = 7 * 1440;                  // minutes in the observation week
const M0 = 3 * 1440 + 14 * 60 + 2;      // Thursday 14:02 UTC: A's visible outflow
const SAM_HOUR = 14;                    // A usually transacts around 14:00 UTC
const pad = (n) => String(n).padStart(2, "0");
const clock = (m) => `D${Math.floor(m / 1440) + 1} ${pad(Math.floor((m % 1440) / 60))}:${pad(m % 60)}`;

function population() {
  const r = E.rng(18), pop = [];
  for (let i = 0; i < 999; i++) {
    const u = r();
    const type = u < 0.2 ? "direct" : u < 0.85 ? "cex" : u < 0.95 ? "bridge" : "pool";
    const amount = type === "pool" ? 0.0995 : +(0.01 + r() * 0.19).toFixed(4);
    pop.push({ id: i, type, funder: type === "direct" ? "p" + Math.floor(r() * 5000) : type, amount,
      t: Math.floor(r() * WEEK), hour: Math.floor(r() * 24), tip: r() < 0.03 ? "custom" : "default", sam: false });
  }
  return pop;
}
const POP = population();

// Sam's strategies: what A does in public, and what the fresh wallet B looks like
const STRAT = {
  direct: { out: { to: "B", amount: 0.05 }, B: { type: "direct", funder: "A", amount: 0.05, t: M0, hour: 14, tip: "custom" } },
  cex: { out: { to: "cex", amount: 0.0523 }, B: { type: "cex", funder: "cex", amount: 0.052, t: M0 + 6, hour: 14, tip: "custom" } },
  careful: { out: { to: "cex", amount: 0.0523 }, B: { type: "cex", funder: "cex", amount: 0.0381, t: M0 + 2 * 1440 + 397, hour: 3, tip: "default" } },
  pool: { out: { to: "pool", amount: 0.1 }, B: { type: "pool", funder: "pool", amount: 0.0995, t: M0 + 2 * 1440 + 611, hour: 21, tip: "default" } },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const A = E.cast("sam").address, Baddr = E.cast("sam-boats").address;
  let strat = "cex";
  const on = { fund: true, amount: true, timing: true, habits: false };
  const H = [
    ["fund", T("资金来源：B 的第一笔 Gas 是不是 A 给的？", "Funding source: did A pay B's first gas?")],
    ["amount", T("金额匹配：B 收到的数 ≈ A 转出的数减手续费", "Amount match: B received ≈ A's outflow minus a fee")],
    ["timing", T("时间相关：A 转出后 60 分钟内", "Timing: funded within 60 minutes after A's outflow")],
    ["habits", T("行为指纹：活跃时段 ±2 小时 + 同样的自定义小费", "Habits: active within ±2 h of A + the same custom tip")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("链上分析游戏：你能把萨姆的新钱包认出来吗？", "Chain-analysis game: can you find Sam's new wallet?")}</div>
    <div class="demo-row"><span class="demo-label">${T("萨姆的做法", "Sam's strategy")}</span>
      ${seg("pp-s", [["direct", T("A 直接转给 B", "A pays B directly")], ["cex", T("经交易所中转", "via an exchange")], ["careful", T("经交易所，换金额和时间", "exchange, new amount and time")], ["pool", T("经隐私池（固定面额）", "via a privacy pool (fixed size)")]], strat)}</div>
    <div class="demo-block"><span class="demo-label">${T("你是分析师，勾选要用的启发式：", "You are the analyst. Tick the heuristics you apply:")}</span>
      ${H.map(([k, lab]) => `<label class="demo-check"><input type="checkbox" class="pp-h" data-k="${k}"${on[k] ? " checked" : ""}> ${lab}</label>`).join("<br>")}</div>
    <div class="pp-flow"></div>
    <div class="pp-stats"></div>
    <div class="pp-meters"></div>
    <div class="pp-math"></div>
    <div class="demo-out pp-out"></div>
    <p class="demo-meta">${T("模拟数据：本周新出现并铸造了船的 1,000 个钱包（其中一个是萨姆的 B），无网络。地址为教学密钥——公开的，切勿存入资金。", "Simulated data: 1,000 fresh wallets that minted a boat this week (one of them is Sam's B); no network. Addresses are teaching keys — public, never fund them.")}</p>
    <p class="demo-tip">${T("试试：先选“A 直接转给 B”，一条启发式就够了；再选“经交易所中转”，金额加时间两条就把 1,000 个候选缩成 1 个；最后选“隐私池”，看金额启发式为什么失灵，以及为什么时间和习惯启发式会把分析师引向错误的人群。", "Try it: with “A pays B directly” one heuristic is enough; “via an exchange” falls to amount plus timing, 1,000 candidates down to 1; with the privacy pool, see why amount matching stops working and why timing and habits now point the analyst at the wrong wallets.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const S = STRAT[strat];
    const B = { id: "B", ...S.B, sam: true };
    const all = [...POP, B];
    const steps = [[T("本周新钱包", "fresh wallets this week"), all.length, true]];
    let set = all;
    const note = [];
    for (const [k, lab] of H) {
      if (!on[k]) continue;
      let next = set;
      if (k === "fund") {
        const hit = set.filter((w) => w.funder === "A");
        if (hit.length) next = hit; else note.push(T("没有任何钱包由 A 直接出资：资金来源启发式什么也没找到。", "No wallet was funded by A directly: the funding heuristic finds nothing."));
      } else if (k === "amount") {
        const a = S.out.amount;
        next = set.filter((w) => w.amount >= a - 0.001 - 1e-9 && w.amount <= a + 1e-9);
      } else if (k === "timing") {
        next = set.filter((w) => w.t >= M0 && w.t <= M0 + 60);
      } else if (k === "habits") {
        next = set.filter((w) => Math.min(Math.abs(w.hour - SAM_HOUR), 24 - Math.abs(w.hour - SAM_HOUR)) <= 2 && w.tip === "custom");
      }
      set = next;
      steps.push([lab.split(/[:：]/)[0], set.length, set.some((w) => w.sam)]);
    }
    const n = set.length, samIn = set.some((w) => w.sam);
    const lp = Z.linkProbability(Math.max(n, 1), all.length);
    $(".pp-stats").innerHTML = stats([
      [T("剩余候选", "Candidates left"), n.toLocaleString("en-US"), n <= 5 ? "neg" : "acc"],
      [T("剩余匿名性", "Anonymity left"), n ? `${lp.bits.toFixed(2)} ${T("位", "bits")}` : "—"],
      [T("萨姆的 B 还在其中吗？", "Is Sam's B still in the set?"), samIn ? T("在", "yes") : T("不在——分析师被误导了", "no — the analyst is misled"), samIn ? "" : "pos"],
      [T("随便挑一个就是萨姆的概率", "Chance a random pick is Sam"), samIn && n ? (100 / n).toFixed(n > 100 ? 2 : 1) + "%" : "0%", samIn && n <= 5 ? "neg" : "pos"],
    ]);
    $(".pp-meters").innerHTML = meters(steps.map(([lab, c, inSet], i) => [lab, Math.log10(c + 1), Math.log10(all.length + 1), inSet ? (i === steps.length - 1 && c <= 5 ? 2 : 0) : 3, `${c.toLocaleString("en-US")}${inSet ? "" : T(" · 不含 B", " · B excluded")}`]));
    $(".pp-math").innerHTML = n
      ? mathLine(String.raw`\Pr[\text{${T("链接", "link")}}] = \frac{${samIn ? 1 : 0}}{${n}}, \qquad H = \log_2 ${n} = ${Math.log2(n).toFixed(2)}\ \text{${T("位", "bits")}}`)
      : mathLine(String.raw`n' = 0:\ \text{${T("过滤条件把所有钱包都排除了，包括萨姆的", "the filters removed every wallet, Sam's included")}}`);
    // the toy graph: who paid whom (edges turn red when an applied heuristic links them); amounts and times sit in the
    // node subtitles so that no edge label collides with a box at narrow widths
    const clk = (m) => en ? clock(m) : `第 ${Math.floor(m / 1440) + 1} 天 ${pad(Math.floor((m % 1440) / 60))}:${pad(m % 60)}`;
    const mid = S.out.to === "cex" ? { id: "m", label: T("交易所", "Exchange"), sub: T("存款 → 热钱包", "deposit → hot wallet"), x: 350, y: 45, w: 130, cls: "box2" }
      : S.out.to === "pool" ? { id: "m", label: T("隐私池", "Privacy pool"), sub: T("约 1,000 笔存款", "~1,000 deposits"), x: 350, y: 45, w: 130, cls: "blue" } : null;
    const linkedHop = samIn && n === 1; // the analyst has pinned B down: every hop on the path is now linked
    const outVerb = S.out.to === "pool" ? T("存入", "deposits") : T("转出", "sends");
    const inVerb = S.out.to === "pool" ? T("取出", "withdraws") : T("收到", "gets");
    const nodes = [
      { id: "a", label: T("A · 萨姆 · ", "A · Sam · ") + E.short(A, 4), sub: `${outVerb} ${S.out.amount} ETH · ${clk(M0)}`, x: 95, y: 45, w: 184, cls: "hl" },
      { id: "b", label: "B · " + E.short(Baddr, 4), sub: `${inVerb} ${S.B.amount} ETH · ${clk(S.B.t)}`, x: 605, y: 45, w: 184, cls: samIn && n <= 5 ? "bad" : "ok" },
      { id: "boats", label: "Harbor Boats", sub: T("B 铸造 3 艘船（0.006 ETH）", "B mints 3 boats (0.006 ETH)"), x: 605, y: 150, w: 184, cls: "box2" },
      { id: "x", label: T("另外 999 个新钱包", "999 other fresh wallets"), sub: T("同一周也铸了船", "also minted this week"), x: 330, y: 150, w: 190 },
    ];
    const edges = [{ from: "b", to: "boats" }, { from: "x", to: "boats", dashed: true }];
    if (mid) {
      nodes.push(mid);
      edges.push({ from: "a", to: "m", cls: linkedHop ? "bad" : "" });
      edges.push({ from: "m", to: "b", cls: linkedHop ? "bad" : "", dashed: !linkedHop });
    } else edges.push({ from: "a", to: "b", cls: "bad" });
    $(".pp-flow").innerHTML = flowDiagram({ nodes, edges, W: 700, H: 190 });
    const who = strat === "cex" || strat === "careful"
      ? T("就算公开分析失败，交易所自己的记录（KYC）也把 A 的存款和 B 的提款连在一起——执法机关或法院可以调取。", "Even if public analysis fails, the exchange's own records (KYC) link A's deposit to B's withdrawal — available to law enforcement or a court on request.")
      : strat === "pool" ? T("隐私池里只有同面额的存取款：谁存的公开，谁取的公开，但哪一笔存款对应哪一笔取款看不出来。萨姆最大的敌人变成了自己的习惯。", "Inside the pool every deposit and withdrawal has the same size: who deposited is public and who withdrew is public, but not which deposit became which withdrawal. Sam's biggest enemy is now Sam's own habits.")
        : T("一条公开的转账边，把 B 永久挂在了萨姆的主钱包上。", "One public transfer edge ties B to Sam's main wallet forever.");
    $(".pp-out").innerHTML = (note.length ? note.join(" ") + "<br>" : "") + who;
  };

  onSeg(root, "pp-s", (v) => { strat = v; draw(); });
  root.querySelectorAll(".pp-h").forEach((el) => el.addEventListener("change", () => { on[el.dataset.k] = el.checked; draw(); }));
  draw();
}
