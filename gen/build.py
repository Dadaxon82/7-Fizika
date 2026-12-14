"""7-sinf fizika elektron darsligi sahifalarini generatsiya qilish:  python3 gen/build.py .
Dizayn va tuzilma: «Umumiy fizika» interaktiv elektron darsligi (github.com/Dadaxon82/Umumiy-fizika) asosida."""
import os, sys, re, json, random
sys.path.insert(0, os.path.dirname(__file__))
from common import *
from mavzular import CHORAKLAR, T, STD, REJA, PHET, SIMNAME
from tours import T as TOURS
from alifbo import html_to_new

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
TOPIC = {t["n"]: t for t in T}
LABS = [t for t in T if t.get("kind") == "lab"]
NT = len(T)
BSB_CHSB = [(q, b, c) for q, (b, c) in enumerate([(10, 17), (25, 31), (41, 51), (60, 67)], 1)]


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


def shuffled_quiz(items, seed):
    rnd = random.Random(seed); out = []
    for q, opts, a, ex in items:
        idx = list(range(len(opts))); rnd.shuffle(idx)
        out.append((q, [opts[i] for i in idx], idx.index(a), ex))
    return out


def pager(prev, nxt):
    p = card_link(prev[0], "← Oldingi", prev[1], "") if prev else "<span></span>"
    n = card_link(nxt[0], "Keyingi →", nxt[1], "").replace('class="card"', 'class="card next"') if nxt else "<span></span>"
    return f'<nav class="pager" aria-label="Sahifalar">{p}{n}</nav>'


def chorak_of(n):
    for c in CHORAKLAR:
        if c[2] <= n <= c[3]:
            return c


def std_chips(codes):
    return "".join(f'<span class="chip g" title="{STD[c]}">{c}</span>' for c in codes)


def phet_list(keys):
    return ul([f'<a href="https://phet.colorado.edu/uz/simulations/{PHET[k][1]}" target="_blank" rel="noopener"><span lang="en">{PHET[k][0]}</span></a> — PhET, Kolorado universiteti (o‘zbek tilida)' for k in keys])


def sim_block(sim, uid):
    steps = TOURS.get(sim, [])
    lis = "".join(f"<li data-set='{json.dumps(p)}'>{t}</li>" for p, t in steps)
    tour = (f'<div class="tour-bar"><button class="voice-btn" type="button" data-tour="tour-{uid}">{SPEAKER}<span>Ovozli namoyish</span></button>'
            f'<span class="muted" style="font-size:.82rem">Model o‘zi parametrlarni o‘zgartirib, natijani tushuntiradi; so‘ng boshqaruv sizga o‘tadi.</span></div>'
            f'<div class="tour-cap" aria-live="polite"></div><ol class="vh tour-steps" id="tour-{uid}">{lis}</ol>') if steps else ""
    return f'<div class="sim-wrap"><div class="sim-box" data-sim="{sim}"></div>{tour}</div>'


def model_html(t):
    sims = t.get("sim", [])
    h = "".join(f'<h3>{SIMNAME[s]}</h3>{sim_block(s, f"t{t["n"]}{k}")}' for k, s in enumerate(sims))
    if sims:
        h += '<p class="muted" style="font-size:.85rem">Avval natijani bashorat qiling, so‘ng parametrni o‘zgartirib tekshiring. Model o‘quv maqsadida soddalashtirilgan.</p>'
    if t["phet"]:
        h += "<h3>Virtual laboratoriya (PhET)</h3>" + phet_list(t["phet"])
    return h


def examples(ex):
    return "".join(f'<div class="example"><div class="ex-h">{k+1}-misol. {et}</div><div class="ex-b"><p><b>Shart.</b> {eg}</p><details><summary>Yechimni ko‘rsatish</summary><p>{es}</p></details></div></div>' for k, (et, eg, es) in enumerate(ex))


def sort_quiz(t):
    cats, items = t["sort"]
    return quiz([(f"«{it}» — qaysi guruhga kiradi?", cats, a, f"To‘g‘ri guruh: {cats[a]}.") for it, a in items], f"s{t['n']}")


def les_txt(t):
    L = t["les"]
    return f"{', '.join(map(str, L))}-dars{'lar' if len(L) > 1 else ''} · {len(L)} soat"


def nav_pair(n):
    prev = (f"mavzu{n-1}.html", f"{n-1}-mavzu") if n > 1 else ("annotatsiya.html", "Darslik haqida")
    nxt = (f"mavzu{n+1}.html", f"{n+1}-mavzu") if n < NT else ("nazorat.html", "BSB va CHSB")
    return prev, nxt


