// proof-of-personhood — Sybil-defence mixer for the Harbor Cup qualifier. Pick defences and how to combine them;
// see bots admitted, humans wrongly excluded, Mallory's farm P&L (sybilFarmProfit logic) and what each check reveals.
// Every α, β and cost here is an ILLUSTRATIVE assumption, not a measured rate of any real product.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, fmt, esc } from "./_viz.js";

const H = 5000, C_PLAY = 8;
const DEF = [
  { id: "beh", zh: "行为检查（AI 时代的机器人）", en: "Behavior check (AI-era bots)", a: 0.8, b: 0.02, c: 0, pz: "游戏遥测数据", pe: "gameplay telemetry" },
  { id: "cap", zh: "验证码", en: "CAPTCHA", a: 0.85, b: 0.03, c: 0.02, pz: "几乎没有", pe: "almost nothing" },
  { id: "phone", zh: "手机号", en: "Phone number", a: 0.9, b: 0.06, c: 1, pz: "一个可关联的手机号", pe: "a linkable phone number" },
  { id: "pass", zh: "25 USDC 抢先体验通行证", en: "25 USDC early-access pass", a: 1, b: 0.15, c: 25, pz: "一笔来自某个钱包的付款", pe: "a payment from a wallet" },
  { id: "stamp", zh: "印章分数（门槛）", en: "Stamp score (threshold)", a: 0.1, b: 0.08, c: 3, pz: "关联账号（给印章提供方）", pe: "linked accounts (to the stamp provider)" },
  { id: "pp", zh: "护照 + 零知识证明", en: "Passport + ZK proof", a: 0.02, b: 0.35, c: 40, pz: "对 Harbor 无；护照由国家签发", pe: "nothing to Harbor; the state issued it" },
  { id: "bio", zh: "生物特征凭证", en: "Biometric credential", a: 0.005, b: 0.6, c: 50, pz: "运营方持有的虹膜或掌纹编码", pe: "an iris or palm code held by the operator" },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "and";
  const on = new Set(["beh"]);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("女巫防线组合器：Harbor 杯资格赛", "Sybil-defense mixer: the Harbor Cup qualifier")}</div>
    <div class="demo-label">${T("选择防线（数字是示意假设，不是任何真实产品的测量值）", "Pick defenses (numbers are illustrative assumptions, not measured rates of any real product)")}</div>
    <table class="pp-table"><thead><tr><th></th><th style="text-align:left">${T("防线", "Defense")}</th><th>α</th><th>β</th><th>${T("伪造一次", "Cost to fake")}</th></tr></thead><tbody>
      ${DEF.map((d) => `<tr><td><input type="checkbox" class="pp-cb" data-id="${d.id}"${on.has(d.id) ? " checked" : ""} aria-label="${esc(T(d.zh, d.en))}"></td><td style="text-align:left">${esc(T(d.zh, d.en))}</td><td>${(100 * d.a).toFixed(1)}%</td><td>${(100 * d.b).toFixed(0)}%</td><td>$${d.c}</td></tr>`).join("")}
    </tbody></table>
    <div class="demo-row"><span class="demo-label">${T("怎样组合", "How to combine")}</span>
      ${seg("pp-mode", [["and", T("全部都要通过", "require all selected")], ["or", T("任选其一通过", "accept any one")]], mode)}</div>
    <div class="demo-grid">
      ${slider("pp-k", T("马洛里尝试的假账号数 k", "Fake accounts Mallory tries k"), 0, 2000, 10, 400)}
      ${slider("pp-r", T("每个通过的账号的奖励（美元）", "Reward per admitted account (USD)"), 0, 200, 1, 40)}
    </div>
    <div class="pp-stats"></div>
    <div class="pp-bars"></div>
    <div class="pp-math"></div>
    <div class="demo-label">${T("谁会知道什么", "Who learns what")}</div>
    <div class="demo-out pp-priv"></div>
    <p class="demo-tip">${T("试试：只开“行为检查”——AI 机器人几乎全部通过，农场赚 9,600 美元。加上“印章分数”：农场转为亏损，但 400 位真人被挡。再试“全部都要通过”加上护照和生物特征：机器人几乎为零，被挡的真人却超过一半。换成“任选其一”，看排除率怎样回落、而马洛里会挑最便宜的那条路。", "Try it: with only the behavior check, AI bots nearly all pass and the farm makes $9,600. Add the stamp score: the farm turns to a loss, but 400 real players are shut out. Then require all of passport and biometric too: almost no bots, but more than half of real players excluded. Switch to “accept any one” and watch exclusion fall while Mallory picks the cheapest route.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const combine = () => {
    const sel = DEF.filter((d) => on.has(d.id));
    if (!sel.length) return { alpha: 1, beta: 0, cost: 0, route: null, sel };
    if (mode === "and") {
      return { sel, route: null, alpha: sel.reduce((p, d) => p * d.a, 1), beta: 1 - sel.reduce((p, d) => p * (1 - d.b), 1), cost: sel.reduce((s, d) => s + d.c, 0) };
    }
    // any one: the attacker takes the cheapest route per admitted fake; a human is excluded only if every option fails them
    const route = sel.reduce((best, d) => ((d.c + C_PLAY) / d.a < (best.c + C_PLAY) / best.a ? d : best), sel[0]);
    return { sel, route, alpha: route.a, cost: route.c, beta: sel.reduce((p, d) => p * d.b, 1) };
  };
  const draw = () => {
    const k = vals["pp-k"], r = vals["pp-r"], { alpha, beta, cost, route, sel } = combine();
    const farm = D.sybilFarmProfit({ accounts: k, costPerAccount: C_PLAY + cost, rewardPerAccount: r, detectionRate: 1 - alpha });
    const perAttempt = alpha * r - C_PLAY - cost;
    const admitted = alpha * k, excluded = beta * H;
    $(".pp-stats").innerHTML = stats([
      [T("混进来的机器人", "Bots admitted"), `${fmt(admitted, 3)} / ${k}`, admitted >= 1 ? "neg" : "pos"],
      [T("被错挡的真人", "Humans wrongly excluded"), `${fmt(excluded, 3)} / 5,000`, excluded > 250 ? "neg" : "pos"],
      [T(`马洛里尝试 ${k} 次的盈亏`, `Mallory's P&L at k = ${k}`), (farm.profit < 0 ? "−$" : "$") + fmt(Math.abs(farm.profit), 4), farm.profit > 0 ? "neg" : "pos"],
      [T("马洛里的最佳选择", "Mallory's best response"), perAttempt > 0 ? T("刷得越多越赚", "farm as much as possible") : T("不刷", "don't farm"), perAttempt > 0 ? "neg" : "pos"],
      [T("每混入一个机器人的成本", "Cost per admitted bot"), alpha > 0 ? "$" + fmt((C_PLAY + cost) / alpha, 3) : "∞", "acc"],
    ]);
    $(".pp-bars").innerHTML = meters([
      [T("机器人通过率 α", "Bot pass rate α"), alpha, 1, 2, (100 * alpha).toFixed(2) + "%"],
      [T("真人误拒率 β", "Human reject rate β"), beta, 1, 1, (100 * beta).toFixed(1) + "%"],
    ]);
    const how = mode === "and"
      ? String.raw`\alpha &= \textstyle\prod_i \alpha_i = ${alpha.toPrecision(3)} \\ \beta &= 1 - \textstyle\prod_i (1 - \beta_i) = ${beta.toFixed(3)}`
      : String.raw`\alpha &= \alpha_{\text{${T("最便宜的路", "cheapest route")}}} = ${alpha.toPrecision(3)} \\ \beta &= \textstyle\prod_i \beta_i = ${beta.toPrecision(3)}`;
    const profitTex = (farm.profit < 0 ? "-" : "") + D.fmtNum(Math.round(Math.abs(farm.profit))).replace(/,/g, "{,}");
    $(".pp-math").innerHTML = mathLine(String.raw`\begin{aligned} ${how} \\ \Pi &= k\,\big(\alpha r - c_{\text{play}} - c_{\text{id}}\big) \\ &= ${k} \times (${alpha.toPrecision(3)} \times ${r} - 8 - ${cost}) = ${profitTex} \end{aligned}`);
    $(".pp-priv").innerHTML = sel.length
      ? sel.map((d) => `• ${esc(T(d.zh, d.en))}: ${esc(T(d.pz, d.pe))}${route && route.id === d.id ? ` <span class="tag bad">${T("马洛里会走这条路", "Mallory's route")}</span>` : ""}`).join("<br>")
      : esc(T("没有任何防线：每个账号都能拿奖励，女巫农场的利润只受参赛成本限制。", "No defense at all: every account is paid, and the farm is limited only by the cost of playing."));
  };
  root.querySelectorAll(".pp-cb").forEach((cb) => cb.addEventListener("change", () => { if (cb.checked) on.add(cb.dataset.id); else on.delete(cb.dataset.id); draw(); }));
  onSeg(root, "pp-mode", (v) => { mode = v; draw(); });
  bindSliders(root, { "pp-k": (v) => String(v), "pp-r": (v) => "$" + v + T(`（${fmt(v / 0.02, 3)} HBR）`, ` (${fmt(v / 0.02, 3)} HBR)`) }, (v) => { vals = v; draw(); });
}
