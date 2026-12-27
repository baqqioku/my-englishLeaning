"""Render the scanned book PDFs into page images for the flipbook viewer."""

import os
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
]

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pages")


def render_book(book):
    out = os.path.join(OUT_DIR, book["id"])
    os.makedirs(out, exist_ok=True)
    doc = pymupdf.open(book["pdf"])
    total = len(doc)
    for i in range(total):
        target = os.path.join(out, f"{i + 1:03d}.jpg")
        if os.path.exists(target) and os.path.getsize(target) > 1000:
            continue
        pix = doc[i].get_pixmap(matrix=pymupdf.Matrix(book["scale"], book["scale"]), alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        img.save(target, "JPEG", quality=book["quality"], optimize=True)
        if (i + 1) % 50 == 0 or i + 1 == total:
            print(f"{book['id']}: {i + 1}/{total}", flush=True)
    doc.close()
    return total


if __name__ == "__main__":
    for b in BOOKS:
        n = render_book(b)
        print(f"done {b['id']}: {n} pages", flush=True)
