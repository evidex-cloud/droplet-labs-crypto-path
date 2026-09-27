// institutions — treasury-company mNAV simulator. Illustrative "ETHCo": 1,000,000 ETH, 100,000,000 shares.
// Set the ETH price and the market's multiple (mNAV = market cap / (holdings × price)), then act round by round:
// issue shares to buy ETH, sell ETH to buy back shares, or hold. ETH per share rises only when the action is accretive:
// issuing above 1×, buying back below 1×. Illustrative numbers, simulated; not investment advice.
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const H0 = 1_000_000, N0 = 100_000_000;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let H = H0, N = N0, vals = {}, hist = [];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("财库公司 mNAV 模拟器：ETHCo（示意）", "Treasury-company mNAV simulator: ETHCo (illustrative)")}</div>
    <div class="demo-grid">
      ${slider("ins-p", T("ETH 价格", "ETH price"), 1000, 5000, 50, 2700)}
      ${slider("ins-m", T("市场给的倍数 mNAV", "Market multiple mNAV"), 0.4, 3, 0.05, 1.5)}
      ${slider("ins-a", T("每次操作的规模（占股本 %）", "Action size (% of shares)"), 1, 30, 1, 10)}
    </div>
    <div class="demo-btns">
      <button type="button" class="demo-btn ins-issue">${T("增发股票，买入 ETH", "Issue shares, buy ETH")}</button>
      <button type="button" class="demo-btn ins-buyback">${T("卖出 ETH，回购股票", "Sell ETH, buy back shares")}</button>
      <button type="button" class="demo-btn ins-hold">${T("按兵不动", "Hold")}</button>
      <button type="button" class="demo-btn ins-reset">${T("重来", "Reset")}</button>
    </div>
    <div class="ins-stats"></div>
    <div class="ins-math"></div>
    <div class="ins-chart"></div>
    <div class="demo-log ins-log"></div>
    <p class="demo-tip">${T("试试：在 1.5× 时增发两次，看每股 ETH 上升；再把 mNAV 拉到 0.8 继续增发——每股 ETH 开始下降；改成“卖出 ETH，回购股票”，它又回升。最后把 ETH 价格砍掉 30%：每股的美元价值跌了，每股 ETH 却不变。示意数字，不构成投资建议。", "Try it: issue twice at 1.5× and watch ETH per share rise; drop mNAV to 0.8 and issue again — ETH per share falls; switch to “sell ETH, buy back shares” and it recovers. Finally cut the ETH price by 30%: the dollar value per share falls, the ETH per share does not. Illustrative numbers, not investment advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".ins-log");
  const line = (html, cls) => { const d = log.ownerDocument.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; log.appendChild(d); while (log.children.length > 12) log.removeChild(log.firstChild); };

  const draw = () => {
    const P = vals["ins-p"], m = vals["ins-m"];
    const nav = H * P, navPs = nav / N, ps = m * navPs, mc = ps * N, h = H / N;
    $(".ins-stats").innerHTML = stats([
      [T("持有 ETH", "ETH held"), fmt(H, 4), "acc"],
      [T("股本", "Shares"), fmt(N, 4)],
      [T("每股净值", "NAV per share"), "$" + navPs.toFixed(2)],
      [T("股价", "Share price"), "$" + ps.toFixed(2)],
      [T("市值", "Market cap"), "$" + fmt(mc, 3)],
      [T("每股 ETH", "ETH per share"), h.toFixed(6), h >= H0 / N0 ? "pos" : "neg"],
    ]);
    $(".ins-math").innerHTML = mathLine(String.raw`\text{mNAV} = \frac{\text{MC}}{H \times P} = \frac{\$${fmt(mc, 3).replace(/([kMB])$/, "\\text{$1}")}}{${fmt(H, 4).replace(/([kMB])$/, "\\text{$1}")} \times \$${(+P).toLocaleString("en-US").replace(/,/g, "{,}")}} = ${m.toFixed(2)}`) +
      `<p class="demo-meta">${m > 1 ? T("mNAV 高于 1：增发买币会提高每股 ETH（增厚）。", "mNAV above 1: issuing shares to buy ETH raises ETH per share (accretive).") : m < 1 ? T("mNAV 低于 1：卖币回购才会提高每股 ETH（增厚）。", "mNAV below 1: selling ETH to buy back shares raises ETH per share (accretive).") : T("mNAV 等于 1：增发和回购都不改变每股 ETH。", "mNAV equals 1: issuing and buying back both leave ETH per share unchanged.")}</p>`;
    const pts = [[0, H0 / N0], ...hist.map((r, i) => [i + 1, r.h])];
    const ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max((hi - lo) * 0.15, 0.0005);
    $(".ins-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: 0, dots: true, label: T("每股 ETH", "ETH per share") }],
      xmin: 0, xmax: Math.max(6, pts.length), xstep: 1, ymin: Math.max(0, lo - pad), ymax: hi + pad,
      hlines: [{ y: H0 / N0, label: T("起点 0.0100", "start 0.0100") }],
      xlabel: T("轮次", "round"), ylabel: T("每股 ETH", "ETH per share"), yfmt: (y) => y.toFixed(4),
      points: hist.map((r, i) => ({ x: i + 1, y: r.h, cls: r.good ? 3 : r.good === false ? 2 : 5 })),
    });
  };
  const act = (kind) => {
    const P = vals["ins-p"], m = vals["ins-m"], a = vals["ins-a"] / 100;
    const ps = m * H * P / N, h0 = H / N;
    let msg, good = null;
    if (kind === "issue") {
      const dN = a * N, cash = dN * ps, coins = cash / P;
      H += coins; N += dN;
      good = m > 1 ? true : m < 1 ? false : null;
      msg = T(`增发 ${fmt(dN, 3)} 股，每股 $${ps.toFixed(2)} → 募得 $${fmt(cash, 3)} → 买入 ${fmt(coins, 4)} ETH`, `issue ${fmt(dN, 3)} shares at $${ps.toFixed(2)} → raise $${fmt(cash, 3)} → buy ${fmt(coins, 4)} ETH`);
    } else if (kind === "buyback") {
      let dN = a * N, cost = dN * ps, coins = cost / P;
      if (coins > H * 0.9) { coins = H * 0.9; cost = coins * P; dN = cost / ps; }
      H -= coins; N -= dN;
      good = m < 1 ? true : m > 1 ? false : null;
      msg = T(`卖出 ${fmt(coins, 4)} ETH → $${fmt(cost, 3)} → 按 $${ps.toFixed(2)} 回购 ${fmt(dN, 3)} 股`, `sell ${fmt(coins, 4)} ETH → $${fmt(cost, 3)} → buy back ${fmt(dN, 3)} shares at $${ps.toFixed(2)}`);
    } else msg = T("按兵不动", "hold");
    const h = H / N, ch = h / h0 - 1;
    hist.push({ h, good });
    if (hist.length > 20) hist.shift();
    line(`${T("第", "Round ")}${hist.length}${T(" 轮", "")} · mNAV ${m.toFixed(2)} · ${msg} · ${T("每股 ETH", "ETH/share")} ${h.toFixed(6)} (${ch >= 0 ? "+" : ""}${(ch * 100).toFixed(2)}%)`, kind === "hold" ? "" : ch > 1e-12 ? "ok" : ch < -1e-12 ? "bad" : "warn");
    draw();
  };
  root.addEventListener("click", (ev) => {
    if (ev.target.closest(".ins-issue")) act("issue");
    else if (ev.target.closest(".ins-buyback")) act("buyback");
    else if (ev.target.closest(".ins-hold")) act("hold");
    else if (ev.target.closest(".ins-reset")) { H = H0; N = N0; hist = []; log.innerHTML = ""; draw(); }
  });
  bindSliders(root, { "ins-p": (v) => "$" + (+v).toLocaleString("en-US"), "ins-m": (v) => (+v).toFixed(2) + "×", "ins-a": (v) => v + "%" }, (v) => { vals = v; draw(); });
}
