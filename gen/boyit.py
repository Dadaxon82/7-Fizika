"""2-bobdan boshlab boyitilgan sahifalar: mavzu (gen/tNN.py: TH, X) va mashq (MX) uchun umumiy qismlar.
Tuzilma va tartib — namuna sahifalar mavzu-2-1 va mashq-2-1 bo‘yicha. Matnlar L(uz, ru, en) bilan yoziladi (gen/matn.py)."""
from matn import L
from common import ul, table

m3 = lambda key, uz, ru, en: f'<p class="m3d-go"><a class="btn secondary" href="#model3d" data-m3d-scene="{key}">{L("▶ 3D modelda ko‘ring: " + uz, "▶ Посмотрите в 3D-модели: " + ru, "▶ See it in the 3D model: " + en)}</a></p>'
P = lambda uz, ru, en: f"<p>{L(uz, ru, en)}</p>"
bil = lambda uz, ru, en: f'<div class="callout ok"><b>Bilasizmi?</b>{_s(uz, ru, en)}</div>'
sina = lambda uz, ru, en: f'<div class="callout warn"><b>Sinab ko‘ring</b>{_s(uz, ru, en)}</div>'
misol = lambda uz, ru, en: f'<div class="callout info"><b>Misol</b>{_s(uz, ru, en)}</div>'
L("Misol", "Пример", "Example")
_s = lambda uz, ru, en: f"<span>{L(uz, ru, en)}</span>"
F = lambda f: f'<div class="formula">{f}</div>'


def foto(src, uz, ru, en):
    """Rasm va izohi; src — img/ ichidagi yo‘l (3D sahnadan olingan kadr: 3d/N-N-kalit.webp)."""
    L(uz, ru, en)
    return f'<figure class="foto"><img src="img/{src}" alt="{uz}" loading="lazy" decoding="async"><figcaption>{uz}</figcaption></figure>'


def graf(xl, yl, xm, ym, xs, ys, lines, cap, yoz=()):
    """Grafik (SVG). lines: [(nuqtalar, rang[, "fill"|"dash"])]; yoz: [(x, y, matn[, rang, anchor])]; cap: (uz, ru, en)."""
    W, H, l, b, t, r = 460, 250, 48, 34, 24, 14
    X, Y = (lambda v: l + v / xm * (W - l - r)), (lambda v: H - b - v / ym * (H - b - t))
    son = lambda v: f"{v:g}".replace(".", ",").replace("-", "−")
    o = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{cap[0]}"><rect width="{W}" height="{H}" rx="12" fill="#0b1226"/>']
    n = 0
    while n * xs <= xm + 1e-9:
        o.append(f'<path d="M{X(n * xs):.1f} {t}V{H - b}" stroke="#22304f"/><text x="{X(n * xs):.1f}" y="{H - b + 14}" text-anchor="middle" font-size="11" fill="#a9b6d0">{son(n * xs)}</text>'); n += 1
    n = 1
    while n * ys <= ym + 1e-9:
        o.append(f'<path d="M{l} {Y(n * ys):.1f}H{W - r}" stroke="#22304f"/><text x="{l - 6}" y="{Y(n * ys) + 4:.1f}" text-anchor="end" font-size="11" fill="#a9b6d0">{son(n * ys)}</text>'); n += 1
    for q in lines:
        pts, c, k = q[0], q[1], q[2] if len(q) > 2 else ""
        d = " ".join(f"{X(x):.1f},{Y(y):.1f}" for x, y in pts)
        if k == "fill":
            o.append(f'<polygon points="{X(pts[0][0]):.1f},{Y(0):.1f} {d} {X(pts[-1][0]):.1f},{Y(0):.1f}" fill="{c}" opacity=".22"/>')
        o.append(f'<polyline points="{d}" fill="none" stroke="{c}" stroke-width="{1.6 if k == "dash" else 2.8}" stroke-linejoin="round"{" stroke-dasharray=" + chr(34) + "5 4" + chr(34) if k == "dash" else ""}/>')
    o.append(f'<path d="M{l} {t - 8}V{H - b}H{W - r}" fill="none" stroke="#dbe4f5" stroke-width="1.6"/><text x="6" y="14" font-size="12" font-weight="700" fill="#f5c45e">{yl}</text><text x="{W - r}" y="{H - 5}" text-anchor="end" font-size="12" font-weight="700" fill="#f5c45e">{xl}</text>')
    for q in yoz:
        o.append(f'<text x="{X(q[0]):.1f}" y="{Y(q[1]):.1f}" text-anchor="{q[4] if len(q) > 4 else "middle"}" font-size="12.5" font-weight="700" fill="{q[3] if len(q) > 3 else "#e8ecf4"}">{q[2]}</text>')
    return f'<figure class="foto">{"".join(o)}</svg><figcaption>{L(*cap)}</figcaption></figure>'


