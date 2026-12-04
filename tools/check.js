// 책 검사:  node tools/check.js [이름 …]   (이름 없으면 books/<id>/ 전부 + books/catalog.js 가 책과 맞는지)
// 책 = books/<id>/story.js(STORY) 또는 books/<id>/dex.js(DEX, 도감). 효과음 이름(js/sfx.js) · tapmany step 도 봄.
// 쪽 id 겹침 · next/go 대상 · 놀이 종류 · 놀이가 가리키는 prop · 줄 시트 · who 가 voices 에 있는지.
// 수준: young · older 글(모양 · 길이) · 놀이 수준 덮어쓰기(합친 뒤 다시 검사) · 낱말 퀴즈(답 번호) · 수준마다 막다른 길 없음. 깨끗하면 '경고 0'.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const KNOWN = ['find', 'drag', 'rhythm', 'count', 'tapmany', 'sort'];
const ANIMS = ['wiggle', 'hop', 'spin', 'grow', 'shrink', 'fly', 'fade', 'shake', 'bounce', 'sparkle', 'none'];   // none: 움직이는 그림(sprite)이 폴짝을 맡을 때(12-04)
const LEVELS = ['young', 'kid', 'older'];
const YOUNG_MAX = 16;   // 아기 글 한 줄 글자 수(빈칸 · 문장 부호 포함) — 사용자 결정 '15자 안팎'

const Cat = require('./make_catalog.js');
// 효과음 이름: js/sfx.js 의 SFX.names(모르는 이름은 엔진이 pop 으로 바꿔 조용히 틀림)
const sctx = { window: {} }; vm.createContext(sctx);
const SFX_NAMES = vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/sfx.js'), 'utf8') + ';SFX.names', sctx);

