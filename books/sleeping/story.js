// 「잠자는 숲속의 {hero}」 — 페로 · 그림 형제의 옛이야기(저작권 없음)를 3~8살용으로 순하게 다시 씀.
// 디즈니판 이름 · 모습(오로라 · 말레피센트 · 이름 붙은 세 요정 · 용으로 변신)은 쓰지 않음. 무서운 저주 대신 '오래 자는 잠' ·
// 심술 난 투덜 요정 · 장미 숲. 끝은 입맞춤이 아니라 친구들의 노래 + 해님 요정의 선물 + 아침 햇살로 깨어남, 투덜 요정과 화해.
//
// 얼굴 넣기 이야기(docs/face.md): 최상위 face 가 있으면 엔진이 첫 화면(공주 · 왕자 · 이름 · 사진)을 띄움.
//   글 토큰 {name} · {hero} · {name이} 처럼 조사 붙은 토큰. 이름이 없으면 {name} = 공주님 · 왕자님.
//   img / face 의 { princess, prince } = 고른 주인공 쪽 하나. prop 의 face: {x, y, w, rot} = 그 그림 속 얼굴 자리(%).
//   잠든 쪽은 얼굴을 그리지 않음(뒷모습 · 멀리 · 이불) — 웃는 얼굴은 꿈 풍선(dream)에만.
// 음성: {name} 이 든 줄은 이름 대신 '공주님'(왕자는 '_prince' 파일에 '왕자님')으로 읽음 — 이름은 글에만(또는 엄마 아빠 녹음).
//   주인공(hero) 대사도 왕자면 '_prince' 파일(face.princeVoice 목소리). 주인공 대사에는 {name} 을 넣지 않음.
// 수준(young · older)은 아직 없음 — 수준 작업에서 lines 를 바탕으로 덧붙임. 갈래 보기 글(opts.t)에는 토큰을 넣지 않음(아기 수준 음성 _c1).
// 그림 이름 = books/sleeping/art/<이름>.webp (아직 없음 — 임시 그림으로 돌아감)
STORY({
  id: 'sleeping', title: '잠자는 숲속의 {hero}', cover: 'cover',
  intro: '마법에 걸린 성, 우리 아이가 주인공이 돼요', category: '옛이야기', color: '#c58fd6',   // 책장(books/catalog.js, tools/make_catalog.js)
  face: { tint: '#f5c6a5', line: '#8a5a3c', princeVoice: 'InJoon' },   // 얼굴 색을 끌어올 그림책 피부색 · 테두리 선 색 · 왕자 대사 목소리
  voices: { narr: 'SunHi', hero: 'SunHi', fairy: 'SunHi', grumpy: 'InJoon', bird: 'SunHi', king: 'InJoon' },
  rate: { narr: '-10%' },
  pitch: { hero: '+15Hz', fairy: '+25Hz', bird: '+35Hz', grumpy: '+8Hz' },
  names: {
    hero: '{name}', fairy: '해님 요정', grumpy: '투덜 요정', bird: '노랑이', king: '임금님',
    fairy_song: '노래 요정', fairy_smile: '웃음 요정', cake: '케이크', spindle: '물레 가락', wheel: '물레', bed: '침대',
    queen: '왕비님', cat: '고양이', cook: '요리사', dream: '꿈', window: '창문', bell: '종', sun_orb: '햇살 구슬',
    rabbit: '토끼', squirrel: '다람쥐', friends: '숲속 친구들',
  },
  stickers: [   // 스티커북(docs/story-format.md '스티커') — 이 책은 어린이 글만, 퀴즈 없음
    { id: 'bird', img: 'bird', name: '노랑이', how: 'activity:p06' },
    { id: 'sun', img: 'sun_orb', name: '햇살 구슬', how: 'activity:p08' },
    { id: 'bell', img: 'bell', name: '종', how: 'activity:p09' },
    { id: 'grumpy', img: 'grumpy_happy', name: '투덜 요정', how: 'finish' },
  ],
  pages: [
    {
      id: 'p01', bg: 'p01_party',
      lines: [
        { who: 'narr', t: '옛날 옛적, 장미가 가득한 나라가 있었어요.' },
        { who: 'narr', t: '오늘은 {name}의 생일 잔치 날이에요.' },
        { who: 'narr', t: '착한 요정들이 선물을 들고 왔어요.' },
        { who: 'hero', t: '와, 다들 와 줘서 고마워요!' },
      ],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 50, y: 46, w: 16, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },                                         // 앞을 보고 웃는 얼굴(사진 자리)
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '오늘은 정말 기쁜 날이에요!' } } },
        { id: 'fairy_song', img: 'fairy_song', x: 22, y: 28, w: 10, z: 2, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '노래 요정은 고운 목소리를 선물했어요.' } } },
        { id: 'fairy_smile', img: 'fairy_smile', x: 78, y: 26, w: 10, z: 2, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'giggle', say: { who: 'narr', t: '웃음 요정은 환한 웃음을 선물했어요.' } } },
        { id: 'king', img: 'king_queen', x: 22, y: 56, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'king', t: '우리 {hero}, 생일 축하한다!' } } },
        { id: 'cake', img: 'cake', x: 76, y: 62, w: 12, z: 3, idle: 'none',
          tap: { anim: 'bounce', sfx: 'sparkle', say: { who: 'narr', t: '딸기 케이크에 초가 반짝반짝!' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02_hall',
      lines: [
        { who: 'narr', t: '그때 문이 쾅! 열렸어요.' },
        { who: 'narr', t: '초대를 못 받은 투덜 요정이었어요.' },
        { who: 'grumpy', t: '흥! 나만 빼고 잔치를 하다니!' },
        { who: 'grumpy', t: '이 물레 가락을 만지면 모두 아주 오래 잠들 거야!' },
      ],
      // 주인공은 안 그림(놀란 얼굴은 사진 한 장과 안 맞음)
      props: [
        { id: 'grumpy', img: 'grumpy_pout', x: 64, y: 38, w: 16, z: 3, idle: 'sway',
          tap: { anim: 'shake', sfx: 'hmph', say: { who: 'grumpy', t: '흥! 나도 케이크 좋아한단 말이야.' } } },
        { id: 'spindle', img: 'spindle', x: 42, y: 50, w: 8, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '뾰족한 물레 가락이 반짝여요.' } } },
        { id: 'king', img: 'king_queen_surprised', x: 18, y: 50, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'boing', say: { who: 'narr', t: '모두 깜짝 놀랐어요.' } } },
      ],
    },
    {
      id: 'p03', bg: 'p02_hall',
      lines: [
        { who: 'narr', t: '그러자 막내 해님 요정이 사뿐 날아왔어요.' },
        { who: 'fairy', t: '걱정 마세요. 잠은 언젠가 깨요.' },
        { who: 'fairy', t: '친구들의 노래와 제 선물, 아침 햇살이 깨워 줄 거예요.' },
      ],
      props: [
        { id: 'fairy', img: 'fairy_sun', x: 56, y: 30, w: 12, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '이건 햇살 구슬이에요. 잘 간직해요.' } } },
        { id: 'sun_orb', img: 'sun_orb', x: 66, y: 46, w: 6, z: 4, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'sparkle', say: { who: 'narr', t: '햇살 구슬이 따뜻하게 빛나요.' } } },
        { id: 'hero', img: { princess: 'princess_idle', prince: 'prince_idle' }, x: 30, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '고마워요, 해님 요정님!' } } },
      ],
    },
    {
      id: 'p04', bg: 'p04_tower',
      lines: [
        { who: 'narr', t: '어느 날, {name은} 탑 꼭대기 방에 올라갔어요.' },
        { who: 'narr', t: '반짝이는 물레 가락이 보였어요.' },
        { who: 'narr', t: '살짝 만지자… 하아암, 스르르 졸음이 왔어요.' },
      ],
      props: [
        // 뒷모습(얼굴 안 보임) — 사진을 붙이지 않음
        { id: 'hero', img: { princess: 'princess_back', prince: 'prince_back' }, x: 38, y: 50, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '{hero이} 하품을 했어요. 하아암~' } } },
        { id: 'wheel', img: 'spinning_wheel', x: 64, y: 46, w: 18, z: 2, idle: 'none',
          tap: { anim: 'spin', sfx: 'swoosh', say: { who: 'narr', t: '물레가 빙글빙글 돌아요.' } } },
      ],
    },
    {
      id: 'p05', bg: 'p05_sleep_castle',
      lines: [
        { who: 'narr', t: '그러자 온 성이 스르르 잠들었어요.' },
        { who: 'narr', t: '임금님도 왕비님도, 고양이도 쿨쿨.' },
        { who: 'narr', t: '성 둘레에는 장미 덩굴이 자라 숲이 되었어요.' },
      ],
      props: [
        { id: 'king', img: 'king_sleep', x: 20, y: 54, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'buzz', say: { who: 'narr', t: '드르렁~ 임금님이 코를 골아요.' } } },
        { id: 'queen', img: 'queen_sleep', x: 36, y: 56, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '왕비님은 새근새근 자요.' } } },
        { id: 'cat', img: 'cat_sleep', x: 54, y: 64, w: 9, z: 3, idle: 'breathe',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '고양이는 꿈에서 생선을 먹나 봐요.' } } },
        { id: 'cook', img: 'cook_sleep', x: 68, y: 52, w: 12, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'buzz', say: { who: 'narr', t: '요리사도 국자를 든 채 쿨쿨.' } } },
        // 멀리 탑 창문 속 침대(아주 작게, 이불 덮음) — 사진 안 붙임
        { id: 'bed', img: 'tower_bed_far', x: 84, y: 26, w: 12, z: 1, idle: 'none',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '탑 위에서 {hero이} 새근새근 자요.' } } },
      ],
    },
    {
      id: 'p06', bg: 'p06_rose_forest',
      lines: [
        { who: 'narr', t: '아주아주 오랜 시간이 지났어요.' },
        { who: 'narr', t: '아기 새 노랑이가 장미 숲에 왔어요.' },
        { who: 'bird', t: '친구들아, 어디 있니? 같이 노래하자!' },
      ],
      props: [
        { id: 'bird', img: 'bird', x: 50, y: 20, w: 9, z: 3, idle: 'bob',
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'bird', t: '짹짹! 숨은 친구들을 찾아 줘요.' } } },
      ],
      activity: { type: 'find', hint: '장미 숲에 숨은 친구 넷을 찾아 보세요',
                  items: [
                    { img: 'friend_rabbit', x: 18, y: 62, w: 9 },
                    { img: 'friend_squirrel', x: 80, y: 30, w: 7 },
                    { img: 'friend_hedgehog', x: 66, y: 70, w: 8 },
                    { img: 'friend_deer', x: 30, y: 32, w: 10 },
                  ],
                  done: { sfx: 'sparkle', say: { who: 'narr', t: '숲속 친구들이 다 모였어요!' } } },
    },
    {
      id: 'p07', bg: 'p07_tower_room',
      lines: [
        { who: 'narr', t: '친구들은 탑 창문 아래에서 노래했어요.' },
        { who: 'bird', t: '랄라 랄라, {name야}, 아침이 와요!' },
        { who: 'narr', t: '{name은} 꿈속에서 빙그레 웃었어요.' },
      ],
      props: [
        // 잠든 모습: 이불을 코까지 덮고 옆으로 — 얼굴 안 그림. 웃는 얼굴은 꿈 풍선 속에만.
        { id: 'hero', img: { princess: 'princess_sleep', prince: 'prince_sleep' }, x: 40, y: 56, w: 26, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '새근새근, 깊이 잠들었어요.' } } },
        { id: 'dream', img: { princess: 'dream_princess', prince: 'dream_prince' }, x: 66, y: 24, w: 17, z: 3, idle: 'bob',
          face: { x: 52, y: 44, w: 40, rot: 0 },                                         // 꿈 풍선 속 웃는 얼굴
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '꿈속에서 친구들과 놀고 있나 봐요.' } } },
        { id: 'friends', img: 'friends_sing', x: 82, y: 62, w: 18, z: 3, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'bird', t: '랄라라~ 일어나요!' } } },
      ],
    },
    {
      id: 'p08', bg: 'p07_tower_room',
      lines: [
        { who: 'narr', t: '그때 해님 요정의 선물이 생각났어요.' },
        { who: 'fairy', t: '햇살 구슬을 창가에 놓아 주세요.' },
      ],
      props: [
        { id: 'window', img: 'window_closed', x: 66, y: 34, w: 22, z: 2, idle: 'none' },
        { id: 'hero', img: { princess: 'princess_sleep', prince: 'prince_sleep' }, x: 32, y: 58, w: 24, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '아직 쿨쿨 자고 있어요.' } } },
        { id: 'fairy', img: 'fairy_sun', x: 88, y: 20, w: 9, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '구슬을 창가로 가져가요!' } } },
      ],
      activity: { type: 'drag', item: 'sun_orb', target: 'window', from: [14, 40], hint: '햇살 구슬을 창가로 가져가 보세요',
                  done: { swap: { window: 'window_sun' }, anim: { window: 'sparkle' }, sfx: 'sparkle',
                          say: { who: 'narr', t: '창문이 열리고 아침 햇살이 쏟아졌어요!' } } },
    },
    {
      id: 'p09', bg: 'p09_morning',
      lines: [
        { who: 'narr', t: '노래와 선물과 햇살이 {name을} 깨웠어요.' },
        { who: 'hero', t: '하아, 잘 잤다! 좋은 아침이에요!' },
        { who: 'narr', t: '종을 울려서 모두 깨워 볼까요?' },
      ],
      props: [
        // 일어나 기지개 — 앞을 보고 활짝 웃음(사진 자리)
        { id: 'hero', img: { princess: 'princess_wake', prince: 'prince_wake' }, x: 28, y: 44, w: 18, z: 3, idle: 'breathe',
          face: { x: 50, y: 18, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '모두 일어나요! 아침이에요!' } } },
        { id: 'bell', img: 'bell', x: 70, y: 22, w: 10, z: 3, idle: 'sway' },
        { id: 'king', img: 'king_sleep', x: 54, y: 58, w: 13, z: 2, idle: 'breathe' },
        { id: 'queen', img: 'queen_sleep', x: 70, y: 60, w: 13, z: 2, idle: 'breathe' },
        { id: 'cat', img: 'cat_sleep', x: 86, y: 66, w: 9, z: 3, idle: 'breathe' },
      ],
      activity: { type: 'tapmany', target: 'bell', times: 6, meter: '🔔', sfx: 'twinkle', hint: '종을 톡톡 울려 모두 깨워요',
                  done: { swap: { king: 'king_awake', queen: 'queen_awake', cat: 'cat_awake' },
                          anim: { king: 'hop', queen: 'hop', cat: 'hop' }, sfx: 'success',
                          say: { who: 'narr', t: '모두모두 잠에서 깨어났어요!' } } },
    },
    {
      id: 'p10', bg: 'p10_garden',
      lines: [
        { who: 'narr', t: '그런데 장미 덤불 뒤에 누가 있어요.' },
        { who: 'grumpy', t: '나도… 사실은 같이 놀고 싶었어.' },
        { who: 'narr', t: '{name은} 투덜 요정에게 다가갔어요.' },
      ],
      props: [
        { id: 'grumpy', img: 'grumpy_sad', x: 64, y: 46, w: 14, z: 3, idle: 'sway',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'grumpy', t: '심술부려서 미안해.' } } },
        { id: 'hero', img: { princess: 'princess_idle', prince: 'prince_idle' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '괜찮아요. 우리 친구 해요!' } } },
      ],
      choice: { q: '{name은} 어떻게 할까요?', opts: [
        { t: '같이 놀자고 해요', go: 'p11a', icon: '🤝' },
        { t: '케이크를 나눠 줘요', go: 'p11b', icon: '🍰' },
      ] },
    },
    {
      id: 'p11a', bg: 'p10_garden', next: 'p12',
      lines: [
        { who: 'hero', t: '투덜 요정님, 우리랑 같이 놀아요!' },
        { who: 'narr', t: '투덜 요정의 얼굴이 활짝 펴졌어요.' },
        { who: 'grumpy', t: '정말? 고마워!' },
      ],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '술래잡기 하자!' } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 62, y: 44, w: 14, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '이제 투덜 말고 방글 요정이야!' } } },
        { id: 'friends', img: 'friends_sing', x: 84, y: 62, w: 16, z: 2, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'narr', t: '숲속 친구들도 신이 났어요.' } } },
      ],
    },
    {
      id: 'p11b', bg: 'p10_garden', next: 'p12',
      lines: [
        { who: 'hero', t: '이 케이크, 같이 먹어요!' },
        { who: 'narr', t: '투덜 요정은 한입 먹고 빙그레 웃었어요.' },
        { who: 'grumpy', t: '음, 달콤해! 고마워!' },
      ],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '맛있지요?' } } },
        { id: 'cake', img: 'cake', x: 50, y: 60, w: 11, z: 4, idle: 'none',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '딸기가 듬뿍 든 케이크예요.' } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 66, y: 44, w: 14, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '한 조각 더 먹어도 돼?' } } },
      ],
    },
    {
      id: 'p12', bg: 'p01_party', next: 'end',
      lines: [
        { who: 'narr', t: '성에서는 다시 즐거운 잔치가 열렸어요.' },
        { who: 'narr', t: '투덜 요정도 이제 방글방글 웃어요.' },
        { who: 'hero', t: '친구들아, 고마워! 우리 같이 노래하자!' },
      ],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 50, y: 44, w: 18, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0 },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '오늘이 제일 좋은 날이에요!' } } },
        { id: 'king', img: 'king_queen', x: 20, y: 54, w: 18, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'king', t: '잘 잤니, 우리 {hero}?' } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 74, y: 34, w: 12, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '다음 잔치엔 나도 꼭 불러 줘!' } } },
        { id: 'friends', img: 'friends_sing', x: 82, y: 62, w: 16, z: 2, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'bird', t: '랄라라~ 축하해요!' } } },
        { id: 'fairy', img: 'fairy_sun', x: 30, y: 22, w: 9, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '거봐요, 햇살이 깨워 줬지요?' } } },
      ],
    },
  ],
});