def page(t, toc, S, kind_badge):
    n = t["n"]
    r, cname, *_ = chorak_of(n)
    chips = [("c", f"{n}-mavzu"), ("", les_txt(t)), ("v", f"{r} chorak. {cname}")]
    read = "maqsad,savol,nazariya" if t.get("kind") != "lab" else "maqsad,nazariy,tartib"
    body = head(f"{n}-mavzu: {strip_tags(t['title'])}", strip_tags(t["goal"])[:160]) + header("index.html#mavzular") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("index.html#mavzular", "Mavzular"), ("", f"{n}-mavzu")], f"{r} chorak · {kind_badge}", t["title"], "", chips, read=read) + \
        f'<div class="container" style="padding-top:1rem"><div class="chips">{std_chips(t["std"])}</div></div>' + doc(toc, S, pager(*nav_pair(n))) + "</main>" + footer(sims=bool(t.get("sim")))
    write(f"mavzu{n}.html", body)


def numbered(parts):
    """parts: (id, toc nomi, sarlavha, html). Raqamlar va mundarija avtomatik."""
    toc = [(i, tn) for i, tn, _, _ in parts]
    S = [sec(i, k + 1, h, b) for k, (i, _, h, b) in enumerate(parts)]
    return toc, S


def goal_html(t):
    return f'<p>{t["goal"]}</p><h3>Darsdan so‘ng o‘quvchi:</h3>{ul(t["out"])}<p class="muted">Xalqaro standartlar: {"; ".join(f"<b>{c}</b> — {STD[c]}" for c in t["std"])}.</p>'


TEACHER = f'<section class="doc-sec teacher-note" id="oqituvchi"><h2>O‘qituvchi uchun: 45 daqiqalik dars rejasi (5E modeli)</h2>{table(["Vaqt", "Bosqich", "Faoliyat"], [["0–5", "Qiziqtirish (Engage)", "Muammoli savol: o‘quvchilar taxminini doskaga yozish"], ["5–15", "Izlanish (Explore)", "Interaktiv model, PhET yoki oddiy tajriba — juftlikda kuzatish"], ["15–27", "Tushuntirish (Explain)", "Nazariy qism: asosiy tushuncha, formula va birliklar"], ["27–38", "Chuqurlashtirish (Elaborate)", "Hayotiy misollar, ishlangan masalalar, saralash mashqi"], ["38–45", "Baholash (Evaluate)", "O‘z-o‘zini tekshirish testi, tipik xatolar muhokamasi, uyga vazifa"]])}<p class="muted">Ikki soatlik mavzularda 2-darsda masala yechish, mashq va test bajariladi.</p></section>'


# ---------------- Mavzu sahifalari ----------------
def topic_page(t):
    n = t["n"]
    parts = [("maqsad", "Maqsad va natijalar", "Maqsad va kutilayotgan natijalar", goal_html(t)),
             ("tushunchalar", "Tayanch tushunchalar", "Tayanch tushunchalar", '<div class="chips">' + "".join(f'<span class="chip c">{x}</span>' for x in t["terms"]) + "</div>"),
             ("savol", "Muammoli savol", "Muammoli savol", f'<div class="callout info"><b>O‘ylab ko‘ring</b>{t["savol"]}</div><p class="muted">Javobingizni daftarga yozing. Mavzu oxirida unga qaytib, tekshiring.</p>'),
             ("nazariya", "Nazariy qism", "Nazariy qism", "".join(f"<h3>{n}.{k+1}. {h}</h3>{b}" for k, (h, b) in enumerate(t["th"]))),
             ("hayot", "Kundalik hayotda", "Kundalik hayotda va texnikada", ul(t["hayot"])),
             ("misol", "Ishlangan misollar", "Ishlangan misollar", examples(t["ex"]) + '<div class="callout info"><b>Mustaqil tekshiring</b>Avval yechimni ochmasdan o‘zingiz yeching, so‘ng solishtiring. Birliklarni (XBS) tekshirishni unutmang.</div>')]
    m = model_html(t)
    if m:
        parts.append(("model", "Interaktiv model", "Interaktiv model", m))
    if t.get("sort"):
        parts.append(("saralash", "Saralash mashqi", "Mashq: guruhlarga ajrating", sort_quiz(t)))
    parts += [("xatolar", "Tipik xatolar", "Tipik xato tushunchalar", table(["Noto‘g‘ri tasavvur", "To‘g‘ri tushuncha"], t["xato"])),
              ("test", "O‘z-o‘zini tekshirish", f"O‘z-o‘zini tekshirish testi ({len(t['quiz'])} savol)", quiz(shuffled_quiz(t["quiz"], 700 + n), f"q{n}")),
              ("vazifa", "Uyga vazifa", "Uyga vazifa va loyiha", ul(t["vazifa"]))]
    toc, S = numbered(parts)
    toc.append(("oqituvchi", "O‘qituvchi uchun"))
    page(t, toc, S + [TEACHER], f"{n}-mavzu")


