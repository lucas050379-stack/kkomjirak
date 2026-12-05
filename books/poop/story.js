// 7편 「뿌지직! 똥이 어디 갔지?」 — 생활 습관 그림책(12-05). 대본 docs/drafts/01_poop.md · 그림 C:/dev/_source/kkomjirak/art/poop(gen_newbooks_1205.py, 종이 오려 붙이기 화풍)
// 배우는 것: 먹은 것이 똥이 되는 길 · 참지 말고 화장실 · 물 내리기 · 손 씻기 · 동물마다 다른 똥. 변기 장면은 문 뒤에서 얼굴만(노출 없음).
// 형식: docs/story-format.md · 수준 = lines(어린이) · young(아기 한 줄). 스스로 읽기 글 · 영어 글 · 낱말 퀴즈는 아직 없음(어린이 글이 대신 나옴).
STORY({
  cutin: { p04: 'cutin_ppung', p09: 'cutin_dotori' },   // 그 쪽 놀이를 해냈을 때만 뜨는 전체 그림 — 장면과 맞는 것만(12-05 사용자: 상황과 안 맞는 그림이 아무 때나 떴음)
  sprites: { mom_happy: { dir: 'anim/mom_happy', w: 1.035, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, mom_idle: { dir: 'anim/mom_idle', w: 0.98, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, ppung_work: { dir: 'anim/ppung_work', w: 1.061, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, act: { n: 4, fps: 8, once: 1 } } }, ppung_bye: { dir: 'anim/ppung_bye', w: 0.988, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, ppung_worry: { dir: 'anim/ppung_worry', w: 0.991, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, ppung_idle: { dir: 'anim/ppung_idle', w: 1.017, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, jump: { n: 4, fps: 8, once: 1 } } }, dotori_wash: { dir: 'anim/dotori_wash', w: 1.047, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 }, act: { n: 4, fps: 8, once: 1 } } }, dotori_broccoli: { dir: 'anim/dotori_broccoli', w: 1.06, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, dotori_no: { dir: 'anim/dotori_no', w: 1.034, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } }, dotori_tummy: { dir: 'anim/dotori_tummy', w: 1.022, states: { idle: { n: 4, fps: 4 }, talk: { n: 4, fps: 8 } } } },   // sprite-gen 동작 시트(js/sprite.js · tools/import_anim.py)
  id: 'poop', title: '뿌지직! 똥이 어디 갔지?', cover: 'cover',
  intro: '배 속 똥 요정 뿡뿡이와 떠나는 똥 여행', category: '생활 습관', color: '#c98a4b',
  voices: { narr: 'SunHi', dotori: 'SunHi', ppung: 'InJoon', mom: 'SunHi', wombat: 'InJoon' },
  rate: { narr: '-10%' },
  rateYoung: { narr: '-20%' },
  pitch: { dotori: '+28Hz', ppung: '+40Hz', mom: '-6Hz', wombat: '-8Hz' },
  names: { dotori: '도토리', ppung: '뿡뿡이', mom: '엄마', wombat: '웜뱃' },
  talk: [
    { t: '오늘 먹은 음식 중에 뿡뿡이가 좋아할 음식은 무엇일까?' },
    { t: '화장실에 가고 싶은데 놀고 싶을 때 너는 어떻게 해?' },
    { t: '손은 언제언제 씻어야 할까?' },
  ],
  order: ['p01', 'p04', 'p08', 'p09'],
  stickers: [
    { id: 'ppung', img: 'ppung_idle', name: '뿡뿡이', how: 'activity:p04' },
    { id: 'toilet', img: 'toilet', name: '반짝 변기', how: 'activity:p08' },
    { id: 'bubbles', img: 'soap_bubbles', name: '비누 거품', how: 'activity:p09' },
    { id: 'wombat', img: 'wombat', name: '네모 똥 웜뱃', how: 'finish' },
  ],
  pages: [
    {
      id: 'p01', bg: 'p01',
      lines: [
        { who: 'narr', t: '아침이에요. 도토리가 밥을 냠냠 먹어요.' },
        { who: 'dotori', t: '브로콜리는 싫어!' },
        { who: 'mom', t: '브로콜리가 배 속에서 일을 도와준대.' },
      ],
      young: [{ who: 'narr', t: '냠냠, 아침밥!' }],
      props: [
        { id: 'dotori', img: 'dotori_no', x: 9, y: 50, w: 12, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'hmph', say: { who: 'dotori', t: '초록색은 맛없단 말이야!' } } },
        { id: 'mom', img: 'mom_idle', x: 92, y: 48, w: 11, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'mom', t: '골고루 먹으면 배가 튼튼해져요.' } } },
      ],
      activity: { type: 'sort', hint: '몸에 좋은 음식은 접시에, 사탕은 통에 담아요',
                  items: [{ img: 'rice_bowl', kind: 'good' }, { img: 'candy', kind: 'treat' }, { img: 'banana', kind: 'good' },
                          { img: 'broccoli', kind: 'good' }, { img: 'water_cup', kind: 'good' }],
                  bins: [{ kind: 'good', img: 'plate' }, { kind: 'treat', img: 'candy_jar' }],
                  young: { hint: '접시에 쏙쏙!', items: [{ img: 'rice_bowl', kind: 'good' }, { img: 'banana', kind: 'good' }, { img: 'candy', kind: 'treat' }] },
                  done: { sfx: 'success', say: { who: 'mom', t: '잘 골랐어요! 사탕은 조금만.' } } },
    },
    {
      id: 'p02', bg: 'p02',
      lines: [
        { who: 'narr', t: '꿀꺽! 음식이 배 속 길로 쭈욱 내려가요.' },
        { who: 'narr', t: '미끄럼틀을 타는 것 같아요.' },
        { who: 'narr', t: '그곳엔 작은 친구가 살고 있어요.' },
      ],
      young: [{ who: 'narr', t: '꿀꺽, 쭈욱!' }],
      props: [
        { id: 'food', img: 'food_bits', x: 46, y: 52, enter: [14, 8], w: 14, z: 3, idle: 'bob', word: '음식',
          tap: { anim: 'spin', sfx: 'swoosh', say: { who: 'narr', t: '쭈욱! 음식이 미끄러져 내려가요.' } } },
      ],
    },
    {
      id: 'p03', bg: 'p03',
      lines: [
        { who: 'ppung', t: '안녕! 나는 뿡뿡이야.' },
        { who: 'ppung', t: '먹은 것으로 똥을 만드는 일을 해!' },
        { who: 'narr', t: '뿡뿡이는 도토리 배 속에 사는 똥 요정이에요.' },
      ],
      young: [{ who: 'narr', t: '안녕, 뿡뿡이!' }],
      props: [
        { id: 'ppung', img: 'ppung_idle', x: 50, y: 50, enter: [50, 110], w: 17, z: 3, idle: 'bob', word: '뿡뿡이',
          tap: { anim: 'hop', sfx: 'boing', say: { who: 'ppung', t: '뿡! 히히, 방귀 소리야!' } } },
      ],
      feel: { who: 'ppung', ans: 'happy', why: { t: '새 친구를 만나서 반가웠거든요.' } },
    },
    {
      id: 'p04', bg: 'p04',
      lines: [
        { who: 'narr', t: '몸에 좋은 건 쏙쏙 빼서 몸에 주고,' },
        { who: 'narr', t: '남은 건 꼭꼭 뭉쳐요.' },
        { who: 'ppung', t: '영차, 영차! 동글동글 똥 완성!' },
      ],
      young: [{ who: 'narr', t: '영차, 영차!' }],
      props: [
        { id: 'ppung', img: 'ppung_work', x: 16, y: 44, w: 15, z: 3, idle: 'breathe' },
        { id: 'ball', img: 'poop_ball', x: 86, y: 62, w: 8, z: 2, idle: 'bob', word: '똥',
          tap: { anim: 'bounce', sfx: 'pop', say: { who: 'narr', t: '동글동글, 잘 뭉쳐졌어요.' } } },
      ],
      activity: { type: 'rhythm', beats: 6, bpm: 76, target: 'ppung', sfx: 'boing', walk: [74, 58], hint: '박자에 맞춰 뿡뿡이를 톡톡!',
                  young: { beats: 3, bpm: 60, loose: true, hint: '영차영차 톡톡!' },
                  done: { anim: { ball: 'bounce' }, sfx: 'success', say: { who: 'ppung', t: '짜잔! 오늘의 똥 완성!' } } },
    },
    {
      id: 'p05', bg: 'p05',
      lines: [
        { who: 'narr', t: '놀이터에서 놀다가… 배가 꾸르륵!' },
        { who: 'dotori', t: '조금만 더 놀고 갈래.' },
        { who: 'ppung', t: '안 돼~ 똥은 참으면 배가 아파!' },
      ],
      young: [{ who: 'narr', t: '꾸르륵!' }],
      props: [
        { id: 'dotori', img: 'dotori_tummy', x: 48, y: 50, enter: [16, 40], w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'buzz', say: { who: 'dotori', t: '으으, 배가 꾸르륵거려!' } } },
        { id: 'ppung', img: 'ppung_worry', x: 74, y: 30, w: 10, z: 2, idle: 'bob',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'ppung', t: '어서어서, 화장실로!' } } },
      ],
      feel: { who: 'ppung', ans: 'scared', why: { t: '도토리 배가 아플까 봐 걱정됐거든요.' } },
    },
    {
      id: 'p06', bg: 'p05',
      lines: [
        { who: 'narr', t: '배가 또 꾸르륵, 꾸르륵!' },
        { who: 'dotori', t: '어떡하지?' },
      ],
      young: [{ who: 'narr', t: '어떻게 할까?' }],
      props: [
        { id: 'dotori', img: 'dotori_tummy', x: 50, y: 50, w: 14, z: 3, idle: 'breathe' },
      ],
      choice: { q: '도토리는 어떻게 할까요?', opts: [
        { t: '바로 화장실에 가요', go: 'p07', icon: '🚽', img: 'card_go' },
        { t: '조금만 더 참아요', go: 'p06b', icon: '🛝', img: 'card_wait' },
      ] },
    },
    {
      id: 'p06b', bg: 'p05', next: 'p07',
      lines: [
        { who: 'narr', t: '도토리는 조금 더 참아 봤어요.' },
        { who: 'narr', t: '그런데 배가 더 크게 꾸르르륵!' },
        { who: 'ppung', t: '어서어서! 참으면 내가 딱딱해져!' },
        { who: 'dotori', t: '알았어, 지금 갈게!' },
      ],
      young: [{ who: 'narr', t: '어서어서!' }],
      props: [
        { id: 'dotori', img: 'dotori_tummy', x: 40, y: 50, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'shake', sfx: 'buzz', say: { who: 'dotori', t: '더는 못 참겠어!' } } },
        { id: 'ppung', img: 'ppung_worry', x: 68, y: 32, w: 11, z: 2, idle: 'bob' },
      ],
    },
    {
      id: 'p07', bg: 'p07',
      lines: [
        { who: 'narr', t: '도토리는 화장실로 달려갔어요.' },
        { who: 'ppung', t: '이제 나간다~ 힘내라, 힘!' },
        { who: 'narr', t: '뿌지직!' },
      ],
      young: [{ who: 'narr', t: '뿌지직!' }],
      props: [
        { id: 'dotori', img: 'dotori_potty', x: 50, y: 48, w: 20, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'dotori', t: '끄응… 나온다, 나와!' } } },
      ],
      activity: { type: 'find', hint: '응원 별을 모두 찾아 눌러요',
                  items: [{ img: 'star_cheer', x: 18, y: 26, w: 8 }, { img: 'star_cheer', x: 82, y: 22, w: 8 }, { img: 'star_cheer', x: 24, y: 64, w: 8 }, { img: 'star_cheer', x: 80, y: 62, w: 8 }],
                  young: { show: 2, glow: true, hint: '반짝 별을 콕!' },
                  done: { anim: { dotori: 'hop' }, sfx: 'success', say: { who: 'dotori', t: '후아, 시원하다!' } } },
    },
    {
      id: 'p08', bg: 'p07',
      lines: [
        { who: 'narr', t: '다 했으면 물을 내려요.' },
        { who: 'narr', t: '쏴아아~' },
        { who: 'ppung', t: '나는 바다 여행을 간다~ 안녕!' },
      ],
      young: [{ who: 'narr', t: '쏴아아~ 안녕!' }],
      props: [
        { id: 'toilet', img: 'toilet', x: 44, y: 50, w: 20, z: 2, idle: 'none', word: '변기' },
        { id: 'button', img: 'flush_button', x: 70, y: 28, w: 10, z: 3, idle: 'bob', word: '단추' },
        { id: 'ppung', img: 'ppung_bye', x: 20, y: 46, w: 13, z: 3, idle: 'bob',
          tap: { anim: 'hop', sfx: 'giggle', say: { who: 'ppung', t: '물안경도 챙겼지!' } } },
      ],
      activity: { type: 'tapmany', target: 'button', times: 4, meter: '쏴아', sfx: 'splash', hint: '단추를 톡톡 눌러 물을 내려요',
                  water: { img: 'water_swirl', from: ['toilet', 0.4, 0.6], to: ['toilet', 0.86, 0.6] },   // 12-05 변기 안에 소용돌이
                  young: { times: 2, hint: '단추를 꾹!' },
                  done: { swap: { toilet: 'toilet_flush' }, anim: { ppung: { type: 'fly', to: [44, 46] } }, sfx: 'splash', say: { who: 'ppung', t: '풍덩! 다음에 또 만나!' } } },
    },
    {
      id: 'p09', bg: 'p09',
      lines: [
        { who: 'narr', t: '손은 비누로 뽀득뽀득.' },
        { who: 'dotori', t: '손바닥, 손등, 손가락 사이사이!' },
        { who: 'narr', t: '거품이 뽀글뽀글 피어나요.' },
      ],
      young: [{ who: 'narr', t: '뽀득뽀득!' }],
      props: [
        { id: 'dotori', img: 'dotori_wash', x: 26, y: 48, w: 15, z: 3, idle: 'breathe' },
        { id: 'soap', img: 'soap', x: 76, y: 60, w: 9, z: 2, idle: 'none', word: '비누',
          tap: { anim: 'wiggle', sfx: 'pop', say: { who: 'narr', t: '미끌미끌 비누예요.' } } },
        { id: 'bubbles', img: 'soap_bubbles', x: 62, y: 26, w: 14, z: 2, idle: 'bob', word: '거품' },
      ],
      activity: { type: 'rhythm', beats: 6, bpm: 80, target: 'dotori', sfx: 'splash', hint: '박자에 맞춰 도토리를 톡톡! 뽀득뽀득',
                  young: { beats: 3, bpm: 60, loose: true, hint: '뽀득뽀득 톡톡!' },
                  done: { anim: { bubbles: 'grow' }, sfx: 'sparkle', say: { who: 'dotori', t: '짠! 손이 반짝반짝해!' } } },
    },
    {
      id: 'p10', bg: 'p10',
      lines: [
        { who: 'narr', t: '동물들도 똥을 눠요.' },
        { who: 'narr', t: '토끼는 콩알 똥, 코끼리는 커다란 똥!' },
        { who: 'wombat', t: '나는 네모 똥을 눠. 굴러가지 않아서 내 집 표시가 돼!' },
      ],
      young: [{ who: 'narr', t: '동글 똥, 네모 똥!' }],
      props: [],
      activity: { type: 'sort', hint: '누구 똥일까요? 주인에게 가져다줘요',
                  items: [{ img: 'poop_pellets', kind: 'rabbit' }, { img: 'poop_big', kind: 'elephant' }, { img: 'poop_cube', kind: 'wombat' }],
                  bins: [{ kind: 'rabbit', img: 'zoo_rabbit' }, { kind: 'elephant', img: 'zoo_elephant' }, { kind: 'wombat', img: 'wombat' }],
                  young: { hint: '누구 똥일까?' },
                  done: { sfx: 'success', say: { who: 'wombat', t: '맞아! 네모 똥은 내 거야.' } } },
    },
    {
      id: 'p11', bg: 'p11',
      lines: [
        { who: 'narr', t: '저녁이에요.' },
        { who: 'dotori', t: '뿡뿡이가 또 일하려면 브로콜리도 먹어야지!' },
        { who: 'narr', t: '아삭아삭. 엄마가 활짝 웃어요.' },
      ],
      young: [{ who: 'narr', t: '브로콜리, 냠!' }],
      props: [
        { id: 'dotori', img: 'dotori_broccoli', x: 32, y: 46, w: 14, z: 3, idle: 'breathe',
          tap: { anim: 'hop', sfx: 'pop', say: { who: 'dotori', t: '아삭아삭, 생각보다 맛있네!' } } },
        { id: 'mom', img: 'mom_happy', x: 72, y: 44, w: 13, z: 2, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'giggle', say: { who: 'mom', t: '우리 도토리 최고!' } } },
      ],
      feel: { who: 'mom', ans: 'happy', why: { t: '도토리가 골고루 먹었거든요.' } },
    },
    {
      id: 'p12', bg: 'p12', next: 'end',
      lines: [
        { who: 'narr', t: '밤이 되었어요. 배 속에서 작은 소리가 들려요.' },
        { who: 'ppung', t: '내일도 잘 부탁해!' },
        { who: 'dotori', t: '잘 자, 뿡뿡이!' },
      ],
      young: [{ who: 'narr', t: '잘 자, 뿡뿡이!' }],
      props: [
        { id: 'dotori', img: 'dotori_sleep', x: 50, y: 46, w: 22, z: 3, idle: 'breathe',
          tap: { anim: 'wiggle', sfx: 'twinkle', say: { who: 'narr', t: '쿨쿨, 도토리가 잠들었어요.' } } },
        { id: 'ppung', img: 'ppung_sleep', x: 80, y: 24, w: 10, z: 2, idle: 'bob',
          tap: { anim: 'hop', sfx: 'boing', say: { who: 'ppung', t: '뿡… 쉿, 작게 뀌었어.' } } },
      ],
    },
  ],
});
