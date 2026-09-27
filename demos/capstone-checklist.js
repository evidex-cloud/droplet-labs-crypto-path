// capstone-checklist — Harbor's pre-launch checklist as a scorer. Seventeen items from across the course, each tied to the
// lesson that teaches it; critical items weigh 3, important ones 1. Score = Σ wᵢxᵢ / Σ wᵢ. Any open critical item blocks the
// launch, whatever the score. Presets: Remi's first draft (the red flags design-method found) and the final plan. No network.
import { COURSE } from "../content/manifest.js?v=1";
import { stats, mathLine, meters, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const link = (id) => { const l = LES.get(id); return l ? `<a href="#lesson/${id}">${l.num}</a>` : ""; };

  // [critical?, zh, en, lesson ids]
  const ITEMS = [
    [T("钥匙与运维", "Keys and operations"), [
      [1, "助记词离线备份；部署密钥放在加密的 keystore 里，从不写进文件", "Seed phrase backed up offline; the deployer key in an encrypted keystore, never in a file", ["wallets-keys", "dev-toolchain"]],
      [1, "HBR 的管理员从构造函数起就是 3/5 Safe（五台独立硬件钱包），上线时由 Safe 放弃；部署者不持有任何角色", "HBR's admin is the 3-of-5 Safe (five separate hardware wallets) from the constructor, and the Safe renounces it at launch; the deployer holds no role", ["deploy-token", "opsec"]],
      [1, "所有特权操作都经过 48 小时时间锁，并对 CallScheduled 报警", "Every privileged action passes a 48-hour timelock, with alerts on CallScheduled", ["opsec", "threat-model"]],
      [0, "事故预案在 Base Sepolia 上演练过；联系人名单已核对", "Incident runbook rehearsed on Base Sepolia; contact list checked", ["threat-model"]],
    ]],
    [T("代码", "Code"), [
      [1, "单元、模糊和不变式测试全部通过（Σ bal = S）", "Unit, fuzz and invariant tests pass (Σ bal = S)", ["testing", "build-erc20"]],
      [1, "HBR、Boats、空投和商店经过外部审计，问题已修复并复审", "External audit of HBR, Boats, the airdrop and the shop; findings fixed and re-reviewed", ["audits", "vulnerabilities"]],
      [0, "源码已在 Sourcify / 区块浏览器上验证（0x81e2…DB18）", "Source verified on Sourcify and the explorer (0x81e2…DB18)", ["deploy-token"]],
      [0, "上线前漏洞赏金已开放", "Bug bounty live before launch", ["audits"]],
    ]],
    [T("经济", "Economics"), [
      [1, "归属钱包已注资（团队 1,800 万、投资人 1,200 万），锁定期 12 个月", "Vesting wallets funded (team 18M, backers 12M) with 12-month cliffs", ["supply-emissions"]],
      [1, "空投合约恰好持有 10,000,000 HBR；根 0x242d…a5f8 和名单一起公布", "The airdrop contract holds exactly 10,000,000 HBR; root 0x242d…a5f8 published with the list", ["airdrops", "merkle-trees"]],
      [1, "开放领取之前先注入资金池（5,000,000 HBR + 100,000 USDC）；LP 代币锁到第 48 个月", "Pool seeded (5,000,000 HBR + 100,000 USDC) before claims open; LP tokens locked to month 48", ["amm", "design-method"]],
      [0, "商店默认滑点 0.5%；只请求精确金额的 permit", "Shop default slippage 0.5%; exact-amount permits only", ["mev", "token-features"]],
    ]],
    [T("治理", "Governance"), [
      [1, "时间锁的提案者只有 Governor；守护者只能取消；部署者的管理员角色已放弃", "The timelock's only proposer is the Governor; the guardian can only cancel; the deployer's admin role is renounced", ["daos"]],
      [0, "Governor 参数按区块核对过（43,200 / 302,400）", "Governor parameters checked in blocks (43,200 / 302,400)", ["daos"]],
    ]],
    [T("合规与用户", "Compliance and users"), [
      [1, "上线页只写 HBR 能做什么，不写会值多少；披露文件已发布", "The launch page says what HBR does, not what it will be worth; the disclosure is published", ["securities-law"]],
      [0, "按国家的合规地图已请律师逐一审过；在此之前，杯赛预测只用积分", "Compliance map by country reviewed with counsel; the Cup forecast uses points until then", ["regulation", "prediction-markets"]],
      [0, "公布官方地址清单；网站上有防钓鱼提示", "Official address list published; phishing warning on the site", ["staying-safe", "threat-model"]],
    ]],
  ];
  const FLAT = ITEMS.flatMap(([g, list]) => list.map((it) => ({ g, crit: !!it[0], text: T(it[1], it[2]), ids: it[3] })));
  // items still open in Remi's first draft: admin keys on a laptop, no timelock, no drill, no bounty, LP tokens straight to the DAO,
  // a launch page promising gains, no official address list (the red flags of design-method and securities-law)
  const DRAFT = new Set([1, 2, 3, 7, 10, 14, 16]);
  let on = new Set(FLAT.map((_, i) => i));

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("上线前检查清单：打分，并找出拦路项", "Pre-launch checklist: score it and find the blockers")}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn cl-draft">${T("雷米的初稿", "Remi's first draft")}</button>
      <button type="button" class="demo-btn on cl-final">${T("最终方案", "The final plan")}</button>
      <button type="button" class="demo-btn cl-none">${T("全部清空", "Clear all")}</button>
    </div>
    <div class="cl-list"></div>
    <div class="cl-out"></div>
    <p class="demo-tip">${T("看什么：分数再高，只要还有一项“关键”没勾，就不能上线——就像雷米的初稿，大部分都做了，可管理员钥匙还在笔记本上。点“雷米的初稿”，再一项项补齐。", "What to notice: however high the score, one open critical item blocks the launch, just like Remi's first draft, where most boxes were ticked but the admin keys still sat on a laptop. Load the first draft, then close the gaps one by one.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const drawList = () => {
    let i = 0;
    $(".cl-list").innerHTML = ITEMS.map(([g, list]) => `<div class="demo-label" style="margin-top:8px">${esc(g)}</div>` + list.map(() => {
      const k = i++, it = FLAT[k];
      return `<label class="demo-check" style="display:block;margin:3px 0"><input type="checkbox" data-i="${k}"${on.has(k) ? " checked" : ""}> ${it.crit ? `<span class="tag bad">${T("关键", "critical")}</span> ` : ""}${esc(it.text)} <small>${it.ids.map(link).join(" ")}</small></label>`;
    }).join("")).join("");
  };
  const drawOut = () => {
    const w = FLAT.map((it) => (it.crit ? 3 : 1)), tot = w.reduce((a, b) => a + b, 0);
    const got = FLAT.reduce((s, _, i) => s + (on.has(i) ? w[i] : 0), 0);
    const blockers = FLAT.filter((it, i) => it.crit && !on.has(i));
    const soft = FLAT.filter((it, i) => !it.crit && !on.has(i)).length;
    const score = got / tot;
    const verdict = blockers.length ? T(`不能上线：${blockers.length} 项关键未完成`, `Blocked: ${blockers.length} critical item(s) open`) : soft ? T(`可以上线，还有 ${soft} 项重要事项`, `Ready, with ${soft} important item(s) open`) : T("可以上线", "Ready to launch");
    $(".cl-out").innerHTML = `${stats([
        [T("加权得分", "Weighted score"), `${(score * 100).toFixed(0)}%`, score >= 0.9 ? "pos" : "neg"],
        [T("关键项未完成", "Critical items open"), String(blockers.length), blockers.length ? "neg" : "pos"],
        [T("结论", "Verdict"), verdict, blockers.length ? "neg" : "pos"],
      ])}
      ${meters([[T("完成度", "Done"), got, tot, blockers.length ? 2 : 3, `${got} / ${tot}`]])}
      ${mathLine(String.raw`\text{score} = \frac{\sum_i w_i x_i}{\sum_i w_i} = \frac{${got}}{${tot}} = ${(score * 100).toFixed(0)}\% \qquad (w = 3 \text{ ${T("关键", "critical")}}, \; 1 \text{ ${T("重要", "important")}})`)}
      ${blockers.length ? `<div class="demo-log">${blockers.map((b) => `<div class="bad">${esc(b.text)} → ${b.ids.map(link).join(" ")}</div>`).join("")}</div>` : ""}`;
  };
  const setPreset = (btn, set) => {
    on = set;
    root.querySelectorAll(".demo-btns .demo-btn").forEach((b) => b.classList.toggle("on", b === btn));
    drawList(); drawOut();
  };
  $(".cl-list").addEventListener("change", (e) => {
    const i = e.target?.dataset?.i; if (i == null) return;
    if (e.target.checked) on.add(+i); else on.delete(+i);
    drawOut();
  });
  $(".cl-draft").addEventListener("click", () => setPreset($(".cl-draft"), new Set(FLAT.map((_, i) => i).filter((i) => !DRAFT.has(i)))));
  $(".cl-final").addEventListener("click", () => setPreset($(".cl-final"), new Set(FLAT.map((_, i) => i))));
  $(".cl-none").addEventListener("click", () => setPreset($(".cl-none"), new Set()));
  drawList(); drawOut();
}