# ---------------- Laboratoriya va amaliy ishlar ----------------
SAFETY = ["Ishni faqat o‘qituvchi ruxsati bilan boshlang, asboblarni ehtiyotkorlik bilan ishlating.", "Yuklar va asboblarni stol chetidan uzoqroq qo‘ying.", "Prujina va dinamometrni ruxsat etilgan chegaradan ortiq cho‘zmang.", "Kechki kuzatishda kattalar hamrohligida, xavfsiz va yoritilgan joyda bo‘ling.", "Ish tugagach, asboblarni joyiga qaytaring va ish joyini tartibga keltiring."]
LAB_RUBRIC = table(["Mezon", "Ball"], [["Ish to‘g‘ri va xavfsiz bajarilgan", "2"], ["O‘lchash jadvali to‘liq, birliklari bilan", "1"], ["Hisoblash va xatolik to‘g‘ri", "1"], ["Xulosa gipoteza bilan solishtirilgan", "1"], ["<b>Jami</b>", "<b>5</b>"]])


def lab_page(t):
    parts = [("maqsad", "Ishning maqsadi", "Ishning maqsadi", goal_html(t) + '<div class="callout info"><b>Tayyorgarlik</b>Darsdan oldin nazariy asosni o‘qing va o‘lchash jadvalini daftarga chizib keling. O‘lchash qoidalari: <a href="laboratoriya.html">laboratoriya ishlariga kirish</a>.</div>'),
             ("jihoz", "Asbob va jihozlar", "Asbob va jihozlar", ul(t["equip"])),
             ("nazariy", "Nazariy asos", "Nazariy asos", "".join(b for _, b in t["th"])),
             ("gipoteza", "Gipoteza", "Gipoteza (taxmin)", f'<div class="callout info"><b>Gipoteza</b>{t["gipoteza"]}</div><p class="muted">Tajribadan oldin o‘z taxminingizni yozing, so‘ng natija bilan solishtiring.</p>'),
             ("tartib", "Bajarish tartibi", "Ishni bajarish tartibi", ul(t["steps"], True)),
             ("jadval", "O‘lchash jadvali", "O‘lchash natijalari jadvali", '<p class="muted">Quyida namunaviy natijalar. Hisobotda o‘zingiz o‘lchagan qiymatlarni yozing.</p>' + table(*t["table"])),
             ("hisob", "Hisoblash va xatolik", "Natijalarni hisoblash va xatolikni baholash", t["calc"])]
    m = model_html(t)
    if m:
        parts.append(("model", "Virtual tajriba", "Virtual tajriba (tayyorgarlik va tekshiruv uchun)", m + '<p class="muted" style="font-size:.85rem">Virtual model haqiqiy tajribaning o‘rnini bosmaydi.</p>'))
    parts += [("xulosa", "Nazorat savollari", "Xulosa va nazorat savollari", ul(t["questions"], True)),
              ("test", "O‘z-o‘zini tekshirish", "O‘z-o‘zini tekshirish", quiz(shuffled_quiz(t["quiz"], 700 + t["n"]), f"q{t['n']}")),
              ("xavfsizlik", "Xavfsizlik", "Xavfsizlik qoidalari", ul(SAFETY)),
              ("baho", "Baholash", "Hisobot va baholash mezonlari", LAB_RUBRIC),
              ("vazifa", "Uyga vazifa", "Uyga vazifa", ul(t["vazifa"]))]
    toc, S = numbered(parts)
    page(t, toc, S, "Laboratoriya / amaliy ish" if "Amaliy" in t["title"] else "Laboratoriya ishi")


