'use strict';
// 그림책 엔진: 책장 · 쪽 보기 · 읽어 주기 · 물건 누르기 · 갈래 · 끝 도장 · 엄마 아빠 녹음.
// 이야기 형식 = docs/story-format.md. 놀이(activity) 여섯 가지는 js/activities.js.
//
// 시험용 주소(헤드리스 캡처용):  index.html?story=_demo&page=p02   (바로 그 쪽)
//   &auto=0  읽어 주기 끔 · &parent=1 어른(녹음) 모드 · &fold=1 글 상자 접기 · &dev 책장에 '_' 이야기도 보임
//   &level=young|kid|older  수준(저장 안 함)
//   &turntest=0.5  0.8초 뒤 다음 쪽으로 넘기다 그 비율에서 멈춤 · &dragtest=0.35  오른쪽 끝에서 무대 너비 35% 끈 채로 멈춤
//
// 낱말 시각 JSON(audio/<id>/<쪽>_<줄번호>.json, tools/make_voice.py 가 만듦) — 받는 모양:
//   [ { "t": 0.10, "d": 0.42, "text": "옛날" }, ... ]
//     t = 시작 초, d = 길이 초(없어도 됨), text = 낱말(줄 글 속 그대로 — 앞에서부터 차례로 찾아 빛냄)
//   text 대신 { "i": 글자 위치(0부터), "len": 글자 수 } 도 받음. { "words": [...] } 로 감싸도 됨.
// file:// 로 열면 브라우저가 JSON 을 못 읽음 → 같은 내용을 audio/<id>/timings.js 로도 두면 씀:
//   TIMINGS('heungbu', { "p01_1": [ ...위 배열... ], "p01_2": [...] });
// 둘 다 없으면 줄 전체를 빛냄.

const KS = { stories: {}, list: [], timings: {} };
function STORY(s) { if (s && s.id && !KS.stories[s.id]) { KS.stories[s.id] = s; KS.list.push(s.id); } }
function TIMINGS(id, map) { KS.timings[id] = Object.assign(KS.timings[id] || {}, map); }

const Q = new URLSearchParams(location.search);
const $ = (s, r = document) => r.querySelector(s);
function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
const stage = $('#stage');
const stageRect = () => stage.getBoundingClientRect();

// ── 설정 ─────────────────────────────────────────
// 수준(책장에서 고름): young 아기 3~5살 · kid 어린이 6~8살 · older 스스로 읽기 9살~. 읽어 주기 기본값은 수준을 따라감(아기만 켬).
const LEVELS = [['young', '🍼', '아기', '3~5살'], ['kid', '🎈', '어린이', '6~8살'], ['older', '📚', '스스로', '9살~']];
const LV_ICON = Object.fromEntries(LEVELS.map(([k, i]) => [k, i]));
const S = Object.assign({ read: false, font: 1, vol: 0.8, level: 'kid' }, Store.get('settings', {}));
if (LV_ICON[Q.get('level')]) { S.level = Q.get('level'); S.read = S.level === 'young'; }
if (Q.get('auto') === '0') S.read = false;
const LV = () => (LV_ICON[S.level] ? S.level : 'kid');
function setLevel(v) { S.level = v; S.read = v === 'young'; applySettings(true); }
function applySettings(save) {
  document.documentElement.dataset.lv = LV();
  document.documentElement.style.setProperty('--fs', [0.85, 1, 1.2][S.font] || 1);
  SFX.setVolume(S.vol);
  if (save) Store.set('settings', S);
}
applySettings();

// ── 쪽마다 지우는 타이머 ────────────────────────────
const timers = new Set();
function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
function every(fn, ms) { const id = setInterval(fn, ms); timers.add(id); return id; }
function clearTimers() { timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers.clear(); }

let cur = null;      // { story, page, pageEl, hist, done, actDone, linesDone, hook }
let parent = Q.get('parent') === '1';

// ── 그림 · 임시 그림 ───────────────────────────────
const COLORS = { red: '#ffb3a7', yellow: '#ffe28a', blue: '#a9d4ff', green: '#b6e3a8', orange: '#ffc98f',
  purple: '#d7b8f3', pink: '#ffc4dc', white: '#f4f1ea', brown: '#d9b99b', black: '#9a948c' };
function colorOf(key) {
  key = String(key || '');
  if (COLORS[key]) return COLORS[key];
  let n = 0; for (const ch of key) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return `hsl(${n % 360} 70% 84%)`;
}
function ph(label, key, bg) {
  if (bg) { const d = h('div', 'ph-bg'); d.append(h('span', 'ph-bg-label', label)); return d; }
  const d = h('div', 'ph'); d.style.setProperty('--c', colorOf(key || label));
  d.append(h('span', 'ph-label', label)); return d;
}
// art/<sid>/<name>.webp, 없으면 임시 그림
function artEl(sid, name, label, key, bg) {
  const box = h('div', 'art');
  if (!name) { box.append(ph(label || '', key, bg)); return box; }
  const im = new Image(); im.alt = label || name; im.draggable = false; im.className = 'img';
  im.onload = () => im.classList.add('ok');
  im.onerror = () => im.replaceWith(ph(label || name, key || name, bg));
  im.src = `art/${sid}/${name}.webp`; box.append(im); return box;
}
const nameOf = who => (cur && cur.story.names || {})[who] || '';
const labelOf = (id, img) => { const n = (cur && cur.story.names) || {}; return n[id] || n[img] || String(img || id || '').replace(/_/g, ' '); };

// 놓인 물건(prop · 놀이 물건 공통): 바깥 = 자리(중심 x,y %) · .fx = 눌렀을 때 움직임 · .idle = 가만히 움직임
function figure(cls, x, y, w, img, label, key) {
  const o = h('div', cls), fx = h('div', 'fx'), idle = h('div', 'idle');
  Object.assign(o.style, { left: x + '%', top: y + '%', width: w + '%' });
  idle.append(artEl(cur.story.id, img, label, key)); fx.append(idle); o.append(fx); return o;
}

