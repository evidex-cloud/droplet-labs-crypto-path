// vulnerabilities-rounding — a share vault that rounds each mint and redeem either in the protocol's favor
// (floor what it pays out, ceil what it takes in) or in the user's favor. A caller repeats tiny deposit → redeem round trips;
// exact BigInt integer arithmetic, like the EVM. Shows the bound |E_n| < n·u and why pool size b matters.
import { stats, seg, onSeg, slider, bindSliders, mathLine, lineChart, fmt } from "./_viz.js";

const mulDiv = (x, y, d, up) => { const q = (x * y) / d; return up && q * d !== x * y ? q + 1n : q; };

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let mode = "user";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("取整方向：每次一个单位，重复 n 次", "Rounding direction: one unit at a time, n times over")}</div>
    <div class="demo-row"><span class="demo-label">${T("金库的取整规则", "Vault's rounding rule")}</span>${seg("vr2-mode", [["user", T("偏向用户（铸造向上、赎回向上）", "user-favoring (mint up, redeem up)")], ["protocol", T("偏向协议（铸造向下、赎回向下）", "protocol-favoring (mint down, redeem down)")]], mode)}</div>
    <div class="demo-grid">
      ${slider("vr2-b", T("池子规模 b（最小单位，10 的幂）", "Pool size b (base units, power of 10)"), 2, 18, 1, 3)}
      ${slider("vr2-r", T("往返次数（每次 2 个操作）", "Round trips (2 operations each)"), 1, 200, 1, 50)}
      ${slider("vr2-a", T("每次存入（最小单位）", "Deposit per trip (base units)"), 1, 9, 1, 1)}
    </div>
    <div class="vr2-stats"></div>
    <div class="vr2-math"></div>
    <div class="vr2-chart"></div>
    <p class="demo-tip">${T("试试：偏向用户、池子 10^3 个单位、50 次往返——每次往返都多拿走一个单位。把池子调到 10^18，同样的收益就看不见了；切到偏向协议，重复操作只会亏掉零头。", "Try it: user-favoring, a pool of 10^3 units, 50 round trips — every trip takes an extra unit. Move the pool to 10^18 and the same gain becomes invisible; switch to protocol-favoring and repeating only loses dust.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  function draw(v) {
    const b = 10n ** BigInt(v["vr2-b"]), trips = v["vr2-r"], a = BigInt(v["vr2-a"]);
    let A = b, S = (b * 100n) / 137n; // one share is worth about 1.37 units, so every division has a remainder
    if (S === 0n) S = 1n;
    const up = mode === "user";
    let gain = 0n; const pts = [[0, 0]];
    for (let i = 1; i <= trips; i++) {
      const s = mulDiv(a, S, A, up);      // shares minted for a deposit of a
      A += a; S += s;
      const out = s === 0n ? 0n : mulDiv(s, A, S, up); // assets paid for redeeming those shares
      A -= out; S -= s; gain += out - a;
      pts.push([i, Number(gain)]);
    }
    const n = 2 * trips;
    const rel = Number(gain) / Number(b);
    $(".vr2-stats").innerHTML = stats([
      [T("调用者净得（单位）", "Caller's net gain (units)"), (gain > 0n ? "+" : "") + gain.toString(), gain > 0n ? "neg" : "pos"],
      [T("占池子比例", "Share of the pool"), (rel * 100).toPrecision(3) + "%", gain > 0n ? "neg" : ""],
      [T("上界 n/b", "Bound n/b"), ((n / Number(b)) * 100).toPrecision(3) + "%", "acc"],
    ]);
    $(".vr2-math").innerHTML = mathLine(String.raw`|E_n| < n \cdot u = ${n} ${T(String.raw`\text{ 个单位}`, String.raw`\text{ units}`)}, \qquad \frac{|E_n|}{b} < \frac{${n}}{10^{${v["vr2-b"]}}}`);
    $(".vr2-chart").innerHTML = lineChart({
      series: [{ points: pts, cls: gain > 0n ? 2 : 3, label: T("调用者累计净得（单位）", "caller's cumulative gain (units)") }],
      xmin: 0, xmax: trips, xlabel: T("往返次数", "round trips"), ylabel: T("单位", "units"), yfmt: (y) => fmt(y, 3), xfmt: (x) => fmt(x, 3),
    });
  }
  let last = null;
  onSeg(root, "vr2-mode", (m) => { mode = m; if (last) draw(last); });
  bindSliders(root, { "vr2-b": (x) => "10^" + x, "vr2-r": (x) => String(x), "vr2-a": (x) => String(x) }, (v) => { last = v; draw(v); });
}
