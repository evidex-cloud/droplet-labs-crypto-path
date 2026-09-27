// capstone — the launch simulator. Ten steps take Harbor from Remi's twelve words to a governed, secured launch on Base.
// Every step computes its artifact live with the course engines: Remi's address from the teaching mnemonic (BIP39/32/44, on a
// button), the thank-you transaction hash, HBR's supply, storage slot and CREATE addresses, the Boats allowlist root, the
// circulating supply by month, the 5,000-player airdrop root and Sam's claim calldata (on a button), the pool price, swap and
// sandwich bound, the HIP-1 proposalId and quorum test, the treasury's health factor, a real EIP-2612 permit signed with Sam's
// teaching key, and a multisig theft probability. Each step has one or two design decisions; the course's choice is
// preselected, and every other option raises a red flag with the lesson that explains it. All keys are public teaching keys.
// Network actions are simulated (no network).
import * as E from "./_eth.js";
import * as D from "./_defi.js";
import { stepper, bindStepper, stats, mathLine, esc } from "./_viz.js";
import { COURSE } from "../content/manifest.js?v=1";

const HBR_ONE = 10n ** 18n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const LES = new Map(COURSE.stages.flatMap((s) => s.lessons.map((l, k) => [l.id, { ...l, num: `${s.n}.${k + 1}` }])));
  const link = (id) => { const l = LES.get(id); return l ? `<a href="#lesson/${id}">${l.num} · ${esc(en ? l.titleEn : l.title)}</a>` : ""; };
  const N = (x, d = 0) => E.fmtNum(x, d);
  const USD = (x, d = 2) => E.fmtUsd(x, d);
  const short = (a, n = 4) => E.short(a, n);

  const remi = E.cast("remi"), sam = E.cast("sam");
  const HBR_TEST = E.createAddress(remi.address, 0), HBR = E.createAddress(remi.address, 1), BOATS = E.createAddress(remi.address, 2);
  const TREASURY = "0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F", SHOP = E.cast("harbor-shop").address;
  const P0 = D.HARBOR.pool.y / D.HARBOR.pool.x; // $0.02

  // the course's design is the default; every other option is a flagged mistake
  const C = { seed: "paper", token: "v2", tests: "fuzz", addr: "n1", admin: "safe", hbradm: "renounce", mint: "cei", cliff: "12", launch: "airdrop",
    claim: "account", slip: "0.5", lp: "lock", delay: "43200", tadmin: "renounce", borrow: "15000", agent: "session", safe: "3of5", permit: "exact" };
  const cache = {};
  const visited = new Set();

  // ---------- red flags (depend only on the choices) ----------
  const flags = () => {
    const F = [];
    const add = (step, zh, e, ids) => F.push({ step, text: T(zh, e), ids });
    if (C.seed === "cloud") add(1, "助记词拍照存在云笔记里：谁攻破那个账号，谁就拥有雷米的所有钥匙。", "The twelve words are a photo in cloud notes: whoever breaks into that account owns every key Remi has.", ["wallets-keys"]);
    if (C.token === "mint") add(2, "HBR 留了一个“以后发奖励用”的 owner 铸造函数：200 万美元的完全稀释估值押在一台笔记本上。", "HBR keeps an owner-only mint “for future rewards”: the $2,000,000 FDV rests on one laptop.", ["design-method", "token-features"]);
    if (C.tests === "unit") add(2, "只有单元测试：测试一课里那个“给自己转 1 wei 总量就多 1 wei”的 bug 会被带上主网。", "Unit tests only: the 1-wei self-transfer bug from the testing lesson ships to mainnet.", ["testing"]);
    if (C.addr === "n0") add(3, "主网配置写成了 0x4D68…Fc53：雷米在 Base 主网的 nonce 0 是那笔答谢转账，这个地址上永远不会有代码，转进去的代币就没了。", "The mainnet config says 0x4D68…Fc53: Remi's nonce 0 on Base was the thank-you transfer, so that address will never hold code and tokens sent there are gone.", ["deploy-token", "deploy-upgrade"]);
    if (C.admin === "remi") add(3, "主网上 HBR 的管理员先放在雷米的热钱包上、之后再移交：在那之前，偷到它就能授予封顶的铸造角色，钓鱼雷米成了最便宜的攻击。", "Mainnet HBR deployed with Remi's hot key as admin, to be handed over later: until then, stealing it grants the capped mint role, and phishing Remi is the cheapest attack.", ["deploy-token", "opsec"]);
    if (C.hbradm === "keep") add(8, "Safe 保留了 HBR 的管理员角色：持有人一销毁 HBR，3 个签名者就能授予铸造角色、把销毁的量重新铸回来——“总量固定”只是承诺，不是规则。", "The Safe keeps HBR's admin role: once holders burn HBR, three signers could grant the mint role and re-mint what was burned, so the fixed supply is a promise, not a rule.", ["token-features", "design-method"]);
    if (C.mint === "late") add(4, "先 _safeMint、后记账：白名单里的合约能在 onERC721Received 里重入，一份证明铸出好几艘船。", "_safeMint before marking the claim: an allowlisted contract re-enters through onERC721Received and mints several boats with one proof.", ["vulnerabilities", "build-nft"]);
    if (C.cliff === "0") add(5, "内部人没有锁定期：第 6 个月团队和早期投资人手里已有 425 万枚可卖的 HBR，全砸进池子能拿走约 45,871 USDC，价格跌约 71%。", "No insider cliff: by month 6 the team and backers hold 4.25M liquid HBR; dumped into the pool that takes about 45,871 USDC and cuts the price about 71%.", ["supply-emissions"]);
    if (C.launch === "presale") add(5, "公开预售、许诺涨幅：豪威测试的四个条件全部成立——这是一次证券发行。", "A public presale that promises gains: every term of the Howey test holds — a securities offering.", ["securities-law", "launch-mechanisms"]);
    if (C.claim === "bitmap") add(6, "用调用者自报的序号做位图：叶子里没有序号，萨姆拿同一份证明能以 #0、#1、#2……反复领取。", "A bitmap keyed by a caller-supplied index: the leaf has no index, so Sam could claim as #0, #1, #2 … with one proof.", ["airdrops"]);
    if (C.slip === "5") add(7, "默认滑点 5%：一笔 10,000 USDC 的买单最多能被夹走 500 美元。", "5% default slippage: a sandwich can take up to $500 from a 10,000 USDC buy.", ["mev"]);
    if (C.lp === "dao") add(7, "LP 代币直接交给 DAO：花 401,203.61 美元买下法定人数，就能投票把整个池子提走——攻击自己给自己付账。", "LP tokens handed straight to the DAO: buying the quorum for $401,203.61 could vote the whole pool out, so the attack pays for itself.", ["design-method", "daos"]);
    if (C.delay === "86400") add(8, "votingDelay 写成 86,400：代币按区块计时，在 Base 上这是 2 天，不是 1 天。", "votingDelay set to 86,400 on a block clock: that is 2 days on Base, not 1.", ["daos"]);
    if (C.tadmin === "keep") add(8, "部署者保留了时间锁的管理员角色：它能给自己授予提案者角色，DAO 名存实亡。", "The deployer kept the timelock's admin role: it can grant itself the proposer role, a DAO in name only.", ["daos"]);
    if (C.borrow === "20000") add(9, "借 20,000 USDC：健康因子 1.114，ETH 只要跌 10.2% 到 2,424.24 美元就会被清算。", "Borrowing 20,000 USDC: health factor 1.114, liquidated if ETH falls 10.2% to $2,424.24.", ["lending", "defi-attacks"]);
    if (C.agent === "key") add(9, "港务长智能体直接握着金库的钥匙：一次提示注入就能搬走金库。", "The harbourmaster agent holds a treasury key: one prompt injection can move the treasury.", ["ai-x-crypto", "agent-payments"]);
    if (C.safe === "2of5") add(10, "2/5 多签、没有时间锁：这正是 Drift 的配置，2026 年 4 月损失 2.8526 亿美元。", "A 2-of-5 Safe with no timelock: Drift's setup, which lost $285.26M in April 2026.", ["opsec", "hack-casebook"]);
    if (C.permit === "unlimited") add(10, "商店让萨姆签无限额、永不过期的 permit：一次被钓鱼的签名就能拿走萨姆的全部 HBR（至少是空投的 2,500 枚），以及萨姆以后收到的一切。", "The shop asks Sam for an unlimited permit that never expires: one phished signature exposes Sam's whole HBR balance (at least the 2,500 airdropped HBR) and anything Sam receives later.", ["token-features", "staying-safe"]);
    return F;
  };

  // ---------- decision buttons ----------
  const dec = (key, label, opts) => `<div class="demo-row"><span class="demo-label">${label}</span><div class="demo-seg">${opts.map(([v, zh, e, bad]) => `<button type="button" data-dec="${key}" data-v="${v}" class="${C[key] === v ? "on" : ""}">${T(zh, e)}${bad ? " ⚠︎" : ""}</button>`).join("")}</div></div>`;
  const kv = (k, v, hl) => `<div class="kv"><span class="k">${k}</span><span class="v${hl ? " hl" : ""}">${v}</span></div>`;
  const code = (s) => `<code style="word-break:break-all">${esc(s)}</code>`;

  // ---------- the ten steps ----------
  const STEPS = [
    { zh: "① 钥匙与第一笔交易", en: "① Keys and the first transaction", lessons: ["wallets-keys", "transactions", "gas-eip1559"],
      body: () => {
        if (!cache.tx) cache.tx = E.signTx({ type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000, to: sam.address, value: 5000000000000000n, data: "0x" }, remi.key);
        const w = cache.wallet;
        return `<p class="demo-meta">${T("教学助记词（公开的，切勿存入资金；也绝不要在这里输入真实助记词）：", "Teaching mnemonic (public, never fund it; never type a real seed phrase here):")} <code>${esc(E.REMI_MNEMONIC)}</code></p>
          <div class="demo-btns"><button type="button" class="demo-btn cap-derive">${T("从 12 个单词推导账户 #0（PBKDF2 × 2,048）", "Derive account #0 from the 12 words (PBKDF2 × 2,048)")}</button></div>
          ${kv(T("路径", "Path"), "m/44'/60'/0'/0/0")}
          ${kv(T("推导出的地址", "Derived address"), w ? `${code(w.address)} ${w.address === remi.address ? "✓" : "✗"}` : T("尚未推导——点上面的按钮", "not derived yet — press the button"), !!w)}
          ${kv(T("答谢交易（Base，nonce 0，0.005 ETH 给萨姆）", "Thank-you tx (Base, nonce 0, 0.005 ETH to Sam)"), code(short(cache.tx.hash, 8)), true)}
          ${kv(T("原始交易长度", "Raw transaction"), `${(cache.tx.raw.length - 2) / 2} B`)}
          ${mathLine(String.raw`21{,}000 \times 0.012 \text{ gwei} = 252 \text{ gwei}\ (\text{max}), \qquad 21{,}000 \times 0.006 = 126 \text{ gwei}\ (\text{${T("实付", "paid")}})`)}
          ${dec("seed", T("12 个单词放在哪里", "Where the 12 words live"), [["paper", "纸上 / 金属板，离线", "paper or metal, offline"], ["cloud", "拍照存进云笔记", "a photo in cloud notes", true]])}`;
      } },
    { zh: "② HBR 的代码与测试", en: "② HBR's code and tests", lessons: ["build-erc20", "token-features", "testing"],
      body: () => {
        if (!cache.inv) {
          const r = E.rng(2026), who = ["remi", "sam", "shop"], bal = { remi: 10n ** 26n, sam: 0n, shop: 0n };
          let self = 0;
          for (let i = 0; i < 256; i++) {
            const f = who[Math.floor(r() * 3)], t = who[Math.floor(r() * 3)], v = (bal[f] * BigInt(Math.floor(r() * 1000))) / 1000n;
            if (f === t) self++;
            bal[f] -= v; bal[t] += v; // OpenZeppelin order: debit, then credit (a self-transfer changes nothing)
          }
          cache.inv = { sum: bal.remi + bal.sam + bal.shop, self };
        }
        const ok = cache.inv.sum === 10n ** 26n;
        return `${kv(T("总量 S（基本单位）", "Supply S (base units)"), code("100000000000000000000000000"), true)}
          ${mathLine(String.raw`S = 10^{8} \times 10^{18} = 10^{26}, \qquad \sum_a \mathrm{bal}(a) = S`)}
          ${kv(T("transfer 的函数选择器", "transfer selector"), code("0x" + E.selector("transfer(address,uint256)")))}
          ${kv(T("萨姆的余额插槽 keccak256(pad(Sam) ‖ pad(0))", "Sam's balance slot keccak256(pad(Sam) ‖ pad(0))"), code(short(E.mappingSlot(sam.address, 0), 8)))}
          ${C.tests === "fuzz"
            ? kv(T("不变式：256 次随机转账后", "Invariant after 256 random transfers"), `${ok ? "Σ bal = S ✓" : "✗"} ${T(`（其中 ${cache.inv.self} 次是给自己转账）`, `(${cache.inv.self} of them self-transfers)`)}`, ok)
            : kv(T("不变式", "Invariant"), T("没跑", "not run"))}
          ${dec("token", T("代币合约", "Token contract"), [["v2", "HBR v2：一次铸满 10^26，封顶的铸造角色不授予任何人", "HBR v2: all 10^26 minted once, capped mint role granted to nobody"], ["mint", "owner 可随时铸造“发奖励用”", "owner can mint “for rewards”", true]])}
          ${dec("tests", T("测试", "Tests"), [["fuzz", "单元 + 模糊 + 不变式", "unit + fuzz + invariant"], ["unit", "只有单元测试", "unit tests only", true]])}`;
      } },
    { zh: "③ 部署：测试网与主网", en: "③ Deploy: testnet and mainnet", lessons: ["deploy-token", "deploy-upgrade", "dev-toolchain"],
      body: () => `${kv("Base Sepolia · createAddress(Remi, 0)", code(HBR_TEST))}
          ${kv("Base · createAddress(Remi, 1)", code(HBR), true)}
          ${mathLine(String.raw`\text{addr} = \text{keccak256}\big(\text{rlp}([\text{Remi}, n])\big)[12{:}32]`)}
          ${kv(T("部署 HBR v2 的 Gas", "Gas to deploy HBR v2"), `2,135,642 × 0.006 gwei ≈ 12,814 gwei ≈ ${USD(2135642 * 0.006e-9 * 2700, 3)}`)}
          <p class="demo-meta">${T("主网上雷米的 nonce 0 已经用在答谢转账上，所以同一个脚本在主网落到 nonce 1。“授予 → 核对 → 放弃”的交接只在 Base Sepolia 上演练；主网上 HBR 的管理员从构造函数起就是 3/5 Safe（0xa4A2…740a）。", "On mainnet Remi's nonce 0 was the thank-you transfer, so the same script lands at nonce 1. The grant → check → renounce handover is rehearsed on Base Sepolia only; on mainnet HBR's admin is the 3-of-5 Safe (0xa4A2…740a) from the constructor.")}</p>
          ${dec("addr", T("游戏配置里的主网 HBR 地址", "Mainnet HBR address in the game config"), [["n1", "createAddress(Remi, 1) = 0x81e2…DB18", "createAddress(Remi, 1) = 0x81e2…DB18"], ["n0", "沿用测试网的 0x4D68…Fc53", "reuse the testnet's 0x4D68…Fc53", true]])}
          ${dec("admin", T("主网 HBR 构造函数里的 admin", "admin in mainnet HBR's constructor"), [["safe", "3/5 Safe（交接已在测试网演练）", "the 3-of-5 Safe (handover rehearsed on the testnet)"], ["remi", "雷米的热钱包，之后再移交", "Remi's hot key, hand over later", true]])}` },
    { zh: "④ Harbor Boats", en: "④ Harbor Boats", lessons: ["build-nft", "nft-standards", "merkle-trees"],
      body: () => {
        if (!cache.allow) {
          const addr = (i) => (i === 0 ? sam.address : E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:" + i).slice(12))));
          const leaf = (a) => E.keccak256(E.keccak256(E.abiEncode(["address"], [a])));
          const t = E.merkleBuild(Array.from({ length: 1000 }, (_, i) => leaf(addr(i))));
          cache.allow = { root: E.hex0x(t.root), proof: E.merkleProofFor(t, 0).length };
        }
        return `${kv(T("合约地址 createAddress(Remi, 2)", "Contract createAddress(Remi, 2)"), code(BOATS), true)}
          ${kv(T("白名单根（前 1,000 名玩家）", "Allowlist root (first 1,000 players)"), code(short(cache.allow.root, 8)))}
          ${kv(T("萨姆的白名单证明", "Sam's allowlist proof"), T(`${cache.allow.proof} 个哈希`, `${cache.allow.proof} hashes`))}
          ${mathLine(String.raw`\lceil \log_2 1{,}000 \rceil = 10, \qquad R = 4{,}000 \times 0.002 = 8 \text{ ETH}, \qquad 0.005 \times 5\% = 0.00025 \text{ ETH}`)}
          ${kv(T("版税接收方（ERC-2981，500 基点）", "Royalty receiver (ERC-2981, 500 bps)"), code(short(TREASURY)))}
          ${dec("mint", T("白名单铸造的顺序", "Allowlist mint order"), [["cei", "先记领取，再 _safeMint（+ nonReentrant）", "mark claimed, then _safeMint (+ nonReentrant)"], ["late", "先 _safeMint，再记领取", "_safeMint, then mark claimed", true]])}`;
      } },
    { zh: "⑤ 代币经济与发行方式", en: "⑤ Tokenomics and the launch route", lessons: ["supply-emissions", "launch-mechanisms", "securities-law"],
      body: () => {
        const A = D.HARBOR.allocations, nc = A.map((a) => (a.name === "Team" || a.name === "Early backers" ? { ...a, cliffMonths: 0 } : a));
        const al = C.cliff === "0" ? nc : A;
        const c = (m) => D.circulatingSupply(al, m).total;
        const dump = D.cpGetAmountOut(4_250_000, D.HARBOR.pool.x, D.HARBOR.pool.y);
        return `${stats([
            [T("TGE 流通", "Circulating at TGE"), `${N(c(0) / 1e6, 1)}M`, "acc"],
            [T("第 6 个月", "Month 6"), `${N(c(6) / 1e6, 2)}M`, C.cliff === "0" ? "neg" : "acc"],
            [T("第 12 个月", "Month 12"), `${N(c(12) / 1e6, 1)}M`, "acc"],
            [T("FDV（0.02 美元）", "FDV at $0.02"), USD(D.fdv(P0, 1e8), 0), ""],
          ])}
          ${mathLine(String.raw`\mathrm{FDV} = 0.02 \times 10^{8} = \$2{,}000{,}000, \qquad \mathrm{MC}_0 = 0.02 \times 2 \times 10^{7} = \$400{,}000`)}
          ${C.cliff === "0" ? kv(T("第 6 个月可卖的内部人代币砸进池子", "Month-6 insider tokens dumped into the pool"), `4,250,000 HBR → ${N(dump, 0)} USDC`) : ""}
          ${dec("cliff", T("团队与早期投资人的锁定期", "Team and backer cliff"), [["12", "12 个月", "12 months"], ["0", "没有", "none", true]])}
          ${dec("launch", T("怎样把 HBR 交到人手里", "How HBR reaches people"), [["airdrop", "空投给玩家 + 资金池定价，不公开出售", "airdrop to players + pool sets the price, no public sale"], ["presale", "公开预售：“上所后 10 倍”", "public presale: “10× once listed”", true]])}`;
      } },
    { zh: "⑥ 空投：一个根，5,000 名玩家", en: "⑥ Airdrop: one root, 5,000 players", lessons: ["airdrops", "merkle-trees", "gas-optimization"],
      body: () => {
        const a = cache.air;
        return `<div class="demo-btns"><button type="button" class="demo-btn cap-tree">${T("建 5,000 片叶子的默克尔树并证明萨姆的领取", "Build the 5,000-leaf tree and prove Sam's claim")}</button></div>
          ${kv(T("根", "Root"), a ? code(short(a.root, 8)) : T("尚未计算——点上面的按钮", "not computed yet — press the button"), !!a)}
          ${a ? kv(T("萨姆的叶子（2,500 HBR）", "Sam's leaf (2,500 HBR)"), code(short(a.leaf, 8))) : ""}
          ${a ? kv(T("证明 / 验证", "Proof / verify"), `${a.proof} × 32 B · MerkleProof.verify → ${a.ok}`) : ""}
          ${a ? kv("claim(address,uint256,bytes32[]) calldata", `${a.cd} B · ${T("选择器", "selector")} 0x${E.selector("claim(address,uint256,bytes32[])")}`) : ""}
          ${mathLine(String.raw`\ell = \lceil \log_2 5{,}000 \rceil = 13, \qquad 1{,}000 \times 2{,}500 + 4{,}000 \times 1{,}875 = 10{,}000{,}000 \text{ HBR}`)}
          ${dec("claim", T("合约怎样记住谁已领取", "How the contract remembers claims"), [["account", "mapping(address => bool)，按账户", "mapping(address => bool), by account"], ["bitmap", "按调用者给的序号记位图", "bitmap by a caller-supplied index", true]])}`;
      } },
    { zh: "⑦ HBR/USDC 资金池", en: "⑦ The HBR/USDC pool", lessons: ["amm", "mev", "design-method"],
      body: () => {
        const slip = +C.slip / 100, s = D.cpSwap(D.HARBOR.pool, 1_000, "yToX"), sw = D.sandwich({ ...D.HARBOR.pool, victimIn: 10_000, slippage: slip });
        return `${mathLine(String.raw`P = \frac{y}{x} = \frac{100{,}000}{5{,}000{,}000} = \$0.02, \qquad k = xy = 5 \times 10^{11}`)}
          ${kv(T("萨姆用 1,000 USDC 买到", "Sam's 1,000 USDC buys"), `${N(s.out, 2)} HBR · ${T("均价", "avg")} ${USD(s.execPrice, 5)}`)}
          ${kv(T(`最少收到（滑点 ${C.slip}%）`, `Minimum out (${C.slip}% slippage)`), `${N(s.out * (1 - slip), 2)} HBR`)}
          ${kv(T("夹子攻击对 10,000 USDC 买单的上限", "Sandwich bound on a 10,000 USDC buy"), `${T("萨姆损失", "Sam loses")} ${USD(sw.victimLossQuote)} · ${T("马洛里赚", "Mallory makes")} ${USD(sw.attackerProfit)}`, C.slip !== "5")}
          ${dec("slip", T("商店默认滑点", "Shop's default slippage"), [["0.5", "0.5%", "0.5%"], ["1", "1%", "1%"], ["5", "5%", "5%", true]])}
          ${dec("lp", T("LP 代币去哪里", "Where the LP tokens go"), [["lock", "锁仓合约，第 48 个月释放给 DAO", "a lock contract releasing to the DAO at month 48"], ["dao", "直接交给 DAO 金库", "straight to the DAO treasury", true]])}`;
      } },
    { zh: "⑧ DAO 与时间锁", en: "⑧ The DAO and its timelock", lessons: ["daos", "governance", "design-method"],
      body: () => {
        if (!cache.pid) {
          const prize = E.cast("harbor-cup-prizes").address, market = E.cast("harbor-cup-market").address;
          const cds = [E.encodeCall("transfer(address,uint256)", [prize, 50_000n * HBR_ONE]), E.encodeCall("transfer(address,uint256)", [market, 700n * 10n ** 6n])];
          cache.pid = E.hex0x(E.keccak256(E.abiEncode(["address[]", "uint256[]", "bytes[]", "bytes32"], [[HBR, E.USDC.base], [0n, 0n], cds, E.keccakHex("HIP-1: Fund the Harbor Cup final")])));
        }
        const q = D.quorumReached({ forVotes: 5.2e6, againstVotes: 1.1e6, abstain: 0.3e6, supply: 1e8, quorumPct: 0.04 });
        const buy = D.cpGetAmountIn(4_000_000, D.HARBOR.pool.y, D.HARBOR.pool.x);
        const days = C.delay === "43200" ? 1 : 2;
        return `${kv(T("HIP-1 的 proposalId", "HIP-1 proposalId"), code(short(cache.pid, 8)), true)}
          ${kv(T("投票：赞成 5.2M，反对 1.1M，弃权 0.3M", "Vote: 5.2M For, 1.1M Against, 0.3M Abstain"), `${N(q.counted / 1e6, 1)}M ≥ 4M · ${q.passed ? T("通过", "Succeeded") : T("未通过", "Defeated")}`)}
          ${mathLine(String.raw`T_{\min} = ${days} + 7 + 2 = ${days + 9} \text{ ${T("天", "days")}}, \qquad \frac{\text{CoC}}{\text{VaR}} = \frac{${N(buy, 0).replace(/,/g, "{,}")}}{227{,}000} \approx ${(buy / 227000).toFixed(2)}`)}
          ${dec("delay", "votingDelay", [["43200", "43,200 个区块（1 天）", "43,200 blocks (1 day)"], ["86400", "86,400（“一天的秒数”）", "86,400 (“a day in seconds”)", true]])}
          ${dec("tadmin", T("时间锁的管理员角色", "Timelock admin role"), [["renounce", "只有 Governor 能提案，守护者只能取消，部署者放弃", "Governor proposes, guardian can only cancel, deployer renounces"], ["keep", "部署者保留", "the deployer keeps it", true]])}
          ${dec("hbradm", T("上线时 HBR 的管理员角色", "HBR's admin role at launch"), [["renounce", "Safe 放弃它：从此没人能授予铸造角色，总量永远固定", "the Safe renounces it: nobody can ever grant the mint role, supply fixed for good"], ["keep", "Safe 保留它", "the Safe keeps it", true]])}`;
      } },
    { zh: "⑨ 金库与港务长", en: "⑨ Treasury and the harbourmaster", lessons: ["lending", "rwa", "agent-payments"],
      body: () => {
        const debt = +C.borrow, hf = D.healthFactor([{ valueUSD: 27_000, liqThreshold: 0.825 }], debt), lp = D.liquidationPrice({ collateralAmount: 10, liqThreshold: 0.825, debtUSD: debt });
        return `${stats([
            [T("健康因子", "Health factor"), hf.toFixed(3), hf >= 1.3 ? "pos" : "neg"],
            [T("清算价", "Liquidation price"), USD(lp), ""],
            [T("离现价", "Below $2,700"), `${((1 - lp / 2700) * 100).toFixed(1)}%`, hf >= 1.3 ? "pos" : "neg"],
          ])}
          ${mathLine(String.raw`\mathrm{HF} = \frac{27{,}000 \times 0.825}{${N(debt).replace(/,/g, "{,}")}} = ${hf.toFixed(3)}`)}
          ${kv(T("国库券基金（示意 3.6% 净收益）", "T-bill fund (illustrative 3.6% net)"), `100,000 × 3.6% = ${USD(3600, 0)} / ${T("年", "yr")}`)}
          ${kv(T("港务长：繁忙的一晚", "Harbourmaster: a busy night"), `800 × $0.01 = $8 · ${T("最坏损失", "worst case")} min(20 × 7, 150) = $140`)}
          ${dec("borrow", T("以 10 ETH 抵押借多少", "Borrow against 10 ETH"), [["15000", "15,000 USDC", "15,000 USDC"], ["20000", "20,000 USDC", "20,000 USDC", true]])}
          ${dec("agent", T("港务长的签名权", "The harbourmaster's authority"), [["session", "会话密钥：每笔 ≤ 0.05 美元、每天 ≤ 20 美元、白名单、7 天过期", "session key: ≤ $0.05 a call, ≤ $20 a day, allow-list, 7 days"], ["key", "直接给它一把金库钥匙", "a treasury key", true]])}`;
      } },
    { zh: "⑩ 安全、合规与上线日", en: "⑩ Security, compliance and launch day", lessons: ["opsec", "threat-model", "token-features"],
      body: () => {
        const unlimited = C.permit === "unlimited";
        const key = C.permit;
        if (!cache.permit || cache.permit.key !== key) {
          const MAX = (1n << 256n) - 1n;
          const td = E.permitTypedData({ name: "Harbor", version: "1", chainId: 8453, verifyingContract: HBR, owner: sam.address, spender: SHOP, value: unlimited ? MAX : 1250n * HBR_ONE, nonce: 0, deadline: unlimited ? MAX : 1_790_003_600n });
          const dg = E.typedDataHash(td), sg = E.signTypedData(td, sam.key);
          cache.permit = { key, digest: E.hex0x(dg), sig: sg.sig, rec: E.recoverAddress(dg, sg.sig) };
        }
        const p = cache.permit;
        const theft = (m, n, c) => { let s = 0; const Cn = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return r; }; for (let i = m; i <= n; i++) s += Cn(n, i) * c ** i * (1 - c) ** (n - i); return s; };
        const m = C.safe === "3of5" ? 3 : 2;
        const exposure = unlimited ? 2_500 : 1_250;
        return `${kv(T("商店请求的 permit（EIP-712 摘要）", "The shop's permit request (EIP-712 digest)"), code(short(p.digest, 8)))}
          ${kv(T("用萨姆的教学密钥签名，还原出的签名者", "Signed with Sam's teaching key; recovered signer"), `${code(short(p.rec))} ${p.rec === sam.address ? "✓" : "✗"}`)}
          ${kv(T("暴露 = min(授权额度, 余额) × 价格", "Exposure = min(allowance, balance) × price"), `${unlimited ? "≥ " : ""}${N(exposure)} HBR × $0.02 = ${unlimited ? "≥ " : ""}${USD(exposure * P0)}${unlimited ? T("（萨姆的全部 HBR，至少是空投的 2,500 枚），外加萨姆以后收到的一切", " (Sam's whole balance, at least the 2,500 airdropped HBR), plus anything Sam receives later") : ""}`, !unlimited)}
          ${kv(T(`Safe ${m}/5 被盗概率（每把钥匙 5%，假设独立）`, `Safe ${m}-of-5 theft probability (5% per key, assumed independent)`), `${(theft(m, 5, 0.05) * 100).toFixed(2)}%`, m === 3)}
          <p class="demo-meta">${T("上线页只写 HBR 能做什么，不写它会值多少；白皮书式披露；每个国家先问律师（本课不是法律意见）。上线后盯：供应量不变式、时间锁队列、治理提案、池价与健康因子、网站包哈希、Base 状态。", "The launch page says what HBR does, never what it will be worth; a white-paper-style disclosure; counsel in each country first (this course is not legal advice). After launch, monitor: the supply invariant, timelock queues, new proposals, pool price and health factor, the website bundle hash, Base's status.")}</p>
          ${dec("safe", T("管理员设置", "Admin setup"), [["3of5", "3/5 Safe → 48 小时时间锁", "3-of-5 Safe → 48 h timelock"], ["2of5", "2/5 Safe，无时间锁", "2-of-5 Safe, no timelock", true]])}
          ${dec("permit", T("商店让萨姆签什么", "What the shop asks Sam to sign"), [["exact", "恰好 1,250 HBR（一张赛季通行证），1 小时后过期", "exactly 1,250 HBR (a season pass), expires in 1 hour"], ["unlimited", "无限额，永不过期", "unlimited, never expires", true]])}`;
      } },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("发布模拟器：十步，从 12 个单词到上线的 Harbor", "Launch simulator: ten steps from twelve words to a live Harbor")}</div>
    ${stepper("cap-st", STEPS.length, lang)}
    <div class="demo-block cap-panel"></div>
    <div class="cap-sum"></div>
    <p class="demo-tip">${T("试试：先一步步看完课程选定的设计（没有红旗），再故意改错几项——每个带 ⚠︎ 的选项都会在下面的报告里冒出一面红旗，并告诉你该回看哪一课。所有地址、哈希、根和签名都是在你的浏览器里现算的；网络动作是模拟的。", "Try it: step through the course's design first (no red flags), then choose a few ⚠︎ options on purpose. Each one raises a red flag in the report below and names the lesson to revisit. Every address, hash, root and signature is computed live in your browser; network actions are simulated.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0;

  const drawSummary = () => {
    const F = flags();
    const ready = F.length === 0 && visited.size === STEPS.length;
    $(".cap-sum").innerHTML = `${stats([
        [T("看过的步骤", "Steps checked"), `${visited.size} / ${STEPS.length}`, visited.size === STEPS.length ? "pos" : "acc"],
        [T("红旗", "Red flags"), String(F.length), F.length ? "neg" : "pos"],
        [T("结论", "Verdict"), ready ? T("可以上线", "ready to launch") : F.length ? T("先修红旗", "fix the flags first") : T("继续检查", "keep checking"), ready ? "pos" : F.length ? "neg" : "acc"],
      ])}
      ${F.length ? `<div class="demo-log">${F.map((f) => `<div class="bad">${T(`第 ${f.step} 步：`, `Step ${f.step}: `)}${esc(f.text)} → ${f.ids.map(link).filter(Boolean).join(" · ")}</div>`).join("")}</div>`
        : `<p class="demo-meta">${T("没有红旗：这就是整门课一路做出的设计。", "No red flags: this is the design the course built, step by step.")}</p>`}`;
  };
  const draw = () => {
    const s = STEPS[cur];
    visited.add(cur);
    $(".cap-panel").innerHTML = `<div class="demo-label">${T(s.zh, s.en)}</div>${s.body()}
      <p class="demo-meta">${T("相关课程：", "Lessons: ")}${s.lessons.map(link).filter(Boolean).join(" · ")}</p>`;
    drawSummary();
  };

  $(".cap-panel").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.dec) { C[b.dataset.dec] = b.dataset.v; draw(); return; }
    if (b.classList.contains("cap-derive")) {
      const w = E.walletFromMnemonic(E.REMI_MNEMONIC, { index: 0 });
      cache.wallet = { address: w.address };
      draw();
    } else if (b.classList.contains("cap-tree")) {
      const addr = (i) => (i === 0 ? sam.address : E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:" + i).slice(12))));
      const amt = (i) => (i < 1000 ? 2500n : 1875n) * HBR_ONE;
      const lv = []; for (let i = 0; i < 5000; i++) lv.push(E.airdropLeaf(addr(i), amt(i)));
      const t = E.merkleBuild(lv), pf = E.merkleProofFor(t, 0);
      const cd = E.encodeCall("claim(address,uint256,bytes32[])", [sam.address, 2500n * HBR_ONE, pf.map((x) => E.hex0x(x))]);
      cache.air = { root: E.hex0x(t.root), leaf: E.hex0x(lv[0]), proof: pf.length, ok: E.merkleVerify(lv[0], pf, t.root), cd: (cd.length - 2) / 2 };
      draw();
    }
  });
  bindStepper(root, "cap-st", STEPS.length, (i) => { cur = i; draw(); });
}
