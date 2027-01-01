"""Build selectable-text overlays for all rendered book pages.

Outputs src/books/ocr/<book>/<page>.json as [[x, y, w, h, text], ...] with
0..1000 permille coordinates relative to the page image (top-left origin).

- book4 has a real PDF text layer, so exact line boxes come from PyMuPDF.
- book1-3 are scans, so macOS Vision OCR is used via ocr_pages.swift.
"""

import glob
import json
import os
import subprocess
import sys

import pymupdf

BASE = os.path.dirname(os.path.abspath(__file__))
OCR_DIR = os.path.join(BASE, "ocr")
VISION_BIN = "/tmp/ocr_vision"
BOOK4_PDF = "/Users/guoheng/Downloads/【答案版】北京环球2024年1-4月【保留题】口语题库.pdf"
BOOK4_CLIP = (0, 68, 595.3, 782)


def build_book4():
    out_dir = os.path.join(OCR_DIR, "book4")
    os.makedirs(out_dir, exist_ok=True)
    doc = pymupdf.open(BOOK4_PDF)
    x0, y0, x1, y1 = BOOK4_CLIP
    w, h = x1 - x0, y1 - y0
    for i, page in enumerate(doc):
        lines = []
        for block in page.get_text("dict")["blocks"]:
            if block["type"] != 0:
                continue
            for line in block["lines"]:
                bx0, by0, bx1, by1 = line["bbox"]
                if by0 < y0 - 1 or by1 > y1 + 1:
                    continue
                text = "".join(s["text"] for s in line["spans"]).strip()
                if not text:
                    continue
                x = max(0, min(1000, round((bx0 - x0) / w * 1000)))
                y = max(0, min(1000, round((by0 - y0) / h * 1000)))
                bw = max(1, min(1000 - x, round((bx1 - bx0) / w * 1000)))
                bh = max(1, min(1000 - y, round((by1 - by0) / h * 1000)))
                lines.append([x, y, bw, bh, text])
        lines.sort(key=lambda r: (r[1], r[0]))
        with open(os.path.join(out_dir, f"{i + 1:03d}.json"), "w", encoding="utf-8") as f:
            json.dump(lines, f, ensure_ascii=False, separators=(",", ":"))
    doc.close()
    print(f"book4: {len(lines)} lines on last page, {os.listdir(out_dir).__len__()} pages")


def build_scans():
    if not os.path.exists(VISION_BIN):
        subprocess.run(["swiftc", "-O", os.path.join(BASE, "ocr_pages.swift"), "-o", VISION_BIN], check=True)
    imgs = []
    for book in ("book1", "book2", "book3"):
        for path in sorted(glob.glob(os.path.join(BASE, "pages", book, "*.jpg"))):
            target = path.replace("/pages/", "/ocr/").replace(".jpg", ".json")
            if not os.path.exists(target):
                imgs.append(path)
    if not imgs:
        print("scans: all OCR files present")
        return
    for start in range(0, len(imgs), 120):
        batch = imgs[start:start + 120]
        subprocess.run([VISION_BIN] + batch, check=True)
    print(f"scans: generated {len(imgs)} OCR files")


if __name__ == "__main__":
    only = set(sys.argv[1:])
    if not only or "book4" in only:
        build_book4()
    if not only or any(b in only for b in ("book1", "book2", "book3")):
        build_scans()
