// appchains — "contract, app-rollup or app-chain?" A transparent teaching heuristic: answer six questions, see how
// five deployment options score, and which red flags fire. Security of self-secured chains uses _defi.costToAttack.
// Not advice: the weights are visible in the table so you can argue with them.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, barChart, fmt, esc } from "./_viz.js";

const OPTS = [
  { id: "l2", en: "Contracts on an existing L2 (e.g. Base)", zh: "在现有 L2 上部署合约（如 Base）", self: false },
  { id: "rollup", en: "Your own app-rollup (OP Stack / Arbitrum chain)", zh: "自己的应用 Rollup（OP Stack / Arbitrum 链）", self: false },
  { id: "cosmos", en: "Cosmos SDK app-chain (own validators, IBC)", zh: "Cosmos SDK 应用链（自有验证者，IBC）", self: true },
  { id: "polkadot", en: "Polkadot rollup (buy coretime)", zh: "Polkadot rollup（购买 coretime）", self: false },
  { id: "avax", en: "Avalanche L1 (own validators)", zh: "Avalanche L1（自有验证者）", self: true },
];
// points per answer, in OPTS order: [l2, rollup, cosmos, polkadot, avax]
const W = {
  custom: { yes: [-3, 1, 3, 2, 2], no: [2, -1, -1, -1, -1] },
  comp: { yes: [3, 1, -2, -2, -2], no: [0, 0, 0, 0, 0] },
  load: { low: [2, -1, -2, -1, -2], med: [1, 1, 0, 0, 0], high: [-1, 2, 2, 1, 2] },
  ops: { yes: [0, 0, 0, 0, 0], no: [2, -1, -3, -2, -3] },
  control: { yes: [-2, 2, 2, 1, 2], no: [0, 0, 0, 0, 0] },
};
const PRESETS = {
  harbor: { custom: "no", comp: "yes", load: "low", ops: "no", control: "no", stake: Math.log10(600000), value: 6 },
  dex: { custom: "yes", comp: "no", load: "high", ops: "yes", control: "no", stake: Math.log10(5e8), value: 8 },
  broker: { custom: "no", comp: "yes", load: "high", ops: "yes", control: "yes", stake: 6, value: 9 },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let a = { ...PRESETS.harbor };
  const q = (id, zh, e, opts) => `<div class="demo-row"><span class="demo-label">${T(zh, e)}</span>${seg("apc-" + id, opts, a[id])}</div>`;
  const yn = [["yes", T("是", "yes")], ["no", T("否", "no")]];
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("合约、应用 Rollup 还是应用链？一个透明的决策工具", "Contract, app-rollup or app-chain? A transparent decision tool")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>${seg("apc-pre", [["harbor", T("今天的 Harbor", "Harbor today")], ["dex", T("订单簿交易所（dYdX 式）", "Order-book exchange (dYdX-style)")], ["broker", T("代币化股票券商（Robinhood 式）", "Tokenized-stock broker (Robinhood-style)")]], "harbor")}</div>
    <div class="apc-q"></div>
    <div class="demo-grid">
      ${slider("apc-stake", T("你的代币能吸引到的质押（美元）", "Stake your own token could attract (USD)"), 4, 10, 0.1, a.stake)}
      ${slider("apc-value", T("要保护的价值（美元）", "Value to protect (USD)"), 4, 10, 0.1, a.value)}
    </div>
    <div class="apc-stats"></div>
    <div class="apc-chart"></div>
    <div class="apc-table"></div>
    <p class="demo-meta">${T("这是教学用的启发式打分，不是建议；每个答案加减多少分都写在表里，你可以不同意。", "A teaching heuristic, not advice; the points each answer adds or subtracts are shown in the table, so you can disagree with them.")}</p>
    <p class="demo-tip">${T("试试三个预设：今天的 Harbor 适合留在 L2 上写合约；需要自定义撮合的交易所倾向自己的链；要控制谁能交易、又要以太坊结算的券商倾向自己的 Rollup。再把质押拖小，看自保安全的链亮起红灯。", "Try the three presets: Harbor today belongs in contracts on an L2; an exchange that needs custom matching leans to its own chain; a broker that needs control plus Ethereum settlement leans to its own rollup. Then drag the stake down and watch the self-secured chains light up red.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const drawQ = () => {
    $(".apc-q").innerHTML =
      q("custom", "需要自定义执行或手续费规则吗（内存撮合、免 Gas 的游戏动作）？", "Need custom execution or fee rules (in-memory matching, gasless game moves)?", yn) +
      q("comp", "需要和以太坊 DeFi 在同一区块里原子组合吗？", "Need atomic, same-block composability with Ethereum DeFi?", yn) +
      q("load", "预期负载", "Expected load", [["low", T("低（< 10 笔/秒）", "low (< 10 tx/s)")], ["med", T("中（约 100 笔/秒）", "medium (~100 tx/s)")], ["high", T("高（1,000+ 笔/秒）", "high (1,000+ tx/s)")]]) +
      q("ops", "团队能 7×24 运维节点吗？", "Can your team run nodes 24/7?", yn) +
      q("control", "需要控制谁能交易（许可、合规过滤）吗？", "Need control over who can transact (permissioning, compliance filters)?", yn);
    for (const id of ["custom", "comp", "load", "ops", "control"]) onSeg(root, "apc-" + id, (v) => { a[id] = v; draw(); });
  };
  let sv = {};
  const draw = () => {
    const stake = 10 ** (sv["apc-stake"] ?? a.stake), value = 10 ** (sv["apc-value"] ?? a.value);
    const halt = D.costToAttack({ totalStake: stake, fraction: 1 / 3, price: 1 }).usd;
    const rows = OPTS.map((o, i) => {
      const parts = [["custom", W.custom[a.custom][i]], ["comp", W.comp[a.comp][i]], ["load", W.load[a.load][i]], ["ops", W.ops[a.ops][i]], ["control", W.control[a.control][i]]];
      let sec = 0; const flags = [];
      if (o.self) {
        if (halt < value) { sec = -3; flags.push(T(`停摆只需约 $${fmt(halt)}，低于要保护的 $${fmt(value)}`, `halting it costs ~$${fmt(halt)}, less than the $${fmt(value)} at stake`)); }
        else if (halt < 3 * value) { sec = -1; flags.push(T(`安全余量薄：停摆成本约 $${fmt(halt)}`, `thin margin: halting costs ~$${fmt(halt)}`)); }
        flags.push(T("流动性与用户要靠跨链桥引入", "liquidity and users must be bridged in"));
      }
      if (o.id === "l2") flags.push(T("共享区块空间：别人的热潮会推高你的费用", "shared blockspace: someone else's frenzy raises your fees"));
      if (o.id === "rollup") flags.push(T("排序器由你运行；到 Stage 1 之前用户要信任你的升级密钥", "you run the sequencer; until Stage 1 users trust your upgrade keys"));
      if (o.id === "polkadot") flags.push(T("安全来自 Polkadot 验证者；coretime 按区域或按需购买", "security from Polkadot validators; coretime bought in bulk or on demand"));
      if (o.id === "avax") flags.push(T("每个验证者持续付 P-Chain 费（≥ 512 nAVAX/秒，约 1.33 AVAX/月）", "each validator pays a continuous P-Chain fee (≥ 512 nAVAX/s, ~1.33 AVAX/month)"));
      if (o.id === "cosmos") flags.push(T("IBC 轻客户端互通；即时最终性（CometBFT）", "IBC light-client interop; instant finality (CometBFT)"));
      const score = parts.reduce((s, p) => s + p[1], 0) + sec;
      return { o, parts, sec, score, flags };
    });
    const best = rows.slice().sort((x, y) => y.score - x.score)[0];
    $(".apc-stats").innerHTML = stats([
      [T("得分最高", "Top score"), esc(T(best.o.zh, best.o.en)), "acc"],
      [T("自有验证者链：停摆成本（1/3 质押）", "Own-validator chain: cost to halt (1/3 of stake)"), "$" + fmt(halt), halt < value ? "neg" : "pos"],
      [T("要保护的价值", "Value to protect"), "$" + fmt(value), ""],
    ]);
    $(".apc-chart").innerHTML = barChart({ bars: rows.map((r) => ({ label: T(["L2 合约", "应用 Rollup", "Cosmos", "Polkadot", "Avalanche"][OPTS.indexOf(r.o)], ["L2 contracts", "app-rollup", "Cosmos", "Polkadot", "Avalanche"][OPTS.indexOf(r.o)]), value: r.score, cls: r === best ? 3 : r.score < 0 ? 2 : 1 })), yfmt: (x) => fmt(x) });
    const head = [T("方案", "Option"), T("定制", "custom"), T("组合", "compose"), T("负载", "load"), T("运维", "ops"), T("控制", "control"), T("安全", "security"), T("合计", "total")];
    $(".apc-table").innerHTML = `<table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr${r === best ? ' class="hl"' : ""}><td>${esc(T(r.o.zh, r.o.en))}<br><small>${r.flags.map(esc).join(" · ")}</small></td>${r.parts.map((p) => `<td>${p[1] > 0 ? "+" : ""}${p[1]}</td>`).join("")}<td>${r.sec}</td><td><b>${r.score}</b></td></tr>`).join("")}</table>`;
  };
  const setSlider = (id, v) => { const el = root.querySelector("#" + id); if (el) el.value = v; };
  drawQ();
  const rerun = bindSliders(root, { "apc-stake": (v) => "$" + fmt(10 ** v), "apc-value": (v) => "$" + fmt(10 ** v) }, (v) => { sv = v; draw(); });
  onSeg(root, "apc-pre", (v) => { a = { ...PRESETS[v] }; setSlider("apc-stake", a.stake); setSlider("apc-value", a.value); drawQ(); rerun(); });
}
