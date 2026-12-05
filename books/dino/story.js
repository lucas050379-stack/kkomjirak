// 8편 「아기 공룡 콩콩이의 엄마 찾기」 — 공룡 그림책(12-05). 대본 docs/drafts/02_dino.md · 그림 C:/dev/_source/kkomjirak/art/dino(gen_newbooks_1205.py, 색연필 + 수채 화풍)
// 배우는 것: 공룡 이름 · 크기 · 프테라노돈은 하늘을 나는 파충류 · 길을 잃으면 그 자리에서 크게 부르기. 무섭지 않게(육식 공룡 없음, 화산은 연기만).
// 형식: docs/story-format.md · 수준 = lines(어린이) · young(아기 한 줄). 스스로 읽기 글 · 영어 글 · 낱말 퀴즈는 아직 없음.
STORY({
  cutin: { p01: 'cutin_kong' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { mom_idle: { dir: 'anim/mom_idle', w: 1.006, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, ankylo: { dir: 'anim/ankylo', w: 1.067, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, act: { n: 4, fps: 8, once: 1 } } }, ptera: { dir: 'anim/ptera', w: 0.997, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, brachio_eat: { dir: 'anim/brachio_eat', w: 0.988, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, brachio: { dir: 'anim/brachio', w: 0.995, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kong_egg: { dir: 'anim/kong_egg', w: 1.067, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, act: { n: 4, fps: 8, once: 1 } } }, kong_call: { dir: 'anim/kong_call', w: 1.057, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, act: { n: 4, fps: 8, once: 1 } } }, kong_scared: { dir: 'anim/kong_scared', w: 1.008, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kong_look: { dir: 'anim/kong_look', w: 1.015, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kong_idle: { dir: 'anim/kong_idle', w: 1.048, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'dino', title: '아기 공룡 콩콩이의 엄마 찾기', cover: 'cover',
  intro: '알에서 깬 콩콩이, 발자국을 따라 엄마를 찾아요', category: '공룡', color: '#6fae5a',
  voices: { narr: 'SunHi', kong: 'SunHi', mom: 'SunHi', brachio: 'InJoon', ptera: 'InJoon', ankylo: 'InJoon' },
  rate: { narr: '-10%', brachio: '-12%' },
  rateYoung: { narr: '-20%' },
  pitch: { kong: '+40Hz', mom: '-8Hz', brachio: '-14Hz', ptera: '+24Hz', ankylo: '+4Hz' },
  names: { kong: '콩콩이', mom: '엄마', brachio: '브라키오', ptera: '프테라', ankylo: '안킬로' },
  talk: [
    { t: '길을 잃으면 어떻게 해야 할까? 콩콩이는 어떻게 했지?' },
    { t: '네가 만나고 싶은 공룡은 누구야? 왜?' },
    { t: '커다란 그림자를 봤을 때 콩콩이 마음은 어땠을까?' },
  ],
  order: ['p01', 'p05', 'p10', 'p11'],
  stickers: [
    { id: 'kong', img: 'kong_idle', name: '콩콩이', how: 'activity:p01' },
    { id: 'footprint', img: 'footprint_round', name: '엄마 발자국', how: 'activity:p03' },
    { id: 'brachio', img: 'brachio', name: '브라키오', how: 'activity:p10' },
    { id: 'mom', img: 'mom_hug', name: '엄마와 콩콩이', how: 'finish' },
  ],
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'narr', t: '고사리 숲 둥지에서 알이 흔들흔들.' },
        { who: 'narr', t: '톡, 톡, 쩌억!' },
      ],
      young: [{ who: 'narr', t: '톡톡, 쩌억!' }],
      props: [
        { id: 'egg', img: 'kong_egg', x: 50, y: 50, w: 16, z: 3, idle: 'sway', word: '알' },
      ],
      activity: { type: 'tapmany', target: 'egg', times: 5, meter: '톡톡', sfx: 'pop', hint: '알을 톡톡 두드려 보세요',
                  young: { times: 3, hint: '알을 톡톡!' },
                  done: { swap: { egg: 'kong_happy' }, sfx: 'sparkle', say: { who: 'kong', t: '크앙! 안녕? 나는 콩콩이야!' } } },
    },
    {
      id: 'p02', bg: 'p01',
      lines: [
        { who: 'kong', t: '엄마? 엄마 어디 있어요?' },
        { who: 'narr', t: '둥지엔 커다란 발자국만 남아 있어요.' },
      ],
      young: [{ who: 'narr', t: '엄마 어디 있어요?' }],
      props: [
        { id: 'kong', img: 'kong_look', x: 42, y: 48, flip: true, w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'kong', t: '크앙! 엄마아!' } } },
        { id: 'print', img: 'footprint_round', x: 78, y: 64, w: 11, z: 1, idle: 'none', word: '발자국',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '동그랗고 커다란 발자국이에요.' } } },
      ],
      feel: { who: 'kong', ans: 'sad', why: { t: '엄마가 보이지 않았거든요.' } },
    },
    {
      id: 'p03', bg: 'p03',
      lines: [
        { who: 'narr', t: '발자국을 따라가 볼까요?' },
        { who: 'narr', t: '엄마 발자국은 동그랗고 커요.' },
        { who: 'kong', t: '킁킁, 엄마 냄새가 나!' },
      ],
      young: [{ who: 'narr', t: '발자국 따라가요!' }],
      props: [
        { id: 'kong', img: 'kong_idle', x: 14, y: 52, flip: true, enter: [-10, 54], w: 13, z: 3, idle: 'breathe' },
        { id: 'bird1', img: 'footprint_bird', x: 62, y: 34, w: 6, z: 1, idle: 'none',
          tap: { anim: 'shake', sfx: 'wrong', say: { who: 'narr', t: '뾰족뾰족, 이건 다른 발자국이에요.' } } },
      ],
      activity: { type: 'find', hint: '동그란 엄마 발자국을 모두 찾아요',
                  items: [{ img: 'footprint_round', x: 34, y: 62, w: 9 }, { img: 'footprint_round', x: 50, y: 48, w: 8 }, { img: 'footprint_round', x: 68, y: 58, w: 9 }, { img: 'footprint_round', x: 84, y: 44, w: 8 }],
                  young: { show: 2, glow: true, hint: '반짝 발자국을 콕!' },
                  done: { anim: { kong: 'hop' }, sfx: 'success', say: { who: 'kong', t: '찾았다! 이쪽이야!' } } },
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'narr', t: '쿵, 쿵, 쿵!' },
        { who: 'narr', t: '커다란 그림자가 다가와요.' },
        { who: 'narr', t: '콩콩이는 덜덜 떨었어요.' },
      ],
      young: [{ who: 'narr', t: '쿵, 쿵, 쿵!' }],
      props: [
        { id: 'shadow', img: 'big_shadow', x: 66, y: 40, enter: [112, 38], w: 36, z: 1, idle: 'sway', word: '그림자',
          tap: { anim: 'shake', sfx: 'drum', say: { who: 'narr', t: '쿵쿵! 누구의 그림자일까요?' } } },
        { id: 'kong', img: 'kong_scared', x: 24, y: 56, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'chirp', say: { who: 'kong', t: '으으, 무서워…' } } },
      ],
      feel: { who: 'kong', ans: 'scared', why: { t: '커다란 그림자가 다가왔거든요.' } },
    },
    {
      id: 'p05', bg: 'p05',
      lines: [
        { who: 'brachio', t: '무서워 마, 꼬마야. 나는 나뭇잎만 먹어.' },
        { who: 'narr', t: '목이 긴 브라키오사우루스예요.' },
        { who: 'narr', t: '버스 세 대만큼 길어요!' },
      ],
      young: [{ who: 'narr', t: '목이 길~다!' }],
      props: [
        { id: 'brachio', img: 'brachio', x: 44, y: 40, w: 30, z: 2, idle: 'sway', word: '브라키오사우루스',
          tap: { anim: 'wiggle', sfx: 'drum', say: { who: 'brachio', t: '나는 버스 세 대만큼 길단다.' } } },
        { id: 'kong', img: 'kong_idle', x: 12, y: 58, flip: true, w: 11, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'kong', t: '우와, 정말 크다!' } } },
        { id: 'bus', img: 'bus', x: 84, y: 56, w: 16, z: 2, idle: 'none', word: '버스',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '버스보다 훨씬 길어요.' } } },
        { id: 'child', img: 'child_size', x: 70, y: 58, w: 5, z: 3, idle: 'none',
          tap: { anim: 'hop', sfx: 'pop', say: { who: 'narr', t: '어린이는 이만큼이에요.' } } },
      ],
    },
    {
      id: 'p06', bg: 'p05',
      lines: [
        { who: 'kong', t: '우리 엄마를 보셨어요?' },
        { who: 'brachio', t: '저 언덕 너머에서 뿔 달린 친구들을 봤단다.' },
        { who: 'kong', t: '고맙습니다! 가 볼게요!' },
      ],
      young: [{ who: 'narr', t: '저기 언덕 너머!' }],
      props: [
        { id: 'brachio', img: 'brachio_eat', x: 60, y: 40, w: 30, z: 2, idle: 'sway',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'brachio', t: '냠냠, 높은 잎이 제일 맛있지.' } } },
        { id: 'kong', img: 'kong_idle', x: 22, y: 58, flip: true, w: 12, z: 3, idle: 'breathe' },
      ],
    },
    {
      id: 'p07', bg: 'p07',
      lines: [
        { who: 'narr', t: '길이 두 갈래로 나뉘었어요.' },
        { who: 'kong', t: '어느 길로 갈까?' },
      ],
      young: [{ who: 'narr', t: '어느 길로 갈까?' }],
      props: [
        { id: 'kong', img: 'kong_look', x: 50, y: 56, flip: true, enter: [50, 96], w: 13, z: 3, idle: 'breathe' },
      ],
      choice: { q: '콩콩이는 어느 길로 갈까요?', opts: [
        { t: '반짝반짝 물가 길', go: 'p08a', icon: '🌊', img: 'card_lake' },
        { t: '울퉁불퉁 바위 길', go: 'p08b', icon: '🪨', img: 'card_rock' },
      ] },
    },
    {
      id: 'p08a', bg: 'p08a', next: 'p09',
      lines: [
        { who: 'ptera', t: '나는 공룡이 아니라 하늘을 나는 파충류야!' },
        { who: 'ptera', t: '하늘에서 보니 엄마가 저쪽에 있어!' },
        { who: 'kong', t: '고마워요, 프테라 아저씨!' },
      ],
      young: [{ who: 'narr', t: '하늘에서 휘잉~' }],
      props: [
        { id: 'ptera', img: 'ptera', x: 58, y: 26, enter: [112, 4], w: 26, z: 3, idle: 'bob', word: '프테라노돈',
          tap: { anim: 'hop', sfx: 'flap', say: { who: 'ptera', t: '휘잉~ 날개가 아주 크지?' } } },
        { id: 'kong', img: 'kong_idle', x: 24, y: 58, flip: true, enter: [-10, 58], w: 12, z: 3, idle: 'breathe' },
      ],
    },
    {
      id: 'p08b', bg: 'p08b', next: 'p09',
      lines: [
        { who: 'narr', t: '커다란 바위가 길을 막고 있어요.' },
        { who: 'ankylo', t: '내 꼬리 곤봉에 맡겨!' },
      ],
      young: [{ who: 'narr', t: '쿵! 길이 열렸다!' }],
      props: [
        { id: 'boulder', img: 'boulder', x: 40, y: 54, w: 15, z: 2, idle: 'none', word: '바위' },
        { id: 'ankylo', img: 'ankylo', x: 68, y: 54, w: 22, z: 3, idle: 'breathe', word: '안킬로사우루스' },
        { id: 'kong', img: 'kong_idle', x: 12, y: 58, flip: true, enter: [-10, 58], w: 11, z: 3, idle: 'breathe' },
      ],
      activity: { type: 'tapmany', target: 'ankylo', times: 4, meter: '쿵', sfx: 'drum', hint: '안킬로를 톡톡 눌러 바위를 치워요',
                  young: { times: 2, hint: '쿵쿵 톡톡!' },
                  done: { swap: { ankylo: 'ankylo_swing' }, anim: { boulder: { type: 'fly', to: [-20, 70] } }, sfx: 'success', say: { who: 'ankylo', t: '쿵! 길이 열렸지?' } } },
    },
    {
      id: 'p09', bg: 'p09',
      lines: [
        { who: 'narr', t: '그런데 길이 헷갈려요.' },
        { who: 'narr', t: '콩콩이는 엄마가 한 말을 떠올렸어요.' },
        { who: 'mom', t: '길을 잃으면 그 자리에서 크게 부르렴.' },
      ],
      young: [{ who: 'narr', t: '그 자리에서 불러요!' }],
      props: [
        { id: 'kong', img: 'kong_look', x: 50, y: 54, flip: true, enter: [-10, 56], w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'kong', t: '맞아, 엄마가 그랬어!' } } },
        { id: 'puff', img: 'volcano_puff', x: 54, y: 12, w: 7, z: 1, idle: 'bob',
          tap: { anim: 'grow', sfx: 'swoosh', say: { who: 'narr', t: '멀리 화산에서 연기만 폴폴 나요.' } } },
      ],
    },
    {
      id: 'p10', bg: 'p09',
      lines: [
        { who: 'narr', t: '콩콩이는 바위 위에 올라갔어요.' },
        { who: 'kong', t: '엄마아아~!' },
      ],
      young: [{ who: 'narr', t: '엄마아아~!' }],
      props: [
        { id: 'kong', img: 'kong_call', x: 50, y: 46, w: 17, z: 3, idle: 'breathe' },
      ],
      activity: { type: 'tapmany', target: 'kong', times: 6, meter: '엄마아', sfx: 'chirp', hint: '콩콩이를 톡톡 눌러 크게 불러요',
                  young: { times: 3, hint: '크게 톡톡!' },
                  done: { anim: { kong: 'hop' }, sfx: 'success', say: { who: 'mom', t: '콩콩아! 엄마 여기 있다!' } } },
    },
    {
      id: 'p11', bg: 'p11',
      lines: [
        { who: 'narr', t: '엄마가 콩콩이를 꼭 안아 줬어요.' },
        { who: 'mom', t: '그 자리에서 불러서 정말 잘했어!' },
        { who: 'kong', t: '엄마, 보고 싶었어요!' },
      ],
      young: [{ who: 'narr', t: '엄마, 찾았다!' }],
      props: [
        { id: 'hug', img: 'mom_hug', x: 44, y: 46, enter: [112, 46], w: 32, z: 3, idle: 'breathe',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'mom', t: '사랑한다, 우리 콩콩이.' } } },
        { id: 'herd', img: 'herd', x: 84, y: 40, w: 22, z: 2, idle: 'sway',
          tap: { anim: 'hop', sfx: 'drum', say: { who: 'narr', t: '트리케라톱스 가족이 모두 반겨 줘요.' } } },
      ],
      feel: { who: 'kong', ans: 'happy', why: { t: '엄마를 다시 만났거든요.' } },
    },
    {
      id: 'p12', bg: 'p12', next: 'end',
      lines: [
        { who: 'narr', t: '해가 지고 있어요.' },
        { who: 'narr', t: '콩콩이는 엄마 옆에서 쿵, 쿵, 씩씩하게 걸어요.' },
        { who: 'kong', t: '쿵쿵! 나도 엄마처럼 클 거야!' },
      ],
      young: [{ who: 'narr', t: '쿵, 쿵, 집으로!' }],
      props: [
        { id: 'mom', img: 'mom_idle', x: 44, y: 46, enter: [112, 46], w: 26, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'drum', say: { who: 'mom', t: '천천히 따라오렴.' } } },
        { id: 'kong', img: 'kong_walk', x: 76, y: 58, enter: [118, 58], enterWait: 500, w: 11, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'chirp', say: { who: 'kong', t: '쿵쿵, 쿵쿵!' } } },
      ],
    },
  ],
});