juft = lambda *f: f'<div class="foto-grid">{"".join(f)}</div>'


def jad(cap, head, rows):
    return f'<p class="jad-nom"><b>{cap}</b></p>' + table(head, rows)


def toldir(rows, cols, cap):
    """O‘quvchi to‘ldiradigan jadval (javoblar shu qurilmada qoladi, avtomatik baholanmaydi)."""
    h = "".join(f'<th scope="col">{c}</th>' for c in cols)
    b = "".join(f'<tr><th scope="row">{r}</th>' + "".join('<td><input type="text" class="katak" autocomplete="off" aria-label="Javob"></td>' for _ in cols[1:]) + "</tr>" for r in rows)
    return f'<p class="jad-nom"><b>{cap}</b></p><div class="tw"><table class="t"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'


JUFT = (L("Javobingizni sherigingizniki bilan solishtiring. Uning yechimida qaysi qadam eng aniq tushuntirilgan? Qaysi fikrni misol yoki birlik bilan yaxshilash mumkin?",
          "Сравните ответы в паре. Какой шаг лучше всего объяснён? Что можно улучшить примером или единицей измерения?",
          "Compare your answer with a partner’s. Which step is explained best? Where would an example or a unit improve the explanation?"))


def mashq_bolimlar(t, mx, probs, model, card, m, xato):
    """mashq-2-1 tartibi: ushbu mashqda → tushunchalar va formulalar → Diqqat → Amaliy → Murakkab → 3D model → hayotda → eslatma → davomi.
    mx: rasm (1-bo‘lim rasmi), misol, oldin {topshiriq raqami: html}, model (kirish matni), hayot, qosh (eslatmaga qo‘shimcha)."""
    guruh = {"Diqqat": [], "Amaliy": [], "Murakkab": []}; davomi = []
    ref1 = probs[0]["ref"].split(",")[0] if probs else ""
    for p in probs:
        (guruh[p["daraja"]] if p["daraja"] in guruh and p["src"] == "M" and p["ref"].split(",")[0] == ref1 else davomi).append(p)
    od = mx.get("oldin", {}); kart = lambda ps: "".join(od.get(p["id"][-3:], "") + card(p) for p in ps)
    S = [("maqsad", "Ushbu mashqda", ul(m["maq"]) + mx.get("rasm", "")),
         ("tushuncha", "Tayanch tushunchalar", ul([f"<b>{a}</b> — {b}" for a, b in t["terms"]]) + "<h3>Asosiy formulalar</h3>" + "".join(F(f) for f in t["formula"]) + mx.get("misol", ""))]
    if guruh["Diqqat"] or mx.get("diqqat"):
        S.append(("diqqat", "Diqqatingizni jamlang!", mx.get("diqqat", "") + kart(guruh["Diqqat"])))
    if guruh["Amaliy"] or mx.get("amaliy"):
        S.append(("amaliy", "Amaliy topshiriq", mx.get("amaliy", "") + kart(guruh["Amaliy"])))
    if guruh["Murakkab"] or mx.get("murakkab"):
        S.append(("murakkab", "Murakkab topshiriq", mx.get("murakkab", "") + kart(guruh["Murakkab"]) + f"<h3>Bir-birini baholash</h3><p>{JUFT}</p>"))
    if model:
        S.append(("model3d", model[0], (f'<p>{mx["model"]}</p>' if mx.get("model") else "") + model[1]))
    if mx.get("hayot"):
        S.append(("tatbiq", mx["hayot"][0], mx["hayot"][1]))
    S.append(("eslatma", "Eslatma", ul(m["es"]) + mx.get("qosh", "") + (f'<h3>Ko‘p uchraydigan xatolar</h3>' + ul([f"<s>{a}</s> — {b}" for a, _, b in xato]) if xato else "")
              + f'<p class="muted">{L("Manba: 7-sinf fizika mashq daftari", "Источник: рабочая тетрадь по физике, 7 класс", "Source: Grade 7 Physics Workbook")}</p>'))
    if davomi:
        S.append(("davomi", L("Yana mashq qiling", "Ещё задания", "More practice"), kart(davomi)))
    return S


