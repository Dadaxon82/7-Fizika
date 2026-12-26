"""Uch tilli matnni bir joyda yozish va takroriy qoliplarni avtomatik tarjima qilish.

L("o‘zbekcha", "русский", "English") — tarjimani ro‘yxatga oladi va o‘zbekchasini qaytaradi: mazmun fayllarida matn yonida
tarjimasi turadi, alohida *.tm.json shart emas. tarjima(uz, til) esa sahifadagi tayyor birlikni (yangi alifboda) quyidagi
tartibda tarjima qiladi: L ro‘yxati → tarjima xotirasi → son/formula (birliklar va o‘nli kasr belgisi) → QOLIP (old qism + ichki matn).
Topilmasa, eng ichki tarjimasiz bo‘lak YOQ to‘plamiga tushadi (i18n/src/_todo.json)."""
import re
from alifbo import html_to_new
from i18n import fnv, norm, Page

TAYYOR = ["2.1", "2.2", "2.3", "2.4", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "4.1", "4.2", "4.3", "5.1", "5.2", "5.3", "5.4", "5.5", "6.1", "6.2", "6.3", "6.4", "7.1", "7.2", "8.1", "8.2", "8.3", "8.4"]  # to‘liq uch tilli mavzular (1-bobdan tashqari)

REG, YOQ, TMX = {}, {}, None


def fix_math(html):
    f = lambda m: m.group(0).replace("<", "\\lt ")
    html = re.sub(r"\\\(.*?\\\)", f, html, flags=re.S)
    return re.sub(r"\$\$.*?\$\$", f, html, flags=re.S)


SCRIPT_RE = re.compile(r"(<script\b.*?</script>|<style\b.*?</style>)", re.S)


def esc_bare_lt(html):
    parts = SCRIPT_RE.split(html)
    return "".join(p if i % 2 else re.sub(r"<(?=[\s\d=])", "&lt;", p) for i, p in enumerate(parts))


def tayyor(html):
    return html_to_new(esc_bare_lt(fix_math(html)))


BLOK = re.compile(r"<(?:p|ul|ol|li|h[1-6]|div|table|figure|svg|section|button)\b")


def _birliklar(html):
    pg = Page("", tayyor(html if BLOK.search(html) else f"<p>{html}</p>")).mark()
    return [pg.units[e["data-i"]] for e in pg.soup.find_all(attrs={"data-i": True})] + [pg.units[x.split(":")[1]] for e in pg.soup.find_all(attrs={"data-ia": True}) for x in e["data-ia"].split()]


_AT = re.compile(r"<(\w+)((?:\s+[\w-]+=\"[^\"]*\")+)\s*(/?)>")


def kalit(s):
    """Solishtirish kaliti: yangi alifbo, teglar atributlari tartiblangan, chetdagi bo‘shliqlarsiz."""
    s = norm(html_to_new(s) if re.search("‘|[sc]h", s, re.I) else s)
    return _AT.sub(lambda m: f"<{m[1]} " + " ".join(sorted(re.findall(r'[\w-]+="[^"]*"', m[2]))) + f"{m[3]}>", s)


def L(uz, ru, en):
    """uz matnni qaytaradi; bir nechta blokdan iborat HTML bo‘lsa, birliklar tartib bo‘yicha juftlanadi (tuzilma uch tilda bir xil bo‘lsin)."""
    if BLOK.search(uz):
        a, b, c = _birliklar(uz), _birliklar(ru), _birliklar(en)
        assert len(a) == len(b) == len(c), ("L: bloklar soni mos emas", len(a), len(b), len(c), uz[:90])
    else:
        a, b, c = _birliklar(uz), [norm(ru)], [norm(en)]
        a = a or [norm(tayyor(uz))]
    for k, r, e in zip(map(kalit, a), b, c):
        if k in REG:
            assert REG[k] == (r, e) or sof(k), ("L: bir xil matnga ikki xil tarjima", k[:90], REG[k], (r, e))
            continue
        REG[k] = (r, e)
    return uz


