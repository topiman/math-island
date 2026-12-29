{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], app = $('#app');
const GN = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

// 英语在 english.js 里，这里只把要用的东西交给它（用到时才取，所以可以写在最前面）
const acts = {}, ENG = EnglishGame({ $, $$, acts, get me() { return me; }, set me(p) { me = p; }, get db() { return db; }, get screen() { return screen; }, get talk() { return talkId; }, get vox() { return VX; }, player: () => player, fetchClip: id => fetchClip(id), voxId: t => voxId(t), clips: t => clips(t), clipsE: t => clipsE(t), today, island: id => island(id), show: (...a) => show(...a), later: (...a) => later(...a), hush: () => hush(), hand: (...a) => hand(...a), confetti: () => confetti(), touch: p => touch(p), kid: p => kid(p), lab: (...a) => lab(...a), purse: p => purse(p), sfx: { ok: () => sfx.ok(), no: () => sfx.no(), win: () => sfx.win(), pop: () => sfx.pop(), tap: () => sfx.tap() } });

/* ---------- 存档：本机保存；登录 Claude 时再同步到账号 ---------- */
const QUEST = '每日寻宝'; // 每日闯关的名字，要改就改这里
const OLD = false; // 改成 true，小岛、勇者塔、90 秒挑战赛、双人拔河的入口就回来
// 宝箱的 iPad 加时，按当天一次答对的比例分档：[比例, 分钟]，要改标准就改这里
const TIERS = [[0, 10], [.7, 15], [.9, 20]];
const MAKEUP = false; // 补做以前的寻宝给不给 iPad 加时；改成 true 就给
const GOAL = 20 * 60, CAP = GOAL + 120; // 每天寻宝大约 20 分钟（秒）；超过 CAP 就提前开宝箱
// 每 CYCLE 个寻宝日学一个新单元：前面几天学和练，最后一天单元挑战；觉得快了就改成 5 或 7
const CYCLE = 3, PASS = .7; // 单元挑战一次答对的比例到 PASS 就升级
const KEY = 'math-island-1';
const fresh = (id, name, g, av) => ({ id, name, g, av, t: 0, earn: 0, own: [], st: {}, sk: {}, race: {}, day: {}, hist: {}, dp: {}, tw: {}, tr: {}, gh: {}, mn: {}, bc: 0, wrong: [], days: {} });
let db = { ps: { p1: fresh('p1', '小一', 1, 0), p2: fresh('p2', '小四', 4, 1) }, mute: false };
const good = p => p && typeof p.id === 'string' && p.g >= 1 && p.g <= 6;
function merge(a, b) { // 两份存档合并：进度取多的，名字年级取新的
  a ||= fresh(b.id, '', 1, 0);
  const n = b.t > a.t ? b : a, o = n === a ? b : a, r = { ...o, ...n };
  r.earn = Math.max(a.earn || 0, b.earn || 0); r.own = [...new Set([...(a.own || []), ...(b.own || [])])].sort((x, y) => x - y);
  for (const k of ['st', 'race', 'days', 'hist', 'dp', 'tw', 'tr', 'mn']) { r[k] = { ...o[k] }; for (const i in n[k]) r[k][i] = Math.max(r[k][i] || 0, n[k][i]); }
  for (const q of [a, b]) if (q.day?.d) r.hist[q.day.d] = Math.max(r.hist[q.day.d] || 0, +q.day.s || 0); // 旧存档只记了最近一天
  r.dq = { ...o.dq }; for (const i in n.dq) if (!r.dq[i] || n.dq[i].f >= r.dq[i].f) r.dq[i] = n.dq[i];
  r.bc = Math.max(a.bc || 0, b.bc || 0); r.gh = { ...a.gh }; for (const i in b.gh) if (!r.gh[i] || b.gh[i].s > r.gh[i].s) r.gh[i] = b.gh[i];
  r.sk = { ...o.sk }; for (const i in n.sk) if (!r.sk[i] || n.sk[i][1] >= r.sk[i][1]) r.sk[i] = n.sk[i].map(Number);
  if (a.eg || b.eg) r.eg = ENG.merge(n.eg, o.eg); // 英语的进度
  return r;
}
const canon = x => Array.isArray(x) ? '[' + x.map(canon) + ']' : x && typeof x === 'object' ? '{' + Object.keys(x).sort().map(k => k + ':' + canon(x[k])) + '}' : JSON.stringify(x);
const load = o => { for (const p of Object.values(o?.ps || {})) if (good(p)) db.ps[p.id] = merge(db.ps[p.id], p); if (o && 'mute' in o) db.mute = !!o.mute; tidy(); };
// 有没有玩过：做过题、开过宝箱、学过课都算
const full = o => o && typeof o === 'object' ? Object.values(o).some(full) : !!o;
const played = p => ['earn', 'own', 'st', 'sk', 'race', 'day', 'hist', 'dp', 'tw', 'tr', 'gh', 'mn', 'wrong', 'days', 'dq', 'wk', 'cy', 'pr', 'lx', 'eg'].some(k => k === 'cy' ? p.cy?.s || p.cy?.t?.length : full(p[k])) || !!(p.dl && (p.dl.a || p.dl.i));
// 以前点一下“加一位选手”就会多出一个“新选手”，孩子容易误点。从来没玩过的收起来，玩过的一个都不动
function tidy() { for (const p of Object.values(db.ps)) if (!p.del && !p.mk && p.name === '新选手' && !/^p[12]$/.test(p.id) && !played(p)) { p.del = true; p.t = Date.now(); } }
try { load(JSON.parse(localStorage.getItem(KEY))); } catch { }
try { load(window.claude?.hot?.data); window.claude?.hot?.snapshot(() => db); } catch { }
// sync：wait 正在连接，on 已存到账号，off 没登录（只在本机），err 存账号失败
let cloud = null, remote = {}, busy = false, flushT, sync = 'wait';
const setSync = v => { if (sync !== v) { sync = v; redraw?.(); } };
function store() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { } clearTimeout(flushT); flushT = setTimeout(flush, 300); }
const touch = p => { p.t = Date.now(); store(); };
const unsaved = () => Object.values(db.ps).filter(p => p.t && remote[p.id] !== canon(p));
async function flush() {
  if (!cloud || busy) return; busy = true; let bad = false;
  try { for (const p of unsaved()) { const c = canon(p); await cloud.doc(p.id).set(JSON.parse(JSON.stringify(p))); remote[p.id] = c; } } catch { bad = true; }
  busy = false; setSync(bad ? 'err' : 'on');
  if (bad || unsaved().length) { clearTimeout(flushT); flushT = setTimeout(flush, bad ? 8000 : 300); } // 没存上就过一会儿再试
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
(async () => {
  const slow = setTimeout(() => sync === 'wait' && setSync('off'), 12000);
  try {
    const user = await window.claude?.use('user'), base = await window.claude?.use('db'), id = user && await user.id();
    if (!base || !id) { clearTimeout(slow); return setSync('off'); }
    const col = base.collection('data/users/' + id);
    col.onSnapshot(s => {
      s.docs.forEach(d => { const p = d.data(); if (good(p)) { remote[p.id] = canon(p); db.ps[p.id] = merge(db.ps[p.id], p); } });
      tidy();
      if (me) me = db.ps[me.id]; // 合并后换成新的一份，后面的得分才记得进去
      if (!s.metadata?.fromCache) { cloud = col; clearTimeout(slow); }
      store(); if (redraw) redraw();
    }, () => { clearTimeout(slow); setSync(cloud ? 'err' : 'off'); });
  } catch { clearTimeout(slow); setSync('off'); }
})();
const unit = p => p.g === 6 ? 9 : p.u || DEFU[p.g], unitTxt = p => p.g === 6 ? '' : `已学完第 ${unit(p)} 单元`;
// 正在学的新单元：u 单元，s 已经完成几天，t 学过的课。只有做完当天的寻宝才往前走；家长改了单元就重新开始
const cyc = p => { const u = unit(p) + 1; return !(LESSONS[p.g] || []).some(L => L[0] === u) ? null : p.cy?.g === p.g && p.cy.u === u ? p.cy : { g: p.g, u, s: 0, t: [] }; };
// 今天怎么安排：P 是五关里哪几关先上新课，ch 是单元挑战
function dayPlan(p) {
  const c = cyc(p); if (!c) return null;
  const left = LESSONS[p.g].filter(L => L[0] === c.u && !c.t.includes(L[1])).map(L => L[1]), [a, b, d] = left.slice(0, Math.min(3, Math.max(1, Math.floor(left.length / Math.max(1, CYCLE - 1 - c.s))))), N = null;
  return { u: c.u, d: c.s + 1, ch: c.s >= CYCLE - 1 && !left.length ? 1 : 0, t: [...c.t], P: d ? [a, b, N, d, N] : b ? [a, N, b, N, N] : [a || N, N, N, N, N] };
}
// 首页卡片：正在学第几单元、第几次。做完了就说下次做什么
function nowOn(p) {
  const m = dayPlan(p); if (!m) return { t: '每天混合复习', n: '', bar: '' };
  const rs = roundsOf(p, today()), done = nowKey(p) in p.dp, up = done && p.dq?.[rs[rs.length - 1]]?.m?.up, d = Math.min(m.d, CYCLE), w = m.ch ? '单元挑战' : m.d === 1 && !m.t.length ? '开始学' : m.P.some(Boolean) ? '接着学' : '多练一练';
  // 刚换新单元时写清楚上一单元是哪天学会的，免得以为进度自己变了
  const at = !done && m.d === 1 && !m.t.length && Object.keys(p.dq || {}).filter(k => p.dq[k].m?.up && p.dq[k].m.u === m.u - 1).sort((a, b) => dayN(b) - dayN(a))[0], [, am, ad] = at ? dayOf(at).split('-') : [];
  return { t: `正在学第 ${m.u} 单元`, n: at ? `第 ${m.u - 1} 单元 ${am}月${ad}日学会了，${w}` : up ? `第 ${m.u - 1} 单元学会了！下次${w}` : done ? `今天做了 ${rs.length} 次，下次${w}` : `第 ${d} 次，${w}`,
    bar: `<span class="steps" aria-hidden="true">${range(1, CYCLE).map(i => `<i class="${i < d ? 'past' : i === d && !done ? 'on' : ''}">${i === CYCLE ? star(1, 20) : i}</i>`).join('')}</span>` };
}
const known = p => L => L[0] <= unit(p) || !!cyc(p)?.t.includes(L[1]); // 已经可以学的课
const wrongOf = p => p.wrong.filter(w => w.g === p.g && w.v === 2 && (w.u || 0) <= unit(p) + (cyc(p)?.t.length ? 1 : 0)); // v2：按 SAS 教材单元出的题
const addWrong = (p, d, k) => { p.wrong = [{ q: d.q, a: d.a, h: d.h, ...(d.sp ? { sp: d.sp } : {}), ...(k ? { tk: k } : {}), g: p.g, u: d.u ?? unit(p), v: 2 }, ...p.wrong.filter(w => w.q !== d.q)].slice(0, 30); };
// 嵌在别的网页里时，Safari 关掉就会清空本机存档；独立网址会存进设备
const framed = (() => { try { return window.top !== window; } catch { return true; } })();
const homeApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (!framed) navigator.storage?.persist?.().catch(() => { });
const saveNote = () => {
  const say = (t, b) => `<p class="note warn"><span>${t}</span><button class="chip" data-a="keep">${b}</button></p>`;
  if (sync === 'on') return '<p class="note ok">成绩已保存</p>';
  if (sync === 'err') return '<p class="note warn"><span>成绩暂时没保存好，会自动再试。</span></p>';
  if (framed) return sync === 'wait' ? '' : say('这个旧链接留不住成绩，请换新网址。', '请大人看');
  return homeApp ? '<p class="note ok">成绩已存在这台设备上</p>' : say('放到主屏幕，成绩留得更久。', '怎么放');
};
const dayN = k => k.split('-').reduce((a, b) => a * 100 + +b, 0);
const recent = p => Object.keys(p.hist).sort((a, b) => dayN(b) - dayN(a)).slice(0, 7).map(k => { const [, m, d] = k.split('-'); return `<span>${+m}月${+d}日　${+p.hist[k]} 分</span>`; }).join('');
const alive = () => Object.values(db.ps).filter(p => !p.del).sort((a, b) => a.id < b.id ? -1 : 1);
const purse = p => (p.earn || 0) - p.own.reduce((s, i) => s + (PETS[i]?.p || 0), 0);

/* ---------- 声音与朗读 ---------- */
let ac;
function tone(fs, d = .12, type = 'triangle') {
  if (db.mute) return;
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * d * .8; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d * 1.6); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d * 1.7); }); } catch { }
}
const sfx = { tap: () => tone([520], .05), ok: () => tone([660, 880, 1180]), no: () => tone([240, 180], .16, 'sine'), win: () => tone([523, 659, 784, 1047, 1319], .16), pop: () => tone([900, 1400], .05) };
const words2 = s => String(s).replace(/(\d+) 千([克米])(?: = |就?是 )(\d+000) \2/g, '$1 千$2里有 $3 个 1 $2').replace(/(^|[^\d.,\/第 ] ?|[^第\/] )2(?= ?[个条颗朵盒份段格位步关天题道节种杯只本盘块])/g, '$1两').replace(/(\d+|\?)\/(\d+|\?)/g, '$2分之$1').replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d+):(\d\d)/g, (_, h, m) => +m ? `${h}点${+m}分` : `${h}点`).replace(/(\d+(?:\.\d+)?)%/g, '百分之$1').replace(/ − /g, '减').replace(/−/g, '负').replace(/\+/g, '加').replace(/×/g, '乘').replace(/÷/g, '除以').replace(/>/g, '大于').replace(/</g, '小于').replace(/= *\?/g, '等于多少').replace(/=/g, '等于').replace(/[?□]/g, '几');
// iPad 的 Safari 要先有一次点击才肯朗读：第一次点屏幕时先放一句没有声音的话，把朗读打开
const QUIET = (() => { const n = 800, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); })(); // 0.1 秒没有声音的录音，用来在第一次点击时打开播放
let talkId = 0, primed = false, owed = null, kept = [];
function prime() { if (primed) return; primed = true; if (VX) { try { player.src = QUIET; player.play().catch(() => { }); } catch { } } try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch { } }
for (const k of ['touchend', 'click']) document.addEventListener(k, prime, true);
document.addEventListener('click', () => { if (owed && owed.id === talkId) sayAll(owed.list, owed.then); }); // 上一句没读出来，借这次点击补读
const hush = () => { talkId++; owed = null; player.pause(); $$('.spk').forEach(e => e.classList.remove('spk')); try { speechSynthesis.cancel(); } catch { } };
// 录好的声音：一句一个文件，文件名是这句话的编号；VOX 是有哪些编号（voice.js，录音时生成）
const voxId = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); };
const cutS = s => words2(s).match(/[^。！？]+[。！？]*/g)?.map(x => x.trim()).filter(x => /[\u4e00-\u9fff\da-z]/i.test(x)) || [];
const VX = typeof VOX === 'undefined' ? null : VOX, SKIP = /^(你拨的是|右边是|左边是|不是|你转的|你涂了|跳得)/; // 只有这些短提示没录到时可以不读，屏幕上有
function clips(t) { // 整段都录过才用录音，不混用两种声音
  if (!VX) return null; const a = cutS(t), b = a.filter(x => VX.has(voxId(x)) || !SKIP.test(x)); return b.length && b.every(x => VX.has(voxId(x))) ? b.map(voxId) : null;
}
const clipsE = t => { if (!VX) return null; const b = cutEn(t).filter(x => VX.has(voxId(x)) || !SKE.test(x)).map(voxId); return b.length && b.every(i => VX.has(i)) ? b : null; };
const SKE = /^(You showed|The right side is|That is too|It is not \S+$|Your angle|You colored)/;
const player = new Audio(), blobs = new Map(); player.preload = 'auto';
const fetchClip = id => { if (!blobs.has(id)) { blobs.set(id, fetch(`v/${id}.m4a`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)).catch(e => { blobs.delete(id); throw e; })); if (blobs.size > 150) { const [k, v] = blobs.entries().next().value; blobs.delete(k); v.then(u => URL.revokeObjectURL(u), () => { }); } } return blobs.get(id); };
// 依次读几句；el 是正在读的选项，读到时会亮起来。有录音就放录音，没有就用 iPad 自带的声音
function sayAll(list, then, again) {
  if (db.mute) return; list = list.filter(x => x && x.t); if (!list.length) return;
  if (isEn()) list = list.map(x => { if (x.en) return x; const t = toEn(x.t); return ZH.test(t) ? x : { ...x, t, en: 2 }; });
  const cs = list.map(x => x.en ? clipsE(x.t) : clips(x.t)); if (again !== 'tts' && cs.every(Boolean)) return playAll(list, cs, then);
  const y = window.speechSynthesis; if (!y) return;
  try {
    player.pause(); if (y.speaking || y.pending) y.cancel(); $$('.spk').forEach(e => e.classList.remove('spk'));
    const id = ++talkId, v = y.getVoices().find(v => /^zh[-_]CN/i.test(v.lang)), ES = y.getVoices().filter(v => /^en[-_]US/i.test(v.lang)), ev = ES.find(v => /Samantha|Ava|Allison|Google US/.test(v.name)) || ES[0]; let on = false; owed = null;
    kept = list.map(({ t, el, en }, i) => { // 留着引用，不然 Safari 可能读到一半就停
      const u = new SpeechSynthesisUtterance(en ? enSay(t) : words2(t)); u.lang = en ? 'en-US' : 'zh-CN'; if (en ? ev : v) u.voice = en ? ev : v; u.rate = en === 1 ? .8 : en ? (me && kid(me) ? .85 : .92) : me && kid(me) ? .85 : .95;
      u.onstart = () => { if (id !== talkId) return; on = true; $$('.want').forEach(e => e.classList.remove('want')); el?.classList.add('spk'); };
      u.onend = () => { el?.classList.remove('spk'); if (id === talkId && i === list.length - 1) then?.(); }; return u;
    });
    kept.forEach(u => y.speak(u));
    setTimeout(() => { if (on || id !== talkId) return; if (again !== true) { y.resume(); return sayAll(list, then, again || true); } owe(id, list, then); }, 1500);
  } catch { }
}
const owe = (id, list, then) => { owed = { id, list, then }; $$('[data-a="again"],[data-a="read"]').forEach(e => e.classList.add('want')); };
async function playAll(list, cs, then) {
  try { speechSynthesis.cancel(); } catch { } $$('.spk').forEach(e => e.classList.remove('spk'));
  const id = ++talkId; owed = null; player.pause(); player.playbackRate = 1; const all = cs.flat(); all.slice(0, 6).forEach(c => fetchClip(c).catch(() => { }));
  for (let i = 0; i < list.length; i++) for (const c of cs[i]) {
    let url; try { url = await fetchClip(c); } catch { if (id === talkId) { const rest = list.slice(i); sayAll(rest, then, 'tts'); } return; } // 断网时换自带的声音
    if (id !== talkId) return;
    const n = all.indexOf(c); all.slice(n + 1, n + 4).forEach(c => fetchClip(c).catch(() => { }));
    try { player.src = url; await player.play(); } catch (e) { if (id === talkId && e?.name === 'NotAllowedError') owe(id, list, then); if (e?.name !== 'AbortError' || id !== talkId) return; }
    $$('.want').forEach(e => e.classList.remove('want')); list[i].el?.classList.add('spk');
    await new Promise(r => { player.onended = r; player.onpause = r; player.onerror = r; }); list[i].el?.classList.remove('spk'); if (id !== talkId) return;
  }
  then?.();
}
// 双语：题目和讲解里的数学名词，旁边显示英文，点一下听英文。英文由样式画出来，不进 textContent，朗读和判断答案都不受影响
// 三种语言：zh 中文，bi 中文加英文名词，en 全英文（先做了一年级和四年级）
const langOf = p => { const l = p?.lg || (p?.en === false ? 'zh' : 'bi'); return l === 'en' && !UNIT_EN[p.g] ? 'bi' : l; };
const kids = () => me && !app.querySelector(':scope>.home,:scope>.zho'); // 首页和家长页一直是中文
const isEn = () => !!kids() && langOf(me) === 'en', bil = p => langOf(p) === 'bi';
const LGB = () => `<div class="lg" role="group" aria-label="语言" data-nt>${[['zh', '中'], ['bi', '双语'], ['en', 'EN']].filter(l => l[0] !== 'en' || UNIT_EN[me.g]).map(([k, t]) => `<button data-a="lang:${k}" class="${langOf(me) === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const zhN = new WeakMap(); // 直接写在画面上的字：记住中文原文
const noTr = n => n.parentNode.closest('.x,[data-nt]');
const textIn = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), a = []; if (root.nodeType === 3) return [root]; while (w.nextNode()) a.push(w.currentNode); return a; };
function trIn(root) { // 把这一块画面换成英文
  if (root.nodeType === 1) for (const e of [...(root.matches('.x') ? [root] : []), ...$$('.x', root)]) if (e.dataset.l !== 'en') { e.dataset.l = 'en'; e.innerHTML = fm(toEn(e.dataset.z)); }
  for (const n of textIn(root)) if (hasZh(n.data) && !noTr(n)) { zhN.set(n, n.data); n.data = toEn(n.data); }
}
const sayEn = (w, el) => sayAll([{ t: w, en: 1, el }]);
const BI = '.ask,.tip p,.sum>div,.sumup li,.picks button,.try button,.stage .row button,.bins button,.stop .sth,.qs span';
function bi(root) {
  if (!kids() || !bil(me)) return; const hit = [...(root.matches?.(BI) ? [root] : []), ...$$(BI, root)], up = root.closest?.(BI); if (up && !hit.includes(up)) hit.push(up);
  for (const el of hit) {
    const btn = el.closest('button'), seen = new Set($$('.tm', el).map(e => e.textContent)); if (btn && !TM.has(el.textContent.trim())) continue; // 按钮上只有整个是名词才加
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = []; while (w.nextNode()) if (!w.currentNode.parentNode.closest('.tm,.sr,.tip>button')) ns.push(w.currentNode);
    for (const n of ns) {
      const s = n.data; let at = 0; const out = [];
      for (const m of s.matchAll(TRE)) { const z = m[0], e = enOf(z, me.g); if (!e || seen.has(z) || seen.size >= 3) continue; seen.add(z); const t = document.createElement('span'); t.className = 'tm'; t.dataset.en = e; t.textContent = z; if (!btn) { t.setAttribute('role', 'button'); t.setAttribute('aria-label', `${z}，${e}`); } out.push(s.slice(at, m.index), t); at = m.index + z.length; }
      if (out.length) n.replaceWith(...out, s.slice(at));
    }
  }
}
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.nodeType === 1 && n.isConnected && !n.classList.contains('tm')) isEn() ? trIn(n) : bi(n); else if (n.nodeType === 3 && n.isConnected && !n.parentNode.closest('.tm')) isEn() ? trIn(n) : bi(n.parentNode); } }).observe(app, { childList: true, subtree: true });
document.addEventListener('click', e => { const t = e.target.closest?.('.tm'); if (!t || t.closest('button')) return; e.stopPropagation(); prime(); sayEn(t.dataset.en, t); }, true);
const say = (s, then) => sayAll([{ t: s }], then);
// 每个选手自己的两个开关：kid 是还不认字，看图听声音；nv 是不要自动读
const kid = p => !!p && (p.rd ?? p.g === 1);
const hasZh = s => /[\u4e00-\u9fff]/.test(s);
const auto = (t, els = [], then) => { if (me.nv) return; sayAll([...[].concat(t).map(t => ({ t })), ...(kid(me) ? els.filter(e => hasZh(e.textContent)).map(e => ({ t: e.textContent, el: e })) : [])], then); };
// 不认字时：按钮上只留图标，带字的选项前面加一个小喇叭，点喇叭只听不选
const lab = (t, ic) => kid(me) ? `${icon(ic)}<span class="sr">${t}</span>` : t;
const ears = els => { if (kid(me)) els.forEach(b => hasZh(b.textContent) && !$('.ear', b) && b.insertAdjacentHTML('afterbegin', `<span class="ear">${icon('say')}</span>`)); };
document.addEventListener('click', e => { const x = e.target.closest?.('.ear'); if (!x) return; e.stopPropagation(); e.preventDefault(); prime(); const b = x.closest('button'); say(b.dataset.t || b.textContent); }, true);
// 小手示范：get 给出要点的地方，或者从哪里拖到哪里；孩子一碰屏幕就收起，停一会儿没动又出来
let me = null, screen = 0, redraw = null, keyH = null, tick = null;
let handGet = null, handT;
function hand(get, wait) {
  if (!kid(me)) return; handGet = get; clearTimeout(handT); $('.hand')?.remove(); const s = screen;
  handT = setTimeout(() => {
    if (s !== screen || $('.modal') || $('.draft')) return; const t = get(); if (!t || !t[0]) return;
    const at = e => { if (Array.isArray(e)) return e; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, a = at(t[0]), b = t[1] ? at(t[1]) : null, h = document.createElement('div');
    h.className = 'hand'; h.innerHTML = HAND; h.style.cssText = `left:${a[0] - 16}px;top:${a[1] - 4}px`; document.body.append(h);
    h.animate?.(b ? [{ transform: 'scale(1.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .2 }, { transform: `translate(${b[0] - a[0]}px,${b[1] - a[1]}px)`, opacity: 1, offset: .8 }, { transform: `translate(${b[0] - a[0]}px,${b[1] - a[1]}px) scale(1.2)`, opacity: 0 }] : [{ transform: 'translateY(16px)' }, { transform: 'none', offset: .4 }, { transform: 'scale(.85)', offset: .5 }, { transform: 'translateY(16px)' }], { duration: b ? 1900 : 1100, iterations: 5, easing: 'ease-in-out' }).finished.then(() => h.remove()).catch(() => { });
  }, wait);
}
document.addEventListener('pointerdown', () => { if ($('.hand') || handGet) { $('.hand')?.remove(); if (handGet && me) hand(handGet, 9000); } }, true);
// 换语言：画面不重画，只换文字，已经填的答案、摆好的东西都不动
acts.lang = l => {
  const ks = ['zh', 'bi', 'en'].filter(k => k !== 'en' || UNIT_EN[me.g]); if (l === langOf(me)) l = ks[(ks.indexOf(l) + 1) % ks.length]; // 再点一次就换下一种
  hush(); me.lg = l; touch(me); app.dataset.l = l; $$('.lg button').forEach(b => b.classList.toggle('on', b.dataset.a === 'lang:' + l));
  for (const n of textIn(app)) if (zhN.has(n)) { n.data = zhN.get(n); zhN.delete(n); }
  $$('.tm', app).forEach(t => { if (!t.closest('.x')) { const p = t.parentNode; t.replaceWith(t.textContent); p.normalize(); } });
  $$('.x', app).forEach(e => { delete e.dataset.l; e.innerHTML = fm(e.dataset.z); });
  if (l === 'en') trIn(app); if (l === 'bi') bi(app);
  if (me.nv) return; if ($('.wcs')) acts.words(); else if ($('.teach')) acts.read(); else if ($('.play') && S?.say) acts.again();
};
function show(html, again) { screen++; handGet = null; $('.hand')?.remove(); app.classList.toggle('kidui', !!me && kid(me)); app.dataset.l = me ? langOf(me) : 'zh'; keyH = null; clearInterval(tick); redraw = again || null; app.innerHTML = html; app.scrollTop = 0; }
const later = (f, ms) => { const s = screen; setTimeout(() => s === screen && f(), ms); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [f, ...a] = b.dataset.a.split(':'); sfx.tap(); acts[f]?.(...a, b); });
document.addEventListener('keydown', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) keyH?.(e); });
document.addEventListener('gesturestart', e => e.preventDefault());
function modal(html) { $('.modal')?.remove(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; m.addEventListener('click', e => e.target === m && m.remove()); app.append(m); redraw = null; }
function confetti() { for (let i = 0; i < 36; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${R(0, 98)}%;background:${pick(['#ff5a3c', '#ffc61a', '#fff', '#8b5cf6', '#57c43f'])};animation-delay:${R(0, 700)}ms`; document.body.append(c); setTimeout(() => c.remove(), 2700); } }

acts.home = () => {
  hush();
  const ps = alive();
  show(`<div class="home"><div class="sky"><header><h1>数学岛挑战赛</h1><p>今天谁来闯关？</p></header><div class="crew">${[5, 0, 4, 2].map(i => critter(i)).join('')}</div></div>
  <div class="who">${ps.map(p => { const w = nowOn(p); return `<div class="card">${critter(p.av)}<div><b>${esc(p.name)}</b>${GN[p.g]}　${coin} ${purse(p)}</div><div class="now"><b>${w.t}</b>${w.bar}<span>${w.n}</span>${unitTxt(p) ? `<small>${unitTxt(p)}</small>` : ''}</div><button class="go" data-a="map:${esc(p.id)}" aria-label="${esc(p.name)}，${w.t}${w.n && '，' + w.n}，开始"></button><button class="edit" data-a="edit:${esc(p.id)}" aria-label="修改名字和年级">${icon('pen')}</button>${ENG.card(p)}</div>`; }).join('')}</div>
  ${saveNote()}<div class="row mid foot">${OLD ? '<button class="big" data-a="duel">双人拔河</button>' : ''}<button class="big wht" data-a="parent">家长看这里</button></div></div>`, acts.home);
};
acts.keep = () => modal(framed
  ? `<h2>换到新网址</h2><p style="text-align:left">请在 Safari 打开这个网址，成绩会存在 iPad 里，不用登录：</p><p><b>topiman.github.io/math-island</b></p><p style="text-align:left">这里已经有成绩的话，先复制存档码，再到新网址的“家长看这里”粘贴。</p><div class="row mid"><button class="big" data-a="parent">去复制</button><button class="big wht" data-a="home">知道了</button></div>`
  : `<h2>放到主屏幕</h2><p style="text-align:left">1. 点 Safari 的分享按钮（方框加向上箭头）。<br>2. 选“添加到主屏幕”。<br>3. 以后都从主屏幕的图标打开。</p><p style="text-align:left">图标里的成绩和 Safari 里的是分开的，所以请先放好再开始玩。已经有成绩的话，用“家长看这里”的存档码搬过去。</p><button class="big" data-a="home">知道了</button>`);
let NEW = null; // 正在加的选手，点了保存才算数
acts.edit = id => {
  const p = db.ps[id] || NEW;
  modal(`<h2>选手资料</h2><input id="pname" maxlength="8" value="${esc(p.name)}" aria-label="名字"><div class="grades">${[1, 2, 3, 4, 5, 6].map(g => `<button class="chip ${g === p.g ? 'on' : ''}" data-a="grade:${g}">${GN[g]}</button>`).join('')}</div><div class="unit"></div><div class="grades two"><button class="chip" data-a="sw:rd">还不认字</button><button class="chip" data-a="sw:rv">自动读题</button></div><p class="swt"></p><div class="row mid"><button class="big" data-a="saveP:${esc(id)}">保存</button>${db.ps[id] && alive().length > 1 ? `<button class="big wht" data-a="delP:${esc(id)}">移除选手</button>` : ''}</div>`);
  ED = { g: p.g, u: unit(p), rd: kid(p), rv: !p.nv }; drawUnit(); drawSw();
};
let ED = null; // 正在编辑的年级和单元
function drawUnit() {
  const U = UNITS[ED.g]; $('.unit').innerHTML = U ? `<button class="rnd" data-a="unit:-1" ${ED.u <= 1 ? 'disabled' : ''} aria-label="上一单元">${icon('minus')}</button><div>学到第 ${ED.u} 单元<b>${U[ED.u - 1]}</b>${UNIT_EN[ED.g] ? `<small class="uen" lang="en">${UNIT_EN[ED.g][ED.u - 1]}</small>` : ''}</div><button class="rnd" data-a="unit:1" ${ED.u >= U.length ? 'disabled' : ''} aria-label="下一单元">${icon('plus')}</button>` : '';
}
acts.unit = k => { ED.u += +k; drawUnit(); };
acts.grade = (g, b) => { $$('.grades .chip', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); ED = { ...ED, g: +g, u: DEFU[g], rd: +g === 1 }; drawUnit(); drawSw(); };
function drawSw() { for (const k of ['rd', 'rv']) { const b = $(`[data-a="sw:${k}"]`); b.classList.toggle('on', ED[k]); b.setAttribute('aria-pressed', ED[k]); } $('.swt').textContent = ED.rd ? '看图、听声音来玩，字很少。' : ED.rv ? '每道题和讲解都会自动读出来。' : '点喇叭才会读。'; }
acts.sw = k => { ED[k] = !ED[k];  if (k === 'rd' && ED.rd) ED.rv = true; drawSw(); };
acts.saveP = id => { const p = db.ps[id] ||= { ...NEW, mk: 1 }; p.name = $('#pname').value.trim() || p.name; p.g = ED.g; p.u = ED.u; p.rd = ED.rd; p.nv = !ED.rv; touch(p); acts.home(); };
acts.delP = (id, b) => { if (b.dataset.sure) { db.ps[id].del = true; touch(db.ps[id]); acts.home(); } else { b.dataset.sure = 1; b.textContent = '再点一次确认移除'; } };
acts.add = () => { if (alive().length >= 4) return; const id = 'p' + Date.now().toString(36); NEW = fresh(id, '新选手', 1, 2); acts.edit(id); };
acts.undel = id => { if (alive().length >= 4) return; db.ps[id].del = false; db.ps[id].mk = 1; touch(db.ps[id]); acts.parent(); };

/* ---------- 地图 ---------- */
const stOf = (id, t) => me.st[`${me.g}-${id}-${t}`] || 0;
const stagesDone = () => STAGES.filter(s => s.id !== 'boss' && stOf(s.id, 1)).length;
acts.map = id => {
  hush(); if (typeof id === 'string') me = db.ps[id]; else me = db.ps[me.id];
  DAY = REDO = null; if (!OLD) return acts.daily();
  const again = () => acts.map(me.id), locked = stagesDone() < 3;
  show(`<div class="map"><div class="bar"><button class="rnd" data-a="home" aria-label="返回">${icon('back')}</button><div class="me">${critter(me.av)}${esc(me.name)}　${GN[me.g]}　${unitTxt(me)}</div><div class="grow"></div><div class="purse">${coin} ${purse(me)}</div></div>
  <div class="isles">${STAGES.map(s => { const lk = s.id === 'boss' && locked, n = [1, 2, 3].reduce((a, t) => a + stOf(s.id, t), 0); return `<button class="isle ${lk ? 'lock' : ''}" data-a="stage:${s.id}">${island(s.id)}<b>${s.name}</b><small>${lk ? `先通过 3 座岛（${stagesDone()}/3）` : skillName(s.id, me.g, unit(me))}</small><span class="stars">${[1, 2, 3].map(t => star(n >= t * 3, 22)).join('')}</span></button>`; }).join('')}</div>
  <div class="modes"><button class="big sun" data-a="daily">${QUEST}${dayDone() ? '　已完成' : ''}</button>${lessons().length ? '<button class="big" data-a="learn">学一学</button>' : ''}<button class="big" data-a="tower">勇者塔</button><button class="big" data-a="race">90 秒挑战赛</button><button class="big" data-a="duel">双人拔河</button><button class="big wht" data-a="pets">我的收藏</button></div></div>`, again);
};
acts.stage = id => {
  const s = STAGES.find(x => x.id === id);
  if (id === 'boss' && stagesDone() < 3) { say('先通过三座岛，再来打怪兽'); modal(`<div style="width:150px;margin:auto">${critter(0, { spec: MONSTERS[me.g - 1], angry: 1 })}</div><h2>先通过 3 座岛的“出发”关，再来挑战怪兽</h2><button class="big" data-a="map">好的</button>`); return; }
  modal(`<h2>${s.name}</h2><p>${skillName(id, me.g, unit(me))}</p><div class="tiers">${['出发', '加油', '高手'].map((n, i) => `<button class="tier" data-a="play:${id}:${i + 1}" ${i && !stOf(id, i) ? 'disabled' : ''}><span>${n}</span>${[1, 2, 3].map(k => star(stOf(id, i + 1) >= k, 30)).join('')}</button>`).join('')}</div><button class="big wht" data-a="map">返回</button>`);
};

/* ---------- 闯关流程 ---------- */
let S = null;
const BG = { bubble: '#a9e8ff', abacus: '#ffe3a8', scale: '#ffd0b8', frog: '#a5e3f2', dial: '#d6ccff', boss: '#ffb39b', pick: '#c9f5d5' };
acts.play = (id, t) => { S = { id, t: +t, i: 0, N: STAGES.find(s => s.id === id).rounds, first: 0, seen: [] }; round(); };
function round() {
  if (S.daily && dailyStep()) return;
  if (S.tower) { S.hits = S.i % 5; S.t = S.i < 5 ? 1 : S.i < 15 ? 2 : 3; S.spec = MONSTERS[(S.i / 5 | 0) % MONSTERS.length]; }
  if (!S.daily && S.i >= S.N) return finish();
  let d, k = 0;
  if (S.daily) { const x = S.list[S.i]; S.id = x.id; S.from = x.L; d = x.d; } else if (S.Q) { const x = S.Q[S.i]; S.id = x.id; S.from = x.L; d = x.d; } else do d = S.L ? { ...lgen(S.L), u: S.L[0] } : gen(S.id, me.g, S.t, unit(me)); while (S.seen.includes(d.q + (d.a ?? '') + (d.fig || '')) && ++k < 30);
  if (S.id === 'boss' && !S.Q && !S.L && !S.daily && !S.tower && S.i % 3 === 2) { const w = wrongOf(me).filter(w => !S.seen.includes(w.q + w.a)); if (w.length) d = pick(w); } // 错题会再次出现
  S.seen.push(d.q + (d.a ?? '') + (d.fig || '')); S.d = d; S.tries = 0; S.lock = false; S.t0 = Date.now(); const K = kid(me), j = S.daily ? S.i % SLOT : 0;
  const how = S.daily && S.list[S.i].back ? '这道题以前算错过，这次打败它！' : START[S.id][d.kind] || START[S.id], q = S.id === 'boss' ? askText(d) : S.id === 'scale' ? '挑砝码放到右边，让天平一样重' : d.q;
  show(`<div class="play" style="--sky:${BG[S.id]}"><div class="bar"><button class="rnd" data-a="${S.Q ? `stop:${S.sp.k}` : S.L ? 'learn' : S.daily ? 'daily' : S.tower ? 'towerOut' : 'map'}" aria-label="退出">${icon('back')}</button>${S.daily ? `<b>${K ? '' : `第 ${S.k + 1} 关　`}${j + 1} / ${S.n[S.k]}</b><span class="hearts">${hearts()}</span>${prize() ? '' : '<!--'}<b class="tierchip" aria-label="现在宝箱加时 ${tierMin(rate())} 分钟">${chest(false)}<span>${tierMin(rate())}</span></b>${prize() ? '' : '-->'}${S.combo >= 2 ? `<b class="hot">连对 ${S.combo}</b>` : ''}` : S.tower ? `<b>第 ${S.i + 1} 层</b><span class="hearts" aria-label="还有 ${S.hearts} 颗心">${[1, 2, 3].map(k => heart(k <= S.hearts)).join('')}</span>` : ''}${S.L ? `<button class="chip" style="padding:0 16px;background:#fff" data-a="lesson:${S.L[1]}">看讲解</button>` : ''}<div class="prog"><i style="width:${(S.daily ? j / S.n[S.k] : S.tower ? S.i % 5 / 5 : S.i / S.N) * 100}%"></i></div>${LGB()}<button class="rnd pen" data-a="draft" aria-label="草稿纸" aria-pressed="false">${icon('pen')}${kid(me) ? '' : '<span>草稿</span>'}</button><button class="rnd" data-a="again" aria-label="读题">${icon('say')}</button></div>
  ${S.id === 'boss' ? '' : `<div class="ask">${K && kidAsk(q, d) || fmt(q)}</div>`}<div id="mech"></div><div class="tip" aria-live="polite">${critter(me.av)}<p>${how}</p></div></div>`);
  S.say = q + (S.id === 'scale' ? `。左边是 ${d.q}` : ''); MECH[S.id]($('#mech'), d);
  const ps = $$('.picks button'), key = S.id + (d.kind || ''), first = !shown[key]; shown[key] = 1; ears(ps); auto([S.say, K && first ? how : ''], ps);
  hand(() => S.lock ? [$('.tip button')] : HANDS[S.id]?.(d), first ? 1500 : 9000);
}
const shown = {}; // 这次打开后示范过的玩法
const HANDS = {
  bubble: () => [$('.bub:not(.pop)')], abacus: () => [$$('.rod').pop()], scale: () => [$('.wt:not(.used)')], pick: () => [$$('.picks button')[0], $$('.picks button').pop()], boss: () => [$('[data-k="5"]')],
  frog: () => { const r = $('#fg').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [[x, y], [x + (x > innerWidth / 2 ? -170 : 170), y]]; },
  dial: d => { if (d.kind === 'pie') return [$('.sl')]; const r = $('svg.drag').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = Math.min(r.width, r.height) * .33; return [[x, y - q], [x + q, y]]; },
};
// 不认字也能看懂的题面：只留数、算式和小图；认不出的题返回空，照常显示文字
const frogI = '<svg width="58" height="50" viewBox="-54 -66 108 80">' + FROG + '</svg>', swI = '<i class="sw"></i>';
function kidAsk(q, d, id = S.id) {
  let m; const w = h => `<span class="kq">${h}</span>`;
  if (id === 'scale') return w(`${esc(d.q)} = ?`);
  if (m = q.match(/^青蛙在 (\d+)，往(前|后)跳 (\d+) 格/)) return w(`${frogI}${m[1]}<span class="hops">${(m[2] === '前' ? icon('next') : icon('back')).repeat(+m[3])}</span>`);
  if (m = q.match(/^(\d+) 在哪里/)) return w(`${frogI}${m[1]}`);
  if (m = q.match(/^拨出 (\d+)$/)) return w(m[1]);
  if (m = q.match(/^1 个十和 (\d) 个一/)) return w(`10 + ${m[1]}`);
  if (m = q.match(/^比 (\d+) (多|少) (\d+) 的数/)) return w(`${m[1]} ${m[2] === '多' ? '+' : '−'} ${m[3]}`);
  if (m = q.match(/^涂出 (.+?)(?: 格)?$/)) return w(`${swI}${fmt(m[1])}`);
  if (m = q.match(/^涂几格，再加上 (\d+) 就是 10/)) return w(`${swI}? + ${m[1]} = 10`);
  if (m = q.match(/^找两个泡泡，加起来是 (\d+)/)) return w(`<i class="sw o"></i>+<i class="sw o"></i>= ${m[1]}`);
  if (m = q.match(/^把钟拨到 (\S+)/)) return w(m[1]);
  return '';
}
// 应用题配图：两排东西一个对一个，量长度也用它
function storyPic(q, sp) {
  if (sp) { const [k, a, b, x] = sp; return `<div class="story">${k === 't' ? vis.ten(a, b, x) : k === 'b' ? vis.tape(a) : `<div class="two">${[a, b].map(n => vis.tens(Math.floor(n / 10), n % 10)).join('')}</div>`}</div>`; }
  const m = q.match(/有 (\d+) .*?有 (\d+) .*多 \?/) || q.match(/长 (\d+) 格.*长 (\d+) 格.*长出 \?/); if (!m) return '';
  const w = 40, bar = /格/.test(q); return `<svg class="story" viewBox="0 0 ${Math.max(+m[1], +m[2]) * w + 8} 84">${[+m[1], +m[2]].map((n, r) => range(0, n - 1).map(i => bar ? `<rect x="${4 + i * w}" y="${6 + r * 40}" width="${w}" height="30" fill="${r ? '#0a6fd8' : '#ff5a3c'}" stroke="#fff" stroke-width="2"/>` : `<circle cx="${24 + i * w}" cy="${21 + r * 40}" r="15" fill="${r ? '#0a6fd8' : '#ff5a3c'}"/>`).join('')).join('')}</svg>`;
}
// 答错后给一张十格图：加法放两种颜色，减法划掉拿走的
function helpPic(q) {
  let m; if (m = q.match(/^(\d+) \+ (\d+)$/)) { const [a, b] = [+m[1], +m[2]].sort((x, y) => y - x); return a <= 10 && a + b <= 20 ? vis.ten(a, b) : ''; }
  if (m = q.match(/^(\d+) − (\d+)$/)) return +m[1] <= 20 ? vis.ten(Math.min(10, +m[1]), Math.max(0, m[1] - 10), +m[2]) : '';
  if (m = q.match(/^(\d+) \+ \? = (\d+)$/)) return +m[1] <= 10 && +m[2] <= 20 ? vis.ten(+m[1], m[2] - m[1]) : '';
  return '';
}
const START = { bubble: '点两个泡泡配成一对，全部配完就过关。', abacus: '点一下数位，就加一颗珠子。', scale: '点砝码放上去，再点一次拿下来。', frog: '拖动青蛙，或者按左右按钮。', dial: { clock: '拖动长针和短针。', angle: '拖动炮筒来瞄准。', pie: '点一点格子来涂色。' }, boss: '算对了就能打中怪兽！', pick: '想好了，点一个答案。' };
acts.again = () => say(S.say);
// 草稿纸：盖在答题区上，题目一直看得见；换下一题时画面重画，草稿自动清空
acts.draft = () => {
  const old = $('.draft'), b = $('[data-a="draft"]'); b.classList.toggle('on', !old); b.setAttribute('aria-pressed', !old); $('.hand')?.remove();
  if (old) { old.remove(); $('.wipe').remove(); return; }
  const c = document.createElement('canvas'), w = document.createElement('div'), host = $('.arena') || $('#mech'); c.className = 'draft'; w.className = 'wipe'; host.append(c, w); const wipe = sketch(c);
  w.innerHTML = `<button class="chip" aria-label="擦干净">${kid(me) ? icon('trash') : '擦干净'}</button><button class="chip" aria-label="收起草稿纸">${kid(me) ? icon('del2') : '收起'}</button>`; const [x, y] = $$('button', w); x.onclick = wipe; y.onclick = () => acts.draft();
};
function tip(txt, cls, btn = '') { const e = $('.tip'); if (!e) return; e.className = 'tip ' + cls; $('p', e).innerHTML = fmt(txt); $('.tip>button', e.parentNode)?.remove(); if (btn) e.insertAdjacentHTML('beforeend', btn); if (cls === 'bad' || kid(me)) auto(txt); }
// 哪里弱：每种题记最近 6 次是不是一次答对（1 对 0 错）。错过 2 次，或者刚刚做错，就算弱；连着对 3 次就过关
const typeKey = () => { const L = S.L || S.from; if (L) return 'L-' + L[1]; const k = S.d.tk || (S.id === 'boss' && typeOf(me.g, S.d)); return k ? (k.includes('-') ? k : 'L-' + k) : `${me.g}-${S.id}`; };
const zeros = r => [...r].filter(x => x === '0').length;
const isWeak = r => !/111$/.test(r) && (zeros(r) > 1 || r.endsWith('0'));
function mark(ok) { const k = typeKey(), o = me.wk?.[k] || { r: '' }, r = (o.r + (ok ? 1 : 0)).slice(-6), c = isWeak(r) ? 0 : isWeak(o.r) ? today() : o.c; me.wk = { ...me.wk, [k]: { r, d: today(), ...(c ? { c } : {}) } }; }
const typeOfKey = (p, k) => k.startsWith('L-') ? [...(LESSONS[p.g] || []), ...(STORIES[p.g] || [])].find(L => L[1] === k.slice(2)) : k.startsWith(p.g + '-') && STAGES.some(s => s.id === k.slice(2)) ? k.slice(2) : null;
const typeName = (p, k) => { const L = typeOfKey(p, k); return typeof L === 'string' ? skillName(L, p.g, unit(p)) : (L[1][0] === 'w' ? '应用题：' : '') + L[2]; };
function weakOf(p) {
  return Object.entries(p.wk || {}).filter(([k, o]) => { const L = isWeak(o.r) && typeOfKey(p, k); return L && (typeof L === 'string' || L[0] <= unit(p) + (cyc(p)?.t.includes(L[1]) ? 1 : 0)); })
    .sort((a, b) => zeros(b[1].r) - zeros(a[1].r) || dayN(b[1].d) - dayN(a[1].d)).map(([k]) => k);
}
function skill(ok) { mark(ok); const L = S.L || S.from, k = L ? 'L-' + L[1] : `${me.g}-${S.id}`, v = me.sk[k] || [0, 0]; me.sk[k] = [v[0] + (ok ? 1 : 0), v[1] + 1]; }
function win() {
  if (S.lock) return; S.lock = true; clock2();
  const f = S.tries === 0 && !(S.daily && S.x.includes(S.i)); if (f) S.first++; skill(f); sfx.ok();
  S.combo = f ? (S.combo || 0) + 1 : 0; me.bc = Math.max(me.bc || 0, S.combo); S.a = (S.a || 0) + 1; if (S.combo >= 3) S.bonus = (S.bonus || 0) + 1; // 连对 3 题起，每题多 1 个金币
  if (S.id === 'boss' && f) me.wrong = me.wrong.filter(w => !(w.q === S.d.q && w.a === S.d.a));
  tip(S.combo >= 3 ? `连对 ${S.combo} 题！金币 +1` : pick(f ? ['答对了！', '真厉害！', '太棒了！', '完全正确！'] : ['改对了，很好！', '这次对了！']), 'good'); $('.prog i').style.width = (S.daily ? (S.i % SLOT + 1) / S.n[S.k] : S.tower ? (S.i % 5 + 1) / 5 : (S.i + 1) / S.N) * 100 + '%';
  later(() => { S.i++; if (S.tower) climbed(); round(); }, 1150);
}
function miss(text) { // 第一次错给提示，第二次错公布答案
  if (S.lock) return; S.tries++; S.combo = 0; sfx.no();
  if (S.tower) return hurt(text);
  if (S.daily && !S.x.includes(S.i)) { S.x.push(S.i); keepDaily(); $('.hearts').innerHTML = hearts(); $('.hot')?.remove(); }
  if (S.id === 'boss' && S.tries === 1) { addWrong(me, S.d, typeKey()); }
  const h = S.d.h2 || (typeof S.d.h === 'string' ? S.d.h : '');
  if (S.id === 'bubble') return tip(text + h, 'bad');
  if (S.tries < 2) { tip((text || '再想一想。') + h, 'bad'); if (S.id === 'boss' && kid(me) && !$('.story')) { const p = helpPic(S.d.q); if (p) { $('.sum').insertAdjacentHTML('beforeend', p); $('.arena').classList.add('haspic'); } } return; }
  S.lock = true; clock2(); S.a = (S.a || 0) + 1; skill(false);
  tip(`正确答案是 ${S.d.ans ?? com(S.d.a)}。${h}`, 'bad', `<button class="big" data-a="next">${lab('知道了', 'next')}</button>`);
}
acts.next = () => { if (S.tower) return S.hearts > 0 ? round() : towerDone(); S.i++; round(); };
function reward(n) {
  const old = me.ml || {}; me.earn = (me.earn || 0) + n; me.days[today()] = 1; me.ml = {};
  const up = MEDALS.filter(m => { const l = medalLv(m, me); me.ml[m[0]] = Math.max(l, old[m[0]] || 0); return l > (old[m[0]] || 0); });
  touch(me); if (up.length) setTimeout(() => toast(up.slice(0, 3)), 900);
}
function finish() {
  if (S.daily) return dailyDone();
  if (S.Q) return stopEnd();
  if (S.L) return learned();
  const r = S.first / S.N, st = r >= .85 ? 3 : r >= .6 ? 2 : 1, k = `${me.g}-${S.id}-${S.t}`, got = S.first + st * 4 + (S.bonus || 0);
  me.st[k] = Math.max(me.st[k] || 0, st); reward(got); sfx.win(); confetti();
  const msg = ['闯过来了！再玩一次能拿更多星。', '很不错，差一点就满星！', '满星通关！'][st - 1]; say(msg);
  show(`<div class="fin">${critter(me.av)}<div class="row">${[1, 2, 3].map(i => star(i <= st, 76)).join('')}</div><h2>${msg}</h2><p>一次答对 ${S.first} / ${S.N}，得到 ${coin} ${got}</p><div class="row mid">${S.t < 3 ? `<button class="big" data-a="play:${S.id}:${S.t + 1}">下一关</button>` : ''}<button class="big sun" data-a="play:${S.id}:${S.t}">再玩一次</button><button class="big wht" data-a="map">回地图</button></div></div>`);
}

/* ---------- 六种玩法 ---------- */
const MECH = {};
const num = n => String(n).replace('-', '−');
// 笔和手指的统一处理：一次只跟一个指针；Apple Pencil 优先，写字时搭在屏幕上的手掌不算
let penAt = 0, penUsed = false; // 最近一次用笔的时间；这次打开后用没用过笔
function track(el, { down, move, up, penOnly }) {
  let id = null, kind = '';
  // iPad 的“随手写”可能吞掉短笔画，在 touch 事件里明确拦住
  for (const k of ['touchstart', 'touchmove', 'touchend']) el.addEventListener(k, e => e.preventDefault(), { passive: false });
  const begin = e => { id = e.pointerId; kind = e.pointerType; try { el.setPointerCapture(id); } catch { } down(e); };
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); const pen = e.pointerType === 'pen'; if (pen) penAt = Date.now();
    if (!pen && penOnly && penUsed) return;
    if (id !== null) { if (!pen && e.pointerId !== id) return; up?.(); } // 上一笔没收到抬笔，也能接着写
    if (pen) penUsed = true; begin(e);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'pen' && e.buttons & 1) { penAt = Date.now(); if (e.pointerId !== id) { penUsed = true; begin(e); return; } } // 系统漏发了落笔，从这里补上
    if (e.pointerId === id) move(e);
  });
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(k, e => { if (e.pointerId === id) { id = null; up?.(); } });
}
// 正在用笔写字时，手掌碰到键盘或按钮不算点击
for (const k of ['pointerdown', 'click']) document.addEventListener(k, e => { if (e.pointerType === 'touch' && Date.now() - penAt < 400 && !e.target.closest?.('.draft, svg.drag')) { e.preventDefault(); e.stopPropagation(); } }, true);
function dragOn(svg, f) { // 把触点换算成 SVG 坐标
  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  track(svg, { down: e => S.lock || f(...at(e), true), move: e => S.lock || f(...at(e), false) });
}
function sketch(c) { // 草稿纸：记下每一笔，转屏后可以重画
  let all = [], cur = null; const x = c.getContext('2d');
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const seg = (p, i) => { x.beginPath(); if (!i) { x.arc(...p[0], 1.9, 0, 7); x.fill(); return; } x.moveTo(...p[i - 1]); x.lineTo(...p[i]); x.stroke(); };
  const paint = () => { x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, c.width, c.height); x.lineWidth = 3.5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = '#0c2350'; for (const s of all) s.p.forEach((_, i) => seg(s.p, i)); };
  const fit = () => { const w = c.clientWidth * 2, h = c.clientHeight * 2; if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; paint(); } }; fit(); paint();
  const ro = new ResizeObserver(fit); ro.observe(c);
  track(c, {
    penOnly: true,
    down: e => { const pen = e.pointerType === 'pen', t = Date.now(); if (pen && all.some(s => !s.pen && t - s.t < 600)) { all = all.filter(s => s.pen || t - s.t >= 600); paint(); } cur = { pen, t, p: [at(e)] }; all.push(cur); seg(cur.p, 0); }, // 落笔前手掌先蹭出的印子去掉
    move: e => { if (!cur) return; const es = e.getCoalescedEvents?.() || []; for (const q of es.length ? es : [e]) { cur.p.push(at(q)); seg(cur.p, cur.p.length - 1); } cur.t = Date.now(); },
    up: () => { cur = null; },
  });
  return () => { all = []; cur = null; paint(); };
}
MECH.bubble = (el, d) => {
  const C = ['#ff9ab5', '#ffd75e', '#8fe3a0', '#c3a8ff', '#7fd8ff', '#ffb27a'];
  el.innerHTML = `<div class="pool">${d.items.map((x, i) => `<button class="bub" style="--c:${C[i % 6]};--w:-${i * .7}s">${fmt(x.s)}</button>`).join('')}</div>`;
  let sel = -1, left = d.items.length; const bs = $$('.bub', el);
  bs.forEach((b, i) => b.addEventListener('click', () => {
    if (S.lock || b.classList.contains('pop')) return;
    if (sel === i) { sel = -1; b.classList.remove('on'); return; }
    if (sel < 0) { sel = i; b.classList.add('on'); sfx.tap(); return; }
    const a = d.items[sel], c = d.items[i], pb = bs[sel]; pb.classList.remove('on'); sel = -1;
    if (bubbleOK(d, a, c)) { b.classList.add('pop'); pb.classList.add('pop'); sfx.pop(); left -= 2; tip(`${a.s} ${d.op} ${c.s}${d.op === '=' ? '' : ' = ' + d.target}`, 'good'); if (!left) { if (S.tries === 1) S.tries = 0; later(win, 350); } }
    else { [b, pb].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 420); }); const r = d.op === '=' ? '这两个不相等。' : `${a.s} ${d.op} ${c.s} ${d.op === '+' && !String(a.s).includes('/') ? '= ' + fix(a.v + c.v) : d.op === '×' && !String(a.s + c.s).includes('/') ? '= ' + fix(a.v * c.v) : `不等于 ${d.target}`}。`; miss(r); }
  }));
};
MECH.abacus = (el, d) => {
  const v = d.units.map(() => 0);
  el.innerHTML = `<div class="aba" style="--n:${d.units.length}">${d.units.map((u, i) => `${u === .1 ? '<div class="dot">.</div>' : ''}<div class="col ${u >= 1e3 ? 'wan' : ''}"><button class="rod" aria-label="${COLS[u]}位加一"></button><b>0</b><span>${me.g === 1 ? `<svg class="pvi" viewBox="0 0 44 26" aria-hidden="true">${u === 10 ? '<path d="M2 7H42V19H2Z" fill="#0a6fd8"/><path d="M6 7V19M10 7V19M14 7V19M18 7V19M22 7V19M26 7V19M30 7V19M34 7V19M38 7V19" stroke="#fff" stroke-width="1.4"/>' : '<path d="M15 6H29V20H15Z" fill="#ff5a3c"/>'}</svg>` : ''}${COLS[u]}${u < 1 ? '位' : ''}</span><button class="mn" aria-label="${COLS[u]}位减一">${icon('minus')}</button></div>`).join('')}</div><button class="big" id="chk">${lab('拨好了', 'ok')}</button>`;
  $$('.col', el).forEach((c, i) => {
    const set = k => { if (S.lock) return; if (k > 9) { tip('这一位最多 9 颗。满十要向前一位进一。', 'bad'); return sfx.no(); } if (k < 0) return; v[i] = k; $('.rod', c).innerHTML = `<i class="${d.units[i] < 1 ? 'pt' : ''}"></i>`.repeat(k); $('b', c).textContent = k; sfx.tap(); };
    $('.rod', c).addEventListener('click', () => set(v[i] + 1)); $('.mn', c).addEventListener('click', () => set(v[i] - 1));
  });
  $('#chk').onclick = () => { const n = fix(v.reduce((s, k, i) => s + k * d.units[i], 0)); same(n, d.n) ? win() : miss(n ? `你拨的是 ${com(n)}。` : '还没有拨珠子。'); };
};
MECH.scale = (el, d) => {
  el.innerHTML = `<div class="stage"><svg viewBox="0 0 800 330"></svg></div><div class="tray">${d.tray.map(x => `<button class="wt">${x}</button>`).join('')}</div><button class="big" id="chk">${lab('称一称', 'ok')}</button>`;
  const on = d.tray.map(() => false), svg = $('svg', el), W = $$('.wt', el); let ang = -8, raf = 0;
  const draw = () => {
    const r = ang * Math.PI / 180, X = 250 * Math.cos(r), Y = 250 * Math.sin(r), chosen = d.tray.filter((_, i) => on[i]), w = Math.min(84, 220 / Math.max(1, chosen.length)), fs = Math.max(26, Math.min(54, 400 / d.q.length));
    const pan = (x, y, inner) => `<g transform="translate(${x} ${y})"><path d="M0 0L-112 130M0 0L112 130" stroke="#fff" stroke-width="5"/>${inner}<path d="M-130 130H130C122 168 -122 168 -130 130Z" fill="#e0453a"/><path d="M-130 130H130L127 140H-127Z" fill="#ff8a73"/></g>`;
    svg.innerHTML = `<path d="M330 322L370 288H430L470 322Z" fill="#6b4226"/><path d="M388 70H412V292H388Z" fill="#a5672f"/><path d="M400 70H412V292H400Z" fill="#7a4a21"/><path d="M${400 - X} ${75 - Y}L${400 + X} ${75 + Y}" stroke="#ffb02e" stroke-width="16" stroke-linecap="round"/><circle cx="400" cy="75" r="18" fill="#ff5a3c"/>
    ${pan(400 - X, 75 - Y, `<rect x="-118" y="54" width="236" height="76" rx="14" fill="#0c2350"/><text x="0" y="${92 + fs * .35}" text-anchor="middle" font-size="${fs * .8}" font-weight="700" fill="#fff">${esc(d.q)}</text>`)}
    ${pan(400 + X, 75 + Y, chosen.map((x, i) => { const cx = (i - (chosen.length - 1) / 2) * w; return `<path d="M${cx - w * .34} 76H${cx + w * .34}L${cx + w * .47} 130H${cx - w * .47}Z" fill="#0a6fd8"/><text x="${cx}" y="113" text-anchor="middle" font-size="${Math.min(30, w * 1.35 / String(x).length + 4)}" font-weight="700" fill="#fff">${x}</text>`; }).join(''))}`;
  };
  const to = a => { cancelAnimationFrame(raf); const s = screen, go = () => { if (s !== screen) return; ang += (a - ang) * .16; if (Math.abs(a - ang) > .05) raf = requestAnimationFrame(go); else ang = a; draw(); }; go(); };
  draw();
  W.forEach((b, i) => b.addEventListener('click', () => { if (S.lock) return; on[i] = !on[i]; b.classList.toggle('used', on[i]); sfx.tap(); ang = -8; cancelAnimationFrame(raf); draw(); }));
  $('#chk').onclick = () => { if (S.lock) return; const s = fix(d.tray.reduce((s, x, i) => s + (on[i] ? x : 0), 0)); if (!s) return tip('先放几个砝码上去。', 'bad'); const ok = same(s, d.a); to(ok ? 0 : s > d.a ? 10 : -12); ok ? win() : miss(`右边是 ${s}，${s > d.a ? '太重了' : '太轻了'}。`); };
};
MECH.frog = (el, d) => {
  const L = 70, Rr = 930, X = v => L + (v - d.lo) / (d.hi - d.lo) * (Rr - L); let v = d.from ?? (d.lo < 0 ? 0 : d.lo);
  const n = Math.round((d.hi - d.lo) / d.minor), pads = []; let ticks = '';
  for (let i = 0; i <= n; i++) { const x = d.lo + i * d.minor, m = (x - d.lo) / d.major, big = Math.abs(m - Math.round(m)) < 1e-6; ticks += `<path d="M${X(x)} ${big ? 176 : 184}V216" stroke="#0c2350" stroke-width="${big ? 7 : 4}" stroke-linecap="round"/>${big ? `<text x="${X(x)}" y="262" text-anchor="middle" font-size="38" font-weight="700" fill="#0c2350">${x < 0 ? num(fix(x)) : com(x)}</text>` : ''}`; }
  for (let i = 0; i < 5; i++) pads.push(`<ellipse cx="${90 + i * 205}" cy="${300 + i % 2 * 16}" rx="54" ry="13" fill="#2f9e3a" opacity=".55"/>`);
  el.innerHTML = `<div class="stage"><svg class="drag" viewBox="0 0 1000 330"><rect x="0" y="196" width="1000" height="134" rx="34" fill="#43b7dc"/>${pads.join('')}<path d="M${L - 30} 196H${Rr + 30}" stroke="#0c2350" stroke-width="7" stroke-linecap="round"/>${ticks}<g id="fg">${FROG}</g></svg></div><div class="row mid"><button class="rnd" id="lf" aria-label="往左一点">${icon('minus')}</button><button class="big" id="chk">${lab('就是这里', 'ok')}</button><button class="rnd" id="rt" aria-label="往右一点">${icon('plus')}</button></div>`;
  const g = $('#fg'), put = x => { v = Math.max(d.lo, Math.min(d.hi, d.lo + Math.round((x - d.lo) / d.step) * d.step)); g.setAttribute('transform', `translate(${X(v)} 190) scale(1.5)`); };
  put(v); dragOn($('svg.drag', el), x => put(d.lo + (x - L) / (Rr - L) * (d.hi - d.lo)));
  $('#lf').onclick = () => { if (!S.lock) { put(v - d.step); sfx.tap(); } }; $('#rt').onclick = () => { if (!S.lock) { put(v + d.step); sfx.tap(); } };
  $('#chk').onclick = () => { if (S.lock) return; Math.abs(v - d.a) < d.step / 2 ? win() : (miss(`跳得${v > d.a ? '太靠右' : '太靠左'}了。`), S.lock && put(d.a)); };
};
MECH.dial = (el, d) => ({ clock, angle, pie })[d.kind](el, d);
const btns = nud => `<div class="row mid">${nud ? `<button class="rnd" id="lf" aria-label="小一点">${icon('minus')}</button>` : ''}<button class="big" id="chk">${lab(nud ? '开炮' : '好了', 'ok')}</button>${nud ? `<button class="rnd" id="rt" aria-label="大一点">${icon('plus')}</button>` : ''}</div>`;
function clock(el, d) {
  let h = (d.h + 3) % 12 + 1, m = d.m ? 0 : 30, hand = 'm';
  const face = Array.from({ length: 60 }, (_, i) => `<path d="M0 -${i % 5 ? 134 : 128}V-141" stroke="#0c2350" stroke-width="${i % 5 ? 2 : 6}" transform="rotate(${i * 6})"/>`).join('') + Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${Math.sin(a) * 106}" y="${-Math.cos(a) * 106 + 11}" text-anchor="middle" font-size="31" font-weight="700" fill="#0c2350">${i + 1}</text>`; }).join('');
  el.innerHTML = `<div class="stage"><svg class="drag" viewBox="-170 -170 340 340"><circle r="165" fill="#c73519"/><circle r="160" fill="#ff5a3c"/><circle r="146" fill="#fff"/>${face}<g id="hh"><path d="M0 14V-68" stroke="#0c2350" stroke-width="15" stroke-linecap="round"/></g><g id="mh"><path d="M0 18V-112" stroke="#0a6fd8" stroke-width="9" stroke-linecap="round"/></g><circle r="11" fill="#ffc61a"/></svg></div>${btns()}`;
  const draw = () => { $('#hh').setAttribute('transform', `rotate(${h * 30 + m / 2})`); $('#mh').setAttribute('transform', `rotate(${m * 6})`); }; draw();
  const near = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  dragOn($('svg.drag', el), (x, y, start) => {
    const a = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
    if (start) { const dm = near(a, m * 6), dh = near(a, h * 30 + m / 2); hand = Math.abs(dm - dh) < 12 ? (Math.hypot(x, y) < 78 ? 'h' : 'm') : dm < dh ? 'm' : 'h'; }
    if (hand === 'm') m = Math.round(a / 6 / d.step) * d.step % 60; else h = (Math.round((a - m / 2) / 30) + 11) % 12 + 1; draw();
  });
  $('#chk').onclick = () => { if (S.lock) return; if (h === d.h && m === d.m) return win(); miss(`你拨的是 ${h}:${String(m).padStart(2, '0')}。`); if (S.lock) { h = d.h; m = d.m; draw(); } };
}
function angle(el, d) {
  let a = d.a === 45 ? 20 : 45; const P = (r, q) => [r * Math.cos(q * Math.PI / 180), -r * Math.sin(q * Math.PI / 180)];
  let tk = ''; for (let i = 0; i <= 180; i += 5) { const [x, y] = P(230, i), [u, w] = P(i % 30 ? i % 10 ? 219 : 211 : 200, i); tk += `<path d="M${x} ${y}L${u} ${w}" stroke="#0c2350" stroke-width="${i % 10 ? 2 : 4}"/>`; if (i % 30 === 0) { const [p, q] = P(176, i); tk += `<text x="${p}" y="${q + (i % 180 ? 9 : -4)}" text-anchor="middle" font-size="25" font-weight="700" fill="#0c2350">${i}°</text>`; } }
  el.innerHTML = `<div class="stage"><svg class="drag" viewBox="-290 -285 580 330"><path d="M-240 0A240 240 0 0 1 240 0Z" fill="#fff" opacity=".85"/><path d="M-240 0A240 240 0 0 1 240 0Z" fill="none" stroke="#7c5cd6" stroke-width="6"/>${tk}<path d="M0 0H232" stroke="#ff5a3c" stroke-width="5"/><path id="arc" fill="#ffc61a" opacity=".6"/><g id="gun"><path d="M0 0H232" stroke="#0c2350" stroke-width="3" stroke-dasharray="9 7"/><path d="M-20 -22H104V22H-20Z" fill="#33415c"/><path d="M-20 0H104V22H-20Z" fill="#1d2840"/><path d="M96 -28H114V28H96Z" fill="#ffb02e"/><circle id="ball" cx="90" r="15" fill="#ff5a3c" opacity="0"/></g><path d="M-52 40C-52 -4 52 -4 52 40Z" fill="#7a4a21"/><circle r="13" cy="20" fill="#ffb02e"/></svg></div>${btns(1)}`;
  const put = x => { a = Math.max(0, Math.min(180, Math.round(x / 5) * 5)); $('#gun').setAttribute('transform', `rotate(${-a})`); const [x1, y1] = P(66, a); $('#arc').setAttribute('d', `M0 0H66A66 66 0 0 0 ${x1} ${y1}Z`); }; put(a);
  dragOn($('svg.drag', el), (x, y) => { let q = Math.atan2(-y, x) * 180 / Math.PI; if (q < -90) q = 180; put(q); });
  $('#lf').onclick = () => S.lock || put(a - 5); $('#rt').onclick = () => S.lock || put(a + 5);
  $('#chk').onclick = () => { if (S.lock) return; if (a === d.a) { $('#ball').setAttribute('opacity', 1); $('#ball').animate?.([{ transform: 'none' }, { transform: 'translateX(320px)' }], { duration: 600, fill: 'forwards' }); return win(); } miss(`你转的角${a > d.a ? '太大' : '太小'}了。`); if (S.lock) put(d.a); };
}
function pie(el, d) {
  const ten = me.g === 1 && d.n === 10 && !/\d\/\d/.test(d.q); // 一年级用十格图，和讲解里的一样
  const on = Array(d.n).fill(false), pt = i => { const a = i / d.n * 2 * Math.PI; return `${150 * Math.sin(a)} ${-150 * Math.cos(a)}`; };
  el.innerHTML = ten ? `<div class="stage"><svg viewBox="0 0 530 218"><rect width="530" height="218" rx="18" fill="#b5651d"/>${on.map((_, i) => `<rect class="sl" x="${11 + i % 5 * 102}" y="${11 + (i / 5 | 0) * 99}" width="100" height="97" rx="10" fill="#fff1c9" style="cursor:pointer"/>`).join('')}</svg></div>${btns()}` : `<div class="stage"><svg viewBox="-170 -170 340 340"><circle r="164" fill="#b5651d"/>${on.map((_, i) => `<path class="sl" d="M0 0L${pt(i)}A150 150 0 0 1 ${pt(i + 1)}Z" fill="#fff1c9" stroke="#b5651d" stroke-width="4" style="cursor:pointer"/>`).join('')}</svg></div>${btns()}`;
  const ps = $$('.sl', el), set = (i, x) => { on[i] = x; ps[i].setAttribute('fill', x ? '#ff5a3c' : '#fff1c9'); };
  ps.forEach((p, i) => p.addEventListener('pointerdown', () => { if (!S.lock) { set(i, !on[i]); sfx.tap(); } }));
  $('#chk').onclick = () => { if (S.lock) return; const k = on.filter(Boolean).length; if (k === d.k) return win(); miss(`你涂了 ${k} 格。`); if (S.lock) on.forEach((_, i) => set(i, i < d.k)); };
}
const needDot = p => p.g === 6 || (p.g === 5 && unit(p) >= 5); // 答案会不会出现小数
function pad(el, enter, dec) {
  let s = '';
  el.innerHTML = `<div class="ans" aria-live="polite"></div>${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(n => `<button class="key" data-k="${n}">${n}</button>`).join('')}<button class="key" data-k="." ${dec ? '' : 'style="visibility:hidden"'} aria-label="小数点">.</button><button class="key" data-k="0">0</button><button class="key" data-k="Backspace" aria-label="删除">${icon('del')}</button><button class="key ent" data-k="Enter">${me && kid(me) ? icon('ok') + '<span class="sr">确定</span>' : '确定'}</button>`;
  const out = $('.ans', el), put = k => { if (k === 'Enter') { if (s && s !== '.') enter(+s); return; } if (k === 'Backspace') s = s.slice(0, -1); else if (/^\d$/.test(k) && s.length < 8) s += k; else if (k === '.' && dec && !s.includes('.')) s = (s || '0') + '.'; out.textContent = s; };
  el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); sfx.tap(); put(b.dataset.k); } });
  keyH = e => { if (/^(\d|\.|Enter|Backspace)$/.test(e.key)) { e.preventDefault(); put(e.key); } };
  return { clear() { s = ''; out.textContent = ''; }, shake() { out.classList.add('no'); setTimeout(() => out.classList.remove('no'), 420); } };
}
MECH.boss = (el, d) => {
  const N = S.hp || S.N; if (!S.i && !S.daily) S.hits = 0;
  el.innerHTML = `<div class="fight"><div class="arena"><div class="sum ${d.q.length > 16 ? 'long' : ''} ${kid(me) && storyPic(d.q, d.sp) ? 'st' : ''}">${kid(me) ? storyPic(d.q, d.sp) : ''}<div>${fmt(askText(d))}</div></div><div class="duo"><div id="hero">${critter(me.av)}</div><div><div class="hp"><i style="width:${(1 - (S.hits || 0) / N) * 100}%"></i></div><div id="mon">${critter(0, { spec: S.spec || MONSTERS[me.g - 1], angry: 1 })}</div></div></div></div><div class="pad"></div></div>`;
  const go = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const p = pad($('.pad', el), x => { if (S.lock) return; if (same(x, d.a)) { S.hits++; if ($('.draft')) acts.draft(); go($('#hero'), 'lunge'); later(() => { go($('#mon'), 'hit'); $('.hp i', el).style.width = (1 - S.hits / N) * 100 + '%'; }, 220); win(); } else { p.shake(); p.clear(); go($('#mon'), 'lungeL'); miss(`不是 ${x}。`); } }, needDot(me));
};

