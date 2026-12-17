"""1.2-mavzu («Zichlik») nazariyasi uchun o‘zimiz chizgan rasmlar (SVG). Kitob rasmlari ko‘chirilmagan.
Yordamchilar (svg, fig, t, cyl, stone) — gen/rasm11.py dan."""
import math
from rasm11 import fig, t, cyl, stone, AMB, CYN, RED, GRN, VIO

WATER = "#38bdf8"


def scale_pan(cx, y, txt, col=GRN):
    """Elektron tarozi: ustki tekis palla y da; ekranda ko‘rsatish."""
    return (f'<rect x="{cx - 62}" y="{y}" width="124" height="10" rx="3" fill="#cbd5e1" stroke="#64748b"/>'
            f'<rect x="{cx - 70}" y="{y + 10}" width="140" height="34" rx="6" fill="#334155" stroke="#1e293b"/>'
            f'<rect x="{cx - 40}" y="{y + 16}" width="80" height="22" rx="3" fill="#0b1a12" stroke="{col}"/>'
            + t(cx, y + 32, txt, "b", col=col))


def cube(cx, by, s, fill, edge="#1e293b"):
    """Psevdo-3D kub: pastki old qirra markazi (cx, by), qirra s px."""
    d = s * .35
    x0, y0 = cx - s / 2 - d / 2, by
    return (f'<polygon points="{x0},{y0} {x0 + s},{y0} {x0 + s},{y0 - s} {x0},{y0 - s}" fill="{fill}" stroke="{edge}"/>'
            f'<polygon points="{x0},{y0 - s} {x0 + s},{y0 - s} {x0 + s + d},{y0 - s - d} {x0 + d},{y0 - s - d}" fill="{fill}" stroke="{edge}" style="filter:brightness(1.25)"/>'
            f'<polygon points="{x0 + s},{y0} {x0 + s + d},{y0 - d} {x0 + s + d},{y0 - s - d} {x0 + s},{y0 - s}" fill="{fill}" stroke="{edge}" style="filter:brightness(.75)"/>')


def f_bir_hajm():
    b = [t(280, 20, "Uchala kubning hajmi bir xil: V = 100 cm³", "b")]
    for cx, col, nm, m in [(95, "#c98d4a", "yog‘och", "50 g"), (280, "#cbd5e1", "alyuminiy", "270 g"), (465, "#64748b", "qo‘rg‘oshin", "1134 g")]:
        b.append(cube(cx, 128, 70, col) + scale_pan(cx, 128, m) + t(cx, 196, nm, "b"))
    b.append(t(280, 222, "Hajm bir xil, massa har xil: moddalarning zichligi har xil", "", col=AMB))
    return fig("".join(b), "1-rasm. Bir xil hajmdagi uchta kub: yog‘och yengil, qo‘rg‘oshin esa yog‘ochdan qariyb 23 marta og‘ir.", h=232)


def f_uchburchak():
    b = ['<polygon points="140,30 40,200 240,200" fill="#1d4ed822" stroke="#22b8cf" stroke-width="2"/>',
         '<line x1="85" y1="125" x2="195" y2="125" stroke="#22b8cf" stroke-width="2"/>', '<line x1="140" y1="125" x2="140" y2="200" stroke="#22b8cf" stroke-width="2"/>',
         t(140, 108, "m", "b", col=AMB), t(105, 172, "ρ", "b", col=CYN), t(175, 172, "V", "b", col=GRN),
         t(300, 60, "Qidirilgan kattalikni yoping:", "", "start"),
         t(300, 98, "ρ = m : V   (massa : hajm)", "b", "start", CYN),
         t(300, 134, "m = ρ · V   (zichlik × hajm)", "b", "start", AMB),
         t(300, 170, "V = m : ρ   (massa : zichlik)", "b", "start", GRN)]
    return fig("".join(b), "2-rasm. Zichlik «uchburchagi»: qaysi kattalik kerak bo‘lsa, shuni barmoq bilan yoping — qolgan ikkitasi formulani ko‘rsatadi.", h=215)


