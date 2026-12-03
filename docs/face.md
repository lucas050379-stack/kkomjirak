# 우리 아이 얼굴 넣기 (js/face.js · css/face.css)

동화의 주인공(공주님 · 왕자님) 얼굴 자리에 아이 사진 얼굴을 붙이는 기능. **AI 모델 없음 · 업로드 없음 · 손으로 맞춤.**

## 흐름
1. 얼굴 이야기(STORY 최상위에 `face` 가 있음)를 열면 첫 화면이 뜬다: **공주 / 왕자 카드 · 이름(안 써도 됨) · 사진**.
2. `📷 사진 찍기 · 고르기` = `<input type=file accept="image/*">` — 태블릿에선 카메라 · 앨범 중에 고름. 카메라 · 마이크 권한을 묻지 않음.
   사진 방향(EXIF)은 `createImageBitmap(..., {imageOrientation: 'from-image'})`, 안 되면 `<img>` 로 읽어 맞춤. 긴 변 1600px 로 줄여 둠.
3. 맞추기 화면: 사진 위 타원. 한 손가락 = 옮기기, 두 손가락 = 키우기 · 돌리기(마우스는 휠 = 키우기), `크기` · `돌리기` 슬라이더도 있음.
   점선 안내 = 눈 높이 · 두 눈 자리 · 턱 끝. 오른쪽에 **그림책 느낌 미리 보기**(바로바로 바뀜) · `그림 느낌` 3단계 · `테두리 선` 켜고 끄기.
4. `완성` → 그림책 느낌으로 바꾼 512×512 PNG(알파 있음)를 저장하고 첫 화면으로. `다시 찍기` = 사진 다시 고르기.
5. `시작` = 사진을 써서 읽기 · `사진 없이 시작`(건너뛰기) = 이번 읽기는 그려 둔 얼굴. 첫 화면의 `사진 지우기`(두 번 눌러야 지워짐)로 영영 지움.

그림책 느낌(`Face.stylize`): ① 줄였다 키워 살짝 뭉갬 ② 대비 낮추고 어두운 곳 띄움 → 따뜻하게(빨강 +, 파랑 −) → 이야기 피부색 `face.tint` 와 섞음(밝기를 따라가서 눈코입 그늘이 남음)
③ 채도 살짝 올림 ④ 가장자리가 흐린 타원 알파 ⑤ 얇은 테두리 선(`face.line` 색). 세기 0 약하게 · 1 보통(기본) · 2 강하게 = 뭉갬 · 섞기 · 채도가 같이 커짐.

## 개인 정보 — 이 기기 안에만
- 얼굴 PNG = 이 브라우저의 IndexedDB(`kkomjirak` › `rec`, 열쇠 `face/<이야기 id>`) — 엄마 아빠 녹음과 같은 곳(js/store.js 의 Rec).
- 주인공 · 이름 · 마지막 세기 = localStorage `ksb.face.<이야기 id>` (글을 바로 바꿔야 해서 동기 저장소에 둠).
- 어디로도 보내지 않음(네트워크 요청 없음). 원본 사진은 저장하지 않고 잘라 바꾼 얼굴만 남김. 브라우저 사이트 데이터를 지우면 같이 지워짐.
- 이야기마다 따로 저장(다른 이야기는 다시 고름).

## 이야기에 쓰는 법
```js
STORY({
  id: 'sleeping', title: '잠자는 숲속의 {hero}',
  face: { tint: '#f5c6a5', line: '#8a5a3c', princeVoice: 'InJoon' },   // 있으면 얼굴 이야기. tint = 그림책 피부색 · line = 테두리 선 색 · 왕자 대사 목소리
  names: { hero: '{name}' },                                           // 말풍선 이름표도 토큰
  pages: [{
    lines: [{ who: 'narr', t: '오늘은 {name}의 생일이에요.' }, { who: 'narr', t: '{name은} 탑에 올라갔어요.' }],
    props: [
      { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 50, y: 46, w: 16,
        face: { x: 50, y: 17, w: 30, rot: 0 } },                          // 얼굴 칸
    ],
  }],
});
```
- **글 토큰** — 이야기 어디의 글이든(제목 · lines · young · older · tap say · done say · choice q · names):
  - `{hero}` → `공주님` / `왕자님`
  - `{name}` → 아이 이름, 없으면 `공주님` / `왕자님`
  - 조사 토큰은 앞 낱말 받침을 보고 고름: `{name이}`(이/가) · `{name을}`(을/를) · `{name은}`(은/는) · `{name와}`(과/와) · `{name아}`(아/야, 부르는 말) · `{name이랑}`(이랑/랑).
    `{name가}` 처럼 받침 없는 쪽으로 써도 같음. `{hero이}` 도 됨. 부르는 말은 `공주님` 에는 안 붙음(`{name야}` → `민지야` · `민준아` · `공주님`).
  - 받침 없는 영문 이름 등은 받침 없음으로 봄. `으로/로` 는 아직 없음.
