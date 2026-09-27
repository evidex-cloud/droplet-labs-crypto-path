// solana-programs — PDA and ATA finder with the real ed25519 off-curve check. find_program_address tries bump 255, 254, …
// and hashes sha256(seeds ‖ [bump] ‖ program id ‖ "ProgramDerivedAddress"); the first result that is NOT a valid ed25519
// point is the PDA (so no private key can exist for it). Addresses were cross-checked with @solana/web3.js.
// Teaching keys and the HBR mint are public teaching values — never fund them. No network.
import * as E from "./_eth.js";
import { seg, onSeg, stats, hexFields, barChart, mathLine, esc } from "./_viz.js";

const kp = (l) => E.solanaKeypair(E.sha256(E.utf8("crypto-path:" + l)));
const PEOPLE = { remi: kp("remi-solana"), sam: kp("sam-solana"), mallory: kp("mallory-solana") };
const MINT = kp("hbr-mint"), HARBOR = kp("harbor-pass-program");
const PROGRAMS = { harbor: HARBOR.address, token: E.SOLANA.tokenProgram, token2022: E.SOLANA.token2022, ata: E.SOLANA.ataProgram };
const seedBytes = (s) => (s.kind === "text" ? E.utf8(s.v) : PEOPLE[s.kind].pub);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const PRESETS = {
    vault: { prog: "harbor", seeds: [{ kind: "text", v: "vault" }], zh: "Harbor 金库 [\"vault\"]", en: "Harbor vault [\"vault\"]" },
    pass: { prog: "harbor", seeds: [{ kind: "text", v: "pass" }, { kind: "sam" }], zh: "萨姆的通行证 [\"pass\", 萨姆]", en: "Sam's pass [\"pass\", Sam]" },
    textbook: { prog: "token", seeds: [{ kind: "text", v: "vault" }, { kind: "remi" }], zh: "教科书例子 [\"vault\", 雷米]（Token 程序）", en: "Textbook [\"vault\", Remi] (Token program)" },
    boat: { prog: "harbor", seeds: [{ kind: "text", v: "boat" }, { kind: "text", v: "0" }], zh: "船 #0 [\"boat\", \"0\"]", en: "Boat #0 [\"boat\", \"0\"]" },
  };
  const name = (k) => ({ remi: T("雷米", "Remi"), sam: T("萨姆", "Sam"), mallory: T("马洛里", "Mallory") }[k]);
  let tab = "pda", preset = "vault", owner = "remi", tprog = "token2022";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("PDA 与 ATA 查找器：真实的 ed25519 曲线外检查", "PDA and ATA finder: the real ed25519 off-curve check")}</div>
    <div class="demo-row">${seg("pda-tab", [["pda", "PDA"], ["ata", T("关联代币账户 ATA", "Associated token account")], ["stats", T("bump 统计", "Bump statistics")], ["trap", T("种子陷阱", "Seed trap")]], tab)}</div>
    <div class="pda-body"></div>
    <p class="demo-meta">${T("教学密钥与 HBR 教学铸币账户都是公开的，切勿存入资金。地址已用 @solana/web3.js 核对。", "Teaching keys and the teaching HBR mint are public — never fund them. Addresses were checked against @solana/web3.js.")}</p>
    <p class="demo-tip">${T("试试：“Harbor 金库”要试 3 个 bump——255 和 254 恰好落在曲线上，253 才落在曲线外。再去“bump 统计”里派生 500 个 PDA：平均大约试 2 次，因为每次约有一半的概率落在曲线外。", "Try it: “Harbor vault” needs 3 bumps — 255 and 254 happen to land on the curve, 253 lands off it. Then derive 500 PDAs under “Bump statistics”: about 2 tries on average, because each try has roughly even odds of landing off the curve.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const body = () => $(".pda-body");

  const renderPda = () => {
    const p = PRESETS[preset], progId = PROGRAMS[p.prog];
    const seeds = p.seeds.map(seedBytes);
    const r = E.findProgramAddress(seeds, progId);
    const rows = r.tried.map((t) => { const h = E.sha256(E.concat(...seeds, Uint8Array.of(t.bump), E.base58Decode(progId), E.utf8("ProgramDerivedAddress"))); return `<tr${t.onCurve ? "" : ' class="hl"'}><td>${t.bump}</td><td><code>${E.hex(h).slice(0, 16)}…</code></td><td>${t.onCurve ? T("在曲线上 → 可能有私钥，丢弃", "on the curve → a key could exist, reject") : T("不在曲线上 → 这就是 PDA ✓", "off the curve → this is the PDA ✓")}</td></tr>`; }).join("");
    body().innerHTML = `
      <div class="demo-row">${seg("pda-pre", Object.entries(PRESETS).map(([k, v]) => [k, T(v.zh, v.en)]), preset)}</div>
      <div class="kv"><span class="k">${T("程序 ID", "Program id")}</span><span class="v"><code style="word-break:break-all">${progId}</code></span>
        <span class="k">${T("种子", "Seeds")}</span><span class="v">${p.seeds.map((s) => (s.kind === "text" ? `"${esc(s.v)}"` : name(s.kind) + " (32 B)")).join(" ‖ ")}</span></div>
      ${hexFields([
        ...p.seeds.map((s, i) => ({ hex: E.hex(seedBytes(s)), label: T(`种子 ${i + 1}`, `seed ${i + 1}`), cls: i === 0 ? 1 : 3 })),
        { hex: r.bump.toString(16).padStart(2, "0"), label: `bump = ${r.bump}`, cls: 2 },
        { hex: E.hex(E.base58Decode(progId)), label: T("程序 ID", "program id"), cls: 4 },
        { hex: E.hex(E.utf8("ProgramDerivedAddress")), label: '"ProgramDerivedAddress"', cls: 5 },
      ], { wrap: 70 })}
      <table><thead><tr><th>bump</th><th>SHA-256</th><th>${T("ed25519 检查", "ed25519 check")}</th></tr></thead><tbody>${rows}</tbody></table>
      ${stats([
        ["PDA", `<code>${E.short(r.address, 6)}</code>`, "acc"],
        [T("规范 bump", "Canonical bump"), `${r.bump}`],
        [T("尝试次数", "Tries"), `${r.tried.length}`],
        [T("链上查找成本", "On-chain find cost"), `${E.fmtNum(1500 + 1500 * (r.tried.length - 1))} CU`],
      ])}
      <p class="demo-meta">${T("成本按文档：create_program_address 1,500 CU，find_program_address 每多试一个 bump 再加 1,500 CU。所以程序通常把 bump 存下来。", "Costs per the docs: create_program_address is 1,500 CU, and find_program_address adds 1,500 CU for every failed bump — which is why programs store the bump.")}</p>`;
    onSeg(root, "pda-pre", (k) => { preset = k; renderPda(); });
  };

  const renderAta = () => {
    const o = PEOPLE[owner], prog = tprog === "token2022" ? E.SOLANA.token2022 : E.SOLANA.tokenProgram;
    const r = E.associatedTokenAddress(o.pub, MINT.pub, prog);
    const rent = E.rentExemptLamports(165, 2540);
    body().innerHTML = `
      <div class="demo-row">${seg("ata-owner", [["remi", name("remi")], ["sam", name("sam")], ["mallory", name("mallory")]], owner)} ${seg("ata-prog", [["token2022", "Token-2022"], ["token", "SPL Token"]], tprog)}</div>
      <div class="kv">
        <span class="k">${T("钱包地址（ed25519 公钥）", "Wallet address (ed25519 public key)")}</span><span class="v"><code style="word-break:break-all">${o.address}</code></span>
        <span class="k">${T("HBR 教学铸币账户", "HBR teaching mint")}</span><span class="v"><code style="word-break:break-all">${MINT.address}</code></span>
        <span class="k">${T("ATA 程序", "ATA program")}</span><span class="v"><code style="word-break:break-all">${E.SOLANA.ataProgram}</code></span>
        <span class="k">${T("关联代币账户地址", "Associated token account")}</span><span class="v hl"><code style="word-break:break-all">${r.address}</code></span>
      </div>
      ${hexFields([
        { hex: E.hex(o.pub), label: T("种子 1：钱包", "seed 1: wallet"), cls: 1 },
        { hex: E.hex(E.base58Decode(prog)), label: T("种子 2：代币程序 ID", "seed 2: token program id"), cls: 3 },
        { hex: E.hex(MINT.pub), label: T("种子 3：铸币账户", "seed 3: mint"), cls: 4 },
        { hex: r.bump.toString(16).padStart(2, "0"), label: `bump = ${r.bump}`, cls: 2 },
      ], { wrap: 70 })}
      ${stats([
        [T("bump", "Bump"), `${r.bump}`],
        [T("尝试次数", "Tries"), `${r.tried.length}`],
        [T("账户大小", "Account size"), "165 B"],
        [T("押金（现行费率）", "Deposit (today's rate)"), `${E.fmtNum(rent)} lamports`, "acc"],
      ])}
      <p class="demo-meta">${T("同一个钱包、同一个铸币账户，换一个代币程序就得到另一个 ATA——种子里包含了代币程序 ID。任何人都能算出这个地址，所以给别人转 HBR 时不必先问对方的代币账户在哪。", "Same wallet, same mint, different token program → a different ATA: the token program id is one of the seeds. Anyone can compute this address, so you never need to ask someone where their HBR account is.")}</p>`;
    onSeg(root, "ata-owner", (k) => { owner = k; renderAta(); });
    onSeg(root, "ata-prog", (k) => { tprog = k; renderAta(); });
  };

  const renderStats = () => {
    body().innerHTML = `<div class="demo-btns"><button type="button" class="demo-btn on pda-run">${T("派生 500 个 PDA（种子 [\"boat\", i]）", "Derive 500 PDAs (seeds [\"boat\", i])")}</button></div><div class="pda-out"><p class="demo-meta">${T("点按钮开始（约需半秒）。", "Press the button to start (about half a second).")}</p></div>`;
    $(".pda-run").addEventListener("click", () => {
      const N = 500, hist = new Array(9).fill(0); let sum = 0;
      for (let i = 0; i < N; i++) { const k = E.findProgramAddress([E.utf8("boat"), E.utf8(String(i))], HARBOR.address).tried.length; sum += k; hist[Math.min(k, 9) - 1]++; }
      const bars = [];
      for (let k = 1; k <= 8; k++) { bars.push({ label: `${k}`, value: hist[k - 1], cls: 0 }); }
      $(".pda-out").innerHTML = stats([[T("平均尝试次数", "Average tries"), (sum / N).toFixed(2), "acc"], [T("理论期望", "Expected"), "2.00"], [T("一次就成", "First try"), `${hist[0]} / ${N}`]]) +
        mathLine(String.raw`\Pr[k \text{ ${T("次", "tries")}}] = \left(\tfrac12\right)^{k}, \quad \mathbb{E}[k] = \sum_{k \ge 1} k \left(\tfrac12\right)^{k} = 2`) +
        barChart({ bars, xlabel: T("找到 PDA 所需的尝试次数（期望：250、125、63、31 …）", "tries needed to find the PDA (expected: 250, 125, 63, 31 …)") });
    });
  };

  const renderTrap = () => {
    const a = E.findProgramAddress(["ab", "c"], HARBOR.address), b = E.findProgramAddress(["a", "bc"], HARBOR.address);
    const c = E.findProgramAddress(["pass", PEOPLE.sam.pub], HARBOR.address), d = E.findProgramAddress(["pass", PEOPLE.mallory.pub], HARBOR.address);
    body().innerHTML = `<div class="kv">
      <span class="k">["ab", "c"]</span><span class="v"><code>${a.address}</code></span>
      <span class="k">["a", "bc"]</span><span class="v"><code>${b.address}</code></span></div>
      <div class="demo-log"><div class="${a.address === b.address ? "bad" : "ok"}">${a.address === b.address ? T("同一个地址！种子是直接拼接的，没有长度前缀：\"ab\" ‖ \"c\" 和 \"a\" ‖ \"bc\" 是同样的字节 616263。", "The same address! Seeds are concatenated with no length prefix: \"ab\" ‖ \"c\" and \"a\" ‖ \"bc\" are the same bytes 616263.") : "?"}</div>
      <div class="warn">${T("如果两个可变长度的用户输入（比如用户名 + 船名）直接当种子，两个不同的用户可能撞上同一个账户。", "If two variable-length user inputs (say a player name and a boat name) are used directly as seeds, two different users can collide on the same account.")}</div>
      <div class="ok">${T("修法：用固定长度的种子（32 字节公钥、定长整数），或者给变长种子加上长度/分隔符。按公钥派生就没问题：", "The fix: fixed-length seeds (32-byte public keys, fixed-width integers), or add a length or separator to variable ones. Seeding by public key is safe:")} ["pass", ${T("萨姆", "Sam")}] → <code>${E.short(c.address, 5)}</code> · ["pass", ${T("马洛里", "Mallory")}] → <code>${E.short(d.address, 5)}</code></div></div>`;
  };

  const render = () => (tab === "pda" ? renderPda() : tab === "ata" ? renderAta() : tab === "stats" ? renderStats() : renderTrap());
  onSeg(root, "pda-tab", (k) => { tab = k; render(); });
  render();
}
