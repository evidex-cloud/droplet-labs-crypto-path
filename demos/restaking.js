// restaking — yield decomposer: pick a product (solo staking, LST, LRT, looped LST, delta-neutral dollar, a mystery vault),
// set the inputs, and see its APR split by WHO pays it, plus the risks each layer adds. Staking APR from ethStakingAPR (_defi);
// every other input is an illustrative assumption you control. Nothing here is a recommendation.
import * as D from "./_defi.js";
import { barChart, seg, onSeg, slider, bindSliders, stats, mathLine, esc } from "./_viz.js";

const SLIDERS = {
  N: [20, 80, 0.2, 43.4], el: [0, 1, 0.01, 0.1], fee: [0, 25, 1, 10], avsFee: [0, 3, 0.05, 0.3], avsTok: [0, 10, 0.1, 1.5],
  lev: [1, 5, 0.1, 3], borrow: [0, 8, 0.05, 2.03], funding: [-20, 40, 0.5, 10.95], share: [0, 100, 5, 50],
};
const USES = {
  solo: ["N", "el"], lst: ["N", "el", "fee"], lrt: ["N", "el", "fee", "avsFee", "avsTok"],
  loop: ["N", "el", "fee", "lev", "borrow"], dn: ["N", "el", "fee", "funding", "share"], mystery: [],
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let product = "lst";
  const v = Object.fromEntries(Object.entries(SLIDERS).map(([k, s]) => [k, s[3]]));
  const LABEL = {
    N: T("全网质押量（百万 ETH）", "ETH staked network-wide (M)"), el: T("小费 + MEV（年化 %）", "Tips + MEV (APR %)"),
    fee: T("协议 / 运营商抽成（%）", "Protocol / operator cut (%)"), avsFee: T("AVS 奖励：真实服务费（%）", "AVS rewards: real service fees (%)"),
    avsTok: T("AVS 奖励：代币 / 积分（%）", "AVS rewards: tokens / points (%)"), lev: T("杠杆 λ", "Leverage λ"),
    borrow: T("ETH 借款利率（%）", "ETH borrow rate (%)"), funding: T("资金费年化（%）", "Funding APR (%)"),
    share: T("抵押品中质押 ETH 的比例（%）", "Share of backing in staked ETH (%)"),
  };
  const FMT = { N: (x) => (+x).toFixed(1) + "M", lev: (x) => (+x).toFixed(1) + "×", fee: (x) => x + "%", share: (x) => x + "%" };
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("收益拆解器：这份年化是谁付的？", "Yield decomposer: who is paying this APR?")}</div>
    <div class="demo-row"><span class="demo-label">${T("产品", "Product")}</span>
      ${seg("rs-p", [["solo", T("自己跑验证者", "solo validator")], ["lst", T("流动性质押（LST）", "liquid staking (LST)")], ["lrt", T("流动性再质押（LRT）", "liquid restaking (LRT)")], ["loop", T("循环杠杆 LST", "looped LST")], ["dn", T("Delta 中性美元", "delta-neutral dollar")], ["mystery", T("神秘金库 20%", "mystery vault 20%")]], product)}</div>
    <div class="demo-grid rs-sl"></div>
    <div class="rs-stats"></div>
    <div class="rs-math"></div>
    <div class="rs-chart"></div>
    <div class="rs-risk"></div>
    <p class="demo-tip">${T("看什么：绿色来自有人为真实服务付费（发行、小费、服务费），蓝色是杠杆交易者付的资金费，橙色是代币或积分——它的价值取决于后来的买家，紫色是你用清算风险换来的杠杆差价。切到“神秘金库”：看不出收益从哪来时，你就是那份收益。所有输入都是示意，不是建议。", "What to notice: green is someone paying for a real service (issuance, tips, service fees), blue is funding paid by leveraged traders, orange is tokens or points whose value depends on later buyers, violet is a leverage spread you earn by taking liquidation risk. Switch to the mystery vault: if you can't see where the yield comes from, you are the yield. All inputs are illustrative, not advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const pct = (x) => (x >= 0 ? "" : "−") + Math.abs(x * 100).toFixed(2) + "%";

  const compute = () => {
    const cl = D.ethStakingAPR(v.N * 1e6), el = v.el / 100, cut = v.fee / 100;
    const stake = cl + el, lst = stake * (1 - cut);
    const rows = []; // [label, apr, cls]  cls: 3 real · 4 tokens · 1 leverage · 2 cost · 0 funding · 5 unknown
    const risks = [];
    let formula = "";
    if (product === "solo") {
      rows.push([T("发行", "Issuance"), cl, 3], [T("小费+MEV", "Tips+MEV"), el, 3]);
      risks.push(T("你自己的罚没风险（运维失误）", "your own slashing risk (ops mistakes)"), T("密钥管理", "key management"), T("退出队列", "exit queue"), T("至少 32 ETH", "32 ETH minimum"));
      formula = String.raw`y = \underbrace{\tfrac{166.3}{\sqrt{N}}}_{${pct(cl).replace("%", "\\%")}} + ${pct(el).replace("%", "\\%")} = ${pct(stake).replace("%", "\\%")}`;
    } else if (product === "lst" || product === "lrt" || product === "loop") {
      rows.push([T("发行", "Issuance"), cl, 3], [T("小费+MEV", "Tips+MEV"), el, 3], [T("抽成", "Cut"), -stake * cut, 2]);
      risks.push(T("智能合约", "smart contract"), T("二级市场脱锚", "secondary-market depeg"), T("退出队列", "exit queue"), T("运营商与治理", "operators & governance"));
      formula = String.raw`y_{\text{LST}} = (${pct(cl).replace("%", "\\%")} + ${pct(el).replace("%", "\\%")}) \times (1 - ${cut.toFixed(2)}) = ${pct(lst).replace("%", "\\%")}`;
      if (product === "lrt") {
        const af = v.avsFee / 100, at = v.avsTok / 100;
        rows.push([T("AVS 服务费", "AVS fees"), af, 3], [T("AVS 代币", "AVS tokens"), at, 4]);
        risks.push(T("AVS 罚没（叠加）", "AVS slashing (stacked)"), T("LRT 合约", "LRT contract"), T("跨链桥 / 验证方配置", "bridge / verifier config"), T("赎回要排两道队", "two withdrawal queues"));
        formula = String.raw`y_{\text{LRT}} = ${pct(lst).replace("%", "\\%")} + \underbrace{${pct(af).replace("%", "\\%")}}_{\text{${T("服务费", "fees")}}} + \underbrace{${pct(at).replace("%", "\\%")}}_{\text{${T("代币", "tokens")}}} = ${pct(lst + af + at).replace("%", "\\%")}`;
      }
      if (product === "loop") {
        const L = v.lev, rb = v.borrow / 100, net = L * lst - (L - 1) * rb, pstar = (L - 1) / (L * 0.83);
        rows.push([T("杠杆", "Leverage"), (L - 1) * lst, 1], [T("借款", "Borrow"), -(L - 1) * rb, 2]);
        risks.push(T(`LST/ETH 跌到 ${pstar.toFixed(3)} 即清算`, `liquidated if LST/ETH falls to ${pstar.toFixed(3)}`), T("借款利率飙升", "borrow-rate spikes"), T("预言机错配", "oracle mismatch"));
        formula = String.raw`y = \lambda y_{\text{LST}} - (\lambda - 1) r_b = ${L.toFixed(1)} \times ${pct(lst).replace("%", "\\%")} - ${(L - 1).toFixed(1)} \times ${pct(rb).replace("%", "\\%")} = ${pct(net).replace("%", "\\%")}`;
      }
    } else if (product === "dn") {
      const s = v.share / 100, f = v.funding / 100;
      rows.push([T("质押", "Staking"), s * lst, 3], [T("资金费", "Funding"), f, 0]);
      risks.push(T("资金费转负", "funding turns negative"), T("交易所 / 托管对手方", "exchange / custody counterparty"), T("清算与脱锚", "liquidation & depeg"), T("赎回排队", "redemption queue"));
      formula = String.raw`y = s \cdot y_{\text{LST}} + F_{\text{APR}} = ${s.toFixed(2)} \times ${pct(lst).replace("%", "\\%")} + ${pct(f).replace("%", "\\%")} = ${pct(s * lst + f).replace("%", "\\%")}`;
    } else {
      rows.push([T("未披露", "Undisclosed"), 0.2, 5]);
      risks.push(T("看不出谁在付钱", "no visible payer"), T("可能是新存款付旧存款", "may be new deposits paying old ones"), T("可能是隐藏杠杆", "may be hidden leverage"), T("可能是你承担的尾部风险", "may be tail risk you are carrying"));
      formula = String.raw`y = 20\% = \; ?`;
    }
    return { rows, risks, formula, total: rows.reduce((a, r) => a + r[1], 0) };
  };

  const draw = () => {
    const { rows, risks, formula, total } = compute();
    const pos = rows.filter((r) => r[1] > 0), sumPos = pos.reduce((a, r) => a + r[1], 0) || 1;
    const real = pos.filter((r) => r[2] === 3 || r[2] === 0).reduce((a, r) => a + r[1], 0);
    $(".rs-stats").innerHTML = stats([
      [T("合计年化", "Total APR"), pct(total), total >= 0 ? "pos" : "neg"],
      [T("来自真实付费的比例", "Share paid for real services"), product === "mystery" ? "?" : ((real / sumPos) * 100).toFixed(0) + "%", "acc"],
      [T("风险层数", "Risk layers"), String(risks.length), risks.length > 5 ? "neg" : ""],
    ]);
    $(".rs-math").innerHTML = mathLine(formula);
    $(".rs-chart").innerHTML = barChart({
      bars: [...rows.map(([label, apr, cls]) => ({ label, value: apr * 100, cls })), { label: T("合计", "Total"), value: total * 100, cls: total >= 0 ? 3 : 2 }],
      yfmt: (x) => (+x).toFixed(1) + "%", H: 220,
    }) + `<div class="chart-legend"><span><i class="c3"></i>${T("为真实服务付费", "paid for a real service")}</span><span><i class="c0"></i>${T("杠杆交易者付的资金费", "funding from leveraged traders")}</span><span><i class="c4"></i>${T("代币 / 积分", "tokens / points")}</span><span><i class="c1"></i>${T("杠杆差价", "leverage spread")}</span><span><i class="c2"></i>${T("成本", "costs")}</span><span><i class="c5"></i>${T("未知", "unknown")}</span></div>`;
    $(".rs-risk").innerHTML = `<div class="demo-label">${T("这一层叠加的风险", "Risks this stack adds")}</div>` + risks.map((r) => `<span class="tag bad">${esc(r)}</span> `).join("");
  };

  const renderSliders = () => {
    const ids = USES[product];
    $(".rs-sl").innerHTML = ids.length
      ? ids.map((k) => { const [a, b, st] = SLIDERS[k]; return slider("rs-" + k, LABEL[k], a, b, st, v[k]); }).join("")
      : `<p class="demo-meta">${T("这个金库只给了一个数字：20%。没有可调的输入，因为没有披露来源。", "This vault shows one number: 20%. There is nothing to adjust, because it discloses no source.")}</p>`;
    const spec = Object.fromEntries(ids.map((k) => ["rs-" + k, FMT[k] || ((x) => (+x).toFixed(2) + "%")]));
    bindSliders(root, spec, (vals) => { for (const k of ids) v[k] = vals["rs-" + k]; draw(); });
    if (!ids.length) draw();
  };
  onSeg(root, "rs-p", (p) => { product = p; renderSliders(); });
  renderSliders();
}
