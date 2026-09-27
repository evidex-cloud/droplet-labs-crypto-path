// smart-contracts — Harbor's pass escrow: Sam's 25 USDC held by code. The state machine is escrowStep() from _eth.js
// (Created → Funded → Delivered → Released, with timeouts, a dispute and an arbiter); this demo adds who may call what,
// a clock and the three balances, exactly like the HarborPassEscrow contract in the lesson. Plain JS model, no network.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, logLine } from "./_viz.js";

const PRICE = 25000000n; // 25 USDC in base units (USDC has 6 decimals)
const WAIT = 7; // days: Remi must deliver within 7 days of funding; Sam must answer within 7 days of delivery

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const who = {
    sam: { name: T("萨姆", "Sam"), addr: E.cast("sam").address },
    remi: { name: T("雷米", "Remi"), addr: E.cast("remi").address },
    mallory: { name: T("马洛里", "Mallory"), addr: E.cast("mallory").address },
    arbiter: { name: T("仲裁人", "Arbiter"), addr: E.cast("harbor-dao").address },
  };
  // action → [function label, who may call it ("any" = anyone), needs the deadline to have passed]
  const ACTIONS = {
    fund: ["fund()", "sam"], deliver: ["deliver()", "remi"], approve: ["release()", "sam"], dispute: ["dispute()", "sam"],
    timeout: ["timeout()", "any", true], rulePay: ["rule(pay)", "arbiter"], ruleRefund: ["rule(refund)", "arbiter"],
  };
  const SUB = {
    Created: T("等待付款", "waiting"), Funded: T("USDC 已锁定", "USDC locked"), Delivered: T("通行证已交付", "pass delivered"),
    Released: T("付给雷米", "paid to Remi"), Refunded: T("退给萨姆", "back to Sam"), Disputed: T("仲裁人裁决", "arbiter decides"),
  };
  let caller = "sam", S;
  const reset = () => { S = { state: "Created", day: 0, deadline: null, bal: { sam: PRICE, escrow: 0n, remi: 0n }, last: null, visited: new Set(["Created"]) }; };
  reset();

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Harbor 通行证托管合约：萨姆的 25 USDC 由代码保管", "Harbor's pass escrow: Sam's 25 USDC held by code")}</div>
    <div class="demo-row"><span class="demo-label">${T("谁在调用（msg.sender）", "Who is calling (msg.sender)")}</span>
      ${seg("sc-who", Object.entries(who).map(([k, v]) => [k, v.name]), caller)}</div>
    <div class="demo-btns sc-acts">${Object.entries(ACTIONS).map(([k, a]) => `<button type="button" class="demo-btn" data-act="${k}"><code>${a[0]}</code></button>`).join("")}</div>
    <div class="demo-btns"><button type="button" class="demo-btn sc-clock">${T("时间快进 8 天", "Advance the clock 8 days")}</button><button type="button" class="demo-btn sc-reset">${T("重来", "Reset")}</button></div>
    <div class="sc-svg"></div>
    <div class="sc-stats"></div>
    <div class="sc-math"></div>
    <div class="demo-log sc-log"></div>
    <p class="demo-meta">${T("纯 JS 模型，状态转换用 _eth.js 的 escrowStep()；地址是教学密钥，公开可见，切勿存入资金。争议与仲裁人是课文合约之外的扩展。", "A plain JS model; transitions come from escrowStep() in _eth.js. Addresses are teaching keys — public, never fund them. The dispute path and the arbiter extend the lesson's contract.")}</p>
    <p class="demo-tip">${T("试试：先用马洛里调用 release()；再让萨姆 fund()，不等雷米交付就快进 8 天，调用 timeout()。每一步都看看三个余额之和——它永远是 25 USDC。", "Try it: first call release() as Mallory; then have Sam fund(), skip Remi's delivery, advance the clock 8 days and call timeout(). Watch the sum of the three balances after every step — it is always 25 USDC.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".sc-log");
  const usdc = (u) => (Number(u) / 1e6).toFixed(2);
  const texInt = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
  const mid = Math.random().toString(36).slice(2, 7);

  function svg() {
    const N = { Created: [70, 60], Funded: [250, 60], Delivered: [430, 60], Released: [600, 60], Refunded: [250, 200], Disputed: [430, 200] };
    const w = 112, h = 44;
    const edge = (key, d, lx, ly, label, anchor = "middle") => {
      const on = S.last === key;
      return `<path d="${d}" fill="none" class="${on ? "fx-line-hl" : "fx-line"}" marker-end="url(#sc-ah-${mid}${on ? "h" : ""})"/><text x="${lx}" y="${ly}" text-anchor="${anchor}" class="${on ? "fx-t-hl" : "fx-t-sm"}">${label}</text>`;
    };
    let g = `<defs><marker id="sc-ah-${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead"/></marker><marker id="sc-ah-${mid}h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-arrowhead-hl"/></marker></defs>`;
    g += edge("Created>Funded", "M126,60 H192", 159, 52, "fund");
    g += edge("Funded>Delivered", "M306,60 H372", 339, 52, "deliver");
    g += edge("Delivered>Released", "M486,60 H542", 514, 52, "release");
    g += edge("Delivered>Released:t", "M430,38 Q515,2 600,36", 515, 16, "timeout");
    g += edge("Funded>Refunded", "M250,82 V176", 258, 134, "timeout", "start");
    g += edge("Delivered>Disputed", "M430,82 V176", 438, 134, "dispute", "start");
    g += edge("Disputed>Refunded", "M374,200 H308", 341, 192, "refund");
    g += edge("Disputed>Released", "M486,196 L592,84", 552, 150, "pay", "start");
    for (const [k, [x, y]] of Object.entries(N)) {
      const cur = S.state === k, done = S.visited.has(k);
      const cls = cur ? (k === "Released" ? "fx-ok" : k === "Refunded" ? "fx-bad" : "fx-hl") : done ? "fx-box2" : "fx-box";
      g += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8" class="${cls}"/><text x="${x}" y="${y - 3}" text-anchor="middle" class="fx-t-b">${k}</text><text x="${x}" y="${y + 13}" text-anchor="middle" class="fx-t-sm">${SUB[k]}</text>`;
    }
    g += `<text x="14" y="240" class="fx-t-sm">${T(`第 ${S.day} 天`, `day ${S.day}`)}${S.deadline != null ? T(` · 截止：第 ${S.deadline} 天`, ` · deadline: day ${S.deadline}`) : ""}</text>`;
    return `<div class="chart"><svg viewBox="0 0 660 250" role="img" aria-label="${T("托管状态机", "escrow state machine")}">${g}</svg></div>`;
  }

  function draw() {
    $(".sc-svg").innerHTML = svg();
    const b = S.bal;
    $(".sc-stats").innerHTML = stats([
      [T("状态", "State"), S.state, "acc"],
      [T("萨姆", "Sam"), usdc(b.sam) + " USDC"],
      [T("托管合约", "Escrow"), usdc(b.escrow) + " USDC", b.escrow ? "acc" : ""],
      [T("雷米", "Remi"), usdc(b.remi) + " USDC", b.remi ? "pos" : ""],
    ]);
    const sum = b.sam + b.escrow + b.remi;
    $(".sc-math").innerHTML = mathLine(String.raw`b_{\text{${T("萨姆", "Sam")}}} + b_{\text{${T("托管", "escrow")}}} + b_{\text{${T("雷米", "Remi")}}} = ${texInt(b.sam)} + ${texInt(b.escrow)} + ${texInt(b.remi)} = ${texInt(sum)} ${sum === PRICE ? String.raw`\;\checkmark` : String.raw`\;\times`}`);
  }

  function call(act) {
    const [fn, role, needsClock] = ACTIONS[act];
    const c = who[caller];
    const head = `${T("第", "day ")}${S.day}${T(" 天", "")} · ${c.name} → <code>${fn}</code>`;
    // same order as the contract: timeout() checks the clock first; _move() checks msg.sender, then the state
    if (needsClock && S.deadline != null && S.day < S.deadline) { logLine(log, `${head} ✗ <code>TooEarly(${T("第 ", "day ")}${S.deadline}${T(" 天", "")})</code>`, "bad"); return; }
    if (role !== "any" && role !== caller) { logLine(log, `${head} ✗ <code>NotAllowed(${E.short(c.addr, 4)})</code>`, "bad"); return; }
    const r = E.escrowStep(S.state, act); // is this move legal from the current state?
    if (!r.ok) { logLine(log, `${head} ✗ <code>WrongState(${S.state})</code>`, "bad"); return; }
    const from = S.state, b = S.bal;
    let moved = "";
    if (r.state === "Funded") { b.sam -= PRICE; b.escrow += PRICE; moved = T("25 USDC：萨姆 → 托管", "25 USDC: Sam → escrow"); }
    if (r.state === "Released") { b.escrow -= PRICE; b.remi += PRICE; moved = T("25 USDC：托管 → 雷米", "25 USDC: escrow → Remi"); }
    if (r.state === "Refunded") { b.escrow -= PRICE; b.sam += PRICE; moved = T("25 USDC：托管 → 萨姆", "25 USDC: escrow → Sam"); }
    S.state = r.state; S.visited.add(r.state);
    S.last = `${from}>${r.state}` + (act === "timeout" && r.state === "Released" ? ":t" : "");
    S.deadline = r.state === "Funded" || r.state === "Delivered" ? S.day + WAIT : null;
    logLine(log, `${head} ✓ ${from} → ${r.state}${moved ? " · " + moved : ""}`, "ok");
    draw();
  }

  onSeg(root, "sc-who", (v) => { caller = v; });
  $(".sc-acts").addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b) call(b.dataset.act); });
  $(".sc-clock").addEventListener("click", () => { S.day += 8; logLine(log, T(`⏩ 时间来到第 ${S.day} 天`, `⏩ the clock is now day ${S.day}`)); draw(); });
  $(".sc-reset").addEventListener("click", () => { reset(); log.innerHTML = ""; draw(); });
  draw();
  logLine(log, T("托管合约已部署：价格 25 USDC（25,000,000 个最小单位），等待萨姆付款。", "Escrow deployed: price 25 USDC (25,000,000 base units), waiting for Sam to pay."));
}
