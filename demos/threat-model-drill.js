// threat-model-drill — incident-response drill (simulated, no network). Three Harbor scenarios; each step offers three
// moves; wrong moves cost time and the step repeats. Loss depends on the time until containment:
//   bridge: USDC pulled from the launch pool by dumping min(10^8, 1,000,000 + 250,000·T) unbacked HBR (_defi.cpGetAmountOut)
//   queued upgrade: the shop float (50,000 USDC) is lost only if the call is not cancelled within 48 h
//   front end: an assumed 20 signers an hour × $250 exposure = $5,000 per hour until the page is replaced
import * as D from "./_defi.js";
import { seg, onSeg, stats, mathLine, logLine, esc, fmt } from "./_viz.js";

const o = (zh, en, hours, good, whyZh, whyEn, contain = false) => ({ zh, en, hours, good, whyZh, whyEn, contain });
const SCEN = {
  bridge: {
    name: ["跨链桥：总量不变式被打破", "Bridge: supply invariant broken"],
    alert: ["03:12 UTC · 总量监控：Solana 总量 + 在途 = 6,250,000 HBR，而 Base 锁仓合约里只有 6,000,000，多出 250,000。Solana 上的 mint 刚铸出了 HBR，Base 上却没有对应的锁定。", "03:12 UTC · supply monitor: Solana supply + in flight = 6,250,000 HBR, but the Base lockbox holds only 6,000,000: 250,000 too many. The Solana mint just created HBR with no matching lock on Base."],
    loss: (h) => D.cpGetAmountOut(Math.min(1e8, 1_000_000 + 250_000 * h), 5_000_000, 100_000),
    tex: String.raw`\text{minted}(T) = \min\big(10^{8},\ 1{,}000{,}000 + 250{,}000\,T\big)`,
    steps: [
      { t: ["第 1 步 · 第一个动作", "Step 1 · first move"], opts: [
        o("用暂停守护者（只能暂停）立刻暂停两侧的跨链桥适配器", "Pause the bridge adapter on both sides now with the pause-only guardian", 0.25, true, "先止血。暂停只挡住新的铸造、动不了资金，所以用它既便宜又安全。", "Contain first. The pause stops new mints and cannot move funds, so using it is cheap and safe.", true),
        o("先叫醒验证者运营方，确认告警是真的再动手", "Wake the verifier operators and confirm the alert before touching anything", 2, false, "每过一小时，限速桶就补回 250,000 HBR。误报的代价是跨链桥停一小时；真警报的代价是资金池。", "Every hour the rate limit refills by 250,000 HBR. A false alarm costs a paused bridge for an hour; a real one costs the pool."),
        o("先在社交媒体上发警告", "Post a warning on social media first", 0.5, false, "沟通很重要，但它挡不住铸造。先止血，再说话。", "Communication matters, but it doesn't stop minting. Contain, then talk."),
      ] },
      { t: ["第 2 步 · 告诉大家", "Step 2 · tell people"], opts: [
        o("发布事实：哪座桥暂停了、涉及哪个代币、持有人不该做什么；通知把 HBR 列为抵押品的借贷市场；提醒提防假客服", "Publish facts: what is paused, which token, what holders should not do; warn lending markets that list HBR; warn about fake support accounts", 0.5, true, "事实加上具体行动，别给谣言和“找回资金”骗局留空子。", "Facts plus concrete actions leave no gap for rumors and fake recovery scams."),
        o("调查结束前一言不发", "Stay silent until the investigation is complete", 0, false, "沉默会被谣言和假冒的“找回资金”服务填满，市场还在给一个出了问题的资产定价。", "Silence fills with rumors and fake recovery services, and markets keep pricing a broken asset."),
        o("在查明原因前公开指责消息层", "Blame the messaging layer publicly before you know the cause", 0.25, false, "你还不知道是配置、代码还是基础设施出的问题。先查清楚。", "You don't yet know whether it was configuration, code or infrastructure. Find out first."),
      ] },
      { t: ["第 3 步 · 找原因", "Step 3 · find the cause"], opts: [
        o("保全日志，查出是哪些验证者签了伪造消息，拉上消息层的安全团队；不经时间锁不改任何链上东西", "Preserve logs, find which verifiers signed the forged message, bring in the messaging layer's security team; change nothing on-chain without the timelock", 4, true, "证据和流程在先。验证者配置就是安全性，改它要走 DAO 时间锁。", "Evidence and process first. The verifier setting is the security, and changing it goes through the DAO timelock."),
        o("今晚就重新部署一个打过补丁的适配器，好让跨链桥恢复", "Redeploy a patched adapter tonight to get the bridge back", 1, false, "压力下未经测试的修复，正是 Nomad 那次升级让每条消息都“有效”的方式。", "An untested fix under pressure is how Nomad's upgrade made every message valid."),
        o("从金库里销毁 HBR，让总数重新对上", "Burn HBR from the treasury so the total matches again", 0.5, false, "这会掩盖证据、惩罚 DAO；无背书的 HBR 在 Solana 上和资金池里，不在金库。", "That hides the evidence and punishes the DAO; the unbacked HBR is on Solana and in the pool, not in the treasury."),
      ] },
      { t: ["第 4 步 · 恢复", "Step 4 · recover"], opts: [
        o("DAO 提案：回购并销毁无背书的 HBR（或补偿资金池），修复经时间锁上线后再开桥，一周内公开复盘", "DAO proposal: buy back and burn the unbacked HBR (or compensate the pool), reopen with the fix through the timelock, publish a post-mortem within a week", 48, true, "恢复背书、公开原因、按正常流程重开——这样玩家才会再信任这座桥。", "Restore the backing, publish the cause, reopen through the normal process: that is how players trust the bridge again."),
        o("价格一回升就重开", "Reopen as soon as the price recovers", 1, false, "价格不是根本原因。", "The price is not the root cause."),
        o("悄悄吞下损失，翻篇", "Absorb the loss quietly and move on", 0, false, "资金池归玩家的 DAO 所有；他们有权决定，也有权知道事实。", "The players' DAO owns the pool; they decide, and they deserve the facts."),
      ] },
    ],
  },
  upgrade: {
    name: ["时间锁里排着一次陌生的升级", "An unknown upgrade in the queue"],
    alert: ["10:40 UTC · 时间锁监控：商店的 48 小时时间锁里出现 CallScheduled：upgradeToAndCall(0x9e3f…，一个陌生的实现合约)，由 4 号签名人的密钥提出。48 小时后可执行。", "10:40 UTC · timelock monitor: CallScheduled on the shop's 48 h timelock: upgradeToAndCall(0x9e3f…, an unknown implementation), proposed with signer #4's key. Executable in 48 hours."],
    loss: (h) => (h >= 48 ? 50_000 : 0),
    tex: String.raw`\text{loss}(T) = \begin{cases} 0 & T < 48\,\text{h} \\ \$50{,}000 & T \ge 48\,\text{h} \end{cases}`,
    steps: [
      { t: ["第 1 步 · 第一个动作", "Step 1 · first move"], opts: [
        o("用守护者取消这次排队调用，把 4 号签名人的密钥标记为已泄露", "Cancel the queued call with the guardian and treat signer #4's key as compromised", 0.5, true, "先取消。如果那是一次正当升级，取消后还能重新排队；反过来就没有后悔药。", "Cancel first. An honest upgrade can be queued again; a malicious one cannot be undone.", true),
        o("在团队聊天里问 4 号签名人这是不是正常的", "Ask signer #4 in the team chat whether it's legitimate", 4, false, "如果密钥被盗，聊天账号可能也被控制了；Drift 的攻击者在贡献者的对话里潜伏了好几个月。", "If the key is compromised, the chat may be too; Drift's attackers spent months inside contributors' conversations."),
        o("先不管：48 小时足够了", "Leave it for now: 48 hours is plenty", 24, false, "时间窗是用来行动的，不是用来等的；周末和时区会把它吃掉。", "The window is for acting, not waiting; weekends and time zones eat it."),
      ] },
      { t: ["第 2 步 · 划定范围", "Step 2 · scope it"], opts: [
        o("把 4 号签名人移出（其余 4 人仍能凑够 3 票），检查每个签名人的设备和 Safe 界面构建有没有被篡改", "Rotate signer #4 out (the other four still reach 3 votes), check every signer's device and the Safe interface build for tampering", 6, true, "假设一处被攻破也可能波及别处：设备和界面都要查，这正是 Bybit 的教训。", "Assume one breach may reach further: check devices and the interface — Bybit's lesson."),
        o("只让 4 号签名人改个密码", "Just have signer #4 reset a password", 0.5, false, "如果被攻破的是设备或签名界面，改密码什么也改变不了。", "If the device or the signing interface is compromised, a new password changes nothing."),
        o("把门槛降到 2-of-5，好让修复更快", "Lower the threshold to 2-of-5 so fixes move faster", 0.5, false, "这等于把攻击者下一次要做的功减半。", "That halves the attacker's work for the next attempt."),
      ] },
      { t: ["第 3 步 · 告诉大家", "Step 3 · tell people"], opts: [
        o("告诉玩家：有人排入了一次恶意升级，已被取消，商店安全，无需操作；公布相关交易哈希", "Tell players: a malicious upgrade was queued and canceled, the shop is safe, no action needed; publish the transaction hashes", 0.5, true, "可验证的事实：任何人都能在区块浏览器上核对取消记录。", "Verifiable facts: anyone can check the cancellation on an explorer."),
        o("既然没丢钱，就什么都不说", "Say nothing, since no money was lost", 0, false, "排队记录是公开的，总会有人看到；不解释会被当成隐瞒。", "The queue is public and someone will notice; silence reads as a cover-up."),
        o("让玩家把所有 HBR 转到新地址", "Tell players to move all their HBR to new addresses", 0.5, false, "没有必要，还会给钓鱼者送上现成的剧本。", "Unnecessary, and a ready-made script for phishers."),
      ] },
      { t: ["第 4 步 · 改进", "Step 4 · improve"], opts: [
        o("写复盘；要求每个签名人在设备上核对哈希；保留“每次排队通知全部五人”的告警——这次正是它起了作用", "Write the post-mortem; require on-device hash checks for every signer; keep alerting all five signers on every queued call — it is what worked", 2, true, "加强起作用的环节，补上失效的环节。", "Strengthen the layer that worked and fix the one that failed."),
        o("去掉时间锁，好让以后修复更快", "Remove the timelock so future fixes are faster", 0.5, false, "时间锁正是这次救了商店的东西。", "The timelock is what saved the shop this time."),
        o("复盘只在内部传阅", "Keep the post-mortem internal", 0.5, false, "公开复盘是 Harbor 给玩家的信任证明，也帮别的团队躲开同一个坑。", "A public post-mortem is how Harbor earns trust, and it helps other teams avoid the same trap."),
      ] },
    ],
  },
  front: {
    name: ["网站弹出可疑的 Permit", "The site shows a strange Permit"],
    alert: ["14:05 UTC · 三名玩家报告：商店让他们签一个给陌生地址的“无限额”USDC Permit。", "14:05 UTC · three players report that the shop asked them to sign an “unlimited” USDC Permit to an unknown spender."],
    loss: (h) => 5_000 * h,
    tex: String.raw`\text{loss}(T) \approx 20\,\tfrac{\text{signers}}{\text{h}} \times \$250 \times T = \$5{,}000 \times T`,
    steps: [
      { t: ["第 1 步 · 第一个动作", "Step 1 · first move"], opts: [
        o("立刻把域名指回最后一个签名过的 IPFS 版本（或让商店下线）", "Point the domain back to the last signed IPFS release now (or take the shop offline)", 0.5, true, "用已知良好的版本止血，调查放在之后。", "Contain with the known-good release; investigate afterwards.", true),
        o("先读代码差异，弄清改了什么", "Read the code diff first to find out what changed", 3, false, "页面每多挂一小时，就有更多玩家签名。", "Every hour the page stays up, more players sign."),
        o("回复“我们在调查”，网站照常运行", "Reply “we're looking into it” and keep the site up", 1, false, "承认问题却不止血，损失照样在涨。", "Acknowledging without containing lets the loss keep growing."),
      ] },
      { t: ["第 2 步 · 告诉大家", "Step 2 · tell people"], opts: [
        o("准确说明是哪个签名提示有问题、怎样检查并撤销授权，并强调 Harbor 员工绝不会私信你", "Say exactly which prompt was malicious, how to check and revoke approvals, and that Harbor staff never send direct messages", 0.5, true, "具体的撤销步骤能止住已签授权造成的损失；“不会私信”能挡住随之而来的假客服。", "Concrete revoke steps stop losses from approvals already signed; \"we never DM\" blocks the fake support that follows."),
        o("告诉玩家一切正常", "Tell players everything is fine", 0, false, "已经签了恶意 Permit 的玩家，会在不知情中被掏空。", "Players who already signed the malicious Permit will be drained without knowing."),
        o("让受影响的玩家把助记词发给客服，以便“保护”钱包", "Ask affected players to send their seed phrase to support to “secure” their wallets", 0.5, false, "绝对不行。这正是马洛里的假客服会说的话。", "Never. That is exactly what Mallory's fake support accounts ask for."),
      ] },
      { t: ["第 3 步 · 找原因", "Step 3 · find the cause"], opts: [
        o("拿实际下发的代码包和签名构建的哈希比对，查出是哪个账户或依赖改了它，轮换凭据，锁定依赖", "Compare the served bundle with the signed build hash, find which account or dependency changed it, rotate credentials, pin dependencies", 4, true, "哈希比对能立刻告诉你“被改的是什么”，这正是哈希那一课的用处。", "The hash comparison tells you at once what was changed — the hashes lesson at work."),
        o("怪到钱包厂商头上", "Blame the wallet provider", 0.5, false, "提示是 Harbor 的网站发出的，钱包只是照实显示。", "The prompt came from Harbor's site; the wallet displayed what it was given."),
        o("换一家托管商，然后翻篇", "Switch hosting providers and move on", 2, false, "不找到入口，换哪家都会再被进来一次。", "Without finding the way in, any host can be entered again."),
      ] },
      { t: ["第 4 步 · 恢复", "Step 4 · recover"], opts: [
        o("公开复盘；由 DAO 决定是否补偿受影响的玩家；加上“下发代码哈希”监控", "Publish the post-mortem; let the DAO decide on compensation for affected players; add served-bundle hash monitoring", 24, true, "透明、由玩家决定、再补上缺的那道监控。", "Transparency, a decision by the players, and the missing monitor added."),
        o("悄悄补偿几个大户，别声张", "Quietly compensate a few large holders", 1, false, "选择性补偿会毁掉信任，其余受害者也得不到提醒。", "Selective compensation destroys trust, and other victims are never warned."),
        o("既然网站已恢复，就不必复盘", "Skip the post-mortem now that the site is back", 0, false, "不复盘，同一个入口下个月还在。", "Without a post-mortem, the same way in is still open next month."),
      ] },
    ],
  },
};

