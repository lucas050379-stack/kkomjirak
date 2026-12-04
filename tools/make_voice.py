"""읽어 주기 음성 만들기 — books/<id>/story.js(도감은 dex.js) 의 글을 edge-tts 로 mp3 + 낱말 시각 json 으로.

  C:\\dev\\_tools\\tts\\.venv\\Scripts\\python.exe tools/make_voice.py heungbu [--only p03] [--force]

만드는 파일(books/<id>/audio/) — 다 만든 뒤 node tools/make_timings.js <id> 로 books/<id>/timings.js:
  <쪽>_<줄번호>.mp3   쪽 글(lines = 어린이), 줄번호는 1부터  예: p01_1.mp3
  <쪽>_<줄번호>_y.mp3 아기 글(young) · _o = 스스로 읽기 글(older). 같은 자리 lines 와 who · 글이 같으면 안 만듦(엔진이 어린이 파일을 씀)
  <쪽>_q<i>.mp3       낱말 퀴즈 문제 · <쪽>_q<i>_x.mp3 = 풀이(i 는 1부터, narr 목소리)
  <쪽>_c<k>.mp3       갈래 보기 글(아기 수준에서 카드를 누르면 읽어 줌, k 는 1부터)
  <쪽>_<prop>_tap.mp3 prop 을 눌렀을 때 tap.say               예: p02_swallow_tap.mp3
  <쪽>_done.mp3       놀이가 끝났을 때 activity.done.say       예: p02_done.mp3
  같은 이름의 .json   낱말 시각(글자 빛내기용), 모양:
      [{"t": 0.1, "d": 0.42, "text": "옛날"}, ...]   t = 시작 초, d = 길이 초, text = 낱말(글 속 그대로)
  _hash.json          {파일이름: 해시} — 글 · 목소리 · 빠르기 · 높이가 그대로면 다시 안 만듦(--force 로 무시)

목소리: voices[who] → ko-KR-<이름>Neural, 빠르기 rate[who](기본 '+0%'), 높이 pitch[who](기본 '+0Hz').
아기 글(young · 갈래 보기)은 빠르기 rateYoung[who] 가 있으면 그것(예: narr '-20%').
스스로 읽기 글 · 퀴즈는 rateOlder[who] 가 있으면 그것. 도감(books/<id>/dex.js)도 같은 이름으로: <생물>_1~3 · _1_y · _<n>_o · _wow · _safe · _q<i> · _q<i>_x.
"""
import argparse, asyncio, hashlib, json, re, subprocess, sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent


def load_story(sid):
    """books/<id>/story.js(STORY) 또는 books/<id>/dex.js(도감 DEX → js/dex.js 의 dexStory 로 같은 모양)."""
    src = ROOT / "books" / sid / "story.js"
    js = "global.STORY=s=>process.stdout.write(JSON.stringify(s));require(process.argv[1])"
    if not src.exists() and (ROOT / "books" / sid / "dex.js").exists():
        src = ROOT / "books" / sid / "dex.js"
        js = ("const {dexStory}=require(process.argv[2]);global.DEX=d=>process.stdout.write(JSON.stringify(dexStory(d)));"
              "require(process.argv[1])")
    out = subprocess.run(["node", "-e", js, str(src), str(ROOT / "js" / "dex.js")], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(out.stdout)


def items(story):
    """(파일 이름 앞부분, 쪽 id, who, 글, 수준) — 읽어 주기 순서대로. 수준 = 'young' · 'older' · None(빠르기 고르기용)."""
    for p in story["pages"]:
        pid, base = p["id"], p.get("lines", [])
        for n, line in enumerate(base, 1):
            yield f"{pid}_{n}", pid, line["who"], line["t"], None
        for lv, suf in (("young", "_y"), ("older", "_o")):
            for n, line in enumerate(p.get(lv) or [], 1):
                b = base[n - 1] if n <= len(base) else None
                if b and b["who"] == line["who"] and b["t"] == line["t"]:
                    continue  # 어린이 글과 같음 → 엔진이 어린이 파일을 씀(engine.js sufOf 와 같은 규칙)
                yield f"{pid}_{n}{suf}", pid, line["who"], line["t"], lv
        e = p.get("entry") or {}  # 도감 생물 쪽: 알고 있나요 · 조심 · 퀴즈(스스로 읽기 빠르기)
        if e.get("wow"):
            yield f"{pid}_wow", pid, "narr", e["wow"], None
        if e.get("safety"):
            yield f"{pid}_safe", pid, "narr", e["safety"], None
        for i, q in enumerate((p.get("quiz") or []) + (e.get("quiz") or []), 1):
            yield f"{pid}_q{i}", pid, "narr", q["q"], "older"
            if q.get("explain"):
                yield f"{pid}_q{i}_x", pid, "narr", q["explain"], "older"
        for k, o in enumerate((p.get("choice") or {}).get("opts", []), 1):
            yield f"{pid}_c{k}", pid, "narr", o["t"], "young"  # 아기 수준에서만 읽음
        for pr in p.get("props", []):
            say = (pr.get("tap") or {}).get("say")
            if say:
                yield f"{pid}_{pr['id']}_tap", pid, say["who"], say["t"], None
        say = ((p.get("activity") or {}).get("done") or {}).get("say")
        if say:
            yield f"{pid}_done", pid, say["who"], say["t"], None
        # 12-04 덧붙임(js/extras.js): 기분 풀이 · 낱말 · 내 그림 안내
        why = (p.get("feel") or {}).get("why")
        if why:
            yield f"{pid}_feel", pid, "narr", why["t"], None
        for pr in p.get("props", []):
            if pr.get("word"):
                yield f"w_{pr['id']}", pid, "narr", pr["word"], None
        ask = (p.get("draw") or {}).get("ask")
        if ask:
            yield f"{pid}_draw", pid, "narr", ask["t"], None
    for i, q in enumerate(story.get("talk") or [], 1):  # 같이 이야기해요(책 끝 질문 카드)
        yield f"talk_{i}", "_talk", "narr", q["t"], None


# 12-04 영어로 듣기: 어린이 글(lines) · 말풍선 · 놀이 끝 · 아기 갈래 보기 · 기분 풀이 · 낱말 · 그림 안내 · 질문 카드의 en → '<이름>_en'
EN_MAP = {"SunHi": "Jenny", "InJoon": "Guy", "HyunsuMultilingual": "Andrew", "Hyunsu": "Andrew"}


def en_items(story):
    def one(name, pid, o, who=None):
        if o and o.get("en"):
            return [(name + "_en", pid, who or o.get("who", "narr"), o["en"])]
        return []
    for p in story["pages"]:
        pid = p["id"]
        for n, line in enumerate(p.get("lines", []), 1):
            yield from one(f"{pid}_{n}", pid, line)
        ch = p.get("choice") or {}
        for k, o in enumerate(ch.get("opts", []), 1):
            yield from one(f"{pid}_c{k}", pid, o, "narr")
        for pr in p.get("props", []):
            yield from one(f"{pid}_{pr['id']}_tap", pid, (pr.get("tap") or {}).get("say"))
            if pr.get("wordEn"):
                yield f"w_{pr['id']}_en", pid, "narr", pr["wordEn"]
        yield from one(f"{pid}_done", pid, ((p.get("activity") or {}).get("done") or {}).get("say"))
        yield from one(f"{pid}_feel", pid, (p.get("feel") or {}).get("why"), "narr")
        yield from one(f"{pid}_draw", pid, (p.get("draw") or {}).get("ask"), "narr")
    for i, q in enumerate(story.get("talk") or [], 1):
        yield from one(f"talk_{i}", "_talk", q, "narr")


def en_hero_items(story):  # 영어 {Name} = Princess(기본 파일) · Prince('_prince', 주인공 대사는 왕자 목소리)
    pv = (story.get("face") or {}).get("princeVoice")
    for name, pid, who, text in en_items(story):
        if "{Name}" in text or who == "hero":
            yield name, pid, who, text.replace("{Name}", "Princess"), None, None
            yield name + "_prince", pid, who, text.replace("{Name}", "Prince"), None, pv if who == "hero" else None
        else:
            yield name, pid, who, text, None, None


# 12-03 얼굴 넣기(js/face.js): {name} · {hero} 토큰 줄은 이름을 말할 수 없으니 '공주님' 으로 읽고(기본 파일),
# 같은 줄을 '왕자님' 으로 한 번 더 '<이름>_prince' 파일로. 주인공(hero) 대사는 왕자 쪽을 face.princeVoice 목소리로.
TOK = re.compile(r"\{(name|hero)([^}]*)\}")
JOSA = {"이": "이", "가": "이", "을": "을", "를": "을", "은": "은", "는": "은", "과": "과", "와": "과", "아": "아", "야": "아", "이랑": "이랑", "랑": "이랑"}


def fill_hero(text, title):  # 공주님 · 왕자님 둘 다 받침(ㅁ) → 받침 있는 조사
    return TOK.sub(lambda m: title + JOSA.get(m.group(2), m.group(2)), text)


def hero_items(story):
    for name, pid, who, text, young in items(story):
        if TOK.search(text) or who == "hero":
            yield name, pid, who, fill_hero(text, "공주님"), young, None
            yield name + "_prince", pid, who, fill_hero(text, "왕자님"), young, (story.get("face") or {}).get("princeVoice") if who == "hero" else None
        else:
            yield name, pid, who, text, young, None


async def synth(text, voice, rate, pitch, mp3, words):
    tts = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    marks, audio = [], bytearray()
    async for c in tts.stream():
        if c["type"] == "audio":
            audio += c["data"]
        elif c["type"] == "WordBoundary":  # offset · duration 은 100ns 단위
            marks.append({"t": round(c["offset"] / 1e7, 3), "d": round(c["duration"] / 1e7, 3), "text": c["text"]})
    if not audio:
        raise RuntimeError(f"소리가 안 옴: {mp3.name}")
    mp3.write_bytes(audio)
    words.write_text(json.dumps(marks, ensure_ascii=False), encoding="utf-8")


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--only", help="이 쪽 id 만(예: p03)")
    ap.add_argument("--force", action="store_true", help="바뀌지 않은 줄도 다시")
    ap.add_argument("--ko", action="store_true", help="영어(_en)는 안 만듦")
    a = ap.parse_args()
    story = load_story(a.id)
    voices, rates, pitches = story["voices"], story.get("rate", {}), story.get("pitch", {})
    lv_rates = {"young": story.get("rateYoung") or {}, "older": story.get("rateOlder") or {}}
    out = ROOT / "books" / story["id"] / "audio"
    out.mkdir(parents=True, exist_ok=True)
    man_f = out / "_hash.json"
    man = json.loads(man_f.read_text(encoding="utf-8")) if man_f.exists() else {}
    made = kept = 0
    try:
        all_items = [(*x, "ko") for x in hero_items(story)] + ([] if a.ko else [(*x, "en") for x in en_hero_items(story)])
        voices_en = story.get("voicesEn") or {}
        for name, pid, who, text, young, vo, lang in all_items:
            if a.only and pid != a.only:
                continue
            if who not in voices:
                sys.exit(f"{name}: 말하는 이 '{who}' 가 voices 에 없음")
            if lang == "en":
                rate, pitch = (story.get("rateEn") or {}).get(who, "+0%"), "+0Hz"
                voice = f"en-US-{voices_en.get(who) or EN_MAP.get(vo or voices[who], 'Jenny')}Neural"
            else:
                rate = lv_rates.get(young, {}).get(who) or rates.get(who, "+0%")  # young = 수준('young' · 'older' · None)
                voice, pitch = f"ko-KR-{vo or voices[who]}Neural", pitches.get(who, "+0Hz")
            h = hashlib.sha1(f"{text}|{voice}|{rate}|{pitch}".encode()).hexdigest()[:16]
            mp3, words = out / f"{name}.mp3", out / f"{name}.json"
            if not a.force and man.get(name) == h and mp3.exists() and words.exists():
                kept += 1
                continue
            for tries in range(3):  # 12-03 DNS 가 가끔 잠깐 끊김(getaddrinfo failed) — 조금 쉬었다 다시
                try:
                    await synth(text, voice, rate, pitch, mp3, words)
                    break
                except OSError:  # aiohttp 연결 오류도 OSError
                    if tries == 2:
                        raise
                    await asyncio.sleep(5)
            man[name] = h
            made += 1
            print(f"{name}  {voice} {rate} {pitch}  {text}", flush=True)
    finally:
        man_f.write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"만듦 {made} · 그대로 {kept} → {out}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # 파이프로 받으면 cp1252 라 한글 출력에서 죽음
    asyncio.run(main())
