"""«Fizika 7. Kuzat, o‘lcha, tushuntir» — interaktiv 3D elektron darslik sahifalarini generatsiya qilish:
    python3 gen/build.py .
Mazmun: gen/b1.py … gen/b8.py (darslik va mashq kitobi boblari bo‘yicha), 3D sahnalar: js/sahna.js.
Dizayn: «Umumiy fizika» elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re, json, random, csv, io, importlib, zlib
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from mashq import M as MASHQ
import i18n
import matn
import mashq11
import mashq12
import boyit
import yech
import bsb
import m21
import metod21
from foto21 import MANBA as FOTO21
from matn import L as TT

PAGES = []  # i18n.Page — tarjima birliklari va ovoz bloklari
FULL = {"mavzu-1-1.html", "model-1-1.html", "mashq-1-1.html", "mavzu-1-2.html", "model-1-2.html", "mashq-1-2.html", "mavzu-1-3.html", "model-1-3.html", "mashq-1-3.html"} | {f"{k}-{n.replace('.', '-')}.html" for n in matn.TAYYOR for k in ("mavzu", "mashq", "model")}  # to'liq uch tilli sahifalar (pilot); qolganlari bobma-bob qo'shiladi

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
BOBLAR = []
for i in range(1, 9):
    try:
        BOBLAR.append(importlib.import_module(f"b{i}"))
    except ModuleNotFoundError:
        pass

# ---------------- Yordamchi funksiyalar ----------------
# 1-bob sahifalari tasdiqlangan holatda muzlatilgan: generator ularni qayta yozmaydi (o‘zgartirish kerak bo‘lsa — shu qatorni oching)
MUZ = i18n.MUZ


def write(name, html):
    html = matn.tayyor(html)
    pg = i18n.Page(name, html).mark(); PAGES.append(pg)
    if MUZ.match(name):
        return
    html = pg.html()
    path = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)


def write_raw(name, text):
    with open(os.path.join(OUT, name), "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def strip_tags(s):
    return re.sub(r"<[^>]+>|\\\(|\\\)|\\[a-zA-Z]+|[{}$]", "", s)


def shuffled(opts, a, seed):
    rnd = random.Random(seed); idx = list(range(len(opts))); rnd.shuffle(idx)
    return [opts[i] for i in idx], idx.index(a)


def jattr(o):
    return esc(json.dumps(o, ensure_ascii=False), quote=True)


def pager(prev, nxt):
    p = card_link(prev[0], "← Oldingi", prev[1], "") if prev else "<span></span>"
    n = card_link(nxt[0], "Keyingi →", nxt[1], "").replace('class="card"', 'class="card next"') if nxt else "<span></span>"
    return f'<nav class="pager" aria-label="Sahifalar">{p}{n}</nav>'


# ---------------- Ro'yxatlar va identifikatorlar ----------------
TOPICS, PROBLEMS, LABS = [], [], []
for B in BOBLAR:
    b = B.BOB["n"]
    for j, t in enumerate(B.TOPICS, 1):
        t["bob"] = b; t["id"] = f"F7-B{b:02d}-M{j:02d}"; t["file"] = f"mavzu-{t['n'].replace('.', '-')}.html"
        for k, r in enumerate(t["reja"], 1):
            r["id"] = f"{t['id']}-R{k}"
        TOPICS.append(t)
    tmap = {t["n"]: t for t in B.TOPICS}
    cnt = {}
    for p in B.P:
        t = tmap[p["topic"]]
        cnt[t["id"]] = cnt.get(t["id"], 0) + 1
        p["id"] = f"{t['id']}-T{cnt[t['id']]:02d}"; p["bob"] = b; p["tid"] = t["id"]
        PROBLEMS.append(p)
    for L in B.LABS:
        L["bob"] = b; L["tid"] = tmap[L["topic"]]["id"]; L["file"] = f"lab-{L['id'][-2:]}.html"
        LABS.append(L)
for p in PROBLEMS:  # hisobda «≈» bo‘lmasa javob aniq (faqat aniq son), bo‘lsa taqribiy (±tol)
    for s in p["subs"]:
        if s["ans"] and s["aniq"] is None and s["sol"]:
            s["aniq"] = "≈" not in s["sol"]["q"] and s["tol"] == 0.02 and "grafikdan" not in s["sol"]["f"]
            s["tol"] = 0 if s["aniq"] else s["tol"]
TBYN = {t["n"]: t for t in TOPICS}
XTRA = {}
for B in BOBLAR:
    XTRA.update(getattr(B, "X", {}))
MX = {}
for n in ["1.3"] + matn.TAYYOR:  # gen/tNN.py: TH (nazariya), X (boyitma), MX (mashq); t13 — faqat MX
    try:
        mod = importlib.import_module("t" + n.replace(".", ""))
    except ModuleNotFoundError:
        continue
    MX[n] = mod.MX
    if not hasattr(mod, "X"):
        continue
    if hasattr(mod, "TH"):
        TBYN[n]["th"] = mod.TH
    else:  # QOSH: {bo‘lim raqami: qo‘shimcha html}, TH2: yangi bo‘limlar
        TBYN[n]["th"] = [(h, b + mod.QOSH.get(i, "")) for i, (h, b) in enumerate(TBYN[n]["th"])] + getattr(mod, "TH2", [])
    XTRA[n] = boyit.x_toldir(TBYN[n], mod.X)
for t in TOPICS:
    t["x"] = XTRA.get(t["n"])
    t["mashq"] = MASHQ.get(t["n"])
    t["mfile"] = f"mashq-{t['n'].replace('.', '-')}.html" if t["mashq"] else None
assert set(MASHQ) <= set(TBYN) and all(t["mashq"] for t in TOPICS), "mashq.py: har mavzuga mashq kerak"
BOB_OF = {B.BOB["n"]: B.BOB for B in BOBLAR}

# Ichki tekshiruvlar
with open(os.path.join(os.path.dirname(__file__), "..", "js", "sahna.js"), encoding="utf-8") as _f:
    SCENES = set(re.findall(r"\n  S\.(\w+) = \{", _f.read()))
for t in TOPICS:
    for r in t["reja"]:
        assert r["sc"] in SCENES, (r["id"], r["sc"])
        assert 0 <= r["tx"][2] < len(r["tx"][1]), r["id"]
        assert isinstance(r["xato"][1], bool), r["id"]
    for q in t["quiz"]:
        assert 0 <= q[2] < len(q[1]), (t["id"], q[0])
for L in LABS:
    assert L["sc"] in SCENES, L["id"]
for p in PROBLEMS:
    for s in p["subs"]:
        assert s["ans"] is not None or s["model"], (p["id"], s["l"])

DARAJA = {"Diqqat": "Diqqatingizni jamlang", "Amaliy": "Amaliy vazifa", "Murakkab": "Murakkab vazifa", "Namuna": "Masala yechish namunasi", "Savol": "Savol va topshiriqlar", "Nazorat": "Nazorat savollari", "Takrorlash": "Bilimingizni sinab ko‘ring (kurs bo‘yicha takrorlash)"}
TUR = {"hisob": "hisoblash", "sifat": "tushuntirish", "grafik": "grafik", "tajriba": "tajriba / tadqiqot"}
STEP7 = ["Qiziqtir", "Taxmin qil", "Bajar", "Kuzat", "Tushuntir", "Xatoni tekshir", "Yangi vaziyatda qo‘lla"]


def src_txt(p):
    return (f"Mashq kitobi, {p['bet']}-bet, {p['ref']}" if p["src"] == "M" else f"Darslik, {p['bet']}-bet, {p['ref']}")


def num(x):
    s = f"{x:.6g}"
    if "e" in s:
        m, e = s.split("e"); return f"{m.replace('.', ',')} × 10^{int(e)}"
    if "." in s:
        a, b2 = s.split("."); return f"{int(a):,}".replace(",", " ") + "," + b2
    return f"{int(float(s)):,}".replace(",", " ")


def ans_txt(ans):
    return "; ".join(f"{num(v)} {u}".strip() for v, u in ans)


def steps8(s):
    y = s["sol"]
    if not y:
        return ""
    f = y["f"]; parts = f.split("⇒")
    st = [("Berilganlarni yozing", y["b"]), ("Nimani topish kerak", y["t"]),
          ("Birliklarni tekshiring (SI)", y["si"] or "Birliklar mos — o‘tkazish shart emas."),
          ("Qonun yoki formulani tanlang", parts[0].strip()),
          ("Noma’lumni ifodalang", y["ifo"] or (parts[1].strip() if len(parts) > 1 else "Formula noma’lumga nisbatan yozilgan.")),
          ("Sonlarni birliklari bilan qo‘ying", y["q"]),
          ("Hisoblang va yaxlitlang", f"Javob: <b>{ans_txt(s['ans'])}</b>" if s["ans"] else y["q"]),
          ("Javobni tekshiring", y["tek"] or "Birlik to‘g‘rimi? Son kattaligi hayotiy tajribaga mosmi? Yaxlitlash shartdagi aniqlikka mosmi?")]
    return '<ol class="steps8">' + "".join(f"<li><b>{a}.</b> {b}</li>" for a, b in st) + "</ol>"


def hints(s):
    y = s["sol"]
    if not y:
        return []
    return [y["g"] or f"Avval nima berilganini va nima topilishini aniqlang: topish kerak — {y['t']}.",
            f"Kerakli bog‘lanish: {y['f'].split('⇒')[0].strip()}.", f"Sonlarni qo‘ying: {y['q'].split('=')[0].strip()} = …"]


def tol_note(s):
    """Javob turi: aniq — faqat aniq son; taqribiy — ruxsat etilgan farq ko‘rsatiladi."""
    bir = " Faqat sonni yozing." if s.get("ans") and not any(u for _, u in s["ans"]) else " Birlikni ham yozing."
    if s.get("aniq"):
        return f'<span class="u"><span class="atag aniq">aniq javob</span>{bir}</span>'
    tag = '<span class="atag">taqribiy</span> ' if s.get("aniq") is False else ""
    return f'<span class="u">{tag}Ruxsat etilgan farq ±{round(s["tol"]*100)} %.{bir}</span>'


# Uch sahifali yangi andoza (mavzu bayoni → mashq daftari → masalalar): namuna tasdiqlangach mavzular shu yerga qo‘shiladi
YANGI = {"2.1": m21, **{f"{f[1]}.{f[2]}": importlib.import_module(f[:-3]) for f in sorted(os.listdir(os.path.dirname(os.path.abspath(__file__)))) if re.fullmatch(r"y\d\d\.py", f)}}  # gen/yNN.py qo‘shilishi bilan mavzu yoqiladi
METOD = {**YANGI, "2.1": metod21}
MASALALI = {**{f"1.{i}": importlib.import_module(f"m1{i}") for i in (1, 2, 3)}, **YANGI}  # masalalar sahifasi bor mavzular; 1-bobda faqat shu sahifa yangi
FULL |= {f"masala-{n.replace('.', '-')}.html" for n in MASALALI} | {f"bsb-{b}.html" for b in bsb.BSB} | {f"tajriba-1-{i}.html" for i in (1, 2, 3)}
UCH = [("mavzu", TT("Mavzu bayoni", "Объяснение темы", "Lesson")), ("mashq", TT("Mashq daftari", "Рабочая тетрадь", "Workbook")), ("masala", TT("Mustaqil masalalar", "Самостоятельные задачи", "Independent problems"))]


def uch(t, joriy):
    if t["n"] not in MASALALI:
        return ""
    x = t["n"].replace(".", "-")
    return ('<nav class="uch" aria-label="' + TT("Mavzu sahifalari", "Страницы темы", "Topic pages") + '"><div class="container">' + "".join(
        f'<a href="{k}-{x}.html"{" aria-current=" + chr(34) + "page" + chr(34) if k == joriy else ""}><b>{i}</b> <span>{nom}</span></a>' for i, (k, nom) in enumerate(UCH, 1)) + "</div></nav>")


def yangi_card(p):
    """Bosqichma-bosqich tekshiriladigan karta: 3D sahna, ovozli shart va yechim muharriri (gen/yech.py)."""
    k = p["id"][-3:]; B, sahna = yech.BAND[p["topic"]].get(k, {}), yech.SAHNA[p["topic"]][k]
    subs = []
    for i, s in enumerate(p["subs"]):
        y = B.get(i); assert i in B or not s["ans"], (p["id"], i)
        if y:
            v, u = s["ans"][0]; assert u == y["ans"][1] and (abs(v - y["ans"][0]) <= .01 * abs(y["ans"][0]) or v in y.get("alt", [])), (p["id"], i, v, y["ans"])
        subs.append((s["l"], s["q"], y, steps8(s) if s["ans"] else s["model"]))
    yech.shart(p["topic"], p["id"], sahna, p["cond"], [s["q"] for s in p["subs"]], [y for _, _, y, _ in subs])
    chips = f'<span class="chip c">{src_txt(p)}</span><span class="chip">{DARAJA[p["daraja"]]}</span><span class="chip v">{TUR[p["tur"]]}</span>'
    return yech.karta(p["id"], chips, p["cond"], subs, f'data-topic="{p["topic"]}" data-bob="{p["bob"]}"', sahna=dict(sahna, f=sahna.get("f") or p["topic"].replace(".", "-")))


def problem_card(p, h="h3"):
    # extra — kitobda yo‘q, shuning uchun kitob manbasi yozilmaydi
    chips = (("" if p["extra"] else f'<span class="chip c">{src_txt(p)}</span>') + f'<span class="chip">{DARAJA[p["daraja"]]}</span><span class="chip v">{TUR[p["tur"]]}</span>'
             + ('<span class="chip a">Qo‘shimcha mashq</span>' if p["extra"] else ""))
    fig = f'<p class="muted" style="font-size:.82rem">Shart kitobdagi rasmga tayanadi ({p["fig"]}); kerakli ma’lumotlar shartga yozib qo‘yildi.</p>' if p["fig"] else ""
    subs = []
    for i, s in enumerate(p["subs"]):
        lab = f"<b>{s['l']})</b> " if s["l"] else ""
        if s["ans"]:
            units = sorted({u for _, u in s["ans"]})
            ph = ("son va birlik, masalan: 12,5 " + units[0]) if units[0] else "faqat son, masalan: 100"
            inputs = "".join(f'<div class="ans-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="{esc(strip_tags(s["q"]))} — javob{(" " + str(k + 1)) if len(s["ans"]) > 1 else ""}" placeholder="{esc(ph)}"></div>' for k in range(len(s["ans"])))
            hs = hints(s)
            body = (f'{inputs}<div class="ans-row"><button class="primary" type="button" data-check-ans>Tekshirish</button>'
                    f'<button class="secondary" type="button" data-hint>Yordam ({len(hs)})</button>'
                    f'{tol_note(s)}</div>'
                    f'<div class="fbk" aria-live="polite" hidden></div>'
                    f'<ol class="hints" hidden>{"".join(f"<li hidden>{x}</li>" for x in hs)}</ol>'
                    f'<details class="sol"><summary>Yechish usuli (8 bosqich)</summary>{steps8(s)}</details>')
            strict = ' data-strict="1"' if s["tol"] == 0 and units[0] and f" {units[0]} da" in s["q"] else ""  # «g/cm³ da ifodalang»: faqat shu birlikda
            subs.append(f'<div class="sub" data-ans=\'{jattr(s["ans"])}\' data-tol="{s["tol"]}"{strict}><p>{lab}{s["q"]}</p>{body}</div>')
        else:
            subs.append(f'<div class="sub" data-model="1"><p>{lab}{s["q"]}</p><textarea class="mtext" rows="2" aria-label="Javobingiz"></textarea>'
                        f'<details class="sol"><summary>Namuna javob bilan solishtirish</summary><p>{s["model"]}</p>'
                        f'<div class="ans-row"><button class="secondary" type="button" data-self="ok">Javobim mos</button><button class="secondary" type="button" data-self="re">Qayta o‘ylab ko‘raman</button></div></details></div>')
    blob = esc(strip_tags(" ".join([p["cond"]] + [s["q"] for s in p["subs"]])).lower(), quote=True)
    return (f'<article class="mcard" id="{p["id"]}" data-id="{p["id"]}" data-bob="{p["bob"]}" data-topic="{p["topic"]}" data-bet="{p["bet"]}" data-src="{p["src"]}" '
            f'data-tur="{p["tur"]}" data-daraja="{p["daraja"]}" data-ref="{esc(p["ref"].lower(), quote=True)}" data-q="{blob}">'
            f'<div class="mh"><b>{p["id"]}</b>{chips}</div><p class="cond">{p["cond"]}</p>{fig}'
            f'<div class="ans-row mmode"><button class="secondary" type="button" data-mode="self" aria-pressed="true">O‘zim yechaman</button><button class="secondary" type="button" data-mode="learn" aria-pressed="false">Yechish usulini o‘rganaman</button></div>'
            f'{"".join(subs)}</article>')


def v3(sc, p, ctl, title=None):
    return f'<div class="v3" data-scene="{sc}" data-p=\'{jattr(p)}\' data-ctl="{ctl}"{f" data-title=\"{esc(title)}\"" if title else ""}><p class="muted">3D model yuklanmoqda… (JavaScript va WebGL kerak)</p></div>'


def reja_block(r, k):
    tx = r["tx"]; xs = r["xato"]; yg = r["yangi"]
    opts = "".join(f'<label><input type="radio" name="{r["id"]}-tx" value="{i}"> <span>{o}</span></label>' for i, o in enumerate(tx[1]))
    panes = [
        f'<p>{r["q"]}</p>',
        f'<p><b>{tx[0]}</b></p><div class="opt-list">{opts}</div><div class="ans-row"><button class="primary" type="button" data-save-tx>Taxminimni saqlash</button></div><div class="fbk info" hidden aria-live="polite"></div>',
        f'<p>{r["baj"]}</p><p class="muted" style="font-size:.85rem">3D modelni sichqoncha/barmoq bilan aylantiring; klaviaturada: strelkalar, +/−, 0. Slayderlar ham klaviaturadan boshqariladi.</p>',
        f'<p>{r["kuz"]}</p><textarea class="mtext" rows="2" aria-label="Kuzatuvim" placeholder="Kuzatganingizni qisqa yozing"></textarea>',
        f'{r["tush"]}<div class="fbk info tx-back" hidden></div>',
        f'<p><b>Fikr:</b> «{xs[0]}»</p><div class="ans-row"><button class="secondary" type="button" data-xato="1">To‘g‘ri</button><button class="secondary" type="button" data-xato="0">Noto‘g‘ri</button></div><div class="fbk" hidden aria-live="polite" data-right="{1 if xs[1] else 0}" data-why="{esc(xs[2], quote=True)}"></div>',
    ]
    if yg[1] is not None:
        aniq = len(yg) > 4 and yg[4]
        sub = dict(ans=[(yg[1], yg[2])], tol=0 if aniq else (0.03 if abs(yg[1]) < 1 else 0.02))
        panes.append(f'<div class="sub" data-ans=\'{jattr(sub["ans"])}\' data-tol="{sub["tol"]}"><p>{yg[0]}</p><div class="ans-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Javob" placeholder="son va birlik: … {yg[2]}"><button class="primary" type="button" data-check-ans>Tekshirish</button>{tol_note(dict(aniq=True)) if aniq else ""}</div>'
                     f'<div class="fbk" hidden aria-live="polite"></div><details class="sol"><summary>Yechim</summary><p>{yg[3]}</p></details></div>')
    else:
        panes.append(f'<p>{yg[0]}</p><details class="sol"><summary>Namuna javob</summary><p>{yg[3]}</p></details>')
    tabs = "".join(f'<button type="button" role="tab" id="{r["id"]}-t{i}" aria-controls="{r["id"]}-p{i}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{i + 1}. {n}</button>' for i, n in enumerate(STEP7))
    ps = "".join(f'<div class="step-pane" role="tabpanel" id="{r["id"]}-p{i}" aria-labelledby="{r["id"]}-t{i}"{"" if i == 0 else " hidden"}>{x}</div>' for i, x in enumerate(panes))
    return (f'<div class="reja" id="{r["id"]}" data-rid="{r["id"]}" data-tx="{tx[2]}" data-txe="{esc(tx[3], quote=True)}">'
            f'<h3><span class="rid">{r["id"]}</span>{k}-band. {r["t"]}</h3>{v3(r["sc"], r["p"], r["ctl"])}'
            f'<div class="steps7" role="tablist" aria-label="O‘rganish qadamlari">{tabs}</div>{ps}'
            f'<div class="step-nav"><button class="secondary" type="button" data-step="-1">← Oldingi qadam</button><button class="primary" type="button" data-step="1">Keyingi qadam →</button></div></div>')


LEVEL = {"bilish": "bilish", "qo‘llash": "qo‘llash", "tahlil": "tahlil"}


def quiz10(t):
    """10 savolli test: har noto‘g‘ri variantga izoh; to‘g‘ri javoblar A–D bo‘yicha teng (X["pos"])."""
    x = t["x"]; out = []; qid = t["id"].lower() + "-q"
    yakka = isinstance(x["test"][0][2], str)  # izoh faqat to‘g‘ri javobga
    assert len(x["test"]) == 10 and len(x["pos"]) == 10
    cnt = {c: x["pos"].count(c) for c in "ABCD"}; assert max(cnt.values()) - min(cnt.values()) <= 1, cnt
    for i, ((qs, opts, why, lvl), pc) in enumerate(zip(x["test"], x["pos"])):
        a = "ABCD".index(pc); order = list(range(1, len(opts))); order.insert(a, 0)
        o = "".join(f'<label><input type="radio" name="{qid}-{i}" value="{j}"> <span>{"ABCD"[j]}) {opts[k]}</span></label>' for j, k in enumerate(order))
        why = [why] if yakka else why
        ow = "" if yakka else "".join(f'<p class="ow" data-o="{j}" hidden>{"ABCD"[j]}) {why[k]}</p>' for j, k in enumerate(order) if k)
        out.append(f'<div class="q" data-a="{a}"><p>{i + 1}. {qs} <span class="lvl">{LEVEL[lvl]}</span></p>{o}'
                   f'<div class="fb"><p>To‘g‘ri javob: <b>{"ABCD"[a]}</b>. {why[0]}</p>{ow}</div></div>')
    return (f'<p class="muted">10 savol: bilish (1–3), qo‘llash (4–7), tahlil (8–10). {"Tekshirgandan keyin to‘g‘ri javob va izohi chiqadi." if yakka else "Tekshirgandan keyin to‘g‘ri javob va tanlagan variantingiz izohi chiqadi."}</p>'
            f'<div class="quiz" data-tid="{t["id"]}">{"".join(out)}<div class="actions"><button class="primary" type="button" data-check>Tekshirish</button><button class="secondary" type="button" data-reset-quiz>Qayta boshlash</button></div><div class="quiz-result" aria-live="polite"></div></div>')


def noan_sec(t):
    n = t["x"]["noan"]; q, v, u, sol = n["task"]
    aniq = "≈" not in sol; tol = 0 if aniq else 0.02
    sub = (f'<div class="sub" data-ans=\'{jattr([(v, u)])}\' data-tol="{tol}"><p><b>Amaliy topshiriq.</b> {q}</p><div class="ans-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Javob" placeholder="son va birlik: … {u}"><button class="primary" type="button" data-check-ans>Tekshirish</button>{tol_note(dict(aniq=aniq, tol=tol))}</div>'
           f'<div class="fbk" hidden aria-live="polite"></div><details class="sol"><summary>Yechim</summary><p>{sol}</p></details></div>')
    return "".join(f"<p>{x}</p>" for x in n["p"][:1]) + f'<div class="formula">{n["f"]}</div>' + "".join(f"<p>{x}</p>" for x in n["p"][1:]) + sub


def ai_sec(t):
    pr, chk = t["x"]["ai"]; pid = t["id"].lower() + "-ai"
    return ('<div class="callout ai"><b>Qoidalar</b>Sun’iy intellekt (SI) — tekshirilishi shart bo‘lgan yordamchi. U bergan har bir son va formulani darslik yoki 3D model bilan solishtiring.</div>'
            + prompt(pid, pr) + "<h3>Javobni tekshirish ro‘yxati</h3>" + ul(chk)
            + '<div class="callout warn"><b>Xavfsizlik</b>SI ga ismingiz, familiyangiz, maktabingiz, manzilingiz, telefon raqamingiz yoki suratingizni yozmang. SI xizmatlaridan ota-ona yoki o‘qituvchi ruxsati va nazorati ostida foydalaning: ko‘p xizmatlarda yosh chegarasi bor.</div>')


def teacher_x(t):
    x = t["x"]
    h = "<h3>Ta’lim natijasi → faoliyat → baholash</h3>" + table(["Ta’lim natijasi", "Faoliyat", "Baholash"], x["natija"])
    h += "<h3>Xalqaro dasturlarga bog‘lanish</h3>" + table(["Dastur bandi", "Rasmiy matn (ingliz tilida)", "Darslikda"], [(a, f'<span lang="en">{b}</span>', c) for a, b, c in x["cam"]])
    h += ('<p class="muted" style="font-size:.85rem">PISA 2025 tabiiy fanlar savodxonligi: hodisalarni ilmiy tushuntirish (reja bandlari), ilmiy tadqiqotni loyihalash va ma’lumotlarni talqin qilish (o‘lchash noaniqligi, 3D model). '
          'UDL: mazmun matn, 3D model va ovoz bilan, uch tilda beriladi; javob yozma, og‘zaki (blits) yoki tanlov shaklida. Mos kelish rasmiy sertifikat yoki akkreditatsiyani anglatmaydi.</p>')
    h += "<h3>Blits-so‘rov javoblari</h3>" + ul([f"<b>{a}</b> — {b}" for a, b in x["blits"]], ordered=True)
    return h


def teacher_plan(t):
    n = len(t["reja"]); per = 30 // n
    rows = [("0–5", "Kirish", f"«{t['savol']}» savoli bilan muammoli vaziyat; o‘quvchilar taxminini doskaga yozish."),]
    m = 5
    for k, r in enumerate(t["reja"], 1):
        rows.append((f"{m}–{m + per}", f"{k}-band: {r['t']}", "3D model bilan 7 qadam: qiziqtirish → taxmin → bajarish → kuzatish → tushuntirish → xatoni tekshirish → yangi vaziyat. Juftlikda ishlash, natijani daftarga yozish."))
        m += per
    rows += [(f"{m}–{m + 7}", "Mustahkamlash", "«Bilimingizni tekshiring» testi va 1–2 hisoblash topshirig‘i (Masalalar bo‘limidan)."),
             (f"{m + 7}–45", "Yakun va uy vazifasi", "O‘quvchilar «Bugun nimani bilib oldim?» savoliga 1–2 gap yozadi. " + (t["uy"] or ""))]
    return f'<details class="teacher"><summary>O‘qituvchi uchun: 45 daqiqalik dars rejasi</summary>{table(["Daqiqa", "Bosqich", "Faoliyat"], rows)}<p class="muted">Ehtiyojga qarab reja bandlaridan biri uy vazifasiga qoldirilishi mumkin. Har bir band uchun 7 qadam qisqa (5–8 daqiqa) bajariladi.</p></details>'


def page(title, desc, active, body, three=False):
    return head(title, desc) + header(active) + f'<main id="main">{body}</main>' + footer(three=three).replace("</body>", f'<script src="js/yechim.js?v={V}" defer></script></body>' if " data-y=" in body else "</body>")


def topic_page(t, prev, nxt):
    B = BOB_OF[t["bob"]]
    probs = [p for p in PROBLEMS if p["tid"] == t["id"]]
    labs = [L for L in LABS if L["tid"] == t["id"]]
    hero_ = hero([("index.html", "Bosh sahifa"), ("index.html#bob" + str(t["bob"]), f"{t['bob']}-bob"), (None, t["n"])],
                 f"{t['bob']}-BOB · {B['title']}", f"{t['n']}. {t['title']}", t["savol"],
                 [("c", t["id"]), ("g", f"Darslik, {t['bet']}-bet"), ("a", f"Mashq kitobi: {t['wb']}")], read=True)
    S_ = []
    S_.append(sec("kirish", "1", "Bugun nimani bilib olaman?",
                  f'<p class="lead" style="font-size:1rem">{t["savol"]}</p><h3>Dars oxirida men:</h3>{ul(t["out"])}'
                  f'<h3>Tayanch tushunchalar</h3>{ul([f"<b>{a}</b> — {b}" for a, b in t["terms"]])}'
                  + (f'<h3>Asosiy formulalar</h3>' + "".join(f'<div class="formula">{f}</div>' for f in t["formula"]) if t["formula"] else "")
                  + f'<p class="muted" style="font-size:.85rem">Manba: darslik {t["bet"]}-bet; mashq kitobi — {t["wb"]}. Tushuntirishlar o‘z so‘zlarimiz bilan yozilgan.</p>'
                  + (f'<p><a class="secondary btn" href="{t["mfile"]}">{t["n"]}-mashq: tayanch tushunchalar, formulalar, eslatma →</a></p>' if t["mfile"] else "")))
    S_.append(sec("nazariya", "2", "Nazariya" if len(t["th"]) > 6 or t["n"] in MX else "Qisqacha nazariya", "".join(f"<h3>{h}</h3>{x}" for h, x in t["th"] + ([METOD[t["n"]].HAYOT] if t["n"] in METOD else []))))
    M3 = MODELS.get(t["n"])
    if M3:
        S_.append(sec("model3d", "", f"Interaktiv model: {M3[1]} (3D)",
                      f'<p class="muted">{M3[2]}</p><div class="m3d-wrap"><iframe class="m3d" src="{M3[0]}" title="Interaktiv model: {M3[1]} (3D)" loading="lazy" allow="autoplay; fullscreen"></iframe></div>'
                      f'<div class="m3d-bar"><button class="voice-btn" type="button" data-m3d-tour>{SPEAKER}<span>Ovozli namoyish</span></button><a class="secondary btn" href="{M3[0]}" target="_blank" rel="noopener">To‘liq oynada ochish ↗</a></div>'))
    S_.append(sec("reja", "3", f"Reja bandlari ({len(t['reja'])} ta) — 3D model bilan",
                  '<p class="muted">Har bir band o‘z 3D holatini yuklaydi. Qadamlarni ketma-ket bajaring: taxminingiz saqlanadi va «Tushuntir» qadamida tekshiriladi.</p>'
                  + "".join(reja_block(r, k) for k, r in enumerate(t["reja"], 1))))
    X_ = t.get("x")
    if X_:
        S_.append(sec("noaniqlik", "", "O‘lchash noaniqligi", noan_sec(t)))
        S_.append(sec("si", "", "Sun’iy intellekt bilan ishlash", ai_sec(t)))
        S_.append(sec("xatolar", "", "Tipik xatolar", table(["Noto‘g‘ri tasavvur", "To‘g‘ri tushuncha"], [(f"«{a}»", b) for a, b in X_["xatolar"]])))
        S_.append(sec("test", "", "Nazorat testi (10 savol)", quiz10(t)))
        S_.append(sec("blits", "", "Blits-so‘rov", '<p class="muted">Og‘zaki savollar: javobni ovoz chiqarib ayting, keyin «O‘qituvchi uchun» bo‘limidagi javoblar bilan solishtiring.</p>' + ul([a for a, _ in X_["blits"]], ordered=True)))
    else:
        qz = [(q, *shuffled(o, a, zlib.crc32((t["id"] + q).encode())), ex) for q, o, a, ex in t["quiz"]]
        S_.append(sec("test", "4", "Bilimingizni tekshiring", quiz(qz, t["id"].lower() + "-q").replace('class="quiz"', f'class="quiz" data-tid="{t["id"]}"')))
    if t["n"] in METOD:
        S_.append(sec(METOD[t["n"]].LOYIHA[0], "", *METOD[t["n"]].LOYIHA[1:]))
    if t["n"] in YANGI:
        dp = [p for p in probs if p["src"] == "D"]; x_ = t["n"].replace(".", "-")
        S_.append(sec("masalalar", "5", f"Topshiriqlar ({len(dp)} ta)",
                      f'<p class="muted">{TT("Bu yerda darslik savollari. Yechimni qadamlab yozing: har qadam alohida tekshiriladi, javob oldindan ochilmaydi.", "Здесь вопросы учебника. Записывайте решение по шагам: каждый шаг проверяется отдельно, ответ заранее не открывается.", "These are the textbook questions. Write your solution step by step: each step is checked separately and the answer is not shown in advance.")}</p>'
                      + "".join(yangi_card(p) for p in dp)
                      + f'<div class="actions"><a class="primary btn" href="mashq-{x_}.html">{TT("Mashq daftariga o‘tish →", "К рабочей тетради →", "Go to the workbook →")}</a><a class="secondary btn" href="masala-{x_}.html">{TT("Mustaqil masalalar →", "Самостоятельные задачи →", "Independent problems →")}</a></div>'))
    else:
        S_.append(sec("masalalar", "5", f"Topshiriqlar ({len(probs)} ta)",
                  '<p class="muted">Darslik va mashq kitobidagi topshiriqlar (sharti, sonlari va birliklari kitobdagidek). «O‘zim yechaman» — avval o‘zingiz; «Yechish usulini o‘rganaman» — 8 bosqichli yechim ketma-ket ochiladi.</p>'
                  + "".join(problem_card(p) for p in probs) + f'<p><a class="secondary btn" href="masalalar.html?mavzu={t["n"]}">Barcha topshiriqlar bo‘limida ochish →</a></p>'
                  # boyitilgan sahifada laboratoriya alohida bo‘lim emas (mundarija 12 band): topshiriqlar oxirida
                  + ('<h3>3D laboratoriya</h3>' + "".join(card_link(L["file"], L["id"], L["title"], L["maqsad"]) for L in labs) if X_ and labs and t["bob"] == 1 else "")))
    n = 6
    if labs and (not X_ or t["bob"] > 1):
        S_.append(sec("lab", str(n), "3D laboratoriya", "".join(card_link(L["file"], L["id"], L["title"], L["maqsad"]) for L in labs))); n += 1
    if X_:
        S_.append(sec("adabiyot", "", "Adabiyotlar", ul(X_["adab"]).replace("<ul", "<ul class=\"novoice\"", 1)))
    S_.append(sec("oqituvchi", str(n), "O‘qituvchi uchun", teacher_plan(t) + (METOD[t["n"]].OQITUVCHI if t["n"] in METOD else "") + (teacher_x(t) if X_ else "") + (f'<h3>Uy vazifasi</h3><p>{t["uy"]}</p>' if t["uy"] else "")))
    S_ = [re.sub(r'<h2>(<span class="num">[^<]*</span>)?', f'<h2><span class="num">{i}</span>', x, count=1) for i, x in enumerate(S_, 1)]
    # Mundarija: boyitilgan mavzuda — sahifadagi barcha bo‘limlar, tartib raqami bilan (foydalanuvchi talabi); boshqalarida — qisqa ro‘yxat
    if X_:
        toc = [(m.group(1), m.group(2)) for m in (re.search(r'id="([^"]+)".*?<h2><span class="num">\d+</span>(.*?)</h2>', x, re.S) for x in S_)]
    else:
        toc = [("kirish", "Bugun nimani bilib olaman?"), ("nazariya", "Nazariya")] + ([("model3d", "Interaktiv model (3D)")] if M3 else []) + [("reja", "Reja bandlari (3D)"), ("test", "Test"), ("masalalar", "Topshiriqlar")] + ([("lab", "Laboratoriya")] if labs else []) + [("oqituvchi", "O‘qituvchi uchun")]
    pg = pager((prev["file"], f"{prev['n']}. {prev['title']}") if prev else None, (nxt["file"], f"{nxt['n']}. {nxt['title']}") if nxt else None)
    d = doc(toc, S_, pg)
    if X_:
        d = d.replace("<ol>", '<ol class="raqam">', 1)
    return page(f"{t['n']}. {t['title']}", strip_tags(t["savol"]), "index.html#mavzular", hero_ + uch(t, "mavzu") + d, three=True)


# ---------------- Mashq sahifalari (N.N-mashq) ----------------
def mashq_page(t, nxt):
    B = BOB_OF[t["bob"]]; m = t["mashq"]
    probs = [p for p in PROBLEMS if p["tid"] == t["id"] and p["src"] == "M"] or [p for p in PROBLEMS if p["tid"] == t["id"]]
    xato = [r["xato"] for r in t["reja"] if not r["xato"][1]]
    hero_ = hero([("index.html", "Bosh sahifa"), ("index.html#bob" + str(t["bob"]), f"{t['bob']}-bob"), (t["file"], t["n"]), (None, f"{t['n']}-mashq")],
                 f"{t['bob']}-BOB · {B['title']}", f"{t['n']}-mashq", f"«{t['title']}» mavzusi bo‘yicha mashq: tayanch tushunchalar, asosiy formulalar va eslatmalar.",
                 [("c", f"{t['id']}-MASHQ"), ("a", f"Mashq kitobi: {t['wb']}"), ("g", f"{len(probs)} ta topshiriq")], read=t["n"] in MASHQ_X or t["n"] in MX)
    if t["n"] in MASHQ_X or t["n"] in MX:
        return mashq11_page(t, nxt, m, probs, xato, hero_)
    S_ = [sec("maqsad", "1", "Ushbu mashqda", ul(m["maq"])),
          sec("tushuncha", "2", "Tayanch tushunchalar", ul([f"<b>{a}</b> — {b}" for a, b in t["terms"]])),
          sec("formula", "3", "Asosiy formulalar", "".join(f'<div class="formula">{f}</div>' for f in t["formula"])),
          sec("eslatma", "4", "Eslatma", ul(m["es"]) + (f'<h3>Ko‘p uchraydigan xatolar</h3>' + ul([f"<s>{a}</s> — {b}" for a, _, b in xato]) if xato else "")),
          sec("masalalar", "5", f"Topshiriqlar ({len(probs)} ta)",
              '<p class="muted">Mashq kitobidagi topshiriqlar (sharti, sonlari va birliklari kitobdagidek). Avval o‘zingiz yeching, keyin javobni tekshiring.</p>'
              + "".join(problem_card(p) for p in probs))]
    toc = [("maqsad", "Ushbu mashqda"), ("tushuncha", "Tayanch tushunchalar"), ("formula", "Asosiy formulalar"), ("eslatma", "Eslatma"), ("masalalar", "Topshiriqlar")]
    pg = pager((t["file"], f"{t['n']}. {t['title']}"), (nxt["file"], f"{nxt['n']}. {nxt['title']}") if nxt else ("qoshimcha.html", "Qo‘shimcha ma’lumotlar"))
    return page(f"{t['n']}-mashq. {t['title']}", f"{t['n']}-mashq: tayanch tushunchalar, asosiy formulalar, eslatma", "index.html#mavzular", hero_ + doc(toc, S_, pg))


MASHQ_X = {"1.1": (mashq11, "SI birliklari, yuza va hajm birliklarini o‘tkazish, kub sirti va hajmi"),
           "1.2": (mashq12, "zichlik birliklarini o‘tkazish, suzish va cho‘kish, massa va zichlikni hisoblash")}


def masala_nom(t):
    n = t["n"]
    return TT(f"{n}. Mustaqil masalalar", f"{n}. Самостоятельные задачи", f"{n}. Independent problems")


def keyingi(nxt):
    return (nxt["file"], f"{nxt['n']}. {nxt['title']}") if nxt else ("qoshimcha.html", "Qo‘shimcha ma’lumotlar")


def mashq11_page(t, nxt, m, probs, xato, hero_):
    """Boyitilgan mashq sahifasi (gen/mashq11.py, gen/mashq12.py) — har topshiriq oldidan tushuntirish va rasmlar, 3D model, mundarijada barcha bo‘limlar."""
    M3 = MODELS.get(t["n"])
    mod = (f"Interaktiv model: {M3[1]} (3D)",
           f'<p class="muted">{M3[2]}</p><div class="m3d-wrap"><iframe class="m3d" src="{M3[0]}" title="Interaktiv model: {M3[1]} (3D)" loading="lazy" allow="autoplay; fullscreen"></iframe></div>'
           f'<div class="m3d-bar"><button class="voice-btn" type="button" data-m3d-tour>{SPEAKER}<span>Ovozli namoyish</span></button><a class="secondary btn" href="{M3[0]}" target="_blank" rel="noopener">To‘liq oynada ochish ↗</a></div>') if M3 else None
    if t["n"] in MX:
        S = boyit.mashq_bolimlar(t, MX[t["n"]], probs, mod, yangi_card if t["n"] in YANGI else problem_card, m, xato); desc = "tayanch tushunchalar, asosiy formulalar, eslatma"
    else:
        mod_, desc = MASHQ_X[t["n"]]
        S = mod_.sections(t, probs, mod, problem_card)
        S.append(("eslatma", "Eslatma", ul(m["es"]) + (f'<h3>Ko‘p uchraydigan xatolar</h3>' + ul([f"<s>{a}</s> — {b}" for a, _, b in xato]) if xato else "")))
    S_ = [sec(i, str(k), h, b) for k, (i, h, b) in enumerate(S, 1)]
    toc = [(i, h) for i, h, _ in S]
    # uch sahifali mavzuda: mavzu → mashq → masalalar → keyingi mavzu
    keyin = (f"masala-{t['n'].replace('.', '-')}.html", masala_nom(t)) if t["n"] in YANGI else keyingi(nxt)
    pg = pager((t["file"], f"{t['n']}. {t['title']}"), keyin)
    d = doc(toc, S_, pg).replace("<ol>", '<ol class="raqam">', 1)
    return page(f"{t['n']}-mashq. {t['title']}", f"{t['n']}-mashq: {desc}", "index.html#mavzular", hero_ + uch(t, "mashq") + d, three=True)


# ---------------- Mustaqil masalalar (masala-N-N.html) ----------------
def masala_page(t, nxt):
    n = t["n"]; x = n.replace(".", "-"); B = BOB_OF[t["bob"]]
    S = MASALALI[n].bolimlar(yech.karta, yech.shart, MASALALI[n].FOTO.get, lambda s: f"<p>{s}</p>")
    nk = sum(b.count('class="mcard"') for _, _, b in S)
    if n in TJ1:
        S.insert(1, tajriba1(n))
    nom = masala_nom(t)
    izoh = TT(f"«{t['title']}» mavzusi bo‘yicha mualliflik masalalari: 3D sahna, ovozli shart va bosqichma-bosqich tekshiruv.", *MASALALI[n].IZOH)
    h = hero([("index.html", "Bosh sahifa"), ("index.html#bob" + str(t["bob"]), f"{t['bob']}-bob"), (t["file"], n), (None, UCH[2][1])], f"{t['bob']}-BOB · {B['title']}", nom, izoh,
             [("g", TT(f"{nk} ta masala", f"Задач: {nk}", f"{nk} problems")), ("a", TT("4 daraja", "4 уровня", "4 levels"))], read=True)
    pg = pager((t["mfile"], f"{n}-mashq"), keyingi(nxt) if nxt and nxt["bob"] == t["bob"] else (f"bsb-{t['bob']}.html", bsb.nom(t["bob"])))
    d = doc([(i, b) for i, b, _ in S], [sec(i, str(k), b, c) for k, (i, b, c) in enumerate(S, 1)], pg).replace("<ol>", '<ol class="raqam">', 1)
    return page(nom, izoh, "index.html#mavzular", h + uch(t, "masala") + d, three=True)


# ---------------- Yakuniy bo'limlar ----------------
END = [("qoshimcha.html", "Qo‘shimcha ma’lumotlar"), ("glossariy.html", "Glossariy"), ("formulalar.html", "Asosiy formulalar"),
       ("indeks.html", "Indeks"), ("minnatdorlik.html", "Minnatdorlik")]
ALIF = ["a", "b", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "x", "y", "z", "o‘", "g‘", "sh", "ch", "ng"]


def bsb_page(b):
    B = BOB_OF[b]; ts = [t for t in TOPICS if t["bob"] == b]; oxiri = ts[-1]["n"]; nxt = next((t for t in TOPICS if t["bob"] == b + 1), None)
    S = bsb.bolimlar(b, [t["n"] for t in ts]); nom = bsb.nom(b)
    izoh = TT("Bo‘lim bo‘yicha summativ baholash (BSB): bobni qanchalik o‘zlashtirganingizni o‘zingiz tekshiring.", "Суммативное оценивание за раздел: проверьте, насколько вы усвоили главу.", "Summative assessment: check how well you have learned the chapter.")
    h = hero([("index.html", "Bosh sahifa"), ("index.html#bob" + str(b), f"{b}-bob"), (None, nom)], f"{b}-BOB · {B['title']}", nom, izoh,
             [("g", TT("20 ball", "20 баллов", "20 marks")), ("a", TT("40 daqiqa", "40 минут", "40 minutes"))], read=True)
    pg = pager((f"masala-{oxiri.replace('.', '-')}.html", TT(f"{oxiri}-masalalar", f"{oxiri}-задачи", f"{oxiri} problems")), keyingi(nxt))
    d = doc([(i, s) for i, s, _ in S], [sec(i, str(k), s, c) for k, (i, s, c) in enumerate(S, 1)], pg)
    return page(nom, izoh, "index.html#mavzular", h + d).replace("</body>", f'<script src="js/bsb.js?v={V}" defer></script></body>')


def alif_key(w):
    w = w.lower().replace("ʻ", "‘").replace("'", "‘").replace("’", "‘"); k = []
    while w:
        for d in ("o‘", "g‘", "sh", "ch"):
            if w.startswith(d):
                k.append(ALIF.index(d)); w = w[2:]; break
        else:
            c = w[0]; k.append(ALIF.index(c) if c in ALIF else 100 + ord(c)); w = w[1:]
    return k


def harf(w):
    w = w.replace("ʻ", "‘").replace("'", "‘").replace("’", "‘")
    return w[:2].capitalize() if w[:2].lower() in ("o‘", "g‘", "sh", "ch") else w[0].upper()


def atamalar():
    d = {}
    for t in TOPICS:
        for a, b in t["terms"]:
            e = d.setdefault(strip_tags(a).strip().lower(), dict(a=a, b=b, ts=[]))
            if t not in e["ts"]:
                e["ts"].append(t)
    return sorted(d.values(), key=lambda e: alif_key(strip_tags(e["a"])))


def end_page(file, title, lead, body, toc=None):
    i = [f for f, _ in END].index(file)
    pv = END[i - 1] if i else (TOPICS[-1]["mfile"] or TOPICS[-1]["file"], f"{TOPICS[-1]['n']}-mashq")
    pg = pager(pv, END[i + 1] if i + 1 < len(END) else None)
    h = hero([("index.html", "Bosh sahifa"), ("index.html#yakun", "Qo‘shimcha"), (None, title)], "QO‘SHIMCHA BO‘LIMLAR", title, lead, [])
    return page(title, f"Fizika 7: {title}", "index.html#mavzular", h + doc(toc or [(file[:-5], title)], body if isinstance(body, list) else [sec(file[:-5], "", title, body)], pg))


def qoshimcha_page():
    asosiy = [("uzunlik", "l, h, d, s, x", "km, m, cm, mm"), ("yuza", "A", "m², cm²"), ("hajm", "V", "m³, dm³, cm³"), ("massa", "m, M", "kg, g"),
              ("vaqt", "t", "h, min, s"), ("zichlik", "ρ", "kg/m³, g/cm³"), ("tezlik", "v", "km/h, m/s, cm/s"), ("tezlanish", "a", "m/s²"),
              ("erkin tushish tezlanishi", "g", "m/s²"), ("kuch", "F", "N"), ("og‘irlik kuchi", "W", "N"), ("gravitatsion maydon kuchlanganligi", "g", "N/kg"),
              ("kuch momenti", "M", "N·m"), ("bajarilgan ish", "W", "J, kJ, MJ"), ("energiya", "E", "J, kJ, MJ, kW·h"), ("quvvat", "P", "W, kW, MW"),
              ("bosim", "p", "Pa, N/m², N/cm²"), ("harorat", "t, T", "°C, K")]
    qosh = [("massa", "m", "mg"), ("vaqt", "t", "ms, µs"), ("prujina bikrligi", "k", "N/m, N/cm"), ("jism impulsi", "p", "kg·m/s"), ("kuch impulsi", "FΔt", "N·s")]
    old = [("kilo-", "k", "10³"), ("mega-", "M", "10⁶"), ("giga-", "G", "10⁹"), ("santi-", "c", "10⁻²"), ("milli-", "m", "10⁻³"), ("mikro-", "µ", "10⁻⁶")]
    S_ = [sec("belgi", "1", "Kattaliklar, belgilari va birliklari", '<p>Fizik kattaliklarning odatiy belgilari va ular o‘lchanadigan birliklar (darslikning «Qo‘shimcha ma’lumotlar» bo‘limi asosida, 192-bet).</p>'
              + "<h3>Asosiy kattaliklar</h3>" + table(["Kattalik", "Belgisi", "Birligi"], asosiy) + "<h3>Qo‘shimcha kattaliklar</h3>" + table(["Kattalik", "Belgisi", "Birligi"], qosh)),
          sec("old", "2", "Birliklar oldidagi qo‘shimchalar", table(["Qo‘shimcha", "Belgisi", "Ko‘paytuvchi"], old)),
          sec("ozgarmas", "3", "Kerakli kattaliklar", ul(["Yerda erkin tushish tezlanishi \\(g \\approx 9{,}8\\ \\text{m/s}^2\\); masalalarda ko‘pincha \\(g = 10\\ \\text{N/kg}\\) olinadi.",
                                                    "Suvning zichligi 1000 kg/m³ = 1 g/cm³.", "Yorug‘likning vakuumdagi tezligi \\(3{,}0 \\times 10^8\\ \\text{m/s}\\).", "Normal atmosfera bosimi taxminan 100 kPa."]))]
    return end_page("qoshimcha.html", "Qo‘shimcha ma’lumotlar", "Belgilashlar, birliklar va kerakli sonlar.", S_, [("belgi", "Belgilashlar"), ("old", "Qo‘shimchalar"), ("ozgarmas", "Kerakli kattaliklar")])


def glossariy_page():
    out, cur = [], None
    for e in atamalar():
        h = harf(strip_tags(e["a"]))
        if h != cur:
            out.append(f'<h3 id="g-{len(out)}">{h}</h3>'); cur = h
        out.append(f'<p><b>{e["a"]}</b> — {e["b"]} <span class="muted">({", ".join(f"<a href={chr(34)}{t["file"]}{chr(34)}>{t["n"]}</a>" for t in e["ts"])})</span></p>')
    return end_page("glossariy.html", "Glossariy", "Mavzulardagi tayanch tushunchalar alifbo tartibida; qavs ichida — tushuncha uchraydigan mavzu.", "".join(out))


def formulalar_page():
    S_ = []
    for B in BOBLAR:
        b = B.BOB
        rows = "".join(f'<h3><a href="{t["file"]}">{t["n"]}. {t["title"]}</a></h3>' + "".join(f'<div class="formula">{f}</div>' for f in t["formula"])
                       for t in TOPICS if t["bob"] == b["n"] and t["formula"])
        S_.append(sec(f"f{b['n']}", str(b["n"]), f"{b['n']}-BOB. {b['title']}", rows))
    return end_page("formulalar.html", "Asosiy formulalar", "Barcha mavzulardagi asosiy formulalar boblar bo‘yicha.", S_, [(f"f{B.BOB['n']}", f"{B.BOB['n']}-bob") for B in BOBLAR])


def indeks_page():
    groups = {}
    for e in atamalar():
        groups.setdefault(harf(strip_tags(e["a"])), []).append(e)
    nav = " · ".join(f'<a href="#i-{k}">{h}</a>' for k, h in enumerate(groups))
    body = f'<p class="muted">{nav}</p>' + "".join(
        f'<h3 id="i-{k}">{h}</h3><ul>' + "".join(f'<li>{strip_tags(e["a"])} — ' + ", ".join(f'<a href="{t["file"]}">{t["n"]}</a> ({t["bet"]}-bet)' for t in e["ts"]) + "</li>" for e in es) + "</ul>"
        for k, (h, es) in enumerate(groups.items()))
    return end_page("indeks.html", "Indeks", "Atamalar alifbo tartibida: mavzu raqami va darslikdagi beti.", body)


# Rasmlardagi odamlar fotolari (tools/odam/foto.py): Commons fayli, muallif, litsenziya
FOTO_MUALLIF = [
    ("Noah_Lyles_in_the_100m_at_the_2020_Gyulai_Memorial_in_Szekesfehervar,_Hungary.jpg", "Bob Ramsak", "CC BY-SA 4.0"),
    ("Akani_Simbine_of_South_Africa_at_the_2018_African_Athletics_Championships.jpg", "Bob Ramsak", "CC BY-SA 4.0"),
    ("Morgan_Ensberg_(54603289106)_(cropped).jpg", "Minda Haas Kuhlmann", "CC BY 2.0"),
    ("Teacher_raising_starting_pistol_at_the_sports_day_of_Baozhong_Junior_High_School_20121102_01.jpg", "褒忠國中 雲端網", "CC BY 2.0"),
    ("Bahriddin_Chustiy.jpg", "Laziz Baxtiyorov", "CC BY-SA 4.0"),
    ("A_Kid_standing_in_front_of_the_Wheel.JPG", "Rakesh.5suthar", "CC BY-SA 3.0"),
    ("Adolescent_Girl_in_Park_-_Paraty_-_Brazil_(5977190599).jpg", "Adam Jones", "CC BY-SA 2.0"),
    ("Cairo_Craftsman.jpg", "FischerFotos", "CC BY-SA 4.0"),
    ("Tashkent_chimes.jpg", "Panpanchik", "CC BY-SA 4.0"),
    ("Measuring_pulse.jpg", "AQSh harbiy xizmatchisi", "jamoat mulki"),
    ("Pulse_evaluation.JPG", "Pia von Lützau", "GFDL 1.2"),
    ("Christiaan-huygens4.jpg", "Bernard Vaillant (1686, pastel)", "jamoat mulki"),
]
FOTO_JOY = [(f, a, "jamoat mulki" if l == "public domain" else l) for f, a, _, l in FOTO21.values()]  # hayotiy fotolar: ustiga o‘lchov chiziqlari qo‘shilgan
FOTO_JOY += [(q[0], q[1], "jamoat mulki" if q[3] in ("public domain", "CC0") else q[3]) for n, m in MASALALI.items() if n != "2.1" for k, q in m.MANBA.items() if os.path.exists(f"img/{n.replace('.', '-')}/{k}.webp") and q[0] not in {f for f, *_ in FOTO_JOY}]


def foto_qator(f, a, l):
    """Commons fayli va muallif nomi asl yozuvida qoladi (yangi alifboga o‘tkazilmaydi, tarjima qilinmaydi)."""
    return (f'<a href="https://commons.wikimedia.org/wiki/File:{f}" target="_blank" rel="noopener" lang="en" translate="no">{f.replace("_", " ")}</a> — '
            + (f'<span>{a}</span>' if a.startswith("AQSh") else f'<span lang="en" translate="no">{a}</span>') + f", <span>{l}</span>;")


def minnatdorlik_page():
    body = ("<p>Ushbu elektron darslik quyidagi nashrlar asosida tayyorlandi va ularning mualliflari, tarjimonlari hamda mutaxassislariga minnatdorlik bildiramiz:</p>"
            + ul([TT('«Fizika. 7-sinf. Darslik» — David Sang, Mike Follows, <span lang="en">Sheila</span> Tarpey, Kusharbay Suyarov (Cambridge University Press &amp; Assessment, o‘zbekcha mahalliylashtirilgan nashr, «Yosh avlod matbaa», 2023).', "«Физика. 7 класс. Учебник» — Дэвид Санг, Майк Фоллоуз, Шейла Тарпи, Кушарбай Суяров (Cambridge University Press &amp; Assessment, узбекское адаптированное издание, «Yosh avlod matbaa», 2023).", "Physics. Grade 7. Textbook — David Sang, Mike Follows, Sheila Tarpey, Kusharbay Suyarov (Cambridge University Press &amp; Assessment, localised Uzbek edition, Yosh avlod matbaa, 2023)."),
                  TT("«Fizika. 7-sinf. Mashq kitobi» — David Sang, Darrell Hamilton (o‘zbekcha nashr, 2023); tarjimonlar, fan mutaxassislari, taqrizchilar va nashr jamoasi.", "«Физика. 7 класс. Рабочая тетрадь» — Дэвид Санг, Даррелл Гамильтон (узбекское издание, 2023); переводчики, научные специалисты, рецензенты и редакция.", "Physics. Grade 7. Workbook — David Sang, Darrell Hamilton (Uzbek edition, 2023); the translators, subject experts, reviewers and publishing team."),
                  "Cambridge Assessment International Education — o‘quv dasturi va darslik majmuasi uchun."])
            + "<p>Saytda ochiq kodli vositalardan foydalanilgan:</p>"
            + ul(['<span lang="en">Three.js</span> (MIT litsenziyasi) — 3D modellar va Yer xaritasi teksturasi (NASA suratlari asosida);', '<span lang="en">KaTeX</span> (MIT litsenziyasi) — formulalar;', 'MakeHuman jamoasi va NAVER «Anny» asosidagi skeletli inson modeli (CC0, gamecraft misollaridan) — 3D sahnalardagi odamlar;', "ochiq litsenziyali shriftlar."])
            + "<p>Rasmlardagi odamlar — Wikimedia Commons’dagi erkin litsenziyali fotolar (foni olib tashlangan, kesilgan; o‘zgartirilgan nusxalar ham shu litsenziyada):</p>"
            + ul([foto_qator(*x) for x in FOTO_MUALLIF])
            + "<p>" + TT("Hayotiy fotolar va sun’iy yo‘ldosh surati (o‘lchami o‘zgartirilgan, kesilgan, ustiga o‘lchov chiziqlari qo‘shilgan, 3D sahnadagi hayvonlarning foni olib tashlangan):", "Фотографии из жизни и спутниковый снимок (изменён размер, обрезаны, добавлены измерительные линии, у животных в 3D-сцене удалён фон):", "Real-life photos and the satellite image (resized, cropped, with measuring lines added; backgrounds removed for the animals in the 3D scene):") + "</p>"
            + ul([foto_qator(*x) for x in FOTO_JOY])
            + "<p>Kitoblardagi rasmlar saytda ishlatilmagan; barcha tushuntirishlar o‘z so‘zlarimiz bilan yozilgan.</p>")
    return end_page("minnatdorlik.html", "Minnatdorlik", "Manbalar va foydalanilgan vositalar mualliflariga rahmat.", body)


# ---------------- Interaktiv 3D modellar (alohida sahifa, mavzuga iframe orqali) ----------------
MODELS = {"1.1": ("model-1-1.html", "uzunlik va hajmni o‘lchash", "Sakkiz sahna darslik ketma-ketligida: chizg‘ich (nol belgisi va paralaks), yupqa varaqlar, egri chiziq (ip), brusok hajmi, menzurka (menisk), siqib chiqarish usuli, suzuvchi jism va birliklar (1 m³ = 1000 l). Har sahnada ko‘rsatishni lupadan o‘zingiz o‘qing va javobni tekshiring.", "model-olchash.js"),
          "1.2": ("model-1-2.html", "zichlik", "Sakkiz sahna darslik ketma-ketligida: bir xil hajm — har xil massa, kub (tarozi va chizg‘ich), tosh (siqib chiqarish usuli), suyuqlik (tarozi va menzurka), suzadimi yoki cho‘kadimi, aysberg, zichlik minorasi va temir kema. Tarozi, menzurka va chizg‘ichdan o‘zingiz o‘qing, zichlikni hisoblang va javobni tekshiring.", "model-zichlik.js"),
          "1.3": ("model-1-3.html", "vaqtni o‘lchash", "Yetti sahna darslik ketma-ketligida: 100 m yugurish (qo‘l sekundomeri va elektron taymer), kurantlar (analog soat), yorug‘lik darvozasi, laboratoriya mayatnigi (20 ta tebranish), davr va ip uzunligi grafigi, Gyuygens mayatnikli soati va yuqori tezlikdagi video kadrlari. Sekundomerni o‘zingiz bosing, natijani o‘qing va davrni hisoblang.", "model-vaqt.js")}


# GLTFLoader (MIT) va SkeletonUtils: realistik sportchi modeli (assets/3d/sportchi.glb, CC0) uchun
GLTF = '<script src="vendor/three/GLTFLoader.js"></script><script src="vendor/three/SkeletonUtils.js"></script>'


# 2.1 dan boshlab modellar: matnlar L() bilan modellar.py da, dvigatel — js/m3d.js
from modellar import M as _M
MODELS.update({n: (f"model-{n.replace('.', '-')}.html", a, b, f"model-{n.replace('.', '-')}.js") for n, (a, b) in _M.items()})


# 1-bobning mustaqil tajribalari: tasdiqlangan modellar o‘zgarmaydi, tajriba masalalar sahifasida ochiladi (js/model-1-m.js oxiri)
TJ1 = {"1.1": ("bitta sharchaning hajmi", "объём одного шарика", "the volume of one ball"), "1.2": ("suyuqlikning zichligi", "плотность жидкости", "the density of a liquid"), "1.3": ("mayatnikning davri", "период маятника", "the period of a pendulum")}


def tajriba1(n):
    f = f"tajriba-{n.replace('.', '-')}.html"; T = TT(*TJ1[n])
    return ("model3d", TT("Mustaqil tajriba (3D)", "Самостоятельный опыт (3D)", "Independent experiment (3D)"),
            f'<p>{TT("Avval ovozli namoyishni ko‘ring. Keyin «Mustaqil tajriba» tugmasini bosing: faraz qiling, asbobni o‘qing, jadval va grafikni to‘ldiring, xulosa yozing.", "Сначала посмотрите демонстрацию с озвучкой. Затем нажмите «Самостоятельный опыт»: выдвиньте гипотезу, считайте показания, заполните таблицу и график, запишите вывод.", "First watch the narrated demonstration. Then press “Independent experiment”: make a prediction, read the instrument, fill in the table and the graph, and write a conclusion.")}</p>'
            f'<div class="m3d-wrap"><iframe class="m3d" src="{f}" title="Interaktiv model: {T} (3D)" loading="lazy" allow="autoplay; fullscreen"></iframe></div>'
            f'<div class="m3d-bar"><button class="voice-btn" type="button" data-m3d-tour>{SPEAKER}<span>Ovozli namoyish</span></button><a class="secondary btn" href="{f}" target="_blank" rel="noopener">To‘liq oynada ochish ↗</a></div>')


def TAJRIBA(js):  # modelda «Mustaqil tajriba» (scene.exp) bormi
    with open(os.path.join(OUT, "js", js), encoding="utf-8") as fh:
        return ".exp = {" in fh.read()


def model_page(file, title, js):
    return f"""<!doctype html>