def lab_intro_page():
    secs = [("olchash", "Fizik kattaliklarni o‘lchash", r"<p>Har qanday o‘lchash natijasi son va birlikdan iborat: masalan, \(l=25{,}4\) sm. Asbobning bo‘linish qiymatini aniqlang va o‘lchashni bir necha marta takrorlang.</p>"),
            ("xatolik", "O‘lchash xatoligi", r"<p>Asbob xatoligi odatda bo‘linish qiymatining yarmiga teng. Bir necha o‘lchashdan o‘rtacha qiymat olinadi: \(\bar x=(x_1+x_2+\dots+x_n)/n\). Natija \(x=\bar x\pm\Delta x\) ko‘rinishida yoziladi.</p>"),
            ("grafik", "Jadval va grafik", "<p>O‘lchashlar jadvalga birliklari bilan yoziladi. Grafikda mustaqil kattalik gorizontal o‘qqa, bog‘liq kattalik vertikal o‘qqa qo‘yiladi.</p>"),
            ("hisobot", "Hisobot tuzilishi", ul(["Ish nomi va maqsadi", "Gipoteza (taxmin)", "Asbob va jihozlar", "O‘lchash jadvali", "Hisoblash va xatolik", "Xulosa: gipoteza tasdiqlandimi?"], True)),
            ("xavfsizlik", "Xavfsizlik qoidalari", ul(SAFETY) + '<p class="muted">Batafsil: <a href="mavzu5.html">5-mavzu. Texnika xavfsizligi qoidalari</a>.</p>'),
            ("ishlar", "Laboratoriya va amaliy ishlar", ul([f'<a href="mavzu{b["n"]}.html">{b["title"]}</a> — {les_txt(b)}' for b in LABS], True))]
    toc, S = numbered([(a, b, b, c) for a, b, c in secs])
    body = head("Laboratoriya ishlariga kirish", "O‘lchash, xatolik, hisobot va xavfsizlik qoidalari") + header("index.html#laboratoriya") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("index.html#laboratoriya", "Laboratoriya"), ("", "Kirish")], "Laboratoriya va amaliy ishlar", "Laboratoriya ishlariga kirish: o‘lchash va xavfsizlik", "Tajribani rejalashtirish, o‘lchash, natijani jadval va grafikda ko‘rsatish hamda hisobot yozish.", [("c", f"{len(LABS)} ta ish"), ("g", "Ilmiy izlanish ko‘nikmalari")], read="olchash,xatolik") + \
        doc(toc, S, pager(("index.html#laboratoriya", "Bosh sahifa"), (f"mavzu{LABS[0]['n']}.html", LABS[0]["title"]))) + "</main>" + footer()
    write("laboratoriya.html", body)


# ---------------- BSB va CHSB ----------------
def assess_quiz(q, lesson, picks, seed):
    _, _, a, z, _ = CHORAKLAR[q - 1]
    items = [t["quiz"][i] for t in T if a <= t["n"] <= z and max(t["les"]) < lesson for i in picks if i < len(t["quiz"])]
    return shuffled_quiz(items[:12], seed), [t for t in T if a <= t["n"] <= z and max(t["les"]) < lesson]


def nazorat_page():
    parts = [("haqida", "BSB va CHSB nima?", "BSB va CHSB nima?", "<p><b>BSB</b> — bo‘lim bo‘yicha summativ baholash, <b>CHSB</b> — chorak bo‘yicha summativ baholash. Har chorakda bittadan BSB va CHSB o‘tkaziladi (jami 8 ta). Quyidagi testlar tayyorgarlik uchun: mavzular testlaridan tanlangan, javob variantlari aralashtirilgan. Rasmiy nazorat ishi o‘qituvchi tomonidan o‘tkaziladi.</p>" +
              table(["Chorak", "BSB", "CHSB"], [[f"{r}", f"{b}-dars", f"{c}-dars"] for (r, *_), (_, b, c) in zip(CHORAKLAR, BSB_CHSB)]))]
    for q, b, c in BSB_CHSB:
        for kind, lesson, picks, nm in (("bsb", b, (1, 3), "BSB"), ("chsb", c, (0, 2, 4), "CHSB")):
            items, tops = assess_quiz(q, lesson, picks, 900 + lesson)
            cover = ", ".join(f'<a href="mavzu{t["n"]}.html">{t["n"]}</a>' for t in tops)
            parts.append((f"{kind}{q}", f"{CHORAKLAR[q-1][0]} chorak · {nm}", f"{CHORAKLAR[q-1][0]} chorak · {nm} ({lesson}-dars)", f'<p class="muted">Qamrab olingan mavzular: {cover}. Savollar: {len(items)} ta.</p>' + quiz(items, f"{kind}{q}")))
    toc, S = numbered(parts)
    body = head("BSB va CHSB", "7-sinf fizika: bo‘lim va chorak bo‘yicha summativ baholashga tayyorgarlik testlari") + header("nazorat.html") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("", "BSB va CHSB")], "Summativ baholash", "BSB va CHSB: tayyorgarlik testlari", "Har chorak uchun bo‘lim va chorak bo‘yicha summativ baholashga tayyorlanish.", [("c", "8 ta nazorat"), ("", "4 chorak")]) + \
        doc(toc, S, pager((f"mavzu{NT}.html", f"{NT}-mavzu"), ("standartlar.html", "Xalqaro standartlar"))) + "</main>" + footer()
    write("nazorat.html", body)


