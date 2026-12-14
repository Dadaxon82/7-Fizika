"""7-sinf fizika elektron darsligi sahifalarini generatsiya qilish:  python3 gen/build.py .
Dizayn va tuzilma: «Umumiy fizika» interaktiv elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from mavzular import BOBLAR, T, LABS, STD, REJA, PHET
from alifbo import html_to_new

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
TOPIC = {t["n"]: t for t in T}
LAB = {b["n"]: b for b in LABS}
NT = len(T)


# ---------------- Yordamchi funksiyalar («Umumiy fizika» generatoridan) ----------------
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


def strip_tags(s):
    return re.sub(r"<[^>]+>|\\\(|\\\)|\\[a-zA-Z]+|[{}$]", "", s)


def pager(prev, nxt):
    p = card_link(prev[0], "← Oldingi", prev[1], "") if prev else "<span></span>"
    n = card_link(nxt[0], "Keyingi →", nxt[1], "").replace('class="card"', 'class="card next"') if nxt else "<span></span>"
    return f'<nav class="pager" aria-label="Sahifalar">{p}{n}</nav>'


def bob_of(n):
    for b in BOBLAR:
        if b[2] <= n <= b[3]:
            return b


def std_chips(codes):
    return "".join(f'<span class="chip g" title="{STD[c]}">{c}</span>' for c in codes)


def phet_list(keys):
    return ul([f'<a href="https://phet.colorado.edu/uz/simulations/{PHET[k][1]}" target="_blank" rel="noopener"><span lang="en">{PHET[k][0]}</span></a> — PhET, Kolorado universiteti' for k in keys])


TODO = '<div class="callout info"><b>Tayyorlanmoqda</b>Bu bo‘lim mazmuni keyingi bosqichda qo‘shiladi.</div>'


# ---------------- Mavzu sahifalari ----------------
def topic_page(t):
    n = t["n"]
    r, bname, a, z, _ = bob_of(n)
    labs = [b for b in LABS if b["after"] == n]
    toc = [("maqsad", "Maqsad va natijalar"), ("tushunchalar", "Tayanch tushunchalar"), ("savol", "Muammoli savol"), ("nazariya", "Nazariy qism"),
           ("hayot", "Kundalik hayotda va texnikada"), ("misol", "Ishlangan misollar"), ("model", "Interaktiv model"), ("xatolar", "Tipik xato tushunchalar"),
           ("test", "O‘z-o‘zini tekshirish"), ("vazifa", "Uyga vazifa va loyiha"), ("oqituvchi", "O‘qituvchi uchun")]
    S = []
    S.append(sec("maqsad", 1, "Maqsad va kutilayotgan natijalar", f'<p>{t["goal"]}</p><p class="muted">Xalqaro standartlar: {", ".join(f"<b>{c}</b> — {STD[c]}" for c in t["std"])}.</p>'))
    S.append(sec("tushunchalar", 2, "Tayanch tushunchalar", '<div class="chips">' + "".join(f'<span class="chip c">{x}</span>' for x in t["terms"]) + "</div>"))
    S.append(sec("savol", 3, "Muammoli savol (qiziqtirish)", TODO))
    S.append(sec("nazariya", 4, "Nazariy qism", TODO))
    S.append(sec("hayot", 5, "Kundalik hayotda va texnikada", TODO))
    S.append(sec("misol", 6, "Ishlangan misollar", TODO))
    model = (phet_list(t["phet"]) if t["phet"] else "") + TODO
    S.append(sec("model", 7, "Interaktiv model", model))
    S.append(sec("xatolar", 8, "Tipik xato tushunchalar", TODO))
    S.append(sec("test", 9, "O‘z-o‘zini tekshirish testi", TODO))
    rel = ("<h3>Bog‘liq laboratoriya ishi</h3>" + ul([f'<a href="lab{b["n"]}.html">{b["n"]}-laboratoriya ishi. {b["title"]}</a>' for b in labs])) if labs else ""
    S.append(sec("vazifa", 10, "Uyga vazifa va loyiha", TODO + rel))
    S.append(f'<section class="doc-sec teacher-note" id="oqituvchi"><h2>O‘qituvchi uchun: 45 daqiqalik dars rejasi (5E modeli)</h2>{table(["Vaqt", "Bosqich", "Faoliyat"], [["0–5", "Qiziqtirish (Engage)", "3-bo‘lim: muammoli savol, o‘quvchilar taxminini yozib olish"], ["5–15", "Izlanish (Explore)", "7-bo‘lim: model yoki oddiy tajriba, guruhda kuzatish"], ["15–27", "Tushuntirish (Explain)", "4-bo‘lim: asosiy tushuncha va formula, birliklar"], ["27–38", "Chuqurlashtirish (Elaborate)", "5–6-bo‘limlar: hayotiy misol va masala yechish"], ["38–45", "Baholash (Evaluate)", "9-bo‘lim: qisqa test, uyga vazifa"]])}</section>')
    prev = (f"mavzu{n-1}.html", f"{n-1}-mavzu") if n > 1 else ("annotatsiya.html", "Darslik haqida")
    nxt = (f"mavzu{n+1}.html", f"{n+1}-mavzu") if n < NT else ("laboratoriya.html", "Laboratoriya ishlariga kirish")
    chips = [("c", f"{n}-mavzu"), ("", "1 dars soati (45 daqiqa)"), ("v", f"{r} bob. {bname}")]
    body = head(f"{n}-mavzu: {strip_tags(t['title'])}", strip_tags(t["goal"])[:160]) + header("index.html#mavzular") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("index.html#mavzular", "Mavzular"), ("", f"{n}-mavzu")], f"{r} bob · {n}-mavzu", t["title"], "", chips, read="maqsad,tushunchalar,nazariya") + \
        f'<div class="container" style="padding-top:1rem"><div class="chips">{std_chips(t["std"])}</div></div>' + doc(toc, S, pager(prev, nxt)) + "</main>" + footer()
    write(f"mavzu{n}.html", body)


# ---------------- Laboratoriya sahifalari ----------------
SAFETY = ["Ishni faqat o‘qituvchi ruxsati bilan boshlang, asboblarni ehtiyotkorlik bilan ishlating.", "Yuklar va sharchalarni stol chetidan uzoqroq qo‘ying: tushib ketib oyoqqa zarar yetkazmasin.", "Prujina va dinamometrni ruxsat etilgan chegaradan ortiq cho‘zmang.", "Ish tugagach, asboblarni joyiga qaytaring va ish joyini tartibga keltiring."]


def lab_page(b):
    n = b["n"]
    toc = [("maqsad", "Ishning maqsadi"), ("jihoz", "Asbob va jihozlar"), ("nazariy", "Nazariy asos"), ("gipoteza", "Gipoteza"), ("tartib", "Bajarish tartibi"),
           ("jadval", "O‘lchash jadvali"), ("hisob", "Hisoblash va xatolik"), ("model", "Virtual tajriba"), ("xulosa", "Xulosa va savollar"), ("xavfsizlik", "Xavfsizlik"), ("baho", "Baholash mezonlari")]
    t = TOPIC[b["after"]]
    S = [sec("maqsad", 1, "Ishning maqsadi", f'<p>{b["goal"]}</p><p class="muted">Nazariy asos: <a href="mavzu{t["n"]}.html">{t["n"]}-mavzu. {t["title"]}</a>. Xalqaro standart: {", ".join(f"<b>{c}</b>" for c in b["std"])}. Hajmi: 1 dars soati.</p><div class="callout info"><b>Tayyorgarlik</b>Darsdan oldin nazariy asosni o‘qing va o‘lchash jadvalini daftarga chizib keling. O‘lchash qoidalari: <a href="laboratoriya.html">laboratoriya ishlariga kirish</a>.</div>'),
         sec("jihoz", 2, "Asbob va jihozlar", ul(b["equip"])),
         sec("nazariy", 3, "Nazariy asos", TODO),
         sec("gipoteza", 4, "Gipoteza (taxmin)", '<p>Tajribadan oldin natija qanday bo‘lishini taxmin qiling va daftaringizga yozing. Tajribadan so‘ng taxminingizni natija bilan solishtiring.</p>'),
         sec("tartib", 5, "Ishni bajarish tartibi", TODO),
         sec("jadval", 6, "O‘lchash natijalari jadvali", TODO),
         sec("hisob", 7, "Natijalarni hisoblash va xatolikni baholash", TODO),
         sec("model", 8, "Virtual tajriba", (phet_list(t["phet"]) if t["phet"] else "") + TODO),
         sec("xulosa", 9, "Xulosa va nazorat savollari", TODO),
         sec("xavfsizlik", 10, "Xavfsizlik qoidalari", ul(SAFETY)),
         sec("baho", 11, "Baholash mezonlari", table(["Mezon", "Ball"], [["Tajriba to‘g‘ri va xavfsiz bajarilgan", "2"], ["O‘lchash jadvali to‘liq va birliklari bilan", "1"], ["Hisoblash va xatolik to‘g‘ri", "1"], ["Xulosa gipoteza bilan solishtirilgan", "1"], ["Jami", "5"]]))]
    prev = (f"lab{n-1}.html", f"{n-1}-laboratoriya") if n > 1 else ("laboratoriya.html", "Laboratoriyaga kirish")
    nxt = (f"lab{n+1}.html", f"{n+1}-laboratoriya") if n < len(LABS) else ("standartlar.html", "Xalqaro standartlar")
    chips = [("c", f"L{n}"), ("", "1 dars soati"), ("a", f"{t['n']}-mavzudan keyin")]
    body = head(f"{n}-laboratoriya ishi: {strip_tags(b['title'])}", strip_tags(b["goal"])[:160]) + header("index.html#laboratoriya") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("index.html#laboratoriya", "Laboratoriya"), ("", f"L{n}")], f"{n}-laboratoriya ishi", b["title"], "", chips, read="maqsad,jihoz,gipoteza") + \
        doc(toc, S, pager(prev, nxt)) + "</main>" + footer()
    write(f"lab{n}.html", body)


def lab_intro_page():
    secs = [("olchash", "Fizik kattaliklarni o‘lchash", "<p>Har qanday o‘lchash natijasi son va birlikdan iborat: masalan, \\(l = 25{,}4\\) sm. Asbobning eng kichik bo‘linma qiymatini aniqlang va o‘lchashni bir necha marta takrorlang.</p>"),
            ("xatolik", "O‘lchash xatoligi", "<p>Asbob xatoligi odatda eng kichik bo‘linma qiymatining yarmiga teng. Bir necha o‘lchashdan o‘rtacha qiymat olinadi: \\(\\bar x = (x_1+x_2+\\dots+x_n)/n\\). Natija \\(x=\\bar x\\pm\\Delta x\\) ko‘rinishida yoziladi.</p>"),
            ("grafik", "Jadval va grafik", "<p>O‘lchashlar jadvalga birliklari bilan yoziladi. Grafikda mustaqil kattalik gorizontal o‘qqa, bog‘liq kattalik vertikal o‘qqa qo‘yiladi.</p>"),
            ("hisobot", "Hisobot tuzilishi", ul(["Ish nomi va maqsadi", "Gipoteza (taxmin)", "Asbob va jihozlar", "O‘lchash jadvali", "Hisoblash va xatolik", "Xulosa: gipoteza tasdiqlandimi?"], True)),
            ("xavfsizlik", "Xavfsizlik qoidalari", ul(SAFETY))]
    toc = [(a, b) for a, b, _ in secs]
    S = [sec(a, k + 1, b, c) for k, (a, b, c) in enumerate(secs)]
    S.append(sec("ishlar", len(S) + 1, "Laboratoriya ishlari ro‘yxati", ul([f'<a href="lab{b["n"]}.html">{b["n"]}-laboratoriya ishi. {b["title"]}</a>' for b in LABS], True)))
    toc.append(("ishlar", "Ishlar ro‘yxati"))
    body = head("Laboratoriya ishlariga kirish", "O‘lchash, xatolik, hisobot va xavfsizlik qoidalari") + header("index.html#laboratoriya") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("index.html#laboratoriya", "Laboratoriya"), ("", "Kirish")], "Laboratoriya ishlari", "Laboratoriya ishlariga kirish: o‘lchash va xavfsizlik", "Tajribani rejalashtirish, o‘lchash, natijani jadval va grafikda ko‘rsatish hamda hisobot yozish.", [("c", f"{len(LABS)} ta ish"), ("g", "Ilmiy izlanish ko‘nikmalari")], read="olchash,xatolik") + \
        doc(toc, S, pager((f"mavzu{NT}.html", f"{NT}-mavzu"), ("lab1.html", "1-laboratoriya ishi"))) + "</main>" + footer()
    write("laboratoriya.html", body)


# ---------------- Yillik reja ----------------
def reja_rows():
    rows = []
    for i, (k, v) in enumerate(REJA, 1):
        if k == "m":
            rows.append([str(i), f'<a href="mavzu{v}.html">{v}-mavzu. {TOPIC[v]["title"]}</a>'])
        elif k == "l":
            rows.append([str(i), f'<a href="lab{v}.html"><b>{v}-laboratoriya ishi.</b> {LAB[v]["title"]}</a>'])
        elif k == "n":
            rows.append([str(i), f"<b>{v}-nazorat ishi</b>"])
        elif k == "q":
            rows.append([str(i), "Masalalar yechish"])
        else:
            rows.append([str(i), v])
    return rows


# ---------------- Bosh sahifa ----------------
_IC = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
FEAT_IC = {
    "lec": _IC + '<path d="M24 7 41 14.5 24 22 7 14.5Z"/><path d="M7 14.5V19L24 26.5 41 19v-4.5"/><path d="M7 23.5V28L24 35.5 41 28v-4.5"/><path d="M7 32.5V37L24 44.5 41 37v-4.5"/></svg>',
    "lab": _IC + '<path d="M18 6h12M20.5 6v13L9.6 37.4A3.8 3.8 0 0 0 12.9 43h22.2a3.8 3.8 0 0 0 3.3-5.6L27.5 19V6"/><path d="M13.6 31h20.8"/><circle cx="20" cy="36.6" r="1.7" fill="currentColor" stroke="none"/><circle cx="27.6" cy="35" r="1.3" fill="currentColor" stroke="none"/><circle cx="24.4" cy="39.7" r="1.1" fill="currentColor" stroke="none"/></svg>',
    "mt": _IC + '<rect x="9" y="6" width="30" height="37" rx="4.5"/><path d="M15.5 16.5l2.6 2.6 4.6-5M27 16.5h6"/><path d="M15.5 26.5l2.6 2.6 4.6-5M27 26.5h6"/><path d="M16 36h17"/></svg>',
    "sim": _IC + '<rect x="4.5" y="7" width="39" height="27" rx="3.5"/><path d="M17 42h14M24 34v8"/><path d="M10 21c2.5 0 3.2-7 6.4-7s3.9 14 7.6 14 4.4-14 7.6-14 3.6 7 6.4 7"/></svg>',
}
JSONLD_BOOK = '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "Book", "name": "Fizika 7: interaktiv elektron darslik", "bookFormat": "https://schema.org/EBook", "inLanguage": "uz", "author": {"@type": "Person", "name": "Meliqo‘ziyev D.J."}, "datePublished": "2026", "educationalLevel": "7-sinf, umumiy o‘rta ta’lim", "learningResourceType": "Elektron darslik", "about": "Fizika, mexanika", "isAccessibleForFree": true, "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/", "url": "https://dadaxon82.github.io/7-Fizika/", "accessMode": ["textual", "visual", "auditory"]}</script>\n'


def index_page():
    nq = sum(1 for k, _ in REJA if k == "n")
    mods = ""
    for r, name, a, z, d in BOBLAR:
        cards = "".join(card_link(f"mavzu{t['n']}.html", f"{t['n']}-mavzu", t["title"], strip_tags(t["goal"])) for t in T if a <= t["n"] <= z)
        mods += f'<h3 class="mod-h" style="margin:1.6rem 0 .4rem">{r} bob. {name} <span class="muted" style="font-weight:500;font-size:.9rem">· {a}–{z}-mavzular</span></h3><p class="muted" style="margin:0 0 .8rem">{d}</p><div class="grid grid-3">{cards}</div>'
    lab_cards = card_link("laboratoriya.html", "Kirish", "O‘lchash, xatolik va xavfsizlik", "Laboratoriya ishlaridan oldin o‘qiladi: o‘lchash, jadval, grafik, hisobot.")
    lab_cards += "".join(card_link(f"lab{b['n']}.html", f"L{b['n']}", b["title"], f"{b['after']}-mavzudan keyin · 1 soat") for b in LABS)
    steps = [("1", "Qiziqtirish", "Muammoli savol va kundalik hayotdan misol: o‘quvchi avval o‘z taxminini aytadi."), ("2", "Izlanish", "Interaktiv model yoki oddiy uy tajribasi: kuzatish va o‘lchash."), ("3", "Tushuntirish", "Asosiy tushuncha, qonun va formula; SI birliklari."), ("4", "Qo‘llash", "Ishlangan misollar, hayotiy masalalar va tipik xatolar tahlili."), ("5", "Laboratoriya", "Gipoteza, o‘lchash, jadval, grafik va xulosa — ilmiy izlanish ko‘nikmasi."), ("6", "Baholash", "O‘z-o‘zini tekshirish testi, uyga vazifa va kichik loyiha.")]
    st = "".join(f'<article class="card"><span class="badge">QADAM {a}</span><h3>{b}</h3><p class="muted">{c}</p></article>' for a, b, c in steps)
    feats = [("lec", "#mavzular", "01", f"{NT} ta mavzu", f"{len(BOBLAR)} bob: kinematika, dinamika, tortishish va ishqalanish, saqlanish qonunlari."),
             ("lab", "#laboratoriya", "02", f"{len(LABS)} ta laboratoriya ishi", "Gipoteza, o‘lchash, xatolik, xulosa va virtual tajriba."),
             ("mt", "#reja", "03", f"{len(REJA)} soatlik yillik reja", f"Haftasiga 2 soat: mavzular, masalalar yechish va {nq} ta nazorat ishi."),
             ("sim", "standartlar.html", "04", "Xalqaro standartlar", "Har bir mavzu NGSS, Cambridge va PISA talablariga bog‘langan.")]
    fc = "".join(f'<a class="card feat" href="{h}"><span class="feat-ic">{FEAT_IC[i]}</span><div class="feat-head"><div class="feat-n">{n}</div><h3>{t}</h3></div><p>{d}</p></a>' for i, h, n, t, d in feats)
    html = head("Bosh sahifa", f"Fizika 7 — 7-sinf o‘quvchilari uchun xalqaro talablar asosidagi interaktiv elektron darslik: {NT} mavzu, {len(LABS)} laboratoriya ishi.", body_cls="home").replace("</head>", JSONLD_BOOK + "</head>", 1) + header() + f"""<main id="main">
