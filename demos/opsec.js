// opsec — admin-setup designer: an m-of-n multisig in front of a timelock.
// P_theft = Σ_{i≥m} C(n,i) c^i (1−c)^{n−i}  (attacker needs m compromised keys)
// P_lock  = Σ_{i≥n−m+1} C(n,i) p^i (1−p)^{n−i} (the team is frozen once n−m+1 keys are lost)
// Timelock rule: a queued malicious action can be stopped only if T_lock > t_detect + t_respond.
// Keys are assumed to fail independently — the model says so in the tip. Illustrative, not a risk rating.
import { stats, slider, bindSliders, mathLine, lineChart } from "./_viz.js";

const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const tailAtLeast = (n, k, q) => { let s = 0; for (let i = Math.max(0, k); i <= n; i++) s += binom(n, i) * q ** i * (1 - q) ** (n - i); return s; };
export const pTheft = (n, m, c) => tailAtLeast(n, m, c);
export const pLock = (n, m, p) => tailAtLeast(n, n - m + 1, p);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("管理权设计器：m-of-n 多签 + 时间锁", "Admin-setup designer: an m-of-n multisig plus a timelock")}</div>
    <div class="demo-grid-3">
      ${slider("op-n", T("签名人总数 n", "Signers n"), 1, 9, 1, 5)}
      ${slider("op-m", T("门限 m", "Threshold m"), 1, 9, 1, 3)}
      ${slider("op-c", T("每把钥匙被盗概率 c", "Per-key compromise c"), 0.01, 0.3, 0.01, 0.05)}
    </div>
    <div class="demo-grid-3">
      ${slider("op-p", T("每把钥匙丢失概率 p", "Per-key loss p"), 0.01, 0.3, 0.01, 0.05)}
      ${slider("op-t", T("时间锁 T_lock（小时）", "Timelock T_lock (hours)"), 0, 96, 1, 48)}
      ${slider("op-d", T("发现 + 响应（小时）", "Detect + respond (hours)"), 1, 72, 1, 16)}
    </div>
    <div class="op-stats"></div>
    <div class="op-math"></div>
    <div class="op-chart"></div>
    <p class="demo-tip">${T("试试：固定 n = 5，把 m 从 1 拖到 5——被盗风险一路下降，锁死风险一路上升，3-of-5 两者都约 0.12%。再把 T_lock 拖到 0：再好的多签，一旦凑够钥匙，损失也是瞬间的（Drift 的教训）。模型假设各把钥匙独立出事——现实中最重要的正是打破这种“相关性”。", "Try it: keep n = 5 and drag m from 1 to 5 — theft risk falls while lock-out risk rises; 3-of-5 sits at about 0.12% for both. Then drag T_lock to 0: however good the multisig, once enough keys fall the loss is instant (Drift's lesson). The model assumes keys fail independently — in practice, breaking correlation between keys matters most.")}</p>
  </div>`;
  const $ = (q) => root.querySelector(q);
  const pct = (x) => (x >= 0.001 ? (x * 100).toFixed(2) + "%" : (x * 100).toExponential(1) + "%");
  function draw(v) {
    const n = v["op-n"], m = Math.min(v["op-m"], n), c = v["op-c"], p = v["op-p"], tl = v["op-t"], dr = v["op-d"];
    const th = pTheft(n, m, c), lk = pLock(n, m, p), ok = tl > dr;
    $(".op-stats").innerHTML = stats([
      [T("配置", "Setup"), `${m}-of-${n}`, ""],
      [T("被盗概率 P_theft", "Theft P_theft"), pct(th), th < 0.005 ? "pos" : "neg"],
      [T("锁死概率 P_lock", "Lock-out P_lock"), pct(lk), lk < 0.005 ? "pos" : "neg"],
      [T("时间锁窗口", "Timelock window"), ok ? T(`${tl} > ${dr}：来得及取消`, `${tl} > ${dr}: time to cancel`) : T(`${tl} ≤ ${dr}：来不及`, `${tl} ≤ ${dr}: too late`), ok ? "pos" : "neg"],
    ]);
    $(".op-math").innerHTML = mathLine(String.raw`P_{\text{theft}} = \sum_{i=${m}}^{${n}} \binom{${n}}{i} (${c.toFixed(2)})^{i} (${(1 - c).toFixed(2)})^{${n}-i} = ${th.toPrecision(3)}`)
      + mathLine(String.raw`P_{\text{lock}} = \sum_{i=${n - m + 1}}^{${n}} \binom{${n}}{i} (${p.toFixed(2)})^{i} (${(1 - p).toFixed(2)})^{${n}-i} = ${lk.toPrecision(3)}`);
    const ms = Array.from({ length: n }, (_, i) => i + 1);
    $(".op-chart").innerHTML = lineChart({
      series: [
        { points: ms.map((k) => [k, Math.max(pTheft(n, k, c), 1e-9)]), cls: 2, dots: true, label: T("被盗 P_theft", "theft P_theft") },
        { points: ms.map((k) => [k, Math.max(pLock(n, k, p), 1e-9)]), cls: 0, dots: true, label: T("锁死 P_lock", "lock-out P_lock") },
      ],
      xmin: 1, xmax: Math.max(2, n), logY: true, ymin: 1e-9, ymax: 1,
      xlabel: T(`门限 m（n = ${n}）`, `threshold m (n = ${n})`), ylabel: T("概率（对数）", "probability (log)"),
      xfmt: (x) => String(Math.round(x)), yfmt: (y) => (y >= 0.01 ? Math.round(y * 100) + "%" : y.toExponential(0)), xstep: 1,
      markers: [{ x: m, label: `${m}-of-${n}` }],
    });
  }
  bindSliders(root, { "op-n": String, "op-m": String, "op-c": (x) => (+x).toFixed(2), "op-p": (x) => (+x).toFixed(2), "op-t": (x) => `${x} h`, "op-d": (x) => `${x} h` }, draw);
}