# ---------------- Yillik reja ----------------
def reja_rows():
    rows = []
    for i, (k, v) in enumerate(REJA, 1):
        if k == "m":
            t = TOPIC[v]
            label = f'<a href="mavzu{v}.html">{v}-mavzu. {t["title"]}</a>'
            rows.append([str(i), f"<b>{label}</b>" if t.get("kind") == "lab" else label])
        elif k == "b":
            rows.append([str(i), f'<a href="nazorat.html#bsb{v}"><b>BSB</b> — {v}-chorak bo‘lim bo‘yicha summativ baholash</a>'])
        elif k == "c":
            rows.append([str(i), f'<a href="nazorat.html#chsb{v}"><b>CHSB</b> — {v}-chorak bo‘yicha summativ baholash</a>'])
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
JSONLD_BOOK = '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "Book", "name": "Fizika 7: interaktiv elektron darslik", "bookFormat": "https://schema.org/EBook", "inLanguage": "uz", "author": {"@type": "Person", "name": "Meliqo‘ziyev D.J."}, "datePublished": "2026", "educationalLevel": "7-sinf, umumiy o‘rta ta’lim", "learningResourceType": "Elektron darslik", "about": "Fizika, 7-sinf", "isAccessibleForFree": true, "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/", "url": "https://dadaxon82.github.io/7-Fizika/", "accessMode": ["textual", "visual", "auditory"]}</script>\n'


