"""1.1-mavzu nazariyasi uchun o‘zimiz chizgan rasmlar (SVG). Kitob rasmlari ko‘chirilmagan.
Matnli yorliqlar <text> ichida: gen/i18n.py ularni ham tarjima birligi qiladi (RU/EN)."""

from alifbo import to_new

AMB, CYN, RED, GRN, VIO = "#f59e0b", "#22b8cf", "#f43f5e", "#10b981", "#a78bfa"


def svg(w, h, body, label):
    return (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{to_new(label)}" xmlns="http://www.w3.org/2000/svg">'
            f'<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0 0L10 5L0 10z" fill="{AMB}"/></marker></defs>{body}</svg>')


def fig(body, cap, w=560, h=200, label=None):
    return f'<figure class="fig">{svg(w, h, body, label or cap)}<figcaption>{cap}</figcaption></figure>'


def t(x, y, s, cls="", anchor="middle", col=None):
    c = f' class="{cls}"' if cls else ""
    f = f' style="fill:{col}"' if col else ""
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}"{c}{f}>{to_new(s)}</text>'


def ruler(x, y, cm, s, off=12, h=40, nums=True, n0=0, worn=False):
    """Chizg‘ich: nol belgisi x da, shkala ustki qirrada (pastga qarab chiziqlar)."""
    o = [f'<rect x="{x - off}" y="{y}" width="{cm * s + off + 12}" height="{h}" rx="3" fill="#f3e6c4" stroke="#b08d4a"/>']
    if worn:
        o.append(f'<path d="M{x - off} {y} l{off - 3} 0 l-4 {h * .45} l5 {h * .55} l{-off + 2} 0z" fill="#d9c49a" stroke="#b08d4a"/>')
    for i in range(int(cm * 10) + 1):
        L = 14 if i % 10 == 0 else 10 if i % 5 == 0 else 6
        if s < 25 and i % 10 and i % 5:
            continue
        X = x + i * s / 10
        o.append(f'<line x1="{X:.1f}" y1="{y}" x2="{X:.1f}" y2="{y + L}" stroke="#1c1c22" stroke-width="{1.4 if L == 14 else .8}"/>')
        if i % 10 == 0 and nums:
            o.append(f'<text x="{X:.1f}" y="{y + 28}" text-anchor="middle" class="rn">{n0 + i // 10}</text>')
    return "".join(o)


def pencil(x1, x2, y, col="#3b82f6"):
    return (f'<rect x="{x1 + 14}" y="{y - 7}" width="{x2 - x1 - 34}" height="14" fill="{col}"/>'
            f'<rect x="{x1}" y="{y - 7}" width="14" height="14" fill="#f9a8d4"/>'
            f'<path d="M{x2 - 20} {y - 7}L{x2} {y}L{x2 - 20} {y + 7}z" fill="#fde2b8"/><path d="M{x2 - 6} {y - 2}L{x2} {y}L{x2 - 6} {y + 2}z" fill="#222"/>')


def eye(x, y, ang=0, ok=None):
    col = GRN if ok else RED if ok is False else "#94a3b8"
    return (f'<g transform="translate({x} {y}) rotate({ang})"><path d="M-16 0Q0 -11 16 0Q0 11 -16 0z" fill="#fff" stroke="{col}" stroke-width="2"/>'
            f'<circle r="5" fill="#1e3a8a"/><circle r="2" fill="#000"/></g>')


