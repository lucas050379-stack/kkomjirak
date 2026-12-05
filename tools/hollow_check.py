"""속이 빈 그림 찾기(12-05 사용자: 토리 폴짝 그림이 잘려 보임 — 배경 지우기가 흰 털까지 지운 그림).
books/*/art/**/*.webp 의 투명 그림마다 ① 몸 안에 갇힌 투명 구멍(가장자리와 안 이어짐) ② 반쯤 비치는 면의 넓이를 잼 → 큰 것만 출력 + 모아 보기.
  C:/dev/_tools/sprite-gen/.venv/Scripts/python.exe tools/hollow_check.py [모아 보기.png]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent


def measure(p):
    im = Image.open(p)
    if im.mode != "RGBA":
        return None
    a = np.asarray(im.getchannel("A").reduce(2) if max(im.size) > 500 else im.getchannel("A"))
    solid = a > 200; clear = a < 40; body = solid.sum()
    if body < 200:
        return None
    m = Image.fromarray(np.pad(clear, 1, constant_values=True).astype(np.uint8) * 255).copy()   # 테두리 한 줄을 투명으로 둘러 바깥을 한 덩어리로
    ImageDraw.floodfill(m, (0, 0), 128)                                                    # 바깥(가장자리와 이어진 투명) = 128 · 남은 255 = 갇힌 구멍
    holes = (np.asarray(m) == 255).sum()
    semi = ((a >= 40) & (a <= 200)).sum()
    return holes / body, semi / body


def main():
    sys.stdout.reconfigure(encoding="utf-8"); bad = []
    for p in sorted(ROOT.glob("books/*/art/**/*.webp")):
        if "_demo" in p.parts or p.stem.endswith("_mask") or "_photo" in p.stem:
            continue
        m = measure(p)
        if m and (m[0] > 0.04 or m[1] > 0.12):
            bad.append((max(m[0], m[1] / 3), p, m))
    bad.sort(reverse=True)
    for _, p, (h, s) in bad:
        print(f"구멍 {h:.2f} 반투명 {s:.2f}  {p.relative_to(ROOT).as_posix()}")
    print("의심", len(bad))
    if len(sys.argv) > 1 and bad:
        font = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", 12); C, T = 10, 150; L = bad[:80]
        S = Image.new("RGB", (C * T, ((len(L) + C - 1) // C) * (T + 30)), (40, 90, 160)); d = ImageDraw.Draw(S)
        for i, (_, p, (h, s)) in enumerate(L):
            im = Image.open(p).convert("RGBA"); im.thumbnail((T - 6, T - 6)); x, y = (i % C) * T, (i // C) * (T + 30)
            S.paste(im, (x + 3, y + 3), im); d.text((x + 3, y + T), f"{p.parts[-3] if p.parent.name != 'anim' else p.parts[-4]} {p.stem[:17]}", fill="white", font=font); d.text((x + 3, y + T + 14), f"{h:.2f} / {s:.2f}", fill=(255, 230, 120), font=font)
        S.save(sys.argv[1])


if __name__ == "__main__":
    main()