def f_birlik():
    b = []
    # 1 m³ suv
    b.append(cube(110, 190, 120, "#38bdf855", "#22b8cf") + t(110, 30, "1 m³ suv", "b") + t(110, 212, "massasi 1000 kg", "b", col=AMB))
    b.append(cube(300, 190, 50, "#38bdf855", "#22b8cf") + t(300, 110, "1 dm³ = 1 l suv", "b") + t(300, 212, "1 kg", "b", col=AMB))
    b.append(cube(440, 190, 14, "#38bdf8aa", "#22b8cf") + t(440, 150, "1 cm³ = 1 ml suv", "b") + t(440, 212, "1 g", "b", col=AMB))
    b.append(t(280, 244, "1000 kg/m³ = 1 kg/dm³ = 1 g/cm³", "b", col=CYN))
    b.append(t(280, 268, "g/cm³ → kg/m³: 1000 ga ko‘paytiring; kg/m³ → g/cm³: 1000 ga bo‘ling", "sm"))
    return fig("".join(b), "3-rasm. Suv zichligi uch xil birlikda. 1 m³ da 1 000 000 cm³ bor, lekin 1 kg da atigi 1000 g, shuning uchun ko‘paytuvchi 1000.", h=280)


DENS = [("vodorod", .09), ("havo", 1.29), ("po‘kak", 250), ("yog‘och (qarag‘ay)", 500), ("spirt", 790), ("muz", 920), ("suv", 1000),
        ("alyuminiy", 2700), ("temir", 7900), ("qo‘rg‘oshin", 11340), ("simob", 13600), ("oltin", 19300)]


def f_jadval():
    b = []
    x0, w, y0, h = 150, 360, 30, 21
    lo, hi = math.log10(.05), math.log10(40000)
    X = lambda v: x0 + (math.log10(v) - lo) / (hi - lo) * w
    for p in (0.1, 1, 10, 100, 1000, 10000):
        b.append(f'<line x1="{X(p):.1f}" y1="{y0 - 6}" x2="{X(p):.1f}" y2="{y0 + len(DENS) * h}" stroke="#334155" stroke-dasharray="2 3"/>')
        b.append(t(round(X(p), 1), y0 + len(DENS) * h + 16, f"{p:g}".replace("10000", "10 000").replace("0.1", "0,1"), "sm"))
    xw = X(1000)
    for i, (nm, v) in enumerate(DENS):
        y = y0 + i * h
        col = "#a78bfa" if v < 2 else (WATER if nm == "suv" else (GRN if v < 1000 else RED))
        b.append(f'<rect x="{x0}" y="{y}" width="{X(v) - x0:.1f}" height="{h - 6}" rx="3" fill="{col}"/>')
        b.append(t(x0 - 8, y + 12, nm, "sm", "end"))
        b.append(t(round(X(v) + 6, 1), y + 12, f"{v:g}".replace(".", ",") if v < 10 else f"{v:,.0f}".replace(",", " "), "sm", "start"))
    b.append(f'<line x1="{xw:.1f}" y1="{y0 - 10}" x2="{xw:.1f}" y2="{y0 + len(DENS) * h}" stroke="{WATER}" stroke-width="2"/>')
    b.append(t(round(xw, 1), y0 - 14, "suv: 1000", "b", col=WATER))
    b.append(t(x0 + w / 2, y0 + len(DENS) * h + 36, "zichlik, kg/m³ (logarifmik shkala)", "sm"))
    return fig("".join(b), "4-rasm. Ayrim moddalar zichligi. Yashil — suvdan siyrak (suvda suzadi), qizil — suvdan zich (cho‘kadi), binafsha — gazlar.", h=330)


def tank(x, y, w, h, lev, col=WATER):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#cfe8ff10" stroke="#9cc3e6" stroke-width="2"/>'
            f'<rect x="{x + 2}" y="{lev}" width="{w - 4}" height="{y + h - lev - 2}" fill="{col}44"/>'
            f'<line x1="{x + 2}" y1="{lev}" x2="{x + w - 2}" y2="{lev}" stroke="{col}" stroke-width="2"/>')


