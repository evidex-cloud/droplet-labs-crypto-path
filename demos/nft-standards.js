// nft-standards — an ERC-721 playground on _evm.NFTSim (OpenZeppelin v5 semantics and custom errors) for Harbor Boats:
// mint, transfer, approve one token, approve an operator for all tokens, the safeTransferFrom receiver check, a boat stuck in
// a contract, a token that does not exist. Every event is also shown as the log it becomes (topics via _eth.encodeEvent):
// ERC-721's Transfer has the same topic0 as ERC-20's but three indexed arguments. Plain JS model, no network.
import * as E from "./_eth.js";
import { NFTSim } from "./_evm.js";
import { stats, logLine, esc } from "./_viz.js";

const SAM = E.cast("sam").address, REMI = E.cast("remi").address, MAL = E.cast("mallory").address;
const P417 = E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:417").slice(12)));
const MARKET = E.cast("harbor-market").address;                 // an operator contract (teaching address)
const VAULT = E.cast("vault-without-hook").address;             // a contract with no onERC721Received (teaching address)
const EVSIG = { Transfer: "Transfer(address,address,uint256)", Approval: "Approval(address,address,uint256)", ApprovalForAll: "ApprovalForAll(address,address,bool)" };
const EVIDX = { Transfer: [true, true, true], Approval: [true, true, true], ApprovalForAll: [true, true, false] };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const NAMES = { [SAM]: T("萨姆", "Sam"), [REMI]: T("雷米", "Remi"), [MAL]: T("马洛里", "Mallory"), [P417]: T("玩家 #417", "Player #417"), [MARKET]: "HarborMarket", [VAULT]: T("无回调的保险库合约", "vault (no hook)") };
  const nm = (a) => NAMES[a] || (/^0x0{40}$/i.test(a) ? "0x0" : E.short(a, 4));
  let sim;
  const STEPS = [
    { label: T("① 雷米给萨姆铸造 1 号和 2 号船", "① Remi mints boats #1 and #2 to Sam"), sig: "mint(Sam, 1); mint(Sam, 2)", run: () => { sim.mint(SAM, 1n); sim.mint(SAM, 2n); } },
    { label: T("② 萨姆把 2 号船转给玩家 #417", "② Sam sends boat #2 to Player #417"), sig: "transferFrom(Sam, #417, 2) · caller Sam", run: () => sim.transferFrom(SAM, SAM, P417, 2n) },
    { label: T("③ 马洛里想拿走萨姆的 1 号船", "③ Mallory tries to take Sam's boat #1"), sig: "transferFrom(Sam, Mallory, 1) · caller Mallory", run: () => sim.transferFrom(MAL, SAM, MAL, 1n) },
    { label: T("④ 萨姆授权 HarborMarket 管理自己全部的船", "④ Sam approves HarborMarket for all boats"), sig: "setApprovalForAll(HarborMarket, true) · caller Sam", run: () => sim.setApprovalForAll(SAM, MARKET, true) },
    { label: T("⑤ HarborMarket 把 1 号船从萨姆转给玩家 #417", "⑤ HarborMarket moves boat #1 from Sam to Player #417"), sig: "transferFrom(Sam, #417, 1) · caller HarborMarket", run: () => sim.transferFrom(MARKET, SAM, P417, 1n) },
    { label: T("⑥ 玩家 #417 用 safeTransferFrom 把 2 号船发给一个没有回调的合约", "⑥ Player #417 sends boat #2 with safeTransferFrom to a contract without the hook"), sig: "safeTransferFrom(#417, vault, 2) · caller #417", run: () => safeTransfer(P417, P417, VAULT, 2n) },
    { label: T("⑦ ……同样的转账改用 transferFrom", "⑦ …the same transfer with plain transferFrom"), sig: "transferFrom(#417, vault, 2) · caller #417", run: () => sim.transferFrom(P417, P417, VAULT, 2n), stuck: true },
    { label: T("⑧ 查询一艘不存在的船 ownerOf(99)", "⑧ Ask for a boat that doesn't exist: ownerOf(99)"), sig: "ownerOf(99)", run: () => sim.ownerOf(99n) },
  ];
  // OpenZeppelin v5: safeTransferFrom = transferFrom + checkOnERC721Received; a receiver without the hook reverts everything
  const safeTransfer = (caller, from, to, id) => {
    sim.snapshot();
    try { sim.transferFrom(caller, from, to, id); } catch (e) { sim.restore(); throw e; }
    if (to === VAULT) { sim.restore(); const e = new Error(`ERC721InvalidReceiver(${to})`); Object.assign(e, { name: "ERC721InvalidReceiver", selector: "0x" + E.selector("ERC721InvalidReceiver(address)") }); throw e; }
    sim._snaps.pop();
  };

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("ERC-721 实验台：Harbor 船只的铸造、转账与授权", "ERC-721 bench: minting, transferring and approving Harbor boats")}</div>
    <div class="demo-btns nst-steps">${STEPS.map((s, i) => `<button type="button" class="demo-btn${i === 0 ? " on" : ""}" data-step="${i}">${s.label}</button>`).join("")}
      <button type="button" class="demo-btn nst-reset">${T("清空重来", "Reset")}</button></div>
    <div class="nst-state"></div>
    <div class="demo-log nst-log"></div>
    <p class="demo-meta">${T("用 OpenZeppelin v5 语义的 JS 模型（NFTSim）运行，无网络；错误名、选择器和日志主题都是真实计算的。HarborMarket 与保险库合约用的是教学地址。", "Runs on a JS model with OpenZeppelin v5 semantics (NFTSim), no network; error names, selectors and log topics are computed for real. HarborMarket and the vault use teaching addresses.")}</p>
    <p class="demo-tip">${T("按顺序点 ①→⑧：看马洛里为什么被拒（ERC721InsufficientApproval），一次 setApprovalForAll 之后市场能动萨姆的每一艘船，safeTransferFrom 怎样挡住一次会让船永远卡住的转账，而普通 transferFrom 不会。每个事件都是 4 个主题：事件签名加三个索引参数。", "Click ① → ⑧ in order: see why Mallory is refused (ERC721InsufficientApproval), how one setApprovalForAll lets the market move every boat Sam owns, and how safeTransferFrom blocks a transfer that plain transferFrom lets through — leaving the boat stuck for good. Every event is a log with 4 topics: the event signature plus three indexed arguments.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".nst-log");

  const draw = () => {
    const rows = [];
    for (const id of [1n, 2n]) {
      let owner = null, appr = null;
      try { owner = sim.ownerOf(id); appr = sim.getApproved(id); } catch { /* not minted yet */ }
      rows.push(`<tr><td>#${id}</td><td>${owner ? esc(nm(owner)) : T("（未铸造）", "(not minted)")}</td><td>${appr && !/^0x0{40}$/i.test(appr) ? esc(nm(appr)) : "—"}</td><td><code>${owner ? "ipfs://&lt;folder-CID&gt;/" + id + ".json" : "—"}</code></td></tr>`);
    }
    const ops = [SAM, P417].filter((o) => sim.isApprovedForAll(o, MARKET)).map((o) => `${esc(nm(o))} → HarborMarket`);
    $(".nst-state").innerHTML = `<table><tr><th>tokenId</th><th>ownerOf</th><th>getApproved</th><th>tokenURI</th></tr>${rows.join("")}</table>` +
      stats([[T("萨姆 balanceOf", "Sam balanceOf"), String(sim.balanceOf(SAM))], [T("#417 balanceOf", "#417 balanceOf"), String(sim.balanceOf(P417))], [T("保险库 balanceOf", "Vault balanceOf"), String(sim.balanceOf(VAULT)), sim.balanceOf(VAULT) > 0n ? "neg" : ""], [T("全部授权的操作员", "Operators"), ops.length ? ops.join("; ") : "—"], [T("存在的船", "Boats in existence"), String(sim.totalSupply)]]);
  };
  const run = (i) => {
    const s = STEPS[i], n0 = sim.events.length;
    try {
      const out = s.run();
      logLine(log, `<b>${esc(s.sig)}</b> ✓${typeof out === "string" ? " → " + esc(nm(out)) : ""}`, "ok");
      for (const ev of sim.events.slice(n0)) {
        const vals = ev.name === "Transfer" ? [ev.args.from, ev.args.to, ev.args.tokenId] : ev.name === "Approval" ? [ev.args.owner, ev.args.approved, ev.args.tokenId] : [ev.args.owner, ev.args.operator, ev.args.approved];
        const lg = E.encodeEvent(EVSIG[ev.name], vals, EVIDX[ev.name]);
        logLine(log, `&nbsp;&nbsp;${ev.name}(${vals.map((v) => (typeof v === "string" ? esc(nm(v)) : String(v))).join(", ")}) · ${lg.topics.length} topics: ${lg.topics.map((t, j) => `<code>${j === 0 ? t.slice(0, 10) + "…" : "…" + t.slice(-8)}</code>`).join(" ")} · data ${lg.data === "0x" ? T("空", "empty") : `<code>${E.short(lg.data, 4)}</code>`}`);
      }
      if (s.stuck) logLine(log, T("保险库合约没有任何能转出 NFT 的函数：2 号船从此卡在里面，谁也拿不出来。", "The vault has no function that can move an NFT out: boat #2 is now stuck there for good."), "warn");
    } catch (e) {
      logLine(log, `<b>${esc(s.sig)}</b> ✗ ${T("回滚", "reverts")}: <b>${esc(e.message.replace(/0x[0-9a-fA-F]{40}/g, (a) => nm(E.toChecksumAddress(a))))}</b>${e.selector ? ` · ${T("选择器", "selector")} <code>${e.selector}</code>` : ""} · ${T("状态和事件都没有改变", "state and events unchanged")}`, "bad");
    }
    draw();
  };
  const reset = () => { sim = new NFTSim({ name: "Harbor Boats", symbol: "BOAT" }); log.innerHTML = ""; draw(); };
  $(".nst-steps").addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) run(+b.dataset.step); });
  $(".nst-reset").addEventListener("click", reset);
  reset();
}
