# 이야기 데이터 형식 (books/<id>/story.js)

## 책 폴더 · 책장 목록 — 12-03
```
books/
  catalog.js            책장 목록(window.CATALOG) — node tools/make_catalog.js 가 만듦, 고치지 말 것
  <id>/                 책 하나(폴더 이름 = id)
    story.js            STORY({...}) — 도감이면 dex.js 에 DEX({...})
    timings.js          낱말 시각(node tools/make_timings.js <id>)
    audio/              읽어 주기 mp3 · json · _hash.json(tools/make_voice.py <id>)
    art/                그림 .webp(없으면 임시 그림 — 쓸 때 만듦)
  _demo/                엔진 시험용('_' 로 시작 = 책장에서 숨김, index.html?dev 로 보임)
  _common/audio/        책과 상관없는 음성(잠자리 '잘 자요' goodnight.mp3 — 아래 '잠자리 모드')
```
- 앱은 처음에 `books/catalog.js` 만 읽음. 책을 펼 때 engine.js `loadBook` 이 그 책의 story.js(dex.js) · timings.js 를 `<script>` 로 읽음
  (file:// 더블클릭에서도 됨 · 한 번 읽으면 그대로 둠 · 늦으면 '책을 펴는 중…').
- 책장 목록 한 줄 = `{ id, type: 'story'|'dex', title, intro, category, color, pages, acts, ages: [최소, 최대], face }`.
  title · intro · category · color 는 책 파일 최상위에 씀, 나머지는 도구가 셈(pages = 모든 수준에 보이는 쪽 수 · 도감은 생물 수,
  acts = 놀이 종류 + choice · quiz, ages = young 글이 있으면 3 · older 글이 있으면 9, face = face 필드).
- 책장 갈래(category) 차례: 옛이야기 📜 · 동물 친구 🐾 · 탈것 🚗 · 도감 🔍(engine.js CATS · make_catalog.js CAT_ORDER), 모르는 갈래는 뒤에 📚.
- 책장 화면: 왼쪽 나무 책장 = 맨 위 '내 책장'(펼친 책 4권, 최근 것부터 · ksb.recent) + 갈래 칸마다 책등. 책등을 누르면 빠져나오며 골라지고
  (ksb.shelf.sel), 고른 책등을 또 누르면 펼침. 다 읽은 책 = 책등 아래 별 도장 + 마지막 수준 배지 · 읽던 책 = 빨간 책갈피 끈.
  오른쪽 = 표지(art/cover.webp, 없으면 책 색 임시 표지) · 제목 · 소개 · 쪽 수 · 나이 · 놀이 · 수준 도장 셋(ksb.stamps[id].lvs) · '새 책'(안 펴 본 책) · 읽기(도감은 '도감 펴기' + 모은 수).

### 새 책 더하기(5단계)
1. `books/<id>/story.js` 에 `STORY({ id: '<id>', title, intro, category, color, voices, pages: [...] })` (도감은 `dex.js` 에 DEX).
2. `node tools/make_catalog.js` — 책장 목록에 올림.
3. `node tools/check.js` → '경고 0'(책장 목록이 책과 다르면 경고).
4. 읽어 주기: `C:dev	ools	ts.venvScriptspython.exe tools/make_voice.py <id>` → `node tools/make_timings.js <id>`.
5. 그림: C:/dev/_source/kkomjirak/art/gen_<id>.py 로 뽑고, 사용자가 말하면 `books/<id>/art/<이름>.webp` 로 넣기 — `C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/import_art.py`(책 그림 + 앱 그림 art/ui, 오려 낸 그림은 투명 여백을 잘라 긴 변 900 · 배경 너비 1600 · 아이콘 · 도장 판은 칸마다 자름).

## 이야기 형식
이야기 한 편 = `STORY({...})` 한 번. 엔진(js/)이 읽어 그림책처럼 쪽을 넘긴다. 쪽 이동은 `next`(기본: 다음 쪽) 또는 갈래 선택의 `go`.

```js
STORY({
  id: 'heungbu', title: '흥부와 제비', cover: 'cover',          // 그림 이름 = books/<id>/art/<이름>.webp (없으면 임시 그림)
  intro: '착한 흥부가 …', category: '옛이야기', color: '#e0a24a',  // 책장(소개 한 줄 · 갈래 · 책등 색)
  voices: { narr: 'SunHi', heungbu: 'Hyunsu', nolbu: 'InJoon', swallow: 'SunHi' }, // 말하는 이 → edge-tts 목소리(ko-KR-<이름>Neural)
  names: { heungbu: '흥부', nolbu: '놀부', swallow: '제비' },  // 말풍선 이름표(narr 는 이름표 없음)
  pages: [
    {
      id: 'p01', bg: 'p01',                                      // 쪽 id(갈래 go 대상) · 배경 그림
      lines: [                                                   // 읽어 주기 순서대로. 글은 짧게(한 줄 25자 안팎, 한 쪽 1~4줄)
        { who: 'narr', t: '옛날 옛적, 마음씨 고운 흥부가 살았어요.' },
        { who: 'heungbu', t: '오늘도 좋은 날이구나!' },
      ],
      props: [                                                   // 누를 수 있는 것(오려 낸 그림). x, y = 그림 **가운데**의 화면 % · w = 너비 %
        { id: 'swallow', img: 'swallow_hurt', x: 62, y: 40, w: 14, z: 2,
          idle: 'bob',                                           // 가만히 있을 때 움직임: bob(둥실) · breathe · sway · none
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'swallow', t: '짹짹, 다리가 아파요.' }, once: false } },
      ],
      activity: { type: 'drag', item: 'bandage', target: 'swallow', hint: '붕대를 제비에게 가져가 보세요',
                  done: { swap: { swallow: 'swallow_ok' }, anim: { swallow: 'hop' }, say: { who: 'narr', t: '제비 다리가 다 나았어요!' } } },
      young: [ { who: 'swallow', t: '짹짹! 아야, 아야!' } ],         // 아기 글(없으면 lines) — 수준 참고
      older: [ { who: 'narr', t: '따뜻한 봄바람이 불자 …' }, … ],     // 스스로 읽기 글(없으면 lines)
      choice: { q: '흥부는 어떻게 할까요?', opts: [ { t: '제비를 도와준다', go: 'p05', icon: '🩹' }, { t: '엄마 제비를 부른다', go: 'p05b' } ] },
      next: 'p02',                                               // 생략하면 배열의 다음 쪽 · 'end' = 끝
    },
  ],
});
```

## 수준(아기 · 어린이 · 스스로 읽기) — 12-03 사용자 결정, 책장에서 고름
| 수준 | 열쇠 | 읽어 주기 기본 | 글 | 놀이 |
|---|---|---|---|---|
| 아기 3~5살 🍼 | `young` | 켬(느리게) | 한 쪽 한 줄 · 15자 안팎 · 소리 흉내말(짹짹! 쓱싹쓱싹!) | 가장 쉽게 |
| 어린이 6~8살 🎈 | `kid` | 끔(줄을 누르면 읽어 줌) | `lines` 그대로 | 지금 그대로 |
| 스스로 읽기 9살~ 📚 | `older` | 끔 | 3~6줄 · 한 줄 35자 안팎 · 생생한 낱말 몇 개 | 더 어렵게 + 낱말 퀴즈 |

- 쪽 글: `lines` = 어린이 글. `young: [...]` · `older: [...]` 는 같은 `{who, t}` 모양(없으면 `lines`).
- 놀이: `young: {...}` · `older: {...}` 를 그 수준에서 바탕 위에 **얕게** 덮어씀(done 까지 통째로 바뀌니 done 은 바탕에만).
  예) count `{answer:3, choices:[2,3,4]}` + young `{choices:[2,3]}` + older `{choices:[2,3,4,5]}` · hint 도 수준마다 바꿀 수 있음.
