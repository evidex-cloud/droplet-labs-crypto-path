// amm — Harbor's HBR/USDC launch pool as a playground: swap both ways, see price impact, the slippage floor
// (amountOutMin), the x·y = k curve, and LP shares when Sam adds liquidity. Every number comes from _defi.js
// (cpSwap, cpAddLiquidity); the pool is simulated in your browser, no network.
import * as D from "./_defi.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

const L0 = Math.sqrt(5e11); // √(x·y) at launch in whole-token units; real LP tokens = √(base units)/1e18 = L0 × 1e-6 (0.7071 LP)
const START = () => ({ x: 5_000_000, y: 100_000, feeBps: 30, totalSupply: L0, remi: L0, sam: 0 });
const num = (v, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const tn = (v, d = 2) => num(v, d).replace(/,/g, "{,}");

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let pool = START(), dir = "buy", tol = 1, vals = {}, n = 0;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HBR/USDC 发行池：亲手做一笔兑换", "The HBR/USDC launch pool: make a swap yourself")}</div>
    <div class="demo-row"><span class="demo-label">${T("方向", "Direction")}</span>
      ${seg("amm-dir", [["buy", T("用 USDC 买 HBR", "buy HBR with USDC")], ["sell", T("卖 HBR 换 USDC", "sell HBR for USDC")]], dir)}</div>
    <div class="demo-grid">
      ${slider("amm-a", T("数量（对数刻度）", "Amount (log scale)"), 1, 5, 0.01, 4)}
      <div class="demo-field"><span class="demo-label">${T("滑点容忍度", "Slippage tolerance")}</span>
        ${seg("amm-tol", [["0.1", "0.1%"], ["0.5", "0.5%"], ["1", "1%"], ["3", "3%"]], "1")}</div>
    </div>
    <div class="amm-stats"></div>
    <div class="amm-math"></div>
    <div class="amm-chart"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on amm-go">${T("执行这笔兑换", "Execute this swap")}</button>
      <button type="button" class="demo-btn amm-lp">${T("萨姆存入 2,500 HBR + 等值 USDC", "Sam deposits 2,500 HBR + matching USDC")}</button>
      <button type="button" class="demo-btn amm-reset">${T("重置到发行状态", "Reset to launch")}</button>
    </div>
    <div class="amm-lpbox"></div>
    <div class="demo-log amm-log"></div>
    <p class="demo-tip">${T("试试：从发行状态分别用 1,000 和 10,000 USDC 买入——49,357.90 和 453,305.45 HBR。再执行一笔大额买入，然后把买到的 HBR 全部卖回：拿回的 USDC 只比付出的少大约两笔手续费，曲线本身不“吃”钱。", "Try it: from the launch state, buy with 1,000 and then with 10,000 USDC — 49,357.90 and 453,305.45 HBR. Then execute a big buy and sell all the HBR back: you get back less USDC than you paid by roughly the two fees; the curve itself keeps nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".amm-log");

  const amountOf = () => 10 ** vals["amm-a"] * (dir === "buy" ? 1 : 50);
  const unitIn = () => (dir === "buy" ? "USDC" : "HBR");
  const unitOut = () => (dir === "buy" ? "HBR" : "USDC");
  const quote = () => D.cpSwap(pool, amountOf(), dir === "buy" ? "yToX" : "xToY");

  const draw = () => {
    const a = amountOf(), s = quote(), minOut = s.out * (1 - tol / 100);
    const spot0 = pool.y / pool.x, spot1 = s.spotAfter;
    $(".amm-stats").innerHTML = stats([
      [`${T("你付出", "You pay")} (${unitIn()})`, num(a, a >= 1e5 ? 0 : 2)],
      [`${T("你收到", "You receive")} (${unitOut()})`, num(s.out, s.out >= 1e5 ? 0 : 2), "acc"],
      [T("平均成交价", "Average price"), `$${s.execPrice.toFixed(6)}`],
      [T("价格冲击（不含手续费）", "Price impact (ex-fee)"), `${(s.priceImpact * 100).toFixed(3)}%`, s.priceImpact > 0.03 ? "neg" : ""],
      [`${T("手续费（留在池里）", "Fee (stays in the pool)")} (${unitIn()})`, num(s.feePaid)],
      [T("现价：之前 → 之后", "Spot: before → after"), `${spot0.toFixed(5)} → ${spot1.toFixed(5)}`],
      [T("现价变动", "Spot change"), `${s.spotChange >= 0 ? "+" : ""}${(s.spotChange * 100).toFixed(2)}%`],
      [`amountOutMin (${tol}%, ${unitOut()})`, num(minOut, minOut >= 1e5 ? 0 : 2)],
    ]);
    const eff = a * (1 - pool.feeBps / 10_000);
    const [rIn, rOut] = dir === "buy" ? [pool.y, pool.x] : [pool.x, pool.y];
    const sym = dir === "buy" ? String.raw`\Delta_{\text{HBR}}` : String.raw`\Delta_{\text{USDC}}`;
    $(".amm-math").innerHTML = mathLine(String.raw`\begin{aligned} ${sym} &= \frac{R_{\text{out}} \cdot \Delta_{\text{in}}(1-f)}{R_{\text{in}} + \Delta_{\text{in}}(1-f)} = \frac{${tn(rOut)} \times ${tn(eff)}}{${tn(rIn)} + ${tn(eff)}} = ${tn(s.out)} \\ k &: ${(s.kBefore / 1e11).toFixed(5)} \times 10^{11} \;\to\; ${(s.kAfter / 1e11).toFixed(5)} \times 10^{11} \end{aligned}`);
    const k = pool.x * pool.y, xmin = pool.x / 2.4 / 1e6, xmax = (pool.x * 2.4) / 1e6;
    $(".amm-chart").innerHTML = lineChart({
      series: [{ f: (h) => k / (h * 1e6) / 1e3, cls: 0, label: T("x · y = k（当前池子）", "x · y = k (current pool)") }],
      xmin, xmax, ymin: 0, ymax: (k / (xmin * 1e6) / 1e3) * 1.05,
      xlabel: T("池中 HBR（百万）", "HBR in the pool (millions)"), ylabel: T("池中 USDC（千）", "USDC in the pool (thousands)"),
      xfmt: (v) => fmt(v, 3), yfmt: (v) => fmt(v, 3),
      points: [
        { x: pool.x / 1e6, y: pool.y / 1e3, cls: 0, label: T("现在", "now") },
        { x: s.newPool.x / 1e6, y: s.newPool.y / 1e3, cls: 2, label: T("兑换后", "after") },
      ],
    });
    const T0 = pool.totalSupply, valuePerShare = (2 * pool.y) / T0; // x·P + y = 2y at spot
    $(".amm-lpbox").innerHTML = `<div class="kv">
      <span class="k">${T("池子储备", "Reserves")}</span><span class="v">${num(pool.x)} HBR · ${num(pool.y)} USDC</span>
      <span class="k">${T("LP 代币总量（18 位小数）", "LP token supply (18 decimals)")}</span><span class="v">${num(T0 * 1e-6, 6)} LP</span>
      <span class="k">${T("雷米的份额", "Remi's share")}</span><span class="v">${((pool.remi / T0) * 100).toFixed(4)}% · $${num(pool.remi * valuePerShare)}</span>
      <span class="k">${T("萨姆的份额", "Sam's share")}</span><span class="v hl">${((pool.sam / T0) * 100).toFixed(4)}% · $${num(pool.sam * valuePerShare)}</span>
    </div>`;
  };

  bindSliders(root, { "amm-a": (v) => `${num(10 ** v * (dir === "buy" ? 1 : 50), 0)} ${dir === "buy" ? "USDC" : "HBR"}` }, (v) => { vals = v; draw(); });
  const relabel = () => { const o = root.querySelector("#amm-a-v"); if (o) o.textContent = `${num(amountOf(), 0)} ${unitIn()}`; };
  onSeg(root, "amm-dir", (v) => { dir = v; relabel(); draw(); });
  onSeg(root, "amm-tol", (v) => { tol = +v; draw(); });
  $(".amm-go").addEventListener("click", () => {
    const a = amountOf(), s = quote();
    pool = { ...s.newPool };
    n++;
    logLine(log, `#${n} · ${dir === "buy" ? T("买入", "buy") : T("卖出", "sell")} ${num(a)} ${unitIn()} → ${num(s.out)} ${unitOut()} · ${T("均价", "avg")} $${s.execPrice.toFixed(6)} · ${T("新现价", "new spot")} $${s.spotAfter.toFixed(6)}`, s.priceImpact > 0.05 ? "warn" : "ok");
    draw();
  });
  $(".amm-lp").addEventListener("click", () => {
    const dx = 2_500, dy = (dx * pool.y) / pool.x;
    const r = D.cpAddLiquidity(pool, dx, dy);
    pool = { ...r.newPool, sam: pool.sam + r.shares };
    logLine(log, `${T("萨姆存入", "Sam deposits")} 2,500 HBR + ${num(dy)} USDC → ${(r.shares * 1e-6).toFixed(9)} LP (${((pool.sam / pool.totalSupply) * 100).toFixed(4)}%)`, "ok");
    draw();
  });
  $(".amm-reset").addEventListener("click", () => {
    pool = START(); n = 0; log.innerHTML = "";
    logLine(log, T("已重置：5,000,000 HBR + 100,000 USDC，现价 $0.02", "Reset: 5,000,000 HBR + 100,000 USDC, spot $0.02"));
    draw();
  });
}
