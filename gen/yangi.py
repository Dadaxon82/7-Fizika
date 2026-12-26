"""Uch sahifali andozaning umumiy qismi (2.2-mavzudan boshlab). Har mavzuning mazmuni gen/yNN.py da:
N, NOM, BAND, SAHNA, MANBA/FOTO, MASALA, TEX, FAN, LOY, DARS — oxirida tayyorla(globals()) chaqiriladi.
Uch tilli matn — oddiy uchlik ("uz", "ru", "en"). Q(...) javobni dars yechimiga aylantiradi: yechim matni berilganlardan avtomatik tuziladi."""
import math, os, re
from matn import L
from boyit import P
from common import ul, table
import m21, yech
from m21 import LV, SIFAT, SON, GRAF, TAJ, HAYOT, TADQ, RUBRIKA, JAMI, BOLIM
from yech import Y, T3

l3 = lambda t: L(*t) if isinstance(t, (tuple, list)) else t
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FAK = dict(km=1e3, cm=.01, mm=1e-3, min=60, h=3600, ms=1e-3, g=1e-3, t=1e3, kN=1e3, MN=1e6, kJ=1e3, MJ=1e6, GJ=1e9, TJ=1e12, kW=1e3, MW=1e6, GW=1e9, kPa=1e3, MPa=1e6, l=1e-3, ml=1e-6,
           **{"km/h": 1 / 3.6, "km/s": 1e3, "cm/s": .01, "cm²": 1e-4, "mm²": 1e-6, "cm³": 1e-6, "g/cm³": 1e3, "%": .01, "N/cm": 100, "kN/m": 1e3, "kW·h": 3.6e6, "kN·m": 1e3, "N·cm": .01, "N/cm²": 1e4, "MJ/kg": 1e6, "kJ/kg": 1e3, "km²": 1e6})
SIU = {"km": "m", "cm": "m", "mm": "m", "min": "s", "h": "s", "ms": "s", "g": "kg", "t": "kg", "kN": "N", "MN": "N", "kJ": "J", "MJ": "J", "GJ": "J", "TJ": "J", "kW": "W", "MW": "W", "GW": "W", "kPa": "Pa", "MPa": "Pa", "l": "m³", "ml": "m³",
       "km/h": "m/s", "km/s": "m/s", "cm/s": "m/s", "cm²": "m²", "mm²": "m²", "cm³": "m³", "g/cm³": "kg/m³", "%": "", "N/cm": "N/m", "kN/m": "N/m", "kW·h": "J", "kN·m": "N·m", "N·cm": "N·m", "N/cm²": "Pa", "MJ/kg": "J/kg", "kJ/kg": "J/kg", "km²": "m²"}
SUB, SUP = "₀₁₂₃₄₅₆₇₈₉", "⁰¹²³⁴⁵⁶⁷⁸⁹"
sup = lambda n: ("⁻" if n < 0 else "") + "".join(SUP[int(c)] for c in str(abs(n)))
ID = re.compile(r"Δ[A-Za-z]\d*|E[kp]\d*|[A-Za-zρηθ]\d*")


def son(v):
    a = abs(v)
    if a and (a >= 1e7 or a < 1e-3):
        p = math.floor(math.log10(a) + 1e-9); m = float(f"{v / 10 ** p:.3g}")
        return ("" if m == 1 else f"{m:g} × ".replace(".", ",")) + "10" + sup(p)
    s = f"{float(f'{v:.4g}'):f}".rstrip("0").rstrip(".") if a < 1e4 else f"{float(f'{v:.4g}'):.0f}"
    s = s.replace("-", "−").replace(".", ",")
    return re.sub(r"(?<=\d)(?=(\d{3})+$)", " ", s) if a >= 1e4 else s


def _bel(k):
    k = re.sub(r"(\d+)$", lambda m: "".join(SUB[int(c)] for c in m[1]), k)
    return k.replace("Ek", "Eₖ").replace("Ep", "Eₚ")


