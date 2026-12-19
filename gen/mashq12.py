"""1.2-mashq (mashq kitobi 9–12-betlar) — batafsil sahifa: har topshiriq oldidan tushuntirish,
o‘zimiz chizgan hayotiy rasmlar (SVG), «Bilasizmi?» / «Sinab ko‘ring» va 3D sahnalarga havolalar.
Kitob rasmlari ko‘chirilmagan, matn o‘z so‘zlarimiz bilan."""
import math
from rasm11 import fig, t, cyl, AMB, CYN, RED, GRN, VIO
from rasm12 import scale_pan, cube, WATER
from nazariya11 import m3, box, bil, sina
from mashq11 import odam
from common import quiz, table

GOLD = "#eab308"


# ---------------- Rasmlar ----------------
def f_shisha():
    """1 litr suv tarozida: 1000 g / 1000 cm³ = 1 g/cm³."""
    x = 70
    b = [f'<path d="M{x} 70 h60 v-14 l-10 -14 v-14 h-40 v14 l-10 14z" fill="#38bdf833" stroke="#7dd3fc" stroke-width="1.6"/>'
         f'<rect x="{x}" y="70" width="60" height="86" rx="6" fill="#38bdf855" stroke="#7dd3fc" stroke-width="1.6"/>'
         f'<rect x="{x + 18}" y="22" width="24" height="10" rx="2" fill="#2563eb"/>'
         f'<rect x="{x + 6}" y="96" width="48" height="26" rx="3" fill="#f8fafc"/>' + t(x + 30, 114, "1 l", "b", col="#0f172a"),
         scale_pan(x + 30, 156, "1000 g"), t(x + 30, 222, "1 l suv = 1000 cm³", "sm")]
    b.append(t(395, 34, "1 litr suv", "b"))
    b.append(t(395, 66, "ρ = 1000 g : 1000 cm³ = 1 g/cm³", "b", col=CYN))
    b.append(t(395, 96, "= 1000 kg/m³", "b", col=AMB))
    # o‘tkazish «ko‘prigi»
    b.append(f'<rect x="250" y="122" width="120" height="40" rx="8" fill="#1d4ed822" stroke="{CYN}"/>' + t(310, 147, "kg/m³", "b"))
    b.append(f'<rect x="440" y="122" width="110" height="40" rx="8" fill="#f59e0b22" stroke="{AMB}"/>' + t(495, 147, "g/cm³", "b"))
    b.append(f'<path d="M374 134 h62" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>' + t(405, 126, ": 1000", "sm", col=AMB))
    b.append(f'<path d="M436 152 h-62" stroke="{CYN}" stroke-width="2" marker-end="url(#ar)"/>' + t(405, 176, "× 1000", "sm", col=CYN))
    b.append(t(400, 206, "13 500 kg/m³ → 13 500 : 1000 = 13,5 g/cm³", "sm", col=GRN))
    return fig("".join(b), "1-rasm. Bir litr suvning massasi 1000 g, hajmi 1000 cm³. Shuning uchun suvning zichligi 1 g/cm³ = 1000 kg/m³: kg/m³ dan g/cm³ ga o‘tish uchun 1000 ga bo‘lamiz.", h=236)


def f_stakan():
    """Stakandagi muz bo‘laklari."""
    lev = 84
    b = [f'<path d="M60 40 L80 220 H220 L240 40" fill="#cfe8ff14" stroke="#9cc3e6" stroke-width="2.5"/>',
         f'<path d="M{60 + (lev - 40) * 20 / 180:.1f} {lev} L80 218 H220 L{240 - (lev - 40) * 20 / 180:.1f} {lev}z" fill="{WATER}55"/>',
         f'<line x1="{60 + (lev - 40) * 20 / 180:.1f}" y1="{lev}" x2="{240 - (lev - 40) * 20 / 180:.1f}" y2="{lev}" stroke="{WATER}" stroke-width="2"/>']
    for cx, s, rot in [(110, 40, -8), (168, 44, 10)]:
        top = lev - s * .08
        b.append(f'<rect x="{cx - s / 2}" y="{top:.1f}" width="{s}" height="{s}" rx="6" fill="#f0f9ffcc" stroke="#bae6fd" stroke-width="1.5" transform="rotate({rot} {cx} {top + s / 2:.1f})"/>')
    b.append(f'<path d="M244 70 h40" stroke="{AMB}" stroke-width="1.5"/>' + t(290, 74, "muzning ozgina qismi suv ustida", "sm", "start", AMB))
    b.append(f'<path d="M210 110 h74" stroke="{AMB}" stroke-width="1.5"/>' + t(290, 114, "≈ 92 % suv ostida", "sm", "start", AMB))
    b.append(t(300, 160, "muz: 920 kg/m³", "b", "start") + t(300, 186, "suv: 1000 kg/m³", "b", "start", WATER))
    b.append(t(300, 214, "920 < 1000 → muz suzadi", "b", "start", GRN))
    return fig("".join(b), "2-rasm. Choy yoki sharbatdagi muz bo‘laklari hech qachon cho‘kmaydi: muz suvdan siyrak. Bo‘lakning qariyb 92 foizi suv ostida turadi.", h=236)


