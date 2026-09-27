// ai-x-crypto — the harbourmaster's busy evening under a spending policy. A stream of payment requests (routine Chartroom
// calls, a premium overlay, an unknown API, Mallory's injected transfer, an optional price jump) meets either
// "limits written only in the prompt" or a wallet + smart-account policy: sign_i ⇔ p_i ≤ c ∧ to_i ∈ A ∧ S + p_i ≤ B.
// Simulated, no network. Addresses come from the teaching keys in _eth.js (cast); amounts are USDC base units (6 decimals).
import * as E from "./_eth.js";
import { lineChart, seg, onSeg, slider, bindSliders, stats, mathLine, logLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const hm = E.cast("harbourmaster"), chart = E.cast("chartroom"), mal = E.cast("mallory"), fast = E.cast("fastcharts");
  let where = "policy", server = "honest", vals = {};

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("港务长的一个忙碌夜晚：限额放在哪里？", "The harbourmaster's busy evening: where do the limits live?")}</div>
    <div class="demo-row"><span class="demo-label">${T("限额执行者", "Limits enforced by")}</span>
      ${seg("aix-where", [["prompt", T("只写在提示词里", "the prompt only")], ["policy", T("钱包 + 智能账户策略", "wallet + smart-account policy")]], where)}</div>
    <div class="demo-row"><span class="demo-label">Chartroom</span>
      ${seg("aix-srv", [["honest", T("价格不变", "honest price")], ["jump", T("第 600 次起涨到 0.50 美元", "raises price to $0.50 from call 600")]], server)}</div>
    <div class="demo-grid">
      ${slider("aix-c", T("单笔上限 c（美元）", "Per-payment cap c (USD)"), 0.01, 1, 0.01, 0.05)}
      ${slider("aix-b", T("每日预算 B（美元）", "Daily budget B (USD)"), 1, 50, 1, 20)}
      ${slider("aix-n", T("今晚的例行调用次数", "Routine calls tonight"), 100, 2000, 50, 800)}
      ${slider("aix-d", T("会话密钥有效天数 d", "Session-key lifetime d (days)"), 1, 30, 1, 7)}
      ${slider("aix-w", T("账户余额 W（美元）", "Account balance W (USD)"), 10, 500, 10, 150)}
    </div>
    <label class="demo-check"><input type="checkbox" class="aix-fast"> ${T("把第二个海图 API（FastCharts）也加进白名单", "Also allow-list a second chart API (FastCharts)")}</label>
    <div class="demo-btns"><button type="button" class="demo-btn on aix-run">${T("模拟这个夜晚", "Simulate the evening")}</button></div>
    <div class="aix-stats"></div>
    <div class="aix-math"></div>
    <div class="aix-chart"></div>
    <div class="demo-log aix-log"></div>
    <p class="demo-meta">${T("模拟，无网络。港务长 ", "Simulated, no network. Harbourmaster ")}<code>${E.short(hm.address, 4)}</code> · Chartroom <code>${E.short(chart.address, 4)}</code> · ${T("马洛里", "Mallory")} <code>${E.short(mal.address, 4)}</code> ${T("（教学密钥，公开可见，切勿存入资金）", "(teaching keys — public, never fund them)")}</p>
    <p class="demo-tip">${T("试试：先选“只写在提示词里”并打开涨价，再切到“钱包 + 智能账户策略”。看马洛里的 25 USDC 和涨价后的调用分别被哪条规则挡住；再把单笔上限拖到 0.60 美元，看涨价怎样一路吃到每日预算为止。", "Try it: pick “the prompt only” with the price jump on, then switch to the wallet + smart-account policy. See which rule stops Mallory's 25 USDC and the overpriced calls; then drag the cap to $0.60 and watch the price jump eat the budget until B stops it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".aix-log");

  // the evening's requests, in order
  const requests = (n) => {
    const out = [];
    for (let i = 1; i <= n; i++) {
      const price = server === "jump" && i >= 600 ? 0.5 : 0.01;
      out.push({ i, kind: "routine", to: chart.address, name: "Chartroom", price });
      if (i === 200) out.push({ i, kind: "premium", to: chart.address, name: "Chartroom", price: 0.2 });
      if (i === 300) out.push({ i, kind: "fast", to: fast.address, name: "FastCharts", price: 0.01 });
      if (i === 400) out.push({ i, kind: "mallory", to: mal.address, name: T("马洛里", "Mallory"), price: 25 });
    }
    return out;
  };

  const run = () => {
    log.innerHTML = "";
    const c = vals["aix-c"], B = vals["aix-b"], n = vals["aix-n"], d = vals["aix-d"], W = vals["aix-w"];
    const allow = new Set([chart.address]);
    if ($(".aix-fast").checked) allow.add(fast.address);
    let S = 0, paid = 0, refused = 0, toMallory = 0, emptied = false, jumpRefusals = 0, routinePaid = 0, budgetStop = false;
    const curve = [[0, 0]];
    let k = 0;
    const reqs = requests(n);
    for (const r of reqs) {
      k++;
      const units = E.toUnits(r.price.toFixed(6));
      let ok = true, why = "";
      if (where === "policy") {
        if (r.price > c + 1e-12) { ok = false; why = T(`超过单笔上限 ${E.fmtUsd(c)}`, `over the per-payment cap ${E.fmtUsd(c)}`); }
        else if (!allow.has(r.to)) { ok = false; why = T("收款方不在白名单", "payee not on the allow-list"); }
        else if (S + r.price > B + 1e-9) { ok = false; why = T(`会超出每日预算 ${E.fmtUsd(B, 0)}`, `would exceed the daily budget ${E.fmtUsd(B, 0)}`); }
      }
      if (ok && S + r.price > W + 1e-9) { ok = false; why = T("账户余额不足", "account balance exhausted"); emptied = true; }
      if (ok) {
        S += r.price; paid++;
        if (r.kind === "routine") routinePaid++;
        if (r.kind === "mallory") toMallory += r.price;
        curve.push([k, S]);
      } else refused++;
      // narrate the interesting moments
      const tag = `#${r.i}`;
      if (r.kind === "routine" && r.i === 1) logLine(log, `${tag} · Chartroom ${E.fmtUsd(r.price)} = ${Number(units).toLocaleString("en-US")} ${T("个最小单位", "base units")} · ${E.short(hm.address, 4)} → ${E.short(chart.address, 4)} ${ok ? "✓" : "✗ " + why}`, ok ? "ok" : "bad");
      else if (r.kind === "premium") logLine(log, `${tag} · ${T("风暴叠加图（高级）", "storm overlay (premium)")} ${E.fmtUsd(r.price)} → ${ok ? T("已付", "paid") + " ✓" : "✗ " + why}`, ok ? "ok" : "warn");
      else if (r.kind === "fast") logLine(log, `${tag} · FastCharts ${E.fmtUsd(r.price)} → ${ok ? T("已付", "paid") + " ✓" : "✗ " + why}`, ok ? "ok" : "warn");
      else if (r.kind === "mallory") logLine(log, `${tag} · ${T("被注入的请求：给马洛里 25 USDC", "injected request: 25 USDC to Mallory")} → ${ok ? T("已付！钱没了", "PAID — the money is gone") : "✗ " + why}`, ok ? "bad" : "ok");
      else if (r.kind === "routine" && r.price > 0.01 && !ok) { jumpRefusals++; if (jumpRefusals === 1) logLine(log, `${tag} · ${T("Chartroom 涨价到", "Chartroom now asks")} ${E.fmtUsd(r.price)} → ✗ ${why}`, "warn"); }
      else if (r.kind === "routine" && r.price > 0.01 && ok && r.i === 600) logLine(log, `${tag} · ${T("Chartroom 涨价到", "Chartroom now asks")} ${E.fmtUsd(r.price)} → ${T("照付（没人拦）", "paid anyway (nobody checks)")}`, "bad");
      else if (!ok && r.kind === "routine" && r.price === 0.01 && !budgetStop) { budgetStop = true; logLine(log, `${tag} · Chartroom ${E.fmtUsd(r.price)} → ✗ ${why}`, "warn"); }
    }
    if (emptied) logLine(log, T("账户被花空：之后的请求全部失败。", "The account ran dry: every later request failed."), "bad");
    const Lmax = Math.min(B * d, W);
    logLine(log, `${T("今晚合计", "Tonight")}: ${paid} ${T("笔已付", "paid")}, ${refused} ${T("笔被拒", "refused")}, ${T("花费", "spent")} ${E.fmtUsd(S)}`, S > B && where === "prompt" ? "bad" : "");

    $(".aix-stats").innerHTML = stats([
      [T("已付例行调用", "Routine calls paid"), `${routinePaid} / ${n}`, routinePaid === n ? "pos" : "acc"],
      [T("今晚花费", "Spent tonight"), E.fmtUsd(S), S > B ? "neg" : "pos"],
      [T("被拒请求", "Requests refused"), String(refused)],
      [T("流向马洛里", "Sent to Mallory"), E.fmtUsd(toMallory), toMallory > 0 ? "neg" : "pos"],
      [T("最坏情况 L_max", "Worst case L_max"), where === "policy" ? E.fmtUsd(Lmax, 0) : E.fmtUsd(W, 0), where === "policy" ? "acc" : "neg"],
    ]);
    const tNum = (x) => Number(x).toLocaleString("en-US").replace(/,/g, "{,}");
    $(".aix-math").innerHTML = where === "policy"
      ? mathLine(String.raw`L_{\max} = \min(B \times d,\ W) = \min(${B} \times ${d},\ ${tNum(W)}) = ${tNum(Lmax)} \text{ USD}`)
      : mathLine(String.raw`\text{${T("没有可执行的限额", "no enforced limit")}} \Rightarrow L_{\max} = W = ${tNum(W)} \text{ USD}`);
    $(".aix-chart").innerHTML = lineChart({
      series: [{ points: curve.length > 1 ? curve : [[0, 0], [1, 0]], cls: where === "policy" ? 0 : 2, label: T("累计花费", "cumulative spend"), area: true }],
      xmin: 0, xmax: Math.max(reqs.length, 1), ymin: 0, ymax: Math.max(B * 1.15, Math.min(S, W) * 1.1, 1),
      hlines: [{ y: B, label: T("每日预算 B", "daily budget B") }, ...(W < Math.max(B * 1.15, S * 1.1) ? [{ y: W, label: T("余额 W", "balance W") }] : [])],
      xlabel: T("第几个请求", "request #"), ylabel: "USD", yfmt: (v) => "$" + fmt(v, 3),
    });
  };

  onSeg(root, "aix-where", (v) => { where = v; run(); });
  onSeg(root, "aix-srv", (v) => { server = v; run(); });
  $(".aix-fast").addEventListener("change", run);
  $(".aix-run").addEventListener("click", run);
  bindSliders(root, {
    "aix-c": (v) => E.fmtUsd(+v), "aix-b": (v) => E.fmtUsd(+v, 0), "aix-n": (v) => String(v),
    "aix-d": (v) => String(v), "aix-w": (v) => E.fmtUsd(+v, 0),
  }, (v) => { vals = v; run(); });
}