def cyl(x, y, w, h, top, lev, lo, hi, step=10, minor=5, stone=None):
    """Menzurka: x,y — ichki chap yuqori burchak; lev — suv sathi (ml); lo..hi — shkala oralig‘i."""
    Y = lambda v: y + h - (v - lo) / (hi - lo) * (h - top)
    o = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#cfe8ff22" stroke="#9cc3e6" stroke-width="2"/>']
    yl = Y(lev)
    o.append(f'<path d="M{x + 2} {yl - 6}Q{x + w / 2} {yl + 5} {x + w - 2} {yl - 6}L{x + w - 2} {y + h - 2}L{x + 2} {y + h - 2}z" fill="#38bdf855"/>')
    o.append(f'<path d="M{x + 2} {yl - 6}Q{x + w / 2} {yl + 5} {x + w - 2} {yl - 6}" fill="none" stroke="#38bdf8" stroke-width="2"/>')
    v = lo
    while v <= hi + 1e-9:
        major = abs(v / step - round(v / step)) < 1e-6
        yy = Y(v)
        o.append(f'<line x1="{x + w - (14 if major else 8)}" y1="{yy:.1f}" x2="{x + w}" y2="{yy:.1f}" stroke="#cbd5e1" stroke-width="{1.3 if major else .8}"/>')
        if major:
            o.append(f'<text x="{x + w + 6}" y="{yy + 4:.1f}" class="sm" text-anchor="start">{v:g}</text>')
        v += step / minor
    if stone:
        o.append(stone)
    return "".join(o), Y


# ---------------- rasmlar ----------------
def f_standart():
    b = [t(280, 22, "Standart (etalon): aniq 10 cm", "b"),
         f'<rect x="60" y="34" width="440" height="22" rx="4" fill="#fbbf24" stroke="#b45309"/>']
    for i in range(11):
        X = 60 + i * 44
        b.append(f'<line x1="{X}" y1="34" x2="{X}" y2="56" stroke="#7c2d12" stroke-width="1.5"/>')
        b.append(f'<line x1="{X}" y1="60" x2="{X}" y2="88" stroke="{GRN}" stroke-dasharray="3 3"/>')
    b.append(ruler(60, 92, 10, 44))
    b.append(t(280, 160, "Asbob shkalasi standart bilan solishtiriladi: hamma belgilar mos keldi ✓", "", col=GRN))
    b.append(t(280, 186, "Bu jarayon — kalibrlash", "b"))
    return fig("".join(b), "1-rasm. Kalibrlash: chizg‘ich shkalasi standart (etalon) bilan solishtiriladi.", h=200)


def f_aniqlik():
    s = 50
    b = [ruler(40, 70, 10, s), pencil(40, 40 + 7.3 * s, 58)]
    b.append(f'<line x1="{40 + 7.3 * s}" y1="40" x2="{40 + 7.3 * s}" y2="72" stroke="{RED}" stroke-width="1.5" stroke-dasharray="3 2"/>')
    b.append(t(40 + 7.3 * s, 34, "7,3 cm", "b", col=RED))
    b.append(f'<line x1="40" y1="44" x2="40" y2="72" stroke="{GRN}" stroke-width="1.5" stroke-dasharray="3 2"/>' + t(40, 38, "0", "b", col=GRN))
    b.append(f'<path d="M{40 + 7 * s} 150 h{s}" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>')
    b.append(t(40 + 7.5 * s, 172, "1 cm = 10 bo‘lim", "sm"))
    b.append(t(40 + 2 * s, 140, "eng kichik bo‘lim = 1 mm", "sm", col=AMB) + f'<path d="M{40 + 2 * s} 128 L{40 + 2.05 * s} 82" stroke="{AMB}" marker-end="url(#ar)"/>')
    return fig("".join(b), "2-rasm. Qalam boshi nol belgisida, uchi 7 cm dan keyingi 3-millimetr chizig‘ida: uzunlik 7,3 cm = 73 mm.", h=185)