def index_page():
    nq = sum(len(t["quiz"]) for t in T)
    mods = ""
    for r, name, a, z, d in CHORAKLAR:
        cards = "".join(card_link(f"mavzu{t['n']}.html", f"{t['n']}-mavzu · {len(t['les'])} soat", t["title"], strip_tags(t["goal"])) for t in T if a <= t["n"] <= z)
        mods += f'<h3 class="mod-h" style="margin:1.6rem 0 .4rem">{r} chorak. {name} <span class="muted" style="font-weight:500;font-size:.9rem">· {a}–{z}-mavzular</span></h3><p class="muted" style="margin:0 0 .8rem">{d}</p><div class="grid grid-3">{cards}</div>'
    lab_cards = card_link("laboratoriya.html", "Kirish", "O‘lchash, xatolik va xavfsizlik", "Laboratoriya ishlaridan oldin o‘qiladi: o‘lchash, jadval, grafik, hisobot.")
    lab_cards += "".join(card_link(f"mavzu{b['n']}.html", f"{b['n']}-mavzu · {les_txt(b)}", b["title"], strip_tags(b["goal"])) for b in LABS)
    steps = [("1", "Qiziqtirish", "Muammoli savol va kundalik hayotdan misol: o‘quvchi avval o‘z taxminini aytadi."), ("2", "Izlanish", "Interaktiv model, PhET yoki oddiy uy tajribasi: kuzatish va o‘lchash."), ("3", "Tushuntirish", "Asosiy tushuncha, qonun va formula; XBS birliklari; ovozli o‘qish."), ("4", "Qo‘llash", "Ishlangan misollar, saralash mashqlari va tipik xatolar tahlili."), ("5", "Laboratoriya", "Gipoteza, o‘lchash, jadval, grafik va xulosa — ilmiy izlanish ko‘nikmasi."), ("6", "Baholash", "O‘z-o‘zini tekshirish testi, BSB/CHSB tayyorgarligi, uyga vazifa va loyiha.")]
    st = "".join(f'<article class="card"><span class="badge">QADAM {a}</span><h3>{b}</h3><p class="muted">{c}</p></article>' for a, b, c in steps)
    feats = [("lec", "#mavzular", "01", f"{NT} ta mavzu", "4 chorak: o‘lchashlar, harakat, kuch va energiya, koinot."),
             ("lab", "#laboratoriya", "02", f"{len(LABS)} ta laboratoriya va amaliy ish", "Gipoteza, o‘lchash, xatolik, xulosa va virtual tajriba."),
             ("mt", "nazorat.html", "03", f"{nq} ta test savoli", "Har mavzuda test, 8 ta BSB/CHSB tayyorgarlik testi."),
             ("sim", "standartlar.html", "04", "Xalqaro standartlar", "Har bir mavzu NGSS, Cambridge va PISA talablariga bog‘langan.")]
    fc = "".join(f'<a class="card feat" href="{h}"><span class="feat-ic">{FEAT_IC[i]}</span><div class="feat-head"><div class="feat-n">{n}</div><h3>{t}</h3></div><p>{d}</p></a>' for i, h, n, t, d in feats)
    html = head("Bosh sahifa", f"Fizika 7 — 7-sinf o‘quvchilari uchun xalqaro talablar asosidagi interaktiv elektron darslik: {NT} mavzu, {len(LABS)} laboratoriya va amaliy ish, BSB/CHSB.", body_cls="home").replace("</head>", JSONLD_BOOK + "</head>", 1) + header() + f"""<main id="main">
<section class="hero-lab"><div class="hero-photo" aria-hidden="true"><img src="img/hero-lab.webp" alt="" width="882" height="392" fetchpriority="high"></div><div class="container"><div class="eyebrow">Fizika · 7-sinf · 2026–2027 o‘quv yili · 68 soat</div><h1>O‘lchang, kuzating, olamni kashf eting.</h1></div></section>
<section class="intro"><div class="container"><p class="lead">7-sinf o‘quvchilari uchun xalqaro talablar asosida tuzilgan ochiq interaktiv elektron darslik: har bir mavzu savol bilan boshlanadi, modelda sinab ko‘riladi, hayotiy misollar bilan mustahkamlanadi va test bilan yakunlanadi. Matnlarni ovozli tinglash mumkin.</p>
<div class="grid grid-4 feat-cards">{fc}</div></div></section>
<section id="darslik" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Darslik haqida</div><h2>Annotatsiya, standartlar va baholash</h2><p class="muted">Haftasiga 2 soat, yiliga 68 soat. Darslik taqvim-mavzu rejasi va xalqaro tabiiy fanlar standartlariga muvofiq tuzilgan.</p></div><div class="grid grid-3">
{card_link("annotatsiya.html", "Kirish", "Annotatsiya va darslik tuzilishi", "Darslik maqsadi, mavzu sahifasi tuzilishi va foydalanish yo‘riqnomasi.")}
{card_link("standartlar.html", "Standartlar", "Xalqaro talablarga muvofiqlik", "NGSS, Cambridge Lower Secondary Science va PISA bilan mavzular matritsasi.")}
{card_link("nazorat.html", "Baholash", "BSB va CHSB tayyorgarligi", "Har chorak uchun bo‘lim va chorak bo‘yicha summativ baholash testlari.")}
</div></div></section>
<section id="model" class="section"><div class="container"><div class="section-head"><div class="eyebrow">O‘quv modeli · 5E</div><h2>Har bir mavzu bo‘yicha olti qadam</h2><p class="muted">Savol, izlanish, tushuntirish, qo‘llash, tajriba va baholash bitta o‘quv sikliga birlashtirilgan.</p></div><div class="grid grid-3">{st}</div></div></section>
<section id="mavzular" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Mavzular · 4 chorak</div><h2>{NT} ta mavzu</h2><p class="muted">Har bir mavzu sahifasida “Tinglash” tugmasi bor: matn o‘zbekcha ovozda o‘qiladi.</p></div>{mods}</div></section>
<section id="laboratoriya" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Laboratoriya va amaliy ishlar</div><h2>{len(LABS)} ta ish</h2><p class="muted">Har birida maqsad, jihozlar, gipoteza, bajarish tartibi, o‘lchash jadvali, xatolik hisobi va baholash mezonlari.</p></div><div class="grid grid-3">{lab_cards}</div></div></section>
<section id="simulyator" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Interaktiv model</div><h2>Harakat grafiklari</h2><p class="muted">Tezlik va vaqtni o‘zgartirib, yo‘l va tezlik grafiklarini kuzating (18-mavzu). Tekis harakat uchun tezlanishni nolga qo‘ying.</p></div>{sim_block("kinem", "home")}</div></section>
<section id="reja" class="section"><div class="container"><div class="section-head"><div class="eyebrow">Yillik reja · 68 soat</div><h2>Taqvim-mavzu reja</h2><p class="muted">Haftasiga 2 soat. 8 ta BSB/CHSB va xatolar ustida ishlash darslari o‘z o‘rnida ko‘rsatilgan.</p></div><details class="card"><summary><b>Rejani ochish</b></summary>{table(["Dars", "Mavzu"], reja_rows())}</details></div></section>
<section id="muallif" class="section"><div class="container"><div class="card author-card" style="grid-template-columns:260px minmax(0,1fr)"><img class="author-photo" src="img/muallif.webp" alt="Meliqo‘ziyev D.J. — muallif surati" width="293" height="219" loading="lazy" style="aspect-ratio:auto;object-fit:contain"><div class="author-info"><div class="eyebrow">Muallif</div><h2>{AUTHOR}</h2><p class="author-role">PhD, fizika o‘qituvchisi</p><p class="muted">«Umumiy fizika» interaktiv elektron darsligi muallifi.</p></div></div></div></section>
</main>""" + footer(sims=True)
    write("index.html", html)