MECH.pick = (el, d) => {
  el.innerHTML = `${d.fig ? figSvg(d.fig) : ''}<div class="picks">${d.opts.map(o => `<button>${fmt(o)}</button>`).join('')}</div>`;
  const bs = $$('.picks button', el);
  bs.forEach((b, i) => b.addEventListener('click', () => { if (S.lock) return; if (i === d.a) { b.classList.add('r'); win(); } else { b.classList.add('w'); miss(''); if (S.lock) bs[d.a].classList.add('r'); } }));
};

/* ---------- 学一学：讲解 + 练习 ---------- */
const lessons = () => LESSONS[me.g] || [];
const unitEn = (p, n) => UNIT_EN[p.g] ? `<small class="uen" lang="en">Unit ${n}　${UNIT_EN[p.g][n - 1]}</small>` : '';
acts.learn = () => {
  hush(); if (kid(me)) return kidLearn(); const row = L => `<button class="tier" data-a="lesson:${L[1]}"><span>${L[2]}${Array.isArray(L[5][0]) ? '' : ' <em class="new">动手学</em>'}</span>${[1, 2, 3].map(k => star((me.st['L-' + L[1]] || 0) >= k, 26)).join('')}</button>`;
  const now = lessons().filter(known(me)), next = lessons().filter(L => !now.includes(L));
  const group = ls => [...new Set(ls.map(L => L[0]))].map(n => `<div class="box"><h3>第 ${n} 单元　${UNITS[me.g][n - 1]}${unitEn(me, n)}</h3><p class="intro">${INTRO[me.g][n - 1]}</p><div class="tiers">${ls.filter(L => L[0] === n).map(row).join('')}</div></div>`).join('');
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="map" aria-label="返回">${icon('back')}</button><h2>学一学</h2><div class="grow"></div>${LGB()}</div><div class="wrap"><p style="margin-bottom:14px">一步一步看图讲解，中间有小问题，看完做 5 道同样的题。</p><div class="cols">${group(now)}</div>${next.length ? `<h2 style="margin:8px 0 14px">后面的单元，可以先看看</h2><div class="cols">${group(next)}</div>` : ''}</div></div>`);
};
// 不认字的孩子：每课一张大图，点一下就学，喇叭读课名
function kidLearn() {
  const st = L => me.st['L-' + L[1]] || 0, now = lessons().filter(known(me)).sort((a, b) => b[0] - a[0]), nx = now.find(L => !st(L)) || now.find(L => st(L) < 3);
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="map" aria-label="返回">${icon('back')}</button><h2>学一学</h2><div class="grow"></div>${LGB()}</div><div class="wrap"><div class="klist">${now.map(L => { const f = L[5].find(x => Array.isArray(x) || x.pic); return `<button data-a="lesson:${L[1]}" data-t="${L[2]}" class="${L === nx ? 'nx' : ''}"><span class="thumb">${Array.isArray(f) ? f[0] : f.pic}</span><span class="kname">${L[2]}</span><span class="stars">${[1, 2, 3].map(k => star(st(L) >= k, 26)).join('')}</span></button>`; }).join('')}</div></div></div>`);
  ears($$('.klist button')); auto('选一张图，来学一学！', nx ? [$('.klist .nx .kname')] : []); hand(() => [$('.klist .nx') || $('.klist button')], 2500);
}
let LS = null;
acts.lesson = id => { LS = { L: lessons().find(L => L[1] === id), i: 0 }; slide(); };
acts.turn = k => { LS.i += +k; if (LS.q) { lessonTime(); S.li = LS.i; keepDaily(); } slide(); };
const lessonTime = () => { S.s += Math.min(75, (Date.now() - LS.t0) / 1000); LS.t0 = Date.now(); }; // 寻宝里上课也算在 20 分钟里
const goPrac = L => LS.q ? 'startQ' : LS.sp != null ? `stop:${LS.sp}` : `prac:${L[1]}`;
// 上新课前先看词卡：今天的英文词，自动读一遍，点一下再读
function wordCards() {
  const { L } = LS, ws = WORDS[L[1]].split(' ').map(k => WD[k]); LS.wd = 1;
  show(`<div class="play" style="--sky:#fff3c4"><div class="bar"><button class="rnd" data-a="${LS.q ? 'daily' : LS.sp != null ? `stop:${LS.sp}` : 'learn'}" aria-label="返回">${icon('back')}</button><h2>今天的英文词</h2><div class="grow"></div>${LGB()}<button class="rnd" data-a="words" aria-label="读出来">${icon('say')}</button></div>
  <div class="wcs n${ws.length}">${ws.map(([z, e, pic]) => `<button class="wc" data-w="${e}"><span class="wp">${pic}</span><b lang="en">${e}</b><small data-nt>${z}</small></button>`).join('')}</div><div class="row mid" style="padding:0 14px 18px"><button class="big sun" data-a="turn:0">${lab('开始学', 'next')}</button></div></div>`);
  $$('.wc').forEach(b => b.onclick = () => sayAll(wcSay([b]))); if (!me.nv) acts.words(); hand(() => [$('[data-a="turn:0"]')], 12000);
}
// 中文词和英文词都录好了，就先读中文再读英文；没录齐只读英文，不混用两种声音
const wcSay = bs => { const zh = bs.map(b => ({ t: $('small', b).textContent, el: b })), en = bs.map(b => ({ t: b.dataset.w, en: 1, el: b })); return !isEn() && zh.every(x => clips(x.t)) && en.every(x => clipsE(x.t)) ? bs.flatMap((b, i) => [zh[i], en[i]]) : en; };
acts.words = () => sayAll(wcSay($$('.wc')), () => $('[data-a="turn:0"]')?.classList.add('ready2'));
function slide() {
  if (!LS.i && !LS.wd && langOf(me) !== 'zh' && WORDS[LS.L[1]]) return wordCards();
  const { L, i } = LS, st = L[5]; if (!Array.isArray(st[i])) return handsOn(L, st, i);
  const [pic, text, opts, right, why] = st[i], end = i === st.length - 1; LS.tx = text;
  show(`<div class="play" style="--sky:#fff3c4"><div class="bar"><button class="rnd" data-a="${LS.q ? 'daily' : LS.sp != null ? `stop:${LS.sp}` : 'learn'}" aria-label="返回">${icon('back')}</button><h2>${L[2]}</h2><div class="dots">${st.map((x, k) => `<i class="${k < i ? 'past' : k === i ? 'now' : ''}"></i>`).join('')}</div>${LGB()}<button class="rnd" data-a="read" aria-label="读出来">${icon('say')}</button></div><div class="board">${pic}</div><div class="tip teach">${critter(me.av)}<p>${fmt(text)}</p></div>${opts ? `<div class="row mid try">${opts.map(o => `<button class="big sun">${fmt(o)}</button>`).join('')}</div>` : ''}<div class="row mid" style="padding:0 14px 18px"><button class="big wht" data-a="turn:-1" ${i ? '' : 'disabled'}>${lab('上一步', 'back')}</button>${end ? `<button class="big" data-a="${goPrac(L)}">${lab(LS.q ? '开始闯关' : LS.sp != null ? '学完了' : '开始练习', 'play')}</button>` : `<button class="big sun" data-a="turn:1">${lab('下一步', 'next')}</button>`}</div></div>`);
  $$('.try button').forEach((b, k) => b.addEventListener('click', () => { // 讲解中间的小问题：不计分，答错可以再选
    const ok = k === right, m = ok ? `对了！${why}` : '再想一想，换一个试试。';
    b.classList.add(ok ? 'yes' : 'no'); ok ? sfx.ok() : sfx.no(); if (ok) $$('.try button').forEach(x => x.disabled = true);
    LS.tx = m; $('.teach p').innerHTML = fmt(m); auto(m);
  }));
  const nx = () => $('[data-a="turn:1"],[data-a^="prac"],[data-a="startQ"],.row [data-a^="stop:"]'), tb = $$('.try button'); ears(tb);
  auto(text, tb, () => opts || nx()?.classList.add('ready2')); hand(() => opts && !$('.try .yes') ? [tb[0], tb[tb.length - 1]] : [nx()], opts ? 9000 : 12000);
}
acts.read = () => sayAll([LS.tx, ...(kid(me) && hasZh(LS.card || '') ? [LS.card] : [])].map(t => ({ t })));

