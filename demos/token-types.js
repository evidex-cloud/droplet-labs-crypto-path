// token-types — token design canvas: tick the rights a token carries and how it is distributed → its family, reasons to hold,
// the SEC's 2026 category (educational heuristic, not legal advice), Howey-style flags and the main risks. Pure logic, no network.
import { seg, onSeg, meters, esc } from "./_viz.js";

const RIGHTS = [
  ["gas", "支付自己链上的 Gas / 手续费", "pays gas or fees on its own chain"],
  ["stake", "质押后才能干活（可被罚没）", "must be staked to do work (slashable)"],
  ["vote", "对协议或金库投票", "votes on the protocol or treasury"],
  ["access", "换取产品里的东西（道具、门票、服务）", "buys access inside a product (items, entry, service)"],
  ["fees", "分享协议收入（销毁、回购或直接分配）", "shares protocol revenue (burn, buyback or payout)"],
  ["redeem", "发行方承诺 1:1 兑回法币", "issuer promises 1:1 redemption for fiat"],
  ["legal", "对链下资产或基金份额的法律索取权", "legal claim on off-chain assets or fund shares"],
];
const DIST = [
  ["presale", "产品做出来之前卖给投资人", "sold to investors before the product works"],
  ["public", "上线时公开发售", "sold to the public at launch"],
  ["earned", "空投或由用户赚取", "airdropped to / earned by users"],
  ["rewards", "作为协议奖励增发（出块、质押）", "issued as protocol rewards (blocks, staking)"],
  ["deposit", "按存入的美元 1:1 铸造", "minted 1:1 against deposited dollars"],
];
const PRESETS = {
  hbr: { r: ["vote", "access"], d: "earned" },
  eth: { r: ["gas", "stake"], d: "rewards" },
  uni: { r: ["vote", "fees"], d: "earned" },
  hype: { r: ["gas", "stake", "fees"], d: "earned" },
  usdc: { r: ["redeem"], d: "deposit" },
  buidl: { r: ["legal"], d: "presale" },
  meme: { r: [], d: "public" },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let preset = "hbr";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("代币设计画布：勾选权利，看它是哪一类", "Token design canvas: tick the rights, see what kind of token it is")}</div>
    <div class="demo-row"><span class="demo-label">${T("预设", "Preset")}</span>
      ${seg("tt-pre", [["hbr", T("HBR 方案", "HBR plan")], ["eth", "ETH"], ["uni", T("UNI（2026）", "UNI (2026)")], ["hype", "HYPE"], ["usdc", "USDC"], ["buidl", "BUIDL"], ["meme", "meme"]], preset)}</div>
    <div class="demo-grid">
      <div class="demo-block"><span class="demo-label">${T("代币给持有人的权利", "Rights the token gives its holder")}</span>
        ${RIGHTS.map(([k, z, e]) => `<label class="demo-check"><input type="checkbox" data-r="${k}"> ${T(z, e)}</label>`).join("")}
      </div>
      <div class="demo-block"><span class="demo-label">${T("最初怎样分发", "How it first reaches people")}</span>
        ${DIST.map(([k, z, e]) => `<label class="demo-check"><input type="radio" name="tt-d-${lang}" data-d="${k}"> ${T(z, e)}</label>`).join("")}
      </div>
    </div>
    <div class="tt-out"></div>
    <p class="demo-tip">${T("试试：从“HBR 方案”出发，只加一项“分享协议收入”，再把分发方式改成“产品做出来之前卖给投资人”。代币的代码几乎不变，但 Howey 风险标记和持有理由都变了。这是教学用的启发式判断，不是法律意见。", "Try it: start from the HBR plan, add only “shares protocol revenue”, then switch distribution to “sold to investors before the product works”. The token's code barely changes, yet the Howey flags and the reasons to hold both move. This is an educational heuristic, not legal advice.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const boxes = [...root.querySelectorAll("input[data-r]")], radios = [...root.querySelectorAll("input[data-d]")];

  const apply = (p) => {
    const P = PRESETS[p];
    boxes.forEach((b) => { b.checked = P.r.includes(b.dataset.r); });
    radios.forEach((r) => { r.checked = r.dataset.d === P.d; });
    draw();
  };

  const draw = () => {
    const has = new Set(boxes.filter((b) => b.checked).map((b) => b.dataset.r));
    const dist = (radios.find((r) => r.checked) || { dataset: { d: "earned" } }).dataset.d;
    const none = has.size === 0;
    // family tags
    const fam = [];
    if (has.has("gas")) fam.push(T("网络货币 / Gas 代币", "network money / gas token"));
    if (has.has("stake")) fam.push(T("工作代币", "work token"));
    if (has.has("vote")) fam.push(T("治理代币", "governance token"));
    if (has.has("access")) fam.push(T("实用 / 访问代币", "utility / access token"));
    if (has.has("fees")) fam.push(T("现金流索取", "cash-flow claim"));
    if (has.has("redeem")) fam.push(T("稳定币", "stablecoin"));
    if (has.has("legal")) fam.push(T("代币化证券", "tokenized security"));
    if (none) fam.push(T("meme 币 / 收藏品", "memecoin / collectible"));
    // SEC 2026 five-category heuristic
    let cat;
    if (has.has("legal")) cat = T("数字证券", "digital security");
    else if (has.has("redeem")) cat = T("稳定币（支付型稳定币规则：GENIUS / MiCA）", "stablecoin (payment-stablecoin rules: GENIUS / MiCA)");
    else if (none) cat = T("数字收藏品（SEC 工作人员 2025 年 2 月关于 meme 币的声明）", "digital collectible (SEC staff statement on meme coins, Feb 2025)");
    else if (has.has("gas") || has.has("stake")) cat = T("数字商品（网络代币）", "digital commodity (network token)");
    else if (has.has("access")) cat = T("数字工具", "digital tool");
    else cat = T("取决于具体事实（只有投票权）", "depends on the facts (vote only)");
    // Howey-style flags (educational)
    const sold = dist === "presale" || dist === "public";
    const flags = [
      [T("投入金钱", "investment of money"), sold ? 2 : 0],
      [T("共同事业", "common enterprise"), sold ? 2 : has.has("fees") ? 1 : 0],
      [T("对利润的预期", "expectation of profits"), has.has("fees") || dist === "presale" ? 2 : sold ? 1 : 0],
      [T("依赖他人的努力", "efforts of others"), dist === "presale" ? 2 : has.has("fees") || sold ? 1 : 0],
    ];
    const howey = has.has("legal") ? 4 : has.has("redeem") || none ? 1 : Math.min(4, Math.round(flags.reduce((a, f) => a + f[1], 0) / 2));
    const hold = Math.min(4, ["gas", "stake", "vote", "fees", "redeem", "legal"].filter((k) => has.has(k)).length);
    const cash = has.has("legal") ? 3 : has.has("fees") ? 2 : has.has("redeem") ? 1 : 0;
    const issuer = has.has("legal") || has.has("redeem") ? 3 : dist === "presale" ? 2 : has.has("access") ? 1 : 0;
    const lvl = (v) => (v >= 3 ? `<span class="tag bad">${T("高", "high")}</span>` : v >= 2 ? `<span class="tag hl">${T("中", "medium")}</span>` : `<span class="tag ok">${T("低", "low")}</span>`);
    // reasons to hold and risks
    const why = [];
    if (has.has("gas")) why.push(T("要付 Gas，部分被燃烧", "needed for gas, part of it burned"));
    if (has.has("stake")) why.push(T("质押时被锁住，还能赚奖励", "locked while staked, earns rewards"));
    if (has.has("vote")) why.push(T("控制金库和参数（比如手续费开关）", "controls a treasury and parameters (e.g. a fee switch)"));
    if (has.has("fees")) why.push(T("有现金流，可以用折现估值", "cash flows you can discount"));
    if (has.has("redeem")) why.push(T("储备支撑 1:1 兑回", "reserves back 1:1 redemption"));
    if (has.has("legal")) why.push(T("基金或资产的法律权益", "legal interest in a fund or asset"));
    if (has.has("access") && hold === 0) why.push(T("只用来花：用户买了马上花掉，流通速度高", "spending only: users buy and spend at once — high velocity"));
    if (none) why.push(T("只有注意力和投机", "attention and speculation only"));
    const risks = [];
    if (has.has("access") && !has.has("stake") && !has.has("fees")) risks.push(T("流通速度：交易需求撑不起多少市值", "velocity: transaction demand supports little market value"));
    if (has.has("redeem") || has.has("legal")) risks.push(T("发行方与托管风险（储备、冻结权）", "issuer and custody risk (reserves, freeze powers)"));
    if ((has.has("fees") || sold) && !none) risks.push(T("证券法风险：看发售方式和承诺", "securities-law risk: depends on how it is sold and what is promised"));
    if (has.has("vote")) risks.push(T("治理被大户或闪电贷夺取", "governance capture by whales or flash loans"));
    if (none) risks.push(T("拉盘砸盘、内部人持有大头；主要靠反欺诈法保护，而不是证券法", "pump-and-dump and insiders holding most of the supply; fraud law, not securities law, is the main protection"));
    risks.push(T("管理员密钥：代码权利只和密钥一样可靠", "admin keys: code rights are only as credible as the keys"));
    $(".tt-out").innerHTML = `
      <div class="demo-block"><span class="demo-label">${T("类别", "Family")}</span>${fam.map((f) => `<span class="tag hl">${esc(f)}</span>`).join(" ")}</div>
      <div class="kv">
        <span class="k">${T("SEC 2026 年五类（教学启发）", "SEC 2026 five categories (heuristic)")}</span><span class="v hl">${esc(cat)}</span>
        <span class="k">${T("持有的理由", "Reasons to hold")}</span><span class="v">${why.map(esc).join(" · ")}</span>
        <span class="k">${T("主要风险", "Main risks")}</span><span class="v">${risks.map(esc).join(" · ")}</span>
        <span class="k">${T("Howey 四要素", "Howey elements")}</span><span class="v">${flags.map(([n, v]) => `${esc(n)} ${lvl(v + (v ? 1 : 0))}`).join(" ")}</span>
      </div>
      ${meters([
        [T("持有理由（不只是过手）", "reason to hold, not just pass through"), hold, 4, 3, `${hold}/4`],
        [T("对现金流的索取", "claim on cash flows"), cash, 3, 0, `${cash}/3`],
        [T("对发行方的依赖", "dependence on an issuer"), issuer, 3, 1, `${issuer}/3`],
        [T("证券法风险（教学）", "securities-law risk (educational)"), howey, 4, 2, `${howey}/4`],
      ])}`;
  };

  onSeg(root, "tt-pre", (v) => { preset = v; apply(v); });
  root.addEventListener("change", (e) => { if (e.target.matches("input[data-r], input[data-d]")) draw(); });
  root.addEventListener("input", (e) => { if (e.target.matches("input[data-r], input[data-d]")) draw(); });
  apply(preset);
}