<html lang="uz-Latn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interaktiv model: {esc(title)} (3D) — {SITE}</title><meta name="description" content="Interaktiv model: {esc(title)} (3D)">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">{HEAD_JS}<script src="js/alifbo.js?v={V}"></script>
<link rel="stylesheet" href="vendor/fonts/fonts.css?v={V}"><link rel="stylesheet" href="css/model3d.css?v={V}"></head>
<body><div id="stage"><div id="labels"></div><div id="lupa" hidden><span>Lupa</span></div><div id="hud" aria-live="polite"></div></div>
<div class="top"><button class="ibtn" id="full" type="button" aria-label="To‘liq ekran" title="To‘liq ekran (F)">⛶</button><nav id="scenes" aria-label="Sahnalar"></nav></div>
<aside id="side" aria-label="Boshqaruv paneli"></aside><div id="cap" role="status"></div><div id="loader">3D MODEL TAYYORLANMOQDA…</div>
<script src="vendor/three/three.min.js"></script>{GLTF if js == "model-vaqt.js" or js.startswith("model-") and js[6].isdigit() else ""}<script src="js/f7.js?v={V}"></script>{f'<script src="js/m3d.js?v={V}"></script>' if js[6].isdigit() else ""}{f'<script src="js/tajriba.js?v={V}"></script>' if TAJRIBA(js) else ""}<script src="js/{js}?v={V}"></script></body></html>
"""


def lab_page(L):
    t = [x for x in TOPICS if x["id"] == L["tid"]][0]
    data = dict(id=L["id"], sc=L["sc"], p=L["p"], cols=L["cols"], rows=L["rows"], demo=L["demo"],
                equip=[[strip_tags(a), b, strip_tags(c)] for a, b, c in L["equip"]])
    hero_ = hero([("index.html", "Bosh sahifa"), ("laboratoriya.html", "3D laboratoriya"), (None, L["id"])], f"3D LABORATORIYA · {L['bob']}-BOB",
                 L["title"], L["maqsad"], [("c", L["id"]), ("g", f"Darslik, {L['bet']}-bet"), ("a", f"Mavzu {t['n']}")])
    eq = "".join(f'<label><input type="checkbox" value="{i}"> <span>{a}</span></label>' for i, (a, b, c) in enumerate(L["equip"]))
    cols = "".join(f'<th>{c[1]}{(", " + c[2]) if c[2] else ""}</th>' for c in L["cols"])
    rub = table(["Mezon", "Ball (0–2)"], [("1. Jihozlarni to‘g‘ri tanlash", '<span data-r="0">—</span>'), ("2. Asbob ko‘rsatishlarini to‘g‘ri o‘qish", '<span data-r="1">—</span>'),
                                           ("3. Hisoblashlar", '<span data-r="2">—</span>'), ("4. Jadvalni to‘liq va birliklari bilan to‘ldirish", '<span data-r="3">—</span>'),
                                           ("5. Xulosa (o‘lchashlarga tayangan)", '<span data-r="4">—</span>'), ("<b>Jami</b>", '<b data-r="sum">—</b> / 10')]).replace('class="t"', 'class="t rubric"')
    S_ = [
        sec("maqsad", "1", "Maqsad va xavfsizlik", f"<p>{L['maqsad']}</p>" + (f'<div class="callout warn"><b>Xavfsizlik</b>{L["xavf"]}</div>' if L["xavf"] else "")
            + f'<p class="muted">Tajriba virtual: asbob ko‘rsatishlari 3D modeldagi fizik hisobdan olinadi va ularni siz o‘zingiz o‘qiysiz. Real laboratoriyada natijalar biroz farq qilishi tabiiy.</p>'),
        sec("ish", "2", "Tajriba",
            f'<div class="lab-modes" role="group" aria-label="Rejim"><button class="primary" type="button" data-labmode="demo" aria-pressed="true">Avval kuzataman</button><button class="secondary" type="button" data-labmode="self" aria-pressed="false">O‘zim bajaraman</button></div>'
            f'{v3(L["sc"], L["p"], L["ctl"] if L["ctl"] is not None else "", L["title"])}'
            f'<div class="lab-demo"><div class="demo-cap" aria-live="polite"></div><div class="ans-row"><button class="secondary" type="button" data-demo="pause">Pauza</button><button class="secondary" type="button" data-demo="play">Davom etish</button><button class="secondary" type="button" data-demo="prev">Oldingi qadam</button><button class="secondary" type="button" data-demo="again">Qayta ko‘rish</button><button class="primary" type="button" data-labmode="self">O‘zim bajaraman</button><span class="mcount demo-n"></span></div></div>'
            f'<div class="lab-self" hidden><h3>1-qadam. Jihozlarni tanlang</h3><div class="equip">{eq}</div><div class="ans-row"><button class="primary" type="button" data-equip>Tanlovni tekshirish</button></div><div class="fbk eqfb" hidden aria-live="polite"></div>'
            f'<h3>2-qadam. O‘lchang va jadvalni to‘ldiring</h3><p class="muted">«O‘rnatish» tugmasi modelni shu qator shartiga keltiradi. Ko‘rsatishni 3D modeldagi asbobdan (va «Shkala yaqindan» oynasidan) o‘qing; hisoblash ustunlarini o‘zingiz to‘ldiring. Kasr qismini vergul yoki nuqta bilan yozish mumkin.</p>'
            f'<div class="tw"><table class="t lt"><thead><tr><th>№</th>{cols}<th>Amal</th></tr></thead><tbody></tbody></table></div>'
            f'<div class="ans-row"><button class="secondary" type="button" data-help>Yordam</button></div><div class="fbk lhelp info" hidden></div>'
            f'<h3>3-qadam. Xulosa</h3><p><b>{L["xulosa"][0]}</b></p><textarea class="mtext lxul" rows="3" aria-label="Xulosa"></textarea>'
            f'<details class="sol"><summary>Namuna xulosa bilan solishtirish</summary><p>{L["xulosa"][1]}</p></details>'
            f'<h3>Baholash (10 ball)</h3>{rub}<div class="ans-row"><button class="primary" type="button" data-labsave>Natijani saqlash</button><button class="secondary" type="button" data-again>Yana sinayman</button><button class="secondary" type="button" data-print>Chop etish</button><button class="secondary" type="button" data-csv>CSV yuklab olish</button></div><div class="fbk lsave" hidden aria-live="polite"></div></div>'
            f'<script type="application/json" class="labdata">{json.dumps(data, ensure_ascii=False)}</script>'),
        sec("savol", "3", "Muhokama uchun savol", f"<p>{L['savol']}</p><p>Mavzu: <a href=\"{t['file']}\">{t['n']}. {t['title']}</a></p>"),
    ]
    return page(L["title"], L["maqsad"], "laboratoriya.html", hero_ + doc([("maqsad", "Maqsad"), ("ish", "Tajriba"), ("savol", "Muhokama")], S_), three=True).replace("<main", f'<main data-lab="{L["id"]}"', 1)


def lab_index():
    cards = "".join(card_link(L["file"], f"{L['id']} · {L['bob']}-bob", L["title"], L["maqsad"]) for L in LABS)
    body = hero([("index.html", "Bosh sahifa"), (None, "3D laboratoriya")], "3D LABORATORIYA", "3D laboratoriya ishlari",
                "Har bir ish ikki rejimda: «Avval kuzataman» — model o‘zi qadamlab ko‘rsatadi va tushuntiradi; «O‘zim bajaraman» — jihozlarni tanlaysiz, asbobdan o‘qiysiz, jadvalni to‘ldirasiz, xatolar joyida tushuntiriladi.",
                [("c", f"{len(LABS)} ta ish"), ("g", "Three.js, WebGL"), ("a", "Natijalar qurilmada saqlanadi")])
    body += f'<div class="container" style="padding:2rem 0 3rem"><div class="bobgrid">{cards}</div></div>'
    return page("3D laboratoriya", "Fizika 7: 3D laboratoriya ishlari", "laboratoriya.html", body)


def masalalar_page():
    tops = "".join(f'<option value="{t["n"]}">{t["n"]}. {t["title"]}</option>' for t in TOPICS)
    bobs = "".join(f'<option value="{B.BOB["n"]}">{B.BOB["n"]}-bob. {B.BOB["title"]}</option>' for B in BOBLAR)
    flt = (f'<form class="mfilter" role="search" onsubmit="return false"><label>Qidirish<input type="search" name="q" placeholder="so‘z yoki raqam: tezlik, 2.1-mashq"></label>'
           f'<label>Bob<select name="bob"><option value="">Hammasi</option>{bobs}</select></label><label>Mavzu<select name="mavzu"><option value="">Hammasi</option>{tops}</select></label>'
           f'<label>Bet<input type="number" name="bet" min="1" max="208" placeholder="masalan, 35"></label><label>Raqam (kitobdagi)<input type="search" name="ref" placeholder="masalan, 2.3-mashq yoki 7-savol"></label>'
           f'<label>Manba<select name="src"><option value="">Ikkalasi</option><option value="D">Darslik</option><option value="M">Mashq kitobi</option></select></label>'
           f'<label>Turi<select name="tur"><option value="">Hammasi</option>{"".join(f"<option value={k}>{v}</option>" for k, v in TUR.items())}</select></label></form><p class="mcount" aria-live="polite"></p>')
    cards = "".join(problem_card(p) for p in PROBLEMS)
    body = hero([("index.html", "Bosh sahifa"), (None, "Masalalar")], "MASALALAR", "Masalalar va topshiriqlar",
                "Darslik va mashq kitobidagi topshiriqlar: bob, mavzu, bet, raqam va turi bo‘yicha qidiring. Javob tekshiruvi vergul va nuqtani, manfiy sonlarni va teng kuchli birliklarni (masalan, 3 m/s = 10,8 km/h) tushunadi.",
                [("c", f"{len(PROBLEMS)} ta topshiriq"), ("g", f"{sum(len(p['subs']) for p in PROBLEMS)} ta band"), ("a", "8 bosqichli yechim, 3 pog‘onali yordam")])
    body += f'<div class="container" style="padding:1.5rem 0 3rem"><div class="doc-sec">{flt}<div class="mlist">{cards}</div></div></div>'
    return page("Masalalar", "Fizika 7: darslik va mashq kitobi topshiriqlari", "masalalar.html", body)


def natijalar_page():
    ids = dict(topics=[[t["id"], t["n"], t["title"], t["file"], [r["id"] for r in t["reja"]]] for t in TOPICS],
               probs=[[p["id"], p["tid"], len(p["subs"])] for p in PROBLEMS], labs=[[L["id"], L["title"], L["file"]] for L in LABS])
    body = hero([("index.html", "Bosh sahifa"), (None, "Natijalarim")], "NATIJALARIM", "Natijalarim",
                "Taxminlaringiz, bajarilgan qadamlar, yechilgan topshiriqlar va laboratoriya natijalari faqat shu qurilmadagi brauzerda (localStorage) saqlanadi. Shaxsiy ma’lumot so‘ralmaydi va hech qayerga yuborilmaydi.",
                [("c", "Chop etish"), ("g", "CSV eksport")])
    body += (f'<div class="container" style="padding:1.5rem 0 3rem"><div class="doc-sec"><div class="ans-row"><button class="primary" type="button" data-print>Hisobotni chop etish</button><button class="secondary" type="button" data-csvall>CSV yuklab olish</button><button class="secondary" type="button" data-wipe>Natijalarni tozalash</button></div>'
             f'<div class="natija" aria-live="polite"><p class="muted">Yuklanmoqda…</p></div></div></div><script type="application/json" id="f7ids">{json.dumps(ids, ensure_ascii=False)}</script>')
    return page("Natijalarim", "Fizika 7: o‘quvchi natijalari", "natijalarim.html", body)


def masala_li(t):
    return f'<li><a href="masala-{t["n"].replace(".", "-")}.html">{TT(f"{t['n']}-masalalar", f"{t['n']}-задачи", f"{t['n']} problems")}</a></li>' if t["n"] in MASALALI else ""


INDEX_IZOH = TT('Bo‘limlar darslik mundarijasi bo‘yicha (8 bob). Har bir mavzuda: «Bugun nimani bilib olaman?», natijalar, tayanch tushunchalar, 3–5 reja bandi (3D), test, topshiriqlar va o‘qituvchi uchun 45 daqiqalik reja. Mavzudan keyingi «mashq» sahifasida — tayanch tushunchalar, asosiy formulalar, eslatma va mashq kitobi topshiriqlari. Har mavzuning uchinchi sahifasi — mustaqil masalalar.',
                "Разделы следуют оглавлению учебника (8 глав). В каждой теме: «Что я сегодня узнаю?», результаты, основные понятия, 3–5 пунктов плана (3D), тест, задания и план урока на 45 минут для учителя. На следующей за темой странице «упражнение» — основные понятия, главные формулы, памятка и задания рабочей тетради. Третья страница каждой темы — самостоятельные задачи.",
                "The sections follow the textbook contents (8 chapters). Each topic has “What will I learn today?”, learning outcomes, key ideas, 3–5 lesson steps (3D), a test, problems and a 45-minute plan for the teacher. The “Exercise” page after each topic has key ideas, main formulas, reminders and workbook problems. Each topic has a third page of independent problems.")
INDEX_MANBA = [TT('«Fizika. 7-sinf. Darslik» — David Sang, Mike Follows, <span lang="en">Sheila</span> Tarpey, Kusharbay Suyarov. Cambridge University Press &amp; Assessment, o‘zbekcha mahalliylashtirilgan nashr, «Yosh avlod matbaa», 2023 (208 bet).', "«Физика. 7 класс. Учебник» — Дэвид Санг, Майк Фоллоуз, Шейла Тарпи, Кушарбай Суяров. Cambridge University Press &amp; Assessment, узбекское адаптированное издание, «Yosh avlod matbaa», 2023 (208 с.).", "Physics. Grade 7. Textbook — David Sang, Mike Follows, Sheila Tarpey, Kusharbay Suyarov. Cambridge University Press &amp; Assessment, localised Uzbek edition, Yosh avlod matbaa, 2023 (208 pages)."),
               TT("«Fizika. 7-sinf. Mashq kitobi» — David Sang, Darrell Hamilton. O‘zbekcha nashr, 2023 (96 bet).", "«Физика. 7 класс. Рабочая тетрадь» — Дэвид Санг, Даррелл Гамильтон. Узбекское издание, 2023 (96 с.).", "Physics. Grade 7. Workbook — David Sang, Darrell Hamilton. Uzbek edition, 2023 (96 pages).")]


def index_page():
    bobs = []
    for B in BOBLAR:
        b = B.BOB; ts = [t for t in TOPICS if t["bob"] == b["n"]]
        np_ = sum(1 for p in PROBLEMS if p["bob"] == b["n"]); nl = sum(1 for L in LABS if L["bob"] == b["n"])
        lis = "".join(f'<li><a href="{t["file"]}"><b>{t["n"]}</b> {t["title"]}</a> <span class="muted">· {t["bet"]}-bet</span>'
                      + (f'<ul class="mashq-li"><li><a href="{t["mfile"]}">{t["n"]}-mashq</a></li>{masala_li(t)}</ul>' if t["mfile"] else "") + '</li>' for t in ts)
        bobs.append(f'<div class="card" id="bob{b["n"]}"><span class="badge">darslik {b["bet"][0]}–{b["bet"][1]}-betlar</span><h3>{b["n"]}-BOB. {b["title"]}</h3><p class="muted">{b["intro"]}</p><ul>{lis}<li><a href="bsb-{b["n"]}.html"><b>{bsb.nom(b["n"])}</b></a></li></ul><p class="muted" style="font-size:.8rem">{np_} ta topshiriq · {nl} ta 3D laboratoriya</p></div>')
    nb = sum(len(t["reja"]) for t in TOPICS)
    body = f"""<section class="hero7"><div class="container"><div><span class="eyebrow">7-SINF · FIZIKA · INTERAKTIV 3D DARSLIK</span>
