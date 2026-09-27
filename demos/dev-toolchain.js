// dev-toolchain — a replay of a Foundry session: init → install → build → test → anvil → deploy → cast → Base Sepolia → verify.
// The terminal is SIMULATED (no network, nothing installed). Values that can be computed are computed for real: contract addresses
// (CREATE = keccak256(rlp(sender, nonce))), selectors, calldata, and the results of `cast send` / `cast call` / `cast storage`,
// which come from running HarborPass v2's real bytecode (solc 0.8.37) in the course's teaching EVM.
import * as E from "./_eth.js";
import { runEVM, intrinsicGas, txGasUsed } from "./_evm.js";
import { stepper, bindStepper, esc } from "./_viz.js";

const INIT = "0x60a0604052662386f26fc1000060015534801561001a575f5ffd5b50338061004057604051631e4fbdf760e01b81525f600482015260240160405180910390fd5b6100498161005f565b506100574262278d006100ae565b6080526100d3565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b808201808211156100cd57634e487b7160e01b5f52601160045260245ffd5b92915050565b6080516105a16100f25f395f8181610101015261031101526105a15ff3fe60806040526004361061009a575f3560e01c80638da5cb5b116100625780638da5cb5b1461015a57806391b7f5ed14610176578063937cde2014610195578063a035b1fe146101d3578063a6f2ae3a146101e8578063f2fde38b146101f0575f5ffd5b80632a11ced01461009e5780633ccfd60b146100da5780635533f19a146100f05780635def2d7c14610131578063715018a614610146575b5f5ffd5b3480156100a9575f5ffd5b506100bd6100b8366004610527565b61020f565b6040516001600160a01b0390911681526020015b60405180910390f35b3480156100e5575f5ffd5b506100ee610237565b005b3480156100fb575f5ffd5b506101237f000000000000000000000000000000000000000000000000000000000000000081565b6040519081526020016100d1565b34801561013c575f5ffd5b506101236103e881565b348015610151575f5ffd5b506100ee6102b3565b348015610165575f5ffd5b505f546001600160a01b03166100bd565b348015610181575f5ffd5b506100ee610190366004610527565b6102c6565b3480156101a0575f5ffd5b506101c36101af36600461053e565b60036020525f908152604090205460ff1681565b60405190151581526020016100d1565b3480156101de575f5ffd5b5061012360015481565b6100ee61030f565b3480156101fb575f5ffd5b506100ee61020a36600461053e565b610472565b6002818154811061021e575f80fd5b5f918252602090912001546001600160a01b0316905081565b61023f6104ac565b5f80546040516001600160a01b039091169047908381818185875af1925050503d805f8114610289576040519150601f19603f3d011682016040523d82523d5f602084013e61028e565b606091505b50509050806102b0576040516312171d8360e31b815260040160405180910390fd5b50565b6102bb6104ac565b6102c45f6104d8565b565b6102ce6104ac565b60015460408051918252602082018390527f8aa4fa52648a6d15edce8a179c792c86f3719d0cc3c572cf90f91948f0f2cb68910160405180910390a1600155565b7f0000000000000000000000000000000000000000000000000000000000000000421061034f57604051634c013bd760e01b815260040160405180910390fd5b6002546103e81161037357604051634c013bd760e01b815260040160405180910390fd5b60015434146103a757600154604051633438cb1f60e11b815234600482015260248101919091526044015b60405180910390fd5b335f9081526003602052604090205460ff16156103d9576040516301e2602960e21b815233600482015260240161039e565b335f81815260036020526040808220805460ff19166001908117909155600280549182018155928390527f405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace0180546001600160a01b03191684179055905490517f187b6c6660dc980c1c6fecd27fe97a45cfb3d7ad4237c059980d67839f9e6634916104689190815260200190565b60405180910390a2565b61047a6104ac565b6001600160a01b0381166104a357604051631e4fbdf760e01b81525f600482015260240161039e565b6102b0816104d8565b5f546001600160a01b031633146102c45760405163118cdaa760e01b815233600482015260240161039e565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b5f60208284031215610537575f5ffd5b5035919050565b5f6020828403121561054e575f5ffd5b81356001600160a01b0381168114610564575f5ffd5b939250505056fea2646970667358221220325c78d284fb74ad4f7d5a82b0dda1687c381383262dc710a7307de46e8e5bb064736f6c63430008250033" /*@@pass2.sol:HarborPass:initcode@@*/;
// the default anvil accounts #0 and #1 (mnemonic "test test … junk"), derived once with walletFromMnemonic — public test keys
const ANVIL0 = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", ANVIL1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const T0 = 1790000000n;

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const dev = E.cast("remi-dev").address;                     // Remi's practice deployer (teaching key — public, never fund it)
  const local = E.createAddress(ANVIL0, 0), sepolia = E.createAddress(dev, 0);
  // run the real contract: deploy on "anvil", then Sam (anvil #1) buys a pass
  const dep = runEVM({ code: INIT, caller: ANVIL0, address: local, timestamp: T0 }, { trace: false });
  const buyData = E.encodeCall("buy()", []);
  const buy = runEVM({ code: dep.returnData, address: local, calldata: buyData, caller: ANVIL1, callvalue: 10n ** 16n, storage: dep.storage, timestamp: T0 + 12n }, { trace: false });
  const buyGas = txGasUsed({ intrinsic: intrinsicGas({ to: local, data: buyData }), executionGas: buy.gasUsed }).gasUsed;
  const depGas = intrinsicGas({ to: null, data: INIT }).total + dep.gasUsed + 200 * ((dep.returnData.length - 2) / 2);
  const slot1 = buy.storage[E.slotHex(1)];
  const has = buy.storage[E.mappingSlot(ANVIL1, 3)] ? "true" : "false";
  const fakeHash = (s) => E.short(E.keccakHex("replay:" + s), 8);

  const S = [
    { cmd: "forge --version", out: "forge Version: 1.8.3-stable\nCommit SHA: …\nBuild Profile: maxperf",
      zh: "先确认装好了 Foundry（安装方法见 getfoundry.sh，之后用 foundryup 升级）。2026 年 9 月的最新稳定版是 v1.8.3。", en: "First check Foundry is installed (see getfoundry.sh; upgrade later with foundryup). The latest stable release in September 2026 is v1.8.3." },
    { cmd: "forge init harbor\ncd harbor", out: "Initializing /home/remi/harbor...\nInstalling forge-std in lib/forge-std\n    Installed forge-std\n    Initialized forge project",
      zh: "新建项目：src/ 放合约，test/ 放测试，script/ 放部署脚本，lib/ 放依赖，foundry.toml 是配置。", en: "Create a project: src/ for contracts, test/ for tests, script/ for deploy scripts, lib/ for dependencies, foundry.toml for settings." },
    { cmd: "forge install OpenZeppelin/openzeppelin-contracts@v5.6.1", out: "Installing openzeppelin-contracts in lib/openzeppelin-contracts\n    Installed openzeppelin-contracts v5.6.1",
      zh: "装上 OpenZeppelin，并钉死版本号。remappings 把 @openzeppelin/contracts/ 指向 lib/ 里的这份代码。", en: "Add OpenZeppelin and pin the version. A remapping points @openzeppelin/contracts/ at this copy in lib/." },
    { cmd: "forge build\nls out/HarborPass.sol", out: "[⠊] Compiling...\nCompiler run successful!\nHarborPass.json",
      zh: "编译。out/HarborPass.sol/HarborPass.json 里有 ABI、初始化代码和运行时代码——前端和脚本都读这个文件。", en: "Compile. out/HarborPass.sol/HarborPass.json holds the ABI, the init code and the runtime code — front ends and scripts read this file." },
    { cmd: "forge test", out: "Ran 4 tests for test/HarborPass.t.sol:HarborPassTest\n[PASS] testFuzz_RejectsWrongPrice(uint256) (runs: 256)\n[PASS] test_Buy()\n[PASS] test_RevertWhen_NotOwner()\n[PASS] test_RevertWhen_SaleClosed()\nSuite result: ok. 4 passed; 0 failed; 0 skipped",
      zh: "跑测试（下一课详细讲）。模糊测试默认跑 256 组随机输入。这里省略了 forge 报告的 Gas 数字。", en: "Run the tests (next lesson). A fuzz test runs 256 random inputs by default. Forge's gas figures are left out of this replay." },
    { cmd: "anvil", out: `Available Accounts\n==================\n(0) ${ANVIL0} (10000.000000000000000000 ETH)\n(1) ${ANVIL1} (10000.000000000000000000 ETH)\n…\nChain ID\n==================\n31337\n\nListening on 127.0.0.1:8545`,
      zh: "另开一个终端，启动本地链：链 ID 31337，10 个各有 10,000 ETH 的测试账户，每笔交易立刻出块。它打印的私钥人人都知道——只能在本地用，绝不能往里存钱。", en: "In a second terminal, start a local chain: chain id 31337, ten test accounts with 10,000 ETH each, a block for every transaction. The private keys it prints are known to everyone — local use only, never fund them." },
    { cmd: "cast wallet import anvil0 --interactive", out: `Enter private key:\nEnter password:\n\`anvil0\` keystore was saved successfully. Address: ${ANVIL0.toLowerCase()}`,
      zh: "把密钥导入加密的 keystore（~/.foundry/keystores/）。之后命令里只写 --account anvil0，私钥永远不出现在命令行、文件或 shell 历史里。", en: "Import the key into an encrypted keystore (~/.foundry/keystores/). From now on commands say --account anvil0; the key never appears on a command line, in a file or in shell history." },
    { cmd: "forge create src/HarborPass.sol:HarborPass \\\n  --rpc-url http://127.0.0.1:8545 \\\n  --account anvil0 --broadcast", out: `Deployer: ${ANVIL0}\nDeployed to: ${local}\nTransaction hash: ${fakeHash("deploy")}`,
      zh: `部署到本地链。地址不是随机的：它等于 keccak256(rlp(部署者, nonce)) 的后 20 字节，部署者 nonce 为 0，所以是 ${E.short(local, 4)}。部署约耗 ${E.fmtNum(depGas)} Gas。`, en: `Deploy to the local chain. The address is not random: it is the last 20 bytes of keccak256(rlp(deployer, nonce)) with nonce 0, hence ${E.short(local, 4)}. The deployment costs about ${E.fmtNum(depGas)} gas.` },
    { cmd: `PASS=${local}\ncast call $PASS "price()(uint256)" \\\n  --rpc-url http://127.0.0.1:8545`, out: "10000000000000000 [1e16]",
      zh: "读：cast call 不发交易、不花钱，只让节点执行一次 price()。返回 10^16 wei = 0.01 ETH。", en: "Read: cast call sends no transaction and costs nothing; the node just runs price() once. It returns 10^16 wei = 0.01 ETH." },
    { cmd: `cast send $PASS "buy()" --value 0.01ether \\\n  --account anvil1 --rpc-url http://127.0.0.1:85450blockNumber          2\ngasUsed              ${buyGas}\nstatus               1 (success)\ntransactionHash      ${fakeHash("buy")}\nlogs                 [PassBought(buyer: ${E.short(ANVIL1, 4)}, number: 1)]`,
      zh: `写：cast send 签名并发送一笔真正的交易。${E.fmtNum(buyGas)} Gas 是这份字节码在课程 EVM 里实测的数字。`, en: `Write: cast send signs and sends a real transaction. The ${E.fmtNum(buyGas)} gas is what this bytecode measures in the course EVM.` },
    { cmd: `cast storage $PASS 1 --rpc-url http://127.0.0.1:8545`, out: slot1,
      zh: "直接读插槽 1（price；插槽 0 是 Ownable 的 owner）。0x2386f26fc10000 = 10^16。", en: "Read slot 1 directly (price; slot 0 is Ownable's owner). 0x2386f26fc10000 = 10^16." },
    { cmd: `cast call $PASS "hasPass(address)(bool)" \\\n  ${ANVIL1} \\\n  --rpc-url http://127.0.0.1:8545`, out: has,
      zh: "萨姆扮演的 anvil #1 现在有通行证了。", en: "anvil #1, playing Sam, now holds a pass." },
    { cmd: 'cast sig "buy()"\ncast calldata "buy()"', out: `0x${E.selector("buy()")}\n0x${E.selector("buy()")}`,
      zh: "本地工具，不需要网络：函数选择器 = keccak256(\"buy()\") 的前 4 字节。无参数时 calldata 就是选择器本身。", en: "Offline helpers: the selector is the first 4 bytes of keccak256(\"buy()\"). With no arguments the calldata is just the selector." },
    { cmd: `cast wallet import remi-dev --interactive\ncast balance ${dev} \\\n  --ether --rpc-url base_sepolia`, out: `\`remi-dev\` keystore was saved successfully. Address: ${dev.toLowerCase()}\n0.05`,
      zh: `换到测试网。雷米用一个专门练习的账户 remi-dev（${E.short(dev, 4)}），先从水龙头领一点 Base Sepolia 测试 ETH。主账户的 nonce 0 留给 HBR。`, en: `On to a testnet. Remi uses a practice account, remi-dev (${E.short(dev, 4)}), funded with a little Base Sepolia test ETH from a faucet. The main account's nonce 0 is kept for HBR.` },
    { cmd: "forge create src/HarborPass.sol:HarborPass \\\n  --rpc-url base_sepolia --account remi-dev --broadcast", out: `Deployer: ${dev}\nDeployed to: ${sepolia}\nTransaction hash: ${fakeHash("sepolia")}`,
      zh: "同一条命令，换个 RPC：部署到 Base Sepolia（链 ID 84532）。地址同样可以提前算出：createAddress(remi-dev, 0)。", en: "The same command with another RPC: deploy to Base Sepolia (chain id 84532). Again the address is predictable: createAddress(remi-dev, 0)." },
    { cmd: `PASS=${sepolia}\nforge verify-contract $PASS \\\n  src/HarborPass.sol:HarborPass \\\n  --chain base-sepolia --verifier sourcify`, out: "Start verifying contract … on base-sepolia\nContract successfully verified",
      zh: "验证：用同样的源码和编译设置重新编译，字节码一致，于是把源码公开挂在地址旁边。Sourcify 免费；Etherscan V2 一个密钥覆盖 60 多条链，但截至 2026 年 9 月 Base 需要付费档。", en: "Verify: recompile the same source with the same settings, match the bytecode, and publish the source next to the address. Sourcify is free; Etherscan's V2 API covers 60+ chains with one key, but as of September 2026 Base needs a paid tier." },
    { cmd: `cast call $PASS "owner()(address)" \\\n  --rpc-url base_sepolia`, out: dev,
      zh: "最后从终端读回测试网上的状态：owner 就是部署者 remi-dev。整个循环——写、编译、测试、本地部署、测试网部署、验证、读取——都在一个终端里完成。", en: "Finally read the testnet state back from the terminal: the owner is the deployer, remi-dev. The whole loop — write, build, test, deploy locally, deploy to a testnet, verify, read — happens in one terminal." },
  ];

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("一次 Foundry 会话回放（模拟终端）", "Replay of a Foundry session (simulated terminal)")}</div>
    ${stepper("dt-st", S.length, lang)}
    <div class="term dt-term"></div>
    <div class="demo-block dt-why"></div>
    <p class="demo-meta">${T("模拟，无网络。地址、选择器、calldata，以及 cast send / call / storage 的结果都是现算的（后者来自在课程 EVM 里运行 HarborPass v2 的真实字节码）；交易哈希是占位值。教学密钥公开可见，切勿存入资金。", "Simulated, no network. Addresses, selectors, calldata and the results of cast send / call / storage are computed live (the latter by running HarborPass v2's real bytecode in the course EVM); transaction hashes are placeholders. Teaching keys are public — never fund them.")}</p>
    <p class="demo-tip">${T("一步步点下去，注意两件事：部署地址在部署前就能算出来；读（cast call）免费、写（cast send）要签名付 Gas。", "Step through and notice two things: a deployment address can be computed before you deploy; reading (cast call) is free, writing (cast send) needs a signature and gas.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  bindStepper(root, "dt-st", S.length, (i) => {
    const s = S[i];
    const history = S.slice(Math.max(0, i - 1), i + 1).map((x, k, arr) => `<span style="color:var(--green)">$</span> ${esc(x.cmd).replace(/\n(?!\s)/g, `\n<span style="color:var(--green)">$</span> `)}\n${k === arr.length - 1 ? esc(x.out) : `<span style="opacity:.55">${esc(x.out)}</span>`}`).join("\n\n");
    $(".dt-term").innerHTML = history;
    $(".dt-why").innerHTML = `<b>${i + 1}/${S.length}</b> · ${esc(en ? s.en : s.zh)}`;
  });
}
