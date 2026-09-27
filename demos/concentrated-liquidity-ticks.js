// concentrated-liquidity-ticks — tick ⇄ price ⇄ sqrtPriceX96 converter with the exact TickMath port from _defi.js (BigInt,
// bit for bit). Choose a pair (token order and decimals matter), type a human price, then step tick by tick.
import * as D from "./_defi.js";
import { seg, onSeg, stats, mathLine } from "./_viz.js";

// human = the price people quote; raw = token1 per token0 in base units
const PAIRS = {
  hbr: { dec0: 18, dec1: 6, def: "0.02", t0: "HBR", t1: "USDC", toHuman: (p) => p, fromHuman: (h) => h, unit: "USDC / HBR" },
  weth: { dec0: 6, dec1: 18, def: "2700", t0: "USDC", t1: "WETH", toHuman: (p) => 1 / p, fromHuman: (h) => 1 / h, unit: "USD / ETH" },
  raw: { dec0: 18, dec1: 18, def: "1", t0: "token0", t1: "token1", toHuman: (p) => p, fromHuman: (h) => h, unit: "token1 / token0" },
};
const SPACING = 60; // the 0.30% tier

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let pair = "hbr", tick = null;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("tick ⇄ 价格 ⇄ sqrtPriceX96（精确到每一位）", "tick ⇄ price ⇄ sqrtPriceX96 (exact to the bit)")}</div>
    <div class="demo-row"><span class="demo-label">${T("交易对", "Pair")}</span>
      ${seg("clt-pair", [["hbr", T("HBR/USDC（HBR 是 token0）", "HBR/USDC (HBR is token0)")], ["weth", T("USDC/WETH（USDC 是 token0）", "USDC/WETH (USDC is token0)")], ["raw", T("原始（18/18 位小数）", "raw (18/18 decimals)")]], pair)}</div>
    <div class="demo-row"><label class="demo-label" for="clt-in">${T("输入人类可读的价格", "Type a human price")}</label>
      <input class="demo-inp clt-in" id="clt-in" type="text" inputmode="decimal" value="0.02" aria-label="price"></div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-d="-60">−60</button>
      <button type="button" class="demo-btn" data-d="-1">${T("−1 tick", "−1 tick")}</button>
      <button type="button" class="demo-btn" data-d="1">${T("+1 tick", "+1 tick")}</button>
      <button type="button" class="demo-btn" data-d="60">+60</button>
    </div>
    <div class="clt-stats"></div>
    <div class="clt-math"></div>
    <div class="demo-out clt-out"></div>
    <p class="demo-tip">${T("看什么：HBR 的 0.02 美元落在 tick −315,447，而 ETH 的 2,700 美元落在 tick 197,310——因为价格是按最小单位、以 token1 计 token0 的。USDC/WETH 里 tick 每加 1，ETH 的美元价反而下降 0.01%。", "What to notice: HBR at $0.02 is tick −315,447 while ETH at $2,700 is tick 197,310, because prices are token1 per token0 in base units. In USDC/WETH, one tick up makes ETH's dollar price fall by 0.01%.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const inp = $(".clt-in");

  const fromInput = () => {
    const P = PAIRS[pair], h = parseFloat(String(inp.value).replace(/,/g, ""));
    if (!(h > 0) || !isFinite(h)) return null;
    const humanT1perT0 = P.fromHuman(h); // token1 per token0 in human units
    try { return D.sqrtPriceX96ToTick(D.priceToSqrtPriceX96(humanT1perT0, P.dec0, P.dec1)); } catch { return null; }
  };
  const draw = () => {
    const P = PAIRS[pair];
    if (tick == null) {
      $(".clt-stats").innerHTML = `<p class="demo-warn">${T("价格超出范围或不是正数。", "Price is out of range or not a positive number.")}</p>`;
      $(".clt-math").innerHTML = ""; $(".clt-out").textContent = "";
      return;
    }
    tick = Math.max(D.MIN_TICK, Math.min(D.MAX_TICK - 1, tick));
    const s = D.tickToSqrtPriceX96(tick), s1 = D.tickToSqrtPriceX96(tick + 1);
    const human = P.toHuman(D.sqrtPriceX96ToPrice(s, P.dec0, P.dec1)), humanNext = P.toHuman(D.sqrtPriceX96ToPrice(s1, P.dec0, P.dec1));
    const raw = D.tickToPrice(tick), bits = s.toString(2).length;
    const lower = Math.floor(tick / SPACING) * SPACING;
    $(".clt-stats").innerHTML = stats([
      ["tick", tick.toLocaleString("en-US"), "acc"],
      [`${T("此 tick 的价格", "Price at this tick")} (${P.unit})`, human.toPrecision(7)],
      [`${T("下一个 tick", "Next tick up")} (${P.unit})`, humanNext.toPrecision(7)],
      [`${T("原始价格（最小单位）", "Raw price (base units)")}, ${P.t1}/${P.t0}`, raw.toPrecision(5)],
      [T("0.30% 档可用的边界", "Usable boundary, 0.30% tier"), `${lower.toLocaleString("en-US")}`],
      [T("sqrtPriceX96 位数", "sqrtPriceX96 bit length"), `${bits} / 160`],
    ]);
    $(".clt-math").innerHTML = mathLine(String.raw`P = 1.0001^{${tick}} = ${raw.toPrecision(6).replace(/e([+-]\d+)/, (_, e) => String.raw` \times 10^{${+e}}`)}`) + mathLine(String.raw`\texttt{sqrtPriceX96} = \sqrt{P}\cdot 2^{96}`);
    $(".clt-out").innerHTML = `sqrtPriceX96 (${T("十进制", "decimal")}) = ${s.toString()}<br>sqrtPriceX96 (hex) = 0x${s.toString(16)}<br>√P = sqrtPriceX96 / 2^96 = ${(Number(s) / 2 ** 96).toPrecision(12)}`;
  };
  const fromText = () => { tick = fromInput(); draw(); };
  inp.addEventListener("input", fromText);
  inp.addEventListener("change", fromText);
  onSeg(root, "clt-pair", (v) => { pair = v; inp.value = PAIRS[v].def; fromText(); });
  root.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => {
    if (tick == null) tick = fromInput() ?? 0;
    tick += +b.dataset.d;
    const P = PAIRS[pair];
    inp.value = String(+P.toHuman(D.sqrtPriceX96ToPrice(D.tickToSqrtPriceX96(Math.max(D.MIN_TICK, Math.min(D.MAX_TICK - 1, tick))), P.dec0, P.dec1)).toPrecision(8));
    draw();
  }));
  fromText();
}
