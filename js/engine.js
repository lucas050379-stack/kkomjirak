'use strict';
// 그림책 엔진: 책장 · 쪽 보기 · 읽어 주기 · 물건 누르기 · 갈래 · 끝 도장 · 엄마 아빠 녹음.
// 이야기 형식 = docs/story-format.md. 놀이(activity) 여섯 가지는 js/activities.js.
// 책 = books/<id>/ (story.js 또는 dex.js · timings.js · audio/ · art/). 처음엔 books/catalog.js(책장 목록)만 읽고,
// 책을 펼 때 loadBook 이 그 책의 story.js(dex.js) · timings.js 를 <script> 로 읽음(file:// 더블클릭에서도 됨).
//
// 시험용 주소(헤드리스 캡처용):  index.html?story=_demo&page=p02   (바로 그 쪽)
//   &auto=0  읽어 주기 끔 · &parent=1 어른(녹음) 모드 · &fold=1 글 상자 접기 · &dev 책장에 '_' 이야기도 보임
//   &level=young|kid|older  수준(저장 안 함) · &tap=<prop id> 0.9초 뒤 그 물건 누르기 · 책장 &sel=<책 id> 그 책을 고른 채로
//   도감: index.html?story=creatures&page=grid(모아 보기) · &page=<생물 id> · &flip=1 알고 있나요 카드 뒤집기 · &quiz=1 퀴즈 열기 · &pick=1 '누구일까?' 놀이
//   &turntest=0.5  0.8초 뒤 다음 쪽으로 넘기다 그 비율에서 멈춤 · &dragtest=0.35  오른쪽 끝에서 무대 너비 35% 끈 채로 멈춤
//   &bed=1 잠자리 모드 · &goodnight=1 잘 자요 화면 · ?stickers=demo 스티커북(&sbook=<책>) · &sticker=<책>/<스티커> 받는 창(&stkhold=1)
//
// 낱말 시각 JSON(books/<id>/audio/<쪽>_<줄번호>.json, tools/make_voice.py 가 만듦) — 받는 모양:
//   [ { "t": 0.10, "d": 0.42, "text": "옛날" }, ... ]
//     t = 시작 초, d = 길이 초(없어도 됨), text = 낱말(줄 글 속 그대로 — 앞에서부터 차례로 찾아 빛냄)
//   text 대신 { "i": 글자 위치(0부터), "len": 글자 수 } 도 받음. { "words": [...] } 로 감싸도 됨.
// file:// 로 열면 브라우저가 JSON 을 못 읽음 → 같은 내용을 books/<id>/timings.js 로도 두면 씀:
//   TIMINGS('heungbu', { "p01_1": [ ...위 배열... ], "p01_2": [...] });
// 둘 다 없으면 줄 전체를 빛냄.