const args = process.argv.slice(2);
let warn = 0;
const W = (sid, msg) => { warn++; console.log(`경고 [${sid}] ${msg}`); };
const books = [];
for (const n of args.length ? args : Cat.bookIds()) {
  try { const b = Cat.readBook(n); if (b) books.push(b); else W(n, `books/${n}/story.js · dex.js 없음`); }
  catch (e) { W(n, `읽기 실패: ${e.message}`); }
}
if (!args.length) {   // 책장 목록이 책과 같은지(다르면 node tools/make_catalog.js)
  const cf = path.join(Cat.BOOKS, 'catalog.js');
  let want = null; try { want = Cat.text(Cat.build()); } catch (e) { W('catalog', `만들기 실패: ${e.message}`); }
  if (want != null && (!fs.existsSync(cf) || fs.readFileSync(cf, 'utf8') !== want)) W('catalog', 'books/catalog.js 가 책과 다름 → node tools/make_catalog.js');
}
for (const b of books.filter(b => b.type === 'story')) {
  const st = b.data, n = b.id, sid = st.id || n, voices = st.voices || {}, sheets = st.sheets || {};
  if (st.id !== n) W(n, `id '${st.id}' 가 폴더 이름 '${n}' 과 다름`);
  const sfx = (where, x) => { if (x && !SFX_NAMES.includes(x)) W(sid, `${where}: 모르는 효과음 '${x}'`); };
  const pages = st.pages || [], ids = new Set();
  if (!pages.length) { W(sid, '쪽이 없음'); continue; }
  pages.forEach(p => { if (ids.has(p.id)) W(sid, `쪽 id 겹침: ${p.id}`); ids.add(p.id); });
  const target = (where, id) => { if (id !== 'end' && !ids.has(id)) W(sid, `${where}: 없는 쪽 '${id}'`); };
  const who = (where, o) => { if (o && !(o.who in voices)) W(sid, `${where}: who '${o.who}' 가 voices 에 없음`); };
  const anim = (where, a) => {
    [].concat(a || []).forEach(x => {
      const nm = typeof x === 'string' ? x : (x.type || x.name);
      if (nm.startsWith('sheet:')) { if (!sheets[nm.slice(6)]) W(sid, `${where}: 없는 시트 '${nm.slice(6)}'`); }
      else if (!ANIMS.includes(nm)) W(sid, `${where}: 모르는 움직임 '${nm}'`);
    });
  };
  const checkAct = (at, a, props) => {
    if (!KNOWN.includes(a.type)) W(sid, `${at}: 모르는 놀이 '${a.type}'`);
    if (['drag', 'tapmany'].includes(a.type) && !props.has(a.target)) W(sid, `${at}: ${a.type} target '${a.target}' prop 없음`);
    if (a.type === 'rhythm' && a.target && !props.has(a.target)) W(sid, `${at}: rhythm target '${a.target}' prop 없음`);
    if (a.type === 'rhythm' && a.sheet && !sheets[a.sheet]) W(sid, `${at}: 없는 시트 '${a.sheet}'`);
    if (a.type === 'drag' && a.snap != null && typeof a.snap !== 'number' && !['big', 'tight'].includes(a.snap)) W(sid, `${at}: drag snap '${a.snap}' 은 big · tight · 숫자`);
    if (a.type === 'count') {
      const n = [...props].filter(id => id.startsWith(a.what || '\u0000')).length;
      if (!n) W(sid, `${at}: count what '${a.what}' 로 시작하는 prop 없음`);
      else if (n !== a.answer) W(sid, `${at}: count 답 ${a.answer} ≠ prop 수 ${n}`);
      if (a.choices && !a.choices.includes(a.answer)) W(sid, `${at}: count 보기에 답이 없음`);
    }
    if (a.type === 'sort') {
      const kinds = new Set((a.bins || []).map(b => String(b.kind)));
      (a.items || []).forEach(it => { if (!kinds.has(String(it.kind))) W(sid, `${at}: sort '${it.img}' 의 kind '${it.kind}' 바구니 없음`); });
    }
    if (a.type === 'tapmany' && a.step != null && !(a.step && Array.isArray(a.step.to) && a.step.to.length === 2 && a.step.to.every(Number.isFinite))) W(sid, `${at}: tapmany step 은 { to: [x, y] }`);
    sfx(at, a.sfx); sfx(`${at}.done`, (a.done || {}).sfx);
    if (a.type === 'find' && !(a.items || []).length) W(sid, `${at}: find items 비어 있음`);
    if (a.type === 'find' && a.show != null && !(a.show >= 1 && a.show <= (a.items || []).length)) W(sid, `${at}: find show ${a.show} 이 items 수 밖`);
    const d = a.done || {};
    Object.keys(d.swap || {}).concat(Object.keys(d.anim || {})).forEach(id => { if (!props.has(id)) W(sid, `${at}.done: prop '${id}' 없음`); });
    Object.entries(d.anim || {}).forEach(([id, x]) => anim(`${at}.done.${id}`, x));
    who(`${at}.done`, d.say);
  };
  pages.forEach(p => {
    const at = `${p.id}`, props = new Set((p.props || []).map(x => x.id));
    if (p.next) target(`${at}.next`, p.next);
    if (p.level != null) [].concat(p.level).forEach(l => { if (!LEVELS.includes(l)) W(sid, `${at}: 모르는 level '${l}'(young · kid · older)`); });
    (p.lines || []).forEach((l, i) => who(`${at} 줄 ${i + 1}`, l));
    ['young', 'older'].forEach(lv => {
      const v = p[lv]; if (v == null) return;
      if (!Array.isArray(v) || !v.length) return W(sid, `${at}.${lv}: {who, t} 배열이 아님`);
      v.forEach((l, i) => { if (!l || typeof l.t !== 'string' || !l.t.trim()) W(sid, `${at}.${lv} 줄 ${i + 1}: 글이 없음`); else who(`${at}.${lv} 줄 ${i + 1}`, l); });
      if (lv === 'young') {
        if (v.length !== 1) W(sid, `${at}.young: 아기 글은 한 쪽에 한 줄(${v.length}줄)`);
        v.forEach(l => { if (l && l.t && l.t.length > YOUNG_MAX) W(sid, `${at}.young: 아기 글이 김 ${l.t.length}자 > ${YOUNG_MAX} '${l.t}'`); });
      } else if (v.length < 3 || v.length > 6) W(sid, `${at}.older: 스스로 읽기 글은 3~6줄(${v.length}줄)`);
    });
    (p.props || []).forEach(pr => {
      if (pr.tap) { sfx(`${at}.${pr.id}.tap`, pr.tap.sfx); who(`${at}.${pr.id}.tap`, pr.tap.say); anim(`${at}.${pr.id}.tap`, pr.tap.anim); }
    });
    const a = p.activity;
    if (a) {
      checkAct(at, a, props);
      ['young', 'older'].forEach(lv => { if (a[lv]) checkAct(`${at}[${lv}]`, Object.assign({}, a, a[lv]), props); });
    }
    if (p.quiz) {
      if (a) W(sid, `${at}: activity 와 quiz 를 같이 둘 수 없음`);
      if (!Array.isArray(p.quiz) || !p.quiz.length) W(sid, `${at}.quiz: 문제 배열이 비어 있음`);
      else p.quiz.forEach((q, i) => {
        const qa = `${at}.quiz ${i + 1}`;
        if (!q.q) W(sid, `${qa}: 문제 글(q) 없음`);
        if (!Array.isArray(q.opts) || q.opts.length < 2) W(sid, `${qa}: 보기(opts)가 2개 미만`);
        else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.opts.length) W(sid, `${qa}: answer ${q.answer} 이 보기 번호(0~${q.opts.length - 1}) 밖`);
        if (!q.explain) W(sid, `${qa}: 풀이(explain) 없음 — 맞든 틀리든 보여 줌`);
      });
    }
    if (p.choice) (p.choice.opts || []).forEach((o, k) => target(`${at}.choice ${k + 1}`, o.go));
  });

  // 수준마다: 첫 쪽부터 next · go 를 따라가며(안 보이는 쪽은 그 쪽의 다음으로 건너뜀 — engine.js resolve 와 같은 규칙)
  // 갈 곳 없는 쪽 · 끝('end')에 못 닿는 쪽 · 그 수준 전용인데 닿지 않는 쪽을 찾음
  const byId = Object.fromEntries(pages.map(p => [p.id, p]));
  const raw = p => p.next || (pages[pages.indexOf(p) + 1] || {}).id || 'end';
  LEVELS.forEach(lv => {
    const shows = p => !p.level || [].concat(p.level).includes(lv);
    const res = id => {
      for (let k = 0; k <= pages.length; k++) { if (id === 'end') return id; const p = byId[id]; if (!p) return null; if (shows(p)) return id; id = raw(p); }
      return null;   // 안 보이는 쪽끼리 고리
    };
    const first = res(pages[0].id);
    if (!first || first === 'end') return W(sid, `[${lv}] 보이는 쪽이 하나도 없음`);
    const edges = {}, stack = [first];
    while (stack.length) {
      const id = stack.pop(); if (edges[id]) continue;
      const p = byId[id], outs = p.choice ? (p.choice.opts || []).map(o => o.go) : [raw(p)];
      edges[id] = outs.map(o => { const r = res(o); if (!r) W(sid, `[${lv}] ${id} → '${o}': 갈 쪽이 없음`); return r; }).filter(Boolean);
      if (!edges[id].length) W(sid, `[${lv}] ${id}: 막다른 쪽(갈 곳 없음)`);
      edges[id].forEach(r => { if (r !== 'end') stack.push(r); });
    }
    const ok = new Set(['end']); let grew = true;
    while (grew) { grew = false; for (const id in edges) if (!ok.has(id) && edges[id].some(r => ok.has(r))) { ok.add(id); grew = true; } }
    for (const id in edges) if (!ok.has(id)) W(sid, `[${lv}] ${id}: 끝까지 못 감(고리)`);
    pages.forEach(p => { if (p.level && shows(p) && !edges[p.id]) W(sid, `[${lv}] ${p.id}: 이 수준 전용인데 닿지 않음`); });
  });
  // 스티커: 그림 이름 = 이 책에 나오는 그림(prop · 놀이 물건 · 바뀐 그림 · 갈래 카드 · 배경) 또는 비움(임시 그림)
  const imgs = new Set([st.cover || 'cover']);
  pages.forEach(p => {
    imgs.add(p.bg);
    (p.props || []).forEach(x => { if (typeof x.img === 'string') imgs.add(x.img); });
    const a = p.activity || {};
    [a.item].concat((a.items || []).map(i => i.img), (a.bins || []).map(i => i.img), Object.values((a.done || {}).swap || {}).map(v => (v && v.img) || v),
      ((p.choice || {}).opts || []).map(o => o.img)).forEach(x => { if (typeof x === 'string') imgs.add(x); });
  });
  const hasLv = lv => lv === 'kid' || pages.some(p => Array.isArray(p[lv]) && p[lv].length);
  checkStickers(sid, st.stickers, imgs, (k, v) =>
    k === 'finish' && !v ? true : k === 'quiz' && !v ? pages.some(p => p.quiz) || '퀴즈 쪽이 없음'
      : k === 'level' ? (LEVELS.includes(v) ? hasLv(v) || `${v} 글이 없는 책` : false)
      : k === 'activity' ? ((pages.find(p => p.id === v) || {}).activity ? true : `쪽 '${v}' 에 놀이가 없음`) : false,
    'finish · quiz · level:<young|kid|older> · activity:<쪽 id>');
  console.log(`[${sid}] 쪽 ${pages.length}`);
}
// 스티커 공통: 책마다 3~4개 · id 겹침 · 이름 · 그림 · how(ok(k, v) = true 또는 문제 글)
function checkStickers(sid, list, imgs, ok, hows) {
  if (sid.startsWith('_')) return;   // 시험 책은 스티커 없음
  if (!Array.isArray(list)) return W(sid, 'stickers 없음(책마다 3~4개)');
  if (list.length < 3 || list.length > 4) W(sid, `stickers 는 3~4개(${list.length}개)`);
  const ids = new Set();
  list.forEach((s, i) => {
    const at = `스티커 ${s.id || '#' + (i + 1)}`;
    if (!s.id || !/^[a-z0-9_]+$/.test(s.id)) W(sid, `${at}: id 는 소문자 · 숫자 · _`);
    if (ids.has(s.id)) W(sid, `${at}: id 겹침`); ids.add(s.id);
    if (typeof s.name !== 'string' || !s.name.trim()) W(sid, `${at}: name 없음`);
    if (s.img && !imgs.has(s.img)) W(sid, `${at}: 그림 '${s.img}' 이 책에 없음(비우면 임시 그림)`);
    const [k, ...r] = String(s.how || '').split(':'), r2 = ok(k, r.join(':'));
    if (r2 !== true) W(sid, `${at}: how '${s.how}' — ${r2 || hows}`);
  });
}

