"""1.1-mashq (mashq kitobi 8–9-betlar) — batafsil sahifa: har topshiriq oldidan bosqichma-bosqich tushuntirish,
o‘zimiz chizgan hayotiy rasmlar (SVG), «Bilasizmi?» / «Sinab ko‘ring» va 3D sahnalarga havolalar.
Kitob rasmlari ko‘chirilmagan, matn o‘z so‘zlarimiz bilan."""
from rasm11 import fig, t, ruler, AMB, CYN, RED, GRN, VIO
from nazariya11 import m3, box, bil, sina
from common import quiz
import math

INK = "#7c2d12"


def _dk(c, f=.68):
    """Rangni to‘qroq qilish (soya va chegara uchun)."""
    c = c.lstrip("#")[:6]
    return "#" + "".join(f"{int(int(c[i:i + 2], 16) * f):02x}" for i in (0, 2, 4))


def person(x, yf, h, col="#60a5fa", lab=None, hair="short", hat=None, apron=None, sleeve="short",
           skin="#f2c9a0", hcol="#3b2416", pants="#2f4a6d", shoes="#1f2937", arm_r=None, arm_l=None):
    """Hayotiy odam qiyofasi (oldidan ko‘rinish): x — o‘rta, yf — oyoq sathi, h — bo‘yi (px).
    Tana 100 birlikli koordinatada chiziladi (oyoq 0, bosh tepasi −100), keyin h/100 ga masshtablanadi.
    hair: short | long; hat: chef (oshpaz qalpog‘i); apron: fartuk rangi; sleeve: short | long.
    arm_r / arm_l: ((tirsak x, y), (bilak x, y)) — qo‘lni ko‘tarish yoki bukish (o‘ng qo‘l — rasmda o‘ngda, x > 0)."""
    S, sd, pd = _dk(skin, .78), _dk(col), _dk(pants)
    o = [f'<g transform="translate({x} {yf}) scale({h / 100:.3f})" stroke-linejoin="round">',
         '<ellipse cx="0" cy="0" rx="15" ry="2.6" fill="#000" opacity=".28"/>']
    if hair == "long" and hat is None:  # yelkagacha tushgan soch — boshdan orqada
        o.append(f'<path d="M-7.4 -93 Q-8.6 -102 0 -102 Q8.6 -102 7.4 -93 L8.6 -79 Q4 -77.5 0 -80 Q-4 -77.5 -8.6 -79z" fill="{hcol}"/>')
    # oyoqlar (shim) va poyabzal
    o += [f'<path d="M-10.4 -52 H10.4 L9.6 -4 H2.4 L.4 -39 H-.4 L-2.4 -4 H-9.6z" fill="{pants}" stroke="{pd}" stroke-width=".7"/>',
          f'<path d="M1.2 -46 L5.2 -4 H9.6 L10.4 -52z" fill="#000" opacity=".16"/>',
          f'<path d="M-10.6 -4.6 H-2 Q-.8 -4.6 -.8 -2.6 V-.4 H-12.6 Q-12.8 -4.2 -10.6 -4.6z" fill="{shoes}"/>',
          f'<path d="M10.6 -4.6 H2 Q.8 -4.6 .8 -2.6 V-.4 H12.6 Q12.8 -4.2 10.6 -4.6z" fill="{shoes}"/>',
          '<path d="M-12.6 -.9 H-.8 M.8 -.9 H12.6" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/>']
    # bo‘yin
    o.append(f'<path d="M-2.6 -86.5 V-80 H2.6 V-86.5z" fill="{S}"/>')
    # qo‘llar: yelka → tirsak → bilak, oxirida kaft
    for k in (-1, 1):
        sh, el, wr = (12.2 * k, -77.5), (15.2 * k, -63), (15.8 * k, -49)
        if (arm_r if k > 0 else arm_l):
            el, wr = arm_r if k > 0 else arm_l
        arm = f"M{sh[0]} {sh[1]} L{el[0]} {el[1]} L{wr[0]} {wr[1]}"
        o.append(f'<path d="{arm}" fill="none" stroke="{_dk(skin, .6)}" stroke-width="5.6" stroke-linecap="round"/>'
                 f'<path d="{arm}" fill="none" stroke="{skin}" stroke-width="4.6" stroke-linecap="round"/>')
        bent = bool(arm_r if k > 0 else arm_l)
        fx, fy = wr[0] - el[0], wr[1] - el[1]; fn = math.hypot(fx, fy) or 1; ux, uy = fx / fn, fy / fn  # bilak yo‘nalishi
        if bent:
            sl = (f"M{sh[0]} {sh[1]} L{el[0]} {el[1]} L{wr[0] - 1.5 * ux:.2f} {wr[1] - 1.5 * uy:.2f}" if sleeve == "long"
                  else f"M{sh[0]} {sh[1]} L{sh[0] + .62 * (el[0] - sh[0]):.2f} {sh[1] + .62 * (el[1] - sh[1]):.2f}")
        else:
            sl = f"{arm[:arm.rindex(' L')]} L{wr[0]} {wr[1] - 1.5}" if sleeve == "long" else f"M{sh[0]} {sh[1]} L{14.2 * k} -68.5"
        o.append(f'<path d="{sl}" fill="none" stroke="{sd}" stroke-width="7.4" stroke-linecap="round"/>'
                 f'<path d="{sl}" fill="none" stroke="{col}" stroke-width="6.4" stroke-linecap="round"/>')
        # kaft va bosh barmoq
        if bent:
            hx, hy = wr[0] + 3 * ux, wr[1] + 3 * uy
            o.append(f'<ellipse cx="{hx:.2f}" cy="{hy:.2f}" rx="2.5" ry="3.4" fill="{skin}" stroke="{_dk(skin, .6)}" stroke-width=".5" transform="rotate({math.degrees(math.atan2(-ux, uy)):.1f} {hx:.2f} {hy:.2f})"/>')
        else:
            o.append(f'<ellipse cx="{wr[0] + .2 * k}" cy="{wr[1] + 3.2}" rx="2.5" ry="3.4" fill="{skin}" stroke="{_dk(skin, .6)}" stroke-width=".5"/>'
                     f'<path d="M{wr[0] - 1.6 * k} {wr[1] + 2} q{-1.2 * k} 1.6 {-.4 * k} 3" fill="none" stroke="{_dk(skin, .6)}" stroke-width=".45"/>')
    # ko‘ylak (tana)
    o += [f'<path d="M-11.6 -80.2 Q-13.6 -79.6 -13.2 -75.5 L-10.8 -50.5 Q0 -49 10.8 -50.5 L13.2 -75.5 Q13.6 -79.6 11.6 -80.2 L3.2 -82 Q0 -77.6 -3.2 -82z" '
          f'fill="{col}" stroke="{sd}" stroke-width=".7"/>',
          f'<path d="M3 -81 Q8 -79 12 -78 L10.6 -51 Q6 -50.2 2.2 -50 Q6 -66 3 -81z" fill="#000" opacity=".14"/>',
          f'<path d="M-3.2 -82 Q0 -77.6 3.2 -82" fill="none" stroke="{sd}" stroke-width="1.1"/>',
          f'<path d="M-10.9 -52.4 Q0 -51 10.9 -52.4" fill="none" stroke="{_dk(pants, .45)}" stroke-width="1.6"/>']
    if apron:
        o.append(f'<path d="M-3 -82 L-6 -73 M3 -82 L6 -73" stroke="{_dk(apron)}" stroke-width=".9"/>'
                 f'<path d="M-6.6 -73.5 H6.6 L8.8 -28 Q0 -26.5 -8.8 -28z" fill="{apron}" stroke="{_dk(apron)}" stroke-width=".7"/>'
                 f'<path d="M-10.6 -58 H10.6" stroke="{_dk(apron)}" stroke-width=".9"/>'
                 f'<rect x="-4.2" y="-50" width="8.4" height="6.5" rx="1" fill="none" stroke="{_dk(apron, .55)}" stroke-width=".6"/>')
    # bosh: quloq, yuz, soch, ko‘z, qosh, burun, og‘iz
    o += [f'<ellipse cx="-6.7" cy="-92" rx="1.3" ry="2" fill="{S}"/><ellipse cx="6.7" cy="-92" rx="1.3" ry="2" fill="{S}"/>',
          f'<ellipse cx="0" cy="-92.4" rx="6.6" ry="7.6" fill="{skin}" stroke="{_dk(skin, .6)}" stroke-width=".5"/>',
          f'<path d="M3.4 -98.6 Q7.4 -93 4.6 -86.4 Q6.6 -88.5 6.6 -92.4 Q6.6 -97 3.4 -98.6z" fill="#000" opacity=".08"/>']
    if hat is None:
        fr = ("M-6.8 -90.5 Q-8 -101.8 0 -101.6 Q8 -101.8 6.8 -90.5 Q6 -95.6 2 -96.4 Q-3.6 -95.4 -6.8 -90.5z" if hair == "short"
              else "M-6.9 -89 Q-8 -101.8 0 -101.6 Q8 -101.8 6.9 -89 Q5.6 -96.8 .6 -96.6 Q-1.6 -95.6 -3.8 -96.2 Q-6.2 -94.6 -6.9 -89z")
        o.append(f'<path d="{fr}" fill="{hcol}"/><path d="M-3.4 -100.2 Q0 -101.2 3 -100" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".8"/>')
    elif hat == "chef":
        under = "M-6.7 -93.2 Q-6.4 -97 0 -97.2 Q6.4 -97 6.7 -93.2 Q4 -95.4 0 -95.4 Q-4 -95.4 -6.7 -93.2z"  # qalpoq ostidan chiqqan soch
        o.append(f'<path d="{under}" fill="{hcol}"/>'
                 '<path d="M-6.4 -96.2 V-101 Q-11 -104.8 -6.4 -108.6 Q-3.6 -113.4 1 -110.6 Q6 -113.4 7.6 -107.6 Q11 -103.8 6.4 -101 V-96.2z" fill="#f8fafc" stroke="#94a3b8" stroke-width=".7"/>'
                 '<path d="M-6.4 -99.6 H6.4 M-2 -101 Q-1 -105 -2.6 -108 M2.6 -101 Q3.6 -105 2.2 -108.4" fill="none" stroke="#cbd5e1" stroke-width=".6"/>')
    o += ['<ellipse cx="-2.5" cy="-92.6" rx="1.35" ry="1" fill="#fff"/><ellipse cx="2.5" cy="-92.6" rx="1.35" ry="1" fill="#fff"/>',
          '<circle cx="-2.4" cy="-92.6" r=".75" fill="#3b2a1a"/><circle cx="2.6" cy="-92.6" r=".75" fill="#3b2a1a"/>',
          '<circle cx="-2.2" cy="-92.9" r=".22" fill="#fff"/><circle cx="2.8" cy="-92.9" r=".22" fill="#fff"/>',
          f'<path d="M-4 -94.6 Q-2.6 -95.5 -1.1 -94.9 M1.1 -94.9 Q2.6 -95.5 4 -94.6" fill="none" stroke="{hcol}" stroke-width=".6" stroke-linecap="round"/>',
          f'<path d="M-.1 -92 Q-.9 -89.6 .1 -89.4 Q.6 -89.3 .9 -89.7" fill="none" stroke="{_dk(skin, .62)}" stroke-width=".5" stroke-linecap="round"/>',
          '<path d="M-1.9 -87.9 Q0 -86.3 1.9 -87.9" fill="none" stroke="#a33a3a" stroke-width=".65" stroke-linecap="round"/>',
          '<circle cx="-3.8" cy="-89.6" r="1.3" fill="#f87171" opacity=".22"/><circle cx="3.8" cy="-89.6" r="1.3" fill="#f87171" opacity=".22"/>',
          '</g>']
    return "".join(o) + (t(x, yf + 16, lab, "sm") if lab else "")


