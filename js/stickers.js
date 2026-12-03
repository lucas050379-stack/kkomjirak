'use strict';
// 스티커북: 책마다 3~4장(책 파일 최상위 stickers → tools/make_catalog.js 가 hint(얻는 법) · sfx 를 붙여 books/catalog.js 에 넣음).
// 받은 스티커 = localStorage ksb.stickers.got { '<책>/<스티커>': 받은 때 } · 내 그림판 = ksb.stickers.page [{ k, x, y }](그림판 % · 뒤에 있을수록 위)
// 받는 때: engine.js showEnding('finish' · 'level:<수준>') · dexMark('group:<무리>' · 'finish') · activities.js 놀이 끝('activity:<쪽>') · 퀴즈 다 맞힘('quiz').
// 잠자리 모드에선 창 없이 조용히 받기만. 시험 주소: ?stickers=demo(몇 장 받고 붙인 채로 스티커북 · 저장 안 함) · &sbook=<책 id> · ?sticker=<책>/<스티커>(받는 창)
// engine.js 보다 먼저 읽음 — h · artEl · Store · S 같은 엔진 이름은 함수 안에서만 씀.
const Stickers = (() => {
  const QS = new URLSearchParams(location.search), demo = QS.get('stickers') === 'demo';
  const queue = []; let D = null, busy = false, tab = null;

  const list = () => CATALOG.filter(b => Array.isArray(b.stickers) && b.stickers.length && (QS.has('dev') || !b.id.startsWith('_')));
  function data() {
    if (D) return D;
    if (!demo) return (D = { got: Store.get('stickers.got', {}), page: Store.get('stickers.page', []) });
    D = { got: {}, page: [] };   // 시험: 흥부 넷 · 토끼 둘 · 토리 하나를 받고 넷을 붙인 채로
    ['heungbu/swallow', 'heungbu/gourd', 'heungbu/heungbu', 'heungbu/dokkaebi', 'rabbit/owl', 'rabbit/turtle', 'tori/tori'].forEach(k => { D.got[k] = 1; });
    D.page = [{ k: 'heungbu/swallow', x: 26, y: 30 }, { k: 'heungbu/heungbu', x: 46, y: 68 }, { k: 'rabbit/turtle', x: 74, y: 74 }, { k: 'heungbu/gourd', x: 18, y: 72 }];
    return D;
  }
  function save() { if (!demo) { Store.set('stickers.got', D.got); Store.set('stickers.page', D.page); } }
  const keyOf = (b, s) => `${b.id}/${s.id}`;
  const find = k => { const [bid, sid] = k.split('/'), b = list().find(x => x.id === bid), s = b && b.stickers.find(x => x.id === sid); return s ? [b, s] : null; };
  // 스티커 그림(없으면 이름표 임시 그림) — locked = 아직 못 받음: 이름 없이 '?' 그림자
  function art(b, s, cls, locked) {
    const w = h('div', 'stk' + (cls ? ' ' + cls : ''));
    w.style.setProperty('--r', (hashOf(keyOf(b, s)) % 13 - 6) + 'deg');
    w.append(artEl(b.id, s.img, locked ? ' ' : s.name, locked ? '' : b.id + s.id));
    return w;
  }

  // ── 받기 ─────────────────────────────────────────
  function earn(sid, hows) {
    const b = list().find(x => x.id === sid); if (!b) return;
    const d = data(), fresh = b.stickers.filter(s => hows.includes(s.how) && !d.got[keyOf(b, s)]);
    if (!fresh.length) return;
    fresh.forEach(s => { d.got[keyOf(b, s)] = Date.now(); }); save();
    if (S.bed) return;   // 잠자리: 조용히(스티커북에서 보임)
    fresh.forEach(s => queue.push([b, s]));
    if (!busy) { busy = true; setTimeout(pump, 900); }
  }
  // '스티커를 받았어요!' 창 → 스티커가 위 막대의 📒 로 날아 들어감(누르기를 막지 않음)
  function pump() {
    const nx = queue.shift(); busy = !!nx; if (!nx) return;
    const [b, s] = nx, o = h('div', 'stk-pop'), card = h('div', 'stk-card'), pic = art(b, s, 'stk-big'), target = uiIco(h('div', 'stk-target', '📒'), 'icon_stickers');
    card.append(h('div', 'stk-title', '스티커를 받았어요!'), pic, h('div', 'stk-name', s.name));
    o.append(card, target); $('#stage').append(o);
    SFX.play('sparkle');
    if (QS.has('stkhold')) return;   // 시험: 창을 띄운 채로 멈춤
    setTimeout(() => {
      const a = pic.getBoundingClientRect(), t = target.getBoundingClientRect();
      pic.style.transform = `translate(${t.left + t.width / 2 - a.left - a.width / 2}px, ${t.top + t.height / 2 - a.top - a.height / 2}px) scale(.16) rotate(25deg)`;
      card.classList.add('bye'); SFX.play('swoosh');
    }, 1900);
    setTimeout(() => { target.classList.add('got'); pic.style.opacity = 0; SFX.play('pop'); }, 2600);
    setTimeout(() => { o.remove(); pump(); }, 3300);
  }

  // ── 스티커북 화면: 위 막대 · 왼쪽 = 책 탭 + 스티커 칸 · 오른쪽 = 내 그림판(들판) ──
  function open(id) {
    stopAll(); cur = null;
    tab = id || QS.get('sbook') || tab || (list()[0] || {}).id;
    render(); showScreen('stickers');
  }
  function render() {
    const el = $('#stickers'), d = data(), books = list(), b = books.find(x => x.id === tab) || books[0];
    el.innerHTML = '';
    const all = books.flatMap(x => x.stickers.map(s => keyOf(x, s))), n = all.filter(k => d.got[k]).length;
    const top = h('div', 'sb-top'), home = h('button', 'tbtn');
    home.append(uiIco(h('span', '', '🏠'), 'icon_shelf'), h('small', '', '책장'));
    home.onclick = () => { SFX.play('pop'); showShelf(); };
    const ttl = h('h1', '', '스티커북'); ttl.append(h('span', 'sb-count', `${n} / ${all.length}`));
    const reset = h('button', 'tbtn hold sb-reset'); reset.append(uiIco(h('span', '', '🔒'), 'icon_adult'), h('small', '', '다 떼기'));
    hold(reset, () => { d.page = []; save(); SFX.play('swoosh'); render(); toast('그림판을 깨끗이 비웠어요'); });
    top.append(home, ttl, h('div', 'spacer'), reset);

    const side = h('div', 'sb-side'), tabs = h('div', 'sb-tabs'), slots = h('div', 'sb-slots');
    books.forEach(x => {
      const t = h('button', 'sb-tab' + (x === b ? ' on' : '')), got = x.stickers.filter(s => d.got[keyOf(x, s)]).length;
      t.style.setProperty('--c', x.color);
      t.append(h('span', 'sb-tab-t', bookTitle(x)), h('span', 'sb-tab-n', `${got}/${x.stickers.length}`));
      t.onclick = () => { SFX.play('page'); tab = x.id; render(); };
      tabs.append(t);
    });
    if (b) b.stickers.forEach(s => {
      const k = keyOf(b, s), got = !!d.got[k], placed = d.page.some(p => p.k === k);
      const c = h('div', 'sb-slot' + (got ? '' : ' locked') + (placed ? ' placed' : ''));
      c.style.setProperty('--c', b.color);
      const pic = art(b, s, '', !got);
      c.append(pic, h('div', 'sb-name', got ? s.name : '???'), h('div', 'sb-hint', got ? (placed ? '✔ 붙였어요' : '✋ 끌어서 붙여요') : s.hint));
      if (got) c.onpointerdown = e => grab(e, b, s, c, false); else c.onclick = () => { SFX.play('boing'); runAnim(pic, 'shake'); toast(`${s.hint} 받아요`, 2000); };
      slots.append(c);
    });
    side.append(tabs, slots);

    const scene = h('div', 'sb-scene');
    ['sun', 'cloud c1', 'cloud c2', 'hill h1', 'hill h2', 'flowers'].forEach(c => scene.append(h('i', 'sc-' + c.replace(' ', ' sc-'))));
    if (!d.page.length) scene.append(h('div', 'sb-empty', '받은 스티커를 여기로 끌어 와요'));
    d.page.forEach(p => {
      const f = find(p.k); if (!f) return;
      const st = art(f[0], f[1], 'placed');
      Object.assign(st.style, { left: p.x + '%', top: p.y + '%' });
      st.onpointerdown = e => grab(e, f[0], f[1], st, true);
      scene.append(st);
    });
    const main = h('div', 'sb-main'); main.append(side, scene);
    el.append(top, main);
  }
  // 끌기: 칸 · 그림판에서 들어 그림판 아무 데나 놓음(위에 붙음) · 그림판 밖에 놓으면 떼어짐 · 거의 안 움직이면 누르기
  function grab(e, b, s, src, onScene) {
    if (e.button > 0) return;
    e.preventDefault(); SFX.unlock();
    const root = $('#stickers'), rr = root.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    let g = null;
    const move = ev => {
      if (!g && Math.hypot(ev.clientX - sx, ev.clientY - sy) < rr.width * 0.01) return;
      if (!g) { g = art(b, s, 'ghost'); root.append(g); src.classList.add('lifting'); SFX.play('pop'); }
      g.style.left = (ev.clientX - rr.left) / rr.width * 100 + '%'; g.style.top = (ev.clientY - rr.top) / rr.height * 100 + '%';
    };
    const up = ev => {
      ['pointermove', 'pointerup', 'pointercancel'].forEach((t, i) => window.removeEventListener(t, i ? up : move));
      src.classList.remove('lifting');
      if (!g) {   // 누르기: 통통 + 그 스티커 소리
        runAnim(src, 'bounce'); SFX.play(s.sfx || 'twinkle'); sparkle(src, 6, 7);
        if (!onScene) toast('그림판으로 끌어 보세요');
        return;
      }
      g.remove();
      const r = $('.sb-scene', root).getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 100, y = (ev.clientY - r.top) / r.height * 100;
      const inside = ev.type === 'pointerup' && x >= 0 && x <= 100 && y >= 0 && y <= 100, d = data(), k = keyOf(b, s);
      if (!inside && !onScene) return;   // 칸에서 들었다가 밖에 놓음: 그대로
      d.page = d.page.filter(p => p.k !== k);
      if (inside) { d.page.push({ k, x: Math.round(Math.min(94, Math.max(6, x)) * 10) / 10, y: Math.round(Math.min(90, Math.max(10, y)) * 10) / 10 }); SFX.play('pop'); }
      else SFX.play('swoosh');
      save(); render();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  // 어른 문(어른 모드 단추와 같게 2초 꾹)
  function hold(b, fn) {
    let t = 0;
    b.addEventListener('pointerdown', e => {
      e.stopPropagation(); SFX.unlock(); b.classList.add('holding');
      t = setTimeout(() => { b.classList.remove('holding'); fn(); }, 2000);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => {
      if (b.classList.contains('holding')) { clearTimeout(t); b.classList.remove('holding'); toast('어른 버튼은 2초 꾹 눌러요'); }
    }));
  }
  // 시험: 받는 창만(저장 안 함)
  function test(k) { const f = find(k); if (f) { queue.push(f); busy = true; setTimeout(pump, 300); } }

  return { earn, open, test, demo };
})();