// ── 줄 시트 ────────────────────────────────────────
// 그림 = art/<id>/<img>.webp 또는 .png. 칸 자리는 차례로
//  ① 이야기의 sheets.<이름>.rects: [{x,y,w,h}, …](픽셀)
//  ② art/<id>/<img>.manifest.json 의 frame_layout.rows.<state 또는 첫 줄>(sprite-gen compose-atlas, http 로 열 때만 — file:// 은 JSON 을 못 읽음)
//  ③ 가로 한 줄 frames 칸
function loadImg(srcs) {
  return new Promise(res => {
    const im = new Image(), [first, ...rest] = srcs;
    if (!first) return res(null);
    im.onload = () => res(im); im.onerror = () => loadImg(rest).then(res); im.src = first;
  });
}
async function sheetRects(def, sid) {
  if (Array.isArray(def.rects) && def.rects.length) return { rects: def.rects };
  if (location.protocol === 'file:') return null;
  try {
    const r = await fetch(`art/${sid}/${def.img}.manifest.json`); if (!r.ok) return null;
    const m = await r.json(), rows = (m.frame_layout || {}).rows || {}, key = def.state || Object.keys(rows)[0];
    const fps = (((m.animation || {}).rows || {})[key] || {}).fps;
    return rows[key] && rows[key].length ? { rects: rows[key], fps } : null;
  } catch (e) { return null; }
}
function makeSheet(name) {
  const sid = cur.story.id, def = (cur.story.sheets || {})[name] || { img: name, frames: 4, fps: 10 };
  const el = h('div', 'sheet'), me = { el, def, n: def.frames || 4, fps: def.fps || 10, ok: false };
  let i = 0, rects = [], W = 1, H = 1;
  me.set = k => {
    if (!rects.length) return;
    i = ((k % rects.length) + rects.length) % rects.length; const f = rects[i];
    el.style.backgroundSize = `${W / f.w * 100}% ${H / f.h * 100}%`;
    el.style.backgroundPosition = `${W > f.w ? f.x / (W - f.w) * 100 : 0}% ${H > f.h ? f.y / (H - f.h) * 100 : 0}%`;
  };
  me.step = () => me.set(i + 1);
  me.ready = Promise.all([loadImg([`art/${sid}/${def.img}.webp`, `art/${sid}/${def.img}.png`]), sheetRects(def, sid)]).then(([im, lay]) => {
    if (!im) return false;
    W = im.naturalWidth; H = im.naturalHeight;
    if (lay) { rects = lay.rects; if (lay.fps && !def.fps) me.fps = lay.fps; }
    else { const fw = W / me.n; rects = Array.from({ length: me.n }, (_, k) => ({ x: k * fw, y: 0, w: fw, h: H })); }
    me.n = rects.length; me.ok = true;
    Object.assign(el.style, { backgroundImage: `url("${im.src}")`, aspectRatio: `${rects[0].w} / ${rects[0].h}` });
    me.set(0); return true;
  });
  return me;
}
function playSheet(pe, name) {
  const s = makeSheet(name), idle = pe.querySelector('.idle');
  s.ready.then(ok => {
    if (!ok || !pe.isConnected) return runAnim(pe, 'hop');   // 시트 그림이 없으면 깡충으로 대신
    s.el.classList.add('sheet-over'); pe.querySelector('.fx').append(s.el); idle.style.visibility = 'hidden';
    let k = 0;
    const iv = every(() => {
      if (++k < s.n) return s.set(k);
      clearInterval(iv); s.el.remove(); idle.style.visibility = '';
    }, 1000 / s.fps);
  });
}

// ── 움직임 ─────────────────────────────────────────
// 'wiggle' 처럼 이름만, 또는 { type: 'fly', to: [x, y] }, 또는 그 배열. fly · fade 는 끝 모습이 남고 나머지는 잠깐.
function runAnim(pe, a, to) {
  if (!a || !pe) return;
  if (Array.isArray(a)) return a.forEach(x => runAnim(pe, x, to));
  const name = typeof a === 'string' ? a : (a.type || a.name || '');
  to = (typeof a === 'object' && a.to) || to;
  if (name.startsWith('sheet:')) return playSheet(pe, name.slice(6));
  if (name === 'fly') { if (to) { pe.style.left = to[0] + '%'; pe.style.top = to[1] + '%'; } return SFX.play('swoosh'); }
  if (name === 'fade') return pe.classList.add('gone');
  if (name === 'sparkle') return sparkle(pe, 10);
  const fx = pe.querySelector('.fx') || pe;
  fx.classList.remove(fx.dataset.a); void fx.offsetWidth;
  fx.dataset.a = 'a-' + name; fx.classList.add('a-' + name);
}