# ---------------- Annotatsiya va standartlar ----------------
def annot_page():
    secs = [
        ("maqsad", "Darslik maqsadi", "<p>Darslik 7-sinf o‘quvchilarida tabiat hodisalarini kuzatish, o‘lchash, tushuntirish va modellashtirish ko‘nikmalarini shakllantiradi. Mazmun 2026–2027 o‘quv yili taqvim-mavzu rejasiga, o‘qitish usuli esa xalqaro tabiiy fanlar standartlariga (NGSS, Cambridge Lower Secondary Science, PISA) tayanadi.</p>"),
        ("tuzilma", "Darslik tuzilishi", table(["Chorak", "Mavzular", "Mazmuni"], [[f"{r}", f"{a}–{z}", f"<b>{nm}</b>. {d}"] for r, nm, a, z, d in CHORAKLAR]) + f'<p class="muted">Jami: {NT} ta mavzu (shundan {len(LABS)} tasi laboratoriya va amaliy ish), 8 ta BSB/CHSB, 68 soatlik yillik reja.</p>'),
        ("sahifa", "Mavzu sahifasi qanday tuzilgan", ul(["Maqsad va kutilayotgan natijalar (xalqaro standart kodi bilan)", "Tayanch tushunchalar", "Muammoli savol — o‘quvchini qiziqtirish", "Nazariy qism (formulalar, jadvallar, ovozli o‘qish)", "Kundalik hayotda va texnikada", "Ishlangan misollar (yechim yashirin)", "Interaktiv model va PhET virtual laboratoriyasi", "Saralash mashqi", "Tipik xato tushunchalar", "O‘z-o‘zini tekshirish testi", "Uyga vazifa va loyiha", "O‘qituvchi uchun 45 daqiqalik dars rejasi (5E)"], True)),
        ("foydalanish", "Foydalanish yo‘riqnomasi", ul(["Sahifa yuqorisidagi “Tinglash” tugmasi matnni ovozli o‘qiydi.", "Kun / tun rejimi va UZ / RU / EN tillari sarlavhada.", "Darslik telefon, planshet va kompyuterda ishlaydi; internet faqat PhET modellari uchun kerak."])),
        ("adabiyot", "Adabiyotlar", ul([f"[{k}] {v}" for k, v in BASE_LIT.items()] + list(INTL.values()))),
    ]
    toc, S = numbered([(a, b, b, c) for a, b, c in secs])
    body = head("Darslik haqida", "Fizika 7 elektron darsligi: maqsad, tuzilma va foydalanish yo‘riqnomasi") + header("annotatsiya.html") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("", "Darslik haqida")], "Annotatsiya", "Darslik haqida", "Fizika 7 — 7-sinf o‘quvchilari uchun interaktiv elektron darslik.", [("c", f"{NT} mavzu"), ("", f"{len(LABS)} laboratoriya va amaliy ish"), ("v", "68 soat")], read="maqsad,tuzilma") + \
        doc(toc, S, pager(None, ("mavzu1.html", "1-mavzu"))) + "</main>" + footer()
    write("annotatsiya.html", body)


