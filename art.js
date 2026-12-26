// 所有画面都是代码画的 SVG，没有外部图片。
const PETS = [
  { n: '团团', c: '#ff7a59', d: '#d94f31', b: 0, e: 'cat', y: 2 }, { n: '泡芙', c: '#35c2e8', d: '#1690ba', b: 2, e: 'fin', y: 1 },
  { n: '芽芽', c: '#6fcf4a', d: '#43a122', b: 1, e: 'leaf', y: 2 }, { n: '长耳', c: '#ff9ac1', d: '#e0658f', b: 2, e: 'bunny', y: 2, p: 30 },
  { n: '电电', c: '#ffcf26', d: '#e39b00', b: 1, e: 'ant', y: 3, p: 40 }, { n: '小角', c: '#a77bf3', d: '#7a4bd0', b: 0, e: 'horn', y: 2, p: 50 },
  { n: '飘飘', c: '#e9f3ff', d: '#a8c4e6', b: 3, e: 'none', y: 2, p: 60 }, { n: '波波', c: '#ff5470', d: '#c92f4b', b: 0, e: 'ant', y: 1, p: 80 },
  { n: '海星', c: '#2bb5a0', d: '#138775', b: 3, e: 'fin', y: 3, p: 100 }, { n: '可可', c: '#b5784a', d: '#87522b', b: 2, e: 'cat', y: 2, p: 120 },
  { n: '夜夜', c: '#3c4fae', d: '#26347f', b: 1, e: 'horn', y: 1, p: 150 }, { n: '金冠', c: '#ffb02e', d: '#dc7a00', b: 0, e: 'crown', y: 2, p: 200 },
];
const BODY = ['M60 22C92 22 104 46 104 73C104 98 86 110 60 110C34 110 16 98 16 73C16 46 28 22 60 22Z', 'M48 24H72C92 24 102 36 102 56V80C102 100 92 110 72 110H48C28 110 18 100 18 80V56C18 36 28 24 48 24Z', 'M60 22C78 22 84 37 88 54C94 66 106 76 104 92C102 108 82 110 60 110S18 108 16 92C14 76 26 66 32 54C36 37 42 22 60 22Z', 'M60 20C88 20 102 40 102 66V106L88 97L74 109L60 99L46 109L32 97L18 106V66C18 40 32 20 60 20Z'];
const TOP = {
  cat: (c, d) => `<path d="M26 48L24 12L52 28Z" fill="${c}"/><path d="M94 48L96 12L68 28Z" fill="${d}"/><path d="M31 34L30 21L41 28Z" fill="#ffe3d6"/>`,
  bunny: (c, d) => `<path d="M42 40C28 20 28 -4 40 -4S54 18 54 34Z" fill="${c}"/><path d="M78 40C92 20 92 -4 80 -4S66 18 66 34Z" fill="${d}"/><path d="M43 28C37 14 37 5 41 5S48 16 48 28Z" fill="#fff" opacity=".5"/>`,
  horn: () => '<path d="M36 34C22 28 20 14 26 6C30 16 38 20 48 25Z" fill="#fff3cf"/><path d="M84 34C98 28 100 14 94 6C90 16 82 20 72 25Z" fill="#efd590"/>',
  ant: (c, d) => `<path d="M60 26V6" stroke="${d}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="4" r="8" fill="#fff"/><circle cx="58" cy="2" r="4" fill="${c}"/>`,
  leaf: () => '<path d="M60 26C56 12 44 4 28 8C32 22 44 28 60 26Z" fill="#2f9e3a"/><path d="M60 26C62 10 74 0 92 4C88 20 76 28 60 26Z" fill="#8be05f"/>',
  fin: (c, d) => `<path d="M34 38C40 16 56 2 78 2C70 12 74 22 88 38Z" fill="${d}"/>`,
  crown: () => '<path d="M34 32L30 4L46 16L60 0L74 16L90 4L86 32Z" fill="#ff4f3a"/><circle cx="60" cy="20" r="5" fill="#fff"/>', none: () => '',
};
let uid = 0;
function critter(i, o = {}) {
  const s = o.spec || PETS[i] || PETS[0], id = 'k' + ++uid, eyes = s.y === 1 ? [[60, 58, 15]] : s.y === 3 ? [[36, 60, 9], [60, 52, 11], [84, 60, 9]] : [[43, 58, 12], [77, 58, 12]];
  return `<svg class="critter" viewBox="0 -8 120 128" aria-hidden="true"><ellipse cx="60" cy="112" rx="42" ry="7" fill="#06204d" opacity=".22"/>
  <path d="M34 100h18v10a9 7 0 0 1-18 0ZM68 100h18v10a9 7 0 0 1-18 0Z" fill="${s.d}"/>${TOP[s.e](s.c, s.d)}<clipPath id="${id}"><path d="${BODY[s.b]}"/></clipPath>
  <path d="${BODY[s.b]}" fill="${s.c}"/><g clip-path="url(#${id})"><path d="M78 10C98 50 88 96 40 114H130V10Z" fill="${s.d}" opacity=".55"/><ellipse cx="58" cy="98" rx="27" ry="24" fill="#fff" opacity=".38"/><ellipse cx="36" cy="36" rx="13" ry="7" transform="rotate(-35 36 36)" fill="#fff" opacity=".45"/></g>
  ${eyes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1.5}" cy="${y + 1}" r="${r * .58}" fill="#13204a"/><circle cx="${x - r * .15}" cy="${y - r * .25}" r="${r * .22}" fill="#fff"/>`).join('')}
  ${o.angry ? '<path d="M28 42L54 50M92 42L66 50" stroke="#13204a" stroke-width="6" stroke-linecap="round"/><path d="M38 82C48 74 72 74 82 82L76 90L69 81L60 90L51 81L44 90Z" fill="#13204a"/>' : '<path d="M46 76C50 90 70 90 74 76Z" fill="#7d1530"/><path d="M53 84C57 80 63 80 67 84C63 88 57 88 53 84Z" fill="#ff8c9b"/>'}
  <circle cx="26" cy="74" r="6" fill="#ff4d6d" opacity=".35"/><circle cx="94" cy="74" r="6" fill="#ff4d6d" opacity=".35"/></svg>`;
}
const MONSTERS = [
  { c: '#8b5cf6', d: '#5b2fc0', b: 0, e: 'horn', y: 3 }, { c: '#e5484d', d: '#a01f2c', b: 1, e: 'horn', y: 1 }, { c: '#16a08a', d: '#0a6d5e', b: 3, e: 'ant', y: 3 },
  { c: '#3b5bdb', d: '#22388f', b: 2, e: 'horn', y: 2 }, { c: '#d9480f', d: '#972d00', b: 0, e: 'fin', y: 1 }, { c: '#495057', d: '#2b3035', b: 1, e: 'crown', y: 3 },
];
const star = (on, s = 26) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9Z" fill="${on ? '#ffc61a' : '#0b2a5e'}" ${on ? 'stroke="#d97e00" stroke-width="1.2"' : 'opacity=".22"'} stroke-linejoin="round"/></svg>`;
const coin = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.6" r="10.4" fill="#c97700"/><circle cx="12" cy="11.4" r="10.4" fill="#ffc61a"/><circle cx="12" cy="11.4" r="7" fill="none" stroke="#e39b00" stroke-width="1.8"/></svg>';
const ICON = {
  back: '<path d="M15 4l-8 8 8 8"/>', say: '<path d="M4 9v6h4l5 4V5L8 9ZM17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19ZM13.500 6.500l4 4"/>', del: '<path d="M9 5h11v14H9l-6-7ZM12 9l5 6M17 9l-5 6"/>', ok: '<path d="M4 13l5 5L20 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', del2: '<path d="M6 6l12 12M18 6L6 18"/>',
  next: '<path d="M9 4l8 8-8 8"/>', play: '<path d="M7 4l13 8-13 8Z" fill="currentColor"/>', cal: '<path d="M4 6h16v14H4ZM4 11h16M8 3v5M16 3v5"/>', book: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14"/>', gem: '<path d="M7 4h10l4 6-9 10L3 10ZM3 10h18"/>', redo: '<path d="M20 12a8 8 0 1 1-3-6M20 3v5h-5"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

const FROG = '<g><ellipse cx="0" cy="4" rx="40" ry="8" fill="#06204d" opacity=".25"/><path d="M-38 0C-50 -20 -30 -34 -22 -20ZM38 0C50 -20 30 -34 22 -20Z" fill="#2f8f2b"/><path d="M0 -62C26 -62 36 -40 34 -20C32 -4 18 2 0 2S-32 -4 -34 -20C-36 -40 -26 -62 0 -62Z" fill="#57c43f"/><path d="M0 -26C14 -26 20 -18 18 -8C14 0 -14 0 -18 -8C-20 -18 -14 -26 0 -26Z" fill="#d9f7b0"/><circle cx="-17" cy="-60" r="13" fill="#57c43f"/><circle cx="17" cy="-60" r="13" fill="#57c43f"/><circle cx="-17" cy="-61" r="8.500" fill="#fff"/><circle cx="17" cy="-61" r="8.500" fill="#fff"/><circle cx="-15" cy="-60" r="4.500" fill="#13204a"/><circle cx="19" cy="-60" r="4.500" fill="#13204a"/><path d="M-14 -38C-6 -30 6 -30 14 -38" stroke="#1d5c1a" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>';

const LAND = {
  bubble: '<ellipse cx="120" cy="104" rx="50" ry="17" fill="#1690ba"/><ellipse cx="120" cy="101" rx="44" ry="13" fill="#5fdcf5"/>' + [[92, 74, 19, '#ff7a9c'], [132, 54, 26, '#ffd23f'], [160, 86, 14, '#8b5cf6'], [104, 32, 13, '#35c2e8'], [120, 90, 11, '#fff']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".92"/><ellipse cx="${x - r * .35}" cy="${y - r * .4}" rx="${r * .3}" ry="${r * .18}" fill="#fff" opacity=".85" transform="rotate(-35 ${x - r * .35} ${y - r * .4})"/>`).join(''),
  abacus: '<path d="M70 112V30L120 8L170 30V112Z" fill="#c2410c"/><path d="M120 8L170 30V112H120Z" fill="#8f2c05"/><path d="M80 40H160V104H80Z" fill="#fff1c9"/>' + [96, 120, 144].map((x, i) => `<path d="M${x} 42V103" stroke="#7a4a21" stroke-width="3"/>` + Array.from({ length: [3, 5, 2][i] }, (_, k) => `<ellipse cx="${x}" cy="${98 - k * 10}" rx="9.500" ry="5" fill="${['#e5383b', '#0a6fd8', '#ffb02e'][i]}"/>`).join('')).join('') + '<path d="M120 8V-6L136 -1L120 4" fill="#ffc61a"/>',
  scale: '<path d="M96 112L112 98H128L144 112Z" fill="#6b4226"/><path d="M116 28H124V100H116Z" fill="#a5672f"/><path d="M120 28H124V100H120Z" fill="#7a4a21"/><g transform="rotate(-9 120 32)"><path d="M56 28H184V36H56Z" fill="#ffb02e"/></g><circle cx="120" cy="30" r="9" fill="#ff5a3c"/><path d="M57 42L38 78H76ZM183 23L164 60H202Z" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M32 78H82C80 92 34 92 32 78ZM158 60H208C206 74 160 74 158 60Z" fill="#e0453a"/><rect x="42" y="56" width="30" height="22" rx="4" fill="#0a6fd8"/><circle cx="183" cy="52" r="9" fill="#8b5cf6"/>',
  frog: '<ellipse cx="120" cy="96" rx="76" ry="23" fill="#0f7fae"/><ellipse cx="120" cy="93" rx="70" ry="18" fill="#3fc0e6"/><ellipse cx="86" cy="96" rx="22" ry="8" fill="#2f9e3a"/><ellipse cx="160" cy="88" rx="17" ry="6" fill="#5bbf43"/><path d="M160 85C154 76 158 70 160 68C162 70 166 76 160 85Z" fill="#ff8ab3"/><g transform="translate(88 92) scale(.95)">' + FROG + '</g>',
  dial: '<path d="M84 114V44H156V114Z" fill="#7c5cd6"/><path d="M120 44H156V114H120Z" fill="#5a3bb0"/><path d="M76 46L120 2L164 46Z" fill="#ff5a3c"/><path d="M120 2L164 46H120Z" fill="#c93a20"/><circle cx="120" cy="66" r="25" fill="#fff"/><circle cx="120" cy="66" r="25" fill="none" stroke="#ffc61a" stroke-width="5"/><path d="M120 66V49M120 66L132 73" stroke="#13204a" stroke-width="4.500" stroke-linecap="round"/><path d="M108 114V102A12 12 0 0 1 132 102V114Z" fill="#2d1b69"/>',
  boss: '<path d="M44 114C70 96 84 50 100 26H142C156 52 170 96 198 114Z" fill="#6b3f4c"/><path d="M122 26H142C156 52 170 96 198 114H130C142 80 136 50 122 26Z" fill="#4c2835"/><path d="M100 26H142C140 40 134 36 131 52C127 60 122 50 121 42C117 62 108 58 107 44C104 38 101 34 100 26Z" fill="#ff5a3c"/><path d="M108 22C98 6 112 4 112 -8C122 0 118 6 126 2C136 8 136 16 132 24Z" fill="#ffc61a"/><circle cx="104" cy="82" r="9" fill="#fff"/><circle cx="136" cy="82" r="9" fill="#fff"/><circle cx="106" cy="83" r="4.500" fill="#13204a"/><circle cx="134" cy="83" r="4.500" fill="#13204a"/><path d="M92 70L112 76M148 70L128 76" stroke="#13204a" stroke-width="5" stroke-linecap="round"/><path d="M102 100L108 94L114 100L120 94L126 100L132 94L138 100" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>',
};
const PALM = '<path d="M30 112C34 92 30 78 24 66" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M24 66C8 58 0 66 -4 76C8 72 16 72 24 66C22 50 10 46 0 48C10 54 16 60 24 66C32 50 44 50 52 58C40 58 32 62 24 66C38 68 44 76 44 86C36 76 30 72 24 66Z" fill="#2f9e3a"/>';
const island = id => `<svg viewBox="-10 -16 260 172" aria-hidden="true"><ellipse cx="120" cy="132" rx="122" ry="20" fill="#7fd6ff" opacity=".5"/><path d="M4 122C10 100 60 94 120 94S230 100 236 122C230 144 180 150 120 150S10 144 4 122Z" fill="#e0a043"/><path d="M4 118C10 96 60 90 120 90S230 96 236 118C230 138 180 142 120 142S10 138 4 118Z" fill="#ffe08a"/>${id === 'boss' || id === 'frog' ? '' : PALM}${LAND[id]}</svg>`;

const HAND = '<svg width="74" height="84" viewBox="0 0 74 84" aria-hidden="true"><circle cx="17" cy="10" r="10" fill="#ffc61a" opacity=".55"/><path d="M11 12a7 7 0 0 1 14 0V38l4-1a6 6 0 0 1 9 2 6 6 0 0 1 9 2 6 6 0 0 1 9 6V60C56 74 47 82 35 82 22 82 17 74 6 56 2 49 10 44 14 50Z" fill="#fff" stroke="#0c2350" stroke-width="4" stroke-linejoin="round"/></svg>';
