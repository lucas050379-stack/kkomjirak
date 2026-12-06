# 꼼지락 — 움직이는 그림책 (kkomjirak, 아이들 인터랙션 동화 · 웹 태블릿 터치 중심)

> 앱 이름 「꼼지락」(12-03 사용자, 4글자 이내) · 부제 '움직이는 그림책'. 폴더 이름은 kkomjirak 그대로.

> 사용자에게 하는 설명 · 보고 · 질문은 언제나 한국어.

- 12-03 시작. 빌드 없는 웹(index.html 더블클릭 · 태블릿 브라우저). 가로 화면만 맞춤(세로 · 모바일 세로 검사 안 함).
- 대상: 3~8살 — 읽어 주기를 켜면 어린 아이, 끄면 스스로 읽기. 나쁜 결말 없음, 무서운 장면은 순하게.
- 12-03 수준 셋(책장에서 고름): 아기 3~5살(young, 한 줄 · 읽어 주기 켬) · 어린이 6~8살(kid = lines) · 스스로 읽기 9살~(older, 긴 글 + 낱말 퀴즈). 형식은 docs/story-format.md '수준'.
- 구성: 여러 편 모음(전래 + 창작). 처음 3편 = 흥부와 놀부 · 토끼와 거북이 · 아기 여우 토리의 첫 모험. **1편(흥부)부터 그림까지 완성**, 나머지는 틀 · 대본 · 음성 · 놀이 먼저.
- 읽어 주기: 브라우저 음성(speechSynthesis) 안 씀(사용자: 어색함). `tools/make_voice.py` 가 edge-tts(C:/dev/_tools/tts)로 줄마다 mp3 + 낱말 시각을 만들어 둠 · 엄마 아빠 녹음(앱 안, IndexedDB)이 있으면 그 목소리 우선.
- 그림: ① 쪽 배경 + 오려 낸 물건(투명) 코드 움직임 ② 전 · 후 두 장 바꿔 끼우기 ③ 대표 동작만 4~6칸 줄 시트(sprite-gen gen-set). 25칸 걷기 시트 안 씀.
- **그림 생성은 C:/dev/_source/kkomjirak/art 에만**, 게임 폴더 art/ 에 넣는 건 사용자가 말할 때. 실패는 failed.txt 에 적고 다시 요청 안 함. codex 는 12-11 까지.
- 설계: docs/design.md · 이야기 데이터 형식: docs/story-format.md
- 12-03 책 = `books/<id>/`(story.js 또는 dex.js · timings.js · audio/ · art/) · 책장 목록 `books/catalog.js` 는 `node tools/make_catalog.js` 로 만듦(앱은 목록만 읽고 책은 펼 때 읽음) · 새 책 5단계 = docs/story-format.md 첫머리.
- **12-04 덧붙임(js/extras.js)**: 책 끝 💬 같이 이야기해요(talk) · 🧩 순서 맞히기(order) · 쪽 기분 맞히기(feel) · 낱말 누르기(prop word) · 🖍️ 내 그림 넣기(draw, 종이 그림 사진 → 흰 종이 빼고 물건 자리에, 기기 안에만) · 설정 🌐 영어로 듣기(en · namesEn · voicesEn, 영어 {Name}). 형식은 docs/story-format.md 끝. 다섯 권 모두 채움(도감은 영어 없음 → 한국어 그대로).

## 파일 지도

기능 → 파일. 파일을 옮기거나 새로 만들면 이 표도 고친다.