def _hisob(e, env):
    return eval(e.replace("^", "**").replace("sqrt", "math.sqrt").replace("atan(", "57.29577951308232*math.atan("), {"math": math, "__builtins__": {}}, env)


def _chiroy(e, fn):
    q = re.sub(r"sqrt|atan|" + ID.pattern, lambda m: {"sqrt": "√", "atan": "arctg"}.get(m[0]) or fn(m[0]), e)
    return re.sub(r"\^(\d)", lambda m: SUP[int(m[1])], q).replace("*", " · ").replace("/", " : ").replace("+", " + ").replace("-", " − ").replace("( − ", "(−")


def _yechim(giv, rel, find, ans, u):
    """Berilganlar → birlik → formula → sonlar → natija (faqat belgi va sonlar, tarjima shart emas)."""
    if not rel:
        (k, (v, w)), = giv.items(); return f"{_bel(k)} = {son(v)} {w} = {son(ans)} {u}."
    def yur(si):
        env = {k: v * (FAK.get(w, 1) if si else 1) for k, (v, w) in giv.items()}
        for r in rel:
            a, b = r.split("="); env[a] = _hisob(b, env)
        return env
    fu = FAK.get(u, 1); xom = yur(False); si = abs(xom[find] - ans) > 1e-6 * abs(ans or 1); env = yur(True) if si else xom
    assert abs(env[find] * (1 if not si else 1 / fu) - ans) <= .013 * abs(ans or 1), ("javob mos emas", rel, env[find], ans, u)
    o = [f"{_bel(k)} = {son(v)} {w} = {son(v * FAK[w])} {SIU[w]}".rstrip() for k, (v, w) in giv.items() if si and w in FAK]
    for r in rel:
        a, b = r.split("="); v = env[a]; q = (lambda k: f"({son(env[k])})" if env[k] < 0 else son(env[k])); so = _chiroy(b, q); ko = len(ID.findall(b.replace("sqrt", "").replace("atan", ""))) > 1 or re.search(r"\d", re.sub(ID, "", b))
        t = f"{_bel(a)} = {_chiroy(b, _bel)}" + (f" = {so}" if ko else "")
        if a == find:
            bu = SIU.get(u, u) if si else u; t += f" {'=' if abs(float(f'{v:.4g}') - v) < 1e-9 * max(1, abs(v)) else '≈'} {son(v)} {bu}".rstrip()
            if si and u in FAK: t += f" = {son(ans)} {u}"
        else:
            t += f" {'=' if abs(float(f'{v:.4g}') - v) < 1e-9 * max(1, abs(v)) else '≈'} {son(v)}"
        o.append(t)
    return "; ".join(o) + "."


def Q(giv, rel, find, ans, u, **k):
    """Q("s=900 m; t=12 min", "v=s/t", "v", 1.25, "m/s") — sonli band; rel bo‘sh bo‘lsa, birlik o‘tkazish."""
    g = {}
    for q in giv.split(";"):
        a, b = q.strip().split("=", 1); v, _, w = b.strip().partition(" "); g[a.strip()] = (float(v) if "e" in v or "." in v else int(v), w.strip())
    rel = [] if not rel else [x.strip().replace(" ", "") for x in rel.split(";")]
    for a in ("g_", "xul"):
        if a in k: k[a.rstrip("_")] = T3(*k.pop(a))
    if "fm" in k: k["fm"] = [k["fm"][0], k["fm"][1], T3(*k["fm"][2])]
    y = Y(g, rel, find, (ans, u), int(any(w in FAK for _, w in g.values()) or u in FAK), **k); y["_sol"] = _yechim(g, rel, find, ans, u); return y


MODEL = {}


def S(s, h, /, f=None, pm=None, **P_):
    """Sahna: s — kalit, h — ekrandagi berilganlar, f — boshqa mavzu modeli («3-4»), pm — variantda parametr qoidasi."""
    d = dict(s=s, P=P_, h=h)
    if f: d["f"] = f
    if f and s == "lift": d["nl"] = 1  # begona mavzuda sahnaning o‘z sonlari ko‘rinmasin
    if pm: d["pm"] = pm
    return d