- 갈래: 아기 수준은 그림 카드만(질문 · 글 없음), 누르면 보기 글을 읽어 준 뒤 그 쪽으로. 카드 = `opts[i].img`, 없으면 `icon`(이모지), 그것도 없으면 🌟🌈🍀🎈.
- 쪽 `level: 'older'`(또는 `['young','older']`) = 그 수준에서만 보임. 안 보이는 쪽은 그 쪽의 next(없으면 배열의 다음)로 건너뜀 — go 대상이어도 같음.
- 낱말 퀴즈 쪽(스스로 읽기 전용으로 씀):
  `{ id, bg, level: 'older', next: 'end', lines: [...], quiz: [ { q: '‘처마’는 무엇일까요?', opts: ['지붕 끝이 …', '부엌', '마당'], answer: 0, explain: '…' } ] }`
  answer = opts 번호(0부터). 맞든 틀리든 정답을 초록으로 · 풀이를 보여 줌(틀려도 '괜찮아요'). 놀이처럼 다 풀어야 다음 쪽. `activity` 와 같이 두지 않음.

## 놀이(activity) 종류 — 엔진이 제공
| type | 무엇 | 필드 |
|---|---|---|
| `find` | 숨은 것 N개 찾기(누르면 반짝) | `items: [{img, x, y, w}]`, `hint` |
| `drag` | 물건을 끌어 대상에 놓기 | `item`(그림), `target`(prop id), `hint` |
| `rhythm` | 박자 맞춰 누르기(톱질 · 북) | `beats: 8`, `bpm`, `sheet`(누를 때마다 넘길 시트) |
| `count` | 화면의 것 세고 숫자 고르기 | `what`(prop id 앞머리), `answer`, `choices: [3,4,5]` |
| `tapmany` | 여러 번 톡톡(응원 · 흔들기) | `target`, `times`, `meter`, `step: { to: [x, y] }`(톡마다 그쪽으로 한 걸음) |
| `sort` | 색 · 모양으로 나눠 담기 | `items: [{img, kind}]`, `bins: [{kind, img}]` |

