// welcome — "your path": pick a goal and a weekly time budget → the lessons that matter most for that goal (read from the
// course map in content/manifest.js), estimated hours and weeks, the Harbor milestones on the way, and where to start.
// Pure arithmetic on the course map; the minutes per lesson are rough planning estimates, not measurements.
import { COURSE } from "../content/manifest.js?v=1";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, esc } from "./_viz.js";

const MIN = { 1: 40, 2: 60, 3: 90 }; // reading + demo + quiz, rough minutes per lesson by difficulty
const SHORT = new Set(["welcome", "cheat-sheet", "what-next"]); // short lessons: about 20 minutes
const MILESTONES = [
  ["wallets-keys", "从 12 个单词推导出雷米的钱包", "Derive Remi's wallet from 12 words"],
  ["first-transaction", "签出第一笔真实格式的交易", "Sign a first real-format transaction"],
  ["hashes", "亲手找到一次截断哈希碰撞", "Find a truncated-hash collision yourself"],
  ["ethereum-consensus", "看懂萨姆的付款何时“最终确定”", "See when Sam's payment becomes final"],
  ["rollups", "看懂 Harbor 为何放在 Base 上", "Understand why Harbor lives on Base"],
  ["build-erc20", "从零写出 HBR 代币", "Write the HBR token from scratch"],
  ["build-nft", "铸造 Harbor BoatsNFT", "Mint the Harbor Boats NFTs"],
  ["amm", "开出 HBR/USDC 资金池", "Open the HBR/USDC pool"],
  ["daos", "成立 Harbor DAO", "Found Harbor DAO"],
  ["zk-intuition", "做出第一个零知识证明", "Run your first zero-knowledge proof"],
  ["agent-payments", "让港务长智能体用 x402 付款", "Let the harbourmaster agent pay with x402"],
  ["capstone", "从零完整发布 Harbor", "Launch Harbor end to end"],
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const lessons = COURSE.stages.flatMap((s) => s.lessons.map((l, i) => ({ ...l, tier: s.tier, num: `${s.n}.${i + 1}` })));
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const minutes = (l) => (SHORT.has(l.id) ? 20 : MIN[l.difficulty] || 60);
  const title = (l) => (en ? l.titleEn : l.title);
  let goal = "newcomer", scope = "core", vals = {};

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("你的路线：按目标和时间规划这门课", "Your path: plan the course by goal and time")}</div>
    <div class="demo-row"><span class="demo-label">${T("你的目标", "Your goal")}</span>
      ${seg("wel-goal", COURSE.goals.map((g) => [g.id, en ? g.labelEn : g.label]), goal)}</div>
    <div class="demo-row"><span class="demo-label">${T("范围", "Scope")}</span>
      ${seg("wel-scope", [["core", T("只看对这个目标最重要的课", "Lessons that matter most for this goal")], ["all", T("整门课", "The whole course")]], scope)}</div>
    <div class="demo-grid">${slider("wel-h", T("每周可用小时", "Hours per week"), 1, 15, 1, 4)}
      <div class="demo-meta wel-note"></div></div>
    <div class="wel-stats"></div>
    <div class="wel-math"></div>
    <div class="demo-block"><div class="demo-label">${T("按层级分配的时间", "Time by tier")}</div><div class="wel-tiers"></div></div>
    <div class="demo-grid">
      <div class="demo-block"><div class="demo-label">${T("从这里开始", "Start here")}</div><div class="wel-start"></div></div>
      <div class="demo-block"><div class="demo-label">${T("路上的 Harbor 里程碑", "Harbor milestones on your path")}</div><div class="wel-miles"></div></div>
    </div>
    <p class="demo-tip">${T("试试：在“新手”和“开发者”之间切换，看看构建层的时间怎样变化；再把每周小时从 4 拖到 10。估算只是粗略的计划（基础课约 40 分钟，高级课约 90 分钟），跳过或慢读都完全可以。", "Try it: switch between Newcomer and Builder and watch the Build tier grow or shrink; then drag the hours from 4 to 10. The estimates are rough planning numbers (about 40 minutes for a basic lesson, 90 for an advanced one); skipping or reading slowly is fine.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const h = vals["wel-h"] || 4;
    const path = lessons.filter((l) => scope === "all" || (l.personas || []).includes(goal));
    const totalMin = path.reduce((a, l) => a + minutes(l), 0);
    const hours = totalMin / 60, weeks = Math.max(1, Math.ceil(hours / h));
    const inPath = new Set(path.map((l) => l.id));
    $(".wel-note").textContent = T(`按每周 ${h} 小时，约 ${weeks} 周（约 ${(weeks / 4.35).toFixed(1)} 个月）。`, `At ${h} h a week: about ${weeks} weeks (about ${(weeks / 4.35).toFixed(1)} months).`);
    $(".wel-stats").innerHTML = stats([
      [T("课程数", "Lessons"), `${path.length} / ${lessons.length}`, "acc"],
      [T("估计总时长", "Estimated time"), `${hours.toFixed(0)} h`],
      [T("每周", "Per week"), `${h} h`],
      [T("大约需要", "About"), T(`${weeks} 周`, `${weeks} weeks`), "pos"],
    ]);
    $(".wel-math").innerHTML = mathLine(String.raw`\text{${T("周数", "weeks")}} = \left\lceil \frac{\sum_{\text{${T("课", "lessons")}}} m_i}{60 \times ${h}} \right\rceil = \left\lceil \frac{${totalMin.toLocaleString("en-US").replace(/,/g, "{,}")}}{${60 * h}} \right\rceil = ${weeks}`);
    const rows = COURSE.tiers.map((tier, k) => {
      const ls = path.filter((l) => l.tier === tier.id);
      const hh = ls.reduce((a, l) => a + minutes(l), 0) / 60;
      return [`${k + 1} · ${esc(en ? tier.labelEn.split(" · ")[0] : tier.label.split(" · ")[0])}`, hh, 40, k === 3 ? 3 : 0, T(`${ls.length} 课 · ${hh.toFixed(0)} 小时`, `${ls.length} lessons · ${hh.toFixed(0)} h`)];
    });
    // the value column ("9 lessons · 6 h") is wider than the shared 76 px default: let it size to its text on one line
    $(".wel-tiers").innerHTML = meters(rows).replace(/class="val"/g, 'class="val" style="width:auto;min-width:76px;white-space:nowrap"');
    $(".wel-start").innerHTML = `<div class="tl">${path.slice(0, 6).map((l) => `<div class="tl-item"><span class="when">${l.num}</span><a href="#lesson/${l.id}">${esc(title(l))}</a> <small>· ${minutes(l)} ${T("分钟", "min")}</small></div>`).join("")}</div>`;
    $(".wel-miles").innerHTML = MILESTONES.filter(([id]) => byId.has(id)).map(([id, zh, e]) => {
      const on = inPath.has(id), l = byId.get(id);
      return `<div class="kv"><span class="k"><span class="tag ${on ? "ok" : ""}">${on ? T("在路线上", "on path") : T("可选", "optional")}</span></span><span class="v">${T(zh, e)} <small>(${l.num})</small></span></div>`;
    }).join("");
  };
  bindSliders(root, { "wel-h": (v) => T(`${v} 小时`, `${v} h`) }, (v) => { vals = v; draw(); });
  onSeg(root, "wel-goal", (v) => { goal = v; draw(); });
  onSeg(root, "wel-scope", (v) => { scope = v; draw(); });
}
