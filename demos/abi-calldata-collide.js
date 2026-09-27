// abi-calldata-collide — a selector is only 4 bytes, so collisions are cheap. Hunt live (real keccak256 from _eth.js) for a
// function name whose selector starts like transfer's (0xa9 / 0xa905), or for any two names that share a prefix (birthday),
// and see the famous full 4-byte clash burn(uint256) = collate_propagate_storage(bytes16) = 0x42966c68 computed in the browser.
import * as E from "./_eth.js";
import { seg, onSeg, stats, mathLine, logLine } from "./_viz.js";

const TARGET = E.selector("transfer(address,uint256)"); // "a9059cbb"
const MODES = {
  t1: { bits: 8, target: true, expect: 256 },
  t2: { bits: 16, target: true, expect: 65536 },
  b2: { bits: 16, target: false, expect: Math.round(Math.sqrt((Math.PI / 2) * 2 ** 16)) },
  b3: { bits: 24, target: false, expect: Math.round(Math.sqrt((Math.PI / 2) * 2 ** 24)) },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "t1", busy = false;
  const burn = E.selector("burn(uint256)"), collate = E.selector("collate_propagate_storage(bytes16)");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("选择器撞车猎人：4 个字节有多容易撞上", "Selector collision hunter: how easy is it to hit 4 bytes?")}</div>
    <div class="demo-row"><span class="demo-label">${T("目标", "Goal")}</span>${seg("acc-mode", [["t1", T("首字节 = transfer 的 0xa9", "first byte = transfer's 0xa9")], ["t2", T("前 2 字节 = 0xa905", "first 2 bytes = 0xa905")], ["b2", T("任意两个名字前 2 字节相同", "any two names share 2 bytes")], ["b3", T("任意两个名字前 3 字节相同", "any two names share 3 bytes")]], mode)}</div>
    <div class="demo-btns"><button type="button" class="demo-btn on acc-go">${T("开始搜索（真实 keccak256）", "Hunt (real keccak256)")}</button></div>
    <div class="acc-stats"></div>
    <div class="acc-math"></div>
    <div class="demo-log acc-log"></div>
    <div class="detail"><b>${T("真实存在的 4 字节全撞：", "A real full 4-byte clash:")}</b><br>
      <code>burn(uint256)</code> → <code>0x${burn}</code><br><code>collate_propagate_storage(bytes16)</code> → <code>0x${collate}</code>
      ${burn === collate ? `<span class="tag bad">${T("完全相同", "identical")}</span>` : ""}
      <p class="demo-meta">${T("两者都是浏览器里现算的。一个代理合约若同时路由这两个函数，调用方根本分不清自己调的是哪一个。", "Both computed in your browser. A proxy that routed both functions could not tell which one a caller meant.")}</p></div>
    <p class="demo-tip">${T("看什么：匹配一个固定前缀要约 2^b 次尝试（8 位 256 次，16 位 65,536 次）；而“任意两个撞上”只要约 √(2^b) 次——生日悖论。完整 32 位选择器：约 77,000 个随机签名就有一半机会出现一对撞车，普通电脑几秒钟的事。", "What to notice: matching a fixed prefix takes about 2^b tries (256 for 8 bits, 65,536 for 16); getting any two to collide takes only about √(2^b) — the birthday paradox. For full 32-bit selectors, about 77,000 random signatures give a 50% chance of some clash: seconds on a laptop.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".acc-log");

  function hunt() {
    if (busy) return;
    busy = true; $(".acc-go").disabled = true;
    const M = MODES[mode], nib = M.bits / 4, want = TARGET.slice(0, nib), seen = new Map();
    let k = Math.floor(Math.random() * 1e9), tries = 0, found = null;
    const t0 = Date.now();
    const tick = () => {
      if (root.isConnected === false) return; // demo removed from the page: stop quietly
      for (let i = 0; i < 4000 && !found; i++, k++) {
        const name = `harbor_${k.toString(36)}(uint256)`, sel = E.selector(name);
        tries++;
        const pre = sel.slice(0, nib);
        if (M.target) { if (pre === want) found = [name, sel]; }
        else if (seen.has(pre)) found = [seen.get(pre), name, sel]; else seen.set(pre, name);
      }
      $(".acc-stats").innerHTML = stats([[T("已尝试", "Tries"), tries.toLocaleString("en-US"), "acc"], [T("理论期望", "Expected"), "≈ " + M.expect.toLocaleString("en-US")], [T("用时", "Time"), ((Date.now() - t0) / 1000).toFixed(2) + " s"]]);
      if (!found && tries < 2000000) { setTimeout(tick, 0); return; }
      busy = false; $(".acc-go").disabled = false;
      if (!found) { logLine(log, T("200 万次内没找到（极少见）", "Nothing in 2,000,000 tries (very rare)"), "warn"); return; }
      if (M.target) logLine(log, `${T("命中", "hit")} ${M.bits} ${T("位", "bits")}: <code>${found[0]}</code> → <code>0x<b>${found[1].slice(0, nib)}</b>${found[1].slice(nib)}</code> · transfer = <code>0x<b>${want}</b>${TARGET.slice(nib)}</code> · ${tries.toLocaleString("en-US")} ${T("次", "tries")}`, "ok");
      else logLine(log, `${T("生日撞车", "birthday clash")} ${M.bits} ${T("位", "bits")}: <code>${found[0]}</code> ${T("与", "and")} <code>${found[1]}</code> ${T("都以", "both start")} <code>0x${found[2].slice(0, nib)}</code>${T(" 开头", "")} · ${tries.toLocaleString("en-US")} ${T("次", "tries")}`, "ok");
    };
    tick();
  }
  function formula() {
    const b = MODES[mode].bits;
    $(".acc-math").innerHTML = MODES[mode].target
      ? mathLine(String.raw`\E[\text{${T("尝试次数", "tries")}}] = 2^{${b}} = ${(2 ** b).toLocaleString("en-US").replace(/,/g, "{,}")}`)
      : mathLine(String.raw`\Pr[\text{${T("n 个名字里有撞车", "a clash among n names")}}] \approx 1 - e^{-n^2/2^{${b + 1}}}, \quad n_{50\%} \approx ${Math.round(Math.sqrt(2 * Math.log(2) * 2 ** b)).toLocaleString("en-US").replace(/,/g, "{,}")}`);
  }
  onSeg(root, "acc-mode", (v) => { mode = v; formula(); });
  $(".acc-go").addEventListener("click", hunt);
  formula();
}