def f_nol():
    s = 44
    b = [t(20, 20, "Xato: chizg‘ich chetidan", "b", "start", RED), ruler(52, 62, 11, s, off=22, worn=True), pencil(30, 30 + 7.3 * s, 50, "#ef4444"),
         f'<line x1="{30 + 7.3 * s}" y1="36" x2="{30 + 7.3 * s}" y2="64" stroke="{RED}" stroke-dasharray="3 2"/>', t(30 + 7.3 * s + 4, 32, "6,8 cm ✗", "b", "start", RED),
         t(20, 136, "To‘g‘ri: nol belgisidan", "b", "start", GRN), ruler(52, 176, 11, s, off=22, worn=True), pencil(52, 52 + 7.3 * s, 164, "#22c55e"),
         f'<line x1="{52 + 7.3 * s}" y1="150" x2="{52 + 7.3 * s}" y2="178" stroke="{GRN}" stroke-dasharray="3 2"/>', t(52 + 7.3 * s + 4, 146, "7,3 cm ✓", "b", "start", GRN)]
    return fig("".join(b), "3-rasm. Eskirgan chizg‘ichning cheti nol belgisidan oldinda. Chetidan o‘lchasak, natija kichik chiqadi.", h=230)


def f_paralaks():
    s = 50; x0 = 30
    b = [ruler(x0, 140, 10, s)]
    px = x0 + 5.0 * s
    b.append(f'<rect x="{x0 + 1 * s}" y="98" width="{4 * s}" height="26" rx="4" fill="#64748b"/>' + f'<path d="M{px - 2} 98 v26 l10 -13z" fill="#64748b"/>')
    b.append(t(x0 + 3 * s, 116, "jism", "sm", col="#fff"))
    for ex, ey, rd, ok, lab in [(px - 130, 22, None, False, "A"), (px, 18, None, True, "B"), (px + 130, 22, None, False, "C")]:
        # ko‘z → jism uchi → shkala
        hit = px + (px - ex) * (140 - 111) / (111 - ey)
        b.append(f'<line x1="{ex}" y1="{ey + 8}" x2="{hit:.1f}" y2="140" stroke="{GRN if ok else RED}" stroke-width="1.6" stroke-dasharray="5 3"/>')
        b.append(eye(ex, ey, 90 + (0 if ok else (-30 if ex < px else 30)), ok))
        b.append(t(ex + (26 if ok else (-28 if ex < px else 28)), ey + 4, lab, "b", col=GRN if ok else RED))
    b.append(t(px, 198, "Faqat B (tik qarash) to‘g‘ri ko‘rsatishni beradi", "", col=GRN))
    return fig("".join(b), "4-rasm. Paralaks: ko‘z qiya turganda (A, C) jism uchi shkalaning boshqa chizig‘iga «tushadi».", h=210)


def f_varaq():
    b = []
    for i in range(26):
        y = 40 + i * 4.8
        b.append(f'<path d="M60 {y:.1f} h200 l30 -14 h-200z" fill="{"#f8fafc" if i % 2 else "#e2e8f0"}" stroke="#94a3b8" stroke-width=".5"/>')
    b.append(f'<line x1="300" y1="26" x2="300" y2="166" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>')
    b.append(t(312, 92, "h = 50 mm", "b", "start", AMB) + t(312, 112, "N = 500 varaq", "", "start"))
    b.append(t(160, 190, "500 varaq qog‘oz", "sm"))
    # sim qalamda
    b.append('<rect x="432" y="96" width="120" height="26" rx="4" fill="#facc15" stroke="#a16207"/>')
    for i in range(20):
        X = 448 + i * 4.5
        b.append(f'<ellipse cx="{X}" cy="109" rx="2.2" ry="15" fill="none" stroke="#b45309" stroke-width="2"/>')
    b.append(f'<line x1="446" y1="140" x2="536" y2="140" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>')
    b.append(t(491, 160, "20 o‘ram = 18 mm", "sm") + t(492, 74, "sim qalamga o‘ralgan", "sm"))
    b.append(t(470, 188, "d = 18 mm : 20 = 0,9 mm", "b", col=AMB))
    return fig("".join(b), "5-rasm. Yupqa jismlar: 500 varaq qalinligi 50 mm, bitta varaq 50 mm : 500 = 0,1 mm. Sim diametri ham shu usulda topiladi.", h=200)


