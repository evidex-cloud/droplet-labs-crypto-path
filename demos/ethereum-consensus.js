// ethereum-consensus — epoch simulator (simulated, no network). A share of the stake goes offline at epoch 3 and stays offline.
// Each epoch: justified if online effective balance ≥ 2/3 of the total; finalized when two epochs in a row are justified.
// After 4 epochs without finality the inactivity leak runs (Altair/Bellatrix rules): offline validators gain 4 score points per
// epoch and lose eff × score / (4 × 2^24) per epoch. Effective balance follows the spec hysteresis; at effective 16 ETH they are ejected
// at the next epoch (the exit queue is ignored). Ordinary missed-vote penalties are tiny next to the leak and are left out.
import * as D from "./_defi.js";
import { lineChart, slider, bindSliders, seg, onSeg, stats, mathLine, fmt } from "./_viz.js";

const N = 43.6e6;           // effective balance staked, ETH (beacon state, 2026-09-27)
const START = 3;            // the outage begins at this epoch
const EP_DAY = 225;         // epochs per day
const MAX_E = 9000;

function simulate(online) {
  let bal = 32, effBal = 32, score = 0, lastFinal = -1, prevJust = true, ejected = false, ejectEpoch = null, stalled = false, recovered = null;
  const status = [], share = [], balance = [];
  for (let e = 0; e <= MAX_E; e++) {
    const a = e < START ? 1 : online;
    // effective balance with the spec's hysteresis: it steps down to ⌊balance⌋ once balance < effective − 0.25 ETH
    if (bal + 0.25 < effBal) effBal = Math.min(32, Math.floor(bal));
    if (!ejected && effBal <= 16) { ejected = true; ejectEpoch = e; }
    const eff = ejected ? 0 : effBal;
    const onW = a * N, offW = (1 - a) * N * (eff / 32);
    const part = onW / (onW + offW);
    const just = part >= 2 / 3 - 1e-12, fin = just && prevJust;
    if (fin) lastFinal = e - 1;
    prevJust = just;
    if (e < 60) status.push(fin ? "win" : just ? "on" : "lose");
    if (e % 20 === 0 || fin) { share.push([e / EP_DAY, part * 100]); balance.push([e / EP_DAY, ejected ? 16 : bal]); }
    if (e >= START && !just) stalled = true;
    if (stalled && fin) { recovered = e; break; }
    if (!stalled && e >= START + 60) break; // healthy: finality never stopped
    if (e >= START && online < 1 && !ejected && e - lastFinal > 4) {
      score += 4;
      bal -= (effBal * score) / (4 * 2 ** 24);
    }
  }
  return { status, share, balance, recovered, ejectEpoch, bal, stalled, leakEpochs: score / 4 };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("纪元模拟器：最终性什么时候停下，又怎样恢复？（模拟，无网络）", "Epoch simulator: when does finality stop, and how does it come back? (simulated, no network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("场景", "Scenario")}</span>
      ${seg("ec-pre", [["75", T("75% 在线（2025 年 12 月 Prysm 事故）", "75% online (Prysm, Dec 2025)")], ["60", T("60% 在线（大客户端漏洞）", "60% online (big client bug)")], ["50", T("50% 在线", "50% online")], ["40", T("40% 在线", "40% online")]], "60")}</div>
    ${slider("ec-on", T("从第 3 个纪元起在线的质押占比", "Share of stake online from epoch 3"), 30, 100, 1, 60)}
    <div class="ec-stats"></div>
    <div class="demo-label">${T("前 60 个纪元（绿 = 最终确定，蓝 = 已证成，红 = 未证成）", "First 60 epochs (green = finalized, blue = justified, red = not justified)")}</div>
    <div class="strip ec-strip"></div>
    <div class="ec-math"></div>
    <div class="ec-chart1"></div>
    <div class="ec-chart2"></div>
    <p class="demo-tip">${T("试试：75% 在线时最终性从未中断（2025 年 12 月的真实情况）；60% 在线时，区块照常产出，但最终性要等约两周，直到离线验证者被泄漏掉约四分之一的余额；50% 及以下时，离线验证者一路掉到 16 ETH 被驱逐。", "Try it: at 75% online finality never stops (what happened in December 2025). At 60% blocks keep coming, but finality waits about two weeks while the offline validators leak about a quarter of their balance. At 50% or less, the offline validators leak all the way down to 16 ETH and are ejected.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = (online) => {
    const r = simulate(online);
    const kept = r.ejectEpoch !== null ? 16 : r.bal;
    const drained = (1 - online) * N * ((32 - kept) / 32);
    $(".ec-stats").innerHTML = stats(r.stalled && r.recovered !== null ? [
      [T("恢复最终性需要", "Finality returns after"), T(`${fmt(r.recovered - START)} 个纪元 ≈ ${((r.recovered - START) / EP_DAY).toFixed(1)} 天`, `${fmt(r.recovered - START)} epochs ≈ ${((r.recovered - START) / EP_DAY).toFixed(1)} days`), "neg"],
      [T("每个离线 32-ETH 验证者剩下", "Each offline 32-ETH validator keeps"), r.ejectEpoch !== null ? T("被驱逐时约 16 ETH", "about 16 ETH when ejected") : kept.toFixed(2) + " ETH", "neg"],
      [T("泄漏掉的 ETH 总量", "ETH leaked in total"), fmt(drained) + " ETH"],
      [T("停摆期间每天区块数", "Blocks per day meanwhile"), fmt(7200 * online)],
    ] : [
      [T("最终性", "Finality"), T(`从未中断，每次约 ${D.finalityMinutes()} 分钟`, `never stops: ${D.finalityMinutes()} min each time`), "pos"],
      [T("在线质押占比", "Online share"), (online * 100).toFixed(0) + "% ≥ 66.7%", "pos"],
      [T("每天区块数", "Blocks per day"), fmt(7200 * online)],
      [T("离线验证者", "Offline validators"), T("只损失普通的漏投惩罚", "lose only small missed-vote penalties")],
    ]);
    $(".ec-strip").innerHTML = r.status.map((c, i) => `<span class="strip-cell ${c}" title="${T("纪元", "epoch")} ${i}"></span>`).join("");
    const t = r.leakEpochs;
    $(".ec-math").innerHTML = mathLine(r.stalled
      ? String.raw`\begin{gathered} b(t) \approx 32\, e^{-t^2/2^{25}}, \quad t = ${t} \\ \Rightarrow\; b \approx ${(32 * Math.exp(-(t * t) / 2 ** 25)).toFixed(2)}\ \text{ETH} \quad (\text{${T("模拟：", "simulated: ")}}${kept.toFixed(2)}) \end{gathered}`
      : String.raw`\frac{\text{${T("在线", "online")}}}{\text{${T("全部", "total")}}} = ${(online * 100).toFixed(0)}\% \;\ge\; \tfrac{2}{3} \;\Rightarrow\; \text{${T("每个纪元都证成", "every epoch justified")}}`);
    const last = r.share.length ? r.share[r.share.length - 1][0] : 1;
    const xmax = Math.max(last, 0.3);
    $(".ec-chart1").innerHTML = lineChart({
      series: [{ points: r.share, cls: 0, label: T("在线验证者占有效余额的比例", "online share of effective balance"), area: true }],
      xmin: 0, xmax, ymin: Math.min(online * 100, 60) - 5, ymax: 101, H: 210,
      xlabel: T("天", "days"), ylabel: "%", hlines: [{ y: 200 / 3, label: T("2/3：最终性门槛", "2/3: finality threshold") }],
    });
    $(".ec-chart2").innerHTML = lineChart({
      series: [{ points: r.balance, cls: 2, label: T("一个离线 32-ETH 验证者的余额", "balance of one offline 32-ETH validator") }],
      xmin: 0, xmax, ymin: 14, ymax: 33, H: 210,
      xlabel: T("天", "days"), ylabel: "ETH", hlines: [{ y: 16, label: T("16 ETH：驱逐", "16 ETH: ejection") }],
    });
  };
  const rerun = bindSliders(root, { "ec-on": (v) => v + "%" }, (v) => draw(v["ec-on"] / 100));
  onSeg(root, "ec-pre", (v) => { $("#ec-on").value = v; rerun(); });
}
