"""Render PNG'larini qirqib, img/odam/*.webp ga yozadi va gen/odam_data.py (o‘lcham + tayanch nuqtalar) ni yaratadi.
python3 tools/odam/pack.py <render papkasi>"""
import json, sys, os
from PIL import Image
src, root = sys.argv[1], os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
meta, out, D = json.load(open(os.path.join(src, "anchors.json"))), os.path.join(root, "img/odam"), {}
os.makedirs(out, exist_ok=True)
for n, m in sorted(meta.items()):
    im = Image.open(os.path.join(src, n + ".png")).convert("RGBA"); x0, y0, x1, y1 = im.getbbox()
    im = im.crop((x0, y0, x1, y1)); th = 200 if n.startswith("kadr") else 440; s = th / im.height
    im = im.resize((round(im.width * s), th), Image.LANCZOS); im.save(os.path.join(out, n + ".webp"), "WEBP", quality=82, method=6)
    D[n] = {"w": im.width, "h": im.height, **{k: [round((v[0] - x0) * s, 1), round((v[1] - y0) * s, 1)] for k, v in m["anchors"].items()}}
with open(os.path.join(root, "gen/odam_data.py"), "w") as f:
    f.write('"""tools/odam/pack.py yaratgan: img/odam/*.webp o‘lchami (px) va tayanch nuqtalari (foot, head, hand_r, hand_l, watch, muzzle)."""\nODAM = ' + json.dumps(D, separators=(",", ":")).replace("},", "},\n ") + "\n")
print(len(D), sum(os.path.getsize(os.path.join(out, n + ".webp")) for n in D) // 1024, "KB")