def f_ip():
    b = [f'<path d="M30 70 C90 10 130 120 190 60 S280 10 330 70" fill="none" stroke="#fb7185" stroke-width="4"/>',
         f'<path d="M30 70 C90 10 130 120 190 60 S280 10 330 70" fill="none" stroke="#fde68a" stroke-width="1.6" stroke-dasharray="1 0"/>',
         t(180, 112, "1) ipni egri chiziq bo‘ylab yotqizamiz", "sm"),
         '<circle cx="30" cy="70" r="4" fill="#22c55e"/><circle cx="330" cy="70" r="4" fill="#ef4444"/>',
         f'<path d="M360 70 C400 70 410 140 380 150" fill="none" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>',
         ruler(30, 170, 10.5, 48, nums=True), f'<line x1="30" y1="164" x2="{30 + 9.4 * 48}" y2="164" stroke="#fde68a" stroke-width="2.4"/>',
         f'<circle cx="30" cy="164" r="4" fill="#22c55e"/><circle cx="{30 + 9.4 * 48}" cy="164" r="4" fill="#ef4444"/>',
         t(30 + 9.4 * 48, 154, "9,4 cm", "b", col=AMB), t(250, 150, "2) ipni to‘g‘rilab, chizg‘ichda o‘lchaymiz", "sm")]
    return fig("".join(b), "6-rasm. Egri chiziq (masalan, xaritadagi yo‘l) uzunligi = shu chiziq bo‘ylab yotqizilgan ip uzunligi.", h=225)


def f_brusok():
    # izometrik: a=8 (x), b=5 (chuqurlik), c=3 (balandlik)
    u = 20; ox, oy = 95, 120

    def pt(i, j, k):
        return (ox + (i + j) * u * .87, oy + (i - j) * u * .5 - k * u)
    def poly(ps, fill):
        return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in ps)}" fill="{fill}" stroke="#7c2d12" stroke-width="1.2"/>'
    a, bb, c = 8, 5, 3
    o = [poly([pt(0, 0, 0), pt(a, 0, 0), pt(a, 0, c), pt(0, 0, c)], "#d6a062"),
         poly([pt(a, 0, 0), pt(a, bb, 0), pt(a, bb, c), pt(a, 0, c)], "#b98146"),
         poly([pt(0, 0, c), pt(a, 0, c), pt(a, bb, c), pt(0, bb, c)], "#e8b878")]
    ln = lambda p, q, w=.6: f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="#7c2d12" stroke-width="{w}"/>'
    for i in range(1, a):
        o += [ln(pt(i, 0, 0), pt(i, 0, c)), ln(pt(i, 0, c), pt(i, bb, c))]
    for k in range(1, c):
        o += [ln(pt(0, 0, k), pt(a, 0, k)), ln(pt(a, 0, k), pt(a, bb, k))]
    for j in range(1, bb):
        o += [ln(pt(0, j, c), pt(a, j, c)), ln(pt(a, j, 0), pt(a, j, c))]
    o.append(t(pt(a / 2, 0, 0)[0] - 10, pt(a / 2, 0, 0)[1] + 26, "a = 8 cm", "b", "end", CYN))
    o.append(t(pt(a, bb / 2, 0)[0] + 12, pt(a, bb / 2, 0)[1] + 22, "b = 5 cm", "b", "start", CYN))
    o.append(t(pt(0, 0, 1.5)[0] - 10, pt(0, 0, 1.5)[1] + 4, "c = 3 cm", "b", "end", CYN))
    o.append(t(430, 70, "1 katak = 1 cm³", "sm", col=AMB))
    o.append(t(430, 100, "V = a · b · c", "b"))
    o.append(t(430, 126, "= 8 · 5 · 3", "b"))
    o.append(t(430, 152, "= 120 cm³", "b", col=AMB))
    return fig("".join(o), "7-rasm. Brusokning bir qatlamida 8 · 5 = 40 ta kubik santimetr, 3 ta qatlam: 120 cm³.", h=215)


