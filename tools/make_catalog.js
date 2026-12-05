// 책장 목록 만들기:  node tools/make_catalog.js   → books/catalog.js (window.CATALOG = [...])
// books/<id>/story.js(STORY) · books/<id>/dex.js(DEX) 를 읽어 책장에 필요한 것만 뽑음 — 앱은 처음에 이 파일만 읽고,
// 책을 펼 때 그 책의 story.js · timings.js 를 읽음(engine.js loadBook). 책을 더하거나 제목 · 소개 · 쪽 · 놀이를 바꾸면 다시 실행.
// tools/check.js 가 같은 build() 로 만든 것과 books/catalog.js 가 같은지 봄(다르면 경고).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), BOOKS = path.join(ROOT, 'books');
const CAT_ORDER = ['옛이야기', '동물 친구', '탈것', '공룡', '생활 습관', '마음', '도감'];   // 책장 줄 차례(engine.js CATS 와 같게) — 모르는 갈래는 뒤에
const ACT_ORDER = ['find', 'drag', 'rhythm', 'count', 'tapmany', 'sort', 'choice', 'quiz'];

// 책 하나 읽기 → { id, type, file, data } (data = STORY 또는 DEX 에 넘긴 그대로)
function readBook(id) {
  for (const [file, type] of [['story.js', 'story'], ['dex.js', 'dex']]) {
    const f = path.join(BOOKS, id, file);
    if (!fs.existsSync(f)) continue;
    const got = [], ctx = { window: {}, STORY: s => got.push(s), DEX: d => got.push(d) };
    vm.createContext(ctx); vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
    if (got.length !== 1) throw new Error(`${f}: ${type === 'dex' ? 'DEX' : 'STORY'}() 를 한 번만 불러야 함`);
    return { id, type, file, data: got[0] };
  }
  return null;
}
const bookIds = () => fs.readdirSync(BOOKS, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name)
  .filter(id => readBook(id));

// 스티커(책 최상위 stickers) → 책장 목록에 { id, img, name, how, hint(얻는 법 한 줄), sfx(붙인 스티커를 누를 때) } — 스티커북은 책을 안 읽고 이 목록만 씀
const ACT_NAME = { find: '찾기', drag: '옮기기', rhythm: '박자', count: '세기', tapmany: '톡톡', sort: '나누기' };
const LV_NAME = { young: '🍼 아기', kid: '🎈 어린이', older: '📚 스스로 읽기' };
const eul = w => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '을' : '를');   // 받침 있으면 을
function stickers(d, ps) {
  if (!Array.isArray(d.stickers)) return undefined;
  const shown = (ps || []).filter(p => !p.level);
  return d.stickers.map(s => {
    const [k, v] = String(s.how).split(':'), pg = (ps || []).find(p => p.id === v);
    const hint = k === 'finish' ? (ps ? '끝까지 읽으면' : '모두 만나면') : k === 'quiz' ? '낱말 퀴즈를 다 맞히면'
      : k === 'level' ? `${LV_NAME[v] || v}로 끝까지 읽으면` : k === 'group' ? `${v}${eul(v)} 다 만나면`
      : k === 'activity' && pg ? `${shown.indexOf(pg) + 1}쪽 ${ACT_NAME[(pg.activity || {}).type] || ''} 놀이를 하면` : '';
    const tap = (ps || []).flatMap(p => p.props || []).find(p => p.img === s.img && p.tap && p.tap.sfx);
    return { id: s.id, img: s.img || '', name: s.name, how: s.how, hint, sfx: tap ? tap.tap.sfx : 'twinkle' };
  });
}

function entry(b) {
  const d = b.data;
  if (b.type === 'dex') {
    return { id: b.id, type: 'dex', title: d.title, intro: d.intro || '', category: d.category || '도감', color: d.color || '#3fa66b',
      pages: (d.entries || []).length, acts: ['quiz'], ages: [3, 9], face: false, stickers: stickers(d) };
  }
  const ps = d.pages || [], acts = new Set();
  ps.forEach(p => { if (p.activity) acts.add(p.activity.type); if (p.choice) acts.add('choice'); if (p.quiz) acts.add('quiz'); });
  const has = k => ps.some(p => Array.isArray(p[k]) && p[k].length);
  return { id: b.id, type: 'story', title: d.title, intro: d.intro || '', category: d.category || '이야기', color: d.color || '#ffb37a',
    pages: ps.filter(p => !p.level).length,                 // 모든 수준에 보이는 쪽(수준 전용 퀴즈 쪽은 뺌)
    acts: ACT_ORDER.filter(k => acts.has(k)).concat([...acts].filter(k => !ACT_ORDER.includes(k))), ages: [has('young') ? 3 : 6, has('older') ? 9 : 8], face: !!d.face, stickers: stickers(d, ps) };
}

function build() {
  const rank = c => (CAT_ORDER.includes(c) ? CAT_ORDER.indexOf(c) : CAT_ORDER.length);
  return bookIds().map(id => entry(readBook(id)))
    .sort((a, b) => rank(a.category) - rank(b.category) || a.id.localeCompare(b.id));
}
const text = list => '// node tools/make_catalog.js 가 만듦 — 고치지 말 것(책 파일을 고치고 다시 실행)\n' +
  `window.CATALOG = [\n${list.map(b => '  ' + JSON.stringify(b)).join(',\n')},\n];\n`;

module.exports = { build, text, readBook, bookIds, BOOKS };
if (require.main === module) {
  const list = build(), f = path.join(BOOKS, 'catalog.js');
  fs.writeFileSync(f + '.tmp', text(list)); fs.renameSync(f + '.tmp', f);
  console.log(`책 ${list.length}권 → books/catalog.js: ${list.map(b => b.id).join(' · ')}`);
}
