// Engine self-test for demos/_eth.js: official test vectors + vectors cross-checked against ethers v6 and @solana/web3.js
// (2026-09-27). Run: node tools/test_eth.mjs  (or node tools/test_engine.mjs for every engine). Must stay green.
import * as A from "../demos/_eth.js";

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const g = typeof got === "bigint" ? got.toString() : String(got), w = typeof want === "bigint" ? want.toString() : String(want);
  if (g.toLowerCase() === w.toLowerCase()) pass++; else { fail++; console.log(`FAIL ${name}\n   got  ${g}\n   want ${w}`); }
};
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}`); } };
const near = (name, got, want, tol = 1e-9) => ok(`${name} (${got} ≈ ${want})`, Math.abs(got - want) <= tol);

// --- hashes ---
eq("sha256('abc')", A.hex(A.sha256("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
eq("sha512('abc')", A.hex(A.sha512("abc")).slice(0, 32), "ddaf35a193617abacc417349ae204131");
eq("keccak256('')", A.keccakHex(""), "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470");
eq("keccak256('abc')", A.keccakHex("abc"), "0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45");
eq("keccak256(200 × 'a') multi-block", A.keccakHex("a".repeat(200)).length, 66);
eq("selector transfer", A.selector("transfer(address,uint256)"), "a9059cbb");
eq("selector approve", A.selector("approve(address,uint256)"), "095ea7b3");
eq("selector balanceOf", A.selector("balanceOf(address)"), "70a08231");
eq("selector transferFrom", A.selector("transferFrom(address,address,uint256)"), "23b872dd");
eq("Transfer topic", A.eventTopic("Transfer(address,address,uint256)"), A.TRANSFER_TOPIC);
eq("Approval topic", A.eventTopic("Approval(address,address,uint256)"), A.APPROVAL_TOPIC);

// --- keys & addresses ---
eq("address(privkey 1)", A.addressOf(1n), "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf");
eq("EIP-55 #1", A.toChecksumAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed"), "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed");
eq("EIP-55 #2", A.toChecksumAddress("0xfb6916095ca1df60bb79ce92ce3ea74c37c5d359"), "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359");
ok("EIP-55 detects a typo", !A.isChecksumValid("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"));
eq("CREATE nonce 0", A.createAddress("0x6ac7ea33f8831ea9dcc53393aaa88b25a785dbf0", 0), "0xcd234a471b72ba2f1ccf0a70fcaba648a5eecd8d");
eq("CREATE nonce 1", A.createAddress("0x6ac7ea33f8831ea9dcc53393aaa88b25a785dbf0", 1), "0x343c43a37d37dff08ae8c4a11544c718abb4fcf8");
eq("CREATE2 EIP-1014 example 0", A.create2Address("0x0000000000000000000000000000000000000000", "0x" + "00".repeat(32), "0x00"), "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38");
eq("CREATE2 EIP-1014 example 1", A.create2Address("0xdeadbeef00000000000000000000000000000000", "0x" + "00".repeat(32), "0x00"), "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3");
// the course cast (keccak256("crypto-path:" + name)) — cross-checked with ethers
eq("cast remi = mnemonic account #0", A.cast("remi").address, "0xF4Fc10BfB8d46B47E50a392C1609A61611200fd8");
eq("Remi mnemonic derives the cast key", A.walletFromMnemonic(A.REMI_MNEMONIC).key, A.cast("remi").key);
eq("cast sam", A.cast("sam").address, "0x427a866721a296fC49F98F137FD6a46B36Ba9081");
eq("cast mallory", A.cast("mallory").address, "0x1C95d163942138E96354d1aB33cd19451B8335af");

// --- wallets: BIP39 → BIP32 → BIP44 (Hardhat/Anvil default mnemonic) ---
const junk = "test test test test test test test test test test test junk";
const w0 = A.walletFromMnemonic(junk);
eq("junk #0 address", w0.address, "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266");
eq("junk #0 key", w0.key.toString(16), "ac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80");
eq("junk #1 address", A.walletFromMnemonic(junk, { index: 1 }).address, "0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
ok("BIP39 checksum valid", A.mnemonicToEntropy(junk).checksumOk);
ok("BIP39 checksum catches a swapped word", !A.mnemonicToEntropy("test test test test test test test test test test junk test").checksumOk);

// --- EIP-191 & EIP-712 ---
eq("hashMessage('Hello World')", A.hex0x(A.hashMessage("Hello World")), "0xa1de988600a42c4b4ab089b619297c17d53cffae5d5120d82d8a92d0bb3b78f2");
const mail = {
  domain: { name: "Ether Mail", version: "1", chainId: 1, verifyingContract: "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC" },
  types: { Person: [{ name: "name", type: "string" }, { name: "wallet", type: "address" }], Mail: [{ name: "from", type: "Person" }, { name: "to", type: "Person" }, { name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { from: { name: "Cow", wallet: "0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826" }, to: { name: "Bob", wallet: "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB" }, contents: "Hello, Bob!" },
};
eq("EIP-712 domainSeparator", A.hex0x(A.domainSeparator(mail.domain)), "0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f");
eq("EIP-712 digest", A.hex0x(A.typedDataHash(mail)), "0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2");
const sg = A.signTypedData(mail, A.demoKey("cow"));
eq("EIP-712 sig r", sg.r.toString(16), "4355c47d63924e8a72e509b65029052eb6c299d53a04e167c5775fd466751c9d");
eq("ecrecover(EIP-712)", A.recoverAddress(A.typedDataHash(mail), sg.sig), "0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826");
const remi = A.cast("remi"), sam = A.cast("sam");
const permit = A.permitTypedData({ name: "Harbor", version: "1", chainId: 84532, verifyingContract: "0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F", owner: remi.address, spender: sam.address, value: 10n ** 20n, nonce: 0, deadline: 1790000000 });
eq("EIP-2612 permit digest (ethers)", A.hex(A.typedDataHash(permit)), "b14d8deddc49cd87b651b568133388df12112df72bdd791919d9dfb0c9e44d4d");
ok("permit signature recovers to owner", A.recoverAddress(A.typedDataHash(permit), A.signTypedData(permit, remi.key).sig) === remi.address);
for (const name of ["remi", "sam", "mallory"]) {
  const c = A.cast(name), m = A.signMessage("gm", c.key);
  ok(`sign/recover round-trip (${name})`, A.verifyEth(A.hashMessage("gm"), m.sig, c.address));
  ok(`tampered message fails (${name})`, !A.verifyEth(A.hashMessage("gn"), m.sig, c.address));
}

// --- ABI ---
eq("ERC-20 transfer calldata", A.encodeCall("transfer(address,uint256)", ["0x000000000000000000000000000000000000dEaD", 3000000n]),
  "0xa9059cbb000000000000000000000000000000000000000000000000000000000000dead00000000000000000000000000000000000000000000000000000000002dc6c0");
eq("Solidity docs: sam(bytes,bool,uint256[])", A.encodeCall("sam(bytes,bool,uint256[])", ["0x64617665", true, [1n, 2n, 3n]]),
  "0xa5643bf20000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000a0000000000000000000000000000000000000000000000000000000000000000464617665000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000003");
const tupleEnc = "000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000000a0ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffd60000000000000000000000000000000000000000000000000000000000000006486172626f7200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd80000000000000000000000000000000000000000000000000000000000000005000000000000000000000000427a866721a296fc49f98f137fd6a46b36ba90810000000000000000000000000000000000000000000000000000000000000007";
eq("ABI string + tuple[] + int (ethers)", A.hex(A.abiEncode(["string", "(address,uint256)[]", "int256"], ["Harbor", [[remi.address, 5n], [sam.address, 7n]], -42n])), tupleEnc);
const back = A.abiDecode(["string", "(address,uint256)[]", "int256"], "0x" + tupleEnc);
ok("ABI decode round-trip", back[0] === "Harbor" && back[1][1][0] === sam.address && back[1][1][1] === 7n && back[2] === -42n);
const dc = A.decodeCall("transfer(address,uint256)", A.encodeCall("transfer(address,uint256)", [sam.address, 25000000n]));
ok("decodeCall", dc.match && dc.args[0] === sam.address && dc.args[1] === 25000000n);
const log = A.encodeEvent("Transfer(address,address,uint256)", [remi.address, sam.address, 10n ** 18n], [true, true, false]);
eq("Transfer log topic1 (ethers)", log.topics[1], "0x000000000000000000000000f4fc10bfb8d46b47e50a392c1609a61611200fd8");
eq("Transfer log data", log.data, "0x0000000000000000000000000000000000000000000000000de0b6b3a7640000");
ok("decodeTransferLog", A.decodeTransferLog(log).value === 10n ** 18n && A.decodeTransferLog(log).to === sam.address);
eq("encodePacked", A.hex(A.abiEncodePacked(["string", "uint8", "address"], ["hi", 7, "0x000000000000000000000000000000000000dEaD"])), "686907000000000000000000000000000000000000dead");

// --- RLP ---
eq("rlp('dog')", A.hex(A.rlpEncode("dog")), "83646f67");
eq("rlp(['cat','dog'])", A.hex(A.rlpEncode(["cat", "dog"])), "c88363617483646f67");
eq("rlp(0)", A.hex(A.rlpEncode(0)), "80");
eq("rlp(15)", A.hex(A.rlpEncode(15)), "0f");
eq("rlp(1024)", A.hex(A.rlpEncode(1024)), "820400");
eq("rlp set theory [ [], [[]], [ [], [[]] ] ]", A.hex(A.rlpEncode([[], [[]], [[], [[]]]])), "c7c0c1c0c3c0c1c0");
eq("rlp decode round-trip", JSON.stringify(A.rlpToHex(A.rlpDecode(A.rlpEncode([1, "0x1234", [[], "0x" + "ab".repeat(60)]])))), JSON.stringify(["0x01", "0x1234", [[], "0x" + "ab".repeat(60)]]));

// --- transactions ---
const s0 = A.signTx({ type: 0, chainId: 1, nonce: 9, gasPrice: 20n * 10n ** 9n, gasLimit: 21000n, to: "0x3535353535353535353535353535353535353535", value: 10n ** 18n }, BigInt("0x" + "46".repeat(32)));
eq("EIP-155 signing hash", s0.sighash, "0xdaf5a779ae972f972197303d7b574746c7ef83eadac0f2791ad23db92e4c8e53");
eq("EIP-155 signed tx", s0.raw, "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83");
eq("EIP-155 decode sender", A.decodeRawTx(s0.raw).from, "0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F");
const tx2 = { type: 2, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 21000n, to: sam.address, value: 5n * 10n ** 15n };
const s2 = A.signTx(tx2, remi.key);
eq("EIP-1559 raw (ethers)", s2.raw, "0x02f87182210580830f424083b71b0082520894427a866721a296fc49f98f137fd6a46b36ba90818711c37937e0800080c080a099170ff57a398161eeaa280d820b367534ac71dc1708850cc285b74f9a0a4393a05f9a751a0f46c35b14edc5327d2ce56ffb50012b400e5d9f1fa016a830542cf8");
eq("EIP-1559 tx hash", s2.hash, "0x9116b689f4af0c2e2a9fb019ce2c2c8cf9f0c20f7c29fb795d5a1d8eba07e632");
const d2 = A.decodeRawTx(s2.raw);
ok("EIP-1559 decode", d2.from === remi.address && d2.value === 5n * 10n ** 15n && d2.chainId === 8453n);
eq("EIP-7702 authorization hash (ethers)", A.hex(A.authorizationHash({ chainId: 1, address: "0x63c0c19a282a1B52b07dD5a65b58948A07DAE32B", nonce: 3 })), "71fc1b707b00e9a89ef0c53069b77ea1ace2c999eb27bbded3deb3881d545dd2");
const au = A.signAuthorization({ chainId: 8453, address: "0x63c0c19a282a1B52b07dD5a65b58948A07DAE32B", nonce: 1 }, remi.key);
const s4 = A.signTx({ type: 4, chainId: 8453, nonce: 0, maxPriorityFeePerGas: 1000000n, maxFeePerGas: 12000000n, gasLimit: 100000n, to: remi.address, value: 0n, authorizationList: [au] }, remi.key);
ok("EIP-7702 type-4 decode", A.decodeRawTx(s4.raw).from === remi.address && A.decodeRawTx(s4.raw).authorizationList[0].address === "0x63c0c19a282a1B52b07dD5a65b58948A07DAE32B");
eq("delegation designator", A.delegationDesignator("0x63c0c19a282a1B52b07dD5a65b58948A07DAE32B"), "0xef010063c0c19a282a1b52b07dd5a65b58948a07dae32b");

// --- storage ---
eq("EIP-1967 implementation slot", A.eip1967Slot("eip1967.proxy.implementation"), A.EIP1967.implementation);
eq("EIP-1967 admin slot", A.eip1967Slot("eip1967.proxy.admin"), A.EIP1967.admin);
eq("mapping slot = keccak(pad(key) ‖ pad(slot))", A.mappingSlot(remi.address, 0), A.keccakHex(A.abiEncode(["address", "uint256"], [remi.address, 0n])));
eq("array element slot 0", A.arrayElementSlot(2, 0), A.keccakHex(A.bigToBytes(2n)));

// --- Merkle, CID, airdrop leaf ---
const leaves = ["a", "b", "c", "d", "e"].map((s) => A.keccak256(A.utf8(s)));
const tree = A.merkleBuild(leaves);
leaves.forEach((l, i) => ok(`merkle proof leaf ${i}`, A.merkleVerify(l, A.merkleProofFor(tree, i), tree.root)));
ok("merkle wrong leaf fails", !A.merkleVerify(A.keccak256(A.utf8("x")), A.merkleProofFor(tree, 0), tree.root));
eq("CIDv1 raw('hello world')", A.cidV1Raw("hello world").cid, "bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e");
eq("airdrop leaf = keccak(keccak(abi.encode(a, amt)))", A.hex0x(A.airdropLeaf(remi.address, 1000n)), A.keccakHex(A.keccak256(A.abiEncode(["address", "uint256"], [remi.address, 1000n]))));

// --- Schnorr, Shamir, Pedersen, stealth ---
const x = A.cast("sam").key, Pp = A.pointMul(x), r = 123456789n, R = A.schnorrCommit(r), c = A.fiatShamirChallenge(R, Pp, "hi");
ok("Schnorr accepts honest prover", A.schnorrCheck(Pp, R, c, A.schnorrRespond(r, c, x)));
ok("Schnorr rejects wrong key", !A.schnorrCheck(Pp, R, c, A.schnorrRespond(r, c, x + 1n)));
const secret = 424242424242n, sh = A.shamirSplit(secret, 5, 3);
eq("Shamir 3 of 5", A.shamirCombine([sh.shares[1], sh.shares[3], sh.shares[4]]), secret);
ok("Pedersen is additively homomorphic", A.pointEq(A.pointAddFast(A.pedersenCommit(5, 11), A.pedersenCommit(7, 13)), A.pedersenCommit(12, 24)));
ok("Pedersen hides: same value, different blinding", !A.pointEq(A.pedersenCommit(5, 11), A.pedersenCommit(5, 12)));
ok("H is on the curve", A.isOnCurve({ x: A.pedersenH().x, y: A.pedersenH().y }));
const meta = A.stealthMetaAddress(A.demoKey("crypto-path:sam-spend"), A.demoKey("crypto-path:sam-view"));
const st = A.stealthSend(meta.spendPub, meta.viewPub, A.demoKey("crypto-path:eph-1"));
const scan = A.stealthScan(A.demoKey("crypto-path:sam-spend"), A.demoKey("crypto-path:sam-view"), st.ephemeralPub, st.viewTag);
ok("stealth: recipient finds and can spend", scan.match && scan.stealthAddress === st.stealthAddress);
ok("stealth: wrong viewing key does not match", !A.stealthScan(A.demoKey("crypto-path:sam-spend"), A.demoKey("x"), st.ephemeralPub, st.viewTag).match || A.stealthScan(A.demoKey("crypto-path:sam-spend"), A.demoKey("x"), st.ephemeralPub).stealthAddress !== st.stealthAddress);

// --- ed25519 (RFC 8032 test 1) and Solana (cross-checked with @solana/web3.js) ---
const edSeed = "0x9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
eq("ed25519 public key", A.hex(A.ed25519PublicKey(edSeed)), "d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a");
eq("ed25519 signature(empty)", A.hex(A.ed25519Sign(new Uint8Array(0), edSeed)), "e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b");
ok("ed25519 verify", A.ed25519Verify(new Uint8Array(0), A.ed25519Sign(new Uint8Array(0), edSeed), A.ed25519PublicKey(edSeed)));
ok("ed25519 rejects tampered", !A.ed25519Verify(A.utf8("x"), A.ed25519Sign(new Uint8Array(0), edSeed), A.ed25519PublicKey(edSeed)));
eq("base58 round-trip", A.hex(A.base58Decode(A.base58Encode(A.unhex("00000102ff")))), "00000102ff");
eq("system program = 32 zero bytes", A.hex(A.base58Decode(A.SOLANA.system)), "00".repeat(32));
const solSeed = A.sha256(A.utf8("crypto-path:remi-solana")), kp = A.solanaKeypair(solSeed);
eq("Solana address (web3.js)", kp.address, "FQL3x5pyKC1GA4f9PRpXuKoq1ntAippDrHz1su6cyG36");
const pda = A.findProgramAddress(["vault", kp.pub], A.SOLANA.tokenProgram);
eq("PDA (web3.js)", pda.address, "Dt4DrczbUoRwjX5R12iKPCo9fasrHXhXmsfFQ1kkGkrX");
eq("PDA bump", pda.bump, 255);
ok("PDA is off the curve", !A.isOnCurveEd25519(pda.bytes));
eq("associated token account (web3.js)", A.associatedTokenAddress(kp.address, "EPjFWdd5AufqSSqeM2qFNd8wZh4tTwwNKLSn8LyTDt1v").address, "4RG53uccmbvWi3FoqHVKKU1hnJ2g59j6tTkTBtB69LmE");
eq("rent-exempt 165-byte token account", A.rentExemptLamports(165), 2039280);

// --- units & mechanisms ---
eq("parseEther 1.5", A.parseEther("1.5"), 1500000000000000000n);
eq("formatEther", A.formatEther(5n * 10n ** 15n), "0.005");
eq("toUnits USDC 25", A.toUnits("25", 6), 25000000n);
near("EIP-1559 full block +12.5%", A.nextBaseFee(100, 30e6, 15e6), 112.5);
ok("secure when stake×slash > profit", A.isEconomicallySecure(1e6, 0.5, 4e5) && !A.isEconomicallySecure(1e6, 0.5, 6e5));
const auc = A.auction([{ who: "a", bid: 5 }, { who: "b", bid: 8 }, { who: "c", bid: 6 }]);
ok("second-price auction", auc.winner === "b" && auc.price === 6);

console.log(`_eth.js: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
