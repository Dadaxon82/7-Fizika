#!/usr/bin/env python3
"""Fizika 7 — uch tilli ovoz (UZ / RU / EN).

Ekrandagi matn (i18n/<sahifa>.<til>.json) → ovoz matni (formula, son, birlik va belgilar so‘z bilan) →
neyron TTS (Azure kaliti bo‘lsa, aks holda kalitsiz Microsoft Edge ovozi — Umumiy-fizika dagidek) → MP3 → audio/<sahifa>/<til>/manifest.json. Faqat matni o‘zgargan bo‘laklar qayta yaratiladi.

Buyruqlar:
  python3 tools/ovoz.py matn               ovoz matnlari (voice/<sahifa>.<til>.json) va manifestlar; kalit shart emas
  python3 tools/ovoz.py audio --jins f     MP3 yaratish (f — ayol, m — erkak ovoz); Azure kaliti bo‘lmasa edge-tts (pip install edge-tts)
  python3 tools/ovoz.py namuna             har til uchun ~30 soniyalik ayol va erkak ovoz namunasi (audio/namuna/)
  python3 tools/ovoz.py ovozlar            Azure dagi uz-UZ, ru-RU, en-GB ovozlari ro‘yxati (nomlarni tekshirish)
  python3 tools/ovoz.py test               o‘z-o‘zini tekshirish

Kalit FAQAT muhit o‘zgaruvchisida (yoki .env faylida — u .gitignore da). Kalit saytga ham, repoga ham yozilmaydi.
"""
import glob, hashlib, html, json, os, re, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "gen"))
from i18n import fnv  # noqa: E402  (JS dagi kalit bilan bir xil)

CHIQ = os.environ.get("OVOZ_CHIQISH") or ROOT  # MP3 papkasi: 7-fizika-ovoz-<til> omborlarida boshqa joy

LANGS = ("uz", "ru", "en")
# Rasmiy Azure neyron ovozlari (nomlar tekshirilishi kerak: README dagi havola). Butun loyihada bitta jins.
VOICES = {
    "uz": {"f": ("uz-UZ", "uz-UZ-MadinaNeural"), "m": ("uz-UZ", "uz-UZ-SardorNeural")},
    "ru": {"f": ("ru-RU", "ru-RU-SvetlanaNeural"), "m": ("ru-RU", "ru-RU-DmitryNeural")},
    "en": {"f": ("en-GB", "en-GB-SoniaNeural"), "m": ("en-GB", "en-GB-RyanNeural")},
}
RATE = "-6%"            # 12–13 yoshliklar uchun shoshilmasdan
BREAK_H, BREAK_F = 450, 700  # sarlavha va formuladan keyingi pauza, ms
BITRATE = "48k"