def tekshir(n, d):
    f = d.get("f") or n.replace(".", "-")
    if f not in MODEL:
        with open(os.path.join(ROOT, "js", f"model-{f}.js"), encoding="utf-8") as fh: js = fh.read(); MODEL[f] = set(re.findall(r"key: '([\w-]+)'", js)) | ({"parashyut"} if "K.chute(" in js else set())
    assert d["s"] in MODEL[f], ("sahna yo‘q", n, d["s"], f)


C = "https://commons.wikimedia.org/wiki/File:"


def rasm(n, M, k, ust, uz, ru, en):
    """Haqiqiy surat: M[k] = (manba havolasi yoki Commons fayli, muallif, yil, litsenziya, eni, bo‘yi); ust — SVG chiziqlar (foto21.ch, uch_, yoz)."""
    f, a, y, l, *o = M[k]; yol = os.path.join(ROOT, "img", n.replace(".", "-"), k + ".webp")
    if not os.path.exists(yol): return ""  # surat hali yuklanmagan
    if o: W, H = o
    else:
        from PIL import Image
        with Image.open(yol) as im: W, H = im.size
    url = f if f.startswith("http") else C + f
    lic = L("jamoat mulki", "общественное достояние", "public domain") if l in ("public domain", "CC0") else l
    man = L("Haqiqiy surat, chiziqlar bizniki. Manba:", "Настоящее фото, линии наши. Источник:", "Real photo, with our lines added. Source:") if ust else L("Haqiqiy surat. Manba:", "Настоящее фото. Источник:", "Real photo. Source:")
    sayt = "Wikimedia Commons" if "wikimedia" in url else "Flickr" if "flickr" in url else "NASA" if "nasa" in url else url.split("/")[2]
    return (f'<figure class="foto"><svg viewBox="0 0 {W} {H}" role="img" aria-label="{L(uz, ru, en)}"><image href="img/{n.replace(".", "-")}/{k}.webp" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice"/>{ust}</svg>'
            f'<figcaption><p>{uz}</p><div class="manba novoice"><span>{man}</span> <a href="{url}" target="_blank" rel="noopener" translate="no">{sayt}</a> · <span translate="no">{a.replace("h", "&#104;")}{", " + str(y) if y else ""}</span> · <span>{lic}</span></div></figcaption></figure>')


MATEM, BIO, GEO, INF, KIM, TARIX, SPORT, TIBB, ASTRO, IQT, SANAT, EKO = (L("Matematika", "Математика", "Mathematics"), L("Biologiya", "Биология", "Biology"), L("Geografiya", "География", "Geography"), L("Informatika", "Информатика", "Computing"),
    L("Kimyo", "Химия", "Chemistry"), L("Tarix", "История", "History"), L("Jismoniy tarbiya", "Физкультура", "Physical education"), L("Tibbiyot", "Медицина", "Medicine"), L("Astronomiya", "Астрономия", "Astronomy"),
    L("Iqtisodiyot", "Экономика", "Economics"), L("San’at", "Искусство", "Art"), L("Ekologiya", "Экология", "Environmental science"))
XAVF_UY = ("O‘tkir, issiq va og‘ir buyumlar bilan ishlamang, tajribani kattalar nazoratida bajaring.", "Не работайте с острыми, горячими и тяжёлыми предметами, проводите опыт под присмотром взрослых.", "Do not use sharp, hot or heavy objects, and work with an adult present.")


