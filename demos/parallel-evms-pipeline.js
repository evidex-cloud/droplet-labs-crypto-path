// parallel-evms-pipeline — the latency budget of one block: "execute, then vote" vs "agree on the order now,
// execute alongside" (deferred / pipelined execution, as in Monad). Illustrative inputs; the formulas are the model.
import { slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一个区块的时间预算：先执行再投票，还是流水线？", "One block's time budget: execute-then-vote, or a pipeline?")}</div>
    <div class="demo-grid">
      ${slider("pvl-g", T("每块 Gas（百万）", "Gas per block (millions)"), 10, 400, 10, 150)}
      ${slider("pvl-x", T("执行速度（百万 Gas/秒）", "Execution speed (million gas/s)"), 50, 3000, 50, 1000)}
      ${slider("pvl-c", T("共识与网络：排好顺序要多久（毫秒）", "Consensus and network: time to agree on the order (ms)"), 50, 2000, 25, 300)}
    </div>
    <div class="pvl-stats"></div>
    <div class="pvl-math"></div>
    <div class="pvl-bars"></div>
    <p class="demo-meta">${T("示意性模型：经典设计里，出块者先执行算出状态根，其他验证者再各自重跑一遍才投票；流水线设计里，节点只对交易顺序投票，执行和下一轮共识同时进行。", "Illustrative model: in the classic design the leader executes to get the state root and every validator re-executes before voting; in the pipelined design nodes vote on the order only, and execution runs alongside the next round of consensus.")}</p>
    <p class="demo-tip">${T("试试：把执行速度拖慢。经典设计的出块时间会被执行拖长两次；流水线设计只要执行不慢于共识，出块时间就只由共识决定。", "Try it: slow execution down. The classic block time pays for execution twice; the pipelined block time is set by consensus alone as long as execution keeps up.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, { "pvl-g": (v) => v + "M", "pvl-x": (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " M/s", "pvl-c": (v) => v + " ms" }, (v) => {
    const G = v["pvl-g"], X = v["pvl-x"], C = v["pvl-c"];
    const te = (G / X) * 1000; // ms
    const classic = 2 * te + C, pipe = Math.max(C, te);
    const thrC = G / (classic / 1000), thrP = G / (pipe / 1000);
    $(".pvl-stats").innerHTML = stats([
      [T("执行一个区块", "Execute one block"), fmt(te) + " ms", ""],
      [T("经典：出块间隔", "Classic block time"), fmt(classic) + " ms", "neg"],
      [T("流水线：出块间隔", "Pipelined block time"), fmt(pipe) + " ms", "pos"],
      [T("吞吐量 经典 → 流水线", "Throughput classic → pipelined"), `${fmt(thrC)} → ${fmt(thrP)} M gas/s`, "acc"],
    ]);
    $(".pvl-math").innerHTML = mathLine(String.raw`\begin{aligned} t_{\text{classic}} &= 2\,t_{\text{exec}} + t_{\text{cons}} \\ &= 2 \times ${fmt(te)} + ${C} = ${fmt(classic)}\ \text{ms} \\ t_{\text{pipe}} &= \max(t_{\text{cons}},\, t_{\text{exec}}) \\ &= \max(${C},\, ${fmt(te)}) = ${fmt(pipe)}\ \text{ms} \end{aligned}`);
    const W = 600, scale = (W - 140) / Math.max(classic, pipe, 1);
    const bar = (y, parts, label) => {
      let x = 130, g = `<text x="8" y="${y + 15}" class="fx-t">${label}</text>`;
      for (const [w, cls, txt] of parts) { const ww = Math.max(w * scale, 1); g += `<rect x="${x}" y="${y}" width="${ww}" height="22" rx="4" class="${cls}"/>${ww > 60 ? `<text x="${x + ww / 2}" y="${y + 15}" text-anchor="middle" class="fx-t-sm">${txt}</text>` : ""}`; x += ww; }
      return g;
    };
    const svg = `<svg viewBox="0 0 ${W} 96" role="img">${bar(10, [[te, "fx-hl", T("出块者执行", "leader executes")], [C, "fx-box2", T("共识", "consensus")], [te, "fx-hl", T("验证者重跑", "validators re-run")]], T("经典", "classic"))}${bar(56, [[pipe, "fx-ok", T("共识 ∥ 执行", "consensus ∥ execution")]], T("流水线", "pipelined"))}</svg>`;
    $(".pvl-bars").innerHTML = `<div class="chart">${svg}</div>`;
  });
}
