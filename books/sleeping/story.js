// 「잠자는 숲속의 {hero}」 — 페로 · 그림 형제의 옛이야기(저작권 없음)를 3~8살용으로 순하게 다시 씀.
// 디즈니판 이름 · 모습(오로라 · 말레피센트 · 이름 붙은 세 요정 · 용으로 변신)은 쓰지 않음. 무서운 저주 대신 '오래 자는 잠' ·
// 심술 난 투덜 요정 · 장미 숲. 끝은 입맞춤이 아니라 친구들의 노래 + 해님 요정의 선물 + 아침 햇살로 깨어남, 투덜 요정과 화해.
//
// 얼굴 넣기 이야기(docs/face.md): 최상위 face 가 있으면 엔진이 첫 화면(공주 · 왕자 · 이름 · 사진)을 띄움.
//   글 토큰 {name} · {hero} · {name이} 처럼 조사 붙은 토큰. 이름이 없으면 {name} = 공주님 · 왕자님.
//   img / face 의 { princess, prince } = 고른 주인공 쪽 하나. prop 의 face: {x, y, w, rot} = 그 그림 속 얼굴 자리(%) · photo = 아이 사진이 있을 때 쓰는 그림 <img>_photo(아이 얼굴 비율, 12-04)의 얼굴 자리.
//   잠든 쪽은 얼굴을 그리지 않음(뒷모습 · 멀리 · 이불) — 웃는 얼굴은 꿈 풍선(dream)에만.
// 음성: {name} 이 든 줄은 이름 대신 '공주님'(왕자는 '_prince' 파일에 '왕자님')으로 읽음 — 이름은 글에만(또는 엄마 아빠 녹음).
//   주인공(hero) 대사도 왕자면 '_prince' 파일(face.princeVoice 목소리). 주인공 대사에는 {name} 을 넣지 않음.
// 수준(young · older)은 아직 없음 — 수준 작업에서 lines 를 바탕으로 덧붙임. 갈래 보기 글(opts.t)에는 토큰을 넣지 않음(아기 수준 음성 _c1).
// 그림 이름 = books/sleeping/art/<이름>.webp (아직 없음 — 임시 그림으로 돌아감)
// 12-04 덧붙임(docs/story-format.md): en · qEn · hintEn · namesEn(영어로 듣기, 주인공 = {Name}) · word/wordEn · feel · draw · talk · order
STORY({
  cutin: { p06: 'cutin_friends', p08: 'cutin_fairy' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { fairy_sun: { dir: 'anim/fairy', w: 1.185, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, bird: { dir: 'anim/sbird', w: 1.056, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, grumpy_happy: { dir: 'anim/grumpy', w: 1.136, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // 12-05 sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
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
  namesEn: {
    hero: '{Name}', fairy: 'Sun Fairy', grumpy: 'Grumpy Fairy', bird: 'Goldie', king: 'King',
    fairy_song: 'Song Fairy', fairy_smile: 'Smile Fairy', cake: 'Cake', spindle: 'Spindle', wheel: 'Spinning Wheel', bed: 'Bed',
    queen: 'Queen', cat: 'Cat', cook: 'Cook', dream: 'Dream', window: 'Window', bell: 'Bell', sun_orb: 'Sunshine Marble',
    rabbit: 'Rabbit', squirrel: 'Squirrel', friends: 'Forest Friends',
  },
  talk: [   // 책 끝 '같이 이야기해요' — 정답 없는 열린 질문
    { t: '너라면 투덜 요정을 생일 잔치에 불렀을까?', en: 'Would you have invited the Grumpy Fairy to the birthday party?' },
    { t: '아주 오래 잠을 잔다면 어떤 꿈을 꾸고 싶어?', en: 'If you slept for a very long time, what would you like to dream about?' },
    { t: '친구가 속상해 보이면 너는 어떻게 해 줄 수 있을까?', en: 'If a friend looked sad, what could you do to help?' },
  ],
  order: ['p01', 'p04', 'p06', 'p09'],   // 순서 맞히기 — 잔치 · 탑 · 장미 숲 · 아침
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
        { who: 'narr', t: '옛날 옛적, 장미가 가득한 나라가 있었어요.', en: 'Once upon a time, there was a land full of roses.' },
        { who: 'narr', t: '오늘은 {name}의 생일 잔치 날이에요.', en: "Today is {Name}'s birthday party." },
        { who: 'narr', t: '착한 요정들이 선물을 들고 왔어요.', en: 'Kind fairies came with presents.' },
        { who: 'hero', t: '와, 다들 와 줘서 고마워요!', en: 'Wow, thank you all for coming!' },
      ],
      feel: { who: 'hero', ans: 'happy', why: { t: '생일 잔치에 모두 와 줬어요.', en: 'Everyone came to the birthday party.' } },
      draw: { prop: 'cake', ask: { t: '내가 먹고 싶은 생일 케이크를 그려 볼까요?', en: 'Can you draw the birthday cake you would like to eat?' } },
      young: [{ who: 'narr', t: '오늘은 생일 잔치!' }],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 50, y: 46, w: 16, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.4, y: 19.4, w: 32.3, sy: 0.85, mask: 1 }, prince: { x: 50.1, y: 20.8, w: 32.2, sy: 0.85, mask: 1 } } },                                         // 앞을 보고 웃는 얼굴(사진 자리)
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '오늘은 정말 기쁜 날이에요!', en: 'Today is a very happy day!' } } },
        { id: 'fairy_song', img: 'fairy_song', x: 22, y: 28, w: 10, z: 2, idle: 'bob', word: '요정', wordEn: 'fairy',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '노래 요정은 고운 목소리를 선물했어요.', en: 'The Song Fairy gave a sweet singing voice.' } } },
        { id: 'fairy_smile', img: 'fairy_smile', x: 78, y: 26, w: 10, z: 2, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'giggle', say: { who: 'narr', t: '웃음 요정은 환한 웃음을 선물했어요.', en: 'The Smile Fairy gave a bright smile.' } } },
        { id: 'king', img: 'king_queen', x: 22, y: 56, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'king', t: '우리 {hero}, 생일 축하한다!', en: 'Happy birthday, our dear {Name}!' } } },
        { id: 'cake', img: 'cake', x: 76, y: 62, w: 12, z: 3, idle: 'none', word: '케이크', wordEn: 'cake',
          tap: { anim: 'bounce', sfx: 'sparkle', say: { who: 'narr', t: '딸기 케이크에 초가 반짝반짝!', en: 'The candles twinkle on the strawberry cake!' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02_hall',
      lines: [
        { who: 'narr', t: '그때 문이 쾅! 열렸어요.', en: 'Then the door flew open. Bang!' },
        { who: 'narr', t: '초대를 못 받은 투덜 요정이었어요.', en: 'It was the Grumpy Fairy, who was not invited.' },
        { who: 'grumpy', t: '흥! 나만 빼고 잔치를 하다니!', en: 'Hmph! A party without me!' },
        { who: 'grumpy', t: '이 물레 가락을 만지면 모두 아주 오래 잠들 거야!', en: 'If this spindle is touched, everyone will sleep for a very long time!' },
      ],
      feel: { who: 'grumpy', ans: 'angry', why: { t: '혼자만 잔치에 초대받지 못했어요.', en: 'Only she was not invited to the party.' } },
      // 주인공은 안 그림(놀란 얼굴은 사진 한 장과 안 맞음)
      young: [{ who: 'narr', t: '쾅! 투덜 요정이야.' }],
      props: [
        { id: 'grumpy', img: 'grumpy_pout', x: 64, y: 38, enter: [104, 34], w: 16, z: 3, idle: 'sway',
          tap: { anim: 'shake', sfx: 'hmph', say: { who: 'grumpy', t: '흥! 나도 케이크 좋아한단 말이야.', en: 'Hmph! I like cake too, you know.' } } },
        { id: 'spindle', img: 'spindle', x: 42, y: 50, w: 8, z: 3, idle: 'bob', word: '물레 가락', wordEn: 'spindle',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '뾰족한 물레 가락이 반짝여요.', en: 'The pointy spindle sparkles.' } } },
        { id: 'king', img: 'king_queen_surprised', x: 18, y: 50, w: 20, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'boing', say: { who: 'narr', t: '모두 깜짝 놀랐어요.', en: 'Everyone was very surprised.' } } },
      ],
    },
    {
      id: 'p03', bg: 'p02_hall',
      lines: [
        { who: 'narr', t: '그러자 막내 해님 요정이 사뿐 날아왔어요.', en: 'Then the youngest fairy, the Sun Fairy, flew in lightly.' },
        { who: 'fairy', t: '걱정 마세요. 잠은 언젠가 깨요.', en: "Don't worry. Everyone will wake up someday." },
        { who: 'fairy', t: '친구들의 노래와 제 선물, 아침 햇살이 깨워 줄 거예요.', en: "Friends' songs, my gift, and the morning sun will wake you up." },
      ],
      young: [{ who: 'narr', t: '걱정 마, 햇살 선물!' }],
      props: [
        { id: 'fairy', img: 'fairy_sun', x: 56, y: 30, enter: [80, -12], w: 12, z: 3, idle: 'bob', word: '요정', wordEn: 'fairy',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '이건 햇살 구슬이에요. 잘 간직해요.', en: 'This is a sunshine marble. Keep it safe.' } } },
        { id: 'sun_orb', img: 'sun_orb', x: 66, y: 46, w: 6, z: 4, idle: 'bob', word: '구슬', wordEn: 'marble',
          tap: { anim: 'sparkle', sfx: 'sparkle', say: { who: 'narr', t: '햇살 구슬이 따뜻하게 빛나요.', en: 'The sunshine marble glows warmly.' } } },
        { id: 'hero', img: { princess: 'princess_idle', prince: 'prince_idle' }, x: 30, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.1, y: 20.8, w: 38.4, sy: 0.85, mask: 1 }, prince: { x: 50.0, y: 17.6, w: 30.7, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '고마워요, 해님 요정님!', en: 'Thank you, Sun Fairy!' } } },
      ],
    },
    {
      id: 'p04', bg: 'p04_tower',
      lines: [
        { who: 'narr', t: '어느 날, {name은} 탑 꼭대기 방에 올라갔어요.', en: 'One day, {Name} climbed up to the room at the top of the tower.' },
        { who: 'narr', t: '반짝이는 물레 가락이 보였어요.', en: 'There was a shiny spindle.' },
        { who: 'narr', t: '살짝 만지자… 하아암, 스르르 졸음이 왔어요.', en: 'Just one little touch… yawn, so sleepy, sleepy.' },
      ],
      young: [{ who: 'narr', t: '하아암, 졸려요.' }],
      props: [
        // 뒷모습(얼굴 안 보임) — 사진을 붙이지 않음
        { id: 'hero', img: { princess: 'princess_back', prince: 'prince_back' }, x: 38, y: 50, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '{hero이} 하품을 했어요. 하아암~', en: '{Name} gave a big yawn. Yaaawn~' } } },
        { id: 'wheel', img: 'spinning_wheel', x: 64, y: 46, w: 18, z: 2, idle: 'none', word: '물레', wordEn: 'spinning wheel',
          tap: { anim: 'spin', sfx: 'swoosh', say: { who: 'narr', t: '물레가 빙글빙글 돌아요.', en: 'The spinning wheel goes round and round.' } } },
      ],
    },
    {
      id: 'p05', bg: 'p05_sleep_castle',
      lines: [
        { who: 'narr', t: '그러자 온 성이 스르르 잠들었어요.', en: 'Then the whole castle fell fast asleep.' },
        { who: 'narr', t: '임금님도 왕비님도, 고양이도 쿨쿨.', en: 'The King, the Queen, and even the cat. Zzz.' },
        { who: 'narr', t: '성 둘레에는 장미 덩굴이 자라 숲이 되었어요.', en: 'Rose vines grew all around the castle and became a forest.' },
      ],
      young: [{ who: 'narr', t: '모두 쿨쿨 잠들었어.' }],
      props: [
        { id: 'king', img: 'king_sleep', x: 20, y: 54, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'buzz', say: { who: 'narr', t: '드르렁~ 임금님이 코를 골아요.', en: 'Snore~ The King is snoring.' } } },
        { id: 'queen', img: 'queen_sleep', x: 36, y: 56, w: 14, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '왕비님은 새근새근 자요.', en: 'The Queen sleeps softly.' } } },
        { id: 'cat', img: 'cat_sleep', x: 54, y: 64, w: 9, z: 3, idle: 'breathe', word: '고양이', wordEn: 'cat',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '고양이는 꿈에서 생선을 먹나 봐요.', en: 'Maybe the cat is eating fish in its dream.' } } },
        { id: 'cook', img: 'cook_sleep', x: 68, y: 52, w: 12, z: 2, idle: 'breathe', word: '요리사', wordEn: 'cook',
          tap: { anim: 'wiggle', sfx: 'buzz', say: { who: 'narr', t: '요리사도 국자를 든 채 쿨쿨.', en: 'The cook is asleep too, still holding a ladle.' } } },
        // 멀리 탑 창문 속 침대(아주 작게, 이불 덮음) — 사진 안 붙임
        { id: 'bed', img: 'tower_bed_far', x: 84, y: 26, w: 12, z: 1, idle: 'none', word: '침대', wordEn: 'bed',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '탑 위에서 {hero이} 새근새근 자요.', en: '{Name} is sleeping softly up in the tower.' } } },
      ],
    },
    {
      id: 'p06', bg: 'p06_rose_forest',
      lines: [
        { who: 'narr', t: '아주아주 오랜 시간이 지났어요.', en: 'A long, long time went by.' },
        { who: 'narr', t: '아기 새 노랑이가 장미 숲에 왔어요.', en: 'A baby bird named Goldie came to the rose forest.' },
        { who: 'bird', t: '친구들아, 어디 있니? 같이 노래하자!', en: "Friends, where are you? Let's sing together!" },
      ],
      young: [{ who: 'narr', t: '짹짹! 친구들 어디 있니?' }],
      props: [
        { id: 'bird', img: 'bird', x: 50, y: 20, enter: [-8, 4], w: 9, z: 3, idle: 'bob', word: '새', wordEn: 'bird',
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'bird', t: '짹짹! 숨은 친구들을 찾아 줘요.', en: 'Tweet tweet! Please find my hiding friends.' } } },
      ],
      activity: { type: 'find', hint: '장미 숲에 숨은 친구 넷을 찾아 보세요', hintEn: 'Find the four friends hiding in the rose forest',
                  items: [
                    { img: 'friend_rabbit', x: 18, y: 62, w: 9 },
                    { img: 'friend_squirrel', x: 80, y: 30, w: 7 },
                    { img: 'friend_hedgehog', x: 66, y: 70, w: 8 },
                    { img: 'friend_deer', x: 30, y: 32, w: 10 },
                  ],
                  done: { sfx: 'sparkle', say: { who: 'narr', t: '숲속 친구들이 다 모였어요!', en: 'All the forest friends are here!' } } },
    },
    {
      id: 'p07', bg: 'p07_tower_room',
      lines: [
        { who: 'narr', t: '친구들은 탑 창문 아래에서 노래했어요.', en: 'The friends sang under the tower window.' },
        { who: 'bird', t: '랄라 랄라, {name야}, 아침이 와요!', en: 'La la la la, {Name}, morning is coming!' },
        { who: 'narr', t: '{name은} 꿈속에서 빙그레 웃었어요.', en: '{Name} smiled in a dream.' },
      ],
      young: [{ who: 'narr', t: '랄라 랄라, 노래해요.' }],
      props: [
        // 잠든 모습: 이불을 코까지 덮고 옆으로 — 얼굴 안 그림. 웃는 얼굴은 꿈 풍선 속에만.
        { id: 'hero', img: { princess: 'princess_sleep', prince: 'prince_sleep' }, x: 40, y: 56, w: 26, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '새근새근, 깊이 잠들었어요.', en: 'Sound asleep, breathing softly.' } } },
        { id: 'dream', img: { princess: 'dream_princess', prince: 'dream_prince' }, x: 66, y: 22, w: 20, z: 3, idle: 'bob',
          // 12-05: 꿈 풍선은 풍선 안의 작은 아이 그림 그대로(얼굴 사진 안 붙임) — 전신 공주가 같이 그려진 옛 그림은 공주가 둘로 보였음
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'narr', t: '꿈속에서 친구들과 놀고 있나 봐요.', en: 'Maybe playing with friends in a dream.' } } },
        { id: 'friends', img: 'friends_sing', x: 82, y: 62, w: 18, z: 3, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'bird', t: '랄라라~ 일어나요!', en: 'La la la~ Wake up!' } } },
      ],
    },
    {
      id: 'p08', bg: 'p07_tower_room',
      lines: [
        { who: 'narr', t: '그때 노랑이는 해님 요정의 선물이 생각났어요.', en: "Then Goldie remembered the Sun Fairy’s gift." },
        { who: 'fairy', t: '햇살 구슬을 창가에 놓아 주세요.', en: 'Please put the sunshine marble by the window.' },
      ],
      young: [{ who: 'narr', t: '반짝! 햇살 구슬.' }],
      props: [
        { id: 'window', img: 'window_closed', x: 66, y: 34, w: 22, z: 2, idle: 'none', word: '창문', wordEn: 'window' },
        { id: 'hero', img: { princess: 'princess_sleep', prince: 'prince_sleep' }, x: 32, y: 58, w: 24, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '아직 쿨쿨 자고 있어요.', en: 'Still fast asleep. Zzz.' } } },
        { id: 'fairy', img: 'fairy_sun', x: 88, y: 20, w: 9, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '구슬을 창가로 가져가요!', en: 'Take the marble to the window!' } } },
      ],
      activity: { type: 'drag', item: 'sun_orb', target: 'window', from: [14, 40], hint: '햇살 구슬을 창가로 가져가 보세요', hintEn: 'Move the sunshine marble to the window',
                  done: { swap: { window: 'window_sun' }, anim: { window: 'sparkle' }, sfx: 'sparkle',
                          say: { who: 'narr', t: '창문이 열리고 아침 햇살이 쏟아졌어요!', en: 'The window opened, and morning sunshine poured in!' } } },
    },
    {
      id: 'p09', bg: 'p09_morning',
      lines: [
        { who: 'narr', t: '노래와 선물과 햇살이 {name을} 깨웠어요.', en: 'The songs, the gift, and the sunshine woke {Name} up.' },
        { who: 'hero', t: '하아, 잘 잤다! 좋은 아침이에요!', en: 'Ahh, I slept so well! Good morning!' },
        { who: 'narr', t: '종을 울려서 모두 깨워 볼까요?', en: "Shall we ring the bell and wake everyone up?" },
      ],
      young: [{ who: 'narr', t: '딩동댕! 일어나요!' }],
      props: [
        // 일어나 기지개 — 앞을 보고 활짝 웃음(사진 자리)
        { id: 'hero', img: { princess: 'princess_wake', prince: 'prince_wake' }, x: 28, y: 44, w: 18, z: 3, idle: 'breathe',
          face: { x: 50, y: 18, w: 30, rot: 0, photo: { princess: { x: 49.7, y: 19.5, w: 29.1, sy: 0.85, mask: 1 }, prince: { x: 50.2, y: 19.6, w: 28.1, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '모두 일어나요! 아침이에요!', en: "Wake up, everyone! It's morning!" } } },
        { id: 'bell', img: 'bell', x: 70, y: 22, w: 10, z: 3, idle: 'sway', word: '종', wordEn: 'bell' },
        { id: 'king', img: 'king_sleep', x: 54, y: 58, w: 13, z: 2, idle: 'breathe', word: '임금님', wordEn: 'king' },
        { id: 'queen', img: 'queen_sleep', x: 70, y: 60, w: 13, z: 2, idle: 'breathe', word: '왕비님', wordEn: 'queen' },
        { id: 'cat', img: 'cat_sleep', x: 86, y: 66, w: 9, z: 3, idle: 'breathe' },
      ],
      activity: { type: 'tapmany', target: 'bell', times: 6, meter: '🔔', sfx: 'twinkle', hint: '종을 톡톡 울려 모두 깨워요', hintEn: 'Tap the bell to wake everyone up',
                  done: { swap: { king: 'king_awake', queen: 'queen_awake', cat: 'cat_awake' },
                          anim: { king: 'hop', queen: 'hop', cat: 'hop' }, sfx: 'success',
                          say: { who: 'narr', t: '모두모두 잠에서 깨어났어요!', en: 'Everyone woke up!' } } },
    },
    {
      id: 'p10', bg: 'p10_garden',
      lines: [
        { who: 'narr', t: '그런데 장미 덤불 뒤에 누가 있어요.', en: 'But someone is behind the rose bush.' },
        { who: 'grumpy', t: '나도… 사실은 같이 놀고 싶었어.', en: 'I… really wanted to play with you, too.' },
        { who: 'narr', t: '{name은} 투덜 요정에게 다가갔어요.', en: '{Name} walked over to the Grumpy Fairy.' },
      ],
      young: [{ who: 'narr', t: '같이 놀고 싶었대.' }],
      props: [
        { id: 'grumpy', img: 'grumpy_sad', x: 64, y: 46, w: 14, z: 3, idle: 'sway',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'grumpy', t: '심술부려서 미안해.', en: "I'm sorry I was so grumpy." } } },
        { id: 'hero', img: { princess: 'princess_idle', prince: 'prince_idle' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.1, y: 20.8, w: 38.4, sy: 0.85, mask: 1 }, prince: { x: 50.0, y: 17.6, w: 30.7, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '괜찮아요. 우리 친구 해요!', en: "It's okay. Let's be friends!" } } },
      ],
      choice: { q: '{name은} 어떻게 할까요?', qEn: 'What should {Name} do?', opts: [
        { t: '같이 놀자고 해요', en: 'Ask her to play together', go: 'p11a', icon: '🤝', img: 'card_p11a' },
        { t: '케이크를 나눠 줘요', en: 'Share the cake', go: 'p11b', icon: '🍰', img: 'card_p11b' },
      ] },
    },
    {
      id: 'p11a', bg: 'p10_garden', next: 'p12',
      lines: [
        { who: 'hero', t: '투덜 요정님, 우리랑 같이 놀아요!', en: 'Grumpy Fairy, come and play with us!' },
        { who: 'narr', t: '투덜 요정의 얼굴이 활짝 펴졌어요.', en: "The Grumpy Fairy's face lit up." },
        { who: 'grumpy', t: '정말? 고마워!', en: 'Really? Thank you!' },
      ],
      young: [{ who: 'narr', t: '우리 같이 놀자!' }],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.4, y: 19.4, w: 32.3, sy: 0.85, mask: 1 }, prince: { x: 50.1, y: 20.8, w: 32.2, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '술래잡기 하자!', en: "Let's play tag!" } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 62, y: 44, w: 14, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '이제 투덜 말고 방글 요정이야!', en: "I'm not grumpy now. I'm the Smiley Fairy!" } } },
        { id: 'friends', img: 'friends_sing', x: 84, y: 62, w: 16, z: 2, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'narr', t: '숲속 친구들도 신이 났어요.', en: 'The forest friends are happy too.' } } },
      ],
    },
    {
      id: 'p11b', bg: 'p10_garden', next: 'p12',
      lines: [
        { who: 'hero', t: '이 케이크, 같이 먹어요!', en: "Let's eat this cake together!" },
        { who: 'narr', t: '투덜 요정은 한입 먹고 빙그레 웃었어요.', en: 'The Grumpy Fairy took a bite and smiled.' },
        { who: 'grumpy', t: '음, 달콤해! 고마워!', en: 'Mmm, so sweet! Thank you!' },
      ],
      young: [{ who: 'narr', t: '케이크 냠냠, 같이!' }],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 34, y: 46, w: 15, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.4, y: 19.4, w: 32.3, sy: 0.85, mask: 1 }, prince: { x: 50.1, y: 20.8, w: 32.2, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '맛있지요?', en: 'Yummy, right?' } } },
        { id: 'cake', img: 'cake', x: 50, y: 60, w: 11, z: 4, idle: 'none', word: '케이크', wordEn: 'cake',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '딸기가 듬뿍 든 케이크예요.', en: 'This cake is full of strawberries.' } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 66, y: 44, w: 14, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '한 조각 더 먹어도 돼?', en: 'May I have one more piece?' } } },
      ],
    },
    {
      id: 'p12', bg: 'p01_party', next: 'end',
      lines: [
        { who: 'narr', t: '성에서는 다시 즐거운 잔치가 열렸어요.', en: 'A happy party began at the castle again.' },
        { who: 'narr', t: '투덜 요정도 이제 방글방글 웃어요.', en: 'Now the Grumpy Fairy is smiling, too.' },
        { who: 'hero', t: '친구들아, 고마워! 우리 같이 노래하자!', en: "Thank you, friends! Let's sing together!" },
      ],
      feel: { who: 'grumpy', ans: 'happy', why: { t: '친구가 생겨서 잔치에 함께해요.', en: 'She made friends and joined the party.' } },
      young: [{ who: 'narr', t: '모두 함께 랄랄라!' }],
      props: [
        { id: 'hero', img: { princess: 'princess_happy', prince: 'prince_happy' }, x: 50, y: 44, w: 18, z: 3, idle: 'breathe',
          face: { x: 50, y: 17, w: 30, rot: 0, photo: { princess: { x: 50.4, y: 19.4, w: 32.3, sy: 0.85, mask: 1 }, prince: { x: 50.1, y: 20.8, w: 32.2, sy: 0.85, mask: 1 } } },
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'hero', t: '오늘이 제일 좋은 날이에요!', en: 'Today is the best day ever!' } } },
        { id: 'king', img: 'king_queen', x: 20, y: 54, w: 18, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'king', t: '잘 잤니, 우리 {hero}?', en: 'Did you sleep well, our dear {Name}?' } } },
        { id: 'grumpy', img: 'grumpy_happy', x: 74, y: 34, w: 12, z: 3, idle: 'bob',
          tap: { anim: 'spin', sfx: 'giggle', say: { who: 'grumpy', t: '다음 잔치엔 나도 꼭 불러 줘!', en: 'Please invite me to the next party!' } } },
        { id: 'friends', img: 'friends_sing', x: 82, y: 62, w: 16, z: 2, idle: 'bob',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'bird', t: '랄라라~ 축하해요!', en: 'La la la~ Hooray!' } } },
        { id: 'fairy', img: 'fairy_sun', x: 30, y: 22, w: 9, z: 3, idle: 'bob',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'fairy', t: '거봐요, 햇살이 깨워 줬지요?', en: 'See? The sunshine woke you up!' } } },
      ],
    },
  ],
});