function centerOf(el) {
  const r = el.getBoundingClientRect(), s = stageRect();
  return [((r.left + r.width / 2) - s.left) / s.width * 100, ((r.top + r.height / 2) - s.top) / s.height * 100];
}
// 반짝 입자: el 가운데(또는 [x,y] %)에서 사방으로
function sparkle(at, n = 8, spread = 9) {
  const host = (cur && cur.pageEl) || stage, [x, y] = Array.isArray(at) ? at : centerOf(at);
  for (let i = 0; i < n; i++) {
    const s = h('i', 'spark'), ang = (i / n) * Math.PI * 2 + Math.random() * 0.6, d = spread * (0.6 + Math.random() * 0.6);
    Object.assign(s.style, { left: x + '%', top: y + '%' });
    s.style.setProperty('--dx', Math.cos(ang) * d * 0.5625 + 'cqw'); s.style.setProperty('--dy', Math.sin(ang) * d + 'cqh');
    s.style.setProperty('--sc', ['#ffd54a', '#ff9fb3', '#9fd8ff', '#b7f0a0', '#fff'][i % 5]);
    host.append(s); setTimeout(() => s.remove(), 1000);
  }
}
function ring(el) {
  const [x, y] = centerOf(el), r = h('i', 'ring'); Object.assign(r.style, { left: x + '%', top: y + '%' });
  cur.pageEl.append(r); setTimeout(() => r.remove(), 700);
}
let toastT = 0;
function toast(msg, ms = 1600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
function celebrate() {
  SFX.play('success');
  for (let i = 0; i < 5; i++) setTimeout(() => sparkle([20 + Math.random() * 60, 25 + Math.random() * 35], 10, 12), i * 140);
  const c = h('div', 'cheer', '참 잘했어요!'); cur.pageEl.append(c); setTimeout(() => c.remove(), 1700);
}

// ── 소리 재생(녹음 → mp3 → 조용히 글만) ────────────────
const estMs = t => Math.min(7000, Math.max(1500, (t || '').length * 170 + 600));
// 하나 재생하고 끝나면 resolve. 파일이 없거나 자동 재생이 막히면 글 길이만큼 기다림.
function playClip(src, text, onTime) {
  const a = new Audio(); a.volume = S.vol;
  let fin = false, iv = 0, silentT = 0, resolve;
  const p = new Promise(r => { resolve = r; });
  const done = () => { if (fin) return; fin = true; clearInterval(iv); clearTimeout(silentT); try { a.pause(); } catch (e) {} resolve(); };
  let silentOn = false;
  const silent = () => { if (silentOn || fin) return; silentOn = true; clearInterval(iv); silentT = setTimeout(done, estMs(text)); };
  a.onended = () => setTimeout(done, 300);
  a.onerror = silent;
  if (src) {
    a.src = src;
    try { const pr = a.play(); if (pr) pr.catch(silent); } catch (e) { silent(); }
    if (onTime) iv = setInterval(() => onTime(a.currentTime), 50);
  } else silent();
  return { promise: p, stop: done };
}

const Narr = {
  tok: 0, clip: null,
  stop() { this.tok++; if (this.clip) { this.clip.stop(); this.clip = null; } lightLine(-1); },
  // idx = 읽을 줄 번호(0부터) 배열. 끝까지 읽으면 true
  async run(idx) {
    this.stop(); const tok = this.tok;
    for (const i of idx) { await this.line(i, tok); if (tok !== this.tok) return false; }
    lightLine(-1); return true;
  },
  async line(i, tok) {
    const st = cur.story, pg = cur.page, ln = linesOf(pg)[i], name = `${pg.id}_${i + 1}${sufOf(pg, i)}${ln.hs || ''}`; // hs = 왕자 음성 접미(js/face.js)
    const rec = await recGet(pg, i);
    if (tok !== this.tok) return;
    const words = rec ? null : await getTimings(st.id, name, ln.t);
    if (tok !== this.tok) return;
    const el = cur.pageEl.querySelectorAll('.line')[i];
    if (words) splitWords(el, ln.t, words);
    lightLine(i);
    const src = rec ? URL.createObjectURL(rec) : `audio/${st.id}/${name}.mp3`;
    this.clip = playClip(src, ln.t, words ? t => lightWord(el, words, t) : null);
    await this.clip.promise;
    if (rec) URL.revokeObjectURL(src);
  },
};

// 수준별 글: 쪽의 young · older 배열(없으면 lines = 어린이 글)
function linesOf(pg) { const v = LV() !== 'kid' && pg[LV()]; return Array.isArray(v) && v.length ? v : (pg.lines || []); }
// 줄 i 의 음성 꼬리표: 수준 글이 같은 자리 lines 와 다르면 '_y' · '_o', 같으면 ''(어린이 파일) — make_voice.py 와 같은 규칙
function sufOf(pg, i) {
  const v = LV() !== 'kid' && pg[LV()], ln = Array.isArray(v) && v[i], base = (pg.lines || [])[i];
  if (!ln || (base && base.t === ln.t && base.who === ln.who)) return '';
  return LV() === 'young' ? '_y' : '_o';
}
// 엄마 아빠 녹음 열쇠 '<id>/<쪽>/<수준>/<n>' — 어린이 글이면 kid, 옛 열쇠 '<id>/<쪽>/<n>' 도 kid 로 읽음
const recKey = (pg, i) => `${cur.story.id}/${pg.id}/${sufOf(pg, i) ? LV() : 'kid'}/${i + 1}`;
async function recGet(pg, i) {
  const k = recKey(pg, i);
  return (await Rec.get(k)) || (k.includes('/kid/') ? Rec.get(`${cur.story.id}/${pg.id}/${i + 1}`) : null);
}

async function getTimings(sid, name, text) {
  let w = (KS.timings[sid] || {})[name];
  if (!w && location.protocol !== 'file:') {
    try { const r = await fetch(`audio/${sid}/${name}.json`); if (r.ok) w = await r.json(); } catch (e) {}
  }
  return normWords(w, text);
}
function normWords(w, text) {
  if (w && !Array.isArray(w)) w = w.words;
  if (!Array.isArray(w)) return null;
  const out = []; let pos = 0;
  for (const x of w) {
    let i = x.i, len = x.len;
    const word = x.text != null ? x.text : x.w;
    if (i == null && word) { i = text.indexOf(word, pos); len = word.length; }
    if (i == null || i < 0 || !len) continue;
    out.push({ t: +x.t || 0, i, len }); pos = i + len;
  }
  return out.length ? out : null;
}
function splitWords(el, text, words) {
  const box = el.querySelector('.txt'); if (box.dataset.split) return;
  box.dataset.split = 1; box.textContent = ''; let pos = 0;
  words.forEach((w, k) => {
    if (w.i > pos) box.append(text.slice(pos, w.i));
    const s = h('span', 'w', text.slice(w.i, w.i + w.len)); s.dataset.k = k; box.append(s); pos = w.i + w.len;
  });
  if (pos < text.length) box.append(text.slice(pos));
}
function lightWord(el, words, t) {
  let k = -1; for (let j = 0; j < words.length; j++) if (words[j].t <= t + 0.05) k = j;
  el.querySelectorAll('.w').forEach(s => s.classList.toggle('on', +s.dataset.k === k));
}
function lightLine(i) {
  if (!cur || !cur.pageEl) return;
  cur.pageEl.querySelectorAll('.line').forEach((l, j) => {
    l.classList.toggle('on', j === i);
    if (j !== i) l.querySelectorAll('.w.on').forEach(s => s.classList.remove('on'));
  });
}

// ── 말풍선(tap say · 놀이 done say) ─────────────────────
let bubbleClip = null;
function say(o, pe, file) {
  if (!o || !cur) return;
  Narr.stop(); if (bubbleClip) bubbleClip.stop();
  cur.pageEl.querySelectorAll('.bubble').forEach(b => b.remove());
  const b = h('div', 'bubble');
  if (o.who && o.who !== 'narr' && nameOf(o.who)) b.append(h('span', 'tag', nameOf(o.who)));
  b.append(h('span', 'btxt', o.t));
  if (pe && pe.isConnected) {
    const r = pe.getBoundingClientRect(), s = stageRect();
    const x = Math.min(80, Math.max(20, ((r.left + r.width / 2) - s.left) / s.width * 100));
    const top = (r.top - s.top) / s.height * 100, bot = (r.bottom - s.top) / s.height * 100;
    if (top > 24) { b.style.top = (top - 1) + '%'; } else { b.style.top = Math.min(bot + 1, 60) + '%'; b.classList.add('below'); }
    b.style.left = x + '%';
  } else b.classList.add('center');
  cur.pageEl.append(b);
  const clip = bubbleClip = playClip(`audio/${cur.story.id}/${file}${o.hs || ''}.mp3`, o.t);
  clip.promise.then(() => setTimeout(() => { b.classList.add('bye'); setTimeout(() => b.remove(), 400); }, 900));
}

// ── 화면 전환 ───────────────────────────────────────
function showScreen(id) {
  ['shelf', 'book'].forEach(s => $('#' + s).classList.toggle('hidden', s !== id));
  closeModal();
}
function stopAll() {
  Narr.stop(); if (bubbleClip) bubbleClip.stop(); clearTimers(); Mic.stop(); endTurn(); dropDrag();
}
function modal(cls) {
  const m = $('#modal'); m.innerHTML = ''; m.className = ''; const card = h('div', 'card ' + (cls || ''));
  m.append(card); return card;
}
function closeModal() { const m = $('#modal'); m.className = 'hidden'; m.innerHTML = ''; }
function bigBtn(icon, label, cls, fn) {
  const b = h('button', 'big ' + (cls || '')); b.append(h('span', 'ico', icon), h('span', 'lbl', label));
  b.onclick = () => { SFX.play('pop'); fn(); }; return b;
}

// ── 책장 ───────────────────────────────────────────
function showShelf() {
  stopAll(); cur = null;
  const shelf = $('#shelf'); shelf.innerHTML = '';
  const stamps = Store.get('stamps', {});
  const top = h('div', 'shelf-top');
  const ttl = h('h1', '', '꼼지락'); ttl.append(h('small', 'app-sub', '움직이는 그림책')); top.append(ttl); // 앱 이름(12-03 사용자)
  const gear = h('button', 'tbtn'); gear.append(h('span', '', '⚙️'), h('small', '', '설정')); gear.onclick = showSettings;
  top.append(gear); shelf.append(top);

  // 수준 고르기(누가 읽나요?) — 고르면 읽어 주기 기본값도 바뀜
  const lv = h('div', 'levels');
  LEVELS.forEach(([k, ico, name, age]) => {
    const b = h('button', 'lv' + (LV() === k ? ' on' : '')), nm = h('span', 'lv-name', name);
    nm.append(h('small', '', age)); b.append(h('span', 'lv-ico', ico), nm);
    b.onclick = () => { SFX.unlock(); SFX.play('pop'); setLevel(k); showShelf(); };
    lv.append(b);
  });
  shelf.append(lv);

  const ids = KS.list.filter(id => Q.has('dev') || !id.startsWith('_'));
  const row = h('div', 'books');
  ids.forEach(id => {
    const st = KS.stories[id], card = h('button', 'book-card');
    const cov = h('div', 'cover'); cov.append(artEl(id, st.cover || 'cover', '📖', id));
    card.append(cov, h('div', 'book-title', window.Face ? Face.fill(st.title, id) : st.title));
    if (stamps[id]) {   // 도장 = 이야기마다 하나, 작은 배지 = 마지막으로 끝까지 읽은 수준(옛 도장은 숫자라 배지 없음)
      const sk = h('div', 'sticker', '⭐'), lvd = LV_ICON[stamps[id].lv];
      if (lvd) sk.append(h('span', 'lv-badge', lvd));
      card.append(sk);
    }
    card.onclick = () => { SFX.unlock(); SFX.play('page'); openStory(id); };
    row.append(card);
  });
  if (!ids.length) row.append(h('div', 'empty', '책이 아직 없어요'));
  shelf.append(row, h('div', 'plank'));

  const sb = h('div', 'stamp-box');
  sb.append(h('span', 'stamp-title', '모은 도장'));
  ids.forEach(id => {
    const s = h('div', 'stamp-slot' + (stamps[id] ? ' got' : ''));
    s.append(h('span', '', stamps[id] ? '⭐' : '')); s.title = KS.stories[id].title; sb.append(s);
  });
  shelf.append(sb);
  showScreen('shelf');
}

function showSettings() {
  const c = modal('settings');
  c.append(h('h2', '', '설정'));
  const row = (icon, label, opts, get, set) => {
    const r = h('div', 'set-row'); r.append(h('span', 'set-ico', icon), h('span', 'set-lbl', label));
    const g = h('div', 'seg');
    opts.forEach(([v, txt]) => {
      const b = h('button', 'seg-btn' + (get() === v ? ' on' : ''), txt);
      b.onclick = () => { set(v); applySettings(true); SFX.play('pop'); g.querySelectorAll('.seg-btn').forEach(x => x.classList.toggle('on', x === b)); };
      g.append(b);
    });
    r.append(g); c.append(r);
  };
  row('👶', '수준', LEVELS.map(([k, ico, name]) => [k, ico + ' ' + name]), LV, v => { setLevel(v); showShelf(); showSettings(); });
  row('🔊', '읽어 주기', [[true, '켬'], [false, '끔']], () => S.read, v => { S.read = v; });
  row('가', '글자 크기', [[0, '작게'], [1, '보통'], [2, '크게']], () => S.font, v => { S.font = v; });
  row('🎵', '음량', [[0, '끔'], [0.4, '작게'], [0.8, '보통'], [1, '크게']], () => S.vol, v => { S.vol = v; });
  c.append(bigBtn('✔️', '닫기', 'ok', closeModal));
}

// ── 이야기 열기 · 쪽 ─────────────────────────────────
const loadedTimings = new Set();
function loadTimings(id) {
  if (loadedTimings.has(id)) return; loadedTimings.add(id);
  const s = document.createElement('script'); s.src = `audio/${id}/timings.js`; s.onerror = () => s.remove();
  document.head.append(s);
}
const pageOf = id => cur.story.pages.find(p => p.id === id);
// 쪽 level(이름 또는 배열)이 지금 수준을 빼면 안 보임
const shows = pg => !pg.level || [].concat(pg.level).includes(LV());
function rawNext(pg) {
  if (pg.next) return pg.next;
  const ps = cur.story.pages, i = ps.indexOf(pg);
  return ps[i + 1] ? ps[i + 1].id : 'end';
}
// 안 보이는 쪽은 그 쪽의 다음으로 건너뜀(go 대상이어도) — 고리면 50번에서 멈춤(check.js 가 잡음)
function resolve(id) {
  for (let k = 0; k < 50 && id !== 'end'; k++) { const pg = pageOf(id); if (!pg || shows(pg)) return id; id = rawNext(pg); }
  return id;
}
const nextOf = pg => resolve(rawNext(pg));
// 놀이(수준 덮어쓰기 young · older 를 얕게 합침) · 낱말 퀴즈 쪽은 quiz 놀이로
function actOf(pg) {
  const a = pg.quiz ? { type: 'quiz', quiz: pg.quiz, hint: pg.hint || '낱말 뜻을 골라 보세요' } : pg.activity;
  return a && Object.assign({}, a, a[LV()]);
}

function openStory(id, pageId) {
  if (window.Face && Face.gate(KS.stories, id, () => openStory(id, pageId))) return; // 얼굴 넣기 첫 화면(js/face.js) — 끝나면 토큰 · 갈래를 채운 사본으로 다시 엶
  const st = KS.stories[id]; if (!st || !st.pages || !st.pages.length) return showShelf();
  stopAll();
  cur = { story: st, page: null, pageEl: null, hist: [], done: {}, actDone: true, linesDone: true, hook: null };
  loadTimings(id);
  $('#pages').innerHTML = '';
  showScreen('book');
  const last = Store.get('last.' + id);
  if (pageId) return goPage(pageId, 0);
  if (last && resolve(last) !== resolve(st.pages[0].id) && pageOf(last)) {
    const c = modal('resume');
    c.append(h('h2', '', st.title), h('p', '', '지난번에 읽던 곳부터 볼까요?'));
    const r = h('div', 'btn-row');
    r.append(bigBtn('▶️', '이어서', 'ok', () => { closeModal(); goPage(last, 0); }),
      bigBtn('⏮️', '처음부터', '', () => { closeModal(); goPage(st.pages[0].id, 0); }));
    c.append(r);
    return;
  }
  goPage(st.pages[0].id, 0);
}

// 쪽 그림만 만듦(배경 · 물건 · 얼굴 · 끝낸 놀이의 바뀐 그림 · 글 상자) — goPage 와 끌어 넘길 때 밑에 미리 까는 쪽이 같이 씀
function buildPage(pg) {
  const st = cur.story, el = h('div', 'page'), act = actOf(pg);
  const bg = h('div', 'bg'); bg.append(artEl(st.id, pg.bg, `${st.title} · ${pg.id}`, pg.bg, true)); el.append(bg);
  const props = h('div', 'props');
  (pg.props || []).forEach(p => {
    const pe = figure('prop', p.x, p.y, p.w || 12, p.img, labelOf(p.id, p.img), p.id);
    pe.dataset.id = p.id; if (p.z != null) pe.style.zIndex = p.z;
    pe.querySelector('.idle').classList.add('i-' + (p.idle || 'bob'));
    pe.onclick = () => tapProp(p, pe);
    props.append(pe);
  });
  el.append(props);
  if (window.Face) Face.paintPage(el, pg, st.id); // 아이 얼굴 붙이기(face 칸이 있는 물건)
  if (cur.done[pg.id] && act) applyDone(act.done, true, el);   // 돌아온 쪽: 바뀐 그림만 그대로
  el.append(h('div', 'act-layer'));
  el.append(makeTextbox(pg));
  return el;
}

// dir: 1 앞으로 · -1 뒤로 · 0 애니메이션 없이. from = 손가락으로 끌던 각도(그 자리부터 이어서 넘김)
function goPage(id, dir = 1, from) {
  id = resolve(id);
  if (id === 'end') return showEnding();
  const pg = pageOf(id); if (!pg || !shows(pg)) { console.warn('없는 쪽', id); return showEnding(); }
  if (cur.page && dir > 0) cur.hist.push(cur.page.id);
  stopAll(); closeModal();
  const st = cur.story, wasDone = !!cur.done[pg.id], act = actOf(pg);
  Object.assign(cur, { page: pg, actDone: !act || wasDone, linesDone: false, hook: null, turnAt: Date.now() });
  Store.set('last.' + st.id, pg.id);

  const el = buildPage(pg); cur.pageEl = el;
  // 쪽 넘김(책처럼): 앞으로 = 새 쪽을 밑에 깔고 옛 쪽이 왼쪽 등을 축으로 넘어감 · 뒤로 = 앞 쪽이 왼쪽에서 넘어와 덮음
  const host = $('#pages'), old = host.querySelector('.page:not(.out):not(.preview)');
  if (old && dir) {
    old.classList.add('out'); SFX.play('page');
    const ms = turnMs(), bye = () => old.remove();
    if (reduceMotion) { host.insertBefore(el, old); fadeOut(old); }
    else if (dir > 0) {
      host.insertBefore(el, old); const f0 = from || 0;
      animRig(rig(old), t => f0 + (180 - f0) * turnCurve(t), ms * Math.max(0.45, 1 - f0 / 180), bye);
    } else {
      host.append(el); const f0 = from == null ? 180 : from;
      animRig(rig(el), t => f0 * turnCurve(1 - t), ms * Math.max(0.45, f0 / 180), bye);
    }
  } else { if (old) old.remove(); host.append(el); }
  fitText(el);
  updateBar();
  if (act && !wasDone) startActivity(act);
  if (Q.get('fold') === '1') fold(true);
  refreshNav();
  later(autoRead, dir ? turnMs() * 0.8 : 150);
}

// ── 쪽 넘김 그림(θ = 들린 각도: 0 펼침 · 90 옆으로 섬 · 180 넘어감) ─────────
// 도는 쪽에 빛(.turn-shine) · 종이 뒷면(.turn-back, 90° 지나면), 밑 쪽에 넘기는 그림자(.turn-curl, 쪽 끝을 따라감).
// 원근 = #pages 의 perspective(무대 너비 × PERSP, css 와 같게). Web Animations 로 돌려서 헤드리스에서도 멈춰 찍을 수 있음.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const turnMs = () => 700; // 12-03 사용자: 넘김은 1 · 2번(3D 넘김 · 그림자와 빛)만 — 수준별 빠르기 다르게 하지 않음
const PERSP = 3;
const TT = Q.has('turntest') ? +Q.get('turntest') : -1;   // 시험: 넘기는 도중 이 비율(0~1)에서 멈춤
const eio = t => (1 - Math.cos(Math.PI * t)) / 2;
// 0~1: 앞 80% 동안 ease-in-out 으로 90° 까지(보이는 부분), 남은 20% 에 등 뒤로(화면 밖) 넘어감
const turnCurve = t => (t < 0.8 ? 0.5 * eio(t / 0.8) : 0.5 + 0.5 * (t - 0.8) / 0.2);
// 쪽 오른쪽 끝이 화면에 보이는 가로 자리(무대 너비 비율) — 원근 중심은 무대 가운데
function edgeX(θ) { const a = θ * Math.PI / 180; return 0.5 + (Math.cos(a) - 0.5) * PERSP / (PERSP - Math.sin(a)); }
// 손가락 자리 x(0~1)에 쪽 끝이 오는 각도(0~90, edgeX 는 줄어들기만 함)
function thetaAt(x) {
  let lo = 0, hi = 90;
  for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (edgeX(m) > x) lo = m; else hi = m; }
  return lo;
}
function poseOf(θ) {
  const s = Math.max(0, Math.sin(θ * Math.PI / 180)), x = Math.min(100, Math.max(0, edgeX(Math.min(θ, 90)) * 100));
  return {
    top: { transform: `rotateY(${-θ}deg)` },   // 오른쪽 끝이 보는 사람 쪽으로 들리며 왼쪽 등 뒤로
    shine: { opacity: Math.min(1, s * 1.8) },
    back: { opacity: θ > 90 ? 1 : 0 },
    curl: { left: x + '%', opacity: θ <= 90 ? Math.min(1, s * 2.5) : (180 - θ) / 90 },
  };
}
function rig(top) {
  const r = { top, shine: h('i', 'turn-shine'), back: h('i', 'turn-back'), curl: h('i', 'turn-curl') };
  top.classList.add('turning'); top.append(r.shine, r.back); $('#pages').append(r.curl);
  return r;
}
function poseRig(r, θ) { const p = poseOf(θ); for (const k in p) Object.assign(r[k].style, p[k]); }
function unrig(r) { r.shine.remove(); r.back.remove(); r.curl.remove(); r.top.classList.remove('turning'); r.top.style.transform = ''; }
let turn = null;   // 지금 도는 중 { end } — 새 넘김 · 책장 · 끝이 오면 endTurn 이 바로 끝 모습으로 정리
function endTurn() { const t = turn; turn = null; if (t) t.end(); }
// f(t) = 시각 t(0~1)의 각도. 25 장면을 뽑아 Web Animations 로 쪽 · 빛 · 뒷면 · 그림자를 같이 움직임
function animRig(r, f, ms, after) {
  endTurn();
  const ks = Array.from({ length: 25 }, (_, i) => poseOf(f(i / 24)));
  const anims = ['top', 'shine', 'back', 'curl'].map(k => r[k].animate(ks.map(s => s[k]), { duration: ms, fill: 'forwards' }));
  const me = turn = { end: () => { anims.forEach(a => a.cancel()); unrig(r); if (after) after(); } };
  anims[0].onfinish = () => { if (turn === me) endTurn(); };
  if (TT >= 0) anims.forEach(a => { a.pause(); a.currentTime = ms * TT; });
}
// 움직임 줄이기(prefers-reduced-motion): 옛 쪽이 살짝 사라지기만
function fadeOut(old) {
  endTurn();
  const a = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' });
  const me = turn = { end: () => old.remove() };
  a.onfinish = () => { if (turn === me) endTurn(); };
}
// 놀이를 안 끝내고 넘기려 함: 단추 흔들기 · 알림 통통 · (bounce 면) 쪽이 살짝 들렸다 탄력 있게 돌아옴
function nudgeLocked(bounce) {
  runAnim($('#next'), 'shake'); SFX.play('wrong'); fold(true);
  const hint = cur.pageEl.querySelector('.hint'); if (hint) runAnim(hint, 'bounce');
  toast('놀이를 먼저 해 볼까?');
  if (false && bounce && !reduceMotion && !turn && !drag) animRig( // 쪽 튕김 안 함(12-03 사용자)
    rig(cur.pageEl), t => 13 * Math.sin(2.5 * Math.PI * t) * Math.exp(-3 * t) * (1 - t), 600);
}

