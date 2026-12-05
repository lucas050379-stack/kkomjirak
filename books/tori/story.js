// 4편 「아기 여우 토리의 첫 모험」 — 창작(시리즈 1화). 엄마 생일 선물(빛깔 고운 산딸기)을 찾아 처음으로 언덕 너머에 다녀오는 이야기.
// 토리: 호기심 많은 아기 여우 · 궁금하면 코부터 킁킁 · 고마우면 꼬리를 살랑살랑 · 말버릇 "킁킁, 궁금해 궁금해!"
// 친구: 고슴도치 도담이(느긋 · 도토리 모으기) · 다람쥐 쪼르(재빠름 · 나무 위에서 길 봐 줌) · 오리 뒤뚱이(개울 지킴이 · 꽥 박자).
// 형식: docs/story-format.md · 최상위 rate · rateYoung · pitch 는 tools/make_voice.py 전용(books/heungbu/story.js 머리말 참고).
// 수준: lines = 어린이 · young = 아기(한 줄 · 소리 흉내말) · older = 스스로 읽기(3~6줄). 끝의 p13 = 스스로 읽기만 보이는 낱말 퀴즈.
// 갈래: p04 꽃길(p05a) · 개울길(p05b) → 둘 다 p06 징검다리에서 다시 만남.
// 그림 이름 = books/tori/art/<이름>.webp · 생성 목록은 C:/dev/_source/kkomjirak/art/gen_tori.py
// 12-04 덧붙임(docs/story-format.md 끝): namesEn · en · qEn · hintEn · word/wordEn · feel · draw · talk · order
STORY({
  cutin: { p06: 'cutin_tori', p08: 'cutin_friends' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { tori_gift: { dir: 'anim/tori_gift', w: 0.996, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, tori_happy: { dir: 'anim/tori_happy', w: 1.027, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, tori_rain: { dir: 'anim/tori_rain', w: 0.991, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, tori_lost: { dir: 'anim/tori_lost', w: 1.001, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, tori_flower: { dir: 'anim/tori_flower', w: 1.007, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, squirrel: { dir: 'anim/tsquirrel', w: 1.044, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, mom_idle: { dir: 'anim/mom', w: 1.236, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 }, act: { n: 4, fps: 8, once: 1 } } }, hedgehog: { dir: 'anim/hedgehog', w: 1.091, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, duck: { dir: 'anim/duck', w: 1.137, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, tori_idle: { dir: 'anim/tori', w: 1.134, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // 12-04 sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'tori', title: '아기 여우 토리의 첫 모험', cover: 'cover',
  intro: '엄마 생일 선물을 찾아 언덕 너머로 첫 모험', category: '동물 친구', color: '#f08a4b',   // 책장(books/catalog.js, tools/make_catalog.js)
  voices: { narr: 'SunHi', tori: 'SunHi', mom: 'SunHi', hedgehog: 'InJoon', squirrel: 'SunHi', duck: 'InJoon' },
  rate: { narr: '-10%', mom: '-8%' },
  rateYoung: { narr: '-20%', tori: '-10%' },
  pitch: { tori: '+30Hz', mom: '-6Hz', hedgehog: '+10Hz', squirrel: '+45Hz', duck: '+28Hz' },
  names: { tori: '토리', mom: '엄마 여우', hedgehog: '도담이', squirrel: '쪼르', duck: '뒤뚱이' },
  namesEn: { tori: 'Tori', mom: 'Mama Fox', hedgehog: 'Dodam', squirrel: 'Zipper', duck: 'Waddles' },
  talk: [
    { t: '너라면 엄마 생일 선물로 무엇을 찾으러 갔을까?', en: 'If it were you, what would you look for as a birthday gift for Mom?' },
    { t: '꽃길과 개울길 중에 너는 어느 길로 가고 싶어? 왜?', en: 'The flower path or the stream path — which one would you take? Why?' },
    { t: '토리처럼 처음 혼자 해 본 일이 있니? 그때 기분이 어땠어?', en: 'Have you ever done something on your own for the first time, like Tori? How did it feel?' },
  ],
  order: ['p01', 'p03', 'p07', 'p11'],
  stickers: [   // 스티커북(docs/story-format.md '스티커')
    { id: 'hedgehog', img: 'hedgehog', name: '도담이', how: 'activity:p03' },
    { id: 'umbrella', img: 'leaf_umbrella', name: '나뭇잎 우산', how: 'activity:p09' },
    { id: 'tori', img: 'tori_gift', name: '토리', how: 'finish' },
    { id: 'moon', img: 'moon', name: '달님', how: 'level:young' },
  ],
  sheets: {
    tori_hop: { img: 'tori_hop', frames: 6, fps: 12 },            // 토리 폴짝 뛰기(징검다리 박자 놀이에서 한 번 누를 때 한 칸)
    squirrel_jump: { img: 'squirrel_jump', frames: 4, fps: 10 },  // 쪼르 가지에서 뛰어내리기
  },
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'narr', t: '깊은 숲속 작은 굴에 아기 여우 토리가 살았어요.', en: 'Deep in the forest, in a little den, lived a baby fox named Tori.' },
        { who: 'narr', t: '토리는 궁금한 게 생기면 코부터 킁킁거려요.', en: "Whenever Tori wonders about something, Tori's nose goes sniff, sniff first." },
        { who: 'tori', t: '킁킁, 궁금해 궁금해!', en: 'Sniff, sniff! I wonder, I wonder!' },
      ],
      young: [{ who: 'tori', t: '킁킁! 나는 토리야.' }],
      older: [
        { who: 'narr', t: '깊고 깊은 숲속, 커다란 참나무 뿌리 밑 작은 굴에 아기 여우 토리가 살았어요.' },
        { who: 'narr', t: '토리는 귀가 쫑긋, 꼬리가 복슬복슬한 호기심 대장이에요.' },
        { who: 'narr', t: '처음 보는 것이 있으면 언제나 코부터 킁킁 대 보지요.' },
        { who: 'tori', t: '킁킁, 궁금해 궁금해! 저건 뭘까?' },
      ],
      props: [
        { id: 'tori', img: 'tori_idle', x: 40, y: 54, flip: true, w: 16, z: 3, idle: 'breathe', word: '여우', wordEn: 'fox',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '킁킁, 궁금해 궁금해!', en: 'Sniff, sniff! I wonder, I wonder!' } } },
        { id: 'mom', img: 'mom_idle', x: 68, y: 50, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', say: { who: 'mom', t: '우리 토리, 오늘은 뭐가 궁금할까?', en: 'My little Tori, what will you wonder about today?' } } },
        { id: 'butterfly', img: 'butterfly', x: 22, y: 22, w: 8, z: 4, idle: 'bob', word: '나비', wordEn: 'butterfly',
          tap: { anim: 'fly', to: [36, 12], sfx: 'flap', say: { who: 'narr', t: '팔랑팔랑, 나비가 토리를 불러요.', en: 'Flutter, flutter! A butterfly calls to Tori.' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02',
      lines: [
        { who: 'narr', t: '내일은 엄마 생일이에요.', en: "Tomorrow is Mom's birthday." },
        { who: 'tori', t: '엄마, 언덕 너머에 가서 선물을 찾아올래요!', en: "Mom, I'm going over the hill to find a present!" },
        { who: 'mom', t: '해 지기 전에 꼭 돌아오렴. 조심해서 다녀와.', en: 'Be back before the sun goes down. Be careful!' },
      ],
      young: [{ who: 'tori', t: '엄마, 다녀올게요!' }],
      older: [
        { who: 'narr', t: '내일은 엄마 여우의 생일이에요. 토리는 몰래 선물을 준비하고 싶었어요.' },
        { who: 'narr', t: '언덕 너머 덤불에는 알록달록 산딸기가 열린다는 이야기를 들었거든요.' },
        { who: 'tori', t: '엄마, 언덕 너머에 혼자 다녀와도 돼요? 꼭 찾고 싶은 게 있어요!' },
        { who: 'mom', t: '해 지기 전에 꼭 돌아오렴. 길을 잃으면 큰 참나무를 찾으면 된단다.' },
      ],
      props: [
        { id: 'tori', img: 'tori_idle', x: 36, y: 54, flip: true, w: 16, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '선물은 비밀이에요, 쉿!', en: "The present is a secret. Shh!" } } },
        { id: 'mom', img: 'mom_idle', x: 64, y: 50, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', say: { who: 'mom', t: '이 바구니를 가지고 가렴.', en: 'Take this basket with you.' } } },
        { id: 'basket', img: 'basket', x: 50, y: 58, w: 9, z: 4, idle: 'bob', word: '바구니', wordEn: 'basket',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '엄마가 작은 바구니를 챙겨 주었어요.', en: 'Mom gave Tori a little basket.' } } },
      ],
      feel: { who: 'tori', ans: 'happy', why: { t: '엄마 선물을 찾으러 가서 설레요', en: 'Tori is excited to find a present for Mom.' } },
    },
    {
      id: 'p03', bg: 'p03',
      lines: [
        { who: 'narr', t: '언덕 위에서 고슴도치 도담이를 만났어요.', en: 'On top of the hill, Tori met Dodam the hedgehog.' },
        { who: 'hedgehog', t: '안녕, 도토리를 같이 세어 줄래?', en: 'Hi! Will you help me count my acorns?' },
        { who: 'narr', t: '하나, 둘… 도토리가 데굴데굴 많기도 해요.', en: "One, two… so many acorns rolling around!" },
      ],
      young: [{ who: 'narr', t: '도토리 몇 개? 하나, 둘…' }],
      older: [
        { who: 'narr', t: '영차영차 언덕을 오르자 고슴도치 도담이가 도토리를 모으고 있었어요.' },
        { who: 'hedgehog', t: '안녕, 나는 도담이야. 겨울에 먹을 도토리를 모으는 중이야.' },
        { who: 'tori', t: '킁킁, 궁금해 궁금해! 도토리가 모두 몇 개야?' },
        { who: 'narr', t: '언덕 위에 흩어진 도토리를 하나하나 세어 보세요.' },
      ],
      props: [
        { id: 'hedgehog', img: 'hedgehog', x: 78, y: 54, w: 14, z: 2, idle: 'breathe', word: '고슴도치', wordEn: 'hedgehog',
          tap: { anim: 'wiggle', sfx: 'giggle', say: { who: 'hedgehog', t: '내 가시는 하나도 안 따가워.', en: "My spikes don't hurt one bit." } } },
        { id: 'acorn1', img: 'acorn', x: 20, y: 38, w: 6, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '하나!', en: 'One!' } } },
        { id: 'acorn2', img: 'acorn', x: 34, y: 30, w: 6, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '둘!', en: 'Two!' } } },
        { id: 'acorn3', img: 'acorn', x: 48, y: 40, w: 6, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '셋!', en: 'Three!' } } },
        { id: 'acorn4', img: 'acorn', x: 60, y: 28, w: 6, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '넷!', en: 'Four!' } } },
        { id: 'acorn5', img: 'acorn', x: 40, y: 54, w: 6, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '다섯!', en: 'Five!' } } },
      ],
      activity: { type: 'count', what: 'acorn', answer: 5, choices: [4, 5, 6], hint: '언덕 위 도토리를 세어 보세요', hintEn: 'Count the acorns on the hill.',
                  young: { choices: [4, 5], hint: '도토리를 콕콕 세어 봐요', hintEn: 'Tap and count the acorns!' },
                  older: { choices: [3, 4, 5, 6, 7] },
                  done: { anim: { acorn1: 'bounce', acorn2: 'bounce', acorn3: 'bounce', acorn4: 'bounce', acorn5: 'bounce', hedgehog: 'hop' }, sfx: 'sparkle',
                          say: { who: 'hedgehog', t: '맞아, 다섯 개야! 고마워, 토리야.', en: "That's right, five! Thank you, Tori." } } },
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'hedgehog', t: '엄마 선물? 달콤한 산딸기가 최고야! 개울 건너에 있어.', en: "A gift for Mom? Sweet berries are the best! They’re across the stream." },
        { who: 'narr', t: '길이 두 갈래로 나뉘었어요.', en: 'The path split into two.' },
        { who: 'tori', t: '어느 길로 갈까?', en: 'Which way should I go?' },
      ],
      young: [{ who: 'tori', t: '꽃길? 개울길?' }],
      older: [
        { who: 'hedgehog', t: '산딸기 덤불은 개울 건너에 있어. 어느 길로 가도 개울에 닿을 거야.' },
        { who: 'narr', t: '언덕을 내려가자 길이 두 갈래로 나뉘었어요.' },
        { who: 'narr', t: '한쪽은 꽃이 활짝 핀 꽃길, 다른 쪽은 졸졸 물소리가 나는 개울길이에요.' },
        { who: 'tori', t: '킁킁, 둘 다 궁금해! 어느 길로 가 볼까?' },
      ],
      props: [
        { id: 'tori', img: 'tori_idle', x: 50, y: 52, enter: [110, 56], w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'tori', t: '이쪽? 저쪽? 다 궁금해!', en: 'This way? That way? I wonder about both!' } } },
        { id: 'signflower', img: 'flowers', x: 20, y: 44, w: 16, z: 2, idle: 'sway', word: '꽃', wordEn: 'flower',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '꽃길에서 달콤한 냄새가 나요.', en: 'Something smells sweet on the flower path.' } } },
        { id: 'signstream', img: 'reeds', x: 82, y: 44, w: 14, z: 2, idle: 'sway', word: '갈대', wordEn: 'reeds',
          tap: { anim: 'wiggle', sfx: 'splash', say: { who: 'narr', t: '개울길에서 졸졸 물소리가 들려요.', en: 'Trickle, trickle! Water sounds come from the stream path.' } } },
      ],
      choice: { q: '토리는 어느 길로 갈까요?', qEn: 'Which way should Tori go?', opts: [
        { t: '꽃이 핀 꽃길로 가요', en: 'Take the flower path', go: 'p05a', icon: '🌼', img: 'card_p05a' },
        { t: '졸졸 개울길로 가요', en: 'Take the trickly stream path', go: 'p05b', icon: '💧', img: 'card_p05b' },
      ] },
    },
    {
      id: 'p05a', bg: 'p05a', next: 'p06',
      lines: [
        { who: 'narr', t: '꽃길에는 꽃이 알록달록 피어 있었어요.', en: 'The flower path was full of colorful flowers.' },
        { who: 'tori', t: '킁킁, 좋은 냄새! 엄마 꽃도 하나 꺾을래.', en: "Sniff, sniff, how nice! I'll pick a flower for Mom, too." },
        { who: 'narr', t: '꽃길 끝에서 졸졸 개울 소리가 들려요.', en: 'At the end of the path, a stream went trickle, trickle.' },
      ],
      young: [{ who: 'tori', t: '킁킁! 꽃 냄새 좋다.' }],
      older: [
        { who: 'narr', t: '꽃길에는 노랑, 분홍, 하양 꽃들이 바람에 살랑살랑 춤추고 있었어요.' },
        { who: 'narr', t: '꿀벌은 윙윙 노래하고, 나비는 토리 코끝에 살짝 앉았다 날아갔지요.' },
        { who: 'tori', t: '킁킁, 정말 좋은 냄새! 엄마 줄 꽃도 한 송이 꺾어 가야지.' },
        { who: 'narr', t: '꽃길이 끝나는 곳에서 졸졸 개울 소리가 들려왔어요.' },
      ],
      props: [
        { id: 'tori', img: 'tori_flower', x: 46, y: 52, enter: [110, 56], w: 16, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '엄마가 좋아하겠지?', en: 'Mom will love it, right?' } } },
        { id: 'flowers', img: 'flowers', x: 20, y: 46, w: 18, z: 2, idle: 'sway', word: '꽃', wordEn: 'flower',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '꽃들이 살랑살랑 인사해요.', en: 'The flowers sway and say hello.' } } },
        { id: 'bee', img: 'bee', x: 72, y: 24, enter: [110, 10], w: 7, z: 4, idle: 'bob', word: '꿀벌', wordEn: 'bee',
          tap: { anim: 'fly', to: [84, 16], sfx: 'buzz', say: { who: 'narr', t: '윙윙, 꿀벌이 꿀을 모아요.', en: 'Buzz, buzz! The bee is gathering honey.' } } },
        { id: 'butterfly', img: 'butterfly', x: 32, y: 20, w: 7, z: 4, idle: 'bob', word: '나비', wordEn: 'butterfly',
          tap: { anim: 'fly', to: [50, 12], sfx: 'flap', say: { who: 'narr', t: '팔랑팔랑, 나비가 길을 알려 줘요.', en: 'Flutter, flutter! The butterfly shows the way.' } } },
      ],
    },
    {
      id: 'p05b', bg: 'p05b', next: 'p06',
      lines: [
        { who: 'narr', t: '개울가에서 오리 뒤뚱이를 만났어요.', en: 'By the stream, Tori met Waddles the duck.' },
        { who: 'duck', t: '꽥! 징검돌 하나가 굴러갔어. 같이 놓아 줄래?', en: 'Quack! One of my stepping stones rolled away. Will you help me put it back?' },
      ],
      young: [{ who: 'duck', t: '꽥꽥! 돌을 놓아 줘.' }],
      older: [
        { who: 'narr', t: '개울길을 따라가자 맑은 물이 졸졸 흐르는 개울이 나왔어요.' },
        { who: 'narr', t: '개울가에서는 오리 뒤뚱이가 엉덩이를 씰룩씰룩 흔들고 있었지요.' },
        { who: 'duck', t: '꽥! 어젯밤 물살에 징검돌 하나가 굴러가 버렸어.' },
        { who: 'tori', t: '내가 도와줄게! 빈자리에 돌을 놓으면 되지?' },
      ],
      props: [
        { id: 'duck', img: 'duck', x: 78, y: 52, w: 14, z: 3, idle: 'bob', word: '오리', wordEn: 'duck',
          tap: { anim: 'wiggle', sfx: 'splash', say: { who: 'duck', t: '꽥꽥, 나는 개울 지킴이야!', en: 'Quack, quack! I guard the stream!' } } },
        { id: 'gap', img: 'stone_gap', x: 50, y: 66, w: 12, z: 2, idle: 'none' },
        { id: 'tori', img: 'tori_idle', x: 22, y: 50, enter: [-10, 52], flip: true, w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'hop', say: { who: 'tori', t: '영차, 내가 해 볼게!', en: 'Heave-ho! Let me try!' } } },
      ],
      activity: { type: 'drag', item: 'stone', target: 'gap', from: [30, 30], hint: '돌을 개울 빈자리에 놓아 보세요', hintEn: 'Put the stone in the empty spot in the stream.',
                  young: { snap: 'big', w: 14, hint: '돌을 쏙!', hintEn: 'Pop the stone in!' },
                  older: { snap: 'tight', from: [12, 24], w: 9, hint: '돌을 빈자리에 꼭 맞춰 놓아 보세요', hintEn: 'Fit the stone right into the empty spot.' },
                  done: { swap: { gap: { img: 'stone', w: 'item' } }, anim: { duck: 'hop' }, sfx: 'splash',   // 12-04: 끌어 온 돌 그대로(물결 그림 stone_placed 는 돌이 작고 모양이 달라 보였음)
                          say: { who: 'duck', t: '꽥! 징검다리가 다시 생겼어!', en: 'Quack! The stepping stones are back!' } } },
    },
    {
      id: 'p06', bg: 'p06',
      lines: [
        { who: 'narr', t: '징검다리 앞에서 오리 뒤뚱이가 박자를 맞춰 줘요.', en: "At the stepping stones, Waddles the duck keeps the beat." },
        { who: 'duck', t: '하나, 둘, 폴짝! 꽥!', en: 'One, two, hop! Quack!' },
        { who: 'narr', t: '토리는 폴짝폴짝 돌을 건너요.', en: "Tori hops, hops across the stones." },
      ],
      young: [{ who: 'tori', t: '폴짝폴짝! 퐁당 안 해!' }],
      older: [
        { who: 'narr', t: '두 길은 개울을 가로지르는 징검다리 앞에서 다시 만났어요.' },
        { who: 'narr', t: '돌 사이로 물이 졸졸 흘러서 토리의 다리가 살짝 떨렸지요.' },
        { who: 'duck', t: '꽥! 겁내지 마. 내 박자에 맞춰 하나, 둘, 폴짝!' },
        { who: 'narr', t: '박자에 맞춰 토리를 눌러 징검다리를 건너 보세요.' },
      ],
      props: [
        { id: 'tori', img: 'tori_idle', x: 22, y: 54, flip: true, w: 19, z: 3, idle: 'breathe' },
        { id: 'duck', img: 'duck', x: 70, y: 70, w: 12, z: 2, idle: 'bob', word: '오리', wordEn: 'duck',
          tap: { anim: 'wiggle', sfx: 'splash', say: { who: 'duck', t: '꽥, 하나, 둘!', en: 'Quack, one, two!' } } },
        { id: 'fish', img: 'fish', x: 46, y: 76, w: 7, z: 1, idle: 'bob', word: '물고기', wordEn: 'fish',
          tap: { anim: 'hop', sfx: 'splash', say: { who: 'narr', t: '퐁당! 작은 물고기가 인사해요.', en: 'Splish! A little fish says hello.' } } },
      ],
      activity: { type: 'rhythm', beats: 6, bpm: 80, target: 'tori', sfx: 'boing', walk: [80, 50],   // 12-05: 옛 시트 tori_hop 은 귀 · 가슴 흰 털이 지워져 있어 뺌 → 움직이는 그림의 폴짝(sprite jump) hint: '박자에 맞춰 토리를 톡톡!', hintEn: 'Tap Tori to the beat!',
                  young: { beats: 3, bpm: 66, loose: true, hint: '폴짝폴짝 톡톡!', hintEn: 'Hop, hop, tap, tap!' },
                  older: { beats: 10, bpm: 92 },
                  done: { anim: { duck: 'hop' }, sfx: 'success',
                          say: { who: 'tori', t: '와, 다 건넜다! 고마워, 뒤뚱아!', en: 'Wow, I made it across! Thank you, Waddles!' } } },
    },
    {
      id: 'p07', bg: 'p07',
      lines: [
        { who: 'narr', t: '개울 건너에 산딸기 덤불이 있었어요!', en: 'Across the stream were the berry bushes!' },
        { who: 'squirrel', t: '안녕! 색깔별로 바구니에 담아 봐!', en: 'Hi there! Put the berries in baskets by color!' },
        { who: 'narr', t: '빨강, 파랑, 노랑 바구니에 나눠 담아요.', en: 'Red, blue and yellow — each berry goes in its own basket.' },
      ],
      young: [{ who: 'narr', t: '쏙쏙! 같은 색끼리!' }],
      older: [
        { who: 'narr', t: '개울 건너 양지바른 곳에 산딸기 덤불이 주렁주렁 열매를 달고 있었어요.' },
        { who: 'narr', t: '그때 나뭇가지에서 다람쥐 쪼르가 쪼르르 내려왔지요.' },
        { who: 'squirrel', t: '안녕! 빨강, 파랑, 노랑 열매를 색깔별로 담으면 엄마가 더 좋아하실걸?' },
        { who: 'narr', t: '열매를 같은 색 바구니에 하나씩 끌어다 담아 보세요.' },
      ],
      props: [
        { id: 'squirrel', img: 'squirrel', x: 86, y: 16, w: 11, z: 3, idle: 'bob', word: '다람쥐', wordEn: 'squirrel',
          tap: { anim: 'sheet:squirrel_jump', sfx: 'boing', say: { who: 'squirrel', t: '쪼르르! 나는 쪼르야.', en: "Zip, zip! I'm Zipper." } } },
        { id: 'tori', img: 'tori_idle', x: 10, y: 22, flip: true, w: 11, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '킁킁, 달콤한 냄새!', en: 'Sniff, sniff! So sweet!' } } },
      ],
      activity: { type: 'sort', hint: '열매를 같은 색 바구니에 담아 보세요', hintEn: 'Put each berry in the basket of the same color.',
                  items: [
                    { img: 'berry_red', kind: 'red' }, { img: 'berry_blue', kind: 'blue' }, { img: 'berry_yellow', kind: 'yellow' },
                    { img: 'berry_blue', kind: 'blue' }, { img: 'berry_yellow', kind: 'yellow' }, { img: 'berry_red', kind: 'red' },
                  ],
                  bins: [{ kind: 'red', img: 'basket_red' }, { kind: 'blue', img: 'basket_blue' }, { kind: 'yellow', img: 'basket_yellow' }],
                  young: { hint: '같은 색 바구니에 쏙!', hintEn: 'Pop it in the same color!', items: [
                    { img: 'berry_red', kind: 'red' }, { img: 'berry_blue', kind: 'blue' }, { img: 'berry_yellow', kind: 'yellow' },
                  ] },
                  older: { items: [
                    { img: 'berry_red', kind: 'red' }, { img: 'berry_blue', kind: 'blue' }, { img: 'berry_yellow', kind: 'yellow' },
                    { img: 'berry_blue', kind: 'blue' }, { img: 'berry_red', kind: 'red' }, { img: 'berry_yellow', kind: 'yellow' },
                    { img: 'berry_yellow', kind: 'yellow' }, { img: 'berry_red', kind: 'red' }, { img: 'berry_blue', kind: 'blue' },
                  ] },
                  done: { anim: { squirrel: 'sheet:squirrel_jump', tori: 'hop' }, sfx: 'sparkle',
                          say: { who: 'tori', t: '알록달록 선물 완성! 고마워, 쪼르야!', en: 'A colorful present, all done! Thank you, Zipper!' } } },
    },
    {
      id: 'p08', bg: 'p08',
      lines: [
        { who: 'narr', t: '돌아가는 길, 키 큰 풀숲에서 길을 잃었어요.', en: 'On the way home, Tori got lost in the tall grass.' },
        { who: 'tori', t: '어? 여기가 어디지?', en: 'Huh? Where am I?' },
        { who: 'narr', t: '풀숲에서 바스락바스락 소리가 나요.', en: "Rustle, rustle — something is in the grass." },
      ],
      young: [{ who: 'tori', t: '바스락! 누구야?' }],
      older: [
        { who: 'narr', t: '집으로 돌아가는 길, 토리는 키가 훌쩍 큰 풀숲으로 들어섰어요.' },
        { who: 'narr', t: '풀이 토리 머리보다 높아서 큰 참나무가 하나도 보이지 않았지요.' },
        { who: 'tori', t: '어? 여기가 어디지? 킁킁… 어디서 친구들 냄새가 나!' },
        { who: 'narr', t: '바스락바스락, 풀숲 사이에 숨은 친구 셋을 모두 찾아 보세요.' },
      ],
      props: [
        { id: 'tori', img: 'tori_lost', x: 50, y: 50, w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', say: { who: 'tori', t: '킁킁, 누가 숨어 있을까?', en: 'Sniff, sniff! Who is hiding?' } } },
      ],
      activity: { type: 'find', hint: '풀숲에 숨은 친구를 눌러 보세요', hintEn: 'Tap the friends hiding in the grass.',
                  items: [
                    { img: 'hedgehog_peek', x: 18, y: 66, w: 11 },
                    { img: 'squirrel_peek', x: 80, y: 26, w: 10 },
                    { img: 'duck_peek', x: 74, y: 70, w: 11 },
                  ],
                  young: { show: 2, glow: true, hint: '반짝반짝 친구를 콕!', hintEn: 'Tap the twinkly friend!' },
                  older: { hint: '숨은 친구 셋을 모두 찾아 보세요', hintEn: 'Find all three hidden friends.', items: [   // 더 작고 구석에
                    { img: 'hedgehog_peek', x: 10, y: 76, w: 7 },
                    { img: 'squirrel_peek', x: 90, y: 18, w: 6 },
                    { img: 'duck_peek', x: 84, y: 80, w: 7 },
                  ] },
                  done: { swap: { tori: 'tori_happy' }, anim: { tori: 'hop' }, sfx: 'sparkle',
                          say: { who: 'squirrel', t: '내가 나무에서 큰 참나무를 봤어! 이쪽이야!', en: 'I saw the big oak tree from up high! This way!' } } },
    },
    {
      id: 'p09', bg: 'p09',
      lines: [
        { who: 'narr', t: '그때 소나기가 쏴아 쏟아졌어요!', en: 'Then — whoosh! — a sudden rain poured down!' },
        { who: 'hedgehog', t: '토리야, 이 커다란 잎을 써!', en: 'Tori, use this big leaf!' },
        { who: 'narr', t: '커다란 잎사귀는 꼭 우산 같아요.', en: "The big leaf looks just like an umbrella." },
      ],
      young: [{ who: 'narr', t: '쏴아! 잎 우산 쓰자.' }],
      older: [
        { who: 'narr', t: '풀숲을 빠져나오자 하늘이 갑자기 어둑어둑해지더니 소나기가 쏴아 쏟아졌어요.' },
        { who: 'tori', t: '앗, 차가워! 바구니 속 열매가 젖으면 어떡하지?' },
        { who: 'hedgehog', t: '토리야, 여기 커다란 토란잎이 있어! 우산처럼 쓰면 돼.' },
        { who: 'narr', t: '커다란 잎사귀 우산을 토리 머리 위로 끌어다 씌워 주세요.' },
      ],
      props: [
        { id: 'tori', img: 'tori_rain', x: 54, y: 56, w: 16, z: 3, idle: 'breathe' },
        { id: 'hedgehog', img: 'hedgehog', x: 82, y: 62, w: 12, z: 2, idle: 'breathe', word: '고슴도치', wordEn: 'hedgehog',
          tap: { anim: 'wiggle', say: { who: 'hedgehog', t: '나도 잎 밑에 쏙 들어갈래.', en: "I'll squeeze under the leaf, too." } } },
      ],
      activity: { type: 'drag', item: 'leaf_umbrella', target: 'tori', from: [18, 30], w: 16, hint: '잎사귀를 토리에게 씌워 주세요', hintEn: 'Put the leaf over Tori.',
                  young: { snap: 'big', w: 20, hint: '잎 우산을 쏙!', hintEn: 'Pop on the leaf umbrella!' },
                  older: { snap: 'tight', from: [12, 22], w: 13 },
                  done: { swap: { tori: 'tori_leaf' }, anim: { tori: 'hop', hedgehog: 'hop' }, sfx: 'drum',
                          say: { who: 'tori', t: '토독토독, 잎사귀 북소리 같아!', en: 'Pitter-patter! The leaf sounds like a drum!' } } },
    },
    {
      id: 'p10', bg: 'p10',
      lines: [
        { who: 'narr', t: '비가 그치자 하늘에 무지개가 떴어요.', en: 'When the rain stopped, a rainbow came out in the sky.' },
        { who: 'narr', t: '저 멀리 큰 참나무가 보였어요. 우리 집이에요!', en: "Far away was the big oak tree. That's home!" },
        { who: 'tori', t: '친구들아, 고마워! 또 만나!', en: 'Thank you, friends! See you again!' },
      ],
      young: [{ who: 'tori', t: '무지개다! 우리 집!' }],
      older: [
        { who: 'narr', t: '소나기가 지나가자 해님이 방긋 얼굴을 내밀고 하늘에 무지개가 걸렸어요.' },
        { who: 'narr', t: '언덕 위에 서니 저 멀리 큰 참나무가 보였지요. 바로 토리네 집이에요!' },
        { who: 'tori', t: '도담아, 쪼르야, 뒤뚱아, 정말 고마워! 우리 또 만나자!' },
        { who: 'narr', t: '친구들은 언덕 위에서 토리가 안 보일 때까지 손을 흔들어 주었어요.' },
      ],
      props: [
        { id: 'tori', img: 'tori_happy', x: 50, y: 50, w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '꼬리가 살랑살랑, 기분 좋아!', en: 'Swish, swish goes my tail. I feel great!' } } },
        { id: 'friends', img: 'friends_wave', x: 22, y: 50, enter: [-16, 54], w: 24, z: 2, idle: 'bob',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'duck', t: '꽥꽥, 잘 가, 토리야!', en: 'Quack, quack! Bye-bye, Tori!' } } },
        { id: 'rainbow', img: 'rainbow', x: 70, y: 18, w: 36, z: 1, idle: 'none', word: '무지개', wordEn: 'rainbow',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '빨주노초파남보, 일곱 빛깔 무지개예요.', en: 'Red, orange, yellow, green, blue, indigo, violet — a seven-color rainbow!' } } },
      ],
      feel: { who: 'tori', ans: 'surprised', why: { t: '비가 그치자 무지개가 짠 떴어요', en: 'The rain stopped and — ta-da! — a rainbow appeared.' } },
    },
    {
      id: 'p11', bg: 'p11',
      lines: [
        { who: 'narr', t: '토리는 해 지기 전에 집에 도착했어요.', en: 'Tori got home before the sun went down.' },
        { who: 'tori', t: '엄마, 생일 축하해요! 산딸기랑 꽃이에요.', en: 'Happy birthday, Mom! I brought you berries and flowers.' },
        { who: 'mom', t: '세상에, 우리 토리 정말 멋지구나!', en: 'Oh my, Tori, you are amazing!' },
        { who: 'narr', t: '짝짝짝! 모두 함께 축하해요.', en: "Clap, clap, clap! Everyone cheers." },
      ],
      young: [{ who: 'narr', t: '짝짝짝! 생일 축하!' }],
      older: [
        { who: 'narr', t: '해님이 산 너머로 넘어가기 바로 전, 토리는 무사히 굴에 도착했어요.' },
        { who: 'tori', t: '엄마, 하루 먼저 생일 축하해요! 언덕 너머에서 찾은 산딸기예요.' },
        { who: 'mom', t: '세상에, 혼자서 개울도 건너고 소나기도 이겨 냈구나. 정말 고마워.' },
        { who: 'narr', t: '엄마를 톡톡 눌러 짝짝짝 축하 박수를 쳐 주세요.' },
      ],
      props: [
        { id: 'mom', img: 'mom_idle', x: 62, y: 50, w: 20, z: 2, idle: 'breathe' },
        { id: 'tori', img: 'tori_gift', x: 38, y: 54, enter: [-10, 58], w: 16, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'tori', t: '꼬리가 살랑살랑, 너무 좋아!', en: 'Swish, swish goes my tail. I love it!' } } },
      ],
      activity: { type: 'tapmany', target: 'mom', times: 6, meter: '👏', sfx: 'pop', hint: '엄마를 톡톡 눌러 박수를 쳐요', hintEn: 'Tap Mom to clap for her.',
                  young: { times: 3, hint: '톡톡! 짝짝짝!', hintEn: 'Tap, tap! Clap, clap, clap!' },
                  older: { times: 10 },
                  done: { swap: { mom: 'mom_hug' }, hide: ['tori'], anim: { mom: 'sparkle' }, sfx: 'success',
                          say: { who: 'mom', t: '사랑한다, 우리 용감한 토리.', en: 'I love you, my brave little Tori.' } } },
    },
    {
      id: 'p12', bg: 'p12',   // 다음 = p13(스스로 읽기만) — 다른 수준에선 p13 을 건너뛰어 끝
      lines: [
        { who: 'narr', t: '그날 밤, 토리는 엄마 품에서 잠이 들었어요.', en: "That night, Tori fell asleep in Mom's arms." },
        { who: 'tori', t: '다음엔 어디로 가 볼까? 킁킁, 궁금해 궁금해…', en: 'Where should I go next? Sniff, sniff… I wonder, I wonder…' },
        { who: 'narr', t: '토리의 첫 모험, 끝!', en: "The end of Tori's first adventure!" },
      ],
      young: [{ who: 'narr', t: '쿨쿨, 잘 자 토리야.' }],
      older: [
        { who: 'narr', t: '그날 밤, 별님이 반짝이는 창 아래에서 토리는 엄마 품에 폭 안겼어요.' },
        { who: 'narr', t: '징검다리, 산딸기, 소나기, 그리고 새로 사귄 친구들이 꿈처럼 떠올랐지요.' },
        { who: 'tori', t: '다음엔 산 너머 바다에 가 볼까? 킁킁, 궁금해 궁금해…' },
        { who: 'narr', t: '쌔근쌔근, 아기 여우 토리의 첫 모험은 이렇게 끝이 났답니다.' },
      ],
      props: [
        { id: 'sleep', img: 'tori_sleep', x: 50, y: 52, w: 34, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '쌔근쌔근, 좋은 꿈 꾸렴.', en: 'Snooze, snooze. Sweet dreams.' } } },
        { id: 'moon', img: 'moon', x: 80, y: 16, w: 10, z: 1, idle: 'bob', word: '달', wordEn: 'moon',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '달님도 토리를 지켜 줘요.', en: 'The moon watches over Tori, too.' } } },
        { id: 'gift', img: 'basket_full', x: 18, y: 50, w: 10, z: 3, idle: 'none', word: '산딸기', wordEn: 'berries',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '알록달록 산딸기 선물이에요.', en: 'A colorful present of berries.' } } },
      ],
      feel: { who: 'tori', ans: 'happy', why: { t: '엄마 품에 안겨 포근하게 잠들어요', en: "Tori falls asleep snug in Mom's arms." } },
      draw: { prop: 'gift', ask: { t: '토리가 엄마에게 준 선물을 그려 볼까요?', en: 'Can you draw the present Tori gave to Mom?' } },
    },
    {
      id: 'p13', bg: 'p12', level: 'older', next: 'end',   // 낱말 퀴즈(스스로 읽기만)
      lines: [{ who: 'narr', t: '이야기 속 낱말 퀴즈! 알맞은 뜻을 골라 보세요.' }],
      quiz: [
        { q: '‘징검다리’는 무엇일까요?', opts: ['나무로 만든 긴 다리', '개울에 돌을 띄엄띄엄 놓아 건너는 다리', '배를 타고 건너는 곳'], answer: 1,
          explain: '징검다리는 개울에 돌을 띄엄띄엄 놓아서 밟고 건너는 다리예요. 토리는 폴짝폴짝 건넜지요.' },
        { q: '‘도토리’는 어디에서 열릴까요?', opts: ['참나무', '소나무', '사과나무'], answer: 0,
          explain: '도토리는 참나무에 열리는 열매예요. 도담이는 겨울에 먹으려고 모아 두었어요.' },
        { q: '‘소나기’는 어떤 비일까요?', opts: ['며칠 동안 조용히 내리는 비', '눈과 섞여 내리는 비', '갑자기 세차게 쏟아지다 곧 그치는 비'], answer: 2,
          explain: '소나기는 갑자기 쏴아 쏟아지다가 금방 그치는 비예요. 그 뒤에 무지개가 떴지요.' },
        { q: '‘덤불’은 무엇일까요?', opts: ['키 작은 나무와 풀이 엉클어져 우거진 곳', '물이 고인 작은 연못', '높은 산꼭대기'], answer: 0,
          explain: '덤불은 작은 나무와 풀이 엉켜 우거진 곳이에요. 산딸기는 덤불에 주렁주렁 열렸어요.' },
      ],
    },
  ],
});