const KS = { stories: {}, list: [], timings: {} };
function STORY(s) { if (s && s.id && !KS.stories[s.id]) { KS.stories[s.id] = s; KS.list.push(s.id); } }
function TIMINGS(id, map) { KS.timings[id] = Object.assign(KS.timings[id] || {}, map); }
// 책 파일 자리(엔진 · 도감이 쓰는 경로는 다 여기서) — make_voice.py · make_timings.js · check.js 도 같은 자리
const artSrc = (sid, name, ext = 'webp') => `books/${sid}/art/${name}.${ext}`;
const audioSrc = (sid, name) => `books/${sid}/audio/${name}.mp3`;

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
// bed = 잠자리 모드 · sleep = 잠 타이머('end' 이 책이 끝나면 · 10 · 20 분)
const S = Object.assign({ read: false, font: 1, vol: 0.8, level: 'kid', bed: false, sleep: 'end', lang: 'ko', theme: 'A', bgm: true }, Store.get('settings', {}));
if (LV_ICON[Q.get('level')]) { S.level = Q.get('level'); S.read = S.level === 'young'; }
if (Q.get('auto') === '0') S.read = false;
if (Q.get('bed') === '1') S.bed = true;   // 시험: 잠자리 모드
const LV = () => (LV_ICON[S.level] ? S.level : 'kid');
function setLevel(v) { S.level = v; S.read = v === 'young'; applySettings(true); }
function applySettings(save) {
  document.documentElement.dataset.lv = LV();
  document.documentElement.style.setProperty('--fs', [0.85, 1, 1.2][S.font] || 1);
  document.documentElement.toggleAttribute('data-bed', !!S.bed);
  SFX.setVolume(S.vol); SFX.setSoft(S.bed);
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
  if (/^#[0-9a-f]{6}$/i.test(key)) return `color-mix(in srgb, ${key} 45%, white)`;   // 도감 colorKey
  let n = 0; for (const ch of key) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return `hsl(${n % 360} 70% 84%)`;
}
function ph(label, key, bg) {
  if (bg) { const d = h('div', 'ph-bg'); d.append(h('span', 'ph-bg-label', label)); return d; }
  const d = h('div', 'ph'); d.style.setProperty('--c', colorOf(key || label));
  d.append(h('span', 'ph-label', label)); return d;
}
// books/<sid>/art/<name>.webp, 없으면 임시 그림
function artEl(sid, name, label, key, bg) {
  const box = h('div', 'art');
  if (!name) { box.append(ph(label || '', key, bg)); return box; }
  const im = new Image(); im.alt = label || name; im.draggable = false; im.className = 'img';
  im.onload = () => im.classList.add('ok');
  im.onerror = () => im.replaceWith(ph(label || name, key || name, bg));
  im.src = artSrc(sid, name); box.append(im); return box;
}
// 앱 그림 art/ui/<이름>.webp(tools/import_art.py) — 없으면 지금 모양(이모지 · CSS 그림) 그대로.
// 배경 · 종이 그림은 읽히면 <html class="has-<이름>">(CSS 가 그때만 그림을 깔고 CSS 로 그린 해 · 구름 등을 숨김).
const uiSrc = name => `art/ui/${name}.webp`;
['shelf_room', 'bookshelf', 'paper_tile', 'sticker_board', 'goodnight_sky'].forEach(n => {
  const im = new Image(); im.onload = () => document.documentElement.classList.add('has-' + n); im.src = uiSrc(n);
});
// 아이콘 · 도장(icon_<이름> · stamp_<이름>): 그림이 읽히면 el 의 이모지를 그림으로 바꿈
function uiIco(el, name) {
  const im = new Image(); im.className = 'ui-ico'; im.alt = el.textContent; im.draggable = false;
  im.onload = () => { [...el.childNodes].forEach(n => n.nodeType === 3 && n.remove()); el.prepend(im); };   // 글자만 빼고 붙은 배지는 둠
  im.src = uiSrc(name); return el;
}
const nameOf = who => Xtra.name(who);   // 영어로 듣기면 namesEn(js/extras.js)
const labelOf = (id, img) => { const n = (cur && cur.story.names) || {}; return n[id] || n[img] || String(img || id || '').replace(/_/g, ' '); };

// 놓인 물건(prop · 놀이 물건 공통): 바깥 = 자리(중심 x,y %) · .fx = 눌렀을 때 움직임 · .idle = 가만히 움직임
function figure(cls, x, y, w, img, label, key) {
  const o = h('div', cls), fx = h('div', 'fx'), idle = h('div', 'idle');
  Object.assign(o.style, { left: x + '%', top: y + '%', width: w + '%' });
  idle.append(artEl(cur.story.id, img, label, key)); fx.append(idle); o.append(fx);
  const sd = typeof img === 'string' && cur.story.sprites && cur.story.sprites[img];   // 움직이는 그림(js/sprite.js, 12-04)
  if (sd && typeof Sprite !== 'undefined') Sprite.attach(idle, cur.story.id, sd);
  return o;
}

// ── 줄 시트 ────────────────────────────────────────
// 그림 = books/<id>/art/<img>.webp 또는 .png. 칸 자리는 차례로
//  ① 이야기의 sheets.<이름>.rects: [{x,y,w,h}, …](픽셀)
//  ② books/<id>/art/<img>.manifest.json 의 frame_layout.rows.<state 또는 첫 줄>(sprite-gen compose-atlas, http 로 열 때만 — file:// 은 JSON 을 못 읽음)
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
    const r = await fetch(artSrc(sid, def.img, 'manifest.json')); if (!r.ok) return null;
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
  me.ready = Promise.all([loadImg([artSrc(sid, def.img), artSrc(sid, def.img, 'png')]), sheetRects(def, sid)]).then(([im, lay]) => {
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
  if (!a || !pe || a === 'none') return;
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
// 12-05 물 그림(사용자: 물 뿌리는 장면에 물이 안 나옴) — w = { img, a: 그림 위 시작점, b: 끝점(0~1), from: [prop id, x, y], to: [prop id, x, y](그 물건 상자 안 0~1), down }
// 그림의 a 를 from 에, b 를 to 에 맞춰 늘이고 돌려 얹었다가 사라짐(물줄기 · 물뿌리개 · 소용돌이 공통)
function waterFx(w, ms = 950) {
  const host = cur && cur.pageEl, pt = ([id, x, y]) => {
    const el = host && host.querySelector(`.prop[data-id="${CSS.escape(id)}"]`); if (!el) return null;
    const r = (el.querySelector('.img') || el).getBoundingClientRect(), s = stageRect();
    return [(r.left + r.width * x - s.left) / s.width * 100, (r.top + r.height * y - s.top) / s.height * 100];
  };
  const P = pt(w.from), Q0 = pt(w.to); if (!P || !Q0) return;
  const Q = w.down ? [P[0], Q0[1]] : Q0;   // down = 주둥이에서 곧장 아래로(받는 물건의 높이까지)
  const A = w.a || [0, .5], B = w.b || [1, .5], im = new Image(); im.className = 'water-fx' + (w.down ? ' down' : ''); im.alt = ''; im.draggable = false;
  im.onload = () => {
    if (!host.isConnected) return;
    const s = stageRect(), iw = im.naturalWidth, ih = im.naturalHeight, vx = (B[0] - A[0]) * iw, vy = (B[1] - A[1]) * ih;
    const px = (Q[0] - P[0]) / 100 * s.width, py = (Q[1] - P[1]) / 100 * s.height, k = Math.hypot(px, py) / Math.hypot(vx, vy);
    Object.assign(im.style, { left: P[0] + '%', top: P[1] + '%', width: iw * k / s.width * 100 + '%', transformOrigin: `${A[0] * 100}% ${A[1] * 100}%`,
      transform: `translate(${-A[0] * 100}%, ${-A[1] * 100}%) rotate(${Math.atan2(py, px) - Math.atan2(vy, vx)}rad)` });
    host.append(im); setTimeout(() => im.remove(), ms);
  };
  im.src = artSrc(cur.story.id, w.img);
}
// 반짝 입자: el 가운데(또는 [x,y] %)에서 사방으로
function sparkle(at, n = 8, spread = 9) {
  const host = (cur && cur.pageEl) || stage, [x, y] = Array.isArray(at) ? at : centerOf(at);
  if (S.bed) { n = Math.min(n, 5); spread *= 0.4; }   // 잠자리: 조금만 · 가까이서 천천히 반짝(css .spark)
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
const cutinOf = () => (cur && cur.page && !S.bed && (cur.story.cutin || {})[cur.page.id]) || null;
function celebrate() {
  if (S.bed) { SFX.play('twinkle'); return sparkle([50, 40], 5); }   // 잠자리: 큰 글씨 · 번쩍임 없이 작은 반짝임만
  SFX.play('success');
  for (let i = 0; i < 5; i++) setTimeout(() => sparkle([20 + Math.random() * 60, 25 + Math.random() * 35], 10, 12), i * 140);
  const ci = cutinOf();   // 컷인: 책 cutin = { <쪽>: '<그림>' } — 그 쪽 놀이를 해냈을 때만, 장면에 맞는 그림 하나를 1.6초
  if (ci) {
    const c = h('div', 'cutin'); c.style.backgroundImage = `url("${artSrc(cur.story.id, ci)}")`;
    cur.pageEl.append(c); return setTimeout(() => c.remove(), 1600);
  }
  const c = h('div', 'cheer', '참 잘했어요!'); cur.pageEl.append(c); setTimeout(() => c.remove(), 1700);
}

// ── 소리 재생(녹음 → mp3 → 조용히 글만) ────────────────
const estMs = t => Math.min(7000, Math.max(1500, (t || '').length * 170 + 600));
// 하나 재생하고 끝나면 resolve. 파일이 없거나 자동 재생이 막히면 글 길이만큼 기다림.
function playClip(src, text, onTime) {
  const a = new Audio(), rate = S.bed ? 0.9 : 1;   // 잠자리: 조금 느리게(높이는 그대로) · 조금 작게
  a.volume = S.vol * (S.bed ? 0.7 : 1); a.preservesPitch = true; a.defaultPlaybackRate = a.playbackRate = rate;
  let fin = false, iv = 0, silentT = 0, resolve;
  const p = new Promise(r => { resolve = r; });
  const done = () => { if (fin) return; fin = true; clearInterval(iv); clearTimeout(silentT); try { a.pause(); } catch (e) {} resolve(); };
  let silentOn = false;
  const silent = () => { if (silentOn || fin) return; silentOn = true; clearInterval(iv); silentT = setTimeout(done, estMs(text) / rate); };
  a.onended = () => setTimeout(done, 300);
  a.onerror = silent;
  if (src) {
    a.src = src;
    try { const pr = a.play(); if (pr) pr.catch(silent); } catch (e) { silent(); }
    if (onTime) iv = setInterval(() => onTime(a.currentTime), 50);
  } else silent();
  Bgm.duck(true); p.then(() => Bgm.duck(false));   // 목소리가 나오는 동안 배경음 작게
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
    const src = rec ? URL.createObjectURL(rec) : audioSrc(st.id, name);
    this.clip = playClip(src, ln.t, words ? t => lightWord(el, words, t) : null);
    if (typeof Sprite !== 'undefined') Sprite.talk(ln.who, this.clip.promise);   // 말하는 이 입 움직임
    await this.clip.promise;
    if (rec) URL.revokeObjectURL(src);
  },
};

// 수준별 글: 쪽의 young · older 배열(없으면 lines = 어린이 글)
function linesOf(pg) { if (Xtra.EN()) return Xtra.lines(pg); const v = LV() !== 'kid' && pg[LV()];   // 영어 = 어린이 글의 en(12-04)
  return Array.isArray(v) && v.length ? v : (pg.lines || []); }
// 줄 i 의 음성 꼬리표: 수준 글이 같은 자리 lines 와 다르면 '_y' · '_o', 같으면 ''(어린이 파일) — make_voice.py 와 같은 규칙
function sufOf(pg, i) {
  if (Xtra.EN()) return '_en';
  const v = LV() !== 'kid' && pg[LV()], ln = Array.isArray(v) && v[i], base = (pg.lines || [])[i];
  if (!ln || (base && base.t === ln.t && base.who === ln.who)) return '';
  return LV() === 'young' ? '_y' : '_o';
}
// 엄마 아빠 녹음 열쇠 '<id>/<쪽>/<수준>/<n>' — 어린이 글이면 kid, 옛 열쇠 '<id>/<쪽>/<n>' 도 kid 로 읽음
const recKey = (pg, i) => `${cur.story.id}/${pg.id}/${Xtra.EN() ? 'en' : sufOf(pg, i) ? LV() : 'kid'}/${i + 1}`;
async function recGet(pg, i) {
  const k = recKey(pg, i);
  return (await Rec.get(k)) || (k.includes('/kid/') ? Rec.get(`${cur.story.id}/${pg.id}/${i + 1}`) : null);
}

async function getTimings(sid, name, text) {
  let w = (KS.timings[sid] || {})[name];
  if (!w && location.protocol !== 'file:') {
    try { const r = await fetch(audioSrc(sid, name).replace(/mp3$/, 'json')); if (r.ok) w = await r.json(); } catch (e) {}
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
  const text = Xtra.T(o); b.append(h('span', 'btxt', text));
  if (!pe || !pe.isConnected) b.classList.add('center');
  const busy = !cur.actDone;   // 놀이 중: 작게 · 짧게(놀이 자리를 가리지 않게)
  if (busy) b.classList.add('mini');
  b.style.visibility = 'hidden'; cur.pageEl.append(b);
  placeBubble(b, pe && pe.isConnected ? pe : null);
  b.style.visibility = '';
  const clip = bubbleClip = playClip(audioSrc(cur.story.id, file + Xtra.suf() + (o.hs || '')), text);
  if (typeof Sprite !== 'undefined') Sprite.talk(o.who, clip.promise);
  const bye = () => { if (b.classList.contains('bye')) return; b.classList.add('bye'); setTimeout(() => b.remove(), 400); };
  b.onclick = e => { e.stopPropagation(); if (bubbleClip === clip) clip.stop(); bye(); };   // 누르면 닫힘(밑의 물건은 안 눌림)
  clip.promise.then(() => setTimeout(bye, busy ? 400 : 800));
}
// 말풍선 자리: 말하는 이 위 · 옆 · 아래 · 맨 위 띠 가운데 무대 안에서 누를 것(물건 · 놀이 물건 · 단추 · 글 상자)과 가장 덜 겹치는 곳(12-03 사용자: 말풍선이 보물을 가림)
function placeBubble(b, pe) {
  const P = cur.pageEl.getBoundingClientRect(), W = P.width, H = P.height, bw = b.offsetWidth, bh = b.offsetHeight, gap = H * 0.025, m = H * 0.02;
  const rel = r => ({ l: r.left - P.left, t: r.top - P.top, r: r.right - P.left, b: r.bottom - P.top });
  const vis = e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0';
  const obs = [];
  cur.pageEl.querySelectorAll('.prop:not(.gone), .act-item, .num-row, .quiz, .hint, .text-wrap .textbox, .fold-tab, .cheer').forEach(e => {
    if (!vis(e)) return;
    const w = e.matches('.act-item, .num-row') ? 4 : e === pe ? 3 : e.matches('.prop') ? 2 : 1.5;   // 놀이 물건 > 말하는 이(얼굴) > 다른 물건 > 글 · 알림
    const r = rel(e.getBoundingClientRect()), nw = e.matches('.prop') && e.querySelector('.art.now');   // 바꿔 끼운 그림이 상자 밖으로 나오면 그 자리까지
    if (nw) { const q = rel(nw.getBoundingClientRect()); r.l = Math.min(r.l, q.l); r.t = Math.min(r.t, q.t); r.r = Math.max(r.r, q.r); r.b = Math.max(r.b, q.b); }
    obs.push({ ...r, w });
  });
  ['#home-btn', '#again-btn', '#parent-btn', '#prev', '#next'].forEach(s => { const e = $(s); if (e && vis(e)) obs.push({ ...rel(e.getBoundingClientRect()), w: 2 }); });
  const S = pe ? obs.find(o => o.w === 3) || rel(pe.getBoundingClientRect()) : null, cx = S ? (S.l + S.r) / 2 : W / 2;
  const band = H * 0.13, cands = [];
  const add = (x, y, kind, pen) => cands.push({ x: Math.min(W - bw - m, Math.max(m, x)), y: Math.min(H - bh - m, Math.max(m, y)), kind, pen });
  if (S) {
    const headY = S.t + (S.b - S.t) * 0.3 - bh / 2;
    [0.5, 0.85, 0.15].forEach((f, i) => add(cx - bw * f, S.t - gap - bh, 'up', i * 0.02));   // 꼬리 자리가 가운데 · 오른쪽 · 왼쪽
    add(S.r + gap, headY, 'side', 0.05);
    add(S.l - gap - bw, headY, 'side', 0.05);
    [0.5, 0.85, 0.15].forEach((f, i) => add(cx - bw * f, S.b + gap, 'down', 0.15 + i * 0.02));
  }
  [cx, W / 2, W * 0.25, W * 0.75].forEach((x, i) => add(x - bw / 2, band, 'top', 0.15 + i * 0.02));
  const area = bw * bh;
  let best = null;
  cands.forEach(c => {
    let s = c.pen * area;
    obs.forEach(o => { const ox = Math.min(c.x + bw, o.r) - Math.max(c.x, o.l), oy = Math.min(c.y + bh, o.b) - Math.max(c.y, o.t); if (ox > 0 && oy > 0) s += ox * oy * o.w; });
    if (S) s += Math.hypot(c.x + bw / 2 - cx, c.y + bh / 2 - (S.t + S.b) / 2) / W * area * 0.1;   // 가까울수록 조금 나음
    if (!best || s < best.s) best = { ...c, s };
  });
  Object.assign(b.style, { left: best.x / W * 100 + '%', top: best.y / H * 100 + '%' });
  // 꼬리: 위 · 아래 자리일 때만, 말하는 이 쪽으로
  const tail = S && (best.kind === 'up' && best.y + bh <= S.t + gap ? 'up' : best.kind === 'down' && best.y >= S.b - gap ? 'down' : '');
  if (tail) { b.classList.add('t-' + tail); b.style.setProperty('--tx', Math.min(bw - 20, Math.max(20, cx - best.x)) + 'px'); }
}

// ── 화면 전환 ───────────────────────────────────────
function showScreen(id) {
  ['shelf', 'book', 'stickers'].forEach(s => $('#' + s).classList.toggle('hidden', s !== id));
  closeModal();
}
// 배경음(12-05 사용자): 책마다 books/<id>/audio/bgm.mp3(80초 고리, 없으면 조용히) — 읽어 주는 동안은 더 작게 · 잠자리는 더 작게 · 설정 '배경음' 끔
// 곡: Kevin MacLeod(incompetech.com) CC BY 4.0 — docs/credits.md
const Bgm = {
  a: null, id: null, ducked: 0,
  vol() { return !S.bgm ? 0 : S.vol * (S.bed ? 0.08 : 0.16) * (this.ducked > 0 ? 0.5 : 1); },
  play(id) {
    if (!S.bgm) return this.stop();
    if (this.id === id && this.a) return this.set();
    this.stop(); this.id = id;
    const a = this.a = new Audio(audioSrc(id, 'bgm')); a.loop = true; a.volume = this.vol();
    a.onerror = () => { if (this.a === a) this.a = null; };
    try { const p = a.play(); if (p) p.catch(() => {}); } catch (e) {}
  },
  set() { if (this.a) this.a.volume = this.vol(); },
  duck(on) { this.ducked = Math.max(0, this.ducked + (on ? 1 : -1)); this.set(); },
  stop() { if (this.a) { try { this.a.pause(); } catch (e) {} } this.a = null; this.id = null; this.ducked = 0; },
};
// 자동 재생이 막혀 멈춰 있으면(이어 읽기 등) 첫 손길에 다시 틂
document.addEventListener('pointerdown', () => { if (Bgm.a && Bgm.a.paused && S.bgm) { try { const p = Bgm.a.play(); if (p) p.catch(() => {}); } catch (e) {} } }, true);
function stopAll() {
  Narr.stop(); if (bubbleClip) bubbleClip.stop(); clearTimers(); Mic.stop(); endTurn(); dropDrag(); Bed.stop();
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

// 책 받아 두기(js/offline.js, 12-04 사용자: 비행기 모드 · 차 안에서도) — 책째(그림 · 음성 · 이야기) + 책장 그림 · 공용 소리.
// 받은 책을 다시 누르면 지울지 물음(녹음 · 아이 얼굴 · 도장은 그대로).
// id 없이 부르면 '모든 책 받기'(설정, 12-05)
function saveBtn(id) {
  const b = h('button', 'd-chip d-save'), sub = id ? `books/${id}/` : 'books/', extra = ['books/_common/', 'art/'], what = id ? '이 책' : '모든 책';
  const draw = async () => {
    if (!b.isConnected) return off();
    const j = Offline.job(sub);
    if (j) { b.textContent = `⏳ 받는 중 ${j.done} / ${j.total || '…'}`; b.disabled = true; return; }
    b.disabled = false;
    try {
      const s = await Offline.status(sub);
      b.dataset.got = s.n === s.total ? '1' : '';
      b.textContent = s.n === s.total ? `✅ ${id ? '' : '모든 책 '}받아 둠 — 인터넷 없이도 읽어요` : `📥 ${id ? '' : '모든 책 '}받아 두기 (${Offline.mb(s.totalBytes - s.bytes)}MB)`;
    } catch (e) { b.textContent = '📥 받아 두기 — 인터넷 연결 후'; b.disabled = true; }
  };
  const off = Offline.on(draw);
  b.onclick = async () => {
    if (b.dataset.got) {
      if (confirm(`받아 둔 ${what}을 지울까요? 녹음 · 얼굴 사진 · 도장은 그대로예요.`)) { await Offline.clear(sub); toast('받아 둔 책을 지웠어요'); }
      return;
    }
    extra.forEach(x => Offline.getAll(x));
    const j = Offline.getAll(sub); await j.run;
    toast(j.fail ? `${j.fail}개를 못 받았어요 — 다시 누르면 남은 것만` : '다 받았어요 — 이제 인터넷 없이도 읽어요', 2400);
  };
  setTimeout(draw);
  return b;
}

// 12-05 사용자: 책을 고를 때까지 버벅이지 않게 — 켜자마자 책장에 쓰는 그림 전부(테마 셋 · 아이콘 · 표지 · 공통 소리, 약 7MB)를 뒤에서 받아 둠
if (typeof Offline !== 'undefined' && Offline.ok) setTimeout(() => Offline.getAll(/^art\/|^books\/_common\/|^books\/[^/]+\/art\/(cover|cover_s|stk_scene)\.webp$/), 1500);

// ── 책장 ───────────────────────────────────────────
// 왼쪽 = 나무 책장(갈래마다 칸 · 책등이 서 있음, 도감은 두꺼운 사전 책등) · 오른쪽 = 고른 책(표지 · 소개 · 놀이 · 수준 도장 · 읽기).
// 책 목록 = books/catalog.js(tools/make_catalog.js 가 만듦). 책등을 누르면 살짝 빠져나오며 골라짐, 고른 책등을 또 누르면 펼침.
const CATALOG = window.CATALOG || [];
const bookOf = id => CATALOG.find(b => b.id === id);
const CATS = [['옛이야기', '📜'], ['동물 친구', '🐾'], ['탈것', '🚗'], ['공룡', '🦕'], ['생활 습관', '🚽'], ['마음', '💛'], ['도감', '🔍']];   // 줄 차례 = make_catalog.js CAT_ORDER
const CAT_ICON = Object.assign({ 시험: '🧪' }, Object.fromEntries(CATS));
const ACT_NAME = { find: '찾기', drag: '옮기기', rhythm: '박자', count: '세기', tapmany: '톡톡', sort: '나누기', choice: '고르기', quiz: '퀴즈' };
const bookTitle = b => (window.Face ? Face.fill(b.title, b.id) : b.title);
const lvsOf = s => (s && typeof s === 'object' ? s.lvs || (s.lv ? { [s.lv]: 1 } : {}) : {});
function hashOf(s) { let n = 0; for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return n; }

function showShelf() {
  Bgm.stop();
  if (typeof Shelf2 !== 'undefined' && Shelf2.show()) return;   // 12-04 그림 책장(js/shelf2.js) — 테마 그림이 없으면 아래 예전 책장
  stopAll(); cur = null;
  const shelf = $('#shelf'); shelf.innerHTML = ''; shelf.className = 'screen';
  const top = h('div', 'shelf-top');
  const ttl = h('h1', '', '꼼지락'); ttl.append(h('small', 'app-sub', '움직이는 그림책')); // 앱 이름(12-03 사용자)
  // 수준 고르기(누가 읽나요?) — 고르면 읽어 주기 기본값도 바뀜
  const lv = h('div', 'levels');
  LEVELS.forEach(([k, ico, name, age]) => {
    const b = h('button', 'lv' + (LV() === k ? ' on' : '')), nm = h('span', 'lv-name', name);
    nm.append(h('small', '', age)); b.append(uiIco(h('span', 'lv-ico', ico), 'icon_' + k), nm);
    b.onclick = () => { SFX.unlock(); SFX.play('pop'); setLevel(k); showShelf(); };
    lv.append(b);
  });
  const tb = (ico, img, lbl, cls, fn) => { const b = h('button', 'tbtn ' + cls); b.append(uiIco(h('span', '', ico), img), h('small', '', lbl)); b.onclick = fn; return b; };
  const btns = h('div', 'top-btns');
  btns.append(tb('📒', 'icon_stickers', '스티커북', 'stk-btn', () => { SFX.unlock(); SFX.play('page'); Stickers.open(); }),
    tb('🌙', 'icon_bed', '잠자리', 'bed-btn' + (S.bed ? ' on' : ''), () => { SFX.unlock(); setBed(!S.bed); showShelf(); }),
    tb('⚙️', 'icon_settings', '설정', '', showSettings));
  top.append(ttl, lv, btns);

  const books = CATALOG.filter(b => Q.has('dev') || !b.id.startsWith('_'));
  const stamps = Store.get('stamps', {}), recent = Store.get('recent', []).filter(id => books.some(b => b.id === id));
  let sel = Q.get('sel') || Store.get('shelf.sel');   // &sel=<id> 시험용(캡처)
  if (!books.some(b => b.id === sel)) sel = recent[0] || (books[0] || {}).id;

  const inner = h('div', 'case-inner'), detail = h('div', 'detail');
  const spine = b => {
    const sp = h('button', 'spine' + (b.type === 'dex' ? ' dex' : '') + (b.id === sel ? ' sel' : ''));
    sp.dataset.id = b.id; sp.style.setProperty('--c', b.color);
    sp.style.setProperty('--h', b.type === 'dex' ? 32 : 28 + hashOf(b.id) % 4);   // 책 키가 조금씩 다르게(cqh)
    sp.append(h('span', 'sp-title', bookTitle(b)));
    if (stamps[b.id]) {   // 다 읽은 책: 책등 아래 그림 자리에 별 도장 + 마지막 수준 배지
      const st = uiIco(h('span', 'sp-star', '⭐'), 'stamp_star'), lvd = LV_ICON[stamps[b.id].lv];
      if (lvd) st.append(uiIco(h('span', 'lv-badge', lvd), 'stamp_' + stamps[b.id].lv));
      sp.append(st);
    } else sp.append(h('span', 'sp-ico', b.type === 'dex' ? '🔍' : CAT_ICON[b.category] || '📚'));
    if (Store.get('last.' + b.id)) sp.append(h('span', 'sp-mark'));   // 읽던 책: 책갈피 끈
    sp.onclick = () => {
      SFX.unlock();
      if (sp.classList.contains('sel')) { SFX.play('page'); return openStory(b.id); }
      SFX.play('pop'); pick(b.id);
    };
    return sp;
  };
  const compart = (name, ico, list, empty, cls) => {
    const c = h('div', 'compart' + (cls ? ' ' + cls : '') + (list.length ? '' : ' empty'));
    const lb = h('div', 'cp-label'); lb.append(h('span', 'cp-ico', ico), h('span', '', name));
    const row = h('div', 'spines'); list.forEach(b => row.append(spine(b)));
    if (!list.length && empty) row.append(h('div', 'cp-empty', empty));
    c.append(lb, row); inner.append(c);
  };
  compart('내 책장', '🏠', recent.slice(0, 4).map(bookOf), '책을 펴면 여기에 꽂혀요', 'mine');
  const cats = CATS.map(c => c[0]).concat([...new Set(books.map(b => b.category))].filter(c => !CATS.some(x => x[0] === c)));
  cats.forEach(c => { const l = books.filter(b => b.category === c); if (l.length) compart(c, CAT_ICON[c] || '📚', l); });

  function pick(id) {
    sel = id; Store.set('shelf.sel', id);
    inner.querySelectorAll('.spine').forEach(s => s.classList.toggle('sel', s.dataset.id === id));
    renderDetail();
  }
  function renderDetail() {
    const b = bookOf(sel); detail.innerHTML = '';
    if (!b) return detail.append(h('div', 'empty', '책이 아직 없어요'));
    detail.style.setProperty('--c', b.color);
    const cov = h('button', 'd-cover'), fake = () => {
      const p = h('div', 'cover-ph');
      p.append(h('span', 'cph-ico', b.type === 'dex' ? '🔍' : CAT_ICON[b.category] || '📖'), h('span', 'cph-title', bookTitle(b)));
      return p;
    };
    const im = new Image(); im.className = 'img'; im.alt = bookTitle(b); im.draggable = false;
    im.onload = () => im.classList.add('ok'); im.onerror = () => im.replaceWith(fake());
    im.src = artSrc(b.id, 'cover'); cov.append(im);
    if (!recent.includes(b.id)) cov.append(h('span', 'new-badge', '새 책'));
    cov.onclick = () => { SFX.unlock(); SFX.play('page'); openStory(b.id); };
    const info = h('div', 'd-info');
    info.append(h('h2', 'd-title', bookTitle(b)), h('p', 'd-intro', b.intro || ''));
    const meta = h('div', 'd-meta');
    const chip = (ico, txt) => { const c = h('span', 'd-chip'); c.append(h('span', 'dc-ico', ico), h('span', '', txt)); meta.append(c); };
    chip(b.type === 'dex' ? '🐞' : '📄', b.type === 'dex' ? `${b.pages}마리` : `${b.pages}쪽`);
    chip('🧒', b.ages[1] >= 9 ? `${b.ages[0]}살부터` : `${b.ages[0]}~${b.ages[1]}살`);
    if (b.face) chip('📷', '내 얼굴');
    (b.type === 'dex' ? [] : b.acts).forEach(k => chip(k === 'choice' ? '🔀' : ACT_ICON[k] || '⭐', ACT_NAME[k] || k));
    info.append(meta);
    const foot = h('div', 'd-foot'), lvs = lvsOf(stamps[b.id]), sb = h('div', 'lv-stamps');
    LEVELS.forEach(([k, ico, name]) => { const s = h('span', 'lv-stamp' + (lvs[k] ? ' got' : '')); s.append(uiIco(h('span', 'ls-ico', ico), 'stamp_' + k), h('small', '', name)); sb.append(s); });
    const rb = bigBtn(b.type === 'dex' ? '🔍' : '📖', b.type === 'dex' ? '도감 펴기' : '읽기', 'ok read-btn', () => openStory(b.id));
    if (b.type === 'dex') rb.append(h('span', 'read-count', `${Object.keys(Store.get('dex.' + b.id, {})).length} / ${b.pages}`));   // 모은 수
    foot.append(sb, rb);
    if (typeof Offline !== 'undefined' && Offline.ok) info.append(saveBtn(b.id));
    detail.append(cov, info, foot);
  }
  renderDetail();
  const caseEl = h('div', 'bookcase'), main = h('div', 'shelf-main');
  caseEl.append(inner); main.append(caseEl, detail);
  shelf.append(top, main);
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
  row('🏠', '책장 테마', Object.entries(typeof Shelf2 !== 'undefined' ? Shelf2.THEMES : {}), () => S.theme, v => { S.theme = v; showShelf(); showSettings(); });   // 12-04 그림 책장 테마
  row('🌐', '읽는 말', [['ko', '한국어'], ['en', 'English']], () => S.lang, v => { S.lang = v; });   // 영어로 듣기(12-04): 어린이 글을 영어로 · 한국어는 작게 밑에
  row('가', '글자 크기', [[0, '작게'], [1, '보통'], [2, '크게']], () => S.font, v => { S.font = v; });
  row('🎵', '음량', [[0, '끔'], [0.4, '작게'], [0.8, '보통'], [1, '크게']], () => S.vol, v => { S.vol = v; });
  row('🎶', '배경음', [[true, '켬'], [false, '끔']], () => S.bgm, v => { S.bgm = v; Bgm.set(); });
  row('🌙', '잠자리 모드', [[true, '켬'], [false, '끔']], () => S.bed, v => { setBed(v); showShelf(); showSettings(); });
  row('⏰', '잠 타이머', [['end', '끝나면'], [10, '10분'], [20, '20분']], () => S.sleep, v => { S.sleep = v; Bed.t0 = Date.now(); });
  c.append(bigBtn('✔️', '닫기', 'ok', closeModal));
  if (typeof Offline !== 'undefined' && Offline.ok) c.append(saveBtn());
  c.append(h('small', 'credit', '배경음: Kevin MacLeod (incompetech.com) · CC BY 4.0'));
}

// ── 이야기 열기 · 쪽 ─────────────────────────────────
// 책 읽기(한 번만): books/<id>/story.js(도감은 dex.js) + timings.js 를 <script> 로. 끝나면 true(이야기가 KS.stories 에 들어옴)
const loading = {};
function addScript(src) {
  return new Promise(res => {
    const s = document.createElement('script'); s.src = src;
    s.onload = () => res(true); s.onerror = () => { s.remove(); res(false); };
    document.head.append(s);
  });
}
function loadBook(id) {
  if (KS.stories[id]) return Promise.resolve(true);
  const b = bookOf(id); if (!b) return Promise.resolve(false);
  return loading[id] || (loading[id] = Promise.all([addScript(`books/${id}/${b.type === 'dex' ? 'dex' : 'story'}.js`), addScript(`books/${id}/timings.js`)])
    .then(() => { delete loading[id]; return !!KS.stories[id]; }));   // 실패하면 다음에 다시 해 봄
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

// auto = 잠자리 모드가 다음 책을 저절로 엶(잠 타이머를 새로 시작하지 않음)
async function openStory(id, pageId, auto) {
  Bgm.play(id);
  if (typeof Offline !== 'undefined' && Offline.ok) Offline.getAll(`books/${id}/`);   // 12-05 사용자: 책을 펴면 읽는 동안 그 책을 통째로 받아 둠(쪽 넘길 때 안 버벅이게)
  if (S.bed && !auto) Bed.t0 = Date.now();
  if (!KS.stories[id]) {   // 아직 안 읽은 책: 잠깐 '펴는 중' 창(빨리 끝나면 안 뜸)
    const busy = setTimeout(() => { const c = modal('loading'); c.append(h('div', 'load-ico', '📖'), h('p', '', '책을 펴는 중…')); }, 150);
    const ok = await loadBook(id); clearTimeout(busy); closeModal();
    if (!ok) { toast('책을 열지 못했어요'); return showShelf(); }
  }
  const rc = Store.get('recent', []).filter(x => x !== id); rc.unshift(id); Store.set('recent', rc.slice(0, 12));
  if (typeof Shelf2 !== 'undefined') Shelf2.addMine(id);   // 처음 편 책은 내 책장에 저절로(12-04)   // 내 책장 · 새 책 표시
  if (window.Face && Face.gate(KS.stories, id, () => openStory(id, pageId))) return; // 얼굴 넣기 첫 화면(js/face.js) — 끝나면 토큰 · 갈래를 채운 사본으로 다시 엶
  const st = KS.stories[id]; if (!st || !st.pages || !st.pages.length) return showShelf();
  stopAll();
  cur = { story: st, page: null, pageEl: null, hist: [], done: {}, actDone: true, linesDone: true, hook: null };
  $('#pages').innerHTML = '';
  showScreen('book');
  const last = Store.get('last.' + id);
  if (pageId || st.dex || S.bed) return goPage(pageId || st.pages[0].id, 0);   // 도감은 늘 모아 보기부터 · 잠자리는 묻지 않고 처음부터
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
  if (cur.story.dex) return dexPage(pg);
  const st = cur.story, el = h('div', 'page'), act = actOf(pg);
  const bg = h('div', 'bg'); bg.append(artEl(st.id, pg.bg, `${st.title} · ${pg.id}`, pg.bg, true)); el.append(bg);
  const props = h('div', 'props');
  (pg.props || []).forEach(p => {
    const pe = figure('prop', p.x, p.y, p.w || 12, p.img, labelOf(p.id, p.img), p.id);
    pe.dataset.id = p.id; if (p.z != null) pe.style.zIndex = p.z;
    if (p.flip) pe.classList.add('flip');   // flip: true = 좌우 뒤집기(인물이 바라보는 쪽 맞추기)
    pe.querySelector('.idle').classList.add('i-' + (p.idle || 'bob'));
    pe.onclick = () => tapProp(p, pe);
    // enter: [x, y] = 쪽이 열릴 때 그 자리에서 제자리로 걸어(날아 · 달려) 들어옴(12-04 사용자: 제자리 움직임뿐 → 자리를 옮기는 움직임). 잠자리 모드 · 놀이를 끝낸 쪽은 바로 제자리
    if (p.enter && !S.bed && !cur.done[pg.id]) {
      pe.classList.add('nosnap'); pe.style.left = p.enter[0] + '%'; pe.style.top = p.enter[1] + '%';
      setTimeout(() => { if (!pe.isConnected) return; pe.classList.remove('nosnap'); pe.classList.add('entering'); pe.style.left = p.x + '%'; pe.style.top = p.y + '%'; setTimeout(() => pe.classList.remove('entering'), 1700); }, 350 + (p.enterWait || 0));
    }
    props.append(pe);
  });
  el.append(props);
  if (window.Face) Face.paintPage(el, pg, st.id); // 아이 얼굴 붙이기(face 칸이 있는 물건)
  Xtra.page(el, pg);   // 내 그림 넣기(12-04)
  if (cur.done[pg.id] && act) applyDone(act.done, true, el, act);   // 돌아온 쪽: 바뀐 그림만 그대로
  el.append(h('div', 'act-layer'));
  el.append(makeTextbox(pg));
  return el;
}

// dir: 1 앞으로 · -1 뒤로 · 0 애니메이션 없이. from = 손가락으로 끌던 각도(그 자리부터 이어서 넘김)
function goPage(id, dir = 1, from) {
  id = resolve(id);
  if (id === 'end') return showEnding();
  const pg = pageOf(id); if (!pg || !shows(pg)) { console.warn('없는 쪽', id); return showEnding(); }
  if (cur.page && dir > 0 && !cur.story.dex) cur.hist.push(cur.page.id);   // 도감은 뒤로 = 앞 생물(지나온 길 안 씀)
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
  if (pg.entry) dexMark(st, pg.entry.id);
  if (act && !wasDone) {
    if (!S.bed) startActivity(act);
    else { cur.done[pg.id] = true; cur.actDone = true; applyDone(act.done, true, el, act); }   // 잠자리: 놀이는 조용히 끝낸 것으로(바뀐 그림만)
  }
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
  if ((S.read || S.bed) && lines.length) await Narr.run(lines.map((_, i) => i));
  if (!cur || cur.page !== pg) return;
  cur.linesDone = true;
  later(() => Xtra.feel(pg), S.read ? 300 : 2500);   // 기분 맞히기(12-04)
  // 다 읽었으면(읽어 주기 끔: 혼자 읽을 만큼 기다린 뒤) 글 상자를 접어 놀이 자리를 비움 — 📖 로 다시 펼침
  // 12-03 사용자: 글 상자가 놀이 대상을 가림 → 읽어 주기가 꺼진 수준은 몇 초 뒤 접음(📖 로 다시 펼침)
  if (!cur.actDone) later(() => { if (!cur.actDone) fold(true); }, S.read ? 0 : 4000);
  refreshNav();
  if (S.bed) bedFlow(pg);
}

function makeTextbox(pg) {
  const tb = h('div', 'textbox');
  linesOf(pg).forEach((ln, i) => {
    const l = h('div', 'line who-' + (ln.who === 'narr' ? 'narr' : 'char'));
    if (ln.who !== 'narr' && nameOf(ln.who)) l.append(h('span', 'tag', nameOf(ln.who)));
    l.append(h('span', 'txt', ln.t));
    if (ln.ko) l.append(h('span', 'ko', ln.ko));   // 영어로 듣기: 한국어 글을 작게 밑에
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
  if (typeof Sprite !== 'undefined' && !String((t && t.anim) || '').startsWith('sheet:')) Sprite.play(pe, 'jump');   // 움직이는 그림이면 폴짝(12-04) — 사이렌 같은 특별 시트가 있으면 그것만
  if (!t) { runAnim(pe, 'bounce'); Xtra.word(p, pe); return SFX.play('pop'); }
  if (t.once && pe.dataset.tapped) { runAnim(pe, 'bounce'); Xtra.word(p, pe); return; }
  pe.dataset.tapped = 1;
  runAnim(pe, t.anim || 'wiggle', t.to);
  SFX.play(t.sfx || 'pop');
  sparkle(pe, 5, 6);
  const w = Xtra.word(p, pe) ? 900 : 0;   // 낱말 누르기: 낱말을 먼저 읽고 대사(12-04)
  if (t.say) later(() => say(t.say, pe, `${cur.page.id}_${p.id}_tap`), (t.anim === 'fly' ? 900 : 0) + w);   // 날아가면 도착한 자리 옆에
}

function propEl(id, root = cur.pageEl) { return root && root.querySelector(`.prop[data-id="${CSS.escape(id)}"]`); }
// 바꿔 끼우기: 처음 그림은 보이지 않는 자리(.spacer)로 남겨 물건 상자 크기 · 바닥 자리를 그대로 두고, 새 그림은 그 바닥에 붙여 위로 그림
// (12-03 사용자: 새싹 → 넝쿨에서 땅이 내려갔다 올라옴). w = 새 너비 %(상자 너비는 그대로, 새 그림만) · grow = 아래에서 위로 자라 나옴.
// 물 주기로 커져 있던(--grow) 물건은 그 크기에서 이어서 바뀜(작아졌다 바뀌지 않게)
function swapProp(pe, img, instant, w, grow) {
  const idle = pe.querySelector('.idle'), arts = idle.querySelectorAll('.art'), base = arts[0], old = arts[arts.length - 1];
  const nw = artEl(cur.story.id, img, labelOf(pe.dataset.id, img), pe.dataset.id + img);
  const g = parseFloat(pe.style.getPropertyValue('--grow')) || 1, sw = (w ? w / parseFloat(pe.style.width) : 1) * 100;
  nw.classList.add('now'); pe.classList.add('swapped');
  if (instant) {
    arts.forEach(a => a !== base && a.remove()); base.classList.add('spacer'); pe.style.removeProperty('--grow');
    nw.style.width = sw + '%'; return idle.append(nw);
  }
  nw.style.width = sw / g + '%';   // 커진 상자 안에서 바뀐 뒤의 크기 그대로 보이게
  nw.classList.add(grow ? 'x-grow' : 'x-in'); old.classList.add('x-out'); idle.append(nw);
  setTimeout(() => {
    if (old === base) { base.classList.add('spacer'); base.classList.remove('x-out'); } else old.remove();
    nw.classList.remove('x-in', 'x-grow');
    if (g !== 1) {   // 상자 크기를 1 로 · 그림 너비를 바뀐 뒤 값으로 — 같은 그림이라 보이는 것은 안 바뀜
      pe.classList.add('nosnap'); pe.style.removeProperty('--grow'); nw.style.width = sw + '%';
      void pe.offsetWidth; pe.classList.remove('nosnap');
    }
  }, grow ? 1000 : 650);
}
// 놀이 끝 효과(swap · anim · say · sfx). instant = 돌아온 쪽에서 그림만 맞춤
function applyDone(d, instant, root, act) {
  if (!d) return;
  Object.entries(d.swap || {}).forEach(([id, v]) => {   // v = 그림 이름 또는 { img, w, grow }(w = 새 너비 % · grow = 아래에서 자라 나옴)
    const pe = propEl(id, root); if (!pe) return;
    const w = v && v.w === 'item' ? ((act && act.w) || 13) : v && v.w;   // 'item' = 끌어 온 물건 너비 그대로(12-04 사용자: 놓은 돌이 갑자기 작아짐)
    swapProp(pe, (v && v.img) || v, instant, w, v && v.grow);
  });
  (d.hide || []).forEach(id => { const pe = propEl(id, root); if (pe) pe.classList.add('gone'); });   // 바뀐 그림에 같이 그려진 인물은 숨김(토리 11쪽: 엄마가 안은 토리 + 서 있는 토리)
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
// 다음에 갈 쪽(다음 쪽 · 갈래 보기)의 그림을 미리 받아 둠(12-05: 배포 사이트에서 그림이 늦게 뜸) — 쪽마다 한 번
const preloaded = new Set();
function preloadNext(pg) {
  const st = cur.story, ps = st.pages, key = st.id + '/' + pg.id; if (preloaded.has(key)) return; preloaded.add(key);
  const ids = (pg.choice ? pg.choice.opts.map(o => o.go) : [pg.next || (ps[ps.indexOf(pg) + 1] || {}).id]).filter(x => x && x !== 'end');
  ids.forEach(id => { const n = ps.find(x => x.id === id); if (!n) return;
    const a = n.activity || {}, imgs = [n.bg].concat((n.props || []).map(q => q.img), (a.items || []).map(i => i.img), (a.bins || []).map(i => i.img), a.item, Object.values((a.done || {}).swap || {}).map(v => (v && v.img) || v));
    imgs.flatMap(x => (x && typeof x === 'object' ? Object.values(x) : [x])).filter(x => typeof x === 'string').forEach(x => { new Image().src = artSrc(st.id, x); }); });
}
function refreshNav() {
  if (!cur || !cur.page) return;
  preloadNext(cur.page);
  const pg = cur.page, next = $('#next'), prev = $('#prev'), ps = cur.story.pages;
  prev.classList.toggle('hidden', !cur.hist.length && !ps.slice(0, ps.indexOf(pg)).some(shows));
  const showChoice = pg.choice && cur.actDone && (cur.linesDone || !S.read);
  next.classList.toggle('hidden', !!pg.choice);
  next.classList.toggle('locked', !cur.actDone);
  const rdy = cur.actDone && cur.linesDone && !pg.choice, was = next.classList.contains('ready');
  next.classList.toggle('ready', rdy);
  if (rdy && !was && !S.bed) SFX.play('twinkle');   // 12-05 사용자: 다음으로 넘어가도 되는지 헷갈림 → 띠링 + 큰 화살표 · '다음' 꼬리표(css)
  if (showChoice && !cur.pageEl.querySelector('.choice')) renderChoice(pg);
}
function renderChoice(pg) {
  const ch = pg.choice, prev = Store.get('choices.' + cur.story.id, {})[pg.id];
  const young = LV() === 'young';   // 아기: 그림 카드만, 누르면 이름을 읽어 준 뒤 그 쪽으로
  const box = h('div', 'choice' + (young ? ' young' : ''));
  if (ch.q) box.append(h('div', 'q', Xtra.T({ t: ch.q, en: ch.qEn })));
  const row = h('div', 'opts');
  (ch.opts || []).forEach((o, k) => {
    const b = h('button', 'opt');
    b.append(o.img ? artEl(cur.story.id, o.img, o.t, o.go) : ph(o.icon || ['🌟', '🌈', '🍀', '🎈'][k % 4], o.go + k));
    b.append(h('div', 'opt-t', Xtra.T(o)));   // 12-04 사용자: 아기 단계도 그림만으론 무슨 선택인지 모름 → 글도 보임(누르면 읽어 줌은 그대로)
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
      const me = bubbleClip = playClip(audioSrc(cur.story.id, `${pg.id}_c${k + 1}${Xtra.suf()}`), Xtra.T(o));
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

// ── 도감(books/<id>/dex.js → js/dex.js 가 이야기 모양으로) ───────────
// 쪽 'grid' = 모아 보기(12칸, 안 본 것은 ? 그림자 · 그래도 누름) · 생물 쪽 = 큰 그림 + 이름 · 정보 칩 · 수준 글(읽어 주기 같음) · 알고 있나요 카드 · 퀴즈(스스로).
// 본 생물 = localStorage ksb.dex.<id> = { 생물 id: 1 }. 다 보면 도장(ksb.stamps[<id>], 책장 도장과 같은 자리).
const GROUP_ICON = { 곤충: '🐞', 파충류: '🦎', 양서류: '🐸', 연체동물: '🐌', 거미류: '🕷️', 갑각류: '🦀', 어류: '🐟', 조류: '🐦', 포유류: '🐾' };
const HAND_CM = 14;   // 크기 막대의 '아이 손' 길이(cm) — 6~8살 손 길이 어림
const groupTag = e => h('span', 'dex-group', `${GROUP_ICON[e.group] || '✨'} ${e.group}`);
function hearDex(name, t) {
  Narr.stop(); if (bubbleClip) bubbleClip.stop();
  bubbleClip = playClip(audioSrc(cur.story.id, name), t);
}
function dexPage(pg) {
  const st = cur.story, el = h('div', 'page dex');
  if (pg.grid) dexGrid(st, el); else dexEntry(st, pg, el);
  el.append(h('div', 'act-layer'));
  return el;
}
// 12-05 서식지: dex.js scenes = [{ id: forest|night|water, bg, name, ico, at: { 생물 id: [x, y, 너비] (쪽 %) } }] — 모아 보기의 '숨은 생물 찾기' 장면 · 생물 쪽 배경 · 날리는 것(잎 · 반딧불 · 물방울)
const sceneOf = (st, id) => (st.dex.scenes || []).find(s => s.at[id]);
const liveOf = (st, e) => (st.sprites || {})['cut_' + e.art];   // 오려 낸 그림의 동작 시트(가만히 idle · 특기 act)
function habitat(host, kind) {
  const n = { forest: 7, night: 9, water: 10 }[kind] || 0;
  for (let i = 0; i < n; i++) {
    const p = h('i', 'hab-p'); p.style.left = (4 + Math.random() * 92) + '%'; p.style.top = (8 + Math.random() * 84) + '%';
    p.style.setProperty('--d', (5 + Math.random() * 5).toFixed(1) + 's'); p.style.animationDelay = (-Math.random() * 8).toFixed(1) + 's'; host.append(p);
  }
}
function dexGrid(st, el) {
  const es = st.dex.entries, seen = Store.get('dex.' + st.id, {}), n = es.filter(e => seen[e.id]).length;
  const scenes = (st.dex.scenes || []).filter(s => Object.keys(s.at).length), cards = !scenes.length || Store.get('dexCards.' + st.id, false);
  el.classList.add('dex-grid-page');
  const head = h('div', 'dex-head');
  head.append(h('h2', 'dex-title', st.title), h('span', 'dex-count' + (n === es.length ? ' all' : ''), `${n === es.length ? '⭐' : '🔍'} ${n} / ${es.length}`));
  if (LV() !== 'older') {   // 아기 · 어린이: 그림 세 장 중 고르기
    const b = h('button', 'dex-pick-btn'); b.append(h('span', '', '🎯'), h('span', '', '누구일까?'));
    b.onclick = () => { SFX.unlock(); SFX.play('pop'); dexPick(st); };
    head.append(b);
  }
  if (scenes.length) {   // 장면 ↔ 카드
    const v = h('button', 'dex-view-btn', cards ? '🔍 찾기' : '🃏 카드');
    v.onclick = () => { SFX.unlock(); SFX.play('pop'); Store.set('dexCards.' + st.id, !cards); goPage('grid', 0); };
    head.append(v);
  }
  if (!cards) return dexScene(st, el, head, scenes, seen);
  const grid = h('div', 'dex-grid');
  es.forEach(e => {
    const got = !!seen[e.id], c = h('button', 'dex-card' + (got ? '' : ' unseen'));
    c.style.setProperty('--c', e.colorKey);
    const pic = h('div', 'dex-pic'); pic.append(artEl(st.id, e.art, got ? e.name : ' ', e.colorKey));   // 안 본 것: 빈 이름표(그림 이름이 새지 않게)
    c.append(pic, h('div', 'dex-name', got ? e.name : '???'), groupTag(e));
    c.onclick = () => { SFX.unlock(); if (Date.now() - swipedAt > 350) goPage(e.id, 1); };
    grid.append(c);
  });
  el.append(head, grid);
}
// 숨은 생물 찾기: 아직 못 만난 생물은 숨어 있고(반짝이만) 돋보기를 가까이 대면(누르거나 문지르면) 나타남 → 한 번 더 누르면 그 생물 쪽
function dexScene(st, el, head, scenes, seen) {
  const es = st.dex.entries, at = Math.min(Store.get('dexScene.' + st.id, 0), scenes.length - 1), sc = scenes[at];
  el.classList.add('dex-scene-page', 'hab-' + sc.id);
  el.style.backgroundImage = `url("${artSrc(st.id, sc.bg)}")`;
  habitat(el, sc.id);
  const lens = h('div', 'dex-lens'), hid = [];
  const find = (c, e) => { c.classList.add('found'); SFX.play('sparkle'); sparkle(c, 10, 10); toast(`${e.name} 찾았다!`, 1600); Sprite.play(c, 'act'); };
  Object.entries(sc.at).forEach(([id, [x, y, w]]) => {
    const e = es.find(z => z.id === id); if (!e) return;
    const sd = liveOf(st, e), c = h('button', 'dex-hide' + (seen[id] ? ' got' : '')), idle = h('div', 'idle');
    c.dataset.sprite = 1; Object.assign(c.style, { left: x + '%', top: y + '%', width: w + '%' }); c.style.setProperty('--tw', (-Math.random() * 2.4).toFixed(1) + 's');   // 숨은 자리 반짝이가 제각각
    idle.append(artEl(st.id, 'cut_' + e.art, e.name, e.colorKey)); c.append(idle, h('span', 'dex-tag', e.name));   // 장면엔 늘 오려 낸 그림(동작 시트가 없는 생물도)
    if (sd) Sprite.attach(idle, st.id, sd);
    c.onclick = ev => {
      ev.stopPropagation(); SFX.unlock();
      if (!c.matches('.got, .found')) return find(c, e);
      if (Sprite.play(c, 'act')) { SFX.play('twinkle'); setTimeout(() => cur.page && cur.page.grid && goPage(id, 1), 800); } else goPage(id, 1);
    };
    if (!seen[id]) hid.push([c, e]);
    el.append(c);
  });
  // 돋보기: 누른 곳 · 문지르는 곳을 따라다니며 가까운 숨은 생물을 찾아 줌
  const move = ev => {
    const s = stageRect(), px = (ev.clientX - s.left) / s.width * 100, py = (ev.clientY - s.top) / s.height * 100;
    lens.style.left = px + '%'; lens.style.top = py + '%'; lens.classList.add('show');
    hid.forEach(([c, e]) => { if (c.matches('.found')) return; const [cx, cy] = centerOf(c); if (Math.hypot((cx - px) * s.width / s.height, cy - py) < 13) find(c, e); });
  };
  el.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; SFX.unlock(); lens.classList.add('on'); move(ev); });
  el.addEventListener('pointermove', ev => { if (lens.classList.contains('on') || ev.pointerType === 'mouse') move(ev); });
  el.addEventListener('pointerup', () => lens.classList.remove('on'));
  const tabs = h('div', 'dex-tabs');
  scenes.forEach((s, k) => {
    const ids = Object.keys(s.at), got = ids.filter(i => seen[i]).length, b = h('button', 'dex-tab' + (k === at ? ' on' : ''));
    b.append(h('span', 'ti', s.ico), h('span', '', s.name), h('small', '', `${got}/${ids.length}`));
    b.onclick = ev => { ev.stopPropagation(); SFX.unlock(); SFX.play('pop'); Store.set('dexScene.' + st.id, k); goPage('grid', 0); };
    tabs.append(b);
  });
  el.append(lens, head, tabs);
}
function sizeBar(e) {
  const max = Math.max(e.size, HAND_CM), bar = h('div', 'size-bar');
  [['✋', HAND_CM, '손', 'hand'], [GROUP_ICON[e.group] || '✨', e.size, '', 'me']].forEach(([ico, cm, lbl, cls]) => {
    const r = h('div', 'sb-row ' + cls), track = h('span', 'sb-track'), fill = h('i');
    fill.style.width = Math.max(2, cm / max * 100) + '%'; track.append(fill);
    r.append(h('span', 'sb-ico', ico), track, h('span', 'sb-cm', `${lbl}${cm}cm`)); bar.append(r);
  });
  return bar;
}
function dexEntry(st, pg, el) {
  const e = pg.entry, lv = LV();
  el.style.setProperty('--c', e.colorKey);
  // 큰 그림: 가만히 둥실 · 누르면 깡충 · 빙글 등 돌아가며
  // 12-05 동작 시트가 있으면: 사는 곳 장면 위에 오려 낸 생물이 움직이고(가만히) · 누르면 특기(act) · 사는 곳에 맞게 잎 · 반딧불 · 물방울이 날림
  const sd = liveOf(st, e), sc = sceneOf(st, e.id);
  const pic = h('button', 'dex-big' + (sd ? ' live' : '')), fx = h('div', 'fx'), idle = h('div', sd ? 'idle' : 'idle i-bob');
  idle.append(artEl(st.id, sd ? 'cut_' + e.art : e.art, e.name, e.colorKey)); fx.append(idle); pic.append(fx);
  if (sd) {
    pic.dataset.sprite = 1; Sprite.attach(idle, st.id, sd);
    if (sc) { pic.style.backgroundImage = `url("${artSrc(st.id, sc.bg)}")`; pic.classList.add('hab-' + sc.id); habitat(pic, sc.id); }
    if (e.trick) pic.append(h('span', 'dex-trick', `👆 ${e.trick}`));
  }
  let k = 0;
  pic.onclick = () => {
    SFX.unlock(); if (Date.now() - swipedAt < 350) return;
    if (sd && Sprite.play(pic, 'act')) { SFX.play(['twinkle', 'boing', 'giggle', 'pop'][k++ % 4]); sparkle(pic, 8, 12); pic.classList.add('tried'); return; }
    runAnim(pic, ['hop', 'wiggle', 'spin', 'bounce'][k % 4]); SFX.play(['boing', 'giggle', 'twinkle', 'pop'][k++ % 4]); sparkle(pic, 10, 14);
  };
  // 오른쪽: 이름 · 학명(스스로) · 정보 칩 · 수준 글 · 조심
  const col = h('div', 'dex-col'), nm = h('div', 'dex-nm');
  nm.append(h('span', 'dex-title', e.name), groupTag(e));
  if (lv === 'older') nm.append(h('i', 'dex-sci', e.sci));
  const chips = h('div', 'dex-chips');
  const chip = (ico, lbl, val, extra) => {
    const c = h('div', 'dex-chip'); c.append(h('span', 'ci', ico), h('b', '', lbl), h('span', 'cv', val));
    if (extra) c.append(extra); chips.append(c);
  };
  if (lv !== 'young') chip('🏡', '사는 곳', e.where);
  chip('📏', '크기', lv === 'young' ? e.sizeCompare : `${e.sizeWhat || '몸길이'} ${e.size}cm · ${e.sizeCompare}`, sizeBar(e));
  if (lv !== 'young') chip('🍽️', '먹이', e.food);
  col.append(nm, chips, makeTextbox(pg));
  if (e.safety) {
    const sf = h('button', 'dex-safe'); sf.append(h('span', '', '⚠️'), h('span', '', e.safety));
    sf.onclick = () => { SFX.unlock(); hearDex(`${pg.id}_safe`, e.safety); };
    col.append(sf);
  }
  // 알고 있나요? — 누르면 뒤집혀 읽어 줌
  const wow = h('button', 'dex-wow'), inner = h('div', 'wow-in'), front = h('div', 'wow-front');
  front.append(h('span', 'wow-ico', '💡'), h('span', '', '알고 있나요?'), h('small', '', '눌러 보세요'));
  inner.append(front, h('div', 'wow-back', e.wow)); wow.append(inner);
  wow.onclick = () => {
    SFX.unlock(); if (Date.now() - swipedAt < 350) return;
    SFX.play('swoosh');
    if (wow.classList.toggle('flip')) hearDex(`${pg.id}_wow`, e.wow); else if (bubbleClip) bubbleClip.stop();
  };
  el.append(pic, col, wow);
  // 스스로 읽기: 퀴즈 단추(엔진 퀴즈 그대로 — 음성 <생물>_q<i> · _q<i>_x)
  if (lv === 'older' && (e.quiz || []).length) {
    el.append(bigBtn('📝', '퀴즈 풀기', 'ok dex-quiz-btn', () => {
      cur.pageEl.querySelectorAll('.quiz, .hint').forEach(x => x.remove());
      startActivity({ type: 'quiz', quiz: e.quiz, hint: `${e.name} 퀴즈` });
    }));
  }
}
function dexMark(st, id) {
  const key = 'dex.' + st.id, seen = Store.get(key, {});
  if (seen[id]) return;
  seen[id] = 1; Store.set(key, seen);
  const es = st.dex.entries, all = es.every(e => seen[e.id]);   // 스티커: 무리를 다 만남 · 다 만남
  Stickers.earn(st.id, [...new Set(es.map(e => e.group))].filter(g => es.every(e => e.group !== g || seen[e.id])).map(g => 'group:' + g).concat(all ? ['finish'] : []));
  if (!all) return;
  addStamp(st.id);
  setTimeout(() => {   // 다 모음: 도장(쪽을 넘겨도 뜨게 later 가 아닌 setTimeout)
    if (!cur || cur.story !== st) return;
    const c = modal('ending');
    c.append(h('div', 'the-end', '완성!'), h('div', 'the-end-sub', `${st.title} ${st.dex.entries.length}마리를 다 만났어요`));
    const stamp = h('div', 'stamp'); stamp.append(uiIco(h('span', 'stamp-star', '🔍'), 'stamp_dex'), h('span', 'stamp-txt', '도감 도장 쾅!')); c.append(stamp);
    const r = h('div', 'btn-row');
    r.append(bigBtn('▶️', '계속 보기', 'ok', closeModal), bigBtn('📚', '책장', '', showShelf)); c.append(r);
    SFX.play('success'); setTimeout(() => SFX.play('sparkle'), 700);
  }, 1500);
}
// 아기 · 어린이 '누구일까?': 그림 셋 중 아기 글(수수께끼)에 맞는 것 고르기. 소리 = <생물>_1_y.mp3
function dexPick(st) {
  const es = st.dex.entries.slice().sort(() => Math.random() - 0.5).slice(0, 3), ans = es[Math.floor(Math.random() * es.length)];
  const c = modal('dex-pick'), q = h('button', 'pick-q');
  q.append(h('span', 'pick-ear', '🔊'), h('span', '', ans.young));
  const hear = () => { if (bubbleClip) bubbleClip.stop(); bubbleClip = playClip(audioSrc(st.id, `${ans.id}_1_y`), ans.young); };
  q.onclick = hear;
  const row = h('div', 'opts'), foot = h('div', 'btn-row');
  let solved = false;
  es.forEach(e => {
    const b = h('button', 'opt'); b.style.setProperty('--c', e.colorKey);
    b.append(artEl(st.id, e.art, e.name, e.colorKey));
    b.onclick = () => {
      if (solved) return;
      if (e !== ans) { runAnim(b, 'shake'); SFX.play('wrong'); return toast('다시 해 볼까?'); }
      solved = true; b.classList.add('picked'); SFX.play('success'); toast(`딩동댕! ${e.name}`, 2000);
      foot.innerHTML = '';
      foot.append(bigBtn('🔁', '한 번 더', '', () => dexPick(st)), bigBtn('🔍', '보러 가기', 'ok', () => { closeModal(); goPage(ans.id, 1); }));
    };
    row.append(b);
  });
  foot.append(bigBtn('✖️', '닫기', '', () => { if (bubbleClip) bubbleClip.stop(); closeModal(); }));
  c.append(h('h2', '', '누구일까요?'), q, row, foot);
  hear();
}

// ── 끝 ─────────────────────────────────────────────
// 도장 ksb.stamps[<id>] = { t, lv(마지막 수준), lvs: { young: 1, … }(끝까지 읽은 수준들 — 책장 오른쪽 도장 셋) }
function addStamp(id) {
  const all = Store.get('stamps', {}), o = all[id] && typeof all[id] === 'object' ? all[id] : {};
  all[id] = { t: Date.now(), lv: LV(), lvs: Object.assign({}, o.lvs || (o.lv ? { [o.lv]: 1 } : {}), { [LV()]: 1 }) };
  Store.set('stamps', all);
}
function showEnding() {
  stopAll();
  const st = cur.story, first = !Store.get('stamps', {})[st.id];
  addStamp(st.id); Store.set('last.' + st.id, null);
  Stickers.earn(st.id, ['finish', 'level:' + LV()]);
  if (S.bed) return bedEnd(st);
  endModal(st, first);
}
// 끝 화면(도장 · 스티커는 showEnding 이 이미 줌 — 순서 맞히기 · 이야기 카드에서 돌아올 때 이것만)
function endModal(st, first) {
  const c = modal('ending');
  c.append(h('div', 'the-end', '끝'), h('div', 'the-end-sub', st.title));
  const stamp = h('div', 'stamp'); stamp.append(uiIco(h('span', 'stamp-star', '⭐'), 'stamp_star'), h('span', 'stamp-txt', first ? '도장 쾅!' : '또 읽었어요!'));
  c.append(stamp);
  const r = h('div', 'btn-row');
  r.append(bigBtn('🔁', '다시 보기', '', () => openStory(st.id, resolve(st.pages[0].id))), bigBtn('📚', '책장', 'ok', showShelf));
  c.append(r);
  Xtra.endButtons(c, st);   // 순서 맞히기 · 같이 이야기해요(12-04)
  SFX.play('success'); setTimeout(() => SFX.play('sparkle'), 700);
}

// ── 잠자리 모드 ─────────────────────────────────────
// 켜면: 어둡고 따뜻한 화면(css [data-bed]) · 모든 쪽을 0.9배로 조금 작게 읽어 줌 · 다 읽고 3.5초 뒤 저절로 넘김 · 놀이는 끝낸 것으로 · 갈래는 첫 보기.
// 책 끝: 잠 타이머가 '끝나면'이거나 시간이 다 됐으면 잘 자요 화면(음성 → 자장가 → 어둡게, 누르면 살며시 밝아짐),
// 아니면 다음 책(이야기 · 얼굴 넣기 없는 책)을 처음부터. 10 · 20분이 다 되면 그 쪽을 다 읽은 뒤 잘 자요.
function setBed(on) { S.bed = !!on; Bed.t0 = Date.now(); applySettings(true); }
const GOODNIGHT = '오늘 이야기는 여기까지예요. 이제 눈을 꼭 감고… 잘 자요.';   // books/_common/audio/goodnight.mp3 (docs/story-format.md)
const Bed = {
  t0: Date.now(), clip: null, song: null, tm: 0,
  up: () => S.sleep !== 'end' && Date.now() - Bed.t0 >= S.sleep * 60000,
  stop() {
    clearTimeout(this.tm); if (this.clip) this.clip.stop(); if (this.song) this.song.stop();
    this.clip = this.song = null;
    const n = $('#night'); n.className = 'hidden'; n.innerHTML = '';
  },
};
function bedFlow(pg) {
  if (cur.story.dex) return;   // 도감은 저절로 넘기지 않음(모아 보기로 돌아가 끝이 없음)
  if (Bed.up()) return later(goodnight, 2500);
  if (pg.choice) return later(() => {
    const b = cur.pageEl.querySelector('.choice .opt'); if (b) b.classList.add('picked');
    later(() => goPage(pg.choice.opts[0].go, 1), 1200);
  }, 2000);
  later(goNext, 3500);
}
function bedEnd(st) {
  const pool = CATALOG.filter(b => b.type === 'story' && !b.face && !b.id.startsWith('_'));
  const nx = pool[(pool.findIndex(b => b.id === st.id) + 1) % pool.length];
  if (S.sleep === 'end' || Bed.up() || !nx) return goodnight();
  const c = modal('bed-next');
  c.append(h('div', 'bn-moon', '🌙'), h('p', '', '다음 이야기'), h('h2', '', bookTitle(nx)));
  later(() => openStory(nx.id, undefined, true), 4000);
}
function goodnight() {
  stopAll(); closeModal();
  const n = $('#night'), sky = h('div', 'gn-sky'), home = h('button', 'gn-home');
  n.className = '';
  for (let i = 0; i < 30; i++) {
    const s = h('i', 'gn-star');
    Object.assign(s.style, { left: (i * 0.618034 % 1) * 96 + 2 + '%', top: (i * 0.754878 % 1) * 40 + 2 + '%', animationDelay: (i % 7) * 0.6 + 's' });   // 고르게 흩어짐(R2 수열)
    sky.append(s);
  }
  home.append(uiIco(h('span', '', '📚'), 'icon_shelf'), h('small', '', '책장'));
  home.onclick = e => { e.stopPropagation(); SFX.play('pop'); showShelf(); };
  n.append(sky, h('div', 'gn-moon'), h('div', 'gn-t', '잘 자요'), h('div', 'gn-sub', '오늘도 이야기 고마워요'), home, h('div', 'gn-dark'));
  // 어두워진 뒤 누르면 살며시 밝아지고, 30초 그대로면 다시 어두워짐
  n.onclick = () => {
    if (!n.classList.contains('dark')) return;
    n.classList.remove('dark'); clearTimeout(Bed.tm); Bed.tm = setTimeout(() => n.classList.add('dark'), 30000);
  };
  const me = Bed.clip = playClip(audioSrc('_common', 'goodnight'), GOODNIGHT);
  me.promise.then(() => {
    if (Bed.clip !== me) return;
    Bed.song = SFX.lullaby();
    Bed.tm = setTimeout(() => n.classList.add('dark'), Bed.song.ms + 1000);
  });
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
  const old = cur.pageEl.querySelector('.text-wrap'); if (old) old.replaceWith(makeTextbox(cur.page)); fitText(cur.pageEl);
  const skip = cur.pageEl.querySelector('.hint .skip'); if (skip) skip.classList.toggle('hidden', !parent);
}

// ── 밀어서 넘기기 · 단추 ──────────────────────────────
let swipedAt = 0;
// 손가락으로 모서리를 잡아 끌어 넘기기 — 12-03 사용자: 안 하기로 함(화살표 · 휙 밀기로만 넘김). 다시 켜려면 true
const DRAG_TURN = false;
const SWIPE_TURN = false;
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
    // 12-05 사용자: 화면을 만지다가 뒤로 넘어가 버림 → 휙 밀어 넘기기를 끔(화살표로만). 다시 켜려면 SWIPE_TURN = true
    if (SWIPE_TURN && Math.abs(dx) > w * 0.12 && Math.abs(dx) > Math.abs(dy) * 1.5) { swipedAt = Date.now(); dx < 0 ? goNext() : goPrev(); }
  });
  pages.addEventListener('pointercancel', () => { on = false; if (drag) endDrag(true); });
  // 끌거나 밀어 넘긴 손가락이 떨어질 때 물건 · 글 줄이 눌리지 않게
  pages.addEventListener('click', e => { if (Date.now() - swipedAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  $('#next').onclick = () => goNext(); $('#prev').onclick = () => goPrev();
  $('#home-btn').onclick = () => { SFX.play('pop'); showShelf(); };
  [['home', 'shelf'], ['again', 'replay'], ['parent', 'adult']].forEach(([b, n]) => uiIco($(`#${b}-btn span`), 'icon_' + n));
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

// ── 시작: 책장 목록(books/catalog.js)만 — 책은 펼 때 읽음 ───────────────
async function boot() {
  setupInput();
  const sid = Q.get('story');
  if (sid && await loadBook(sid)) await openStory(sid, Q.get('page') || undefined);
  else showShelf();
  // 시험: ?stickers=demo 스티커북(js/stickers.js) · &sticker=<책>/<스티커> 받는 창(&stkhold=1 멈춤) · &goodnight=1 잘 자요 화면
  if (Stickers.demo) Stickers.open();
  if (Q.get('sticker')) Stickers.test(Q.get('sticker'));
  if (Q.has('goodnight')) goodnight();
  // 시험(도감): &flip=1 알고 있나요 뒤집기 · &quiz=1 퀴즈 열기 · &pick=1 누구일까 놀이
  if (cur && cur.story.dex) setTimeout(() => {
    ['flip:.dex-wow', 'quiz:.dex-quiz-btn'].forEach(s => { const [k, sel] = s.split(':'); if (Q.has(k) && $(sel, cur.pageEl)) $(sel, cur.pageEl).click(); });
    if (Q.has('pick')) dexPick(cur.story);
  }, 600);
  // 시험: &turntest=0.5 → 다음 쪽으로 넘기다 50% 에서 멈춤 · &dragtest=0.35 → 오른쪽 끝에서 무대 너비 35% 끈 채로 멈춤
  if (cur && Q.get('tap')) setTimeout(() => { const pe = propEl(Q.get('tap')); if (pe) pe.click(); }, 900);
  if (cur && TT >= 0) setTimeout(() => goPage(nextOf(cur.page), 1), 800);
  if (cur && Q.has('dragtest')) setTimeout(() => { if (startDrag(1)) moveDrag(-Q.get('dragtest') * stageRect().width); }, 800);
}
boot();