/* 动手学：每一步是一个活动，做完才亮“下一步” */
function handsOn(L, st, i) {
  const c = st[i], end = i === st.length - 1, first = LS.tx = c.text || c.say[0];
  show(`<div class="play hands" style="--sky:#fff3c4"><div class="bar"><button class="rnd" data-a="${LS.q ? 'daily' : LS.sp != null ? `stop:${LS.sp}` : 'learn'}" aria-label="返回">${icon('back')}</button><h2>${L[2]}</h2><div class="dots">${st.map((x, k) => `<i class="${k < i ? 'past' : k === i ? 'now' : ''}"></i>`).join('')}</div>${LGB()}<button class="rnd" data-a="read" aria-label="读出来">${icon('say')}</button></div>
  <div class="act"><b class="tag">${c.tag}</b><div class="stage"></div></div><div class="tip teach" aria-live="polite">${critter(me.av)}<p>${fmt(first)}</p></div><div class="row mid" style="padding:0 14px 18px"><button class="big wht" data-a="turn:-1" ${i ? '' : 'disabled'}>${lab('上一步', 'back')}</button><button class="big sun" id="go" data-a="${end ? goPrac(L) : 'turn:1'}" disabled>${end ? lab(LS.q ? '开始闯关' : LS.sp != null ? '学完了' : '开始练习', 'play') : lab('下一步', 'next')}</button></div></div>`);
  const talk = (t, good) => { LS.tx = t; $('.teach p').innerHTML = fmt(t); $('.teach').classList.toggle('good', !!good); auto(t); ears($$('.stage .row button')); };
  const done = t => { if (t) talk(t, true); $('#go').disabled = false; $('#go').classList.add('ready'); };
  LS.card = ''; ACT[c.k]($('.stage'), c, talk, done); const first2 = c.k === 'col' ? LS.tx : first, bs = c.k === 'guess' ? $$('.stage .row button') : []; ears(bs);
  auto(c.k === 'end' ? [first, ...c.list, LS.guess ? c.back : ''] : kid(me) && hasZh(LS.card) ? [first2, LS.card] : first2, bs);
  hand(() => !$('#go').disabled ? [$('#go')] : ({ guess: () => [bs[0], bs[bs.length - 1]], ten: () => [$('.pile .ap'), $('.ten span:empty')], split: () => [$$('.stage .rnd').pop()], ways: () => [$('.pickw button') || $('.who2 button:not(.sel)')], fill: () => [$('.stage .row button:not(:disabled)')], wrong: () => [$('.lines button'), $$('.lines button').pop()], cut: () => [$('.cuts button:not(.sel)')], sort: () => [$('.bins button')], build: () => [$('.mk button:not(:disabled)')], swap: () => [$('.mk button:not(:disabled)')], seg: () => [$('.mk .sun:not(:disabled)')], ...Object.fromEntries(['tile', 'take', 'time', 'ang', 'count'].map(k => [k, () => [$('.mk .sun:not(:disabled)')]])), part: () => [$('.part path')], digits: () => [$('.cols2 button')], spot: () => [$('.spot svg')] })[c.k]?.(), 4500);
}
const ACT = {
  // 先猜：没有对错，记下来，最后再回头看
  guess(el, c, talk, done) {
    el.innerHTML = `<div class="scene">${c.pic}</div><div class="row mid">${c.opts.map(o => `<button class="big">${fmt(o)}</button>`).join('')}</div>`;
    $$('.row button', el).forEach(b => b.onclick = () => { $$('.row button', el).forEach(x => x.classList.toggle('sel', x === b)); LS.guess = $('.x', b) ? $('.x', b).dataset.z : $('.ear', b) ? [...b.childNodes].slice(1).map(x => x.textContent).join('') : b.textContent; sfx.tap(); done(c.after); });
  },
  // 把 b 个苹果一个一个放进十格盒
  ten(el, { a, b }, talk, done) {
    let n = 0; el.innerHTML = `<div class="tens2">${[0, 1].map(f => `<div class="ten">${range(0, 9).map(i => `<span data-i="${f * 10 + i}">${f * 10 + i < a ? '<i class="ap"></i>' : ''}</span>`).join('')}</div>`).join('')}</div><div class="sumline"></div><div class="pile">${range(1, b).map(() => '<i class="ap blue"></i>').join('')}</div>`;
    const line = () => { const k = a + n; $('.sumline', el).textContent = k <= 10 ? `${a} + ${n} = ${k}` : `10 + ${k - 10} = ${k}`; }; line();
    const put = x => { x.remove(); const s = $(`[data-i="${a + n}"]`, el); n++; s.innerHTML = '<i class="ap blue pop"></i>'; line(); tone([420 + n * 50], .07);
      if (a + n === 10) { $('.ten', el).classList.add('full'); sfx.ok(); talk(n === b ? '满 10 个了！' : `满 10 个了！用掉了 ${n} 个，还剩 ${b - n} 个。把剩下的放到第二盒。`, true); }
      if (n === b) done(a + b > 10 ? `1 盒是 10 个，外面 ${a + b - 10} 个，一共 ${a + b} 个。你把 ${b} 分成了 ${10 - a} 和 ${a + b - 10}！` : `一共 ${a + b} 个。`); };
    $$('.pile .ap', el).forEach(x => { let sx, sy; // 能拖，也能点一下
      x.onpointerdown = e => { sx = e.clientX; sy = e.clientY; try { x.setPointerCapture(e.pointerId); } catch { } x.classList.add('held'); e.preventDefault(); };
      x.onpointermove = e => { if (sx != null) x.style.transform = `translate(${e.clientX - sx}px,${e.clientY - sy}px) scale(1.15)`; };
      x.onpointercancel = () => { sx = null; x.style.transform = ''; x.classList.remove('held'); };
      x.onpointerup = e => { if (sx == null) return; const far = Math.hypot(e.clientX - sx, e.clientY - sy) > 14, box = $('.tens2', el).getBoundingClientRect(), hit = e.clientY < box.bottom + 20 && e.clientY > box.top - 40; sx = null; if (!far || hit) put(x); else { x.style.transform = ''; x.classList.remove('held'); } };
    });
  },
  // 试一试把 b 怎么分，才能把 a 凑成整十
  split(el, { a, b }, talk, done) {
    let x = 1; const T = Math.ceil((a + 1) / 10) * 10, need = T - a, draw = () => {
      el.innerHTML = `<div class="spl"><div class="bub1">${a}</div><b>+</b><div class="tree"><div class="bub1 blue">${b}</div><svg viewBox="0 0 200 40"><path d="M90 0L40 40M110 0L160 40" stroke="#0c2350" stroke-width="5"/></svg><div class="row mid"><div class="bub1 blue">${x}</div><div class="bub1 blue">${b - x}</div></div></div></div><div class="row mid"><button class="rnd" ${x <= 1 ? 'disabled' : ''} aria-label="少分一个">${icon('minus')}</button><div class="sumline">${a} + ${x} = ${a + x}</div><button class="rnd" ${x >= b - 1 ? 'disabled' : ''} aria-label="多分一个">${icon('plus')}</button></div>`;
      const [m, p] = $$('.rnd', el); m.onclick = () => { x--; go(); }; p.onclick = () => { x++; go(); };
    }, go = () => { draw(); if (x === need) { sfx.ok(); $('.spl', el).classList.add('yes'); done(`${a} + ${x} 正好是 ${T}，还剩 ${b - x}。所以 ${a} + ${b} = ${T} + ${b - x} = ${a + b}。`); } else { sfx.tap(); talk(x < need ? `${a} + ${x} = ${a + x}，还不到 ${T}，再多分一个。` : `${a} + ${x} = ${a + x}，超过 ${T} 了，少分一个。`); } };
    draw();
  },
  // 两个小伙伴两种想法，都看过再选
  ways(el, c, talk, done) {
    const seen = new Set(), open = k => { seen.add(k); $$('.who2 button', el).forEach((b, j) => b.classList.toggle('sel', j === k)); $('.way', el).innerHTML = c.ways[k].pic; talk(c.ways[k].text + (seen.size === c.ways.length ? c.ask : '')); if (seen.size === c.ways.length && !$('.pickw', el)) { el.insertAdjacentHTML('beforeend', `<div class="row mid pickw"><b>${c.ask}</b>${c.ways.map((w, j) => `<button class="big">${w.n}的</button>`).join('')}</div>`); $$('.pickw button', el).forEach((b, j) => b.onclick = () => { $$('.pickw button', el).forEach(x => x.classList.toggle('sel', x === b)); sfx.ok(); done(c.ways[j].like); }); ears($$('.pickw button', el)); } };
    el.innerHTML = `<div class="who2">${c.ways.map(w => `<button>${critter(w.pet)}<b>${w.n}</b></button>`).join('')}</div><div class="way"></div>`;
    $$('.who2 button', el).forEach((b, k) => b.onclick = () => open(k)); $('.way', el).innerHTML = '<p class="tagline">先点一个小伙伴，听听怎么想。</p>';
  },
  // 一起做：依次填空，每空给几个数来选
  fill(el, c, talk, done) {
    let at = 0; const draw = () => { let k = 0; const pc = typeof c.pic === 'function' ? c.pic(at) : c.pic; el.innerHTML = `${pc ? `<div class="fpw"><div class="scene fp">${pc}</div><div class="fpr">` : ''}<div class="eqs">${c.rows.map(x => `<div>${fmt(x.replace(/□/g, () => { const j = k++; return j < at ? `【${c.ans[j]}】` : j === at ? '〔〕' : '〈〉'; }))}</div>`).join('')}</div>${at < c.ans.length ? `<div class="row mid">${c.opts[at].map(o => `<button class="big sun">${o}</button>`).join('')}</div>` : ''}${pc ? '</div></div>' : ''}`;
      $$('.row button', el).forEach(b => b.onclick = () => { if (b.textContent === String(c.ans[at])) { sfx.ok(); at++; draw(); at < c.ans.length ? talk(c.say[at]) : done(c.end); } else { sfx.no(); b.disabled = true; talk(c.hint[at]); } }); };
    draw();
  },
  // 找错误：点出错在哪一行
  wrong(el, c, talk, done) {
    el.innerHTML = `<div class="lines">${critter(c.pet)}<div>${c.rows.map(x => `<button>${fmt(x)}</button>`).join('')}</div></div>`;
    const bs = $$('.lines button', el); bs.forEach((b, k) => b.onclick = () => { if (k === c.bad) { bs.forEach(x => x.disabled = true); b.classList.add('bad'); b.insertAdjacentHTML('beforeend', `<em>${fmt(c.fix)}</em>`); sfx.ok(); done(c.why); } else { sfx.no(); talk(c.no[k] || '这一行没有错，再看看别的行。'); } });
  },
  // 把两条分数条切成一样大的小份
  cut(el, { a, b, story }, talk, done) {
    const F = [a, b], m = [1, 1], col = [RED, BLU]; let ok = false;
    el.innerHTML = F.map((f, k) => `<div class="cutrow"><div class="cb"></div><b class="lab"></b><div class="cuts"><small>每份再切成</small>${[1, 2, 3, 4, 5].map(x => `<button data-k="${k}" data-m="${x}">${x}</button>`).join('')}</div></div>`).join('');
    const draw = () => { const D = F.map((f, k) => f[1] * m[k]), eq = D[0] === D[1]; F.forEach(([n, d], k) => { const row = $$('.cutrow', el)[k];
      $('.cb', row).innerHTML = range(0, D[k] - 1).map(i => `<i style="background:${i < n * m[k] ? col[k] : '#fff'};${(i + 1) % m[k] ? 'border-right:2px dashed #0c235099' : 'border-right:4px solid #0c2350'}"></i>`).join('');
      $('.lab', row).innerHTML = fmt(m[k] > 1 ? `${n}/${d} = ${n * m[k]}/${D[k]}` : `${n}/${d}`); $$('.cuts button', row).forEach(x => x.classList.toggle('sel', +x.dataset.m === m[k])); });
      if (eq && !ok) { ok = true; const [x, y] = F.map((f, k) => f[0] * m[k]); sfx.ok(); $$('.cutrow', el).forEach(r => r.classList.add('same')); done(`两条都切成了 ${D[0]} 小份，每份一样大！${x} 份和 ${y} 份，${x > y ? '上面' : '下面'}多。所以 ${F[x > y ? 0 : 1].join('/')} 大。${story || ''}`); }
      return D; };
    draw(); $$('.cuts button', el).forEach(x => x.onclick = () => { if (ok) return; m[+x.dataset.k] = +x.dataset.m; sfx.tap(); const D = draw(); if (!ok) talk(`上面一共 ${D[0]} 小份，下面一共 ${D[1]} 小份。还不一样多，再切切看。`); });
  },
  // 分类：把卡片放进三个框
  sort(el, c, talk, done) {
    const frac = Array.isArray(c.items[0]) && typeof c.items[0][0] === 'number', half = ([n, d]) => 2 * n < d ? 0 : 2 * n === d ? 1 : 2; // 分数和一半比，或者 [文字, 第几个框, 为什么]
    const its = c.items.map(x => frac ? { t: x.join('/'), b: half(x), pic: vis.bars([[...x, YEL, ' ']]), yes: `对！${x[1]} 份的一半是 ${fix(x[1] / 2)} 份，${x[0]} 份${['不到一半', '正好一半', '超过一半'][half(x)]}。`, no: `看分母：一共 ${x[1]} 份，一半是 ${fix(x[1] / 2)} 份。它涂了 ${x[0]} 份。` } : { t: x[0], b: x[1], pic: x[3], yes: `对！${x[2]}`, no: x[2] });
    const card = pre => { LS.card = its[at].t; if (pre && kid(me) && hasZh(LS.card)) auto([pre, LS.card]); }; // 不认字的孩子，卡片上的字也要读
    let at = 0; const draw = () => { const x = its[at]; el.innerHTML = `<div class="bigcard">${x ? `${x.pic || ''}<b class="${x.pic && !frac ? (x.t ? '' : 'sr') : x.pic ? '' : x.t.length > 11 ? 'card1 lng' : 'card1'}">${fmt(x.t)}</b>` : '<b>全部分好了！</b>'}</div><div class="bins" style="grid-template-columns:repeat(${c.bins.length},1fr)">${c.bins.map((b, k) => `<button ${x ? '' : 'disabled'} data-t="${b}"><b>${b}</b><span>${its.slice(0, at).filter(p => p.b === k).map(p => !frac && p.pic ? `<q class="qp">${p.pic}</q>` : `<q class="${p.t.length > 11 ? 'lng' : ''}">${fmt(p.t)}</q>`).join('')}</span></button>`).join('')}</div>`; ears($$('.bins button', el));
      $$('.bins button', el).forEach((b, k) => b.onclick = () => { if (k === x.b) { sfx.ok(); at++; draw(); at < its.length ? (talk(x.yes), card(x.yes)) : done(x.yes + c.end); } else { sfx.no(); talk(x.no); } }); };
    draw(); card();
  },
  // 用条和单个的摆出一个数
  build(el, { n, t0 = 0, o0 = 0, end }, talk, done) {
    let t = t0, o = o0, ok = false; const bar = '<svg viewBox="0 0 28 60"><path d="M4 2h20v56H4z" fill="#0a6fd8"/><path d="M4 16h20M4 30h20M4 44h20" stroke="#fff" stroke-width="3"/></svg>', one = '<svg viewBox="0 0 28 60"><path d="M4 20h20v20H4z" fill="#ff5a3c"/></svg>';
    const draw = () => { el.innerHTML = `<b class="goal">${star(1, 34)}${n}</b><div class="scene">${vis.tens(t, o)}</div><div class="sumline">${t * 10 + o}</div><div class="row mid mk">${[[1, 0, bar, '放 1 条'], [0, 1, one, '放 1 个'], [-1, 0, bar, '拿走 1 条'], [0, -1, one, '拿走 1 个']].map(([a, b, s, l]) => `<button class="big ${a + b > 0 ? 'sun' : 'wht'}" data-d="${a},${b}" aria-label="${l}" ${ok || t + a < 0 || t + a > 9 || o + b < 0 ? 'disabled' : ''}>${icon(a + b > 0 ? 'plus' : 'minus')}${s}</button>`).join('')}</div>`;
      $$('.mk button', el).forEach(b => b.onclick = () => { const [a, d] = b.dataset.d.split(',').map(Number); t += a; o += d; sfx.tap(); let m = ''; if (o === 10) { if (t < 9) { o = 0; t++; m = '满 10 个，连成了 1 条！'; } else o = 9; } const v = t * 10 + o; ok = v === n; draw(); if (ok) { sfx.ok(); done(m + end); } else if (m) talk(m); else if (v > n && a + d > 0) talk(`${v} 比 ${n} 多了，拿走一些。`); }); };
    draw();
  },
  // 拆开 1 条，或者把 10 个连成 1 条，看看有几种样子
  swap(el, c, talk, done) {
    let { t, o } = c, ok = false; const seen = new Set(), V0 = t * 10 + o, cut = '<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="5"><circle cx="15" cy="46" r="8"/><circle cx="45" cy="46" r="8"/><path d="M20 40L44 6M40 40L16 6"/></svg>', tie = '<svg viewBox="0 0 60 60"><path d="M22 3h16v54H22z" fill="#0a6fd8"/><path d="M12 30h36" stroke="#ffc61a" stroke-width="9"/></svg>';
    const draw = () => { seen.add(t); if (c.goal ? t === c.goal[0] && o === c.goal[1] : seen.size >= c.need) ok = true; el.innerHTML = `<div class="scene">${vis.tens(t, o)}</div><div class="kinds">${[...seen].map(k => `<span class="${k === t ? 'now' : ''}">${k * 10} + ${V0 - k * 10} = ${V0}</span>`).join('')}</div><div class="row mid mk"><button class="big sun" aria-label="拆开 1 条" ${ok || t <= 1 || o > 12 ? 'disabled' : ''}>${cut}</button><button class="big sun" aria-label="连成 1 条" ${ok || o < 10 ? 'disabled' : ''}>${tie}</button></div>`;
      const [a, b] = $$('.mk button', el); a.onclick = () => { t--; o += 10; go(); }; b.onclick = () => { t++; o -= 10; go(); }; }, go = () => { const had = seen.has(t); draw(); sfx.tap(); if (ok) { sfx.ok(); done(c.end); } else talk(`${t} 条和 ${o} 个，还是 ${V0}。${had ? '' : '再找一种。'}`); };
    draw();
  },
  // 百格图：点格子，或者一条一格地加
  shade(el, { n, end }, talk, done) {
    let x = 0, ok = false; const dec = v => v % 10 ? (v / 100).toFixed(2) : v ? `${fix(v / 100)} = ${(v / 100).toFixed(2)}` : '0';
    const set = v => { if (ok) return; x = Math.max(0, Math.min(100, v)); sfx.tap(); ok = x === n; draw(); if (ok) { sfx.ok(); done(end); } };
    const draw = () => { el.innerHTML = `<div class="shd"><div class="scene">${vis.grid(x)}</div><div><div class="sumline">${fmt(`${x}/100`)} = ${dec(x)}</div><div class="mk2">${[[10, '加 1 条'], [1, '加 1 格'], [-10, '减 1 条'], [-1, '减 1 格']].map(([d, l]) => `<button class="big ${d > 0 ? 'sun' : 'wht'}" ${ok || x + d < 0 || x + d > 100 ? 'disabled' : ''}>${l}</button>`).join('')}</div></div></div>`;
      $$('.mk2 button', el).forEach((b, k) => b.onclick = () => set(x + [10, 1, -10, -1][k])); $$('rect', el).forEach((q, i) => q.addEventListener('click', () => set(i + 1))); };
    draw();
  },
  // 在数轴上点出一个数
  spot(el, { lo, hi, step, a, from = null, lab = x => x, end }, talk, done) {
    let v = from, ok = false; const n = Math.round((hi - lo) / step), draw = () => { el.innerHTML = `<div class="scene spot">${vis.line(lo, hi, step, v, [], lab)}</div>`;
      const s = $('svg', el); s.addEventListener('click', e => { if (ok) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()), k = Math.max(0, Math.min(n, Math.round((q.x - 40) / 720 * n))); v = fix(lo + k * step); ok = same(v, a); draw(); if (ok) { sfx.ok(); done(end); } else { sfx.no(); talk(v < a ? '还不到，再往右找一找。' : '过头了，往左找一找。'); } }); };
    draw();
  },
  // 一段一段接彩条：一个数是另一个的几倍，也用来换单位
  seg(el, { a, n, A, B, end }, talk, done) {
    let k = 1; const draw = () => { const ok = k === n; el.innerHTML = `<div class="scene">${vis.tape([[A, [[a, a, "#8cc4ff"]]], [B, range(1, k).map(() => [a, a, RED])]], a * (n + 1))}</div><div class="sumline">${k} × ${a} = ${k * a}</div><div class="row mid mk"><button class="big wht" ${ok || k < 2 ? 'disabled' : ''}>减一段</button><button class="big sun" ${ok || k > n ? 'disabled' : ''}>接一段</button></div>`;
      const [m, p] = $$('.mk button', el); m.onclick = () => { k--; go(); }; p.onclick = () => { k++; go(); }; ears([m, p]); }, go = () => { draw(); if (k === n) { sfx.ok(); done(end); } else { sfx.tap(); talk(`现在有 ${k} 段，一共是 ${k * a}。`); } };
    draw();
  },
  // 一份一份地涂：点一点，涂够 need 份。shape 是 pie、bar 或 tiles
  part(el, { n, need, shape = 'pie', wide = 1, lab, end }, talk, done) {
    let on = [], ok = false; const pic = () => shape === 'pie' ? vis.pie(n, 0) : V(660, 110, range(0, n * wide - 1).map(i => `<path d="M${10 + i * 630 / (n * wide) + Math.floor(i / n) * 8} 10h${630 / (n * wide)}v90h-${630 / (n * wide)}Z" fill="#fff" stroke="#0c2350" stroke-width="4"/>`).join(''));
    const draw = () => { el.innerHTML = `<div class="scene part">${pic()}</div><div class="sumline">${fmt(lab === 'n' ? String(on.length) : on.length ? `${on.length}/${n}` : '0')}</div>`; $$('.part path', el).forEach((q, i) => { if (on.includes(i)) q.setAttribute('fill', RED); q.addEventListener('click', () => { if (ok) return; on = on.includes(i) ? on.filter(x => x !== i) : [...on, i]; sfx.tap(); ok = on.length === need; draw(); if (ok) { sfx.ok(); done(end); } }); }); };
    draw();
  },
  // 用 n 块方砖拼长方形：试每一种行数，把能拼的都找出来
  tile(el, { n, rows, end }, talk, done) {
    const got = new Set(), all = rows.filter(x => n % x === 0); let r = 0; const draw = () => { el.innerHTML = `<div class="scene tl">${r && n % r === 0 ? vis.tiles(r, n / r) : r ? vis.tiles(r, Math.floor(n / r)) : vis.tiles(1, n)}</div><div class="kinds">${[...got].map(x => `<span class="${x === r ? 'now' : ''}">${x} × ${n / x} = ${n}</span>`).join('')}</div><div class="row mid mk">${rows.map(x => `<button class="big ${got.has(x) ? 'wht' : 'sun'}" ${got.size === all.length ? 'disabled' : ''}>${x} 行</button>`).join('')}</div>`; ears([]);
      $$('.mk button', el).forEach((b, i) => b.onclick = () => { r = rows[i]; const fit = n % r === 0; if (fit) got.add(r); draw(); if (got.size === all.length) { sfx.ok(); done(end); } else { fit ? sfx.tap() : sfx.no(); talk(fit ? `${r} 行，每行 ${n / r} 块，正好拼完。` : `拼不成 ${r} 行，会多出来几块。`); } }); };
    draw();
  },
  // 一部分一部分地拿走：从 n 里拿走几个 d，拿到不够为止
  take(el, { n, d, by, end }, talk, done) {
    let left = n; const log = []; const draw = () => { const fin = left < d; el.innerHTML = `<div class="eqs tk">${[`${n} ÷ ${d}`, ...log.map(k => `${k} × ${d} = ${k * d}`)].map(x => `<div>${x}</div>`).join('')}</div><div class="sumline">${n} − ${n - left} = ${left}</div><div class="row mid mk">${by.map(k => `<button class="big sun" ${fin ? 'disabled' : ''}>拿 ${k} 个 ${d}</button>`).join('')}</div>`;
      $$('.mk button', el).forEach((b, i) => b.onclick = () => { const k = by[i]; if (k * d > left) { sfx.no(); return talk('剩下的不够了，拿少一点。'); } left -= k * d; const j = log.length - 1; log[j] % 10 && k === 1 ? log[j]++ : log.push(k); draw(); if (left < d) { sfx.ok(); done(end); } else { sfx.tap(); talk(`还剩 ${left}。`); } }); };
    draw();
  },
  // 拨钟：走一小时、走半小时，拨到要的时间
  time(el, { from, to, end }, talk, done) {
    let t = from[0] * 60 + from[1]; const G = to[0] * 60 + to[1], f = v => { const h = Math.floor(v / 60) % 12 || 12; return [h, v % 60]; }, dig = ([h, m]) => `${h}:${String(m).padStart(2, '0')}`; const draw = () => { const [h, m] = f(t), ok = dig(f(t)) === dig(to); el.innerHTML = `<b class="goal">${star(1, 34)}${dig(to)}</b><div class="scene">${vis.clock(h, m)}</div><div class="sumline">${dig([h, m])}</div><div class="row mid mk">${['走半小时', '走 1 小时'].map(x => `<button class="big sun" ${ok ? 'disabled' : ''}>${x}</button>`).join('')}</div>`; ears($$('.mk button', el));
      $$('.mk button', el).forEach((b, i) => b.onclick = () => { t = (t + (i ? 60 : 30)) % 720; draw(); const [h, m] = f(t); if (t === G % 720) { sfx.ok(); done(end); } else { sfx.tap(); talk(`现在是 ${h} 点${m ? '半' : ''}。`); } }); };
    draw();
  },
  // 转一转：把角开到要的度数。b 是拼在后面的角，跟着一起变
  ang(el, { a0, a, sum, end }, talk, done) {
    let v = a0; const draw = () => { const ok = v === a; el.innerHTML = `<div class="scene">${vis.angle(v, sum ? sum - v : 0)}</div><div class="sumline">${sum ? `${v}° + ${sum - v}° = ${sum}°` : `${v}°`}</div><div class="row mid mk">${[-10, -5, 5, 10].map(d => `<button class="big ${d > 0 ? 'sun' : 'wht'}" ${ok || v + d < 5 || v + d > (sum || 185) - 5 ? 'disabled' : ''}>${d > 0 ? '+' : '−'} ${Math.abs(d)}°</button>`).join('')}</div>`;
      $$('.mk button', el).forEach((b, i) => b.onclick = () => { v += [-10, -5, 5, 10][i]; draw(); if (v === a) { sfx.ok(); done(end); } else sfx.tap(); }); };
    draw();
  },
  // 十格图：一个一个地添（t 比 a 大）或者拿走（t 比 a 小），直到剩 t 个
  count(el, { a, t, end }, talk, done) {
    let x = 0; const up = t > a, draw = () => { const v = up ? a + x : a - x, ok = v === t; el.innerHTML = `<b class="goal">${star(1, 34)}${t}</b><div class="scene">${up ? vis.ten(a, x) : vis.ten(Math.min(10, a), Math.max(0, a - 10), x)}</div><div class="sumline">${a} ${up ? '+' : '−'} ${x} = ${v}</div><div class="row mid mk"><button class="big sun" ${ok ? 'disabled' : ''}>${up ? '添 1 个' : '拿走 1 个'}</button></div>`; const b = $('.mk button', el); ears([b]);
      b.onclick = () => { x++; draw(); const v = up ? a + x : a - x; if (v === t) { sfx.ok(); done(end); } else { sfx.tap(); if (v === 10) talk(up ? '满 10 个了，接着添。' : '正好剩下 10 个，接着拿。'); } }; };
    draw();
  },
  // 上下对齐，点出最先分出大小的那一位
  digits(el, { us, a, b, end }, talk, done) {
    const at = a.findIndex((x, i) => x !== b[i]); el.innerHTML = `<div class="cols2">${us.map((u, i) => `<button><small>${u}</small><b>${a[i]}</b><b>${b[i]}</b></button>`).join('')}</div>`;
    const bs = $$('.cols2 button', el); bs.forEach((x, i) => x.onclick = () => { if (i === at) { bs.forEach((y, j) => { y.disabled = true; if (j < at) y.classList.add('same'); }); x.classList.add('hit'); sfx.ok(); done(end); } else { sfx.no(); if (i < at) x.classList.add('same'); talk(i < at ? '这一位是一样的，再往右看一位。' : '先看左边。左边的数字管的数更大。'); } });
  },
  // 竖式：从个位开始，一位一位填
  col(el, { a, b, op, end }, talk, done) {
    const A = String(a).split('').map(Number), B = String(b).padStart(A.length, '0').split('').map(Number), N = A.length, U = ['个', '十', '百', '千', '万'], add = op === '+', top = [...A], res = Array(N).fill(''), car = Array(N).fill(0); let i = N - 1, note = '';
    const name = k => U[N - 1 - k] + '位', prep = () => { note = ''; if (add) return `${name(i)}：${A[i]} + ${B[i]}${car[i] ? ' + 1' : ''}，这一位写几？`; if (top[i] < B[i]) { let k = i - 1; while (!top[k]) k--; top[k]--; for (let j = k + 1; j < i; j++) top[j] = 9; top[i] += 10; note = `${name(i)}不够减，从${name(k)}借 1。`; } return `${note}${name(i)}：${top[i]} − ${B[i]}，等于几？`; };
    const val = () => add ? A[i] + B[i] + car[i] : top[i] - B[i];
    const draw = () => { const row = (f, c = '') => `<div class="${c}">${range(0, N - 1).map(k => `<i class="${k === i ? 'now' : ''}">${f(k)}</i>`).join('')}</div>`, v = i >= 0 ? val() : 0, r = v % 10, o = i >= 0 ? shuffle([r, ...shuffle(range(0, 9).filter(x => x !== r && Math.abs(x - r) < 4)).slice(0, 2)]).sort((x, y) => x - y) : [];
      el.innerHTML = `<div class="colsum"><div class="sm">${row(k => add ? (car[k] ? '1' : '') : top[k] !== A[k] ? top[k] : '', 'car')}${row(k => !add && top[k] !== A[k] ? `<s>${A[k]}</s>` : A[k])}<div class="opr">${op}</div>${row(k => B[k])}${row(k => k === i ? '?' : res[k], 'res')}</div>${i >= 0 ? `<div class="row mid">${o.map(x => `<button class="big sun">${x}</button>`).join('')}</div>` : ''}</div>`;
      $$('.row button', el).forEach(q => q.onclick = () => { if (+q.textContent !== r) { sfx.no(); q.disabled = true; return talk(add ? `${A[i]} + ${B[i]}${car[i] ? ' + 1' : ''} = ${v}，${v > 9 ? '满 10 了，这里只写个位上的数。' : '再看看。'}` : `想一想：${B[i]} 加几等于 ${top[i]}？`); } sfx.ok(); const m = add && v > 9 ? `写 ${r}，向${name(i - 1)}进 1。` : ''; res[i] = r; if (add && v > 9 && i) car[i - 1] = 1; i--; if (i < 0) { draw(); done(end); } else { const t = prep(); draw(); talk(m + t); } }); };
    const t = prep(); draw(); LS.tx += t; $('.teach p').innerHTML = fmt(LS.tx);
  },
  // 小结：回头看开始时的猜想
  end(el, c, talk, done) { el.innerHTML = `<div class="sumup"><ol>${c.list.map(x => `<li>${fmt(x)}</li>`).join('')}</ol>${LS.guess ? `<p>${fmt(`开始时你猜：${LS.guess}。${c.back}`)}</p>` : ''}</div>`; done(); },
};
acts.prac = id => { const L = lessons().find(L => L[1] === id); S = { L, id: L[3], t: 1, i: 0, N: 5, first: 0, seen: [], hits: 0 }; round(); };
function learned() {
  const n = S.first, st = n >= 5 ? 3 : n >= 3 ? 2 : 1, k = 'L-' + S.L[1], got = n + (st > (me.st[k] || 0) ? 5 : 0) + (S.bonus || 0), ls = lessons(), nx = ls[ls.indexOf(S.L) + 1];
  me.st[k] = Math.max(me.st[k] || 0, st); reward(got); sfx.win(); confetti();
  const msg = ['再看一遍讲解，会更清楚。', '学得不错，再练一次就更熟了！', '这种题你学会了！'][st - 1]; say(msg);
  show(`<div class="fin">${critter(me.av)}<div class="row">${[1, 2, 3].map(i => star(i <= st, 76)).join('')}</div><h2>${msg}</h2><p>${S.L[2]}：一次答对 ${n} / 5，得到 ${coin} ${got}</p><div class="row mid">${nx && known(me)(nx) && st > 1 ? `<button class="big" data-a="lesson:${nx[1]}">${lab('学下一课', 'next')}</button>` : `<button class="big" data-a="lesson:${S.L[1]}">${lab('再看讲解', 'book')}</button>`}<button class="big sun" data-a="prac:${S.L[1]}">${lab('再练一次', 'redo')}</button><button class="big wht" data-a="learn">${lab('返回', 'back')}</button></div></div>`);
}

