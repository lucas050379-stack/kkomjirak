"""그림 용량 줄이기(12-05 사용자: 배포 사이트에서 그림이 일부만 뜸 — 60px 단추가 128KB, 100px 표지가 550KB 였음).
이미 넣은 .webp 를 화면에 보이는 크기에 맞춰 줄임(다시 돌려도 안전 — 기준보다 큰 것만):
  배경 · 표지(16:9, 투명 없음) 너비 1280 · 오려 낸 그림 긴 변 640 · 책장 단추류 256 · 문 · 작은 책장 520 · 큰 책장 800
  + 책장용 작은 표지 books/<책>/art/cover_s.webp(너비 480)
안 건드림: 가림막(*_mask) · 줄 시트(가로로 긴 띠) · paper_tile · anim/(이미 작음)
  C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/shrink_art.py
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
UI = {"button": 256, "arrow": 256, "back": 256, "plaque": 420, "door": 520, "case": 520, "myshelf": 640, "bigcase": 800, "room": 1280, "shop": 1280}


def shrink(p, limit, q):
    with Image.open(p) as f:   # 파일을 닫아야 윈도우에서 바꿔 끼울 수 있음
        im = f.copy()
    if max(im.size) <= limit:
        return 0
    before = p.stat().st_size; k = limit / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    tmp = p.with_suffix(".tmp.webp"); im.save(tmp, "WEBP", quality=q, method=6); tmp.replace(p)
    return before - p.stat().st_size


def main():
    sys.stdout.reconfigure(encoding="utf-8"); saved = n = 0
    for p in sorted(ROOT.glob("books/*/art/*.webp")):
        if p.stem.endswith(("_mask", "_s")) or p.stem == "paper_tile":
            continue
        with Image.open(p) as f:
            w, hh, mode = f.width, f.height, f.mode
        if w / hh > 2.2:      # 줄 시트
            continue
        s = shrink(p, 1280 if mode == "RGB" else 640, 80 if mode == "RGB" else 84)
        saved += s; n += bool(s)
        if p.stem == "cover":
            with Image.open(p) as f:
                c = f.convert("RGB")
            c.thumbnail((480, 480)); c.save(p.with_name("cover_s.webp"), "WEBP", quality=80, method=6)
    for p in sorted(ROOT.glob("art/ui/theme_*/*.webp")):
        if p.stem in UI:
            s = shrink(p, UI[p.stem], 84); saved += s; n += bool(s)
    print(f"줄인 그림 {n}장 · {saved / 1e6:.1f}MB 줄임")


if __name__ == "__main__":
    main()
