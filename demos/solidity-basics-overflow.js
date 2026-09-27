// solidity-basics-overflow — the lesson's Overflow contract (uint8 add/sub, checked vs unchecked), compiled by solc 0.8.37 and run
// in the teaching EVM. Checked arithmetic reverts with Panic(0x11); unchecked arithmetic wraps modulo 2^8 = 256.
import * as E from "./_eth.js";
import { runEVM } from "./_evm.js";
import { slider, bindSliders, seg, onSeg, hexFields, mathLine, esc } from "./_viz.js";

const RUNTIME = "0x608060405234801561000f575f5ffd5b5060043610610049575f3560e01c8062cde62b1461004d5780631e5f34af1461007657806374a6f79414610089578063bb4e3f4d1461009b575b5f5ffd5b61006061005b3660046100ea565b6100ae565b60405160ff909116815260200160405180910390f35b6100606100843660046100ea565b6100b8565b6100606100973660046100ea565b0190565b6100606100a93660046100ea565b6100ca565b8082035b92915050565b5f6100c3828461012f565b9392505050565b5f6100c38284610148565b803560ff811681146100e5575f5ffd5b919050565b5f5f604083850312156100fb575f5ffd5b610104836100d5565b9150610112602084016100d5565b90509250929050565b634e487b7160e01b5f52601160045260245ffd5b60ff82811682821603908111156100b2576100b261011b565b60ff81811683821601908111156100b2576100b261011b56fea2646970667358221220b6007f8226deab655098f1fe8c846be96715ac195b43244ed01f5729cd45e75f64736f6c63430008250033" /*@@overflow.sol:Overflow:runtime@@*/;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  let op = "add";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("uint8 溢出：检查的 vs 不检查的", "uint8 overflow: checked vs unchecked")}</div>
    <div class="demo-row"><span class="demo-label">${T("运算", "Operation")}</span>
      ${seg("sbo-op", [["add", "a + b"], ["sub", "a − b"]], op)}</div>
    <div class="demo-grid">
      ${slider("sbo-a", "a (uint8)", 0, 255, 1, 200)}
      ${slider("sbo-b", "b (uint8)", 0, 255, 1, 100)}
    </div>
    <div class="sbo-math"></div>
    <div class="cmp">
      <div class="cmp-cell sbo-c"><h5>${T("默认（0.8 起检查）", "Default (checked since 0.8)")}</h5><div class="sbo-cv"></div></div>
      <div class="cmp-cell sbo-u"><h5><code>unchecked { … }</code></h5><div class="sbo-uv"></div></div>
    </div>
    <p class="demo-tip">${T("试试：a = 200、b = 100 做加法；再把运算换成减法，令 a = 0、b = 1。检查版会整笔回滚并返回 Panic(0x11)；unchecked 版悄悄绕一圈，给出 44 和 255。两边跑的都是编译器产生的真实字节码。", "Try it: add a = 200 and b = 100; then switch to subtraction with a = 0, b = 1. The checked version reverts the whole call with Panic(0x11); the unchecked one silently wraps around to 44 and 255. Both sides run the compiler's real bytecode.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let vals = {};
  const run = (fn, a, b) => runEVM({ code: RUNTIME, calldata: E.encodeCall(`${fn}(uint8,uint8)`, [BigInt(a), BigInt(b)]) }, { trace: false });
  const draw = () => {
    const a = vals["sbo-a"], b = vals["sbo-b"];
    const exact = op === "add" ? a + b : a - b;
    const wrapped = ((exact % 256) + 256) % 256;
    const c = run(op, a, b), u = run(op + "Unchecked", a, b);
    const sym = op === "add" ? "+" : "-";
    $(".sbo-math").innerHTML = mathLine(String.raw`\begin{gathered}${a} ${sym} ${b} = ${exact} \quad ${exact >= 0 && exact <= 255 ? String.raw`\in [0,\ 255]\ \checkmark` : String.raw`\notin [0,\ 255] \\ \Rightarrow\; ${exact} \bmod 256 = ${wrapped}`}\end{gathered}`);
    const cell = (r, wrap) => {
      if (r.success) return `<div class="stat-row"><div class="stat"><div class="k">${T("返回", "returns")}</div><div class="v ${wrap && exact !== Number(r.returnWord) ? "neg" : "pos"}">${r.returnWord}</div></div><div class="stat"><div class="k">Gas</div><div class="v">${r.gasUsed}</div></div></div>
        ${wrap && exact !== Number(r.returnWord) ? `<p class="demo-meta">${T("结果已经绕回：它不是真正的数学答案，但没有任何报错。", "The result wrapped around: not the true answer, and no error at all.")}</p>` : `<p class="demo-meta">${T("在 uint8 范围内，两种写法结果相同。", "Inside the uint8 range both versions agree.")}</p>`}`;
      const raw = r.returnData;
      return `<div class="stat-row"><div class="stat"><div class="k">${T("结果", "outcome")}</div><div class="v neg">${T("回滚", "reverted")}</div></div><div class="stat"><div class="k">Gas</div><div class="v">${r.gasUsed}</div></div></div>
        ${hexFields([{ hex: raw.slice(2, 10), label: "Panic(uint256) 0x4e487b71", cls: 2 }, { hex: raw.slice(10), label: T("错误码 0x11 = 算术溢出", "code 0x11 = arithmetic overflow"), cls: 4 }], { wrap: 70 })}
        <p class="demo-meta">${r.revertReason ? T("Panic(0x11)：算术上溢或下溢", "Panic(0x11): arithmetic overflow or underflow") : ""}</p>`;
    };
    $(".sbo-cv").innerHTML = cell(c, false);
    $(".sbo-uv").innerHTML = cell(u, true);
  };
  bindSliders(root, { "sbo-a": (v) => v, "sbo-b": (v) => v }, (v) => { vals = v; draw(); });
  onSeg(root, "sbo-op", (v) => { op = v; draw(); });
}