def f_banka():
    """Oshpaz va banka: moy suv ustida."""
    x, y, w, h = 200, 50, 110, 170
    b = [odam("oshpaz", 86, 250, 200),
         f'<rect x="{x - 6}" y="{y - 16}" width="{w + 12}" height="16" rx="4" fill="#94a3b8" stroke="#475569"/>',
         f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#cfe8ff14" stroke="#9cc3e6" stroke-width="2.5"/>',
         f'<rect x="{x + 3}" y="{y + 30}" width="{w - 6}" height="60" fill="#facc1599"/>',
         f'<rect x="{x + 3}" y="{y + 90}" width="{w - 6}" height="{h - 93}" rx="10" fill="{WATER}66"/>',
         f'<line x1="{x + 3}" y1="{y + 90}" x2="{x + w - 3}" y2="{y + 90}" stroke="#ca8a04" stroke-width="2"/>']
    for cx, cy in [(225, 105), (262, 120), (286, 98)]:
        b.append(f'<ellipse cx="{cx}" cy="{cy}" rx="6" ry="4" fill="#fde68a"/>')
    # zaytun moyi shishasi
    b.append('<path d="M360 220 v-96 q0 -14 12 -20 v-26 h16 v26 q12 6 12 20 v96z" fill="#a3e63566" stroke="#65a30d" stroke-width="1.5"/><rect x="372" y="70" width="16" height="10" fill="#365314"/>')
    b.append(t(380, 240, "zaytun moyi", "sm"))
    b.append(t(460, 104, "moy — tepada", "b", col="#facc15") + t(460, 126, "920 kg/m³", "sm"))
    b.append(t(460, 176, "suv — pastda", "b", col=WATER) + t(460, 198, "1000 kg/m³", "sm"))
    return fig("".join(b), "3-rasm. Oshpaz bankaga suv va zaytun moyi quydi. Silkitsa ham, biroz kutgach moy yana tepaga chiqadi: siyrak suyuqlik zich suyuqlik ustida suzadi.", h=250)


TABLE = [("suv", "suyuq/metallmas", 1000), ("etanol", "suyuq/metallmas", 800), ("zaytun moyi", "suyuq/metallmas", 920), ("simob", "suyuq/metall", 13500),
         ("muz", "qattiq/metallmas", 920), ("olmos", "qattiq/metallmas", 3500), ("po‘kak", "qattiq/metallmas", 250), ("bo‘r", "qattiq/metallmas", 2700),
         ("temir", "qattiq/metall", 7900), ("volfram", "qattiq/metall", 19300), ("alyuminiy", "qattiq/metall", 2700), ("oltin", "qattiq/metall", 19300)]


def jadval():
    n = lambda v: f"{v:,}".replace(",", " ")
    rows = [(f"<b>{a}</b>", b, n(v), ("1,000 (namuna)" if a == "suv" else "0,800 (namuna)" if a == "etanol" else "?")) for a, b, v in TABLE]
    return ('<p class="muted" style="text-align:center"><b>1.1-jadval.</b> Ayrim qattiq va suyuq moddalarning zichligi</p>'
            + table(["Modda", "Holati / turi", "Zichligi (kg/m³)", "Zichligi (g/cm³)"], rows))


