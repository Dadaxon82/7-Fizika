"""Haqiqiy fotolardan odam qirqimlari: Wikimedia Commons'dagi erkin litsenziyali fotolar (manba va litsenziya — FOTO ichida
va minnatdorlik sahifasida). Har biri uchun: kerakli qism kesiladi, rembg (birefnet-portrait) bilan foni olib tashlanadi,
img/odam/<nom>.webp yoziladi va gen/odam_data.py dagi ODAM ga o‘lcham va tayanch nuqtalar qo‘shiladi.
python3 tools/odam/foto.py <yuklangan fotolar papkasi>   (fayllar Commons nomi bilan saqlangan bo‘lishi kerak)"""
import json, os, sys, re
from PIL import Image, ImageDraw

# nom: (Commons fayli, kesish (x0, y0, x1, y1 ulushda), fonni olib tashlash, o‘chiriladigan to‘rtburchaklar (kesilgan qism ulushida), tayanchlar (ulushda))
FOTO = {
    "murabbiy": ("Morgan_Ensberg_(54603289106)_(cropped).jpg", None, True, [], {"watch": (.92, .82)}),
    "starter": ("Teacher_raising_starting_pistol_at_the_sports_day_of_Baozhong_Junior_High_School_20121102_01.jpg", (.235, 0, 1, 1), True, [(0, 0, .13, .125)], {"muzzle": (.08, .03)}),
    "oquvchi": ("Teacher_raising_starting_pistol_at_the_sports_day_of_Baozhong_Junior_High_School_20121102_01.jpg", (0, .25, .3, 1), True, [(.6, 0, 1, .6), (0, 0, 1, .2)], {}),
    "lyles": ("Noah_Lyles_in_the_100m_at_the_2020_Gyulai_Memorial_in_Szekesfehervar,_Hungary.jpg", None, True, [], {"bib": (.42, .375)}),
    "simbine": ("Akani_Simbine_of_South_Africa_at_the_2018_African_Athletics_Championships.jpg", (.15, .2, .75, .86), True, [], {"bib": (.58, .37)}),
    "oshpaz": ("Bahriddin_Chustiy.jpg", None, True, [], {}),
    "bola": ("A_Kid_standing_in_front_of_the_Wheel.JPG", (.3, .25, .55, 1), True, [], {}),
    "qiz": ("Adolescent_Girl_in_Park_-_Paraty_-_Brazil_(5977190599).jpg", (.25, .12, .78, .92), True, [], {}),
    "puls_odam": ("Measuring_pulse.jpg", (0, 0, .5, 1), True, [], {}),
    "puls_yaqin": ("Pulse_evaluation.JPG", None, False, [], {}),
    "gyuygens": ("Christiaan-huygens4.jpg", None, False, [], {}),
    "usta": ("Cairo_Craftsman.jpg", (.25, 0, .85, 1), False, [], {}),
    "kurant": ("Tashkent_chimes.jpg", None, False, [], {}),
}

NAMES = []


def main(src):
    from rembg import remove, new_session
    ses = new_session("birefnet-portrait")
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    dp = os.path.join(root, "gen/odam_data.py"); ns = {}; exec(open(dp).read(), ns); D = ns["ODAM"]
    D = {k: v for k, v in D.items() if k in FOTO}
    for n, (f, crop, cut, erase, anc) in FOTO.items():
        if NAMES and n not in NAMES: continue
        im = Image.open(os.path.join(src, f)).convert("RGB")
        if crop: im = im.crop(tuple(int(v * s) for v, s in zip(crop, (im.width, im.height) * 2)))
        if cut:
            im = remove(im, session=ses); a = im.getchannel("A"); d = ImageDraw.Draw(a)
            for e in erase: d.rectangle(tuple(int(v * s) for v, s in zip(e, (im.width, im.height) * 2)), fill=0)
            im.putalpha(a); bb = im.getbbox(); im = im.crop(bb)
        th = min(480, im.height); s = th / im.height; im = im.resize((round(im.width * s), th), Image.LANCZOS)
        im.save(os.path.join(root, "img/odam", n + ".webp"), "WEBP", quality=80, method=6)
        D[n] = {"w": im.width, "h": im.height, "foot": [im.width / 2, im.height], "head": [im.width / 2, 0], **{k: [round(x * im.width, 1), round(y * im.height, 1)] for k, (x, y) in anc.items()}}
        print(n, im.size)
    with open(dp, "w") as fh:
        fh.write('"""tools/odam/foto.py yaratgan (Wikimedia Commons fotolari): img/odam/*.webp o‘lchami (px) va tayanch nuqtalari."""\nODAM = ' + json.dumps(D, separators=(",", ":")).replace("},", "},\n ") + "\n")

if __name__ == "__main__":
    NAMES = sys.argv[2:]; main(sys.argv[1])