| 무엇(기능 · 할 일) | 파일 | 핵심 함수 · 위치 |
|---|---|---|
| 앱 입구 · 스크립트 읽는 차례 · sw 등록 | `index.html` | `<script>` 순서(catalog → sfx · store · face · activities · dex · stickers · offline · extras · shelf2 · sprite → engine) |
| 엔진(책장 · 쪽 · 읽어 주기 · 넘김 · 도감 화면 · 끝 · 잠자리 · 녹음) | `js/engine.js` | 아래 구역 표 · 시험 주소(`?story=&page=&level=` 등)는 파일 첫머리 주석 |
| 놀이 6가지 + 낱말 퀴즈 | `js/activities.js` | `startActivity` · `ACTS`{find · drag · rhythm · count · tapmany · sort · quiz} · `draggable` · `overlap` |
| 도감 데이터 → 이야기 모양 | `js/dex.js` | `dexStory` · `DEX` (화면은 engine.js 도감 구역) |
| 12-04 덧붙임(talk · order · feel · 낱말 · 내 그림 · 영어) | `js/extras.js` | `Xtra`: `EN` · `lines` · `word` · `feel` · `drawDialog` · `cutPaper` · `paint` · `endButtons` · `orderGame` · `talkCards` |
| 우리 아이 얼굴 넣기 | `js/face.js` · `css/face.css` | `Face`: `gate` · `open`(setup · `crop`) · `stylize` · `paint` · `paintPage` · `fill`(조사 맞춤 `{name}`) · 설명 docs/face.md |
| 그림 책장(테마 A · B · C, 내 방 → 책방 → 갈래) | `js/shelf2.js` · `css/shelf2.css` | `Shelf2`: `THEMES` · `LAYOUTS` · `home` · `shop` · `category` · `detail` · `show`(실패 시 engine `showShelf`) |
| 인물 동작 시트 재생 | `js/sprite.js` | `Sprite`: `attach` · `tick` · `set` · `LIFT` |
| 스티커북 | `js/stickers.js` | `Stickers`: `earn` · `pump` · `open` · `render` · `grab` · `SLOTS` |
| 효과음(WebAudio 합성) | `js/sfx.js` | `SFX`: `unlock` · `tone` · `noise` · `play(이름)` |
| 저장(localStorage `ksb.` · 녹음 IndexedDB) | `js/store.js` | `Store.get/set` · `Rec`(put · del) |
| 책째 받아 두기 | `js/offline.js` · `files.json` | `Offline`: `status` · `getAll` · `clear` |
| PWA 캐시 | `sw.js` · `manifest.webmanifest` | `VER`(저장 방식 바뀔 때만 올림) · `CORE` · `FRESH` |
| 화면 모양 전체 | `css/style.css` | — |
| 책장 목록(만든 파일 — 손대지 말 것) | `books/catalog.js` | `window.CATALOG` ← `tools/make_catalog.js` |
| 책 한 권 | `books/<id>/story.js` · `timings.js` · `art/` · `audio/` | `STORY({...})` · `TIMINGS(id, {...})`(make_timings 산출) · 형식 docs/story-format.md |
| 도감 책 | `books/creatures/dex.js` | `DEX({...})` |
| 엔진 시험 이야기(`?dev` 에서만 · 배포 제외) | `books/_demo/story.js` | — |
| 공통 음성(잘 자요 등) | `books/_common/audio/` | — |
| 책 그림 · 음성 · UI 그림 | `books/<id>/art/`(anim/ = 동작 장) · `books/<id>/audio/`(mp3 + 낱말 시각 json) · `art/ui/theme_A~C/` · `art/icon-*.png` | 그림 원본은 `C:/dev/_source/kkomjirak/art` |
| 배포(main 푸시 → Pages) | `.github/workflows/pages.yml` | check.js 가 '경고 0' 아니면 멈춤 · make_files.py → `_site` |
| 문서 | `docs/story-format.md` · `docs/face.md` · `docs/credits.md` · `docs/drafts/` | 이야기 형식 · 얼굴 넣기 · 출처 · 대본 초안 |

**`js/engine.js`(약 1460줄) 구역** — `// ── 이름 ──` 주석으로 나뉨
- 머리: `KS` · `STORY` · `TIMINGS` · `artSrc` · `audioSrc` · `h` / 설정: `S` · `LV` · `setLevel` · `applySettings` / 타이머: `later` · `every` · `clearTimers`
- 그림: `artEl` · `ph`(임시 그림) · `uiIco` · `figure` / 줄 시트: `makeSheet` · `playSheet` · `sheetRects` / 움직임: `runAnim` · `waterFx` · `sparkle` · `ring` · `toast` · `celebrate`
- 소리: `playClip` · `linesOf` · `recKey` · `recGet` · `getTimings` · `splitWords` · `lightWord` · `lightLine` / 말풍선: `say` · `placeBubble`
- 화면: `showScreen` · `modal` · `bigBtn` · `saveBtn` / 책장: `showShelf` · `showSettings`
- 열기 · 쪽: `loadBook` · `openStory` · `buildPage` · `goPage` · `actOf` · `autoRead` · `makeTextbox` · `tapProp` · `swapProp` · `applyDone`
- 넘김 그림: `rig` · `poseOf` · `animRig` · `endTurn` / 손가락 넘기기: `startDrag` · `moveDrag` · `endDrag` / 화살표 · 갈래: `refreshNav` · `renderChoice` · `goNext` · `goPrev`
- 도감: `dexPage` · `dexGrid` · `dexScene` · `dexEntry` · `dexMark` · `dexPick` / 끝: `showEnding` · `endModal` · `addStamp` / 잠자리: `setBed` · `bedFlow` · `goodnight`
- 녹음: `recTools` · `setupParentGate` · `rerender` / 입력: `setupInput` / 시작: `boot`

**도구(`tools/`)** — 파이썬은 `C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe`, 음성만 `C:/dev/_tools/tts/.venv/Scripts/python.exe`
- `node tools/check.js [책…]` 책 검사(쪽 · 놀이 · 수준 · catalog 일치, 끝줄 '경고 0') · `node tools/make_catalog.js` → books/catalog.js · `node tools/make_timings.js <책>` → timings.js
- `make_voice.py <책> [--only p03] [--force]` edge-tts 음성 + 낱말 시각 · `import_art.py [--force]` _source 그림 → .webp · `import_anim.py <책> <인물> <기본 그림>` 동작 시트 → art/anim
- `shrink_art.py` 그림 용량 줄이기 · `hollow_check.py` 속 빈 그림 찾기 · `make_files.py` → files.json · `face_hole.py`(+ `face_hole_slots.json`) 잠자는 숲속 얼굴 구멍 · `facing.js` 인물 보는 쪽 flip 고침 · `face_test.html` 얼굴 넣기 혼자 시험(`?view=setup|crop|styles`)
