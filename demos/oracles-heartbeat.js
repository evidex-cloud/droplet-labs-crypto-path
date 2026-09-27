// oracles-heartbeat — a push feed's update rule on a simulated day of ETH prices (seeded random walk, one observation
// every 12 s). The feed writes on-chain when the price moves by the deviation threshold OR the heartbeat elapses
// (_defi.shouldUpdate). Fewer updates = cheaper but staler. Simulated, no network; prices illustrative.
import * as D from "./_defi.js";
import { rng, normal } from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

const STEP = 12, N = 7200; // 24 h of 12-second observations
const VOL = { calm: 0.35, normal: 0.6, storm: 1.2 }; // annualized volatility

function pricePath(kind) {
  const r = rng(kind === "calm" ? 11 : kind === "normal" ? 22 : 33), sd = VOL[kind] * Math.sqrt(STEP / (365 * 86400));
  const p = [2700];
  for (let i = 1; i < N; i++) {
    let step = sd * normal(r);
    if (kind === "storm" && i >= 5040 && i < 5190) step -= 0.08 / 150; // an 8% slide over 30 minutes at hour 14
    p.push(p[i - 1] * Math.exp(step));
  }
  return p;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let kind = "normal", hb = 3600, vals = {};
  const paths = {};
  const path = () => (paths[kind] ||= pricePath(kind));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("推送式预言机：偏离阈值与心跳", "A push feed: deviation threshold and heartbeat")}</div>
    <div class="demo-row"><span class="demo-label">${T("市场", "Market")}</span>
      ${seg("orh-k", [["calm", T("平静", "calm")], ["normal", T("正常", "normal")], ["storm", T("风暴（14 点急跌 8%）", "stormy (8% slide at hour 14)")]], kind)}</div>
    <div class="demo-grid">
      ${slider("orh-d", T("偏离阈值 θ", "Deviation threshold θ"), 0.1, 2, 0.05, 0.5)}
      <div class="demo-field"><span class="demo-label">${T("心跳 h", "Heartbeat h")}</span>
        ${seg("orh-h", [["900", T("15 分钟", "15 min")], ["3600", T("1 小时", "1 hour")], ["86400", T("24 小时", "24 hours")]], "3600")}</div>
    </div>
    <div class="orh-stats"></div>
    <div class="orh-math"></div>
    <div class="orh-chart"></div>
    <p class="demo-tip">${T("试试：ETH/USD 在以太坊上的真实设置是 0.5% 和 1 小时。把阈值调到 2%、心跳调到 24 小时：链上交易少了很多，但在风暴里链上价格会落后市场好几个百分点——借贷协议就是按这个落后的数字决定清算的。", "Try it: the real ETH/USD settings on Ethereum are 0.5% and 1 hour. Set 2% and 24 hours: far fewer on-chain transactions, but in the storm the on-chain price trails the market by several percent — and a lending protocol decides liquidations on that stale number.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const p = path(), bps = vals["orh-d"] * 100;
    let last = p[0], lastT = 0, byDev = 0, byHb = 0, maxErr = 0, sumErr = 0, maxAge = 0;
    const feedPts = [[0, last]];
    for (let i = 1; i < N; i++) {
      const now = i * STEP, u = D.shouldUpdate({ last, current: p[i], deviationBps: bps, lastTime: lastT, now, heartbeat: hb });
      maxAge = Math.max(maxAge, now - lastT);
      if (u.update) {
        feedPts.push([now / 3600, last], [now / 3600, p[i]]);
        last = p[i]; lastT = now;
        if (u.reason === "deviation") byDev++; else byHb++;
      }
      const err = Math.abs(p[i] - last) / p[i];
      maxErr = Math.max(maxErr, err); sumErr += err;
    }
    feedPts.push([24, last]);
    $(".orh-stats").innerHTML = stats([
      [T("链上更新次数", "On-chain updates"), `${byDev + byHb}`, "acc"],
      [T("因偏离触发", "Triggered by deviation"), `${byDev}`],
      [T("因心跳触发", "Triggered by heartbeat"), `${byHb}`],
      [T("最大误差", "Largest error"), `${(maxErr * 100).toFixed(2)}%`, maxErr > 0.01 ? "neg" : ""],
      [T("平均误差", "Average error"), `${((sumErr / (N - 1)) * 100).toFixed(3)}%`],
      [T("最长未更新", "Longest gap"), `${(maxAge / 60).toFixed(0)} ${T("分钟", "min")}`],
    ]);
    $(".orh-math").innerHTML = mathLine(String.raw`\text{update} \iff \frac{\lvert p - p_{\text{last}} \rvert}{p_{\text{last}}} \ge ${vals["orh-d"].toFixed(2)}\% \;\;\text{or}\;\; t - t_{\text{last}} \ge ${hb}\,\text{s}`);
    const pricePts = [];
    for (let i = 0; i < N; i += 5) pricePts.push([(i * STEP) / 3600, p[i]]);
    $(".orh-chart").innerHTML = lineChart({
      series: [
        { points: pricePts, cls: 5, label: T("市场价格（模拟）", "market price (simulated)") },
        { points: feedPts, cls: 0, label: T("链上喂价", "on-chain feed") },
      ],
      xmin: 0, xmax: 24, xstep: 4, H: 260,
      xfmt: (h) => `${h}h`, yfmt: (v) => "$" + Math.round(v).toLocaleString("en-US"),
      xlabel: T("时间（小时）", "time (hours)"),
    });
  };
  bindSliders(root, { "orh-d": (v) => `${(+v).toFixed(2)}%` }, (v) => { vals = v; draw(); });
  onSeg(root, "orh-k", (v) => { kind = v; draw(); });
  onSeg(root, "orh-h", (v) => { hb = +v; draw(); });
}
