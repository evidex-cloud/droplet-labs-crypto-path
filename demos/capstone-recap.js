// capstone-recap — the recap card: the five formulas Harbor's launch runs on, each with live inputs and the engine's answer.
// FDV and market cap (supply-emissions), the constant-product swap (amm), the health factor (lending), the Governor's quorum
// test (daos) and the EIP-1559 fee (gas-eip1559). Defaults are the course's standard numbers; prices are illustrative.
import * as D from "./_defi.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const n = (x, d = 0) => Number(x).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const t = (x, d = 0) => n(x, d).replace(/,/g, "{,}");
  const usd = (x, d = 2) => "$" + n(x, d);
  let card = "fdv";

  const CARDS = {
    fdv: { label: T("FDV 与市值", "FDV and market cap"), sliders: [["rc-p", T("HBR 价格（美元，示意）", "HBR price ($, illustrative)"), 0.005, 0.1, 0.001, 0.02], ["rc-m", T("TGE 之后第几个月", "Months after TGE"), 0, 48, 1, 0]] },
    swap: { label: T("x · y = k 兑换", "x · y = k swap"), sliders: [["rc-in", T("萨姆投入的 USDC", "USDC Sam puts in"), 100, 20000, 100, 1000]] },
    hf: { label: T("健康因子", "Health factor"), sliders: [["rc-eth", T("ETH 价格（美元，示意）", "ETH price ($, illustrative)"), 1000, 4000, 10, 2700], ["rc-debt", T("借款（USDC）", "Debt (USDC)"), 5000, 25000, 500, 15000]] },
    quorum: { label: T("法定人数", "Quorum"), sliders: [["rc-for", T("赞成（百万 HBR）", "For (million HBR)"), 0, 10, 0.1, 5.2], ["rc-ag", T("反对（百万 HBR）", "Against (million HBR)"), 0, 10, 0.1, 1.1], ["rc-ab", T("弃权（百万 HBR）", "Abstain (million HBR)"), 0, 5, 0.1, 0.3]] },
    fee: { label: T("手续费", "Fee"), sliders: [["rc-g", T("实际消耗 Gas", "Gas used"), 21000, 200000, 1000, 21000], ["rc-b", T("基础费 b（gwei）", "Base fee b (gwei)"), 0.001, 0.2, 0.001, 0.005], ["rc-tip", T("小费 τ（gwei）", "Tip τ (gwei)"), 0, 0.05, 0.001, 0.001]] },
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("复习卡：Harbor 上线靠的五个公式", "Recap card: the five formulas Harbor's launch runs on")}</div>
    ${seg("rc-card", Object.keys(CARDS).map((k) => [k, CARDS[k].label]), card)}
    <div class="demo-grid rc-sl"></div>
    <div class="rc-stats"></div>
    <div class="rc-math"></div>
    <p class="demo-tip">${T("试试：每张卡的默认值都是课程里的标准数字。把 ETH 拖到 1,818 美元，看健康因子掉到 1；把赞成票拖到 3.7M 以下，看提案失败；把基础费拖到 0.064 gwei，就是 2026 年 9 月以太坊 L1 的中位数。", "Try it: every card starts at the course's standard numbers. Drag ETH to $1,818 and watch the health factor reach 1; drag For below 3.7M and the proposal fails; set the base fee to 0.064 gwei, the median on Ethereum L1 in September 2026.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const compute = (v) => {
    if (card === "fdv") {
      const P = v["rc-p"], m = v["rc-m"], circ = D.circulatingSupply(D.HARBOR.allocations, m).total;
      return { s: [[T("FDV", "FDV"), usd(D.fdv(P, 1e8), 0), "acc"], [T(`第 ${m} 个月流通`, `Circulating, month ${m}`), n(circ) + " HBR", ""], [T("市值", "Market cap"), usd(D.marketCap(P, circ), 0), "acc"], [T("流通比例", "Float"), (circ / 1e6).toFixed(2) + "%", ""]],
        m: String.raw`\mathrm{FDV} = ${P.toFixed(3)} \times 10^{8} = \$${t(P * 1e8)}, \qquad \mathrm{MC} = ${P.toFixed(3)} \times ${t(circ)} = \$${t(P * circ)}` };
    }
    if (card === "swap") {
      const dx = v["rc-in"], s = D.cpSwap(D.HARBOR.pool, dx, "yToX");
      return { s: [[T("得到 HBR", "HBR out"), n(s.out, 2), "acc"], [T("均价", "Average price"), usd(s.execPrice, 5), ""], [T("价格冲击", "Price impact"), (s.priceImpact * 100).toFixed(2) + "%", s.priceImpact > 0.05 ? "neg" : "pos"], [T("成交后现价", "Spot after"), usd(s.spotAfter, 5), ""]],
        m: String.raw`\Delta y = \frac{y\,\Delta x\,(1-f)}{x + \Delta x\,(1-f)} = \frac{5{,}000{,}000 \times ${t(dx)} \times 0.997}{100{,}000 + ${t(dx)} \times 0.997} = ${t(s.out, 2)}` };
    }
    if (card === "hf") {
      const P = v["rc-eth"], d = v["rc-debt"], hf = D.healthFactor([{ valueUSD: 10 * P, liqThreshold: 0.825 }], d), lp = D.liquidationPrice({ collateralAmount: 10, liqThreshold: 0.825, debtUSD: d });
      return { s: [[T("健康因子", "Health factor"), hf.toFixed(3), hf >= 1.3 ? "pos" : hf >= 1 ? "acc" : "neg"], [T("清算价", "Liquidation price"), usd(lp), ""], [T("状态", "Status"), hf < 1 ? T("可被清算", "liquidatable") : T("安全", "safe"), hf < 1 ? "neg" : "pos"]],
        m: String.raw`\mathrm{HF} = \frac{C \cdot \mathrm{LT}}{D} = \frac{10 \times ${t(P)} \times 0.825}{${t(d)}} = ${hf.toFixed(3)}, \qquad P_{\text{liq}} = \frac{${t(d)}}{10 \times 0.825} = \$${t(lp, 2)}` };
    }
    if (card === "quorum") {
      const f = v["rc-for"] * 1e6, a = v["rc-ag"] * 1e6, ab = v["rc-ab"] * 1e6, q = D.quorumReached({ forVotes: f, againstVotes: a, abstain: ab, supply: 1e8, quorumPct: 0.04 });
      return { s: [[T("赞成 + 弃权", "For + Abstain"), n(q.counted / 1e6, 1) + "M", q.reached ? "pos" : "neg"], [T("法定人数", "Quorum"), "4.0M", ""], [T("赞成 > 反对", "For > Against"), q.majority ? T("是", "yes") : T("否", "no"), q.majority ? "pos" : "neg"], [T("结果", "Result"), q.passed ? T("通过", "Succeeded") : T("未通过", "Defeated"), q.passed ? "pos" : "neg"]],
        m: String.raw`${(f / 1e6).toFixed(1)}\text{M} + ${(ab / 1e6).toFixed(1)}\text{M} = ${(q.counted / 1e6).toFixed(1)}\text{M} \;${q.reached ? String.raw`\ge` : "<"}\; 0.04 \times 100\text{M} = 4\text{M}` };
    }
    const g = v["rc-g"], b = v["rc-b"], tip = v["rc-tip"], p = b + tip, feeGwei = g * p;
    return { s: [[T("每单位 Gas 价格", "Price per gas"), p.toFixed(3) + " gwei", ""], [T("手续费", "Fee"), n(feeGwei, 1) + " gwei", "acc"], [T("按 2,700 美元/ETH", "At $2,700 per ETH"), "$" + (feeGwei * 1e-9 * 2700).toFixed(5), ""], [T("基础费部分 / 小费部分（gwei）", "Base-fee part / tip part (gwei)"), `${n(g * b, 1)} / ${n(g * tip, 1)}`, ""]],
      m: String.raw`\text{fee} = g\,(b + \tau) = ${t(g)} \times (${b.toFixed(3)} + ${tip.toFixed(3)}) = ${t(feeGwei, 1)} \text{ gwei}` };
  };

  const drawCard = () => {
    const c = CARDS[card];
    $(".rc-sl").innerHTML = c.sliders.map(([id, label, mn, mx, st, val]) => slider(id, label, mn, mx, st, val)).join("");
    const spec = {}; c.sliders.forEach(([id, , , , st]) => { spec[id] = (x) => (st < 1 ? (+x).toFixed(st < 0.01 ? 3 : st < 0.1 ? 2 : 1) : n(x)); });
    bindSliders(root, spec, (v) => { const r = compute(v); $(".rc-stats").innerHTML = stats(r.s); $(".rc-math").innerHTML = mathLine(r.m); });
  };
  onSeg(root, "rc-card", (v) => { card = v; drawCard(); });
  drawCard();
}