/* ---------- 每日寻宝：每人每天固定一套，第二天换新 ---------- */
// 五关，最后打怪兽。每关备 SLOT 道题，实际做几道，进关时按剩下的时间和孩子的速度来定
const STOPS = ['frog', 'abacus', 'scale', 'dial', 'boss'], SLOT = 14;
const PACE = p => p.pace || (p.g < 3 ? 35 : 45); // 每道题大约几秒；没有记录时先用估计的数
// DAY 是正在做的那一天，平时就是今天；从日历里可以换到以前。REDO 是正在重练的那一天，重练不改原来的成绩
let DAY = null, REDO = null;
// 一天可以做很多次：第 1 次的编号就是日期，第 2 次起是“日期.02”这样，成绩、宝箱、日历都按编号各记各的。me.rk 是今天正在做的那一次
const dayOf = k => String(k).split('.')[0], isNow = k => dayOf(k) === today(), roundNo = k => +(String(k).split('.')[1] || 1);
const roundsOf = (p, day) => Object.keys(p.dp).filter(k => dayOf(k) === day).sort((a, b) => dayN(a) - dayN(b));
const nowKey = p => p.rk && isNow(p.rk) ? p.rk : today();
const minOf = (p, day) => roundsOf(p, day).reduce((a, k) => a + (p.mn[k] || 0), 0); // 这一天的加时一共几分钟，不封顶
const theDay = () => DAY || nowKey(me);
acts.more = () => { // 再来一次：上一次的宝箱开了，才开始新的一次
  DAY = REDO = null; if (dayDone()) { if (upBox()) return acts.openBox(); me.rk = `${today()}.${String(roundNo(roundsOf(me, today()).pop()) + 1).padStart(2, '0')}`; touch(me); } acts.daily();
};
const dayDone = () => theDay() in me.dp && REDO !== theDay();
const prize = () => isNow(theDay()) || (MAKEUP && REDO !== theDay()); // 这一天有没有宝箱
// 当天重新闯关，宝箱按当天最好的一次算，只升不降；upBox 是还没打开的（或者可以升档的）宝箱
const wonMin = (k, p = me) => { const q = p.dq?.[k], e = q?.re; return Math.max(p.mn[k] || 0, tierMin(q ? (q.n ? q.f / q.n : 0) : p.dp[k] / 10), e?.n && (e.on || today()) === dayOf(k) ? tierMin(e.f / e.n) : 0); };
const upBox = () => theDay() in me.dp && prize() && wonMin(theDay()) > (me.mn[theDay()] || 0);
const keyOf = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
function streak() { // 连续完成的天数；今天还没做时从昨天算起
  const d = new Date(); let n = 0;
  if (!(keyOf(d) in me.dp)) d.setDate(d.getDate() - 1);
  while (keyOf(d) in me.dp) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function dailySet(key, g, u, m, z) { // 用日期和选手当种子出题，同一天重开还是同一套
  let h = 2166136261; for (const c of `${key}|${me.id}|${g}|${u}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const real = Math.random;
  Math.random = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try {
    const u0 = u, LS = (LESSONS[g] || []).filter(L => z || !/w$/.test(L[1])), seen = new Set(), out = [], all = LS.filter(L => L[0] <= u), cur = shuffle(all.filter(L => L[0] === u)), old = shuffle(all.filter(L => L[0] < u)); let turn = 0;
    const sig = d => d.q + (d.a ?? d.n ?? '') + (d.fig || '') + (d.items ? d.items.map(x => x.s) : '');
    const add = (id, t, L) => { let d, k = 0; do { d = L ? { ...lgen(L), u: L[0] } : gen(id, g, t, u); } while (seen.has(sig(d)) && ++k < 40); // 这一课的题都出过了：正在学的单元隔 20 道以上可以再练一次，别的就换一课学过的
      if (L && k >= 40 && !(m && L[0] === m.u && out.length - out.map(x => sig(x.d)).lastIndexOf(sig(d)) > 20)) for (const o of shuffle(LS.filter(o => o !== L && o[0] <= u)).slice(0, 4)) { const e = { ...lgen(o), u: o[0] }; if (!seen.has(sig(e))) { d = e; id = o[3]; L = o; break; } }
      seen.add(sig(d)); out.push({ id, d, L }); };
    const lesson = () => { const a = turn++ % 2 && old.length ? old : cur.length ? cur : old, L = a.shift(); if (!L) return add('boss', 2); a.push(L); add(L[3], 1, L); }; // 正在学的单元和学过的轮着来
    // 应用题每关一两道；最近错得多的题型（z.w，当天开始时定好）再多放几道
    const mixIn = () => {
      if (!z) return; const top = !m ? u0 : m.ch || (m.d >= 2 && !m.P.some(Boolean)) ? m.u : m.u - 1, stories = shuffle((STORIES[g] || []).filter(L => L[0] <= top)), near = stories.filter(L => L[0] >= top - 1), far = stories.filter(L => L[0] < top - 1), turns = []; while (near.length || far.length) turns.push(...near.splice(0, 1), ...far.splice(0, 1));
      const put = (i, id, L) => { let d, k = 0; do d = L ? { ...lgen(L), u: L[0] } : gen(id, g, 2, top); while (seen.has(sig(d)) && ++k < 30); if (k >= 30) return; seen.add(sig(d)); out[i] = { id, d, L }; };
      let a = 0, b = 0; const w = z.w.map(k => [k.slice(2), [...(LESSONS[g] || []), ...(STORIES[g] || [])].find(L => 'L-' + L[1] === k)]);
      STOPS.forEach((_, k) => { const at = k * SLOT, L = m?.P[k];
        for (const j of k === 4 ? [3, 5] : [L ? 4 : 3]) if (turns.length) put(at + j, 'boss', turns[a++ % turns.length]);
        if (k < 4 && w.length) for (const j of L ? [6] : m?.ch ? [5] : [1, 5]) { const [id, x] = w[b++ % w.length]; put(at + j, x ? x[3] : id, x); } });
    };
    if (m) { // 学新单元的日子：新课学到哪里，就只考到哪里，其余是以前学过的
      const mine = LS.filter(L => L[0] === m.u && m.t.includes(L[1])), bu = m.ch ? m.u : m.u - 1; let a = 0, b = 0;
      const oldL = shuffle(LS.filter(L => L[0] < m.u)), one = L => add(L[3], 1, L), fresh1 = () => mine.length ? one(mine[a++ % mine.length]) : one(oldL[b++ % oldL.length]);
      STOPS.forEach((id, k) => {
        const L = LS.find(L => L[1] === m.P[k]), G = (i, t) => { u = bu; add(i, t); }; if (L) mine.push(L);
        for (let j = 0; j < SLOT; j++) {
          if (L) j < 4 || j % 2 || mine.length < 2 ? one(L) : fresh1();
          else if (k === 4) j % 2 ? fresh1() : G('boss', j < 4 ? 2 : 3);
          else if (j % 2 === 0) fresh1();
          else if (j % 4 === 1) G(id, j < 5 ? 1 : 2);
          else j % 8 === 3 && oldL.length ? one(oldL[b++ % oldL.length]) : G('boss', 2);
        }
      });
      mixIn(); return out;
    }
    STOPS.forEach((id, k) => { // 每关以一种玩法为主，中间换着来；越往后越难
      const x = ['bubble', ...STOPS.slice(0, 4)].filter(m => m !== id), o = n => x[(k + n) % x.length];
      const plan = k === 4 ? [1, 1, 2, 2, 2, 3, 2, 2, 3, 1, 2, 3, 2, 3].map(t => ['boss', t]) : [[id, 1], 0, [id, 2], [o(0), 1], 0, ['boss', 2], [id, 2], 0, [o(1), 2], ['boss', 2], [id, 3], 0, [o(2), 1], ['boss', 3]];
      plan.forEach(p => p ? add(...p) : lesson());
    });
    mixIn(); return out;
  } finally { Math.random = real; }
}
// 做到哪里：今天的记在 me.dl，补做和重练记在 me.pr[日期]。d 日期，g u 年级单元，k 第几关，i 题号，n 每关几题，a 做了几题，f 一次答对几题，s 用了几秒，x 没有一次答对的题
const progOf = (p, k) => { const re = k in p.dp, a = p.dl?.d === k && !re ? p.dl : p.pr?.[k]; return a?.n && a.g === p.g && !!a.re === re ? a : null; };
const dlNow = () => progOf(me, theDay());
function keepDaily() {
  const o = { d: S.day, g: S.g, u: S.u, k: S.k, i: S.i, n: S.n, a: S.a, f: S.first, s: S.s, x: S.x, c: S.combo || 0, w: S.w, ...(S.z ? { z: S.z } : {}), b: S.b, ok: S.ok, ...(S.m ? { m: S.m, T: S.T, li: S.li } : {}), ...(S.re ? { re: 1, v: S.v } : {}) }, l = me.dl;
  me.pr = { ...me.pr }; if (l?.n && !isNow(l.d) && !(l.d in me.dp)) me.pr[l.d] ||= l; // 昨天没做完的留着，以后还能接着做
  if (isNow(S.day) && !S.re) me.dl = o; else { me.pr[S.day] = o; if (l?.d === S.day) delete me.dl; }
  for (const k of Object.keys(me.pr).sort((a, b) => dayN(b) - dayN(a)).slice(40)) delete me.pr[k];
  touch(me);
}
const missIn = (k, x) => x.filter(i => Math.floor(i / SLOT) === k).length;
const stopStars = (k, x) => [3, 2, 2][missIn(k, x)] || 1;
const hearts = () => [1, 2, 3].map(k => heart(k <= 3 - missIn(S.k, S.x))).join('');
const rate = () => S.a ? S.first / S.a : 1;
const tierMin = r => TIERS.filter(t => r >= t[0] - 1e-9).pop()[1];
// 一道题做完时记时间：离开很久的不算，也用来估计孩子的速度
function clock2() { if (!S.t0) return; const t = Math.min(120, (Date.now() - S.t0) / 1000 + 1.2); S.t0 = 0; if (S.daily) { S.s += t; me.pace = Math.max(8, PACE(me) * .88 + t * .12); } }
function dailyStep() { // 出下一题之前：时间到了或 5 关都过了就开宝箱，过了一关就回到路线图
  if (S.s >= CAP) { dailyDone(true); return true; }
  if (S.i - S.k * SLOT >= S.n[S.k]) { const id = S.m?.P[S.k]; if (id) me.st['L-' + id] = Math.max(me.st['L-' + id] || 0, stopStars(S.k, S.x)); S.k++; S.i = S.k * SLOT; if (S.k >= STOPS.length) { dailyDone(); return true; } keepDaily(); sfx.win(); acts.daily(S.k); return true; }
  keepDaily(); return false;
}
const chest = open => `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M12 46H108V88Q108 94 102 94H18Q12 94 12 88Z" fill="#b8692a" stroke="#6b3410" stroke-width="5"/>${open ? '<path d="M14 40Q18 8 60 8T106 40Z" fill="#8a4a18" stroke="#6b3410" stroke-width="5"/><path d="M20 46Q40 24 60 34T100 46Z" fill="#ffc61a"/>' : '<path d="M12 46Q12 14 42 14H78Q108 14 108 46Z" fill="#d6843a" stroke="#6b3410" stroke-width="5"/>'}<rect x="50" y="40" width="20" height="24" rx="5" fill="#ffc61a" stroke="#6b3410" stroke-width="4"/></svg>`;
// 今天的闯关路线：过一关开一关，走到最后开宝箱
// 一关里一次答对几题：重做过这一关，就按最好的一次
const okAt = (r, k) => r.b?.[k] ?? r.n[k] - missIn(k, r.x);
const starsAt = (r, k) => r.n[k] ? [3, 2, 2][r.n[k] - okAt(r, k)] || 1 : 0;
function trail(at, dl, done, got, m) {
  return `<div class="trail">${STOPS.map((id, k) => { const past = done || k < at, now = !done && k === at, st = done ? (me.dq?.[theDay()]?.st || [])[k] : past && dl ? starsAt(dl, k) : 0; return `<div class="stop ${past ? 'past' : now ? 'now' : 'lock'}">${now ? `<button data-a="dailyGo" aria-label="开始第 ${k + 1} 关">${island(id)}<i>${critter(me.av)}</i></button>` : past && st ? `<button data-a="stopIn:${k}" aria-label="第 ${k + 1} 关，点开可以重做">${island(id)}<em class="rdo">${icon('redo')}</em></button>` : `<div>${island(id)}</div>`}<b>${kid(me) ? k + 1 : `第 ${k + 1} 关`}</b><span>${!past && !done && m?.P[k] ? `<em class="newl">${icon('book')}${kid(me) ? '' : '新课'}</em>` : st ? [1, 2, 3].map(i => star(i <= st, 20)).join('') : kid(me) ? '&nbsp;' : past ? '通过' : now ? '出发' : '还没开'}</span></div>`; }).join('')}${prize() ? '' : `<div class="stop"><div>${star(1, 90)}</div><b>${kid(me) ? '' : '终点'}</b><span>&nbsp;</span></div></div>`}`.concat(!prize() ? '' : `<div class="stop ${got ? 'past' : done ? 'now' : 'lock'}">${done && !got ? `<button class="shake" data-a="openBox" aria-label="打开宝箱">${chest(false)}</button>` : `<div>${chest(!!got)}</div>`}<b>${kid(me) ? '' : '宝箱'}</b><span>${got ? `加时 ${got} 分钟` : done && !kid(me) ? '点我打开' : '&nbsp;'}</span></div></div>`);
}
// 三档宝箱的进度条：现在在哪一档，再连对几题能升一档
function meter(f, a, left) {
  const r = a ? f / a : 1, i = TIERS.findLastIndex ? TIERS.findLastIndex(t => r >= t[0] - 1e-9) : TIERS.filter(t => r >= t[0] - 1e-9).length - 1, nx = TIERS[i + 1], to = nx ? nx[0] : 1, w = (i + (r - TIERS[i][0]) / (to - TIERS[i][0])) / TIERS.length;
  let m = 0; if (nx) while (m < 99 && (f + m) / (a + m) < nx[0] - 1e-9) m++;
  const can = nx && m <= Math.min(left, 12), K = kid(me);
  const t = !a ? '一次答对越多，宝箱加时越长' : can ? `再连对 ${m} 题，宝箱升到 ${nx[1]} 分钟` : `现在是 ${TIERS[i][1]} 分钟，守住它！`;
  return { t, html: `<div class="meter" role="img" aria-label="${t}"><div class="mt"><i style="width:${a ? w * 100 : 0}%"></i></div>${TIERS.map(([, n], j) => `<div class="mc ${a && j === i ? 'on' : ''}">${chest(false)}<b>${n}<small>${K ? '' : ' 分钟'}</small></b></div>`).join('')}</div>${K ? (a && can ? `<div class="up">${m > 6 ? `${star(1, 30)}<b>× ${m}</b>` : star(1, 30).repeat(m)}${icon('next')}<span>${chest(false)}</span><b>${nx[1]}</b></div>` : '') : `<p>${t}</p>`}` };
}
const mnRecent = p => [...new Set(Object.keys(p.mn).sort((a, b) => dayN(b) - dayN(a)).map(dayOf))].slice(0, 14).map(day => { const [, m, d] = day.split('-'), ks = Object.keys(p.mn).filter(k => dayOf(k) === day); return `<span>${+m}月${+d}日　${ks.reduce((a, k) => a + +p.mn[k], 0)} 分钟${ks.length > 1 ? `（${ks.length} 次）` : ''}</span>`; }).join('');
// 新单元走到第几次：前面是学和练，最后一格是挑战
const cycBar = (c, u) => `<div class="cyc" role="img" aria-label="第 ${u} 单元，${CYCLE} 次里的第 ${c + 1} 次"><b>${kid(me) ? '' : `新单元　${UNITS[me.g][u - 1]}`}</b>${range(0, CYCLE - 1).map(i => `<i class="${i < c ? 'past' : i === c ? 'on' : ''}">${i === CYCLE - 1 ? star(1, 24) : icon(i ? 'pen' : 'book')}${kid(me) ? '' : i === CYCLE - 1 ? '挑战' : i ? '练' : '学'}</i>`).join('')}</div>`;
const dayWord = m => !m ? '' : m.ch ? (kid(me) ? '单元挑战！看清楚再选，闯过就升级' : `单元挑战！一次答对 ${PASS * 100}% 就升级`) : m.d === 1 && !m.t.length ? `${roundNo(theDay()) > 1 ? '这次' : '今天'}学新单元：${UNITS[me.g][m.u - 1]}` : m.P.some(Boolean) ? `接着学：${UNITS[me.g][m.u - 1]}` : `多练一练：${UNITS[me.g][m.u - 1]}`;
acts.daily = won => {
  hush(); const K = kid(me), done = dayDone(), box = prize(), dl = dlNow(), n = streak(), at = dl ? dl.k : 0, i = dl ? dl.a : 0, [, m, d] = dayOf(theDay()).split('-'), no = roundNo(theDay()), sum = minOf(me, dayOf(theDay())), just = typeof won === 'number', got = me.mn[theDay()], up = done && upBox(), q = me.dq?.[theDay()], isT = isNow(theDay()), m1 = dl ? dl.m : isT && !REDO ? dayPlan(me) : null;
  const left = Math.max(1, Math.round((GOAL - (dl?.s || 0)) / 60)), M = meter(dl?.f || 0, i, (GOAL - (dl?.s || 0)) / PACE(me));
  const past = REDO === theDay() ? (box ? '重闯' : '重练') : !isNow(theDay()) ? '补做' : '', head = done && !box ? `${m}月${d}日的寻宝已经完成` : done ? (up && got ? '成绩更好了，宝箱要升级！点开看看' : got ? (sum > got ? `今天做了 ${roundsOf(me, dayOf(theDay())).length} 次，加时一共 ${sum} 分钟！` : `今天的宝箱：iPad 加时 ${got} 分钟！`) : '闯关完成，点宝箱打开它！') : just ? `第 ${won} 关通过！${missIn(won - 1, dl.x) ? '继续加油！' : '全部一次答对！'}` : i ? `接着闯第 ${at + 1} 关` : past ? `${past} ${m}月${d}日的寻宝` : m1 && !done ? dayWord(m1) : '闯过 5 关，打开今天的宝箱！', tm = done && isT && !up ? dayPlan(me) : null, tmw = tm ? '下次' + dayWord(tm).replace(/^(今天|这次)/, '') : '', more = done && isT && !up && !DAY;
  show(`<div class="map quest"><div class="bar"><button class="rnd" data-a="${past ? 'cal' : OLD ? 'map' : 'home'}" aria-label="返回">${icon('back')}</button><button class="me" data-a="cal" aria-label="打开日历，${m}月${d}日">${critter(me.av)}<span>${esc(me.name)}</span><span class="date">${icon('cal')}${m}月${d}日</span></button>${no > 1 ? `<div class="purse rdno">第 ${no} 次</div>` : ''}<div class="grow"></div>${LGB()}${n > 1 && !K ? `<div class="purse">连续 ${n} 天</div>` : ''}<div class="purse">${coin} ${purse(me)}</div></div>
  <div class="qh">${m1 && !done && !m1.re ? cycBar(Math.min(m1.d, CYCLE) - 1, m1.u) : tm ? cycBar(Math.min(tm.d, CYCLE) - 1, tm.u) : ''}<h2>${head}</h2>${done ? `<p>${q ? `做了 ${q.n} 题，一次答对 ${q.f} 题。` : `一次答对 ${me.dp[theDay()]} 题。`}${tmw ? `${tmw}。` : got && !up ? '再来一次，还有新宝箱。' : ''}</p>` : (box ? M.html : '') + (past && !box && !K ? `<p>${past}只记成绩和星星，不加时。</p>` : '') + (K ? '' : `<p>大约还要 ${left} 分钟，中途退出也能接着玩。</p>`)}</div>${trail(at, dl, done, up ? 0 : got, m1)}
  <div class="row mid">${done ? (!up ? (more ? `<button class="big sun" data-a="more">${lab('再来一次', 'play')}</button><button class="big wht" data-a="home">${lab('今天到这里', 'ok')}</button>` : '') : `<button class="big sun" data-a="openBox">${lab('打开宝箱', 'play')}</button>`) : `<button class="big sun" data-a="dailyGo">${lab(`${i ? '闯' : '开始'}第 ${at + 1} 关`, 'play')}</button>`}${lessons().length ? `<button class="big" data-a="learn">${K ? icon('book') : ''}学一学</button>` : ''}<button class="big wht" data-a="pets">${K ? icon('gem') + '<span class="sr">我的收藏</span>' : '我的收藏'}</button></div></div>`, () => acts.daily());
  if (just) confetti();
  auto([/\d月/.test(head) ? (done ? '已完成' : '去寻宝') : done && got && !up && sum > got ? `今天一共 ${sum} 分钟！` : head, tmw, done || !box ? '' : M.t, more ? '还想学，就再来一次。累了，就到这里。' : '']); if (!done || up) hand(() => [$('.row .big.sun')], just || !i ? 4000 : 6000);
};
const listOf = (day, r) => { const l = dailySet(day + (r.v ? '#' + r.v : ''), r.g, r.u, r.m, r.z); (r.w || []).forEach((w, j) => { l[4 * SLOT + j * 2] = { id: 'boss', d: w, back: true }; }); return l; };
acts.dailyGo = () => {
  if (dayDone()) return acts.daily();
  // w：以前算错的题，最多 3 道，今天在怪兽关再战一次；开始时选好，当天不变
  const dl = dlNow() || { d: theDay(), re: REDO === theDay(), v: REDO === theDay() ? (me.dq?.[REDO]?.rn || 0) + 1 : 0, g: me.g, u: unit(me), k: 0, i: 0, n: [], a: 0, f: 0, s: 0, x: [], c: 0, z: { w: weakOf(me).slice(0, 3) }, w: REDO ? [] : wrongOf(me).slice(0, 3), m: REDO ? again(me.dq?.[REDO]?.m) : isNow(theDay()) ? dayPlan(me) : null }, list = listOf(dl.d, dl), n = [...dl.n];
  S = { daily: true, day: dl.d, re: !!dl.re, v: dl.v || 0, g: dl.g, u: dl.u, w: dl.w, z: dl.z, b: { ...dl.b }, ok: [...(dl.ok || [])], m: dl.m || null, T: [...(dl.T || [])], li: dl.li || 0, list, t: 1, k: dl.k, i: dl.i, n, a: dl.a, s: dl.s, first: dl.f, x: [...dl.x], combo: dl.c || 0, seen: [], spec: MONSTERS[(Number(dayOf(dl.d).split('-')[2]) + roundNo(dl.d) - 1 + dl.k) % MONSTERS.length] };
  const L = S.m && !S.T.includes(S.k) && lessons().find(L => L[1] === S.m.P[S.k]);
  if (!L) return startStop();
  LS = { L, i: Math.min(S.li, L[5].length - 1), q: 1, t0: Date.now() }; keepDaily(); slide(); // 这一关先上新课
};
// 重新闯关不再上课，只换一套题；考的范围和当天一样
const again = m => m ? { ...m, re: 1, t: LESSONS[me.g].filter(L => L[0] === m.u && known(me)(L)).map(L => L[1]), P: [null, null, null, null, null] } : null;
function startStop() {
  const k = S.k, a = k * SLOT, boss = (p, q) => S.list.slice(p, q).filter(q => q.id === 'boss').length, wait = S.m ? S.m.P.filter((x, j) => x && j > k).length * 200 : 0; // 后面还有新课，就先留出上课的时间
  if (!S.n[k]) S.n[k] = Math.max(3, Math.min(SLOT, Math.round((GOAL - S.s - wait) / (STOPS.length - k) / PACE(me))));
  S.hp = boss(a, a + S.n[k]) || 1; S.hits = boss(a, S.i); round();
}
acts.startQ = () => {
  lessonTime(); S.T.push(S.k); S.li = 0; const c = cyc(me), id = S.m.P[S.k];
  if (c && c.u === S.m.u && !c.t.includes(id)) me.cy = { ...c, t: [...c.t, id] };
  startStop();
};
const missText = ({ id, d }) => id === 'boss' ? solved(d) : id === 'pick' ? `${d.q} ${d.ans}` : id === 'scale' ? d.ans : `${d.q}${d.ans ? `　答案：${d.ans}` : ''}`;
// 做完一天，新单元往前走一天；挑战过了就升级，没过就再练一天。当天重新闯关过了也算
// 5 关都闯到才算一次；挑战还要新单元自己的题也到 PASS，不能靠以前学过的题过关。r 是每关做了几题、哪些没答对
const whole = r => STOPS.every((_, k) => r.n[k] > 0);
function newOf(r, list, u) {
  let n = 0, f = 0;
  STOPS.forEach((_, k) => { const at = range(k * SLOT, k * SLOT + (r.n[k] || 0) - 1).filter(i => (list[i]?.L?.[0] ?? list[i]?.d?.u) === u), miss = at.filter(i => r.x.includes(i)).length, up = r.b?.[k] != null ? Math.max(0, r.b[k] - (r.n[k] - missIn(k, r.x))) : 0; n += at.length; f += at.length - Math.max(0, miss - up); });
  return { n, f, ok: !n || f / n >= PASS - 1e-9 };
}
function stepUp(r, list) {
  const m = S.m, c = cyc(me); if (!m || !c || c.u !== m.u) return;
  S.part = !whole(r); S.nu = m.ch ? newOf(r, list, m.u) : null; if (S.part) return;
  const ok = m.ch && rate() >= PASS - 1e-9 && S.nu.ok; if (S.re ? !ok || !isNow(S.day) : c.s + 1 !== m.d) return;
  if (ok) { me.u = m.u; delete me.cy; S.up = m.u; me.dq[S.day].m = { u: m.u, d: m.d, ch: 1, up: 1 }; }
  else me.cy = { ...c, s: m.ch ? Math.max(0, CYCLE - 2) : c.s + 1 };
}
acts.upOk = () => S.fin();
function dailyDone(early) {
  dayEnd(early); lvShow();
}
function lvShow() {
  if (!S.up) return S.fin();
  const name = UNITS[me.g][S.up - 1], nx = cyc(me), t = `升级了！第 ${S.up} 单元“${name}”学会了！`;
  show(`<div class="fin lvup"><div class="row">${[1, 2, 3].map(() => star(1, 76)).join('')}</div><h1>升级了！</h1>${critter(me.av)}<h2>第 ${S.up} 单元“${name}”学会了！</h2>${nx ? `<p>下一个新单元：${UNITS[me.g][nx.u - 1]}</p>` : '<p>这个年级的单元都学完了，以后混合复习。</p>'}<button class="big sun" data-a="upOk">${lab(S.Q && !upBox() ? '好的' : '去看宝箱', 'play')}</button></div>`);
  sfx.win(); confetti(); auto(t); hand(() => [$('.big.sun')], 3500);
}
function dayEnd(early) { // 成绩先存好，再等孩子点开宝箱
  const box = prize(), sc = { n: S.a, f: S.first, s: Math.round(S.s), on: today() }; me.pr = { ...me.pr }; delete me.pr[S.day];
  const did = { n: STOPS.map((_, k) => k < S.k ? S.n[k] || 0 : k === S.k ? Math.max(0, Math.min(S.n[k] || 0, S.i - k * SLOT)) : 0), x: S.x, b: S.b };
  if (S.re) { const q = me.dq?.[S.day], b = q?.re; me.dq = { ...me.dq, [S.day]: { ...(q || { n: 10, f: me.dp[S.day], old: 1 }), re: b && b.f / b.n > sc.f / sc.n ? b : sc, rn: S.v } }; stepUp(did, S.list); REDO = null; reward(S.first); }
  else if (!(S.day in me.dp)) {
    me.dp[S.day] = S.first; me.lx = { d: S.day, L: [...new Set(S.x.map(i => S.list[i].L?.[1]).filter(Boolean))] };
    const rec = { g: S.g, u: S.u, m: S.m, n: did.n, x: S.x, w: S.w, ...(S.z ? { z: S.z } : {}), b: S.b, ok: S.ok };
    me.dq = { ...me.dq, [S.day]: { r: rec, n: S.a, f: S.first, s: Math.round(S.s), st: STOPS.map((_, k) => starsAt(rec, k)), w: S.x.slice(0, 12).map(i => missText(S.list[i])), ...(S.m ? { m: { u: S.m.u, d: S.m.d, ch: S.m.ch } } : {}) } }; for (const k of Object.keys(me.dq).filter(k => me.dq[k].r).sort((a, b) => dayN(b) - dayN(a)).slice(60)) delete me.dq[k].r; stepUp(did, S.list);
    reward(S.first + 10 + (S.bonus || 0));
  }
  const low = S.m?.ch && !S.up ? (kid(me) ? '差一点点！再练一次，马上就能升级！' : `单元挑战要一次答对 ${PASS * 100}%，再练一次，马上就能升级！`) : '';
  const why = !S.m || S.up || kid(me) ? '' : S.part ? '这次没闯完 5 关，新单元先停在这一步，下次接着来。' : S.nu && !S.nu.ok ? `新单元的题一次答对 ${S.nu.f} / ${S.nu.n}，还要再练一练。` : '';
  S.fin = () => {
  if (!box || (S.re && !upBox())) { // 没有宝箱，或者这次没有升档：只看成绩
    const st = tierMin(rate()) === TIERS[TIERS.length - 1][1] ? 3 : rate() >= TIERS[1][0] ? 2 : 1, t = `${S.re ? '重练' : '补做'}完成！一次答对 ${S.first} 题。`; REDO = null;
    show(`<div class="fin">${critter(me.av)}<div class="row">${[1, 2, 3].map(i => star(i <= st, 76)).join('')}</div><h2>${t}</h2><p>一共 ${S.a} 题${box ? `。宝箱按最好的成绩算，还是 ${me.mn[S.day]} 分钟` : ''}</p><button class="big wht" data-a="cal">${lab('回日历', 'cal')}</button></div>`); sfx.win(); confetti(); return auto([t, box ? `宝箱还是 ${me.mn[S.day]} 分钟。` : '']);
  }
  const t = early ? '这次的时间到了，宝箱等你来开！' : '5 关都闯过了，点宝箱打开它！';
  show(`<div class="fin"><h1>${early ? '这次的时间到了！' : '5 关都闯过了！'}</h1><button class="box3 shake" data-a="openBox" aria-label="打开宝箱">${chest(false)}</button><h2>点宝箱打开它</h2>${why || low ? `<p>${why || low}</p>` : ''}</div>`, () => acts.daily());
  sfx.win(); confetti(); auto([t, low]); hand(() => [$('.box3')], 3000);
  };
}
/* 一关一关、一题一题地重做 */
let SPB = 'daily'; // 从路线图还是日历进来的
// 这一天每关做了什么：没做完的看进度，做完的看当天的记录；旧记录没有每道题，就只能换一套新题重闯
function stopRec() {
  const day = theDay(); if (!dayDone()) return dlNow();
  const q = me.dq?.[day]; if (q?.r) return q.r;
  const l = me.dl?.d === day && me.dl.g === me.g && me.dl.n?.length ? me.dl : null, n = l && [...l.n]; if (n) { const e = n.length - 1; n[e] = Math.max(0, Math.min(n[e], (q?.n || 0) - n.slice(0, e).reduce((a, b) => a + b, 0))); }
  return l ? { g: l.g, u: l.u, m: l.m, n, x: l.x, w: l.w || [], b: {}, ok: [] } : { g: me.g, u: unit(me), n: STOPS.map((_, k) => q?.st?.[k] ? 7 : 0), x: [], w: [], b: {}, ok: [], old: 1 };
}
acts.stopIn = k => { SPB = 'daily'; acts.stop(k); };
acts.calStop = k => { const c = CAL.r || CAL.d; DAY = c === nowKey(me) ? null : c; REDO = null; SPB = 'cal'; acts.stop(k); };
acts.stop = k => {
  hush(); k = +k; const r = stopRec(); if (!r?.n[k]) return acts[SPB](); const K = kid(me), st = r.old ? me.dq?.[theDay()]?.st?.[k] || 0 : starsAt(r, k), list = r.old ? [] : listOf(theDay(), r).slice(k * SLOT, k * SLOT + r.n[k]), L = (LESSONS[r.g] || []).find(L => L[1] === r.m?.P?.[k]);
  const txt = x => x.id === 'boss' ? askText(x.d) : x.id === 'scale' ? x.d.q : x.d.q;
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="${SPB}" aria-label="返回">${icon('back')}</button><h2>第 ${k + 1} 关</h2><span class="stars">${[1, 2, 3].map(i => star(i <= st, 30)).join('')}</span><div class="grow"></div>${LGB()}</div><div class="wrap">
  <div class="row mid stp">${L ? `<button class="big" data-a="stopLes:${k}">${K ? icon('book') : ''}重学新课<small>${L[2]}</small></button>` : ''}<button class="big sun" data-a="stopGo:${k}">${K ? icon('redo') : ''}重闯这一关<small>换 ${r.n[k]} 道新题</small></button></div>
  ${list.length ? `<h2 class="sth">${K ? '' : '也可以只重做一道题'}</h2><div class="qs">${list.map((x, j) => { const i = k * SLOT + j, miss = r.x.includes(i), ok = !miss || r.ok?.includes(i); return `<button data-a="stopOne:${i}" class="${ok ? 'ok' : 'no'}" aria-label="第 ${j + 1} 题，${ok ? '答对了' : '答错过'}，重做"><b>${j + 1}</b><span class="qi">${island(x.id === 'pick' ? 'scale' : x.id)}</span><span class="qt">${K && x.id !== 'boss' && kidAsk(x.d.q, x.d, x.id) || fmt(txt(x))}</span><span class="qm">${ok ? star(1, 26) : icon('redo')}</span></button>`; }).join('')}</div>` : ''}</div></div>`, () => acts.stop(k));
  auto(K ? '想重做哪一个？点一点。' : ''); hand(() => [$('.qs .no') || $('.stp .sun')], 5000);
};
acts.stopLes = k => { const id = stopRec()?.m?.P?.[k], L = lessons().find(L => L[1] === id); if (!L) return acts.stop(k); LS = { L, i: 0, sp: +k }; slide(); };
const redoPlay = (Q, sp) => { const b = Q.filter(x => x.id === 'boss').length; S = { Q, sp, t: 1, i: 0, N: Q.length, first: 0, seen: [], hits: 0, hp: b || 1, spec: MONSTERS[R(0, MONSTERS.length - 1)] }; round(); };
acts.stopOne = i => { const r = stopRec(), k = Math.floor(+i / SLOT), x = r && !r.old && listOf(theDay(), r)[+i]; if (!x) return acts.stop(k); redoPlay([x], { k, one: +i }); };
acts.stopGo = k => { const r = stopRec(); if (!r) return acts.daily(); redoPlay(dailySet(`${theDay()}#s${k}-${Date.now()}`, r.g, r.u, r.m, r.z || { w: weakOf(me).slice(0, 3) }).slice(k * SLOT, k * SLOT + r.n[k]), { k: +k }); };
// 重做一道题：只记“改对了”，不影响宝箱。重闯一关：换了新题，比原来好就更新星星；当天的还会更新宝箱
function stopEnd() {
  const { k, one } = S.sp, day = theDay(), r = stopRec(), fin = dayDone(), now = isNow(day); if (!r) return acts.daily();
  const save = () => { if (fin) me.dq = { ...me.dq, [day]: { ...(me.dq?.[day] || { n: 10, f: me.dp[day], old: 1 }), ...(r.old ? {} : { r }) } }; };
  if (one != null) {
    const good = S.first === 1; if (good && r.x.includes(one) && !(r.ok ||= []).includes(one)) { r.ok.push(one); save(); reward(1); } else touch(me);
    acts.stop(k); return auto(good ? '答对了！' : '再练一次就更熟了！');
  }
  const was = okAt(r, k), f = S.first, up = f > was, all = f === S.N, q0 = me.dq?.[day]; let st = [3, 2, 2][S.N - f] || 1;
  if (up) {
    if (!r.old) r.b = { ...r.b, [k]: f }; save();
    if (fin) { const q = me.dq[day]; if (q.st) q.st = q.st.map((v, i) => i === k ? Math.max(v, st) : v); if (now && !r.old) q.f += f - was; }
    else dlNow().f += f - was;
  }
  reward(f); const box = fin && now && upBox();
  if (fin && now && !r.old && q0?.m?.ch && !q0.m.up) { const q = me.dq[day]; Object.assign(S, { day, re: true, m: q.m, a: q.n, first: q.f }); stepUp(r, listOf(day, r)); touch(me); }
  S.fin = () => {
    const t = r.old || !up ? all ? '全部一次答对！' : '重闯完成！' : '比上次更好了！';
    show(`<div class="fin">${critter(me.av)}<div class="row">${[1, 2, 3].map(i => star(i <= st, 76)).join('')}</div><h2>${t}</h2><p>第 ${k + 1} 关：一次答对 ${f} / ${S.N}${up && !r.old ? `，原来是 ${was}` : ''}</p>${box ? '<h2>宝箱要升级！</h2>' : ''}<div class="row mid">${box ? `<button class="big sun" data-a="openBox">${lab('打开宝箱', 'play')}</button>` : ''}<button class="big ${box ? '' : 'sun'}" data-a="stopGo:${k}">${lab('再练一次', 'redo')}</button><button class="big wht" data-a="stop:${k}">${lab('返回', 'back')}</button></div></div>`);
    sfx.win(); confetti(); auto([t, box ? '成绩更好了，宝箱要升级！' : '']); if (box) hand(() => [$('.big.sun')], 3000);
  };
  lvShow();
}
acts.openBox = () => {
  const k = theDay(); if (!upBox()) return acts.daily();
  const was = me.mn[k] || 0, win = wonMin(k), top = win === TIERS[TIERS.length - 1][1], loot = was ? null : findLoot(top), q = me.dq?.[k], e = q?.re, best = e && q.n && e.f / e.n > q.f / q.n ? e : q, f = best ? best.f : me.dp[k], N = best ? best.n : 10; me.mn[k] = win; reward(0); // 先记下来，再放动画
  show(`<div class="fin"><div class="row mid"><div class="box3">${chest(true)}</div></div><h2>iPad 加时</h2><div class="score" id="roll">${was || TIERS[0][1]}</div></div>`);
  let n = was ? TIERS.findIndex(t => t[1] > was) : 0; const step = () => { // 从最低一档往上升，停在今天得到的那一档
    const now = TIERS[n]?.[1]; if (now && now <= win) { $('#roll').textContent = now; tone([440 + n * 160, 560 + n * 160], .1); n++; return later(step, 650); }
    sfx.win(); confetti(); const sum = minOf(me, dayOf(k)), plus = isNow(k); auto([was ? `从 ${was} 分钟升到 ${win} 分钟！` : `iPad 加时 ${win} 分钟！`, was || sum > win ? `今天一共 ${sum} 分钟！` : '', '拿给爸爸妈妈看，就可以玩啦！', plus ? '还想学，就再来一次。累了，就到这里。' : '']);
    const Ls = (me.lx?.d === k ? me.lx.L : []).map(id => lessons().find(L => L[1] === id)).filter(Boolean);
    show(`<div class="fin"><div class="row mid"><div class="box3">${chest(true)}</div>${loot ? `<div class="loot">${gem(loot.i, loot.gold)}</div>` : ''}</div><div class="score">${was ? `<s>${was}</s> ` : ''}加时 ${win} 分钟</div>${was ? `<h2>宝箱升级了！</h2>` : ''}${was || sum > win ? `<h2>今天做了 ${roundsOf(me, dayOf(k)).length} 次，加时一共 ${sum} 分钟</h2>` : ''}<h2>拿给爸爸妈妈看，就可以玩 iPad 啦！</h2><p>做了 ${N} 题，一次答对 ${f} 题${loot ? `，${loot.isNew ? '还找到新宝物' : '宝物升级了'}：${loot.gold ? '金边' : ''}${gemName(loot.i)}` : ''}</p>${Ls.length && !kid(me) ? '<p>这些题可以再看看讲解：</p>' : ''}<div class="row mid">${Ls.slice(0, kid(me) ? 1 : 3).map(L => `<button class="big sun" data-a="lesson:${L[1]}">${lab(L[2], 'book')}</button>`).join('')}${plus ? `<button class="big sun" data-a="more">${lab('再来一次', 'play')}</button><button class="big wht" data-a="home">${lab('今天到这里', 'ok')}</button>` : `<button class="big wht" data-a="map">${lab('好的', 'ok')}</button>`}</div></div>`, () => acts.daily());
  };
  later(step, was ? 900 : 300);
};

/* ---------- 日历：每天的成绩 ---------- */
let CAL = null;
acts.cal = id => { const p = typeof id === 'string' ? db.ps[id] : me, [y, m] = today().split('-').map(Number); CAL = { id: p.id, y, m, d: today(), back: CAL && CAL.id === p.id && CAL.back === 'parent' && DAY ? 'parent' : typeof id === 'string' ? 'parent' : 'map' }; me = p; if (DAY) { const [a, b] = DAY.split('-').map(Number); Object.assign(CAL, { y: a, m: b, d: dayOf(DAY), r: DAY }); } DAY = REDO = null; hush(); drawCal(); };
acts.calGo = k => { if (dayN(dayOf(k)) > dayN(today())) return; DAY = k === nowKey(me) ? null : k; REDO = k in me.dp ? k : null; acts.daily(); };
acts.calRound = k => { CAL.r = k; drawCal(); };
acts.calMove = k => { const d = new Date(CAL.y, CAL.m - 1 + +k, 1); CAL.y = d.getFullYear(); CAL.m = d.getMonth() + 1; CAL.d = null; drawCal(); };
acts.calDay = k => { CAL.d = k; CAL.r = null; drawCal(); };
function drawCal() {
  const p = db.ps[CAL.id], K = kid(p), pad0 = new Date(CAL.y, CAL.m - 1, 1).getDay(), N = new Date(CAL.y, CAL.m, 0).getDate(), ym = `${CAL.y}-${CAL.m}-`, t = today(), T = TIERS[TIERS.length - 1][1], [ty, tm] = t.split('-').map(Number);
  const keys = range(1, N).map(d => ym + d), done = keys.filter(k => k in p.dp), info = k => { const q = p.dq?.[k]; return { f: q ? q.f : p.dp[k], n: q ? q.n : 10, q, mn: p.mn[k] }; }, all = k => { const l = roundsOf(p, k).map(info), sum = f => l.reduce((a, x) => a + (f(x) || 0), 0); return { f: sum(x => x.f), n: sum(x => x.n), mn: sum(x => x.mn), c: l.length }; }, min = keys.reduce((a, k) => a + minOf(p, k), 0), times = done.reduce((a, k) => a + roundsOf(p, k).length, 0);
  const cell = k => { const d = +k.split('-')[2], on = k in p.dp, x = on && all(k), fut = dayN(k) > dayN(t); return `<button data-a="calDay:${k}" class="${on ? 'done' : ''} ${on && tierMin(x.f / x.n) === T ? 'best' : ''} ${k === t ? 'today' : ''} ${k === CAL.d ? 'sel' : ''}" ${fut ? 'disabled' : ''} aria-label="${CAL.m}月${d}日${on ? `，一次答对 ${x.f} 题，共 ${x.n} 题${x.c > 1 ? `，做了 ${x.c} 次` : ''}` : ''}"><b>${d}${x.c > 1 ? `<small>${x.c} 次</small>` : ''}</b>${on ? `<span>${x.f}/${x.n}</span>${x.mn ? `<em>${chest(true)}${x.mn}</em>` : ''}` : progOf(p, k) ? '<span>做了一半</span>' : ''}</button>`; };
  let box = '<p>点一天，看那天的成绩，也可以做那天的题。</p>';
  if (CAL.d) { const [, m, d] = CAL.d.split('-'), rs = roundsOf(p, CAL.d), kx = CAL.r ||= rs[rs.length - 1] || CAL.d, x = kx in p.dp ? info(kx) : null, dl = progOf(p, kx), half = CAL.d === t && nowKey(p) !== kx && progOf(p, nowKey(p)), go = x ? (CAL.d === t ? (dl ? '接着重闯' : '重新闯关') : dl ? '接着重练' : '重练这一天') : dl ? '接着做' : CAL.d === t ? '去寻宝' : '补做这一天';
    box = `<h2>${m}月${d}日</h2>` + (rs.length > 1 ? `<p>这一天做了 ${rs.length} 次，加时一共 ${minOf(p, CAL.d)} 分钟。</p><div class="rds">${rs.map((k, i) => { const y = info(k); return `<button data-a="calRound:${k}" class="${k === kx ? 'sel' : ''}"><b>第 ${i + 1} 次</b>${y.f}/${y.n}</button>`; }).join('')}</div>` : '') + (half ? `<p>第 ${roundNo(nowKey(p))} 次做了一半，去首页接着做。</p>` : '') + (x?.q?.m ? `<p>${x.q.m.ch ? '单元挑战' : '学'}：第 ${x.q.m.u} 单元“${UNITS[x.q.r?.g || p.g][x.q.m.u - 1]}”${x.q.m.up ? '，学会了' : ''}</p>` : '') + (x ? `<div class="cd"><div><b>${x.f} / ${x.n}</b>一次答对</div><div><b>${Math.round(x.f / x.n * 100)}%</b>答对比例</div>${x.q && !x.q.old ? `<div><b>${Math.max(1, Math.round(x.q.s / 60))} 分钟</b>做题时间</div>` : ''}<div><b>${x.mn ? `${x.mn} 分钟` : CAL.d === t ? '还没开' : '没有'}</b>宝箱加时</div></div>${x.q?.re ? `<p>${x.q.re.on === CAL.d || CAL.d === t ? '重新闯关' : '重练'}最好的一次：${x.q.re.f} / ${x.q.re.n}</p>` : ''}${x.q && !x.q.old ? `<div class="cst">${x.q.st.map((s, i) => s ? `<button data-a="calStop:${i}">第 ${i + 1} 关 ${[1, 2, 3].map(j => star(j <= s, 20)).join('')}<em>重做${icon('redo')}</em></button>` : `<span>第 ${i + 1} 关 没做到</span>`).join('')}</div>${x.q.w.length ? `<h3>没有一次答对的题</h3><div class="wr">${x.q.w.map(w => `<span>${fmt(w)}</span>`).join('')}</div>` : '<p>全部一次答对！</p>'}` : '<p>这一天还没有记录每道题的详情。</p>'}` : dl ? `<p>还没做完：做了 ${dl.a} 题，一次答对 ${dl.f} 题。</p>` : `<p>这一天没有完成寻宝${p.days[CAL.d] ? '，做过“学一学”的练习' : ''}。</p>`) + `<button class="big sun" style="width:100%;margin-top:12px" data-a="calGo:${kx}">${lab(go, 'play')}</button>${CAL.d === t && x && nowKey(p) in p.dp ? `<button class="big" style="width:100%;margin-top:12px" data-a="more">${lab('再做一次新的寻宝', 'next')}</button>` : ''}${CAL.d === t && !x ? '' : `<p class="calt">${x && CAL.d === t ? '重新闯关会换一套题，宝箱按最好的成绩算，不另外加时' : x ? '重练只记成绩，不加时' : MAKEUP ? '补做也有宝箱' : '补做只记成绩，不加时'}。</p>`}`; }
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="${CAL.back}" aria-label="返回">${icon('back')}</button><h2>${esc(p.name)}的日历</h2><div class="grow"></div>${me && CAL.back !== 'parent' ? LGB() : ''}</div><div class="wrap calw"><div class="box"><div class="calh"><button class="rnd" data-a="calMove:-1" aria-label="上个月">${icon('back')}</button><h2>${CAL.y}年${CAL.m}月</h2><button class="rnd" data-a="calMove:1" aria-label="下个月" ${CAL.y === ty && CAL.m === tm ? 'disabled' : ''}>${icon('next')}</button></div><div class="calg">${[...'日一二三四五六'].map(x => `<i>${x}</i>`).join('')}${'<i></i>'.repeat(pad0)}${keys.map(cell).join('')}</div><p class="calt">这个月寻宝 ${done.length} 天，${times} 次，加时一共 ${min} 分钟</p></div><div class="box cald">${box}</div></div></div>`, drawCal);
  if (K && CAL.back === 'map' && CAL.d in p.dp) { const x = all(CAL.d); auto(`一次答对 ${x.f} 题。${x.mn ? `加时 ${x.mn} 分钟。` : ''}`); }
}

/* ---------- 90 秒挑战赛 ---------- */
acts.race = () => {
  const b = me.race[me.g] || 0, d = me.day.d === today() ? +me.day.s : 0;
  show(`<div class="fin">${critter(me.av)}<h1>90 秒挑战赛</h1><p>答对得分，连续答对加分更多。${me.gh[me.g] ? '<br>这次和最好的自己赛跑，追上那个影子！' : ''}<br>两个人想比赛？两台 iPad 都停在这里，一起喊“开始”！</p><p>今天最好 ${d} 分　历史最好 ${b} 分</p>${recent(me) ? `<div class="wr mid dark">${recent(me)}</div>` : ''}<div class="row mid"><button class="big" data-a="raceGo">开始</button><button class="big wht" data-a="map">回地图</button></div></div>`);
};
function countdown(f) { let n = 3; const step = () => { if (!n) return f(); show(`<div class="fin"><div class="huge">${n}</div></div>`); tone([440 + (3 - n) * 110], .2); n--; later(step, 800); }; step(); }
acts.raceGo = () => countdown(() => {
  const gh = me.gh[me.g], full = Math.max(80, (gh?.s || 0) * 1.15), path = []; let score = 0, combo = 0, lv = 1, right = 0, d, wait = false, last = ''; const end = Date.now() + 90e3;
  show(`<div class="play" style="--sky:#ffd45e"><div class="bar"><button class="rnd" data-a="race" aria-label="退出">${icon('back')}</button><div class="prog"><i style="width:100%;background:var(--red)"></i></div><div class="purse" id="sc">0 分</div></div><div id="mech"><div class="fight"><div class="arena"><div class="sum"></div> <div class="track">${gh ? `<div class="gh">${critter(me.av)}<small>最好的你</small></div>` : ''}<div class="run"><div id="hero">${critter(me.av)}</div></div></div><h2 id="cb" style="text-align:center;min-height:2.4em"></h2></div><div class="pad"></div></div></div></div>`);
  const next = () => { do d = calc(me.g, lv, true, unit(me)); while (d.q === last); last = d.q; wait = false; p.clear(); const e = $('.sum'); e.classList.toggle('long', d.q.length > 16); e.innerHTML = fmt(askText(d)); };
  const p = pad($('.pad'), x => {
    if (wait) return;
    if (same(x, d.a)) { combo++; right++; me.bc = Math.max(me.bc || 0, combo); const g = 10 + Math.min(combo - 1, 5) * 2; score += g; if (combo % 4 === 0 && lv < 3) lv++; sfx.ok(); $('#sc').textContent = score + ' 分'; $('#cb').textContent = combo > 1 ? `连对 ${combo} 题！+${g}` : `+${g}`; const h = $('#hero'); h.classList.remove('lunge'); void h.offsetWidth; h.classList.add('lunge'); next(); }
    else { combo = 0; if (lv > 1) lv--; wait = true; sfx.no(); p.shake(); $('#cb').innerHTML = fmt(solved(d)); addWrong(me, d); later(next, 1700); }
  }, needDot(me));
  next();
  tick = setInterval(() => {
    const l = end - Date.now(), k = Math.floor((90e3 - l) / 3000);
    if (l > 0) { // 每 3 秒记一次分，下次就能和这次的自己赛跑
      $('.prog i').style.width = l / 900 + '%'; path[k] = score; const at = v => Math.min(100, v / full * 100) + '%';
      $('.run').style.left = at(score); if (gh) { const e = $('.gh'), g = gh.p[k] ?? 0; e.style.left = at(g); $('.gh small').textContent = score > g ? '你领先！' : score === g ? '最好的你' : `差 ${g - score} 分`; }
      return;
    }
    if (score && score >= (gh?.s || 0)) me.gh[me.g] = { s: score, p: Array.from({ length: 30 }, (_, i) => path[i] ?? path.slice(0, i).filter(v => v != null).pop() ?? 0) };
    const best = score > (me.race[me.g] || 0), got = Math.round(right * 1.5) + (best && score ? 10 : 0); me.race[me.g] = Math.max(score, me.race[me.g] || 0); if (me.day.d !== today() || score > me.day.s) me.day = { d: today(), s: score }; me.hist[today()] = Math.max(score, me.hist[today()] || 0);
    reward(got); sfx.win(); confetti();
    show(`<div class="fin">${critter(me.av)}<div class="score">${score} 分</div><h2>${best && score ? '新纪录！' : `历史最好 ${me.race[me.g]} 分`}</h2><p>${esc(me.name)} 答对 ${right} 题，得到 ${coin} ${got}</p><div class="row mid"><button class="big" data-a="race">再来一局</button><button class="big wht" data-a="map">回地图</button></div></div>`);
  }, 100);
});

/* ---------- 双人拔河（同一台 iPad） ---------- */
let DU = null;
acts.duel = () => {
  hush(); const ps = alive(), a = me && !me.del ? me : ps[0], b = ps.find(p => p !== a) || a; DU = DU || [{ n: a.name, g: a.g, u: unit(a), av: a.av }, { n: b === a ? '对手' : b.name, g: b.g, u: unit(b), av: b === a ? 5 : b.av }]; duelSet();
};
function duelSet() {
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="duelOut" aria-label="返回">${icon('back')}</button><h2>双人拔河</h2></div><div class="wrap"><p style="margin-bottom:14px">两个人各用屏幕的一边，各答自己年级的题。答对一题就把绳子拉过来一步。</p><div class="who" style="padding:0 0 22px;grid-template-columns:repeat(2,minmax(0,1fr))">${DU.map((p, i) => `<div class="box" style="margin:0;text-align:center"><div style="width:110px;margin:auto">${critter(p.av)}</div><h2 style="margin:6px 0 12px">${i ? '右边' : '左边'}：${esc(p.n)}</h2><div class="grades" style="grid-template-columns:repeat(auto-fit,minmax(84px,1fr))">${[1, 2, 3, 4, 5, 6].map(g => `<button class="chip ${g === p.g ? 'on' : ''}" data-a="dg:${i}:${g}">${GN[g]}</button>`).join('')}</div></div>`).join('')}</div><div class="row mid"><button class="big" data-a="duelGo">开始拔河</button></div></div></div>`);
}
acts.duelOut = () => { DU = null; me ? acts.map(me.id) : acts.home(); };
acts.dg = (i, g) => { DU[i].g = +g; DU[i].u = alive().filter(p => p.g === +g && p.name === DU[i].n).map(unit)[0] ?? DEFU[g]; duelSet(); };
acts.duelGo = () => countdown(() => {
  let pos = 0, over = false; const GOAL = 6, end = Date.now() + 120e3, inner = i => PETS[DU[i].av] ? critter(DU[i].av).replace('class="critter"', `x="${i ? 640 : 190}" y="40" width="170" height="180"`) : '';
  show(`<div class="tug"><div class="rope"><svg viewBox="0 0 1000 250" preserveAspectRatio="xMidYMax meet"><path d="M-900 200H1900V400H-900Z" fill="#ffe08a"/><path d="M490 200H510V250H490Z" fill="#ff5a3c"/><path d="M200 200V214M800 200V214" stroke="#e0a043" stroke-width="10"/><text id="tm" x="500" y="42" text-anchor="middle" font-size="34" font-weight="700" fill="#0c2350"></text><g id="rp" style="transition:transform .35s"><path d="M300 152H700" stroke="#8a5a2b" stroke-width="13" stroke-linecap="round"/><path d="M500 152V196L524 180L500 170" fill="#ff5a3c" stroke="#c73519" stroke-width="5"/>${inner(0)}${inner(1)}</g></svg></div><div class="halves">${[0, 1].map(i => `<div class="half" id="h${i}"><h2>${esc(DU[i].n)}　${GN[DU[i].g]}</h2><div class="sum"></div><div class="opts"></div></div>`).join('')}</div></div>`);
  const stop = w => { if (over) return; over = true; clearInterval(tick); sfx.win(); confetti(); later(() => show(`<div class="fin">${w < 0 ? `<div class="row mid">${DU.map(p => `<div style="width:130px">${critter(p.av)}</div>`).join('')}</div><h1>平手！</h1>` : `${critter(DU[w].av)}<h1>${esc(DU[w].n)} 赢了！</h1>`}<p>两个人都很棒，要不要再来一局？</p><div class="row mid"><button class="big" data-a="duelGo">再来一局</button><button class="big sun" data-a="duel">换年级</button><button class="big wht" data-a="duelOut">返回</button></div></div>`), 900); };
  const ask = i => {
    const h = $('#h' + i); if (!h || over) return; let c; do c = calc(DU[i].g, pick([1, 1, 2]), true, DU[i].u); while (c.q === h.dataset.q); h.dataset.q = c.q; h.classList.remove('ice');
    const s = $('.sum', h); s.innerHTML = fmt(askText(c)); s.classList.toggle('long', c.q.length > 12);
    $('.opts', h).innerHTML = choices(c).map(x => `<button data-v="${x}">${x}</button>`).join('');
    $$('.opts button', h).forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault(); if (over || h.classList.contains('ice')) return; h.classList.add('ice');
      if (same(+b.dataset.v, c.a)) { b.classList.add('r'); sfx.pop(); pos += i ? 1 : -1; $('#rp').style.transform = `translateX(${pos * 32}px)`; if (Math.abs(pos) >= GOAL) return stop(pos < 0 ? 0 : 1); later(() => ask(i), 260); }
      else { b.classList.add('w'); $(`[data-v="${c.a}"]`, h).classList.add('r'); sfx.no(); later(() => ask(i), 2200); }
    }));
  };
  ask(0); ask(1);
  tick = setInterval(() => { const l = Math.ceil((end - Date.now()) / 1000); $('#tm').textContent = Math.max(l, 0) + ' 秒'; if (l <= 0) stop(pos < 0 ? 0 : pos > 0 ? 1 : -1); }, 200);
});

