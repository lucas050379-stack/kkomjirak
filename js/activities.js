'use strict';
// 놀이 여섯 가지(find · drag · rhythm · count · tapmany · sort) + 낱말 퀴즈(quiz, 쪽의 quiz 배열). 실패 없음: 틀리면 살짝 흔들고 '다시 해 볼까?'.
// 끝나면 축하(반짝 + 소리) → activity.done 효과 → 다음 쪽 화살표가 열림. 어른 모드에선 '건너뛰기'.
// 받는 a 는 수준 덮어쓰기(a.young · a.older)를 이미 합친 것(engine.js actOf).

const ACT_ICON = { find: '🔍', drag: '✋', rhythm: '🥁', count: '🔢', tapmany: '👆', sort: '🧺', quiz: '📝' };

// a 의 가운데가 b 상자(조금 넓혀서) 안에 들어왔나
function overlap(a, b, pad = 0.25) {
  const r = a.getBoundingClientRect(), t = b.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, px = t.width * pad, py = t.height * pad;
  return cx > t.left - px && cx < t.right + px && cy > t.top - py && cy < t.bottom + py;
}

// 끌기: onDrop(el) 이 false 면 제자리로 부드럽게 돌아감. 거의 안 움직였으면 onDrop 을 부르지 않음
function draggable(el, onDrop) {
  const hx = parseFloat(el.style.left), hy = parseFloat(el.style.top);
  let id = null, sx = 0, sy = 0;
  el.classList.add('drag');
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('placed')) return;
    e.preventDefault(); SFX.unlock(); id = e.pointerId; sx = e.clientX; sy = e.clientY;
    try { el.setPointerCapture(id); } catch (err) {}
    el.classList.remove('return'); el.classList.add('held'); SFX.play('pop');
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const s = stageRect();
    el.style.left = hx + (e.clientX - sx) / s.width * 100 + '%';
    el.style.top = hy + (e.clientY - sy) / s.height * 100 + '%';
  });
  const up = e => {
    if (e.pointerId !== id) return; id = null; el.classList.remove('held');
    const moved = Math.hypot(e.clientX - sx, e.clientY - sy) > stageRect().width * 0.02;
    if (moved && e.type === 'pointerup' && onDrop(el)) return;
    el.classList.add('return'); el.style.left = hx + '%'; el.style.top = hy + '%';
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

function startActivity(a) {
  const pg = cur.page, layer = cur.pageEl.querySelector('.act-layer');
  let finished = false;
  const hint = h('div', 'hint');
  hint.append(uiIco(h('span', 'hint-ico', ACT_ICON[a.type] || '⭐'), 'act_' + a.type), h('span', 'hint-t', (Xtra.EN() && a.hintEn) || a.hint || ''));
  const dots = h('span', 'dots'); hint.append(dots);
  const skip = h('button', 'skip' + (parent ? '' : ' hidden'), '건너뛰기 ⏭');
  skip.onclick = e => { e.stopPropagation(); c.finish(true); };
  hint.append(skip); cur.pageEl.append(hint);

  const c = {
    layer, dots,
    prop: id => (id ? propEl(id) : null),
    item(x, y, w, img, key, label) {
      const el = figure('act-item', x, y, w, img, label || labelOf(null, img), key || img);
      layer.append(el); return el;
    },
    progress(total, n = 0) {
      dots.innerHTML = '';
      if (total > 12) { dots.textContent = `${n} / ${total}`; return; }
      for (let i = 0; i < total; i++) dots.append(h('i', i < n ? 'on' : ''));
    },
    hook(fn) { cur.hook = fn; },
    wrong(el) { if (el) runAnim(el, 'shake'); SFX.play('wrong'); toast('다시 해 볼까?'); },
    finish(skipped) {   // skipped = 어른 '건너뛰기'(스티커 없음)
      if (finished || !cur || cur.page !== pg) return;
      finished = true; cur.hook = null; cur.done[pg.id] = true; cur.actDone = true;
      if (!skipped) Stickers.earn(cur.story.id, ['activity:' + pg.id], 3400);   // 12-04 사용자: 건넨 뒤 받는 그림이 안 보임 — 그림 바꾸기(1.1초) · 대사가 먼저 보이게 스티커 창은 늦게
      layer.classList.add('finished');
      cur.pageEl.querySelectorAll('.act-ui').forEach(e => e.remove());
      cur.pageEl.querySelectorAll('.target-glow').forEach(e => e.classList.remove('target-glow'));
      hint.classList.add('bye'); setTimeout(() => hint.remove(), 400);
      celebrate();
      later(() => { fold(false); applyDone(a.done, false, undefined, a); refreshNav(); }, cutinOf() ? 1800 : 1100);   // 컷인(1.6초)이 받는 그림을 가리지 않게
      refreshNav();
    },
  };
  const fn = ACTS[a.type];
  if (!fn) { console.warn('모르는 놀이', a.type); return c.finish(); }
  fn(a, c);
}

const ACTS = {
  // 숨은 것 찾기: 누르면 반짝 + 동그라미. show: 앞에서 N개만 · glow: 못 찾은 것이 크게 빛나고 가끔 반짝(아기)
  find(a, c) {
    const items = (a.items || []).slice(0, a.show || undefined); let got = 0;
    c.progress(items.length);
    items.forEach(it => {
      const el = c.item(it.x, it.y, it.w || 8, it.img);
      el.classList.add('find-item');
      if (a.glow) { el.classList.add('glow'); every(() => { if (!el.classList.contains('found')) sparkle(el, 6, 8); }, 1800); }
      el.onclick = () => {
        if (el.classList.contains('found')) return;
        el.classList.add('found'); runAnim(el, 'hop'); SFX.play('sparkle'); sparkle(el, 10);
        c.progress(items.length, ++got);
        if (got === items.length) later(() => c.finish(), 500);
      };
    });
    if (!items.length) c.finish();
  },

  // 끌어다 놓기: item 그림을 target prop 에. snap: 'big'(대상 근처 아무 데나 · 아기) · 'tight'(대상 위에 딱) · 숫자(넓힘 비율, 기본 0.25)
  drag(a, c) {
    const tgt = c.prop(a.target), [x, y] = a.from || [16, 48];
    const pad = typeof a.snap === 'number' ? a.snap : ({ big: 1, tight: 0.02 }[a.snap] ?? 0.25);
    if (tgt) tgt.classList.add('target-glow');
    c.progress(1);
    const el = c.item(x, y, a.w || 13, a.item);
    // land: [가로, 세로] = 대상 그림 안에서 물건이 내려앉을 자리(0~1, 기본 가운데) — 예: 붕대는 제비 다리
    const landAt = () => {
      if (!a.land) return centerOf(tgt);
      const r = tgt.getBoundingClientRect(), s = stageRect();
      return [(r.left + r.width * a.land[0] - s.left) / s.width * 100, (r.top + r.height * a.land[1] - s.top) / s.height * 100];
    };
    // 손가락 시범: 처음 잠깐 뒤 한 번, 그 뒤 6초 동안 안 만지면 다시(물건 → 대상으로 끄는 모습)
    let touched = Date.now() - 4800;
    el.addEventListener('pointerdown', () => { touched = Date.now() + 60000; hand.getAnimations().forEach(x => x.cancel()); });
    el.addEventListener('pointerup', () => { touched = Date.now(); });
    // 12-04: 그림 이름이 틀려(icon_hand) 이모지가 나왔음 → hint_hand
    const hand = uiIco(h('div', 'drag-hand act-ui', '👆'), 'hint_hand'); c.layer.append(hand);
    if (tgt) every(() => {
      if (el.classList.contains('placed') || !el.isConnected || Date.now() - touched < 6000) return;
      touched = Date.now();
      const [ix, iy] = centerOf(el), [tx, ty] = landAt();
      hand.animate([
        { left: ix + '%', top: iy + '%', opacity: 0, transform: 'scale(1.2)' },
        { left: ix + '%', top: iy + '%', opacity: 1, transform: 'scale(1)', offset: 0.18 },
        { left: tx + '%', top: ty + '%', opacity: 1, transform: 'scale(1)', offset: 0.75 },
        { left: tx + '%', top: ty + '%', opacity: 0, transform: 'scale(1)' },
      ], { duration: 2000, easing: 'ease-in-out' });
    }, 500);
    draggable(el, e => {
      if (!tgt || !overlap(e, tgt, pad)) { c.wrong(e); return false; }
      const [tx, ty] = landAt();
      e.classList.add('placed', 'absorb'); e.style.left = tx + '%'; e.style.top = ty + '%';
      SFX.play('pop'); sparkle(tgt, 10); c.progress(1, 1);
      setTimeout(() => e.remove(), 500);
      c.finish(); return true;
    });
  },

  // 박자 맞춰 누르기: 누를 때마다 시트가 한 칸(target prop 위에, 없으면 가운데 큰 판). loose: 빨리 눌러도 다 셈(아기)
  rhythm(a, c) {
    const beats = a.beats || 8, gap = 60000 / (a.bpm || 90);
    let k = 0, last = 0, sheet = null;
    let pad = c.prop(a.target);
    if (!pad) {
      pad = c.item(a.x != null ? a.x : 50, a.y != null ? a.y : 44, a.w || 24, a.sheet ? null : 'drum', 'drum', labelOf(null, a.sheet || 'drum'));
      pad.classList.add('rhythm-pad', 'act-ui');
      pad.onclick = () => hit();
    } else c.hook(id => { if (id !== a.target) return false; hit(); return true; });
    const beat = h('i', 'beat-ring'); beat.style.animationDuration = gap + 'ms';
    pad.querySelector('.fx').append(beat);
    if (a.sheet) {
      sheet = makeSheet(a.sheet);
      sheet.ready.then(ok => {
        if (!ok || !pad.isConnected) return;
        const idle = pad.querySelector('.idle'); idle.style.visibility = 'hidden';
        sheet.el.classList.add('sheet-over'); pad.querySelector('.fx').append(sheet.el);
      });
    }
    c.progress(beats);
    // walk: [x, y] = 누를 때마다 그 자리 쪽으로 한 칸씩(12-04 사용자: 제자리에서 뛰다가 끝에 갑자기 쭉 미끄러짐)
    const x0 = parseFloat(pad.style.left), y0 = parseFloat(pad.style.top);
    function hit() {
      const now = Date.now();
      if (now - last < (a.loose ? 150 : gap * 0.45)) return;     // 너무 빨리 두드리면 한 박으로 셈(박자 감) · loose 는 두 번 눌림만 막음
      last = now; k++;
      if (typeof Sprite !== 'undefined' && (Sprite.play(pad, 'act') || (!sheet && Sprite.play(pad, 'jump')))) {} else   // 놀이 전용 동작이 있으면 그것(12-05)
      if (sheet && sheet.ok) sheet.step(); else runAnim(pad, a.sheet ? (k % 2 ? 'saw' : 'saw2') : 'bounce');   // 시트가 없으면 톱질은 밀고 당기기 · 북은 통통
      runAnim(beat, 'grow');
      SFX.play(a.sfx || (a.sheet ? 'saw' : 'drum'));
      c.progress(beats, k);
      if (a.walk && !isNaN(x0)) { const f = k / beats; pad.style.left = x0 + (a.walk[0] - x0) * f + '%'; pad.style.top = y0 + (a.walk[1] - y0) * f + '%'; }
      if (k >= beats) {
        if (sheet && sheet.ok) setTimeout(() => { sheet.el.remove(); pad.querySelector('.idle').style.visibility = ''; }, 900);
        beat.remove(); c.finish();
      }
    }
  },

  // 세어 보기: what 으로 시작하는 prop 을 누르면 1, 2, 3… 이름표 · 숫자 단추로 답
  count(a, c) {
    const pre = a.what || ''; let k = 0;
    const ans = a.answer, choices = a.choices || [ans - 1, ans, ans + 1].filter(n => n > 0);
    c.progress(0);
    c.hook((id, pe) => {
      if (!id.startsWith(pre)) return false;
      if (!pe.dataset.n) { pe.dataset.n = ++k; const b = h('div', 'badge act-ui', k); pe.append(b); }
      runAnim(pe, 'bounce'); SFX.play('pop'); return true;
    });
    const row = h('div', 'num-row act-ui');
    choices.forEach(n => {
      const b = h('button', 'num', n);
      b.onclick = () => {
        if (n !== ans) return c.wrong(b);
        b.classList.add('right'); SFX.play('pop');
        cur.pageEl.querySelectorAll('.prop').forEach(pe => { if (pe.dataset.id.startsWith(pre)) sparkle(pe, 5); });
        c.finish();
      };
      row.append(b);
    });
    c.layer.append(row);
  },

  // 여러 번 톡톡: target 을 times 번(meter 가 있으면 막대로 보여 줌)
  tapmany(a, c) {
    const times = a.times || 8; let k = 0;
    let tgt = c.prop(a.target);
    const fill = h('i');
    if (a.meter !== false) {
      const m = h('span', 'meter'); m.append(h('span', 'meter-lbl', typeof a.meter === 'string' ? a.meter : '💪'));
      const bar = h('span', 'bar'); bar.append(fill); m.append(bar); c.dots.replaceWith(m);   // 막대가 점 대신
    }
    // step: { to: [x, y] } = 누를 때마다 대상이 그 자리 쪽으로 1/times 씩 나아감(마지막 톡에 도착)
    const to = a.step && a.step.to, x0 = tgt && parseFloat(tgt.style.left), y0 = tgt && parseFloat(tgt.style.top);
    // pour: { to: '<prop id>' } = 누를 때마다 기울여 붓고 → 물방울이 그 물건에 떨어지고 → 그 물건이 조금씩 자람(12-03 물 주기가 어색하다는 사용자 지적)
    const pourTo = a.pour && c.prop(a.pour.to);
    const pour = pe => {
      runAnim(pe, 'pour');
      const [sx, sy] = centerOf(pe), [tx, ty] = centerOf(pourTo), host = cur.pageEl;
      if (a.water) setTimeout(() => waterFx(a.water, 800), 260);   // 물 그림이 있으면 그것으로(물뿌리개가 기운 뒤)
      else for (let i = 0; i < 6; i++) {
        const d = h('i', 'drop'); Object.assign(d.style, { left: (sx - 4) + '%', top: (sy - 2) + '%', animationDelay: (i * 70) + 'ms' });
        d.style.setProperty('--dx', (tx - sx + 4 + (Math.random() - .5) * 3) * 0.5625 + 'cqw'); d.style.setProperty('--dy', (ty - sy - 4) + 'cqh');
        host.append(d); setTimeout(() => d.remove(), 1100);
      }
      setTimeout(() => { if (!pourTo.isConnected) return; pourTo.style.setProperty('--grow', 1 + 0.35 * Math.min(1, k / times)); runAnim(pourTo, 'bounce'); sparkle(pourTo, 3, 4); SFX.play('splash'); }, 520);
    };
    const hit = pe => {
      k++; fill.style.width = Math.min(100, k / times * 100) + '%';
      if (to && pe === tgt) { const f = Math.min(1, k / times); pe.style.left = x0 + (to[0] - x0) * f + '%'; pe.style.top = y0 + (to[1] - y0) * f + '%'; }
      if (pourTo) pour(pe); else { if (!(typeof Sprite !== 'undefined' && Sprite.play(pe, 'act'))) runAnim(pe, 'wiggle'); ring(pe); sparkle(pe, 4, 5); if (a.water) waterFx(a.water); }
      const sh = a.water && a.water.shrink && c.prop(a.water.shrink);   // 물을 맞은 것(연기)이 조금씩 작아짐
      if (sh) setTimeout(() => { sh.style.setProperty('--grow', 1 - 0.55 * Math.min(1, k / times)); runAnim(sh, 'wiggle'); }, 380);
      SFX.play(a.sfx || 'pop');
      c.progress(times, k);
      if (k >= times) c.finish();
    };
    if (tgt) { tgt.classList.add('target-glow'); c.hook(id => { if (id !== a.target) return false; hit(tgt); return true; }); }
    else { tgt = c.item(50, 45, 18, null, 'tap'); tgt.classList.add('act-ui', 'target-glow'); tgt.onclick = () => hit(tgt); }
    c.progress(times);
  },

  // 나눠 담기: 물건을 kind 가 같은 바구니로
  sort(a, c) {
    const items = a.items || [], bins = a.bins || []; let left = items.length;
    const binEls = bins.map((b, i) => {
      const el = c.item((i + 1) * 100 / (bins.length + 1), 57, 17, b.img, b.kind);
      el.classList.add('bin'); el.dataset.kind = b.kind; el.dataset.n = 0; return el;
    });
    const step = Math.min(13, 64 / Math.max(1, items.length));
    items.forEach((it, i) => {
      const el = c.item(50 + (i - (items.length - 1) / 2) * step, 27 + (i % 2) * 6, Math.min(9, step * 0.8), it.img, it.kind);
      draggable(el, e => {
        const bin = binEls.find(b => overlap(e, b, 0.1));
        if (!bin) return false;
        if (bin.dataset.kind !== String(it.kind)) { c.wrong(bin); return false; }
        const n = +bin.dataset.n; bin.dataset.n = n + 1;
        const [bx, by] = centerOf(bin);
        e.classList.add('placed', 'into'); e.style.left = (bx - 4 + (n % 3) * 4) + '%'; e.style.top = (by - 8 + Math.floor(n / 3) * 3) + '%';
        runAnim(bin, 'bounce'); SFX.play('pop'); sparkle(bin, 5);
        c.progress(items.length, items.length - --left);
        if (!left) c.finish();
        return true;
      });
    });
    c.progress(items.length);
    if (!items.length) c.finish();
  },

  // 낱말 퀴즈(스스로 읽기 쪽): 한 문제씩. 고르면 맞든 틀리든 정답을 초록으로 · 풀이를 보여 줌(틀려도 부드럽게) → '다음'
  // 음성: 문제 <쪽>_q<i>.mp3 · 풀이 <쪽>_q<i>_x.mp3(i 는 1부터). 문제 글을 누르면 읽어 줌, 읽어 주기가 켜져 있으면 저절로
  quiz(a, c) {
    const qs = a.quiz || [], pg = cur.page, box = h('div', 'quiz act-ui');
    let i = 0, right = 0;   // 소리는 bubbleClip 에(쪽을 넘기면 stopAll 이 멈춤)
    const hear = (file, t) => {
      if (!cur || cur.page !== pg) return;
      Narr.stop(); if (bubbleClip) bubbleClip.stop();
      bubbleClip = playClip(`audio/${cur.story.id}/${pg.id}_${file}.mp3`, t);
    };
    function show() {
      const q = qs[i]; box.innerHTML = ''; box.classList.remove('answered');
      const qe = h('button', 'quiz-q');
      qe.append(h('span', 'quiz-n', `${i + 1}/${qs.length}`), h('span', 'quiz-qt', q.q), h('span', 'quiz-ear', '🔊'));
      qe.onclick = () => hear(`q${i + 1}`, q.q);
      const opts = h('div', 'quiz-opts');
      q.opts.forEach((o, k) => {
        const b = h('button', 'quiz-opt');
        b.append(h('span', 'quiz-k', '①②③④⑤'[k] || k + 1), h('span', '', o));
        b.onclick = () => {
          if (box.classList.contains('answered')) return;
          box.classList.add('answered');
          const ok = k === q.answer;
          opts.children[q.answer].classList.add('right');
          if (ok) { right++; SFX.play('sparkle'); sparkle(b, 8); } else { b.classList.add('miss'); SFX.play('boing'); }
          const ex = h('div', 'quiz-x');
          ex.append(h('b', '', ok ? '딩동댕! ' : '괜찮아요, 정답은 초록 칸이에요. '), q.explain || '');
          ex.onclick = () => hear(`q${i + 1}_x`, q.explain);
          const last = i === qs.length - 1;
          const nb = bigBtn(last ? '✔️' : '▶️', last ? '다 풀었어요' : '다음 문제', 'ok quiz-next', () => {
            if (bubbleClip) bubbleClip.stop();
            if (last) {
              toast(`${qs.length}문제 중 ${right}개 맞혔어요!`, 2200);
              if (right === qs.length) Stickers.earn(cur.story.id, ['quiz']);   // 다 맞힘(도감 퀴즈엔 quiz 스티커가 없어 그냥 지나감)
              return c.finish();
            }
            i++; show();
          });
          box.append(ex, nb);
          c.progress(qs.length, i + 1);
          if (S.read && q.explain) hear(`q${i + 1}_x`, q.explain);
        };
        opts.append(b);
      });
      box.append(qe, opts);
      if (S.read && i > 0) hear(`q${i + 1}`, q.q);   // 첫 문제는 쪽 글 읽기와 겹치지 않게 누를 때만
    }
    c.layer.append(box);
    c.progress(qs.length);
    if (qs.length) show(); else c.finish();
  },
};
