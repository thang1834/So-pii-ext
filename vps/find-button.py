#!/usr/bin/env python3
"""Locate the orange Shopee claim button in an X11 screenshot.

Prints "x y" (centroid of the largest orange cluster in the left panel)
or exits 1 when no such cluster exists (already claimed / blocked page).
"""
import sys
from PIL import Image

path = sys.argv[1]
img = Image.open(path).convert("RGB")
w, h = img.size
px = img.load()

# Shopee orange ~ #ee4d2d; claim button is a wide rounded rectangle
# in the left panel, below the streak cells.
points = []
for y in range(int(h * 0.45), int(h * 0.72), 2):
    for x in range(0, int(w * 0.35), 2):
        r, g, b = px[x, y]
        if r > 200 and 50 < g < 110 and b < 80:
            points.append((x, y))

if len(points) < 500:
    sys.exit(1)

# Row-band with the most orange pixels = button body (header/banner
# orange sits above 0.35h; streak cell is much narrower).
from collections import Counter
rows = Counter(y // 10 * 10 for _, y in points)
band_y, _ = rows.most_common(1)[0]
band = [(x, y) for x, y in points if abs(y - band_y) <= 30]
if len(band) < 500:
    sys.exit(1)
cx = sum(x for x, _ in band) // len(band)
cy = sum(y for _, y in band) // len(band)
print(cx, cy)