/* ---------- 勇者塔：3 颗心，看能爬多高 ---------- */
const heart = on => `<svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true"><path d="M14 24C4 16 1 12 1 7.500A6.5 6.5 0 0 1 14 5A6.5 6.5 0 0 1 27 7.500C27 12 24 16 14 24Z" fill="${on ? '#ff3b5c' : '#ffffff66'}" stroke="#0c2350" stroke-width="2"/></svg>`;
acts.tower = () => {
  hush(); const b = me.tw[me.g] || 0, goal = (b / 5 | 0) * 5 + 5;
  show(`<div class="fin">${critter(0, { spec: MONSTERS[(b / 5 | 0) % MONSTERS.length], angry: 1 })}<h1>勇者塔</h1><p>答对一题爬一层，答错丢一颗心。<br>每 5 层打败一只怪兽，还能补回一颗心。</p><h2>${b ? `最高爬到第 ${b} 层，下一个目标：第 ${goal} 层` : '你能爬到第几层？'}</h2><div class="row mid"><button class="big sun" data-a="towerGo">开始爬塔</button><button class="big wht" data-a="map">回地图</button></div></div>`);
};
acts.towerGo = () => { S = { id: 'boss', tower: true, t: 1, i: 0, N: Infinity, first: 0, seen: [], hearts: 3, hp: 5, hits: 0, old: me.tw[me.g] || 0 }; round(); };
function climbed() { // 每爬一层就存一次，中途关掉也不丢纪录
  me.tw[me.g] = Math.max(me.tw[me.g] || 0, S.i); touch(me); S.seen = S.seen.slice(-20);
  if (S.i % 5 === 0) { S.hearts = Math.min(3, S.hearts + 1); sfx.win(); confetti(); }
}
function hurt(text) { // 塔里答错：丢一颗心，看答案，再来一题
  S.lock = true; S.hearts--; skill(false); addWrong(me, S.d); $('.hearts').innerHTML = [1, 2, 3].map(k => heart(k <= S.hearts)).join('');
  const h = S.d.h2 || (typeof S.d.h === 'string' ? S.d.h : '');
  tip(`${text}正确答案是 ${S.d.ans ?? com(S.d.a)}。${h}`, 'bad', `<button class="big" data-a="next">${S.hearts > 0 ? '继续爬' : '看成绩'}</button>`);
}
acts.towerOut = () => S.i ? towerDone() : acts.tower();
function towerDone() {
  const n = S.i, best = n > S.old, got = n + (S.bonus || 0) + (best ? 10 : 0); reward(got); sfx.win(); if (best) confetti();
  const left = S.old - n, msg = best ? '新纪录！' : left <= 3 ? `只差 ${left + 1} 层就破纪录了！` : `最高纪录是第 ${S.old} 层`; say(msg);
  show(`<div class="fin">${critter(me.av)}<div class="score">${n} 层</div><h2>${msg}</h2><p>得到 ${coin} ${got}</p><div class="row mid"><button class="big sun" data-a="towerGo">再爬一次</button><button class="big wht" data-a="map">回地图</button></div></div>`);
}