모든 놀이는 실패가 없음(틀리면 부드럽게 다시) · `done` 은 끝났을 때 swap · anim · say · sfx.

## 움직임(anim) 이름
wiggle · hop · spin · grow · shrink · fly(좌표 to:[x,y]) · fade · shake · bounce · sparkle(반짝 입자) · sheet:<시트 이름>(줄 시트 한 번 재생)

## 줄 시트
`sheets: { rabbit_hop: { img: 'rabbit_hop', frames: 6, fps: 12 } }` 를 STORY 최상위에 두고 anim 'sheet:rabbit_hop'.

## 음성 파일
`python tools/make_voice.py <id>` → `books/<id>/audio/<쪽>_<줄번호>.mp3` + `.json`(낱말 시각, 글자 빛내기용). 글 · 목소리가 바뀐 줄만 다시 만듦.
수준 글 `_y` · `_o`, 퀴즈 `_q<i>` · `_q<i>_x`, 갈래 보기 `_c<k>` 도 같이(아래 엔진 메모).
말풍선 대사 · tap say 도 같은 규칙: `books/<id>/audio/<쪽>_<prop>_tap.mp3`, 놀이 done say 는 `<쪽>_done.mp3`.

## 엔진 메모(js/engine.js · js/activities.js 가 실제로 하는 것)
- 좌표: prop · 놀이 물건 모두 x, y = **가운데**(무대 %), w = 무대 너비 %. 글 상자가 아래 약 25~35% 를 덮으므로 중요한 것은 y ≤ 60 쯤에.
  놀이가 있는 쪽은 글 상자가 아래로 접힘(📖 로 다시 펼침): 읽어 주기면 다 읽은 뒤, 아니면 4초 뒤 · 놀이를 만지면 바로.
  그래도 놀이 대상 · 끌 물건 · 찾을 것은 **바닥이 무대 71% 위**(스스로 읽기 4줄 글 상자 위 끝 ≈ 73%, 12-03 사용자).
- `tap`: `{ anim, to:[x,y](fly 용), sfx, say, once }`. prop 에 tap 이 없어도 누르면 살짝 통통.
- done.swap 값 = 그림 이름 또는 `{ img, w, grow }`(w = 바뀐 그림 너비 % · grow: true = 흙에서 자라듯 아래부터 드러남, 12-03).
  바꿔 끼우기는 **바닥 고정**: 처음 그림 상자(보이지 않게 남김)의 바닥 가운데에 새 그림을 붙임 — 키가 달라도 땅이 안 움직임. 물 주기(--grow)로 커진 물건은 그 크기에서 이어서 바뀜.
