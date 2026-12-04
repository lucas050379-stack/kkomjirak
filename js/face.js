'use strict';
// 우리 아이 얼굴 넣기 — 설명 · 규칙은 docs/face.md.
// 사진은 이 기기 안에만: 얼굴 PNG = IndexedDB(store.js 의 Rec, 열쇠 'face/<이야기 id>'), 주인공 · 이름 = localStorage('ksb.face.<id>').
// 서버 · AI 모델 · 업로드 없음. 카메라 권한도 안 씀(파일 고르기 <input type=file> 하나 — 태블릿에선 '사진 찍기 · 앨범' 이 뜸).
//
// 엔진 연결(engine.js 에 아직 안 넣음 — docs/face.md '엔진 연결'):
//   Face.gate(KS.stories, id, cont)  이야기 첫 화면(주인공 · 사진) → 글 토큰 · 그림 갈래를 고른 이야기로 바꿔 끼운 뒤 cont()
//   Face.paintPage(pageEl, pg, sid)  쪽의 face 칸이 있는 물건 위에 얼굴 사진
//   Face.fill(text, sid)             {name} · {hero} 토큰(책장 제목 등)
// 그 밖: Face.paint(container, slot, sid) · Face.ready(sid) · Face.open(sid, onDone) · Face.stylize(raw512, 0~2, tint, line)
const Face = (() => {
  const TITLE = { princess: '공주님', prince: '왕자님' };
  const HERO_WHO = 'hero';               // 주인공 대사의 who — 왕자면 목소리가 달라 '_prince' 음성을 씀
  const S = 512;                          // 저장 PNG 한 변
  const RX = 0.345, RY = 0.45;            // 저장 PNG 속 얼굴 타원 반지름(한 변 비율) — 보이는 얼굴 너비 = 0.69
  const FEATHER = 0.07;                   // 타원 가장자리 흐림 폭(반지름 비율)
  const RAW = {}, urls = {}, noPhoto = {};
  let passed = null;
  // Store · Rec(store.js) · SFX(sfx.js) · KS(engine.js) 는 const 전역이라 window 에 없음 → typeof 로 봄(시험 페이지 · node 에선 없을 수 있음)
  const pop = () => { try { if (typeof SFX !== 'undefined') SFX.play('pop'); } catch (e) {} };

  // ── 주인공 · 이름(동기 — 글 바꾸기에 바로 씀) ───────────────
  function meta(sid) {
    const m = (typeof Store !== 'undefined' && Store.get('face.' + sid, null)) || {};
    return { hero: m.hero === 'prince' ? 'prince' : 'princess', name: String(m.name || '').trim(), lv: m.lv == null ? 1 : m.lv, line: m.line !== false };
  }
  function saveMeta(sid, m) { if (typeof Store !== 'undefined') Store.set('face.' + sid, m); }

  // ── 글 토큰 {name} {hero} + 조사 ───────────────────────
  // {name이} {name을} {name은} {name와} {name아} {name이랑} — 받침 따라 이/가 · 을/를 · 은/는 · 과/와 · 아/야 · 이랑/랑(가 · 를 · 는 · 과 · 야 · 랑 으로 써도 같음)
  // shortcut: 으로/로(ㄹ 받침 예외)는 없음 — 이야기에 필요해지면 PAIRS 에 더함
  const PAIRS = { 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'],
    과: ['과', '와'], 와: ['과', '와'], 아: ['아', '야'], 야: ['아', '야'], 이랑: ['이랑', '랑'], 랑: ['이랑', '랑'] };
  // 한글이 아닌 끝 글자(영문 이름 등)는 받침 없음으로 봄
  const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
  const josa = (w, j) => (PAIRS[j] ? w + PAIRS[j][batchim(w) ? 0 : 1] : w);
  const TOK = /\{(name|hero)(이랑|랑|이|가|을|를|은|는|과|와|아|야)?\}/g;
  // m = {hero, name} 또는 이야기 id. 이름이 없으면 {name} = 공주님 · 왕자님. 부르는 말(아/야)은 '공주님' 에는 안 붙임.
  function fill(t, m) {
    if (typeof t !== 'string' || t.indexOf('{') < 0) return t;
    if (!m || typeof m === 'string') m = meta(m);
    const title = TITLE[m.hero] || TITLE.princess;
    return t.replace(TOK, (_, k, j) => {
      const w = k === 'name' && m.name ? m.name : title;
      return (j === '아' || j === '야') && w === title ? w : josa(w, j);
    });
  }
  // 이야기 전체를 고른 주인공으로: 글 토큰 채움 · { princess, prince } 갈래는 하나 고름 · 왕자면 토큰 줄 · 주인공 대사에 hs: '_prince'(음성 파일 꼬리표)
  function resolve(st, m) {
    const walk = v => {
      if (typeof v === 'string') return fill(v, m);
      if (Array.isArray(v)) return v.map(walk);
      if (!v || typeof v !== 'object') return v;
      const ks = Object.keys(v);
      if (ks.length === 2 && 'princess' in v && 'prince' in v) return walk(v[m.hero]);
      const o = {}; ks.forEach(k => { o[k] = walk(v[k]); });
      if (m.hero === 'prince' && typeof v.t === 'string' && (v.who === HERO_WHO || /\{(name|hero)/.test(v.t))) o.hs = '_prince';
      return o;
    };
    return walk(st);
  }

  // 엔진 openStory 맨 앞: 얼굴 이야기(st.face 있음)면 첫 화면을 띄우고 true. 끝나면 바꿔 끼운 이야기로 cont() → 다시 들어온 openStory 는 통과.
  // 주소에 ?face=0 이면 첫 화면 없이(헤드리스 캡처용).
  function gate(stories, id, cont) {
    try {
      if (!RAW[id]) { const s = stories[id]; if (!s || !s.face) return false; RAW[id] = s; }
      if (passed === id) { passed = null; return false; }
      const go = () => { stories[id] = resolve(RAW[id], meta(id)); passed = id; cont(); };
      if (/[?&]face=0(&|$)/.test(location.search)) { go(); return true; }
      open(id, go);
      return true;
    } catch (e) { console.warn('Face.gate', e); return false; }
  }

  // ── 저장된 얼굴 ─────────────────────────────────────
  function photoUrl(sid) {
    if (noPhoto[sid]) return Promise.resolve(null);
    if (!urls[sid]) urls[sid] = (typeof Rec !== 'undefined' ? Rec.get('face/' + sid) : Promise.resolve(null))
      .then(b => (b instanceof Blob ? URL.createObjectURL(b) : null), () => null);
    return urls[sid];
  }
  function forget(sid) {
    const old = urls[sid]; delete urls[sid];
    if (old) old.then(u => { if (u) setTimeout(() => URL.revokeObjectURL(u), 5000); });
  }
  // 바로 쓸 수 있게 주소를 먼저 바꿔 두고 IndexedDB 에 저장(저장 실패면 false — 이번 읽기에만 보임)
  async function save(sid, blob) { forget(sid); urls[sid] = Promise.resolve(URL.createObjectURL(blob)); return !!(typeof Rec !== 'undefined' && await Rec.put('face/' + sid, blob)); }
  async function remove(sid) { try { if (typeof Rec !== 'undefined') await Rec.del('face/' + sid); } catch (e) {} forget(sid); }
  const ready = sid => photoUrl(sid).then(Boolean, () => false);

  // container = 그림 상자(position 있는 상자, 크기 = 그림). slot = {x, y, w, rot}: 얼굴 가운데 x, y · 그림 속 얼굴 너비 w(상자 %) · 기울기 rot(도).
  // 사진이 없으면 아무것도 안 그림(그려 둔 얼굴이 보임).
  // slot.mask + maskSrc: 사진을 그림 '뒤'에 깔고(그림 얼굴을 뚫은 판 <img>_photo) 뚫린 자리 모양(maskSrc)으로 잘라 — 머리카락 · 귀 · 왕관이 사진 위로 덮임(12-04 사용자: 스티커처럼 어색)
  async function paint(container, slot, sid, maskSrc) {
    try {
      if (!container || !slot || slot.w == null) return false;
      const url = await photoUrl(sid);
      container.querySelectorAll(':scope > .face-photo, :scope > .face-under').forEach(e => e.remove());
      if (!url) return false;
      const im = new Image(); im.className = 'face-photo'; im.alt = ''; im.draggable = false;
      Object.assign(im.style, { left: slot.x + '%', top: slot.y + '%', width: (slot.w / (RX * 2)) + '%' });
      if (slot.rot || slot.sy) im.style.transform = `translate(-50%, -50%) rotate(${slot.rot || 0}deg) scaleY(${slot.sy || 1})`;   // sy: 짧고 둥근 그림 구멍에 턱이 들어오게 세로만 살짝(tools/face_hole.py)
      im.src = url;
      if (slot.mask && maskSrc) {
        const under = document.createElement('div'); under.className = 'face-under';
        // 12-04 사용자: index.html 을 파일로 열면(file://) 마스크 그림이 보안 규칙에 막혀 사진 층이 통째로 숨음 → 그땐 마스크 없이(그림 구멍이 창 역할)
        if (location.protocol !== 'file:') { const mu = `url("${new URL(maskSrc, location.href).href}")`; under.style.webkitMaskImage = under.style.maskImage = mu; }   // 문서 기준 주소(CSS 변수로 넘기면 css/ 기준으로 풀려 가림막이 안 읽혔음)
        under.append(im); container.prepend(under); return true;
      }
      container.prepend(im);   // 앞에 넣음: engine swapProp 이 '.art:last-child' 를 찾으므로 그림 상자가 끝에 남게
      return true;
    } catch (e) { return false; }
  }
  function paintPage(pageEl, pg, sid) {
    try {
      (pg.props || []).forEach(p => {
        if (!p.face) return;
        const box = pageEl.querySelector(`.prop[data-id="${CSS.escape(p.id)}"] .idle`);
        if (!box) return;
        if (!p.face.photo || typeof p.img !== 'string') return paint(box, p.face, sid);
        // 12-04 사용자: 사진이 없으면 지금 그림(그려 둔 얼굴), 있으면 아이 얼굴 비율 그림(<img>_photo) + 그 그림의 얼굴 자리(face.photo)
        photoUrl(sid).then(u => {
          const im = box.querySelector('.art img.img');
          if (u && im && typeof artSrc === 'function') im.src = artSrc(sid, p.img + '_photo');
          paint(box, u ? Object.assign({ rot: 0 }, p.face.photo) : p.face, sid, typeof artSrc === 'function' ? artSrc(sid, p.img + '_photo_mask') : null);
        });
      });
    } catch (e) {}
  }

  // ── 그림 다루기 ─────────────────────────────────────
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rgb = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const n = m ? parseInt(m[1], 16) : 0xf3c6a0; return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

  // 파일 → 캔버스(EXIF 방향 반영, 긴 변 1600 까지 줄임)
  async function loadPhoto(file) {
    let src = null;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {}
    if (!src) try { src = await createImageBitmap(file); } catch (e) {}
    if (!src) src = await new Promise(res => {   // <img> 는 EXIF 방향을 스스로 따름(요즘 브라우저)
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); res(null); }; im.src = u;
    });
    if (!src) return null;
    const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight, k = Math.min(1, 1600 / Math.max(w, h));
    if (!w || !h) return null;
    const c = canvas(Math.round(w * k), Math.round(h * k));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    if (src.close) src.close();
    return c;
  }

  // 그림책 느낌: lv 0 약하게 · 1 보통 · 2 강하게. raw = 얼굴이 가운데 타원에 맞춰진 S×S 캔버스. 결과 = 알파 있는 S×S 캔버스.
  function stylize(raw, lv, tint, line) {
    lv = clamp(lv | 0, 0, 2);
    const out = canvas(S, S), o = out.getContext('2d');
    // ① 살짝 뭉개기: 줄였다가 키움(잔털 · 모공 · 사진 잡티가 사라지고 붓 칠처럼)
    const n = [220, 128, 84][lv], sm = canvas(n, n), sx = sm.getContext('2d');
    sx.imageSmoothingQuality = 'high'; sx.drawImage(raw, 0, 0, n, n);
    o.imageSmoothingQuality = 'high'; o.drawImage(sm, 0, 0, S, S);
    // ② 색: 대비 낮추고 어두운 곳 띄움 → 따뜻하게 → 이야기 색(tint)과 섞음 → 채도 살짝 올림 ③ 가장자리 흐린 타원 알파
    const d = o.getImageData(0, 0, S, S), p = d.data, [tr, tg, tb] = rgb(tint);
    const con = [0.94, 0.86, 0.78][lv], mix = [0.04, 0.1, 0.18][lv], sat = [1.05, 1.12, 1.2][lv];
    const cx = S / 2, cy = S / 2, rx = S * RX, ry = S * RY;
    // ⓪ 색 옮기기(12-04 사용자: 실내 사진이 회색 · 어둡게 떠 보임): 얼굴 안쪽 피부(아주 어둡거나 밝은 눈 · 머리카락 · 반사는 뺌)의 평균 색을
    //    그림 피부색(tint)으로 옮김 — 밝기 · 따뜻함이 사진마다 달라도 그림 톤으로. 명암 차(이목구비)는 그대로, 대비만 살짝 맞춤
    let sr = 0, sg = 0, sb = 0, ss = 0, cnt = 0;
    for (let y = Math.round(cy - ry * 0.7); y < cy + ry * 0.7; y += 2) for (let x = Math.round(cx - rx * 0.7); x < cx + rx * 0.7; x += 2) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy > 0.49) continue;
      const i = (y * S + x) * 4, L = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) / 255;
      if (L < 0.18 || L > 0.96) continue;
      sr += p[i]; sg += p[i + 1]; sb += p[i + 2]; ss += L * L; cnt++;
    }
    const XF = 0.85;   // 옮기는 세기(1 = 그림 색 평균과 똑같이)
    if (cnt > 50) {
      const mr = sr / cnt / 255, mg = sg / cnt / 255, mb = sb / cnt / 255, mL = 0.299 * mr + 0.587 * mg + 0.114 * mb;
      const sd = Math.sqrt(Math.max(1e-4, ss / cnt - mL * mL)), k = clamp(0.11 / sd, 0.75, 1.3);   // 피부 밝기 퍼짐을 그림 정도(≈0.11)로
      const TL = 0.299 * tr + 0.587 * tg + 0.114 * tb;
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, L = 0.299 * r + 0.587 * g + 0.114 * b;
        const L2 = TL + (L - mL) * k;   // 밝기: 평균을 그림 피부 밝기로 · 퍼짐 맞춤
        const nr = L2 + (r - L - (mr - mL)) + (tr - TL), ng = L2 + (g - L - (mg - mL)) + (tg - TL), nb = L2 + (b - L - (mb - mL)) + (tb - TL);   // 색: 사진의 평균 색기를 빼고 그림 피부 색기를 더함
        p[i] = clamp((r + (nr - r) * XF) * 255, 0, 255); p[i + 1] = clamp((g + (ng - g) * XF) * 255, 0, 255); p[i + 2] = clamp((b + (nb - b) * XF) * 255, 0, 255);
      }
    }
    for (let y = 0; y < S; y++) {
      const dy = (y + 0.5 - cy) / ry;
      for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4, dx = (x + 0.5 - cx) / rx, a = clamp((1 - Math.sqrt(dx * dx + dy * dy)) / FEATHER, 0, 1);
        if (a <= 0) { p[i + 3] = 0; continue; }
        let r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
        r = Math.pow(0.5 + (r - 0.5) * con, 0.92) * 1.04; g = Math.pow(0.5 + (g - 0.5) * con, 0.92); b = Math.pow(0.5 + (b - 0.5) * con, 0.92) * 0.93;
        const L = 0.299 * r + 0.587 * g + 0.114 * b, k = 0.55 + 0.6 * L;   // 이야기 색도 밝기를 따라가게 — 그늘 · 눈코입이 남음
        r += (tr * k - r) * mix; g += (tg * k - g) * mix; b += (tb * k - b) * mix;
        const L2 = 0.299 * r + 0.587 * g + 0.114 * b;
        p[i] = clamp((L2 + (r - L2) * sat) * 255, 0, 255);
        p[i + 1] = clamp((L2 + (g - L2) * sat) * 255, 0, 255);
        p[i + 2] = clamp((L2 + (b - L2) * sat) * 255, 0, 255);
        p[i + 3] = p[i + 3] * a;
      }
    }
    o.putImageData(d, 0, 0);
    // ④ 얇은 테두리 선(그림책 선 색)
    if (line) {
      const e = 1 - FEATHER * 0.7;
      o.globalAlpha = 0.85; o.strokeStyle = line; o.lineWidth = S * 0.011;
      o.beginPath(); o.ellipse(cx, cy, rx * e, ry * e, 0, 0, Math.PI * 2); o.stroke(); o.globalAlpha = 1;
    }
    return out;
  }

  // ── 첫 화면(주인공 · 이름 · 사진) ─────────────────────────
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function btn(ico, label, cls, fn) {
    const b = el('button', 'fbtn ' + (cls || '')); b.type = 'button';
    if (ico) b.append(el('span', 'fico', ico)); b.append(el('span', 'flbl', label));
    b.onclick = e => { e.stopPropagation(); pop(); fn(b); }; return b;
  }

  // 돌려줌: { setPhoto(canvas), close() } — setPhoto 는 시험 페이지(tools/face_test.html)용
  function open(sid, onDone) {
    let ov = null, closed = false;
    const done = () => { if (closed) return; closed = true; try { ov.remove(); } catch (e) {} try { onDone && onDone(); } catch (e) { console.warn(e); } };
    try {
      const st = RAW[sid] || (typeof KS !== 'undefined' && KS.stories[sid]) || {}, cfg = st.face || {};
      noPhoto[sid] = false;   // 첫 화면에선 저장된 사진을 늘 보여 줌('사진 없이 시작' 은 이번 읽기에만)
      const m = meta(sid), tint = cfg.tint || '#f3c6a0', lineColor = cfg.line || '#8a5a3c';
      ov = el('div', 'face-ov');
      (document.getElementById('stage') || document.body).append(ov);
      const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true; ov.append(file);
      const say = msg => { const t = el('div', 'face-msg', msg); ov.append(t); setTimeout(() => t.remove(), 2600); };
      file.onchange = async () => {
        const f = file.files && file.files[0]; file.value = '';
        if (!f) return;
        const c = await loadPhoto(f).catch(() => null);
        if (c) crop(c); else say('사진을 열지 못했어요. 다른 사진을 골라 주세요.');
      };
      const pick = () => file.click();
      const finish = skip => {
        const nm = ov.querySelector('.face-name input');
        if (nm) m.name = nm.value.replace(/[{}<>]/g, '').trim().slice(0, 10);
        saveMeta(sid, m); noPhoto[sid] = !!skip; done();
      };

      function setup() {
        ov.innerHTML = ''; ov.append(file); ov.className = 'face-ov setup';
        const title = el('h2', 'face-title'), retitle = () => { title.textContent = fill(st.title || '주인공을 정해요', m); };
        retitle(); ov.append(title, el('p', 'face-sub', '누가 주인공이 될까요?'));
        const row = el('div', 'face-row');
        // 왼쪽: 공주 · 왕자 + 이름
        const left = el('div', 'face-left'), heroes = el('div', 'face-heroes');
        [['princess', '👸', '공주'], ['prince', '🤴', '왕자']].forEach(([k, ico, label]) => {
          const c = el('button', 'hero-card' + (m.hero === k ? ' on' : '')); c.type = 'button';
          c.append(el('span', 'hero-ico', ico), el('span', 'hero-lbl', label));
          c.onclick = () => {
            pop(); m.hero = k; heroes.querySelectorAll('.hero-card').forEach(x => x.classList.toggle('on', x === c));
            retitle();
          };
          heroes.append(c);
        });
        const nm = el('label', 'face-name'); nm.append(el('span', '', '이름'));
        const inp = el('input'); inp.type = 'text'; inp.maxLength = 10; inp.placeholder = '안 써도 돼요'; inp.value = m.name; inp.autocomplete = 'off';
        inp.oninput = () => { m.name = inp.value.replace(/[{}<>]/g, '').trim().slice(0, 10); retitle(); };
        nm.append(inp); left.append(heroes, nm);
        // 오른쪽: 사진
        const right = el('div', 'face-right'), circle = el('div', 'face-circle');
        circle.append(el('span', 'face-none', '🙂'));
        const tools = el('div', 'face-tools'), note = el('p', 'face-note');
        right.append(circle, tools, note); row.append(left, right); ov.append(row);
        const bottom = el('div', 'face-btns');
        bottom.append(btn('', '사진 없이 시작', 'ghost', () => finish(true)), btn('▶', '시작', 'ok', () => finish(false)));
        ov.append(bottom);
        const show = u => {   // 먼저 '사진 없음' 으로 그리고, 저장된 사진을 찾으면 바꿈(IndexedDB 가 느려도 단추는 바로 보이게)
          if (closed || !circle.isConnected) return;
          tools.innerHTML = '';
          if (u) {
            circle.innerHTML = ''; const im = new Image(); im.src = u; im.alt = '얼굴 사진'; circle.append(im); circle.classList.add('has');
            note.textContent = '사진은 이 기기에만 저장돼요. 어디에도 보내지 않아요.';
            tools.append(btn('📷', '사진 바꾸기', '', pick), btn('🗑️', '사진 지우기', 'del', b => {
              if (!b.classList.contains('sure')) { b.classList.add('sure'); b.querySelector('.flbl').textContent = '한 번 더 누르면 지워요'; return; }
              remove(sid).then(setup);
            }));
          } else {
            tools.append(btn('📷', '사진 찍기 · 고르기', 'ok', pick));
            note.textContent = '사진이 없으면 그림 얼굴로 나와요.\n사진은 이 기기에만 저장돼요.';
          }
        };
        show(null); photoUrl(sid).then(u => { if (u) show(u); });
      }

      // ── 맞추기 화면: 끌기 · 두 손가락 키우기/돌리기 · 슬라이더 ──
      function crop(src) {
        ov.innerHTML = ''; ov.append(file); ov.className = 'face-ov crop';
        const E = S, ERX = E * 0.293, ERY = E * 0.381, CROP = 2 * ERY / (2 * RY);   // 맞추기 창 속 타원 · 저장할 네모 한 변
        const fit = E / Math.min(src.width, src.height), v = { x: 0, y: 0, s: fit, r: 0 };
        const cv = canvas(E, E); cv.className = 'crop-cv';
        const side = el('div', 'crop-side');
        side.append(el('h2', 'face-title', '얼굴을 동그라미에 맞춰요'), el('p', 'crop-tip', '끌어서 옮기고, 두 손가락으로 키우고 돌려요.\n눈은 점선에, 턱은 아래 끝에.'));
        const slider = (label, min, max, step, val, on) => {
          const r = el('label', 'fslider'); r.append(el('span', 'fs-lbl', label));
          const i = el('input'); i.type = 'range'; Object.assign(i, { min, max, step, value: val }); i.oninput = () => on(+i.value);
          r.append(i); side.append(r); return i;
        };
        const zoom = slider('크기', -1, 2, 0.01, 0, x => { v.s = fit * Math.pow(3, x); draw(); });
        const rot = slider('돌리기', -45, 45, 1, 0, x => { v.r = x * Math.PI / 180; draw(); });
        const pvRow = el('div', 'pv-row'), pv = canvas(S, S); pv.className = 'pv-cv';
        const pvSide = el('div', 'pv-side');
        const str = el('label', 'fslider str'); str.append(el('span', 'fs-lbl', '그림 느낌'));
        const si = el('input'); si.type = 'range'; Object.assign(si, { min: 0, max: 2, step: 1, value: m.lv }); si.oninput = () => { m.lv = +si.value; draw(); };
        const ticks = el('div', 'ticks'); ['약하게', '보통', '강하게'].forEach(t => ticks.append(el('span', '', t)));
        str.append(si, ticks);
        const ln = el('label', 'fcheck'); const lc = el('input'); lc.type = 'checkbox'; lc.checked = m.line; lc.onchange = () => { m.line = lc.checked; draw(); };
        ln.append(lc, el('span', '', '테두리 선'));
        pvSide.append(str, ln); pvRow.append(pv, pvSide); side.append(pvRow);
        const bottom = el('div', 'face-btns');
        bottom.append(btn('📷', '다시 찍기', '', pick), btn('✔️', '완성', 'ok', async b => {
          b.disabled = true;
          const out = stylize(rawCrop(), m.lv, tint, m.line && lineColor);
          const blob = await new Promise(r => out.toBlob(r, 'image/png'));
          const ok = blob && await save(sid, blob);
          saveMeta(sid, m);
          if (!ok) say('이 브라우저에선 사진을 저장하지 못했어요');
          setup();
        }));
        side.append(bottom);
        ov.append(cv, side);

        const ctx = cv.getContext('2d');
        const place = (c, k) => { c.save(); c.translate(c.canvas.width / 2 + v.x * k, c.canvas.height / 2 + v.y * k); c.rotate(v.r); c.scale(v.s * k, v.s * k); c.drawImage(src, -src.width / 2, -src.height / 2); c.restore(); };
        function rawCrop() { const c = canvas(S, S), x = c.getContext('2d'); x.fillStyle = '#d9c3a8'; x.fillRect(0, 0, S, S); place(x, S / CROP); return c; }
        let raf = 0;
        function draw() {
          ctx.fillStyle = '#5a4636'; ctx.fillRect(0, 0, E, E); place(ctx, 1);
          // 타원 밖은 어둡게
          ctx.fillStyle = 'rgba(60,40,25,.55)'; ctx.beginPath(); ctx.rect(0, 0, E, E); ctx.ellipse(E / 2, E / 2, ERX, ERY, 0, 0, Math.PI * 2); ctx.fill('evenodd');
          ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(E / 2, E / 2, ERX, ERY, 0, 0, Math.PI * 2); ctx.stroke();
          // 점선 안내: 눈 줄 · 두 눈 · 턱
          const ey = E / 2 - ERY * 0.1, ex = ERX * 0.42;
          ctx.setLineDash([10, 9]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,240,180,.95)';
          ctx.beginPath(); ctx.moveTo(E / 2 - ERX * 0.9, ey); ctx.lineTo(E / 2 + ERX * 0.9, ey); ctx.stroke();
          [-1, 1].forEach(sg => { ctx.beginPath(); ctx.ellipse(E / 2 + sg * ex, ey, ERX * 0.15, ERX * 0.1, 0, 0, Math.PI * 2); ctx.stroke(); });
          ctx.beginPath(); ctx.ellipse(E / 2, E / 2 + ERY, ERX * 0.32, ERY * 0.07, 0, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
          ctx.font = '22px Jua, sans-serif'; ctx.fillStyle = 'rgba(255,240,180,.95)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('눈', E / 2 + ERX * 0.95, ey); ctx.fillText('턱', E / 2 + ERX * 0.4, E / 2 + ERY + 4);
          zoom.value = Math.log(v.s / fit) / Math.log(3); rot.value = Math.round(v.r * 180 / Math.PI);
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(() => {   // 미리 보기(그림책 느낌) — 한 장면에 한 번만
            const p = pv.getContext('2d'); p.clearRect(0, 0, S, S);
            p.drawImage(stylize(rawCrop(), m.lv, tint, m.line && lineColor), 0, 0);
          });
        }
        // 손가락: 하나 = 옮기기, 둘 = 키우기 · 돌리기(가운데 기준) + 옮기기
        const pts = new Map(); let g0 = null;
        const snap = () => ({ p: [...pts.values()], v: Object.assign({}, v), k: E / cv.getBoundingClientRect().width });
        const mid = q => [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2];
        const dist = q => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1;
        const ang = q => Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]);
        cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pts.set(e.pointerId, [e.clientX, e.clientY]); g0 = snap(); });
        cv.addEventListener('pointermove', e => {
          if (!pts.has(e.pointerId) || !g0) return;
          pts.set(e.pointerId, [e.clientX, e.clientY]);
          const p = [...pts.values()], a = g0.p;
          if (p.length !== a.length) { g0 = snap(); return; }
          if (p.length === 1) { v.x = g0.v.x + (p[0][0] - a[0][0]) * g0.k; v.y = g0.v.y + (p[0][1] - a[0][1]) * g0.k; }
          else {
            const pm = mid(p), am = mid(a);
            v.s = clamp(g0.v.s * dist(p) / dist(a), fit / 3, fit * 9); v.r = g0.v.r + ang(p) - ang(a);
            v.x = g0.v.x + (pm[0] - am[0]) * g0.k; v.y = g0.v.y + (pm[1] - am[1]) * g0.k;
          }
          draw();
        });
        const up = e => { pts.delete(e.pointerId); g0 = snap(); };
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, up));
        cv.addEventListener('wheel', e => { e.preventDefault(); v.s = clamp(v.s * Math.exp(-e.deltaY * 0.0015), fit / 3, fit * 9); draw(); }, { passive: false });
        draw();
      }

      setup();
      return { setPhoto: c => crop(c), close: done };
    } catch (e) {
      console.warn('Face.open', e); done();
      return { setPhoto() {}, close() {} };
    }
  }

  return { gate, open, ready, paint, paintPage, fill, resolve, stylize, save, remove, TITLE };
})();
if (typeof window !== 'undefined') window.Face = Face;   // 엔진 연결 줄은 window.Face 로 있는지 봄
if (typeof module === 'object' && module.exports) module.exports = Face;
