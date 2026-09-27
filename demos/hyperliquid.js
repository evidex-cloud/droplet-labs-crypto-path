// hyperliquid — a toy on-chain order book (simulated, no network; ETH-PERP, illustrative prices).
// Orders rest by price-time priority. Inside each block Hyperliquid processes non-order actions first, then all
// cancels, then new orders (GTC/IOC) — so a market maker's cancel sent in the same block as a fast taker's order
// is applied first. Compare with plain arrival order. Funding: premium from impact prices vs the oracle,
// F = P + clamp(0.01% − P, ±0.05%) per 8 h, paid hourly at F/8 (engine: _defi.hlPremium / hlFundingRate).
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine } from "./_viz.js";

const TICK = 0.5;
export function initialBook() {
  let id = 0;
  const o = (owner, side, price, size) => ({ id: ++id, owner, side, price, size, t: id });
  return {
    oracle: 2700, nextT: 100, block: 0,
    asks: [o("MM", "ask", 2700.5, 3), o("MM", "ask", 2701, 5), o("MM", "ask", 2702, 8), o("HLP", "ask", 2740, 25)],
    bids: [o("MM", "bid", 2699.5, 3), o("MM", "bid", 2699, 5), o("MM", "bid", 2698, 8), o("HLP", "bid", 2660, 25)],
    pending: [],
  };
}
const sortBook = (b) => { b.asks.sort((x, y) => x.price - y.price || x.t - y.t); b.bids.sort((x, y) => y.price - x.price || x.t - y.t); };

// one taker order against the book; returns fills
function match(b, ord) {
  const fills = [], book = ord.side === "buy" ? b.asks : b.bids;
  const crosses = (p) => (ord.side === "buy" ? p <= ord.price + 1e-9 : p >= ord.price - 1e-9);
  let left = ord.size;
  while (left > 1e-9 && book.length && crosses(book[0].price)) {
    const m = book[0], q = Math.min(left, m.size);
    fills.push({ price: m.price, qty: q, maker: m.owner, taker: ord.owner, side: ord.side });
    m.size -= q; left -= q;
    if (m.size <= 1e-9) book.shift();
  }
  if (left > 1e-9 && ord.tif === "gtc") {
    const rest = { id: ord.id, owner: ord.owner, side: ord.side === "buy" ? "bid" : "ask", price: ord.price, size: left, t: ord.t };
    (ord.side === "buy" ? b.bids : b.asks).push(rest); sortBook(b);
  }
  return { fills, unfilled: ord.tif === "ioc" ? left : 0 };
}

// process the pending actions of one block. ordering: "hl" (actions → cancels → orders) | "arrival"
export function produceBlock(b, ordering = "hl") {
  const acts = [...b.pending].sort((x, y) => x.t - y.t);
  const rank = (a) => (a.kind === "oracle" ? 0 : a.kind === "cancel" ? 1 : 2);
  const seq = ordering === "hl" ? [...acts].sort((x, y) => rank(x) - rank(y) || x.t - y.t) : acts;
  const events = [];
  for (const a of seq) {
    if (a.kind === "oracle") { b.oracle = a.price; events.push({ a, text: "oracle" }); }
    else if (a.kind === "cancel") {
      const before = b.asks.length + b.bids.length;
      b.asks = b.asks.filter((o) => !(o.owner === a.owner && (a.side === "any" || o.side === a.side)));
      b.bids = b.bids.filter((o) => !(o.owner === a.owner && (a.side === "any" || o.side === a.side)));
      events.push({ a, removed: before - b.asks.length - b.bids.length });
    } else events.push({ a, ...match(b, a) });
  }
  b.pending = []; b.block++;
  return events;
}