// 도감(books/<id>/dex.js, DEX 형식): 필드 · 글 모양 · 퀴즈 답 번호 · 그림 이름 겹침 · 크기 숫자.
const DEX_STR = ['id', 'art', 'name', 'sci', 'group', 'where', 'sizeCompare', 'food', 'young', 'wow'];
for (const b of books.filter(b => b.type === 'dex')) {
  const d = b.data, n = b.id, sid = d.id || n, es = d.entries || [];
  if (d.id !== n) W(n, `id '${d.id}' 가 폴더 이름 '${n}' 과 다름`);
  if (!d.id || !d.title) W(sid, '도감 id · title 없음');
  if (!es.length) { W(sid, '생물(entries)이 없음'); continue; }
  const ids = new Set(), arts = new Set([d.cover || 'cover']);
  es.forEach((e, i) => {
    const at = `${e.id || '#' + (i + 1)}`;
    DEX_STR.forEach(k => { if (typeof e[k] !== 'string' || !e[k].trim()) W(sid, `${at}: ${k} 없음`); });
    if (e.id === 'grid') W(sid, `${at}: id 'grid' 는 모아 보기 쪽 이름이라 못 씀`);
    if (ids.has(e.id)) W(sid, `${at}: id 겹침`); ids.add(e.id);
    if (arts.has(e.art)) W(sid, `${at}: 그림 이름 겹침 '${e.art}'`); arts.add(e.art);
    if (e.art && !/^[a-z0-9_]+$/.test(e.art)) W(sid, `${at}: 그림 이름은 소문자 · 숫자 · _ 만 '${e.art}'`);
    if (typeof e.size !== 'number' || !(e.size > 0)) W(sid, `${at}: size 는 cm 숫자(${e.size})`);
    if (!/^#[0-9a-f]{6}$/i.test(e.colorKey || '')) W(sid, `${at}: colorKey 는 #rrggbb(${e.colorKey})`);
    if (e.young && e.young.length > YOUNG_MAX) W(sid, `${at}: 아기 글이 김 ${e.young.length}자 > ${YOUNG_MAX} '${e.young}'`);
    const arr = (k, lo, hi) => {
      const v = e[k];
      if (!Array.isArray(v) || v.some(t => typeof t !== 'string' || !t.trim())) return W(sid, `${at}: ${k} 는 글 배열`);
      if (v.length < lo || v.length > hi) W(sid, `${at}: ${k} ${lo}~${hi}개(${v.length}개)`);
    };
    arr('kid', 3, 3); arr('older', 4, 6);
    if (e.safety != null && (typeof e.safety !== 'string' || !e.safety.trim())) W(sid, `${at}: safety 가 빈 글`);
    if (!Array.isArray(e.quiz) || e.quiz.length < 1 || e.quiz.length > 2) W(sid, `${at}: quiz 는 1~2문제`);
    else e.quiz.forEach((q, j) => {
      const qa = `${at}.quiz ${j + 1}`;
      if (!q.q) W(sid, `${qa}: 문제 글(q) 없음`);
      if (!Array.isArray(q.opts) || q.opts.length < 2) W(sid, `${qa}: 보기(opts)가 2개 미만`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.opts.length) W(sid, `${qa}: answer ${q.answer} 이 보기 번호(0~${q.opts.length - 1}) 밖`);
      if (!q.explain) W(sid, `${qa}: 풀이(explain) 없음`);
    });
  });
  const groups = new Set(es.map(e => e.group));
  checkStickers(sid, d.stickers, arts, (k, v) => (k === 'finish' && !v) || (k === 'group' && (groups.has(v) || `무리 '${v}' 없음`)), 'finish · group:<무리>');
  console.log(`[${sid}] 도감 ${es.length}마리`);
}
console.log(`경고 ${warn}`);
process.exitCode = warn ? 1 : 0;