// ── 손가락으로 넘기기: 가장자리(오른쪽 · 왼쪽 18%, 아기 26%)에서 가로로 10px 넘게 끌면 쪽이 손가락을 따라옴 ──
// 놓을 때 손가락이 무대 반을 넘었으면 마저 넘기고, 아니면 제자리로. 놀이가 안 끝났으면 조금만 들리고 탄력 있게 돌아옴.
let drag = null;   // { dir, r, pre(밑에 미리 깐 쪽 · 뒤로면 덮을 쪽), locked, θ, x }
const edgeZone = () => (LV() === 'young' ? 0.26 : 0.18);
function startDrag(dir) {
  if (!cur || !cur.page || turn || drag || reduceMotion || Date.now() - cur.turnAt < 450) return null;
  const host = $('#pages');
  let top = cur.pageEl, pre = null, locked = false;
  if (dir > 0) {
    if (cur.page.choice) return null;
    locked = !cur.actDone;
    if (!locked) {
      const pg = pageOf(nextOf(cur.page)); if (!pg) return null;   // 끝 쪽(도장)은 끌지 않고 밀어 넘기기로
      pre = buildPage(pg); host.insertBefore(pre, top);
    }
  } else {
    const id = prevId(false), pg = id && pageOf(resolve(id)); if (!pg) return null;
    pre = top = buildPage(pg); host.append(pre);
  }
  if (pre) { pre.classList.add('preview'); fitText(pre); }
  return (drag = { dir, pre, locked, r: rig(top), θ: 0, x: dir > 0 ? 1 : 0 });
}
function moveDrag(dx) {
  const d = drag, w = stageRect().width;
  d.x = d.dir > 0 ? 1 + Math.min(0, dx) / w : Math.max(0, dx) / w;   // 손가락 자리(0~1)
  d.θ = d.locked ? Math.min(12, thetaAt(d.x) * 0.2) : thetaAt(d.x);
  poseRig(d.r, d.θ);
}
function endDrag(cancel) {
  const d = drag; drag = null; if (!d) return;
  if (!cancel && !d.locked && (d.dir > 0 ? d.x < 0.5 : d.x > 0.5)) {
    unrig(d.r); d.pre.remove();
    return d.dir > 0 ? goNext(d.θ) : goPrev(d.θ);
  }
  const bye = () => { if (d.pre) d.pre.remove(); };
  if (d.dir > 0) animRig(d.r, t => d.θ * Math.exp(-4 * t) * Math.cos(2.5 * Math.PI * t) * (1 - t), 520, bye);   // 탄력 있게 제자리
  else animRig(d.r, t => d.θ + (180 - d.θ) * t * t, 320, bye);
  if (d.locked) nudgeLocked(false);
}
function dropDrag() { const d = drag; drag = null; if (d) { unrig(d.r); if (d.pre) d.pre.remove(); } }

