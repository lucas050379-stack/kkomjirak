'use strict';
// 12-04 사용자: 메뉴가 AI 같다 → 그림 책장(테마 A 아이 방 · B 숲속 나무 집 · C 종이 공작, art/ui/theme_<k>/) · 50권 넘게 생각한 두 단계
//   첫 화면 '내 방' = 큰 내 책장(최근 12권) + 책방 문 → 책방 = 갈래 책장 3×2(넘김) → 갈래 책장 = 큰 책장 3단 × 4권(넘김) → 책을 누르면 소개 창
// 표지가 보이게 진열(아이는 그림으로 고름). 글자(이름표 · 제목)는 코드로 얹음. 테마 그림이 안 읽히면 예전 책장(engine.js showShelf).
const Shelf2 = (() => {
  const THEMES = { A: '아이 방', B: '숲속 나무 집', C: '종이 공작' };
  const T = () => (THEMES[S.theme] ? S.theme : 'A');
  const tsrc = part => `art/ui/theme_${T()}/${part}.webp`;
  // 부품 그림 속 자리(그림 높이 %): 선반 바닥 줄 · 표지가 놓이는 칸(가로 %)
  // 테마마다 그림이 달라서 따로 잼(12-04, 눈금 그림으로 선반 윗면 높이 측정) — 테마 그림을 바꾸면 다시 잴 것
  const LAYOUTS = {
    A: { bigcase: { rows: [40.5, 65.5, 90.5], rowH: 20, x0: 8, x1: 92 }, case: { rows: [75], rowH: 42, x0: 10, x1: 90 } },
    B: { bigcase: { rows: [40.5, 63, 87], rowH: 18, x0: 9, x1: 86 }, case: { rows: [73.5], rowH: 38, x0: 12, x1: 88 } },
    C: { bigcase: { rows: [49.5, 70, 91], rowH: 17, x0: 7, x1: 93 }, case: { rows: [82], rowH: 35, x0: 12, x1: 88 } },
  };
  let view = { place: 'home', cat: null, page: 0 }, ok = null;

  // 테마 그림이 있나(처음 한 번) — 없으면 예전 화면
  function ready(cb) {
    if (ok !== null) return cb(ok);
    const im = new Image(); im.onerror = () => { ok = false; cb(false); }; im.src = tsrc('room');
    im.onload = () => { ok = true; Promise.all(['bigcase', 'case', 'door', 'plaque', 'button', 'shop', 'back', 'arrow'].map(n => new Promise(r => { const x = new Image(); x.onload = x.onerror = r; x.src = tsrc(n); })))
      .then(() => cb(true)); setTimeout(() => cb(true), 4000); };   // 가구 그림까지 받은 뒤 한꺼번에(12-05: 일부만 뜸) · 4초 넘으면 그냥 보여 줌
  }
  const img = (src, cls) => { const i = new Image(); i.src = src; i.className = cls || ''; i.draggable = false; i.alt = ''; return i; };
  const coverOf = b => {
    const c = h('button', 'c2-book'); c.style.setProperty('--c', b.color);
    const i = img(artSrc(b.id, 'cover_s'), 'c2-cover');   // 책장은 작은 표지(tools/shrink_art.py, 12-05) — 없으면 큰 표지 → 그것도 없으면 이름표
    i.onerror = () => { if (!i.dataset.big) { i.dataset.big = 1; i.src = artSrc(b.id, 'cover'); } else i.replaceWith(Object.assign(h('span', 'c2-ph', bookTitle(b)))); };
    c.append(i);
    const stamps = Store.get('stamps', {});
    if (stamps[b.id]) c.append(uiIco(h('span', 'c2-star', '⭐'), 'stamp_star'));
    else if (!Store.get('recent', []).includes(b.id)) c.append(h('span', 'c2-new', '새 책'));
    c.onclick = e => { e.stopPropagation(); SFX.unlock(); SFX.play('page'); pull(c, b); };
    return c;
  };
  // 부품 그림 + 그 선반 위 표지들(선반 칸에 고르게, 선반 바닥에 붙여)
  function furniture(part, list, perRow, label, onTap) {
    const box = h('div', 'c2-furn c2-' + part), L = LAYOUTS[T()][part];
    box.append(img(tsrc(part), 'c2-furn-img'));
    if (label) { const pl = h('div', 'c2-plaque'); pl.append(h('span', '', label)); box.append(pl); }
    list.forEach((b, i) => {
      const r = Math.floor(i / perRow), k = i % perRow; if (r >= L.rows.length) return;
      const w = (L.x1 - L.x0) / perRow, el = coverOf(b), gap = perRow < 3 ? 0.94 : 0.86;
      Object.assign(el.style, { left: `${L.x0 + w * (k + 0.5)}%`, bottom: `${100 - L.rows[r]}%`, width: `${w * gap}%`, maxHeight: `${L.rowH}%` });
      el.style.setProperty('--tilt', `${((hashOf(b.id) % 7) - 3) * 0.8}deg`);   // 조금씩 기울여 진짜 책장처럼
      box.append(el);
    });
    if (onTap) { box.classList.add('tap'); box.onclick = () => { SFX.unlock(); SFX.play('pop'); onTap(); }; }
    return box;
  }
  function room(scr) {
    scr.className = `screen shelf2 theme-${T()} at-${view.place}`;
    const u = part => `url("${new URL(tsrc(part), location.href).href}")`;
    scr.style.setProperty('--room', view.place === 'shop' ? `${u('shop')}, ${u('room')}` : u('room'));   // 책방 그림이 없으면 아래 방 그림이 보임   // 변수 속 상대 주소는 css/ 기준으로 풀려서 절대 주소로
  }
  function topBar() {
    const top = h('div', 'c2-top');
    const logo = h('div', 'c2-logo'); const li = img('art/ui/logo.webp', 'c2-logo-img'); li.onerror = () => li.replaceWith(h('b', '', '꼼지락')); logo.append(li);
    const lv = h('div', 'c2-levels');
    LEVELS.forEach(([k, ico, name, age]) => {
      const b = h('button', 'c2-lv' + (LV() === k ? ' on' : '')); b.append(img(tsrc('plaque'), 'c2-lv-bg'));
      const t = h('span', 'c2-lv-t'); t.append(uiIco(h('span', 'c2-lv-ico', ico), 'icon_' + k), h('b', '', name), h('small', '', age)); b.append(t);
      b.onclick = () => { SFX.unlock(); SFX.play('pop'); setLevel(k); render(); };
      lv.append(b);
    });
    const btns = h('div', 'c2-btns');
    const rb = (ico, icon, lbl, fn, on) => { const b = h('button', 'c2-round' + (on ? ' on' : '')); b.append(img(tsrc('button'), 'c2-round-bg'), uiIco(h('span', 'c2-round-ico', ico), icon), h('small', '', lbl)); b.onclick = fn; return b; };
    btns.append(rb('📒', 'icon_stickers', '스티커북', () => { SFX.unlock(); SFX.play('page'); Stickers.open(); }),
      rb('🌙', 'icon_bed', '잠자리', () => { SFX.unlock(); setBed(!S.bed); render(); }, S.bed),
      rb('⚙️', 'icon_settings', '설정', showSettings));
    top.append(logo, lv, btns);
    return top;
  }
  function books() { return CATALOG.filter(b => Q.has('dev') || !b.id.startsWith('_')); }
  function cats() {
    const bs = books();
    return CATS.map(c => c[0]).concat([...new Set(bs.map(b => b.category))].filter(c => !CATS.some(x => x[0] === c)))
      .map(c => ({ name: c, icon: CAT_ICON[c] || '📚', list: bs.filter(b => b.category === c) })).filter(c => c.list.length);
  }
  // 첫 화면 = 내 방: 큰 책장에 내 책(최근에 편 책 12권) + 책방 문(12-04 사용자: 내 책장은 따로, 책은 책방에서)
  // 내 책장(12-04 사용자: 직접 꽂고 빼기) = Store 'mine'(꽂은 차례, 앞이 최근) · 처음엔 최근에 편 책(recent)으로 시작 · 책을 펴면 저절로 꽂힘(engine openStory)
  function mineIds() {
    const bs = books(); let m = Store.get('mine', null);
    if (!Array.isArray(m)) { m = Store.get('recent', []); Store.set('mine', m); }
    return m.filter(id => bs.some(b => b.id === id));
  }
  function toggleMine(id) {
    const m = mineIds(), on = m.includes(id);
    Store.set('mine', on ? m.filter(x => x !== id) : [id, ...m]);
    return !on;
  }
  function home(scr) {
    const all = mineIds().map(bookOf), per = 12, pages = Math.max(1, Math.ceil(all.length / per)), pg = Math.min(view.page, pages - 1);
    const mine = all.slice(pg * per, pg * per + per);
    const body = h('div', 'c2-cat c2-mine');
    const sh = furniture('bigcase', mine, 4, '🏠 내 책장');
    if (!all.length) sh.append(h('div', 'c2-empty', '책방에서 책을 골라 보세요'));
    body.append(sh);
    const door = h('button', 'c2-door' + (all.length ? '' : ' nudge'));   // 12-05: 'hint' 는 놀이 안내 막대 스타일(style.css)과 이름이 겹쳐 문이 엉뚱한 곳에 떴음
    const di = img(tsrc('door'), 'c2-door-img'); di.onerror = () => di.replaceWith(h('span', 'c2-door-ph', '📚'));
    door.append(di, h('span', 'c2-door-t', '책방'));
    door.onclick = () => { SFX.unlock(); SFX.play('page'); view = { place: 'shop', cat: null, page: 0 }; render(); };
    scr.append(topBar(), body, door);
    pager(scr, pg, pages, p => { view.page = p; render(); });
  }
  // 책방: 갈래 책장 3×2(넘으면 넘김)
  function shop(scr) {
    const cs = cats(), per = 6, pages = Math.max(1, Math.ceil(cs.length / per)), pg = Math.min(view.page, pages - 1);
    const grid = h('div', 'c2-shop');
    cs.slice(pg * per, pg * per + per).forEach(c => grid.append(furniture('case', c.list.slice(0, 2), 2, `${c.icon} ${c.name}`, () => { view = { place: 'shop', cat: c.name, page: 0, back: pg }; render(); })));
    scr.append(topBar(), grid, backBtn(() => { view = { place: 'home', cat: null, page: 0 }; }));
    pager(scr, pg, pages, p => { view.page = p; render(); });
  }
  const backBtn = go => { const b = h('button', 'c2-back'); b.append(img(tsrc('back'), '')); b.onclick = () => { SFX.unlock(); SFX.play('pop'); go(); render(); }; return b; };
  // 갈래 책장(책방 안)
  function category(scr) {
    const c = cats().find(x => x.name === view.cat); if (!c) { view = { place: 'shop', cat: null, page: 0 }; return shop(scr); }
    const per = 12, pages = Math.max(1, Math.ceil(c.list.length / per)), pg = Math.min(view.page, pages - 1);
    const body = h('div', 'c2-cat');
    body.append(furniture('bigcase', c.list.slice(pg * per, pg * per + per), 4, `${c.icon} ${c.name}`));
    const back = view.back || 0;
    scr.append(topBar(), body, backBtn(() => { view = { place: 'shop', cat: null, page: back }; }));
    pager(scr, pg, pages, p => { view.page = p; render(); });
  }
  // 쪽 넘기기: 화살표(오른쪽 = 다음, 왼쪽 = 앞 · 뒤집은 그림) · 손가락 밀기 · 점
  function pager(scr, pg, pages, go) {
    if (pages < 2) return;
    const arrow = (dir) => { const b = h('button', 'c2-arrow ' + dir); b.append(img(tsrc('arrow'), '')); b.onclick = () => { SFX.unlock(); SFX.play('page'); go(pg + (dir === 'next' ? 1 : -1)); }; return b; };
    if (pg < pages - 1) scr.append(arrow('next'));
    if (pg > 0) scr.append(arrow('prev'));
    const dots = h('div', 'c2-dots'); for (let i = 0; i < pages; i++) dots.append(h('i', i === pg ? 'on' : '')); scr.append(dots);
    let x0 = null;
    scr.onpointerdown = e => { x0 = e.clientX; };
    scr.onpointerup = e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) { const p = pg + (dx < 0 ? 1 : -1); if (p >= 0 && p < pages) { SFX.play('page'); go(p); } } };
  }
  // 책을 누르면: 책장에서 쏙 빠져나오며 커지고 → 소개 창
  function pull(el, b) {
    el.classList.add('pulled');
    setTimeout(() => { el.classList.remove('pulled'); detail(b); }, 260);
  }
  function detail(b) {
    const c = modal('c2-detail'), stamps = Store.get('stamps', {});
    const cov = h('button', 'c2-d-cover'); cov.append(img(artSrc(b.id, 'cover'), '')); cov.onclick = () => { closeModal(); openStory(b.id); };
    const info = h('div', 'c2-d-info');
    info.append(h('h2', '', bookTitle(b)), h('p', 'c2-d-intro', b.intro || ''));
    const meta = h('div', 'd-meta'), chip = (ico, txt) => { const x = h('span', 'd-chip'); x.append(h('span', 'dc-ico', ico), h('span', '', txt)); meta.append(x); };
    chip(b.type === 'dex' ? '🐞' : '📄', b.type === 'dex' ? `${b.pages}마리` : `${b.pages}쪽`);
    chip('🧒', b.ages[1] >= 9 ? `${b.ages[0]}살부터` : `${b.ages[0]}~${b.ages[1]}살`);
    if (b.face) chip('📷', '내 얼굴');
    (b.type === 'dex' ? [] : b.acts).forEach(k => chip(k === 'choice' ? '🔀' : ACT_ICON[k] || '⭐', ACT_NAME[k] || k));
    info.append(meta);
    if (typeof Offline !== 'undefined' && Offline.ok) info.append(saveBtn(b.id));
    let dirty = false;
    const mb = h('button', 'big c2-mine-btn'), mset = () => { const on = mineIds().includes(b.id); mb.classList.toggle('on', on); mb.replaceChildren(h('span', 'ico', on ? '📤' : '📥'), h('span', 'lbl', on ? '내 책장에서 빼기' : '내 책장에 꽂기')); };
    mset(); mb.onclick = () => { SFX.unlock(); const on = toggleMine(b.id); SFX.play(on ? 'pop' : 'swoosh'); toast(on ? '내 책장에 꽂았어요' : '내 책장에서 뺐어요'); mset(); dirty = true; };   // 뒤의 내 책장은 창을 닫을 때 다시 그림(바로 그리면 창이 닫힘)
    info.append(mb);
    const lvs = lvsOf(stamps[b.id]), sb = h('div', 'lv-stamps');
    LEVELS.forEach(([k, ico, name]) => { const s = h('span', 'lv-stamp' + (lvs[k] ? ' got' : '')); s.append(uiIco(h('span', 'ls-ico', ico), 'stamp_' + k), h('small', '', name)); sb.append(s); });
    const row = h('div', 'btn-row');
    row.append(bigBtn('↩️', '책장', '', () => { closeModal(); if (dirty) render(); }), bigBtn(b.type === 'dex' ? '🔍' : '📖', b.type === 'dex' ? '도감 펴기' : '읽기', 'ok', () => { closeModal(); openStory(b.id); }));
    const top = h('div', 'c2-d-top'); top.append(cov, info);
    c.append(top, sb, row);
  }
  function render() {
    const scr = $('#shelf'); scr.innerHTML = ''; scr.onpointerdown = scr.onpointerup = null;
    room(scr);
    if (view.cat) category(scr); else if (view.place === 'shop') shop(scr); else home(scr);
    showScreen('shelf');
  }
  // engine.js showShelf 가 맨 앞에서 부름: 테마 그림이 있으면 true(그림 책장), 없으면 false(예전 책장)
  function show() {
    stopAll(); cur = null;
    if (ok === false || Q.has('oldshelf')) return false;
    if (ok === true) { render(); return true; }
    const sh = $('#shelf'); sh.className = 'screen'; sh.innerHTML = '<div class="c2-loading">📚 책장을 꾸미는 중…</div>'; showScreen('shelf');   // 처음 받을 때 빈 화면 대신
    let shown = false; ready(r => { if (shown) return; shown = true; if (r) render(); else showShelf(); });
    return true;
  }
  return {
    show, THEMES,
    // 처음 편 책만 내 책장에 저절로(뺀 책은 다시 펴도 그대로)
    addMine: id => { const seen = Store.get('mineSeen', []); if (seen.includes(id)) return; Store.set('mineSeen', [...seen, id]); const m = mineIds(); if (!m.includes(id)) Store.set('mine', [id, ...m]); },
    reset: () => { view = { place: 'home', cat: null, page: 0 }; },
  };
})();