def f_menisk():
    body, Y = cyl(220, 20, 90, 180, 20, 52, 40, 60, step=10, minor=10)
    yl = Y(52)
    b = [body]
    for ex, ey, ok, lab in [(70, yl - 50, False, "ko‘z yuqorida: ortiq o‘qiladi"), (70, yl + 2, True, "ko‘z menisk sathida ✓"), (70, yl + 54, False, "ko‘z pastda: kam o‘qiladi")]:
        b.append(f'<line x1="{ex + 16}" y1="{ey}" x2="{265}" y2="{yl + 2}" stroke="{GRN if ok else RED}" stroke-width="1.4" stroke-dasharray="4 3"/>')
        b.append(eye(ex, ey, 0, ok) + t(ex - 20, ey - 14, lab, "sm", "start", GRN if ok else RED))
    b.append(f'<path d="M370 {yl + 2} h-50" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>' + t(376, yl - 4, "menisk pasti:", "sm", "start", AMB) + t(376, yl + 14, "52 ml ✓", "b", "start", AMB))
    b.append(t(376, 60, "bo‘lim qiymati:", "sm", "start") + t(376, 78, "(50 − 40) : 10 = 1 ml", "sm", "start"))
    return fig("".join(b), "8-rasm. Menzurkada ko‘z menisk sathida turadi, ko‘rsatish meniskning pastki qismi bo‘yicha olinadi: 52 ml.", h=215)


def stone(cx, cy, r, fill="#78716c"):
    return f'<path d="M{cx - r} {cy}Q{cx - r} {cy - r * .9} {cx - r * .2} {cy - r}Q{cx + r * .9} {cy - r * 1.1} {cx + r} {cy - r * .1}Q{cx + r * .8} {cy + r} {cx} {cy + r * .9}Q{cx - r * 1.1} {cy + r * .8} {cx - r} {cy}z" fill="{fill}" stroke="#44403c"/>'


def f_siqib():
    c1, Y1 = cyl(90, 20, 80, 170, 20, 50, 0, 80, step=10, minor=5)
    c2, Y2 = cyl(350, 20, 80, 170, 20, 62, 0, 80, step=10, minor=5, stone=stone(390, 170, 16))
    b = [c1, c2, t(130, 210, "V₁ = 50 ml", "b"), t(390, 210, "V₂ = 62 ml", "b"),
         stone(250, 60, 16), f'<path d="M250 84 C260 120 300 140 330 150" fill="none" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>', t(250, 30, "tosh", "sm"),
         f'<line x1="460" y1="{Y2(50):.1f}" x2="460" y2="{Y2(62):.1f}" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>',
         t(470, (Y2(50) + Y2(62)) / 2 + 4, "+12 ml", "b", "start", AMB), t(280, 236, "V = V₂ − V₁ = 62 ml − 50 ml = 12 cm³", "b", col=AMB)]
    return fig("".join(b), "9-rasm. Siqib chiqarish usuli: botgan tosh o‘z hajmiga teng suvni siqib chiqaradi, sath 12 ml ga ko‘tariladi.", h=245)


def steel(cx, cy):
    return f'<rect x="{cx - 14}" y="{cy - 12}" width="28" height="24" rx="2" fill="#94a3b8" stroke="#334155"/>'


def wood(cx, cy):
    return f'<rect x="{cx - 16}" y="{cy - 20}" width="32" height="40" rx="3" fill="#d6a062" stroke="#7c2d12"/>'


