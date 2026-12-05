// 9편 「침대 밑 괴물 쿵쾅이」 — 마음 그림책 · 잠자리용(12-05). 대본 docs/drafts/03_monster.md · 그림 C:/dev/_source/kkomjirak/art/monster(gen_newbooks_1205.py, 밤색 종이에 파스텔 화풍)
// 배우는 것: 무서운 마음은 누구에게나 있음 · 무서울 때 하는 방법(불 켜기 · 숨 크게 쉬기 · 함께 있기) · 남의 마음 알아주기. 큰 소리 효과음 없음.
// 형식: docs/story-format.md · 수준 = lines(어린이) · young(아기 한 줄). 스스로 읽기 글 · 영어 글 · 낱말 퀴즈는 아직 없음.
STORY({
  cutin: { p06: 'cutin_harin', p08a: 'cutin_kung' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { dad_idle: { dir: 'anim/dad_idle', w: 1.009, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kung_laugh: { dir: 'anim/kung_laugh', w: 0.993, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kung_shiver: { dir: 'anim/kung_shiver', w: 1.011, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, kung_scary: { dir: 'anim/kung_scary', w: 0.996, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, harin_hide: { dir: 'anim/harin_hide', w: 0.99, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, harin_brave: { dir: 'anim/harin_brave', w: 1.004, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, harin_torch: { dir: 'anim/harin_torch', w: 1.04, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, harin_idle: { dir: 'anim/harin_idle', w: 1.257, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } } },   // sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'monster', title: '침대 밑 괴물 쿵쾅이', cover: 'cover',
  intro: '무서운 척하던 괴물도 사실은 어둠이 무서웠대요', category: '마음', color: '#7a6fd0',
  voices: { narr: 'SunHi', harin: 'SunHi', kung: 'InJoon', dad: 'InJoon' },
  rate: { narr: '-12%', kung: '-6%' },
  rateYoung: { narr: '-20%' },
  pitch: { harin: '+26Hz', kung: '-16Hz', dad: '-4Hz' },
  names: { harin: '하린', kung: '쿵쾅이', dad: '아빠' },
  talk: [
    { t: '너는 무엇이 무서워? 그럴 때 어떻게 하면 좋을까?' },
    { t: '쿵쾅이는 왜 무서운 척을 했을까?' },
    { t: '친구가 무서워할 때 너는 뭐라고 말해 줄 거야?' },
  ],
  order: ['p01', 'p04', 'p06', 'p11'],
  stickers: [
    { id: 'torch', img: 'torch', name: '손전등', how: 'activity:p06' },
    { id: 'rabbit', img: 'shadow_rabbit', name: '토끼 그림자', how: 'activity:p08a' },
    { id: 'breath', img: 'breath_balloon', name: '숨 풍선', how: 'activity:p08b' },
    { id: 'kung', img: 'kung_laugh', name: '쿵쾅이', how: 'finish' },
  ],
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'dad', t: '잘 자, 하린아.' },
        { who: 'narr', t: '딸깍. 방이 깜깜해졌어요.' },
      ],
      young: [{ who: 'narr', t: '딸깍, 깜깜!' }],
      props: [
        { id: 'harin', img: 'harin_idle', x: 30, y: 44, w: 12, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'harin', t: '아빠, 안녕히 주무세요.' } } },
        { id: 'dad', img: 'dad_idle', x: 84, y: 40, w: 13, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'dad', t: '좋은 꿈 꾸렴.' } } },
        { id: 'teddy', img: 'teddy', x: 12, y: 62, w: 7, z: 2, idle: 'none', word: '곰 인형',
          tap: { anim: 'bounce', sfx: 'giggle', say: { who: 'narr', t: '곰 인형도 졸려요.' } } },
      ],
    },
    {
      id: 'p02', bg: 'p02',
      lines: [
        { who: 'narr', t: '그런데 침대 밑에서 이상한 소리가 나요.' },
        { who: 'narr', t: '쿵… 쾅…' },
        { who: 'harin', t: '누, 누구야?' },
      ],
      young: [{ who: 'narr', t: '쿵… 쾅…?' }],
      props: [
        { id: 'harin', img: 'harin_hide', x: 50, y: 34, w: 16, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'pop', say: { who: 'harin', t: '이불 속은 안전해…' } } },
        { id: 'eyes', img: 'kung_eyes', x: 50, y: 66, w: 12, z: 2, idle: 'bob',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '반짝! 눈이 두 개 보여요.' } } },
      ],
      feel: { who: 'harin', ans: 'scared', why: { t: '침대 밑에서 이상한 소리가 났거든요.' } },
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'kung', t: '크아앙! 나는 무시무시한 괴물 쿵쾅이다!' },
        { who: 'kung', t: '…딸꾹!' },
        { who: 'narr', t: '어라? 하나도 안 무섭네요.' },
      ],
      young: [{ who: 'narr', t: '크아앙! …딸꾹!' }],
      props: [
        { id: 'kung', img: 'kung_scary', x: 50, y: 44, enter: [8, 62], w: 24, z: 3, idle: 'breathe', word: '괴물',
          tap: { anim: 'hop', sfx: 'hmph', say: { who: 'kung', t: '크앙! …딸꾹! 딸꾹!' } } },
        { id: 'slippers', img: 'slippers', x: 84, y: 66, w: 9, z: 2, idle: 'none', word: '슬리퍼',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '하린이의 분홍 슬리퍼예요.' } } },
      ],
    },
    {
      id: 'p05', bg: 'p04',
      lines: [
        { who: 'narr', t: '자세히 보니 쿵쾅이도 덜덜 떨고 있어요.' },
        { who: 'kung', t: '사실… 나는 깜깜한 게 무서워.' },
        { who: 'harin', t: '너도 무서웠구나.' },
      ],
      young: [{ who: 'narr', t: '너도 무서워?' }],
      props: [
        { id: 'kung', img: 'kung_shiver', x: 38, y: 46, w: 22, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'pop', say: { who: 'kung', t: '덜덜덜… 깜깜해서 무서워.' } } },
        { id: 'harin', img: 'harin_brave', x: 76, y: 50, enter: [112, 50], w: 16, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'harin', t: '괜찮아, 내가 옆에 있을게.' } } },
      ],
      feel: { who: 'kung', ans: 'scared', why: { t: '깜깜한 것이 무서웠거든요.' } },
    },
    {
      id: 'p06', bg: 'p09',
      lines: [
        { who: 'harin', t: '나도 무서웠어. 그럼 우리 같이 해 보자!' },
        { who: 'narr', t: '하린은 손전등을 찾았어요.' },
      ],
      young: [{ who: 'narr', t: '같이 해 보자!' }],
      props: [
        { id: 'harin', img: 'harin_idle', x: 66, y: 42, w: 12, z: 3, idle: 'breathe' },
        { id: 'kung', img: 'kung_shiver', x: 86, y: 46, w: 18, z: 2, idle: 'breathe' },
      ],
      activity: { type: 'drag', item: 'torch', target: 'harin', from: [16, 40], w: 12, hint: '손전등을 하린에게 가져다주세요',
                  young: { snap: 'big', hint: '손전등을 쏙!' },
                  done: { swap: { harin: 'harin_torch' }, sfx: 'sparkle', say: { who: 'harin', t: '짠! 이제 환해졌지?' } } },
    },
    {
      id: 'p07', bg: 'p09',
      lines: [
        { who: 'narr', t: '무서울 때는 할 수 있는 일이 있어요.' },
        { who: 'harin', t: '무엇부터 해 볼까?' },
      ],
      young: [{ who: 'narr', t: '뭘 해 볼까?' }],
      props: [
        { id: 'harin', img: 'harin_torch', x: 16, y: 42, w: 12, z: 3, idle: 'breathe' },
        { id: 'kung', img: 'kung_shiver', x: 86, y: 46, w: 18, z: 2, idle: 'breathe' },
      ],
      choice: { q: '무서울 때 무엇을 해 볼까요?', opts: [
        { t: '손전등 그림자 놀이', go: 'p08a', icon: '🔦', img: 'card_torch' },
        { t: '함께 숨 크게 쉬기', go: 'p08b', icon: '🎈', img: 'card_breathe' },
      ] },
    },
    {
      id: 'p08a', bg: 'p08a', next: 'p09',
      lines: [
        { who: 'narr', t: '손전등을 비추고 손을 오므리면…' },
        { who: 'harin', t: '토끼! 새! 그리고… 쿵쾅이 그림자!' },
        { who: 'kung', t: '히히, 나 귀엽다!' },
      ],
      young: [{ who: 'narr', t: '토끼! 새!' }],
      props: [
        { id: 'harin', img: 'harin_torch', x: 12, y: 60, w: 11, z: 3, idle: 'breathe' },
        { id: 'kung', img: 'kung_laugh', x: 88, y: 60, w: 15, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'kung', t: '히히히! 또 해 줘!' } } },
      ],
      activity: { type: 'find', hint: '벽에 비친 그림자를 모두 찾아요',
                  items: [{ img: 'shadow_rabbit', x: 34, y: 34, w: 11 }, { img: 'shadow_bird', x: 54, y: 24, w: 12 }, { img: 'shadow_monster', x: 72, y: 36, w: 12 }],
                  young: { show: 2, glow: true, hint: '그림자를 콕!' },
                  done: { anim: { kung: 'hop' }, sfx: 'success', say: { who: 'kung', t: '그림자는 하나도 안 무섭네!' } } },
    },
    {
      id: 'p08b', bg: 'p09', next: 'p09',
      lines: [
        { who: 'harin', t: '코로 후읍— 크게 들이쉬고,' },
        { who: 'harin', t: '입으로 후— 천천히.' },
        { who: 'narr', t: '무서운 마음이 조금씩 작아져요.' },
      ],
      young: [{ who: 'narr', t: '후읍— 후—' }],
      props: [
        { id: 'harin', img: 'harin_breathe', x: 22, y: 46, w: 14, z: 3, idle: 'breathe' },
        { id: 'kung', img: 'kung_breathe', x: 80, y: 46, w: 20, z: 3, idle: 'breathe' },
        { id: 'balloon', img: 'breath_balloon', x: 50, y: 28, w: 13, z: 2, idle: 'bob', word: '숨' },
      ],
      activity: { type: 'rhythm', beats: 5, bpm: 44, target: 'balloon', sfx: 'swoosh', loose: true, hint: '숨 풍선을 천천히 톡… 톡…',
                  young: { beats: 3, hint: '후— 톡!' },
                  done: { anim: { balloon: 'grow', kung: 'bounce' }, sfx: 'twinkle', say: { who: 'kung', t: '후아… 마음이 편해졌어.' } } },
    },
    {
      id: 'p09', bg: 'p09',
      lines: [
        { who: 'harin', t: '이제 하나도 안 무서워.' },
        { who: 'kung', t: '나도! 친구가 있으니까.' },
        { who: 'narr', t: '둘은 서로 꼭 안아 주었어요.' },
      ],
      young: [{ who: 'narr', t: '친구가 있으니까!' }],
      props: [
        { id: 'hug', img: 'kung_hug', x: 26, y: 44, w: 24, z: 3, idle: 'breathe',
          tap: { anim: 'sparkle', sfx: 'twinkle', say: { who: 'kung', t: '하린이는 따뜻해.' } } },
        { id: 'stars', img: 'stars', x: 80, y: 18, w: 10, z: 2, idle: 'bob', word: '별',
          tap: { anim: 'spin', sfx: 'twinkle', say: { who: 'narr', t: '별도 반짝반짝 웃어요.' } } },
      ],
      feel: { who: 'harin', ans: 'happy', why: { t: '무서운 마음이 사라지고 친구가 생겼거든요.' } },
    },
    {
      id: 'p10', bg: 'p10',
      lines: [
        { who: 'narr', t: '아빠는 웃으며 문을 살짝 열어 두었어요.' },
        { who: 'narr', t: '빛이 조금 들어와 방이 포근해요.' },
        { who: 'dad', t: '쉿, 둘 다 잘 자렴.' },
      ],
      young: [{ who: 'narr', t: '포근포근…' }],
      props: [
        { id: 'dad', img: 'dad_peek', x: 90, y: 40, enter: [112, 40], w: 12, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'dad', t: '새 친구가 생겼구나.' } } },
        { id: 'kung', img: 'kung_laugh', x: 56, y: 56, w: 16, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'giggle', say: { who: 'kung', t: '하암, 졸려…' } } },
        { id: 'harin', img: 'harin_sleep', x: 18, y: 44, w: 24, z: 2, idle: 'breathe' },
      ],
    },
    {
      id: 'p11', bg: 'p02', next: 'end',
      lines: [
        { who: 'narr', t: '하린과 쿵쾅이는 나란히 쿨쿨 잠들었어요.' },
        { who: 'narr', t: '잘 자, 하린. 잘 자, 쿵쾅이.' },
      ],
      young: [{ who: 'narr', t: '쿨쿨, 잘 자.' }],
      props: [
        { id: 'harin', img: 'harin_sleep', x: 50, y: 46, w: 26, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '하린이는 좋은 꿈을 꿔요.' } } },
        { id: 'kung', img: 'kung_sleep', x: 82, y: 64, w: 17, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '쿵쾅이도 쿨쿨, 쿨쿨.' } } },
        { id: 'lamp', img: 'night_lamp', x: 16, y: 58, w: 8, z: 2, idle: 'none', word: '수면등',
          tap: { anim: 'grow', sfx: 'twinkle', say: { who: 'narr', t: '수면등이 밤새 지켜 줘요.' } } },
      ],
    },
  ],
});
