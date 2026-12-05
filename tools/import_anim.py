"""sprite-gen 동작 시트(_source/kkomjirak/art/<책>/anim/<인물>/{loop,jump}/frames) → 책 그림 books/<책>/art/anim/<인물>_<동작>_<k>.webp
모든 장을 같은 판(512×640, 발바닥 · 가로 가운데 맞춤)에 놓고 전체 그림 영역으로 잘라 냄 → 장을 바꿔 끼워도 인물이 흔들리지 않음.
배율 w = 원래 그림(books/<책>/art/<기본 그림>.webp)의 인물 너비 ÷ 판 속 인물 너비 → story.js sprites 에 넣을 한 줄을 출력.
C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/import_anim.py <책> <인물> <기본 그림>   (예: rabbit turtle turtle_idle)
토리(12-04 첫 시험)는 원본이 _source/kkomjirak/art/tori/anim/{loop,jump} 라 <인물> 자리에 '.' 을 줌.
"""
import json, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("C:/dev/_source/kkomjirak/art")
W, H, PAD = 512, 640, 6
STATES = {"idle": "loop", "talk": "loop", "jump": "jump", "act": "act"}   # act = 놀이 전용 한 번 동작(12-05)


def bbox(im):
    return im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()


def main(book, who, img):
    base = SRC / book / "anim" / who
    fps, fr = {}, {}
    for s, run in STATES.items():
        d = base / run / "frames" / s
        files = sorted(d.glob("frame-*.png"), key=lambda p: int(p.stem.split("-")[1]))
        if not files and s != "idle":   # 12-04: 폴짝이 한도로 못 나오면 가만히 · 말하기만 · 12-05 도감 생물은 말하기 없음
            print(f"    // 폴짝 없음: {d}", file=sys.stderr); continue
        assert files, f"장 없음: {d}"
        req = json.loads((base / run / "sprite-request.json").read_text(encoding="utf-8"))
        fps[s] = req["states"][s].get("fps", 6)
        fr[s] = []
        for p in files:
            im = Image.open(p).convert("RGBA"); c = Image.new("RGBA", (W, H))
            c.paste(im, ((W - im.width) // 2, H - im.height), im); fr[s].append(c)
    # 폴짝은 판(512×640)이 커서 인물이 더 크게 그려짐(흥부 1.6배) → 마지막 장(다시 선 자세) 키를 기본 자세 키에 맞춰 줄임
    def height(c): b = bbox(c); return b[3] - b[1]
    for one in ("jump", "act"):   # 큰 판(512×640)에 그린 한 번 동작은 인물이 더 크게 나옴 → 마지막 장 키를 기본 자세 키에 맞춤
      k = height(fr["idle"][0]) / height(fr[one][-1]) if one in fr else 1
      if abs(k - 1) > 0.03:
        def scaled(c, k=k):
            b = bbox(c); im = c.crop(b); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            out = Image.new("RGBA", (W, H)); out.paste(im, ((W - im.width) // 2 + round(((b[0] + b[2]) / 2 - W / 2) * k), b[3] - im.height), im); return out
        fr[one] = [scaled(c) for c in fr[one]]
    bb = None
    for v in fr.values():
        for c in v:
            b = bbox(c); bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    bb = (max(0, bb[0] - PAD), max(0, bb[1] - PAD), min(W, bb[2] + PAD), min(H, bb[3] + PAD))
    name = who if who != "." else book
    out = ROOT / "books" / book / "art" / "anim"; out.mkdir(parents=True, exist_ok=True)
    for s, v in fr.items():
        for k, c in enumerate(v):
            c.crop(bb).save(out / f"{name}_{s}_{k}.webp", quality=88)
    cw = bb[2] - bb[0]; ib = bbox(fr["idle"][0].crop(bb))
    orig = Image.open(ROOT / "books" / book / "art" / f"{img}.webp"); ob = bbox(orig)
    w = round(((ob[2] - ob[0]) / orig.width) / ((ib[2] - ib[0]) / cw), 3)
    states = ", ".join(f"{s}: {{ n: {len(v)}, fps: {fps[s]}{', once: 1' if s in ('jump', 'act') else ''} }}" for s, v in fr.items())
    print(f"    {img}: {{ dir: 'anim/{name}', w: {w}, states: {{ {states} }} }},")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(*sys.argv[1:4])