def f_suzish():
    lev = 80
    b = [tank(40, 40, 480, 170, lev)]
    items = [(100, "po‘kak", "#e3b778", .25), (190, "qarag‘ay", "#c98d4a", .5), (280, "muz", "#e0f2fe", .92), (370, "suv tomchisi", None, 1), (450, "temir", "#64748b", 7.9)]
    s = 40
    for cx, nm, col, r in items:
        if col is None:
            b.append(t(cx, 150, "ρ = ρ(suv):", "sm") + t(cx, 166, "suv ichida «muallaq»", "sm"))
            continue
        if r < 1:
            top = lev - s * (1 - r)
            b.append(f'<rect x="{cx - s / 2}" y="{top:.1f}" width="{s}" height="{s}" rx="3" fill="{col}" stroke="#1e293b"/>')
            b.append(t(cx, top - 8, f"{round(r * 100)} % botgan", "sm", col=GRN))
        else:
            b.append(f'<rect x="{cx - s / 2}" y="{210 - s - 2}" width="{s}" height="{s}" rx="3" fill="{col}" stroke="#1e293b"/>' + t(cx, 156, "cho‘kdi", "sm", col=RED))
        b.append(t(cx, 30, nm, "b"))
    b.append(t(280, 232, "Suzayotgan jismning botgan ulushi = ρ(jism) : ρ(suv)", "b", col=AMB))
    return fig("".join(b), "5-rasm. Suvdan siyrak jismlar suzadi; ularning qancha qismi botishi zichliklar nisbatiga teng. Temir cho‘kadi.", h=245)


