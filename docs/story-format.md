# 이야기 데이터 형식 (stories/<id>.js)

이야기 한 편 = `STORY({...})` 한 번. 엔진(js/)이 읽어 그림책처럼 쪽을 넘긴다. 쪽 이동은 `next`(기본: 다음 쪽) 또는 갈래 선택의 `go`.

```js
STORY({
  id: 'heungbu', title: '흥부와 제비', cover: 'cover',          // 그림 이름 = art/<id>/<이름>.webp (없으면 임시 그림)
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
| `tapmany` | 여러 번 톡톡(응원 · 흔들기) | `target`, `times`, `meter` |
| `sort` | 색 · 모양으로 나눠 담기 | `items: [{img, kind}]`, `bins: [{kind, img}]` |

모든 놀이는 실패가 없음(틀리면 부드럽게 다시) · `done` 은 끝났을 때 swap · anim · say · sfx.

## 움직임(anim) 이름
wiggle · hop · spin · grow · shrink · fly(좌표 to:[x,y]) · fade · shake · bounce · sparkle(반짝 입자) · sheet:<시트 이름>(줄 시트 한 번 재생)

## 줄 시트
`sheets: { rabbit_hop: { img: 'rabbit_hop', frames: 6, fps: 12 } }` 를 STORY 최상위에 두고 anim 'sheet:rabbit_hop'.

## 음성 파일
`node`/`python tools/make_voice.py <id>` → `audio/<id>/<쪽>_<줄번호>.mp3` + `.json`(낱말 시각, 글자 빛내기용). 글 · 목소리가 바뀐 줄만 다시 만듦.
수준 글 `_y` · `_o`, 퀴즈 `_q<i>` · `_q<i>_x`, 갈래 보기 `_c<k>` 도 같이(아래 엔진 메모).
말풍선 대사 · tap say 도 같은 규칙: `audio/<id>/<쪽>_<prop>_tap.mp3`, 놀이 done say 는 `<쪽>_done.mp3`.

## 엔진 메모(js/engine.js · js/activities.js 가 실제로 하는 것)
- 좌표: prop · 놀이 물건 모두 x, y = **가운데**(무대 %), w = 무대 너비 %. 글 상자가 아래 약 25~35% 를 덮으므로 중요한 것은 y ≤ 60 쯤에.
  놀이가 있는 쪽은 다 읽은 뒤 글 상자가 아래로 접힘(📖 로 다시 펼침) — 놀이 대상은 y 75 까지 괜찮음.
- `tap`: `{ anim, to:[x,y](fly 용), sfx, say, once }`. prop 에 tap 이 없어도 누르면 살짝 통통.
- 움직임: fly · fade 는 끝 모습이 남고, 나머지는 잠깐. done.anim 값은 이름 또는 `{ type: 'fly', to: [x, y] }`.
- 효과음(합성, 파일 없음): chirp · pop · sparkle · page · success · wrong · saw · drum · boing · swoosh · flap · twinkle · giggle · hmph · splash · buzz. 모르는 이름은 pop.
- 놀이 덧붙임 필드: drag `from:[x,y]`(기본 [16,48]) · `w` / rhythm `target`(시트를 넘길 prop, 없으면 가운데 큰 판) · `sfx` / tapmany `meter: true | '이름표'` · `sfx` / count `choices` 없으면 답 ±1.
- 수준용 놀이 필드: find `show: N`(앞 N개만) · `glow: true`(못 찾은 것이 크게 빛나고 1.8초마다 반짝) / drag `snap: 'big'`(대상 근처 아무 데나) · `'tight'`(딱 위에) · 숫자(대상 상자를 넓히는 비율, 기본 0.25) / rhythm `loose: true`(빨리 눌러도 다 셈).
- 수준: `S.level`(localStorage `ksb.settings`), 책장 위 세 단추 · 설정 '수준'에서 바꿈. 바꾸면 읽어 주기가 수준 기본값으로(그 뒤 따로 켜고 끌 수 있음). `<html data-lv>` 로 글 상자 크기가 바뀜
  (아기 크게 가운데 · 스스로 작게 4~6줄). 글이 상자보다 길면 글자를 75% 까지 줄이고(fitText) 그래도 넘치면 스크롤.
- 도장: `ksb.stamps[<id>] = { t, lv }` — 이야기마다 하나, 책장 도장 옆 작은 배지 = 끝까지 읽은 수준(옛 숫자 도장은 배지 없음).
- 갈래 보기 `opts[i].img`(있으면 그림 카드). 고른 것은 기억해 두었다가 다시 볼 때 '지난번' 표시.
- 줄 시트 그림: `art/<id>/<img>.webp` 또는 `.png`. 칸 자리는 ① `sheets.<이름>.rects: [{x,y,w,h}]` ② `art/<id>/<img>.manifest.json` 의
  `frame_layout.rows.<state 또는 첫 줄>`(sprite-gen compose-atlas — http 로 열 때만 읽힘) ③ 가로 한 줄 `frames` 칸. `state` 로 줄 고름.
- 그림이 없으면 이름표 붙은 둥근 임시 그림(names[prop id] 또는 그림 이름).
- 음성: 줄 = `<쪽>_<n>.mp3`(n 은 1부터, 어린이) · 아기 `<쪽>_<n>_y.mp3` · 스스로 `<쪽>_<n>_o.mp3`. 수준 글이 같은 자리 `lines` 와 who · 글이 같으면 어린이 파일을 씀
  (make_voice.py 도 그런 줄은 안 만듦). 퀴즈 문제 `<쪽>_q<i>.mp3` · 풀이 `<쪽>_q<i>_x.mp3`(i 는 1부터), 아기 갈래 보기 `<쪽>_c<k>.mp3`.
  엄마 아빠 녹음(IndexedDB, 열쇠 `<id>/<쪽>/<수준>/<n>` — 어린이 파일을 쓰는 줄은 수준 = kid, 옛 열쇠 `<id>/<쪽>/<n>` 도 kid 로 읽음)이 있으면 그것 먼저. 없으면 글 길이만큼 조용히.
- 낱말 빛내기: 같은 이름 `.json` = `[{t, d, text}]`, text 를 줄 글에서 앞에서부터 찾음(문장 부호 무시).
  **file:// 로 열 때는 JSON 을 못 읽으므로 `node tools/make_timings.js <id>` 로 `audio/<id>/timings.js` 를 만들어 둠**(make_voice.py 다음에).
- 아기 글 빠르기: 이야기 최상위 `rateYoung: { narr: '-20%' }`(make_voice.py 만 읽음, 없으면 `rate`).
- 쪽 넘김(12-03): 한 쪽씩 책처럼 — 옛 쪽이 왼쪽 등을 축으로 넘어가고(rotateY 0→-180, 700ms · 아기 900ms) 새 쪽은 밑에 미리 만들어 둠(물건 · 얼굴 · 놀이까지).
  뒤로는 앞 쪽이 왼쪽에서 넘어와 덮음. 갈래 go · 건너뛴 쪽도 앞으로 넘김과 같음. 움직임 줄이기 설정이면 살짝 사라지기만.
  오른쪽 · 왼쪽 가장자리 18%(아기 26%)에서 가로로 10px 넘게 끌면 쪽이 손가락을 따라오고, 반을 넘겨 놓으면 넘어감. 놀이가 안 끝났으면 조금 들렸다 탄력 있게 돌아옴(알림 통통).
  끌기 놀이 물건 · 단추에서 시작한 손가락은 넘기지 않음. 책 테두리(등 그림자 · 겹친 종이 줄)는 `.book-frame`, 누르기를 막지 않음.
- 검사: `node tools/check.js` → '경고 0'. 수준 글 모양(아기 한 줄 · 16자 이하, 스스로 3~6줄) · 수준 덮어쓰기를 합친 놀이 · 퀴즈 answer 범위 · 수준마다 막다른 길 · 고리 · 닿지 않는 전용 쪽도 봄.

- 12-03 사용자: 손가락으로 모서리 잡아 끌어 넘기기는 **안 함**(engine.js `DRAG_TURN = false`). 넘김은 화살표 · 휙 밀기 → 저절로 책장 넘김.
- 12-03 사용자: 넘김은 **1 · 2번만**(책등 축 3D 넘김 · 그림자와 빛). 책 테두리(.book-frame, 지금 index.html 에서 뺌) · 아기 수준 느린 넘김 · 놀이 남은 쪽 튕김은 안 함.