/* ---------- 奖章和宝物 ---------- */
const longest = p => { const t = [...new Set(Object.keys(p.dp).map(dayOf))].map(k => { const [y, m, d] = k.split('-'); return Date.UTC(y, m - 1, d) / 864e5; }).sort((a, b) => a - b); let n = 0, best = 0; t.forEach((x, i) => { n = i && x - t[i - 1] === 1 ? n + 1 : 1; best = Math.max(best, n); }); return best; };
const top = o => Math.max(0, ...Object.values(o));
// [名字, 说明, 现在的数, [铜, 银, 金]]
const MEDALS = [
  ['连对高手', '连续一次答对', p => p.bc || 0, [5, 10, 20]], ['寻宝家', '完成寻宝的次数', p => Object.keys(p.dp).length, [3, 10, 30]],
  ['坚持之星', '连续寻宝的天数', longest, [3, 7, 14]], ['百宝箱', '开出最大宝箱的次数', p => Object.values(p.mn).filter(v => v === TIERS[TIERS.length - 1][1]).length, [1, 5, 15]],
  ...(!OLD ? [] : [['塔上勇者', '勇者塔最高层', p => top(p.tw), [10, 25, 50]],
  ['飞毛腿', '90 秒最高分', p => top(p.race), [100, 250, 400]], ['满星岛主', '小岛上的星星', p => Object.keys(p.st).reduce((a, k) => a + (k.startsWith('L-') ? 0 : p.st[k]), 0), [9, 27, 54]]]),
  ['小学者', '学到满星的课', p => Object.keys(p.st).filter(k => k.startsWith('L-') && p.st[k] >= 3).length, [3, 8, 15]], ['神算手', '一次答对的题', p => Object.values(p.sk).reduce((a, v) => a + v[0], 0), [50, 200, 600]],
];
const medalLv = (m, p) => m[3].filter(x => m[2](p) >= x).length;
const medal = l => { const c = ['#c9d3e0', '#d08a4e', '#b9c6d8', '#ffc61a'][l], d = ['#9fadbf', '#8f5524', '#7788a0', '#d18a00'][l]; return `<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M20 4H36L46 40H32ZM60 4H44L34 40H48Z" fill="${l ? RED : '#dfe6ee'}"/><circle cx="40" cy="62" r="30" fill="${c}" stroke="${d}" stroke-width="5"/><path d="M40 43l5.8 12.2 13.2 1.7-9.7 9.1 2.5 13.200L40 72.700l-11.8 6.5 2.5-13.2-9.7-9.1 13.2-1.700Z" fill="${l ? '#fff' : '#e8edf3'}"/></svg>`; };
function toast(up) { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.innerHTML = up.map(m => { const l = medalLv(m, me); return `<div>${medal(l)}<b>得到${['', '铜', '银', '金'][l]}奖章：${m[0]}！</b></div>`; }).join(''); if (isEn()) trIn(e); document.body.append(e); setTimeout(() => e.remove(), 4000); }
const GEM = [['宝石', 'M50 92L8 38L26 12H74L92 38Z', 'M8 38H92M26 12L38 38L50 92L62 38L74 12M38 38L50 12L62 38'], ['贝壳', 'M50 90C20 84 6 56 12 36C16 16 34 10 50 10S84 16 88 36C94 56 80 84 50 90Z', 'M50 90V12M50 90L24 22M50 90L76 22M50 90L10 48M50 90L90 48'], ['海星', 'M50 6L63 36L95 39L71 60L79 92L50 74L21 92L29 60L5 39L37 36Z', 'M50 30V56M50 56L30 48M50 56L70 48M50 56L40 74M50 56L60 74'],
  ['钥匙', 'M50 6A22 22 0 0 1 58 49V60H72V72H58V80H70V92H42V49A22 22 0 0 1 50 6Z', 'M50 20A8 8 0 0 1 50 36A8 8 0 0 1 50 20'], ['皇冠', 'M10 84V28L30 50L50 14L70 50L90 28V84Z', 'M10 70H90'], ['水晶', 'M50 4L74 30V70L50 96L26 70V30Z', 'M26 30L50 42L74 30M50 42V96'], ['药水', 'M40 6H60V32L86 78Q90 94 74 94H26Q10 94 14 78L40 32Z', 'M26 62H74M40 16H60'], ['盾牌', 'M50 6L88 18V48Q86 78 50 94Q14 78 12 48V18Z', 'M50 6V94M12 46H88']];