<h1>Fizika 7. <span class="grad">Kuzat, o‘lcha, tushuntir</span></h1>
<p class="lead">Darslik va mashq kitobi asosidagi interaktiv elektron darslik: har bir mavzu 3D model bilan 7 qadamda o‘rganiladi, laboratoriya ishlari ikki rejimda bajariladi, topshiriqlar javobi birlik bilan tekshiriladi.</p>
<div class="actions"><a class="primary btn" href="#mavzular">Mavzular</a><a class="secondary btn" href="laboratoriya.html">3D laboratoriya</a><a class="secondary btn" href="masalalar.html">Masalalar</a><a class="secondary btn" href="natijalarim.html">Natijalarim</a></div>
<div class="chips"><span class="chip c">{len(BOBLAR)} bob · {len(TOPICS)} mavzu</span><span class="chip g">{nb} ta reja bandi (3D)</span><span class="chip a">{len(LABS)} ta laboratoriya</span><span class="chip v">{len(PROBLEMS)} ta topshiriq</span></div></div>
</div></section>
<div class="container" style="padding:2rem 0 3rem">
<section class="doc-sec" id="mavzular"><h2>Mavzular</h2><p class="muted">{INDEX_IZOH}</p><div class="bobgrid">{''.join(bobs)}<div class="card" id="yakun"><span class="badge">darslik 192–205-betlar</span><h3>Qo‘shimcha ma’lumotlar</h3><ul>{''.join(f'<li><a href="{f}">{n}</a></li>' for f, n in END)}</ul></div></div></section>
<section class="doc-sec" id="sinab" style="margin-top:1.2rem"><h2>Sinab ko‘ring: energiyaning aylanishi</h2>{v3("energiya", {"h": 2, "m": 1, "loss": 0}, "h,loss")}</section>
<section class="doc-sec" id="manba" style="margin-top:1.2rem"><h2>Manbalar</h2><p>Mazmun foydalanuvchi bergan nashrga asoslangan va boshqa nashr bilan aralashtirilmagan:</p>{ul(INDEX_MANBA)}<p class="muted">Kitob matni ko‘chirilmagan: tushuntirishlar o‘z so‘zlarimiz bilan yozilgan; topshiriqlarning sharti, sonlari va birliklari saqlangan, beti ko‘rsatilgan. Batafsil: <a href="annotatsiya.html">Darslik haqida</a>.</p></section>
<section class="doc-sec" id="muallif" style="margin-top:1.2rem"><h2>Muallif</h2><div class="author"><img src="img/muallif.webp" alt="Muallif surati" width="96" height="96" loading="lazy"><div><b translate="no">{AUTHOR_FULL}</b><p class="muted">Elektron darslik muallifi va tuzuvchisi.</p></div></div></section>
</div>"""
    return page("Kuzat, o‘lcha, tushuntir", "Fizika 7: 7-sinf uchun interaktiv 3D elektron darslik", "index.html#mavzular", body, three=True).replace("<title>Kuzat, o‘lcha, tushuntir — Fizika 7</title>", "<title>Fizika 7. Kuzat, o‘lcha, tushuntir</title>")


def annot_page():
    body = hero([("index.html", "Bosh sahifa"), (None, "Darslik haqida")], "DARSLIK HAQIDA", "Darslik haqida", "Tuzilma, manbalar, foydalanish va cheklovlar.", [])
    S_ = [sec("tuzilma", "1", "Tuzilma", ul([
        f"<b>Mavzular</b> — darslikning {len(BOBLAR)} bobi va {len(TOPICS)} bo‘limi. Har bir mavzu o‘z identifikatoriga ega (masalan, F7-B02-M01 — 2-bob, 1-mavzu).",
        "<b>Reja bandlari</b> — har mavzuda 3–5 ta; har bir band o‘z 3D holatini yuklaydi va 7 qadamdan iborat: Qiziqtir → Taxmin qil → Bajar → Kuzat → Tushuntir → Xatoni tekshir → Yangi vaziyatda qo‘lla.",
        "<b>3D laboratoriya</b> — «Avval kuzataman» va «O‘zim bajaraman» rejimlari, 10 balli baholash (5 mezon × 0–2).",
        "<b>Masalalar</b> — darslik va mashq kitobi topshiriqlari; qidiruv, javob tekshiruvi, 3 pog‘onali yordam, 8 bosqichli yechim.",
        "<b>Natijalarim</b> — natijalar faqat qurilmada saqlanadi; chop etish va CSV."])),
          sec("3d", "2", "3D modellar haqida", "<p>Modellar Three.js (r128, MIT litsenziyasi) bilan chizilgan. Har bir sahnada bitta fizik funksiya ko‘rinishni, sonlarni, jadvalni, grafikni va tekshiruvni boshqaradi. Model vaqti kadr tezligiga bog‘liq emas (qat’iy qadam bilan hisoblanadi); «Pauza» bosilganda sekundomer ham to‘xtaydi. Shartli tasvirlar (kuch strelkalari, nurlar), o‘zgartirilgan masshtab yoki tezlashtirilgan vaqt sahna ustidagi yorliqlarda yozib qo‘yilgan. WebGL ishlamasa, model sonlari va grafigi matn ko‘rinishida ishlayveradi.</p>"),
          sec("manba", "3", "Manbalar va mualliflik huquqi", "<p>Asosiy manbalar — Cambridge University Press &amp; Assessment tomonidan nashr etilgan 7-sinf darsligi va mashq kitobining o‘zbekcha nashrlari (2023). Kitoblar mualliflik huquqi bilan himoyalangan, shuning uchun bu saytda ularning matni va rasmlari ko‘chirilmagan: nazariya o‘z so‘zlarimiz bilan qisqa bayon qilingan, topshiriqlarning faqat sharti (sonlari va birliklari bilan) keltirilgan va har biriga kitob beti ko‘rsatilgan. Kitobdagi rasm yoki grafikka tayangan topshiriqlarda kerakli ma’lumot shartga matn ko‘rinishida yozilgan.</p>"),
          sec("cheklov", "4", "Cheklovlar", ul(["Virtual o‘lchashlar real tajribaning o‘rnini bosmaydi — ular tayyorgarlik va takrorlash uchun.", "Ochiq javobli (tushuntirish) topshiriqlar avtomatik baholanmaydi: o‘quvchi namuna javob bilan solishtiradi.", "Natijalar boshqa qurilmaga ko‘chmaydi (server yo‘q)."]))]
    return page("Darslik haqida", "Fizika 7: tuzilma va manbalar", "annotatsiya.html", body + doc([("tuzilma", "Tuzilma"), ("3d", "3D modellar"), ("manba", "Manbalar"), ("cheklov", "Cheklovlar")], S_))


def oqituvchi_page():
    rows = [(f'<a href="{t["file"]}">{t["n"]}. {t["title"]}</a>', t["id"], f'{t["bet"]}', t["wb"], str(len(t["reja"])), str(sum(1 for p in PROBLEMS if p["tid"] == t["id"]))) for t in TOPICS]
    body = hero([("index.html", "Bosh sahifa"), (None, "O‘qituvchi uchun")], "O‘QITUVCHI UCHUN", "O‘qituvchi uchun", "Mavzular xaritasi, darsda foydalanish tartibi va baholash.", [])
    S_ = [sec("xarita", "1", "Mavzular xaritasi", table(["Mavzu", "ID", "Darslik beti", "Mashq kitobi", "Reja bandi", "Topshiriq"], rows)),
          sec("dars", "2", "Darsda foydalanish", ul(["Har bir mavzu sahifasining oxirida 45 daqiqalik dars rejasi bor (kirish 5 daqiqa, reja bandlari 30 daqiqa, mustahkamlash 7 daqiqa, yakun 3 daqiqa).",
                                                     "Reja bandini proyektorda birga bajarish mumkin: taxminni sinf bo‘yicha ovozga qo‘yib, keyin 3D modelda tekshiring.",
                                                     "Laboratoriya ishini avval «Avval kuzataman» rejimida ko‘rsatib, so‘ng o‘quvchilarga «O‘zim bajaraman» rejimini topshiring; natijani chop ettirib yoki CSV qilib oling.",
                                                     "Masalalar bo‘limida mavzu yoki bet bo‘yicha filtr qo‘yib, uy vazifasi havolasini yuborish mumkin: <code>masalalar.html?mavzu=2.1</code>."])),
          sec("baho", "3", "Baholash mezonlari (laboratoriya, 10 ball)", table(["Mezon", "0", "1", "2"], [
              ("Jihozlarni tanlash", "noto‘g‘ri", "1–2 xato", "to‘liq to‘g‘ri"), ("Ko‘rsatishni o‘qish", "yarmidan kam to‘g‘ri", "yarmi va undan ko‘p", "hammasi to‘g‘ri"),
              ("Hisoblash", "yarmidan kam", "yarmi va undan ko‘p", "hammasi to‘g‘ri"), ("Jadval", "to‘ldirilmagan", "qisman", "to‘liq"), ("Xulosa", "yo‘q", "qisqa / asossiz", "o‘lchashlarga tayangan")]))]
    return page("O‘qituvchi uchun", "Fizika 7: o‘qituvchi uchun qo‘llanma", "oqituvchi.html", body + doc([("xarita", "Xarita"), ("dars", "Darsda"), ("baho", "Baholash")], S_))


def notfound():
    return page("Sahifa topilmadi", "404", "", '<div class="container" style="padding:4rem 0"><h1>Sahifa topilmadi</h1><p><a href="index.html">Bosh sahifaga qaytish</a></p></div>').replace("<head>", '<head><base href="/7-Fizika/">', 1)


# ---------------- Hujjatlar (CSV) ----------------
def qamrov_csv():
    o = io.StringIO(); w = csv.writer(o)
    w.writerow(["ID", "Turi", "Bob", "Mavzu", "Nomi", "Manba", "Bet", "Holat", "Sahifa"])
    for t in TOPICS:
        w.writerow([t["id"], "mavzu", t["bob"], t["n"], t["title"], "Darslik", t["bet"], "bajarildi", t["file"]])
        for r in t["reja"]:
            w.writerow([r["id"], "reja bandi (3D: " + r["sc"] + ")", t["bob"], t["n"], r["t"], "—", t["bet"], "bajarildi", f'{t["file"]}#{r["id"]}'])
    for L in LABS:
        w.writerow([L["id"], "laboratoriya", L["bob"], L["topic"], L["title"], "Darslik", L["bet"], "bajarildi", L["file"]])
    for p in PROBLEMS:
        w.writerow([p["id"], "topshiriq (" + TUR[p["tur"]] + ")", p["bob"], p["topic"], p["ref"], "Darslik" if p["src"] == "D" else "Mashq kitobi", p["bet"], "bajarildi" + (" (rasm matnga o‘tkazilgan)" if p["fig"] else ""), f'masalalar.html#{p["id"]}'])
    return o.getvalue()


def masalalar_csv():
    o = io.StringIO(); w = csv.writer(o)
    w.writerow(["ID", "Manba", "Bet", "Kitobdagi raqam", "Bob", "Mavzu", "Daraja", "Turi", "Band", "Savol", "Javob", "Ruxsat"])
    for p in PROBLEMS:
        for s in p["subs"]:
            w.writerow([p["id"], "Darslik" if p["src"] == "D" else "Mashq kitobi", p["bet"], p["ref"], p["bob"], p["topic"], p["daraja"], p["tur"], s["l"], strip_tags(s["q"]),
                        ans_txt(s["ans"]) if s["ans"] else "namuna: " + strip_tags(s["model"]), f'±{round(s["tol"]*100)} %' if s["ans"] else "—"])
    return o.getvalue()


def main():
    for i, t in enumerate(TOPICS):
        write(t["file"], topic_page(t, TOPICS[i - 1] if i else None, TOPICS[i + 1] if i + 1 < len(TOPICS) else None))
    for i, t in enumerate(TOPICS):
        if t["mfile"]:
            write(t["mfile"], mashq_page(t, TOPICS[i + 1] if i + 1 < len(TOPICS) else None))
    for i, t in enumerate(TOPICS):
        if t["n"] in MASALALI:
            write(f"masala-{t['n'].replace('.', '-')}.html", masala_page(t, TOPICS[i + 1] if i + 1 < len(TOPICS) else None))
    for b in bsb.BSB:
        write(f"bsb-{b}.html", bsb_page(b))
    for f, pg in zip([f for f, _ in END], [qoshimcha_page(), glossariy_page(), formulalar_page(), indeks_page(), minnatdorlik_page()]):
        write(f, pg)
    for n, (mf, mt, _, js) in MODELS.items():
        write(mf, model_page(mf, mt, js))
    for n in TJ1:
        write(f"tajriba-{n.replace('.', '-')}.html", model_page("", TT(*TJ1[n]), "model-1-m.js"))
    write("model-1-m.html", model_page("model-1-m.html", TT("1-bob masalalari uchun sahnalar", "Сцены к задачам главы 1", "Scenes for the chapter 1 problems"), "model-1-m.js"))
    for L in LABS:
        write(L["file"], lab_page(L))
    write("laboratoriya.html", lab_index())
    write("masalalar.html", masalalar_page())
    write("natijalarim.html", natijalar_page())
    write("index.html", index_page())
    write("annotatsiya.html", annot_page())
    write("oqituvchi.html", oqituvchi_page())
    write("404.html", notfound())
    write_raw("QAMROV.csv", "﻿" + qamrov_csv())
    write_raw("MASALALAR.csv", "﻿" + masalalar_csv())
    matn.TMX = i18n.TM(OUT)
    matn.jadval(f"{OUT}/i18n/src/boblar.tsv")
    yech.yoz(OUT)
    rep, todo = i18n.emit(OUT, PAGES, matn.TMX, FULL, matn.tarjima)
    write_raw("i18n/src/_yoq.json", json.dumps(matn.YOQ, ensure_ascii=False, indent=1) + "\n")  # tarjimasiz bo‘laklar
    print(f"  i18n ui: {i18n.emit_ui(OUT)} ta skript matni")
    for f in sorted(FULL):
        r = rep.get(f)
        if r:
            print(f"  i18n {f}: {r['n']} birlik, RU {r['ru']}, EN {r['en']}, ovoz bloklari {r['voice']}")
    nsub = sum(len(p["subs"]) for p in PROBLEMS)
    print(f"OK: {len(BOBLAR)} bob, {len(TOPICS)} mavzu, {sum(len(t['reja']) for t in TOPICS)} reja bandi, {len(LABS)} laboratoriya, {len(PROBLEMS)} topshiriq ({nsub} band)")


if __name__ == "__main__":
    main()