<section class="hero-lab"><div class="hero-photo" aria-hidden="true"><img src="img/hero-lab.webp" alt="" width="882" height="392" fetchpriority="high"></div><div class="container"><div class="eyebrow">Fizika · 7-sinf · Umumiy o‘rta ta’lim · Mexanika</div><h1>Harakat, kuch va energiyani kashf eting.</h1></div></section>
<section class="intro"><div class="container"><p class="lead">7-sinf o‘quvchilari uchun xalqaro talablar asosida tuzilgan ochiq interaktiv elektron darslik: har bir mavzu savol bilan boshlanadi, modelda sinab ko‘riladi, hayotiy misollar bilan mustahkamlanadi va laboratoriya tajribasi bilan yakunlanadi. Matnlarni ovozli tinglash mumkin.</p>
<div class="grid grid-4 feat-cards">{fc}</div></div></section>
<section id="darslik" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Darslik haqida</div><h2>Annotatsiya, standartlar va laboratoriya</h2><p class="muted">Haftasiga 2 soat, yiliga {len(REJA)} soat. Darslik milliy o‘quv dasturi va xalqaro tabiiy fanlar standartlariga muvofiq tuzilgan.</p></div><div class="grid grid-3">
{card_link("annotatsiya.html", "Kirish", "Annotatsiya va darslik tuzilishi", "Darslik maqsadi, mavzu sahifasi tuzilishi, foydalanish yo‘riqnomasi va yillik reja.")}
{card_link("standartlar.html", "Standartlar", "Xalqaro talablarga muvofiqlik", "NGSS, Cambridge Lower Secondary Science va PISA bilan mavzular matritsasi.")}
{card_link("laboratoriya.html", "Laboratoriya", "Laboratoriya ishlariga kirish", "O‘lchash, xatolik, jadval va grafik, hisobot va xavfsizlik qoidalari.")}
</div></div></section>
<section id="model" class="section"><div class="container"><div class="section-head"><div class="eyebrow">O‘quv modeli · 5E</div><h2>Har bir mavzu bo‘yicha olti qadam</h2><p class="muted">Savol, izlanish, tushuntirish, qo‘llash, tajriba va baholash bitta o‘quv sikliga birlashtirilgan.</p></div><div class="grid grid-3">{st}</div></div></section>
<section id="mavzular" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Mavzular · {len(BOBLAR)} bob</div><h2>{NT} ta mavzu — mexanika asoslari</h2><p class="muted">Har bir mavzu sahifasida “Tinglash” tugmasi bor: matn o‘zbekcha ovozda o‘qiladi.</p></div>{mods}</div></section>
<section id="laboratoriya" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Laboratoriya ishlari</div><h2>{len(LABS)} ta laboratoriya ishi</h2><p class="muted">Har birida maqsad, jihozlar, gipoteza, bajarish tartibi, o‘lchash jadvali, xatolik hisobi, virtual tajriba va baholash mezonlari.</p></div><div class="grid grid-3">{lab_cards}</div></div></section>
<section id="reja" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Yillik reja · {len(REJA)} soat</div><h2>Taqvim-mavzu reja</h2><p class="muted">Haftasiga 2 soat. Masalalar yechish darslari va {nq} ta nazorat ishi o‘z o‘rnida ko‘rsatilgan.</p></div><details class="card"><summary><b>Rejani ochish</b></summary>{table(["Dars", "Mavzu"], reja_rows())}</details></div></section>
<section id="muallif" class="section"><div class="container"><div class="card author-card" style="grid-template-columns:260px minmax(0,1fr)"><img class="author-photo" src="img/muallif.webp" alt="Meliqo‘ziyev D.J. — muallif surati" width="293" height="219" loading="lazy" style="aspect-ratio:auto;object-fit:contain"><div class="author-info"><div class="eyebrow">Muallif</div><h2>{AUTHOR}</h2><p class="author-role">PhD, fizika o‘qituvchisi</p><p class="muted">«Umumiy fizika» interaktiv elektron darsligi muallifi.</p></div></div></div></section>
</main>""" + footer()
    write("index.html", html)


# ---------------- Annotatsiya va standartlar ----------------
def annot_page():
    secs = [
        ("maqsad", "Darslik maqsadi", "<p>Darslik 7-sinf o‘quvchilarida mexanik hodisalarni kuzatish, o‘lchash, tushuntirish va modellashtirish ko‘nikmalarini shakllantiradi. Mazmun milliy o‘quv dasturiga, o‘qitish usuli esa xalqaro tabiiy fanlar standartlariga (NGSS, Cambridge Lower Secondary Science, PISA) tayanadi.</p>"),
        ("tuzilma", "Darslik tuzilishi", table(["Bob", "Mavzular", "Mazmuni"], [[f"{r}", f"{a}–{z}", f"<b>{nm}</b>. {d}"] for r, nm, a, z, d in BOBLAR]) + f'<p class="muted">Jami: {NT} ta mavzu, {len(LABS)} ta laboratoriya ishi, {len(REJA)} soatlik yillik reja.</p>'),
        ("sahifa", "Mavzu sahifasi qanday tuzilgan", ul(["Maqsad va kutilayotgan natijalar (xalqaro standart kodi bilan)", "Tayanch tushunchalar", "Muammoli savol — o‘quvchini qiziqtirish", "Nazariy qism (formulalar, rasmlar, ovozli o‘qish)", "Kundalik hayotda va texnikada", "Ishlangan misollar", "Interaktiv model (PhET va darslik simulyatorlari)", "Tipik xato tushunchalar", "O‘z-o‘zini tekshirish testi", "Uyga vazifa va kichik loyiha", "O‘qituvchi uchun 45 daqiqalik dars rejasi (5E)"], True)),
        ("foydalanish", "Foydalanish yo‘riqnomasi", ul(["Sahifa yuqorisidagi “Tinglash” tugmasi matnni ovozli o‘qiydi.", "Kun / tun rejimi va UZ / RU / EN tillari sarlavhada.", "Darslik telefon, planshet va kompyuterda ishlaydi; internet faqat PhET modellari uchun kerak."])),
        ("adabiyot", "Adabiyotlar", ul([f"[{k}] {v}" for k, v in BASE_LIT.items()] + list(INTL.values()))),
    ]
    toc = [(a, b) for a, b, _ in secs]
    S = [sec(a, k + 1, b, c) for k, (a, b, c) in enumerate(secs)]
    body = head("Darslik haqida", "Fizika 7 elektron darsligi: maqsad, tuzilma va foydalanish yo‘riqnomasi") + header("annotatsiya.html") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("", "Darslik haqida")], "Annotatsiya", "Darslik haqida", "Fizika 7 — 7-sinf o‘quvchilari uchun interaktiv elektron darslik.", [("c", f"{NT} mavzu"), ("", f"{len(LABS)} laboratoriya"), ("v", f"{len(REJA)} soat")], read="maqsad,tuzilma") + \
        doc(toc, S, pager(None, ("mavzu1.html", "1-mavzu"))) + "</main>" + footer()
    write("annotatsiya.html", body)


def standards_page():
    rows = [[f'<a href="mavzu{t["n"]}.html">{t["n"]}. {t["title"]}</a>', std_chips(t["std"])] for t in T]
    lrows = [[f'<a href="lab{b["n"]}.html">L{b["n"]}. {b["title"]}</a>', std_chips(b["std"])] for b in LABS]
    secs = [
        ("ngss", "NGSS (AQSh) — kutilayotgan natijalar", table(["Kod", "Mazmuni"], [[f"<b>{k}</b>", v] for k, v in STD.items()])),
        ("cambridge", "Cambridge Lower Secondary Science", "<p>Mavzular «Physics: Forces and energy» yo‘nalishiga va «Thinking and Working Scientifically» (ilmiy fikrlash va ishlash) ko‘nikmalariga mos: savol qo‘yish, gipoteza, adolatli tajriba rejalashtirish, o‘lchash, natijani tahlil qilish va xulosa.</p>"),
        ("pisa", "PISA tabiiy fanlar savodxonligi", ul(["Hodisalarni ilmiy tushuntirish — har bir mavzuning «Nazariy qism» va «Kundalik hayotda» bo‘limlari", "Ilmiy tadqiqotni loyihalash va baholash — laboratoriya ishlari (gipoteza, tartib, xatolik)", "Ma’lumot va dalillarni ilmiy talqin qilish — grafiklar, jadvallar va testlar"])),
        ("matritsa", "Mavzular — standartlar matritsasi", table(["Mavzu", "Standart"], rows) + "<h3>Laboratoriya ishlari</h3>" + table(["Ish", "Standart"], lrows)),
    ]
    toc = [(a, b) for a, b, _ in secs]
    S = [sec(a, k + 1, b, c) for k, (a, b, c) in enumerate(secs)]
    body = head("Xalqaro standartlar", "Fizika 7 darsligining NGSS, Cambridge va PISA talablariga muvofiqligi") + header("standartlar.html") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("", "Xalqaro standartlar")], "Muvofiqlik", "Xalqaro talablarga muvofiqlik", "Har bir mavzu va laboratoriya ishi xalqaro tabiiy fanlar standartlariga bog‘langan.", [("g", "NGSS"), ("g", "Cambridge"), ("g", "PISA")]) + \
        doc(toc, S) + "</main>" + footer()
    write("standartlar.html", body)


def notfound():
    hash_fix = '''<script>document.querySelectorAll('a[href^="#"]').forEach(function(a){a.href=location.href.split('#')[0]+a.getAttribute('href');});</script>'''
    html = head("Sahifa topilmadi", "404").replace('<meta charset="UTF-8">', '<meta charset="UTF-8"><base href="/7-Fizika/">', 1) + header() + '<main id="main">' + hero([("index.html", "Bosh sahifa")], "404", "Sahifa topilmadi", "So‘ralgan sahifa mavjud emas yoki ko‘chirilgan. Bosh sahifaga qayting.", []) + "</main>" + hash_fix + footer()
    write("404.html", html)


if __name__ == "__main__":
    assert [t["n"] for t in T] == list(range(1, NT + 1)), "mavzular 1..N ketma-ket bo‘lishi kerak"
    assert len(REJA) == 68, f"yillik reja 68 soat bo‘lishi kerak: {len(REJA)}"
    assert sorted(v for k, v in REJA if k == "m") == list(range(1, NT + 1)), "har bir mavzu rejada bir marta"
    assert sorted(v for k, v in REJA if k == "l") == [b["n"] for b in LABS], "har bir laboratoriya rejada bir marta"
    for x in T + LABS:
        for c in x["std"]: assert c in STD, c
    for t in T:
        for k in t["phet"]: assert k in PHET, k
        topic_page(t)
    for b in LABS:
        assert b["after"] in TOPIC, b
        lab_page(b)
    lab_intro_page(); index_page(); annot_page(); standards_page(); notfound()
    print("OK:", NT, "mavzu,", len(LABS), "laboratoriya ishi ->", os.path.abspath(OUT))