def jadval(yol):
    """uz⇥ru⇥en qatorlari (eski mavzu matnlarining tarjimalari)."""
    with open(yol, encoding="utf-8") as f:
        for q in f:
            if q.strip():
                u, r, e = q.rstrip("\n").split("\t"); REG.setdefault(kalit(u), (r, e))


BIR = {"km/h": "км/ч", "m/s²": "м/с²", "km/s²": "км/с²", "m/s": "м/с", "km/s": "км/с", "cm/s": "см/с", "cm/s²": "см/с²", "mm/s": "мм/с", "kg/m³": "кг/м³", "g/cm³": "г/см³", "kg·m/s": "кг·м/с", "kg·m/s²": "кг·м/с²",
       "km": "км", "cm": "см", "mm": "мм", "dm": "дм", "kg": "кг", "mg": "мг", "min": "мин", "ms": "мс", "N·m": "Н·м", "N·s": "Н·с", "N·cm": "Н·см", "N/kg": "Н/кг", "N/m²": "Н/м²", "N/cm²": "Н/см²", "N/mm²": "Н/мм²", "N/m": "Н/м", "N/cm": "Н/см", "N/mm": "Н/мм",
       "kN": "кН", "MN": "МН", "kJ": "кДж", "MJ": "МДж", "GJ": "ГДж", "TJ": "ТДж", "kW·h": "кВт·ч", "kWh": "кВт·ч", "GW": "ГВт", "MW": "МВт", "kW": "кВт", "mW": "мВт", "W/m²": "Вт/м²", "J/s": "Дж/с", "MPa": "МПа", "kPa": "кПа", "Pa": "Па", "Hz": "Гц",
       "m²": "м²", "m³": "м³", "cm²": "см²", "cm³": "см³", "dm³": "дм³", "mm²": "мм²", "ml": "мл", "m": "м", "s": "с", "h": "ч", "g": "г", "t": "т", "N": "Н", "J": "Дж", "W": "Вт", "l": "л", "s²": "с²", "°C": "°C", "K": "К"}
_B = "|".join(re.escape(x) for x in sorted(BIR, key=len, reverse=True))
_BR = re.compile(rf"(?<=[\d⁰¹²³⁴⁵⁶⁷⁸⁹])(\s*(?:\)\s*)?)({_B})(?![\w²³/·°])")
_BT = re.compile(r"\\text\{([^}]*)\}")
_MATH = re.compile(r"\\\(.*?\\\)|\$\$.*?\$\$", re.S)


def birlik(s, til):
    """Son va birliklarni tilga moslash: RU — кирилл birlik; EN — o‘nli nuqta, bo‘lish «÷»."""
    if til == "ru":
        s = _BT.sub(lambda m: "\\text{" + re.sub(rf"^(\s*)({_B})(\s*)$", lambda q: q[1] + BIR[q[2]] + q[3], m[1]) + "}", s)
        s = re.sub(rf"^(\S{{1,6}}, |\()({_B})(\)?)$", lambda m: m[1] + BIR[m[2]] + m[3], s)
        return _BR.sub(lambda m: m[1] + BIR[m[2]], s)
    s = re.sub(r"(?<=\d)\{,\}(?=\d)", ".", s)
    s = re.sub(r"(?<=\d),(?=\d)", ".", s)
    return re.sub(r"(?<=[\d\w)²³%]) : (?=[\d(\w½])", " ÷ ", s)


