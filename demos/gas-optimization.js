// gas-optimization — a gas profiler. Every pair of contracts below was compiled with solc 0.8.37 (optimizer on, 200 runs, EVM osaka)
// and is executed here, in the course's teaching EVM, with real calldata and exact EIP-2929/2200/3529 pricing. Transaction gas =
// 21,000 + calldata + execution − refund (EIP-3529 cap), with the EIP-7623 floor. Nothing is estimated by hand.
import * as E from "./_eth.js";
import { runEVM, intrinsicGas, txGasUsed, REMI } from "./_evm.js";
import { seg, onSeg, slider, bindSliders, stats, mathLine, lineChart, barChart, esc } from "./_viz.js";

const INIT = {
  ClaimsMapping: "0x6080604052348015600e575f5ffd5b506101138061001c5f395ff3fe6080604052348015600e575f5ffd5b50600436106030575f3560e01c8063379607f5146034578063dbe7e3bd146045575b5f5ffd5b6043603f36600460c7565b6078565b005b6064605036600460c7565b5f6020819052908152604090205460ff1681565b604051901515815260200160405180910390f35b5f8181526020819052604090205460ff161560ad5760405163598b3dfd60e11b81526004810182905260240160405180910390fd5b5f908152602081905260409020805460ff19166001179055565b5f6020828403121560d6575f5ffd5b503591905056fea2646970667358221220da1d2a4a301efe9c215b51f398a3dd0ed333e3136f142716a874a16fe6bd2f4564736f6c63430008250033" /*@@gas.sol:ClaimsMapping:initcode@@*/,
  ClaimsBitmap: "0x6080604052348015600e575f5ffd5b5060e78061001b5f395ff3fe6080604052348015600e575f5ffd5b50600436106026575f3560e01c8063379607f514602a575b5f5ffd5b60396035366004609b565b603b565b005b600881901c5f90815260208190526040902054600160ff83161b1615607a5760405163598b3dfd60e11b81526004810182905260240160405180910390fd5b600881901c5f9081526020819052604090208054600160ff84161b17905550565b5f6020828403121560aa575f5ffd5b503591905056fea264697066735822122077667a204f14566e3d387531a97f4b398568e3ec8fa15ebd8bab56633379747864736f6c63430008250033" /*@@gas.sol:ClaimsBitmap:initcode@@*/,
  PassesUnpacked: "0x6080604052348015600e575f5ffd5b5061016e8061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610034575f3560e01c8063377144a6146100385780636e321ce4146100a2575b5f5ffd5b6100a0610046366004610101565b60408051606081018252918252426020808401918252338484019081525f958652908590529190932091518255915160018201559051600290910180546001600160a01b0319166001600160a01b03909216919091179055565b005b6100d96100b0366004610121565b5f602081905290815260409020805460018201546002909201549091906001600160a01b031683565b6040805193845260208401929092526001600160a01b03169082015260600160405180910390f35b5f5f60408385031215610112575f5ffd5b50508035926020909101359150565b5f60208284031215610131575f5ffd5b503591905056fea26469706673582212207741144350670fc54dabb7c4ea835211b3a00da5806197fecadd31ee1fe23fe664736f6c63430008250033" /*@@gas.sol:PassesUnpacked:initcode@@*/,
  PassesPacked: "0x6080604052348015600e575f5ffd5b506101d78061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610034575f3560e01c80636e321ce4146100385780639b9d80a4146100b1575b5f5ffd5b61007c610046366004610157565b5f6020819052908152604090205460ff811690610100810467ffffffffffffffff1690600160481b90046001600160a01b031683565b6040805160ff909416845267ffffffffffffffff90921660208401526001600160a01b03169082015260600160405180910390f35b6101556100bf36600461016e565b6040805160608101825260ff928316815267ffffffffffffffff4281166020808401918252338486019081525f978852908790529390952091518254955193516001600160a01b0316600160481b027fffffff0000000000000000000000000000000000000000ffffffffffffffffff949092166101000268ffffffffffffffffff199096169416939093179390931716179055565b005b5f60208284031215610167575f5ffd5b5035919050565b5f5f6040838503121561017f575f5ffd5b82359150602083013560ff81168114610196575f5ffd5b80915050925092905056fea264697066735822122083baecb065c4383f0758600c7d355e526cf3dd9a9cb18d86f717aecfdf22a11464736f6c63430008250033" /*@@gas.sol:PassesPacked:initcode@@*/,
  TotalStorage: "0x6080604052662386f26fc100005f553480156018575f5ffd5b5060eb806100255f395ff3fe6080604052348015600e575f5ffd5b50600436106030575f3560e01c8063a035b1fe146034578063b119ebfe14604d575b5f5ffd5b603b5f5481565b60405190815260200160405180910390f35b603b6058366004607b565b5f805b828110156075575f54606c90836091565b9150600101605b565b50919050565b5f60208284031215608a575f5ffd5b5035919050565b8082018082111560af57634e487b7160e01b5f52601160045260245ffd5b9291505056fea2646970667358221220883d1a2fe5d4cfcdb808cbc3b76371f7ee6871ac0acd11bddcf91429f78d956964736f6c63430008250033" /*@@gas.sol:TotalStorage:initcode@@*/,
  TotalCached: "0x6080604052662386f26fc100005f553480156018575f5ffd5b5060ec806100255f395ff3fe6080604052348015600e575f5ffd5b50600436106030575f3560e01c8063a035b1fe146034578063b119ebfe14604d575b5f5ffd5b603b5f5481565b60405190815260200160405180910390f35b603b6058366004607c565b5f8054815b83811015607557606c82846092565b9250600101605d565b5050919050565b5f60208284031215608b575f5ffd5b5035919050565b8082018082111560b057634e487b7160e01b5f52601160045260245ffd5b9291505056fea2646970667358221220408eec2c5edf467c899ff7c7805a27be3f7c892a1899255e3de9caafda9880c564736f6c63430008250033" /*@@gas.sol:TotalCached:initcode@@*/,
  SumMemory: "0x6080604052348015600e575f5ffd5b506101de8061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610029575f3560e01c80630194db8e1461002d575b5f5ffd5b61004061003b3660046100a7565b610052565b60405190815260200160405180910390f35b5f805b825181101561008d578281815181106100705761007061016f565b6020026020010151826100839190610183565b9150600101610055565b50919050565b634e487b7160e01b5f52604160045260245ffd5b5f602082840312156100b7575f5ffd5b813567ffffffffffffffff8111156100cd575f5ffd5b8201601f810184136100dd575f5ffd5b803567ffffffffffffffff8111156100f7576100f7610093565b8060051b604051601f19603f830116810181811067ffffffffffffffff8211171561012457610124610093565b604052918252602081840181019290810187841115610141575f5ffd5b6020850194505b8385101561016457843580825260209586019590935001610148565b509695505050505050565b634e487b7160e01b5f52603260045260245ffd5b808201808211156101a257634e487b7160e01b5f52601160045260245ffd5b9291505056fea2646970667358221220f511049260ebc9ad265239fbef88814d8f096547223a7b0a87a6f8268362164a64736f6c63430008250033" /*@@gas.sol:SumMemory:initcode@@*/,
  SumCalldata: "0x6080604052348015600e575f5ffd5b506101728061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610029575f3560e01c80630194db8e1461002d575b5f5ffd5b61004061003b366004610092565b610052565b60405190815260200160405180910390f35b5f805b8281101561008b5783838281811061006f5761006f610103565b90506020020135826100819190610117565b9150600101610055565b5092915050565b5f5f602083850312156100a3575f5ffd5b823567ffffffffffffffff8111156100b9575f5ffd5b8301601f810185136100c9575f5ffd5b803567ffffffffffffffff8111156100df575f5ffd5b8560208260051b84010111156100f3575f5ffd5b6020919091019590945092505050565b634e487b7160e01b5f52603260045260245ffd5b8082018082111561013657634e487b7160e01b5f52601160045260245ffd5b9291505056fea26469706673582212202695b6ee15eeb91d8aeb0a1104e66852c5e0a21e823e8bcf67eac055c6b2449564736f6c63430008250033" /*@@gas.sol:SumCalldata:initcode@@*/,
  LoopPlain: "0x6080604052348015600e575f5ffd5b5060dc80601a5f395ff3fe6080604052348015600e575f5ffd5b50600436106026575f3560e01c80633b3546c814602a575b5f5ffd5b60396035366004606c565b604b565b60405190815260200160405180910390f35b5f805b82811015606657605d81836082565b9150600101604e565b50919050565b5f60208284031215607b575f5ffd5b5035919050565b8082018082111560a057634e487b7160e01b5f52601160045260245ffd5b9291505056fea26469706673582212208ffca0dd4dc9e880c12c1153c64b655278ed38e8747f2b8351e2138b1792611064736f6c63430008250033" /*@@gas.sol:LoopPlain:initcode@@*/,
  LoopUnchecked: "0x6080604052348015600e575f5ffd5b5060dc80601a5f395ff3fe6080604052348015600e575f5ffd5b50600436106026575f3560e01c80633b3546c814602a575b5f5ffd5b60396035366004606c565b604b565b60405190815260200160405180910390f35b5f805b82811015606657605d81836082565b9150600101604e565b50919050565b5f60208284031215607b575f5ffd5b5035919050565b8082018082111560a057634e487b7160e01b5f52601160045260245ffd5b9291505056fea264697066735822122079d4de874628ed2e70dbdfa283be0aa50a1f910809e46ebc17ca2c8aaee3226464736f6c63430008250033" /*@@gas.sol:LoopUnchecked:initcode@@*/,
  HistoryStorage: "0x6080604052348015600e575f5ffd5b5060fc8061001b5f395ff3fe6080604052348015600e575f5ffd5b50600436106030575f3560e01c80632c16cd8a146034578063b5f522f7146072575b5f5ffd5b6070603f36600460b0565b5f80546001810182559080527f290decd9548b62a8d60345a988386fc84ba6bc95484008f6362f93160ef3e5630155565b005b6081607d36600460b0565b6093565b60405190815260200160405180910390f35b5f818154811060a0575f80fd5b5f91825260209091200154905081565b5f6020828403121560bf575f5ffd5b503591905056fea264697066735822122007df2cc96e0b8ee377672ffb2a0b25312fc536b0e6a05421a851edf2f2e01cec64736f6c63430008250033" /*@@gas.sol:HistoryStorage:initcode@@*/,
  HistoryEvents: "0x6080604052348015600e575f5ffd5b5060bf80601a5f395ff3fe6080604052348015600e575f5ffd5b50600436106026575f3560e01c80632c16cd8a14602a575b5f5ffd5b603960353660046073565b603b565b005b60405181815233907fc6851889326b4ff916523ef06f539b4cf0b81d78fc6e0f97c30e6223d18319909060200160405180910390a250565b5f602082840312156082575f5ffd5b503591905056fea26469706673582212206c081e60f806bee80d059aa6b87e3de809f84e9352412a83e26ec0c6c6cd7a1464736f6c63430008250033" /*@@gas.sol:HistoryEvents:initcode@@*/,
  LockStorage: "0x6080604052348015600e575f5ffd5b5060017f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f005561016d806100405f395ff3fe608060405234801561000f575f5ffd5b5060043610610034575f3560e01c80632ae3594a146100385780632e52d60614610042575b5f5ffd5b61004061005c565b005b61004a5f5481565b60405190815260200160405180910390f35b6100646100a2565b60015f5f8282546100759190610112565b909155505060017f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f0055565b565b6100aa6100d0565b60027f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f0055565b7f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f00546002036100a057604051633ee5aeb560e01b815260040160405180910390fd5b8082018082111561013157634e487b7160e01b5f52601160045260245ffd5b9291505056fea2646970667358221220f5ff255a83b880ee1d8ccbab20593f5340f3946a0a86ddda4670098267c5a35564736f6c63430008250033" /*@@gas.sol:LockStorage:initcode@@*/,
  LockTransient: "0x6080604052348015600e575f5ffd5b506101868061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610034575f3560e01c80632ae3594a146100385780632e52d60614610042575b5f5ffd5b61004061005c565b005b61004a5f5481565b60405190815260200160405180910390f35b610064610085565b60015f5f828254610075919061012b565b9091555061008390506100ba565b565b61008d6100e4565b61008360017f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f005b90610124565b6100835f7f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f006100b4565b7f9b779b17422d0df92223018b32b4d1fa46e071723d6817e2486d003becc55f005c1561008357604051633ee5aeb560e01b815260040160405180910390fd5b80825d5050565b8082018082111561014a57634e487b7160e01b5f52601160045260245ffd5b9291505056fea264697066735822122084354b1726e568b2cc577a46ae6207f33adb9065dc9d7fbbdf14e9ba1912cb1b64736f6c63430008250033" /*@@gas.sol:LockTransient:initcode@@*/,
  PassV2: "0x60a0604052662386f26fc1000060015534801561001a575f5ffd5b50338061004057604051631e4fbdf760e01b81525f600482015260240160405180910390fd5b6100498161005f565b506100574262278d006100ae565b6080526100d3565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b808201808211156100cd57634e487b7160e01b5f52601160045260245ffd5b92915050565b6080516105a16100f25f395f8181610101015261031101526105a15ff3fe60806040526004361061009a575f3560e01c80638da5cb5b116100625780638da5cb5b1461015a57806391b7f5ed14610176578063937cde2014610195578063a035b1fe146101d3578063a6f2ae3a146101e8578063f2fde38b146101f0575f5ffd5b80632a11ced01461009e5780633ccfd60b146100da5780635533f19a146100f05780635def2d7c14610131578063715018a614610146575b5f5ffd5b3480156100a9575f5ffd5b506100bd6100b8366004610527565b61020f565b6040516001600160a01b0390911681526020015b60405180910390f35b3480156100e5575f5ffd5b506100ee610237565b005b3480156100fb575f5ffd5b506101237f000000000000000000000000000000000000000000000000000000000000000081565b6040519081526020016100d1565b34801561013c575f5ffd5b506101236103e881565b348015610151575f5ffd5b506100ee6102b3565b348015610165575f5ffd5b505f546001600160a01b03166100bd565b348015610181575f5ffd5b506100ee610190366004610527565b6102c6565b3480156101a0575f5ffd5b506101c36101af36600461053e565b60036020525f908152604090205460ff1681565b60405190151581526020016100d1565b3480156101de575f5ffd5b5061012360015481565b6100ee61030f565b3480156101fb575f5ffd5b506100ee61020a36600461053e565b610472565b6002818154811061021e575f80fd5b5f918252602090912001546001600160a01b0316905081565b61023f6104ac565b5f80546040516001600160a01b039091169047908381818185875af1925050503d805f8114610289576040519150601f19603f3d011682016040523d82523d5f602084013e61028e565b606091505b50509050806102b0576040516312171d8360e31b815260040160405180910390fd5b50565b6102bb6104ac565b6102c45f6104d8565b565b6102ce6104ac565b60015460408051918252602082018390527f8aa4fa52648a6d15edce8a179c792c86f3719d0cc3c572cf90f91948f0f2cb68910160405180910390a1600155565b7f0000000000000000000000000000000000000000000000000000000000000000421061034f57604051634c013bd760e01b815260040160405180910390fd5b6002546103e81161037357604051634c013bd760e01b815260040160405180910390fd5b60015434146103a757600154604051633438cb1f60e11b815234600482015260248101919091526044015b60405180910390fd5b335f9081526003602052604090205460ff16156103d9576040516301e2602960e21b815233600482015260240161039e565b335f81815260036020526040808220805460ff19166001908117909155600280549182018155928390527f405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace0180546001600160a01b03191684179055905490517f187b6c6660dc980c1c6fecd27fe97a45cfb3d7ad4237c059980d67839f9e6634916104689190815260200190565b60405180910390a2565b61047a6104ac565b6001600160a01b0381166104a357604051631e4fbdf760e01b81525f600482015260240161039e565b6102b0816104d8565b5f546001600160a01b031633146102c45760405163118cdaa760e01b815233600482015260240161039e565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b5f60208284031215610537575f5ffd5b5035919050565b5f6020828403121561054e575f5ffd5b81356001600160a01b0381168114610564575f5ffd5b939250505056fea2646970667358221220325c78d284fb74ad4f7d5a82b0dda1687c381383262dc710a7307de46e8e5bb064736f6c63430008250033" /*@@pass2.sol:HarborPass:initcode@@*/,
  PassV3: "0x60a0604052600180546001600160801b031916662386f26fc10000179055348015610028575f5ffd5b50338061004e57604051631e4fbdf760e01b81525f600482015260240160405180910390fd5b6100578161006d565b506100654262278d006100bc565b6080526100e1565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b808201808211156100db57634e487b7160e01b5f52601160045260245ffd5b92915050565b6080516106036101005f395f8181610127015261036001526106035ff3fe60806040526004361061009a575f3560e01c8063715018a611610062578063715018a61461016c5780638da5cb5b14610180578063937cde20146101a6578063a035b1fe146101e4578063a6f2ae3a14610203578063f2fde38b1461020b575f5ffd5b806302c7e7af1461009e5780633ae84a82146100e15780633ccfd60b146101025780635533f19a146101165780635def2d7c14610157575b5f5ffd5b3480156100a9575f5ffd5b506001546100c490600160801b90046001600160801b031681565b6040516001600160801b0390911681526020015b60405180910390f35b3480156100ec575f5ffd5b506101006100fb366004610549565b61022a565b005b34801561010d575f5ffd5b506101006102a4565b348015610121575f5ffd5b506101497f000000000000000000000000000000000000000000000000000000000000000081565b6040519081526020016100d8565b348015610162575f5ffd5b506101496103e881565b348015610177575f5ffd5b50610100610320565b34801561018b575f5ffd5b505f546040516001600160a01b0390911681526020016100d8565b3480156101b1575f5ffd5b506101d46101c0366004610576565b60026020525f908152604090205460ff1681565b60405190151581526020016100d8565b3480156101ef575f5ffd5b506001546100c4906001600160801b031681565b610100610333565b348015610216575f5ffd5b50610100610225366004610576565b610494565b6102326104ce565b600154604080516001600160801b03928316815291831660208301527f8aa4fa52648a6d15edce8a179c792c86f3719d0cc3c572cf90f91948f0f2cb68910160405180910390a1600180546fffffffffffffffffffffffffffffffff19166001600160801b0392909216919091179055565b6102ac6104ce565b5f80546040516001600160a01b039091169047908381818185875af1925050503d805f81146102f6576040519150601f19603f3d011682016040523d82523d5f602084013e6102fb565b606091505b505090508061031d576040516312171d8360e31b815260040160405180910390fd5b50565b6103286104ce565b6103315f6104fa565b565b600180545f9161035391600160801b90046001600160801b03169061059c565b6001600160801b031690507f00000000000000000000000000000000000000000000000000000000000000004210158061038e57506103e881115b156103ac57604051634c013bd760e01b815260040160405180910390fd5b6001546001600160801b031634146103f157600154604051633438cb1f60e11b81523460048201526001600160801b0390911660248201526044015b60405180910390fd5b335f9081526002602052604090205460ff1615610423576040516301e2602960e21b81523360048201526024016103e8565b335f8181526002602052604090819020805460ff1916600190811790915580546001600160801b03808616600160801b029116179055517f187b6c6660dc980c1c6fecd27fe97a45cfb3d7ad4237c059980d67839f9e6634906104899084815260200190565b60405180910390a250565b61049c6104ce565b6001600160a01b0381166104c557604051631e4fbdf760e01b81525f60048201526024016103e8565b61031d816104fa565b5f546001600160a01b031633146103315760405163118cdaa760e01b81523360048201526024016103e8565b5f80546001600160a01b038381166001600160a01b0319831681178455604051919092169283917f8be0079c531659141344cd1fd0a4f28419497f9722a3daafe3b4186f6b6457e09190a35050565b5f60208284031215610559575f5ffd5b81356001600160801b038116811461056f575f5ffd5b9392505050565b5f60208284031215610586575f5ffd5b81356001600160a01b038116811461056f575f5ffd5b6001600160801b0381811683821601908111156105c757634e487b7160e01b5f52601160045260245ffd5b9291505056fea2646970667358221220a80b4b6613547a775e9476917fb5f06ca7ceaaefaeb494afca622dfdba6e57d964736f6c63430008250033" /*@@pass3.sol:HarborPass:initcode@@*/,
};
const T0 = 1790000000n;
const ADDR = E.createAddress(REMI, 7);   // where the profiled contracts "live" in this simulation

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const deploy = (name) => { const d = runEVM({ code: INIT[name], caller: REMI, address: ADDR, timestamp: T0 }, { trace: false }); return { code: d.returnData, storage: d.storage }; };
  const tx = (c, sig, args, { caller = REMI, value = 0n } = {}) => {
    const data = E.encodeCall(sig, args);
    const r = runEVM({ code: c.code, address: ADDR, calldata: data, caller, callvalue: value, storage: c.storage, timestamp: T0 + 100n }, { trace: false });
    if (r.success) c.storage = r.storage;
    const g = txGasUsed({ intrinsic: intrinsicGas({ to: ADDR, data }), executionGas: r.gasUsed, refund: r.refund });
    return { ok: r.success, exec: r.gasUsed, tx: g.gasUsed, refund: r.refund, logs: r.logs.length };
  };
  const n = (x) => Number(x).toLocaleString("en-US");
  const buyer = (i) => E.toChecksumAddress(E.keccakHex("crypto-path:buyer:" + i).slice(0, 42));

  // each scenario: two versions (a = baseline, b = optimized), a parameter, and a runner that returns totals (+ optional series)
  const SC = {
    claims: {
      zh: "领取记录：映射 vs 位图", en: "Claim flags: mapping vs bitmap", param: ["N", T("领取次数", "claims"), 1, 512, 1, 256], heavy: true,
      a: ["ClaimsMapping", "mapping(uint256 => bool) claimed;\nclaimed[index] = true;"], b: ["ClaimsBitmap", "BitMaps.BitMap _claimed; // 256 flags per slot\n_claimed.set(index);"],
      run: (N) => {
        const out = {};
        for (const k of ["ClaimsMapping", "ClaimsBitmap"]) { const c = deploy(k), gs = []; for (let i = 0; i < N; i++) gs.push(tx(c, "claim(uint256)", [BigInt(i)])); out[k] = gs; }
        const A = out.ClaimsMapping, B = out.ClaimsBitmap, cum = (g) => { let s = 0; return g.map((x, i) => [i + 1, (s += x.tx)]); };
        return { a: A.reduce((s, x) => s + x.tx, 0), b: B.reduce((s, x) => s + x.tx, 0), ae: A.reduce((s, x) => s + x.exec, 0), be: B.reduce((s, x) => s + x.exec, 0),
          note: T(`映射版每次领取都新占一个插槽：${n(A[0].exec)} 执行 Gas。位图版每个 256 位的字里第一次领取 ${n(B[0].exec)}，其后每次只要 ${n(B[Math.min(1, B.length - 1)].exec)}（非零 → 非零）。`, `The mapping writes a fresh slot on every claim: ${n(A[0].exec)} execution gas. The bitmap pays ${n(B[0].exec)} for the first claim in each 256-bit word and then ${n(B[Math.min(1, B.length - 1)].exec)} (non-zero → non-zero).`),
          chart: lineChart({ series: [{ points: cum(A), cls: 2, label: T("映射（累计交易 Gas）", "mapping (cumulative tx gas)") }, { points: cum(B), cls: 0, label: T("位图（累计交易 Gas）", "bitmap (cumulative tx gas)") }], xlabel: T("第几次领取", "claim #"), ylabel: "gas", H: 220 }),
          tex: String.raw`\begin{gathered}\bar g_{\text{bitmap}} \approx \tfrac{1}{256}(22{,}100) + \tfrac{255}{256}(5{,}000) \approx 5{,}067 \\ \text{vs} \quad g_{\text{mapping}} = 22{,}100\end{gathered}` };
      },
    },
    packing: {
      zh: "结构体打包：3 个插槽 vs 1 个", en: "Struct packing: 3 slots vs 1", param: null,
      a: ["PassesUnpacked", "struct Pass { uint256 tier;\n  uint256 boughtAt; address buyer; }"], b: ["PassesPacked", "struct Pass { uint8 tier;\n  uint64 boughtAt; address buyer; } // 29 bytes"],
      run: () => {
        const ca = deploy("PassesUnpacked"), cb = deploy("PassesPacked");
        const wa = tx(ca, "record(uint256,uint256)", [7n, 2n]), wb = tx(cb, "record(uint256,uint8)", [7n, 2n]);
        const ra = tx(ca, "passes(uint256)", [7n]), rb = tx(cb, "passes(uint256)", [7n]);
        return { a: wa.tx, b: wb.tx, ae: wa.exec, be: wb.exec,
          note: T(`写入：${n(wa.exec)} vs ${n(wb.exec)} 执行 Gas（3 个新插槽 vs 1 个）。读出整个结构体：${n(ra.exec)} vs ${n(rb.exec)}（3 次冷读 vs 1 次）。`, `Write: ${n(wa.exec)} vs ${n(wb.exec)} execution gas (3 new slots vs 1). Read the whole struct back: ${n(ra.exec)} vs ${n(rb.exec)} (3 cold reads vs 1).`),
          chart: barChart({ bars: [{ label: T("写·未打包", "write · unpacked"), value: wa.exec, cls: 2 }, { label: T("写·打包", "write · packed"), value: wb.exec, cls: 0 }, { label: T("读·未打包", "read · unpacked"), value: ra.exec, cls: 2 }, { label: T("读·打包", "read · packed"), value: rb.exec, cls: 0 }], H: 200 }),
          tex: String.raw`\begin{gathered}1 + 8 + 20 = 29 \le 32 \text{ ${T("字节", "bytes")}} \\ \Rightarrow\; ${T(String.raw`1 \text{ 个插槽：} 22{,}100 \text{，而不是 } 3 \times 22{,}100`, String.raw`1 \text{ slot: } 22{,}100 \text{ instead of } 3 \times 22{,}100`)}\end{gathered}` };
      },
    },
    cache: {
      zh: "循环里读存储 vs 先缓存", en: "Storage read in a loop vs cached", param: ["n", T("循环次数", "iterations"), 1, 200, 1, 100],
      a: ["TotalStorage", "for (…) s += price;   // SLOAD each time"], b: ["TotalCached", "uint256 p = price;    // one SLOAD\nfor (…) s += p;"],
      run: (k) => {
        const ra = tx(deploy("TotalStorage"), "total(uint256)", [BigInt(k)]), rb = tx(deploy("TotalCached"), "total(uint256)", [BigInt(k)]);
        return { a: ra.tx, b: rb.tx, ae: ra.exec, be: rb.exec,
          note: T(`第一次读是冷读（2,100），之后每次热读 100；缓存到栈上后每次只要几 Gas。每轮省约 ${n(Math.round((ra.exec - rb.exec) / Math.max(1, k - 1)))}。`, `The first read is cold (2,100), every later one warm (100); a cached copy on the stack costs a few gas. About ${n(Math.round((ra.exec - rb.exec) / Math.max(1, k - 1)))} saved per iteration.`),
          tex: String.raw`\Delta g \approx (n - 1) \times (100 - 3) = ${k - 1} \times 97 \approx ${n((k - 1) * 97)}` };
      },
    },
    calldata: {
      zh: "参数：memory vs calldata", en: "Parameters: memory vs calldata", param: ["len", T("数组长度", "array length"), 1, 100, 1, 50],
      a: ["SumMemory", "function sum(uint256[] memory xs)"], b: ["SumCalldata", "function sum(uint256[] calldata xs)"],
      run: (k) => {
        const xs = Array.from({ length: k }, (_, i) => BigInt(i + 1));
        const ra = tx(deploy("SumMemory"), "sum(uint256[])", [xs]), rb = tx(deploy("SumCalldata"), "sum(uint256[])", [xs]);
        return { a: ra.tx, b: rb.tx, ae: ra.exec, be: rb.exec,
          note: T("memory 版先把整个数组从 calldata 复制进内存（复制 + 内存扩展），calldata 版直接读原地的数据。外部函数的只读数组参数，用 calldata。", "The memory version first copies the whole array out of calldata (copy + memory expansion); the calldata version reads it in place. For read-only array parameters of external functions, use calldata."),
          tex: String.raw`\begin{gathered}\text{${T("memory 版额外多付：", "memory adds: ")}} 3a + \left\lfloor \tfrac{a^{2}}{512} \right\rfloor + 3a_{\text{copy}} \\ a = ${k + 1} \text{ ${T("个字", "words")}}\end{gathered}` };
      },
    },
    history: {
      zh: "历史记录：存储数组 vs 事件", en: "History: storage array vs events", param: ["k", T("记录几笔", "records"), 1, 50, 1, 10], heavy: true,
      a: ["HistoryStorage", "uint256[] public sales;\nsales.push(amount);"], b: ["HistoryEvents", "event Sale(address indexed buyer,\n  uint256 amount);\nemit Sale(msg.sender, amount);"],
      run: (k) => {
        const ca = deploy("HistoryStorage"), cb = deploy("HistoryEvents"); let a = 0, b = 0, ae = 0, be = 0;
        for (let i = 0; i < k; i++) { const x = tx(ca, "record(uint256)", [10n ** 16n]), y = tx(cb, "record(uint256)", [10n ** 16n]); a += x.tx; b += y.tx; ae += x.exec; be += y.exec; }
        return { a, b, ae, be,
          note: T("事件写进交易回执，不进状态：LOG2 = 375 + 2×375 + 8×32 = 1,381 Gas，而每个新数组元素是一个新插槽（22,100）。代价是：合约自己读不到日志——要靠索引器或前端读。", "An event goes into the receipt, not into state: LOG2 = 375 + 2×375 + 8×32 = 1,381 gas, while every new array element is a new slot (22,100). The price: contracts cannot read logs — indexers and front ends do."),
          tex: String.raw`g_{\text{LOG}} = 375 + 375\,t + 8\,\ell = 375 + 750 + 256 = 1{,}381 \ \ll\ 22{,}100` };
      },
    },
    lock: {
      zh: "重入锁：存储 vs 瞬时存储", en: "Reentrancy lock: storage vs transient", param: null,
      a: ["LockStorage", "contract … is ReentrancyGuard\n// lock in a storage slot"], b: ["LockTransient", "contract … is ReentrancyGuardTransient\n// lock in transient storage (EIP-1153)"],
      run: () => {
        const ca = deploy("LockStorage"), cb = deploy("LockTransient");
        tx(ca, "hit()", []); tx(cb, "hit()", []);                      // first call also creates n's slot: measure the second
        const ra = tx(ca, "hit()", []), rb = tx(cb, "hit()", []);
        return { a: ra.tx, b: rb.tx, ae: ra.exec, be: rb.exec,
          note: T(`存储锁：上锁 1→2 要 5,000（冷），解锁 2→1 花 100 并退还 2,800（退款 ${n(ra.refund)}）。瞬时锁：TSTORE/TLOAD 各 100，交易结束自动清零。`, `Storage lock: locking 1→2 costs 5,000 (cold), unlocking 2→1 costs 100 and refunds 2,800 (refund ${n(ra.refund)}). Transient lock: TSTORE/TLOAD at 100 each, wiped automatically at the end of the transaction.`),
          tex: String.raw`\underbrace{5{,}000 + 100 - 2{,}800}_{\text{${T("存储锁，净额", "storage lock, net")}}} \approx 2{,}300 \ \text{ vs } \ \underbrace{3 \times 100}_{\text{TLOAD} + 2\,\text{TSTORE}} = 300` };
      },
    },
    loop: {
      zh: "unchecked 循环计数器（迷思）", en: "unchecked loop counter (a myth)", param: ["n", T("循环次数", "iterations"), 1, 200, 1, 100],
      a: ["LoopPlain", "for (uint256 i = 0; i < n; i++)"], b: ["LoopUnchecked", "for (uint256 i = 0; i < n; ) {\n  …; unchecked { ++i; } }"],
      run: (k) => {
        const ra = tx(deploy("LoopPlain"), "count(uint256)", [BigInt(k)]), rb = tx(deploy("LoopUnchecked"), "count(uint256)", [BigInt(k)]);
        return { a: ra.tx, b: rb.tx, ae: ra.exec, be: rb.exec,
          note: T("两者一样！从 Solidity 0.8.22 起，编译器会自己去掉 for 循环计数器 i++ 的溢出检查。老教程里的这个技巧，今天只剩下可读性的代价。", "Identical! Since Solidity 0.8.22 the compiler drops the overflow check on a for-loop counter's i++ by itself. The old trick from older tutorials now only costs readability."),
          tex: String.raw`g_{\text{plain}} = g_{\text{unchecked}} = ${n(ra.exec)}` };
      },
    },
    pass: {
      zh: "HarborPass v2 → v3（buy）", en: "HarborPass v2 → v3 (buy)", param: ["k", T("买家人数", "buyers"), 1, 20, 1, 5], heavy: true,
      a: ["PassV2", "holders.push(msg.sender);   // 2 slots\nhasPass[msg.sender] = true;"], b: ["PassV3", "sold = uint128(n);  // packed with price\nhasPass[msg.sender] = true;  // + event"],
      run: (k) => {
        const ca = deploy("PassV2"), cb = deploy("PassV3"); let a = 0, b = 0, ae = 0, be = 0, first = null;
        for (let i = 0; i < k; i++) { const who = buyer(i), x = tx(ca, "buy()", [], { caller: who, value: 10n ** 16n }), y = tx(cb, "buy()", [], { caller: who, value: 10n ** 16n }); if (!first) first = [x, y]; a += x.tx; b += y.tx; ae += x.exec; be += y.exec; }
        return { a, b, ae, be,
          note: T(`第一位买家：v2 ${n(first[0].exec)} vs v3 ${n(first[1].exec)} 执行 Gas。v3 去掉了 holders 数组（名单改由 PassBought 事件提供），并把 sold 和 price 打包进同一个插槽，所以 sold 的写入永远是“非零 → 非零”。`, `First buyer: v2 ${n(first[0].exec)} vs v3 ${n(first[1].exec)} execution gas. v3 drops the holders array (the list now comes from PassBought events) and packs sold with price in one slot, so writing sold is always non-zero → non-zero.`),
          tex: String.raw`\begin{gathered}\text{v2: } 3 \times 20{,}000 \ \ \to\ \ \text{v3: } 20{,}000 + 2{,}900 \\ \text{${T("（第一位买家的存储写入）", "(storage writes, first buyer)")}}\end{gathered}` };
      },
    },
  };

  let key = "claims";
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("Gas 分析器：两个版本，同一台 EVM", "Gas profiler: two versions, one EVM")}</div>
    <div class="demo-row">${seg("go-k", Object.entries(SC).map(([k, s]) => [k, T(s.zh, s.en)]), key)}</div>
    <div class="go-param"></div>
    <div class="cmp">
      <div class="cmp-cell"><h5>${T("原始写法", "Baseline")} · <code class="go-an"></code></h5><pre class="code"><code class="go-ac"></code></pre><div class="go-as"></div></div>
      <div class="cmp-cell hl"><h5>${T("优化写法", "Optimized")} · <code class="go-bn"></code></h5><pre class="code"><code class="go-bc"></code></pre><div class="go-bs"></div></div>
    </div>
    <div class="go-ratio"></div>
    <div class="go-tex"></div>
    <div class="demo-block go-note"></div>
    <div class="go-chart"></div>
    <p class="demo-meta">${T("两边都是 solc 0.8.37 编译出的真实字节码，在课程的 EVM 里执行；“交易 Gas”包含 21,000 基础费和 calldata。", "Both sides are real solc 0.8.37 bytecode executed in the course EVM; “tx gas” includes the 21,000 base cost and calldata.")}</p>
    <p class="demo-tip">${T("看什么：优化只作用于“执行 Gas”那一块；每笔交易固定的 21,000 不会变。所以同一个改动，执行 Gas 可能便宜 4 到 27 倍，整笔交易却只便宜 1.5 到 3 倍。再看“unchecked 循环计数器”：今天它什么也没省。", "What to notice: optimizations only shrink the execution part; the fixed 21,000 per transaction never moves. The same change can make execution 4–27× cheaper yet the whole transaction only 1.5–3× cheaper. And check the unchecked loop counter: today it saves nothing.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  let pv = null;

  function renderParam() {
    const s = SC[key];
    $(".go-param").innerHTML = (s.param ? slider("go-p", s.param[1], s.param[2], s.param[3], s.param[4], s.param[5]) : "")
      + (s.heavy ? `<div class="demo-btns"><button type="button" class="demo-btn on" data-go="1">${T("运行", "Run")}</button></div>` : "");
    pv = s.param ? s.param[5] : null;
    if (s.param) bindSliders(root, { "go-p": (v) => v }, (v) => { pv = v["go-p"]; if (!s.heavy) draw(); });
    const btn = root.querySelector("[data-go]"); if (btn) btn.addEventListener("click", draw);
  }
  function draw() {
    const s = SC[key], r = s.run(pv);
    $(".go-an").textContent = s.a[0]; $(".go-bn").textContent = s.b[0];
    $(".go-ac").innerHTML = esc(s.a[1]); $(".go-bc").innerHTML = esc(s.b[1]);
    const cell = (tx, ex) => stats([[T("执行 Gas", "execution gas"), n(ex)], [T("交易 Gas", "tx gas"), n(tx)]]);
    $(".go-as").innerHTML = cell(r.a, r.ae); $(".go-bs").innerHTML = cell(r.b, r.be);
    const re = r.be ? r.ae / r.be : 1, rt = r.b ? r.a / r.b : 1;
    $(".go-ratio").innerHTML = stats([[T("执行 Gas 倍数", "execution gas ratio"), `${re.toFixed(2)}×`, re > 1.05 ? "pos" : ""], [T("整笔交易倍数", "whole-tx ratio"), `${rt.toFixed(2)}×`, rt > 1.05 ? "pos" : ""], [T("省下的交易 Gas", "tx gas saved"), n(r.a - r.b), "acc"]]);
    $(".go-tex").innerHTML = mathLine(r.tex);
    $(".go-note").innerHTML = r.note;
    $(".go-chart").innerHTML = r.chart || "";
  }
  renderParam();
  if (!SC[key].heavy) draw(); else { pv = 16; root.querySelector("#go-p").value = 16; const o = root.querySelector("#go-p-v"); if (o) o.textContent = "16"; draw(); }
  onSeg(root, "go-k", (v) => { key = v; renderParam(); draw(); });
}
