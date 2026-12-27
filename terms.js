// 双语：中文讲解里的数学名词，旁边显示英文。用词按学校用的 Illustrative Mathematics（1、4 年级词汇表）
// 英文只加在显示上（CSS 画出来的），不改中文原句，所以录好的朗读照样能用
// 每个词：[中文, 英文]；英文是 '' 的，表示这几个字连在一起时不是名词，要跳过
const TERMS = [
  // 不是名词的写法
  ...'左边 右边 上边 下边 旁边 外边 里边 两边 一边 哪边 个一个 几个一样 几个一个 几个一起 个一百 个一千 个一万 很小时 乘除法 加减法 个一组 个一样 个一圈 圆圈 巧克力 玉米 小角 大小数 长一些 总分母'.split(' ').map(z => [z, '']),
  // 加减和数
  ['加法', 'addition'], ['减法', 'subtraction'], ['加号', 'plus sign'], ['减号', 'minus sign'], ['等号', 'equal sign'], ['算式', 'equation'], ['数轴', 'number line'], ['凑十法', 'make ten'],
  ['两位数', 'two-digit number'], ['几个十', 'tens'], ['几个一', 'ones'], ['个十', 'tens'], ['个一', 'ones'], ['个位', 'ones place'], ['十位', 'tens place'], ['百位', 'hundreds place'], ['千位', 'thousands place'], ['十万位', 'hundred-thousands place'], ['万位', 'ten-thousands place'],
  ['十分位', 'tenths place'], ['百分位', 'hundredths place'], ['大于', 'greater than'], ['小于', 'less than'], ['四舍五入', 'rounding'], ['竖式', 'standard algorithm'],
  // 乘除
  ['乘法', 'multiplication'], ['除法', 'division'], ['因数对', 'factor pair'], ['一对因数', 'factor pair'], ['因数', 'factor'], ['倍数', 'multiple'], ['质数', 'prime number'], ['合数', 'composite number'], ['部分积', 'partial product'], ['部分商', 'partial quotient'], ['被除数', 'dividend'], ['除数', 'divisor'], ['商', 'quotient'], ['余数', 'remainder'],
  // 分数和小数
  ['相等的分数', 'equivalent fractions'], ['同分母', 'common denominator'], ['分子', 'numerator'], ['分母', 'denominator'], ['带分数', 'mixed number'], ['假分数', 'fraction greater than 1'], ['分数', 'fraction'], ['小数点', 'decimal point'], ['小数', 'decimal'], ['整数', 'whole number'], ['一半', 'a half'], ['四分之一', 'a fourth'],
  // 图形和角
  ['面积', 'area'], ['周长', 'perimeter'], ['平行四边形', 'parallelogram'], ['四边形', 'quadrilateral'], ['三角形', 'triangle'], ['长方形', 'rectangle'], ['正方形', 'square'], ['梯形', 'trapezoid'], ['菱形', 'rhombus'], ['圆', 'circle'], ['条边', 'side'], ['条直的边', 'side'],
  ['直角', 'right angle'], ['锐角', 'acute angle'], ['钝角', 'obtuse angle'], ['平角', 'straight angle'], ['量角器', 'protractor'], ['顶点', 'vertex'], ['角', 'angle', 'corner'], ['对称轴', 'line of symmetry'], ['对称', 'symmetry'], ['平行', 'parallel'], ['垂直', 'perpendicular'], ['相交', 'intersect'], ['直线', 'line'],
  // 时间和单位
  ['半点', 'half past'], ['整点', "o'clock"], ['短针', 'hour hand'], ['长针', 'minute hand'], ['长度', 'length'], ['千米', 'kilometer'], ['厘米', 'centimeter'], ['毫米', 'millimeter'], ['米', 'meter'], ['千克', 'kilogram'], ['毫升', 'milliliter'], ['克', 'gram'], ['小时', 'hour'], ['分钟', 'minute'],
].sort((a, b) => b[0].length - a[0].length); // 长的先认，“因数对”不会认成“因数”
const TRE = new RegExp(TERMS.map(t => t[0]).join('|'), 'g'), TM = new Map(TERMS.map(t => [t[0], t]));
const enOf = (z, g) => { const t = TM.get(z); return !t ? '' : g <= 2 && t[2] || t[1]; };

// 单元的英文名，和学校课本一样
const UNIT_EN = {
  1: ['Adding, Subtracting, and Working with Data', 'Addition and Subtraction Story Problems', 'Adding and Subtracting Within 20', 'Numbers to 99', 'Adding Within 100', 'Length Measurements Within 120', 'Geometry and Time', 'Putting It All Together'],
  4: ['Factors and Multiples', 'Fraction Equivalence and Comparison', 'Extending Operations to Fractions', 'From Hundredths to Hundred-thousands', 'Multiplicative Comparison and Measurement', 'Multiplying and Dividing Multi-digit Numbers', 'Angles and Angle Measurement', 'Properties of Two-dimensional Shapes', 'Putting It All Together'],
};

