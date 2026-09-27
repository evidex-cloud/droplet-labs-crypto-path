// defi-intro-tvl — how total value locked double-counts. Sam stakes 10 ETH (liquid staking → stETH), deposits the stETH in a lending
// pool, borrows 15,000 USDC that another user supplied, and deposits it in a yield vault. Each protocol reports its own TVL; adding
// them up counts the same money two or three times. Toggles follow the two common corrections (DefiLlama excludes borrowed funds by
// default; receipt tokens re-deposited elsewhere are counted once). Amounts illustrative; ETH price adjustable.
import { barChart, slider, bindSliders, stats, mathLine, fmt } from "./_viz.js";
import { fmtUsd } from "./_eth.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("TVL 重复计算：同一笔钱被数了几遍？", "TVL double counting: how many times is the same money counted?")}</div>
    ${slider("dit-p", T("ETH 价格（示意）", "ETH price (illustrative)"), 1500, 4000, 50, 2700)}
    <label class="demo-check"><input type="checkbox" class="dit-borrow"> ${T("扣掉借出去的资金（借贷池只算存款 − 借款）", "Exclude borrowed funds (a lender counts deposits − borrows)")}</label>
    <label class="demo-check"><input type="checkbox" class="dit-dedupe"> ${T("凭证代币只算一次（stETH 已在质押协议里计过）", "Count receipt tokens once (stETH is already counted at the staking protocol)")}</label>
    <div class="dit-math"></div>
    <div class="dit-stats"></div>
    <div class="dit-chart"></div>
    <p class="demo-tip">${T("试试：两个勾都不打，看“账面 TVL”是真实外部资金的几倍；逐个打上，数字向真实值收拢。再拖 ETH 价格：一分钱没进出，TVL 照样涨跌。", "Try it: with both boxes unticked, compare the headline TVL with the outside money actually in the system; tick them one by one and watch the number converge. Then drag the ETH price: TVL moves although not a cent came in or left.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const noBorrow = $(".dit-borrow").checked, dedupe = $(".dit-dedupe").checked;
    const P = vals["dit-p"], eth = 10 * P, usdc = 15_000;
    const staking = eth;                                                        // 10 ETH staked → 10 stETH
    const lending = (dedupe ? 0 : eth) + usdc - (noBorrow ? usdc : 0);          // stETH collateral + supplier's USDC − Sam's borrow
    const vault = usdc;                                                         // the borrowed USDC, deposited again
    const total = staking + lending + vault, outside = eth + usdc;              // outside money: Sam's ETH + the supplier's USDC
    const tm = (x, d) => fmt(x, d).replace(/([kMBT])$/, String.raw`\text{$1}`);
    $(".dit-math").innerHTML = mathLine(String.raw`\begin{aligned} \mathrm{TVL} &= \underbrace{${tm(staking, 4)}}_{\text{${T("质押", "staking")}}} + \underbrace{${tm(lending, 4)}}_{\text{${T("借贷", "lending")}}} + \underbrace{${tm(vault, 4)}}_{\text{${T("金库", "vault")}}} = ${tm(total, 4)} \\ \text{${T("外部资金", "outside money")}} &= ${tm(outside, 4)} \end{aligned}`);
    $(".dit-stats").innerHTML = stats([
      [T("账面 TVL", "Headline TVL"), fmtUsd(total, 0), total > outside ? "neg" : "pos"],
      [T("真实外部资金", "Outside money"), fmtUsd(outside, 0), "acc"],
      [T("重复倍数", "Counted"), (total / outside).toFixed(2) + "×", total > outside ? "neg" : "pos"],
    ]);
    $(".dit-chart").innerHTML = barChart({
      bars: [
        { label: T("质押协议", "staking"), value: staking, cls: 0 },
        { label: T("借贷池", "lending"), value: lending, cls: 1 },
        { label: T("收益金库", "vault"), value: vault, cls: 4 },
        { label: T("合计", "sum"), value: total, cls: 2 },
        { label: T("外部资金", "outside"), value: outside, cls: 3 },
      ],
      H: 200, ymin: 0, yfmt: (v) => "$" + fmt(v, 3),
    });
  };
  bindSliders(root, { "dit-p": (v) => "$" + (+v).toLocaleString("en-US") }, (v) => { vals = v; draw(); });
  root.querySelectorAll(".dit-borrow, .dit-dedupe").forEach((el) => el.addEventListener("change", draw));
}
