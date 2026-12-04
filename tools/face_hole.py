"""잠자는 숲속 '사진 넣는 그림'(<이름>_photo)의 얼굴을 뚫어 사진을 그림 뒤에 까는 판 만들기(12-04 사용자: 사진이 스티커처럼 위에 붙어 어색 → ① 그림 뒤로).
① _source/kkomjirak/art/sleeping/_face1204/<이름>.png(원본)에서 얼굴 피부(그림책 피부색 단색)를 얼굴 가운데부터 이어 찾고, 그 안의 눈 · 코 · 입(막힌 구멍)까지 채워
   얼굴 판 = 투명 → _source/kkomjirak/art/sleeping/<이름>_photo.png (머리카락 · 귀 · 왕관 · 목은 남음)
② tools/import_art.py 로 책에 넣은 뒤(여백 잘림), 책 그림 books/sleeping/art/<이름>_photo.webp 에서 뚫린 자리(바깥과 안 이어진 투명)를 다시 찾아
   가림막 <이름>_photo_mask.webp(뚫린 자리 = 흰색) + 사진 자리(x, y, w · %)를 출력 → story.js face.photo 에 넣음
python tools/face_hole.py cut      ① 만
python tools/face_hole.py mask     ② 만(① 다음 import_art.py 를 돌린 뒤)
"""
import json, sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

SRC = Path(r"C:\dev\_source\kkomjirak\art\sleeping")
BOOK = Path(__file__).resolve().parent.parent / "books" / "sleeping" / "art"
NAMES = ["princess_happy", "prince_happy", "princess_idle", "prince_idle", "princess_wake", "prince_wake", "dream_princess", "dream_prince"]
SKIN = (245, 198, 165)
# 사진 넣는 그림의 얼굴 가운데(%, 12-04 피부색으로 잰 값 — story.js 첫 face.photo)
CENTER = {"princess_happy": (50.4, 21.2), "prince_happy": (50.1, 22.8), "princess_idle": (50.1, 22.2), "prince_idle": (50.0, 18.9),
          "princess_wake": (49.7, 20.8), "prince_wake": (50.2, 21.1), "dream_princess": (74.6, 20.7), "dream_prince": (73.6, 22.9)}   # story.js face.tint '#f5c6a5'


def flood(mask, seed):
    h, w = mask.shape; out = np.zeros_like(mask)
    if not mask[seed]: return out
    q = deque([seed]); out[seed] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True; q.append((ny, nx))
    return out


def fill_holes(m):
    """막힌 구멍(눈 · 입)을 채움: 바깥 테두리에서 이어진 '아님' 칸만 바깥."""
    outside = flood(np.pad(~m, 1, constant_values=True), (0, 0))[1:-1, 1:-1]
    return ~outside


def face_seed(a, dream):
    """얼굴 가운데 근처의 피부 칸 — 서 있는 그림은 위쪽 35%, 꿈은 오른쪽 위 풍선 안의 가장 큰 피부 덩어리."""
    h, w = a.shape[:2]
    skin = (np.abs(a[:, :, :3].astype(int) - SKIN).sum(axis=2) < 55) & (a[:, :, 3] > 200)
    y1, x0 = (int(h * 0.5), int(w * 0.5)) if dream else (int(h * 0.35), 0)
    sub = np.zeros_like(skin); sub[:y1, x0:] = skin[:y1, x0:]
    best, seen = None, np.zeros_like(sub)
    for y in range(0, y1, 3):
        for x in range(x0, w, 3):
            if sub[y, x] and not seen[y, x]:
                c = flood(sub, (y, x)); seen |= c
                if best is None or c.sum() > best.sum(): best = c
    return best, skin


