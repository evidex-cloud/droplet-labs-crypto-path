// tron — what does one USDT transfer cost? TRON (burn TRX for energy, staked energy, or a GasFree relayer)
// vs Ethereum L1 vs Base vs Solana. Inputs are dated (facts, Sept 2026) and every price is illustrative.
//   TRON: ~65,000 energy to an existing holder, ~130,000 to an empty address; 100 sun per energy (since 2025-08-29);
//         ~0.3 KB of bandwidth (600 free per day), 1,000 sun per byte when burned; 1 TRX = 1,000,000 sun.
//   EVM: ~45,000 gas (existing holder) / ~62,000 gas (new holder: a zero-to-nonzero SSTORE costs 20,000 instead of 2,900).
//   Solana: 5,000 lamports per signature; a new holder needs a token account (rent deposit 1,488,440 lamports, refundable).
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters } from "./_viz.js";

export const TRON_FACTS = { energyExisting: 65000, energyNew: 130000, sunPerEnergy: 100, sunPerByte: 1000, bandwidthBytes: 300, freeBandwidth: 600, totalEnergy: 180e9, gasFreeUsdt: 1 };
export const EVM_GAS = { existing: 45000, new: 62000 };
const ETH_USD = 2700, SOL_USD = 125; // illustrative (Sept 2026 levels)
const L1 = { quiet: { base: 0.064, tip: 0.035 }, month: { base: 0.197, tip: 0.035 }, peak: { base: 50, tip: 2 } };

