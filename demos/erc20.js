// erc20 — HBR in a sandbox: TokenSim (OpenZeppelin v5 rules) with Remi, Sam, Mallory and Harbor's shop.
// Transfers, approvals and transferFrom run for real in the JS model; failures throw the real ERC-6093 custom errors
// (name, selector, ABI revert bytes). Calldata is encoded with _eth.encodeCall. No network.
import * as E from "./_eth.js";
import { TokenSim } from "./_evm.js";
import { seg, onSeg, stats, mathLine, hexFields, logLine, esc } from "./_viz.js";

const ONE = 10n ** 18n;
const MAX = (1n << 256n) - 1n;
const fmtHBR = (u) => {
  if (u === MAX) return "∞ (2^256 − 1)";
  const s = E.fromUnits(u, 18); const [i, f] = s.split(".");
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (f ? "." + f.slice(0, 4) + (f.length > 4 ? "…" : "") : "");
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P = {
    remi: { name: T("雷米", "Remi"), addr: E.cast("remi").address },
    sam: { name: T("萨姆", "Sam"), addr: E.cast("sam").address },
    mallory: { name: T("马洛里", "Mallory"), addr: E.cast("mallory").address },
    shop: { name: T("商店合约", "Shop"), addr: E.cast("harbor-shop").address },
  };
  const who = (a) => { for (const k in P) if (P[k].addr.toLowerCase() === String(a).toLowerCase()) return P[k].name; return /^0x0{40}$/i.test(a) ? "0x0" : E.short(a, 4); };
  let tok, act = "transfer", noted = false;

  const reset = () => { noted = false; tok =new TokenSim({ name: "Harbor", symbol: "HBR", decimals: 18, owner: P.remi.addr, initialSupply: 100_000_000n * ONE }); };
  reset();

  const opts = (sel) => Object.keys(P).map((k) => `<option value="${k}"${k === sel ? " selected" : ""}>${P[k].name}</option>`).join("");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HBR 沙盒：代币合约里的那张表（OpenZeppelin v5 规则）", "HBR in a sandbox: the table inside the token (OpenZeppelin v5 rules)")}</div>
    <div class="demo-label">${T("快捷剧情", "Story buttons")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn" data-s="gift">${T("雷米 → 萨姆 2,500", "Remi → Sam 2,500")}</button>
      <button type="button" class="demo-btn" data-s="approve">${T("萨姆授权商店 1,250", "Sam approves shop 1,250")}</button>
      <button type="button" class="demo-btn" data-s="pull">${T("商店拉走 1,000", "Shop pulls 1,000")}</button>
      <button type="button" class="demo-btn" data-s="pull2">${T("商店再拉 300", "Shop pulls 300 more")}</button>
      <button type="button" class="demo-btn" data-s="steal">${T("马洛里想拉萨姆的币", "Mallory pulls from Sam")}</button>
      <button type="button" class="demo-btn" data-s="poison">${T("马洛里：0 金额 transferFrom", "Mallory: zero-value transferFrom")}</button>
      <button type="button" class="demo-btn" data-s="reset">${T("重置", "Reset")}</button>
    </div>
    <div class="demo-label">${T("或者自己发一笔调用", "Or make your own call")}</div>
    <div class="demo-row">${seg("e20-act", [["transfer", "transfer"], ["approve", "approve"], ["transferFrom", "transferFrom"]], act)}</div>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="e20-caller">${T("调用者（msg.sender）", "Caller (msg.sender)")}</label><select class="demo-sel" id="e20-caller">${opts("sam")}</select></div>
      <div class="demo-field e20-fromf"><label class="demo-label" for="e20-from">${T("从谁的行扣（from）", "From whose row (from)")}</label><select class="demo-sel" id="e20-from">${opts("sam")}</select></div>
      <div class="demo-field"><label class="demo-label e20-tol" for="e20-to">${T("收款方（to）", "Recipient (to)")}</label><select class="demo-sel" id="e20-to">${opts("remi")}</select></div>
      <div class="demo-field"><label class="demo-label" for="e20-amt">${T("数量（HBR，可填 max）", "Amount (HBR, or max)")}</label><input class="demo-inp" id="e20-amt" value="100" autocomplete="off"></div>
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn on e20-go">${T("发送调用（模拟）", "Send the call (simulated)")}</button></div>
    <div class="e20-cd"></div>
    <div class="e20-out"></div>
    <div class="e20-table"></div>
    <div class="e20-math"></div>
    <div class="demo-label">${T("事件日志（区块浏览器和钱包看到的）", "Event log (what explorers and wallets see)")}</div>
    <div class="demo-log e20-log"></div>
    <p class="demo-tip">${T("试试：依次点前四个剧情按钮，看授权额度 1,250 → 250，再拉 300 时整笔回滚；再点“0 金额 transferFrom”——没有授权也能在萨姆的记录里留下一条“转出”日志。任何时候，所有行加起来都等于 totalSupply。", "Try it: press the first four story buttons in order and watch the allowance go 1,250 → 250, then the 300 pull revert as a whole. Then press the zero-value transferFrom: with no allowance at all, a “transfer from Sam” appears in the log. At every step the rows add up to totalSupply.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".e20-log");

  const drawTable = () => {
    const rows = Object.keys(P).map((k) => {
      const al = Object.keys(P).filter((s) => tok.allowance(P[k].addr, P[s].addr) > 0n).map((s) => `${P[s].name}: ${fmtHBR(tok.allowance(P[k].addr, P[s].addr))}`).join("<br>");
      return `<tr><td><b>${P[k].name}</b><br><small><code>${E.short(P[k].addr, 4)}</code></small></td><td style="text-align:right"><code>${fmtHBR(tok.balanceOf(P[k].addr))}</code></td><td><small>${al || "—"}</small></td></tr>`;
    }).join("");
    $(".e20-table").innerHTML = `<table><thead><tr><th>${T("地址", "Address")}</th><th style="text-align:right">balanceOf (HBR)</th><th>${T("它给出的授权", "Allowances it gave")}</th></tr></thead><tbody>${rows}</tbody></table>`;
    const sum = Object.keys(P).reduce((a, k) => a + tok.balanceOf(P[k].addr), 0n);
    const tx = (u) => fmtHBR(u).replace(/,/g, "{,}");
    $(".e20-math").innerHTML = mathLine(sum === tok.totalSupply
      ? String.raw`\sum_a \mathrm{bal}(a) = S = ${tx(sum)}`
      : String.raw`\sum_a \mathrm{bal}(a) = ${tx(sum)} \neq S = ${tx(tok.totalSupply)}`);
  };

  const parseAmt = (s) => {
    const t = String(s).trim().replace(/,/g, "").toLowerCase();
    if (t === "max") return MAX;
    if (!/^\d+(\.\d+)?$/.test(t)) return null;
    const u = E.toUnits(t, 18);
    return u > MAX ? null : u;
  };

  const call = (a, caller, from, to, amt) => {
    const c = P[caller].addr, f = P[from].addr, t = P[to].addr;
    let data;
    if (a === "transfer") data = E.encodeCall("transfer(address,uint256)", [t, amt]);
    else if (a === "approve") data = E.encodeCall("approve(address,uint256)", [t, amt]);
    else data = E.encodeCall("transferFrom(address,address,uint256)", [f, t, amt]);
    const body = data.slice(10);
    const fields = [{ hex: data.slice(2, 10), label: T("函数选择器", "selector"), cls: 4 }];
    for (let i = 0; i < body.length / 64; i++) fields.push({ hex: body.slice(i * 64, i * 64 + 64), label: a === "transferFrom" ? ["from", "to", "value"][i] : [a === "approve" ? "spender" : "to", "value"][i], cls: [0, 1, 3][i] });
    $(".e20-cd").innerHTML = `<div class="demo-label">calldata · ${(data.length - 2) / 2} ${T("字节", "bytes")}</div>` + hexFields(fields, { wrap: 66 });
    const n = tok.events.length;
    const label = a === "transferFrom" ? `${P[caller].name}: transferFrom(${P[from].name}, ${P[to].name}, ${fmtHBR(amt)})` : `${P[caller].name}: ${a}(${P[to].name}, ${fmtHBR(amt)})`;
    try {
      if (a === "transfer") tok.transfer(c, t, amt);
      else if (a === "approve") tok.approve(c, t, amt);
      else tok.transferFrom(c, f, t, amt);
      $(".e20-out").innerHTML = `<div class="demo-log ok">✓ ${esc(label)} → true</div>`;
      for (const ev of tok.events.slice(n)) {
        if (ev.name === "Transfer") logLine(log, `Transfer(${who(ev.args.from)} → ${who(ev.args.to)}, ${fmtHBR(ev.args.value)} HBR)${ev.args.value === 0n ? " · " + T("金额为 0", "zero value") : ""}`, ev.args.value === 0n ? "warn" : "ok");
        else if (ev.name === "Approval") logLine(log, `Approval(${who(ev.args.owner)} → ${who(ev.args.spender)}, ${fmtHBR(ev.args.value)} HBR)`);
      }
      if (a === "transferFrom" && amt > 0n && !noted) { noted = true; logLine(log, `<small>${T("（OZ v5：transferFrom 花掉授权时不发 Approval 事件）", "(OZ v5: transferFrom spends the allowance without an Approval event)")}</small>`); }
    } catch (err) {
      const args = (err.args || []).map((x) => typeof x === "bigint" ? (x > 10n ** 12n ? fmtHBR(x) + " HBR" : String(x)) : who(x)).join(", ");
      $(".e20-out").innerHTML = `<div class="demo-log bad">✗ ${esc(label)} → ${T("回滚", "reverted")}: <b>${esc(err.name)}</b>(${esc(args)})<br><small>${T("选择器", "selector")} <code>${esc(err.selector || "")}</code> · ${T("回滚数据", "revert data")} ${(String(err.data || "").length - 2) / 2} ${T("字节", "bytes")} · ${T("状态和日志都没变", "state and logs unchanged")}</small></div>`;
    }
    drawTable();
  };

  const story = {
    gift: () => call("transfer", "remi", "remi", "sam", 2500n * ONE),
    approve: () => call("approve", "sam", "sam", "shop", 1250n * ONE),
    pull: () => call("transferFrom", "shop", "sam", "shop", 1000n * ONE),
    pull2: () => call("transferFrom", "shop", "sam", "shop", 300n * ONE),
    steal: () => call("transferFrom", "mallory", "sam", "mallory", 100n * ONE),
    poison: () => call("transferFrom", "mallory", "sam", "mallory", 0n),
    reset: () => { reset(); log.innerHTML = ""; $(".e20-out").innerHTML = ""; $(".e20-cd").innerHTML = ""; drawTable(); },
  };
  root.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => story[b.dataset.s]()));

  const syncForm = () => {
    $(".e20-fromf").style.display = act === "transferFrom" ? "" : "none";
    $(".e20-tol").textContent = act === "approve" ? T("被授权方（spender）", "Spender") : T("收款方（to）", "Recipient (to)");
  };
  onSeg(root, "e20-act", (v) => { act = v; syncForm(); });
  $(".e20-go").addEventListener("click", () => {
    const amt = parseAmt($("#e20-amt").value);
    if (amt === null) { $(".e20-out").innerHTML = `<div class="demo-warn">${T("数量要是非负数，或者 max。", "The amount must be a non-negative number, or max.")}</div>`; return; }
    const caller = $("#e20-caller").value;
    call(act, caller, act === "transferFrom" ? $("#e20-from").value : caller, $("#e20-to").value, amt);
  });
  syncForm();
  drawTable();
  logLine(log, `Transfer(0x0 → ${P.remi.name}, 100,000,000 HBR) · ${T("铸造：constructor 发出的第一条日志", "mint: the constructor's first log")}`, "ok");
}
