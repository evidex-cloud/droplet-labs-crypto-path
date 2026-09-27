// nft-beyond-art-games — what Sam's boat #1 really guarantees when things happen: the studio shuts down, bans Sam, another
// game wants to read the boat, Sam sells it, nobody pins the files any more, or the boat owns an ERC-6551 account.
// Each layer (ownership record, files, game function, resale) is marked survives / depends / lost. The ownership column is
// computed with _evm.NFTSim; the rest is a scenario model (no network).
import * as E from "./_eth.js";
import { NFTSim } from "./_evm.js";
import { seg, onSeg, stats, esc } from "./_viz.js";

const SAM = E.cast("sam").address, P417 = E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:417").slice(12)));

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const OK = ["ok", T("保留", "survives")], MAY = ["hl", T("看情况", "depends")], NO = ["bad", T("失去", "lost")];
  const SC = {
    shutdown: { name: T("Harbor 关闭服务器", "Harbor shuts its servers"), rows: [
      [OK, T("所有权记录在 Base 上，与 Harbor 的服务器无关，ownerOf(1) 仍是萨姆。", "The record lives on Base, not on Harbor's servers: ownerOf(1) is still Sam.")],
      [MAY, T("IPFS 上的文件只要还有人固定（pin）就在；CID 能验证，任何人都可以接手固定。", "The IPFS files stay as long as someone pins them; the CID verifies, so anyone can take over pinning.")],
      [NO, T("船能做什么（速度、比赛、升级）全在 Harbor 的游戏服务器里，服务器没了，这些就没了。", "What the boat does (speed, races, upgrades) lives in Harbor's game servers; they are gone.")],
      [MAY, T("仍然可以转让和出售，但买家买的是一件收藏品，不再是能开的船。", "It can still be transferred and sold, but a buyer gets a collectible, not a boat to sail.")]] },
    ban: { name: T("Harbor 封禁萨姆的账号", "Harbor bans Sam's account"), rows: [
      [OK, T("合约里没有封禁开关：萨姆仍然拥有 1 号船，也能转走。", "The contract has no ban switch: Sam still owns boat #1 and can move it.")],
      [OK, T("文件不变。", "The files are unchanged.")],
      [NO, T("游戏服务器可以无视这个代币：萨姆登不进去，船也开不了。", "The game server can ignore the token: Sam can't log in or sail.")],
      [OK, T("萨姆可以把船卖给没被封的玩家——链上所有权是可以带走的那一部分。", "Sam can sell the boat to a player who isn't banned: the on-chain part is the portable part.")]] },
    other: { name: T("另一款游戏想展示萨姆的船", "Another game wants to show Sam's boat"), rows: [
      [OK, T("任何人都能读 ownerOf(1) 和萨姆的签名，确认萨姆就是船主。", "Anyone can read ownerOf(1) and check Sam's signature to confirm Sam owns it.")],
      [OK, T("tokenURI 和 CID 是公开的，对方可以读到名字、属性和图片。", "tokenURI and the CID are public: the other game can read the name, traits and image.")],
      [MAY, T("船在那边能做什么，要那款游戏自己写代码、自己定规则；代币不会自动变成能开的 3D 模型。", "What the boat can do there is that game's own code and rules; a token does not turn into a sailable 3D model by itself.")],
      [OK, T("转让照旧。所谓“互通”，是一份商业合作，不是代币自带的属性。", "Transfers work as before. “Interoperability” is a business deal, not a property of the token.")]] },
    sell: { name: T("萨姆在市场上卖掉船", "Sam sells the boat on a marketplace"), rows: [
      [OK, T("付款和转移在同一笔交易里原子完成：ownerOf(1) 变成玩家 #417。", "Payment and transfer settle atomically in one transaction: ownerOf(1) becomes Player #417.")],
      [OK, T("文件不变，新船主看到的是同一艘船。", "The files don't change; the new owner sees the same boat.")],
      [MAY, T("游戏服务器只要按 ownerOf 读链上状态，新船主登录就能开这艘船。", "If the game server reads ownerOf from the chain, the new owner can sail it at the next login.")],
      [MAY, T("5% 版税是否支付，取决于市场是否尊重 ERC-2981。", "Whether the 5% royalty is paid depends on whether the market honours ERC-2981.")]] },
    unpinned: { name: T("没人再固定这些文件", "Nobody pins the files any more"), rows: [
      [OK, T("所有权不受影响。", "Ownership is unaffected.")],
      [NO, T("tokenURI 指向的 CID 找不到提供者：钱包和市场里只剩一张空白图。", "The CID that tokenURI points to has no provider: wallets and markets show a blank picture.")],
      [MAY, T("游戏可能用自己服务器上的美术资源照常渲染。", "The game may still render the boat from its own servers.")],
      [MAY, T("还能卖，但买家看不到船长什么样。谁手里有原文件，就能重新固定——CID 会证明它就是原文件。", "Still sellable, but buyers can't see it. Anyone who kept the file can re-pin it, and the CID proves it is the original.")]] },
    tba: { name: T("1 号船有一个 ERC-6551 账户，里面有 3 张帆", "Boat #1 has an ERC-6551 account holding 3 sails"), rows: [
      [OK, T("账户归“船的主人”控制：卖船就连带把 3 张帆一起卖了。", "The account is controlled by whoever owns the boat: selling the boat sells the 3 sails with it.")],
      [OK, T("船和帆各有各的元数据。", "The boat and the sails each keep their own metadata.")],
      [MAY, T("游戏要主动读取这个账户里的东西，帆才会出现在船上。", "The game must read the account's contents for the sails to appear on the boat.")],
      [MAY, T("风险：挂单成交之前，萨姆可以先把帆转走——买家要检查账户状态，市场要把它写进订单。", "Risk: Sam could move the sails out just before the listing fills; buyers must check the account's state, and markets must bind it into the order.")]] },
  };
  const LAYERS = [T("链上所有权（Base 上的 ERC-721）", "On-chain ownership (ERC-721 on Base)"), T("文件与图片（IPFS）", "Files and image (IPFS)"), T("船能做什么（Harbor 服务器）", "What the boat does (Harbor's servers)"), T("转让与出售", "Transfer and resale")];
  let sc = "shutdown";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("萨姆的 1 号船，到底保证了什么？", "What does Sam's boat #1 actually guarantee?")}</div>
    ${seg("nbg-sc", Object.keys(SC).map((k) => [k, SC[k].name]), sc)}
    <div class="nbg-table"></div>
    <div class="nbg-stats"></div>
    <p class="demo-tip">${T("看什么：每个场景里，链上所有权那一行几乎总是“保留”，出问题的是链下那几层：谁在固定文件、谁的服务器决定船能做什么。一个 NFT 保证的是记录，不是功能。", "What to notice: in every scenario the on-chain ownership row almost always survives; what breaks are the off-chain layers — who pins the files, whose servers decide what the boat does. An NFT guarantees the record, not the function.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const sim = new NFTSim({ name: "Harbor Boats", symbol: "BOAT" }); sim.mint(SAM, 1n);
    if (sc === "sell") sim.transferFrom(SAM, SAM, P417, 1n);
    const owner = sim.ownerOf(1n) === SAM ? T("萨姆", "Sam") : T("玩家 #417", "Player #417");
    const rows = SC[sc].rows;
    $(".nbg-table").innerHTML = `<table><tr><th>${T("层", "Layer")}</th><th>${T("结果", "Outcome")}</th><th style="text-align:left">${T("为什么", "Why")}</th></tr>` +
      rows.map(([[cls, word], why], i) => `<tr><td>${esc(LAYERS[i])}</td><td><span class="tag ${cls}" style="white-space:nowrap">${esc(word)}</span></td><td style="text-align:left">${esc(why)}</td></tr>`).join("") + "</table>";
    const count = (w) => rows.filter(([[c]]) => c === w).length;
    $(".nbg-stats").innerHTML = stats([["ownerOf(1)", esc(owner), "acc"], [T("保留", "Survives"), String(count("ok")), "pos"], [T("看情况", "Depends"), String(count("hl"))], [T("失去", "Lost"), String(count("bad")), count("bad") ? "neg" : ""]]);
  };
  onSeg(root, "nbg-sc", (v) => { sc = v; draw(); });
  draw();
}
