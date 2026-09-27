// stablecoins-transfer — a stablecoin payment is an ERC-20 call: Sam's 25 USDC to Remi as real base units, calldata and a Transfer
// log (computed with _eth.js), plus the issuer's admin powers: blocklist and pause make the same call revert. The contract
// behaviour is modelled on Circle's FiatToken (modifiers notBlacklisted / whenNotPaused); nothing is sent to a network.
import * as E from "./_eth.js";
import { hexFields, seg, onSeg, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const sam = E.cast("sam").address, remi = E.cast("remi").address;
  let mode = "ok";
  const admin = [
    ["mint(address,uint256)", T("铸造：发行方收到美元后增发", "mint: new coins after dollars arrive")],
    ["burn(uint256)", T("销毁：赎回时注销", "burn: destroy coins on redemption")],
    ["blacklist(address)", T("拉黑：此地址不能再收付", "blocklist: this address can no longer send or receive")],
    ["unBlacklist(address)", T("解除拉黑", "remove from the blocklist")],
    ["pause()", T("暂停：所有转账停止", "pause: every transfer stops")],
    ["configureMinter(address,uint256)", T("给某个铸造者设额度", "give a minter an allowance")],
  ];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一笔稳定币付款，其实是一次 ERC-20 调用", "A stablecoin payment is just an ERC-20 call")}</div>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="stt-amt">${T("萨姆付给雷米（USDC）", "Sam pays Remi (USDC)")}</label><input class="demo-inp" id="stt-amt" type="text" value="25"></div>
      <div class="demo-field"><span class="demo-label">${T("发行方的开关", "The issuer's switches")}</span>
        ${seg("stt-mode", [["ok", T("正常", "normal")], ["bl", T("拉黑雷米", "blocklist Remi")], ["pause", T("暂停合约", "pause the contract")]], mode)}</div>
    </div>
    <div class="stt-units demo-out-sm"></div>
    <div class="demo-block"><div class="demo-label">${T("calldata：transfer(雷米, 金额)", "calldata: transfer(Remi, amount)")}</div><div class="stt-cd"></div></div>
    <div class="demo-block stt-result"></div>
    <div class="demo-block"><div class="demo-label">${T("发行方独有的函数（函数选择器现算）", "Functions only the issuer's roles can call (selectors computed live)")}</div>
      <table><thead><tr><th>${T("函数与作用", "function and what it does")}</th><th>${T("选择器", "selector")}</th></tr></thead><tbody class="stt-admin"></tbody></table></div>
    <p class="demo-meta">${T("地址是教学地址——公开，切勿存入资金。转账结果是按 USDC 合约的规则模拟的，没有发往任何网络。", "Addresses are teaching addresses — public, never fund them. The outcome is simulated with the USDC contract's rules; nothing is sent to a network.")}</p>
    <p class="demo-tip">${T("试试：改金额看最小单位怎样变（USDC 有 6 位小数）；再切到“拉黑雷米”或“暂停”——同样 68 个字节的调用直接回滚。持有稳定币，意味着你也接受了发行方的这几个开关。", "Try it: change the amount and watch the base units (USDC has 6 decimals); then switch to “blocklist Remi” or “pause” — the very same 68-byte call now reverts. Holding a stablecoin means accepting these switches.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  $(".stt-admin").innerHTML = admin.map(([sig, what]) => `<tr><td><code style="overflow-wrap:anywhere">${esc(sig)}</code><br><small class="demo-meta">${what}</small></td><td><code>0x${E.selector(sig)}</code></td></tr>`).join("");
  const draw = () => {
    const raw = ($("#stt-amt").value || "").trim();
    let units;
    try { if (!/^\d+(\.\d{1,6})?$/.test(raw)) throw new Error("bad"); units = E.toUnits(raw, 6); } catch {
      $(".stt-units").innerHTML = `<span class="pill bad">${T("请输入最多 6 位小数的正数", "Enter a positive number with at most 6 decimals")}</span>`;
      $(".stt-cd").innerHTML = ""; $(".stt-result").innerHTML = ""; return;
    }
    const cd = E.encodeCall("transfer(address,uint256)", [remi, units]);
    const body = cd.slice(2);
    $(".stt-units").innerHTML = `${esc(raw)} USDC × 10<sup>6</sup> = <b>${E.fmtNum(Number(units))}</b> ${T("个最小单位", "base units")} = <code>0x${units.toString(16)}</code> · ${body.length / 2} ${T("字节", "bytes")}`;
    $(".stt-cd").innerHTML = hexFields([
      { hex: body.slice(0, 8), label: T("选择器 transfer(address,uint256)", "selector transfer(address,uint256)"), cls: 4 },
      { hex: body.slice(8, 72), label: T("收款方（雷米），左侧补零到 32 字节", "recipient (Remi), left-padded to 32 bytes"), cls: 0 },
      { hex: body.slice(72), label: T("金额（最小单位）", "amount (base units)"), cls: 3 },
    ], { wrap: 70 });
    if (mode === "ok") {
      const ev = E.encodeEvent("Transfer(address,address,uint256)", [sam, remi, units], [true, true, false]);
      $(".stt-result").innerHTML = `<span class="pill ok">${T("成功", "success")}</span> ${T("合约把萨姆的余额减 ", "The contract subtracts ")}${E.fmtNum(Number(units))}${T("，雷米的余额加同样的数，并发出一条 Transfer 日志：", " from Sam's balance, adds it to Remi's and emits a Transfer log:")}
        ${hexFields([{ hex: ev.topics[0], label: "topic0 = keccak256(Transfer(address,address,uint256))", cls: 1 }, { hex: ev.topics[1], label: T("topic1 = from（萨姆）", "topic1 = from (Sam)"), cls: 5 }, { hex: ev.topics[2], label: T("topic2 = to（雷米）", "topic2 = to (Remi)"), cls: 0 }, { hex: ev.data, label: T("data = 金额", "data = amount"), cls: 3 }], { wrap: 70 })}`;
    } else {
      const reason = mode === "bl" ? "Blacklistable: account is blacklisted" : "Pausable: paused";
      const fix = mode === "bl" ? E.encodeCall("blacklist(address)", [remi]) : E.encodeCall("pause()", []);
      $(".stt-result").innerHTML = `<span class="pill bad">${T("回滚", "reverted")}</span> <code>${reason}</code><br>
        <span class="demo-out-sm">${T("发行方先前发出了这笔管理调用：", "Earlier, the issuer's role sent this admin call:")} <code>${E.short(fix, 12)}</code> (${(fix.length - 2) / 2} ${T("字节", "bytes")})${T("。", ".")}${mode === "bl" ? T("雷米地址里的 USDC 仍在账上，但既转不出，也收不到。", " Remi's USDC is still on the books, but can neither leave nor arrive.") : T("所有人的转账都停了，直到发行方调用 unpause()。", " Every holder's transfers stop until the issuer calls unpause().")}</span>`;
    }
  };
  $("#stt-amt").addEventListener("input", draw);
  onSeg(root, "stt-mode", (v) => { mode = v; draw(); });
  draw();
}