def iso(ox, oy, u):
    return lambda i, j, k: (ox + (i + j) * u * .87, oy + (i - j) * u * .5 - k * u)


def poly(ps, fill, st=INK, w=1.2):
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in ps)}" fill="{fill}" stroke="{st}" stroke-width="{w}"/>'


def ln(p, q, st, w=.6):
    return f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{st}" stroke-width="{w}"/>'


def cube(pt, a, f=("#38bdf855", "#38bdf833", "#38bdf877"), st="#0e7490", grid=0):
    o = [poly([pt(0, 0, 0), pt(a, 0, 0), pt(a, 0, a), pt(0, 0, a)], f[0], st), poly([pt(a, 0, 0), pt(a, a, 0), pt(a, a, a), pt(a, 0, a)], f[1], st),
         poly([pt(0, 0, a), pt(a, 0, a), pt(a, a, a), pt(0, a, a)], f[2], st)]
    for i in range(1, grid):
        s = a * i / grid
        o += [ln(pt(s, 0, 0), pt(s, 0, a), st + "88"), ln(pt(0, 0, s), pt(a, 0, s), st + "88"), ln(pt(s, 0, a), pt(s, a, a), st + "88"),
              ln(pt(0, s, a), pt(a, s, a), st + "88"), ln(pt(a, s, 0), pt(a, s, a), st + "88"), ln(pt(a, 0, s), pt(a, a, s), st + "88")]
    return "".join(o)


