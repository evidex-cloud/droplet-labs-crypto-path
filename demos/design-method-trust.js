// design-method-trust — security margin m = CoC / VaR for Harbor's three kinds of trust point:
// stake on a chain (_defi.costToAttack), keys in a multisig (k × cost per independent key), and votes bought on the
// launch pool (_defi.cpGetAmountIn). Verdict via _eth.isEconomicallySecure. Prices illustrative; costs per key are the
// reader's assumption. No network.
import * as D from "./_defi.js";
import * as E from "./_eth.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, meters, fmt } from "./_viz.js";

const PRESETS = {
  eth: { stake: 43.4e6, price: 2700, varUsd: 2e6, sym: "ETH" },
  sol: { stake: 437.5e6, price: 125, varUsd: 2e6, sym: "SOL" },
  app: { stake: 30e6, price: 0.02, varUsd: 427000, sym: "HBR" },
};
// money in LaTeX (normal string: doubled backslashes)
const M = (v) => {
  const a = Math.abs(v), s = v < 0 ? "-" : "";
  if (a >= 1e9) return `${s}\\$${+(a / 1e9).toPrecision(4)}\\,\\text{B}`;
  if (a >= 1e6) return `${s}\\$${+(a / 1e6).toPrecision(4)}\\,\\text{M}`;
  return `${s}\\$${Math.round(a).toLocaleString("en-US").replace(/,/g, "{,}")}`;
};
const usd = (v) => (v < 0 ? "−$" : "$") + fmt(Math.abs(v), 4);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "stake", preset = "app", frac = "1/3", corr = "indep", lpLoop = "off";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("安全边际：腐化成本 ÷ 风险价值", "Security margin: cost of corruption ÷ value at risk")}</div>
    <div class="demo-row"><span class="demo-label">${T("信任点类型", "Kind of trust point")}</span>
      ${seg("dmt-mode", [["stake", T("链上质押", "stake on a chain")], ["keys", T("多签密钥", "multisig keys")], ["votes", T("买来的选票", "bought votes")]], mode)}</div>
    <div class="dmt-p dmt-stake">
      <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
        ${seg("dmt-preset", [["eth", T("以太坊", "Ethereum")], ["sol", "Solana"], ["app", T("Harbor 应用链", "Harbor app-chain")]], preset)}</div>
      <div class="demo-row"><span class="demo-label">${T("攻击者需要的份额", "Share the attacker needs")}</span>
        ${seg("dmt-frac", [["1/3", T("⅓：停摆", "⅓: halt")], ["2/3", T("⅔：改写", "⅔: rewrite")]], frac)}</div>
      <div class="demo-grid">
        ${slider("dmt-stake", T("质押数量（对数）", "Tokens staked (log)"), 5, 9, 0.01, Math.log10(30e6))}
        ${slider("dmt-price", T("代币价格（对数，示意）", "Token price (log, illustrative)"), -3, 4, 0.01, Math.log10(0.02))}
      </div>
    </div>
    <div class="dmt-p dmt-keys">
      <div class="demo-grid">
        ${slider("dmt-k", T("门槛 k（需要几把钥匙）", "Threshold k (keys needed)"), 1, 7, 1, 3)}
        ${slider("dmt-key", T("偷一把钥匙的成本（你的假设，对数）", "Cost to steal one key (your assumption, log)"), 3, 7, 0.01, Math.log10(20000))}
      </div>
      <div class="demo-row"><span class="demo-label">${T("钥匙之间", "The keys are")}</span>
        ${seg("dmt-corr", [["indep", T("彼此独立", "independent")], ["shared", T("共用一个界面或设备", "behind one shared interface or device")]], corr)}</div>
    </div>
    <div class="dmt-p dmt-votes">
      <div class="demo-grid">
        ${slider("dmt-q", T("要买的选票（HBR，法定人数 400 万）", "Votes to buy (HBR; quorum is 4M)"), 500000, 4500000, 100000, 4000000)}
      </div>
      <div class="demo-row"><span class="demo-label">${T("DAO 的 LP 代币在哪？", "Where are the DAO's LP tokens?")}</span>
        ${seg("dmt-lp", [["off", T("锁仓合约，到第 48 个月释放", "lock contract, released at month 48")], ["on", T("直接在金库里（初稿）", "straight in the treasury (first draft)")]], lpLoop)}</div>
    </div>
    <div class="demo-grid">${slider("dmt-var", T("它守护的价值 VaR（对数）", "Value it guards, VaR (log)"), 3, 9, 0.01, Math.log10(427000))}</div>
    <div class="dmt-stats"></div>
    <div class="dmt-math"></div>
    <div class="dmt-bars"></div>
    <p class="demo-tip dmt-note"></p>
    <p class="demo-tip">${T("试试：把预设从以太坊切到 Harbor 应用链，边际从上万跌到 1 以下；再在“买来的选票”里把 LP 代币直接放进金库，看选票怎样变成自己给自己买单。", "Try it: switch the preset from Ethereum to the Harbor app-chain and watch the margin fall from tens of thousands to below 1; then, under bought votes, put the LP tokens straight in the treasury and watch the vote pay for itself.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  // exact preset values, kept until the reader moves that slider (log sliders round to 0.01)
  const exact = {};
  const XV = (id, v) => (id in exact ? exact[id] : 10 ** v);
  const X = (id) => XV(id, vals[id]);
  ["dmt-stake", "dmt-price", "dmt-var", "dmt-key"].forEach((id) => $("#" + id).addEventListener("input", () => { delete exact[id]; }));
  exact["dmt-key"] = 20000;
  const show = () => root.querySelectorAll(".dmt-p").forEach((el) => { el.style.display = el.classList.contains("dmt-" + mode) ? "" : "none"; });
  const setSlider = (id, v) => { const el = $("#" + id); el.value = Math.log10(v); exact[id] = v; };

  const draw = () => {
    const VaR = X("dmt-var");
    let coc = 0, formula = "", note = "";
    if (mode === "stake") {
      const stake = X("dmt-stake"), price = X("dmt-price"), f = frac === "1/3" ? 1 / 3 : 2 / 3;
      coc = D.costToAttack({ totalStake: stake, fraction: f, price }).usd;
      formula = String.raw`\mathrm{CoC} = ${frac === "1/3" ? String.raw`\tfrac13` : String.raw`\tfrac23`} \times \text{${fmt(stake, 4)}} \times \$${fmt(price, 3)} = ${M(coc)}`;
      note = T("质押型信任点的腐化成本会被罚没（或至少被锁住）——前提是链有罚没机制、质押的价格不崩。", "A staked trust point's cost is slashed (or at least locked) — provided the chain slashes and the stake's price holds.");
    } else if (mode === "keys") {
      const k = vals["dmt-k"], per = X("dmt-key");
      coc = corr === "indep" ? k * per : per;
      formula = corr === "indep" ? String.raw`\mathrm{CoC} = k \times c_{\text{key}} = ${k} \times ${M(per)} = ${M(coc)}` : String.raw`\mathrm{CoC} = c_{\text{breach}} = ${M(coc)} \quad (${T(String.raw`\text{一次攻破拿到全部钥匙}`, String.raw`\text{one breach yields every key}`)})`;
      note = T("钥匙的成本是估计值。Bybit 的签名人共用一个被攻破的界面：门槛是 3 把，实际只需要攻破 1 次。", "Key costs are estimates. Bybit's signers shared one compromised interface: the threshold said three keys, the attacker needed one breach.");
    } else {
      const q = vals["dmt-q"];
      const capital = D.cpGetAmountIn(q, 100000, 5000000);
      const spot = (100000 + capital) / (5000000 - q);
      coc = lpLoop === "on" ? capital - (100000 + capital) : capital;
      formula = lpLoop === "on"
        ? String.raw`\mathrm{CoC}_{\text{eff}} = \underbrace{${M(capital)}}_{\text{${T("买票花的", "spent on votes")}}} - \underbrace{${M(100000 + capital)}}_{\text{${T("撤出 LP 拿回", "back from the LP")}}} = ${M(coc)}`
        : String.raw`\text{capital} = \frac{y\,\Delta x}{(x - \Delta x)\,\gamma} = \frac{100{,}000 \times ${fmt(q, 3)}}{${fmt(5000000 - q, 3)} \times 0.997} = ${M(capital)}`;
      note = lpLoop === "on"
        ? T(`买票的 USDC 流进了投票能撤走的那个资金池，攻击不但不花钱，还倒赚资金池原有的 100,000 USDC。`, `The USDC spent on votes flows into the very pool the vote can withdraw: the attack costs nothing and returns the pool's original 100,000 USDC.`)
        : T(`这是本金，不是损失：价格会从 0.02 美元被推到约 ${spot.toFixed(3)} 美元（${(spot / 0.02).toFixed(0)} 倍），10 天公开流程里人人都看得见。`, `This is capital, not a loss: it pushes the price from $0.02 to about $${spot.toFixed(3)} (${(spot / 0.02).toFixed(0)}×), in plain sight for the 10-day process.`);
    }
    const m = coc / VaR, safe = E.isEconomicallySecure(coc, 1, VaR);
    $(".dmt-stats").innerHTML = stats([
      [T("腐化成本 CoC", "Cost of corruption"), usd(coc), "acc"],
      [T("风险价值 VaR", "Value at risk"), usd(VaR)],
      [T("安全边际 m", "Margin m"), m < 0 ? T("为负", "negative") : fmt(m, 3) + "×", safe ? "pos" : "neg"],
      [T("结论", "Verdict"), safe ? (m < 3 ? T("安全，但很薄", "safe, but thin") : T("经济上安全", "economically safe")) : T("攻击划算", "attack pays"), safe && m >= 3 ? "pos" : "neg"],
    ]);
    $(".dmt-math").innerHTML = mathLine(formula) + mathLine(String.raw`m = \frac{\mathrm{CoC}}{\mathrm{VaR}} = \frac{${M(coc)}}{${M(VaR)}} = ${m < 0 ? "<0" : fmt(m, 3)} \;${safe ? ">" : String.raw`\le`}\; 1`);
    const lg = (v) => Math.max(0, Math.log10(Math.max(v, 1)));
    const top = Math.max(lg(coc), lg(VaR), 6);
    $(".dmt-bars").innerHTML = meters([
      [T("CoC（对数）", "CoC (log)"), lg(coc), top, safe ? 3 : 2, usd(coc)],
      [T("VaR（对数）", "VaR (log)"), lg(VaR), top, 0, usd(VaR)],
    ]);
    $(".dmt-note").textContent = note;
  };
  const applyPreset = () => {
    const p = PRESETS[preset];
    setSlider("dmt-stake", p.stake); setSlider("dmt-price", p.price); setSlider("dmt-var", p.varUsd);
    rerun();
  };
  const rerun = bindSliders(root, {
    "dmt-stake": (v) => fmt(XV("dmt-stake", v), 4), "dmt-price": (v) => "$" + fmt(XV("dmt-price", v), 3), "dmt-k": (v) => String(v),
    "dmt-key": (v) => "$" + fmt(XV("dmt-key", v), 3), "dmt-q": (v) => fmt(v, 3) + " HBR", "dmt-var": (v) => "$" + fmt(XV("dmt-var", v), 3),
  }, (v) => { vals = v; draw(); });
  onSeg(root, "dmt-mode", (v) => {
    mode = v; show();
    if (v === "keys") setSlider("dmt-var", 50000);
    if (v === "votes") setSlider("dmt-var", 227000);
    if (v === "stake") { applyPreset(); return; }
    rerun();
  });
  onSeg(root, "dmt-preset", (v) => { preset = v; applyPreset(); });
  onSeg(root, "dmt-frac", (v) => { frac = v; draw(); });
  onSeg(root, "dmt-corr", (v) => { corr = v; draw(); });
  onSeg(root, "dmt-lp", (v) => { lpLoop = v; draw(); });
  show();
  applyPreset();
}
