// xrp-ledger-reserve — XRPL account reserves: R = base + owner × k, with k the objects an account owns
// (trust lines, offers, escrows, checks, MPToken holdings …). Reserves since 2024-12-02: 1 XRP + 0.2 XRP per object
// (before: 10 + 2). Also: the 10-drop minimum fee that is burned. Pure arithmetic, no network.
import { slider, bindSliders, seg, onSeg, stats, mathLine, meters, fmt } from "./_viz.js";

const num = (v, d = 0) => Number(v).toLocaleString("en-US", { maximumFractionDigits: d });
const texNumC = (v, d = 0) => num(v, d).replace(/,/g, "{,}");

export const RESERVES ={ now: { base: 1, owner: 0.2 }, old: { base: 10, owner: 2 } };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let era = "now", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("储备金计算器：在 XRPL 上“占位”要锁多少 XRP", "Reserve calculator: how much XRP an XRPL account must lock")}</div>
    <div class="demo-row"><span class="demo-label">${T("储备参数", "Reserve setting")}</span>
      ${seg("xrr-era", [["now", T("2024-12-02 起：1 + 0.2", "since 2024-12-02: 1 + 0.2")], ["old", T("此前：10 + 2", "before: 10 + 2")]], era)}</div>
    <div class="demo-grid">
      ${slider("xrr-tl", T("信任线（持有发行代币，如 RLUSD）", "Trust lines (holding issued tokens, e.g. RLUSD)"), 0, 20, 1, 1)}
      ${slider("xrr-of", T("挂在 DEX 上的订单", "Open offers on the DEX"), 0, 20, 1, 0)}
      ${slider("xrr-es", T("托管、支票、支付通道", "Escrows, checks, payment channels"), 0, 20, 1, 0)}
      ${slider("xrr-mp", T("MPT 持仓", "MPT holdings"), 0, 20, 1, 0)}
      ${slider("xrr-pl", T("需要开户的玩家人数", "Players who need an account"), 0, 20000, 500, 5000)}
      ${slider("xrr-tx", T("每位玩家每月的交易数", "Transactions per player per month"), 0, 100, 1, 4)}
    </div>
    <div class="xrr-stats"></div>
    <div class="xrr-math"></div>
    <div class="xrr-meters"></div>
    <p class="demo-tip">${T("看什么：储备金是“锁住”而不是“花掉”——删除对象就能取回那 0.2 XRP；真正烧掉的只有手续费，一笔最少 10 drops（0.00001 XRP）。切到“此前：10 + 2”，看看 2024 年降储备为什么让 5,000 名玩家的开户成本降为原来的十分之一。", "What to notice: a reserve is locked, not spent — delete the object and its 0.2 XRP comes back. Only fees are burned: at least 10 drops (0.00001 XRP) per transaction. Switch to “before: 10 + 2” to see why the 2024 reserve cut made onboarding 5,000 players ten times cheaper.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const R = RESERVES[era];
    const k = vals["xrr-tl"] + vals["xrr-of"] + vals["xrr-es"] + vals["xrr-mp"];
    const reserve = R.base + R.owner * k;
    const players = vals["xrr-pl"], perPlayer = R.base + R.owner * 1; // one account + one trust line or MPToken for HBR
    const locked = players * perPlayer;
    const burnedYear = players * vals["xrr-tx"] * 12 * 10 / 1e6; // 10 drops each
    $(".xrr-stats").innerHTML = stats([
      [T("拥有的对象数 k", "Objects owned, k"), String(k)],
      [T("本账户需锁定", "This account must lock"), `${fmt(reserve, 4)} XRP`, "acc"],
      [T(`${num(players)} 名玩家合计锁定`, `Locked by ${num(players)} players`), `${num(locked, 1)} XRP`],
      [T("一年烧掉的手续费（按最低费）", "Fees burned per year (minimum fee)"), `${fmt(burnedYear, 3)} XRP`, "neg"],
    ]);
    $(".xrr-math").innerHTML = mathLine(String.raw`\begin{aligned} R &= R_{\text{${T("基础", "base")}}} + R_{\text{${T("对象", "owner")}}} \cdot k \\ &= ${R.base} + ${R.owner} \times ${k} = ${fmt(reserve, 4)}\ \text{XRP} \end{aligned}`)
      + mathLine(String.raw`\underbrace{${texNumC(players)} \times (${R.base} + ${R.owner})}_{\text{${T("每人：开户 + 一条信任线", "each: account + one trust line")}}} = ${texNumC(locked, 1)}\ \text{XRP}`);
    const old = RESERVES.old.base + RESERVES.old.owner * k, now = RESERVES.now.base + RESERVES.now.owner * k;
    $(".xrr-meters").innerHTML = meters([
      [T("此前规则（10 + 2）", "old rule (10 + 2)"), old, Math.max(old, 1), 2, `${fmt(old, 4)} XRP`],
      [T("现行规则（1 + 0.2）", "current rule (1 + 0.2)"), now, Math.max(old, 1), 0, `${fmt(now, 4)} XRP`],
    ]);
  };
  bindSliders(root, { "xrr-tl": String, "xrr-of": String, "xrr-es": String, "xrr-mp": String, "xrr-pl": (v) => num(v), "xrr-tx": String }, (v) => { vals = v; draw(); });
  onSeg(root, "xrr-era", (v) => { era = v; draw(); });
}
