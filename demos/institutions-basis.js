// institutions-basis — the cash-and-carry (basis) trade: buy spot (or ETF shares), sell a future, earn F − S whatever
// the price does. Annualized basis b = (F/S − 1)·365/T, minus financing and fees. Illustrative prices; not advice.
import { slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("基差交易：不押方向，只赚期现价差", "The basis trade: earn the futures gap, not the direction")}</div>
    <div class="demo-grid">
      ${slider("inb-s", T("现货价 S（示意）", "Spot price S (illustrative)"), 1500, 4000, 10, 2700)}
      ${slider("inb-f", T("期货减现货（美元）", "Future minus spot (USD)"), -30, 150, 1, 40)}
      ${slider("inb-t", T("到期天数 T", "Days to expiry T"), 7, 365, 1, 90)}
      ${slider("inb-c", T("融资与费用（年化）", "Financing and fees (per year)"), 0, 8, 0.1, 1)}
    </div>
    <div class="inb-stats"></div>
    <div class="inb-math"></div>
    <table class="inb-table"></table>
    <p class="demo-tip">${T("试试：把期货溢价拉到 0，再拉成负数。年化基差低于融资成本时，这笔交易就不划算了——那些为基差而来的 ETF 持仓会卖出，哪怕没人改变对 ETH 的看法。示意数字，仅供教学，不构成投资或法律建议。", "Try it: drag the futures premium to zero, then below. Once the annualized basis falls under the financing cost the trade stops paying — and ETF holdings bought for the basis get sold, even though nobody's view of ETH changed. Educational, not investment or legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindSliders(root, {
    "inb-s": (v) => "$" + (+v).toLocaleString("en-US"),
    "inb-f": (v) => (v < 0 ? "−$" : "+$") + Math.abs(v),
    "inb-t": (v) => String(v),
    "inb-c": (v) => (+v).toFixed(1) + "%",
  }, (v) => {
    const S = v["inb-s"], F = S + v["inb-f"], days = v["inb-t"], cost = v["inb-c"] / 100;
    const gap = F / S - 1, b = gap * 365 / days, net = b - cost;
    $(".inb-stats").innerHTML = stats([
      [T("期货价 F", "Future F"), "$" + F.toFixed(2), "acc"],
      [T("锁定收益（每 ETH）", "Locked gain per ETH"), (F - S >= 0 ? "$" : "−$") + Math.abs(F - S).toFixed(2), F >= S ? "pos" : "neg"],
      [T("年化基差 b", "Annualized basis b"), (b * 100).toFixed(2) + "%"],
      [T("扣除成本后", "Net of costs"), (net * 100).toFixed(2) + "%", net >= 0 ? "pos" : "neg"],
    ]);
    $(".inb-math").innerHTML = mathLine(String.raw`b = \left(\frac{${F.toFixed(0)}}{${S.toFixed(0)}} - 1\right) \times \frac{365}{${days}} = ${(b * 100).toFixed(2)}\%`);
    const rows = [-0.3, 0, 0.3].map((m) => {
      const end = S * (1 + m), spot = end - S, fut = F - end;
      const f = (x) => (x >= 0 ? "+$" : "−$") + Math.abs(x).toFixed(2);
      return `<tr><td>${m < 0 ? T("跌 30%", "falls 30%") : m > 0 ? T("涨 30%", "rises 30%") : T("不变", "unchanged")}</td><td>$${end.toFixed(0)}</td><td>${f(spot)}</td><td>${f(fut)}</td><td>${f(spot + fut)}</td></tr>`;
    }).join("");
    $(".inb-table").innerHTML = `<thead><tr><th>${T("到期时 ETH", "ETH at expiry")}</th><th>${T("价格", "price")}</th><th>${T("现货腿", "spot leg")}</th><th>${T("空期货腿", "short future")}</th><th>${T("合计", "total")}</th></tr></thead><tbody>${rows}</tbody>`;
  });
}