def f_suzuvchi():
    c1, Y1 = cyl(40, 30, 76, 170, 20, 58, 0, 100, minor=5, stone=wood(78, 109))
    c2, Y2 = cyl(230, 30, 76, 170, 20, 60, 0, 100, minor=5, stone=steel(268, 184))
    c3, Y3 = cyl(420, 30, 76, 170, 20, 85, 0, 100, minor=5, stone=steel(458, 184) + wood(458, 150) + '<line x1="458" y1="130" x2="458" y2="172" stroke="#e2e8f0" stroke-width="1"/>')
    b = [c1, c2, c3, t(80, 20, "1) yog‘och suzadi", "sm", col=RED), t(268, 20, "2) faqat po‘lat", "sm"), t(458, 20, "3) po‘lat + yog‘och", "sm"),
         t(80, 222, "to‘liq botmaydi ✗", "sm", col=RED), t(268, 222, "V₁ = 60 ml", "b"), t(458, 222, "V₂ = 85 ml", "b"),
         t(280, 250, "V(yog‘och) = V₂ − V₁ = 85 ml − 60 ml = 25 cm³", "b", col=AMB)]
    return fig("".join(b), "10-rasm. Suzuvchi yog‘och po‘lat cho‘ktirgich bilan birga botiriladi; cho‘ktirgichning o‘z hajmi ayirib tashlanadi.", h=260)


def f_birlik():
    names = ["km", "m", "dm", "cm", "mm", "µm"]
    k = ["× 1000", "× 10", "× 10", "× 10", "× 1000"]
    b = []
    for i, n in enumerate(names):
        x = 20 + i * 92
        b.append(f'<rect x="{x}" y="30" width="58" height="40" rx="10" fill="#1d4ed833" stroke="{CYN}"/>' + t(x + 29, 56, n, "b"))
        if i < 5:
            b.append(f'<path d="M{x + 62} 42 h26" stroke="{AMB}" stroke-width="2" marker-end="url(#ar)"/>' + t(x + 75, 26, k[i], "sm", col=AMB))
            b.append(f'<path d="M{x + 88} 62 h-26" stroke="{VIO}" stroke-width="2" marker-end="url(#ar)"/>' + t(x + 75, 84, k[i].replace("×", ":"), "sm", col=VIO))
    b.append(t(280, 112, "katta birlikdan kichigiga — ko‘paytiramiz, kichigidan kattasiga — bo‘lamiz", "sm"))
    # kub: 1 dm³ = 1000 cm³
    u = 7; ox, oy = 150, 235
    pt = lambda i, j, kk: (ox + i * u * .87 + j * u * .87, oy + i * u * .5 - j * u * .5 - kk * u)
    pl = lambda ps, f: f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in ps)}" fill="{f}" stroke="#0e7490" stroke-width="1"/>'
    b += [pl([pt(0, 0, 0), pt(10, 0, 0), pt(10, 0, 10), pt(0, 0, 10)], "#38bdf855"), pl([pt(10, 0, 0), pt(10, 10, 0), pt(10, 10, 10), pt(10, 0, 10)], "#38bdf833"),
          pl([pt(0, 0, 10), pt(10, 0, 10), pt(10, 10, 10), pt(0, 10, 10)], "#38bdf877")]
    for i in range(1, 10):
        for p, q in [(pt(i, 0, 0), pt(i, 0, 10)), (pt(0, 0, i), pt(10, 0, i)), (pt(i, 0, 10), pt(i, 10, 10)), (pt(0, i, 10), pt(10, i, 10)), (pt(10, i, 0), pt(10, i, 10)), (pt(10, 0, i), pt(10, 10, i))]:
            b.append(f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="#0e749066" stroke-width=".5"/>')
    b.append(t(172, 268, "10 cm", "sm", "end", CYN))
    b.append(t(320, 175, "1 dm³ = 10 · 10 · 10 cm³", "b", "start") + t(320, 200, "= 1000 cm³ = 1 litr", "b", "start", AMB) + t(320, 225, "1 cm³ = 1 ml", "sm", "start"))
    return fig("".join(b), "11-rasm. Uzunlik birliklari zinapoyasi va 1 litrli kub: unda 1000 ta kubik santimetr bor.", h=280)