async function autoRead() {
  const pg = cur.page;
  const lines = linesOf(pg);
  if (S.read && lines.length) await Narr.run(lines.map((_, i) => i));
  if (!cur || cur.page !== pg) return;
  cur.linesDone = true;
  // 다 읽었으면(읽어 주기 끔: 혼자 읽을 만큼 기다린 뒤) 글 상자를 접어 놀이 자리를 비움 — 📖 로 다시 펼침
  if (!cur.actDone) later(() => { if (!cur.actDone) fold(true); }, S.read ? 0 : lines.reduce((t, l) => t + estMs(l.t) * 1.5, 0));
  refreshNav();
}

function makeTextbox(pg) {
  const tb = h('div', 'textbox');
  linesOf(pg).forEach((ln, i) => {
    const l = h('div', 'line who-' + (ln.who === 'narr' ? 'narr' : 'char'));
    if (ln.who !== 'narr' && nameOf(ln.who)) l.append(h('span', 'tag', nameOf(ln.who)));
    l.append(h('span', 'txt', ln.t));
    l.onclick = e => {
      if (e.target.closest('.rec-tools')) return;
      SFX.unlock(); Narr.run([i]).then(() => { if (cur && cur.page === pg) { cur.linesDone = true; refreshNav(); } });
    };
    if (parent) l.append(recTools(pg, i));
    tb.append(l);
  });
  const tab = h('button', 'fold-tab'); tab.append(h('span', '', '📖'), h('small', '', '글 보기'));
  tab.onclick = e => { e.stopPropagation(); fold(false); };
  const wrap = h('div', 'text-wrap'); wrap.append(tb, tab);
  return wrap;
}
function fold(on) { if (cur && cur.pageEl) cur.pageEl.classList.toggle('folded', on); }
// 글이 상자보다 길면(스스로 읽기 · 글자 크게) 글자를 조금씩 줄여 맞춤, 75% 아래로는 안 줄이고 그땐 스크롤
function fitText(host) {
  const tb = host.querySelector('.textbox'); if (!tb) return;
  for (let f = 1; f >= 0.75 && tb.scrollHeight > tb.clientHeight + 1; f -= 0.05) tb.style.setProperty('--fit', f.toFixed(2));
}

