// solana — fee & compute-unit calculator plus the clock: slot time → epoch length, leader turn, finality depth,
// blockhash expiry, and a stake-weighted leader schedule (4 slots per leader) for a toy validator set.
// Fee rules (Sept 2026): 5,000 lamports per signature (50% burned, 50% to the leader) + ceil(price × limit / 1e6)
// priority fee in lamports (100% to the leader since SIMD-0096). The schedule is simulated, no network.
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, fmt } from "./_viz.js";

const SOL_USD = 125; // illustrative (course standard), not a forecast
const PRESETS = {
  quiet: { s: 1, L: 20000, mu: 10000 },
  busy: { s: 1, L: 20000, mu: 1000000 },
  over: { s: 1, L: 200000, mu: 1000000 },
  big: { s: 3, L: 1400000, mu: 50000 },
};
const VALIDATORS = [["V1", 22], ["V2", 18], ["V3", 14], ["V4", 12], ["V5", 10], ["V6", 9], ["V7", 8], ["V8", 7]];
const VCLS = ["fx-hl", "fx-blue", "fx-ok", "fx-btc", "fx-gold", "fx-bad", "fx-box", "fx-box2"];
const nice = (x) => Number(x.toPrecision(2)); // log sliders snap to their step: show 20,000 rather than 19,999
const SLOTS = { 400: { live: ["2020 年至 2026 年 8 月", "2020 to August 2026"] }, 350: { live: ["2026 年 8 月 19 日", "August 19, 2026"] }, 300: { live: ["2026 年 8 月 26 日", "August 26, 2026"] }, 250: { live: ["2026 年 9 月 16 日", "September 16, 2026"] }, 200: { live: null } };

