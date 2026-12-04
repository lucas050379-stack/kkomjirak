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
