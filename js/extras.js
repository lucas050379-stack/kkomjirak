'use strict';
// 12-04 사용자 '추천 다 넣고 영어로 듣기까지': 같이 이야기해요(질문 카드) · 순서 맞히기 · 기분 맞히기 · 낱말 누르기 · 내 그림 넣기 · 영어로 듣기.
// 데이터 형식은 docs/story-format.md '12-04 덧붙임'. engine.js 는 여기 함수를 부르기만 함(Xtra.*).
const Xtra = (() => {
  // 영어 글이 있는 책에서만 영어(도감처럼 en 이 없는 책은 한국어 그대로 — 음성 파일이 없어 조용해지지 않게)
  const enOk = st => st && (st._en != null ? st._en : (st._en = (st.pages || []).some(p => (p.lines || []).some(l => l.en))));
  const EN = () => S.lang === 'en' && !!cur && enOk(cur.story);
  const sid = () => cur && cur.story.id;
  // 영어 글의 {Name} = 아이 이름(얼굴 넣기) 또는 Princess · Prince — 한국어 {name} 은 face.js 가 조사와 함께 채움
  const enFill = s => String(s).replace(/\{Name\}/g, () => {
    const k = window.Face && sid() ? Face.fill('{name}', sid()) : '';
    return k === '공주님' || !k ? 'Princess' : k === '왕자님' ? 'Prince' : k;
  });
  // {t, en} · 문자열 → 지금 말의 글
  const T = o => (!o ? '' : typeof o === 'string' ? o : EN() && o.en ? enFill(o.en) : o.t || '');
  const suf = () => (EN() ? '_en' : '');
  const name = who => { const st = cur && cur.story; return (EN() && st && st.namesEn && st.namesEn[who]) || (st && st.names || {})[who] || ''; };
  const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
  const clip = (file, text) => playClip(audioSrc(sid(), file + suf()), text);

  // ── 영어로 듣기: 쪽 글(어린이 글 lines 의 en) ──
  function lines(pg) {
    return (pg.lines || []).map(l => Object.assign({}, l, { t: l.en ? enFill(l.en) : l.t, ko: l.t }));
  }

  // ── 낱말 누르기: prop.word = '박' · wordEn = 'gourd' — 누르면 글자가 뜨고 읽어 줌(음성 w_<prop>) ──
  let wordClip = null;
  function word(p, pe) {
    if (!p.word) return false;
    pe.parentNode.querySelectorAll('.word-pop').forEach(x => x.remove());
    const w = h('div', 'word-pop');
    w.append(h('b', '', EN() && p.wordEn ? p.wordEn : p.word));
    if (EN() && p.wordEn) w.append(h('small', '', p.word));
    w.style.left = pe.style.left; w.style.top = `calc(${pe.style.top} - ${parseFloat(pe.style.width) * 0.55}cqw)`;
    pe.parentNode.append(w);
    setTimeout(() => { w.classList.add('bye'); setTimeout(() => w.remove(), 400); }, 1800);
    if (wordClip) wordClip.stop();
    wordClip = clip(`w_${p.id}`, EN() && p.wordEn ? p.wordEn : p.word);
    return true;
  }

  // ── 기분 맞히기: 쪽 feel = { who, ans, why: {t, en} } — 글을 다 읽은 뒤 위에 카드(놀이 · 갈래 없는 쪽만, 막지 않음) ──
  const FACES = [['happy', '😊', '기뻐요', 'Happy'], ['sad', '😢', '슬퍼요', 'Sad'], ['angry', '😠', '화나요', 'Angry'],
                 ['surprised', '😲', '놀라요', 'Surprised'], ['scared', '😨', '무서워요', 'Scared']];
  function feel(pg) {
    const f = pg.feel;
    if (!f || !cur || cur.page !== pg || S.bed || actOf(pg) || pg.choice || cur.pageEl.querySelector('.feel-card')) return;
    cur.feelDone = cur.feelDone || {};
    if (cur.feelDone[pg.id]) return;
    const nm = name(f.who) || (EN() ? 'they' : '주인공');
    const q = EN() ? `How does ${nm} feel?` : `${nm}${batchim(nm) ? '은' : '는'} 지금 어떤 기분일까요?`;
    const card = h('div', 'feel-card mini'), fq = h('div', 'feel-q', q); card.append(fq);   // 12-05 사용자: 창이 인물 움직임을 가림 → 작은 꼬리표로 시작, 누르면 펼침
    fq.onclick = () => { SFX.unlock(); SFX.play('pop'); card.classList.toggle('mini'); };
    const row = h('div', 'feel-row');
    FACES.forEach(([k, emo, ko, en]) => {
      const b = h('button', 'feel-opt'); b.append(uiIco(h('span', 'feel-emo', emo), 'feel_' + k), h('small', '', EN() ? en : ko));
      b.onclick = () => {
        SFX.unlock();
        if (k !== f.ans) { SFX.play('boing'); runAnim(b, 'shake'); b.classList.add('no'); return; }
        cur.feelDone[pg.id] = true; b.classList.add('yes'); SFX.play('success'); sparkle(b, 10, 8);
        row.querySelectorAll('.feel-opt').forEach(x => { x.disabled = true; });
        const done = () => { card.classList.add('bye'); setTimeout(() => card.remove(), 400); };
        // 12-04 사용자: 맞힌 뒤 나오는 설명 글이 감정 창에 가려짐 → 창을 먼저 치우고 설명
        setTimeout(done, 700);
        if (f.why) setTimeout(() => { if (cur && cur.page === pg) say(Object.assign({ who: 'narr' }, f.why), null, `${pg.id}_feel`); }, 900);
      };
      row.append(b);
    });
    const x = h('button', 'feel-x', '✕'); x.onclick = () => card.remove();
    card.append(row, x); cur.pageEl.append(card);
  }

  // ── 내 그림 넣기: 쪽 draw = { prop, ask: {t, en} } — 종이에 그린 그림을 사진으로 → 흰 종이를 빼고 그 물건 자리에. 그림은 이 기기에만(localStorage) ──
  const dkey = prop => `draw.${sid()}.${prop}`;
  function paint(el) {   // 쪽을 만들 때: 그린 그림이 있는 물건은 그림을 바꿔 끼움(같은 id 면 다른 쪽에서도)
    el.querySelectorAll('.prop').forEach(pe => {
      const d = Store.get(dkey(pe.dataset.id), null); if (!d) return;
      const art = pe.querySelector('.idle .art'); if (!art) return;
      const im = new Image(); im.className = 'img ok drawn'; im.draggable = false; im.src = d;
      art.innerHTML = ''; art.append(im);
    });
  }
  function page(el, pg) {
    paint(el);
    if (!pg.draw || S.bed) return;
    const b = h('button', 'draw-btn'); b.append(h('span', '', '🖍️'), h('small', '', EN() ? 'My drawing' : '내 그림'));
    b.onclick = e => { e.stopPropagation(); SFX.unlock(); SFX.play('pop'); drawDialog(pg); };
    el.append(b);
  }
  function drawDialog(pg) {
    const d = pg.draw, c = modal('draw-dlg'), has = Store.get(dkey(d.prop), null);
    c.append(h('h2', '', EN() ? 'Put your drawing in the book!' : '내 그림을 책에 넣어요'));
    c.append(h('p', 'draw-ask', T(d.ask)));
    if (d.ask) clip(`${pg.id}_draw`, T(d.ask));
    c.append(h('p', 'draw-tip', EN() ? 'Draw on white paper, then take a photo.' : '하얀 종이에 그리고 사진을 찍어요. 그림은 이 기기에만 남아요.'));
    const pv = h('div', 'draw-pv'); c.append(pv);
    const file = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    const pick = cap => { if (cap) file.setAttribute('capture', 'environment'); else file.removeAttribute('capture'); file.value = ''; file.click(); };
    let out = null;
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      pv.innerHTML = ''; pv.append(h('div', 'draw-wait', '…'));
      try { out = await cutPaper(f); } catch (e) { out = null; }
      pv.innerHTML = '';
      if (!out) { pv.append(h('div', 'draw-wait', EN() ? 'Could not read the photo' : '사진을 못 읽었어요')); return; }
      const im = new Image(); im.src = out; pv.append(im); ok.disabled = false;
    };
    const r = h('div', 'btn-row');
    r.append(bigBtn('📷', EN() ? 'Camera' : '사진 찍기', '', () => pick(true)), bigBtn('🖼️', EN() ? 'Photos' : '사진 고르기', '', () => pick(false)));
    c.append(r);
    const r2 = h('div', 'btn-row');
    const ok = bigBtn('✔️', EN() ? 'Put it in' : '넣기', 'ok', () => {
      if (!out) return; Store.set(dkey(d.prop), out); closeModal(); SFX.play('success'); paint(cur.pageEl);
      const pe = propEl(d.prop); if (pe) { runAnim(pe, 'grow'); sparkle(pe, 12, 10); }
    });
    ok.disabled = true; r2.append(ok);
    if (has) r2.append(bigBtn('↩️', EN() ? 'Original' : '원래 그림', '', () => { Store.set(dkey(d.prop), null); closeModal(); rebuild(); }));
    r2.append(bigBtn('✖️', EN() ? 'Close' : '닫기', '', closeModal));
    c.append(r2);
  }
  function rebuild() { if (cur && cur.page) goPage(cur.page.id, 0); }
  // 사진 → 흰 종이(밝고 색이 옅은 칸)를 투명으로 · 그림 둘레로 자름 · 긴 변 600 webp
  function cutPaper(f) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(f), im = new Image();
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
      im.onload = () => {
        URL.revokeObjectURL(url);
        const k = Math.min(1, 900 / Math.max(im.width, im.height)), W = Math.round(im.width * k), H = Math.round(im.height * k);
        const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
        g.drawImage(im, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H), p = d.data;
        // 종이 밝기 = 가장자리 칸들의 중간값(그늘진 종이도) — 그보다 조금 어두운 것까지 종이로
        const edge = []; for (let x = 0; x < W; x += 8) edge.push(px(x, 2), px(x, H - 3)); for (let y = 0; y < H; y += 8) edge.push(px(2, y), px(W - 3, y));
        function px(x, y) { const i = (y * W + x) * 4; return Math.min(p[i], p[i + 1], p[i + 2]); }
        edge.sort((a, b) => a - b); const paper = edge[edge.length >> 1], lo = paper - 70, hi = paper - 25;
        let x0 = W, y0 = H, x1 = 0, y1 = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4, mn = Math.min(p[i], p[i + 1], p[i + 2]), sat = Math.max(p[i], p[i + 1], p[i + 2]) - mn;
          const ink = sat > 45 ? 1 : Math.max(0, Math.min(1, (hi - mn) / (hi - lo)));   // 색이 진하면 그림 · 아니면 어두운 정도
          p[i + 3] = Math.round(ink * 255);
          if (ink > 0.5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 <= x0 || y1 <= y0) return rej(new Error('empty'));
        g.putImageData(d, 0, 0);
        const pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
        const w = x1 - x0 + 1, hh = y1 - y0 + 1, s = Math.min(1, 600 / Math.max(w, hh));
        const o = Object.assign(document.createElement('canvas'), { width: Math.round(w * s), height: Math.round(hh * s) });
        o.getContext('2d').drawImage(cv, x0, y0, w, hh, 0, 0, o.width, o.height);
        res(o.toDataURL('image/webp', 0.85));
      };
      im.src = url;
    });
  }

  // ── 책 끝 단추: 순서 맞히기(story.order = [쪽 id 3~5]) · 같이 이야기해요(story.talk = [{t, en}]) ──
  function endButtons(c, st) {
    if (S.bed || (!st.order && !st.talk)) return;
    const r = h('div', 'btn-row xtra-row');
    if (st.order) r.append(bigBtn('🧩', EN() ? 'Story order' : '순서 맞히기', '', () => orderGame(st)));
    if (st.talk) r.append(bigBtn('💬', EN() ? "Let's talk" : '같이 이야기해요', '', () => talkCards(st, 0)));
    c.append(r);
  }
  function orderGame(st) {
    const ids = st.order.filter(id => st.pages.some(p => p.id === id));
    const use = LV() === 'young' ? [ids[0], ids[Math.floor(ids.length / 2)], ids[ids.length - 1]].filter((v, i, a) => a.indexOf(v) === i) : ids;
    const c = modal('order-dlg');
    c.append(h('h2', '', EN() ? 'What happened first?' : '어떤 일이 먼저 일어났을까요?'), h('p', 'order-tip', EN() ? 'Tap the pictures in order.' : '일어난 차례대로 그림을 눌러요.'));
    const slots = h('div', 'order-slots'), deck = h('div', 'order-deck');
    use.forEach((_, i) => slots.append(h('div', 'order-slot', String(i + 1))));
    const sh = use.map((id, i) => [id, i]).sort(() => Math.random() - 0.5);
    if (sh.every(([, i], k) => i === k) && sh.length > 1) sh.push(sh.shift());   // 처음부터 맞게 섞이지 않게
    let n = 0;
    sh.forEach(([id, i]) => {
      const pg = st.pages.find(p => p.id === id), b = h('button', 'order-card');
      b.append(artEl(st.id, pg.bg, id, id, true));
      b.onclick = () => {
        SFX.unlock();
        if (i !== n) { SFX.play('boing'); runAnim(b, 'shake'); return; }
        SFX.play('pop'); slots.children[n].innerHTML = ''; slots.children[n].append(b); b.disabled = true; n++;
        if (n === use.length) { SFX.play('success'); celebrate(); later(() => { deck.replaceWith(h('div', 'order-yay', EN() ? 'Great job!' : '참 잘했어요!')); }, 300); }
      };
      deck.append(b);
    });
    c.append(slots, deck);
    const r = h('div', 'btn-row'); r.append(bigBtn('🔁', EN() ? 'Again' : '다시', '', () => orderGame(st)), bigBtn('✔️', EN() ? 'Done' : '닫기', 'ok', () => endModal(st, false)));
    c.append(r);
  }
  let talkClip = null;
  function talkCards(st, i) {
    const list = st.talk, c = modal('talk-dlg');
    c.append(h('div', 'talk-head', `💬 ${EN() ? "Let's talk" : '같이 이야기해요'} · ${i + 1} / ${list.length}`));
    const q = h('div', 'talk-q', T(list[i])); c.append(q);
    c.append(h('p', 'talk-tip', EN() ? 'Ask your child and listen to the answer.' : '아이에게 물어보고 생각을 들어 주세요. 정답은 없어요.'));
    const read = () => { if (talkClip) talkClip.stop(); talkClip = clip(`talk_${i + 1}`, T(list[i])); };
    const r = h('div', 'btn-row');
    if (i > 0) r.append(bigBtn('◀', EN() ? 'Back' : '앞', '', () => talkCards(st, i - 1)));
    r.append(bigBtn('🔊', EN() ? 'Read' : '읽어 주기', '', read));
    r.append(i < list.length - 1 ? bigBtn('▶', EN() ? 'Next' : '다음', 'ok', () => talkCards(st, i + 1)) : bigBtn('✔️', EN() ? 'Done' : '닫기', 'ok', () => endModal(st, false)));
    c.append(r);
    read();
  }

  return { EN, T, suf, name, enFill, lines, word, feel, page, endButtons, _cutPaper: cutPaper };   // _cutPaper = 시험용
})();