def f_metall():
    rows = sorted([r for r in TABLE if r[0] not in ("suv", "etanol")], key=lambda r: r[2])
    x0, w, y0, h = 120, 360, 34, 22
    X = lambda v: x0 + v / 20000 * w
    b = [t(300, 18, "Metall (qizil) va metallmas (yashil) moddalar zichligi, kg/m³", "sm")]
    for v in (0, 5000, 10000, 15000, 20000):
        b.append(f'<line x1="{X(v):.1f}" y1="{y0 - 6}" x2="{X(v):.1f}" y2="{y0 + len(rows) * h}" stroke="#334155" stroke-dasharray="2 3"/>'
                 + t(round(X(v), 1), y0 + len(rows) * h + 16, f"{v:,}".replace(",", " "), "sm"))
    for i, (nm, tur, v) in enumerate(rows):
        y = y0 + i * h; met = "metall" in tur and "metallmas" not in tur
        b.append(f'<rect x="{x0}" y="{y}" width="{max(X(v) - x0, 2):.1f}" height="{h - 7}" rx="3" fill="{RED if met else GRN}"/>')
        b.append(t(x0 - 8, y + 12, nm, "sm", "end") + t(round(X(v) + 6, 1), y + 12, f"{v:,}".replace(",", " "), "sm", "start"))
    y = y0 + 3 * h  # bo‘r va alyuminiy
    b.append(f'<rect x="{x0 - 112}" y="{y0 + 3 * h - 4}" width="{X(2700) - x0 + 170:.1f}" height="{2 * h + 2}" rx="6" fill="none" stroke="{AMB}" stroke-width="1.6" stroke-dasharray="5 3"/>')
    b.append(t(X(2700) + 66, y0 + 4 * h + 4, "← bir xil!", "b", "start", AMB))
    return fig("".join(b), "4-rasm. 1.1-jadvaldagi moddalar zichlik bo‘yicha tartiblangan. Metallmas bo‘r alyuminiy bilan teng, olmos esa alyuminiydan zich — «metallar doim zichroq» degan fikr to‘liq to‘g‘ri emas.", h=300)