export function tronCost({ recipient = "existing", mode = "burn", bandwidthFree = true, trxUsd }) {
  const F = TRON_FACTS, energy = recipient === "new" ? F.energyNew : F.energyExisting;
  const bwTrx = bandwidthFree ? 0 : (F.bandwidthBytes * F.sunPerByte) / 1e6;
  if (mode === "gasfree") return { energy, trx: 0, usd: F.gasFreeUsdt, note: "gasfree" };
  const energyTrx = mode === "stake" ? 0 : (energy * F.sunPerEnergy) / 1e6;
  const trx = energyTrx + bwTrx;
  return { energy, energyTrx, bwTrx, trx, usd: trx * trxUsd, stakeShare: energy / F.totalEnergy };
}

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let recipient = "existing", mode = "burn", regime = "quiet", vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一笔 USDT 转账要多少钱？TRON vs 以太坊 L1 vs Base vs Solana", "What does one USDT transfer cost? TRON vs Ethereum L1 vs Base vs Solana")}</div>
    <p class="demo-meta">${T("输入来自 2026 年 9 月的事实表；ETH 2,700 美元、SOL 125 美元为示意价格；TRX 价格请自己设（默认 0.27 美元＝Tron Inc. 2025 年 6 月那笔交易的隐含价，仅作示意）。Gas 与能量为近似值。", "Inputs from the September 2026 fact sheets; ETH $2,700 and SOL $125 are illustrative; set the TRX price yourself (default $0.27 = the price implied by Tron Inc.'s June 2025 deal, illustrative only). Gas and energy figures are approximate.")}</p>
    <div class="demo-row"><span class="demo-label">${T("收款方", "Recipient")}</span>
      ${seg("tr-rc", [["existing", T("已持有 USDT", "already holds USDT")], ["new", T("从没持有过（新存储）", "never held USDT (new storage)")]], recipient)}</div>
    <div class="demo-row"><span class="demo-label">${T("TRON 上怎么付", "How you pay on TRON")}</span>
      ${seg("tr-md", [["burn", T("燃烧 TRX 换能量", "burn TRX for energy")], ["stake", T("用质押得来的能量", "use staked energy")], ["gasfree", T("GasFree（付约 1 USDT）", "GasFree (pay ~1 USDT)")]], mode)}</div>
    <div class="demo-row"><span class="demo-label">${T("以太坊 L1 的费用环境", "Ethereum L1 fee regime")}</span>
      ${seg("tr-l1", [["quiet", T("2026 年 9 月平静日", "quiet day, Sept 2026")], ["month", T("近 30 天均值", "30-day average")], ["peak", T("2021/2024 高峰（50 gwei）", "2021/2024 peak (50 gwei)")]], regime)}</div>
    <div class="demo-grid">
      ${slider("tr-px", T("TRX 价格（示意，自己设）", "TRX price (illustrative, your choice)"), 0.05, 1, 0.01, 0.27)}
      ${slider("tr-bw", T("今天已用掉的免费带宽（字节）", "Free bandwidth already used today (bytes)"), 0, 600, 50, 0)}
    </div>
    <div class="tr-stats"></div>
    <div class="tr-math"></div>
    <div class="demo-label">${T("每笔转账的美元成本（条形按对数刻度）", "USD cost per transfer (bars on a log scale)")}</div>
    <div class="tr-bars"></div>
    <p class="demo-out-sm tr-notes"></p>
    <p class="demo-tip">${T("看什么：在 2026 年的平静日，燃烧 TRX 的 TRON 转账（约 6.5 TRX，还要烧带宽时约 6.8）比以太坊 L1 还贵；TRON 的优势来自质押能量、交易所支持，以及 2021–2024 年那几轮高 Gas 留下的习惯。把 L1 切到“高峰”，就看到当年 USDT 为什么搬家。", "What to notice: on a quiet 2026 day a burn-paid TRON transfer (about 6.5 TRX, 6.8 if bandwidth must be burned too) costs more than Ethereum L1; TRON's edge comes from staked energy, exchange support, and the habits formed during the high-gas years of 2021–2024. Switch L1 to “peak” to see why USDT moved in the first place.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const px = vals["tr-px"], bwLeft = TRON_FACTS.freeBandwidth - vals["tr-bw"];
    const bandwidthFree = bwLeft >= TRON_FACTS.bandwidthBytes;
    const t = tronCost({ recipient, mode, bandwidthFree, trxUsd: px });
    const gas = EVM_GAS[recipient], R = L1[regime];
    const l1 = gas * (R.base + R.tip) * 1e-9 * ETH_USD;
    const base = gas * 0.006 * 1e-9 * ETH_USD;
    const solFee = (5000 / 1e9) * SOL_USD, solRent = recipient === "new" ? (1488440 / 1e9) * SOL_USD : 0;
    const tronLabel = { burn: T("TRON（燃烧）", "TRON (burn)"), stake: T("TRON（质押能量）", "TRON (staked)"), gasfree: "TRON (GasFree)" }[mode];
    const rows = [
      [tronLabel, t.usd, 0, mode === "gasfree" ? T("约 1 USDT 服务费", "about 1 USDT service fee")
        : mode === "stake" ? T(`不烧 TRX；每天一笔需占全网能量质押约 1/${Math.round(1 / t.stakeShare).toLocaleString("en-US")}`, `no TRX burned; one transfer a day needs about 1/${Math.round(1 / t.stakeShare).toLocaleString("en-US")} of all energy stake`)
        : `${t.trx.toFixed(2)} TRX`],
      [T("以太坊 L1", "Ethereum L1"), l1, 1, `${(gas / 1000).toFixed(0)}k gas × ${(R.base + R.tip).toFixed(3)} gwei`],
      ["Base", base, 3, `${(gas / 1000).toFixed(0)}k gas × 0.006 gwei`],
      [T("Solana（手续费）", "Solana (fee)"), solFee, 4, "5,000 lamports"],
    ];
    if (solRent) rows.push([T("Solana（新代币账户押金，可退）", "Solana (new token-account deposit, refundable)"), solRent, 5, "1,488,440 lamports"]);
    const lo = 1e-4, hi = 20, w = (v) => Math.max(0.02, (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)));
    const usd = (v) => (v === 0 ? "$0" : v >= 0.01 ? "$" + v.toFixed(v >= 1 ? 2 : 3) : "$" + v.toPrecision(2));
    $(".tr-bars").innerHTML = meters(rows.map(([l, v, c]) => [l, w(v), 1, c, usd(v)]));
    $(".tr-notes").innerHTML = rows.map(([l, , , note]) => `${l}${T("：", ": ")}${note}`).join(T("；", " · "));
    $(".tr-stats").innerHTML = stats([
      [T("TRON 需要的能量", "Energy on TRON"), `${t.energy.toLocaleString("en-US")}`],
      [T("TRON 烧掉", "TRX burned"), mode === "gasfree" ? "0" : `${t.trx.toFixed(2)} TRX`, "neg"],
      [T("萨姆 25 USDT 通行证的手续费占比（TRON）", "Fee share of Sam's 25 USDT pass (TRON)"), `${((t.usd / 25) * 100).toFixed(2)}%`],
      [T("同一笔在 Base 上", "Same on Base"), `${((base / 25) * 100).toFixed(4)}%`, "pos"],
    ]);
    const e = t.energy.toLocaleString("en-US").replace(/,/g, "{,}");
    let m;
    if (mode === "burn") m = String.raw`\begin{aligned} \text{TRX} &= \frac{${e} \times 100 + ${bandwidthFree ? 0 : "300 \\times 1{,}000"}}{10^{6}} = ${t.trx.toFixed(2)} \\[6pt] ${t.trx.toFixed(2)} \times \$${px.toFixed(2)} &= \$${t.usd.toFixed(2)} \end{aligned}`;
    else if (mode === "stake") m = String.raw`\begin{aligned} \frac{E}{E_{\text{${T("全网", "total")}}}} &= \frac{${e}}{1.8 \times 10^{11}} = ${(t.stakeShare * 1e6).toFixed(3)} \times 10^{-6} \\[6pt] &\approx \tfrac{1}{${Math.round(1 / t.stakeShare).toLocaleString("en-US").replace(/,/g, "{,}")}} \end{aligned}`;
    else m = String.raw`\begin{aligned} &\text{${T("代付方替你燃烧 TRX，", "a relayer burns the TRX for you")}} \\ &\text{${T("向你收", "and charges")}} \approx 1\ \text{USDT} \end{aligned}`;
    $(".tr-math").innerHTML = mathLine(m);
  };
  bindSliders(root, { "tr-px": (v) => "$" + (+v).toFixed(2), "tr-bw": (v) => String(v) }, (v) => { vals = v; draw(); });
  onSeg(root, "tr-rc", (v) => { recipient = v; draw(); });
  onSeg(root, "tr-md", (v) => { mode = v; draw(); });
  onSeg(root, "tr-l1", (v) => { regime = v; draw(); });
}
