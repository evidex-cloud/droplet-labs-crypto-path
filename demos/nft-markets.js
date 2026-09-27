// nft-markets — Sam lists Harbor boat #1 with a real EIP-712 signature (a simplified, Seaport-style order: an offer item
// and consideration items that each name a recipient), Player #417 fills it, the ETH splits between Sam, the market fee and
// the DAO's royalty line. Attacks: Mallory edits the price (the signature no longer recovers to Sam), replays a filled
// order, fills after Sam bumped the counter. Signatures and digests are real (Sam's teaching key); the market contract,
// the ETH ledger and the order book are simulated (no network). Ownership moves through _evm.NFTSim.
import * as E from "./_eth.js";
import { NFTSim } from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, jsonView, hexFields, logLine, esc } from "./_viz.js";

const SAMC = E.cast("sam"), SAM = SAMC.address, REMI = E.cast("remi").address, MAL = E.cast("mallory").address;
const P417 = E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:417").slice(12)));
const DAO = "0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F";
const BOATS = E.createAddress(REMI, 2);                  // HarborBoats on Base: Remi's nonce 2 (illustrative)
const MARKET = E.cast("harbor-market").address;         // HarborMarket (teaching address)
const ZERO = "0x0000000000000000000000000000000000000000";
const T0 = 1790000000n, NOW = T0 + 3600n, WEI = 10n ** 18n;
const TYPES = {
  Order: [{ name: "offerer", type: "address" }, { name: "offer", type: "OfferItem[]" }, { name: "consideration", type: "ConsiderationItem[]" }, { name: "startTime", type: "uint256" }, { name: "endTime", type: "uint256" }, { name: "salt", type: "uint256" }, { name: "counter", type: "uint256" }],
  OfferItem: [{ name: "itemType", type: "uint8" }, { name: "token", type: "address" }, { name: "identifier", type: "uint256" }, { name: "amount", type: "uint256" }],
  ConsiderationItem: [{ name: "itemType", type: "uint8" }, { name: "token", type: "address" }, { name: "identifier", type: "uint256" }, { name: "amount", type: "uint256" }, { name: "recipient", type: "address" }],
};
const DOMAIN = { name: "HarborMarket", version: "1", chainId: 8453, verifyingContract: MARKET };
const td = (message) => ({ domain: DOMAIN, types: TYPES, primaryType: "Order", message });
const ASKS = [0.0042, 0.0045, 0.0048, 0.0055, 0.006, 0.0075, 0.009, 0.012]; // other holders' listings (simulated)
const BIDS = [0.0038, 0.0036, 0.0035, 0.003, 0.0025];                       // collection offers (simulated)

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAMES = { [SAM]: T("萨姆", "Sam"), [REMI]: T("Harbor 工作室（雷米）", "Harbor studio (Remi)"), [MAL]: T("马洛里", "Mallory"), [P417]: T("玩家 #417", "Player #417"), [DAO]: T("DAO 金库", "DAO treasury"), [MARKET]: "HarborMarket" };
  const nm = (a) => NAMES[a] || E.short(a, 4);
  let royalty = "include", vals = {}, S;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一次挂单、一次成交：签名在链下，结算在链上", "One listing, one sale: signed off chain, settled on chain")}</div>
    <div class="demo-grid">${slider("nm-p", T("萨姆的挂单价（ETH）", "Sam's asking price (ETH)"), 0.001, 0.02, 0.0005, 0.005)}</div>
    <div class="demo-row"><span class="demo-label">${T("5% 版税这一行", "The 5% royalty line")}</span>${seg("nm-roy", [["include", T("写进对价", "included in the consideration")], ["omit", T("萨姆不写", "left out by Sam")]], royalty)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on nm-approve">${T("① 萨姆：setApprovalForAll(市场)", "① Sam: setApprovalForAll(market)")}</button>
      <button type="button" class="demo-btn nm-sign">${T("② 萨姆签挂单（EIP-712，不花 Gas）", "② Sam signs the listing (EIP-712, no gas)")}</button>
      <button type="button" class="demo-btn nm-fill">${T("③ 玩家 #417 成交", "③ Player #417 fills it")}</button>
      <button type="button" class="demo-btn nm-tamper">${T("马洛里把价格改成 0.0001 ETH 再成交", "Mallory edits the price to 0.0001 ETH and fills")}</button>
      <button type="button" class="demo-btn nm-replay">${T("马洛里重放同一张订单", "Mallory replays the same order")}</button>
      <button type="button" class="demo-btn nm-cancel">${T("萨姆撤销全部挂单：counter + 1", "Sam cancels all listings: counter + 1")}</button>
      <button type="button" class="demo-btn nm-reset">${T("重来", "Reset")}</button>
    </div>
    <div class="nm-math"></div>
    <div class="nm-order"></div>
    <div class="demo-log nm-log"></div>
    <div class="nm-ledger"></div>
    <div class="nm-book"></div>
    <p class="demo-meta">${T("签名和摘要是用萨姆的教学密钥真实计算的（教学密钥，公开可见，切勿存入资金）；订单类型是仿照 Seaport 的简化版，不是 Seaport 的原始类型；市场合约、ETH 账本和订单簿是模拟的，无网络。", "Signatures and digests are computed for real with Sam's teaching key (public, never fund it); the order type is a simplified Seaport-style one, not Seaport's exact type; the market contract, the ETH ledger and the order book are simulated, no network.")}</p>
    <p class="demo-tip">${T("试试：①②③ 走一遍，看 ETH 怎样按签名里的对价分成三份；再把版税改成“不写”重新签——市场照样成交，DAO 一分钱也拿不到。马洛里改价后签名恢复出另一个地址，重放撞上“已成交”，counter + 1 让旧签名全部作废。", "Try it: run ① ② ③ and watch the ETH split three ways exactly as the signed consideration says; then switch the royalty to “left out” and sign again — the market fills it just the same and the DAO gets nothing. Mallory's edited price recovers to a different address, the replay hits “already filled”, and counter + 1 kills every old signature.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".nm-log");
  const eth = (w) => (Number(w) < 0 ? "−" : "") + (Math.abs(Number(w)) / 1e18).toFixed(6).replace(/\.?0+$/, "") + " ETH";

  const makeOrder = (priceWei, counter) => {
    const roy = royalty === "include" ? (priceWei * 500n) / 10000n : 0n, fee = (priceWei * 100n) / 10000n;
    const c = [{ itemType: 0, token: ZERO, identifier: 0n, amount: priceWei - roy - fee, recipient: SAM }, { itemType: 0, token: ZERO, identifier: 0n, amount: fee, recipient: REMI }];
    if (roy > 0n) c.push({ itemType: 0, token: ZERO, identifier: 0n, amount: roy, recipient: DAO });
    return { offerer: SAM, offer: [{ itemType: 2, token: BOATS, identifier: 1n, amount: 1n }], consideration: c, startTime: T0, endTime: T0 + 30n * 86400n, salt: BigInt(E.keccakHex(E.utf8("harbor-order:sam:1"))) >> 192n, counter };
  };
  const priceWei = () => BigInt(Math.round(vals["nm-p"] * 1e6)) * 10n ** 12n;
  const total = (o) => o.consideration.reduce((a, c) => a + c.amount, 0n);

  const fill = (order, sig, buyer, label) => {
    const digest = E.typedDataHash(td(order)), key = E.hex0x(digest);
    let signer = "?"; try { signer = E.recoverAddress(digest, sig); } catch { /* malformed */ }
    const why = signer !== order.offerer ? T(`签名无效：恢复出 ${E.short(signer, 4)}，不是 ${nm(order.offerer)}`, `invalid signature: recovers to ${E.short(signer, 4)}, not ${nm(order.offerer)}`)
      : S.filled.has(key) ? T("订单已成交（状态表里记着这个摘要）", "order already filled (its digest is in the status table)")
      : order.counter !== S.counter ? T(`counter 不符：订单是 ${order.counter}，萨姆现在是 ${S.counter}（已撤销）`, `counter mismatch: order has ${order.counter}, Sam is now at ${S.counter} (canceled)`)
      : NOW < order.startTime || NOW > order.endTime ? T("不在有效期内", "outside its time window") : null;
    if (why) { logLine(log, `${esc(label)} ✗ ${esc(why)}`, "bad"); return false; }
    try { S.sim.transferFrom(MARKET, order.offerer, buyer, order.offer[0].identifier); }
    catch (e) { logLine(log, `${esc(label)} ✗ ${esc(e.message.replace(/0x[0-9a-fA-F]{40}/g, (a) => nm(E.toChecksumAddress(a))))} ${T("（萨姆还没授权市场）", "(Sam has not approved the market)")}`, "bad"); return false; }
    S.filled.add(key);
    S.ledger[buyer] = (S.ledger[buyer] || 0n) - total(order);
    for (const c of order.consideration) S.ledger[c.recipient] = (S.ledger[c.recipient] || 0n) + c.amount;
    logLine(log, `${esc(label)} ✓ ${T("签名恢复出萨姆；1 号船", "signature recovers to Sam; boat #1")} → ${esc(nm(buyer))}; ${order.consideration.map((c) => `${eth(c.amount)} → ${esc(nm(c.recipient))}`).join(" · ")}`, "ok");
    return true;
  };

  const drawOrder = () => {
    const box = $(".nm-order");
    if (!S.order) { box.innerHTML = `<div class="demo-meta">${T("还没有签名的挂单。", "No signed listing yet.")}</div>`; return; }
    const o = S.order, sig = S.sig;
    box.innerHTML = jsonView({ domain: DOMAIN, primaryType: "Order", message: o }, { highlight: ["amount", "recipient", "counter"] }) +
      `<div class="kv"><span class="k">${T("摘要", "digest")} keccak256(0x19 ‖ 0x01 ‖ domainSeparator ‖ hashStruct(order))</span><span class="v hl"><code>${E.short(E.hex0x(E.typedDataHash(td(o))), 10)}</code></span></div>` +
      hexFields([{ hex: sig.r.toString(16).padStart(64, "0"), label: "r", cls: 1 }, { hex: sig.s.toString(16).padStart(64, "0"), label: "s", cls: 3 }, { hex: sig.v.toString(16), label: "v", cls: 2 }], { wrap: 70 });
  };
  const draw = () => {
    const p = vals["nm-p"], r = royalty === "include" ? 0.05 : 0, f = 0.01;
    $(".nm-math").innerHTML = mathLine(String.raw`\begin{aligned}\text{${T("卖家到手", "seller receives")}} &= p\,(1 - f_m - r\chi) \\ &= ${p} \times (1 - 0.01 - ${r}) = ${(p * (1 - f - r)).toFixed(6).replace(/\.?0+$/, "")}\ \text{ETH}\end{aligned}`);
    const who = [SAM, P417, REMI, DAO];
    $(".nm-ledger").innerHTML = stats([[T("1 号船归属", "Boat #1 owner"), esc(nm(S.sim.ownerOf(1n)))], [T("市场是否已获授权", "Market approved"), S.sim.isApprovedForAll(SAM, MARKET) ? "✓" : "✗"], ...who.map((a) => [esc(nm(a)), (S.ledger[a] > 0n ? "+" : "") + eth(S.ledger[a] || 0n), S.ledger[a] > 0n ? "pos" : S.ledger[a] < 0n ? "neg" : ""])]);
    const asks = [...ASKS.map((x) => ({ p: x, who: T("其他持有人", "other holder") })), ...(S.order && !S.filled.has(E.hex0x(E.typedDataHash(td(S.order)))) && S.order.counter === S.counter ? [{ p: Number(total(S.order)) / 1e18, who: T("萨姆 · 1 号船", "Sam · boat #1"), me: true }] : [])].sort((a, b) => a.p - b.p);
    const floor = asks[0].p, bid = BIDS[0], spread = (floor - bid) / floor, inst = BIDS.slice(0, 3).reduce((a, b) => a + b, 0);
    $(".nm-book").innerHTML = `<div class="cmp"><div class="cmp-cell"><b>${T("卖单（挂单）", "Asks (listings)")}</b>${asks.slice(0, 6).map((a) => `<div${a.me ? ' class="tag hl"' : ""}>${a.p.toFixed(4)} ETH · ${esc(a.who)}</div>`).join("")}</div>
      <div class="cmp-cell"><b>${T("买单（系列出价）", "Bids (collection offers)")}</b>${BIDS.map((b) => `<div>${b.toFixed(4)} ETH</div>`).join("")}</div></div>` +
      stats([[T("地板价", "Floor"), floor.toFixed(4) + " ETH"], [T("最高出价", "Best bid"), bid.toFixed(4) + " ETH"], [T("价差", "Spread"), E.fmtPct(spread, 1), "acc"], [T("立刻卖 3 艘能拿到", "Sell 3 right now"), inst.toFixed(4) + " ETH"]]) +
      `<p class="demo-meta">${T("订单簿是模拟的：其他挂单和出价是示意数字。", "The order book is simulated: the other listings and offers are illustrative numbers.")}</p>`;
    drawOrder();
  };
  const reset = () => {
    const sim = new NFTSim({ name: "Harbor Boats", symbol: "BOAT" });
    sim.mint(SAM, 1n);
    S = { sim, counter: 0n, order: null, sig: null, filled: new Set(), ledger: {} };
    log.innerHTML = ""; draw();
  };
  $(".nm-approve").addEventListener("click", () => { try { S.sim.setApprovalForAll(SAM, MARKET, true); logLine(log, T("萨姆发送 setApprovalForAll(HarborMarket, true)：这是唯一一笔要付 Gas 的准备交易，之后挂单都只是签名。", "Sam sends setApprovalForAll(HarborMarket, true): the one set-up transaction that costs gas; every listing after it is only a signature."), "ok"); } catch (e) { logLine(log, esc(e.message), "bad"); } draw(); });
  $(".nm-sign").addEventListener("click", () => {
    S.order = makeOrder(priceWei(), S.counter); S.sig = E.signTypedData(td(S.order), SAMC.key);
    logLine(log, T(`萨姆签名：${eth(total(S.order))}，对价 ${S.order.consideration.length} 行${royalty === "include" ? "（含 DAO 版税）" : "（没有版税行）"}。签名 ${E.short(S.sig.sig, 6)}`, `Sam signs: ${eth(total(S.order))}, ${S.order.consideration.length} consideration lines${royalty === "include" ? " (DAO royalty included)" : " (no royalty line)"}. Signature ${E.short(S.sig.sig, 6)}`), "ok");
    draw();
  });
  $(".nm-fill").addEventListener("click", () => { if (!S.order) { logLine(log, T("先让萨姆签一张挂单。", "Have Sam sign a listing first."), "warn"); return; } fill(S.order, S.sig.sig, P417, T("玩家 #417 成交", "Player #417 fills")); draw(); });
  $(".nm-tamper").addEventListener("click", () => {
    if (!S.order) { logLine(log, T("先让萨姆签一张挂单。", "Have Sam sign a listing first."), "warn"); return; }
    const cheap = makeOrder(100000000000000n, S.order.counter); // 0.0001 ETH, same everything else
    fill(cheap, S.sig.sig, MAL, T("马洛里：改价 + 萨姆的旧签名", "Mallory: edited price + Sam's old signature")); draw();
  });
  $(".nm-replay").addEventListener("click", () => { if (!S.order) { logLine(log, T("还没有订单可重放。", "No order to replay yet."), "warn"); return; } fill(S.order, S.sig.sig, MAL, T("马洛里重放", "Mallory replays")); draw(); });
  $(".nm-cancel").addEventListener("click", () => { S.counter += 1n; logLine(log, T(`萨姆调用 incrementCounter()：counter = ${S.counter}。所有用旧 counter 签的挂单一次性作废（这一步要付 Gas）。`, `Sam calls incrementCounter(): counter = ${S.counter}. Every listing signed with the old counter dies at once (this step costs gas).`), "warn"); draw(); });
  $(".nm-reset").addEventListener("click", reset);
  bindSliders(root, { "nm-p": (v) => (+v).toFixed(4) + " ETH" }, (v) => { vals = v; if (S) draw(); });
  onSeg(root, "nm-roy", (v) => { royalty = v; draw(); });
  reset();
}
