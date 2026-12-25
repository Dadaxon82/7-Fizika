"""img/2-1/ suratlarini Commons’dan yuklangan asl fayllardan tayyorlaydi: python3 -I tools/foto21.py <papka> <chiqish>  (nom, kesim va o‘lcham quyida).
*-k.webp — 3D sahna uchun fonsiz nusxalar: rembg (isnet-general-use), o‘ngga qaratib ko‘zgulangan."""
import sys
from PIL import Image
K = {"spidometr": ("speedo.jpg", None, 960), "afrosiyob": ("afro2.jpg", None, 960), "vodiy": ("sat_full.jpg", (230 / 960, 215 / 489, 700 / 960, 445 / 489), 1410), "gepard": ("cheet2.jpg", (3 / 960, 3 / 498, 957 / 960, 495 / 498), 954), "xks": ("iss.jpg", None, 960)}
for k in sys.argv[3:] or K:
    f, c, w = K[k]; m = Image.open(f"{sys.argv[1]}/{f}").convert("RGB"); W, H = m.size
    if c:
        m = m.crop((round(c[0] * W), round(c[1] * H), round(c[2] * W), round(c[3] * H)))
    m = m.resize((w, round(w * m.height / m.width)), Image.LANCZOS); m.save(f"{sys.argv[2]}/{k}.webp", quality=80, method=6); print(k, m.size)