def _b20(n, D):
    x = n.replace(".", "-"); r = [
     ("Qiziqish uyg‘otish", "Пробуждение интереса", "Sparking interest", "#kirish", D["qiziq"]),
     ("Muammoli vaziyat", "Проблемная ситуация", "Problem situation", "#nazariya", D["muammo"]),
     ("O‘rganish maqsadi", "Цель обучения", "Learning objective", "#kirish", ("O‘quvchi «Dars oxirida men» ro‘yxatidan o‘z maqsadini tanlaydi.", "Ученик выбирает свою цель из списка.", "Students choose their own goal from the list.")),
     ("Avvalgi bilimlar", "Опорные знания", "Prior knowledge", D["avval"][0], D["avval"][1:]),
     ("Kuzatish va faraz", "Наблюдение и гипотеза", "Observation and prediction", "#model3d", ("Mustaqil tajribaning 1-qadami: faraz tanlanadi.", "Шаг 1 самостоятельного опыта: выбирается гипотеза.", "Step 1 of the independent experiment: choose a prediction.")),
     ("Tajriba va tadqiqot", "Опыт и исследование", "Experiment and investigation", "#model3d", ("Kamida to‘rt o‘lchash, faqat bitta shart o‘zgartiriladi.", "Не менее четырёх измерений, меняется одно условие.", "At least four readings, changing one condition only.")),
     ("Ilmiy tushuntirish", "Научное объяснение", "Scientific explanation", "#nazariya", D["ilmiy"]),
     ("Matematik model", "Математическая модель", "Mathematical model", "#nazariya", D["model"]),
     ("Vizual model", "Визуальная модель", "Visual model", "#model3d", ("Jadval qatori grafikdagi nuqta bilan bog‘lanadi.", "Строка таблицы связывается с точкой графика.", "Link each table row to a point on the graph.")),
     ("Noto‘g‘ri tasavvurlar", "Ошибочные представления", "Misconceptions", "#xatolar", ("O‘quvchi xato fikrni misol bilan rad etadi.", "Ученик опровергает ошибочную мысль примером.", "Students disprove a wrong idea with an example.")),
     ("Hayotiy tatbiq", "Применение в жизни", "Real-life application", "#nazariya", ("Mavzudagi haqiqiy suratlar bilan ishlanadi: nima o‘lchangan va qanday?", "Работа с настоящими фотографиями темы: что измерено и как?", "Work with the real photos in the topic: what is measured and how?")),
     ("Zamonaviy texnologiyalar", "Современные технологии", "Modern technology", "#nazariya", D["texno"]),
     ("Fanlararo integratsiya", "Межпредметная интеграция", "Cross-curricular links", "#nazariya", ("Jadvaldagi boshqa fan savollari guruhlarga bo‘linadi.", "Вопросы по другим предметам из таблицы делятся между группами.", "Share the questions from other subjects among groups.")),
     ("Interaktiv simulyatsiya", "Интерактивная симуляция", "Interactive simulation", "#model3d", ("Avval ovozli namoyish, keyin mustaqil tajriba.", "Сначала озвученная демонстрация, затем самостоятельный опыт.", "First the narrated demonstration, then the independent experiment.")),
     ("Masalalar va mashqlar", "Задачи и упражнения", "Problems and exercises", f"mashq-{x}.html", ("Mashq daftari, so‘ng mustaqil masalalar.", "Рабочая тетрадь, затем самостоятельные задачи.", "The workbook, then the independent problems.")),
     ("PISA va TIMSS yo‘nalishlari", "Направления PISA и TIMSS", "PISA and TIMSS approaches", f"masala-{x}.html", ("Vaziyatli mualliflik masalalari: ular rasmiy PISA yoki TIMSS savollari emas.", "Авторские ситуационные задачи: это не официальные вопросы PISA или TIMSS.", "Original context-based problems: these are not official PISA or TIMSS questions.")),
     ("STEAM loyihasi", "STEAM-проект", "STEAM project", "#loyiha", D["loyiha"]),
     ("Bilimlar xaritasi", "Карта знаний", "Knowledge map", "#kirish", D["xarita"]),
     ("Refleksiya", "Рефлексия", "Reflection", "#loyiha", ("Uch savolga yozma javob beriladi.", "Письменные ответы на три вопроса.", "Students answer three questions in writing.")),
     ("Baholash", "Оценивание", "Assessment", "#test", ("10 savolli test va 8 balli mezon.", "Тест из 10 вопросов и критерии на 8 баллов.", "A 10-question test and an 8-mark rubric."))]
    return [(str(i), L(a, b, c), l3(t), f'<a href="{h}">→</a>') for i, (a, b, c, h, t) in enumerate(r, 1)]


