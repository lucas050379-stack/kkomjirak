'use strict';
// 도감: books/<id>/dex.js 의 DEX({...}) → 엔진이 읽는 이야기 모양으로 바꿔 STORY() 에 넘김.
// 쪽 'grid' = 모아 보기, 나머지 쪽 = 생물 한 마리(id = 생물 id). 글: lines = kid 사실들 · young = 한 줄 · older = 문장들(모두 narr).
// 마지막 생물의 다음 = 'grid'. 화면은 engine.js 의 dexPage · tools/make_voice.py · tools/check.js 도 이 함수를 씀(node require).
function dexStory(d) {
  const es = d.entries || [], narr = t => ({ who: 'narr', t });
  return {
    id: d.id, title: d.title, cover: d.cover || 'cover', dex: d, sprites: d.sprites,
    voices: { narr: d.voice || 'SunHi' }, rate: d.rate, rateYoung: d.rateYoung, rateOlder: d.rateOlder,
    pages: [{ id: 'grid', grid: true, lines: [] }].concat(es.map((e, k) => ({
      id: e.id, entry: e,
      lines: (e.kid || []).map(narr), young: [narr(e.young)], older: (e.older || []).map(narr),
      next: k === es.length - 1 ? 'grid' : undefined,
    }))),
  };
}
function DEX(d) { STORY(dexStory(d)); }
if (typeof module !== 'undefined') module.exports = { dexStory };
