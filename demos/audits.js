// audits — find-the-bug exercises: nine short excerpts from Harbor-style toy contracts. Click the line you think is
// wrong; the answer, the bug class, the fix and the lesson that teaches it are revealed. Pure UI, no chain.
import { stats, stepper, bindStepper, esc } from "./_viz.js";

const EX = [
  { lines: ["function withdraw() external {", "    uint256 amount = balanceOf[msg.sender];", '    require(amount > 0, "nothing");', '    (bool ok, ) = msg.sender.call{value: amount}("");', '    require(ok, "failed");', "    balanceOf[msg.sender] = 0;", "}"],
    bug: [3, 5], cls: ["重入", "reentrancy"],
    why: ["先付钱、后清零：接收方的 receive() 可以在清零之前再次调用 withdraw()，每层都读到同一笔余额。", "Pays before zeroing: the receiver's receive() can call withdraw() again before the balance is cleared, and every level reads the same amount."],
    fix: "balanceOf[msg.sender] = 0;   // before the call\n(bool ok, ) = msg.sender.call{value: amount}(\"\");\n// + nonReentrant on every state-changing function", ref: ["经典漏洞 ①", "Classic vulnerabilities ①"] },
  { lines: ["address public server;", "function setServer(address s) external {", "    server = s;", "    emit ServerChanged(s);", "}"],
    bug: [1], cls: ["访问控制", "access control"],
    why: ["任何人都能把签名服务器换成自己的地址，然后给自己签发奖励凭证。", "Anyone can replace the signing server with their own address and then sign their own reward vouchers."],
    fix: "function setServer(address s) external onlyOwner {", ref: ["经典漏洞 ③", "Classic vulnerabilities ③"] },
  { lines: ["function sweep(address to) external {", '    require(tx.origin == owner, "not owner");', "    payable(to).transfer(address(this).balance);", "}"],
    bug: [1], cls: ["访问控制（tx.origin）", "access control (tx.origin)"],
    why: ["所有者只要调用过任何一个恶意合约，那个合约就能调用 sweep，tx.origin 仍是所有者，检查照样通过。", "If the owner calls any malicious contract, it can call sweep; tx.origin is still the owner, so the check passes."],
    fix: 'require(msg.sender == owner, "not owner");  // or onlyOwner', ref: ["经典漏洞 ③", "Classic vulnerabilities ③"] },
  { lines: ["function claim(uint256 amount, bytes calldata sig) external {", "    bytes32 h = keccak256(abi.encodePacked(msg.sender, amount));", "    bytes32 d = MessageHashUtils.toEthSignedMessageHash(h);", '    require(ECDSA.recover(d, sig) == server, "bad sig");', "    hbr.safeTransfer(msg.sender, amount);", "}"],
    bug: [1, 2], cls: ["签名重放", "signature replay"],
    why: ["被签的内容没有 nonce、链 ID、合约地址和截止时间：同一张凭证可以反复领取，还能拿到另一条链上的同地址合约去领。", "The signed data has no nonce, chain id, contract or deadline: one voucher can be claimed again and again, and on another chain at the same address."],
    fix: "bytes32 d = _hashTypedDataV4(keccak256(abi.encode(\n    CLAIM_TYPEHASH, msg.sender, amount,\n    _useNonce(msg.sender), deadline)));", ref: ["经典漏洞 ④", "Classic vulnerabilities ④"] },
  { lines: ["function redeem(uint256 shares) external returns (uint256 out) {", "    out = shares.mulDiv(totalAssets(), totalSupply(),", "                        Math.Rounding.Ceil);", "    _burn(msg.sender, shares);", "    asset.safeTransfer(msg.sender, out);", "}"],
    bug: [1, 2], cls: ["取整方向", "rounding direction"],
    why: ["付出去的资产向上取整：每次赎回最多多付一个单位，反复操作、再先把池子压小，就能把钱一点点抽走。", "Assets paid out are rounded up: each redeem can overpay by one unit, and repeated on a shrunken pool that drains real value."],
    fix: "out = shares.mulDiv(totalAssets(), totalSupply(),\n                    Math.Rounding.Floor);  // round what you pay DOWN", ref: ["经典漏洞 ⑤", "Classic vulnerabilities ⑤"] },
  { lines: ["uint256 constant FEE_BPS = 30;", "function quote(uint256 amount) public pure returns (uint256 fee) {", "    fee = amount / 10_000 * FEE_BPS;", "}"],
    bug: [2], cls: ["先除后乘", "division before multiplication"],
    why: ["整数除法先把 amount 截断：amount 小于 10,000 时手续费直接变成 0。例如 999 → 0，而正确值是 2。", "Integer division truncates first: any amount under 10,000 pays zero fee. 999 gives 0 instead of 2."],
    fix: "fee = amount * FEE_BPS / 10_000;  // multiply first (mulDiv if huge)", ref: ["经典漏洞 ⑤", "Classic vulnerabilities ⑤"] },
  { lines: ["function refundAll() external onlyOwner {", "    for (uint256 i; i < holders.length; i++) {", "        payable(holders[i]).transfer(price);", "    }", "}"],
    bug: [1, 2], cls: ["拒绝服务", "denial of service"],
    why: ["遍历不断变长的名单、逐个推送付款：名单太长会超过交易 Gas 上限，一个会回滚的接收方就能让所有人的退款失败。", "Loops over a growing list and pushes payments: a long list exceeds the transaction gas cap, and one reverting receiver blocks everyone's refund."],
    fix: "owed[holder] = price;           // record\nfunction claimRefund() external { … }  // each holder pulls", ref: ["经典漏洞 ⑥", "Classic vulnerabilities ⑥"] },
  { lines: ["contract HarborShopV1 is UUPSUpgradeable {", "    address public owner;", "    function initialize(address o) external {", "        owner = o;", "    }", "    function _authorizeUpgrade(address) internal view override {", '        require(msg.sender == owner, "not owner");', "    }", "}"],
    bug: [2, 3], cls: ["初始化函数未上锁", "unprotected initializer"],
    why: ["initialize 没有 initializer 修饰器：任何人都能再调一次、把自己设成 owner，然后通过 _authorizeUpgrade 升级到自己的实现。", "initialize has no initializer modifier: anyone can call it again, become owner, then pass _authorizeUpgrade and upgrade to their own code."],
    fix: "function initialize(address o) external initializer {\n// and in the implementation: constructor() { _disableInitializers(); }", ref: ["部署与升级 ⑤", "Deploy & upgrade ⑤"] },
  { lines: ["function allowlistMint(bytes32[] calldata proof) external {", '    require(!claimed[msg.sender], "claimed");', "    require(MerkleProof.verify(proof, root, leafOf(msg.sender)));", "    _safeMint(msg.sender, nextId++);", "    claimed[msg.sender] = true;", "}"],
    bug: [3, 4], cls: ["重入（代币钩子）", "reentrancy (token hook)"],
    why: ["_safeMint 会调用铸造者的 onERC721Received；已领取标记写在它之后，所以回调里可以再铸一次，用一份证明拿走好几条船。", "_safeMint calls the minter's onERC721Received; the claimed flag is written after it, so the callback can mint again and take several boats with one proof."],
    fix: "claimed[msg.sender] = true;       // effect first\n_safeMint(msg.sender, nextId++);  // interaction last (+ nonReentrant)", ref: ["经典漏洞 ②", "Classic vulnerabilities ②"] },
];

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const L = (pair) => (en ? pair[1] : pair[0]);
  const answers = EX.map(() => null); // index of first guess
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("找出漏洞：九段代码，每段一个错", "Find the bug: nine excerpts, one bug each")}</div>
    <p class="demo-meta">${T("点击你认为有问题的那一行。都是教学用的玩具代码。", "Click the line you think is wrong. All excerpts are toy teaching code.")}</p>
    ${stepper("au-st", EX.length, lang)}
    <div class="au-score"></div>
    <div class="demo-block au-code"></div>
    <div class="au-reveal"></div>
    <p class="demo-tip">${T("看什么：九个漏洞里，有六个只要问“顺序对吗、谁能调用、这条消息能用几次”就能找到；剩下的是数字和循环。先猜，再看解释和修法。", "What to notice: six of the nine bugs fall to three questions (is the order right, who may call this, how many times does this message work); the rest are about numbers and loops. Guess first, then read the fix.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let cur = 0;
  const score = () => {
    const done = answers.filter((a) => a !== null).length, right = answers.filter((a, i) => a !== null && EX[i].bug.includes(a)).length;
    $(".au-score").innerHTML = stats([[T("已作答", "Answered"), `${done} / ${EX.length}`, "acc"], [T("第一次就猜中", "Right on first try"), `${right}`, right === done && done ? "pos" : ""]]);
  };
  function render() {
    const ex = EX[cur], a = answers[cur];
    $(".au-code").innerHTML = ex.lines.map((ln, i) => {
      const hit = a !== null && ex.bug.includes(i), miss = a === i && !hit;
      return `<button type="button" class="demo-btn au-line${hit ? " on" : ""}" data-i="${i}" style="display:block;width:100%;text-align:left;white-space:pre;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;margin:2px 0;overflow-x:auto${miss ? ";border-color:var(--red);color:var(--red)" : ""}">${String(i + 1).padStart(2, " ")}  ${esc(ln)}</button>`;
    }).join("");
    $(".au-reveal").innerHTML = a === null ? `<p class="demo-meta">${T("选一行。", "Pick a line.")}</p>` : `
      <div class="kv"><span class="k">${T("结果", "Result")}</span><span class="v ${ex.bug.includes(a) ? "hl" : ""}">${ex.bug.includes(a) ? T("猜中了", "Correct") : T(`不对，问题在第 ${ex.bug.map((b) => b + 1).join("–")} 行`, `Not quite: the bug is on line ${ex.bug.map((b) => b + 1).join("–")}`)}</span></div>
      <div class="kv"><span class="k">${T("类别", "Class")}</span><span class="v">${L(ex.cls)}</span></div>
      <p>${L(ex.why)}</p>
      <div class="demo-label">${T("修法", "Fix")}</div><pre class="code"><code>${esc(ex.fix)}</code></pre>
      <p class="demo-meta">${T("出处：", "Taught in: ")}${L(ex.ref)}</p>`;
    score();
  }
  $(".au-code").addEventListener("click", (e) => {
    const b = e.target.closest(".au-line"); if (!b) return;
    if (answers[cur] === null) answers[cur] = +b.dataset.i;
    render();
  });
  bindStepper(root, "au-st", EX.length, (i) => { cur = i; render(); });
}