- 움직임 · 자람은 발(바닥) 기준(spin 만 가운데). 땅에 놓인 물건 · 사람은 idle 'none' · 'breathe'(바닥 기준), 'bob'(둥실)은 나는 것만.
- 말풍선 자리(engine.js placeBubble): 말하는 이 위(세 자리) · 옆 · 아래 · 맨 위 띠 가운데 물건 · 놀이 물건 · 단추 · 글 상자와 가장 덜 겹치는 곳. 놀이 중엔 작게(.mini) · 빨리 사라짐, 누르면 닫힘(밑은 안 눌림).
- 움직임: fly · fade 는 끝 모습이 남고, 나머지는 잠깐. done.anim 값은 이름 또는 `{ type: 'fly', to: [x, y] }`.
- 효과음(합성, 파일 없음): chirp · pop · sparkle · page · success · wrong · saw · drum · boing · swoosh · flap · twinkle · giggle · hmph · splash · buzz · siren_fire(소방차 삐-뽀) · siren_police(경찰차 위-우). 모르는 이름은 pop(check.js 가 경고).
- 놀이 덧붙임 필드: drag `from:[x,y]`(기본 [16,48], 대상 가까이 · 물건과 색이 다른 바닥 위) · `w`(기본 13) · `land:[가로,세로]`(대상 그림 안 내려앉을 자리 0~1, 기본 가운데) — 끌 물건은 빛 테두리 + 숨쉬기, 손가락 시범(처음 · 6초 안 만지면 다시) / rhythm `target`(시트를 넘길 prop, 없으면 가운데 큰 판) · `sfx` / tapmany `meter: true | '이름표'` · `sfx` · `step: { to: [x, y] }`(대상 prop 이 톡마다 1/times 씩 그 자리로, 마지막 톡에 도착 — done 의 fly 를 같은 자리로 두면 돌아온 쪽 · 건너뛰기도 맞음) / count `choices` 없으면 답 ±1.
- 수준용 놀이 필드: find `show: N`(앞 N개만) · `glow: true`(못 찾은 것이 크게 빛나고 1.8초마다 반짝) / drag `snap: 'big'`(대상 근처 아무 데나) · `'tight'`(딱 위에) · 숫자(대상 상자를 넓히는 비율, 기본 0.25) / rhythm `loose: true`(빨리 눌러도 다 셈).
- 수준: `S.level`(localStorage `ksb.settings`), 책장 위 세 단추 · 설정 '수준'에서 바꿈. 바꾸면 읽어 주기가 수준 기본값으로(그 뒤 따로 켜고 끌 수 있음). `<html data-lv>` 로 글 상자 크기가 바뀜
  (아기 크게 가운데 · 스스로 작게 4~6줄). 글이 상자보다 길면 글자를 75% 까지 줄이고(fitText) 그래도 넘치면 스크롤.
- 도장: `ksb.stamps[<id>] = { t, lv, lvs }` — 이야기마다 하나, 책등 별 옆 작은 배지 = 마지막으로 끝까지 읽은 수준 · lvs = 끝까지 읽은 수준 모두(책장 오른쪽 도장 셋, 옛 도장은 lv 하나로 셈).
- 갈래 보기 `opts[i].img`(있으면 그림 카드). 고른 것은 기억해 두었다가 다시 볼 때 '지난번' 표시.
- 줄 시트 그림: `books/<id>/art/<img>.webp` 또는 `.png`. 칸 자리는 ① `sheets.<이름>.rects: [{x,y,w,h}]` ② `books/<id>/art/<img>.manifest.json` 의
  `frame_layout.rows.<state 또는 첫 줄>`(sprite-gen compose-atlas — http 로 열 때만 읽힘) ③ 가로 한 줄 `frames` 칸. `state` 로 줄 고름.
- 그림이 없으면 이름표 붙은 둥근 임시 그림(names[prop id] 또는 그림 이름).
- 음성: 줄 = `<쪽>_<n>.mp3`(n 은 1부터, 어린이) · 아기 `<쪽>_<n>_y.mp3` · 스스로 `<쪽>_<n>_o.mp3`. 수준 글이 같은 자리 `lines` 와 who · 글이 같으면 어린이 파일을 씀
  (make_voice.py 도 그런 줄은 안 만듦). 퀴즈 문제 `<쪽>_q<i>.mp3` · 풀이 `<쪽>_q<i>_x.mp3`(i 는 1부터), 아기 갈래 보기 `<쪽>_c<k>.mp3`.
  엄마 아빠 녹음(IndexedDB, 열쇠 `<id>/<쪽>/<수준>/<n>` — 어린이 파일을 쓰는 줄은 수준 = kid, 옛 열쇠 `<id>/<쪽>/<n>` 도 kid 로 읽음)이 있으면 그것 먼저. 없으면 글 길이만큼 조용히.