// average execution price for selling (bids) or buying (asks) `notional` USD; null if the book is too thin
export function impactPrice(levels, notional) {
  let usd = 0, qty = 0;
  for (const l of levels) {
    const take = Math.min(l.size, (notional - usd) / l.price);
    usd += take * l.price; qty += take;
    if (usd >= notional - 1e-6) return usd / qty;
  }
  return null;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let b = initialBook(), ordering = "hl", side = "buy", tif = "gtc", vals = {}, pnl = { Mallory: 0, MM: 0 };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("链上订单簿：撮合、区块内排序与资金费", "An on-chain order book: matching, in-block ordering, and funding")}</div>
    <p class="demo-meta">${T("模拟，不连网络。玩具市场 ETH-PERP，价格为示意。MM = 做市商，HLP = 协议金库的深层报价。", "Simulated, no network. A toy ETH-PERP market with illustrative prices. MM = a market maker; HLP = the protocol vault's deep quotes.")}</p>
    <div class="demo-row"><span class="demo-label">${T("区块内的处理顺序", "Order of processing inside a block")}</span>
      ${seg("hl-ord", [["hl", T("Hyperliquid：先撤单，再新订单", "Hyperliquid: cancels before new orders")], ["arrival", T("按到达顺序", "plain arrival order")]], ordering)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn hl-news">${T("情景：新闻把预言机推到 2,720", "Scenario: news moves the oracle to 2,720")}</button>
      <button type="button" class="demo-btn on hl-block">${T("出块", "Produce block")}</button>
      <button type="button" class="demo-btn hl-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="demo-block">
      <div class="demo-row"><span class="demo-label">${T("萨姆的订单", "Sam's order")}</span>
        ${seg("hl-side", [["buy", T("买（做多）", "buy (long)")], ["sell", T("卖（做空）", "sell (short)")]], side)}
        ${seg("hl-tif", [["gtc", T("限价挂单 GTC", "limit GTC")], ["ioc", T("立即成交否则取消 IOC", "IOC (fill or cancel)")]], tif)}</div>
      <div class="demo-grid">
        ${slider("hl-px", T("限价（美元）", "Limit price (USD)"), 2650, 2750, TICK, 2703)}
        ${slider("hl-sz", T("数量（ETH）", "Size (ETH)"), 0.5, 20, 0.5, 2)}
      </div>
      <div class="demo-btns"><button type="button" class="demo-btn hl-queue">${T("把萨姆的订单放进下一个区块", "Queue Sam's order for the next block")}</button></div>
    </div>
    ${slider("hl-imp", T("冲击规模（算冲击买/卖价用，美元）", "Impact size for impact bid/ask (USD)"), 5000, 100000, 5000, 20000)}
    <div class="hl-pending"></div>
    <div class="hl-book"></div>
    <div class="hl-stats"></div>
    <div class="hl-math"></div>
    <div class="demo-log hl-log"></div>
    <p class="demo-tip">${T("试试：先点“情景”，按到达顺序出块——马洛里的市价买单吃掉做市商来不及撤的旧报价；重置后改成 Hyperliquid 顺序再来一次，撤单先生效，马洛里一单也吃不到。再挂一张高于预言机的大买单，看溢价和资金费怎样跳动。", "Try it: click the scenario and produce a block in arrival order — Mallory's market buy eats the market maker's stale quotes. Reset, switch to Hyperliquid's order and repeat: the cancels land first and Mallory fills nothing. Then rest a large bid above the oracle and watch the premium and funding jump.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".hl-log");
  const who = (o) => ({ MM: T("做市商", "market maker"), HLP: "HLP", Sam: T("萨姆", "Sam"), Mallory: T("马洛里", "Mallory") }[o] || o);
  const actText = (a) => a.kind === "oracle" ? T(`预言机更新 → ${a.price}`, `oracle update → ${a.price}`)
    : a.kind === "cancel" ? T(`${who(a.owner)} 撤掉全部${a.side === "ask" ? "卖单" : a.side === "bid" ? "买单" : "订单"}`, `${who(a.owner)} cancels all ${a.side === "ask" ? "asks" : a.side === "bid" ? "bids" : "orders"}`)
    : `${who(a.owner)} ${a.side === "buy" ? T("买", "buys") : T("卖", "sells")} ${a.size} @ ${a.tif === "ioc" ? "≤" : ""}${a.price.toFixed(1)} (${a.tif.toUpperCase()})`;

  const render = () => {
    $(".hl-pending").innerHTML = `<div class="demo-label">${T(`待打包（区块 #${b.block + 1}，按到达顺序列出）`, `Waiting for block #${b.block + 1} (listed in arrival order)`)}</div>` +
      (b.pending.length ? `<ol>${b.pending.map((a) => `<li>${actText(a)}</li>`).join("")}</ol>` : `<p class="demo-out-sm">${T("（空）", "(empty)")}</p>`);
    const asks = b.asks.slice(0, 6).reverse(), bids = b.bids.slice(0, 6);
    const row = (o, cls) => `<tr class="${o.owner === "Sam" ? "hl" : ""}"><td>${who(o.owner)}</td><td class="${cls}">${o.price.toFixed(1)}</td><td>${+o.size.toFixed(2)}</td></tr>`;
    $(".hl-book").innerHTML = `<table><thead><tr><th>${T("挂单方", "Maker")}</th><th>${T("价格", "Price")}</th><th>${T("数量 ETH", "Size ETH")}</th></tr></thead><tbody>
      ${asks.map((o) => row(o, "neg")).join("") || `<tr><td colspan="3">${T("没有卖单", "no asks")}</td></tr>`}
      <tr><td colspan="3"><b>${T("预言机", "oracle")} ${b.oracle.toFixed(1)}</b></td></tr>
      ${bids.map((o) => row(o, "pos")).join("") || `<tr><td colspan="3">${T("没有买单", "no bids")}</td></tr>`}</tbody></table>`;
    const imp = vals["hl-imp"] || 20000;
    const ib = impactPrice(b.bids, imp), ia = impactPrice(b.asks, imp);
    const bid = ib ?? (b.bids.length ? b.bids[b.bids.length - 1].price : b.oracle), ask = ia ?? (b.asks.length ? b.asks[b.asks.length - 1].price : b.oracle);
    const P = D.hlPremium({ impactBid: bid, impactAsk: ask, oracle: b.oracle });
    const F = D.hlFundingRate({ premium: P });
    const pay = 2700 * F.hourly; // Sam's 1-ETH long from the perps lesson (illustrative $2,700 notional)
    $(".hl-stats").innerHTML = stats([
      [T("冲击买价 / 卖价", "Impact bid / ask"), `${bid.toFixed(2)} / ${ask.toFixed(2)}`],
      [T("溢价 P", "Premium P"), (P * 100).toFixed(4) + "%"],
      [T("8 小时资金费 F", "8-hour funding F"), (F.rate8h * 100).toFixed(4) + "%", F.rate8h > 0.0001 + 1e-12 ? "neg" : "acc"],
      [T("每小时 / 年化（单利）", "Hourly / APR (simple)"), `${(F.hourly * 100).toFixed(5)}% / ${(F.apr * 100).toFixed(2)}%`],
      [pay >= 0 ? T("萨姆 1 ETH 多单每小时付", "Sam's 1-ETH long pays per hour") : T("萨姆 1 ETH 多单每小时收", "Sam's 1-ETH long receives per hour"), `$${Math.abs(pay).toFixed(3)}`, pay > 2700 * 0.0000125 + 1e-9 ? "neg" : pay < 0 ? "pos" : ""],
      [T("马洛里的即时盈亏（按预言机）", "Mallory's instant P&L (at oracle)"), `${pnl.Mallory >= 0 ? "" : "−"}$${Math.abs(pnl.Mallory).toFixed(2)}`, pnl.Mallory > 0 ? "neg" : ""],
    ]);
    const pct = (x) => (x * 100).toFixed(4) + String.raw`\%`;
    $(".hl-math").innerHTML = mathLine(String.raw`\begin{aligned} F &= P + \operatorname{clamp}(0.01\% - P,\ \pm 0.05\%) \\ &= ${pct(P)} + (${pct(F.rate8h - P)}) = ${pct(F.rate8h)} \\ \tfrac{F}{8} &= ${(F.hourly * 100).toFixed(5)}\%\ \text{${T("每小时", "per hour")}} \end{aligned}`);
  };

  const push = (a) => { a.t = ++b.nextT; b.pending.push(a); };
  $(".hl-queue").addEventListener("click", () => {
    push({ kind: "order", owner: "Sam", side, tif, price: vals["hl-px"], size: vals["hl-sz"], id: 1000 + b.nextT });
    render();
  });
  $(".hl-news").addEventListener("click", () => {
    // arrival order: Mallory's taker order first, then the market maker's cancels and fresh quotes around 2,720
    push({ kind: "oracle", price: 2720 });
    push({ kind: "order", owner: "Mallory", side: "buy", tif: "ioc", price: 2730, size: 12 });
    push({ kind: "cancel", owner: "MM", side: "ask" });
    push({ kind: "cancel", owner: "MM", side: "bid" });
    [[2720.5, 3], [2721, 5], [2722, 8]].forEach(([p, s]) => push({ kind: "order", owner: "MM", side: "sell", tif: "gtc", price: p, size: s }));
    [[2719.5, 3], [2719, 5], [2718, 8]].forEach(([p, s]) => push({ kind: "order", owner: "MM", side: "buy", tif: "gtc", price: p, size: s }));
    logLine(log, T("新闻：预言机即将跳到 2,720。马洛里的市价买单先到，做市商的撤单和新报价随后到达——同一个区块。", "News: the oracle is about to jump to 2,720. Mallory's market buy arrives first; the market maker's cancels and new quotes arrive just after — all in the same block."), "warn");
    render();
  });
  $(".hl-block").addEventListener("click", () => {
    if (!b.pending.length) { logLine(log, T("没有待处理的动作，出了一个空块。", "Nothing pending: an empty block."), ""); b.block++; render(); return; }
    const ev = produceBlock(b, ordering);
    logLine(log, `<b>${T(`区块 #${b.block}`, `Block #${b.block}`)}</b> · ${ordering === "hl" ? T("先撤单后新单", "cancels before new orders") : T("到达顺序", "arrival order")}`, "");
    for (const e of ev) {
      if (e.a.kind === "order") {
        const q = e.fills.reduce((s, f) => s + f.qty, 0);
        const avg = q ? e.fills.reduce((s, f) => s + f.qty * f.price, 0) / q : 0;
        if (q) {
          const sign = e.a.side === "buy" ? 1 : -1;
          const edge = sign * (b.oracle - avg) * q; // mark the fill to the (new) oracle
          if (e.a.owner === "Mallory") { pnl.Mallory += edge; pnl.MM -= edge; }
          logLine(log, `${actText(e.a)} → ${T("成交", "filled")} ${+q.toFixed(2)} ETH @ ${T("均价", "avg")} ${avg.toFixed(2)}${e.a.owner === "Mallory" ? ` · ${T("相对预言机", "vs oracle")} ${edge >= 0 ? "+" : "−"}$${Math.abs(edge).toFixed(2)}` : ""}`, e.a.owner === "Mallory" && edge > 0 ? "bad" : "ok");
        } else logLine(log, `${actText(e.a)} → ${e.a.tif === "ioc" ? T("无可成交价位，IOC 取消", "nothing to fill, IOC cancelled") : T("挂在簿上", "rests on the book")}`, "");
      } else if (e.a.kind === "cancel") logLine(log, `${actText(e.a)} (${e.removed})`, "");
      else logLine(log, actText(e.a), "");
    }
    render();
  });
  $(".hl-reset").addEventListener("click", () => { b = initialBook(); pnl = { Mallory: 0, MM: 0 }; log.innerHTML = ""; render(); });
  onSeg(root, "hl-ord", (v) => { ordering = v; });
  onSeg(root, "hl-side", (v) => { side = v; });
  onSeg(root, "hl-tif", (v) => { tif = v; });
  bindSliders(root, { "hl-px": (v) => (+v).toFixed(1), "hl-sz": (v) => (+v).toFixed(1), "hl-imp": (v) => "$" + (+v).toLocaleString("en-US") }, (v) => { vals = v; render(); });
}
