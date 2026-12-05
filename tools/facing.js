// 인물 그림이 보는 쪽(모아 보기 facing_0 · 1 을 눈으로 확인) → 쪽마다 ① 상대(다른 인물 · 물건) 쪽을 보게 flip ② 걸어 들어오면 보는 쪽으로 걷게 enter 를 고침
const fs = require('fs');
const FACE = {
  heungbu: { heungbu_worried: 'R', swallow_seed: 'R', swallow_hurt: 'R' },
  tori: { tori_idle: 'L', mom_idle: 'L', tori_flower: 'L', bee: 'L', tori_lost: 'L' },
  rabbit: { turtle_idle: 'L', bird: 'R', rabbit_run: 'R', turtle_go: 'R', turtle_tired: 'R', rabbit_surprised: 'R' },
  cars: { bangul_idle: 'L', bandi_idle: 'L', bangul_go: 'L', bandi_go: 'L', gulls: 'L', bangul_hose: 'L', bangul_happy: 'L', bandi_happy: 'L' },
  sleeping: { bird: 'R' },
  poop: { ppung_work: 'R' },
  dino: { kong_look: 'L', kong_idle: 'L', big_shadow: 'L', brachio: 'L', brachio_eat: 'L', ankylo: 'L', kong_call: 'L', mom_idle: 'L', kong_walk: 'L', mom_hug: 'L' },
  monster: { harin_brave: 'L' },
};
// 같은 쪽으로 함께 달리거나(경주 · 출동 · 집으로) 지나가는 장면 · 한 장에 둘이 그려진 그림은 그대로
const SKIP = new Set(['heungbu p02 swallow', 'rabbit p05 rabbit', 'rabbit p09b turtle', 'cars p05 bangul', 'cars p06a gulls', 'cars p06a bangul', 'cars p06b bangul', 'cars p08 bangul', 'dino p11 hug', 'dino p12 mom']);
const APPLY = process.argv.includes('--apply'); let total = 0;
for (const b of Object.keys(FACE)) {
  let S; global.STORY = s => { S = s; }; delete require.cache[require.resolve(process.cwd() + `/books/${b}/story.js`)]; require(process.cwd() + `/books/${b}/story.js`);
  const file = `books/${b}/story.js`; let lines = fs.readFileSync(file, 'utf8').split('\n'); let pageAt = {}, curp = null;
  lines.forEach((l, i) => { const m = l.match(/^\s+id: '(p\d+[ab]?)'/); if (m) curp = m[1]; (pageAt[curp] = pageAt[curp] || []).push(i); });
  for (const p of S.pages) for (const q of (p.props || [])) {
    const base = typeof q.img === 'string' && FACE[b][q.img]; if (!base || SKIP.has(b + ' ' + p.id + ' ' + q.id)) continue;
    const others = p.props.filter(o => o !== q), chars = others.filter(o => o.id in S.voices);
    const pool = chars.length ? chars : others; let focus = pool.length ? pool.reduce((a, o) => a + o.x, 0) / pool.length : 50;
    const a = p.activity; if (a && a.target === q.id && a.walk) focus = a.walk[0];            // 박자마다 걸어가는 쪽
    if (a && a.type === 'drag' && a.target === q.id && a.from) focus = a.from[0];             // 물건이 오는 쪽
    let want = Math.abs(focus - q.x) < 8 ? null : (focus > q.x ? 'R' : 'L');
    const dx = q.enter ? q.x - q.enter[0] : 0;
    if (!want && Math.abs(dx) > 5) want = dx > 0 ? 'R' : 'L';
    if (!want) continue;
    const flip = base !== want, enterX = q.enter && Math.abs(dx) > 5 ? (want === 'R' ? -14 : 114) : null;
    const chFlip = !!q.flip !== flip, chEnter = enterX != null && Math.sign(q.x - enterX) !== Math.sign(dx);
    if (!chFlip && !chEnter) continue;
    total++; console.log(b, p.id, q.id, q.img, `x${q.x} 상대 ${focus.toFixed(0)} → ${want}`, chFlip ? (flip ? '뒤집기' : '뒤집기 풂') : '', chEnter ? `들어오는 쪽 ${q.enter[0]} → ${enterX}` : '');
    if (!APPLY) continue;
    const idx = (pageAt[p.id] || []).find(i => lines[i].includes(`{ id: '${q.id}', img: '${q.img}', x: ${q.x}, y: ${q.y},`)); if (idx == null) { console.log('  줄 못 찾음'); continue; }
    let l = lines[idx];
    if (chFlip) l = flip ? l.replace(`y: ${q.y},`, `y: ${q.y}, flip: true,`) : l.replace(/ flip: true,/, '');
    if (chEnter) l = l.replace(/enter: \[-?\d+(\.\d+)?,/, `enter: [${enterX},`);
    lines[idx] = l;
  }
  if (APPLY) fs.writeFileSync(file, lines.join('\n'));
}
console.log('고칠 곳', total);
