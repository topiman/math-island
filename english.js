// 英语：每三天一个单元。一年级听音、拼词、认词；四年级单词、短文阅读、语法。
// 课程依据：新加坡美国学校 2025-26 小学指南（Units of Study）和美国 Common Core（RF.1.2、RF.1.3、RI/RL.4、L.4）。短文和题目都是自己写的。
// 逻辑也在这个文件里，app.js 只负责接上。进度存在选手的 eg 里，和数学分开。
const ENGLISH_ON = false; // 2026-12-27 先隐藏英语：首页入口和家长页的英语成绩都不显示。改成 true 就全部回来，以前的成绩还在
const jamPic = '<svg viewBox="0 0 100 100"><path d="M22 34H78V84Q78 94 68 94H32Q22 94 22 84Z" fill="#e0344c"/><path d="M22 34H40V94H32Q22 94 22 84Z" fill="#ff6b7d"/><path d="M18 16H82V34H18Z" fill="#ffc61a"/><path d="M32 50H68V78H32Z" fill="#fff"/><circle cx="50" cy="65" r="9" fill="#e0344c"/><path d="M50 57l-6-5h12Z" fill="#2f9e3a"/></svg>';
const bibPic = '<svg viewBox="0 0 100 100"><path d="M28 10C14 22 14 40 22 50 14 66 22 92 50 92S86 66 78 50C86 40 86 22 72 10 78 32 66 42 50 42S22 32 28 10Z" fill="#7fd0ff" stroke="#0a6fd8" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="68" r="11" fill="#ffc61a"/></svg>';
const EPIC = { cat: '🐱', bat: '🦇', hat: '🎩', map: '🗺️', bag: '👜', van: '🚐', man: '👨', rat: '🐀', jam: jamPic, pig: '🐷', pin: '📌', six: '6️⃣', kid: '🧒', bib: bibPic, lips: '👄', fish: '🐟', ship: '🚢', dish: '🍽️', chick: '🐥', bath: '🛁', apple: '🍎', sun: '☀️', dog: '🐶', bus: '🚌' };
const TYPHOON = { h: 'How a Typhoon Grows', p: [
  ['A typhoon is a huge storm that spins over the ocean.', 'It can be hundreds of kilometers wide.', 'In the Atlantic Ocean, the same kind of storm is called a hurricane.'],
  ['A typhoon needs warm water to grow.', 'Warm, wet air rises from the sea, and cooler air rushes in to take its place.', 'That air warms up and rises too.', 'As this happens again and again, clouds build up and the storm starts to spin.'],
  ['The center of the storm is called the eye.', 'Inside the eye, the sky may be clear and the wind is gentle.', 'This calm does not last.', 'The strongest winds are in the wall of clouds around the eye, and they arrive soon after.'],
  ['When a typhoon moves over land, it weakens because it has lost the warm water that feeds it.', 'Still, it can bring floods and knock down trees.', 'That is why people watch the forecast, store water, and stay inside until the storm has passed.']] };
const PATCH = { h: 'The Red Patch', p: [
  ['Nina had spent three weeks building her kite.', 'On the morning of the contest, her little brother Sam ran in with tears in his eyes.', '“I only wanted to hold it,” he whispered.', 'Behind him, the kite had a long rip down the middle.'],
  ['Nina’s face grew hot.', 'She opened her mouth to shout, but then she saw Sam’s shaking hands.', 'She took a slow breath and counted to five.'],
  ['“Get the tape,” she said. “And your red paper.”', 'They worked side by side at the kitchen table.', 'The clock on the wall was a runner that would not slow down.'],
  ['At the contest, the patched kite did not win a prize.', 'It wobbled like a sleepy duck.', 'But when it finally climbed above the trees, Sam cheered so loudly that people turned to look.', 'Nina laughed and handed him the string.']] };
/* 题型 k：
   blend  把两块拼起来 [前, 后, 图用的词或解释]        hear  听词选图 [词, 其他图…]
   gap    听词补字母 [词, 缺的字母, 其他选项…]          spell 听词拼出来 [词的每一块, 多给的字母]
   read   看词选图 [词, 其他图…]                        find  听词选词 [词, 其他词…]
   sent   读句子选图 [句子, 对的图, 其他图…]            q     选择题 {q, o 选项（第一个对）, w 讲解, pv 要点的句子}
   note   看讲解 {h, li}                                 sk 是能力，记每种能力一次答对的比例；plus 是探底的加油题，不算进成绩 */
