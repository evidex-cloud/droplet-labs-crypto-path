// token-features-honeypot — spot the line that turns a token into a trap. Six short excerpts in the style of real scam tokens
// (hidden mint, owner-set tax, honeypot sell block, blocklist, max-transaction switch) plus one bounded feature for contrast.
// Pure reading exercise: nothing is executed.
import { stats, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const CASES = [
    {
      title: T("“奖励空投”函数", "An “airdrop rewards” function"),
      code: [
        "function airdropRewards(address to, uint256 v) external {",
        "    require(msg.sender == dev, \"only dev\");",
        "    _mint(to, v);",
        "}",
      ],
      bad: [2],
      why: T("隐藏的增发：开发者想铸多少就铸多少，没有任何上限。“总量 10 亿”只是一句话；开发者可以印币后砸进池子。", "A hidden mint: the developer can create any amount, with no cap. “Total supply 1B” is just words — the dev can print tokens and dump them into the pool."),
    },
    {
      title: T("可调的卖出税", "An adjustable sell tax"),
      code: [
        "uint256 public sellTax = 3; // percent",
        "function setTaxes(uint256 s) external onlyOwner {",
        "    sellTax = s;",
        "}",
        "// in _update: fee = to == pair ? v * sellTax / 100 : 0;",
      ],
      bad: [2],
      why: T("owner 可以把税率设成任何值，包括 100%：买入正常，卖出时全部被扣走。安全的写法会用一个常量上限，例如 require(s <= 5)。", "The owner can set any rate, including 100%: buys work, a sell hands everything to the owner. A safe version bounds it with a constant, e.g. require(s <= 5)."),
    },
    {
      title: T("转账钩子", "A transfer hook"),
      code: [
        "function _update(address from, address to, uint256 v)",
        "    internal override",
        "{",
        "    if (to == pair && from != owner()) revert();",
        "    super._update(from, to, v);",
        "}",
      ],
      bad: [3],
      why: T("典型的“貔貅盘”：发往流动性池（pair）的转账——也就是卖出——除了 owner 之外一律回滚。你能买进，却永远卖不出去。", "A classic honeypot: any transfer to the pool (pair) — that is, any sell — reverts unless it comes from the owner. You can buy, but never sell."),
    },
    {
      title: T("“防机器人”名单", "An “anti-bot” list"),
      code: [
        "mapping(address => bool) public isBot;",
        "function setBots(address[] calldata a, bool b) external onlyOwner {",
        "    for (uint256 i; i < a.length; i++) isBot[a[i]] = b;",
        "}",
        "// in _update: require(!isBot[from], \"bot\");",
      ],
      bad: [1, 2, 4],
      why: T("owner 随时可以把任何地址标成“机器人”，从此它的币再也转不动。这是一份不受约束的黑名单；稳定币也有冻结功能，但那是公开披露的发行方风险，不是藏在“防机器人”名义下的开关。", "The owner can flag any address as a “bot” at any time, and its tokens can never move again. It is an unbounded blocklist; stablecoins freeze too, but as a disclosed issuer power, not a switch hidden behind an “anti-bot” label."),
    },
    {
      title: T("单笔上限", "A max-transaction limit"),
      code: [
        "uint256 public maxTx = 1_000_000e18;",
        "function setMaxTx(uint256 m) external onlyOwner {",
        "    maxTx = m;",
        "}",
        "// in _update: if (from != owner()) require(v <= maxTx);",
      ],
      bad: [2],
      why: T("owner 能把上限调成 0，于是除了自己谁都转不动——等于一键把所有人锁住。上限本身不是问题，可被随意调到 0 才是。", "The owner can set the limit to 0, and then nobody except the owner can move tokens — a one-click lockout. A limit is not the problem; one that can be set to 0 at will is."),
    },
    {
      title: T("HBR v2 的铸币函数（对照组）", "HBR v2's mint (for contrast)"),
      code: [
        "function mint(address to, uint256 v)",
        "    external onlyRole(MINTER_ROLE) { _mint(to, v); }",
        "// ERC20Capped: reverts if totalSupply() would exceed 10^26",
        "// constructor: _mint(holder, 100_000_000e18)",
      ],
      bad: [],
      why: T("这里没有藏起来的陷阱：铸币受硬上限约束，而部署时已经铸满 10^26，只有先销毁才可能再铸；角色是公开的，可以查谁持有它。你仍然该去查——但这是一个有边界、可见的权力。", "No hidden trap here: minting is bounded by a hard cap, and all 10^26 exist from deployment, so minting is only possible after burns; the role is public and you can check who holds it. You should still check — but it is a bounded, visible power."),
    },
  ];
  let idx = 0, score = 0, answered = new Set();
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("找出那一行：哪一行把代币变成了陷阱？", "Spot the line: which line turns this token into a trap?")}</div>
    <div class="tfh-stats"></div>
    <div class="demo-label tfh-title"></div>
    <div class="tfh-code"></div>
    <div class="demo-btns"><button type="button" class="demo-btn tfh-none">${T("这段没有陷阱", "No red flag here")}</button><button type="button" class="demo-btn on tfh-next">${T("下一段 ▶", "Next excerpt ▶")}</button></div>
    <div class="tfh-out"></div>
    <p class="demo-tip">${T("点你认为有问题的那一行代码。注意规律：危险几乎总是“某个 owner 能随时改的数字或名单”，而且藏在转账路径里。", "Click the line you think is dangerous. Notice the pattern: the danger is almost always a number or list the owner can change at any time, wired into the transfer path.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const c = CASES[idx];
    $(".tfh-title").textContent = `${idx + 1} / ${CASES.length} · ${c.title}`;
    $(".tfh-code").innerHTML = `<div class="term" style="white-space:normal;padding:8px 0">${c.code.map((l, i) => `<button type="button" class="tfh-line" data-l="${i}" style="display:block;width:100%;text-align:left;border:0;border-radius:4px;background:none;color:inherit;font:inherit;padding:1px 12px;white-space:pre;cursor:pointer">${esc(l)}</button>`).join("")}</div>`;
    $(".tfh-out").innerHTML = "";
    $(".tfh-stats").innerHTML = stats([[T("得分", "Score"), `${score} / ${answered.size}`, "acc"]]);
    root.querySelectorAll(".tfh-line").forEach((b) => b.addEventListener("click", () => answer(+b.dataset.l)));
  };
  const answer = (line) => {
    const c = CASES[idx];
    const right = line === null ? c.bad.length === 0 : c.bad.includes(line);
    if (!answered.has(idx)) { answered.add(idx); if (right) score++; }
    root.querySelectorAll(".tfh-line").forEach((b) => { const i = +b.dataset.l; b.style.outline = c.bad.includes(i) ? "2px solid var(--red)" : i === line ? "2px dashed var(--muted)" : "none"; });
    $(".tfh-out").innerHTML = `<div class="demo-log ${right ? "ok" : "bad"}">${right ? "✓ " + T("对。", "Right.") : "✗ " + T("不是这里。", "Not quite.")} ${esc(c.why)}</div>`;
    $(".tfh-stats").innerHTML = stats([[T("得分", "Score"), `${score} / ${answered.size}`, "acc"]]);
  };
  $(".tfh-none").addEventListener("click", () => answer(null));
  $(".tfh-next").addEventListener("click", () => { idx = (idx + 1) % CASES.length; draw(); });
  draw();
}