const HUE = [['红', '#ff6b5a', '#8f1f14'], ['蓝', '#4db4ff', '#0b4a8f'], ['绿', '#5fd08a', '#14623a']], GEMS = GEM.length * HUE.length;
const gemName = i => HUE[i / GEM.length | 0][0] + GEM[i % GEM.length][0];
const gem = (i, gold) => { const [, a, b] = GEM[i % GEM.length], [, c, d] = HUE[i / GEM.length | 0]; return `<svg viewBox="-6 -6 112 112" aria-hidden="true">${gold ? `<path d="${a}" fill="none" stroke="#ffc61a" stroke-width="16" stroke-linejoin="round"/>` : ''}<path d="${a}" fill="${c}" stroke="${d}" stroke-width="5" stroke-linejoin="round"/><path d="${b}" fill="none" stroke="${d}" stroke-width="3" opacity=".6"/><ellipse cx="38" cy="30" rx="9" ry="5" transform="rotate(-35 38 30)" fill="#fff" opacity=".8"/></svg>`; };
function findLoot(gold) { // 先给没有的；都集齐了，再把普通的升成金边
  const all = range(0, GEMS - 1), no = all.filter(i => !me.tr[i]), plain = all.filter(i => me.tr[i] === 1), i = no.length ? pick(no) : gold && plain.length ? pick(plain) : -1;
  if (i < 0) return null; me.tr[i] = gold ? 2 : 1; return { i, gold, isNew: no.length > 0 };
}