const ESKILL = { ear: '听懂单词', sa: '短元音 a', si: '短元音 i', dg: 'sh、ch、th', spell: '听音拼词', sight: '常见词', sent: '读短句', magic: '不发音的 e（加油题）', affix: '前缀和后缀', ctx: '根据上下文猜词', info: '读科普文', fic: '读故事', evid: '在文中找依据', gram: '语法', punc: '标点和大写' };
const ENGLISH = {
  1: [{ n: '短元音 a 和 i', e: 'Short a and short i', days: [
    { n: '短元音 a', stops: [
      { n: '拼一拼', k: 'blend', items: [['c', 'at', 'cat'], ['b', 'at', 'bat'], ['h', 'at', 'hat'], ['m', 'ap', 'map'], ['v', 'an', 'van'], ['j', 'am', 'jam']] },
      { n: '听词选图', k: 'hear', sk: 'ear', items: [['cat', 'pig', 'bus'], ['map', 'hat', 'van'], ['bag', 'bat', 'apple'], ['van', 'man', 'bus'], ['hat', 'bat', 'rat']] },
      { n: '开头的字母', k: 'gap', sk: 'sa', items: [['cat', 'c', 'm', 's'], ['map', 'm', 't', 'b'], ['hat', 'h', 'r', 'p'], ['bag', 'b', 'v', 'n'], ['van', 'v', 'f', 'g'], ['rat', 'r', 'k', 'd']] },
      { n: '把词拼出来', k: 'spell', sk: 'spell', items: [[['c', 'a', 't'], ['s']], [['b', 'a', 'g'], ['o']], [['m', 'a', 'n'], ['t']], [['j', 'a', 'm'], ['p']]] }] },
    { n: '短元音 i，还有 sh 和 ch', stops: [
      { n: '拼一拼', k: 'blend', items: [['p', 'ig', 'pig'], ['p', 'in', 'pin'], ['s', 'ix', 'six'], ['k', 'id', 'kid'], ['f', 'ish', 'fish'], ['sh', 'ip', 'ship'], ['ch', 'ick', 'chick']] },
      { n: '中间是 a 还是 i', k: 'gap', sk: 'si', items: [['pig', 'i', 'a'], ['bat', 'a', 'i'], ['six', 'i', 'a'], ['bib', 'i', 'a'], ['man', 'a', 'i'], ['kid', 'i', 'a']] },
      { n: '听词选词', k: 'find', sk: 'sight', items: [['the', 'he', 'they'], ['is', 'it', 'as'], ['see', 'she', 'so'], ['on', 'no', 'in'], ['has', 'his', 'had'], ['you', 'your', 'yes']] },
      { n: '两个字母，一个音', k: 'gap', sk: 'dg', items: [['ship', 'sh', 'ch', 'th'], ['chick', 'ch', 'sh', 'th'], ['fish', 'sh', 'ch', 'th'], ['bath', 'th', 'sh', 'ch']] },
      { n: '把词拼出来', k: 'spell', sk: 'spell', items: [[['p', 'i', 'g'], ['a']], [['p', 'i', 'n'], ['m']], [['sh', 'i', 'p'], ['ch', 'a']], [['f', 'i', 'sh'], ['th', 'a']]] }] },
    { n: '单元挑战', ch: 1, stops: [
      { n: '自己读词', k: 'read', sk: 'sa', items: [['bat', 'cat', 'bag'], ['map', 'man', 'van'], ['hat', 'rat', 'jam']] },
      { n: '自己读词', k: 'read', sk: 'si', items: [['pin', 'pig', 'lips'], ['bib', 'kid', 'six'], ['fish', 'dish', 'ship']] },
      { n: '读句子', k: 'sent', sk: 'sent', items: [['I see a cat.', 'cat', 'rat', 'dog'], ['The pig is in the van.', 'van>pig', 'bag>pig', 'van>cat'], ['The cat has a hat.', 'cat+hat', 'cat+map', 'pig+hat'], ['The rat is on the bag.', 'rat/bag', 'cat/bag', 'rat/bus'], ['The fish is in the dish.', 'dish>fish', 'bath>fish', 'dish>chick']] },
      { n: '把词拼出来', k: 'spell', sk: 'spell', items: [[['m', 'a', 'p'], ['i', 'n']], [['s', 'i', 'x'], ['a', 'z']], [['d', 'i', 'sh'], ['a', 'ch']]] },
      { n: '加油题', k: 'find', sk: 'magic', plus: 1, items: [['cape', 'cap', 'cup'], ['kite', 'kit', 'cat'], ['tape', 'tap', 'top'], ['pine', 'pin', 'pan']] }] }] }],
  4: [{ n: '词的零件和狂风暴雨', e: 'Word Parts and Wild Weather', days: [
    { n: '单词：前缀、后缀、猜词义', stops: [
      { n: '词的零件', k: 'blend', items: [['un', 'happy', 'not happy', 'un- 表示“不”'], ['re', 'build', 'to build again', 're- 表示“再一次”'], ['pre', 'view', 'to see something before others do', 'pre- 表示“在……之前”'], ['mis', 'spell', 'to spell the wrong way', 'mis- 表示“弄错”'], ['dis', 'agree', 'to not agree', 'dis- 表示“不、相反”'], ['care', 'ful', 'full of care', '-ful 表示“充满”'], ['care', 'less', 'without care', '-less 表示“没有”']] },
      { n: '选对零件', k: 'q', sk: 'affix', items: [
        { q: '___build = to build again', o: ['re', 'un', 'mis'], w: 're- 表示“再一次”。rebuild 是重新建。' },
        { q: '___safe = not safe', o: ['un', 're', 'pre'], w: 'un- 表示“不”。unsafe 是不安全。' },
        { q: '___read = to read something the wrong way', o: ['mis', 're', 'pre'], w: 'mis- 表示“弄错”。reread 是再读一遍，misread 才是读错。' },
        { q: 'hope___ = full of hope', o: ['ful', 'less', 'able'], w: '-ful 表示“充满”。hopeless 正好相反，是没有希望。' },
        { q: 'fear___ = without fear', o: ['less', 'ful', 'er'], w: '-less 表示“没有”。fearless 是什么都不怕。' },
        { q: '___appear = to go out of sight', o: ['dis', 're', 'mis'], w: 'dis- 表示“相反”。appear 是出现，disappear 是消失。' }] },
      { n: '这个词是什么意思', k: 'q', sk: 'affix', items: [
        { q: 'What does “preheat” mean?', o: ['to heat before', 'to heat again', 'to not heat'], w: 'pre- 是“在……之前”。烤蛋糕前先把烤箱预热，就是 preheat。' },
        { q: 'What does “misplace” mean?', o: ['to put in the wrong place', 'to put back again', 'to put in place before others'], w: 'mis- 是“弄错”，misplace 是放错地方。' },
        { q: 'What does “powerless” mean?', o: ['without power', 'full of power', 'powerful again'], w: '-less 是“没有”，powerless 是没有力量。' },
        { q: 'What does “rewrite” mean?', o: ['to write again', 'to write badly', 'to write before'], w: 're- 是“再一次”，rewrite 是重写。' }] },
      { n: '根据上下文猜词义', k: 'q', sk: 'ctx', items: [
        { q: 'The path was so **narrow** that we had to walk in a single line.', o: ['not wide', 'very steep', 'full of mud'], w: '要排成一队才走得过去，说明路很窄。' },
        { q: 'After hiking all day without food, Maya was **famished**. She ate three bowls of soup.', o: ['very hungry', 'very sleepy', 'very proud'], w: '一整天没吃东西，又喝了三碗汤，所以是非常饿。' },
        { q: 'The old bridge was **fragile**, so only one person could cross at a time.', o: ['easy to break', 'hard to find', 'painted brightly'], w: '一次只能过一个人，说明桥很容易坏。' },
        { q: 'Leo was **reluctant** to jump into the pool. He stood at the edge for ten minutes.', o: ['not wanting to', 'excited to', 'the first one to'], w: '在池边站了十分钟，说明他不太想跳。' },
        { q: 'The storm was **brief**. It was over in five minutes.', o: ['short', 'loud', 'dangerous'], w: '下一句给了线索：五分钟就结束了，所以是短暂。' }] }] },
    { n: '读科普文，认识完整的句子', stops: [
      { n: '台风是怎么长大的', k: 'q', sk: 'info', text: TYPHOON, items: [
        { q: 'What is this text mostly about?', o: ['how typhoons form and what they are like', 'why hurricanes are worse than typhoons', 'how to build a house that is safe in a storm', 'why the sky is clear inside the eye'], w: '每一段都在讲台风：是什么、怎么长大、台风眼、登陆以后。只讲到一小处的不是主旨。' },
        { q: 'What happens right after warm, wet air rises from the sea?', o: ['Cooler air rushes in.', 'The storm moves over land.', 'The wind stops.'], w: '第二段说 cooler air rushes in to take its place。' },
        { q: 'Tap the sentence that gives another name for this kind of storm.', pv: 'In the Atlantic Ocean, the same kind of storm is called a hurricane.', sk: 'evid', w: '在大西洋，同样的风暴叫 hurricane。' },
        { q: 'In the last part, what does “weakens” most likely mean?', o: ['loses strength', 'moves faster', 'turns around'], w: '台风没有了暖水的能量，所以力量变小。weak 就是弱。', sk: 'ctx' },
        { q: 'Tap the sentence that tells why a typhoon weakens over land.', pv: 'When a typhoon moves over land, it weakens because it has lost the warm water that feeds it.', sk: 'evid', w: '看到 because，后面就是原因。' },
        { q: 'Why is it dangerous to go outside when the eye is overhead?', o: ['The strongest winds will soon come back.', 'The eye is full of rain.', 'The sun is too bright.'], w: '文中说平静不会持久，最强的风很快就到。要把两句话连起来想。' }] },
      { n: '什么是完整的句子', k: 'note', h: 'A complete sentence needs two parts.', li: [['Who or what?', '说的是谁、是什么'], ['Does what?', '做什么，或者怎么样'], ['The tall girl laughed.', '完整：有谁，也有做什么'], ['The tall girl.', '不完整：她怎么了？'], ['When the tall girl laughed.', '不完整：有 when，话还没说完']] },
      { n: '完整还是不完整', k: 'q', sk: 'gram', keep: 1, items: [
        { q: 'Rain fell all night.', o: ['Complete', 'Not complete'], w: '有谁（rain），也有做什么（fell）。' },
        { q: 'The dog under the table.', o: ['Not complete', 'Complete'], w: '只说了哪只狗，没说它做什么。' },
        { q: 'Because the bus was late.', o: ['Not complete', 'Complete'], w: 'because 开头，后面还缺结果。' },
        { q: 'My sister plays the violin.', o: ['Complete', 'Not complete'], w: '有谁（my sister），也有做什么（plays）。' },
        { q: 'Running down the hill.', o: ['Not complete', 'Complete'], w: '没说是谁在跑。' },
        { q: 'We laughed.', o: ['Complete', 'Not complete'], w: '虽然只有两个词，但谁和做什么都有了。' }] },
      { n: '把句子补完整', k: 'q', sk: 'gram', items: [
        { q: 'Which one is a complete sentence?', o: ['The wind shook the windows.', 'The wind in the trees.', 'When the wind blew.'], w: 'The wind（谁）shook the windows（做什么）。' },
        { q: 'Because the road was flooded, ___', o: ['we stayed home.', 'and very deep.', 'on the way to school.'], w: '前面是原因，后面要有完整的结果。' },
        { q: '___ was waiting at the door.', o: ['A wet kitten', 'Under the', 'Quickly'], w: '缺的是谁。A wet kitten 可以当主语。' }] }] },
    { n: '单元挑战', ch: 1, stops: [
      { n: '红色的补丁', k: 'q', sk: 'fic', text: PATCH, items: [
        { q: 'What problem does Nina have at the start of the story?', o: ['Her kite is torn on the day of the contest.', 'She cannot find her brother.', 'She forgot to build a kite.', 'There is no wind.'], w: '第一段最后一句说风筝中间裂了一条长口子。' },
        { q: 'Tap the sentence that shows Nina trying to calm herself.', pv: 'She took a slow breath and counted to five.', sk: 'evid', w: '慢慢吸一口气，数到五，是在让自己冷静。' },
        { q: '“The clock on the wall was a runner that would not slow down.” What does this mean?', o: ['Time was passing quickly.', 'The clock was broken.', 'Someone was running in the kitchen.'], w: '这是比喻：钟像跑步的人一样不停，说明时间过得很快。', sk: 'ctx' },
        { q: '“It wobbled like a sleepy duck.” This sentence is a…', o: ['simile', 'metaphor', 'fact'], w: '用 like 或 as 来打比方，叫 simile（明喻）。', sk: 'ctx' },
        { q: 'Which words best describe Nina?', o: ['calm and forgiving', 'lazy and careless', 'proud and selfish', 'shy and quiet'], w: '她很生气，却没有骂弟弟，还和他一起修。' },
        { q: 'What is a theme of this story?', o: ['Being kind can matter more than winning.', 'Never let anyone touch your things.', 'Contests are always unfair.', 'Kites are easy to fix.'], w: '风筝没得奖，姐弟俩却都很开心。主题是整个故事想告诉我们的道理。' }] },
      { n: '语法和标点', k: 'q', sk: 'gram', items: [
        { q: 'The girl ___ sits next to me is from Brazil.', o: ['who', 'which', 'where'], w: '说的是人，用 who。' },
        { q: 'That is the park ___ we flew our kites.', o: ['where', 'who', 'which'], w: '说的是在哪里做事，用 where。' },
        { q: '___ going to miss the bus!', o: ['They’re', 'Their', 'There'], w: 'They’re 是 they are 的缩写。', },
        { q: 'The twins lost ___ keys.', o: ['their', 'there', 'they’re'], w: 'their 是“他们的”。' },
        { q: 'Which one is written correctly?', o: ['“I’m ready,” said Tom.', '“I’m ready” said Tom.', 'I’m ready, “said Tom.”'], w: '引号只包住说的话，逗号放在引号里面。', sk: 'punc' },
        { q: 'Which one is written correctly?', o: ['I wanted to play outside, but it was raining.', 'I wanted to play outside but, it was raining.', 'I wanted to play outside but it, was raining.'], w: '两个完整的句子用 but 连起来，逗号放在 but 前面。', sk: 'punc' },
        { q: 'Which one is written correctly?', o: ['We visited Tokyo in July.', 'We visited tokyo in July.', 'we visited Tokyo in july.'], w: '句子开头、地名和月份都要大写。', sk: 'punc' }] },
      { n: '单词大考验', k: 'q', sk: 'affix', items: [
        { q: 'Which word means “to use again”?', o: ['reuse', 'misuse', 'useless'], w: 're- 是“再一次”。misuse 是用错，useless 是没有用。' },
        { q: 'Which word means “not fair”?', o: ['unfair', 'fairly', 'fairness'], w: 'un- 是“不”。' },
        { q: 'Ben was **speechless** when he saw the giant cake.', o: ['too surprised to talk', 'talking loudly', 'giving a speech'], w: 'speech 是说话，-less 是“没有”，所以惊讶得说不出话。' },
        { q: 'I **misjudged** the jump and landed in the puddle.', o: ['judged wrongly', 'judged again', 'judged before'], w: 'mis- 是“弄错”，估计错了才会掉进水坑。' },
        { q: 'Plant the seeds in a **sunny** spot. They will not grow in the shade.', o: ['with a lot of sun', 'without sun', 'near water'], w: '后一句给了线索：在阴凉处长不出来，所以要有很多阳光。', sk: 'ctx' }] }] }] }],
};

