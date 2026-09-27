// defi-intro-flash — flash-loan arbitrage between two ETH/USDC pools that disagree on the price. The searcher owns no capital:
// borrow USDC, buy ETH where it is cheap, sell where it is dear, repay loan + fee — all in one transaction, or it reverts.
// Optimal size and gross profit come from _defi.optimalArb (closed form); the profit curve uses _defi.cpGetAmountOut.
// Pool sizes, the fee and gas are illustrative. Simulated, no network.
import * as D from "./_defi.js";
import { range } from "./_eth.js";
import { lineChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

const A = { x: 20_000, y: 54_000_000, feeBps: 30 };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("闪电贷套利：不用本金，一笔交易里借、买、卖、还", "Flash-loan arbitrage: borrow, buy, sell, repay — no capital, one transaction")}</div>
    <div class="demo-grid">
      ${slider("dif-gap", T("B 池比 A 池贵多少", "How much dearer ETH is in pool B"), 0, 4, 0.1, 2)}
      ${slider("dif-fee", T("闪电贷手续费（基点）", "Flash-loan fee (bps)"), 0, 30, 1, 5)}
      ${slider("dif-gas", T("Gas 成本（美元）", "Gas cost ($)"), 0, 200, 1, 1)}
    </div>
    <div class="dif-math"></div>
    <div class="dif-stats"></div>
    <div class="dif-chart"></div>
    <p class="demo-meta">${T("A 池：20,000 ETH / 5,400 万 USDC（2,700 美元）；B 池：10,000 ETH，价格高出所选比例；两池手续费都是 0.30%。均为示意。", "Pool A: 20,000 ETH / 54M USDC ($2,700); pool B: 10,000 ETH, priced higher by the chosen gap; both charge 0.30%. All illustrative.")}</p>
    <p class="demo-tip">${T("试试：把价差拖到 0.6% 以下——两池各收 0.30% 手续费，套利无利可图，最优规模是 0；再把闪电贷费和 Gas 调高，看净利润什么时候变负。净利润为负时，合约在最后一步“还款”处回滚：谁也没亏，只有发起人付了 Gas。", "Try it: drag the gap below about 0.6% — with 0.30% charged by each pool the trade cannot pay, and the optimal size is 0. Then raise the flash fee and gas and see when net profit turns negative. When it does, the contract reverts at the final repay step: nobody loses anything except the sender's gas.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const gap = vals["dif-gap"] / 100, fee = vals["dif-fee"] / 1e4, gas = vals["dif-gas"];
    const B = { x: 10_000, y: 27_000_000 * (1 + gap), feeBps: 30 };
    const arb = D.optimalArb(A, B, 30);
    const L = arb.amountIn, gross = arb.profit, net = gross - fee * L - gas;
    const pnl = (a) => D.cpGetAmountOut(D.cpGetAmountOut(a, A.y, A.x), B.x, B.y) - a - fee * a - gas;
    const tm = (x, d) => fmt(x, d).replace(/([kMBT])$/, String.raw`\text{$1}`);
    $(".dif-math").innerHTML = mathLine(String.raw`\pi = \underbrace{${tm(gross, 4)}}_{\text{${T("两池价差赚到的", "gross from the gap")}}} - \underbrace{${(fee * 1e4).toFixed(0)}\,\text{bp} \times ${tm(L, 4)}}_{\text{${T("闪电贷费", "flash fee")}}} - \underbrace{${gas}}_{\text{Gas}} = ${net < 0 ? "-" : ""}${tm(Math.abs(net), 4)}`);
    $(".dif-stats").innerHTML = stats([
      [T("最优借款额", "Optimal loan"), L > 0 ? D.fmtUsd(L, 0) : "—", "acc"],
      [T("搬运的 ETH", "ETH moved"), arb.baseMoved.toFixed(3)],
      [T("毛利", "Gross profit"), D.fmtUsd(gross, 2)],
      [T("净利润", "Net profit"), D.fmtUsd(net, 2), net > 0 ? "pos" : "neg"],
      [T("交易结果", "Outcome"), net > 0 ? T("成功", "succeeds") : T("回滚", "reverts"), net > 0 ? "pos" : "neg"],
    ]);
    const hi = Math.max(L * 2, 20_000);
    $(".dif-chart").innerHTML = lineChart({
      series: [{ points: range(0, hi, 101).map((a) => [a, pnl(a)]), cls: 0, label: T("净利润 vs 借款额（美元）", "net profit vs loan size ($)") }],
      xmin: 0, xmax: hi, xlabel: T("闪电借入的 USDC", "USDC flash-borrowed"), ylabel: "$", xfmt: (v) => fmt(v, 3), yfmt: (v) => fmt(v, 3),
      hlines: [{ y: 0, label: T("盈亏平衡", "break-even") }],
      points: L > 0 ? [{ x: L, y: net, cls: net > 0 ? 3 : 2, label: T("最优", "optimum") }] : [],
    });
  };
  bindSliders(root, { "dif-gap": (v) => (+v).toFixed(1) + "%", "dif-fee": (v) => `${v} bps`, "dif-gas": (v) => `$${v}` }, (v) => { vals = v; draw(); });
}