def cut():
    for n in NAMES:
        im = Image.open(SRC / "_face1204" / f"{n}.png").convert("RGBA"); a = np.array(im)
        comp, skin = face_seed(a, n.startswith("dream"))
        # 피부색과 가까운(그늘 · 홍조 포함) 칸까지 넓히되 얼굴 덩어리와 이어진 것만
        near = (np.abs(a[:, :, :3].astype(int) - SKIN).sum(axis=2) < 110) & (a[:, :, 3] > 200)
        ys, xs = np.nonzero(comp); cy, cx = int(ys.mean()), int(xs.mean())
        face = flood(near & np.pad(np.ones((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1), bool), ((ys.min(), a.shape[0] - ys.max() - 1), (xs.min(), a.shape[1] - xs.max() - 1))), (cy, cx)) | comp
        face = fill_holes(face)
        # 가장자리 1~2칸 안쪽으로 줄여 그림 얼굴선(테두리)은 남김 → 사진 위에 그림 선이 덮임
        face = np.array(Image.fromarray(face.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5))) > 0
        alpha = a[:, :, 3].astype(float)
        soft = np.array(Image.fromarray(face.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))) / 255.0
        a[:, :, 3] = (alpha * (1 - soft)).astype(np.uint8)
        Image.fromarray(a).save(SRC / f"{n}_photo.png")
        print(f"{n}: 얼굴 판 {int(face.sum())}칸 뚫음")


def mask():
    slots = {}
    for n in NAMES:
        im = Image.open(BOOK / f"{n}_photo.webp").convert("RGBA"); a = np.array(im); h, w = a.shape[:2]
        clear = a[:, :, 3] < 128
        outside = flood(np.pad(clear, 1, constant_values=True), (0, 0))[1:-1, 1:-1]   # 바깥(배경)과 이어진 투명
        holes = clear & ~outside                                  # 몸 안에 갇힌 투명 = 뚫은 얼굴(+ 팔 사이 틈이 있으면 그것도)
        # 얼굴 = 앞서 잰 얼굴 가운데(CENTER, %)에서 가장 가까운 갇힌 투명 칸부터 이은 덩어리(가장 큰 것을 고르면 팔 사이 틈 · 풍선 속 빈 곳을 잡음)
        cx, cy = CENTER[n][0] / 100 * w, CENTER[n][1] / 100 * h
        ys, xs = np.nonzero(holes); k = int(np.argmin((xs - cx) ** 2 + (ys - cy) ** 2))
        best = flood(holes, (int(ys[k]), int(xs[k])))
        m = np.array(Image.fromarray(best.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)))   # 가림막은 조금 넓게(그림 선 밑까지 사진이 깔리게)
        out = np.zeros((h, w, 4), np.uint8); out[:, :, :3] = 255; out[:, :, 3] = m
        Image.fromarray(out).save(BOOK / f"{n}_photo_mask.webp", lossless=True)
        ys, xs = np.nonzero(best)
        fw = round((xs.max() - xs.min()) / w * 100 * 1.25, 1)   # 사진 타원은 뚫린 자리보다 넉넉히(가장자리가 비지 않게 — 넘친 곳은 가림막이 자름)
        # 12-04 사용자: 턱이 무너짐 — 그림 구멍은 짧고 둥근데 사진 타원(세로/가로 = RY/RX ≈ 1.3)은 길어서 턱이 목 그림 밑으로 숨었음
        #   → 턱(타원 아래 끝)을 구멍 바닥에 맞추고 남는 이마는 앞머리 밑으로 · 세로는 살짝만 줄임(sy ≥ 0.85, 더 줄이면 얼굴이 납작) — face.js 가 scaleY
        eh = fw / 100 * w * (0.45 / 0.345)                       # 사진 타원 높이(px) = 너비 × RY/RX
        sy = max(0.85, min(1, (ys.max() - ys.min()) * 1.1 / eh)); E = eh * sy
        cy = ys.max() + E * 0.03 - E / 2                          # 타원 아래 끝 = 구멍 바닥보다 아주 조금 아래(턱 선이 그림 선에 닿게)
        slots[n] = {"x": float(round((xs.min() + xs.max()) / 2 / w * 100, 1)), "y": float(round(cy / h * 100, 1)), "w": float(fw), "sy": float(round(sy, 2))}
        print(n, slots[n])
    (Path(__file__).resolve().parent / "face_hole_slots.json").write_text(json.dumps(slots, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    {"cut": cut, "mask": mask}[sys.argv[1] if len(sys.argv) > 1 else "cut"]()
