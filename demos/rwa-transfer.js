// rwa-transfer — an ERC-3643-style permissioned transfer, checked the way T-REX does: paused? frozen? identity verified
// (claims from a trusted issuer)? compliance modules (country list, holder cap)? Compared with an open ERC-20 that only has
// a blocklist. Addresses are the course's teaching keys; registry, claims and modules are simulated in JS.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, logLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const A = (n) => E.cast(n).address;
  // identity registry: address → { kyc, qualified, country } (claims signed by a trusted issuer); null = no identity
  const PEOPLE = {
    treasury: { name: T("Harbor 金库", "Harbor treasury"), addr: A("harbor-dao"), id: { kyc: true, qualified: true, country: "US" } },
    remi: { name: T("雷米", "Remi"), addr: A("remi"), id: { kyc: true, qualified: false, country: "US" } },
    sam: { name: T("萨姆", "Sam"), addr: A("sam"), id: null },
    mallory: { name: T("马洛里", "Mallory"), addr: A("mallory"), id: { kyc: true, qualified: true, country: "US" } },
    pool: { name: T("开放 AMM 池", "open AMM pool"), addr: A("open-amm-pool"), id: null },
    venue: { name: T("许可型池（已登记）", "permissioned pool (registered)"), addr: A("permissioned-pool"), id: { kyc: true, qualified: true, country: "US" } },
    offshore: { name: T("受限国家的投资者", "investor in a blocked country"), addr: A("offshore-investor"), id: { kyc: true, qualified: true, country: "XX" } },
  };
  const ALLOWED = new Set(["US", "EU", "SG"]);
  let st, from = "treasury", to = "sam", vals = {};
  const reset = () => { st = { bal: { treasury: 100_000, remi: 5_000 }, frozen: new Set(["mallory"]), paused: false, remiNew: false }; };
  reset();

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("许可型代币的一次转账：ERC-3643 的检查顺序", "A permissioned transfer: the ERC-3643 checks in order")}</div>
    <div class="demo-row"><span class="demo-label">${T("发送方", "From")}</span>${seg("rt-from", [["treasury", PEOPLE.treasury.name], ["remi", PEOPLE.remi.name]], from)}</div>
    <div class="demo-row"><span class="demo-label">${T("接收方", "To")}</span>${seg("rt-to", Object.keys(PEOPLE).map((k) => [k, PEOPLE[k].name]), to)}</div>
    <div class="demo-grid">${slider("rt-amt", T("数量（份额）", "Amount (shares)"), 1000, 50000, 1000, 10000)}${slider("rt-max", T("合规模块：最多持有人数", "Compliance module: max holders"), 2, 6, 1, 6)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on rt-send">${T("发送", "Send")}</button>
      <button type="button" class="demo-btn rt-pause">${T("代理人：暂停 / 恢复", "Agent: pause / unpause")}</button>
      <button type="button" class="demo-btn rt-recover">${T("代理人：恢复雷米丢失的钱包", "Agent: recover Remi's lost wallet")}</button>
      <button type="button" class="demo-btn rt-reset">${T("重置", "Reset")}</button>
    </div>
    <div class="rt-reg"></div>
    <div class="demo-log rt-log"></div>
    <p class="demo-meta">${T("身份注册表、声明和合规模块在 JS 里模拟；地址来自课程的教学密钥（公开可见，切勿存入资金）。", "Identity registry, claims and compliance modules are simulated in JS; addresses come from the course's teaching keys (public — never fund them).")}</p>
    <p class="demo-tip">${T("试试：发给萨姆（没有身份）、马洛里（被冻结）、开放 AMM 池（合约没有身份）和许可型池；把最多持有人数调到 2 再发给新地址。每次都对照下面“开放 ERC-20”那一行：普通代币只查黑名单，几乎都能过。", "Try it: send to Sam (no identity), Mallory (frozen), the open AMM pool (a contract with no identity) and the permissioned pool; set max holders to 2 and send to a new address. Compare each time with the “open ERC-20” line: a plain token only checks a blocklist and nearly everything passes.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".rt-log");

  const holders = () => Object.keys(st.bal).filter((k) => st.bal[k] > 0).length;
  const renderReg = () => {
    const rows = Object.entries(PEOPLE).map(([k, p]) => {
      const id = p.id;
      const idTxt = id ? `KYC ${id.kyc ? "✓" : "✗"} · ${T("合格", "qualified")} ${id.qualified ? "✓" : "✗"} · ${id.country}` : `<span class="tag bad">${T("无身份", "no identity")}</span>`;
      const addr = k === "remi" && st.remiNew ? E.short(A("remi-new-wallet"), 4) + ` <small>(${T("新钱包", "new wallet")})</small>` : E.short(p.addr, 4);
      return `<tr${k === to ? ' class="hl"' : ""}><td>${p.name}</td><td><code>${addr}</code></td><td>${idTxt}</td><td>${st.frozen.has(k) ? `<span class="tag bad">${T("已冻结", "frozen")}</span>` : ""}</td><td>${E.fmtNum(st.bal[k] || 0)}</td></tr>`;
    }).join("");
    $(".rt-reg").innerHTML = `<div class="demo-label">${T("身份注册表与余额", "Identity registry and balances")} ${st.paused ? `<span class="tag bad">${T("代币已暂停", "token paused")}</span>` : ""} · ${T("持有人", "holders")}: ${holders()} / ${vals["rt-max"]}</div>
      <table><thead><tr><th>${T("持有人", "Holder")}</th><th>${T("地址", "Address")}</th><th>${T("身份声明（可信签发方签名）", "Identity claims (signed by a trusted issuer)")}</th><th></th><th>${T("余额", "Balance")}</th></tr></thead><tbody>${rows}</tbody></table>`;
  };

  const send = () => {
    log.innerHTML = "";
    const amt = vals["rt-amt"], f = PEOPLE[from], t = PEOPLE[to];
    logLine(log, `transfer(${E.short(t.addr, 4)}, ${E.fmtNum(amt)}) ${T("来自", "from")} ${f.name}`);
    const fail = (why) => { logLine(log, `✗ revert ${why}`, "bad"); };
    const openLine = () => logLine(log, `${T("对照：开放 ERC-20（只查黑名单）", "Compare: open ERC-20 (blocklist only)")} → ${st.frozen.has(to) || st.frozen.has(from) ? T("被黑名单拦下", "blocked by the blocklist") : (st.bal[from] || 0) >= amt ? T("成功", "succeeds") : T("余额不足", "insufficient balance")}`, "warn");
    if (from === to) { fail(T("（发送方和接收方相同）", "(sender and receiver are the same)")); return; }
    if (st.paused) { fail("TokenPaused()"); openLine(); return; }
    logLine(log, `✓ ${T("未暂停", "not paused")}`, "ok");
    if (st.frozen.has(from) || st.frozen.has(to)) { fail(`Frozen() — ${st.frozen.has(to) ? t.name : f.name}`); openLine(); return; }
    logLine(log, `✓ ${T("双方都未冻结", "neither side frozen")}`, "ok");
    if ((st.bal[from] || 0) < amt) { fail(T("余额不足", "insufficient balance")); openLine(); return; }
    if (!t.id) { fail(`NotVerified() — ${T("接收方在身份注册表里没有身份", "the receiver has no identity in the registry")}`); openLine(); return; }
    if (!t.id.kyc || !t.id.qualified) { fail(`NotVerified() — ${T("缺少必需的声明：", "missing a required claim: ")}${!t.id.kyc ? "KYC" : T("合格投资者", "qualified investor")}`); openLine(); return; }
    logLine(log, `✓ isVerified(to): KYC + ${T("合格投资者声明，签发方可信", "qualified-investor claims from a trusted issuer")}`, "ok");
    if (!ALLOWED.has(t.id.country)) { fail(`ComplianceFailure() — ${T("国家模块：", "country module: ")}${t.id.country} ${T("不在允许名单", "not on the allow-list")}`); openLine(); return; }
    const newHolder = !(st.bal[to] > 0);
    const after = holders() + (newHolder ? 1 : 0) - (st.bal[from] === amt ? 1 : 0);
    if (after > vals["rt-max"]) { fail(`ComplianceFailure() — ${T("持有人上限模块：", "holder-cap module: ")}${after} &gt; ${vals["rt-max"]}`); openLine(); return; }
    logLine(log, `✓ canTransfer(from, to, amount): ${T("所有合规模块通过", "every compliance module passes")}`, "ok");
    st.bal[from] -= amt; st.bal[to] = (st.bal[to] || 0) + amt;
    logLine(log, `${T("成功：", "Done: ")}${E.fmtNum(amt)} ${T("份额从", "shares from")} ${f.name} → ${t.name}`, "ok");
    openLine();
    renderReg();
  };

  bindSliders(root, { "rt-amt": (v) => E.fmtNum(+v), "rt-max": (v) => String(v) }, (v) => { vals = v; renderReg(); });
  onSeg(root, "rt-from", (v) => { from = v; renderReg(); });
  onSeg(root, "rt-to", (v) => { to = v; renderReg(); });
  $(".rt-send").addEventListener("click", send);
  $(".rt-pause").addEventListener("click", () => { st.paused = !st.paused; log.innerHTML = ""; logLine(log, st.paused ? `pause() — ${T("代理人暂停了所有转账", "the agent halts all transfers")}` : `unpause()`, "warn"); renderReg(); });
  $(".rt-recover").addEventListener("click", () => {
    log.innerHTML = "";
    if (st.remiNew) { logLine(log, T("雷米的余额已经在新钱包里了。", "Remi's balance is already in the new wallet."), "warn"); return; }
    st.remiNew = true;
    logLine(log, `recoveryAddress(${E.short(A("remi"), 4)}, ${E.short(A("remi-new-wallet"), 4)}, ${T("同一身份", "same identity")}) — ${T("代理人把", "the agent moves")} ${E.fmtNum(st.bal.remi || 0)} ${T("份额从丢失的钱包移到雷米的新钱包，无需旧私钥", "shares from the lost wallet to Remi's new wallet, without the old key")}`, "warn");
    renderReg();
  });
  $(".rt-reset").addEventListener("click", () => { reset(); log.innerHTML = ""; renderReg(); });
  renderReg();
}