# ---------------- Rasmlar ----------------
def f_si():
    b = []
    heads = [("uzunlik", "metr", "m"), ("massa", "kilogramm", "kg"), ("vaqt", "sekund", "s"), ("hajm", "kubik metr", "m³")]
    for i, (q, n, s) in enumerate(heads):
        x = 10 + i * 137
        b.append(f'<rect x="{x}" y="8" width="128" height="226" rx="14" fill="#1d4ed814" stroke="{CYN if i != 3 else AMB}"/>')
        b.append(t(x + 64, 30, q, "b"))
        b.append(t(x + 64, 202, n, "b", col=CYN if i != 3 else AMB) + t(x + 64, 222, f"belgisi: {s}", "sm"))
    # uzunlik: eshik va bola
    b.append('<rect x="34" y="62" width="48" height="112" rx="3" fill="#a16207" stroke="#713f12"/><circle cx="74" cy="120" r="3" fill="#fde68a"/>')
    b.append(person(104, 174, 78, "#22c55e"))
    b.append(f'<line x1="26" y1="62" x2="26" y2="174" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(44, 54, "≈ 2 m", "sm", col=AMB))
    b.append(f'<line x1="18" y1="174" x2="132" y2="174" stroke="#94a3b8"/>')
    # massa: 1 litr suv = 1 kg, tarozida
    x = 147
    b.append(f'<path d="M{x + 50} 70 h28 v10 l8 12 v66 h-44 v-66 l8 -12z" fill="#38bdf855" stroke="#7dd3fc" stroke-width="1.6"/>')
    b.append(f'<rect x="{x + 54}" y="62" width="20" height="9" rx="2" fill="#2563eb"/>' + t(x + 64, 130, "1 l", "b"))
    b.append(f'<rect x="{x + 22}" y="158" width="84" height="16" rx="4" fill="#475569"/><rect x="{x + 46}" y="162" width="36" height="9" rx="2" fill="#0f172a"/>')
    b.append(t(x + 64, 170, "1,00 kg", "sm", col="#4ade80"))
    # vaqt: soat
    x = 284
    b.append(f'<circle cx="{x + 64}" cy="112" r="50" fill="#0f172a" stroke="#e2e8f0" stroke-width="3"/>')
    for k in range(12):
        a = k * math.pi / 6
        b.append(ln((x + 64 + 42 * math.sin(a), 112 - 42 * math.cos(a)), (x + 64 + 47 * math.sin(a), 112 - 47 * math.cos(a)), "#e2e8f0", 2))
    b.append(ln((x + 64, 112), (x + 64, 76), "#e2e8f0", 3) + ln((x + 64, 112), (x + 88, 122), "#e2e8f0", 3) + ln((x + 64, 112), (x + 100, 96), RED, 1.5))
    b.append(t(x + 64, 182, "1 «tik» = 1 s", "sm"))
    # hajm: 1 m li kub yonida bola
    pt = iso(432, 166, 34)
    b.append(cube(pt, 1.2, grid=0))
    b.append(person(530, 174, 74, "#f472b6", hair="long", pants="#475569"))
    b.append(t(pt(.6, 0, 0)[0] - 4, pt(.6, 0, 0)[1] + 18, "1 m", "sm", "end", CYN))
    return fig("".join(b), "1-rasm. SI ning asosiy birliklari: uzunlik — metr, massa — kilogramm, vaqt — sekund. Hajm birligi metrdan hosil qilinadi: kubik metr (m³) — qirrasi 1 m bo‘lgan kub.", h=242)


def f_prefix():
    b = [f'<rect x="80" y="20" width="150" height="58" rx="8" fill="#15803d" stroke="#e2e8f0" stroke-width="2"/>',
         t(155, 44, "Samarqand", "b", col="#fff"), t(155, 66, "1 km", "b", col="#fde68a"),
         '<rect x="150" y="78" width="10" height="70" fill="#94a3b8"/>',
         '<path d="M10 190 L300 190 L300 168 L10 168z" fill="#334155"/>',
         f'<path d="M20 179 h270" stroke="#fde68a" stroke-width="2" stroke-dasharray="14 10"/>',
         f'<line x1="20" y1="206" x2="290" y2="206" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>',
         t(155, 228, "1 km = 1000 m", "b", col=AMB), t(155, 250, "kilo- = 1000 marta katta", "sm")]
    # millimetr: lupa ostidagi chizg‘ich va chumoli
    s = 110; x0 = 330
    b.append(ruler(x0, 120, 2, s, off=10))
    b.append(f'<g transform="translate({x0 + 0.2 * s} 108)"><ellipse cx="6" cy="0" rx="7" ry="5" fill="#1f2937"/><ellipse cx="18" cy="0" rx="5" ry="4" fill="#1f2937"/><ellipse cx="28" cy="-1" rx="5" ry="5" fill="#1f2937"/>'
             '<path d="M10 2 l-4 8 M14 2 l0 9 M18 2 l5 8 M31 -5 l6 -7" stroke="#1f2937" stroke-width="1.5"/></g>')
    b.append(f'<line x1="{x0 + .2 * s}" y1="90" x2="{x0 + .55 * s}" y2="90" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x0 + .37 * s, 82, "≈ 3,5 mm", "sm", col=AMB))
    b.append(f'<path d="M{x0 + 1.0 * s} 166 v12 M{x0 + 1.1 * s} 166 v12" stroke="{CYN}" stroke-width="2"/>' + t(x0 + 1.05 * s, 194, "1 mm", "b", col=CYN))
    b.append(t(x0 + 1.0 * s, 228, "1 mm = 0,001 m", "b", col=AMB) + t(x0 + 1.0 * s, 250, "milli- = mingdan bir ulush", "sm"))
    b.append(t(x0 + 1.0 * s, 30, "chizg‘ichning 1 mm li bo‘limlari", "sm"))
    return fig("".join(b), "2-rasm. Yo‘l belgisidagi masofa kilometrda (1 km = 1000 m), chumolining uzunligi esa millimetrda (1 mm = 0,001 m) yoziladi.", h=262)


def f_metr():
    s = 4.9; x0 = 30
    b = [ruler(x0, 70, 100, s, off=8, nums=False)]
    for k in range(0, 101, 10):
        b.append(t(x0 + k * s, 128, str(k), "sm"))
    b.append(t(x0 + 50 * s, 146, "santimetr", "sm"))
    b.append(f'<path d="M{x0} 58 v-8 h{10 * s} v8" fill="none" stroke="{VIO}" stroke-width="2"/>' + t(x0 + 5 * s, 42, "1 dm = 10 cm", "sm", "middle", VIO))
    b.append(f'<line x1="{x0}" y1="24" x2="{x0 + 100 * s}" y2="24" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x0 + 60 * s, 18, "1 m", "b", col=AMB))
    b.append(t(280, 176, "1 m = 10 dm = 100 cm = 1000 mm", "b", col=AMB))
    b.append(t(280, 200, "Sinf eshigining kengligi ham taxminan 1 m", "sm"))
    return fig("".join(b), "3-rasm. Metrli chizg‘ich: unda 10 ta detsimetr va 100 ta santimetr bor. «Santi-» — yuzdan bir ulush.", h=212)


def f_m3():
    u = 12; pt = iso(50, 190, u)
    b = [cube(pt, 10, grid=10)]
    # pastki qatlam — 100 ta litrli quti
    b.append(poly([pt(0, 0, 0), pt(10, 0, 0), pt(10, 0, 1), pt(0, 0, 1)], "#f59e0b66", AMB, 1) + poly([pt(10, 0, 0), pt(10, 10, 0), pt(10, 10, 1), pt(10, 0, 1)], "#f59e0b55", AMB, 1))
    b.append(t(pt(5, 0, 0)[0] - 6, pt(5, 0, 0)[1] + 22, "1 m", "b", "end", CYN))
    b.append(t(pt(0, 0, 5)[0] - 8, pt(0, 0, 5)[1], "1 m", "b", "end", CYN))
    # alohida 1 litrli sut qutisi
    x = 340
    b.append(f'<path d="M{x} 70 h40 v-10 l-8 -12 h-24 l-8 12z" fill="#e2e8f0" stroke="#64748b"/><rect x="{x}" y="70" width="40" height="40" fill="#f8fafc" stroke="#64748b"/>')
    b.append(f'<rect x="{x + 6}" y="80" width="28" height="16" rx="3" fill="#2563eb"/>' + t(x + 20, 93, "1 l", "sm", col="#fff"))
    b.append(t(x + 56, 70, "1 l = 1 dm³", "b", "start") + t(x + 56, 92, "(10 cm × 10 cm × 10 cm)", "sm", "start"))
    b.append(t(x - 10, 150, "1 qatlamda: 10 × 10 = 100 ta quti", "sm", "start", AMB))
    b.append(t(x - 10, 176, "10 ta qatlam: 100 × 10 = 1000 ta", "sm", "start"))
    b.append(t(x - 10, 212, "1 m³ = 1000 l", "b", "start", AMB))
    b.append(t(x - 10, 236, "1 m = 10 dm, demak 10 · 10 · 10", "sm", "start"))
    return fig("".join(b), "4-rasm. Qirrasi 1 m bo‘lgan kubga 1 litrli sut qutilaridan roppa-rosa 1000 tasi sig‘adi: 1 m³ = 1000 l.", h=290)


def f_m2():
    x0, y0, L = 40, 30, 200
    b = [f'<rect x="{x0}" y="{y0}" width="{L}" height="{L}" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>']
    for i in range(1, 10):
        b.append(ln((x0 + i * 20, y0), (x0 + i * 20, y0 + L), "#94a3b8", 1) + ln((x0, y0 + i * 20), (x0 + L, y0 + i * 20), "#94a3b8", 1))
    b.append(f'<rect x="{x0 + 180}" y="{y0}" width="20" height="20" fill="{AMB}88" stroke="{AMB}" stroke-width="2"/>')
    b.append(t(x0 + L / 2, y0 + L + 22, "1 m = 100 cm", "b", col=CYN) + t(x0 - 10, y0 + L / 2, "1 m", "b", "end", CYN))
    # kattalashtirilgan katak
    X, Y, S = 330, 40, 150
    b.append(ln((x0 + 200, y0), (X, Y), AMB + "99", 1) + ln((x0 + 200, y0 + 20), (X, Y + S), AMB + "99", 1))
    b.append(f'<rect x="{X}" y="{Y}" width="{S}" height="{S}" fill="#fef3c7" stroke="{AMB}" stroke-width="2"/>')
    for i in range(1, 10):
        b.append(ln((X + i * 15, Y), (X + i * 15, Y + S), "#d9770677", .8) + ln((X, Y + i * 15), (X + S, Y + i * 15), "#d9770677", .8))
    b.append(f'<rect x="{X}" y="{Y}" width="15" height="15" fill="{RED}aa"/>')
    b.append(t(X + S / 2, Y + S + 20, "1 katak: 10 cm × 10 cm = 100 cm²", "sm", col=AMB))
    b.append(t(X + S + 8, Y + 12, "1 cm²", "sm", "start", RED))
    b.append(t(400, 250, "1 m² = 100 cm × 100 cm = 10 000 cm²", "b", col=AMB))
    return fig("".join(b), "5-rasm. 1 m × 1 m li pol plitkasi: unda 10 × 10 = 100 ta kichik kvadrat, har birida yana 100 ta kvadrat santimetr bor.", h=262)


def f_km2():
    x0, y0, L = 30, 20, 220
    b = [f'<rect x="{x0}" y="{y0}" width="{L}" height="{L}" fill="#14532d" stroke="#e2e8f0" stroke-width="2"/>']
    for i in (1, 2, 3):
        p = i * L / 4
        b.append(f'<rect x="{x0 + p - 3}" y="{y0}" width="6" height="{L}" fill="#64748b"/><rect x="{x0}" y="{y0 + p - 3}" width="{L}" height="6" fill="#64748b"/>')
    for (cx, cy) in [(10, 10), (65, 12), (120, 10), (12, 66), (176, 70), (10, 122), (178, 124), (66, 178), (120, 176), (178, 178)]:
        for dx, dy in ((0, 0), (22, 0), (0, 22), (22, 22)):
            b.append(f'<rect x="{x0 + cx + dx}" y="{y0 + cy + dy}" width="16" height="14" rx="2" fill="#fca5a5" stroke="#7f1d1d" stroke-width=".6"/>')
    b.append(f'<ellipse cx="{x0 + 82}" cy="{y0 + 140}" rx="22" ry="14" fill="#38bdf8"/>' + t(x0 + 82, y0 + 119, "bog‘", "sm"))
    # futbol maydoni masshtabda: 105 m × 68 m → 23 × 15 px
    fx, fy = x0 + 120, y0 + 64
    b.append(f'<rect x="{fx}" y="{fy}" width="23.1" height="15" fill="#22c55e" stroke="#fff" stroke-width="1"/><line x1="{fx + 11.5}" y1="{fy}" x2="{fx + 11.5}" y2="{fy + 15}" stroke="#fff" stroke-width=".6"/>')
    b.append(f'<path d="M{fx + 24} {fy + 6} C320 70 330 120 300 150" fill="none" stroke="{AMB}" stroke-width="1.6"/>')
    b.append(f'<line x1="{x0}" y1="{y0 + L + 14}" x2="{x0 + L}" y2="{y0 + L + 14}" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x0 + L / 2, y0 + L + 32, "1 km = 1000 m", "b", col=AMB))
    b.append(t(290, 40, "1 km² = 1000 m × 1000 m", "b", "start"))
    b.append(t(290, 64, "= 1 000 000 m²", "b", "start", AMB))
    b.append(t(304, 168, "futbol maydoni ≈ 105 m × 68 m", "sm", "start") + t(304, 188, "≈ 7140 m² (masshtabda chizilgan)", "sm", "start"))
    b.append(t(290, 222, "1 km² ga ≈ 140 ta futbol maydoni sig‘adi", "sm", "start", GRN))
    return fig("".join(b), "6-rasm. Tomoni 1 km bo‘lgan shahar mavzesi xaritasi. Undagi kichkina yashil to‘rtburchak — futbol maydoni (masshtab bir xil).", h=278)


def f_kub():
    u = 26; pt = iso(60, 190, u); a = 3.5
    b = [cube(pt, a, ("#a78bfa44", "#a78bfa2a", "#a78bfa66"), "#7c3aed")]
    b.append(person(pt(a, 0, 0)[0] + 34, pt(a, 0, 0)[1], 1.5 * u, "#22c55e", "1,5 m"))
    b.append(t(pt(a / 2, 0, 0)[0] - 8, pt(a / 2, 0, 0)[1] + 22, "a = 3,50 m", "b", "end", VIO))
    # yoyilmasi (6 kvadrat)
    S = 36; X, Y = 330, 40
    cells = [(1, 0), (0, 1), (1, 1), (2, 1), (3, 1), (1, 2)]
    for k, (i, j) in enumerate(cells, 1):
        b.append(f'<rect x="{X + i * S}" y="{Y + j * S}" width="{S}" height="{S}" fill="#a78bfa44" stroke="#7c3aed" stroke-width="1.4"/>' + t(X + i * S + S / 2, Y + j * S + S / 2 + 5, str(k), "sm"))
    b.append(t(X + 2 * S, Y + 3 * S + 26, "yoyilmasi: 6 ta bir xil kvadrat", "sm"))
    b.append(t(X + 2 * S, Y + 3 * S + 54, "S = 6 · a²", "b", col=AMB) + t(X + 2 * S, Y + 3 * S + 80, "V = a · a · a = a³", "b", col=AMB))
    return fig("".join(b), "7-rasm. Qirrasi 3,50 m bo‘lgan kub — bo‘yi 1,5 m li bola yonida bir qavatli uydan ham baland. Sirti 6 ta kvadrat yoqdan iborat.", h=270)


def f_zichlik():
    items = [("po‘kak", "0,25 kg", "250 kg/m³", "#d6a062"), ("suv", "1,00 kg", "1000 kg/m³", "#38bdf888"), ("temir", "7,90 kg", "7900 kg/m³", "#94a3b8")]
    b = [t(280, 22, "Hajmi bir xil: har biri 1 l = 1 dm³ = 0,001 m³", "b")]
    for i, (n, m, r, c) in enumerate(items):
        x = 40 + i * 180
        pt = iso(x + 16, 121, 5)
        b.append(cube(pt, 10, (c, c, c), "#334155"))
        b.append(f'<rect x="{x}" y="146" width="120" height="18" rx="4" fill="#475569"/><rect x="{x + 36}" y="150" width="48" height="10" rx="2" fill="#0f172a"/>')
        b.append(t(x + 60, 159, m, "sm", col="#4ade80"))
        b.append(t(x + 60, 186, n, "b") + t(x + 60, 208, "ρ = " + r, "sm", col=AMB))
    b.append(t(280, 236, "hajm bir xil, massa har xil → zichlik har xil", "sm", col=GRN))
    return fig("".join(b), "8-rasm. Bir xil o‘lchamdagi uchta kub tarozida: temir kub po‘kak kubdan 30 martadan ko‘proq og‘ir. Massaning hajmga nisbati — zichlik.", h=248)


# ---------------- Matn ----------------
QZ_SI = [
    ("Uzunlikning SI dagi birligi qaysi?", ["metr (m)", "santimetr (cm)", "kilometr (km)", "qadam"], 0, "SI da uzunlik birligi — metr, belgisi m. Santimetr va kilometr undan hosil qilingan."),
    ("Hajmning SI dagi birligi qaysi?", ["litr (l)", "kubik metr (m³)", "kubik santimetr (cm³)", "kvadrat metr (m²)"], 1, "Hajm — kubik metr (m³). Litr kundalik birlik: 1 l = 0,001 m³. m² esa yuza birligi."),
    ("«Ming metr» qanday ataladi va belgilanadi?", ["millimetr (mm)", "megametr (Mm)", "kilometr (km)", "gektometr (hm)"], 2, "«Kilo-» — ming marta: 1 km = 1000 m."),
    ("«Metrning mingdan bir ulushi» qanday ataladi?", ["santimetr (cm)", "millimetr (mm)", "mikrometr (µm)", "detsimetr (dm)"], 1, "«Milli-» — mingdan bir: 1 mm = 0,001 m. Santimetr — yuzdan bir ulush."),
]
QZ_RHO = [
    ("Hajmlari bir xil ikki kubdan biri ikki marta og‘ir. Uning zichligi qanday?", ["ikki marta kichik", "bir xil", "ikki marta katta", "to‘rt marta katta"], 2, "ρ = m/V: V bir xil, m ikki marta katta — ρ ham ikki marta katta."),
    ("Massasi 2000 kg, hajmi 2 m³ bo‘lgan jismning zichligi qancha?", ["1000 kg/m³", "4000 kg/m³", "500 kg/m³", "2000 kg/m³"], 0, "ρ = 2000 kg : 2 m³ = 1000 kg/m³ — bu suvning zichligi."),
]


def sections(t_, probs, model, problem_card):
    """Sahifa bo‘limlari: (id, sarlavha, HTML). Raqamlar build.py da qo‘yiladi."""
    pc = {p["ref"]: p for p in probs}
    card = lambda n: problem_card(pc[f"1.1-mashq, {n}"])
    S = []
    S.append(("maqsad", "Ushbu mashqda",
              "<p>Fizika fanida ishlatiladigan <b>Xalqaro birliklar sistemasi (SI)</b> bilan tanishasiz va uni amalda qo‘llaysiz. Mashq uch pog‘onadan iborat:</p>"
              "<ol><li><b>Diqqatingizni jamlang!</b> — asosiy birliklar va ularning nomlarini eslaysiz;</li>"
              "<li><b>Amaliy vazifa</b> — yuza birliklarini bir-biriga o‘tkazasiz;</li>"
              "<li><b>Murakkab vazifa</b> — kubning sirt yuzasi va hajmini boshqa birliklarda hisoblaysiz.</li></ol>"
              "<p>Har bir topshiriqdan oldin qisqa tushuntirish va rasm bor. Avval o‘qing, so‘ng javobni o‘zingiz yozib, «Tekshirish» tugmasini bosing. Birlik o‘tkazish savollarida javob <b>aniq</b> bo‘lishi kerak: taxminiy son qabul qilinmaydi.</p>"
              f'<p><a class="secondary btn" href="{t_["file"]}">← 1.1-mavzu nazariyasiga qaytish</a></p>'))
    S.append(("tushuncha", "Tayanch tushunchalar",
              box("Birliklar", [("SI", "Xalqaro birliklar sistemasi; butun dunyo olimlari foydalanadigan yagona birliklar to‘plami"),
                                ("Asosiy birlik", "boshqa birliklarga bog‘liq bo‘lmagan birlik: metr (m), kilogramm (kg), sekund (s)"),
                                ("Hosilaviy birlik", "asosiy birliklardan hosil qilinadigan birlik: m² (yuza), m³ (hajm)"),
                                ("Old qo‘shimcha", "birlik oldidagi ko‘paytuvchi: kilo- = 1000, santi- = 0,01, milli- = 0,001")])
              + "<h3>Asosiy formulalar</h3>"
              + "".join(f'<div class="formula">{f}</div>' for f in [r"\(1\ \text{m} = 100\ \text{cm} = 1000\ \text{mm},\quad 1\ \text{km} = 1000\ \text{m}\)",
                                                                   r"\(1\ \text{m}^2 = 10\,000\ \text{cm}^2,\quad 1\ \text{m}^3 = 1000\ \text{l}\)",
                                                                   r"\(S_\text{kub} = 6a^2,\quad V_\text{kub} = a^3\)"])))
    S.append(("diqqat", "Diqqatingizni jamlang!",
              "<h3>Nega hamma uchun bir xil birliklar kerak?</h3>"
              "<p>Tasavvur qiling: bir usta xonani «qadam» bilan, boshqasi «qarich» bilan o‘lchadi. Qadam ham, qarich ham har kimda har xil — ikki natijani solishtirib bo‘lmaydi. Shuning uchun olimlar <b>Xalqaro birliklar sistemasi</b>ni (qisqacha <b>SI</b>, o‘zbekcha <b>XBS</b>) qabul qilgan. Toshkentda ham, Tokioda ham 1 metr bir xil.</p>"
              "<p>SI da har bir kattalikning bitta asosiy birligi bor. Bizga hozir kerak bo‘ladiganlari: <b>uzunlik — metr (m)</b>, massa — kilogramm (kg), vaqt — sekund (s). <b>Hajm</b> uchun alohida asosiy birlik yo‘q: u metrdan hosil qilinadi. Qirrasi 1 m bo‘lgan kubning hajmi — <b>1 kubik metr (1 m³)</b>.</p>"
              + f_si() +
              "<p>Javob yozganda birlikning <b>nomi</b> va <b>belgisi</b> farq qiladi: nomi — «metr», belgisi — «m». Belgi kichik harf bilan, oxirida nuqtasiz yoziladi: <b>5 m</b>, «5 M.» emas.</p>"
              "<h3>Kilo- va milli-: katta va kichik birliklar</h3>"
              "<p>Shaharlar orasidagi masofani metrda yozsak, son juda katta bo‘ladi; chumolining uzunligini metrda yozsak — juda kichik. Shuning uchun birlik oldiga <b>old qo‘shimcha</b> qo‘shamiz:</p>"
              "<ul><li><b>kilo-</b> (k) — 1000 marta katta: <b>ming metr = 1 kilometr = 1 km</b>;</li>"
              "<li><b>santi-</b> (c) — yuzdan bir ulush: 1 cm = 0,01 m;</li>"
              "<li><b>milli-</b> (m) — mingdan bir ulush: <b>metrning mingdan bir ulushi = 1 millimetr = 1 mm</b>.</li></ul>"
              + f_prefix() +
              bil("Old qo‘shimchalar faqat metrga emas, hamma birliklarga qo‘shiladi: 1 kg = 1000 g, 1 ms (millisekund) = 0,001 s, 1 ml (millilitr) = 0,001 l. Bir marta o‘rgansangiz, hammasida ishlaydi.")
              + "<h4>O‘zingizni sinang (1a va 1b)</h4>"
              + quiz(QZ_SI, "m11-si") +
              "<h3>1 metrda necha santimetr bor?</h3>"
              "<p>«Santi-» — yuzdan bir ulush. Demak, bitta metr 100 ta teng bo‘lakka bo‘lingan, har bo‘lak — 1 cm. Metrli chizg‘ichga qarang: undagi raqamlar 0 dan 100 gacha boradi.</p>"
              + f_metr() +
              "<h3>1 metr kubda necha litr bor?</h3>"
              "<p>Avval litrni eslaymiz: <b>1 litr = 1 dm³</b>, ya’ni qirrasi 10 cm bo‘lgan kubchaning hajmi. Bitta sut qutisi taxminan shunday. 1 m = 10 dm bo‘lgani uchun 1 m li kubning har qirrasiga 10 ta quti joylashadi.</p>"
              "<p>Bosqichma-bosqich: pastki qatlamda 10 × 10 = 100 ta quti; bunday qatlamlar 10 ta; jami 100 × 10 = <b>1000 ta</b>. Demak, <b>1 m³ = 1000 l</b>. Xato qilmaslik uchun esda tuting: chiziqli birliklar orasidagi 10 hajmda 10 · 10 · 10 = 1000 ga aylanadi.</p>"
              + f_m3() + m3("birlik", 8) +
              sina("Uyda 1 litrli idishni suv bilan to‘ldirib, chelakka necha marta quyish kerakligini sanang. Chelakning hajmini litrda, keyin m³ da yozing (10 l = 0,01 m³).")
              + "<h3>1-topshiriq</h3><p class=\"muted\">a) va b) bandlarda javobni o‘zingiz yozing va namuna bilan solishtiring; d) bandlarda faqat sonni yozing.</p>" + card(1)))
    S.append(("amaliy", "Amaliy vazifa",
              "<h3>Kvadrat metrda nechta kvadrat santimetr?</h3>"
              "<p><b>Yuza</b> — sirt egallagan joy. Uning SI birligi — <b>kvadrat metr (m²)</b>, ya’ni tomoni 1 m bo‘lgan kvadratning yuzasi. Ko‘p o‘quvchilar «1 m = 100 cm, demak 1 m² = 100 cm²» deb xato qiladi. Keling, rasm chizib tekshiramiz.</p>"
              "<p>1 m × 1 m li pol plitkasini olaylik. Uning har tomoni 100 cm. Plitkani 1 cm × 1 cm li kataklarga bo‘lsak, har qatorda <b>100</b> ta katak, qatorlar ham <b>100</b> ta. Jami: 100 × 100 = <b>10 000 cm²</b>. Chiziqli birliklar orasidagi ko‘paytuvchi (100) yuzada <b>kvadratga</b> oshadi.</p>"
              + f_m2() +
              "<h3>Kvadrat kilometrda nechta kvadrat metr?</h3>"
              "<p>Shahar, ko‘l yoki dala maydoni kvadrat kilometrda (km²) o‘lchanadi. Xuddi shu usul: 1 km = 1000 m, demak 1 km² = 1000 m × 1000 m = <b>1 000 000 m²</b> (bir million). Raqam katta bo‘lgani uchun uni darajali ko‘rinishda ham yozish mumkin: \\(10^6\\ \\text{m}^2\\).</p>"
              + f_km2() +
              bil("Toshkent shahrining maydoni taxminan 330 km² ga teng. Kvadrat metrda bu 330 000 000 m² — uch yuz o‘ttiz million kvadrat metr!")
              + "<h3>2-topshiriq</h3><p class=\"muted\">Faqat sonni yozing (masalan, 10 000). Bo‘shliq bilan yoki bo‘shliqsiz yozish mumkin.</p>" + card(2)))
    S.append(("murakkab", "Murakkab vazifa",
              "<p>Bu topshiriqda ikkita ko‘nikma birlashadi: kubning yuzasi va hajmini hisoblash hamda birlikni o‘tkazish. Tomoni <b>3,50 m</b> bo‘lgan kub ancha katta: u bir qavatli uyning balandligidan ham baland.</p>"
              + f_kub() +
              "<h3>a) Sirt yuzasi: rejasi</h3>"
              "<ol><li>Kubni qog‘ozga yoyib chiqsak, <b>6 ta</b> bir xil kvadrat hosil bo‘ladi (rasmga qarang). Shuning uchun \\(S = 6a^2\\).</li>"
              "<li>Javob cm² da so‘ralgan, demak <b>avval</b> qirrani santimetrga o‘tkazamiz: 3,50 m = 3,50 × 100 = 350 cm.</li>"
              "<li>Bitta yoq: 350 cm × 350 cm = 122 500 cm². Olti yoq: 6 × 122 500 cm².</li></ol>"
              "<p>Natijani o‘zingiz hisoblang va pastdagi topshiriq kartasiga yozing. Tekshirish uchun ikkinchi yo‘l: avval m² da hisoblab (6 × 3,5² m²), so‘ng 10 000 ga ko‘paytiring — javob bir xil chiqishi kerak.</p>"
              "<h3>b) Hajm: rejasi</h3>"
              "<ol><li>Hajm: \\(V = a^3 = a \\cdot a \\cdot a\\).</li>"
              "<li>Javob mm³ da so‘ralgan: 3,50 m = 3,50 × 1000 = <b>3500 mm</b>.</li>"
              "<li>3500 mm × 3500 mm × 3500 mm ni hisoblang. Son juda katta chiqadi (11 xonali), shuning uchun nollarni diqqat bilan sanang yoki darajali ko‘rinishda yozing: masalan, \\(4{,}2875 \\times 10^{10}\\ \\text{mm}^3\\).</li></ol>"
              + bil("1 m³ da 1 000 000 000 mm³ (milliard) bor, chunki 1000 × 1000 × 1000. Shuning uchun kichik birliklarda hajm juda katta son bo‘lib chiqadi — bu xato emas.")
              + m3("brusok", 4)
              + "<h3>3-topshiriq</h3><p class=\"muted\">Javobni birligi bilan yozing: masalan, <code>735000 cm²</code> yoki <code>4,2875 × 10^10 mm³</code>. Javob aniq bo‘lishi kerak — yaxlitlangan son qabul qilinmaydi.</p>" + card(3)))
    if model:
        S.append(("model3d", model[0], model[1]))
    S.append(("tatbiq", "Amaliy tatbiqlar: zichlik",
              "<p>Birliklarni puxta bilish keyingi mavzuda — <b>zichlik</b>da kerak bo‘ladi. Bir xil o‘lchamdagi po‘kak, suv va temir kubni tarozida tortsak, massalari keskin farq qiladi. Demak, moddalar bir-biridan «zich joylashganligi» bilan farqlanadi.</p>"
              + f_zichlik()
              + box("Tayanch tushuncha", [("Zichlik", "modda massasining uning hajmiga nisbati")])
              + "<h3>Asosiy formula</h3>"
              + '<div class="formula">\\(\\text{zichlik} = \\dfrac{\\text{massa}}{\\text{hajm}},\\qquad \\rho = \\dfrac{m}{V}\\)</div>'
              + "<p>Bu yerda \\(\\rho\\) (grekcha «ro» harfi) — zichlik, \\(m\\) — massa (kg), \\(V\\) — hajm (m³). Zichlik birligi — <b>kg/m³</b>. Masalan, 1 m³ suvning massasi 1000 kg, shuning uchun suvning zichligi 1000 kg/m³.</p>"
              + "<h4>O‘zingizni sinang</h4>" + quiz(QZ_RHO, "m11-rho")
              + '<p><a class="secondary btn" href="mashq-1-2.html">1.2-mashq: zichlik bo‘yicha topshiriqlar →</a></p>'))
    return S

