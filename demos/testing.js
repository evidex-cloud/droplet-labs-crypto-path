// testing — an in-browser fuzzer against a small JS model of a token's transfer logic (a sketch of what HarborToken will do).
// Tab 1 (invariant): random call sequences through a handler; the invariant Σ balances = totalSupply; failures are shrunk to a
// minimal sequence. Tab 2 (property): "a holder can always send their whole balance", fuzzed with uniform vs edge-biased inputs,
// using a JS port of forge-std's bound(). Everything is simulated and seeded (reproducible); no EVM, no network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, logLine, esc } from "./_viz.js";

const MAXU = (1n << 256n) - 1n;
const ONE = 10n ** 18n;
// forge-std StdUtils._bound, ported: values inside the range pass through; 0..3 and MAX-3..MAX map to the range's edges; else wrap
function bound(x, min, max) {
  if (x >= min && x <= max) return x;
  const size = max - min + 1n;
  if (x <= 3n && size > x) return min + x;
  if (x >= MAXU - 3n && size > MAXU - x) return max - (MAXU - x);
  if (x > max) { const rem = (x - max) % size; return rem === 0n ? max : min + rem - 1n; }
  const rem = (min - x) % size; return rem === 0n ? min : max - rem + 1n;
}
// the model: transfer(from, to, amount) with three variants of the balance update
function transferFn(bug) {
  return (bal, from, to, v) => {
    const get = (a) => bal.get(a) ?? 0n;
    if (bug === "self") {                                   // caches both balances first, then writes both
      const fb = get(from), tb = get(to);
      if (fb < v) return false;
      bal.set(from, fb - v); bal.set(to, tb + v); return true;
    }
    if (bug === "strict" ? !(get(from) > v) : get(from) < v) return false; // "strict" = the off-by-one: > instead of >=
    bal.set(from, get(from) - v); bal.set(to, get(to) + v); return true;
  };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const actors = [["Remi", T("雷米", "Remi")], ["Sam", T("萨姆", "Sam")], ["Mallory", T("马洛里", "Mallory")]];
  const label = (a) => (actors.find((x) => x[0] === a) || [a, E.short(a, 3)])[1];
  let tab = "inv", bug = "self", actorMode = "fixed", strategy = "edge", pbug = "strict", seed = 1;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("浏览器里的模糊测试器", "A fuzzer in your browser")}</div>
    <div class="demo-row">${seg("tf-tab", [["inv", T("不变量：Σ余额 = 总量", "Invariant: Σ balances = supply")], ["prop", T("性质：能转出全部余额", "Property: can send the whole balance")]], tab)}</div>
    <div class="tf-inv">
      <div class="demo-row"><span class="demo-label">${T("transfer 的实现", "transfer implementation")}</span>
        ${seg("tf-bug", [["self", T("先缓存两个余额（有漏洞）", "caches both balances (buggy)")], ["ok", T("正确版本", "correct version")]], bug)}</div>
      <div class="demo-row"><span class="demo-label">${T("调用者从哪里来", "Where callers come from")}</span>
        ${seg("tf-act", [["fixed", T("handler：3 个固定角色", "handler: 3 fixed actors")], ["random", T("随机 160 位地址", "random 160-bit addresses")]], actorMode)}</div>
      <div class="demo-grid">${slider("tf-runs", T("轮数（runs）", "Runs"), 16, 256, 16, 256)}${slider("tf-depth", T("每轮调用数（depth）", "Calls per run (depth)"), 5, 50, 5, 20)}</div>
    </div>
    <div class="tf-prop" hidden>
      <div class="demo-row"><span class="demo-label">${T("检查条件", "The check")}</span>
        ${seg("tf-pbug", [["strict", T("require(bal > amount)（差一）", "require(bal > amount) (off by one)")], ["ok", "require(bal >= amount)"]], pbug)}</div>
      <div class="demo-row"><span class="demo-label">${T("输入怎么选", "How inputs are chosen")}</span>
        ${seg("tf-str", [["uniform", T("均匀随机 uint256", "uniform random uint256")], ["edge", T("偏爱边界值（类似 Foundry）", "edge-biased (Foundry-like)")]], strategy)}</div>
    </div>
    <div class="demo-btns"><button type="button" class="demo-btn on" data-run="1">${T("开始模糊测试", "Run the fuzzer")}</button></div>
    <div class="tf-stats"></div>
    <div class="tf-math"></div>
    <div class="demo-log tf-log"></div>
    <p class="demo-tip">${T("试试：在“不变量”页用有漏洞的实现跑一次，看它把几十次调用缩成一行 transfer(萨姆 → 萨姆, 1)；再把调用者换成随机地址——同一个漏洞就再也找不到了。在“性质”页比较两种选输入的方式：漏洞只在 amount 恰好等于余额时出现。", "Try it: on the invariant tab, run the buggy implementation and watch dozens of calls shrink to one line, transfer(Sam → Sam, 1); then switch to random addresses — the same bug is never found. On the property tab, compare the two input strategies: the bug only shows when amount equals the balance exactly.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = { "tf-runs": 256, "tf-depth": 20 };

  // ---------- invariant fuzzing ----------
  const S0 = 1000n * ONE;                                    // Remi holds the whole supply at the start
  function replay(seq, fn) {                                 // returns index of the first call after which the invariant fails, or -1
    const bal = new Map([["Remi", S0]]);
    for (let i = 0; i < seq.length; i++) {
      const c = seq[i]; fn(bal, c.from, c.to, c.amt);
      let sum = 0n; for (const v of bal.values()) sum += v;
      if (sum !== S0) return { at: i, sum };
    }
    return { at: -1 };
  }
  function runInvariant() {
    const R = E.rng(seed * 7919 + 11), fn = transferFn(bug), t0 = Date.now();
    const pick = () => (actorMode === "fixed" ? actors[Math.floor(R() * 3)][0] : "0x" + Array.from({ length: 40 }, () => "0123456789abcdef"[Math.floor(R() * 16)]).join(""));
    const log = $(".tf-log"); log.innerHTML = "";
    let calls = 0, reverts = 0;
    for (let run = 1; run <= vals["tf-runs"]; run++) {
      const bal = new Map([["Remi", S0]]), seq = [];
      for (let d = 0; d < vals["tf-depth"]; d++) {
        const from = actorMode === "fixed" ? pick() : (R() < 0.5 ? "Remi" : pick()), to = pick();
        const x = BigInt(Math.floor(R() * 2 ** 52)) * BigInt(Math.floor(R() * 2 ** 52)) * BigInt(Math.floor(R() * 2 ** 52)); // a big random word
        const amt = bound(x, 0n, bal.get(from) ?? 0n);      // the handler bounds the amount to what `from` holds
        const c = { from, to, amt }; seq.push(c); calls++;
        if (!fn(bal, from, to, amt)) reverts++;
        let sum = 0n; for (const v of bal.values()) sum += v;
        if (sum !== S0) {
          logLine(log, `✗ ${T("第", "run")} ${run}${T(" 轮，第 ", ", call ")}${d + 1}${T(" 次调用后", "")}: Σ ${T("余额", "balances")} = ${E.fromUnits(sum, 18)} HBR ≠ totalSupply = 1000 HBR`, "bad");
          // shrink: drop calls while it still fails, then minimise each amount by binary search
          let cur = seq.slice(0, d + 1), before = cur.length;
          for (let i = 0; i < cur.length; ) { const trial = cur.filter((_, k) => k !== i); if (trial.length && replay(trial, fn).at >= 0) cur = trial; else i++; }
          cur = cur.slice(0, replay(cur, fn).at + 1);
          for (let pass = 0; pass < 3; pass++) for (const c2 of cur) { let lo = 1n, hi = c2.amt; if (hi < 1n) continue; while (lo < hi) { const mid = (lo + hi) / 2n; const saved = c2.amt; c2.amt = mid; const ok = replay(cur, fn).at >= 0; c2.amt = saved; if (ok) hi = mid; else lo = mid + 1n; } const saved = c2.amt; c2.amt = lo; if (replay(cur, fn).at < 0) c2.amt = saved; }
          logLine(log, `${T("缩减（shrink）", "Shrinking")}: ${before} ${T("次调用", "calls")} → ${cur.length}`, "warn");
          logLine(log, `<b>${T("最小反例", "Minimal counterexample")}</b>: ${cur.map((c2) => `transfer(${esc(label(c2.from))} → ${esc(label(c2.to))}, ${c2.amt} wei)`).join("; ")}`, "bad");
          $(".tf-stats").innerHTML = stats([[T("失败于第几轮", "Failed in run"), run, "neg"], [T("已执行调用", "Calls executed"), calls.toLocaleString("en-US")], [T("其中回滚", "of which reverted"), reverts.toLocaleString("en-US")], [T("耗时", "Time"), `${Date.now() - t0} ms`]]);
          $(".tf-math").innerHTML = mathLine(String.raw`\sum_a \text{bal}(a) = ${E.fromUnits(sum, 18)} \neq S = 1000 \text{ HBR}`);
          return;
        }
      }
      if (run <= 3 || run % 64 === 0) logLine(log, `✓ ${T("第", "run")} ${run}${T(" 轮", "")}: ${vals["tf-depth"]} ${T("次调用，不变量成立", "calls, invariant holds")}`, "ok");
    }
    $(".tf-stats").innerHTML = stats([[T("结果", "Result"), T("全部通过", "all passed"), "pos"], [T("已执行调用", "Calls executed"), calls.toLocaleString("en-US")], [T("其中回滚", "of which reverted"), reverts.toLocaleString("en-US")], [T("耗时", "Time"), `${Date.now() - t0} ms`]]);
    $(".tf-math").innerHTML = mathLine(String.raw`\sum_a \text{bal}(a) = S = 1000 \text{ HBR} \text{ after every call}`);
    if (bug === "self" && actorMode === "random") logLine(log, T("漏洞还在，只是随机地址几乎不可能让 from 等于 to（概率约 2^-160）。", "The bug is still there — random addresses almost never make from equal to (probability about 2^-160)."), "warn");
  }

  // ---------- property fuzzing ----------
  const BAL = 1000n * ONE;                                   // Sam holds 1,000 HBR = 10^21 wei
  const DICT = [0n, 1n, 2n, 3n, MAXU, MAXU - 1n, MAXU - 2n, MAXU - 3n, ONE, BAL, BAL - 1n, BAL + 1n];
  function runProperty() {
    const R = E.rng(seed * 104729 + 3), fn = transferFn(pbug), t0 = Date.now(), log = $(".tf-log"); log.innerHTML = "";
    const word = () => { let x = 0n; for (let i = 0; i < 8; i++) x = (x << 32n) | BigInt(Math.floor(R() * 2 ** 32)); return x; };
    const N = 256;
    for (let run = 1; run <= N; run++) {
      const x = strategy === "edge" && R() < 0.4 ? DICT[Math.floor(R() * DICT.length)] : word();
      const amt = bound(x, 0n, BAL);
      const bal = new Map([["Sam", BAL]]);
      if (!fn(bal, "Sam", "Remi", amt)) {
        logLine(log, `✗ ${T("第", "run")} ${run}${T(" 轮", "")}: x = ${x > 10n ** 30n ? E.short("0x" + x.toString(16), 6) : x.toString()} → bound(x, 0, bal) = ${amt} wei = ${E.fromUnits(amt, 18)} HBR · transfer ${T("回滚了", "reverted")}`, "bad");
        logLine(log, `<b>${T("反例", "Counterexample")}</b>: ${T("萨姆有 1000 HBR，却转不出 1000 HBR。", "Sam holds 1,000 HBR but cannot send 1,000 HBR.")}`, "bad");
        $(".tf-stats").innerHTML = stats([[T("失败于第几轮", "Failed in run"), run, "neg"], [T("耗时", "Time"), `${Date.now() - t0} ms`]]);
        drawOdds(run);
        return;
      }
      if (run <= 3 || run % 64 === 0) logLine(log, `✓ ${T("第", "run")} ${run}${T(" 轮", "")}: amount = ${E.fromUnits(amt, 18).slice(0, 14)}… HBR ${T("转账成功", "sent")}`, "ok");
    }
    $(".tf-stats").innerHTML = stats([[T("结果", "Result"), T(`${N} 轮全部通过`, `all ${N} runs passed`), pbug === "ok" ? "pos" : "neg"], [T("耗时", "Time"), `${Date.now() - t0} ms`]]);
    if (pbug === "strict") logLine(log, T("漏洞还在：只有 amount 恰好等于余额（10^21 wei）时才会出现，均匀随机几乎不可能碰上。", "The bug is still there: it only appears when amount equals the balance (10^21 wei) exactly, which uniform sampling essentially never hits."), "warn");
    drawOdds(null);
  }
  function drawOdds() {
    $(".tf-math").innerHTML = mathLine(String.raw`\Pr[\text{hit in } t \text{ runs}] = 1 - \left(1 - \tfrac{m}{N}\right)^{t} \approx \tfrac{t\,m}{N} = \tfrac{256 \times 1}{10^{21} + 1} \approx 2.6 \times 10^{-19}\ \ (\text{uniform})`);
  }

  const showTab = () => { $(".tf-inv").hidden = tab !== "inv"; $(".tf-prop").hidden = tab !== "prop"; $(".tf-log").innerHTML = ""; $(".tf-stats").innerHTML = ""; $(".tf-math").innerHTML = ""; };
  bindSliders(root, { "tf-runs": (v) => v, "tf-depth": (v) => v }, (v) => { vals = v; });
  onSeg(root, "tf-tab", (v) => { tab = v; showTab(); });
  onSeg(root, "tf-bug", (v) => { bug = v; });
  onSeg(root, "tf-act", (v) => { actorMode = v; });
  onSeg(root, "tf-pbug", (v) => { pbug = v; });
  onSeg(root, "tf-str", (v) => { strategy = v; });
  root.querySelector("[data-run]").addEventListener("click", () => { seed++; if (tab === "inv") runInvariant(); else runProperty(); });
  logLine($(".tf-log"), T("选好设置，点“开始模糊测试”。", "Choose the settings and press “Run the fuzzer”."));
}
