// new-economy-scenarios — five 2030 scenarios for the on-chain economy, each with dated evidence, counter-evidence and
// signposts (facts as of Sept 2026, from the course fact sheets). The reader's own plausibility sliders are a reflection
// exercise: nothing is stored or sent, and nothing here is a forecast.
import { seg, onSeg, slider, bindSliders, meters, esc } from "./_viz.js";

const S = [
  { id: "dollars", zh: "互联网美元", en: "Internet dollars",
    dz: "稳定币成为线上结算的默认选项。", de: "Stablecoins become the default way to settle online.",
    ev: [["稳定币供应约 3,116 亿美元", "Stablecoin supply about $311.6B", "DefiLlama · 2026-09-27"], ["GENIUS 法案签署成为法律", "GENIUS Act signed into law", "2025-07-18"], ["Visa 稳定币结算年化约 70 亿美元", "Visa stablecoin settlement run rate about $7B a year", "Visa · 2026-03"], ["稳定币链上线：Tempo、Arc", "Stablecoin chains live: Tempo, Arc", "2026-03-18 / 2026-09-16"]],
    co: [["原始链上交易量包含交易和机器人（USDC 第二季度 14.8 万亿美元）", "Raw on-chain volume counts trading and bots (USDC $14.8T in Q2)", "Circle · 2026-08"], ["USDT 与 USDC 合占 83.5%，发行方能冻结", "USDT and USDC hold 83.5%, and issuers can freeze", "2026-09"], ["GENIUS 细则仍是提案，最迟 2027-01-18 生效", "GENIUS rules still proposals; effective by 2027-01-18 at the latest", "2026-09"]],
    sp: [["剔除交易与机器人后的支付量", "Payment volume measured without trading and bots"], ["接受稳定币的电商结账占比", "Share of online checkouts that accept stablecoins"]] },
  { id: "tokenized", zh: "万物代币化", en: "Tokenized everything",
    dz: "基金、股票和信贷在公链上流转。", de: "Funds, stocks and credit move on public chains.",
    ev: [["代币化 RWA 约 380 亿美元，一年增长 200% 以上", "Tokenized RWAs about $38B, up more than 200% in a year", "RWA.xyz via CoinDesk · 2026-08/09"], ["SEC 发布代币化股票创新豁免", "SEC issues its innovation exemption for tokenized stocks", "2026-09-17"], ["贝莱德在欧洲推出 12 个代币化份额类别", "BlackRock launches 12 tokenized share classes in Europe", "2026-08-04"]],
    co: [["统计口径分歧：380 亿对 1,194 亿美元", "Trackers disagree: $38B vs $119.4B", "2026-09"], ["代币化股票只有 22.7 亿美元", "Tokenized stocks only $2.27B", "CoinGecko · 2026-09-27"], ["Figure 公司：链上股份类别上线后，99.9% 的交易仍在上市股票", "Figure Technology: 99.9% of its share trading still in the listed shares, not the on-chain class", "2026-09-21"]],
    sp: [["代币化资产在公链上的二级交易量", "Secondary trading of tokenized assets on public chains"], ["DTCC 代币化服务上线并被使用", "DTCC's tokenization service live and used"]] },
  { id: "agents", zh: "智能体当客户", en: "Agents as customers",
    dz: "软件按次购买数据、算力和服务。", de: "Software buys data, compute and services per call.",
    ev: [["x402 基金会运作，40 家成员", "x402 Foundation operational with 40 members", "2026-07-14"], ["ERC-8004 登记表上主网，30 多条链", "ERC-8004 registries on mainnet, 30+ chains", "2026-01-29"], ["x402.org 自报 30 天 7,541 万笔、2,424 万美元", "x402.org self-reports 75.41M tx and $24.24M in 30 days", "2026-09-26"]],
    co: [["Artemis：约一半观测流量是人为的", "Artemis: about half of observed traffic artificial", "2026-03"], ["实测约每天 2.8 万美元", "Measured activity about $28K a day", "CoinDesk · 2026-03-11"], ["ERC-8004 仍是草案；约 53.9 万登记是 NFT", "ERC-8004 still a Draft; ~539k registrations are NFTs", "2026-09-26"]],
    sp: [["实测（非自报）的智能体支付量", "Measured, not self-reported, agent payment volume"], ["商户接受智能体付款的数量", "Number of merchants accepting agent payments"]] },
  { id: "ownership", zh: "所有权经济", en: "Ownership economy",
    dz: "用户拥有物品、网络和协议。", de: "Users own their items, networks and protocols.",
    ev: [["Uniswap 费用开关：九个月约 5,230 万美元给持有人", "Uniswap fee switch: about $52.3M to holders in nine months", "DefiLlama · 2026-09-27"], ["Hivemapper 用 USDC 付给贡献者", "Hivemapper pays contributors in USDC", "2026-08"], ["DePIN 设备 4,090 万台", "DePIN devices: 40.9M", "DePINscan · 2026-09-27"]],
    co: [["NFT 总市值约 20.5 亿美元，峰值约 170 亿", "NFT market cap about $2.05B, from about $17B", "CoinGecko · 2026-09-27"], ["Farcaster 被 Neynar 收购", "Farcaster acquired by Neynar", "2026-01-21"], ["DePIN 外部费用远小于排放", "DePIN outside fees far below emissions", "DefiLlama · 2026-09-27"]],
    sp: [["来自外部客户、付给用户和持有人的收入", "Outside-customer revenue paid to users and holders"], ["“拥有物品”的游戏的玩家留存", "Player retention in games with owned items"]] },
  { id: "gardens", zh: "围墙花园吸收加密", en: "Walled gardens absorb crypto",
    dz: "平台把稳定币当后台管道，抽成照旧。", de: "Platforms use stablecoins as back-end plumbing and keep their cut.",
    ev: [["企业链：Base、Robinhood Chain、Tempo、Arc", "Corporate chains: Base, Robinhood Chain, Tempo, Arc", "2026"], ["Arc 以许可制创始验证者上线", "Arc launched with a permissioned founding validator set", "2026-09-16"], ["PayPal 的 PYUSD 约 27.6 亿美元", "PayPal's PYUSD about $2.76B", "DefiLlama · 2026-09-27"]],
    co: [["x402 在 Linux 基金会下作为开放标准", "x402 is an open standard under the Linux Foundation", "2026-07-14"], ["DEX 占现货交易比例创纪录 25.9%", "DEX share of spot trading at a record 25.9%", "The Block · 2026-09"], ["智能体付款跨越开放钱包和多条链", "Agent payments run across open wallets and many chains", "2026"]],
    sp: [["支付留在少数应用里，还是跨越开放钱包", "Whether payments stay inside a few apps or cross open wallets"], ["平台抽成率是否下降", "Whether platform take rates fall"]] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let cur = S[0].id;
  const view = Object.fromEntries(S.map((s) => [s.id, 50]));
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("2030 情景浏览器：证据、反证与路标", "2030 scenario explorer: evidence, counter-evidence and signposts")}</div>
    ${seg("nes-pick", S.map((s) => [s.id, T(s.zh, s.en)]), cur)}
    <div class="nes-body"></div>
    <div class="demo-grid">${slider("nes-view", T("你自己的看法：这个情景有多说得通？（0–100，只是反思练习，不是预测）", "Your own view: how plausible is this scenario? (0–100, a reflection exercise, not a forecast)"), 0, 100, 5, 50)}</div>
    <div class="demo-label">${T("你给五个情景的评分（它们可以同时成立，不必加起来等于 100）", "Your ratings of all five (they can be true together, so they need not add up to 100)")}</div>
    <div class="nes-bars"></div>
    <p class="demo-meta">${T("证据截至 2026 年 9 月，来自课程事实表；每一条都注明了来源和日期。你的评分只留在这个页面里，不会被保存或发送。", "Evidence as of September 2026 from the course fact sheets; every line gives its source and date. Your ratings stay on this page; nothing is saved or sent.")}</p>
    <p class="demo-tip">${T("试试：逐个读五个情景，先看反证再给分。然后问自己：哪一个路标出现，会让我改分？这就是这个练习的全部意义。", "Try it: read each scenario, look at the counter-evidence before you rate it, then ask which signpost would make you change your rating. That question is the whole point of the exercise.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const list = (rows, cls) => `<ul>${rows.map((r) => `<li>${esc(T(r[0], r[1]))}${r[2] ? ` <span class="tag ${cls}">${esc(r[2])}</span>` : ""}</li>`).join("")}</ul>`;
  const draw = () => {
    const s = S.find((x) => x.id === cur);
    $(".nes-body").innerHTML = `<div class="scn"><div class="scn-q">${esc(T(s.zh, s.en))}${T("：", ": ")}${esc(T(s.dz, s.de))}</div>
      <div class="demo-label">${T("支持的证据", "Evidence for")}</div>${list(s.ev, "ok")}
      <div class="demo-label">${T("反对的证据", "Evidence against")}</div>${list(s.co, "bad")}
      <div class="demo-label">${T("要盯的路标", "Signposts to watch")}</div>${list(s.sp, "hl")}
    </div>`;
    $(".nes-bars").innerHTML = meters(S.map((x) => [esc(T(x.zh, x.en)), view[x.id], 100, x.id === cur ? 0 : 5, String(view[x.id])]));
  };
  const el = $("#nes-view");
  bindSliders(root, { "nes-view": (x) => String(x) }, (x) => { view[cur] = x["nes-view"]; draw(); });
  onSeg(root, "nes-pick", (id) => { cur = id; el.value = view[cur]; const out = $("#nes-view-v"); if (out) out.textContent = String(view[cur]); draw(); });
}