function tapProp(p, pe) {
  SFX.unlock();
  if (Date.now() - swipedAt < 350) return;
  if (cur.hook && cur.hook(p.id, pe)) return;
  const t = p.tap;
  ring(pe);
  if (!t) { runAnim(pe, 'bounce'); return SFX.play('pop'); }
  if (t.once && pe.dataset.tapped) { runAnim(pe, 'bounce'); return; }
  pe.dataset.tapped = 1;
  runAnim(pe, t.anim || 'wiggle', t.to);
  SFX.play(t.sfx || 'pop');
  sparkle(pe, 5, 6);
  if (t.say) say(t.say, pe, `${cur.page.id}_${p.id}_tap`);
}

function propEl(id, root = cur.pageEl) { return root && root.querySelector(`.prop[data-id="${CSS.escape(id)}"]`); }
function swapProp(pe, img, instant) {
  const idle = pe.querySelector('.idle'), old = idle.querySelector('.art:last-child');
  const nw = artEl(cur.story.id, img, labelOf(pe.dataset.id, img), pe.dataset.id + img);
  if (instant) { idle.querySelectorAll('.art').forEach(a => a.remove()); return idle.append(nw); }
  nw.classList.add('x-in'); old.classList.add('x-out'); idle.append(nw);
  setTimeout(() => { old.remove(); nw.classList.remove('x-in'); }, 650);
}
// 놀이 끝 효과(swap · anim · say · sfx). instant = 돌아온 쪽에서 그림만 맞춤
function applyDone(d, instant, root) {
  if (!d) return;
  Object.entries(d.swap || {}).forEach(([id, img]) => { const pe = propEl(id, root); if (pe) swapProp(pe, img, instant); });
  if (instant) return;
  Object.entries(d.anim || {}).forEach(([id, a]) => runAnim(propEl(id), a));
  if (d.sfx) SFX.play(d.sfx);
  if (d.say) {
    const anchor = propEl(d.say.who) || propEl(Object.keys(d.swap || d.anim || {})[0] || '');
    say(d.say, d.say.who === 'narr' ? null : anchor, `${cur.page.id}_done`);
  }
}