- 낱말 빛내기: 같은 이름 `.json` = `[{t, d, text}]`, text 를 줄 글에서 앞에서부터 찾음(문장 부호 무시).
  **file:// 로 열 때는 JSON 을 못 읽으므로 `node tools/make_timings.js <id>` 로 `books/<id>/timings.js` 를 만들어 둠**(make_voice.py 다음에).
- 아기 글 빠르기: 이야기 최상위 `rateYoung: { narr: '-20%' }`(make_voice.py 만 읽음, 없으면 `rate`).
- 쪽 넘김(12-03): 한 쪽씩 책처럼 — 옛 쪽이 왼쪽 등을 축으로 넘어가고(rotateY 0→-180, 700ms · 아기 900ms) 새 쪽은 밑에 미리 만들어 둠(물건 · 얼굴 · 놀이까지).
  뒤로는 앞 쪽이 왼쪽에서 넘어와 덮음. 갈래 go · 건너뛴 쪽도 앞으로 넘김과 같음. 움직임 줄이기 설정이면 살짝 사라지기만.
  오른쪽 · 왼쪽 가장자리 18%(아기 26%)에서 가로로 10px 넘게 끌면 쪽이 손가락을 따라오고, 반을 넘겨 놓으면 넘어감. 놀이가 안 끝났으면 조금 들렸다 탄력 있게 돌아옴(알림 통통).
  끌기 놀이 물건 · 단추에서 시작한 손가락은 넘기지 않음. 책 테두리(등 그림자 · 겹친 종이 줄)는 `.book-frame`, 누르기를 막지 않음.
- 검사: `node tools/check.js` → '경고 0'. 책장 목록(catalog.js)이 책과 같은지 · 폴더 이름 = id · 효과음 이름 · tapmany step · 수준 글 모양(아기 한 줄 · 16자 이하, 스스로 3~6줄) · 수준 덮어쓰기를 합친 놀이 · 퀴즈 answer 범위 · 수준마다 막다른 길 · 고리 · 닿지 않는 전용 쪽도 봄.

- 12-03 사용자: 손가락으로 모서리 잡아 끌어 넘기기는 **안 함**(engine.js `DRAG_TURN = false`). 넘김은 화살표 · 휙 밀기 → 저절로 책장 넘김.
- 12-03 사용자: 넘김은 **1 · 2번만**(책등 축 3D 넘김 · 그림자와 빛). 책 테두리(.book-frame, 지금 index.html 에서 뺌) · 아기 수준 느린 넘김 · 놀이 남은 쪽 튕김은 안 함.

## 도감(books/<id>/dex.js) — 12-03
`DEX({ id, title, intro, category: '도감', color, cover, voice: 'SunHi', rate, rateYoung, rateOlder, entries: [...] })` 한 번. 책장에선 두꺼운 사전 책등(도감 칸).
생물 하나 = `{ id, art, name, sci, group, where, size(cm 숫자), sizeWhat?(무엇을 잰 길이, 기본 몸길이), sizeCompare, food, colorKey('#rrggbb'),
young(한 줄 16자 이하 · 이름 없는 수수께끼 말투), kid: [사실 3], older: [4~6문장], wow, safety?, quiz: [1~2문제 {q, opts, answer, explain}] }`.
- `js/dex.js` dexStory 가 이야기 모양으로 바꿈: 쪽 'grid'(모아 보기) + 생물마다 한 쪽(id = 생물 id, lines = kid · young · older), 마지막 다음 = grid. 엔진 화면은 engine.js dexPage.
- 모아 보기: 12칸(안 본 것은 '?' 그림자 · 그래도 누름) · 본 수 · 아기/어린이 '누구일까?'(그림 셋 중 young 글에 맞는 것). 생물 쪽: 큰 그림(둥실, 누르면 깡충 · 빙글) · 이름 · 학명(스스로만) ·
  사는 곳 / 크기(아이 손 14cm 와 막대 비교) / 먹이 칩(아기는 크기만) · 수준 글(읽어 주기 · 낱말 빛내기 그대로) · 조심 · '알고 있나요?' 뒤집기 카드 · 스스로 읽기 '퀴즈 풀기'(엔진 퀴즈).
