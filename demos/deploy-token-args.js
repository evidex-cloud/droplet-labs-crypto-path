// deploy-token-args — constructor arguments are just ABI-encoded bytes appended to the init code. Pick HBR v2's admin and holder;
// the encoding (abiEncode), the matching `cast abi-encode` command and the effect on CREATE vs CREATE2 addresses update live.
import * as E from "./_eth.js";
import { hexFields, stats, esc } from "./_viz.js";

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const WHO = {
    remi: [T("雷米", "Remi"), E.cast("remi").address],
    safe: [T("Harbor 多签（教学地址）", "Harbor Safe (teaching address)"), E.cast("harbor-safe").address],
    dao: [T("Harbor DAO 金库", "Harbor DAO treasury"), E.cast("harbor-dao").address],
    zero: [T("零地址（错误示范）", "zero address (a mistake)"), "0x" + "0".repeat(40)],
  };
  const opts = (sel) => Object.keys(WHO).map((k) => `<option value="${k}"${k === sel ? " selected" : ""}>${WHO[k][0]}</option>`).join("");
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("构造参数：追加在初始化代码后面的 64 个字节", "Constructor arguments: 64 bytes appended to the init code")}</div>
    <div class="demo-grid">
      <div class="demo-field"><label class="demo-label" for="dta-admin">admin (DEFAULT_ADMIN_ROLE)</label><select class="demo-sel" id="dta-admin">${opts("remi")}</select></div>
      <div class="demo-field"><label class="demo-label" for="dta-holder">${T("holder（拿到 1 亿 HBR）", "holder (receives 100,000,000 HBR)")}</label><select class="demo-sel" id="dta-holder">${opts("remi")}</select></div>
    </div>
    <div class="dta-hex"></div>
    <pre class="code" data-lang="bash"><code class="dta-cmd"></code></pre>
    <div class="dta-stats"></div>
    <div class="dta-note"></div>
    <p class="demo-tip">${T("试试：把 holder 换成多签——64 字节里只有后 32 字节变了。CREATE 地址完全不受影响（它只看发送者和 nonce），但初始化代码的哈希变了，所以 CREATE2 地址会变。再选零地址：编码照样成功，部署时却会回滚——ABI 编码不做任何检查。", "Try it: switch the holder to the Safe — only the second 32 bytes change. The CREATE address does not move at all (it depends only on sender and nonce), but the init-code hash changes, so a CREATE2 address would. Now pick the zero address: encoding still works, the deployment would revert — ABI encoding checks nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const draw = () => {
    const a = WHO[$("#dta-admin").value], h = WHO[$("#dta-holder").value];
    const enc = E.hex(E.abiEncode(["address", "address"], [a[1], h[1]]));
    $(".dta-hex").innerHTML = `<p class="demo-meta">${T("部署交易的 data = 初始化代码（11,824 字节，编译器产出）‖ 下面这 64 字节：", "Deployment data = init code (11,824 bytes, from the compiler) ‖ these 64 bytes:")}</p>` + hexFields([
      { hex: enc.slice(0, 64), label: "admin · " + a[0], cls: 0 },
      { hex: enc.slice(64), label: "holder · " + h[0], cls: 1 },
    ], { wrap: 70 });
    $(".dta-cmd").textContent = `cast abi-encode "constructor(address,address)" \\\n  ${a[1]} \\\n  ${h[1]}\n# → 0x${enc.slice(0, 24)}…${enc.slice(-8)}`;
    const cre = E.createAddress(E.cast("remi").address, 0);
    const argHash = E.keccakHex(E.unhex(enc));
    $(".dta-stats").innerHTML = stats([
      [T("参数长度", "Argument bytes"), "64"],
      [T("雷米 nonce 0 的 CREATE 地址", "CREATE address, Remi nonce 0"), E.short(cre, 4), "acc"],
      [T("参数的 keccak256（进入 CREATE2 的哈希）", "keccak256 of the arguments (feeds CREATE2)"), E.short(argHash, 4)],
    ]);
    const bad = /^0x0{40}$/.test(a[1]) || /^0x0{40}$/.test(h[1]);
    $(".dta-note").innerHTML = bad
      ? `<div class="demo-warn">${esc(T("零地址：constructor 会以 ERC20InvalidReceiver(0x0) 回滚（holder），或者把管理员权限交给一个没人能用的地址（admin）——后者不会回滚，更危险。", "Zero address: the constructor reverts with ERC20InvalidReceiver(0x0) for the holder — or, for the admin, silently gives the admin role to an address nobody controls, which is worse because nothing reverts."))}</div>`
      : `<p class="demo-meta">${T("这些字节会原样出现在部署交易的 data 末尾，也是区块浏览器验证合约时要你提供的 “constructor arguments”。测试网上雷米用（雷米, 雷米）来演练交接；主网上用（Harbor 多签, 雷米）——admin 一开始就是多签，不需要交接交易。", "These bytes appear verbatim at the end of the deployment transaction's data, and they are the “constructor arguments” an explorer asks for when you verify. On testnet Remi uses (Remi, Remi) to rehearse the handover; on mainnet (Harbor Safe, Remi) — the admin is the Safe from the start, so no handover transaction is needed.")}</p>`;
  };
  $("#dta-admin").addEventListener("change", draw);
  $("#dta-holder").addEventListener("change", draw);
  draw();
}