for a in [("Amaliy topshiriq", "Практическое задание", "Practical task"), ("Murakkab topshiriq", "Сложное задание", "Challenge"), ("Bir-birini baholash", "Взаимная оценка", "Peer assessment"),
          ("Bilasizmi?", "Знаете ли вы?", "Did you know?"), ("Sinab ko‘ring", "Попробуйте", "Try it")]:
    L(*a)


def x_toldir(t, x):
    """X da yozilmagan qismlarni umumiy qolipdan to‘ldiradi: javob joylari, natija jadvali, SI so‘rovi, adabiyotlar."""
    x.setdefault("pos", "BDACCADBCA")
    x.setdefault("natija", [(o.rstrip(";."), L(f"{i}-reja bandi va 3D model", f"Пункт плана {i} и 3D-модель", f"Lesson step {i} and the 3D model"),
                             L("Nazorat testi, topshiriqlar va blits-so‘rov", "Тест, задания и блицопрос", "Test, problems and quick questions")) for i, o in enumerate(t["out"], 1)])
    x.setdefault("ai", (SI_SOROV, SI_TEKSHIR))
    x.setdefault("adab", ADAB)
    return x


SI_SOROV = L("Sen 7-sinf o‘quvchisi uchun fizika bo‘yicha sokratik yordamchisan. Mavzu nomini va savolimni pastda yozaman. Javobni darhol aytma: avval menga 2–3 ta yo‘naltiruvchi savol ber. Har bir son yonida birligini yoz. Yechimimni tekshir va xatoni o‘zim topishimga yordam ber. Oxirida 3 ta o‘z-o‘zini tekshirish savoli ber. Mening savolim: [savolingizni shu yerga yozing]",
             "Ты — сократический помощник по физике для ученика 7 класса. Тему и вопрос я напишу ниже. Не давай ответ сразу: сначала задай мне 2–3 наводящих вопроса. Рядом с каждым числом пиши единицу. Проверь моё решение и помоги самому найти ошибку. В конце дай 3 вопроса для самопроверки. Мой вопрос: [напишите свой вопрос здесь]",
             "You are a Socratic physics helper for a Grade 7 pupil. I will write the topic and my question below. Do not give the answer straight away: first ask me 2–3 guiding questions. Write a unit next to every number. Check my solution and help me find the mistake myself. Finish with 3 self-check questions. My question: [write your question here]")
SI_TEKSHIR = [L("Har bir son yonida birlik bormi va u to‘g‘rimi?", "Есть ли у каждого числа единица и верна ли она?", "Does every number have a unit, and is it correct?"),
              L("Formula darslikdagi bilan bir xilmi?", "Совпадает ли формула с учебником?", "Is the formula the same as in the textbook?"),
              L("Javob 3D modeldagi natijaga mos keladimi?", "Согласуется ли ответ с результатом 3D-модели?", "Does the answer agree with the 3D model?"),
              L("Yordamchi ishonchi komil bo‘lmagan joyni ochiq aytdimi?", "Сказал ли помощник прямо, в чём он не уверен?", "Did the helper say openly what it was unsure about?")]
ADAB = ['«Fizika. 7-sinf. Darslik» (D. Sang, M. Follows, S. Tarpey, K. Suyarov), 2023.', '«Fizika. 7-sinf. Mashq kitobi» (D. Sang, D. Hamilton), 2023.',
        '<span lang="en">Cambridge IGCSE Physics 0625 syllabus (for examination in 2029). — Cambridge International, 2026.</span>', '<span lang="en">OpenStax. Physics (high school). — Houston: Rice University, 2020.</span>', '<span lang="en">OECD. PISA 2025 Science Framework. — Paris: OECD Publishing, 2023.</span>']
L(ADAB[0], "«Физика. 7 класс. Учебник» (Д. Санг, М. Фоллоуз, Ш. Тарпи, К. Суяров), 2023, на узбекском языке.", "Physics. Grade 7. Textbook (D. Sang, M. Follows, S. Tarpey, K. Suyarov), 2023, in Uzbek.")
L(ADAB[1], "«Физика. 7 класс. Рабочая тетрадь» (Д. Санг, Д. Гамильтон), 2023, на узбекском языке.", "Physics. Grade 7. Workbook (D. Sang, D. Hamilton), 2023, in Uzbek.")
for a in ADAB[2:]:
    L(a, a, a)