- **주인공 갈래 그림** — `img`(또는 `face` 등 어떤 값이든)를 `{ princess: …, prince: … }` 로 쓰면 고른 쪽 하나가 됨(따로 `heroImg` 필드는 안 만듦).
  공주 · 왕자 그림의 얼굴 자리가 다르면 `face: { princess: {x…}, prince: {x…} }`.
- **얼굴 칸** `face: { x, y, w, rot }` — 모두 **그 물건 그림 상자 기준 %**(가운데 기준):
  `x, y` = 그림 속 얼굴(이마~턱 타원)의 가운데 · `w` = 그림 속 얼굴 너비 · `rot` = 기울기(도, 시계 방향 +).
  저장 PNG 는 얼굴 타원이 너비 69% · 높이 90% 인 네모라, 붙일 때 너비 `w / 0.69` 로 놓음(그림 속 얼굴과 사진 얼굴 너비가 같아짐).
  사진이 없으면 아무것도 안 붙임 → 그려 둔 얼굴이 그대로 보임.
- 얼굴 칸 물건을 `done.swap` 으로 바꾸면 얼굴은 그대로 남음 → **바꾼 그림도 얼굴 자리가 같아야 함**(아니면 swap 하지 말고 쪽을 나눔).
- 갈래 보기 글(`choice.opts[].t`)에는 토큰을 넣지 않음(아기 수준이 `_c1.mp3` 를 읽음).

## 음성 — 미리 만든 음성은 이름을 못 말함
- `{name}` 이 든 줄의 mp3 는 **이름 대신 `공주님`** 으로 만든다(조사도 `공주님` 기준: `{name은}` → `공주님은`). 이름은 **글에만** 나오고,
  이름으로 듣고 싶으면 엄마 아빠 녹음(어른 모드, 줄마다)으로.
- 왕자를 고르면 토큰이 든 줄 · 주인공(`who: 'hero'`) 대사는 `<쪽>_<n>_prince.mp3`(`.json` 도)를 찾음 — `왕자님` 으로, 주인공 대사는 `face.princeVoice` 목소리로.
  말풍선(tap say · done say)도 같은 규칙: `<쪽>_<prop>_tap_prince.mp3` · `<쪽>_done_prince.mp3`. (엔진은 `Face.resolve` 가 줄에 붙인 `hs: '_prince'` 를 파일 이름 끝에 붙임.)
- **주인공 대사(`who: 'hero'`)에는 `{name}` 을 넣지 않음** — 자기 이름을 부를 일이 없게 씀.
- make_voice.py 할 일(아직 안 함): 토큰 줄은 `Face.fill(t, {hero:'princess', name:''})` 과 같은 규칙으로 바꿔 읽고, 같은 줄을 `prince` 로 한 번 더 `_prince` 파일로.
  낱말 빛내기: 음성은 `공주님`, 글은 `민지` 라 그 낱말만 안 빛남(나머지는 빛남).

## 그림 규칙 — 얼굴 쪽
- **주인공 얼굴은 정면 · 같은 크기 · 잔잔한 미소.** 고개 돌림 · 옆얼굴 · 크게 벌린 입 금지. 얼굴 타원(이마~턱) 안에 머리카락 · 손 · 소품이 덮이지 않게
  (앞머리는 이마 위까지, 왕관 · 머리띠는 머리 위). 얼굴 피부는 `face.tint` 가까운 단색 + 옅은 볼 터치 — 사진이 그 위를 덮음.
