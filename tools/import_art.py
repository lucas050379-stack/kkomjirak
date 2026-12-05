"""뽑은 그림(C:/dev/_source/kkomjirak/art) → 앱 그림(.webp).
  C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/import_art.py [--force]
- art/<책>/*.png   → books/<책>/art/<이름>.webp   (books/<책>/ 가 있는 책만 · refs/ 와 *.raw.png 는 안 씀)
- art/ui/*.png     → art/ui/<이름>.webp           (아이콘 · 도장 판은 칸마다 잘라 icon_<이름> · stamp_<이름>)
- 배경(16:9, 투명 없음) = 너비 1280 까지 · 오려 낸 그림(투명) = 투명 여백을 잘라 긴 변 640 까지(12-05 용량 줄임) · paper_tile 은 크기 그대로.
- 결과가 원본보다 새것이면 건너뜀(--force 면 다시).
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("C:/dev/_source/kkomjirak/art")
FORCE = "--force" in sys.argv
# 칸 배치 = gen_ui.py SHEET_GRID 와 같게(열, 줄, 칸마다 이름 · 빈 칸 None)
SHEETS = {
    "icons_a": ("icon", 3, 2, ["shelf", "settings", "bed", "stickers", "replay", "adult"]),
    "icons_b": ("icon", 3, 1, ["young", "kid", "older"]),
    "stamps": ("stamp", 3, 2, ["star", "young", "kid", "older", "dex", None]),
    "icons_act": ("act", 4, 2, ["find", "drag", "rhythm", "count", "tapmany", "sort", "quiz", "talk"]),   # 12-05 놀이 안내 아이콘(_source gen_quality_1205.py)
    "faces": ("feel", 3, 2, ["happy", "sad", "angry", "surprised", "scared", "sleepy"]),               # 기분 맞히기 얼굴
}
KEEP_SIZE = {"paper_tile"}
n = {"made": 0, "skip": 0}


def fresh(src, dst):
    return not FORCE and dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime


def trim(im, pad=0.02):
    """투명 여백을 자르고 긴 변의 pad 만큼 남김."""
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if not box:
        return im
    p = int(max(box[2] - box[0], box[3] - box[1]) * pad)
    return im.crop((max(0, box[0] - p), max(0, box[1] - p), min(im.width, box[2] + p), min(im.height, box[3] + p)))


def fit(im, long_side=None, width=None):
    s = min(1, long_side / max(im.size)) if long_side else min(1, width / im.width)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im


def save(im, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix(".tmp.webp")
    im.save(tmp, "WEBP", quality=84 if im.mode == "RGBA" else 80, method=6)
    tmp.replace(dst)   # 다 쓴 뒤 바꿔 끼움(반쯤 쓴 파일이 남지 않게)
    n["made"] += 1


def strips():  # 줄 시트(story.js 의 sheets: img, frames) — 여백을 자르면 칸이 어긋나서 자르지 않고 칸 높이만 맞춤(12-04)
    import re
    return {m for f in (ROOT / "books").glob("*/story.js") for m in re.findall(r"img: '(\w+)', frames", f.read_text(encoding="utf-8"))}


STRIPS = strips()


def convert(src, dst):
    if fresh(src, dst):
        n["skip"] += 1
        return
    im = Image.open(src)
    alpha = im.mode in ("RGBA", "LA", "P") and im.convert("RGBA").getchannel("A").getextrema()[0] < 250
    if src.stem in STRIPS:
        im = im.convert("RGBA"); s = min(1, 600 / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS) if s < 1 else im
    elif src.stem in KEEP_SIZE:
        im = im.convert("RGB")
    elif alpha:
        im = fit(trim(im.convert("RGBA")), long_side=640)
    else:
        im = fit(im.convert("RGB"), width=1280)
    save(im, dst)


def slice_sheet(src, out_dir, prefix, cols, rows, names):
    dsts = [out_dir / f"{prefix}_{nm}.webp" for nm in names if nm]
    if all(fresh(src, d) for d in dsts):
        n["skip"] += len(dsts)
        return
    im = Image.open(src).convert("RGBA")
    cw, ch = im.width / cols, im.height / rows
    for i, nm in enumerate(names):
        if not nm:
            continue
        c, r = i % cols, i // cols
        cell = im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
        save(fit(trim(cell, 0.03), long_side=256), out_dir / f"{prefix}_{nm}.webp")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pngs = lambda d: sorted(p for p in d.glob("*.png") if not p.name.endswith(".raw.png"))
    counts = {}
    for d in sorted(p for p in SRC.iterdir() if p.is_dir() and p.name != "ui"):
        if not (ROOT / "books" / d.name).is_dir():
            continue
        before = n["made"] + n["skip"]
        for p in pngs(d):
            convert(p, ROOT / "books" / d.name / "art" / f"{p.stem}.webp")
        counts[d.name] = n["made"] + n["skip"] - before
    before = n["made"] + n["skip"]
    for p in pngs(SRC / "ui"):
        if p.stem in SHEETS:
            slice_sheet(p, ROOT / "art" / "ui", *SHEETS[p.stem])
        else:
            convert(p, ROOT / "art" / "ui" / f"{p.stem}.webp")
    counts["ui"] = n["made"] + n["skip"] - before
    for k, v in counts.items():
        print(f"{k}: {v}장")
    print(f"새로 만듦 {n['made']} · 건너뜀(이미 최신) {n['skip']}")


if __name__ == "__main__":
    assert all(c * r == len(nm) for _, c, r, nm in SHEETS.values()), "SHEETS 칸 수 안 맞음"
    main()