def kuchlar(jism, S, cap):
    """Kuchlar sxemasi (SVG): jism — markazdagi quti matni; S: [(yo‘nalish "o|ch|t|p", uzunlik px, yorliq, rang)]; cap: (uz, ru, en). Yorliq strelka uchida turadi."""
    W, H, cx, cy, a = 460, 230, 230, 112, 34
    o = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{cap[0]}"><rect width="{W}" height="{H}" rx="12" fill="#0b1226"/><rect x="{cx - a * 1.5}" y="{cy - a * .7}" width="{a * 3}" height="{a * 1.4}" rx="8" fill="#334155" stroke="#94a3b8"/>'
         f'<text x="{cx}" y="{cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#e8ecf4">{jism}</text>']
    for y, n, m, c in S:
        dx, dy = {"o": (1, 0), "ch": (-1, 0), "t": (0, -1), "p": (0, 1)}[y]
        x0, y0 = cx + dx * a * 1.5, cy + dy * a * .7; x1, y1 = x0 + dx * n, y0 + dy * n
        o.append(f'<path d="M{x0} {y0}L{x1 - dx * 9} {y1 - dy * 9}" stroke="{c}" stroke-width="4"/><path d="M{x1} {y1}L{x1 - dx * 12 - dy * 7} {y1 - dy * 12 - dx * 7}L{x1 - dx * 12 + dy * 7} {y1 - dy * 12 + dx * 7}Z" fill="{c}"/>')
        tx, ty, an = (x1 - dx * n / 2, y1 - 14, "middle") if dx else (x1 + 14, y1 - dy * 8 + 4, "start")
        o.append(f'<text x="{tx:.0f}" y="{ty:.0f}" text-anchor="{an}" font-size="12.5" font-weight="700" fill="{c}">{m}</text>')
    return f'<figure class="foto">{"".join(o)}</svg><figcaption>{L(*cap)}</figcaption></figure>'


def richag(x0, x1, tay, S, dims, cap):
    """Richag sxemasi (SVG), masshtabda. x0..x1 — balka uchlari (m), tay — tayanchlar ro‘yxati; S: [(x, "p|t", yorliq, rang)]; dims: [(xa, xb, matn)] — ustma-ust qatorlar."""
    W, l, r = 460, 46, 46
    X = lambda v: l + (v - x0) / (x1 - x0) * (W - l - r)
    yb = 34 + 22 * len(dims) + (44 if any(s[1] == "t" for s in S) else 0); H = yb + 104
    o = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{cap[0]}"><rect width="{W}" height="{H}" rx="12" fill="#0b1226"/>']
    for i, (a, b, m) in enumerate(dims):
        y = 26 + 22 * i; A, B = X(min(a, b)), X(max(a, b))
        o.append(f'<path d="M{A:.0f} {y - 5}V{yb}M{B:.0f} {y - 5}V{yb}" stroke="#475569" stroke-dasharray="3 3"/><path d="M{A:.0f} {y}H{B:.0f}M{A + 6:.0f} {y - 4}L{A:.0f} {y}L{A + 6:.0f} {y + 4}M{B - 6:.0f} {y - 4}L{B:.0f} {y}L{B - 6:.0f} {y + 4}" stroke="#f5c45e" stroke-width="1.6" fill="none"/>'
                 f'<text x="{(A + B) / 2:.0f}" y="{y - 5}" text-anchor="middle" font-size="12" font-weight="700" fill="#f5c45e">{m}</text>')
    for x in tay:
        o.append(f'<path d="M{X(x):.0f} {yb + 10}l-13 24h26z" fill="#64748b" stroke="#cbd5e1"/>')
    o.append(f'<rect x="{X(x0) - 4:.0f}" y="{yb}" width="{X(x1) - X(x0) + 8:.0f}" height="10" rx="3" fill="#c08a4e" stroke="#7c5a33"/>')
    for x, y, m, c in S:
        d = 1 if y == "p" else -1; a = yb + (10 if d > 0 else 0); b = a + d * 52
        o.append(f'<path d="M{X(x):.0f} {a}V{b - d * 9}" stroke="{c}" stroke-width="4"/><path d="M{X(x):.0f} {b}l-7 {-d * 12}h14z" fill="{c}"/><text x="{X(x):.0f}" y="{b + (17 if d > 0 else -7)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="{c}">{m}</text>')
    return f'<figure class="foto">{"".join(o)}</svg><figcaption>{L(*cap)}</figcaption></figure>'
