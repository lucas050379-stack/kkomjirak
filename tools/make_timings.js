// 낱말 시각 JSON 묶기:  node tools/make_timings.js heungbu
// books/<id>/audio/*.json(make_voice.py 가 만든 것) → books/<id>/timings.js 한 파일(엔진이 책을 펼 때 story.js 와 같이 읽음).
// index.html 을 더블클릭(file://)으로 열면 브라우저가 JSON 을 못 읽어서, 엔진은 이 .js 를 <script> 로 읽음.
// make_voice.py 를 돌린 뒤마다 한 번 실행. 수준 글(<쪽>_<n>_y · _o) · 퀴즈(<쪽>_q<i> · _q<i>_x) · 갈래(<쪽>_c<k>)도 다 담김(열쇠 = 파일 이름).
const fs = require('fs'), path = require('path');
const id = process.argv[2];
if (!id) { console.log('사용: node tools/make_timings.js <이야기 id>'); process.exit(1); }
const book = path.join(__dirname, '..', 'books', id), dir = path.join(book, 'audio');
const map = {};
for (const f of fs.readdirSync(dir).sort()) {
  if (!f.endsWith('.json') || f.startsWith('_')) continue;
  map[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
}
fs.writeFileSync(path.join(book, 'timings.js'), `// node tools/make_timings.js ${id} 가 만듦 — 고치지 말 것\nTIMINGS(${JSON.stringify(id)}, ${JSON.stringify(map)});\n`);
const keys = Object.keys(map), n = re => keys.filter(k => re.test(k)).length;
console.log(`${keys.length}개(아기 ${n(/_y$/)} · 스스로 ${n(/_o$/)} · 퀴즈 ${n(/_q\d+(_x)?$/)}) → books/${id}/timings.js`);
