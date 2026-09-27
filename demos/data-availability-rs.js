// data-availability-rs — Reed–Solomon erasure coding over F_97: 4 data values become 8 chunks, and ANY 4 rebuild everything.
// Real arithmetic with _zk.rsEncode / rsRecover (the same idea PeerDAS uses on each blob, with 4,096 values instead of 4).
import * as Z from "./_zk.js";
import { mathLine } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const data = [7, 42, 13, 88];
  const kept = new Set([1, 3, 4, 5]); // the standard example: chunks 1, 3, 4, 5 survive
  let tamper = false;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("丢掉一半，照样复原：Reed–Solomon 纠删码", "Lose half, rebuild all: Reed–Solomon erasure coding")}</div>
    <div class="demo-row"><span class="demo-label">${T("原始数据（F₉₇ 里的 4 个数，0–96）", "Original data (4 numbers in F₉₇, 0–96)")}</span></div>
    <div class="demo-grid-3" style="grid-template-columns:repeat(4,minmax(0,1fr))">
      ${data.map((v, i) => `<input class="demo-inp dars-d" data-i="${i}" type="number" min="0" max="96" value="${v}" aria-label="d${i}">`).join("")}
    </div>
    <div class="dars-poly"></div>
    <div class="demo-label">${T("8 个数据块（点一下：保留 / 丢失）", "8 chunks (click to keep / lose)")}</div>
    <div class="demo-btns dars-chunks"></div>
    <label class="demo-check"><input type="checkbox" class="dars-t"> ${T("马洛里篡改了编号最大的那块保留数据（+5）", "Mallory alters the highest-numbered kept chunk (+5)")}</label>
    <div class="demo-log dars-out"></div>
    <p class="demo-tip">${T("试试：随便丢掉任意 4 块，数据都能回来；丢到只剩 3 块就不行。再勾上“篡改”：只剩 4 块时错误悄悄混进结果，多于 4 块时能被发现——以太坊用 KZG 证明给每一块数据背书，就是为了当场识破篡改。", "Try it: lose any 4 chunks and the data still comes back; keep only 3 and it cannot. Then tick “alters”: with exactly 4 chunks the error slips silently into the result, with more than 4 it is detected — Ethereum attaches a KZG proof to every piece precisely so a bad piece is caught on the spot.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);

  const draw = () => {
    const d = [...root.querySelectorAll(".dars-d")].map((x) => BigInt(Math.max(0, Math.min(96, Math.round(+x.value || 0)))));
    const enc = Z.rsEncode(Z.F97, d, 8);
    $(".dars-poly").innerHTML = mathLine(String.raw`p(x) = ${Z.polyTex(enc.coeffs, "x", { p: 97n })} \pmod{97}, \qquad p(0), \dots, p(3) = ${d.join(",\\ ")}`);
    const sorted = [...kept].sort((a, b) => a - b);
    const tIdx = tamper && sorted.length ? sorted[sorted.length - 1] : -1;
    $(".dars-chunks").innerHTML = enc.codeword.map((v, x) => {
      const on = kept.has(x);
      const shown = x === tIdx ? (v + 5n) % 97n : v;
      const lab = on ? `x=${x}: ${shown}${x === tIdx ? " ✎" : ""}` : `x=${x}: ${T("丢失", "lost")}`;
      return `<button type="button" class="demo-btn${on ? " on" : ""}" data-x="${x}">${lab}</button>`;
    }).join("");
    const pts = sorted.map((x) => [x, x === tIdx ? (enc.codeword[x] + 5n) % 97n : enc.codeword[x]]);
    const rec = Z.rsRecover(Z.F97, pts, 4, 8);
    let html = `<div>${T("原始数据 = p(0..3)，扩展 = p(4..7)：", "data = p(0..3), extension = p(4..7): ")}<b>${enc.codeword.join(", ")}</b></div>`;
    if (!rec.ok && rec.need) {
      html += `<div class="bad">✗ ${T(`只剩 ${rec.have} 块，至少要 4 块：3 次多项式没法被确定`, `only ${rec.have} chunks left; any 4 are needed to pin down a degree-3 polynomial`)}</div>`;
    } else {
      const same = rec.data.every((v, i) => v === d[i]);
      html += `<div>${T("用第", "Rebuilt from chunks ")}${rec.used.join(", ")}${T(" 块重建：", ": ")}<b>${rec.data.join(", ")}</b> ${same ? "✓" : "✗"}</div>`;
      if (rec.inconsistent && rec.inconsistent.length) html += `<div class="bad">⚠ ${T(`第 ${rec.inconsistent.join(", ")} 块与其余块不在同一个多项式上：有人动了手脚`, `chunk ${rec.inconsistent.join(", ")} does not lie on the same polynomial as the rest: something was altered`)}</div>`;
      else if (!same) html += `<div class="bad">⚠ ${T("只有 4 块时，一块被改过也看不出来——结果悄悄错了", "with only 4 chunks an altered one cannot be noticed — the result is silently wrong")}</div>`;
      else html += `<div class="ok">${T(`保留了 ${sorted.length} / 8 块，数据完整复原`, `kept ${sorted.length} / 8 chunks, data fully recovered`)}</div>`;
    }
    $(".dars-out").innerHTML = html;
  };

  $(".dars-chunks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-x]"); if (!b) return;
    const x = +b.dataset.x;
    if (kept.has(x)) kept.delete(x); else kept.add(x);
    draw();
  });
  root.querySelectorAll(".dars-d").forEach((x) => x.addEventListener("input", draw));
  $(".dars-t").addEventListener("change", (e) => { tamper = e.target.checked; draw(); });
  draw();
}