def f_aysberg():
    lev = 80
    b = [f'<rect x="20" y="{lev}" width="520" height="170" fill="#0e749055"/><line x1="20" y1="{lev}" x2="540" y2="{lev}" stroke="{WATER}" stroke-width="2"/>']
    above = '160,80 190,40 230,52 255,22 290,58 330,44 360,80'
    below = '160,80 120,140 140,210 210,245 320,240 400,190 410,120 360,80'
    b.append(f'<polygon points="{above}" fill="#f8fafc" stroke="#94a3b8"/><polygon points="{below}" fill="#bae6fd88" stroke="#7dd3fc"/>')
    b.append(f'<path d="M430 40 v38" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(440, 62, "≈ 1/10 qismi suv ustida", "sm", "start", AMB))
    b.append(f'<path d="M430 84 v150" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(440, 160, "≈ 9/10 qismi suv ostida", "sm", "start", AMB))
    b.append(t(80, 120, "dengiz suvi", "sm") + t(80, 136, "≈ 1025 kg/m³", "sm") + t(260, 150, "muz ≈ 920 kg/m³", "b"))
    return fig("".join(b), "6-rasm. Aysberg: muz suvdan siyrak, shuning uchun suzadi, lekin uning katta qismi suv ostida yashiringan.", h=255)


def f_kub_tarozi():
    b = [cube(130, 120, 80, "#cbd5e1"), scale_pan(130, 120, "72,9 g"), t(130, 198, "1) massa: tarozi", "b")]
    b.append(f'<rect x="270" y="100" width="150" height="20" rx="3" fill="#f3e6c4" stroke="#b08d4a"/>')
    for i in range(0, 61):
        X = 280 + i * 2.2
        L = 10 if i % 10 == 0 else 6 if i % 5 == 0 else 3
        b.append(f'<line x1="{X:.1f}" y1="100" x2="{X:.1f}" y2="{100 + L}" stroke="#1c1c22" stroke-width=".7"/>')
    b.append(cube(318, 100, 66, "#cbd5e1") + t(345, 198, "2) qirra: a = 3,0 cm", "b"))
    b.append(t(500, 60, "V = a³ = 27,0 cm³", "b", col=CYN) + t(500, 92, "ρ = m : V", "b") + t(500, 120, "= 72,9 g : 27,0 cm³", "sm") + t(500, 148, "= 2,70 g/cm³", "b", col=AMB) + t(500, 172, "→ alyuminiy", "sm", col=GRN))
    return fig("".join(b), "7-rasm. To‘g‘ri shakldagi jism: massani tarozida, o‘lchamlarni chizg‘ichda o‘lchab, hajmni hisoblaymiz.", h=210)


def f_tosh():
    b = [stone(110, 104, 26), scale_pan(110, 130, "93,6 g"), t(110, 200, "1) massa", "b")]
    c1, Y1 = cyl(250, 30, 70, 160, 20, 60, 0, 100, step=20, minor=4)
    c2, Y2 = cyl(400, 30, 70, 160, 20, 96, 0, 100, step=20, minor=4, stone=stone(435, 170, 16))
    b += [c1, c2, t(285, 214, "V₁ = 60 ml", "b"), t(435, 214, "V₂ = 96 ml", "b"), f'<path d="M330 110 h50" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>',
          t(285, 240, "2) hajm: siqib chiqarish usuli", "b"),
          t(500, 260, "V = 96 − 60 = 36 cm³;  ρ = 93,6 g : 36 cm³ = 2,6 g/cm³", "b", "end", AMB)]
    return fig("".join(b), "8-rasm. Noto‘g‘ri shakldagi jism: massani tarozida, hajmni menzurkada siqib chiqarish usulida topamiz.", h=272)


def f_suyuqlik():
    c1, _ = cyl(90, 20, 70, 150, 20, 0.001, 0, 100, step=20, minor=4)
    c2, _ = cyl(370, 20, 70, 150, 20, 80, 0, 100, step=20, minor=4)
    b = [c1, c2, scale_pan(125, 172, "0,0 g"), scale_pan(405, 172, "63,2 g"),
         t(125, 236, "1) bo‘sh menzurka, tarozi «nol»", "sm"), t(405, 236, "2) 80 ml spirt quyildi", "sm"),
         f'<path d="M210 100 h120" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>', t(270, 90, "suyuqlik quyamiz", "sm", col=AMB),
         t(280, 262, "ρ = 63,2 g : 80 cm³ = 0,79 g/cm³", "b", col=AMB)]
    return fig("".join(b), "9-rasm. Suyuqlik zichligi: tarozi «nol»ga keltirilgach, u faqat suyuqlik massasini ko‘rsatadi; hajm menzurka shkalasidan o‘qiladi.", h=272)


def f_minora():
    L = [("asal", "#d97706", 1.42), ("glitserin", "#ef4444", 1.26), ("suv", "#38bdf8", 1.00), ("o‘simlik moyi", "#facc15", .92), ("spirt", "#e2e8f0", .79)]
    x, w, y, hh = 200, 120, 30, 44
    b = [f'<rect x="{x - 4}" y="{y - 10}" width="{w + 8}" height="{hh * 5 + 14}" rx="10" fill="#cfe8ff10" stroke="#9cc3e6" stroke-width="2"/>']
    for i, (nm, col, r) in enumerate(reversed(L)):
        yy = y + i * hh
        b.append(f'<rect x="{x}" y="{yy}" width="{w}" height="{hh}" fill="{col}88"/>')
        b.append(t(x - 12, yy + 27, nm, "sm", "end") + t(x + w + 12, yy + 27, f"{r:.2f} g/cm³".replace(".", ","), "sm", "start"))
    # sharchalar: plastmassa 0,95 — moy/suv chegarasida; uzum 1,1 — suv/glitserin chegarasida; po‘kak — spirt ustida
    for cx, cy, col, nm in [(235, y + 3 * hh, "#22c55e", "plastmassa 0,95"), (285, y + 4 * hh - 2, "#7c3aed", "uzum 1,1"), (225, y - 2, "#e3b778", "po‘kak 0,25")]:
        b.append(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{col}" stroke="#0f172a"/>')
    b.append(t(440, 70, "eng siyrak — tepada", "sm", "start", GRN) + t(440, 230, "eng zich — pastda", "sm", "start", RED))
    b.append(f'<path d="M430 80 v140" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>' + t(470, 150, "ρ ortadi", "b", "start", AMB))
    return fig("".join(b), "10-rasm. Zichlik minorasi: aralashmaydigan suyuqliklar zichligi bo‘yicha qatlamlanadi; har bir jism o‘zidan siyrak va zichroq qatlamlar chegarasida to‘xtaydi.", h=260)


def f_kema():
    b = [tank(20, 70, 520, 150, 120)]
    b.append(cube(110, 210, 26, "#64748b") + t(110, 240, "temir bo‘lagi — cho‘kadi", "sm", col=RED))
    b.append('<path d="M250 100 h200 l-20 45 h-160z" fill="#64748b" stroke="#0f172a" stroke-width="2"/>'
             '<path d="M262 104 h176 l-16 36 h-144z" fill="#0b1426"/>')
    b.append(t(350, 92, "xuddi shu temirdan kema: ichi havo", "sm") + t(350, 172, "o‘rtacha zichlik < 1000 kg/m³ — suzadi", "sm", col=GRN))
    b.append(t(280, 30, "ρ(o‘rtacha) = m(temir + havo + yuk) : V(butun kema)", "b", col=AMB))
    b.append(t(280, 50, "yuk ortsa, kema chuqurroq botadi", "sm"))
    return fig("".join(b), "11-rasm. Temirning zichligi suvnikidan 8 marta katta, lekin ichi bo‘sh kemaning o‘rtacha zichligi suvnikidan kichik — kema suzadi.", h=250)
