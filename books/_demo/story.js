// 엔진 시험용 짧은 이야기 — 기능을 하나씩 다 써 봄(그림 · 음성 없이 임시 그림으로 돌아감).
// 책장에는 index.html?dev 일 때만 보임. 놀이 여섯 가지를 다 넣느라 쪽이 9개.
STORY({
  id: '_demo', title: '숲속 친구들 (시험)', cover: 'cover',
  intro: '엔진 기능을 하나씩 다 써 보는 시험 책', category: '시험', color: '#9fb3c8',   // 책장(books/catalog.js, tools/make_catalog.js)
  voices: { narr: 'SunHi', bird: 'SunHi', bear: 'InJoon' },
  names: {
    bird: '아기 새', bear: '곰돌이', flower: '꽃', cloud: '구름', acorn: '도토리', bandage: '붕대',
    log: '통나무', apple: '사과', tree: '사과나무', strawberry: '딸기', banana: '바나나', cherry: '앵두', lemon: '레몬',
    basket_red: '빨간 바구니', basket_yellow: '노란 바구니', drum: '북',
  },
  sheets: {
    bear_wave: { img: 'bear_wave', frames: 4, fps: 8 },
    saw: { img: 'saw', frames: 4, fps: 8 },
  },
  pages: [
    {
      id: 'p01', bg: 'forest',
      lines: [
        { who: 'narr', t: '깊은 숲속에 곰돌이가 살았어요.' },
        { who: 'bear', t: '안녕! 숨은 도토리를 찾아 줄래?' },
      ],
      props: [
        { id: 'bear', img: 'bear', x: 30, y: 50, w: 18, z: 2, idle: 'breathe',
          tap: { anim: 'sheet:bear_wave', sfx: 'boing', say: { who: 'bear', t: '반가워!' } } },
        { id: 'bird', img: 'bird', x: 62, y: 30, w: 10, z: 3, idle: 'bob',
          tap: { anim: 'wiggle', sfx: 'chirp', say: { who: 'bird', t: '짹짹!' } } },
        { id: 'flower', img: 'flower', x: 50, y: 58, w: 8, idle: 'sway', tap: { anim: 'spin', sfx: 'twinkle' } },
        { id: 'cloud', img: 'cloud', x: 72, y: 20, w: 14, idle: 'none', tap: { anim: 'fly', to: [22, 16], sfx: 'swoosh', once: true } },
      ],
      activity: { type: 'find', hint: '도토리 세 개를 찾아요',
        items: [{ img: 'acorn', x: 14, y: 36, w: 6 }, { img: 'acorn', x: 72, y: 56, w: 6 }, { img: 'acorn', x: 90, y: 40, w: 6 }],
        done: { anim: { bear: 'hop' }, sfx: 'sparkle', say: { who: 'bear', t: '고마워! 다 찾았네.' } } },
    },
    {
      id: 'p02', bg: 'forest',
      lines: [{ who: 'bird', t: '아야, 날개가 아파요.' }],
      props: [{ id: 'bird', img: 'bird_hurt', x: 64, y: 45, w: 13, idle: 'breathe', tap: { anim: 'shake', sfx: 'chirp', say: { who: 'bird', t: '도와주세요.' } } }],
      activity: { type: 'drag', item: 'bandage', target: 'bird', hint: '붕대를 아기 새에게',
        done: { swap: { bird: 'bird_ok' }, anim: { bird: 'hop' }, sfx: 'chirp', say: { who: 'bird', t: '이제 안 아파요!' } } },
    },
    {
      id: 'p03', bg: 'river',
      lines: [{ who: 'narr', t: '곰돌이가 슥삭슥삭 통나무를 잘라요.' }],
      props: [{ id: 'log', img: 'log', x: 50, y: 44, w: 26, idle: 'none' }],
      activity: { type: 'rhythm', beats: 6, bpm: 100, sheet: 'saw', target: 'log', hint: '박자에 맞춰 톡톡',
        done: { swap: { log: 'log_cut' }, anim: { log: 'bounce' }, say: { who: 'narr', t: '통나무가 반으로 쪼개졌어요!' } } },
    },
    {
      id: 'p04', bg: 'orchard',
      lines: [{ who: 'narr', t: '사과가 몇 개 있을까요?' }],
      props: [
        { id: 'apple1', img: 'apple', x: 28, y: 42, w: 9, idle: 'bob' },
        { id: 'apple2', img: 'apple', x: 42, y: 50, w: 9, idle: 'bob' },
        { id: 'apple3', img: 'apple', x: 58, y: 42, w: 9, idle: 'bob' },
        { id: 'apple4', img: 'apple', x: 72, y: 50, w: 9, idle: 'bob' },
      ],
      activity: { type: 'count', what: 'apple', answer: 4, choices: [3, 4, 5], hint: '사과를 세어 보세요',
        done: { anim: { apple1: 'hop', apple2: 'hop', apple3: 'hop', apple4: 'hop' }, say: { who: 'narr', t: '맞아요, 네 개!' } } },
    },
    {
      id: 'p05', bg: 'orchard',
      lines: [{ who: 'bear', t: '나무를 흔들면 사과가 떨어질 거야.' }],
      props: [
        { id: 'tree', img: 'tree', x: 50, y: 42, w: 24, idle: 'sway' },
        { id: 'apple', img: 'apple', x: 55, y: 30, w: 6, z: 3, idle: 'none' },
      ],
      activity: { type: 'tapmany', target: 'tree', times: 6, meter: '흔들흔들', hint: '나무를 톡톡 흔들어요',
        done: { anim: { apple: { type: 'fly', to: [66, 58] } }, sfx: 'boing', say: { who: 'narr', t: '사과가 툭 떨어졌어요.' } } },
    },
    {
      id: 'p06', bg: 'orchard',
      lines: [{ who: 'narr', t: '빨간 것과 노란 것을 나눠 담아요.' }],
      activity: { type: 'sort', hint: '같은 색 바구니에 담아요',
        items: [{ img: 'strawberry', kind: 'red' }, { img: 'banana', kind: 'yellow' }, { img: 'cherry', kind: 'red' }, { img: 'lemon', kind: 'yellow' }],
        bins: [{ kind: 'red', img: 'basket_red' }, { kind: 'yellow', img: 'basket_yellow' }],
        done: { sfx: 'sparkle', say: { who: 'narr', t: '깔끔하게 담았어요!' } } },
    },
    {
      id: 'p07', bg: 'forest',
      lines: [{ who: 'narr', t: '해가 지고 있어요.' }],
      props: [{ id: 'bear', img: 'bear', x: 50, y: 40, w: 14, idle: 'breathe' }],
      choice: { q: '곰돌이는 무엇을 할까요?', opts: [{ t: '집에 가서 잔다', go: 'p08a' }, { t: '친구와 논다', go: 'p08b' }] },
    },
    { id: 'p08a', bg: 'house', next: 'end', lines: [{ who: 'bear', t: '잘 자, 친구들!' }],
      props: [{ id: 'bear', img: 'bear_sleep', x: 50, y: 48, w: 18, idle: 'breathe' }] },
    { id: 'p08b', bg: 'forest', next: 'end', lines: [{ who: 'narr', t: '곰돌이와 아기 새는 신나게 놀았어요.' }],
      props: [{ id: 'bear', img: 'bear', x: 40, y: 48, w: 16, idle: 'bob' }, { id: 'bird', img: 'bird_ok', x: 60, y: 36, w: 10, idle: 'bob' }] },
  ],
});