- 공주 · 왕자 그림은 몸 · 옷 · 머리 모양만 다르고 얼굴 자리 · 크기는 같게(그러면 face 칸 하나로 됨).
- **잠든 장면은 얼굴을 숨김**: 뒷모습 · 멀리 작게 · 이불을 코까지 덮고 옆으로 · 창밖에서 본 침대. 눈 감은 얼굴에 웃는 사진을 붙이지 않음.
  웃는 얼굴이 필요하면 **꿈 풍선** 물건(풍선 속에 웃는 주인공 얼굴, 그 자리에 face 칸).
- **얼굴이 크게 나오는 쪽은 기쁜 장면만** — 사진은 표정이 하나(미소)라 놀람 · 슬픔 · 졸음 장면에는 얼굴을 안 보이게 그리거나 주인공을 빼기.
- 물건 그림 상자 = 투명 PNG/WebP 전체. face 칸 %는 그 상자 기준이라 그림 여백을 바꾸면 칸도 다시 잼.

## 엔진 연결 — engine.js 에 넣을 다섯 줄(아직 안 넣음)
face.js 는 index.html 에서 store.js 다음에 읽음(`window.Face`). 아래 줄이 없으면 얼굴 이야기의 글에 `{name}` 이 그대로 보이고 갈래 그림은 임시 그림이 됨.
1. `openStory(id, pageId)` 맨 첫 줄:
   `if (window.Face && Face.gate(KS.stories, id, () => openStory(id, pageId))) return;`
   — 첫 화면을 띄우고, 끝나면 `KS.stories[id]` 를 토큰 · 갈래를 채운 사본으로 바꿔 끼운 뒤 다시 openStory(그땐 통과). 주소 `&face=0` = 첫 화면 없이.
2. `goPage` 의 `el.append(props);` 바로 다음:
   `if (window.Face) Face.paintPage(el, pg, st.id);`
3. `Narr.line` 의 음성 이름: `` name = `${pg.id}_${i + 1}${sufOf(pg, i)}${ln.hs || ''}` ``
4. `say()` 의 재생: `` playClip(audioSrc(cur.story.id, file + (o.hs || '')), o.t) ``(= books/<id>/audio/…)
5. 책장 제목(책등 · 오른쪽 표지 · 제목): `bookTitle(b)` = `Face.fill(b.title, b.id)` — 책장 목록(books/catalog.js)의 제목

(3 · 4 는 왕자 음성용 — 빼도 돌아가지만 왕자도 `공주님` 음성이 나옴.)

## API
| 함수 | 하는 일 |
|---|---|
| `Face.open(sid, onDone)` | 첫 화면 띄움. 끝나면 onDone(). `{ setPhoto(canvas), close() }` 돌려줌(setPhoto 는 시험용) |
| `Face.ready(sid)` | Promise<boolean> — 이번 읽기에 붙일 사진이 있나 |
| `Face.paint(container, slot, sid)` | container(position 있는 그림 상자) 안에 slot 자리로 사진 얼굴. 없으면 아무것도 안 함 |
| `Face.paintPage(pageEl, pg, sid)` | 쪽의 face 칸 물건마다 paint |
| `Face.fill(text, sid 또는 {hero, name})` | 글 토큰 채우기 |
| `Face.resolve(story, {hero, name})` | 이야기 전체를 채운 사본 |
| `Face.gate(stories, id, cont)` | 엔진 연결 1번 |
| `Face.stylize(raw512, lv, tint, line)` · `Face.save(sid, blob)` · `Face.remove(sid)` | 그림책 느낌 · 저장 · 지우기 |

## 시험
- `tools/face_test.html` — 캔버스로 그린 가짜 얼굴(실제 사진 안 씀). `?view=setup` 첫 화면 · `?view=crop` 맞추기 · `?view=styles` 세기 세 단계 + 그림 위에 붙이기.
  왼쪽 아래 = 조사 · 토큰 자체 검사 결과.
- 헤드리스 Edge 로 file:// 를 열면 IndexedDB 가 끝나지 않음(저장 · 읽기가 멈춤) — 실제 브라우저에선 됨. 그래서 `Face.save` 는 저장 전에 주소부터 바꿔 둠.

## 한계
- 손으로 맞춤(얼굴 찾기 없음). 사진의 표정 하나만 씀. 머리 모양 · 피부색 차이는 tint 섞기만큼만 맞음.
- `다시 보기`(끝 화면)도 openStory 라 첫 화면이 다시 뜸(주인공을 바꿀 수 있음).
- 그림 갈래(`{princess, prince}`)는 주인공 하나뿐 — 친구 · 동생 얼굴은 없음.