function schedule(seed, windows) {
  const r = E.rng(seed), tot = VALIDATORS.reduce((a, v) => a + v[1], 0), out = [];
  for (let w = 0; w < windows; w++) { let x = r() * tot, j = 0; while (j < VALIDATORS.length - 1 && x > VALIDATORS[j][1]) { x -= VALIDATORS[j][1]; j++; } out.push(j); }
  return out;
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let fv = {}, slotMs = 250, seed = 11;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Solana 手续费、计算单元与时钟", "Solana fees, compute units and the clock")}</div>
    <div class="demo-block">
      <div class="demo-label">${T("① 手续费计算器", "① Fee calculator")}</div>
      <div class="demo-row">${seg("sol-pre", [["quiet", T("平静日的转账", "quiet-day transfer")], ["busy", T("热点池子旁", "busy pool")], ["over", T("上限多要 10 倍", "10× limit requested")], ["big", T("3 个签名的大交易", "big 3-signature tx")]], "quiet")}</div>
      <div class="demo-grid">
        ${slider("sol-s", T("签名数 s", "Signatures s"), 1, 8, 1, 1)}
        ${slider("sol-L", T("请求的计算单元上限 L（对数）", "Requested compute limit L (log)"), 3, 6.146, 0.001, Math.log10(20000))}
        ${slider("sol-mu", T("计算单元价格 μ（微 lamport，对数）", "Compute-unit price μ (micro-lamports, log)"), 0, 7, 0.01, 4)}
      </div>
      <div class="sol-stats"></div>
      <div class="sol-math"></div>
      <div class="sol-meters"></div>
      <p class="demo-meta">${T("美元换算按示意价 1 SOL = 125 美元，不是预测。基础费一半燃烧、一半归领导者；优先费自 2025 年 2 月起全部归领导者。优先费按“请求的上限”收，不按实际用量。", "Dollar figures use an illustrative 1 SOL = $125, not a forecast. Half the base fee is burned and half goes to the leader; the priority fee has gone entirely to the leader since February 2025. The priority fee is charged on the requested limit, not on what the transaction uses.")}</p>
    </div>
    <div class="demo-block">
      <div class="demo-label">${T("② 时钟与领导者排班", "② The clock and the leader schedule")}</div>
      <div class="demo-row">${seg("sol-slot", Object.keys(SLOTS).reverse().map((k) => [k, `${k} ms`]), "250")}
        <button type="button" class="demo-btn sol-new">${T("新纪元（重新抽排班）", "New epoch (redraw schedule)")}</button></div>
      <div class="sol-clock"></div>
      <div class="chart sol-sched"></div>
      <div class="sol-share"></div>
    </div>
    <p class="demo-tip">${T("试试：先点“热点池子旁”，再点“上限多要 10 倍”——同样的价格，只因为请求的上限多要了，优先费就涨了 10 倍。然后把插槽从 400 毫秒切到 250 毫秒，看最终性和纪元长度怎样跟着缩短。", "Try it: pick “busy pool”, then “10× limit requested” — same price, but the priority fee is ten times higher only because the requested limit is. Then switch the slot from 400 ms to 250 ms and watch finality and the epoch shrink with it.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const fee = () => {
    const s = fv["sol-s"], L = Math.min(1400000, nice(10 ** fv["sol-L"])), mu = fv["sol-mu"] <= 0 ? 0 : nice(10 ** fv["sol-mu"]);
    const base = s * 5000, prio = Math.ceil((mu * L) / 1e6), total = base + prio;
    const burned = base / 2, leader = base / 2 + prio;
    const sol = total / E.SOLANA.lamportsPerSol;
    $(".sol-stats").innerHTML = stats([
      [T("基础费", "Base fee"), `${E.fmtNum(base)} lamports`],
      [T("优先费", "Priority fee"), `${E.fmtNum(prio)} lamports`],
      [T("合计", "Total"), `${E.fmtNum(total)} lamports`, "acc"],
      ["SOL", sol.toFixed(9).replace(/0+$/, "").replace(/\.$/, "")],
      [T("示意美元", "Illustrative USD"), "$" + (sol * SOL_USD).toFixed(5)],
    ]);
    $(".sol-math").innerHTML = mathLine(String.raw`\begin{aligned} \text{${T("手续费", "fee")}} &= ${s} \times 5{,}000 + \left\lceil \frac{${E.fmtNum(mu).replace(/,/g, "{,}")} \times ${E.fmtNum(L).replace(/,/g, "{,}")}}{10^{6}} \right\rceil \\ &= ${E.fmtNum(total).replace(/,/g, "{,}")} \text{ lamports} \end{aligned}`);
    $(".sol-meters").innerHTML = meters([
      [T("燃烧", "Burned"), burned, total, 2, `${E.fmtNum(burned)} (${((burned / total) * 100).toFixed(1)}%)`],
      [T("归领导者", "To the leader"), leader, total, 0, `${E.fmtNum(leader)} (${((leader / total) * 100).toFixed(1)}%)`],
    ]);
  };
  const runFee = bindSliders(root, {
    "sol-s": (v) => String(v),
    "sol-L": (v) => E.fmtNum(Math.min(1400000, nice(10 ** v))),
    "sol-mu": (v) => (v <= 0 ? "0" : E.fmtNum(nice(10 ** v))),
  }, (v) => { fv = v; fee(); });
  onSeg(root, "sol-pre", (k) => {
    const p = PRESETS[k];
    $("#sol-s").value = p.s; $("#sol-L").value = Math.log10(p.L); $("#sol-mu").value = Math.log10(p.mu);
    runFee();
  });

  const clock = () => {
    const t = slotMs / 1000, live = SLOTS[slotMs].live;
    const epochH = (432000 * t) / 3600;
    $(".sol-clock").innerHTML = stats([
      [T("每秒插槽数", "Slots per second"), fmt(1 / t, 3)],
      [T("一个领导者的回合", "One leader's turn"), `${(4 * t).toFixed(2)} s`],
      [T("纪元长度", "Epoch length"), `${epochH.toFixed(1)} h`],
      [T("Tower BFT 最终性（32 个插槽）", "Tower BFT finality (32 slots)"), `${(32 * t).toFixed(1)} s`, "acc"],
      [T("最近区块哈希有效期（150 个插槽）", "Blockhash valid (150 slots)"), `${(150 * t).toFixed(1)} s`],
    ]) + `<p class="demo-meta">${live ? T("主网启用：", "Live on mainnet: ") + T(live[0], live[1]) + T("。", ".") : T("截至 2026 年 9 月 27 日尚未启用。", "Not activated as of September 27, 2026.")} ${T("对比：Alpenglow 的目标是中位数约 150 毫秒最终性（测试网，尚未上主网）。", "For comparison, Alpenglow targets about 150 ms median finality (testnet, not yet on mainnet).")}</p>`;
    const sched = schedule(seed, 12), W = 660, cw = W / 48;
    let g = "";
    for (let i = 0; i < 48; i++) {
      const v = sched[Math.floor(i / 4)], x = 10 + i * cw;
      g += `<rect x="${x.toFixed(1)}" y="22" width="${(cw - 2).toFixed(1)}" height="30" rx="3" class="${VCLS[v]}"/>`;
      if (i % 4 === 0) g += `<text x="${(x + cw * 2 - 1).toFixed(1)}" y="68" text-anchor="middle" class="fx-t-sm">${VALIDATORS[v][0]}</text>`;
    }
    g += `<rect x="9" y="19" width="${(cw * 8).toFixed(1)}" height="36" rx="4" fill="none" class="fx-line-hl"/>`;
    g += `<text x="10" y="13" class="fx-t-hl">${T("交易经 Gulf Stream 直接送到这两个领导者", "Gulf Stream forwards to these two leaders")}</text>`;
    g += `<text x="${W + 10}" y="86" text-anchor="end" class="fx-t-sm">${T("接下来 48 个插槽", "next 48 slots")} = ${(48 * t).toFixed(1)} s</text>`;
    $(".sol-sched").innerHTML = `<svg viewBox="0 0 ${W + 20} 92" role="img">${g}</svg>`;
    // one whole epoch: slot share vs stake share
    const full = schedule(seed + 1, 108000), cnt = new Array(VALIDATORS.length).fill(0);
    for (const v of full) cnt[v] += 4;
    const tot = VALIDATORS.reduce((a, v) => a + v[1], 0);
    $(".sol-share").innerHTML = `<table><thead><tr><th>${T("验证者", "Validator")}</th><th>${T("质押占比", "Stake share")}</th><th>${T("整个纪元里分到的插槽", "Slots led in a full epoch")}</th></tr></thead><tbody>${VALIDATORS.map(([n, st], i) => `<tr${i === 0 ? ' class="hl"' : ""}><td>${n}</td><td>${((st / tot) * 100).toFixed(0)}%</td><td>${E.fmtNum(cnt[i])} (${((cnt[i] / 432000) * 100).toFixed(1)}%)</td></tr>`).join("")}</tbody></table><p class="demo-meta">${T("玩具验证者集合；真实排班由每个纪元的质押快照和链上种子决定。", "Toy validator set; the real schedule comes from each epoch's stake snapshot and an on-chain seed.")}</p>`;
  };
  onSeg(root, "sol-slot", (v) => { slotMs = +v; clock(); });
  $(".sol-new").addEventListener("click", () => { seed += 7; clock(); });
  clock();
}