/* ---------- 小伙伴 ---------- */
acts.pets = () => {
  const n = Object.keys(me.tr).length;
  show(`<div class="sheet"><div class="bar"><button class="rnd" data-a="map" aria-label="返回">${icon('back')}</button><h2>我的收藏</h2><div class="grow"></div><div class="purse">${coin} ${purse(me)}</div></div><div class="wrap">
  <div class="box"><h2>奖章</h2><div class="medals">${MEDALS.map(m => { const l = medalLv(m, me), v = m[2](me), next = m[3][l]; return `<div>${medal(l)}<b>${m[0]}</b><small>${m[1]}</small><small>${next ? `${v} / ${next}` : '已经满级'}</small></div>`; }).join('')}</div></div>
  <div class="box"><h2>宝物　${n} / ${GEMS}</h2><p>每天闯过“${QUEST}”，就能从宝箱里找到一件。一次答对 ${TIERS[TIERS.length - 1][0] * 100}% 以上，宝物会有金边。</p><div class="gems">${range(0, GEMS - 1).map(i => `<div>${me.tr[i] ? gem(i, me.tr[i] > 1) : '<span class="unk">？</span>'}<small>${me.tr[i] ? gemName(i) : ''}</small></div>`).join('')}</div></div>
  <div class="box"><h2>小伙伴</h2><p>用金币带新的小伙伴回家。</p></div><div class="pets">${PETS.map((p, i) => { const has = !p.p || me.own.includes(i); return `<button class="pet ${me.av === i ? 'on' : ''} ${has ? '' : 'no0'}" data-a="pet:${i}">${critter(i)}<b>${has ? p.n : '？？？'}</b>${has ? (me.av === i ? '正在陪你' : '选它') : `${coin} ${p.p}`}</button>`; }).join('')}</div></div></div>`);
};
acts.pet = i => {
  i = +i; const p = PETS[i], has = !p.p || me.own.includes(i);
  if (!has) { if (purse(me) < p.p) { modal(`<h2>还差 ${p.p - purse(me)} 个金币</h2><p>每天寻宝、学一课，都能得到金币。</p><button class="big" data-a="pets">好的</button>`); return; } me.own.push(i); sfx.win(); confetti(); }
  me.av = i; touch(me); acts.pets();
};

/* ---------- 家长页 ---------- */
const pack = () => btoa(unescape(encodeURIComponent(JSON.stringify({ ps: db.ps }))));
// 哪里弱、怎么帮
function weakBox(p) {
  if (!LESSONS[p.g]) return ''; const w = weakOf(p), good = Object.entries(p.wk || {}).filter(([k, o]) => o.c && typeOfKey(p, k)).sort((a, b) => dayN(b[1].c) - dayN(a[1].c)).slice(0, 4);
  return `<h3>最近哪里弱</h3>${w.length ? w.slice(0, 5).map((k, i) => { const r = p.wk[k].r, L = typeOfKey(p, k); return `<div class="weak"><b>${fmt(typeName(p, k))}</b><span>最近 ${r.length} 题，错了 ${zeros(r)} 题${i < 3 ? '，寻宝会多放几道' : ''}</span><p>在家可以这样帮：${fmt(HELP[typeof L === 'string' ? L : L[1]] || '请孩子边做边讲给您听。')}</p></div>`; }).join('') : `<p style="margin:0 0 12px">${Object.keys(p.wk || {}).length ? '最近没有特别弱的题型，照常练就好。' : '再做一天寻宝，这里就会写出哪种题弱、怎么帮。'}</p>`}${good.length ? `<p style="margin:0 0 12px">刚练好的：${good.map(([k]) => fmt(typeName(p, k))).join('、')}</p>` : ''}`;
}
acts.parent = () => {
  show(`<div class="sheet zho"><div class="bar"><button class="rnd" data-a="home" aria-label="返回">${icon('back')}</button><h2>家长看这里</h2><div class="grow"></div><button class="big wht" style="min-height:52px;font-size:18px" data-a="mute">${db.mute ? '打开声音' : '关闭声音'}</button></div><div class="wrap">
  ${alive().map(p => { const w = wrongOf(p).slice(0, 10); return `<div class="box"><h2>${esc(p.name)}　${GN[p.g]}　${unitTxt(p)}</h2><p style="margin:6px 0 10px">玩过 ${Object.keys(p.days).length} 天。${(c => c ? `正在学第 ${c.u} 单元“${UNITS[p.g][c.u - 1]}”，完成了 ${c.s} 次。` : '')(cyc(p))}</p><button class="big" style="margin-bottom:14px" data-a="cal:${esc(p.id)}">看日历：每天的成绩</button><h3>宝箱开出的 iPad 加时</h3><div class="wr" style="margin-bottom:14px">${mnRecent(p) || '<span>还没有打开过宝箱</span>'}</div>${weakBox(p)}<h3>各种题一次答对的比例</h3>${STAGES.filter(s => OLD || s.id !== 'bubble').map(s => { const v = p.sk[`${p.g}-${s.id}`]; return `<div class="sk"><span>${skillName(s.id, p.g, unit(p))}</span><div><i style="width:${v ? v[0] / v[1] * 100 : 0}%"></i></div><span>${v ? `${v[0]} / ${v[1]}` : '还没练'}</span></div>`; }).join('')}${recent(p) ? `<h3 style="margin-top:12px">最近的挑战赛成绩</h3><div class="wr">${recent(p)}</div>` : ''}${LESSONS[p.g] ? `<p style="margin-top:10px">“学一学”学过 ${LESSONS[p.g].filter(L => p.st['L-' + L[1]]).length} 课，满星 ${LESSONS[p.g].filter(L => p.st['L-' + L[1]] === 3).length} 课，本单元为止共 ${LESSONS[p.g].filter(L => L[0] <= unit(p)).length} 课。</p>` : ''}${w.length ? `<h3 style="margin-top:12px">最近算错的题</h3><div class="wr">${w.map(x => `<span>${fmt(solved(x))}</span>`).join('')}</div>` : ''}${ENG.parent(p)}</div>`; }).join('')}
  ${Object.values(db.ps).filter(p => p.del && played(p)).map(p => `<div class="box"><h2>${esc(p.name)}　${GN[p.g]}（已移除）</h2><p style="margin:6px 0 10px">成绩还留着，玩过 ${Object.keys(p.days).length} 天。</p>${mnRecent(p) ? `<h3>宝箱开出的 iPad 加时</h3><div class="wr">${mnRecent(p)}</div>` : ''}${alive().length < 4 ? `<button class="big wht" style="margin-top:12px" data-a="undel:${esc(p.id)}">恢复这位选手</button>` : ''}</div>`).join('')}
  ${alive().length < 4 ? '<div class="box"><h2>再加一个孩子</h2><p style="margin:6px 0 10px">最多 4 位选手。填好名字和年级，点保存才会加上。</p><button class="big wht" data-a="add">加一位选手</button></div>' : ''}
  <div class="box"><h2>题目按什么来出</h2><p style="margin-top:6px">一到五年级按新加坡美国学校使用的 Illustrative Mathematics 教材单元出题，只出现学过的单元和正在学的新单元。</p><h3 style="margin-top:14px">每 ${CYCLE} 次寻宝学一个新单元</h3><p>第 1 次学新课，中间接着学和练，第 ${CYCLE} 次是单元挑战。挑战一次答对 ${PASS * 100}% 就升级，接着学下一个单元；没到就再练一次，再挑战。新单元自己的题也要一次答对 ${PASS * 100}%。5 关都闯完才算一次，时间到了没闯完的不算。只按做完的次数算，没学的日子进度不会动；一天可以做很多次。想知道哪天学会了哪个单元，点开日历里的那一天就能看到。单元学完了就混合复习，年级不会自己变。想跳过或者重学，回首页点选手旁边的铅笔改单元。</p><h3 style="margin-top:14px">中文、双语、英文</h3><p>做题和讲解的右上角有“中、双语、EN”三个按钮，随时可以换，换了还是同一道题，朗读也跟着换。双语是中文讲解，数学名词旁边写着学校课本里的英文，点一下能听发音。EN 是全英文，看不懂就点“中”看一眼。全英文先做了一年级和四年级。</p><h3 style="margin-top:14px">建议这样用</h3><p>一次寻宝有 5 关，大约 ${GOAL / 60} 分钟。做完一次，还想学可以马上再来一次，次数不限；每天做一次也够了。题数会按孩子做题的快慢自动调整，中途退出可以接着玩。闯过的关可以点开，重学新课、换一套题重闯，或者只重做一道题。重闯这一关比原来好，当天那一次的宝箱会跟着变；只重做一道题不改宝箱。每天都有几道应用题。最近错得多的题型，下一次寻宝会自动多放几道，连着 3 次一次答对就恢复正常。有答错的，也可以去“学一学”看对应的讲解，再做 5 道练习。请孩子把做法讲给您听，比多做几道题更有用。</p><h3 style="margin-top:14px">宝箱的 iPad 加时</h3><p>每做完一次寻宝就开一个宝箱，按这一次的一次答对比例分档：${[...TIERS].reverse().map(([r, m]) => r ? `${r * 100}% 以上 ${m} 分钟` : `其余 ${m} 分钟`).join('，')}。一天做几次就累加几次，不封顶。重新闯关只会让原来的宝箱升档，不会另外加时。游戏管不到 iPad 的屏幕使用时间，要由您来加。上面能查到每天一共开出的分钟数，日期按 iPad 上的日期算。</p></div>
  <div class="box"><h2>存档码</h2><p style="margin:6px 0 10px">${sync === 'on' ? '进度已自动保存到账号。' : framed ? '进度只在这个浏览器里，关掉后可能会丢，请复制下面的存档码。' : '进度保存在这台设备上。'}复制存档码可以备份，也可以粘贴到另一台设备上合并进度。</p><textarea id="code" aria-label="存档码">${pack()}</textarea><div class="row" style="margin-top:12px"><button class="big" data-a="copy">复制</button><button class="big wht" data-a="paste">读取粘贴的存档码</button><span id="msg" aria-live="polite"></span></div></div></div></div>`);
};
acts.mute = () => { db.mute = !db.mute; if (db.mute) hush(); store(); acts.parent(); };
acts.copy = async () => { const c = $('#code'); try { await navigator.clipboard.writeText(c.value); $('#msg').textContent = '已复制'; } catch { c.select(); $('#msg').textContent = '请长按文字来复制'; } };
acts.paste = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim())))); if (!o.ps || !Object.values(o.ps).every(good)) throw 0; load({ ps: o.ps }); store(); acts.parent(); $('#msg').textContent = '已合并'; } catch { $('#msg').textContent = '存档码不完整，请重新粘贴'; } };

acts.home();
}