# ======================= Sonlar so‘z bilan =======================
UZ1 = ["nol", "bir", "ikki", "uch", "to‘rt", "besh", "olti", "yetti", "sakkiz", "to‘qqiz"]
UZ10 = ["", "o‘n", "yigirma", "o‘ttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "to‘qson"]


def uz_int(n):
    if n == 0:
        return "nol"
    big = n >= 1000
    out = []
    for sc, name in ((10**9, "milliard"), (10**6, "million"), (1000, "ming")):
        q, n = divmod(n, sc)
        if q:
            out.append(name if (sc == 1000 and q == 1) else uz_small(q, big) + " " + name)
    if n:
        out.append(uz_small(n, big))
    return " ".join(out)


def uz_small(n, big=False):
    h, r = divmod(n, 100)
    out = []
    if h:
        out.append(("bir yuz" if big else "yuz") if h == 1 else UZ1[h] + " yuz")
    t, o = divmod(r, 10)
    if t:
        out.append(UZ10[t])
    if o:
        out.append(UZ1[o])
    return " ".join(out)


def uz_ord(words):
    return words + ("nchi" if words[-1] in "aeiou" else "inchi")


UZ_DEN = {1: "o‘n", 2: "yuz", 3: "ming", 4: "o‘n ming", 5: "yuz ming", 6: "million"}

RU1 = ["ноль", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"]
RU1G = ["ноля", "одного", "двух", "трёх", "четырёх", "пяти", "шести", "семи", "восьми", "девяти"]
RU11 = ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"]
RU11G = [w[:-1] + "и" for w in RU11]
RU10 = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"]
RU10G = ["", "", "двадцати", "тридцати", "сорока", "пятидесяти", "шестидесяти", "семидесяти", "восьмидесяти", "девяноста"]
RU100 = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"]
RU100G = ["", "ста", "двухсот", "трёхсот", "четырёхсот", "пятисот", "шестисот", "семисот", "восьмисот", "девятисот"]


def ru_form(n):
    """0 — 1 сантиметр, 1 — 2 сантиметра, 2 — 5 сантиметров."""
    n = abs(int(n))
    if 11 <= n % 100 <= 14:
        return 2
    return 0 if n % 10 == 1 else 1 if 2 <= n % 10 <= 4 else 2


def ru_small(n, g="m", case="nom"):
    h, r = divmod(n, 100)
    gen = case == "gen"
    out = [(RU100G if gen else RU100)[h]] if h else []
    if 10 <= r < 20:
        out.append((RU11G if gen else RU11)[r - 10])
    else:
        t, o = divmod(r, 10)
        if t:
            out.append((RU10G if gen else RU10)[t])
        if o:
            w = (RU1G if gen else RU1)[o]
            if g == "f" and o in (1, 2):
                w = ("одной" if gen else "одна") if o == 1 else ("двух" if gen else "две")
            out.append(w)
    return " ".join(out)


def ru_int(n, g="m", case="nom"):
    if n == 0:
        return "ноля" if case == "gen" else "ноль"
    out = []
    for sc, forms, fg in ((10**9, ("миллиард", "миллиарда", "миллиардов"), "m"), (10**6, ("миллион", "миллиона", "миллионов"), "m"),
                          (1000, ("тысяча", "тысячи", "тысяч"), "f")):
        q, n = divmod(n, sc)
        if q:
            if case == "gen":
                noun = {"тысяча": "тысячи", "миллион": "миллиона", "миллиард": "миллиарда"}[forms[0]] if q % 10 == 1 and q % 100 != 11 else ("тысяч" if fg == "f" else forms[2])
            else:
                noun = forms[ru_form(q)]
            out.append(ru_small(q, fg, case) + " " + noun)
    if n:
        out.append(ru_small(n, g, case))
    return " ".join(out)


RU_DEN = {1: "десят", 2: "сот", 3: "тысячн", 4: "десятитысячн", 5: "стотысячн", 6: "миллионн"}

EN1 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
       "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
EN10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def en_small(n):
    h, r = divmod(n, 100)
    out = [EN1[h] + " hundred"] if h else []
    if r:
        w = EN1[r] if r < 20 else EN10[r // 10] + ("-" + EN1[r % 10] if r % 10 else "")
        out.append(("and " if h else "") + w)
    return " ".join(out)


def en_int(n):
    if n == 0:
        return "zero"
    out = []
    for sc, name in ((10**9, "billion"), (10**6, "million"), (1000, "thousand")):
        q, n = divmod(n, sc)
        if q:
            out.append(en_small(q) + " " + name)
    if n:
        out.append(("and " if out and n < 100 else "") + en_small(n))
    return ", ".join(out) if len(out) > 1 and not out[-1].startswith("and ") else " ".join(out)


# ======================= Birliklar =======================
# uz: so‘z; ru: (1, 2–4, 5+, kasr/1 dan keyin qaratqich, «в» dan keyin ko‘plik, «в 1» dan keyin birlik); en: (birlik, ko‘plik)
def _ru(stem, adj=None):
    a = (lambda e: adj + e + " ") if adj else (lambda e: "")
    if adj:
        pl = "их" if adj == "кубическ" else "ых"
        return (a("ий" if adj == "кубическ" else "ый") + stem, a(pl) + stem + "а", a(pl) + stem + "ов", a("ого") + stem + "а",
                a(pl) + stem + "ах", a("ом") + stem + "е")
    return (stem, stem + "а", stem + "ов", stem + "а", stem + "ах", stem + "е")


UNITS = [
    # belgi (uz/en), belgi (ru), uz, ru-shakllar, en (birlik, ko‘plik)
    ("km²", "км²", "kvadrat kilometr", _ru("километр", "квадратн"), ("square kilometre", "square kilometres")),
    ("cm²", "см²", "kvadrat santimetr", _ru("сантиметр", "квадратн"), ("square centimetre", "square centimetres")),
    ("mm²", "мм²", "kvadrat millimetr", _ru("миллиметр", "квадратн"), ("square millimetre", "square millimetres")),
    ("m²", "м²", "kvadrat metr", _ru("метр", "квадратн"), ("square metre", "square metres")),
    ("cm³", "см³", "santimetr kub", _ru("сантиметр", "кубическ"), ("cubic centimetre", "cubic centimetres")),
    ("mm³", "мм³", "millimetr kub", _ru("миллиметр", "кубическ"), ("cubic millimetre", "cubic millimetres")),
    ("dm³", "дм³", "detsimetr kub", _ru("дециметр", "кубическ"), ("cubic decimetre", "cubic decimetres")),
    ("m³", "м³", "metr kub", _ru("метр", "кубическ"), ("cubic metre", "cubic metres")),
    ("km", "км", "kilometr", _ru("километр"), ("kilometre", "kilometres")),
    ("cm", "см", "santimetr", _ru("сантиметр"), ("centimetre", "centimetres")),
    ("mm", "мм", "millimetr", _ru("миллиметр"), ("millimetre", "millimetres")),
    ("dm", "дм", "detsimetr", _ru("дециметр"), ("decimetre", "decimetres")),
    ("µm", "мкм", "mikrometr", _ru("микрометр"), ("micrometre", "micrometres")),
    ("ml", "мл", "millilitr", _ru("миллилитр"), ("millilitre", "millilitres")),
    ("kg", "кг", "kilogramm", ("килограмм", "килограмма", "килограммов", "килограмма", "килограммах", "килограмме"), ("kilogram", "kilograms")),
    ("m", "м", "metr", _ru("метр"), ("metre", "metres")),
    ("l", "л", "litr", _ru("литр"), ("litre", "litres")),
    ("g", "г", "gramm", ("грамм", "грамма", "граммов", "грамма", "граммах", "грамме"), ("gram", "grams")),
    ("kg/m³", "кг/м³", "kilogramm bo‘lingan metr kub", tuple(f + " на кубический метр" for f in ("килограмм", "килограмма", "килограммов", "килограмма", "килограммах", "килограмме")),
     ("kilogram per cubic metre", "kilograms per cubic metre")),
    ("kg/dm³", "кг/дм³", "kilogramm bo‘lingan detsimetr kub", tuple(f + " на кубический дециметр" for f in ("килограмм", "килограмма", "килограммов", "килограмма", "килограммах", "килограмме")),
     ("kilogram per cubic decimetre", "kilograms per cubic decimetre")),
    ("g/cm³", "г/см³", "gramm bo‘lingan santimetr kub", tuple(f + " на кубический сантиметр" for f in ("грамм", "грамма", "граммов", "грамма", "граммах", "грамме")),
     ("gram per cubic centimetre", "grams per cubic centimetre")),
    ("min", "мин", "minut", ("минута", "минуты", "минут", "минуты", "минутах", "минуте"), ("minute", "minutes")),
    ("s", "с", "sekund", ("секунда", "секунды", "секунд", "секунды", "секундах", "секунде"), ("second", "seconds")),
    ("%", "%", "foiz", ("процент", "процента", "процентов", "процента", "процентах", "проценте"), ("percent", "percent")),
    ("°", "°", "gradus", ("градус", "градуса", "градусов", "градуса", "градусах", "градусе"), ("degree", "degrees")),
]
def _qosh(b, r, uz, ru_suf, en_suf):
    """Mavjud yoki yangi birlikdan qo‘shma birlik: «m/s» = metr + sekundiga."""
    u = next(x for x in UNITS if x[0] == b[0])
    UNITS.append((b[1], r, uz.format(u[2]), tuple(f + ru_suf for f in u[3]), (u[4][0] + en_suf, u[4][1] + en_suf)))


for _b, _r, _uz, _ruf, _en in (
        ("N", "Н", "nyuton", _ru("ньютон"), "newton"), ("Pa", "Па", "paskal", ("паскаль", "паскаля", "паскалей", "паскаля", "паскалях", "паскале"), "pascal"),
        ("J", "Дж", "joul", ("джоуль", "джоуля", "джоулей", "джоуля", "джоулях", "джоуле"), "joule"), ("W", "Вт", "vatt", ("ватт", "ватта", "ватт", "ватта", "ваттах", "ватте"), "watt")):
    UNITS.append((_b, _r, _uz, _ruf, (_en, _en + "s")))
    for _k, _kr, _ku, _krw, _ke in (("k", "к", "kilo", "кило", "kilo"), ("M", "М", "mega", "мега", "mega")):
        UNITS.append((_k + _b, _kr + _r, _ku + _uz, tuple(_krw + f for f in _ruf), (_ke + _en, _ke + _en + "s")))
UNITS += [("h", "ч", "soat", ("час", "часа", "часов", "часа", "часах", "часе"), ("hour", "hours")), ("t", "т", "tonna", ("тонна", "тонны", "тонн", "тонны", "тоннах", "тонне"), ("tonne", "tonnes")),
          ("N·m", "Н·м", "nyuton-metr", _ru("ньютон-метр"), ("newton metre", "newton metres")),
          ("kN·m", "кН·м", "kilonyuton-metr", _ru("килоньютон-метр"), ("kilonewton metre", "kilonewton metres")), ("N·cm", "Н·см", "nyuton-santimetr", _ru("ньютон-сантиметр"), ("newton centimetre", "newton centimetres")),
          ("kW·h", "кВт·ч", "kilovatt-soat", ("киловатт-час", "киловатт-часа", "киловатт-часов", "киловатт-часа", "киловатт-часах", "киловатт-часе"), ("kilowatt-hour", "kilowatt-hours")), ("N·s", "Н·с", "nyuton-sekund", ("ньютон-секунда", "ньютон-секунды", "ньютон-секунд", "ньютон-секунды", "ньютон-секундах", "ньютон-секунде"), ("newton second", "newton seconds")),
          ("kg·m", "кг·м", "kilogramm-metr", _ru("килограмм-метр"), ("kilogram metre", "kilogram metres"))]
for _q in ((("m", "m/s"), "м/с", "{} taqsim sekund", " в секунду", " per second"), (("m", "m/s²"), "м/с²", "{} taqsim sekund kvadrat", " на секунду в квадрате", " per second squared"),
           (("km", "km/h"), "км/ч", "{} taqsim soat", " в час", " per hour"), (("km", "km/s"), "км/с", "{} taqsim sekund", " в секунду", " per second"), (("cm", "cm/s"), "см/с", "{} taqsim sekund", " в секунду", " per second"),
           (("kg·m", "kg·m/s"), "кг·м/с", "{} taqsim sekund", " в секунду", " per second"), (("N", "N/kg"), "Н/кг", "{} taqsim kilogramm", " на килограмм", " per kilogram"), (("N", "N/m"), "Н/м", "{} taqsim metr", " на метр", " per metre"),
           (("N", "N/cm"), "Н/см", "{} taqsim santimetr", " на сантиметр", " per centimetre"), (("N", "N/m²"), "Н/м²", "{} taqsim metr kvadrat", " на квадратный метр", " per square metre"), (("N", "N/cm²"), "Н/см²", "{} taqsim santimetr kvadrat", " на квадратный сантиметр", " per square centimetre"), (("J", "J/s"), "Дж/с", "{} taqsim sekund", " в секунду", " per second")):
    _qosh(*_q)
UNIT_BY = {lang: {(u[1] if lang == "ru" else u[0]): u for u in UNITS} for lang in LANGS}
SUP = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻", "0123456789-")
SUB = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
LETTERS = {
    "uz": dict(A="a", B="be", C="se", D="de", E="e", F="ef", G="ge", H="ha", I="i", K="ka", L="el", M="em", N="en", P="pe", R="er",
               S="es", T="te", V="ve", W="dubl-ve", X="iks", Y="igrek", Z="zet"),
    "ru": dict(A="а", B="бэ", C="цэ", D="дэ", E="е", F="эф", G="же", H="аш", I="и", K="ка", L="эль", M="эм", N="эн", P="пэ", R="эр",
               S="эс", T="тэ", V="вэ", W="дубль-вэ", X="икс", Y="игрек", Z="зет"),
}
WORDS = {
    "uz": {"=": "teng", "×": "ko‘paytirilgan", "·": "ko‘paytirilgan", ":": "bo‘lingan", "/": "bo‘lingan", "+": "plyus", "−": "minus",
           "±": "plyus-minus", "≈": "taxminan", "sq": "kvadrat", "cb": "kub", "point": "nuqta", "minus": "minus"},
    "ru": {"=": "равно", "×": "умножить на", "·": "умножить на", ":": "разделить на", "/": "разделить на", "+": "плюс", "−": "минус",
           "±": "плюс-минус", "≈": "приблизительно", "sq": "в квадрате", "cb": "в кубе", "point": "точка", "minus": "минус"},
    "en": {"=": "equals", "×": "times", "·": "times", ":": "divided by", "/": "divided by", "+": "plus", "−": "minus",
           "±": "plus or minus", "≈": "approximately", "sq": "squared", "cb": "cubed", "point": "point", "minus": "minus"},
}
RU_ORD_F_PREP = ["", "первой", "второй", "третьей", "четвёртой", "пятой", "шестой", "седьмой", "восьмой", "девятой", "десятой",
                 "одиннадцатой", "двенадцатой"]
EN_ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"]

NUM = r"[-−]?\d{1,3}(?:[  ]\d{3})+(?:[.,]\d+)?|[-−]?\d+(?:[.,]\d+(?:[  ]\d{3})*)?"


def parse_num(s, lang):
    """«3 118,5» → (int_part, frac_digits_str, neg). Kasr ajratgich: UZ/RU vergul, EN nuqta."""
    s = s.replace(" ", "").replace(" ", "").replace("−", "-")
    neg = s.startswith("-")
    s = s.lstrip("-")
    sep = "." if lang == "en" else ","
    if sep in s:
        i, f = s.split(sep, 1)
    else:
        i, f = s, ""
    f = f.rstrip("0")
    return int(i or 0), f, neg


def num_words(s, lang, g="m", case="nom"):
    if lang != "en" and "." in s:  # jadval va bo‘lim raqami: «3.1» → «uch bir»
        return " ".join(num_words(x, lang) for x in s.split("."))
    i, f, neg = parse_num(s, lang)
    if lang == "uz":
        w = uz_int(i) + (f" butun {UZ_DEN.get(len(f), 'o‘n')}dan {uz_int(int(f))}" if f else "")
    elif lang == "ru":
        if f:
            cel = "целая" if ru_form(i) == 0 else "целых"
            den = RU_DEN.get(len(f), "десят") + ("ая" if ru_form(int(f)) == 0 else "ых")
            w = f"{ru_int(i, 'f')} {cel} {ru_int(int(f), 'f')} {den}"
        else:
            w = ru_int(i, g, case)
    else:
        w = en_int(i) + ((" point " + " ".join(EN1[int(d)] for d in f)) if f else "")
    return (WORDS[lang]["minus"] + " " if neg else "") + w


def unit_words(u, s, lang, case="nom"):
    """Son bilan kelishilgan birlik so‘zi."""
    row = UNIT_BY[lang][u]
    if lang == "uz":
        return row[2]
    if lang == "en":
        i, f, _ = parse_num(s, lang)
        return row[4][0] if (i == 1 and not f) else row[4][1]
    i, f, _ = parse_num(s, lang)
    forms = row[3]
    if f:
        return forms[3]
    if case == "gen":
        return forms[3] if ru_form(i) == 0 else forms[2]
    return forms[ru_form(i)]


def power_words(k, lang):
    k = int(k)
    neg = k < 0
    k = abs(k)
    if lang == "uz":
        return "o‘nning " + ("minus " if neg else "") + uz_ord(uz_int(k)) + " darajasi"
    if lang == "ru":
        o = RU_ORD_F_PREP[k] if k < len(RU_ORD_F_PREP) else ru_int(k)
        return "десять в " + ("минус " if neg else "") + o + " степени"
    return "ten to the power of " + ("minus " if neg else "") + en_int(k)


# ======================= Matnni ovozga tayyorlash =======================
def new_to_old(s):
    """Saytning yangi yozuvi → ovoz uchun odatiy lotin yozuvi (o‘, g‘, sh, ch)."""
    for a, b in (("Ö", "O‘"), ("ö", "o‘"), ("Ğ", "G‘"), ("ğ", "g‘"), ("Ş", "Sh"), ("ş", "sh"), ("Ç", "Ch"), ("ç", "ch")):
        s = s.replace(a, b)
    return s


def tex_to_plain(t):
    t = t.replace("\\qquad", ", ").replace("\\quad", ", ").replace("\\,", " ").replace("\\ ", " ").replace("\\cdot", "·").replace("\\times", "×").replace("\\approx", "≈").replace("\\theta", "θ").replace("\\tan", "tan ").replace("\\propto", "∝").replace("\\pm", "±")
    t = re.sub(r"\\bar\s+(\w)", r"\\bar{\1}", t)
    t = re.sub(r"\\bar\{([^}]*)\}", r"⟨bar⟩\1", t)
    t = t.replace("{,}", ",").replace("{.}", ".").replace("\\%", "%")  # 4{,}2875
    t = re.sub(r"_\{(\d+)\}", lambda m: m.group(1).translate(str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")), t)  # t_{10}
    t = re.sub(r"\\(lt|gt|le|ge)(?![a-zA-Z])", r"⟨\1⟩", t)
    t = t.replace("\\rho", "ρ").replace("\\pi", "π").replace("\\Delta", "Δ")
    t = re.sub(r"_\\text\{([^}]*)\}", r" \1", t)  # kasr ichidagi \text{} kasrdan oldin ochiladi
    t = re.sub(r"\\text\{([^}]*)\}", r"\1", t)
    t = re.sub(r"\\[dt]?frac(\d)(\d)", r"\1/\2 ", t)  # \tfrac43 → 4/3
    t = re.sub(r"\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}", lambda m: (m.group(1) if re.fullmatch(r"\S+", m.group(1).strip()) else "(" + m.group(1) + ")") + " ÷ " + m.group(2), t)
    t = t.replace("\\ldots", "⋯").replace("\\dots", "⋯")
    t = re.sub(r"_\{?([^\W\d][\w‘’ʻ]*)\}?", r" \1", t)
    t = re.sub(r"_\\text\{([^}]*)\}", r" \1", t)
    t = re.sub(r"\\text\{([^}]*)\}", r"\1", t)
    t = re.sub(r"_\{?(\d)\}?", lambda m: m.group(1).translate(str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")), t)
    t = re.sub(r"\\sqrt\{([^{}]*)\}", r"√(\1)", t)
    t = re.sub(r"\^\{?2\}?", "²", t)
    t = re.sub(r"\^\{?3\}?", "³", t)
    t = re.sub(r"(?<=\s)-(?=\s)", "−", t)
    return t


def html_to_text(h):
    h = re.sub(r"\\\((.+?)\\\)|\$\$(.+?)\$\$", lambda m: " " + tex_to_plain(m.group(1) or m.group(2)) + " ", h, flags=re.S)
    h = re.sub(r'<span class="lvl">.*?</span>', " ", h)  # «bilish / qo‘llash / tahlil» darajasi o‘qilmaydi
    h = re.sub(r"<br\s*/?>", ". ", h)
    h = re.sub(r"</(?:b|i|em|strong|span|a|sub|sup|small)>(?=[:;,.!?)])", "", h)  # «<b>birlik</b>:» — tinish belgisidan oldin bo‘shliq qo‘shilmasin
    h = re.sub(r"<[^>]+>", " ", h)
    return re.sub(r"\s+", " ", html.unescape(h)).strip()


LEX = None


def lexicon():
    global LEX
    if LEX is None:
        with open(os.path.join(ROOT, "i18n", "src", "talaffuz.json"), encoding="utf-8") as fh:
            LEX = json.load(fh)
    return LEX


def apply_lex(s, lang):
    for a, b in lexicon().get(lang, []):
        if a.startswith("re:"):
            s = re.sub(a[3:], b, s)
        else:
            s = re.sub(r"(?<![\w-])" + re.escape(a) + r"(?![\w])", b.replace("\\", "\\\\"), s)
    return s


def letter(ch, lang, mark):
    if lang == "en":
        return f"⟦{ch}⟧" if mark else ch  # SSML da harf sifatida (say-as characters)
    return LETTERS[lang].get(ch.upper(), ch)


def speak_text(h, lang):
    """Ekrandagi HTML → ovoz uchun matn (harf belgisi ⟦x⟧ faqat EN SSML uchun)."""
    s = html_to_text(h.replace("{,}", ".") if lang == "en" else h)  # EN: formulalarda ham o‘nli nuqta
    if lang == "uz":
        s = new_to_old(s)
    s = apply_lex(s, lang)
    s = re.sub(r"(?<=\w)\s+(?=[²³])", "", s)  # F<sub>x</sub>²
    W = WORDS[lang]
    s = re.sub(r"(?<=[\wρπ])\s*/\s*(?=[ρπΔ])|(?<=[ρπ])\s*/\s*(?=\w)", " ÷ ", s)  # m/ρ
    s = re.sub(r"(?<![\w])([A-Za-z])\s*/\s*(\d+)(?![\w,.]\d)", r"\1 ÷ \2", s)  # d/2
    s = re.sub(r"(?<=[^\W\d_]{2})\s*·\s*(?=[^\W\d_]{2})", ", ", s)  # ro‘yxat: «vodorod · geliy» (ko‘paytirish emas)
    s = re.sub(r"\s?°C\b", " " + {"uz": "gradus Selsiy", "ru": "градусов Цельсия", "en": "degrees Celsius"}[lang], s)
    for g, w in (("ρ", {"uz": "ro", "ru": "ро", "en": "rho"}), ("π", {"uz": "pi", "ru": "пи", "en": "pi"}), ("Δ", {"uz": "delta", "ru": "дельта", "en": "delta"}), ("θ", {"uz": "teta", "ru": "тета", "en": "theta"}), ("∝", {"uz": "proporsional", "ru": "пропорционально", "en": "is proportional to"}),
                 ("Σ", {"uz": "jami", "ru": "сумма", "en": "the sum of"}), ("½", {"uz": "yarim", "ru": "одна вторая", "en": "one half"})):
        s = re.sub(g + r"([₀-₉]+)?", lambda m: " " + w[lang] + (" " + num_words(m.group(1).translate(SUB), lang) if m.group(1) else "") + " ", s)
    s = re.sub(r"(\S[²³])\s*/\s*(\d+)", r"\1 ÷ \2", s)  # 4πr³/3
    U = sorted(UNIT_BY[lang], key=len, reverse=True)
    UNIT_RE = "|".join(re.escape(u) for u in U)
    s = re.sub(r"(?<![\w])(" + UNIT_RE + r")\s*/\s*(" + UNIT_RE + r")(?![\w²³])", lambda m: m.group(0) if m.group(0).replace(" ", "") in UNIT_BY[lang] else m.group(1) + " ÷ " + m.group(2), s)  # m³/kg
    formula = bool(re.search(r"[=×·≈±]|\b[a-zA-Z][₀-₉²³]", s))

    # 1) Variant/band belgilari: «a)», «d1)», «ii)», «A)»
    def lab(m):
        x = m.group(1)
        if x in ("i", "ii", "iii"):
            n = len(x)
            return m.group(0)[: m.start(1) - m.start(0)] + {"uz": uz_ord(uz_int(n)), "ru": ru_int(n), "en": en_int(n)}[lang] + ","
        w = letter(x[0], lang, True) + ((" " + num_words(x[1:], lang)) if x[1:] else "")
        return m.group(0)[: m.start(1) - m.start(0)] + w + ","
    s = re.sub(r"(?:^|(?<=[\s(]))(?<!,\s)((?:[a-dA-D]\d?)|i{1,3})\)", lab, s)

    s = re.sub(r"(?<=\d)([a-zA-Z])(?=[²³])", r" \1", s)  # 6a² → 6 a²

    # 2) Daraja: 1 × 10^6, 4,29 × 10¹⁰ mm³
    def pw(m):
        k = (m.group(3) or m.group(4) or "").translate(SUP)
        out = (num_words(m.group(1), lang) + " " + W["×"] + " " if m.group(1) else "") + power_words(k, lang)
        if m.group(5):
            out += " " + unit_words(m.group(5), "5", lang)
        return out
    s = re.sub(r"(?:(" + NUM + r")\s*[×x·]\s*)?(10)(?:\^\{?([-−]?\d+)\}?|([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+))(?:\s?(" + UNIT_RE + r")(?![\w²³]))?", pw, s)

    # 3) Son (yoki oraliq) + birlik / tartib qo‘shimchasi
    PREP_GEN = {"до", "с", "от", "около", "из", "после"}
    s = re.sub(r"\s*\((?:" + UNIT_RE + r")\)", "", s)  # «metr (m)» — qavsdagi birlik belgisi o‘qilmaydi
    if lang == "en":
        s = re.sub(r"\b(\d{1,2})(?:st|nd|rd|th)\b", lambda m: EN_ORD[int(m.group(1))] if 0 < int(m.group(1)) < len(EN_ORD) else m.group(0), s)

    def nm(m):
        a, b, u, suf = m.group(1), m.group(2), m.group(3), m.group(4)
        pre = s[max(0, m.start() - 8): m.start()].split()
        case = "gen" if lang == "ru" and pre and pre[-1].lower() in PREP_GEN else "nom"
        g = "f" if lang == "ru" and u in ("с", "мин") else "m"  # секунда, минута
        last = b or a
        if lang == "uz" and suf:  # «14-bet» → «o‘n to‘rtinchi bet»; «1.1-mashq» → «bir nuqta bir mashq»
            def ordw(x):
                if "." in x:
                    p = x.split(".")
                    return (" " + W["point"] + " ").join(uz_int(int(q)) for q in p)
                return uz_ord(uz_int(int(x)))
            w = ordw(a) + ("–" + ordw(b) if b else "")
            return w + " " + suf[1:]
        def one(x):
            if lang != "en" and re.fullmatch(r"\d+\.\d+(?:\.\d+)?", x):  # bo‘lim raqami: 1.1
                return (" " + W["point"] + " ").join(num_words(q, lang) for q in x.split("."))
            if lang == "ru" and pre and pre[-1].lower() == "в" and re.fullmatch(r"1", x) and not b:
                return "одном"
            return num_words(x, lang, g, case)
        w = one(a) + ((" to " if lang == "en" else "–") + one(b) if b else "")
        if u and lang != "en" and "." in last:  # «из таблицы 3.1 с …» — «с» predlog, soniya emas
            w += " " + u
        elif u:
            if lang == "ru" and pre and pre[-1].lower() == "в" and last == "1" and not b:
                w += " " + UNIT_BY["ru"][u][3][5]
            else:
                w += " " + unit_words(u, last, lang, case)
        return w + (suf or "")
    s = re.sub(r"(?<![\w.,])(" + NUM + r")(?:\s?[–-]\s?(" + NUM + r"))?(?:\s?(" + UNIT_RE + r")(?![\w²³]))?(-[a-zA-Z‘’ʻ]+)?", nm, s)

    # 4) Yolg‘iz birlik belgilari (sonsiz): «cm² da», «в мм³», «число см²»
    def lone(m):
        u = m.group(1)
        if lang == "uz":
            return UNIT_BY[lang][u][2]
        if lang == "en":
            return UNIT_BY[lang][u][4][1]
        pre = s[max(0, m.start() - 3): m.start()].split()
        return UNIT_BY[lang][u][3][4 if pre and pre[-1].lower() == "в" else 2]
    multi = [u for u in U if len(u) > 1 and u not in ("%",)]
    s = re.sub(r"(?<![\w])(" + "|".join(re.escape(u) for u in multi) + r")(?![\w])", lone, s)

    # 5) Daraja belgilari: 350², a³
    s = re.sub(r"(\S)²", lambda m: m.group(1) + " " + W["sq"], s)
    s = re.sub(r"(\S)³", lambda m: m.group(1) + " " + W["cb"], s)

    s = re.sub(r"(?<![\w])([A-Za-z]|\d+)\s*/\s*([A-Za-z]|\d+)(?![\w])", r"\1 ÷ \2", s)
    s = re.sub(r"(\w{2,})\s*/\s*(\w{2,})", lambda m: m.group(1) + {"uz": " yoki ", "ru": " или ", "en": " or "}[lang] + m.group(2), s)
    s = re.sub(r"⟨bar⟩\s*(\w)", lambda m: {"uz": "oʻrtacha ", "ru": "среднее ", "en": "mean "}[lang] + m.group(1), s)

    # 6) Harfli kattaliklar: V₁, V, abc, D/N
    def var(m):
        x, sub = m.group(1), m.group(2) or ""
        if lang == "uz" and x in ("u", "o", "e", "i"):
            return m.group(0)
        if lang == "en" and not formula:
            return m.group(0)
        w = " ".join(letter(c, lang, True) for c in x)
        if sub:
            w += " " + num_words(sub.translate(SUB), lang)
        return w
    s = re.sub(r"(?<![\w‘’ʻʼ\-⟦])([A-Za-z]|abc|ab)([₀-₉]+)?(?![\w‘’ʻʼ\-⟧])", var, s)

    # 7) Belgilar
    s = re.sub(r"\s:\s", " " + W[":"] + " ", s)
    s = re.sub(r"\s÷\s", " " + W[":"] + " ", s)
    for sym in ("=", "×", "·", "±", "≈", "+"):
        s = s.replace(sym, " " + W[sym] + " ")
    s = re.sub(r"(?<=\s)[−-](?=\s)", " " + W["−"] + " ", s)
    CMP = {"uz": ("kichik", "katta", "kichik yoki teng", "katta yoki teng"), "ru": ("меньше", "больше", "меньше или равно", "больше или равно"),
           "en": ("is less than", "is greater than", "is less than or equal to", "is greater than or equal to")}[lang]
    for k, w in zip(("⟨lt⟩", "⟨gt⟩", "⟨le⟩", "⟨ge⟩"), CMP):
        s = s.replace(k, " " + w + " ")
    s = re.sub(r"(?<=\s)<(?=\s)", " " + CMP[0] + " ", s)
    s = re.sub(r"(?<=\s)>(?=\s)", " " + CMP[1] + " ", s)
    s = s.replace("~", " " + W["≈"] + " ")
    s = s.replace("↔", ",").replace("\u0301", "")  # urg‘u belgisi (бо́льшая): Edge ovozi shu bilan uziladi
    s = s.replace("⋯", {"uz": " va hokazo ", "ru": " и так далее ", "en": " and so on "}[lang])
    s = s.replace("→", ",").replace("…", "").replace("↗", "").replace("←", "")
    s = re.sub(r"\s+([,.;:!?])", r"\1", s)
    s = re.sub(r"\(\s+", "(", s)
    s = re.sub(r"\s+\)", ")", s)
    s = re.sub(r"([,.])\1+", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    if lang == "uz":  # yolg‘iz qo‘shimchalar oldingi so‘zga qo‘shiladi: «cm³ ga» → «santimetr kubga»
        s = re.sub(r"(\w) (ga|da|dan|gacha|li|ni|ning|lik)(?![\w‘’])", r"\1\2", s)
        s = s.replace("‘", "ʻ").replace("’", "ʼ").replace("'", "ʼ")
    return s


def plain(s):
    return re.sub(r"⟦(.)⟧", r"\1", s)


def ssml(texts, lang, voice):
    """texts: [(matn, pauza_ms)]."""
    loc, name = voice
    body = []
    for t, br in texts:
        x = html.escape(t, quote=False)
        x = re.sub(r"⟦(.)⟧", r'<say-as interpret-as="characters">\1</say-as>', x)
        body.append(x + (f'<break time="{br}ms"/>' if br else ""))
    return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{loc}">'
            f'<voice name="{name}"><prosody rate="{RATE}">' + " ".join(body) + "</prosody></voice></speak>")


# ======================= Sahifalar va bo‘laklar =======================
def load(p, default=None):
    try:
        with open(p, encoding="utf-8") as fh:
            return json.load(fh)
    except FileNotFoundError:
        return default


def full_pages():
    q = load(os.path.join(ROOT, "i18n", "qamrov.json"), {}).get("pages", {})
    return sorted(k[:-5] for k, r in q.items() if r.get("voice") and r["ru"] == r["n"] and r["en"] == r["n"])


def ui_voice():
    """ui.tsv dagi «# @ovoz <sahifa>» bo‘limlari: 3D namoyish matnlari (kalit — JS dagidek 'v'+fnv(uz))."""
    out, cur = {}, None
    p = os.path.join(ROOT, "i18n", "src", "ui.tsv")
    for line in open(p, encoding="utf-8"):
        line = line.rstrip("\n")
        if line.startswith("#"):
            m = re.match(r"#\s*@ovoz\s+(\S+)", line)
            cur = m.group(1) if m else (cur if not line.startswith("# ---") else None)
            continue
        if cur and line.strip():
            uz, ru, en = line.split("\t")
            out.setdefault(cur, []).append(("v" + fnv(uz), {"uz": uz, "ru": ru, "en": en}, False, False))
    for page, a in load(os.path.join(ROOT, "i18n", "src", "ovoz.json"), {}).items():  # tools/ovoz-matn.js yozadi: namoyish, masala shartlari, yechim izohlari
        out.setdefault(page, []).extend(("v" + fnv(uz), {"uz": uz, "ru": ru, "en": en}, False, False) for uz, ru, en in a)
    return out


def chunks(page):
    """[(id, {til: ekran matni}, formula?, sarlavha?)] — har tilda bir xil tartib va son."""
    out = []
    blocks = load(os.path.join(ROOT, "voice", page + ".json"), [])
    if blocks:
        dic = {l: load(os.path.join(ROOT, "i18n", f"{page}.{l}.json"), {}) for l in LANGS}
        seen = set()
        for b in blocks:
            if b["id"] in seen:
                continue
            seen.add(b["id"])
            tx = {}
            for l in LANGS:
                parts = [dic[l].get(k) or dic["uz"][k] for k in b["k"]]
                tx[l] = " ".join(p if re.search(r"[.!?:;…]\s*$", html_to_text(p)) or i == len(parts) - 1 else p + "." for i, p in enumerate(parts))
            out.append((b["id"], tx, b.get("f"), b.get("h")))
    out += ui_voice().get(page, [])
    return out


def pages_all():
    return sorted(set(full_pages()) | set(ui_voice()))


def cmd_matn(pages):
    tot = {l: 0 for l in LANGS}
    for page in pages:
        ch = chunks(page)
        for l in LANGS:
            vt = {cid: plain(speak_text(tx[l], l)) for cid, tx, f, h in ch}
            os.makedirs(os.path.join(ROOT, "voice"), exist_ok=True)
            with open(os.path.join(ROOT, "voice", f"{page}.{l}.json"), "w", encoding="utf-8", newline="\n") as fh:
                json.dump(vt, fh, ensure_ascii=False, indent=0)
                fh.write("\n")
            n = sum(len(v) for v in vt.values())
            tot[l] += n
            mp = os.path.join(ROOT, "audio", page, l, "manifest.json")
            if not os.path.exists(mp):
                os.makedirs(os.path.dirname(mp), exist_ok=True)
                with open(mp, "w", encoding="utf-8", newline="\n") as fh:
                    json.dump({"voice": None, "items": {}}, fh)
                    fh.write("\n")
        print(f"{page}: {len(ch)} bo‘lak; " + ", ".join(f"{l.upper()} {sum(len(plain(speak_text(t[l], l))) for _, t, _, _ in ch)} belgi" for l in LANGS))
    print("Jami belgilar:", tot, "— taxminiy davomiylik:", {l: f"{tot[l] / (14 if l != 'en' else 15) / 60:.0f} daq" for l in LANGS})


# ======================= Azure TTS =======================
def env(k):
    v = os.environ.get(k)
    if v:
        return v
    p = os.path.join(ROOT, ".env")
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            if line.strip().startswith(k + "="):
                return line.split("=", 1)[1].strip().strip('"')
    return None


def engine():
    """azure — AZURE kaliti bo‘lsa; aks holda edge (Umumiy-fizika dagi kalitsiz Microsoft Edge ovozi). OVOZ_ENGINE bilan majburlash mumkin."""
    e = env("OVOZ_ENGINE")
    if e in ("azure", "edge"):
        return e
    return "azure" if env("AZURE_SPEECH_KEY") and env("AZURE_SPEECH_REGION") else "edge"


def _azure(ss):
    key, region = env("AZURE_SPEECH_KEY"), env("AZURE_SPEECH_REGION")
    if not key or not region:
        sys.exit("AZURE_SPEECH_KEY va AZURE_SPEECH_REGION topilmadi (muhit o‘zgaruvchisi yoki .env). Qo‘llanma: tools/OVOZ.md")
    req = urllib.request.Request(f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", data=ss.encode("utf-8"), method="POST",
                                 headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
                                          "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "fizika7-ovoz"})
    for i in range(5):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and i < 4:
                time.sleep(2 ** i * 2)
                continue
            raise SystemExit(f"Azure xatosi {e.code}: {e.read()[:300]!r}")


YIQILDI = [0]  # ketma-ket yaratilmagan bo‘laklar: xizmat umuman ishlamasa, soatlab urinmasdan to‘xtaymiz


def _edge(text, name):
    # shortcut: Edge «Read aloud» xizmati SSML (pauza, harfma-harf) qabul qilmaydi — faqat matn va tezlik; rasmiy kafolat yo‘q.
    import asyncio
    import edge_tts
    if YIQILDI[0] >= 8:
        raise RuntimeError("Edge TTS javob bermayapti")
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "a.mp3")
        for i in range(6):
            try:
                asyncio.run(asyncio.wait_for(edge_tts.Communicate(text, name, rate=RATE).save(f), 60))
                if os.path.getsize(f) > 400:
                    YIQILDI[0] = 0
                    with open(f, "rb") as fh:
                        return fh.read()
            except Exception as e:  # tarmoq uzilishi, 403, NoAudioReceived
                print(f"  qayta urinish {i + 1}: {type(e).__name__} {str(e)[:120]}", flush=True)
                if i == 5:
                    YIQILDI[0] += 1
                    raise RuntimeError(f"Edge TTS xatosi ({name}): {e}")
            time.sleep(2 ** i)
        YIQILDI[0] += 1
        raise RuntimeError(f"Edge TTS bo‘sh audio qaytardi ({name}): {text[:80]!r}")


def tts(texts, lang, voice, out_mp3):
    """texts: [(matn, pauza_ms)] → MP3 (−16 LUFS, mono); davomiylik (s)."""
    raw = _azure(ssml(texts, lang, voice)) if engine() == "azure" else _edge(" ".join(plain(t) for t, _ in texts), voice[1])
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        tf.write(raw)
    # ovoz balandligi ≈ −16 LUFS, mono, 48 kbit/s
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tf.name, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "24000", "-ac", "1",
                    "-b:a", BITRATE, out_mp3], check=True)
    os.unlink(tf.name)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3], capture_output=True, text=True).stdout
    return round(float(d or 0), 2)


def voices_live():
    """Azure dagi haqiqiy ovozlar ro‘yxati (nomlar shu yerdan tekshiriladi)."""
    key, region = env("AZURE_SPEECH_KEY"), env("AZURE_SPEECH_REGION")
    if not key or not region:
        sys.exit("AZURE_SPEECH_KEY va AZURE_SPEECH_REGION topilmadi (muhit o‘zgaruvchisi yoki .env). Qo‘llanma: tools/OVOZ.md")
    req = urllib.request.Request(f"https://{region}.tts.speech.microsoft.com/cognitiveservices/voices/list",
                                 headers={"Ocp-Apim-Subscription-Key": key, "User-Agent": "fizika7-ovoz"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def cmd_ovozlar():
    for v in voices_live():
        if v.get("Locale") in ("uz-UZ", "ru-RU", "en-GB"):
            print(v["Locale"], v["ShortName"], v.get("Gender"))


def check_voices(jins):
    if engine() == "edge":
        return  # Edge ro‘yxati kalitsiz; nom noto‘g‘ri bo‘lsa _edge xato beradi
    have = {v["ShortName"] for v in voices_live()}
    miss = [VOICES[l][jins][1] for l in LANGS if VOICES[l][jins][1] not in have]
    if miss:
        sys.exit("Bu ovozlar Azure ro‘yxatida yo‘q: " + ", ".join(miss) + ". «python3 tools/ovoz.py ovozlar» bilan mavjudlarini ko‘ring va VOICES ni yangilang.")


QULF = threading.Lock()


def manifest_yoz(mp, voice, items):
    with open(mp + ".tmp", "w", encoding="utf-8", newline="\n") as fh:
        json.dump({"voice": voice[1], "items": items}, fh, ensure_ascii=False, indent=0)
        fh.write("\n")
    os.replace(mp + ".tmp", mp)


def cmd_audio(pages, jins, only_lang=None):
    check_voices(jins)
    failed = []
    for page in pages:
        ch = chunks(page)
        for l in LANGS:
            if only_lang and l != only_lang:
                continue
            voice = VOICES[l][jins]
            mp = os.path.join(CHIQ, "audio", page, l, "manifest.json")
            man = load(mp, {}) or {}
            items = man.get("items", {}) if man.get("voice") == voice[1] else {}
            new, todo = {}, []
            for cid, tx, f, h in ch:
                parts = [(speak_text(tx[l], l), BREAK_F if f else BREAK_H if h else 0)]
                hh = hashlib.sha1((engine() + ssml(parts, l, voice)).encode()).hexdigest()[:12]
                rel = f"audio/{page}/{l}/{cid}.mp3"
                if cid in items and items[cid].get("h") == hh and os.path.exists(os.path.join(CHIQ, rel)) and os.path.getsize(os.path.join(CHIQ, rel)) > 0:
                    new[cid] = items[cid]
                else:
                    todo.append((cid, parts, hh, rel))
            os.makedirs(os.path.join(CHIQ, "audio", page, l), exist_ok=True)
            tayyor = {**items, **new}
            def one(x):  # bitta bo‘lakdagi xizmat xatosi butun ishni to‘xtatmasin: qolganlari saqlanadi
                try:
                    d = tts(x[1], l, voice, os.path.join(CHIQ, x[3]))
                except RuntimeError as e:
                    return e
                with QULF:  # ish vaqti tugab uzilsa ham tayyor bo‘lak manifestda qolsin
                    tayyor[x[0]] = {"f": x[3], "h": x[2], "d": d}
                    manifest_yoz(mp, voice, tayyor)
                return d
            with ThreadPoolExecutor(4) as ex:  # Umumiy-fizika dagidek 4 ta parallel so‘rov
                res = list(ex.map(one, todo))
            for k in range(2):  # muvaffaqiyatsizlarini biroz kutib, ketma-ket qayta urinish
                bad = [i for i, d in enumerate(res) if isinstance(d, Exception)]
                if not bad:
                    break
                time.sleep(30)
                for i in bad:
                    res[i] = one(todo[i])
            for (cid, _, hh, rel), d in zip(todo, res):
                if isinstance(d, Exception):
                    failed.append(f"{page}/{l}/{cid}: {d}")
                else:
                    new[cid] = {"f": rel, "h": hh, "d": d}
            new = {cid: new[cid] for cid, *_ in ch if cid in new}  # tartib saqlanadi
            made = sum(1 for d in res if not isinstance(d, Exception))
            for old in set(items) - set(new):  # endi kerak bo‘lmagan fayllar
                try:
                    os.unlink(os.path.join(CHIQ, items[old]["f"]))
                except OSError:
                    pass
            manifest_yoz(mp, voice, new)
            print(f"{page}/{l}: {made} ta yangi, {len(new) - made} ta o‘zgarmagan ({voice[1]})")
    if failed:  # tayyorlari manifestga yozildi; qolganlari keyingi ishga tushirishda yaratiladi
        sys.exit(f"{len(failed)} ta bo‘lak yaratilmadi:\n" + "\n".join(failed[:20]))


SAMPLE = {  # ~30 soniya: 1.1 nazariyasidan bir xatboshi + formula
    "uz": ("abf8ef4f", "6972dbde"), "ru": ("abf8ef4f", "6972dbde"), "en": ("abf8ef4f", "6972dbde")}


def cmd_namuna():
    d = {l: load(os.path.join(ROOT, "i18n", f"mavzu-1-1.{l}.json"), {}) for l in LANGS}
    os.makedirs(os.path.join(ROOT, "audio", "namuna"), exist_ok=True)
    for l in LANGS:
        parts = [(speak_text(d[l][k], l), BREAK_F) for k in SAMPLE[l]]
        for j in ("f", "m"):
            out = os.path.join(ROOT, "audio", "namuna", f"{l}-{j}.mp3")
            print(out, tts(parts, l, VOICES[l][j], out), "s")


# ======================= O‘z-o‘zini tekshirish =======================
def cmd_test():
    T = lambda h, l: plain(speak_text(h, l))
    cases = [
        ("V = a·b·c", "uz", "ve teng a koʻpaytirilgan be koʻpaytirilgan se"),
        ("V = a·b·c", "ru", "вэ равно а умножить на бэ умножить на цэ"),
        ("V = a·b·c", "en", "V equals a times b times c"),
        ("50 cm³", "uz", "ellik santimetr kub"),
        ("50 см³", "ru", "пятьдесят кубических сантиметров"),
        ("50 cm³", "en", "fifty cubic centimetres"),
        ("1 см", "ru", "один сантиметр"), ("2 см", "ru", "два сантиметра"), ("5 см", "ru", "пять сантиметров"),
        ("21 см", "ru", "двадцать один сантиметр"), ("12 см", "ru", "двенадцать сантиметров"),
        ("7,3 см", "ru", "семь целых три десятых сантиметра"),
        ("0,91 мм", "ru", "ноль целых девяносто одна сотая миллиметра"),
        ("7,3 cm", "uz", "yetti butun oʻndan uch santimetr"),
        ("7.3 cm", "en", "seven point three centimetres"),
        ("1 m", "en", "one metre"),
        ("1 m² = 10 000 cm²", "uz", "bir kvadrat metr teng oʻn ming kvadrat santimetr"),
        ("1 м² = 10 000 см²", "ru", "один квадратный метр равно десять тысяч квадратных сантиметров"),
        ("3 118,5 cm³", "uz", "uch ming bir yuz oʻn sakkiz butun oʻndan besh santimetr kub"),
        ("3 118.5 cm³", "en", "three thousand, one hundred and eighteen point five cubic centimetres"),
        ("1 × 10^6", "ru", "один умножить на десять в шестой степени"),
        ("4,2875 × 10^10 mm³", "uz", "toʻrt butun oʻn mingdan ikki ming sakkiz yuz yetmish besh koʻpaytirilgan oʻnning oʻninchi darajasi millimetr kub"),
        ("Darslik, 14-bet", "uz", "Darslik, oʻn toʻrtinchi bet"),
        ("Учебник, с. 14", "ru", "Учебник, страница четырнадцать"),
        ("Textbook, p. 14", "en", "Textbook, page fourteen"),
        ("до 1 мм", "ru", "до одного миллиметра"),
        ("с 50 см³ до 62 см³", "ru", "с пятидесяти кубических сантиметров до шестидесяти двух кубических сантиметров"),
        ("Сколько сантиметров в 1 метре?", "ru", "Сколько сантиметров в одном метре?"),
        ("Сколько см² в 1 м²?", "ru", "Сколько квадратных сантиметров в одном квадратном метре?"),
        ("50 ± 1 mm", "en", "fifty plus or minus one millimetre"),
        ("\\(V_\\text{jism} = V_1 - V_0\\)", "uz", "ve jism teng ve bir minus ve nol"),
        ("Ölçaş va ko‘z", "uz", "Oʻlchash va koʻz"),
        ("S = 6a²", "ru", "эс равно шесть а в квадрате"),
        ("<b>d1)</b> 1 metrda", "uz", "de bir, bir metrda"),
        ("±2 %", "ru", "плюс-минус два процента"),
        ("sichqoncha/barmoq, d = D/N", "uz", "sichqoncha yoki barmoq, de teng de boʻlingan en"),
        ("1 cm³ ga teng", "uz", "bir santimetr kubga teng"),
        ("$$\\bar{x} = \\dfrac{x_1 + x_2 + \\ldots + x_n}{n}$$", "en", "mean x equals (x one plus x two plus and so on plus x n) divided by n"),
        ("<b>B)</b> 1000 cm³ = 1 l", "en", "B, one thousand cubic centimetres equals one litre"),
        ("0.000 001 m", "en", "zero point zero zero zero zero zero one metres"),
        ("with its <b>unit</b>: not 7.3", "en", "with its unit: not seven point three"),
        ("on the 3rd mark", "en", "on the third mark"),
        ("(A, C) end", "en", "(A, C) end"),
        ("1 metr (m)", "uz", "bir metr"),
        ("после 7", "ru", "после семи"),
        ("\\(4{,}2 \\text{ mm}\\)", "uz", "toʻrt butun oʻndan ikki millimetr"),
        ("vodorod · geliy, 0 °C", "uz", "vodorod, geliy, nol gradus Selsiy"),
        ("m · V", "en", "m times V"),
        ("бо́льшая часть", "ru", "большая часть"),
        ("ρ тела > ρ воды", "ru", "ро тела больше ро воды"),
        ("r = d/2", "en", "r equals d divided by two"),
        ("\\(\\bar{\\rho} = \\dfrac{\\rho_1 + \\rho_2}{2}\\)", "uz", "oʻrtacha ro teng (ro bir plyus ro ikki) boʻlingan ikki"),
        ("ρ = V/m, m³/kg", "uz", "ro teng ve boʻlingan em, metr kub boʻlingan kilogramm"),
        ("V = m/ρ", "uz", "ve teng em boʻlingan ro"),
        ("\\(\\rho_\\text{jism} \\lt \\rho_\\text{suv}\\)", "en", "rho jism is less than rho suv"),
        ("2,7 kg/dm³", "uz", "ikki butun oʻndan yetti kilogramm boʻlingan detsimetr kub"),
        ("\\(\\rho = \\dfrac{m}{V}\\)", "uz", "ro teng em boʻlingan ve"),
        ("ρ = m/V", "en", "rho equals m divided by V"),
        ("Δm = 0,80 г", "ru", "дельта эм равно ноль целых восемь десятых грамма"),
        ("1000 kg/m³ = 1,0 g/cm³", "uz", "ming kilogramm boʻlingan metr kub teng bir gramm boʻlingan santimetr kub"),
        ("920 кг/м³", "ru", "девятьсот двадцать килограммов на кубический метр"),
        ("2.7 g/cm³", "en", "two point seven grams per cubic centimetre"),
        ("t = 28,4 ± 0,2 s", "uz", "te teng yigirma sakkiz butun oʻndan toʻrt plyus-minus nol butun oʻndan ikki sekund"),
        ("1 с : 60", "ru", "одна секунда разделить на шестьдесят"),
        ("60 kadr/s", "uz", "oltmish kadr sekundiga"),
        ("24 кадра/с", "ru", "двадцать четыре кадра в секунду"),
        ("\\(g \\approx 9{,}8\\ \\text{N/kg}\\)", "en", "g approximately nine point eight newtons per kilogram"),
        ("v = 90 км/ч, p = 9 кг·м/с", "ru", "вэ равно девяносто километров в час, пэ равно девять килограмм-метров в секунду"),
        ("a = 5 m/s²", "uz", "a teng besh metr taqsim sekund kvadrat"),
        ("s = ½ · t · v<sub>max</sub>", "en", "s equals one half times t times v max"),
        ("F<sub>x</sub>² + F<sub>y</sub>²", "en", "F x squared plus F y squared"),
        ("из таблицы 3.1 с силой", "ru", "из таблицы три точка один с силой"),
        ("T ≈ 2 · √L", "en", "T approximately two times the square root of L"),
        ("14.2 s", "en", "fourteen point two seconds"),
        ("в г/см³", "ru", "в граммах на кубический сантиметр"),
    ]
    bad = 0
    for h, l, exp in cases:
        got = T(h, l)
        if got != exp:
            bad += 1
            print(f"✗ [{l}] {h!r}\n   kutilgan: {exp}\n   chiqdi:   {got}")
    assert ssml([("V = ⟦a⟧", 0)], "en", VOICES["en"]["f"]).count("say-as") == 2
    assert all(k in load(os.path.join(ROOT, "i18n", "mavzu-1-1.uz.json"), {}) for k in SAMPLE["uz"]), "namuna kalitlari sahifada yo‘q"
    print(f"{len(cases) - bad}/{len(cases)} test o‘tdi")
    return bad == 0


if __name__ == "__main__":
    a = sys.argv[1:]
    cmd = a[0] if a else "matn"
    pg = [x.split("=", 1)[1] for x in a if x.startswith("--sahifa=")]
    pages = pg or pages_all()
    if cmd == "matn":
        cmd_matn(pages)
    elif cmd == "audio":
        j = a[a.index("--jins") + 1] if "--jins" in a else None
        if j not in ("f", "m"):
            sys.exit("--jins f (ayol) yoki --jins m (erkak) ni tanlang")
        # MP3 bir sahifaga ~30–80 MB: hamma sahifa GitHub Pages ning 1 GB chegarasiga sig‘maydi, shuning uchun yangi sahifa faqat --sahifa= bilan
        pages = pg or [p for p in pages if glob.glob(os.path.join(ROOT, "audio", p, "*", "*.mp3"))]
        if "--yangi" in a:  # asosiy omborda MP3 si yo‘q mavzu, mashq va masala sahifalari (alohida ovoz omborlari uchun); --bob=N bilan bo‘linadi
            bob = next((x[6:] for x in a if x.startswith("--bob=")), r"\d")
            pages = [p for p in full_pages() if re.fullmatch(rf"(mavzu|mashq|masala)-{bob}-\d|bsb-{bob}", p) and not glob.glob(os.path.join(ROOT, "audio", p, "*", "*.mp3"))]
        cmd_audio(pages, j, next((x[6:] for x in a if x.startswith("--til=")), None))
    elif cmd == "namuna":
        check_voices("f"); check_voices("m")
        cmd_namuna()
    elif cmd == "ovozlar":
        cmd_ovozlar()
    elif cmd == "test":
        sys.exit(0 if cmd_test() else 1)
    else:
        sys.exit(__doc__)
