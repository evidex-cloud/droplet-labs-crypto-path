// ai-x-crypto-hype — "real, noisy or hype?": eight crypto × AI claims, each judged against dated evidence from the
// fact sheets (September 2026). No network; pure classification game with a running score.
import { stats } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LABEL = { real: T("真的", "Real"), noisy: T("嘈杂", "Noisy"), hype: T("炒作", "Hype") };
  const CLAIMS = [
    { v: "real", q: T("智能体今天就能用稳定币按 API 调用次数付费。", "Agents can pay per API call in stablecoins today."),
      e: T("x402 第 2 版规范发布于 2025 年 12 月；x402 基金会于 2026 年 7 月 14 日在 Linux 基金会旗下正式运作，40 家成员。真实，但还早。", "The x402 V2 spec dates from December 2025; the x402 Foundation became operational under the Linux Foundation on July 14, 2026 with 40 members. Real, but early.") },
    { v: "noisy", q: T("x402 在 30 天里处理了 7,500 万笔支付，所以智能体需求已被证明。", "x402 handled 75 million payments in 30 days, so agent demand is proven."),
      e: T("这是 x402.org 截至 2026 年 9 月 26 日的自报数字。Artemis（2026 年 3 月）发现约一半可观测交易是人为的；CoinDesk 估计典型真实活动约每天 13.1 万笔、2.8 万美元。", "That is x402.org's self-reported figure to September 26, 2026. Artemis (March 2026) found about half of observed transactions artificial; CoinDesk put typical real activity near 131K transactions and $28K a day.") },
    { v: "hype", q: T("AI 智能体代币就是 AI 经济本身。", "AI-agent tokens are the AI economy."),
      e: T("CoinGecko 的 AI 智能体板块在 2024 年第四季度从 48 亿美元涨到 155 亿美元，2026 年 9 月 27 日约 43 亿美元；Virtuals 最近 30 天手续费约 60 万美元，而过去一年约 1,660 万美元。", "CoinGecko's AI-agent category went from $4.8B to $15.5B in Q4 2024 and stood near $4.3B on September 27, 2026; Virtuals earned about $0.6M in fees in the last 30 days versus about $16.6M over the past year.") },
    { v: "real", q: T("智能体可以带着一个它自己改不了的支出上限。", "An agent can hold a spending limit it cannot change itself."),
      e: T("智能账户的会话密钥规则由合约执行；Coinbase 的 Agentic Wallets（2026 年 2 月 11 日）就提供智能体改不了的支出上限。", "Session-key rules in a smart account are enforced by the contract; Coinbase's Agentic Wallets (February 11, 2026) ship spend limits the agent cannot change.") },
    { v: "hype", q: T("去中心化训练已经能和前沿实验室较量。", "Decentralized training already rivals the frontier labs."),
      e: T("Epoch AI（2025 年 12 月）：最大的去中心化训练所用算力约为前沿模型的千分之一。INTELLECT-3 是在一个集中式的 512 块 H200 集群上训练的。", "Epoch AI (December 2025): the largest decentralized runs use about 1,000× less compute than frontier models. INTELLECT-3 was trained on 512 H200s in one centralized cluster.") },
    { v: "noisy", q: T("ERC-8004 上注册了约 53.9 万个智能体，所以智能体声誉问题已经解决。", "About 539,000 agents are registered under ERC-8004, so agent reputation is solved."),
      e: T("8004scan（2026 年 9 月 26 日）统计的是铸造出来的身份 NFT，不是在干活的智能体；ERC-8004 仍是草案，验证注册表不在主网上，规范自己也警告女巫攻击是可能的。", "8004scan (September 26, 2026) counts minted identity NFTs, not working agents; ERC-8004 is still a draft, its Validation Registry is not on mainnet, and the spec itself warns that Sybil attacks are possible.") },
    { v: "real", q: T("Visa 和 Mastercard 都有面向智能体的支付项目。", "Visa and Mastercard both run agent-payment programs."),
      e: T("Visa Intelligent Commerce（2025 年 4 月 30 日）、Mastercard Agent Pay（2025 年 4 月 29 日）、Visa Trusted Agent Protocol（2025 年 10 月 14 日）。", "Visa Intelligent Commerce (April 30, 2025), Mastercard Agent Pay (April 29, 2025) and Visa's Trusted Agent Protocol (October 14, 2025).") },
    { v: "hype", q: T("零知识证明已经能实时验证一个前沿聊天模型的回答。", "Zero-knowledge proofs can already verify a frontier chat model's answer in real time."),
      e: T("2026 年最好的结果：GPT-2、Gemma-3 这一级的模型，每分钟证明几十到几百个 token（DeepProve，2026 年）；没有任何系统能实时证明 700 亿参数以上的聊天模型。", "The best 2026 results prove GPT-2- and Gemma-3-class models at tens to hundreds of tokens per minute (DeepProve, 2026); nothing proves 70B+ chat models in real time.") },
  ];
  let idx = 0, answered = false, score = 0;
  const results = [];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("真的、嘈杂的，还是炒作？", "Real, noisy or hype?")}</div>
    <div class="aixh-strip strip"></div>
    <div class="demo-block">
      <p class="scn-meta aixh-meta"></p>
      <p class="scn-q aixh-q"></p>
      <div class="demo-btns">
        <button type="button" class="demo-btn aixh-a" data-a="real">${LABEL.real}</button>
        <button type="button" class="demo-btn aixh-a" data-a="noisy">${LABEL.noisy}</button>
        <button type="button" class="demo-btn aixh-a" data-a="hype">${LABEL.hype}</button>
      </div>
      <div class="aixh-out"></div>
      <div class="demo-btns"><button type="button" class="demo-btn on aixh-next">${T("下一条 ▶", "Next claim ▶")}</button></div>
    </div>
    <div class="aixh-stats"></div>
    <p class="demo-tip">${T("看什么：“真的”几乎全是管道——稳定币、签名、支出上限；“嘈杂”的是被人拿来当证据的数字；“炒作”的是把代币价格或远期研究当成已经发生的现实。", "What to notice: the “real” items are almost all plumbing — stablecoins, signatures, spending limits; the “noisy” ones are numbers used as proof; the “hype” ones treat token prices or distant research as something that already happened.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const render = () => {
    const c = CLAIMS[idx];
    $(".aixh-meta").textContent = T(`第 ${idx + 1} / ${CLAIMS.length} 条`, `Claim ${idx + 1} of ${CLAIMS.length}`);
    $(".aixh-q").textContent = "“" + c.q + "”";
    $(".aixh-out").innerHTML = answered ? "" : `<p class="demo-meta">${T("先判断，再看证据。", "Judge first, then see the evidence.")}</p>`;
    $(".aixh-strip").innerHTML = CLAIMS.map((_, i) => `<span class="strip-cell${i === idx ? " on" : ""}${results[i] === true ? " win" : results[i] === false ? " lose" : ""}" style="width:24px" title="${i + 1}"></span>`).join("");
    $(".aixh-stats").innerHTML = stats([[T("得分", "Score"), `${score} / ${results.filter((r) => r !== undefined).length}`, "acc"]]);
  };
  const answer = (a) => {
    if (answered) return;
    answered = true;
    const c = CLAIMS[idx], ok = a === c.v;
    results[idx] = ok; if (ok) score++;
    $(".aixh-out").innerHTML = `<div class="demo-log"><div class="${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${T("判断：", "Verdict: ")}<b>${LABEL[c.v]}</b></div><div>${c.e}</div></div>`;
    $(".aixh-strip").innerHTML = CLAIMS.map((_, i) => `<span class="strip-cell${i === idx ? " on" : ""}${results[i] === true ? " win" : results[i] === false ? " lose" : ""}" style="width:24px" title="${i + 1}"></span>`).join("");
    $(".aixh-stats").innerHTML = stats([[T("得分", "Score"), `${score} / ${results.filter((r) => r !== undefined).length}`, "acc"]]);
  };
  root.querySelectorAll(".aixh-a").forEach((b) => b.addEventListener("click", () => answer(b.dataset.a)));
  $(".aixh-next").addEventListener("click", () => { idx = (idx + 1) % CLAIMS.length; answered = results[idx] !== undefined; render(); if (answered) { const c = CLAIMS[idx]; $(".aixh-out").innerHTML = `<div class="demo-log"><div class="${results[idx] ? "ok" : "bad"}">${results[idx] ? "✓" : "✗"} ${T("判断：", "Verdict: ")}<b>${LABEL[c.v]}</b></div><div>${c.e}</div></div>`; } });
  render();
}
