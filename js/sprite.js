'use strict';
// 12-04 sprite-gen 동작 시트로 인물 움직이기(사용자: sprite-gen 의 핵심은 2D 그림을 움직이는 것) — 첫 시험은 토리.
// 책 story.js: sprites: { <그림 이름>: { dir: 'anim/tori', w: 1.17, states: { idle: { n, fps }, talk: { n, fps }, jump: { n, fps, once: 1 } } } }
//   그림 = books/<책>/art/<dir>_<동작>_<k>.webp(같은 판 · 발바닥 맞춤, 원본 _source/kkomjirak/art/<인물>/anim) · w = 원래 그림 칸 너비 대비 배율
// 원래 그림(.img)은 자리 · 크기 · 누르는 범위를 그대로 맡고 숨기만 함 — 움직이는 그림은 그 위에 발바닥 맞춰 얹음.
const Sprite = (() => {
  const live = [];
  const LIFT = [0, 14, 24, 6];   // 폴짝 4장마다 뜨는 높이(%) — 책 sprites 의 states.jump.lift 로 바꿀 수 있음
  let raf = 0;
  function attach(idleBox, sid, def) {
    const art = idleBox.querySelector('.art'); if (!art || !def || !def.states || !def.states.idle) return;
    const src = (s, k) => artSrc(sid, `${def.dir}_${s}_${k}`);
    const sp = new Image(); sp.className = 'sprite'; sp.alt = ''; sp.draggable = false; sp.style.width = (def.w || 1) * 100 + '%';
    sp.onload = () => art.classList.add('has-sprite');   // 첫 장이 읽힌 뒤에야 원래 그림을 숨김(못 읽으면 원래 그림 그대로)
    sp.src = src('idle', 0); art.append(sp);
    Object.entries(def.states).forEach(([s, v]) => { for (let k = 0; k < v.n; k++) new Image().src = src(s, k); });   // 미리 읽기
    live.push({ box: idleBox, prop: idleBox.closest('.prop, .act-item, [data-sprite]'), sp, def, src, state: 'idle', k: 0, next: 0 });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(t) {
    raf = 0;
    for (let i = live.length - 1; i >= 0; i--) {
      const o = live[i];
      if (!o.box.isConnected) { live.splice(i, 1); continue; }
      if (t < o.next) continue;
      const st = o.def.states[o.state];
      o.sp.src = o.src(o.state, o.k);
      // 12-04 사용자: 폴짝이 약함 → 한 번 하는 동작은 장마다 위로 띄움(웅크림 · 도약 · 공중 · 착지, 그림 키의 %)
      o.sp.style.translate = st.once && (o.state === 'jump' || st.lift) ? `0 ${-(st.lift || LIFT)[o.k] || 0}%` : '';   // 띄우는 건 폴짝만(놀이 동작 act 는 제자리)
      o.next = t + 1000 / (st.fps || 6) * (S.bed ? 1.5 : 1);   // 잠자리: 천천히
      if (++o.k >= st.n) { o.k = 0; if (st.once) o.state = o.after || 'idle'; }
    }
    if (live.length) raf = requestAnimationFrame(tick);
  }
  const of = el => live.find(o => o.prop === el);
  function set(o, s) { if (!o.def.states[s] || o.state === s) return; o.state = s; o.k = 0; o.next = 0; }
  return {
    attach,
    // 누르면 한 번 하는 동작(jump 등) — 끝나면 하던 동작으로
    play(el, s) { const o = of(el); if (!o || !o.def.states[s]) return false; o.after = o.state === s ? o.after : o.state; set(o, s); return true; },
    // 말하는 동안 입 움직임: who = 이야기의 말하는 이 id(prop id 와 같음)
    talk(who, promise) {
      if (!cur || !cur.pageEl || !who) return;
      const el = cur.pageEl.querySelector(`.prop[data-id="${CSS.escape(who)}"]`), o = el && of(el);
      if (!o || !o.def.states.talk) return;
      if (o.def.states[o.state] && o.def.states[o.state].once) o.after = 'talk'; else set(o, 'talk');
      promise.then(() => { if (o.state === 'talk') set(o, 'idle'); else if (o.after === 'talk') o.after = 'idle'; });
    },
  };
})();