// ── 화살표 · 갈래 ────────────────────────────────────
function updateBar() {
  const ps = cur.story.pages, i = ps.indexOf(cur.page);
  $('#progress i').style.width = ((i + 1) / ps.length * 100) + '%';
  $('#parent-btn').classList.toggle('on', parent);
  $('#book').classList.toggle('parent', parent);
}
function refreshNav() {
  if (!cur || !cur.page) return;
  const pg = cur.page, next = $('#next'), prev = $('#prev'), ps = cur.story.pages;
  prev.classList.toggle('hidden', !cur.hist.length && !ps.slice(0, ps.indexOf(pg)).some(shows));
  const showChoice = pg.choice && cur.actDone && (cur.linesDone || !S.read);
  next.classList.toggle('hidden', !!pg.choice);
  next.classList.toggle('locked', !cur.actDone);
  next.classList.toggle('ready', cur.actDone && cur.linesDone && !pg.choice);
  if (showChoice && !cur.pageEl.querySelector('.choice')) renderChoice(pg);
}
function renderChoice(pg) {
  const ch = pg.choice, prev = Store.get('choices.' + cur.story.id, {})[pg.id];
  const young = LV() === 'young';   // 아기: 그림 카드만, 누르면 이름을 읽어 준 뒤 그 쪽으로
  const box = h('div', 'choice' + (young ? ' young' : ''));
  if (ch.q && !young) box.append(h('div', 'q', ch.q));
  const row = h('div', 'opts');
  (ch.opts || []).forEach((o, k) => {
    const b = h('button', 'opt');
    b.append(o.img ? artEl(cur.story.id, o.img, o.t, o.go) : ph(o.icon || ['🌟', '🌈', '🍀', '🎈'][k % 4], o.go + k));
    if (!young) b.append(h('div', 'opt-t', o.t));
    if (prev === k) b.append(h('div', 'opt-prev', '지난번'));
    const pick = () => {
      const all = Store.get('choices.' + cur.story.id, {}); all[pg.id] = k; Store.set('choices.' + cur.story.id, all);
      goPage(o.go, 1);
    };
    b.onclick = () => {
      SFX.play('pop');
      if (!young) return pick();
      row.querySelectorAll('.opt').forEach(x => x.classList.toggle('picked', x === b));
      Narr.stop(); if (bubbleClip) bubbleClip.stop();
      const me = bubbleClip = playClip(`audio/${cur.story.id}/${pg.id}_c${k + 1}.mp3`, o.t);
      me.promise.then(() => { if (bubbleClip === me && cur && cur.page === pg) pick(); });
    };
    row.append(b);
  });
  box.append(row); cur.pageEl.append(box); fold(false);
}
// from = 끌던 각도(endDrag 가 넘김)
function goNext(from) {
  if (!cur || !cur.page || Date.now() - cur.turnAt < 450) return;   // 두 번 눌러 두 쪽 넘어가지 않게
  if (cur.page.choice) return;
  if (!cur.actDone) return nudgeLocked(true);
  goPage(nextOf(cur.page), 1, from);
}
// 앞 쪽 id: 지나온 길(hist)이 먼저, 없으면 앞쪽에서 보이는 쪽. pop = hist 에서 꺼냄
function prevId(pop) {
  if (cur.hist.length) return pop ? cur.hist.pop() : cur.hist[cur.hist.length - 1];
  const ps = cur.story.pages;
  for (let j = ps.indexOf(cur.page) - 1; j >= 0; j--) if (shows(ps[j])) return ps[j].id;
  return null;
}
function goPrev(from) {
  if (!cur || !cur.page || Date.now() - cur.turnAt < 450) return;
  const id = prevId(true); if (id) goPage(id, -1, from);
}

// ── 끝 ─────────────────────────────────────────────
function showEnding() {
  stopAll();
  const st = cur.story, stamps = Store.get('stamps', {}), first = !stamps[st.id];
  stamps[st.id] = { t: Date.now(), lv: LV() }; Store.set('stamps', stamps); Store.set('last.' + st.id, null);
  const c = modal('ending');
  c.append(h('div', 'the-end', '끝'), h('div', 'the-end-sub', st.title));
  const stamp = h('div', 'stamp'); stamp.append(h('span', 'stamp-star', '⭐'), h('span', 'stamp-txt', first ? '도장 쾅!' : '또 읽었어요!'));
  c.append(stamp);
  const r = h('div', 'btn-row');
  r.append(bigBtn('🔁', '다시 보기', '', () => openStory(st.id, resolve(st.pages[0].id))), bigBtn('📚', '책장', 'ok', showShelf));
  c.append(r);
  SFX.play('success'); setTimeout(() => SFX.play('sparkle'), 700);
}