def tayyorla(G):
    """yNN moduliga build.py kutadigan HAYOT, LOYIHA, OQITUVCHI, IZOH, bolimlar ni qo‘shadi va yech.BAND/SAHNA ni to‘ldiradi."""
    n = G["N"]; D = G["DARS"]; G.setdefault("FOTO", {})
    B = yech.BAND[n] = {}
    for k, v in G["BAND"].items():
        B[k] = {i: y for i, y in v.items()}
        for y in filter(None, v.values()): y.pop("_sol", None)
    yech.SAHNA[n] = G["SAHNA"]
    for d in G["SAHNA"].values(): tekshir(n, d)
    G["HAYOT"] = (L("Hayotda, texnologiyada va boshqa fanlarda", "В жизни, технике и других науках", "In life, technology and other subjects"),
                  "".join((f"<h4>{l3(h)}</h4>" if h else "") + "".join(p if isinstance(p, str) else P(*p) for p in ps) for h, *ps in G["TEX"]) + "<h4>" + L("Boshqa fanlar bilan bog‘lanish", "Связь с другими предметами", "Links with other subjects") + "</h4>"
                  + table([L("Fan", "Предмет", "Subject"), L("Bu mavzu qayerda kerak", "Где нужна эта тема", "Where this topic is used"), L("O‘ylab ko‘ring", "Подумайте", "Think about it")], [(a, l3(b), l3(c)) for a, b, c in G["FAN"]]))
    kir, bosq, xavf = G["LOY"]
    yon = (L("Tabiiy fan", "Естествознание", "Science"), L("Texnologiya", "Технология", "Technology"), L("Muhandislik", "Инженерия", "Engineering"), SANAT, MATEM)
    G["LOYIHA"] = ("loyiha", L("STEAM loyihasi va refleksiya", "STEAM-проект и рефлексия", "STEAM project and reflection"),
                   P(*kir) + table([L("Yo‘nalish", "Направление", "Area"), L("Guruh nima qiladi", "Что делает группа", "What the group does")], [(a, l3(b)) for a, b in zip(yon, bosq)])
                   + '<div class="callout warn"><b>Xavfsizlik</b><span>' + l3(xavf) + "</span></div><h3>" + L("Refleksiya", "Рефлексия", "Reflection") + "</h3>"
                   + "".join(f'<p>{q}</p><textarea class="mtext" rows="2" aria-label="Javobingiz"></textarea>' for q in (
                       L("Bugun nimani o‘zim, yordamsiz bajara oldim?", "Что сегодня я смог сделать сам, без помощи?", "What could I do today on my own, without help?"), L("Farazim o‘lchov natijasiga mos keldimi? Nega?", "Совпала ли моя гипотеза с измерениями? Почему?", "Did my prediction match the measurements? Why?"),
                       L("Qaysi savolim hali javobsiz qoldi?", "Какой мой вопрос остался без ответа?", "Which of my questions is still unanswered?"))))
    dar = (L("Eslash", "Запоминание", "Remember"), L("Tushunish", "Понимание", "Understand"), L("Qo‘llash", "Применение", "Apply"), L("Tahlil qilish", "Анализ", "Analyse"), L("Baholash va tanlash", "Оценка и выбор", "Evaluate"), L("Yaratish", "Создание", "Create"))
    top = (L("Blits-so‘rov", "Блиц-опрос", "Quick quiz"), L("Reja bandlari", "Пункты плана", "Lesson steps"), L("Mashq daftari", "Рабочая тетрадь", "Workbook"), L("Mustaqil tajriba", "Самостоятельный опыт", "Independent experiment"), L("O11-masala", "Задача O11", "Problem O11"), L("O12-masala", "Задача O12", "Problem O12"))
    G["OQITUVCHI"] = (f'<details class="teacher"><summary>{L("20 bosqichli dars xaritasi", "Карта урока из 20 этапов", "20-stage lesson map")}</summary>'
        + table(["№", L("Bosqich", "Этап", "Stage"), L("Faoliyat", "Деятельность", "Activity"), L("Qayerda", "Где", "Where")], _b20(n, D)) + "</details>"
        + f'<details class="teacher"><summary>{L("Blum bo‘yicha olti kognitiv daraja", "Шесть уровней по Блуму", "Bloom’s six levels")}</summary>'
        + table([L("Daraja", "Уровень", "Level"), L("O‘quvchi nima qiladi", "Что делает ученик", "What the student does"), L("Topshiriq", "Задание", "Task")], [(a, l3(b), c) for a, b, c in zip(dar, D["blum"], top)]) + "</details>"
        + f'<details class="teacher"><summary>{L("Tajriba va loyihani baholash: 4 mezon, 8 ball", "Оценка опыта и проекта: 4 критерия, 8 баллов", "Marking the experiment and project: 4 criteria, 8 marks")}</summary>' + RUBRIKA + JAMI + "</details>")
    masala_tayyorla(G)


