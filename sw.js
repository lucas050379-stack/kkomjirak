// 꼼지락 PWA(12-04) — 홈 화면에 깔고 인터넷 없이도 읽기.
// 앱 뼈대(html · css · js · 책장 목록)는 깔 때 받아 두고 늘 새 판을 먼저 찾음(네트워크 우선 → 안 되면 저장본).
// 책 그림 · 음성은 한 번 연 것만 저장(저장본 우선) — 책을 처음에 다 받지 않게. 책 상세의 '받아 두기'(js/offline.js)로 책째 미리 받음. 녹음 · 아이 얼굴은 IndexedDB 라 여기와 상관없음.
// VER 는 저장 방식이 바뀔 때만 올림 — 올리면 받아 둔 책이 전부 지워짐(12-05: 고칠 때마다 올려서 받아 둔 책이 날아갔음). 새 판 · 새 그림은 번호를 안 올려도 들어옴(FRESH 는 늘 서버에 물음 · offline.js 가 크기 다른 그림을 다시 받음)
const VER = 'kkomjirak-v22';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/face.css', 'css/shelf2.css', 'books/catalog.js',
  'js/sfx.js', 'js/store.js', 'js/face.js', 'js/activities.js', 'js/dex.js', 'js/stickers.js', 'js/offline.js', 'js/extras.js', 'js/shelf2.js', 'js/sprite.js', 'js/engine.js', 'art/icon-192.png'];
const FRESH = /\.(html|css|js|json|webmanifest)$|\/$/; // 앱 뼈대 · 받아 두기 목록(files.json) = 새 판 먼저

self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  const key = url.origin + url.pathname + (same ? '' : url.search); // 음성의 Range 요청도 같은 열쇠(통째로 저장 · 통째로 돌려줌)
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(VER).then(ca => ca.put(key, c)); } return res; };
  // 12-05: 깃허브 페이지는 파일을 10분쯤 브라우저에 붙잡아 둠 → 새 판을 올려도 옛 이야기 파일이 나옴. 뼈대 · 이야기 파일은 늘 서버에 새것인지 물어봄
  const net = () => fetch(same ? key : req, same && FRESH.test(url.pathname) ? { cache: 'no-cache' } : undefined).then(save);
  e.respondWith(same && FRESH.test(url.pathname)
    ? net().catch(() => caches.match(key))
    : caches.match(key).then(hit => hit || net()));
});