function EnglishGame(X) {
  const { $, $$, acts, show, later, hush, hand, confetti, sfx, touch, today, kid, lab } = X, PASS = .7;
  let E = null; // 正在做的一天：d 第几天，k 第几关，i 第几题，st 每关星星，n f 计分的题数和一次答对数
  const units = p => ENGLISH[p.g], data = p => p.eg ||= { u: 0, days: {}, sk: {}, w: [] };
  const unit = () => units(X.me)[data(X.me).u], key = (p, d) => `${p.g}-${data(p).u}-${d}`, rec = (p, d) => data(p).days[key(p, d)];
  const canDo = (p, d) => !d || !!rec(p, d) || !!data(p).open || !!(rec(p, d - 1) && rec(p, d - 1).on !== today());
  /* 朗读：zh 中文，en 英文，slow 放慢，ph 字母发的音（只有录音，系统声音会读成字母名）。整段都录过才放录音，不混用两种声音 */
  const hasPh = x => !!X.vox?.has(X.voxId('sound:' + x)), idsOf = x => x.ph ? [X.voxId('sound:' + x.ph)] : x.en ? X.clipsE(x.en) : X.clips(x.zh);
  async function playClips(list, cs, then) {
    const id = ++tid, talk = X.talk, s0 = X.screen, pl = X.player(), ok = () => id === tid && talk === X.talk && s0 === X.screen; cs.flat().forEach(c => X.fetchClip(c).catch(() => { }));
    for (let i = 0; i < list.length; i++) for (const c of cs[i]) {
      let url; try { url = await X.fetchClip(c); } catch { if (ok()) speak(list.slice(i), then, 1); return; } // 断网时换自带的声音
      if (!ok()) return; const { el, slow } = list[i];
      try { pl.src = url; pl.playbackRate = slow ? .65 : 1; await pl.play(); } catch { return; }
      if (!ok()) return; el?.classList.add('spk'); await new Promise(r => { pl.onended = pl.onpause = pl.onerror = r; }); el?.classList.remove('spk'); if (!ok()) return;
    }
    then?.();
  }
  let tid = 0, keep = [];
  function speak(list, then, tts) {
    list = list.filter(x => x && (x.en || x.zh || x.ph && !tts && hasPh(x.ph))); if (!list.length) return; hush(); if (X.db.mute) return;
    if (X.vox && !tts) { const cs = list.map(idsOf); if (cs.every(Boolean)) return playClips(list, cs, then); list = list.filter(x => !x.ph); }
    const id = ++tid, y = window.speechSynthesis, s0 = X.screen; if (X.db.mute || !y) return;
    try {
      const vs = y.getVoices(), us = vs.filter(v => /^en[-_]US/i.test(v.lang)), en = us.find(v => /Samantha|Ava|Allison|Google US/.test(v.name)) || us[0], zh = vs.find(v => /^zh[-_]CN/i.test(v.lang));
      keep = list.map((x, i) => {
        const u = new SpeechSynthesisUtterance(x.en || x.zh); u.lang = x.en ? 'en-US' : 'zh-CN'; const v = x.en ? en : zh; if (v) u.voice = v; u.rate = x.slow ? .45 : kid(X.me) ? .8 : .92;
        const ok = () => id === tid && s0 === X.screen;
        u.onstart = () => { if (ok()) { $$('.spk').forEach(e => e.classList.remove('spk')); x.el?.classList.add('spk'); } };
        u.onend = () => { x.el?.classList.remove('spk'); if (ok() && i === list.length - 1) then?.(); }; return u;
      });
      const go = () => id === tid && s0 === X.screen && keep.forEach(u => y.speak(u)); setTimeout(go, 60); // Safari 刚取消时马上读会漏掉
    } catch { }
  }
  const word = w => [{ en: w }, { en: w, slow: 1 }], clean = s => s.replace(/\*\*/g, '').replace(' = ', ' means: ').replace(/_+/g, ' blank ');
  const picOf = w => { // 'van>pig' 猪在车里，'rat/bag' 老鼠在包上，'cat+hat' 猫和帽子
    const m = w.match(/^(\w+)([>/+])(\w+)$/), one = x => EPIC[x].startsWith('<') ? EPIC[x] : `<i>${EPIC[x]}</i>`;
    return `<span class="ep ${m ? { '>': 'in', '/': 'on', '+': 'wi' }[m[2]] : ''}" aria-label="${w}">${m ? one(m[1]) + one(m[3]) : one(w)}</span>`;
  };
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>').replace(/_{3}/g, '<u class="blank"></u>');
  const stars = (n, s) => [1, 2, 3].map(i => star(i <= n, s)).join('');

  /* 单元首页：三天，一天一座岛 */
  acts.eng = id => {
    if (typeof id === 'string') X.me = X.db.ps[id]; const p = X.me, K = kid(p), U = unit(), next = U.days.findIndex((_, d) => !rec(p, d)), cur = data(p).cur, half = cur && cur.key === key(p, cur.d) ? cur : null;
    const passed = next < 0 && rec(p, 2).best >= PASS, msg = next < 0 ? (passed ? '这个单元学会了！' : '再闯一次单元挑战！') : canDo(p, next) ? (half?.d === next ? '接着闯！' : `今天是第 ${next + 1} 天`) : '今天完成了，明天再来！', go = next < 0 ? (passed ? -1 : 2) : canDo(p, next) ? next : -1;
    show(`<div class="map quest zho eng"><div class="bar"><button class="rnd" data-a="home" aria-label="返回">${icon('back')}</button><div class="me">${critter(p.av)}<span>${esc(p.name)}</span></div><div class="grow"></div><div class="purse">${coin} ${X.purse(p)}</div></div>
    <div class="qh"><h2>英语第 ${data(p).u + 1} 单元　${U.n}</h2><p class="esub" lang="en">${U.e}</p><h2>${msg}</h2></div>
    <div class="etrail">${U.days.map((D, d) => { const r = rec(p, d), on = canDo(p, d); return `<button class="eday ${r ? 'past' : ''} ${d === go ? 'now' : ''}" data-a="engDay:${d}" ${on ? '' : 'disabled'} aria-label="第 ${d + 1} 天，${D.n}">${X.island(['frog', 'dial', 'boss'][d])}<b>第 ${d + 1} 天</b><span>${D.n}</span><span class="stars">${r ? stars(r.st, 26) : on ? stars(0, 26) : '还没开'}</span></button>`; }).join('')}</div>
    ${go >= 0 ? `<button class="big sun" data-a="engDay:${go}">${lab(half?.d === go ? '接着闯' : '开始', 'play')}</button>` : ''}</div>`, () => acts.eng());
    if (!p.nv) speak([{ zh: msg }]); if (go >= 0) hand(() => [$('.eng .big')], 3500);
  };
  acts.engDay = d => {
    d = +d; const p = X.me, c = data(p).cur; if (!canDo(p, d)) return;
    E = c && c.key === key(p, d) ? { ...c, st: [...c.st] } : { key: key(p, d), d, k: 0, st: [], n: 0, f: 0, s: 0 }; stop();
  };
  const D = () => unit().days[E.d], stopNow = () => D().stops[E.k];
  const save = () => { data(X.me).cur = { key: E.key, d: E.d, k: E.k, st: E.st, n: E.n, f: E.f, s: E.s }; touch(X.me); };
  function stop() { // 一关：题目换着顺序出；中途退出，下次从这一关开头接着做
    save(); const s = stopNow(); E.i = 0; E.ok = 0; E.miss = 0; E.t0 = Date.now(); E.items = s.k === 'note' ? [s] : s.k === 'blend' || s.text ? s.items : shuffle(s.items); item();
  }
  const HINT = { blend: '点一点两块字母，把它们拼起来。', hear: '听一听，点对的图。', gap: '听一听，缺了哪个字母？', spell: '听一听，按顺序点字母，把词拼出来。', read: '自己读一读，点对的图。', find: '听一听，点对的词。', sent: '自己读句子，点对的图。', q: '点一个答案。', note: '看一看，记住了就往下走。' };
  function item() {
    const s = stopNow(), x = E.items[E.i], K = kid(X.me), N = E.items.length; E.x = x; E.tries = 0; E.lock = false;
    const hint = x.pv ? '在短文里点一句话。' : s.k === 'blend' && !K ? '点一点，把词拼起来，看它的意思。' : HINT[s.k];
    show(`<div class="play eng zho" style="--sky:${['#c9f0ff', '#d9e6ff', '#ffe6bf', '#d8f7dd', '#ffe0ea'][E.k % 5]}"><div class="bar"><button class="rnd" data-a="eng" aria-label="退出">${icon('back')}</button><b class="cnt">${E.k + 1} / ${D().stops.length}</b><div class="prog"><i style="width:${E.i / N * 100}%"></i></div>${s.k === 'note' || s.k === 'blend' ? '' : `<button class="rnd pen" data-a="draft" aria-label="草稿纸" aria-pressed="false">${icon('pen')}${K ? '' : '<span>草稿</span>'}</button>`}<button class="rnd" data-a="engSay" aria-label="读出来">${icon('say')}</button></div>
    <div class="ask">${s.n}${s.plus ? '（不算成绩）' : ''}</div><div id="mech" class="${s.text ? 'withtext' : ''}"></div><div class="tip" aria-live="polite">${critter(X.me.av)}<p>${hint}</p></div></div>`);
    E.hint = hint; KIND[s.k]($('#mech'), x, s); const first = !E.i;
    E.say = (again) => speak([(first || again) && (K || again) ? { zh: hint } : null, ...E.voice], E.said); if (!X.me.nv && (K || s.k === 'blend')) E.say(); // 四年级的题自己读，点喇叭才读
    hand(() => E.lock ? [$('.tip button')] : [$('#mech [data-hint]') || $('#mech button')], first ? 4500 : 10000);
  }
  acts.engSay = () => E.say(true);
  function tip(t, cls, btn) { const e = $('.tip'); e.className = 'tip ' + cls; $('p', e).textContent = t; $('button', e)?.remove(); if (btn) e.insertAdjacentHTML('beforeend', `<button class="big" data-a="engNext">${lab('下一题', 'next')}</button>`); }
  function count(ok) { // 每题只记第一次
    const s = stopNow(), k = E.x.sk || s.sk; if (!k) return; const v = data(X.me).sk[k] || [0, 0]; data(X.me).sk[k] = [v[0] + ok, v[1] + 1];
    if (ok) E.ok++; else { const x = E.x, t = x.q ? `${x.q.replace(/\*\*/g, '')}　答案：${x.pv || x.o[0]}` : s.k === 'spell' ? `拼词 ${x[0].join('')}` : `${s.n}：${x[0]}`; data(X.me).w = [t, ...data(X.me).w.filter(w => w !== t)].slice(0, 20); }
  }
  function right(then = []) {
    if (E.lock) return; E.lock = true; const f = !E.tries; count(f ? 1 : 0); sfx.ok(); $('.prog i').style.width = (E.i + 1) / E.items.length * 100 + '%';
    const w = E.x.w; tip(w || pick(f ? ['答对了！', '真厉害！', '太棒了！'] : ['改对了，很好！', '这次对了！']), 'good', w); let gone = 0; const go = () => { if (!gone++) acts.engNext(); };
    if (w) return; if (then.length && !X.db.mute) speak(then, () => later(go, 250)); later(go, then.length ? 4500 : 1100); // 有讲解就等孩子自己点下一题
  }
  function wrong(reveal, voice) {
    if (E.lock) return; E.tries++; sfx.no(); const last = E.tries > 1 || (E.x.o && E.x.o.length < 3);
    if (!last) { tip('再想一想，还有一次机会。', 'bad'); if (kid(X.me) && voice) speak(voice); return; }
    E.lock = true; count(0); reveal(); tip(E.x.w || '看一看，这个才对。', 'bad', 1); if (kid(X.me)) speak([{ zh: '看一看，这个才对。' }, ...(voice || [])]);
  }
  acts.engNext = () => { E.i++; E.i < E.items.length ? item() : stopEnd(); };
  function stopEnd() {
    const s = stopNow(), N = E.items.length, graded = !!s.sk && !s.plus; E.s += Math.min(900, (Date.now() - E.t0) / 1000);
    if (graded) { E.n += N; E.f += E.ok; } const st = !s.sk ? 3 : E.ok === N ? 3 : E.ok >= N * PASS ? 2 : 1; E.st[E.k] = st; if (s.sk) X.me.earn = (X.me.earn || 0) + E.ok;
    E.k++; if (E.k >= D().stops.length) return dayEnd(); save(); sfx.win();
    const m = !s.sk ? '学会了，来试试！' : st === 3 ? '全部一次答对！' : '过关了，继续加油！';
    show(`<div class="fin zho eng">${critter(X.me.av)}<div class="row">${stars(st, 70)}</div><h2>${m}</h2><p>${E.k} / ${D().stops.length} 关</p><button class="big sun" data-a="engGo">${lab('下一关', 'play')}</button></div>`); if (kid(X.me)) speak([{ zh: m }]); hand(() => [$('.fin .big')], 3000);
  }
  acts.engGo = () => stop();
  function dayEnd() {
    const p = X.me, g = data(p), old = rec(p, E.d), r = E.n ? E.f / E.n : 1, st = r >= .9 ? 3 : r >= PASS ? 2 : 1;
    g.days[E.key] = { on: old?.on || today(), n: E.n, f: E.f, s: Math.round(E.s), best: Math.max(old?.best || 0, r), st: Math.max(old?.st || 0, st), t: (old?.t || 0) + 1 }; delete g.cur; p.days[today()] = 1; touch(p);
    const ch = D().ch, m = ch ? (r >= PASS ? '单元挑战通过了！' : '差一点点，再练一次就能通过！') : '今天的英语完成了！'; sfx.win(); if (!ch || r >= PASS) confetti();
    show(`<div class="fin zho eng">${critter(p.av)}<div class="row">${stars(st, 76)}</div><h2>${m}</h2><p>一次答对 ${E.f} / ${E.n}</p><div class="row mid"><button class="big sun" data-a="eng">${lab('好的', 'ok')}</button></div></div>`); speak([{ zh: m }]);
  }

  /* 题型 */
  const choose = (el, opts, good, voice, after, cls = '') => { // 选一个：opts 是 [值, 画面]
    el.insertAdjacentHTML('beforeend', `<div class="eopts n${opts.length} ${cls}">${opts.map(o => `<button>${o[1]}</button>`).join('')}</div>`); const bs = $$('.eopts button', el);
    bs.forEach((b, i) => b.onclick = () => { if (E.lock || b.disabled) return; if (opts[i][0] === good) { b.classList.add('r'); right(after); } else { b.classList.add('w'); b.disabled = true; wrong(() => bs[opts.findIndex(o => o[0] === good)].classList.add('r'), voice); } });
  };
  const KIND = {
    blend: (el, [a, b, w, zh]) => {
      const full = a + b, K = !zh; el.innerHTML = `<div class="blend" lang="en"><button class="bl a">${a}</button><button class="bl b">${b}</button></div><div class="bout">${K ? '' : `<p lang="en"><b>${a.length < 4 && b.length > 3 ? a + '-' : a}</b> + <b>${b === 'ful' || b === 'less' ? '-' + b : b}</b></p>`}</div>`; E.voice = K ? [{ ph: a, el: $('.a', el) }, { ph: b, el: $('.b', el) }] : []; E.x = {};
      $$('.bl', el).forEach(t => t.onclick = () => { const box = $('.blend', el); if (box.classList.contains('join')) return speak(E.voice); box.classList.add('join'); sfx.pop(); E.voice = K ? [{ en: w, slow: 1 }, { en: w }] : [{ en: full }, { en: w }];
        $('.bout', el).innerHTML = K ? picOf(w) : `<p lang="en">${esc(w)}</p><p>${esc(zh)}</p>`; tip(K ? '拼好了！' : `${full}，拼好了！`, 'good', 1); speak(E.voice); });
      E.say = null; E.said = null;
    },
    hear: (el, [w, ...no]) => { E.voice = word(w); choose(el, shuffle([w, ...no]).map(x => [x, picOf(x)]), w, word(w), [{ en: w }], 'pics'); },
    read: (el, [w, ...no]) => { E.voice = []; el.innerHTML = `<div class="ew" lang="en">${w}</div>`; choose(el, shuffle([w, ...no]).map(x => [x, picOf(x)]), w, [], [{ en: w }], 'pics'); },
    sent: (el, [t, ok, ...no]) => { E.voice = []; el.innerHTML = `<div class="ew es" lang="en">${t}</div>`; choose(el, shuffle([ok, ...no]).map(x => [x, picOf(x)]), ok, [], [{ en: t }], 'pics'); },
    find: (el, [w, ...no]) => { E.voice = word(w); choose(el, shuffle([w, ...no]).map(x => [x, `<span lang="en">${x}</span>`]), w, word(w), [{ en: w }], 'words'); },
    gap: (el, [w, g, ...no]) => {
      const i = w.indexOf(g), rest = `${w.slice(0, i)}|${w.slice(i + g.length)}`.split('|'); E.voice = word(w); el.innerHTML = `<div class="gap">${picOf(w)}<div class="ew" lang="en">${rest[0]}<u class="blank"></u>${rest[1]}</div></div>`;
      choose(el, (no.length > 1 ? shuffle([g, ...no]) : ['a', 'i']).map(x => [x, `<span lang="en">${x}</span>`]), g, word(w), [{ ph: g }, { en: w, slow: 1 }, { en: w }], 'words');
      new MutationObserver((_, o) => { if (E.lock) { o.disconnect(); $('.blank', el)?.replaceWith(Object.assign(document.createElement('mark'), { textContent: g })); } }).observe($('.eopts', el), { subtree: true, attributes: true });
    },
    spell: (el, [ls, more]) => {
      const w = ls.join(''), tiles = shuffle([...ls, ...more]); let put = []; E.voice = word(w);
      el.innerHTML = `<div class="gap">${picOf(w)}<div class="slots" lang="en">${ls.map(() => '<button class="slot"></button>').join('')}</div></div><div class="eopts words tiles n${tiles.length}">${tiles.map(t => `<button data-hint><span lang="en">${t}</span></button>`).join('')}</div>`;
      const S = $$('.slot', el), T = $$('.tiles button', el), draw = () => { S.forEach((s, i) => { s.textContent = put[i] == null ? '' : tiles[put[i]]; }); T.forEach((t, i) => { t.disabled = put.includes(i); }); };
      S.forEach((s, i) => s.onclick = () => { if (!E.lock && put[i] != null) { put = put.slice(0, i); sfx.tap(); draw(); } });
      T.forEach((t, i) => t.onclick = () => {
        if (E.lock || put.length >= ls.length) return; put.push(i); sfx.tap(); draw(); if (put.length < ls.length) return speak([{ ph: tiles[i], el: t }]);
        if (put.every((n, j) => tiles[n] === ls[j])) { S.forEach(s => s.classList.add('r')); return right([{ en: w, slow: 1 }, { en: w }]); }
        const good = put.findIndex((n, j) => tiles[n] !== ls[j]); S.forEach((s, j) => j >= good && s.classList.add('no')); const at = E.x;
        wrong(() => { put = []; ls.forEach((l, j) => { S[j].textContent = l; S[j].classList.add('r'); }); }, word(w)); if (!E.lock) setTimeout(() => { if (E.x !== at || E.lock) return; S.forEach(s => s.classList.remove('no')); put = put.slice(0, good); draw(); }, 600); // 前面拼对的字母留着
      });
    },
    note: (el, x) => { E.voice = [{ en: x.h }, ...x.li.map(l => ({ en: l[0] }))]; el.innerHTML = `<div class="enote"><h2 lang="en">${esc(x.h)}</h2>${x.li.map(([a, b]) => `<p><b lang="en">${esc(a)}</b><span>${b}</span></p>`).join('')}</div>`; tip(HINT.note, '', 1); },
    q: (el, x, s) => {
      const T = s.text; el.innerHTML = `${T ? `<article class="etext ${x.pv ? 'tapme' : ''}" lang="en"><h3>${esc(T.h)}<button class="chip" data-r>${icon('say')}</button></h3>${T.p.map(p => `<p>${p.map(t => `<span class="sen" ${x.pv ? 'role="button"' : ''}>${esc(t)}</span>`).join(' ')}</p>`).join('')}</article>` : ''}<div class="eq"><div class="eqq" lang="en">${rich(x.q)}</div></div>`;
      const sens = $$('.sen', el), box = $('.eq', el); E.voice = [{ en: clean(x.q) }, ...(x.o || []).map(o => ({ en: o }))];
      if (T) { if (E.top) $('.etext', el).scrollTop = E.top; $('.etext', el).onscroll = e => { E.top = e.target.scrollTop; }; if (!E.i) { E.top = 0; $('.etext', el).scrollTop = 0; } $('[data-r]', el).onclick = () => speak([{ en: T.h }, ...sens.map(e => ({ en: e.textContent, el: e }))]); }
      if (x.pv) return sens.forEach(e => e.onclick = () => { if (E.lock || e.classList.contains('w')) return; if (e.textContent === x.pv) { e.classList.add('r'); right(); } else { e.classList.add('w'); wrong(() => { const g = sens.find(e => e.textContent === x.pv); g.classList.add('r'); g.scrollIntoView({ block: 'nearest' }); }); } });
      choose(box, (s.keep ? ['Complete', 'Not complete'] : shuffle(x.o)).map(o => [o, `<span lang="en">${esc(o)}</span>`]), x.o[0], null, [], 'lines2');
    },
  };

  /* 家长页：每种能力一次答对的比例，用来调难度 */
  acts.engOpen = id => { const g = data(X.db.ps[id]); g.open = !g.open; touch(X.db.ps[id]); acts.parent(); };
  return {
    card: p => ENGLISH_ON && units(p) ? `<button class="engo" data-a="eng:${esc(p.id)}" aria-label="${esc(p.name)}，学英语"><b lang="en">Aa</b>学英语<small>${(n => `第 ${data(p).u + 1} 单元${n < 0 ? '完成' : `第 ${n + 1} 天`}`)(units(p)[data(p).u].days.findIndex((_, d) => !rec(p, d)))}</small></button>` : '',
    parent: p => {
      if (!ENGLISH_ON || !units(p)) return ''; const g = data(p), U = units(p)[g.u];
      return `<h3 style="margin-top:16px">英语第 ${g.u + 1} 单元（试玩）　${U.n}</h3>${U.days.map((D, d) => { const r = rec(p, d); return `<p>第 ${d + 1} 天　${D.n}：${r ? `最近一次答对 ${r.f} / ${r.n}，用了 ${Math.max(1, Math.round(r.s / 60))} 分钟，做过 ${r.t} 次` : '还没做'}</p>`; }).join('')}
      ${Object.keys(g.sk).length ? Object.entries(g.sk).map(([k, v]) => `<div class="sk"><span>${ESKILL[k]}</span><div><i style="width:${v[0] / v[1] * 100}%"></i></div><span>${v[0]} / ${v[1]}</span></div>`).join('') : ''}${g.w.length ? `<p style="margin-top:8px">最近没有一次答对的英语题：</p><div class="wr">${g.w.slice(0, 10).map(w => `<span>${esc(w)}</span>`).join('')}</div>` : ''}
      <button class="chip" style="margin:12px 0;padding:0 18px" data-a="engOpen:${esc(p.id)}">${g.open ? '改回一天开一天' : '先打开三天的英语'}</button>`;
    },
    merge: (a, b) => { if (!a || !b) return a || b; const n = { ...b, ...a, days: { ...b.days, ...a.days }, sk: { ...b.sk, ...a.sk } }; for (const k in b.days) if ((a.days[k]?.best || 0) < b.days[k].best) n.days[k] = b.days[k]; for (const k in b.sk) if ((a.sk[k]?.[1] || 0) < b.sk[k][1]) n.sk[k] = b.sk[k]; return n; },
  };
}