def masala_tayyorla(G):
    """Masalalar sahifasi uchun IZOH, masalalar va bolimlar. gen/m11–m13.py (1-bob) faqat shuni chaqiradi: ularning mavzu va mashq sahifalari muzlatilgan."""
    n = G["N"]; sol = lambda y: y.pop("_sol")
    G["IZOH"] = (f"Авторские задачи по теме «{G['NOM'][0]}»: 3D-сцена, озвученное условие и пошаговая проверка.", f"Original problems on {G['NOM'][1]}: a 3D scene, a spoken problem and step-by-step checking.")
    M = []
    for i, (d, tur, cond, subs, sahna, *fig) in enumerate(G["MASALA"], 1):
        tekshir(n, sahna); q = []
        for j, (sv, y, *s) in enumerate(subs):
            s = l3(s[0]) if s else ""
            q.append(("" if len(subs) == 1 else "abde"[j], l3(sv), y, (sol(y) + (" | " + s if s else "")) if y else s)); assert q[-1][3], (n, i, j)
        M.append((f"O{i:02}", d, tur, l3(cond), q, sahna, fig[0] if fig else ""))
    assert len(M) >= 12 and {m[1] for m in M} == {1, 2, 3, 4}, (n, len(M))
    G["masalalar"] = lambda foto_: M
    G["bolimlar"] = lambda karta, shart, foto_, sol_html: m21.bolimlar(karta, shart, foto_, lambda s: "".join(f"<p>{x}</p>" for x in s.split(" | ")), M, n)


def korsat(tx, ty, w, t, X, Y_, rang="#ffe08a", s=26):
    """Suratdagi yorliq va obyektda tugaydigan strelka: (tx, ty) — yozuv markazi, (X, Y_) — ko‘rsatiladigan nuqta."""
    from foto21 import ch, uch_, yoz
    y0 = ty + 14 if Y_ > ty + 14 else ty - s if Y_ < ty - s else ty - 6; x0 = max(tx - w / 2 + 14, min(tx + w / 2 - 14, X)) if y0 != ty - 6 else tx + (w / 2 if X > tx else -w / 2)
    n = math.hypot(X - x0, Y_ - y0) or 1; dx, dy = (X - x0) / n, (Y_ - y0) / n
    return ch(round(x0), round(y0), round(X - dx * 12), round(Y_ - dy * 12), rang) + uch_(X, Y_, dx, dy, rang) + yoz(tx, ty, l3(t), w, rang, s)


def olchov(x1, y1, x2, y2, t, w, rang="#ffe08a", siljit=0, s=26):
    """Ikki uchli o‘lchov chizig‘i va o‘rtasida yozuv."""
    from foto21 import ch, uch_, yoz
    return ch(x1, y1, x2, y2, rang) + uch_(x1, y1, x1 - x2, y1 - y2, rang) + uch_(x2, y2, x2 - x1, y2 - y1, rang) + yoz((x1 + x2) / 2 + siljit, (y1 + y2) / 2 + 9, l3(t), w, rang, s)
