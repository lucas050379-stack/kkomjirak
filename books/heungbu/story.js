// 1편 「흥부와 놀부」 — 3~8살용으로 순하게 다시 씀(놀부는 욕심쟁이지만 못되지 않고, 벌 대신 웃긴 소동 → 사과 → 화해).
// 형식: docs/story-format.md. 엔진에 더한 최상위 필드(읽어 주기 음성 전용, tools/make_voice.py 가 씀):
//   rate:  { 말하는이: '-10%' }  → edge-tts 말 빠르기(없으면 '+0%')
//   rateYoung: { 말하는이: '-20%' } → 아기 수준 글(young · 갈래 이름)의 빠르기(없으면 rate)
//   pitch: { 말하는이: '+20Hz' } → edge-tts 목소리 높이(없으면 '+0Hz')
// 엔진은 mp3 를 쓰므로 이 셋을 읽을 필요는 없음(브라우저 음성으로 대신 읽을 때만 참고).
// 수준 3가지: lines = 어린이(6~8살) · young = 아기(3~5살, 한 줄 · 소리 흉내말) · older = 스스로 읽기(9살~, 3~6줄).
// 놀이의 young · older = 그 수준에서 덮어쓸 값(얕게 합침). 끝의 p13 = 스스로 읽기만 보이는 낱말 퀴즈.
// rhythm 의 target(덧붙인 필드): 시트를 한 칸씩 넘길 prop id.
// 그림 이름 = books/heungbu/art/<이름>.webp · 생성 목록은 C:/dev/_source/kkomjirak/art/gen_heungbu.py
// 12-04 덧붙임(talk · order · feel · word · draw · en): docs/story-format.md 끝
STORY({
  cutin: { p06: 'cutin_treasure' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { nolbu_sorry: { dir: 'anim/nolbu_sorry', w: 0.991, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, nolbu_muddy: { dir: 'anim/nolbu_muddy', w: 0.987, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, nolbu_bandage: { dir: 'anim/nolbu_bandage', w: 1.045, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, heungbu_happy: { dir: 'anim/heungbu_happy', w: 0.983, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, heungbu_worried: { dir: 'anim/heungbu_worried', w: 1.004, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, swallow_ok: { dir: 'anim/swallow', w: 1.164, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, heungbu_idle: { dir: 'anim/heungbu', w: 1.497, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, nolbu_idle: { dir: 'anim/nolbu', w: 1.195, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // 12-04 sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'heungbu', title: '흥부와 놀부', cover: 'cover',
  intro: '착한 흥부가 다친 제비를 도와주면 무슨 일이?', category: '옛이야기', color: '#e0a24a',   // 책장(books/catalog.js, tools/make_catalog.js)
  voices: { narr: 'SunHi', heungbu: 'HyunsuMultilingual', nolbu: 'InJoon', swallow: 'SunHi', dokkaebi: 'SunHi', bee: 'SunHi' },
  rate: { narr: '-10%' },
  rateYoung: { narr: '-20%' },
  pitch: { swallow: '+20Hz', dokkaebi: '+12Hz', bee: '+30Hz' },
  names: { heungbu: '흥부', nolbu: '놀부', swallow: '제비', dokkaebi: '도깨비', bee: '꿀벌' },
  namesEn: { heungbu: 'Heungbu', nolbu: 'Nolbu', swallow: 'Swallow', dokkaebi: 'Goblin', bee: 'Bee' },
  talk: [
    { t: '너라면 다친 아기 제비를 보고 어떻게 했을까?', en: 'If you saw a hurt baby swallow, what would you do?' },
    { t: '놀부가 미안하다고 했을 때, 너라면 용서해 줬을까?', en: 'When Nolbu said sorry, would you forgive him?' },
    { t: '너는 무엇을 친구와 나누면 기분이 좋아?', en: 'What do you like to share with your friends?' },
  ],
  order: ['p01', 'p03', 'p08', 'p12'],   // 순서 맞히기(모든 수준에 보이는 큰 줄기 쪽)
  stickers: [   // 스티커북(docs/story-format.md '스티커')
    { id: 'swallow', img: 'swallow_ok', name: '아기 제비', how: 'activity:p02' },
    { id: 'gourd', img: 'gourd_open', name: '보물 박', how: 'activity:p06' },
    { id: 'heungbu', img: 'heungbu_happy', name: '흥부', how: 'finish' },
    { id: 'dokkaebi', img: 'dokkaebi', name: '꼬마 도깨비', how: 'quiz' },
  ],
  sheets: {
    swallow_fly: { img: 'swallow_fly', frames: 6, fps: 12 },        // 제비 날갯짓(고리)
    heungbu_saw: { img: 'heungbu_saw', frames: 6, fps: 10 },        // 흥부 부부 톱질(박자 놀이에서 한 번 누를 때 한 칸)
    dokkaebi_dance: { img: 'dokkaebi_dance', frames: 4, fps: 8 },   // 꼬마 도깨비 춤
  },
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'narr', t: '옛날 옛적, 흥부와 놀부 형제가 살았어요.', en: 'Long, long ago, there lived two brothers, Heungbu and Nolbu.' },
        { who: 'narr', t: '형 놀부는 커다란 기와집에 살았어요.', en: 'Big brother Nolbu lived in a large tile-roofed house.' },
        { who: 'narr', t: '동생 흥부는 작은 초가집에 살았지요.', en: 'Little brother Heungbu lived in a small straw-roofed house.' },
        { who: 'heungbu', t: '집은 작아도 웃음은 가득하단다!', en: 'Our house is small, but it is full of laughter!' },
      ],
      young: [{ who: 'narr', t: '흥부랑 놀부예요. 안녕!' }],
      older: [
        { who: 'narr', t: '옛날 옛적 어느 마을에 흥부와 놀부라는 형제가 살았어요.' },
        { who: 'narr', t: '형 놀부는 기와집에 살면서 곳간 가득 쌀을 쌓아 두었지요.' },
        { who: 'narr', t: '동생 흥부는 비가 새는 작은 초가집에서 아이들과 살았어요.' },
        { who: 'narr', t: '살림은 넉넉하지 않아도 흥부네 집엔 늘 웃음꽃이 피었답니다.' },
        { who: 'heungbu', t: '집은 작아도 웃음은 가득하단다!' },
      ],
      props: [
        { id: 'nolbu', img: 'nolbu_idle', x: 25, y: 46, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'hmph', say: { who: 'nolbu', t: '에헴! 쌀은 내가 다 먹을 거야.', en: 'Ahem! I will eat all the rice myself.' } } },
        { id: 'heungbu', img: 'heungbu_idle', x: 68, y: 45, w: 10, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'heungbu', t: '형님, 오늘도 좋은 날이에요!', en: 'Brother, it is a lovely day again!' } } },
        { id: 'kids', img: 'heungbu_kids', x: 85, y: 58, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '흥부네 아이들은 늘 깔깔 웃었어요.', en: 'Heungbu\'s children were always giggling, hee hee!' } } },
        { id: 'ricesacks', img: 'rice_sacks', x: 9, y: 58, w: 10, z: 1, idle: 'none', word: '쌀', wordEn: 'rice',
          tap: { anim: 'shake', sfx: 'pop', say: { who: 'narr', t: '놀부네 곳간엔 쌀이 산더미예요.', en: 'Nolbu\'s storehouse has mountains of rice.' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02',
      lines: [
        { who: 'narr', t: '봄이 오자 제비가 흥부네 처마에 왔어요.', en: 'In spring, swallows came to Heungbu\'s roof.' },
        { who: 'narr', t: '그런데 아기 제비가 둥지에서 툭 떨어졌어요!', en: 'But a baby swallow fell out of the nest, plop!' },
        { who: 'swallow', t: '짹짹, 다리가 아파요.', en: 'Tweet tweet, my leg hurts.' },
      ],
      young: [{ who: 'swallow', t: '짹짹! 아야, 아야!' }],
      older: [
        { who: 'narr', t: '따뜻한 봄바람이 불자 제비 한 쌍이 흥부네 처마 밑에 둥지를 틀었어요.' },
        { who: 'narr', t: '얼마 뒤 둥지 안에서 아기 제비들이 짹짹 노래하기 시작했지요.' },
        { who: 'narr', t: '그런데 어느 날, 날갯짓을 배우던 아기 제비가 그만 툭 떨어지고 말았어요!' },
        { who: 'swallow', t: '짹짹, 다리가 너무 아파요.' },
      ],
      props: [
        { id: 'swallow', img: 'swallow_hurt', x: 55, y: 57, w: 12, z: 3, idle: 'breathe', word: '제비', wordEn: 'swallow',   // 발 = 무대 68% — 스스로 읽기 글 상자(위 끝 73%)에 안 가림
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'swallow', t: '짹… 도와주세요.', en: 'Tweet… please help me.' } } },
        { id: 'nest', img: 'nest', x: 50, y: 16, w: 14, z: 2, idle: 'none', word: '둥지', wordEn: 'nest',
          tap: { anim: 'shake', sfx: 'chirp', say: { who: 'narr', t: '둥지에서 엄마 제비가 걱정하고 있어요.', en: 'Mama swallow is worried in the nest.' } } },
        { id: 'heungbu', img: 'heungbu_worried', flip: true, x: 79, y: 50, w: 15, z: 2, idle: 'breathe',
          tap: { anim: 'hop', say: { who: 'heungbu', t: '저런, 내가 고쳐 주마!', en: 'Oh dear, I will make you better!' } } },
      ],
      activity: { type: 'drag', item: 'bandage', target: 'swallow', from: [28, 61], land: [0.5, 0.86], hint: '붕대를 제비에게 가져가 보세요', hintEn: 'Bring the bandage to the swallow',   // 붕대는 마당 흙 위(흰 문 위는 안 보임) · 제비 다리에 내려앉음
                  young: { snap: 'big', from: [36, 61], w: 16, hint: '붕대를 쏙!', hintEn: 'Bandage, pop!' },
                  older: { snap: 'tight', from: [14, 62], w: 10, hint: '붕대를 제비 다리에 꼭 맞춰 놓아 보세요', hintEn: 'Put the bandage right on the swallow\'s leg' },
                  done: { swap: { swallow: 'swallow_ok' }, anim: { swallow: 'hop' }, sfx: 'chirp',
                          say: { who: 'heungbu', t: '이제 괜찮단다, 아가야.', en: 'You are all right now, little one.' } } },
    },
    {
      id: 'p03', bg: 'p03',
      lines: [
        { who: 'narr', t: '제비는 무럭무럭 자라 가을에 남쪽으로 갔어요.', en: 'The swallow grew big and flew south in autumn.' },
        { who: 'narr', t: '이듬해 봄, 제비가 다시 날아왔어요.', en: 'The next spring, the swallow came flying back.' },
        { who: 'swallow', t: '흥부 아저씨, 선물이에요! 심어 보세요.', en: 'Mister Heungbu, here is a gift! Please plant it.' },
      ],
      feel: { who: 'swallow', ans: 'happy', why: { t: '다리가 나아서 선물을 가져왔어요', en: 'Its leg got better, so it brought a gift.' } },
      young: [{ who: 'swallow', t: '짹짹! 박씨 선물!' }],
      older: [
        { who: 'narr', t: '흥부의 정성 덕분에 아기 제비는 다리가 낫고 무럭무럭 자랐어요.' },
        { who: 'narr', t: '찬 바람이 부는 가을이 되자 제비는 따뜻한 남쪽 나라로 떠났지요.' },
        { who: 'narr', t: '이듬해 봄, 하늘 저편에서 반가운 날갯짓 소리가 들려왔어요.' },
        { who: 'swallow', t: '흥부 아저씨, 고마워서 박씨를 물어 왔어요! 꼭 심어 보세요.' },
      ],
      props: [
        { id: 'swallow', img: 'swallow_seed', x: 46, y: 30, enter: [-10, 8], w: 14, z: 3, idle: 'bob', word: '제비', wordEn: 'swallow',
          tap: { anim: 'sheet:swallow_fly', sfx: 'flap', say: { who: 'swallow', t: '고마워요, 다리가 튼튼해졌어요!', en: 'Thank you, my leg is strong now!' } } },
        { id: 'seed', img: 'gourd_seed', x: 62, y: 66, w: 6, z: 3, idle: 'breathe', word: '씨앗', wordEn: 'seed',   // 땅에 놓인 씨앗 — 뜨지 않게
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '반짝반짝 빛나는 박씨예요.', en: 'It is a gourd seed, twinkle twinkle!' } } },
        { id: 'heungbu', img: 'heungbu_idle', x: 76, y: 50, w: 12, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'heungbu', t: '고맙구나, 제비야!', en: 'Thank you, little swallow!' } } },
      ],
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'narr', t: '흥부는 박씨를 담장 밑에 심었어요.', en: 'Heungbu planted the seed by the wall.' },
        { who: 'narr', t: '물을 주면 쑥쑥 자랄 거예요.', en: 'Give it water, and it will grow up, up, up!' },
      ],
      young: [{ who: 'narr', t: '쏴아쏴아! 물 주자!' }],
      older: [
        { who: 'narr', t: '흥부는 볕이 잘 드는 담장 밑에 박씨를 정성껏 심었어요.' },
        { who: 'narr', t: '아이들은 날마다 우물에서 물을 길어 와 새싹에게 나눠 주었지요.' },
        { who: 'narr', t: '물을 듬뿍 주면 넝쿨이 하루가 다르게 쑥쑥 뻗어 갈 거예요.' },
        { who: 'heungbu', t: '무럭무럭 자라거라, 우리 박아!' },
      ],
      props: [
        { id: 'vine', img: 'vine_small', x: 46, y: 58, w: 15, z: 2, idle: 'sway', word: '새싹', wordEn: 'sprout',
          tap: { anim: 'grow', say: { who: 'narr', t: '작은 새싹이 고개를 내밀었어요.', en: 'A tiny sprout peeked out.' } } },
        { id: 'can', img: 'watering_can', x: 53, y: 27, w: 12, z: 3, idle: 'bob' },   // 새싹 오른쪽 위 — 주둥이(왼쪽)가 새싹 바로 위(12-05 물 그림이 곧장 떨어지게)
        { id: 'heungbu', img: 'heungbu_idle', x: 87, y: 47, w: 10, z: 1, idle: 'breathe',
          tap: { anim: 'hop', say: { who: 'heungbu', t: '무럭무럭 자라라!', en: 'Grow big and strong!' } } },
      ],
      activity: { type: 'tapmany', target: 'can', pour: { to: 'vine' }, times: 6, meter: true,
                  water: { img: 'water_sprinkle', a: [0.5, 0], b: [0.5, 0.97], from: ['can', 0.25, 0.66], to: ['vine', 0.5, 0.2], down: true },   // 12-05 주둥이 → 새싹 hint: '물뿌리개를 톡톡 눌러 물을 주세요', hintEn: 'Tap, tap the watering can to give water',
                  young: { times: 3, hint: '톡톡! 물 주기', hintEn: 'Tap, tap! Water time' },
                  older: { times: 10 },
                  done: { swap: { vine: { img: 'vine_big', grow: true } }, sfx: 'sparkle',   // 흙 자리 그대로 아래에서 위로 자라 나옴
                          say: { who: 'narr', t: '박 넝쿨이 지붕까지 쑥쑥 올라갔어요!', en: 'The gourd vine grew all the way up to the roof!' } } },
    },
    {
      id: 'p05', bg: 'p05',
      lines: [
        { who: 'narr', t: '가을이 되자 지붕 위에 박이 열렸어요.', en: 'In autumn, gourds grew on the roof.' },
        { who: 'narr', t: '달님처럼 둥글고 커다란 박이에요.', en: 'They are big and round, like the moon.' },
        { who: 'narr', t: '하나, 둘… 박이 주렁주렁 열렸어요.', en: "One, two… so many gourds!" },
      ],
      young: [{ who: 'narr', t: '박이 몇 개? 하나, 둘…' }],
      older: [
        { who: 'narr', t: '넝쿨은 지붕을 타고 올라가 초가지붕을 초록 이불처럼 덮었어요.' },
        { who: 'narr', t: '가을이 깊어지자 보름달처럼 둥글고 탐스러운 박이 주렁주렁 열렸지요.' },
        { who: 'narr', t: '지붕 위에 열린 박은 모두 몇 개일까요? 하나하나 세어 보세요.' },
      ],
      props: [
        { id: 'gourd1', img: 'gourd_closed', x: 32, y: 30, w: 10, z: 2, idle: 'breathe', word: '박', wordEn: 'gourd',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '하나!', en: 'One!' } } },
        { id: 'gourd2', img: 'gourd_closed', x: 50, y: 24, w: 11, z: 2, idle: 'breathe', word: '박', wordEn: 'gourd',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '둘!', en: 'Two!' } } },
        { id: 'gourd3', img: 'gourd_closed', x: 68, y: 31, w: 9.5, z: 2, idle: 'breathe', word: '박', wordEn: 'gourd',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '셋!', en: 'Three!' } } },
      ],
      activity: { type: 'count', what: 'gourd', answer: 3, choices: [2, 3, 4], hint: '지붕 위 박을 세어 보세요', hintEn: 'Count the gourds on the roof',
                  young: { choices: [2, 3], hint: '박을 콕콕 세어 봐요', hintEn: 'Tap and count the gourds' },
                  older: { choices: [2, 3, 4, 5] },
                  done: { anim: { gourd1: 'bounce', gourd2: 'bounce', gourd3: 'bounce' }, sfx: 'sparkle',
                          say: { who: 'narr', t: '맞아요, 박이 세 개예요!', en: 'That\'s right, there are three gourds!' } } },
    },
    {
      id: 'p06', bg: 'p06',
      lines: [
        { who: 'narr', t: '흥부 부부는 커다란 박을 톱으로 켰어요.', en: 'Heungbu and his wife sawed the big gourd.' },
        { who: 'heungbu', t: '슬근슬근 톱질하세, 쓱싹쓱싹!', en: 'Back and forth we saw, saw, saw!' },
        { who: 'heungbu', t: '박아 박아 열려라, 무엇이 들었을까?', en: 'Gourd, gourd, open up! What is inside?' },
      ],
      young: [{ who: 'heungbu', t: '쓱싹쓱싹! 톱질해요.' }],
      older: [
        { who: 'narr', t: '흥부 부부는 잘 익은 박을 따서 마당에 내려놓고 마주 앉았어요.' },
        { who: 'narr', t: '둘은 커다란 톱을 마주 잡고 박을 켜기 시작했지요.' },
        { who: 'heungbu', t: '슬근슬근 톱질하세, 쓱싹쓱싹 톱질하세!' },
        { who: 'heungbu', t: '박아 박아 열려라, 무엇이 들었을까?' },
      ],
      props: [
        { id: 'sawing', img: 'heungbu_sawing', x: 50, y: 49.5, w: 40, z: 2, idle: 'none', word: '톱', wordEn: 'saw' },   // 발 = 71% — 글 상자 위
        { id: 'kids', img: 'heungbu_kids', x: 87, y: 62, w: 12, z: 3, idle: 'breathe',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '아이들도 노래를 따라 불러요.', en: 'The children sing along too.' } } },
      ],
      activity: { type: 'rhythm', beats: 8, bpm: 84, sheet: 'heungbu_saw', target: 'sawing', hint: '노래에 맞춰 톡톡 톱질해요', hintEn: 'Tap to saw along with the song',
                  young: { beats: 4, bpm: 70, loose: true, hint: '쓱싹쓱싹 톡톡!', hintEn: 'Saw, saw! Tap, tap!' },
                  older: { beats: 12, bpm: 96 },
                  done: { swap: { sawing: { img: 'gourd_open', w: 22 } }, anim: { sawing: 'sparkle' }, sfx: 'pop',
                          say: { who: 'narr', t: '쩍! 박이 활짝 열렸어요!', en: 'Crack! The gourd popped wide open!' } } },
    },
    {
      id: 'p07', bg: 'p07',
      lines: [
        { who: 'narr', t: '첫째 박에서 보물이 반짝반짝 쏟아졌어요!', en: 'Sparkly treasure poured out of the first gourd!' },
        { who: 'narr', t: '반짝이는 보물이 마당 여기저기로 굴러갔어요.', en: "Shiny treasures rolled all over the yard." },
      ],
      young: [{ who: 'narr', t: '반짝반짝! 보물 찾자!' }],
      older: [
        { who: 'narr', t: '드디어 첫째 박이 쩍 갈라지자 눈부신 빛이 쏟아져 나왔어요.' },
        { who: 'narr', t: '금화와 옥구슬, 노리개와 보물 상자가 마당 곳곳으로 굴러갔지요.' },
        { who: 'narr', t: '구석구석 숨어 버린 보물 네 개를 모두 찾아 보세요.' },
      ],
      props: [
        { id: 'gourd', img: 'gourd_open', x: 50, y: 50, w: 24, z: 1, idle: 'none', word: '박', wordEn: 'gourd',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'heungbu', t: '세상에, 보물이 가득하구나!', en: 'Wow, it is full of treasure!' } } },
      ],
      activity: { type: 'find', hint: '반짝이는 보물을 눌러 보세요', hintEn: 'Tap the sparkly treasures',
                  items: [
                    { img: 'treasure_coins', x: 20, y: 64, w: 9 },   // 땅 위 보물은 글 상자(위 끝 73%) 위에
                    { img: 'treasure_jade', x: 80, y: 30, w: 7 },
                    { img: 'treasure_norigae', x: 30, y: 26, w: 6 },
                    { img: 'treasure_box', x: 77, y: 62, w: 10 },
                  ],
                  young: { show: 2, glow: true, hint: '반짝반짝 보물을 콕!', hintEn: 'Twinkle, twinkle, tap the treasure!' },
                  older: { hint: '숨은 보물 네 개를 찾아 보세요', hintEn: 'Find the four hidden treasures', items: [   // 더 작고 구석에
                    { img: 'treasure_coins', x: 7, y: 67, w: 6 },
                    { img: 'treasure_jade', x: 88, y: 22, w: 5 },
                    { img: 'treasure_norigae', x: 24, y: 20, w: 4.5 },
                    { img: 'treasure_box', x: 93, y: 63, w: 7 },
                  ] },
                  done: { sfx: 'sparkle', say: { who: 'narr', t: '보물을 다 찾았어요! 정말 잘했어요.', en: 'You found all the treasure! Great job.' } } },
    },
    {
      id: 'p08', bg: 'p08',
      lines: [
        { who: 'narr', t: '둘째 박에서는 하얀 쌀이 펑펑!', en: 'From the second gourd, white rice went pop, pop!' },
        { who: 'narr', t: '셋째 박에서는 멋진 기와집이 뚝딱!', en: 'From the third gourd, a fine house appeared, ta-da!' },
        { who: 'heungbu', t: '이게 다 제비 덕분이구나!', en: 'This is all thanks to the swallow!' },
      ],
      young: [{ who: 'narr', t: '쌀이 펑펑! 집이 뚝딱!' }],
      older: [
        { who: 'narr', t: '둘째 박을 켜자 하얀 쌀이 폭포처럼 펑펑 쏟아져 나왔어요.' },
        { who: 'narr', t: '셋째 박에서는 번듯한 기와집이 뚝딱 솟아올랐지요.' },
        { who: 'heungbu', t: '이게 다 고마운 제비 덕분이구나!' },
      ],
      props: [
        { id: 'rice', img: 'rice_pile', x: 24, y: 70, w: 20, z: 2, idle: 'none', word: '쌀', wordEn: 'rice',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '쌀이 퐁퐁 쏟아져요.', en: 'Rice comes pouring out, pop pop!' } } },
        { id: 'house', img: 'house_new', x: 66, y: 44, w: 40, z: 1, idle: 'none', word: '집', wordEn: 'house',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'heungbu', t: '우리 가족이 살 새 집이야!', en: 'A new house for our family!' } } },
        { id: 'swallow', img: 'swallow_ok', x: 84, y: 18, enter: [112, 4], w: 9, z: 3, idle: 'breathe', word: '제비', wordEn: 'swallow',   // 가지에 앉음
          tap: { anim: 'sheet:swallow_fly', sfx: 'chirp', say: { who: 'swallow', t: '짹짹, 축하해요!', en: 'Tweet tweet, hooray for you!' } } },
      ],
      choice: { q: '흥부는 많은 쌀을 어떻게 할까요?', qEn: 'What should Heungbu do with all the rice?', opts: [
        { t: '이웃과 나눠 먹어요', en: 'Share it with the neighbors', go: 'p09a', icon: '🍚', img: 'card_p09a' },
        { t: '마을 잔치를 열어요', en: 'Have a village party', go: 'p09b', icon: '🥁', img: 'card_p09b' },
      ] },
    },
    {
      id: 'p09a', bg: 'p09a', next: 'p10',
      lines: [
        { who: 'narr', t: '흥부는 이웃집마다 쌀을 나눠 주었어요.', en: 'Heungbu shared rice with every neighbor.' },
        { who: 'heungbu', t: '배고픈 사람이 없어야지요!', en: 'Nobody should be hungry!' },
      ],
      young: [{ who: 'heungbu', t: '냠냠! 같이 먹어요.' }],
      older: [
        { who: 'narr', t: '흥부는 쌀을 자루에 담아 이웃집 대문을 하나하나 두드렸어요.' },
        { who: 'narr', t: '오랫동안 배를 곯던 이웃들은 고맙다며 흥부의 손을 꼭 잡았지요.' },
        { who: 'heungbu', t: '배고픈 사람이 하나도 없어야지요!' },
      ],
      props: [
        { id: 'neighbors', img: 'neighbors', x: 30, y: 62, enter: [-18, 62], w: 30, z: 2, idle: 'breathe',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '이웃들이 고맙다고 활짝 웃어요.', en: 'The neighbors smile big and say thank you.' } } },
        { id: 'ricebag', img: 'rice_bag', x: 62, y: 72, w: 10, z: 3, idle: 'none', word: '자루', wordEn: 'sack',
          tap: { anim: 'hop', sfx: 'pop', say: { who: 'narr', t: '쌀자루가 영차영차 옮겨져요.', en: 'Heave-ho, the rice sack is on its way.' } } },
        { id: 'heungbu', img: 'heungbu_happy', x: 78, y: 50, w: 11, z: 2, idle: 'breathe',   // 이웃보다 뒤 — 작게, 발은 그대로
          tap: { anim: 'hop', say: { who: 'heungbu', t: '나누니까 더 기쁘구나!', en: 'Sharing makes me even happier!' } } },
      ],
    },
    {
      id: 'p09b', bg: 'p09b', next: 'p10',
      lines: [
        { who: 'narr', t: '흥부는 온 마을에 떡 잔치를 열었어요.', en: 'Heungbu threw a rice cake party for the whole village.' },
        { who: 'heungbu', t: '모두 와서 맛있게 드세요!', en: 'Come, everyone, and enjoy!' },
      ],
      draw: { prop: 'tteok', ask: { t: '잔치에 내놓을 떡을 그려 볼까요?', en: 'Can you draw a rice cake for the party?' } },
      young: [{ who: 'narr', t: '둥둥! 떡 잔치예요.' }],
      older: [
        { who: 'narr', t: '흥부는 쌀로 떡을 쪄서 온 마을 사람들을 잔치에 불렀어요.' },
        { who: 'narr', t: '북소리가 둥둥 울리고, 아이들은 말랑한 떡을 들고 뛰어다녔지요.' },
        { who: 'heungbu', t: '모두 와서 배불리 드세요!' },
      ],
      props: [
        { id: 'tteok', img: 'tteok_plate', x: 40, y: 70, w: 16, z: 3, idle: 'none', word: '떡', wordEn: 'rice cake',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '말랑말랑 떡이 한가득이에요.', en: 'So many soft, squishy rice cakes!' } } },
        { id: 'drum', img: 'drum', x: 18, y: 64, w: 12, z: 2, idle: 'none', word: '북', wordEn: 'drum',
          tap: { anim: 'shake', sfx: 'drum', say: { who: 'narr', t: '둥둥! 신나는 북소리예요.', en: 'Boom boom! What a fun drum!' } } },
        { id: 'heungbu', img: 'heungbu_happy', x: 72, y: 50, w: 11, z: 2, idle: 'breathe',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'heungbu', t: '덩실덩실, 함께 춤춰요!', en: 'Let\'s all dance together!' } } },
      ],
    },
    {
      id: 'p10', bg: 'p10',
      lines: [
        { who: 'narr', t: '소문을 들은 놀부가 헐레벌떡 왔어요.', en: 'Nolbu heard the news and came running, huff puff!' },
        { who: 'nolbu', t: '나도 제비 다리를 고쳐 줘야지!', en: 'I will fix a swallow\'s leg too!' },
        { who: 'narr', t: '놀부는 멀쩡한 제비 다리에 붕대를 칭칭!', en: 'Nolbu wrapped a healthy swallow\'s leg, round and round!' },
        { who: 'swallow', t: '짹? 저는 하나도 안 아픈데요?', en: 'Tweet? But I am not hurt at all!' },
      ],
      young: [{ who: 'narr', t: '칭칭칭! 붕대가 많아요.' }],
      older: [
        { who: 'narr', t: '흥부가 부자가 됐다는 소문은 놀부의 귀에도 들어갔어요.' },
        { who: 'narr', t: '샘이 난 놀부는 헐레벌떡 제비를 찾아 나섰지요.' },
        { who: 'nolbu', t: '나도 제비 다리를 고쳐 주고 보물을 받아야지!' },
        { who: 'narr', t: '놀부는 멀쩡한 제비 다리에 붕대를 칭칭 감고 또 감았어요.' },
        { who: 'swallow', t: '짹? 저는 하나도 안 아픈데요?' },
      ],
      props: [
        { id: 'nolbu', img: 'nolbu_bandage', x: 36, y: 48, enter: [-14, 48], w: 19, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'hmph', say: { who: 'nolbu', t: '보물아, 나한테도 와라!', en: 'Treasure, come to me too!' } } },
        { id: 'swallow', img: 'swallow_wrapped', x: 64, y: 49, w: 9, z: 3, idle: 'breathe', word: '제비', wordEn: 'swallow',   // 놀부보다 작게 · 땅에 섬
          tap: { anim: 'spin', sfx: 'chirp', say: { who: 'swallow', t: '붕대가 너무 많아요, 짹!', en: 'Too many bandages, tweet!' } } },
      ],
    },
    {
      id: 'p11', bg: 'p11',
      lines: [
        { who: 'narr', t: '놀부도 지붕 위 박을 톱으로 켰어요. 펑!', en: 'Nolbu sawed the gourd from his roof too. Pop!' },
        { who: 'narr', t: '꼬마 도깨비들이 춤추며 튀어나왔어요.', en: 'Little goblins jumped out, dancing!' },
        { who: 'narr', t: '진흙이 철퍽, 꿀벌이 윙윙!', en: 'Mud went splat, and bees went buzz!' },
        { who: 'nolbu', t: '아이고, 이게 다 뭐야!', en: 'Oh no, what is all this?!' },
      ],
      feel: { who: 'nolbu', ans: 'surprised', why: { t: '보물 대신 도깨비랑 진흙이 나왔어요', en: 'Goblins and mud came out instead of treasure.' } },
      young: [{ who: 'narr', t: '펑! 철퍽! 윙윙!' }],
      older: [
        { who: 'narr', t: '가을이 되자 놀부네 지붕에도 박이 열려, 놀부는 신이 나서 톱을 들었어요.' },
        { who: 'narr', t: '그런데 박이 펑 갈라지자 꼬마 도깨비들이 방망이를 흔들며 튀어나왔지요.' },
        { who: 'narr', t: '진흙이 철퍽철퍽 튀고, 꿀벌 떼가 윙윙 마당을 날아다녔어요.' },
        { who: 'nolbu', t: '아이고, 이게 다 뭐야! 내 보물은 어디 갔어?' },
      ],
      props: [
        { id: 'dokkaebi', img: 'dokkaebi', x: 30, y: 50, w: 16, z: 3, idle: 'bob', word: '도깨비', wordEn: 'goblin',
          tap: { anim: 'sheet:dokkaebi_dance', sfx: 'giggle', say: { who: 'dokkaebi', t: '방망이 뚝딱, 신난다!', en: 'Bonk goes my club, what fun!' } } },
        { id: 'mud', img: 'mud_splash', x: 46, y: 64, w: 22, z: 1, idle: 'none', word: '진흙', wordEn: 'mud',
          tap: { anim: 'shake', sfx: 'splash', say: { who: 'narr', t: '철퍽철퍽, 온통 진흙이에요.', en: 'Splat, splat, mud everywhere!' } } },
        { id: 'bees', img: 'bees', x: 76, y: 26, enter: [112, 10], w: 14, z: 3, idle: 'bob', word: '꿀벌', wordEn: 'bee',
          tap: { anim: 'fly', to: [60, 20], sfx: 'buzz', say: { who: 'bee', t: '윙윙, 꿀 찾으러 가요!', en: 'Buzz buzz, off to find honey!' } } },
        { id: 'nolbu', img: 'nolbu_muddy', x: 58, y: 46, w: 16, z: 2, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'splash', say: { who: 'nolbu', t: '에퉤퉤, 입에 진흙이 들어갔어!', en: 'Ptooey! I got mud in my mouth!' } } },
        { id: 'gourd', img: 'gourd_broken', x: 14, y: 57, w: 12, z: 1, idle: 'none',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '놀부의 박은 텅 비어 버렸어요.', en: 'Nolbu\'s gourd is all empty.' } } },
      ],
    },
    {
      id: 'p12', bg: 'p12',   // 다음 = p13(스스로 읽기만) — 다른 수준에선 p13 을 건너뛰어 끝
      lines: [
        { who: 'narr', t: '흥부가 달려와 형을 씻겨 주었어요. 놀부는 부끄러워 고개를 푹 숙였어요.', en: 'Heungbu ran over and washed his brother clean. Nolbu hung his head in shame.' },
        { who: 'nolbu', t: '흥부야, 내가 욕심을 부렸구나. 미안하다.', en: 'Heungbu, I was greedy. I am sorry.' },
        { who: 'heungbu', t: '형님, 우리 함께 나누며 살아요!', en: 'Brother, let\'s live together and share!' },
        { who: 'narr', t: '두 형제는 사이좋게 오래오래 행복했대요.', en: 'And the two brothers lived happily ever after.' },
      ],
      feel: { who: 'nolbu', ans: 'sad', why: { t: '욕심부린 게 미안해서 그래요', en: 'He feels sorry for being greedy.' } },
      young: [{ who: 'narr', t: '토닥토닥. 사이좋게!' }],
      older: [
        { who: 'narr', t: '소식을 들은 흥부는 한달음에 달려와 형을 깨끗이 씻겨 주었어요.' },
        { who: 'nolbu', t: '흥부야, 내가 욕심을 부렸구나. 정말 미안하다.' },
        { who: 'heungbu', t: '괜찮아요, 형님. 이제 우리 함께 나누며 살아요!' },
        { who: 'narr', t: '그 뒤로 두 형제는 서로 돕고 나누며 오래오래 행복하게 살았대요.' },
      ],
      props: [
        { id: 'nolbu', img: 'nolbu_sorry', x: 34, y: 46, w: 15, z: 2, idle: 'breathe',
          tap: { anim: 'hop', say: { who: 'nolbu', t: '이제 쌀도 웃음도 나눠 먹자!', en: 'Now let\'s share our rice and our smiles!' } } },
        { id: 'heungbu', img: 'heungbu_happy', x: 62, y: 46, enter: [112, 46], w: 13, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'heungbu', t: '형님, 정말 좋아요!', en: 'Brother, I am so happy!' } } },
        { id: 'swallow', img: 'swallow_ok', x: 80, y: 20, w: 10, z: 3, idle: 'breathe', word: '제비', wordEn: 'swallow',   // 지붕에 앉음
          tap: { anim: 'sheet:swallow_fly', sfx: 'chirp', say: { who: 'swallow', t: '짹짹, 모두 행복하세요!', en: 'Tweet tweet, be happy, everyone!' } } },
      ],
    },
    {
      id: 'p13', bg: 'p12', level: 'older', next: 'end',   // 낱말 퀴즈(스스로 읽기만)
      lines: [{ who: 'narr', t: '이야기 속 낱말 퀴즈! 알맞은 뜻을 골라 보세요.' }],
      quiz: [
        { q: '‘처마’는 무엇일까요?', opts: ['지붕 끝이 벽 밖으로 나온 부분', '불을 때는 부엌 아궁이', '집 앞의 넓은 마당'], answer: 0,
          explain: '처마는 지붕 끝이 벽 밖으로 쑥 나온 곳이에요. 제비는 그 밑에 둥지를 틀었지요.' },
        { q: '‘박씨’는 무엇일까요?', opts: ['박으로 만든 바가지', '쌀을 담는 자루', '심으면 박이 자라는 씨앗'], answer: 2,
          explain: '박씨는 박의 씨앗이에요. 제비가 고마운 마음으로 흥부에게 물어다 주었지요.' },
        { q: '‘톱질’은 무엇을 하는 걸까요?', opts: ['바늘로 옷을 꿰매는 것', '톱을 밀고 당겨 무언가를 써는 것', '빗자루로 마당을 쓰는 것'], answer: 1,
          explain: '톱질은 톱을 앞뒤로 밀고 당겨 써는 일이에요. 흥부 부부는 슬근슬근 박을 켰어요.' },
        { q: '‘기와집’의 지붕은 무엇으로 덮을까요?', opts: ['볏짚을 엮은 이엉', '흙을 구워 만든 기와', '넓은 나뭇잎'], answer: 1,
          explain: '기와집은 흙을 구워 만든 기와로 지붕을 덮어요. 볏짚으로 덮은 집은 초가집이에요.' },
      ],
    },
  ],
});
