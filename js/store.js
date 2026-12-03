'use strict';
// 설정 · 진행 · 도장 = localStorage('ksb.' 앞머리), 엄마 아빠 녹음 = IndexedDB. 둘 다 막혀 있어도 앱은 돌아감.
const Store = {
  get(k, d) {
    try { const v = localStorage.getItem('ksb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  },
  set(k, v) {
    try { if (v == null) localStorage.removeItem('ksb.' + k); else localStorage.setItem('ksb.' + k, JSON.stringify(v)); } catch (e) {}
  },
};

// 녹음: 열쇠 = '<storyId>/<pageId>/<줄번호>'(줄번호는 1부터, mp3 이름과 같음), 값 = 녹음 Blob
const Rec = (() => {
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('kids-storybook', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('rec');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  async function run(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction('rec', mode), req = fn(t.objectStore('rec'));
      t.oncomplete = () => res(req.result);
      t.onerror = t.onabort = () => rej(t.error);
    });
  }
  return {
    get: k => run('readonly', s => s.get(k)).catch(() => null),
    put: (k, blob) => run('readwrite', s => s.put(blob, k)).then(() => true, () => false),
    del: k => run('readwrite', s => s.delete(k)).catch(() => null),
  };
})();