def sof(s):
    """Ichida tarjima talab qiladigan so‘z yo‘qmi: faqat son, belgi, birlik, bir harfli kattaliklar."""
    t = re.sub(r"<[^>]+>|&\w+;|[⁰-₟¹²³]", " ", s)
    t = _BT.sub(lambda m: " " + m[1] + " ", t)
    t = re.sub(r"\\[a-zA-Z]+", " ", t)
    t = re.sub(rf"(?<![^\W\d])(?:{_B})(?![^\W\d])", " ", t)
    return not re.search(r"[^\W\d_]{2,}", re.sub(r"\b(?:Δ?[A-Za-zΔρ]|v₀|Δ[a-zA-Z]|SI|Ek|Ep|PISA|UDL|Core|Supplement|Mpc|vt|at|mg|mgh|mv|ma|Vρ|gh|ph|pV|pA|Fd|Fs|Fx|Ft|Pt|kx|ut|as|ρgh|ρV|lt|ln|sin|cos|tg|arctg|tan)\b", " ", t)) or re.fullmatch(r"[\sA-Z0-9\-–.]*", t) is not None


# (o‘zbekcha qolip — yangi alifboda, {} = ichki matn; ruscha; inglizcha)
QOLIP = [(re.compile("^" + "(.+?)".join(re.escape(norm(html_to_new(x))) for x in uz.split("{}")) + "$", re.S), ru, en) for uz, ru, en in [
    ("Interaktiv model: {} (3D)", "Интерактивная модель: {} (3D)", "Interactive model: {} (3D)"),
    ("Interaktiv model: {} (3D) — Fizika 7", "Интерактивная модель: {} (3D) — Физика 7", "Interactive model: {} (3D) — Physics 7"),
    ("<b>Berilganlarni yozing.</b> {}", "<b>Запишите, что дано.</b> {}", "<b>Write down what is given.</b> {}"),
    ("<b>Nimani topish kerak.</b> {}", "<b>Что нужно найти.</b> {}", "<b>What you need to find.</b> {}"),
    ("<b>Birliklarni tekshiring (SI).</b> {}", "<b>Проверьте единицы (СИ).</b> {}", "<b>Check the units (SI).</b> {}"),
    ("<b>Qonun yoki formulani tanlang.</b> {}", "<b>Выберите закон или формулу.</b> {}", "<b>Choose the law or formula.</b> {}"),
    ("<b>Noma’lumni ifodalang.</b> {}", "<b>Выразите неизвестное.</b> {}", "<b>Make the unknown the subject.</b> {}"),
    ("<b>Sonlarni birliklari bilan qo‘ying.</b> {}", "<b>Подставьте числа с единицами.</b> {}", "<b>Substitute the numbers with their units.</b> {}"),
    ("<b>Hisoblang va yaxlitlang.</b> Javob: <b>{}</b>", "<b>Вычислите и округлите.</b> Ответ: <b>{}</b>", "<b>Calculate and round.</b> Answer: <b>{}</b>"),
    ("<b>Hisoblang va yaxlitlang.</b> {}", "<b>Вычислите и округлите.</b> {}", "<b>Calculate and round.</b> {}"),
    ("<b>Javobni tekshiring.</b> {}", "<b>Проверьте ответ.</b> {}", "<b>Check the answer.</b> {}"),
    ("Avval nima berilganini va nima topilishini aniqlang: topish kerak — {}.", "Сначала определите, что дано и что нужно найти: найти нужно — {}.", "First decide what is given and what you need to find: you need — {}."),
    ("Kerakli bog‘lanish: {}.", "Нужная связь: {}.", "The relationship you need: {}."),
    ("Sonlarni qo‘ying: {} = …", "Подставьте числа: {} = …", "Put in the numbers: {} = …"),
    ("To‘g‘ri javob: <b>{}</b>. {}", "Правильный ответ: <b>{}</b>. {}", "Correct answer: <b>{}</b>. {}"),
    ("{} — javob 1", "{} — ответ 1", "{} — answer 1"), ("{} — javob 2", "{} — ответ 2", "{} — answer 2"), ("{} — javob 3", "{} — ответ 3", "{} — answer 3"), ("{} — javob 4", "{} — ответ 4", "{} — answer 4"),
    ("{} — javob", "{} — ответ", "{} — answer"),
    ("son va birlik, masalan: 12,5 {}", "число и единица, например: 12,5 {}", "number and unit, for example: 12.5 {}"),
    ("son va birlik: … {}", "число и единица: … {}", "number and unit: … {}"),
    ("<b>Fikr:</b> «{}»", "<b>Утверждение:</b> «{}»", "<b>Statement:</b> “{}”"),
    ("Shart kitobdagi rasmga tayanadi ({}); kerakli ma’lumotlar shartga yozib qo‘yildi.", "Условие опирается на рисунок в книге ({}); нужные данные добавлены в условие.", "The question refers to a figure in the book ({}); the data you need are given in the text."),
    ("Mashq kitobi, {}-bet, {}", "Рабочая тетрадь, с. {}, {}", "Workbook, p. {}, {}"),
    ("Darslik, {}-bet, {}", "Учебник, с. {}, {}", "Textbook, p. {}, {}"), ("Darslik, {}-bet", "Учебник, с. {}", "Textbook, p. {}"),
    ("Mashq kitobi: {}", "Рабочая тетрадь: {}", "Workbook: {}"),
    ("{}-mashqlar ({}-betlar)", "упражнения {} (с. {})", "Exercises {} (pp. {})"), ("{}-mashq ({}-betlar)", "упражнение {} (с. {})", "Exercise {} (pp. {})"), ("{}-mashq ({}-bet)", "упражнение {} (с. {})", "Exercise {} (p. {})"),
    ("{}-mashq, {} ({}-betlar)", "упражнение {}, {} (с. {})", "Exercise {}, {} (pp. {})"), ("{}-mashq, {} ({}-bet)", "упражнение {}, {} (с. {})", "Exercise {}, {} (p. {})"),
    ("{}-mashq, {}", "упражнение {}, {}", "Exercise {}, {}"), ("{}-mashq", "упражнение {}", "Exercise {}"), ("{}-savollar", "вопросы {}", "Questions {}"), ("{}-savol", "вопрос {}", "Question {}"),
    ("Reja bandlari ({} ta) — 3D model bilan", "Пункты плана ({}) — с 3D-моделью", "Lesson steps ({}) with a 3D model"), ("Topshiriqlar ({} ta)", "Задания ({})", "Problems ({})"), ("{} ta topshiriq", "Заданий: {}", "{} problems"),
    ("Manba: darslik {}-bet; mashq kitobi — {}. Tushuntirishlar o‘z so‘zlarimiz bilan yozilgan.", "Источник: учебник, с. {}; рабочая тетрадь — {}. Объяснения написаны своими словами.", "Source: textbook p. {}; workbook — {}. Explanations are in our own words."),
    ("{}-mashq: tayanch tushunchalar, asosiy formulalar, eslatma", "Упражнение {}: понятия, основные формулы, памятка", "Exercise {}: key ideas, main formulas, reminders"),
    ("{}-masala yechish namunasi", "образец решения задачи {}", "worked example {}"), ("{}-rasm", "рис. {}", "Fig. {}"), ("Nazorat {}", "Проверка {}", "Exam-style question {}"),
    ("{}-mashq: tayanch tushunchalar, formulalar, eslatma →", "Упражнение {}: понятия, формулы, памятка →", "Exercise {}: key ideas, formulas, reminders →"),
    ("«{}» savoli bilan muammoli vaziyat; o‘quvchilar taxminini doskaga yozish.", "Проблемная ситуация с вопросом «{}»; предположения учеников записываются на доске.", "Start with the question “{}”; write the pupils’ predictions on the board."),
    ("«{}» mavzusi bo‘yicha mashq: tayanch tushunchalar, asosiy formulalar va eslatmalar.", "Упражнение по теме «{}»: основные понятия, формулы и памятка.", "Practice for “{}”: key ideas, main formulas and reminders."),
    ("Bir xil birliklarda yozilgan. {}", "Записано в одинаковых единицах. {}", "Written in matching units. {}"),
    ("O‘quvchilar «Bugun nimani bilib oldim?» savoliga 1–2 gap yozadi. {}", "Ученики отвечают в 1–2 предложениях на вопрос «Что я сегодня узнал?». {}", "Pupils answer “What did I learn today?” in 1–2 sentences. {}"),
    ("{}-BOB · {}", "ГЛАВА {} · {}", "CHAPTER {} · {}"), ("{}-bob", "Глава {}", "Chapter {}"),
    ("{}-band: {}", "Пункт {}: {}", "Step {}: {}"),
    ("{}-mashq. {} — Fizika 7", "Упражнение {}. {} — Физика 7", "Exercise {}. {} — Physics 7"), ("{}-mashq. {}", "Упражнение {}. {}", "Exercise {}. {}"),
    ("{} — Fizika 7", "{} — Физика 7", "{} — Physics 7"),
    ("<b>Xavfsizlik</b>{}", "<b>Безопасность</b>{}", "<b>Safety</b>{}"), ("Mavzu: {}", "Тема: {}", "Topic: {}"), ("Mavzu {}", "Тема {}", "Topic {}"),
    ("3D LABORATORIYA · {}-BOB", "3D-ЛАБОРАТОРИЯ · ГЛАВА {}", "3D LAB · CHAPTER {}"), ("{} ta topshiriq · {} ta 3D laboratoriya", "Заданий: {} · 3D-лабораторий: {}", "{} problems · 3D labs: {}"),
    ("{}-BOB. {}", "ГЛАВА {}. {}", "CHAPTER {}. {}"), ("{}-bob. {}", "Глава {}. {}", "Chapter {}. {}"), ("darslik {}-betlar", "учебник, с. {}", "textbook pp. {}"), ("· {}-bet", "· с. {}", "· p. {}"),
    ("{} ta reja bandi (3D)", "Пунктов плана (3D): {}", "{} lesson steps (3D)"), ("{} ta laboratoriya", "Лабораторных работ: {}", "{} labs"), ("{} ta band", "Подпунктов: {}", "{} parts"), ("{}-masalalar", "задачи {}", "{} problems"),
    ("«{}»", "«{}»", "“{}”"),
]]
# boshidagi yorliq: «A) …», «<b>a)</b> …», «12. …», «3.4. …», «F7-…</span>1-band. …» va oxiridagi bezak
BOSH = [re.compile(r"^((?:[A-D]\)|\d+(?:\.\d+)?\.|<b>[a-z0-9ıöğşç]{1,2}\)</b>)\s+)(.+)$", re.S), re.compile(r"^(<b>)([^<]+)(</b>)$", re.S)]
REJA_H = re.compile(r'^(<span class="rid">[^<]*</span>)(\d+)-band\. (.+)$', re.S)
LVL = re.compile(r'^(\d+\.) (.+) <span class="lvl">([^<]+)</span>$', re.S)
LV = {"biliş": ("знание", "knowledge"), "qöllaş": ("применение", "application"), "tahlil": ("анализ", "analysis")}


