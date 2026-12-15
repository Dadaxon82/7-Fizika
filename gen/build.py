"""«Fizika 7. Kuzat, o‘lcha, tushuntir» — interaktiv 3D elektron darslik sahifalarini generatsiya qilish:
    python3 gen/build.py .
Mazmun: gen/b1.py … gen/b8.py (darslik va mashq kitobi boblari bo‘yicha), 3D sahnalar: js/sahna.js.
Dizayn: «Umumiy fizika» elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re, json, random, csv, io, importlib, zlib
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from alifbo import html_to_new

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
BOBLAR = []
for i in range(1, 9):
    try:
        BOBLAR.append(importlib.import_module(f"b{i}"))
    except ModuleNotFoundError:
        pass

# ---------------- Yordamchi funksiyalar ----------------
def fix_math(html):
    f = lambda m: m.group(0).replace("<", "\\lt ")
    html = re.sub(r"\\\(.*?\\\)", f, html, flags=re.S)
    return re.sub(r"\$\$.*?\$\$", f, html, flags=re.S)


SCRIPT_RE = re.compile(r"(<script\b.*?</script>|<style\b.*?</style>)", re.S)


def esc_bare_lt(html):
    parts = SCRIPT_RE.split(html)
    return "".join(p if i % 2 else re.sub(r"<(?=[\s\d=])", "&lt;", p) for i, p in enumerate(parts))


def write(name, html):
    html = html_to_new(esc_bare_lt(fix_math(html)))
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
TBYN = {t["n"]: t for t in TOPICS}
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


def problem_card(p, h="h3"):
    chips = (f'<span class="chip c">{src_txt(p)}</span><span class="chip">{DARAJA[p["daraja"]]}</span><span class="chip v">{TUR[p["tur"]]}</span>'
             + ('<span class="chip a">Qo‘shimcha mashq</span>' if p["extra"] else ""))
    fig = f'<p class="muted" style="font-size:.82rem">Shart kitobdagi rasmga tayanadi ({p["fig"]}); kerakli ma’lumotlar shartga yozib qo‘yildi.</p>' if p["fig"] else ""
    subs = []
    for i, s in enumerate(p["subs"]):
        lab = f"<b>{s['l']})</b> " if s["l"] else ""
        if s["ans"]:
            units = sorted({u for _, u in s["ans"]})
            ph = "son va birlik, masalan: 12,5 " + (units[0] or "")
            inputs = "".join(f'<div class="ans-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="{esc(strip_tags(s["q"]))} — javob{(" " + str(k + 1)) if len(s["ans"]) > 1 else ""}" placeholder="{esc(ph)}"></div>' for k in range(len(s["ans"])))
            hs = hints(s)
            body = (f'{inputs}<div class="ans-row"><button class="primary" type="button" data-check-ans>Tekshirish</button>'
                    f'<button class="secondary" type="button" data-hint>Yordam ({len(hs)})</button>'
                    f'<span class="u">Ruxsat etilgan farq ±{round(s["tol"]*100)} %. Birlikni ham yozing.</span></div>'
                    f'<div class="fbk" aria-live="polite" hidden></div>'
                    f'<ol class="hints" hidden>{"".join(f"<li hidden>{x}</li>" for x in hs)}</ol>'
                    f'<details class="sol"><summary>Yechish usuli (8 bosqich)</summary>{steps8(s)}</details>')
            subs.append(f'<div class="sub" data-ans=\'{jattr(s["ans"])}\' data-tol="{s["tol"]}"><p>{lab}{s["q"]}</p>{body}</div>')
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
        sub = dict(ans=[(yg[1], yg[2])], tol=0.03 if abs(yg[1]) < 1 else 0.02)
        panes.append(f'<div class="sub" data-ans=\'{jattr(sub["ans"])}\' data-tol="{sub["tol"]}"><p>{yg[0]}</p><div class="ans-row"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Javob" placeholder="son va birlik: … {yg[2]}"><button class="primary" type="button" data-check-ans>Tekshirish</button></div>'
                     f'<div class="fbk" hidden aria-live="polite"></div><details class="sol"><summary>Yechim</summary><p>{yg[3]}</p></details></div>')
    else:
        panes.append(f'<p>{yg[0]}</p><details class="sol"><summary>Namuna javob</summary><p>{yg[3]}</p></details>')
    tabs = "".join(f'<button type="button" role="tab" id="{r["id"]}-t{i}" aria-controls="{r["id"]}-p{i}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}">{i + 1}. {n}</button>' for i, n in enumerate(STEP7))
    ps = "".join(f'<div class="step-pane" role="tabpanel" id="{r["id"]}-p{i}" aria-labelledby="{r["id"]}-t{i}"{"" if i == 0 else " hidden"}>{x}</div>' for i, x in enumerate(panes))
    return (f'<div class="reja" id="{r["id"]}" data-rid="{r["id"]}" data-tx="{tx[2]}" data-txe="{esc(tx[3], quote=True)}" data-txo=\'{jattr([strip_tags(o) for o in tx[1]])}\'>'
            f'<h3><span class="rid">{r["id"]}</span>{k}-band. {r["t"]}</h3>{v3(r["sc"], r["p"], r["ctl"])}'
            f'<div class="steps7" role="tablist" aria-label="O‘rganish qadamlari">{tabs}</div>{ps}'
            f'<div class="step-nav"><button class="secondary" type="button" data-step="-1">← Oldingi qadam</button><button class="primary" type="button" data-step="1">Keyingi qadam →</button></div></div>')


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
    return head(title, desc) + header(active) + f'<main id="main">{body}</main>' + footer(three=three)


def topic_page(t, prev, nxt):
    B = BOB_OF[t["bob"]]
    probs = [p for p in PROBLEMS if p["tid"] == t["id"]]
    labs = [L for L in LABS if L["tid"] == t["id"]]
    hero_ = hero([("index.html", "Bosh sahifa"), ("index.html#bob" + str(t["bob"]), f"{t['bob']}-bob"), (None, t["n"])],
                 f"{t['bob']}-BOB · {B['title']}", f"{t['n']}. {t['title']}", t["savol"],
                 [("c", t["id"]), ("g", f"Darslik, {t['bet']}-bet"), ("a", f"Mashq kitobi: {t['wb']}")])
    S_ = []
    S_.append(sec("kirish", "1", "Bugun nimani bilib olaman?",
                  f'<p class="lead" style="font-size:1rem">{t["savol"]}</p><h3>Dars oxirida men:</h3>{ul(t["out"])}'
                  f'<h3>Tayanch tushunchalar</h3>{ul([f"<b>{a}</b> — {b}" for a, b in t["terms"]])}'
                  + (f'<h3>Asosiy formulalar</h3>' + "".join(f'<div class="formula">{f}</div>' for f in t["formula"]) if t["formula"] else "")
                  + f'<p class="muted" style="font-size:.85rem">Manba: darslik {t["bet"]}-bet; mashq kitobi — {t["wb"]}. Tushuntirishlar o‘z so‘zlarimiz bilan yozilgan.</p>'))
    S_.append(sec("nazariya", "2", "Qisqacha nazariya", "".join(f"<h3>{h}</h3>{x}" for h, x in t["th"])))
    S_.append(sec("reja", "3", f"Reja bandlari ({len(t['reja'])} ta) — 3D model bilan",
                  '<p class="muted">Har bir band o‘z 3D holatini yuklaydi. Qadamlarni ketma-ket bajaring: taxminingiz saqlanadi va «Tushuntir» qadamida tekshiriladi.</p>'
                  + "".join(reja_block(r, k) for k, r in enumerate(t["reja"], 1))))
    qz = [(q, *shuffled(o, a, zlib.crc32((t["id"] + q).encode())), ex) for q, o, a, ex in t["quiz"]]
    S_.append(sec("test", "4", "Bilimingizni tekshiring", quiz(qz, t["id"].lower() + "-q").replace('class="quiz"', f'class="quiz" data-tid="{t["id"]}"')))
    S_.append(sec("masalalar", "5", f"Topshiriqlar ({len(probs)} ta)",
                  '<p class="muted">Darslik va mashq kitobidagi topshiriqlar (sharti, sonlari va birliklari kitobdagidek). «O‘zim yechaman» — avval o‘zingiz; «Yechish usulini o‘rganaman» — 8 bosqichli yechim ketma-ket ochiladi.</p>'
                  + "".join(problem_card(p) for p in probs) + f'<p><a class="secondary btn" href="masalalar.html?mavzu={t["n"]}">Barcha topshiriqlar bo‘limida ochish →</a></p>'))
    n = 6
    if labs:
        S_.append(sec("lab", str(n), "3D laboratoriya", "".join(card_link(L["file"], L["id"], L["title"], L["maqsad"]) for L in labs))); n += 1
    S_.append(sec("oqituvchi", str(n), "O‘qituvchi uchun", teacher_plan(t) + (f'<h3>Uy vazifasi</h3><p>{t["uy"]}</p>' if t["uy"] else "")))
    toc = [("kirish", "Bugun nimani bilib olaman?"), ("nazariya", "Nazariya"), ("reja", "Reja bandlari (3D)"), ("test", "Test"), ("masalalar", "Topshiriqlar")] + ([("lab", "Laboratoriya")] if labs else []) + [("oqituvchi", "O‘qituvchi uchun")]
    pg = pager((prev["file"], f"{prev['n']}. {prev['title']}") if prev else None, (nxt["file"], f"{nxt['n']}. {nxt['title']}") if nxt else None)
    return page(f"{t['n']}. {t['title']}", strip_tags(t["savol"]), "index.html#mavzular", hero_ + doc(toc, S_, pg), three=True)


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


def index_page():
    bobs = []
    for B in BOBLAR:
        b = B.BOB; ts = [t for t in TOPICS if t["bob"] == b["n"]]
        np_ = sum(1 for p in PROBLEMS if p["bob"] == b["n"]); nl = sum(1 for L in LABS if L["bob"] == b["n"])
        lis = "".join(f'<li><a href="{t["file"]}"><b>{t["n"]}.</b> {t["title"]}</a> <span class="muted">· {t["bet"]}-bet · {len(t["reja"])} band</span></li>' for t in ts)
        bobs.append(f'<div class="card" id="bob{b["n"]}"><span class="badge">{b["n"]}-BOB · darslik {b["bet"][0]}–{b["bet"][1]}-betlar</span><h3>{b["title"]}</h3><p class="muted">{b["intro"]}</p><ul>{lis}</ul><p class="muted" style="font-size:.8rem">{np_} ta topshiriq · {nl} ta 3D laboratoriya</p></div>')
    nb = sum(len(t["reja"]) for t in TOPICS)
    body = f"""<section class="hero7"><div class="container hero-grid"><div><span class="eyebrow">7-SINF · FIZIKA · INTERAKTIV 3D DARSLIK</span>