def f_oltin():
    """20 × 15 × 10 cm oltin quyma va o‘quvchi."""
    u = 7  # px / cm
    x0, y0 = 70, 190; a, c, hh = 20 * u, 15 * u * .5, 10 * u
    top = [(x0, y0 - hh), (x0 + a, y0 - hh), (x0 + a + c, y0 - hh - c), (x0 + c, y0 - hh - c)]
    side = [(x0 + a, y0), (x0 + a + c, y0 - c), (x0 + a + c, y0 - hh - c), (x0 + a, y0 - hh)]
    P = lambda ps, f: f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in ps)}" fill="{f}" stroke="#854d0e" stroke-width="1.4"/>'
    b = [f'<rect x="{x0}" y="{y0 - hh}" width="{a}" height="{hh}" fill="{GOLD}" stroke="#854d0e" stroke-width="1.4"/>', P(top, "#fde047"), P(side, "#ca8a04")]
    b.append(t(x0 + a / 2, y0 - hh / 2 + 6, "Au", "b", col="#713f12"))
    b.append(f'<line x1="{x0}" y1="{y0 + 14}" x2="{x0 + a}" y2="{y0 + 14}" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x0 + a / 2, y0 + 32, "20 cm", "b", col=AMB))
    b.append(f'<line x1="{x0 - 14}" y1="{y0}" x2="{x0 - 14}" y2="{y0 - hh}" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x0 - 20, y0 - hh / 2 + 5, "10 cm", "b", "end", AMB))
    b.append(t(x0 + c / 2 - 6, y0 - hh - c / 2 - 4, "15 cm", "b", "end", AMB))
    b.append(odam("oquvchi", 330, 228, 150))
    b.append(t(330, 244, "7-sinf o‘quvchisi ≈ 45 kg", "sm"))
    b.append(t(480, 60, "V = 20 · 15 · 10 = ? cm³", "b", col=CYN) + t(480, 92, "m = ρ · V = ?", "b", col=AMB))
    b.append(t(480, 130, "Kichkina «g‘isht»,", "sm") + t(480, 150, "lekin uni bir o‘zingiz", "sm") + t(480, 170, "ko‘tara olmaysiz!", "sm"))
    return fig("".join(b), "5-rasm. O‘lchamlari 20 cm × 15 cm × 10 cm bo‘lgan oltin quyma maktab sumkasidan kichik, ammo massasi 7-sinf o‘quvchisinikidan ham katta.", h=256)


def f_usta():
    """Usta kumushrang metall bo‘lagini tortadi va hajmini o‘lchaydi."""
    b = ['<clipPath id="us"><rect x="4" y="40" width="84" height="186" rx="14"/></clipPath>'
         '<image href="img/odam/usta.webp" x="4" y="40" width="84" height="186" preserveAspectRatio="xMidYMid slice" clip-path="url(#us)"/>'
         '<rect x="4" y="40" width="84" height="186" rx="14" fill="none" stroke="#94a3b8" stroke-width="1.5"/>']
    b.append(f'<rect x="145" y="132" width="30" height="16" rx="3" fill="#cbd5e1" stroke="#64748b"/>' + scale_pan(160, 148, "270,0 g"))
    b.append(t(160, 214, "1) massa", "b"))
    c1, _ = cyl(240, 40, 60, 160, 20, 50, 40, 70, step=10, minor=5)
    c2, Y2 = cyl(380, 40, 60, 160, 20, 64, 40, 70, step=10, minor=5)
    b += [c1, c2, f'<rect x="396" y="168" width="28" height="16" rx="3" fill="#cbd5e1" stroke="#64748b"/>',
          f'<path d="M326 110 h46" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>',
          t(270, 220, "50,0 ml", "b"), t(410, 220, "64,0 ml", "b"), t(340, 244, "2) hajm: 64,0 − 50,0 = 14,0 cm³", "b", col=CYN)]
    b.append(t(530, 80, "ρ = m : V", "b", "end", AMB) + t(530, 104, "= ?", "b", "end", AMB))
    return fig("".join(b), "6-rasm. Metallga ishlov beruvchi usta bo‘lakning massasini tarozida (270,0 g = 0,270 kg), hajmini esa menzurkada siqib chiqarish usulida (14,0 cm³) o‘lchaydi.", h=256)


def f_nomzod():
    """Kumushrang va sariq metallar: zichlik bo‘yicha tanlash."""
    items = [("alyuminiy", 2700, "#cbd5e1"), ("temir", 7900, "#94a3b8"), ("kumush", 10500, "#e5e7eb"), ("volfram", 19300, "#9ca3af"), ("oltin", 19300, GOLD)]
    b = []
    for i, (nm, v, col) in enumerate(items):
        x = 18 + i * 110
        b.append(f'<rect x="{x}" y="40" width="94" height="60" rx="10" fill="{col}" stroke="#334155"/>' + t(x + 47, 76, f"{v:,}".replace(",", " "), "b", col="#0f172a"))
        b.append(t(x + 47, 120, nm, "b") + t(x + 47, 140, "sariq" if nm == "oltin" else "kumushrang", "sm"))
    b.append(t(280, 24, "zichlik, kg/m³", "sm"))
    b.append(f'<rect x="{18 + 3 * 110 - 6}" y="30" width="{2 * 110 + 2}" height="122" rx="12" fill="none" stroke="{AMB}" stroke-width="2" stroke-dasharray="6 4"/>')
    b.append(t(280, 178, "19 300 kg/m³ — ikkita nomzod: volfram yoki oltin", "b", col=AMB))
    b.append(t(280, 202, "bo‘lak kumushrang → volfram (oltin sariq bo‘ladi)", "b", col=GRN))
    return fig("".join(b), "7-rasm. Zichlik moddani «tanib olish»ga yordam beradi. Zichligi bir xil bo‘lsa, rangi kabi boshqa belgilarga ham qaraladi.", h=216)


def f_kallak():
    """Olti qirrali teshikli metall kallak (gayka kaliti boshi) va zichlikni topish bosqichlari."""
    def kallak(cx, cy, r):
        yc = cy - r * .2
        hx = " ".join(f"{cx + r * .55 * math.cos(k * math.pi / 3):.1f},{yc + r * .55 * .35 * math.sin(k * math.pi / 3):.1f}" for k in range(6))
        return (f'<rect x="{cx - r}" y="{cy - r * .2}" width="{2 * r}" height="{r * 1.1}" fill="#6b7280" stroke="#1f2937"/>'
                f'<ellipse cx="{cx}" cy="{cy + r * .9}" rx="{r}" ry="{r * .35}" fill="#6b7280" stroke="#1f2937"/>'
                f'<ellipse cx="{cx}" cy="{cy - r * .2}" rx="{r}" ry="{r * .35}" fill="#9ca3af" stroke="#1f2937"/>'
                f'<polygon points="{hx}" fill="#1f2937"/>')
    b = [kallak(70, 100, 26), scale_pan(70, 140, "128,4 g"), t(70, 210, "1) tarozi: m", "b")]
    c1, _ = cyl(170, 30, 56, 160, 20, 60, 40, 80, step=10, minor=5)
    c2, _ = cyl(300, 30, 56, 160, 20, 76, 40, 80, step=10, minor=5, stone=kallak(328, 160, 16) + '<path d="M328 147 V44" stroke="#e2e8f0" stroke-width="1"/>')
    b += [c1, c2, t(198, 210, "2) V₀ = 60 ml", "b"), t(328, 210, "3) V₁ = 76 ml", "b"), f'<path d="M248 100 h38" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>',
          t(328, 236, "ipga bog‘lab botiramiz", "sm")]
    b.append(t(490, 70, "4) V = V₁ − V₀", "b", col=CYN) + t(490, 94, "= 16 cm³", "b", col=CYN))
    b.append(t(490, 132, "ρ = m : V", "b", col=AMB) + t(490, 156, "= 128,4 : 16", "sm") + t(490, 180, "≈ 8,0 g/cm³", "b", col=AMB) + t(490, 204, "(po‘lat)", "sm", col=GRN))
    return fig("".join(b), "8-rasm. Noto‘g‘ri shakldagi metall buyum (gayka kalitining kallagi) zichligini topish: tarozi, menzurka, ip. Sonlar — namuna sifatida.", h=250)


# ---------------- Testlar ----------------
QZ_BIRLIK = [
    ("Temirning zichligi 7900 kg/m³. U g/cm³ da qancha?", ["7900 g/cm³", "79 g/cm³", "7,9 g/cm³", "0,79 g/cm³"], 2, "kg/m³ dan g/cm³ ga: 1000 ga bo‘lamiz. 7900 : 1000 = 7,9 g/cm³."),
    ("Qaysi moddaning zichligi 1 g/cm³ ga teng?", ["muz", "suv", "zaytun moyi", "spirt"], 1, "Suvning zichligi 1000 kg/m³ = 1 g/cm³. Muz va moy 0,92 g/cm³."),
    ("1 m³ da nechta cm³ bor?", ["100", "1000", "1 000 000", "10 000"], 2, "1 m = 100 cm, demak 1 m³ = 100 × 100 × 100 = 1 000 000 cm³."),
]
QZ_SUZ = [
    ("Po‘kak (250 kg/m³) suvga tashlansa nima bo‘ladi?", ["cho‘kadi", "suzadi", "suvda muallaq turadi", "eriydi"], 1, "250 < 1000 — po‘kak suvdan siyrak, shuning uchun suzadi."),
    ("Simob (13 500 kg/m³) ustiga temir sharcha (7900 kg/m³) qo‘yilsa-chi?", ["cho‘kadi", "suzadi", "simob bilan aralashadi", "bug‘lanadi"], 1, "Temir simobdan siyrak (7900 < 13 500) — u simob ustida suzadi!"),
]


# ---------------- Bo‘limlar ----------------
def sections(t_, probs, model, problem_card):
    """Sahifa bo‘limlari: (id, sarlavha, HTML). Raqamlar build.py da qo‘yiladi."""
    pc = {p["ref"]: p for p in probs}
    card = lambda n: problem_card(pc[f"1.2-mashq, {n}"])
    S = []
    S.append(("maqsad", "Ushbu mashqda",
              "<p>Oldingi mashqda birliklarni o‘tkazishni o‘rgandingiz. Endi bu ko‘nikmani <b>zichlik</b> bilan bog‘laymiz. Ushbu mashqda:</p>"
              "<ul><li>bir o‘lchov birligini boshqasiga almashtirasiz (kg/m³ ↔ g/cm³);</li>"
              "<li>zichlik formulasini qo‘llab, massa va zichlikni hisoblaysiz;</li>"
              "<li>jism suzishi yoki cho‘kishi uning zichligiga qanday bog‘liqligini tushuntirasiz.</li></ul>"
              "<p>Mashq uch pog‘onadan iborat: <b>Diqqatingizni jamlang!</b> (1–2-topshiriqlar), <b>Amaliy vazifa</b> (3–5) va <b>Murakkab vazifa</b> (6). Har topshiriqdan oldin qisqa tushuntirish va hayotiy rasm bor. Avval o‘qing, so‘ng javobni o‘zingiz yozib, «Tekshirish» tugmasini bosing.</p>"
              f'<p><a class="secondary btn" href="{t_["file"]}">← 1.2-mavzu nazariyasiga qaytish</a></p>'))
    S.append(("tushuncha", "Tayanch tushunchalar",
              box("Zichlik", [("Zichlik", "modda massasining uning hajmiga nisbati; 1 m³ (yoki 1 cm³) moddaning massasi"),
                              ("Birliklari", "kg/m³ (SI) va g/cm³; 1 g/cm³ = 1000 kg/m³"),
                              ("Suzish sharti", "jism zichligi suyuqlik zichligidan kichik bo‘lsa, jism suzadi; katta bo‘lsa, cho‘kadi")])
              + "<h3>Asosiy formulalar</h3>"
              + "".join(f'<div class="formula">{f}</div>' for f in [r"\(\text{zichlik} = \dfrac{\text{massa}}{\text{hajm}},\qquad \rho = \dfrac{m}{V}\)",
                                                                   r"\(m = \rho V,\qquad V = \dfrac{m}{\rho}\)",
                                                                   r"\(1\ \text{g/cm}^3 = 1000\ \text{kg/m}^3,\quad 1\ \text{m}^3 = 10^6\ \text{cm}^3 = 10^9\ \text{mm}^3\)"])
              + '<div class="callout warn"><b>Eslatma</b>Birlikni o‘tkazganda natijani yoddan yozmang — har safar hisoblang. Masalan, 1 m = 1000 mm bo‘lgani uchun 1 m³ = 1000 mm × 1000 mm × 1000 mm = 1 000 000 000 mm³ = 10⁹ mm³.</div>'))
    S.append(("diqqat", "Diqqatingizni jamlang!",
              "<h3>Zichlikning ikki birligi</h3>"
              "<p>Zichlik ikki xil birlikda yoziladi. SI birligi — <b>kg/m³</b> (1 kubometr moddaning massasi kilogrammda). Laboratoriyada esa ko‘pincha <b>g/cm³</b> qulay: kichik jismlarni grammda tortamiz, hajmini santimetr kubda o‘lchaymiz.</p>"
              "<p>Ular orasidagi bog‘lanishni bitta shisha suv bilan tushunish oson. 1 litrli shishadagi suvning hajmi 1000 cm³, massasi 1000 g. Demak, 1 cm³ suvning massasi 1 g, ya’ni <b>1 g/cm³</b>. Xuddi shu suvning 1 m³ i 1000 kg — <b>1000 kg/m³</b>. Ikkisi ham suvning zichligi, faqat birligi boshqa:</p>"
              '<div class="formula">\\(1\\ \\text{g/cm}^3 = 1000\\ \\text{kg/m}^3\\)</div>'
              + f_shisha() +
              "<p><b>Qoida:</b> kg/m³ dagi sonni <b>1000 ga bo‘lsangiz</b>, g/cm³ hosil bo‘ladi. Masalan, etanol: 800 kg/m³ = 800 : 1000 = 0,800 g/cm³. Teskarisiga 1000 ga ko‘paytiriladi.</p>"
              + bil("Nega aynan 1000? 1 m³ da 1 000 000 cm³ bor, 1 kg da esa 1000 g. Ikkisini bo‘lsak: 1 000 000 : 1000 = 1000. Shuning uchun sonlar o‘zgaradi, lekin moddaning o‘zi o‘zgarmaydi.")
              + "<h3>1.1-jadval: moddalar zichligi</h3>"
              "<p>Quyidagi jadvalda kundalik hayotda uchraydigan qattiq va suyuq moddalar berilgan: oshxonadagi zaytun moyi, termometrdagi simob, muzlatkichdagi muz, uzukdagi olmos, shisha tiqindagi po‘kak, doskadagi bo‘r. Birinchi ikki qator namuna sifatida to‘ldirilgan.</p>"
              + jadval()
              + "<h4>O‘zingizni sinang</h4>" + quiz(QZ_BIRLIK, "m12-bir")
              + "<h3>Muz nega suzadi?</h3>"
              "<p>Choyga muz tashlasangiz, u cho‘kmaydi — tepada suzib yuradi. Sababi zichlikda: muz <b>920 kg/m³</b>, suv <b>1000 kg/m³</b>. Zichligi suvnikidan <b>kichik</b> jism suvda suzadi, katta jism cho‘kadi. Bir xil hajmdagi muz bir xil hajmdagi suvdan yengil bo‘lgani uchun suv uni yuqoriga «itaradi».</p>"
              + f_stakan() + m3("suzish", 5)
              + bil("Ko‘pchilik moddalar qotganda zichroq bo‘ladi, suv esa aksincha: muzlaganda hajmi taxminan 9 % ga ortadi. Shuning uchun qishda ko‘l muzi ustida qoladi va ostidagi baliqlar yashashda davom etadi. Muzlatkichda unutilgan to‘la shisha idish ham shu sababli yorilib ketadi.")
              + "<h3>1-topshiriq</h3><p class=\"muted\">a) bandlarda jadvalning to‘rtinchi ustunini to‘ldirasiz: har bir modda uchun g/cm³ dagi qiymatni yozing, masalan <code>0,92 g/cm³</code>. Javob aniq bo‘lishi kerak. b) bandda javobni o‘zingiz yozing va namuna bilan solishtiring.</p>" + card(1)
              + "<h3>Ikki suyuqlik bitta bankada</h3>"
              "<p>Aralashmaydigan ikki suyuqlik bir idishga quyilsa, ular qatlam-qatlam bo‘lib joylashadi: <b>zichrog‘i pastga</b>, <b>siyragi tepaga</b>. Buni oshxonada ko‘rish mumkin — sho‘rvaning ustida yog‘ qalqib turadi.</p>"
              + f_banka() + m3("minora", 7)
              + sina("Shaffof stakanga yarmigacha suv quying, ustiga 2–3 qoshiq o‘simlik moyi soling va qoshiq bilan aralashtiring. Bir daqiqa kuzating: qaysi suyuqlik qayerga chiqadi? Natijani 1.1-jadval bilan solishtiring.")
              + "<h3>2-topshiriq</h3>" + card(2)))
    S.append(("amaliy", "Amaliy vazifa",
              "<h3>Metallar doim zichroqmi?</h3>"
              "<p>Temir, oltin, volfram juda zich, po‘kak va muz esa yengil. Shunga qarab «metallar metallmaslardan zichroq» degan xulosa chiqarish oson. Ammo fizikada xulosani <b>barcha</b> ma’lumotlar bilan tekshirish kerak: bitta qarshi misol ham umumiy qoidani buzadi. Jadvaldagi moddalarni zichlik bo‘yicha tartiblab ko‘ramiz.</p>"
              + f_metall() +
              "<p>Rasmga diqqat bilan qarang: bo‘r va alyuminiy qayerda turibdi? Olmos-chi? Javobingizni shu dalillar bilan yozing.</p>"
              + "<h3>3-topshiriq</h3>" + card(3)
              + "<h3>Zichlik ma’lum bo‘lsa, massani topamiz</h3>"
              "<p>Zichlik formulasidan massani ifodalash mumkin: \\(m = \\rho V\\). Buning uchun avval hajmni hisoblaymiz. To‘g‘ri burchakli quymaning hajmi — uchta o‘lchamining ko‘paytmasi: \\(V = a \\cdot b \\cdot c\\).</p>"
              "<ol><li>Hajm: 20 cm × 15 cm × 10 cm — natija cm³ da chiqadi.</li>"
              "<li>Zichlikni ham shu birlikka keltiring: 19 300 kg/m³ = 19,3 g/cm³.</li>"
              "<li>\\(m = \\rho V\\) — natija grammda; uni 1000 ga bo‘lib, kilogrammga o‘tkazing.</li></ol>"
              + f_oltin()
              + bil("Bank oltin quymalari odatda taxminan 12,4 kg bo‘ladi va uzunligi bor-yo‘g‘i 25 cm atrofida. Oltin juda zich: kichik bo‘lak ham juda og‘ir.")
              + "<h3>4-topshiriq</h3><p class=\"muted\">Massani kilogrammda yozing, masalan <code>12,5 kg</code>. (Kitobda «kg/m³ da» deb yozilgan — bu xato, massa kg da o‘lchanadi.)</p>" + card(4)
              + "<h3>Noma’lum metallni zichligi bo‘yicha aniqlaymiz</h3>"
              "<p>Har bir moddaning o‘z zichligi bor — bu uning «pasporti»ga o‘xshaydi. Usta topgan bo‘lakning massasi va hajmini bilsak, \\(\\rho = m/V\\) ni hisoblab, jadvaldan mos moddani qidiramiz. Birliklarga e’tibor bering: massa kg da, hajm cm³ da berilgan — avval massani grammga o‘tkazing (0,270 kg = 270 g).</p>"
              + f_usta() + m3("tosh", 3)
              + f_nomzod()
              + bil("Volfram — eng qiyin eriydigan metall (3422 °C). Undan cho‘g‘lanma lampochka tolasi, payvandlash elektrodlari va mustahkam parma uchlari yasaladi.")
              + "<h3>5-topshiriq</h3>" + card(5)))
    S.append(("murakkab", "Murakkab vazifa",
              "<p>Bu topshiriqda hisoblash emas, <b>tajriba rejasi</b> yoziladi. Buyum — teshigi olti qirrali metall kallak (gayka kalitining boshi). Uning shakli noto‘g‘ri: hajmini chizg‘ich bilan o‘lchab hisoblab bo‘lmaydi. Shuning uchun hajmni <b>siqib chiqarish usuli</b> bilan topamiz.</p>"
              + f_kallak() +
              "<h3>Rejani tuzishda yordam</h3>"
              "<ol><li><b>Asboblar:</b> qanday tarozi (aniqligi qancha)? Buyum sig‘adigan menzurka; suv; ingichka ip.</li>"
              "<li><b>Massa:</b> buyumni quruq holatda tortib, m ni yozing.</li>"
              "<li><b>Boshlang‘ich hajm:</b> menzurkaga buyumni to‘liq botira oladigan miqdorda suv quying, V₀ ni menisk pastidan, ko‘zni shkala sathida tutib o‘qing.</li>"
              "<li><b>Botirish:</b> buyumni ipga bog‘lab, suv sachramasligi uchun sekin to‘liq botiring; teshikda havo pufakchasi qolmasin. V₁ ni o‘qing.</li>"
              "<li><b>Hisoblash:</b> V = V₁ − V₀, ρ = m : V. Natijani 1.1-jadval bilan solishtiring.</li>"
              "<li><b>Aniqlik:</b> o‘lchashni 2–3 marta takrorlab, o‘rtachasini oling.</li></ol>"
              + sina("Uyda kichik tosh yoki kalit oling. Oshxona tarozisida torting, o‘lchov stakaniga suv quyib, buyumni botiring. Zichlikni hisoblab, 1.1-jadvaldagi moddalar bilan solishtiring.")
              + "<h3>6-topshiriq</h3><p class=\"muted\">Rejangizni yozing, so‘ng namuna bilan solishtiring.</p>" + card(6)))
    if model:
        S.append(("model3d", model[0], model[1]))
    S.append(("tatbiq", "Hayotda zichlik",
              "<p>Zichlikni bilish ko‘p kasblarda kerak bo‘ladi:</p>"
              "<ul><li><b>Zargar</b> uzuk zichligini o‘lchab, u haqiqiy oltinmi yoki soxta ekanini aniqlaydi.</li>"
              "<li><b>Muhandis</b> samolyot uchun yengil, lekin mustahkam alyuminiy qotishmalarini tanlaydi.</li>"
              "<li><b>Oshpaz</b> qaymoq va moyning sut ustiga chiqishini biladi.</li>"
              "<li><b>Dengizchi</b> kema yukini shunday joylaydiki, uning o‘rtacha zichligi suvnikidan kichik qoladi.</li></ul>"
              + bil("Qadimgi yunon olimi Arximed shoh tojining sof oltindan yasalganini zichlik orqali tekshirgan, degan rivoyat bor: toj botirilganda siqib chiqargan suv hajmi bir xil massadagi oltinnikidan ko‘p bo‘lgan — demak, unga yengilroq metall qo‘shilgan.")
              + "<h4>O‘zingizni sinang</h4>" + quiz(QZ_SUZ, "m12-suz")
              + '<p><a class="secondary btn" href="mavzu-1-3.html">1.3-mavzu: vaqtni o‘lchash →</a></p>'))
    return S