- 본 생물 = `ksb.dex.<id>`, 다 보면 `ksb.stamps[<id>]` 도장 + '완성!' 창. 넘김 · 화살표 · 휙 밀기는 이야기와 같음(뒤로 = 앞 생물).
- 음성 `books/<id>/audio/<생물>_<부분>.mp3`: 어린이 `_1~_3` · 아기 `_1_y` · 스스로 `_<n>_o` · `_wow` · `_safe` · 퀴즈 `_q<i>` · `_q<i>_x`. `make_voice.py <id>` 가 dex.js 도 읽음(rateOlder = 스스로 글 · 퀴즈 빠르기).
- 검사: `node tools/check.js` 가 도감도 봄(필드 · 글 모양 · 퀴즈 답 번호 · 그림 이름 겹침 · size 숫자 · colorKey). 그림 목록 C:/dev/_source/kkomjirak/art/gen_creatures.py.

## 스티커(stickers) — 12-03 시험판
책 최상위(story.js · dex.js)에 3~4개: `stickers: [{ id, img, name, how }]`.
- `img` = 이 책에 나오는 그림 이름(prop · 놀이 물건 · 바뀐 그림 · 갈래 카드 · 배경, 도감은 생물 art). 비우면 이름표 임시 그림. 그림이 아직 없으면 임시 그림으로 보임.
- `how`: 이야기 `finish`(끝까지) · `activity:<쪽 id>`(그 쪽 놀이를 끝냄, 어른 '건너뛰기'는 안 침) · `level:<young|kid|older>`(그 수준으로 끝까지) · `quiz`(낱말 퀴즈 다 맞힘)
  / 도감 `group:<무리>`(그 무리를 다 만남) · `finish`(다 만남).
- `node tools/make_catalog.js` 가 책장 목록에 `hint`(얻는 법 한 줄, 예 '2쪽 옮기기 놀이를 하면') · `sfx`(같은 그림 prop 의 tap 소리, 없으면 twinkle)를 붙여 넣음 — 스티커북은 책을 안 읽고 목록만 씀.
- 저장: `ksb.stickers.got` = { '<책>/<스티커>': 받은 때 } · `ksb.stickers.page` = [{ k, x, y }](내 그림판 %, 뒤일수록 위).
- 받으면 '스티커를 받았어요!' 창 → 스티커가 위 📒 로 날아감(js/stickers.js). 스티커북 = 책장 위 📒: 책 탭 · 칸(못 받은 것은 '?' + 얻는 법) · 받은 것을 들판 그림판에 끌어 붙임
  (그림판 밖에 놓으면 뗌, 누르면 통통 + 소리). '다 떼기'는 어른 문(2초 꾹).
- 검사: check.js 가 개수 3~4 · id 겹침 · 그림 이름 · how(쪽에 놀이가 있는지, 퀴즈 쪽 · 수준 글이 있는지, 도감 무리)를 봄.

## 잠자리 모드 — 12-03 시험판
책장 위 🌙 · 설정 '잠자리 모드'(ksb.settings.bed) · 설정 '잠 타이머' 끝나면 / 10분 / 20분(ksb.settings.sleep).
- 화면: 남색 · 호박색 덧칠(css `html[data-bed]`), 반짝임은 작고 느리게, 축하 글씨 · 깜박이는 화살표 없음. 효과음은 작게 + 높은 소리 깎음(sfx.js setSoft).
- 읽어 주기: 수준과 상관없이 모든 쪽, 0.9배(preservesPitch) · 소리 70%. 다 읽고 3.5초 뒤 저절로 넘김.
  놀이는 조용히 끝낸 것으로(바뀐 그림만, 스티커 없음) · 갈래는 2초 뒤 첫 보기 · 이어 보기 묻지 않고 처음부터. 도감은 저절로 넘기지 않음.
