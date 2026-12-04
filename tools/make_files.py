"""files.json — 책 '받아 두기'(js/offline.js)가 받을 파일 목록 [[경로, 바이트], ...]. 책 하나 = books/<id>/ 로 시작하는 것.
배포 때 Actions(pages.yml)가 만듦 — 로컬 시험은 python tools/make_files.py (files.json 은 저장소에 안 올림).
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXT = {".webp", ".png", ".jpg", ".mp3", ".ogg", ".m4a", ".js", ".json"}   # .js = 책 이야기(story.js · dex.js) — 인터넷 없이 펴려면 필요


def main():
    out = sorted([p.relative_to(ROOT).as_posix(), p.stat().st_size]
                 for d in ("books", "art") for p in (ROOT / d).rglob("*")
                 if p.is_file() and p.suffix.lower() in EXT and "_demo" not in p.parts)
    (ROOT / "files.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"files.json: {len(out)}개 · {sum(b for _, b in out) / 1048576:.0f}MB")


if __name__ == "__main__":
    main()
