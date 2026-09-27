// staying-safe-vanity — how cheap is a look-alike address? Expected tries 16^m to match m chosen hex characters,
// time at an assumed key rate, and the chance of success within a time budget. Pure arithmetic: no addresses are generated.
import { slider, bindSliders, stats, lineChart, mathLine, fmt, texNum } from "./_viz.js";

const human = (s, en) => {
  const u = [[31557600, en ? "years" : "年"], [86400, en ? "days" : "天"], [3600, en ? "hours" : "小时"], [60, en ? "min" : "分钟"], [1, en ? "s" : "秒"]];
  for (const [d, n] of u) if (s >= d) return `${fmt(s / d, 3)} ${n}`;
  return `${fmt(s, 2)} ${en ? "s" : "秒"}`;
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let vals = {};
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("仿造一个相似地址要多少功夫？", "How much work is a look-alike address?")}</div>
    <div class="demo-grid">
      ${slider("ssv-m", T("要匹配的十六进制字符数 m", "Hex characters to match m"), 2, 16, 1, 8)}
      ${slider("ssv-r", T("假设的速度（每秒密钥数，对数刻度）", "Assumed speed (keys per second, log scale)"), 3, 10, 0.5, 8)}
      ${slider("ssv-h", T("攻击者愿意花的时间（小时）", "Attacker's time budget (hours)"), 1, 168, 1, 24)}
    </div>
    <div class="ssv-stats"></div>
    <div class="ssv-math"></div>
    <div class="ssv-chart"></div>
    <p class="demo-meta">${T("速度是假设值，不是实测：10⁴/秒大约是浏览器里的 JavaScript，10⁸/秒是 GPU 软件的数量级。本演示只做算术，不生成任何地址。", "Speeds are assumptions, not measurements: 10⁴/s is roughly JavaScript in a browser, 10⁸/s an order of magnitude for GPU software. This demo only does arithmetic; it generates no addresses.")}</p>
    <p class="demo-tip">${T("试试：m = 8（前 4 + 后 4）时，即使只有 10⁴/秒，几天也能做出来；每多比对一个字符，工作量乘以 16。比对完整的 40 个字符，才是真正的安全检查。", "Try it: at m = 8 (first 4 + last 4) even 10⁴ keys/s gets there in days; every extra character you check multiplies the work by 16. Checking all 40 characters is the real safety check.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const m = vals["ssv-m"], r = 10 ** vals["ssv-r"], budget = vals["ssv-h"] * 3600;
    const tries = 16 ** m, secs = tries / r;
    const pSucc = -Math.expm1(r * budget * Math.log1p(-(16 ** -m)));
    $(".ssv-stats").innerHTML = stats([
      [T("期望尝试次数", "expected tries"), fmt(tries, 3), "acc"],
      [T("期望耗时", "expected time"), human(secs, en), secs < 86400 ? "neg" : secs < 3.15e7 ? "" : "pos"],
      [T("预算内成功的概率", "success within the budget"), (100 * pSucc).toPrecision(3) + "%", pSucc > 0.5 ? "neg" : "pos"],
    ]);
    $(".ssv-math").innerHTML = mathLine(String.raw`\begin{aligned} \E[\text{${T("尝试次数", "tries")}}] &= 16^{${m}} = ${texNum(tries)} \\ t &\approx \frac{16^{${m}}}{${texNum(r)}\ /\text{s}} \approx ${texNum(secs)}\ \text{s} \end{aligned}`);
    $(".ssv-chart").innerHTML = lineChart({
      series: [
        { points: Array.from({ length: 15 }, (_, i) => [i + 2, 16 ** (i + 2) / r]), cls: 2, label: T("期望耗时（秒）", "expected time (s)"), dots: true },
      ],
      logY: true, xmin: 2, xmax: 16, ymin: 1e-3, ymax: 1e12, xstep: 2,
      hlines: [{ y: 3600, label: T("1 小时", "1 hour") }, { y: 86400 * 365.25, label: T("1 年", "1 year") }],
      points: [{ x: m, y: secs, cls: 0 }],
      xlabel: T("匹配的字符数 m", "characters matched m"), ylabel: T("秒（对数）", "seconds (log)"), yfmt: (v) => (Math.round(Math.log10(v)) % 3 === 0 ? fmt(v, 2) : ""),
    });
  };
  bindSliders(root, { "ssv-m": (v) => String(v), "ssv-r": (v) => (Number.isInteger(+v) ? "10" + String(v).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("") : "≈ " + fmt(10 ** v, 2)), "ssv-h": (v) => `${v} h` }, (v) => { vals = v; draw(); });
}
