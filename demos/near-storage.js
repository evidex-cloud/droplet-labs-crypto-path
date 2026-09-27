// near-storage — what a Harbor game contract would lock for storage on NEAR (10^19 yoctoNEAR per byte = 1 NEAR per 100 KB)
// and what it would earn from the 30% gas rebate (floor price 0.0001 NEAR per Tgas). Pure arithmetic with the protocol
// constants from the fact sheet (Sept 2026); player counts and move counts are illustrative inputs.
import { slider, bindSliders, stats, mathLine, meters } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("NEAR 上的 Harbor：存储质押与 30% Gas 返还", "Harbor on NEAR: storage staking and the 30% gas rebate")}</div>
    <div class="demo-grid">
      ${slider("ns-code", T("合约代码大小（KB）", "Contract code (KB)"), 50, 1000, 10, 300)}
      ${slider("ns-players", T("玩家数", "Players"), 100, 100000, 100, 5000)}
      ${slider("ns-bytes", T("每位玩家的记录（字节）", "Bytes per player record"), 50, 2000, 10, 200)}
      ${slider("ns-moves", T("每天的操作次数", "Moves per day"), 1000, 200000, 1000, 20000)}
      ${slider("ns-tgas", T("每次操作消耗（Tgas）", "Gas per move (Tgas)"), 1, 30, 1, 5)}
      ${slider("ns-price", T("Gas 价格（底价的倍数）", "Gas price (× floor)"), 1, 10, 0.5, 1)}
    </div>
    <div class="ns-stats"></div>
    <div class="ns-math"></div>
    <div class="ns-meters"></div>
    <p class="demo-tip">${T("看什么：存储是“锁”不是“花”——删掉数据，NEAR 就回来了；所以合约通常让玩家注册时自带存储押金。把每位玩家的记录调大，看锁定量怎样线性增长；再调高每天的操作次数，看 30% 返还怎样变成开发者的一份稳定收入。", "What to notice: storage is locked, not spent — delete the data and the NEAR comes back, which is why contracts ask players for a storage deposit at sign-up. Raise the bytes per player and watch the lock grow linearly; raise the moves per day and watch the 30% rebate become a steady income for the developer.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const f = (x, d = 3) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const tf = (x, d = 3) => f(x, d).replace(/,/g, "{,}");
  bindSliders(root, {
    "ns-code": (v) => v + " KB", "ns-players": (v) => (+v).toLocaleString("en-US"), "ns-bytes": (v) => v + " B",
    "ns-moves": (v) => (+v).toLocaleString("en-US"), "ns-tgas": (v) => v + " Tgas", "ns-price": (v) => (+v).toFixed(1) + "×",
  }, (v) => {
    const codeB = v["ns-code"] * 1000, playersB = v["ns-players"] * v["ns-bytes"];
    const lockCode = codeB / 1e5, lockPlayers = playersB / 1e5, lock = lockCode + lockPlayers;
    const price = 0.0001 * v["ns-price"], gasDay = v["ns-moves"] * v["ns-tgas"] * price, rebateDay = 0.3 * gasDay;
    $(".ns-stats").innerHTML = stats([
      [T("代码锁定", "Locked for code"), f(lockCode, 2) + " NEAR"],
      [T("玩家数据锁定", "Locked for player data"), f(lockPlayers, 2) + " NEAR"],
      [T("每位玩家", "Per player"), f(v["ns-bytes"] / 1e5, 4) + " NEAR", "acc"],
      [T("每天燃烧的 Gas", "Gas burned per day"), f(gasDay, 3) + " NEAR"],
      [T("合约每天分得 30%", "Contract's 30% per day"), f(rebateDay, 3) + " NEAR", "pos"],
      [T("一年返还", "Rebate per year"), f(rebateDay * 365, 1) + " NEAR", "pos"],
    ]);
    $(".ns-math").innerHTML = mathLine(String.raw`\text{${T("锁定", "locked")}} = \frac{${tf(codeB, 0)} + ${tf(v["ns-players"], 0)} \times ${v["ns-bytes"]}}{100{,}000} = ${tf(lock, 2)}\ \text{NEAR}`)
      + mathLine(String.raw`\text{${T("每日返还", "rebate/day")}} = 0.3 \times ${tf(v["ns-moves"], 0)} \times ${v["ns-tgas"]}\ \text{Tgas} \times ${tf(price, 4)} = ${tf(rebateDay, 3)}\ \text{NEAR}`);
    const mx = Math.max(lock, rebateDay * 365, 1);
    $(".ns-meters").innerHTML = meters([
      [T("锁定（可取回）", "locked (refundable)"), lock, mx, 0, f(lock, 2) + " NEAR"],
      [T("一年 Gas 返还", "gas rebate per year"), rebateDay * 365, mx, 3, f(rebateDay * 365, 1) + " NEAR"],
      [T("一年燃烧的其余 70%", "the other 70% burned per year"), gasDay * 0.7 * 365, Math.max(mx, gasDay * 0.7 * 365), 2, f(gasDay * 0.7 * 365, 1) + " NEAR"],
    ]);
  });
}
