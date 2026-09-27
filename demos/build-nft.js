// build-nft — HarborBoats, the lesson's own contract, compiled (solc 0.8.37, OpenZeppelin 5.6.1, optimizer 200 runs) and
// deployed into the course EVM (_evm.runEVM). Every button is a real call into that bytecode: Merkle allowlist mints with
// real proofs over the first 1,000 players of the airdrop list (demos/merkle-trees.js; Sam = player 0), public mints that
// pay ETH, custom-error reverts, the 5,000th mint that closes the sale, setOffset from a block hash, reveal, tokenURI,
// royaltyInfo and withdraw. The chain is simulated (no network; BLOCKHASH is the engine's stand-in); gas and hashes are real.
// Also exports the deterministic metadata generator used by build-nft-reveal.js (5,000 boat files, real CIDs).
import * as E from "./_eth.js";
import { runEVM, intrinsicGas, txGasUsed, OZ_ERRORS } from "./_evm.js";
import { seg, onSeg, stats, mathLine, logLine, esc } from "./_viz.js";

/* ---------- the collection's metadata files (deterministic; each file and image has a real CIDv1) ---------- */
export const CLASS = ["Dinghy", "Sloop", "Ketch", "Schooner", "Clipper"];
const HULL = ["Pine", "Oak", "Teak", "Steel", "Obsidian"];
const SAIL = ["white", "crimson", "navy", "saffron", "gold"];
const ADJ = ["Swift", "Quiet", "Iron", "Salt", "Silver", "Brave", "Wild", "Lucky", "Gray", "Amber"];
const NOUN = ["Gull", "Heron", "Tern", "Petrel", "Albatross", "Puffin", "Cormorant", "Osprey", "Plover", "Kittiwake"];
const CW = [0.4, 0.3, 0.17, 0.1, 0.03], HW = [0.35, 0.3, 0.2, 0.12, 0.03], SW = [0.4, 0.25, 0.2, 0.12, 0.03];
const pick = (r, w) => { const x = r(); let s = 0; for (let i = 0; i < w.length; i++) { s += w[i]; if (x < s) return i; } return w.length - 1; };
export const N_FILES = 5000;
export const boatClass = (k) => pick(E.rng(9000 + k), CW); // file k's class only (the first draw), cheap
export function boatFile(k) { // k = 1 … 5,000 in the committed order
  const r = E.rng(9000 + k);
  const c = pick(r, CW), h = pick(r, HW), s = pick(r, SW);
  const name = `${ADJ[Math.floor(r() * 10)]} ${NOUN[Math.floor(r() * 10)]}`;
  const speed = 3 + c + (h >= 3 ? 1 : 0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="lightblue"/><path d="M12 44h40l-6 8H18z" fill="sienna"/><path d="M32 10v32H14z" fill="${SAIL[s]}"/><text x="4" y="62" font-size="5">${HULL[h]} ${CLASS[c]}</text></svg>`;
  const img = E.cidV1Raw(E.utf8(svg));
  const json = JSON.stringify({ name, description: "A boat from the sailing game Harbor.", image: "ipfs://" + img.cid, attributes: [{ trait_type: "Class", value: CLASS[c] }, { trait_type: "Hull", value: HULL[h] }, { trait_type: "Sail", value: SAIL[s] }, { trait_type: "Speed", value: speed }] });
  return { k, name, cls: CLASS[c], hull: HULL[h], sail: SAIL[s], speed, svg, img, json, meta: E.cidV1Raw(E.utf8(json)) };
}
export const PROVENANCE = "0x8dedc0e68d513c71407e74d7ced661ff9df6097d5338129653e50cabf1998647"; // keccak256(d1 ‖ … ‖ d5000)
export const provenanceOf = (digests) => E.hex0x(E.keccak256(E.concat(...digests)));

/* ---------- the allowlist: the first 1,000 players of the standard airdrop list ---------- */
const SAM = E.cast("sam").address, REMI = E.cast("remi").address, MAL = E.cast("mallory").address;
export const playerAddr = (i) => (i === 0 ? SAM : E.toChecksumAddress(E.hex(E.keccak256("crypto-path:harbor-player:" + i).slice(12))));
export const allowLeaf = (a) => E.keccak256(E.keccak256(E.abiEncode(["address"], [a]))); // keccak256(bytes.concat(keccak256(abi.encode(a))))
export const ALLOW_ROOT = "0x5902ece5540f97d1467b0ae7a5758dc6e3dae3dbbb51efb9dfaf5f72cf68584f";
let TREE = null;
export const allowTree = () => TREE || (TREE = E.merkleBuild(Array.from({ length: 1000 }, (_, i) => allowLeaf(playerAddr(i))))); // ≈ 40–100 ms

/* ---------- the compiled contract ---------- */
const INIT = "0x60e060405234801561000f575f5ffd5b506040516122d03803806122d083398101604081905261002e91610200565b336040518060400160405280600c81526020016b486172626f7220426f61747360a01b815250604051806040016040528060048152602001631093d05560e21b815250815f908161007f919061037b565b50600161008c828261037b565b5050506001600160a01b0381166100bd57604051631e4fbdf760e01b81525f60048201526024015b60405180910390fd5b6100c6816100f9565b50608085905260a084905260c0839052600f6100e2828261037b565b506100ef826101f461014a565b5050505050610439565b600880546001600160a01b038381166001600160a01b0319831681179093556040519116919082907f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e0905f90a35050565b6127106001600160601b03821681101561018957604051636f483d0960e01b81526001600160601b0383166004820152602481018290526044016100b4565b6001600160a01b0383166101b257604051635b6cc80560e11b81525f60048201526024016100b4565b50604080518082019091526001600160a01b039092168083526001600160601b039091166020909201829052600160a01b90910217600655565b634e487b7160e01b5f52604160045260245ffd5b5f5f5f5f5f60a08688031215610214575f5ffd5b855160208701516040880151606089015192975090955093506001600160a01b0381168114610241575f5ffd5b60808701519092506001600160401b0381111561025c575f5ffd5b8601601f8101881361026c575f5ffd5b80516001600160401b03811115610285576102856101ec565b604051601f8201601f19908116603f011681016001600160401b03811182821017156102b3576102b36101ec565b6040528181528282016020018a10156102ca575f5ffd5b8160208401602083015e5f602083830101528093505050509295509295909350565b600181811c9082168061030057607f821691505b60208210810361031e57634e487b7160e01b5f52602260045260245ffd5b50919050565b601f821115610376578282111561037657805f5260205f20601f840160051c602085101561034f57505f5b90810190601f840160051c035f5b81811015610372575f8382015560010161035d565b5050505b505050565b81516001600160401b03811115610394576103946101ec565b6103a8816103a284546102ec565b84610324565b6020601f8211600181146103da575f83156103c35750848201515b5f19600385901b1c1916600184901b178455610432565b5f84815260208120601f198516915b8281101561040957878501518255602094850194600190920191016103e9565b508482101561042657868401515f19600387901b60f8161c191681555b505060018360011b0184555b5050505050565b60805160a05160c051611e586104785f395f818161055a015281816109550152610b6901525f6102dd01525f81816104f30152610c200152611e585ff3fe608060405260043610610207575f3560e01c806370a0823111610113578063a7bc4e301161009d578063d55565441161006d578063d5556544146105fc578063d663d37014610611578063e985e9c51461062a578063f2fde38b14610649578063f43a22dc14610668575f5ffd5b8063a7bc4e301461057c578063b88d4fde14610590578063c87b56dd146105af578063c884ef83146105ce575f5ffd5b806395d89b41116100e357806395d89b41146104ce5780639c9c6669146104e2578063a22cb46514610515578063a2309ff814610534578063a5f4c6ff14610549575f5ffd5b806370a0823114610464578063715018a6146104835780638d859f3e146104975780638da5cb5b146104b1575f5ffd5b806332cb6b0c116101945780634c261247116101645780634c261247146103de578063537924ef146103fd5780636352211e1461041c57806364f101f01461043b57806366bb81c71461044f575f5ffd5b806332cb6b0c1461037d5780633ac38536146103925780633ccfd60b146103ab57806342842e0e146103bf575f5ffd5b80630a5a6b75116101da5780630a5a6b75146102b85780630f7309e8146102cc57806323b872dd1461030d5780632a55205a1461032c5780632db115441461036a575f5ffd5b806301ffc9a71461020b57806306fdde031461023f578063081812fc14610260578063095ea7b314610297575b5f5ffd5b348015610216575f5ffd5b5061022a61022536600461180f565b61067c565b60405190151581526020015b60405180910390f35b34801561024a575f5ffd5b5061025361068c565b6040516102369190611858565b34801561026b575f5ffd5b5061027f61027a36600461186a565b61071b565b6040516001600160a01b039091168152602001610236565b3480156102a2575f5ffd5b506102b66102b136600461189c565b610742565b005b3480156102c3575f5ffd5b506102b6610751565b3480156102d7575f5ffd5b506102ff7f000000000000000000000000000000000000000000000000000000000000000081565b604051908152602001610236565b348015610318575f5ffd5b506102b66103273660046118c4565b610842565b348015610337575f5ffd5b5061034b6103463660046118fe565b6108d0565b604080516001600160a01b039093168352602083019190915201610236565b6102b661037836600461186a565b610953565b348015610388575f5ffd5b506102ff61138881565b34801561039d575f5ffd5b50600e5461022a9060ff1681565b3480156103b6575f5ffd5b506102b6610a1c565b3480156103ca575f5ffd5b506102b66103d93660046118c4565b610aa8565b3480156103e9575f5ffd5b506102b66103f836600461191e565b610ac2565b348015610408575f5ffd5b506102b661041736600461198c565b610b67565b348015610427575f5ffd5b5061027f61043636600461186a565b610c84565b348015610446575f5ffd5b506102b6610c8e565b34801561045a575f5ffd5b506102ff600c5481565b34801561046f575f5ffd5b506102ff61047e3660046119ed565b610cc4565b34801561048e575f5ffd5b506102b6610d09565b3480156104a2575f5ffd5b506102ff66071afd498d000081565b3480156104bc575f5ffd5b506008546001600160a01b031661027f565b3480156104d9575f5ffd5b50610253610d1a565b3480156104ed575f5ffd5b506102ff7f000000000000000000000000000000000000000000000000000000000000000081565b348015610520575f5ffd5b506102b661052f366004611a06565b610d29565b34801561053f575f5ffd5b506102ff60095481565b348015610554575f5ffd5b506102ff7f000000000000000000000000000000000000000000000000000000000000000081565b348015610587575f5ffd5b506102ff600581565b34801561059b575f5ffd5b506102b66105aa366004611a53565b610d34565b3480156105ba575f5ffd5b506102536105c936600461186a565b610d4c565b3480156105d9575f5ffd5b5061022a6105e83660046119ed565b600a6020525f908152604090205460ff1681565b348015610607575f5ffd5b506102ff600d5481565b34801561061c575f5ffd5b50600b5461022a9060ff1681565b348015610635575f5ffd5b5061022a610644366004611b30565b610e65565b348015610654575f5ffd5b506102b66106633660046119ed565b610e92565b348015610673575f5ffd5b506102ff600a81565b5f61068682610ecc565b92915050565b60605f805461069a90611b61565b80601f01602080910402602001604051908101604052809291908181526020018280546106c690611b61565b80156107115780601f106106e857610100808354040283529160200191610711565b820191905f5260205f20905b8154815290600101906020018083116106f457829003601f168201915b5050505050905090565b5f61072582610ef0565b505f828152600460205260409020546001600160a01b0316610686565b61074d828233610f28565b5050565b600c5415806107625750600e5460ff165b15610780576040516306a1cf6d60e31b815260040160405180910390fd5b600c5443116107a2576040516306a1cf6d60e31b815260040160405180910390fd5b600c5440806107f2576107b6600543611bad565b600c8190556040519081527f642e34196b31b5e7eadf3fe2c6e74c196700daed71eed13457cacab1849c3b47906020015b60405180910390a150565b6107fe61138882611bd4565b600d819055600e805460ff191660011790556040517f5ef5d49d10c6999ad5d1a2132344025f4587e73140fcf1389d86db9e4ae6a85b916107e79190815260200190565b6001600160a01b03821661087057604051633250574960e11b81525f60048201526024015b60405180910390fd5b5f61087c838333610f35565b9050836001600160a01b0316816001600160a01b0316146108ca576040516364283d7b60e01b81526001600160a01b0380861660048301526024820184905282166044820152606401610867565b50505050565b5f82815260076020526040812080548291906001600160a01b03811690600160a01b90046001600160601b0316816109235750506006546001600160a01b03811690600160a01b90046001600160601b03165b5f61271061093a6001600160601b03841689611be7565b6109449190611bfe565b92989297509195505050505050565b7f00000000000000000000000000000000000000000000000000000000000000004210156109945760405163d04129b360e01b815260040160405180910390fd5b8015806109a15750600a81115b156109bf57604051631111cb1560e31b815260040160405180910390fd5b5f6109d166071afd498d000083611be7565b90508034146109fc57604051630374cb4760e21b815260048101829052346024820152604401610867565b5f5b82811015610a1757610a0f33611027565b6001016109fe565b505050565b610a246110a1565b5f610a376008546001600160a01b031690565b6001600160a01b0316476040515f6040518083038185875af1925050503d805f8114610a7e576040519150601f19603f3d011682016040523d82523d5f602084013e610a83565b606091505b5050905080610aa557604051631d42c86760e21b815260040160405180910390fd5b50565b610a1783838360405180602001604052805f815250610d34565b610aca6110a1565b600e5460ff16610aed576040516306a1cf6d60e31b815260040160405180910390fd5b60108054610afa90611b61565b159050610b1a5760405163a89ac15160e01b815260040160405180910390fd5b6010610b27828483611c5f565b50604080516001815261138860208201527f6bd5c950a8d8df17f772f5af37cb3655737899cbf903264b9795592da439661c910160405180910390a15050565b7f00000000000000000000000000000000000000000000000000000000000000004210610ba757604051630aa0875760e01b815260040160405180910390fd5b335f908152600a602052604090205460ff1615610bd757604051630c8d9eab60e31b815260040160405180910390fd5b604080513360208201525f910160408051601f1981840301815282825280516020918201209083015201604051602081830303815290604052805190602001209050610c4583837f0000000000000000000000000000000000000000000000000000000000000000846110ce565b610c625760405163231e418360e01b815260040160405180910390fd5b335f818152600a60205260409020805460ff19166001179055610a1790611027565b5f61068682610ef0565b610c966110a1565b600b5460ff1615610cba576040516306ce844d60e01b815260040160405180910390fd5b610cc26110e5565b565b5f6001600160a01b038216610cee576040516322718ad960e21b81525f6004820152602401610867565b506001600160a01b03165f9081526003602052604090205490565b610d116110a1565b610cc25f611137565b60606001805461069a90611b61565b61074d338383611188565b610d3f848484610842565b6108ca338585858561124f565b6060610d5782610ef0565b5060108054610d6590611b61565b90505f03610dfd57600f8054610d7a90611b61565b80601f0160208091040260200160405190810160405280929190818152602001828054610da690611b61565b8015610df15780601f10610dc857610100808354040283529160200191610df1565b820191905f5260205f20905b815481529060010190602001808311610dd457829003601f168201915b50505050509050919050565b5f611388600d54600185610e119190611d19565b610e1b9190611bad565b610e259190611bd4565b610e30906001611bad565b90506010610e3d82611377565b604051602001610e4e929190611d2c565b604051602081830303815290604052915050919050565b6001600160a01b039182165f90815260056020908152604080832093909416825291909152205460ff1690565b610e9a6110a1565b6001600160a01b038116610ec357604051631e4fbdf760e01b81525f6004820152602401610867565b610aa581611137565b5f6001600160e01b0319821663152a902d60e11b1480610686575061068682611407565b5f818152600260205260408120546001600160a01b03168061068657604051637e27328960e01b815260048101849052602401610867565b610a178383836001611456565b5f828152600260205260408120546001600160a01b0390811690831615610f6157610f6181848661155a565b6001600160a01b03811615610f9b57610f7c5f855f5f611456565b6001600160a01b0381165f90815260036020526040902080545f190190555b6001600160a01b03851615610fc9576001600160a01b0385165f908152600360205260409020805460010190555b5f8481526002602052604080822080546001600160a01b0319166001600160a01b0389811691821790925591518793918516917fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef91a4949350505050565b5f60095460016110379190611bad565b905061138881111561105c576040516352df9fe560e01b815260040160405180910390fd5b600b5460ff1615611080576040516306ce844d60e01b815260040160405180910390fd5b6009819055611387198101611097576110976110e5565b61074d82826115be565b6008546001600160a01b03163314610cc25760405163118cdaa760e01b8152336004820152602401610867565b5f826110db8686856115d7565b1495945050505050565b600b805460ff191660011790556110fd600543611bad565b600c8190556040519081527f642e34196b31b5e7eadf3fe2c6e74c196700daed71eed13457cacab1849c3b479060200160405180910390a1565b600880546001600160a01b038381166001600160a01b0319831681179093556040519116919082907f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e0905f90a35050565b6001600160a01b0383166111b15760405163a9fbf51f60e01b81525f6004820152602401610867565b6001600160a01b0382166111e357604051630b61174360e31b81526001600160a01b0383166004820152602401610867565b6001600160a01b038381165f81815260056020908152604080832094871680845294825291829020805460ff191686151590811790915591519182527f17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31910160405180910390a3505050565b6001600160a01b0383163b1561137057604051630a85bd0160e11b81526001600160a01b0384169063150b7a0290611291908890889087908790600401611db7565b6020604051808303815f875af19250505080156112cb575060408051601f3d908101601f191682019092526112c891810190611df3565b60015b611332573d8080156112f8576040519150601f19603f3d011682016040523d82523d5f602084013e6112fd565b606091505b5080515f0361132a57604051633250574960e11b81526001600160a01b0385166004820152602401610867565b805160208201fd5b6001600160e01b03198116630a85bd0160e11b1461136e57604051633250574960e11b81526001600160a01b0385166004820152602401610867565b505b5050505050565b60605f61138383611618565b60010190505f8167ffffffffffffffff8111156113a2576113a2611a3f565b6040519080825280601f01601f1916602001820160405280156113cc576020820181803683370190505b5090508181016020015b5f19016f181899199a1a9b1b9c1cb0b131b232b360811b600a86061a8153600a85049450846113d657509392505050565b5f6001600160e01b031982166380ac58cd60e01b148061143757506001600160e01b03198216635b5e139f60e01b145b8061068657506301ffc9a760e01b6001600160e01b0319831614610686565b808061146a57506001600160a01b03821615155b1561152b575f61147984610ef0565b90506001600160a01b038316158015906114a55750826001600160a01b0316816001600160a01b031614155b80156114b857506114b68184610e65565b155b156114e15760405163a9fbf51f60e01b81526001600160a01b0384166004820152602401610867565b81156115295783856001600160a01b0316826001600160a01b03167f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b92560405160405180910390a45b505b50505f90815260046020526040902080546001600160a01b0319166001600160a01b0392909216919091179055565b6115658383836116ef565b610a17576001600160a01b03831661159357604051637e27328960e01b815260048101829052602401610867565b60405163177e802f60e01b81526001600160a01b038316600482015260248101829052604401610867565b61074d828260405180602001604052805f815250611753565b5f81815b8481101561160f57611605828787848181106115f9576115f9611e0e565b9050602002013561176a565b91506001016115db565b50949350505050565b5f8072184f03e93ff9f4daa797ed6e38ed64bf6a1f0160401b83106116565772184f03e93ff9f4daa797ed6e38ed64bf6a1f0160401b830492506040015b6d04ee2d6d415b85acef81000000008310611682576d04ee2d6d415b85acef8100000000830492506020015b662386f26fc1000083106116a057662386f26fc10000830492506010015b6305f5e10083106116b8576305f5e100830492506008015b61271083106116cc57612710830492506004015b606483106116de576064830492506002015b600a83106106865760010192915050565b5f6001600160a01b0383161580159061174b5750826001600160a01b0316846001600160a01b0316148061172857506117288484610e65565b8061174b57505f828152600460205260409020546001600160a01b038481169116145b949350505050565b61175d8383611799565b610a17335f85858561124f565b5f818310611784575f828152602084905260409020611792565b5f8381526020839052604090205b9392505050565b6001600160a01b0382166117c257604051633250574960e11b81525f6004820152602401610867565b5f6117ce83835f610f35565b90506001600160a01b03811615610a17576040516339e3563760e11b81525f6004820152602401610867565b6001600160e01b031981168114610aa5575f5ffd5b5f6020828403121561181f575f5ffd5b8135611792816117fa565b5f81518084528060208401602086015e5f602082860101526020601f19601f83011685010191505092915050565b602081525f611792602083018461182a565b5f6020828403121561187a575f5ffd5b5035919050565b80356001600160a01b0381168114611897575f5ffd5b919050565b5f5f604083850312156118ad575f5ffd5b6118b683611881565b946020939093013593505050565b5f5f5f606084860312156118d6575f5ffd5b6118df84611881565b92506118ed60208501611881565b929592945050506040919091013590565b5f5f6040838503121561190f575f5ffd5b50508035926020909101359150565b5f5f6020838503121561192f575f5ffd5b823567ffffffffffffffff811115611945575f5ffd5b8301601f81018513611955575f5ffd5b803567ffffffffffffffff81111561196b575f5ffd5b85602082840101111561197c575f5ffd5b6020919091019590945092505050565b5f5f6020838503121561199d575f5ffd5b823567ffffffffffffffff8111156119b3575f5ffd5b8301601f810185136119c3575f5ffd5b803567ffffffffffffffff8111156119d9575f5ffd5b8560208260051b840101111561197c575f5ffd5b5f602082840312156119fd575f5ffd5b61179282611881565b5f5f60408385031215611a17575f5ffd5b611a2083611881565b915060208301358015158114611a34575f5ffd5b809150509250929050565b634e487b7160e01b5f52604160045260245ffd5b5f5f5f5f60808587031215611a66575f5ffd5b611a6f85611881565b9350611a7d60208601611881565b925060408501359150606085013567ffffffffffffffff811115611a9f575f5ffd5b8501601f81018713611aaf575f5ffd5b803567ffffffffffffffff811115611ac957611ac9611a3f565b604051601f8201601f19908116603f0116810167ffffffffffffffff81118282101715611af857611af8611a3f565b604052818152828201602001891015611b0f575f5ffd5b816020840160208301375f6020838301015280935050505092959194509250565b5f5f60408385031215611b41575f5ffd5b611b4a83611881565b9150611b5860208401611881565b90509250929050565b600181811c90821680611b7557607f821691505b602082108103611b9357634e487b7160e01b5f52602260045260245ffd5b50919050565b634e487b7160e01b5f52601160045260245ffd5b8082018082111561068657610686611b99565b634e487b7160e01b5f52601260045260245ffd5b5f82611be257611be2611bc0565b500690565b808202811582820484141761068657610686611b99565b5f82611c0c57611c0c611bc0565b500490565b601f821115610a175782821115610a1757805f5260205f20601f840160051c6020851015611c3c57505f5b90810190601f840160051c035f5b8181101561136e575f83820155600101611c4a565b67ffffffffffffffff831115611c7757611c77611a3f565b611c8b83611c858354611b61565b83611c11565b5f601f841160018114611cbc575f8515611ca55750838201355b5f19600387901b1c1916600186901b178355611370565b5f83815260208120601f198716915b82811015611ceb5786850135825560209485019460019092019101611ccb565b5086821015611d07575f1960f88860031b161c19848701351681555b505060018560011b0183555050505050565b8181038181111561068657610686611b99565b5f5f8454611d3981611b61565b600182168015611d505760018114611d6557611d92565b60ff1983168652811515820286019350611d92565b875f5260205f205f5b83811015611d8a57815488820152600190910190602001611d6e565b505081860193505b50505083518060208601835e64173539b7b760d91b9101908152600501949350505050565b6001600160a01b03858116825284166020820152604081018390526080606082018190525f90611de99083018461182a565b9695505050505050565b5f60208284031215611e03575f5ffd5b8151611792816117fa565b634e487b7160e01b5f52603260045260245ffdfea2646970667358221220b158bb0f0a4e2a4ec1f1ffe1d7ea02404001ffe8f189340cc6f1b104c8ca7aca64736f6c63430008250033";
const DAO = "0x31b83bA9075313DbCeD53c8Fb05e00988Fe7fc6F";
const HIDDEN = "ipfs://bafkreibcgh6mekq4esfbp6k4z2wox6fxgosbusrd2sx4kt677guu67xq4e";
const BASE_URI = "ipfs://<metadata-folder-CID>/";
const T0 = 1790000000n, PUBLIC_START = T0 + 86400n, PRICE = 2000000000000000n, BLOCK0 = 25000000n;
const ADDR = E.createAddress(REMI, 2); // Remi's nonce 2 on Base (nonce 0 = thank-you tx, nonce 1 = HBR) — illustrative
const ERRORS = ["AllowlistClosed()", "PublicNotOpen()", "AlreadyClaimed()", "NotOnAllowlist()", "BadQuantity()", "WrongPayment(uint256,uint256)", "SoldOut()", "MintIsClosed()", "RevealNotReady()", "AlreadyRevealed()", "WithdrawFailed()", ...OZ_ERRORS];
const GWEI_BASE = 0.006, ETH_USD = 2700; // Base gas price (Sept 2026) and an illustrative ETH price
const PLAYER417 = playerAddr(417);

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const WHO = { sam: [SAM, T("萨姆", "Sam")], p417: [PLAYER417, T("玩家 #417", "Player #417")], mallory: [MAL, T("马洛里", "Mallory")], remi: [REMI, T("雷米（所有者）", "Remi (owner)")] };
  const nameOf = (a) => { const k = Object.keys(WHO).find((x) => WHO[x][0].toLowerCase() === String(a).toLowerCase()); return k ? WHO[k][1] : /^0x0{40}$/i.test(a) ? "0x0" : E.short(a, 4); };
  let who = "sam", phase = "allow", S;

  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("HarborBoats：把这一课编译好的合约放进课程 EVM，真的去调用它", "HarborBoats: the lesson's compiled contract, running in the course EVM")}</div>
    <div class="demo-row"><span class="demo-label">${T("谁来调用", "Caller")}</span>${seg("bn-who", Object.keys(WHO).map((k) => [k, WHO[k][1]]), who)}</div>
    <div class="demo-row"><span class="demo-label">${T("时间", "Clock")}</span>${seg("bn-phase", [["allow", T("第 0 天：白名单阶段", "day 0: allowlist phase")], ["public", T("第 1 天起：公开铸造", "day 1+: public mint")]], phase)}</div>
    <div class="demo-btns">
      <button type="button" class="demo-btn on bn-allow">allowlistMint(proof)</button>
      <button type="button" class="demo-btn bn-pub1">publicMint(1) · 0.002 ETH</button>
      <button type="button" class="demo-btn bn-pubbad">${T("publicMint(2) · 只付 0.002 ETH", "publicMint(2) · pays only 0.002 ETH")}</button>
      <button type="button" class="demo-btn bn-ff">${T("快进：已铸造 4,999 艘（模拟）", "Skip ahead: 4,999 minted (simulated)")}</button>
      <button type="button" class="demo-btn bn-close">closeMint()</button>
      <button type="button" class="demo-btn bn-offset">${T("再过 6 个区块 → setOffset()", "+6 blocks → setOffset()")}</button>
      <button type="button" class="demo-btn bn-reveal">reveal(base)</button>
      <button type="button" class="demo-btn bn-uri">${T("tokenURI(我的第一艘船)", "tokenURI(my first boat)")}</button>
      <button type="button" class="demo-btn bn-roy">royaltyInfo(id, 0.005 ETH)</button>
      <button type="button" class="demo-btn bn-wd">withdraw()</button>
      <button type="button" class="demo-btn bn-reset">${T("重新部署", "Redeploy")}</button>
    </div>
    <div class="bn-stats"></div>
    <div class="bn-math"></div>
    <div class="demo-log bn-log"></div>
    <div class="demo-out bn-out" hidden></div>
    <p class="demo-meta">${T("链是模拟的（无网络），区块哈希用引擎的替身值；字节码、Gas、默克尔证明和事件都是真实计算的。美元成本按 Base 0.006 gwei、示意 ETH 价格 2,700 美元估算，不含 L1 数据费。教学密钥，公开可见，切勿存入资金。", "The chain is simulated (no network) and block hashes are the engine's stand-ins; the bytecode, gas, Merkle proofs and events are computed for real. Dollar costs use Base at 0.006 gwei and an illustrative ETH price of $2,700, without the L1 data fee. Teaching keys — public, never fund them.")}</p>
    <p class="demo-tip">${T("试试：萨姆在第 0 天用证明免费铸造；马洛里拿同一份证明会被拒（叶子是从 msg.sender 算的）；切到第 1 天公开铸造，付错钱会看到 WrongPayment；快进后再铸 1 艘，第 5,000 艘自动关闭销售并定下揭示区块；setOffset、reveal 之后，萨姆的 1 号船指向哪个文件，是一个谁也挑不了的区块哈希决定的。", "Try it: Sam mints free with a proof on day 0; Mallory with the same proof is rejected (the leaf is computed from msg.sender); switch to day 1, pay the wrong amount and see WrongPayment; skip ahead and mint one more — boat 5,000 closes the sale and fixes the reveal block; after setOffset and reveal, which file Sam's boat #1 points to was decided by a block hash nobody could pick.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".bn-log");

  const call = (sig, args, from, { value = 0n, dry = false } = {}) => {
    const data = E.encodeCall(sig, args);
    const r = runEVM({ code: S.runtime, calldata: data, caller: from, address: ADDR, storage: S.storage, balances: { [ADDR]: S.bal }, timestamp: S.ts(), number: S.block, callvalue: value, gas: 5000000n, errors: ERRORS }, { trace: false, maxSteps: 400000 });
    const tx = txGasUsed({ intrinsic: intrinsicGas({ to: ADDR, data }), executionGas: r.gasUsed, refund: r.refund }).gasUsed;
    if (r.success && !dry) { S.storage = r.storage; S.bal = r.accounts[ADDR] ? r.accounts[ADDR].balance : 0n; }
    return { ...r, tx, data };
  };
  const view = (sig, args, types) => { const r = call(sig, args, REMI, { dry: true }); return r.success ? E.abiDecode(types, r.returnData) : null; };
  const eth = (wei) => E.fmtNum(Number(wei) / 1e18, 6).replace(/\.?0+$/, "") + " ETH";
  const usd = (gas) => E.fmtUsd(gas * GWEI_BASE * 1e-9 * ETH_USD, 4);
  const gasText = (r) => `${T("执行", "exec")} ${E.fmtNum(r.gasUsed)} · ${T("整笔交易", "tx")} ${E.fmtNum(r.tx)} gas ≈ ${usd(r.tx)}`;
  const nice = (s) => String(s).replace(/(\d{13,})/g, (m) => eth(BigInt(m)));
  const report = (label, r) => {
    const [addr] = WHO[who];
    if (!r.success) { logLine(log, `${esc(nameOf(addr))} → ${esc(label)} ✗ <b>${esc(nice(r.revertReason || r.error))}</b> · ${gasText(r)}`, "bad"); return; }
    const evs = r.logs.filter((l) => String(l.topics[0]).toLowerCase() === E.TRANSFER_TOPIC && l.topics.length === 4).map((l) => { const t = E.decodeTransferLog(l); S.mintedBy[t.to.toLowerCase()] = S.mintedBy[t.to.toLowerCase()] || []; S.mintedBy[t.to.toLowerCase()].push(t.tokenId); return `Transfer(0x0 → ${esc(nameOf(t.to))}, #${t.tokenId})`; });
    const other = r.logs.filter((l) => String(l.topics[0]).toLowerCase() === RBS).map((l) => `RevealBlockSet(${E.fmtNum(Number(BigInt(l.data)))})`);
    logLine(log, `${esc(nameOf(addr))} → ${esc(label)} ✓ · ${gasText(r)}${evs.length ? " · " + (evs.length > 3 ? evs.slice(0, 2).join(", ") + ` … (${evs.length})` : evs.join(", ")) : ""}${other.length ? " · " + other.join(", ") : ""}`, "ok");
  };
  const RBS = E.eventTopic("RevealBlockSet(uint256)").toLowerCase();

  const deploy = () => {
    const args = E.hex(E.abiEncode(["bytes32", "bytes32", "uint256", "address", "string"], [ALLOW_ROOT, PROVENANCE, PUBLIC_START, DAO, HIDDEN]));
    const d = runEVM({ code: INIT + args, caller: REMI, address: ADDR, timestamp: T0, number: BLOCK0, gas: 30000000n }, { trace: false, maxSteps: 2000000 });
    S = { runtime: d.returnData, storage: d.storage, bal: 0n, block: BLOCK0, claims: 0, mintedBy: {}, ts: () => (phase === "allow" ? T0 + 60n : PUBLIC_START + 60n) };
    log.innerHTML = "";
    logLine(log, `${T("雷米部署 HarborBoats", "Remi deploys HarborBoats")} → ${E.short(ADDR, 4)} · ${T("构造函数执行", "constructor")} ${E.fmtNum(d.gasUsed)} gas · ${T("运行时代码", "runtime code")} ${E.fmtNum((d.returnData.length - 2) / 2)} B`, d.success ? "ok" : "bad");
    $(".bn-out").hidden = true;
    draw();
  };
  const draw = () => {
    const minted = view("totalMinted()", [], ["uint256"]), closed = view("mintClosed()", [], ["bool"]), rb = view("revealBlock()", [], ["uint256"]);
    const off = view("offset()", [], ["uint256"]), offSet = view("offsetSet()", [], ["bool"]);
    const n = minted ? Number(minted[0]) : 0;
    $(".bn-stats").innerHTML = stats([
      [T("已铸造", "Minted"), `${E.fmtNum(n)} / 5,000`, "acc"],
      [T("合约余额", "Contract balance"), eth(S.bal)],
      [T("当前区块", "Block"), `<span style="font-size:.72em">${E.fmtNum(Number(S.block))}</span>`],
      [T("销售", "Sale"), closed && closed[0] ? `<span style="font-size:.72em">${T(`已关闭 · 揭示区块 ${E.fmtNum(Number(rb[0]))}`, `closed · reveal block ${E.fmtNum(Number(rb[0]))}`)}</span>` : T("进行中", "open")],
      [T("随机偏移", "Offset"), offSet && offSet[0] ? String(off[0]) : "—", offSet && offSet[0] ? "pos" : ""],
    ]);
    const o = offSet && offSet[0] ? Number(off[0]) : null;
    $(".bn-math").innerHTML = mathLine(o == null
      ? String.raw`\begin{aligned} R &= n_{\text{pub}} \times 0.002\ \text{ETH} \\ &= ${E.fmtNum(Number(S.bal) / 2e15)} \times 0.002 = ${(Number(S.bal) / 1e18).toFixed(3)}\ \text{ETH} \end{aligned}`
      : String.raw`\text{file}(1) = \big((1 - 1 + ${o}) \bmod 5000\big) + 1 = ${(o % 5000) + 1}`);
  };
  const me = () => WHO[who][0];
  const myFirst = () => (S.mintedBy[me().toLowerCase()] || [])[0];

  $(".bn-allow").addEventListener("click", () => {
    const tr = allowTree();
    const idx = who === "sam" ? 0 : who === "p417" ? 417 : 0; // Mallory reuses Sam's proof; Remi is not on the list
    const proof = E.merkleProofFor(tr, idx).map(E.hex0x);
    const r = call("allowlistMint(bytes32[])", [proof], me());
    report(T(`allowlistMint(证明：${proof.length} 个哈希)`, `allowlistMint(proof: ${proof.length} hashes)`), r);
    if (r.success) S.claims++;
    const box = $(".bn-out"); box.hidden = false;
    box.innerHTML = `<div><b>${T("叶子", "Leaf")}</b> keccak256(keccak256(abi.encode(${esc(nameOf(me()))}))) = <code>${E.short(E.hex0x(allowLeaf(me())), 6)}</code></div>
      <div class="demo-meta">${T(`证明来自玩家 #${idx} 那一行（${who === "mallory" ? "马洛里抄来的萨姆的证明" : who === "remi" ? "雷米不在名单上，随手拿了萨姆的证明" : "自己的证明"}）；根 `, `Proof taken from player #${idx}'s row (${who === "mallory" ? "Mallory copied Sam's proof" : who === "remi" ? "Remi is not on the list and borrows Sam's proof" : "the caller's own proof"}); root `)}<code>${E.short(ALLOW_ROOT, 6)}</code>${E.equalBytes(tr.root, E.unhex(ALLOW_ROOT)) ? " ✓" : " ✗"}</div>
      <div>${proof.map((p, i) => `${i + 1}. <code>${E.short(p, 3)}</code>`).join(" · ")}</div>
      <div class="demo-meta">calldata ${E.fmtNum((r.data.length - 2) / 2)} B = 4 + 32 + 32 + ${proof.length} × 32</div>`;
    draw();
  });
  $(".bn-pub1").addEventListener("click", () => { report("publicMint(1) · 0.002 ETH", call("publicMint(uint256)", [1n], me(), { value: PRICE })); draw(); });
  $(".bn-pubbad").addEventListener("click", () => { report("publicMint(2) · 0.002 ETH", call("publicMint(uint256)", [2n], me(), { value: PRICE })); draw(); });
  $(".bn-ff").addEventListener("click", () => {
    const n = Number(view("totalMinted()", [], ["uint256"])[0]);
    const closed = view("mintClosed()", [], ["bool"])[0];
    if (n >= 4999 || closed) { logLine(log, T("已经在 4,999 艘或以上，或者销售已关闭，无需快进。", "Already at 4,999 or more, or the sale is closed: nothing to skip."), "warn"); return; }
    const skipped = 4999 - n, free = Math.max(0, Math.min(skipped, 1000 - S.claims)), paid = skipped - free;
    S.storage = { ...S.storage, [E.slotHex(9)]: E.slotHex(4999) }; // slot 9 = totalMinted (after OZ's 9 slots of ERC721/ERC2981/Ownable)
    S.claims += free; S.bal += BigInt(paid) * PRICE;
    logLine(log, T(`模拟：跳过 ${E.fmtNum(skipped)} 次铸造（${E.fmtNum(free)} 次白名单免费领取 + ${E.fmtNum(paid)} 次公开铸造），直接把存储插槽 9（totalMinted）写成 4,999，并加上这些买家付的 ETH。`, `Simulated: skip ${E.fmtNum(skipped)} mints (${E.fmtNum(free)} free allowlist claims + ${E.fmtNum(paid)} public mints) by writing storage slot 9 (totalMinted) = 4,999 and adding the ETH those buyers paid.`), "warn");
    draw();
  });
  $(".bn-close").addEventListener("click", () => { report("closeMint()", call("closeMint()", [], me())); draw(); });
  $(".bn-offset").addEventListener("click", () => {
    S.block += 6n;
    const r = call("setOffset()", [], me());
    report(`setOffset() @ ${T("区块", "block")} ${E.fmtNum(Number(S.block))}`, r);
    if (r.success) {
      const rb = view("revealBlock()", [], ["uint256"])[0], off = view("offsetSet()", [], ["bool"])[0];
      if (off) logLine(log, `blockhash(${E.fmtNum(Number(rb))}) = ${E.short(E.keccakHex(E.utf8("crypto-path:block:" + rb)), 6)} ${T("（引擎替身）", "(engine stand-in)")} → offset = uint256(h) mod 5000 = ${view("offset()", [], ["uint256"])[0]}`, "ok");
    }
    draw();
  });
  $(".bn-reveal").addEventListener("click", () => { report(`reveal("${BASE_URI}")`, call("reveal(string)", [BASE_URI], me())); draw(); });
  $(".bn-uri").addEventListener("click", () => {
    const id = myFirst();
    if (id == null) { logLine(log, T(`${nameOf(me())} 还没有船：先铸造一艘。`, `${nameOf(me())} has no boat yet: mint one first.`), "warn"); return; }
    const r = call("tokenURI(uint256)", [id], me(), { dry: true });
    if (!r.success) { report(`tokenURI(${id})`, r); return; }
    const uri = E.abiDecode(["string"], r.returnData)[0];
    logLine(log, `tokenURI(${id}) → <code>${esc(uri)}</code>`, "ok");
    const m = uri.match(/\/(\d+)\.json$/);
    const box = $(".bn-out"); box.hidden = false;
    if (!m) { box.innerHTML = `<div>${T("揭示之前，每艘船都指向同一个占位文件：", "Before the reveal every boat points to the same placeholder file:")} <code style="word-break:break-all">${esc(HIDDEN)}</code></div>`; return; }
    const f = boatFile(+m[1]);
    box.innerHTML = `<div><b>${T(`#${id} 号船 → 文件 ${m[1]}`, `Boat #${id} → file ${m[1]}`)}</b>: ${esc(f.name)} · ${esc(f.cls)} · ${esc(f.hull)} · ${esc(f.sail)} · ${T("速度", "speed")} ${f.speed}</div>
      <pre class="code"><code>${esc(f.json)}</code></pre>
      <div class="demo-meta">${T("这个文件的 CID（raw 编码 + SHA-256）：", "This file's CID (raw codec + SHA-256): ")}<code style="word-break:break-all">${f.meta.cid}</code></div>`;
  });
  $(".bn-roy").addEventListener("click", () => {
    const id = myFirst() ?? 1n;
    const v = view("royaltyInfo(uint256,uint256)", [id, 5000000000000000n], ["address", "uint256"]);
    if (!v) { logLine(log, "royaltyInfo ✗", "bad"); return; }
    logLine(log, `royaltyInfo(#${id}, 0.005 ETH) → (${esc(v[0] === DAO ? T("DAO 金库", "DAO treasury") : E.short(v[0], 4))} ${E.short(v[0], 4)}, ${eth(v[1])}) = 0.005 × 500 / 10,000`, "ok");
  });
  $(".bn-wd").addEventListener("click", () => {
    const before = S.bal, r = call("withdraw()", [], me());
    report("withdraw()", r);
    if (r.success) logLine(log, T(`${eth(before)} 从合约转给所有者雷米。`, `${eth(before)} moved from the contract to the owner, Remi.`), "ok");
    draw();
  });
  $(".bn-reset").addEventListener("click", deploy);
  onSeg(root, "bn-who", (v) => { who = v; });
  onSeg(root, "bn-phase", (v) => { phase = v; });
  deploy();
}