def standards_page():
    rows = [[f'<a href="mavzu{t["n"]}.html">{t["n"]}. {t["title"]}</a>', std_chips(t["std"])] for t in T]
    secs = [
        ("ngss", "NGSS (AQSh) va XBS", table(["Kod", "Mazmuni"], [[f"<b>{k}</b>", v] for k, v in STD.items()])),
        ("cambridge", "Cambridge Lower Secondary Science", "<p>Mavzular «Physics: Forces and energy», «Earth and Space» yo‘nalishlariga va «Thinking and Working Scientifically» (ilmiy fikrlash va ishlash) ko‘nikmalariga mos: savol qo‘yish, gipoteza, adolatli tajriba rejalashtirish, o‘lchash, natijani tahlil qilish va xulosa.</p>"),
        ("pisa", "PISA tabiiy fanlar savodxonligi", ul(["Hodisalarni ilmiy tushuntirish — har bir mavzuning «Nazariy qism» va «Kundalik hayotda» bo‘limlari", "Ilmiy tadqiqotni loyihalash va baholash — laboratoriya ishlari (gipoteza, tartib, xatolik) va loyiha taqdimoti", "Ma’lumot va dalillarni ilmiy talqin qilish — grafiklar, jadvallar va testlar"])),
        ("matritsa", "Mavzular — standartlar matritsasi", table(["Mavzu", "Standart"], rows)),
    ]
    toc, S = numbered([(a, b, b, c) for a, b, c in secs])
    body = head("Xalqaro standartlar", "Fizika 7 darsligining NGSS, Cambridge va PISA talablariga muvofiqligi") + header("standartlar.html") + '<main id="main">' + \
        hero([("index.html", "Bosh sahifa"), ("", "Xalqaro standartlar")], "Muvofiqlik", "Xalqaro talablarga muvofiqlik", "Har bir mavzu va laboratoriya ishi xalqaro tabiiy fanlar standartlariga bog‘langan.", [("g", "NGSS"), ("g", "Cambridge"), ("g", "PISA")]) + \
        doc(toc, S) + "</main>" + footer()
    write("standartlar.html", body)


def notfound():
    hash_fix = '''<script>document.querySelectorAll('a[href^="#"]').forEach(function(a){a.href=location.href.split('#')[0]+a.getAttribute('href');});</script>'''
    html = head("Sahifa topilmadi", "404").replace('<meta charset="UTF-8">', '<meta charset="UTF-8"><base href="/7-Fizika/">', 1) + header() + '<main id="main">' + hero([("index.html", "Bosh sahifa")], "404", "Sahifa topilmadi", "So‘ralgan sahifa mavjud emas yoki ko‘chirilgan. Bosh sahifaga qayting.", []) + "</main>" + hash_fix + footer()
    write("404.html", html)


TOPIC_KEYS = {"n", "title", "les", "goal", "out", "terms", "std", "phet", "sim", "quiz", "vazifa", "th"}
LAB_KEYS = TOPIC_KEYS | {"equip", "gipoteza", "steps", "table", "calc", "questions"}
TEXT_KEYS = TOPIC_KEYS | {"savol", "hayot", "ex", "xato"}

if __name__ == "__main__":
    assert [t["n"] for t in T] == list(range(1, NT + 1)), "mavzular 1..N ketma-ket bo‘lishi kerak"
    assert len(REJA) == 68 and sorted(d for t in T for d in t["les"]) == sorted(set(d for t in T for d in t["les"])), "darslar takrorlanmasin, reja 68 soat"
    for t in T:
        need = LAB_KEYS if t.get("kind") == "lab" else TEXT_KEYS
        assert need <= t.keys(), f"{t['n']}-mavzu: {need - t.keys()} yetishmaydi"
        for c in t["std"]: assert c in STD, c
        for k in t["phet"]: assert k in PHET, k
        for s in t["sim"]: assert s in SIMNAME and s in TOURS, s
        for q, opts, a, ex in t["quiz"]: assert 0 <= a < len(opts), (t["n"], q)
        if t.get("sort"): assert all(0 <= a < len(t["sort"][0]) for _, a in t["sort"][1]), t["n"]
        (lab_page if t.get("kind") == "lab" else topic_page)(t)
    lab_intro_page(); index_page(); annot_page(); standards_page(); nazorat_page(); notfound()
    print("OK:", NT, "mavzu,", len(LABS), "laboratoriya/amaliy ish,", sum(len(t["quiz"]) for t in T), "test savoli ->", os.path.abspath(OUT))