ORAM = re.compile(r"^(<(a|b|strong|em|i|span|p|li)\b[^>]*>)((?:(?!</?\2\b).)+)(</\2>)$", re.S)  # butunlay bitta tegga o‘ralgan
JUFTLIK = re.compile(r"^(<(b|s)>)((?:(?!</?\2>).)+)(</\2>(?: — |: | ))(.+)$", re.S)
NUM = re.compile(r'^(<span class="(?:num|atag)">[^<]*</span>\s*)(.+)$', re.S)


GLOS = re.compile(r'^(<b>.+</b> — .+?)( <span class="muted">\((?:<a [^>]*>[\d.]+</a>(?:, )?)+\)</span>)$', re.S)
INDEKS = re.compile(r"^(.+?) — ((?:<a [^>]*>[\d.]+</a> \(\d+-bet\)(?:, )?)+)$", re.S)
ATAMA = {}


def atama(uz, til):
    """Tayanch tushuncha nomi: mavzu sahifasidagi «<b>atama</b> — ta’rif» tarjimasidan."""
    if not ATAMA:
        juft = [(u, r) for u, r in REG.items()] + [(kalit(e["uz"]), (e["ru"], e["en"])) for e in TMX.d.values() if e.get("uz") and e.get("ru") and e.get("en")]
        for u, r in juft:
            t = [re.match(r"<b>([^<]+)</b> — ", x) for x in (u, *r)]
            if all(t):
                ATAMA.setdefault(t[0][1].lower(), (t[1][1], t[2][1]))
    r = ATAMA.get(kalit(uz).lower())
    return r and r[0 if til == "ru" else 1]