export default function mount(root, lang) {
  const en = lang === "en";
  const T = (zh, e) => (en ? e : zh);
  const P = (pair) => (en ? pair[1] : pair[0]);
  let sid = "bridge", st;
  root.innerHTML = `<div class="demo">
    <div class="demo-head">${T("应急演练（模拟，无网络）", "Incident-response drill (simulated, no network)")}</div>
    <div class="demo-row"><span class="demo-label">${T("场景", "Scenario")}</span>
      ${seg("tmd-s", Object.entries(SCEN).map(([k, s]) => [k, P(s.name)]), sid)}</div>
    <div class="demo-warn tmd-alert"></div>
    <div class="tmd-math"></div>
    <div class="demo-label tmd-step"></div>
    <div class="demo-btns tmd-opts"></div>
    <div class="tmd-stats"></div>
    <div class="demo-log tmd-log"></div>
    <div class="demo-btns"><button type="button" class="demo-btn tmd-reset">${T("重新开始", "Restart")}</button></div>
    <p class="demo-tip">${T("看什么：只有第一步决定损失有多大——止血之前每一小时都在花钱；后面几步决定玩家还信不信你。错误的选项会耗掉时间，然后让你重选。", "What to notice: only the first move decides how big the loss gets — every hour before containment costs money; the later steps decide whether players still trust you. A wrong move costs time and then lets you choose again.")}</p>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const log = $(".tmd-log");
  const reset = () => { st = { step: 0, hours: 0, contained: null, firstTry: 0, tried: false, done: false }; log.innerHTML = ""; draw(); };
  const hrs = (h) => (h < 1 ? `${Math.round(h * 60)} ${T("分钟", "min")}` : `${fmt(h, 3)} ${T("小时", "h")}`);
  const draw = () => {
    const s = SCEN[sid];
    $(".tmd-alert").textContent = P(s.alert);
    $(".tmd-math").innerHTML = mathLine(s.tex);
    const lossT = st.contained != null ? st.contained : st.done ? Math.max(st.hours, 24) : st.hours;
    const loss = s.loss(lossT);
    $(".tmd-stats").innerHTML = stats([
      [T("已过时间", "Time elapsed"), hrs(st.hours)],
      [T("止血用时", "Time to contain"), st.contained != null ? hrs(st.contained) : T("尚未止血", "not yet"), st.contained != null ? "pos" : "neg"],
      [T("损失（至今/最终）", "Loss (so far / final)"), "$" + fmt(loss, 4), loss > 0 ? "neg" : "pos"],
      [T("一次选对的步骤", "Steps right first time"), `${st.firstTry} / ${s.steps.length}`, "acc"],
    ]);
    if (st.done) {
      $(".tmd-step").textContent = T("演练结束。", "Drill complete.");
      $(".tmd-opts").innerHTML = "";
      return;
    }
    const step = s.steps[st.step];
    $(".tmd-step").textContent = P(step.t);
    $(".tmd-opts").innerHTML = step.opts.map((x, i) => `<button type="button" class="demo-btn tmd-o" data-i="${i}">${esc(en ? x.en : x.zh)}</button>`).join("");
  };
  $(".tmd-opts").addEventListener("click", (e) => {
    const b = e.target.closest(".tmd-o"); if (!b || st.done) return;
    const s = SCEN[sid], step = s.steps[st.step], x = step.opts[+b.dataset.i];
    st.hours += x.hours;
    if (x.good) {
      if (!st.tried) st.firstTry++;
      if (x.contain && st.contained == null) st.contained = st.hours;
      logLine(log, `✓ ${esc(P(step.t))} · ${esc(en ? x.whyEn : x.whyZh)}`, "ok");
      st.step++; st.tried = false;
      if (st.step >= s.steps.length) {
        st.done = true;
        const lossT = st.contained != null ? st.contained : 24;
        logLine(log, T(`结束：${hrs(st.hours)} 后恢复；止血用时 ${st.contained != null ? hrs(st.contained) : "—"}；损失约 $${fmt(s.loss(lossT), 4)}。`, `Done: recovered after ${hrs(st.hours)}; contained after ${st.contained != null ? hrs(st.contained) : "—"}; loss about $${fmt(s.loss(lossT), 4)}.`), "warn");
      }
    } else {
      st.tried = true;
      logLine(log, `✗ ${T("耗时", "cost")} ${hrs(x.hours)} · ${esc(en ? x.whyEn : x.whyZh)}`, "bad");
    }
    draw();
  });
  $(".tmd-reset").addEventListener("click", reset);
  onSeg(root, "tmd-s", (v) => { sid = v; reset(); });
  reset();
}
