// 5편 「방울이와 반디」 — 창작 탈것 그림책. 바닷가 언덕 마을 갈매골의 꼬마 소방차 방울(동글동글 · 씩씩 · 덤벙)과
// 꼬마 경찰차 반디(차분 · 꼼꼼 · 동그란 안경 테). 변신 로봇 · 구조대 · 다른 만화와 닮은 이름 · 색 없음(자동차 그대로, 얼굴만 앞쪽에).
// 무섭지 않게: 빵집 오븐에서 연기만 나고 다친 사람 없음. 안전 약속: 불이 나면 119 · 길을 잃으면 112 · 횡단보도는 손 들고 좌우 보기 · 안전띠.
// 형식: docs/story-format.md · 수준 셋 = lines(어린이) · young(아기 한 줄) · older(스스로 읽기 3~6줄). 끝의 p13 = 스스로 읽기 전용 퀴즈.
// 사이렌 효과음(js/sfx.js): 방울 = siren_fire(삐뽀) · 반디 = siren_police(위우) — 말풍선이 삐뽀삐뽀 · 위우위우인 누르기에만. 나머지 반디 누르기는 twinkle.
// 그림 이름 = books/cars/art/<이름>.webp · 생성 목록은 C:/dev/_source/kkomjirak/art/gen_cars.py
STORY({
  sprites: { soli_hug: { dir: 'anim/soli_hug', w: 1.005, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, soli_walk: { dir: 'anim/soli_walk', w: 0.993, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, bandi_go: { dir: 'anim/bandi_go', w: 1.072, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, bandi_happy: { dir: 'anim/bandi_happy', w: 1.027, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, bangul_happy: { dir: 'anim/bangul_happy', w: 1.051, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, bangul_hose: { dir: 'anim/bangul_hose', w: 0.999, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, soli_sad: { dir: 'anim/soli', w: 1.104, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, bangul_go: { dir: 'anim/bangul_go', w: 1.045, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, halmi_worried: { dir: 'anim/halmi', w: 1.013, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, bangul_idle: { dir: 'anim/bangul', w: 1.062, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, bandi_idle: { dir: 'anim/bandi', w: 1.048, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // 12-04 sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'cars', title: '방울이와 반디', cover: 'cover',
  intro: '꼬마 소방차 방울이와 경찰차 반디, 출동!', category: '탈것', color: '#e4574c',   // 책장(books/catalog.js, tools/make_catalog.js)
  cutin: { p02: 'cutin_bandi', p08: 'cutin_bangul' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  voices: { narr: 'SunHi', bangul: 'HyunsuMultilingual', bandi: 'InJoon', halmi: 'SunHi', soli: 'SunHi', puppy: 'SunHi' },
  rate: { narr: '-10%', bangul: '+5%' },
  rateYoung: { narr: '-20%', bangul: '-5%', bandi: '-10%' },
  pitch: { halmi: '-10Hz', soli: '+15Hz', puppy: '+30Hz' },
  names: { bangul: '방울', bandi: '반디', halmi: '빵집 할머니', soli: '솔이', puppy: '콩이' },
  namesEn: { bangul: 'Bangul', bandi: 'Bandi', halmi: 'Baker Grandma', soli: 'Soli', puppy: 'Kongi' },   // 12-04 영어로 듣기
  talk: [   // 같이 이야기해요(책 끝 💬) — 정답 없는 질문
    { t: '너라면 바닷가 길과 언덕 길 중에 어느 길로 갔을까?', en: 'Would you take the beach road or the hill road? Why?' },
    { t: '너는 방울이처럼 씩씩한 쪽이야, 반디처럼 꼼꼼한 쪽이야?', en: 'Are you brave like Bangul, or careful like Bandi?' },
    { t: '솔이처럼 길을 잃으면 너는 어떻게 할 것 같아?', en: 'If you got lost like Soli, what would you do?' },
  ],
  order: ['p01', 'p04', 'p09', 'p12'],   // 순서 맞히기(책 끝 🧩)
  stickers: [   // 스티커북(docs/story-format.md '스티커')
    { id: 'signal', img: 'signal', name: '신호등', how: 'activity:p02' },
    { id: 'puppy', img: 'puppy', name: '콩이', how: 'activity:p11' },
    { id: 'bangul', img: 'bangul_happy', name: '방울이', how: 'finish' },
    { id: 'bandi', img: 'bandi_happy', name: '반디', how: 'quiz' },
  ],
  sheets: {
    bangul_spray: { img: 'bangul_spray', frames: 6, fps: 12 },   // 방울 물 뿌리기(고리)
    bandi_siren: { img: 'bandi_siren', frames: 4, fps: 8 },      // 반디 지붕 경광등 깜빡
  },
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'narr', t: '바닷가 언덕 마을 갈매골에 꼬마 소방차가 살았어요.', en: 'In Galmaegol, a hilly town by the sea, there lived a little fire truck.' },
        { who: 'narr', t: '이름은 방울, 동글동글하고 언제나 씩씩해요.', en: 'His name was Bangul. He was round and roly-poly, and always brave.' },
        { who: 'narr', t: '단짝 친구는 꼬마 경찰차 반디예요.', en: 'His best friend was a little police car named Bandi.' },
        { who: 'bandi', t: '방울아, 오늘도 마을을 잘 지켜 보자.', en: 'Bangul, let’s keep our town safe today, too.' },
      ],
      young: [{ who: 'bangul', t: '부릉부릉! 나는 방울!' }],
      older: [
        { who: 'narr', t: '파란 바다가 내려다보이는 언덕 마을 갈매골에 작은 소방서가 있어요.' },
        { who: 'narr', t: '꼬마 소방차 방울은 동글동글하고, 무슨 일이든 제일 먼저 달려가요.' },
        { who: 'narr', t: '옆 칸 꼬마 경찰차 반디는 차분하고 작은 것도 놓치지 않지요.' },
        { who: 'bandi', t: '방울아, 서두르지 말고 오늘도 차근차근 마을을 지켜 보자.' },
        { who: 'bangul', t: '좋아, 반디야! 부릉부릉, 출발 준비 끝!' },
      ],
      props: [
        { id: 'bangul', img: 'bangul_idle', x: 30, y: 54, flip: true, w: 22, z: 2, idle: 'breathe', word: '소방차', wordEn: 'fire truck',
          tap: { anim: 'bounce', sfx: 'siren_fire', say: { who: 'bangul', t: '삐뽀삐뽀! 소방차 방울이에요!', en: 'Nee-naw, nee-naw! I’m Bangul the fire truck!' } } },
        { id: 'bandi', img: 'bandi_idle', x: 64, y: 54, w: 20, z: 2, idle: 'breathe', word: '경찰차', wordEn: 'police car',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우, 경찰차 반디예요.', en: 'Wee-woo, wee-woo! I’m Bandi the police car.' } } },
        { id: 'lighthouse', img: 'lighthouse', x: 88, y: 24, w: 9, z: 1, idle: 'none', word: '등대', wordEn: 'lighthouse',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '빨간 등대가 바다를 비춰요.', en: 'The red lighthouse shines over the sea.' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02',
      lines: [
        { who: 'narr', t: '아침이면 반디는 학교 앞 횡단보도를 지켜요.', en: 'Every morning, Bandi watches the crosswalk in front of the school.' },
        { who: 'bandi', t: '신호등 색깔마다 약속이 있어요.', en: 'Each traffic light color has a rule.' },
        { who: 'bandi', t: '빨강은 멈춰요, 초록은 건너요, 노랑은 기다려요.', en: 'Red means stop, green means go, and yellow means wait.' },
      ],
      young: [{ who: 'bandi', t: '빨강 멈춰! 초록 건너!' }],
      older: [
        { who: 'narr', t: '아침마다 반디는 갈매골 초등학교 앞 횡단보도를 지켜요.' },
        { who: 'narr', t: '책가방을 멘 아이들이 신호등 앞에 하나둘 모여들었지요.' },
        { who: 'bandi', t: '신호등의 세 가지 색깔에는 저마다 약속이 있단다.' },
        { who: 'bandi', t: '빨강은 멈춰요, 초록은 건너요, 노랑은 기다려요.' },
        { who: 'narr', t: '신호등 불빛을 알맞은 약속 판에 옮겨 보세요.' },
      ],
      props: [
        { id: 'signal', img: 'signal', x: 8, y: 22, w: 8, z: 1, idle: 'none', word: '신호등', wordEn: 'traffic light',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '신호등이 반짝반짝 바뀌어요.', en: 'Blink, blink! The traffic light changes.' } } },
        { id: 'bandi', img: 'bandi_idle', x: 90, y: 24, w: 14, z: 2, idle: 'breathe', word: '경찰차', wordEn: 'police car',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우, 신호를 잘 보세요.', en: 'Wee-woo! Watch the lights carefully.' } } },
      ],
      activity: { type: 'sort', hint: '불빛을 같은 색 약속 판에 담아 보세요', hintEn: 'Put each light on the sign with the same color',
                  items: [
                    { img: 'light_red', kind: 'red' }, { img: 'light_green', kind: 'green' }, { img: 'light_yellow', kind: 'yellow' },
                    { img: 'light_green', kind: 'green' }, { img: 'light_yellow', kind: 'yellow' }, { img: 'light_red', kind: 'red' },
                  ],
                  bins: [{ kind: 'red', img: 'sign_stop' }, { kind: 'green', img: 'sign_go' }, { kind: 'yellow', img: 'sign_wait' }],
                  young: { hint: '같은 색에 쏙!', hintEn: 'Same color, pop it in!', items: [
                    { img: 'light_red', kind: 'red' }, { img: 'light_green', kind: 'green' }, { img: 'light_yellow', kind: 'yellow' },
                  ] },
                  older: { items: [
                    { img: 'light_red', kind: 'red' }, { img: 'light_green', kind: 'green' }, { img: 'light_yellow', kind: 'yellow' },
                    { img: 'light_yellow', kind: 'yellow' }, { img: 'light_red', kind: 'red' }, { img: 'light_green', kind: 'green' },
                    { img: 'light_green', kind: 'green' }, { img: 'light_yellow', kind: 'yellow' }, { img: 'light_red', kind: 'red' },
                  ] },
                  done: { anim: { bandi: 'sheet:bandi_siren' }, sfx: 'success',
                          say: { who: 'bandi', t: '딩동댕! 신호 약속을 다 지켰어요.', en: 'Ding-dong-dang! You kept all the light rules.' } } },
    },
    {
      id: 'p03', bg: 'p03',
      lines: [
        { who: 'narr', t: '초록불이 켜지자 일곱 살 솔이가 손을 번쩍 들었어요.', en: "When the light turned green, seven-year-old Soli raised her hand up high." },
        { who: 'soli', t: '왼쪽 보고, 오른쪽 보고, 다시 왼쪽!', en: 'Look left, look right, and left again!' },
        { who: 'bandi', t: '잘했어. 차가 멈춘 걸 보고 천천히 건너요.', en: 'Well done. Make sure the cars have stopped, then cross slowly.' },
      ],
      young: [{ who: 'soli', t: '손 번쩍! 왼쪽, 오른쪽!' }],
      older: [
        { who: 'narr', t: '초록불이 켜지자 1학년 솔이가 강아지 콩이와 함께 손을 번쩍 들었어요.' },
        { who: 'soli', t: '왼쪽 보고, 오른쪽 보고, 다시 한 번 왼쪽!' },
        { who: 'bandi', t: '아주 잘했어. 손을 들면 운전하는 사람이 너를 잘 볼 수 있단다.' },
        { who: 'bandi', t: '차가 다 멈춘 걸 확인하고, 뛰지 말고 천천히 건너렴.' },
      ],
      props: [
        { id: 'soli', img: 'soli_walk', x: 44, y: 50, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'soli', t: '손 들고 건너요!', en: 'Hand up, then cross!' } } },
        // 12-04: 따로 놓았던 콩이는 뺌 — 솔이 그림(soli_walk)에 콩이가 이미 있어 강아지가 둘로 보였음
        { id: 'bandi', img: 'bandi_idle', x: 80, y: 50, w: 18, z: 2, idle: 'breathe',
          tap: { anim: 'sheet:bandi_siren', sfx: 'twinkle', say: { who: 'bandi', t: '좌우를 살피면 안전해요.', en: 'Look both ways and you’ll be safe.' } } },
      ],
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'narr', t: '그때, 언덕 위 빵집 굴뚝에서 연기가 뭉게뭉게!', en: 'Just then, smoke puffed out of the bakery chimney up on the hill!' },
        { who: 'halmi', t: '불이야! 모두 밖으로 나와요!', en: 'Fire! Everybody, come outside!' },
        { who: 'narr', t: '할머니는 밖으로 나와서 119에 전화했어요.', en: 'Grandma went outside and called 119.' },
        { who: 'halmi', t: '여기 갈매골 빵집이에요. 오븐에서 연기가 나요!', en: 'This is the Galmaegol Bakery. Smoke is coming from the oven!' },
      ],
      young: [{ who: 'narr', t: '뭉게뭉게! 불이야, 119!' }],
      older: [
        { who: 'narr', t: '그때 언덕 꼭대기 빵집 굴뚝에서 회색 연기가 뭉게뭉게 피어올랐어요.' },
        { who: 'narr', t: '오븐 속 빵이 너무 오래 구워져서 연기가 난 거예요.' },
        { who: 'halmi', t: '불이야! 모두 침착하게 밖으로 나와요!' },
        { who: 'narr', t: '빵집 할머니는 손님들과 밖으로 나온 다음 119에 전화를 걸었어요.' },
        { who: 'halmi', t: '여기 갈매골 빵집이에요. 오븐에서 연기가 나요!' },
      ],
      props: [
        { id: 'smoke', img: 'smoke', x: 40, y: 20, w: 18, z: 2, idle: 'sway', word: '연기', wordEn: 'smoke',
          tap: { anim: 'shake', sfx: 'swoosh', say: { who: 'narr', t: '연기가 뭉게뭉게 올라가요.', en: 'Puff, puff! The smoke rises up.' } } },
        { id: 'halmi', img: 'halmi_worried', x: 66, y: 52, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'halmi', t: '불이 나면 먼저 밖으로, 그리고 119!', en: 'If there’s a fire, go outside first, then call 119!' } } },
      ],
      feel: { who: 'halmi', ans: 'surprised', why: { t: '갑자기 오븐에서 연기가 났거든요.', en: 'Smoke suddenly came out of her oven.' } },
    },
    {
      id: 'p05', bg: 'p05',
      lines: [
        { who: 'narr', t: '소방서에 따르릉 전화가 울렸어요.', en: 'Ring-ring! The phone rang at the fire station.' },
        { who: 'bangul', t: '삐뽀삐뽀! 방울 출동!', en: 'Nee-naw, nee-naw! Bangul, let’s go!' },
        { who: 'bandi', t: '위우위우! 내가 앞에서 길을 열게.', en: 'Wee-woo, wee-woo! I’ll go first and clear the way.' },
        { who: 'narr', t: '빵집으로 가는 길은 두 갈래예요.', en: 'There are two roads to the bakery.' },
      ],
      young: [{ who: 'bangul', t: '삐뽀삐뽀! 출동!' }],
      older: [
        { who: 'narr', t: '따르릉! 소방서에 119 신고 전화가 울렸어요.' },
        { who: 'bangul', t: '삐뽀삐뽀! 언덕 위 빵집이래. 방울 출동!' },
        { who: 'bandi', t: '위우위우! 방울아, 내가 앞에서 길을 열어 줄게.' },
        { who: 'narr', t: '빵집으로 가는 길은 바닷가로 도는 길과 언덕을 오르는 길, 두 갈래예요.' },
      ],
      props: [
        { id: 'bangul', img: 'bangul_go', x: 32, y: 54, w: 22, z: 2, idle: 'bob', word: '소방차', wordEn: 'fire truck',
          tap: { anim: 'bounce', sfx: 'siren_fire', say: { who: 'bangul', t: '삐뽀삐뽀! 비켜 주세요!', en: 'Nee-naw! Please make way!' } } },
        { id: 'bandi', img: 'bandi_go', x: 66, y: 54, w: 20, z: 2, idle: 'bob',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우! 길을 열어요.', en: 'Wee-woo! Clearing the way!' } } },
      ],
      choice: { q: '어느 길로 갈까요?', qEn: 'Which road should they take?', opts: [
        { t: '바닷가 길로 가요', en: 'Take the beach road', go: 'p06a', icon: '🌊', img: 'card_p06a' },
        { t: '언덕 길로 가요', en: 'Take the hill road', go: 'p06b', icon: '🌻', img: 'card_p06b' },
      ] },
    },
    {
      id: 'p06a', bg: 'p06a', next: 'p07',
      lines: [
        { who: 'narr', t: '방울과 반디는 바닷가 길을 달렸어요.', en: 'Bangul and Bandi zoomed along the beach road.' },
        { who: 'narr', t: '갈매기들이 끼룩끼룩 길을 비켜 주었어요.', en: 'Squawk, squawk! The seagulls moved out of the way.' },
        { who: 'bangul', t: '고마워, 갈매기야!', en: 'Thank you, seagulls!' },
      ],
      young: [{ who: 'narr', t: '끼룩끼룩! 바닷길 쌩쌩!' }],
      older: [
        { who: 'narr', t: '방울과 반디는 파도가 찰싹이는 바닷가 길을 힘차게 달렸어요.' },
        { who: 'narr', t: '길에서 쉬던 갈매기들이 사이렌 소리에 끼룩끼룩 날아올랐지요.' },
        { who: 'bangul', t: '고마워, 갈매기야! 덕분에 빨리 갈 수 있어.' },
      ],
      props: [
        { id: 'gulls', img: 'gulls', x: 30, y: 20, enter: [112, 8], w: 16, z: 3, idle: 'bob', word: '갈매기', wordEn: 'seagull',
          tap: { anim: 'fly', to: [52, 10], sfx: 'flap', say: { who: 'narr', t: '끼룩끼룩, 갈매기가 날아올라요.', en: 'Squawk, squawk! The seagulls fly up.' } } },
        { id: 'boat', img: 'boat', x: 80, y: 36, w: 12, z: 1, idle: 'bob', word: '배', wordEn: 'boat',
          tap: { anim: 'wiggle', sfx: 'splash', say: { who: 'narr', t: '고깃배가 통통 떠 있어요.', en: 'A fishing boat bobs on the water.' } } },
        { id: 'bangul', img: 'bangul_go', x: 36, y: 56, enter: [114, 56], w: 20, z: 2, idle: 'bob',
          tap: { anim: 'bounce', sfx: 'siren_fire', say: { who: 'bangul', t: '삐뽀삐뽀! 바닷길 쌩쌩!', en: 'Nee-naw! Zooming by the sea!' } } },
        { id: 'bandi', img: 'bandi_go', x: 62, y: 56, enter: [124, 56], enterWait: 300, w: 18, z: 2, idle: 'bob',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우, 조심조심 따라와.', en: 'Wee-woo! Follow me carefully.' } } },
      ],
    },
    {
      id: 'p06b', bg: 'p06b', next: 'p07',
      lines: [
        { who: 'narr', t: '방울과 반디는 언덕 길을 올라갔어요.', en: 'Bangul and Bandi drove up the hill road.' },
        { who: 'narr', t: '해바라기들이 흔들흔들 손을 흔들어 주었어요.', en: 'The sunflowers swayed and waved hello.' },
        { who: 'bangul', t: '영차영차, 조금만 더!', en: 'Heave-ho, heave-ho, just a little more!' },
      ],
      young: [{ who: 'bangul', t: '영차영차! 언덕 올라요.' }],
      older: [
        { who: 'narr', t: '방울과 반디는 꼬불꼬불한 언덕 길을 부릉부릉 올라갔어요.' },
        { who: 'narr', t: '길가의 해바라기들이 흔들흔들, 힘내라고 손을 흔드는 것 같았지요.' },
        { who: 'bangul', t: '영차영차, 조금만 더 가면 빵집이야!' },
      ],
      props: [
        { id: 'sunflowers', img: 'sunflowers', x: 14, y: 46, w: 14, z: 1, idle: 'sway', word: '해바라기', wordEn: 'sunflower',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '해바라기가 힘내라고 흔들흔들.', en: 'The sunflowers sway, cheering them on.' } } },
        { id: 'pinwheel', img: 'pinwheel', x: 84, y: 22, w: 10, z: 1, idle: 'none', word: '바람개비', wordEn: 'pinwheel',
          tap: { anim: 'spin', sfx: 'swoosh', say: { who: 'narr', t: '바람개비가 빙글빙글 돌아요.', en: 'Round and round goes the pinwheel.' } } },
        { id: 'bangul', img: 'bangul_go', x: 38, y: 54, enter: [114, 58], w: 20, z: 2, idle: 'bob',
          tap: { anim: 'bounce', sfx: 'siren_fire', say: { who: 'bangul', t: '삐뽀삐뽀! 영차영차!', en: 'Nee-naw! Heave-ho!' } } },
        { id: 'bandi', img: 'bandi_go', x: 64, y: 50, enter: [124, 54], enterWait: 300, w: 18, z: 2, idle: 'bob',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우, 거의 다 왔어.', en: 'Wee-woo! We’re almost there.' } } },
      ],
    },
    {
      id: 'p07', bg: 'p07',
      lines: [
        { who: 'narr', t: '빵집 앞 길에 공사용 고깔이 놓여 있어요.', en: 'There are traffic cones on the road in front of the bakery.' },
        { who: 'bandi', t: '고깔을 피해서 천천히 가자.', en: 'Let’s go slowly around the cones.' },
        { who: 'narr', t: '하나, 둘… 고깔이 길에 줄지어 서 있어요.', en: "One, two… cones stand in a row on the road." },
      ],
      young: [{ who: 'narr', t: '고깔이 몇 개? 하나, 둘…' }],
      older: [
        { who: 'narr', t: '빵집 바로 앞 길에서는 도로 공사가 한창이었어요.' },
        { who: 'narr', t: '길 위에 주황색 고깔이 줄지어 서 있었지요.' },
        { who: 'bandi', t: '방울아, 고깔 사이로 천천히 따라와. 서두르면 더 위험해.' },
        { who: 'narr', t: '길 위의 고깔은 모두 몇 개일까요? 하나하나 세어 보세요.' },
      ],
      props: [
        { id: 'cone1', img: 'cone', x: 22, y: 64, w: 7, z: 2, idle: 'none',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '하나!', en: 'One!' } } },
        { id: 'cone2', img: 'cone', x: 38, y: 60, w: 7, z: 2, idle: 'none',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '둘!', en: 'Two!' } } },
        { id: 'cone3', img: 'cone', x: 54, y: 64, w: 7, z: 2, idle: 'none',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '셋!', en: 'Three!' } } },
        { id: 'cone4', img: 'cone', x: 70, y: 60, w: 7, z: 2, idle: 'none',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '넷!', en: 'Four!' } } },
        { id: 'bandi', img: 'bandi_go', x: 88, y: 40, enter: [112, 40], w: 14, z: 1, idle: 'bob',
          tap: { anim: 'sheet:bandi_siren', sfx: 'twinkle', say: { who: 'bandi', t: '천천히, 차근차근.', en: 'Slowly, step by step.' } } },
      ],
      activity: { type: 'count', what: 'cone', answer: 4, choices: [3, 4, 5], hint: '길 위의 고깔을 세어 보세요', hintEn: 'Count the cones on the road',
                  young: { choices: [3, 4], hint: '고깔을 콕콕 세어 봐요', hintEn: 'Tap and count the cones' },
                  older: { choices: [3, 4, 5, 6] },
                  done: { anim: { cone1: 'bounce', cone2: 'bounce', cone3: 'bounce', cone4: 'bounce' }, sfx: 'sparkle',
                          say: { who: 'narr', t: '맞아요, 고깔이 네 개예요!', en: 'That’s right, there are four cones!' } } },
    },
    {
      id: 'p08', bg: 'p08',
      lines: [
        { who: 'narr', t: '방울이 빵집에 도착했어요.', en: 'Bangul arrived at the bakery.' },
        { who: 'bangul', t: '물을 쏴아 뿌려서 연기를 끌게요!', en: 'I’ll spray water, whoosh, and stop the smoke!' },
        { who: 'narr', t: '쏴아, 쏴아! 방울이 호스를 번쩍 들었어요.', en: "Whoosh! Bangul raised its hose high." },
      ],
      young: [{ who: 'bangul', t: '쏴아쏴아! 물 뿌려요.' }],
      older: [
        { who: 'narr', t: '드디어 빵집에 도착한 방울은 긴 호스를 쭉 펼쳤어요.' },
        { who: 'bangul', t: '할머니, 걱정 마세요! 제가 물을 뿌려서 연기를 잡을게요.' },
        { who: 'narr', t: '반디는 사람들이 가까이 오지 않도록 빵집 둘레를 지켰지요.' },
        { who: 'narr', t: '방울을 톡톡 눌러 오븐 창문으로 물을 힘껏 뿌려 주세요.' },
      ],
      props: [
        { id: 'bangul', img: 'bangul_hose', x: 28, y: 58, w: 24, z: 2, idle: 'breathe' },
        { id: 'smoke', img: 'smoke', x: 68, y: 28, w: 20, z: 3, idle: 'sway' },
      ],
      activity: { type: 'tapmany', target: 'bangul', times: 6, meter: true, sfx: 'splash', hint: '방울을 톡톡 눌러 물을 뿌려요', hintEn: 'Tap Bangul to spray water',
                  water: { img: 'water_jet', a: [0.01, 0.86], b: [0.84, 0.42], from: ['bangul', 0.97, 0.1], to: ['smoke', 0.4, 0.62], shrink: 'smoke' },   // 12-05 호스 끝 → 연기 아래쪽
                  young: { times: 3, hint: '톡톡! 쏴아!', hintEn: 'Tap, tap! Whoosh!' },
                  older: { times: 10 },
                  done: { swap: { smoke: 'steam' }, sfx: 'splash',
                          say: { who: 'narr', t: '치이익… 연기가 다 사라졌어요!', en: 'Tsssss… The smoke is all gone!' } } },
    },
    {
      id: 'p09', bg: 'p09',
      lines: [
        { who: 'narr', t: '다친 사람은 아무도 없었어요.', en: 'Nobody was hurt at all.' },
        { who: 'halmi', t: '고마워요, 방울아, 반디야! 덕분에 빵집이 무사해요.', en: "Thank you, Bangul and Bandi! You saved my bakery." },
        { who: 'bangul', t: '할머니, 오븐 옆에 소화기를 꼭 두세요!', en: 'Grandma, please keep a fire extinguisher next to the oven!' },
      ],
      young: [{ who: 'halmi', t: '고마워! 냠냠, 빵 줄게.' }],
      older: [
        { who: 'narr', t: '다행히 다친 사람은 아무도 없었고, 빵집도 금세 깨끗해졌어요.' },
        { who: 'halmi', t: '고마워요, 방울아, 반디야! 갓 구운 빵 하나씩 먹으렴.' },
        { who: 'bangul', t: '할머니, 오븐 옆에 소화기를 꼭 두세요. 작은 불은 소화기로 꺼요!' },
        { who: 'bandi', t: '불이 크면 먼저 밖으로 나와서 119에 전화하기, 오늘처럼요.' },
      ],
      props: [
        { id: 'bangul', img: 'bangul_happy', x: 22, y: 54, flip: true, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'sheet:bangul_spray', sfx: 'splash', say: { who: 'bangul', t: '쏴아! 불 끄기 끝!', en: 'Whoosh! All done!' } } },
        { id: 'extinguisher', img: 'extinguisher', x: 44, y: 52, w: 6, z: 2, idle: 'none', word: '소화기', wordEn: 'fire extinguisher',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'bangul', t: '이건 소화기야. 작은 불을 끄는 통이지.', en: 'This is a fire extinguisher. It puts out small fires.' } } },
        { id: 'halmi', img: 'halmi_happy', x: 62, y: 52, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'halmi', t: '우리 마을 꼬마 영웅들이야!', en: 'You’re our town’s little heroes!' } } },
        { id: 'bread', img: 'bread', x: 80, y: 36, w: 10, z: 3, idle: 'none', word: '빵', wordEn: 'bread',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '고소한 빵 냄새가 솔솔 나요.', en: 'Mmm, the bread smells so yummy.' } } },
      ],
      feel: { who: 'halmi', ans: 'happy', why: { t: '빵집을 지켜 줘서 고마웠거든요.', en: 'She was thankful they saved her bakery.' } },
      draw: { prop: 'bread', ask: { t: '할머니가 구운 맛있는 빵을 그려 볼까요?', en: 'Can you draw a yummy bread that Grandma baked?' } },
    },
    {
      id: 'p10', bg: 'p10',
      lines: [
        { who: 'narr', t: '돌아오는 길, 공원에서 솔이가 울고 있었어요.', en: 'On the way back, Soli was crying in the park.' },
        { who: 'soli', t: '콩이가 뛰어가 버렸어요. 엄마도 안 보여요.', en: 'Kongi ran away. And I can’t see my mom.' },
        { who: 'bandi', t: '괜찮아. 길을 잃으면 112! 경찰이 도와준단다.', en: 'It’s okay. If you get lost, call 112! The police will help.' },
        { who: 'bandi', t: '우리 같이 콩이를 찾아보자.', en: 'Let’s look for Kongi together.' },
      ],
      young: [{ who: 'bandi', t: '괜찮아! 길 잃으면 112.' }],
      older: [
        { who: 'narr', t: '빵집에서 돌아오는 길, 공원 벤치 옆에서 솔이가 훌쩍이고 있었어요.' },
        { who: 'soli', t: '콩이가 나비를 쫓아가서 따라왔는데, 엄마도 안 보여요.' },
        { who: 'bandi', t: '괜찮아. 길을 잃으면 그 자리에 멈춰 서서 112에 전화하면 돼.' },
        { who: 'bandi', t: '112는 경찰을 부르는 번호야. 마침 내가 경찰차니까 같이 찾자.' },
        { who: 'narr', t: '공원에 숨은 콩이와 단서 두 개를 모두 찾아 보세요.' },
      ],
      props: [
        { id: 'soli', img: 'soli_sad', x: 46, y: 46, w: 12, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', say: { who: 'soli', t: '콩이야, 어디 있니?', en: 'Kongi, where are you?' } } },
        { id: 'bandi', img: 'bandi_idle', x: 60, y: 74, enter: [112, 74], w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'sheet:bandi_siren', sfx: 'twinkle', say: { who: 'bandi', t: '걱정 마, 내가 도와줄게.', en: 'Don’t worry, I’ll help you.' } } },
      ],
      activity: { type: 'find', hint: '콩이와 단서를 찾아 눌러 보세요', hintEn: 'Find Kongi and the clues, and tap them',
                  items: [
                    { img: 'puppy_peek', x: 80, y: 62, w: 10 },
                    { img: 'pawprints', x: 26, y: 72, w: 9 },
                    { img: 'ribbon', x: 60, y: 22, w: 6 },
                  ],
                  young: { show: 1, glow: true, hint: '콩이를 콕!', hintEn: 'Tap Kongi!' },
                  older: { hint: '숨은 콩이와 단서 두 개를 찾아 보세요', hintEn: 'Find hidden Kongi and the two clues', items: [   // 더 작고 구석에
                    { img: 'puppy_peek', x: 88, y: 74, w: 7 },
                    { img: 'pawprints', x: 20, y: 80, w: 6 },
                    { img: 'ribbon', x: 66, y: 16, w: 4.5 },
                  ] },
                  done: { sfx: 'sparkle', say: { who: 'narr', t: '찾았다! 콩이가 꽃밭 덤불 뒤에 있었어요.', en: 'Found him! Kongi was behind the bushes in the flower bed.' } } },
    },
    {
      id: 'p11', bg: 'p11',
      lines: [
        { who: 'narr', t: '콩이가 꼬리를 흔들며 솔이를 찾아요.', en: "Kongi wags his tail, looking for Soli." },
        { who: 'soli', t: '콩이야! 정말 보고 싶었어!', en: 'Kongi! I missed you so much!' },
      ],
      young: [{ who: 'soli', t: '콩이야! 꼬옥 안아 줄게.' }],
      older: [
        { who: 'narr', t: '꽃밭 덤불 뒤에서 콩이가 꼬리를 흔들며 고개를 쏙 내밀었어요.' },
        { who: 'soli', t: '콩이야! 어디 갔었어? 정말 보고 싶었어!' },
        { who: 'narr', t: '콩이를 끌어다 솔이 품에 데려다주세요.' },
      ],
      props: [
        { id: 'soli', img: 'soli_sad', x: 66, y: 56, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', say: { who: 'soli', t: '콩이야, 이리 와!', en: 'Kongi, come here!' } } },
        { id: 'bandi', img: 'bandi_idle', x: 40, y: 66, flip: true, w: 12, z: 1, idle: 'breathe',
          tap: { anim: 'sheet:bandi_siren', sfx: 'twinkle', say: { who: 'bandi', t: '거의 다 됐어!', en: 'Almost there!' } } },
      ],
      activity: { type: 'drag', item: 'puppy', target: 'soli', hint: '콩이를 솔이에게 데려가 보세요', hintEn: 'Bring Kongi to Soli',
                  young: { snap: 'big', w: 14, hint: '콩이를 쏙!', hintEn: 'Pop Kongi in!' },
                  older: { snap: 'tight', from: [12, 30], w: 8, hint: '콩이를 솔이 품에 꼭 맞춰 놓아 보세요', hintEn: 'Place Kongi right in Soli’s arms' },
                  done: { swap: { soli: 'soli_hug' }, anim: { soli: 'hop' }, sfx: 'giggle',
                          say: { who: 'soli', t: '콩이야, 이제 꼭 붙어 다니자!', en: 'Kongi, let’s always stay together now!' } } },
    },
    {
      id: 'p12', bg: 'p12',   // 다음 = p13(스스로 읽기만) — 다른 수준에선 건너뛰어 끝
      lines: [
        { who: 'bandi', t: '솔이야, 차에 타면 먼저 안전띠를 매요.', en: 'Soli, when you get in a car, buckle your seat belt first.' },
        { who: 'soli', t: '딸깍! 안전띠 맸어요.', en: 'Click! My seat belt is on.' },
        { who: 'narr', t: '반디는 솔이와 콩이를 엄마에게 데려다주었어요.', en: 'Bandi took Soli and Kongi back to her mom.' },
        { who: 'narr', t: '방울과 반디는 오늘도 갈매골을 지켜요. 부릉부릉!', en: 'Bangul and Bandi keep Galmaegol safe every day. Vroom, vroom!' },
      ],
      young: [{ who: 'narr', t: '딸깍! 부릉부릉, 집으로!' }],
      older: [
        { who: 'bandi', t: '솔이야, 차에 타면 출발하기 전에 꼭 안전띠부터 매야 해.' },
        { who: 'soli', t: '딸깍! 안전띠 맸어요. 콩이도 제 품에 꼭 안겼어요.' },
        { who: 'narr', t: '반디는 솔이와 콩이를 집 앞에서 기다리던 엄마에게 데려다주었어요.' },
        { who: 'narr', t: '노을 지는 갈매골, 방울과 반디는 오늘도 나란히 마을을 지켜요.' },
        { who: 'bangul', t: '반디야, 내일도 같이 부릉부릉 달리자!' },
      ],
      props: [
        { id: 'seatbelt', img: 'seatbelt', x: 50, y: 24, w: 9, z: 3, idle: 'bob', word: '안전띠', wordEn: 'seat belt',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'soli', t: '딸깍! 안전띠 꼭!', en: 'Click! Seat belt on!' } } },
        { id: 'bangul', img: 'bangul_happy', x: 26, y: 54, flip: true, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'bounce', sfx: 'siren_fire', say: { who: 'bangul', t: '삐뽀삐뽀! 내일 또 만나요!', en: 'Nee-naw! See you tomorrow!' } } },
        { id: 'bandi', img: 'bandi_happy', x: 62, y: 54, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'sheet:bandi_siren', sfx: 'siren_police', say: { who: 'bandi', t: '위우위우, 안녕히 주무세요.', en: 'Wee-woo! Good night, sleep tight.' } } },
        { id: 'soli', img: 'soli_hug', x: 86, y: 52, w: 11, z: 2, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'soli', t: '고마워, 반디야!', en: 'Thank you, Bandi!' } } },
      ],
      feel: { who: 'soli', ans: 'happy', why: { t: '콩이를 찾고 엄마에게 갔거든요.', en: 'She found Kongi and got back to her mom.' } },
    },
    {
      id: 'p13', bg: 'p12', level: 'older', next: 'end',   // 안전 퀴즈(스스로 읽기만)
      lines: [{ who: 'narr', t: '안전 약속 퀴즈! 알맞은 답을 골라 보세요.' }],
      quiz: [
        { q: '불이 나면 몇 번에 전화할까요?', opts: ['112', '119', '114'], answer: 1,
          explain: '불이 나거나 많이 다치면 119예요. 소방차와 구급차가 달려와요.' },
        { q: '길을 잃었을 때 경찰을 부르는 번호는 무엇일까요?', opts: ['119', '1004', '112'], answer: 2,
          explain: '112는 경찰을 부르는 번호예요. 길을 잃으면 그 자리에 멈추고 112나 가까운 어른에게 도움을 청해요.' },
        { q: '횡단보도는 어떻게 건너야 할까요?', opts: ['초록 불에 손을 들고 좌우를 살피며 천천히', '빨간 불이어도 뛰어서 빨리', '휴대폰을 보면서 걸어서'], answer: 0,
          explain: '초록 불이 켜지면 손을 들고 왼쪽, 오른쪽을 살핀 뒤 차가 멈춘 걸 보고 천천히 건너요.' },
        { q: '‘소화기’는 무엇일까요?', opts: ['빵을 굽는 오븐', '물을 받아 두는 양동이', '작은 불을 끌 때 쓰는 통'], answer: 2,
          explain: '소화기는 작은 불을 끌 때 쓰는 통이에요. 불이 크면 먼저 밖으로 나가서 119에 전화해요.' },
      ],
    },
  ],
});
