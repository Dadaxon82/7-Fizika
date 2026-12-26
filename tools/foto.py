"""Haqiqiy suratni saytga tayyorlash: python3 tools/foto.py <fayl> <N-N> <kalit> [x0 y0 x1 y1] → img/N-N/kalit.webp (eni ko‘pi bilan 960)."""
import os, sys
from PIL import Image
f, n, k, *c = sys.argv[1:]
im = Image.open(f).convert("RGB")
if c: im = im.crop(tuple(map(int, c)))
im.thumbnail((960, 1200)); d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", n); os.makedirs(d, exist_ok=True)
im.save(os.path.join(d, k + ".webp"), quality=80, method=6); print(n, k, im.size)
