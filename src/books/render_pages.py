"""Render the PDF books into page images and thumbnails for the flipbook viewer."""

import os
import sys
import pymupdf
from PIL import Image

BOOKS = [
    {
        "id": "book1",
        "pdf": "/Users/guoheng/english/1.opd (Chinese English)_链文.pdf",
        "scale": 1.0,
        "quality": 85,
    },
    {
        "id": "book2",
        "pdf": "/Users/guoheng/english/OPD牛津词典中对照第三版@小红书Honey英语练习社.pdf",
        "scale": 2.0,
        "quality": 82,
    },
    {
        "id": "book3",
        "pdf": "/Users/guoheng/english/《赠送资料》English for everyday activities老版.pdf",
        "scale": 1.0,
        "quality": 85,
    },
    {
        "id": "book4",
        "pdf": "/Users/guoheng/Downloads/【答案版】北京环球2024年1-4月【保留题】口语题库.pdf",
        "scale": 1.5,
        "quality": 85,
        # PDF text body lives at y=72.7..769.3; strip repeating header (47..68) and footer (807..816).
        "clip": (0, 68, 595.3, 782),
    },
]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "pages")
THUMB_DIR = os.path.join(BASE_DIR, "thumbs")
THUMB_WIDTH = 150


def render_book(book):
    out = os.path.join(OUT_DIR, book["id"])
    thumb_out = os.path.join(THUMB_DIR, book["id"])
    os.makedirs(out, exist_ok=True)
    os.makedirs(thumb_out, exist_ok=True)
    doc = pymupdf.open(book["pdf"])
    total = len(doc)
    for i in range(total):
        target = os.path.join(out, f"{i + 1:03d}.jpg")
        thumb = os.path.join(thumb_out, f"{i + 1:03d}.jpg")
        if os.path.exists(target) and os.path.getsize(target) > 1000 and os.path.exists(thumb):
            continue
        matrix = pymupdf.Matrix(book["scale"], book["scale"])
        clip = pymupdf.Rect(*book["clip"]) if "clip" in book else None
        pix = doc[i].get_pixmap(matrix=matrix, clip=clip, alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        img.save(target, "JPEG", quality=book["quality"], optimize=True)
        h = max(1, round(THUMB_WIDTH * img.height / img.width))
        img.resize((THUMB_WIDTH, h), Image.LANCZOS).save(thumb, "JPEG", quality=80, optimize=True)
        if (i + 1) % 25 == 0 or i + 1 == total:
            print(f"{book['id']}: {i + 1}/{total}", flush=True)
    doc.close()
    return total


if __name__ == "__main__":
    only = set(sys.argv[1:])
    for b in BOOKS:
        if only and b["id"] not in only:
            continue
        n = render_book(b)
        print(f"done {b['id']}: {n} pages", flush=True)
