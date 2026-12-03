// 이야기 파일 검사:  node tools/check.js [이름 …]   (이름 없으면 js/manifest.js 의 전부)
// 쪽 id 겹침 · next/go 대상 · 놀이 종류 · 놀이가 가리키는 prop · 줄 시트 · who 가 voices 에 있는지.
// 수준: young · older 글(모양 · 길이) · 놀이 수준 덮어쓰기(합친 뒤 다시 검사) · 낱말 퀴즈(답 번호) · 수준마다 막다른 길 없음. 깨끗하면 '경고 0'.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const KNOWN = ['find', 'drag', 'rhythm', 'count', 'tapmany', 'sort'];
const ANIMS = ['wiggle', 'hop', 'spin', 'grow', 'shrink', 'fly', 'fade', 'shake', 'bounce', 'sparkle'];
const LEVELS = ['young', 'kid', 'older'];
const YOUNG_MAX = 16;   // 아기 글 한 줄 글자 수(빈칸 · 문장 부호 포함) — 사용자 결정 '15자 안팎'

const ctx = { window: {}, stories: [] };
ctx.STORY = s => ctx.stories.push(s);
vm.createContext(ctx);
let names = process.argv.slice(2);
if (!names.length) { vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/manifest.js'), 'utf8'), ctx); names = ctx.window.STORY_FILES || []; }

let warn = 0;
const W = (sid, msg) => { warn++; console.log(`경고 [${sid}] ${msg}`); };
for (const n of names) {
  const f = path.join(ROOT, 'stories', n + '.js');
  if (!fs.existsSync(f)) { W(n, `파일 없음 ${f}`); continue; }
  const before = ctx.stories.length;
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { W(n, `읽기 실패: ${e.message}`); continue; }
  if (ctx.stories.length !== before + 1) { W(n, 'STORY() 를 한 번만 불러야 함'); continue; }
  const st = ctx.stories[before], sid = st.id || n, voices = st.voices || {}, sheets = st.sheets || {};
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
      if (pr.tap) { who(`${at}.${pr.id}.tap`, pr.tap.say); anim(`${at}.${pr.id}.tap`, pr.tap.anim); }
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
  console.log(`[${sid}] 쪽 ${pages.length}`);
}
console.log(`경고 ${warn}`);
process.exitCode = warn ? 1 : 0;