// ── 엄마 아빠 녹음 ───────────────────────────────────
const Mic = {
  mr: null, autoT: 0,
  async start(key, onEnd) {
    this.stop(); Narr.stop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw new Error('no-mic');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [], mr = new MediaRecorder(stream);
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop()); clearTimeout(this.autoT);
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
      const ok = blob.size ? await Rec.put(key, blob) : false;
      if (this.mr === mr) this.mr = null;
      onEnd(ok);
    };
    mr.start(); this.mr = mr;
    this.autoT = setTimeout(() => this.stop(), 30000);   // 30초에서 저절로 멈춤
  },
  stop() { try { if (this.mr && this.mr.state === 'recording') this.mr.stop(); } catch (e) {} },
};
function recTools(pg, i) {
  const key = recKey(pg, i), box = h('span', 'rec-tools');
  const rb = h('button', 'rbtn rec', '●'), pb = h('button', 'rbtn', '▶'), db = h('button', 'rbtn', '✕');
  rb.title = '녹음'; pb.title = '듣기'; db.title = '지우기';
  const refresh = async () => { const has = !!(await recGet(pg, i)); pb.disabled = db.disabled = !has; box.classList.toggle('has', has); };
  rb.onclick = async () => {
    if (rb.classList.contains('recording')) return Mic.stop();
    try {
      await Mic.start(key, ok => { rb.classList.remove('recording'); rb.textContent = '●'; if (!ok) toast('녹음을 저장하지 못했어요'); refresh(); });
      rb.classList.add('recording'); rb.textContent = '■';
    } catch (e) {
      toast('마이크를 쓸 수 없어요. 브라우저에서 마이크를 허락해 주세요 🎤', 3200);
    }
  };
  pb.onclick = async () => {
    const b = await recGet(pg, i); if (!b) return;
    const u = URL.createObjectURL(b); Narr.stop(); lightLine(i);
    playClip(u, linesOf(pg)[i].t).promise.then(() => { URL.revokeObjectURL(u); lightLine(-1); });
  };
  db.onclick = async () => {   // 어린이 글이면 옛 열쇠도 같이 지움(안 그러면 옛 녹음이 다시 들림)
    await Rec.del(key); if (key.includes('/kid/')) await Rec.del(`${cur.story.id}/${pg.id}/${i + 1}`);
    SFX.play('pop'); refresh();
  };
  box.append(rb, pb, db); refresh();
  return box;
}

// 어른 문: 2초 꾹 누르기
function setupParentGate() {
  const b = $('#parent-btn'); let t = 0;
  const cancel = () => { clearTimeout(t); b.classList.remove('holding'); };
  b.addEventListener('pointerdown', e => {
    e.stopPropagation(); SFX.unlock();
    if (parent) { parent = false; return rerender(); }
    b.classList.add('holding');
    t = setTimeout(() => { b.classList.remove('holding'); parent = true; SFX.play('sparkle'); toast('어른 모드: 줄마다 녹음 · 놀이 건너뛰기'); rerender(); }, 2000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => {
    if (b.classList.contains('holding')) { cancel(); toast('어른 버튼은 2초 꾹 눌러요'); }
  }));
}
function rerender() {   // 어른 모드 바뀜: 글 상자 · 놀이 머리만 다시
  updateBar(); if (!cur || !cur.page) return;
  const old = cur.pageEl.querySelector('.text-wrap'); old.replaceWith(makeTextbox(cur.page)); fitText(cur.pageEl);
  const skip = cur.pageEl.querySelector('.hint .skip'); if (skip) skip.classList.toggle('hidden', !parent);
}

// ── 밀어서 넘기기 · 단추 ──────────────────────────────
let swipedAt = 0;
// 손가락으로 모서리를 잡아 끌어 넘기기 — 12-03 사용자: 안 하기로 함(화살표 · 휙 밀기로만 넘김). 다시 켜려면 true
const DRAG_TURN = false;
function setupInput() {
  let sx = 0, sy = 0, on = false, zone = 0;   // zone: 1 오른쪽 끝 · -1 왼쪽 끝에서 눌렀음(끌어 넘기기)
  const pages = $('#pages');
  pages.addEventListener('pointerdown', e => {
    SFX.unlock();
    on = !e.target.closest('.drag, button, .rec-tools');   // 끌기 놀이 물건 · 단추에서는 넘기지 않음
    sx = e.clientX; sy = e.clientY;
    const s = stageRect(), rx = (sx - s.left) / s.width, ez = edgeZone();
    zone = DRAG_TURN && on ? (rx > 1 - ez ? 1 : rx < ez ? -1 : 0) : 0;
    if (cur && !cur.actDone && e.target.closest('.act-layer, .prop')) { if (!cur.linesDone || !S.read) fold(true); }
  });
  pages.addEventListener('pointermove', e => {
    if (!on) return;
    const dx = e.clientX - sx;
    if (!drag && zone && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - sy) && Math.sign(dx) === -zone) {
      if (startDrag(zone)) { try { pages.setPointerCapture(e.pointerId); } catch (err) {} } else zone = 0;
    }
    if (drag) moveDrag(dx);
  });
  pages.addEventListener('pointerup', e => {
    if (!on) return; on = false;
    if (drag) { swipedAt = Date.now(); return endDrag(); }
    const dx = e.clientX - sx, dy = e.clientY - sy, w = stageRect().width;
    if (Math.abs(dx) > w * 0.12 && Math.abs(dx) > Math.abs(dy) * 1.5) { swipedAt = Date.now(); dx < 0 ? goNext() : goPrev(); }
  });
  pages.addEventListener('pointercancel', () => { on = false; if (drag) endDrag(true); });
  // 끌거나 밀어 넘긴 손가락이 떨어질 때 물건 · 글 줄이 눌리지 않게
  pages.addEventListener('click', e => { if (Date.now() - swipedAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  $('#next').onclick = () => goNext(); $('#prev').onclick = () => goPrev();
  $('#home-btn').onclick = () => { SFX.play('pop'); showShelf(); };
  $('#again-btn').onclick = () => {
    SFX.unlock(); fold(false);
    Narr.run(linesOf(cur.page).map((_, i) => i)).then(() => { if (cur && cur.page) { cur.linesDone = true; refreshNav(); } });
  };
  document.addEventListener('keydown', e => {
    if (!cur || $('#book').classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') goNext(); else if (e.key === 'ArrowLeft') goPrev();
  });
  setupParentGate();
}

// ── 시작: manifest 의 이야기를 차례로 읽고 ───────────────
function boot() {
  setupInput();
  const files = window.STORY_FILES || [];
  let left = files.length;
  const ready = () => {
    if (Q.get('story') && KS.stories[Q.get('story')]) openStory(Q.get('story'), Q.get('page') || undefined);
    else showShelf();
    // 시험: &turntest=0.5 → 다음 쪽으로 넘기다 50% 에서 멈춤 · &dragtest=0.35 → 오른쪽 끝에서 무대 너비 35% 끈 채로 멈춤
    if (cur && TT >= 0) setTimeout(() => goPage(nextOf(cur.page), 1), 800);
    if (cur && Q.has('dragtest')) setTimeout(() => { if (startDrag(1)) moveDrag(-Q.get('dragtest') * stageRect().width); }, 800);
  };
  if (!left) return ready();
  files.forEach(f => {
    const s = document.createElement('script'); s.src = `stories/${f}.js`; s.async = false;
    s.onload = s.onerror = () => { if (--left === 0) ready(); };
    document.head.append(s);
  });
}
boot();