- 책 끝: 도장 · 스티커는 조용히 받음. 타이머 '끝나면' → 잘 자요. 10 · 20분이면 다음 책(이야기 · 얼굴 넣기 없는 책, 책장 차례)을 이어 읽고, 시간이 다 되면 그 쪽을 다 읽은 뒤 잘 자요.
- 잘 자요 화면: 달 · 별 · '잘 자요' → 음성 `books/_common/audio/goodnight.mp3` → 오르골 자장가(브람스, WebAudio 합성 약 89초, 끝 12초 줄어듦) → 거의 까맣게. 누르면 살며시 밝아지고 30초 뒤 다시 어두워짐. 📚 로 책장.
- 음성 다시 만들기(글은 engine.js GOODNIGHT 과 같게):
  `C:\dev\_tools\tts\.venv\Scripts\edge-tts.exe --voice ko-KR-SunHiNeural --rate=-20% --pitch=-5Hz --text "오늘 이야기는 여기까지예요. 이제 눈을 꼭 감고… 잘 자요." --write-media books/_common/audio/goodnight.mp3`
- 시험 주소: `&bed=1` 잠자리 · `&goodnight=1` 잘 자요 화면 · `?stickers=demo&sbook=<책>` 스티커북(가짜로 받고 붙인 채, 저장 안 함) · `&sticker=<책>/<스티커>&stkhold=1` 받는 창.

## 12-04 덧붙임 — 같이 이야기해요 · 순서 맞히기 · 기분 맞히기 · 낱말 누르기 · 내 그림 넣기 · 영어로 듣기(js/extras.js)
사용자 12-04 '추천 다 넣고 영어로 듣기까지'. 모두 있으면 켜지고 없으면 안 보임. 음성은 `tools/make_voice.py <id>`(영어도 같이, `--ko` = 한국어만).

| 무엇 | 어디에 | 모양 | 음성 |
|---|---|---|---|
| 같이 이야기해요 | 책 최상위 `talk` | `[{ t: '너라면 놀부에게 박씨를 줬을까?', en: '...' }, …]` 3개 — 책 끝 '💬' 단추, 정답 없는 열린 질문 | `talk_<i>` |
| 순서 맞히기 | 책 최상위 `order` | `['p01', 'p04', 'p08', 'p13']` 쪽 id 4개(이야기 차례, 모든 수준에 보이는 큰 줄기 쪽) — 책 끝 '🧩', 배경 그림 카드를 차례로 누름. 아기는 처음 · 가운데 · 끝 셋 | — |
| 기분 맞히기 | 쪽 `feel` | `{ who: 'heungbu', ans: 'happy'|'sad'|'angry'|'surprised'|'scared', why: { t, en } }` — 글을 다 읽은 뒤 위에 얼굴 다섯 카드(놀이 · 갈래 · 퀴즈 없는 쪽만, 막지 않음) | `<쪽>_feel` |
| 낱말 누르기 | prop `word` · `wordEn` | `word: '박', wordEn: 'gourd'` — 누르면 글자가 위에 뜨고 읽어 줌, 대사(tap.say)는 그 뒤 | `w_<prop>` |
| 내 그림 넣기 | 쪽 `draw` | `{ prop: 'treasure', ask: { t: '박에서 나올 보물을 그려 볼까요?', en } }` — 쪽 오른쪽 위 🖍️, 종이 그림 사진 → 흰 종이 빼고 그 물건 자리에(같은 id 면 다른 쪽도). 기기 안 localStorage `ksb.draw.<책>.<prop>` | `<쪽>_draw` |
| 영어로 듣기 | 설정 '🌐 읽는 말' | 줄 · 말풍선 · 놀이 끝 · 갈래 보기에 `en`, 갈래 질문 `qEn`, 놀이 안내 `hintEn`, 책 최상위 `namesEn` — 영어면 수준과 상관없이 어린이 글(lines)의 en, 한국어는 작게 밑에 | `<원래 이름>_en`(목소리 SunHi→Jenny · InJoon→Guy · Hyunsu→Andrew, `voicesEn` 으로 바꿈) |

- 영어 글의 주인공 이름 자리는 `{Name}`(대문자, 조사 없음) — 아이 이름 또는 Princess · Prince. 한국어 `{name}` 은 그대로.
- 영어 모드에서 엄마 아빠 녹음 열쇠 = `<id>/<쪽>/en/<n>`.