<h1>Fizika 7. <span class="grad">Kuzat, o‘lcha, tushuntir</span></h1>
<p class="lead">Darslik va mashq kitobi asosidagi interaktiv elektron darslik: har bir mavzu 3D model bilan 7 qadamda o‘rganiladi, laboratoriya ishlari ikki rejimda bajariladi, topshiriqlar javobi birlik bilan tekshiriladi.</p>
<div class="actions"><a class="primary btn" href="#mavzular">Mavzular</a><a class="secondary btn" href="laboratoriya.html">3D laboratoriya</a><a class="secondary btn" href="masalalar.html">Masalalar</a><a class="secondary btn" href="natijalarim.html">Natijalarim</a></div>
<div class="chips"><span class="chip c">{len(BOBLAR)} bob · {len(TOPICS)} mavzu</span><span class="chip g">{nb} ta reja bandi (3D)</span><span class="chip a">{len(LABS)} ta laboratoriya</span><span class="chip v">{len(PROBLEMS)} ta topshiriq</span></div></div>
<div>{v3("energiya", {"h": 2, "m": 1, "loss": 0}, "h,loss", "Sinab ko‘ring: energiyaning aylanishi")}</div></div></section>
<div class="container" style="padding:2rem 0 3rem">
<section class="doc-sec" id="mavzular"><h2>Mavzular</h2><p class="muted">Bo‘limlar darslik mundarijasi bo‘yicha (8 bob). Har bir mavzuda: «Bugun nimani bilib olaman?», natijalar, tayanch tushunchalar, 3–5 reja bandi (3D), test, topshiriqlar va o‘qituvchi uchun 45 daqiqalik reja.</p><div class="bobgrid">{''.join(bobs)}</div></section>
<section class="doc-sec" id="manba" style="margin-top:1.2rem"><h2>Manbalar</h2><p>Mazmun foydalanuvchi bergan nashrga asoslangan va boshqa nashr bilan aralashtirilmagan:</p>{ul(['«Fizika. 7-sinf. Darslik» — David Sang, Mike Follows, Sheila Tarpey, Kusharbay Suyarov. Cambridge University Press &amp; Assessment, o‘zbekcha mahalliylashtirilgan nashr, «Yosh avlod matbaa», 2023 (208 bet).', '«Fizika. 7-sinf. Mashq kitobi» — David Sang, Darrell Hamilton. O‘zbekcha nashr, 2023 (96 bet).'])}<p class="muted">Kitob matni ko‘chirilmagan: tushuntirishlar o‘z so‘zlarimiz bilan yozilgan; topshiriqlarning sharti, sonlari va birliklari saqlangan, beti ko‘rsatilgan. Batafsil: <a href="annotatsiya.html">Darslik haqida</a>.</p></section>
<section class="doc-sec" id="muallif" style="margin-top:1.2rem"><h2>Muallif</h2><div class="author"><img src="img/muallif.webp" alt="Muallif surati" width="96" height="96" loading="lazy"><div><b>{AUTHOR_FULL}</b><p class="muted">Elektron darslik muallifi va tuzuvchisi.</p></div></div></section>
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
    nsub = sum(len(p["subs"]) for p in PROBLEMS)
    print(f"OK: {len(BOBLAR)} bob, {len(TOPICS)} mavzu, {sum(len(t['reja']) for t in TOPICS)} reja bandi, {len(LABS)} laboratoriya, {len(PROBLEMS)} topshiriq ({nsub} band)")


if __name__ == "__main__":
    main()