def tarjima(uz, til, sahifa=None):
    i = 0 if til == "ru" else 1
    r = REG.get(kalit(uz))
    if r:
        return r[i]
    q = uz.strip()
    if q != uz and q:
        a = tarjima(q, til, sahifa); return a and uz[:len(uz) - len(uz.lstrip())] + a + uz[len(uz.rstrip()):]
    if uz.startswith('<span lang="en">'):
        return uz
    if REG.get(kalit(uz[:-1])) and uz[-1] in ".;:?":
        return REG[kalit(uz[:-1])][i] + uz[-1]
    if REG.get(kalit(uz + ".")):
        return REG[kalit(uz + ".")][i].rstrip(".")
    if REG.get(kalit(uz + ";")):
        return REG[kalit(uz + ";")][i].rstrip(";")
    e = TMX.d.get(fnv(uz)) if TMX else None
    if e and e.get(til) and norm(e.get("uz", uz)) == uz:
        TMX.used.add(fnv(uz)); return e[til]
    if sof(uz) or re.fullmatch(r"F7-[\w-]+", uz):
        return birlik(uz, til)
    m = LVL.match(uz)
    if m:
        a = tarjima(m[2], til, sahifa); return a and f'{m[1]} {a} <span class="lvl">{LV[m[3]][i]}</span>'
    m = REJA_H.match(uz)
    if m:
        a = tarjima(m[3], til, sahifa); return a and (f"{m[1]}Пункт {m[2]}. {a}" if til == "ru" else f"{m[1]}Step {m[2]}. {a}")
    for rx, ru, en in QOLIP:
        m = rx.match(uz)
        if m:
            p = [tarjima(g, til, sahifa) for g in m.groups()]
            if None in p:
                return None
            it = iter(p); return re.sub(r"\{\}", lambda _: next(it), (ru, en)[i])
    m = GLOS.match(uz)
    if m:  # glossariy: «<b>atama</b> — ta’rif (mavzular)»
        a = tarjima(m[1], til, sahifa); return a and a + m[2]
    m = INDEKS.match(uz)
    if m:  # indeks: «atama — mavzu (bet)»
        a = atama(m[1], til) or tarjima(m[1], til, sahifa)
        return a and a + " — " + re.sub(r"(\d+)-bet", r"с. \1" if til == "ru" else r"p. \1", m[2])
    m = NUM.match(uz)
    if m:
        b = tarjima(m[1].strip(), til, sahifa); a = tarjima(m[2], til, sahifa); return a and b and b + m[1][len(m[1].rstrip()):] + a
    m = ORAM.match(uz)
    if m:
        a = tarjima(m[3], til, sahifa); return a and m[1] + a + m[4]
    m = JUFTLIK.match(uz)
    if m:
        a, b = tarjima(m[3], til, sahifa), tarjima(m[5], til, sahifa); return a and b and m[1] + a + m[4] + b
    for rx in BOSH:
        m = rx.match(uz)
        if m:
            a = tarjima(m[2], til, sahifa); return a and m[1] + a + (m[3] if m.lastindex > 2 else "")
    # «2,5 × 4 = 10 m. Izoh matni» — boshidagi hisob va izohni ajratib bo‘lsa
    if "|" in uz and "<" not in uz:
        p = [tarjima(x.strip(), til, sahifa) for x in uz.split("|")]
        return None if None in p else " | ".join(p)
    YOQ.setdefault(sahifa, {})[uz] = 1
    return None
