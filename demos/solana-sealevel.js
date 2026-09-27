// solana-sealevel — a simplified Sealevel scheduler. Each Harbor-themed transaction declares read and write locks;
// transactions are packed in block order into parallel batches: a transaction goes into the first batch after the last
// batch holding a conflicting earlier transaction (write–write or read–write on the same account). Simplified: the real
// scheduler also weighs priority fees, compute limits and per-account caps. Simulated, no network.
import { stats } from "./_viz.js";

const TXS = [
  { zh: "萨姆付给雷米 25 USDC", en: "Sam pays Remi 25 USDC", w: ["Sam·USDC", "Remi·USDC"], r: ["USDC mint", "Token"] },
  { zh: "玩家 A 在池子里买 HBR", en: "Player A buys HBR in the pool", w: ["HBR/USDC pool", "A·HBR", "A·USDC"], r: ["AMM", "Token"] },
  { zh: "玩家 B 在池子里买 HBR", en: "Player B buys HBR in the pool", w: ["HBR/USDC pool", "B·HBR", "B·USDC"], r: ["AMM", "Token"] },
  { zh: "马洛里的机器人在池子里交易", en: "Mallory's bot trades the pool", w: ["HBR/USDC pool", "Mallory·HBR", "Mallory·USDC"], r: ["AMM", "Token"] },
  { zh: "雷米铸造一艘 Harbor 船", en: "Remi mints a Harbor boat", w: ["Boats collection", "Remi·SOL"], r: ["NFT program"] },
  { zh: "玩家 C 质押 SOL", en: "Player C stakes SOL", w: ["C·SOL", "C·stake"], r: ["Stake"] },
  { zh: "预言机更新 SOL 价格", en: "Oracle updates the SOL price", w: ["SOL/USD oracle"], r: [] },
  { zh: "玩家 D 在 SOL/USDC 池兑换（读预言机）", en: "Player D swaps SOL/USDC (reads the oracle)", w: ["SOL/USDC pool", "D·SOL", "D·USDC"], r: ["SOL/USD oracle", "AMM", "Token"] },
  { zh: "萨姆向雷米买一张地图", en: "Sam buys a map from Remi", w: ["Sam·USDC", "Remi·USDC"], r: ["USDC mint", "Token"] },
];
const RUSH = ["E", "F", "G", "H", "I"].map((p) => ({ zh: `玩家 ${p} 抢购 HBR`, en: `Player ${p} rushes to buy HBR`, w: ["HBR/USDC pool", `${p}·HBR`, `${p}·USDC`], r: ["AMM", "Token"], rush: true }));

function conflict(a, b) {
  const shared = [];
  for (const x of a.w) if (b.w.includes(x) || b.r.includes(x)) shared.push(x);
  for (const x of a.r) if (b.w.includes(x)) shared.push(x);
  return [...new Set(shared)];
}
function pack(list) {
  const batchOf = [], why = [];
  list.forEach((t, i) => {
    let b = 0, cause = null;
    for (let j = 0; j < i; j++) { const c = conflict(t, list[j]); if (c.length && batchOf[j] + 1 > b) { b = batchOf[j] + 1; cause = { j, acct: c[0] }; } }
    batchOf.push(b); why.push(cause);
  });
  return { batchOf, why, n: batchOf.length ? Math.max(...batchOf) + 1 : 0 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let rush = false;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Sealevel 调度器：按账户锁把交易分批并行", "Sealevel scheduler: packing transactions by account locks")}</div>
    <div class="demo-grid">${TXS.map((t, i) => `<label class="demo-check"><input type="checkbox" data-tx="${i}" checked> #${i + 1} ${T(t.zh, t.en)}</label>`).join("")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn sl-rush">${T("再加 5 笔池子抢购（热点）", "Add 5 more pool buys (hot spot)")}</button></div>
    <div class="sl-stats"></div>
    <div class="sl-batches"></div>
    <div class="demo-log sl-log"></div>
    <p class="demo-meta">${T("规则：同一账户可以同时被多笔交易读，但只要有一笔要写，别人就既不能写也不能读。简化模型；真实调度器还要考虑优先费、计算上限和单账户上限。", "The rule: many transactions may read an account at once, but while one writes it, nobody else may read or write it. Simplified; the real scheduler also weighs priority fees, compute limits and per-account caps.")}</p>
    <p class="demo-tip">${T("试试：先看 9 笔交易被挤进几批，再点“再加 5 笔池子抢购”。批数随着池子交易线性增长——其他交易却照样挤在前几批里并行跑完。", "Try it: see how many batches the 9 transactions need, then add the 5 pool buys. The batch count grows one for one with the pool trades, while everything else still finishes in the first few batches.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const on = [...root.querySelectorAll("input[data-tx]")].filter((c) => c.checked).map((c) => ({ ...TXS[+c.dataset.tx], id: +c.dataset.tx + 1 }));
    const list = rush ? [...on.slice(0, 4), ...RUSH.map((t, k) => ({ ...t, id: 10 + k })), ...on.slice(4)] : on;
    const { batchOf, why, n } = pack(list);
    const poolTx = list.filter((t) => t.w.includes("HBR/USDC pool")).length;
    $(".sl-stats").innerHTML = stats([
      [T("交易数", "Transactions"), `${list.length}`],
      [T("顺序执行需要的步数", "Steps if run one by one"), `${list.length}`],
      [T("并行批数", "Parallel batches"), `${n}`, "acc"],
      [T("写池子的交易", "Transactions writing the pool"), `${poolTx}`, poolTx > 3 ? "neg" : ""],
    ]);
    let html = `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">`;
    for (let b = 0; b < n; b++) {
      html += `<div style="min-width:150px;flex:1;border:1px solid var(--line);border-radius:12px;padding:8px;background:var(--paper)"><div class="demo-label">${T("第", "Batch ")}${b + 1}${T(" 批", "")}</div>`;
      list.forEach((t, i) => { if (batchOf[i] === b) html += `<div style="margin:6px 0"><span class="tag ${t.w.includes("HBR/USDC pool") ? "bad" : "hl"}">#${t.id}</span> <small>${T(t.zh, t.en)}</small></div>`; });
      html += `</div>`;
    }
    $(".sl-batches").innerHTML = html + `</div>`;
    const lines = list.map((t, i) => (why[i] ? `<div class="warn">#${t.id} ${T("等待", "waits for")} #${list[why[i].j].id}: ${T("都要锁住", "both lock")} <code>${why[i].acct}</code></div>` : "")).filter(Boolean);
    $(".sl-log").innerHTML = lines.length ? lines.join("") : `<div class="ok">${T("没有冲突：所有交易都在第 1 批并行执行。", "No conflicts: every transaction runs in batch 1.")}</div>`;
  };
  root.querySelectorAll("input[data-tx]").forEach((c) => c.addEventListener("change", draw));
  $(".sl-rush").addEventListener("click", () => { rush = !rush; $(".sl-rush").classList.toggle("on", rush); draw(); });
  draw();
}