// 英文词卡：[中文, 英文, 小图]。小图要让不认字的孩子也看得懂；算式里 [ ] 圈出说的是哪一个数
const WD = (() => {
const mk = s => `<div class="wm">${fm(s).replace(/\[(.+?)\]/g, '<mark>$1</mark>')}</div>`;
const shp = p => vis.shapes([p]), pts = '-55 48L55 48L0 -52Z', sqr = '-52 -52H52V52H-52Z';
const ang = (a, p = 80) => V(200, 130, `<path d="M185 115H60L${60 + 110 * Math.cos(a * Math.PI / 180)} ${115 - 110 * Math.sin(a * Math.PI / 180)}" fill="none" stroke="${RED}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" ${a > 90 ? 'transform="translate(30 0)"' : ''}/>`);
const hands2 = w => V(200, 200, `<circle cx="100" cy="100" r="92" fill="#fff" stroke="${RED}" stroke-width="9"/><path d="M100 100L146 126" stroke="${w ? '#c3cedd' : BLU}" stroke-width="15" stroke-linecap="round"/><path d="M100 100V26" stroke="${w ? BLU : '#c3cedd'}" stroke-width="9" stroke-linecap="round"/>`);
const lines2 = s => V(200, 130, `<g stroke="${RED}" stroke-width="8" stroke-linecap="round" fill="none">${s}</g>`);
const bar2 = (k, a, b) => V(260, 110, `<rect x="8" y="12" width="${a}" height="34" fill="${k ? '#c3cedd' : RED}"/><rect x="8" y="64" width="${b}" height="34" fill="${k ? RED : '#c3cedd'}"/>`);
return {
  add: ['加', 'add', mk('3 [+] 2')], sum: ['加起来的得数', 'sum', mk('3 + 2 = [5]')], equation: ['算式', 'equation', mk('[3 + 2 = 5]')], subtract: ['减', 'subtract', mk('7 [−] 2')], diff: ['减出来的得数', 'difference', mk('7 − 2 = [5]')],
  unknown: ['不知道的数', 'unknown', mk('5 + [?] = 8')], more: ['更多', 'more', V(200, 100, [0, 1, 2, 3, 4].map(i => `<circle cx="${24 + i * 38}" cy="28" r="15" fill="${RED}"/>`).join('') + [0, 1].map(i => `<circle cx="${24 + i * 38}" cy="74" r="15" fill="#c3cedd"/>`).join(''))], fewer: ['更少', 'fewer', V(200, 100, [0, 1, 2, 3, 4].map(i => `<circle cx="${24 + i * 38}" cy="28" r="15" fill="#c3cedd"/>`).join('') + [0, 1].map(i => `<circle cx="${24 + i * 38}" cy="74" r="15" fill="${RED}"/>`).join(''))],
  make10: ['凑成 10', 'make ten', vis.ten(8, 2)], doubles: ['两个一样的数', 'doubles', mk('[6 + 6]')], teen: ['十几', 'teen number', mk('11、[14]、17')], ten: ['十', 'ten', vis.tens(1, 0)], tens: ['几个十', 'tens', vis.tens(3, 0)], ones: ['几个一', 'ones', V(200, 50, [0, 1, 2, 3].map(i => `<rect x="${20 + i * 44}" y="10" width="30" height="30" fill="${RED}"/>`).join(''))], two: ['两位数', 'two-digit number', mk('[47]')],
  gt: ['大于', 'greater than', mk('42 [>] 38')], lt: ['小于', 'less than', mk('38 [<] 42')], more10: ['多 10', 'ten more', mk('35 → [45]')], less10: ['少 10', 'ten less', mk('35 → [25]')], equal: ['一样多', 'equal', mk('30 + 2 [=] 32')],
  length: ['长度', 'length', V(260, 90, `<rect x="10" y="12" width="240" height="34" fill="${RED}"/><path d="M12 70H248M12 58V82M248 58V82" stroke="#0c2350" stroke-width="5"/>`)], longer: ['更长', 'longer', bar2(0, 240, 130)], shorter: ['更短', 'shorter', bar2(1, 240, 130)],
  tri: ['三角形', 'triangle', shp(pts)], rect: ['长方形', 'rectangle', shp('-72 -42H72V42H-72Z')], sq: ['正方形', 'square', shp(sqr)], circle: ['圆', 'circle', shp('o')], side: ['边', 'side', V(170, 150, `<path d="M20 130H150L85 20Z" fill="#dbeeff" stroke="#0c2350" stroke-width="5"/><path d="M20 130H150" stroke="${RED}" stroke-width="11" stroke-linecap="round"/>`)], corner: ['角', 'corner', V(170, 150, `<path d="M20 130H150L85 20Z" fill="#dbeeff" stroke="#0c2350" stroke-width="5"/><circle cx="85" cy="22" r="17" fill="none" stroke="${RED}" stroke-width="8"/>`)],
  half: ['一半', 'a half', vis.pie(2, 1)], fourth: ['四分之一', 'a fourth', vis.pie(4, 1)], oclock: ['整点', "o'clock", vis.clock(3, 0)], halfpast: ['半点', 'half past', vis.clock(3, 30)], hh: ['短针', 'hour hand', hands2(0)], mh: ['长针', 'minute hand', hands2(1)],
  factor: ['因数', 'factor', mk('[3] × [4] = 12')], pair: ['因数对', 'factor pair', mk('12：[3, 4]')], multiple: ['倍数', 'multiple', mk('6、[12]、[18]、[24]')], prime: ['质数', 'prime number', mk('7 = 1 × 7')], comp: ['合数', 'composite number', mk('9 = 3 × 3')],
  num: ['分子', 'numerator', '<div class="wm"><span class="fr"><i><mark>3</mark></i><i>4</i></span></div>'], den: ['分母', 'denominator', '<div class="wm"><span class="fr"><i>3</i><i><mark>4</mark></i></span></div>'], nline: ['数轴', 'number line', vis.line(0, 5, 1)], equiv: ['相等的分数', 'equivalent fractions', mk('2/3 = 4/6')], cden: ['一样的分母', 'common denominator', '<div class="wm"><span class="fr"><i>8</i><i><mark>12</mark></i></span>　<span class="fr"><i>9</i><i><mark>12</mark></i></span></div>'],
  frac: ['分数', 'fraction', mk('3/4')], whole: ['整数', 'whole number', mk('[3] × 1/5')], mixed: ['带分数', 'mixed number', mk('1 3/4')], tenths: ['十分之几', 'tenths', mk('3/10 = 0.3')], hund: ['百分之几', 'hundredths', mk('3/100 = 0.03')], dec: ['小数', 'decimal', mk('0.37')], dpoint: ['小数点', 'decimal point', mk('0[.]37')],
  round: ['取整', 'round', mk('47,300 → [50,000]')], digit: ['数字', 'digit', mk('4[7],300')], place: ['数位', 'place value', mk('[4]7,300：40,000')], regroup: ['进位、退位', 'regroup', mk('10 ones → [1 ten]')],
  times: ['是几倍', 'times as many', mk('12 = [3 ×] 4')], km: ['千米', 'kilometer', mk('1 km = 1,000 m')], kg: ['千克', 'kilogram', mk('1 kg = 1,000 g')], product: ['乘出来的得数', 'product', mk('23 × 4 = [92]')], pprod: ['部分积', 'partial product', mk('[80] + [12] = 92')],
  quot: ['商', 'quotient', mk('96 ÷ 4 = [24]')], pquot: ['部分商', 'partial quotient', mk('[20] + [4] = 24')], rem: ['余数', 'remainder', mk('23 ÷ 5 = 4 … [3]')], divi: ['被除数', 'dividend', mk('[23] ÷ 5')],
  angle: ['角', 'angle', ang(50)], right: ['直角', 'right angle', ang(90)], acute: ['锐角', 'acute angle', ang(40)], obtuse: ['钝角', 'obtuse angle', ang(130)], straight: ['平角', 'straight angle', lines2('<path d="M15 80H185"/><circle cx="100" cy="80" r="6" fill="#0c2350" stroke="none"/>')], sym: ['对称轴', 'line of symmetry', V(200, 140, `<path d="M100 16L172 124H28Z" fill="#dbeeff" stroke="#0c2350" stroke-width="5"/><path d="M100 4V136" stroke="${RED}" stroke-width="6" stroke-dasharray="11 8"/>`)], para: ['平行', 'parallel lines', lines2('<path d="M15 40H185M15 92H185"/>')], perp: ['垂直', 'perpendicular lines', lines2('<path d="M15 80H185M100 12V122"/>')],
};
})();
const WORDS = {
  g1a: 'add sum equation', g1b: 'subtract diff', g1c: 'unknown equation', g1o: 'more fewer diff', g1d: 'make10 sum', g1p: 'doubles sum', g1e: 'subtract diff', g1f: 'teen ten ones', g1g: 'add sum make10',
  g1h: 'tens ones', g1r: 'tens ones equal', g1i: 'two gt lt', g1j: 'more10 less10', g1k: 'tens ones sum', g1q: 'two tens ones', g1l: 'length longer shorter', g1s: 'tri sq rect circle side corner', g1n: 'half fourth', g1m: 'hh mh oclock halfpast',
  g4a: 'factor pair', g4b: 'multiple prime comp', g4q: 'num den nline', g4c: 'equiv num den', g4d: 'cden gt lt', g4f: 'whole frac', g4g: 'mixed whole frac', g4e: 'num den', g4r: 'whole frac', g4h: 'tenths hund', g4i: 'dec dpoint tenths hund', g4v: 'dec tenths hund', g4j: 'round digit place', g4t: 'digit place gt lt', g4k: 'sum diff regroup',
  g1w: 'more fewer equation', g4w: 'times equation', g4l: 'times km kg', g4m: 'product pprod', g4n: 'quot pquot', g4s: 'quot rem divi', g4o: 'angle right acute obtuse straight', g4p: 'sym para perp',
};
