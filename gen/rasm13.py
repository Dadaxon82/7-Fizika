"""1.3-mavzu («Vaqtni o‘lchash») nazariyasi uchun o‘zimiz chizgan hayotiy rasmlar (SVG). Kitob rasmlari ko‘chirilmagan.
Odamlar — mashq11.person() (oldidan) va runner() (yondan, yugurayotgan) bilan; yorliqlar <text> ichida (i18n tarjima qiladi)."""
import math
from rasm11 import fig, t, AMB, CYN, RED, GRN, VIO
from mashq11 import person, _dk

GOLD = "#eab308"
WOOD = "#9a6634"


# ---------------- yordamchilar ----------------
def _limb(pts, w, col, out=None):
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    return (f'<path d="{d}" fill="none" stroke="{out or _dk(col, .6)}" stroke-width="{w + 1}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def runner(x, yf, h, col="#ef4444", shorts="#1e293b", skin="#c68a5a", hcol="#1c1917", shoe="#f97316", num=None, ph=0):
    """Yugurayotgan sportchi (yondan, o‘ngga qarab). x — tana o‘qi, yf — yer sathi, h — bo‘yi (px).
    ph=0: o‘ng oyoq oldinda (itarilish fazasi), ph=1: oyoqlar almashgan."""
    S = _dk(skin, .82)
    hip, sh = (0, -50), (5, -77)
    if ph == 0:
        nl, fl = [hip, (15, -40), (9, -22)], [hip, (-7, -27), (-19, -8)]          # yaqin oyoq oldinda, uzoq oyoq orqada
        na, fa = [sh, (-6, -66), (-1, -56)], [sh, (14, -68), (20, -79)]
        nf, ff = (9, -22, 1), (-19, -8, -1)
    else:
        nl, fl = [hip, (-7, -27), (-19, -8)], [hip, (15, -40), (9, -22)]
        na, fa = [sh, (14, -68), (20, -79)], [sh, (-6, -66), (-1, -56)]
        nf, ff = (-19, -8, -1), (9, -22, 1)

    def shoe_(ax, ay, d):
        # poyabzal: tovon (ax, ay), uchi oldinga; d=1 — tekis, d=-1 — uchida tirab turibdi
        if d > 0:
            return f'<path d="M{ax - 3} {ay - 2} h9 q4 0 4 3 v2 h-14z" fill="{shoe}" stroke="{_dk(shoe)}" stroke-width=".5"/>'
        return f'<path d="M{ax - 2} {ay - 3} l9 6 q2 2 0 4 l-3 0 l-9 -5z" fill="{shoe}" stroke="{_dk(shoe)}" stroke-width=".5"/>'
    o = [f'<g transform="translate({x} {yf}) scale({h / 100:.3f})" stroke-linejoin="round">',
         '<ellipse cx="0" cy="0" rx="20" ry="2.6" fill="#000" opacity=".25"/>']
    # uzoq qo‘l va oyoq (soyada)
    o += [_limb(fl, 6.4, _dk(skin, .8)), _limb(fl[:2] + [((fl[0][0] + fl[1][0]) / 2, (fl[0][1] + fl[1][1]) / 2)], 8.6, _dk(shorts, .8)),
          shoe_(ff[0], ff[1] + 2, ff[2]), _limb(fa, 4.8, _dk(skin, .8)), _limb(fa[:2], 6, _dk(col, .8))]
    # tana (mayka) — oldinga egilgan
    o += [f'<path d="M-6 -50 L-4 -79 Q3 -83 11 -78 L8 -50 Q1 -48 -6 -50z" fill="{col}" stroke="{_dk(col)}" stroke-width=".7"/>',
          f'<path d="M-7 -53 H9 L9 -43 Q1 -41 -7 -43z" fill="{shorts}"/>']
    if num:
        o.append(f'<rect x="-3" y="-71" width="10" height="9" rx="1" fill="#f8fafc" stroke="#94a3b8" stroke-width=".4"/>'
                 f'<text x="2" y="-64.2" text-anchor="middle" style="fill:#0f172a;font:700 6px Inter,Arial">{num}</text>')
    # bo‘yin va bosh (profil)
    o += [f'<path d="M7 -82 L9 -86 L13 -85 L11 -80z" fill="{S}"/>',
          f'<ellipse cx="11" cy="-91" rx="6.6" ry="7.4" fill="{skin}" stroke="{_dk(skin, .6)}" stroke-width=".5"/>',
          f'<path d="M17.2 -92 L19.4 -89.4 L17 -88.6z" fill="{skin}" stroke="{_dk(skin, .6)}" stroke-width=".4"/>',
          f'<path d="M4.6 -90 Q3.8 -99.4 11 -98.8 Q17.4 -98.6 17.6 -94.4 Q13 -96.6 9 -95 Q7.6 -91 6.6 -86.6 Q4.8 -87.4 4.6 -90z" fill="{hcol}"/>',
          f'<ellipse cx="8.4" cy="-90.6" rx="1.2" ry="1.8" fill="{S}"/>',
          '<circle cx="14.6" cy="-92.2" r=".8" fill="#1f1a17"/>',
          f'<path d="M13 -94.4 Q14.6 -95.2 16.4 -94.4" fill="none" stroke="{hcol}" stroke-width=".6"/>',
          '<path d="M14.6 -87.6 Q16 -86.8 17 -87.6" fill="none" stroke="#7f1d1d" stroke-width=".6" stroke-linecap="round"/>']
    # yaqin oyoq va qo‘l
    o += [_limb(nl, 6.6, skin), _limb(nl[:2] + [((nl[0][0] + nl[1][0]) / 2, (nl[0][1] + nl[1][1]) / 2)], 8.8, shorts, _dk(shorts)),
          shoe_(nf[0], nf[1] + 2, nf[2]), _limb(na, 5, skin), _limb(na[:2], 6.2, col, _dk(col)), '</g>']
    return "".join(o)


def stopwatch(cx, cy, r, txt=None, col="#e2e8f0", hand=None):
    """Qo‘l sekundomeri: tugmali halqa; txt bo‘lsa — raqamli ekran, hand (sekund) bo‘lsa — strelkali."""
    o = [f'<rect x="{cx - r * .18}" y="{cy - r * 1.32}" width="{r * .36}" height="{r * .3}" rx="1.5" fill="#94a3b8" stroke="#475569" stroke-width=".8"/>',
         f'<circle cx="{cx - r * .8}" cy="{cy - r * .78}" r="{r * .14}" fill="#94a3b8" stroke="#475569" stroke-width=".8"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#334155" stroke="#0f172a" stroke-width="1.2"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r * .84}" fill="{col}" stroke="#64748b" stroke-width=".8"/>']
    if txt:
        o.append(f'<rect x="{cx - r * .7}" y="{cy - r * .3}" width="{r * 1.4}" height="{r * .6}" rx="2" fill="#0b1a12"/>'
                 f'<text x="{cx}" y="{cy + r * .2:.1f}" text-anchor="middle" style="fill:#4ade80;font:700 {r * .42:.1f}px \'JetBrains Mono\',monospace">{txt}</text>')
    if hand is not None:
        for i in range(60):
            a = i / 60 * 2 * math.pi
            L = r * (.16 if i % 5 == 0 else .07)
            o.append(f'<line x1="{cx + (r * .82) * math.sin(a):.1f}" y1="{cy - (r * .82) * math.cos(a):.1f}" x2="{cx + (r * .82 - L) * math.sin(a):.1f}" y2="{cy - (r * .82 - L) * math.cos(a):.1f}" stroke="#1e293b" stroke-width="{1 if i % 5 == 0 else .5}"/>')
        a = hand / 60 * 2 * math.pi
        o.append(f'<line x1="{cx}" y1="{cy}" x2="{cx + r * .7 * math.sin(a):.1f}" y2="{cy - r * .7 * math.cos(a):.1f}" stroke="{RED}" stroke-width="1.6" stroke-linecap="round"/><circle cx="{cx}" cy="{cy}" r="2" fill="{RED}"/>')
    return "".join(o)


def clock_face(cx, cy, r, hh, mm, ss=None, roman=True, face="#f8fafc", rim="#b45309"):
    """Analog soat yuzi: 60 bo‘lim, raqamlar, soat/minut (va sekund) millari."""
    o = [f'<circle cx="{cx}" cy="{cy}" r="{r + r * .08}" fill="{rim}" stroke="{_dk(rim)}" stroke-width="1.2"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{face}" stroke="#94a3b8" stroke-width=".8"/>']
    nums = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"] if roman else [str(i or 12) for i in range(12)]
    for i in range(60):
        a = i / 60 * 2 * math.pi
        L = r * (.12 if i % 5 == 0 else .05)
        o.append(f'<line x1="{cx + r * .95 * math.sin(a):.1f}" y1="{cy - r * .95 * math.cos(a):.1f}" x2="{cx + (r * .95 - L) * math.sin(a):.1f}" y2="{cy - (r * .95 - L) * math.cos(a):.1f}" stroke="#1e293b" stroke-width="{max(.6, r * .022) if i % 5 == 0 else max(.4, r * .01)}"/>')
    for i, s in enumerate(nums):
        a = i / 12 * 2 * math.pi
        o.append(f'<text x="{cx + r * .7 * math.sin(a):.1f}" y="{cy - r * .7 * math.cos(a) + r * .07:.1f}" text-anchor="middle" style="fill:#1e293b;font:600 {r * .17:.1f}px Georgia,serif">{s}</text>')
    ah = (hh % 12 + mm / 60) / 12 * 2 * math.pi
    am = mm / 60 * 2 * math.pi
    o.append(f'<line x1="{cx}" y1="{cy}" x2="{cx + r * .48 * math.sin(ah):.1f}" y2="{cy - r * .48 * math.cos(ah):.1f}" stroke="#0f172a" stroke-width="{r * .07:.1f}" stroke-linecap="round"/>')
    o.append(f'<line x1="{cx}" y1="{cy}" x2="{cx + r * .78 * math.sin(am):.1f}" y2="{cy - r * .78 * math.cos(am):.1f}" stroke="#0f172a" stroke-width="{r * .042:.1f}" stroke-linecap="round"/>')
    if ss is not None:
        a = ss / 60 * 2 * math.pi
        o.append(f'<line x1="{cx - r * .15 * math.sin(a):.1f}" y1="{cy + r * .15 * math.cos(a):.1f}" x2="{cx + r * .84 * math.sin(a):.1f}" y2="{cy - r * .84 * math.cos(a):.1f}" stroke="{RED}" stroke-width="{max(.8, r * .018):.1f}"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r * .05:.1f}" fill="#0f172a"/>')
    return "".join(o)


def tree(x, yb, h, col="#166534"):
    """Chinor kabi keng shoxli daraxt."""
    return (f'<path d="M{x - h * .04} {yb} L{x - h * .025} {yb - h * .45} L{x + h * .025} {yb - h * .45} L{x + h * .04} {yb}z" fill="#6b4423"/>'
            f'<ellipse cx="{x}" cy="{yb - h * .62}" rx="{h * .34}" ry="{h * .28}" fill="{col}"/>'
            f'<ellipse cx="{x - h * .16}" cy="{yb - h * .72}" rx="{h * .2}" ry="{h * .18}" fill="{_dk(col, 1.25) if False else col}" opacity=".9"/>'
            f'<ellipse cx="{x + h * .12}" cy="{yb - h * .8}" rx="{h * .18}" ry="{h * .16}" fill="#15803d"/>'
            f'<ellipse cx="{x + h * .05}" cy="{yb - h * .58}" rx="{h * .14}" ry="{h * .1}" fill="#14532d" opacity=".6"/>')


# ---------------- 1-rasm: murabbiy va sprinter ----------------
def f_murabbiy():
    b = ['<rect x="0" y="170" width="560" height="70" fill="#b45309" opacity=".55"/>']
    for k in range(4):
        b.append(f'<line x1="0" y1="{178 + k * 17}" x2="560" y2="{178 + k * 17}" stroke="#f8fafc" stroke-opacity=".7" stroke-width="1.4"/>')
    b.append('<rect x="352" y="170" width="8" height="70" fill="#f8fafc"/>' + t(356, 256, "marra", "sm"))
    b.append(runner(330, 214, 150, "#16a34a", num="7"))
    b.append(runner(220, 230, 150, "#2563eb", ph=1, skin="#e0ac7e", hcol="#3b2416", num="3"))
    # murabbiy sekundomer bilan
    b.append(person(470, 232, 160, "#0f766e", sleeve="long", pants="#1f2937", hcol="#27272a", arm_r=((17, -62), (6, -70))))
    b.append(stopwatch(476, 116, 12, "9,58"))
    b.append(f'<path d="M462 108 Q440 96 420 100" fill="none" stroke="{AMB}" stroke-width="1.5" marker-end="url(#ar)" stroke-dasharray="4 3"/>')
    # tablo
    b.append('<rect x="22" y="22" width="170" height="64" rx="8" fill="#0b1220" stroke="#334155" stroke-width="2"/>'
             '<text x="107" y="68" text-anchor="middle" style="fill:#fbbf24;font:700 34px \'JetBrains Mono\',monospace">9,58</text>')
    b.append(t(107, 104, "elektron tablo: 0,01 s gacha", "sm", col=AMB))
    b.append(t(470, 30, "murabbiy: qo‘l sekundomeri", "sm", col=CYN))
    return fig("".join(b), "1-rasm. Murabbiy sprinterning vaqtini sekundomer bilan o‘lchaydi. Qisqa masofaga yugurishda sekundning yuzdan bir ulushi ham g‘olibni aniqlaydi.", h=262)


# ---------------- 2-rasm: qaysi asbob? ----------------
def f_asbob():
    rows = [("darsning davomiyligi", "45 min", "devor soati", "1 min"),
            ("marafon yugurish", "2 soatdan ortiq", "sekundomer", "1 s"),
            ("100 m yugurish", "≈ 10 s", "elektron taymer", "0,01 s"),
            ("mayatnikning 1 tebranishi", "≈ 1–2 s", "20 tebranishni o‘lchash", "≈ 0,01 s")]
    b = [t(20, 24, "Jarayon", "b", "start"), t(220, 24, "Davomiyligi", "b", "start"), t(345, 24, "Asbob / usul", "b", "start"), t(540, 24, "Aniqlik", "b", "end")]
    for i, (a, d, s, q) in enumerate(rows):
        y = 52 + i * 38
        b.append(f'<rect x="10" y="{y - 20}" width="540" height="32" rx="6" fill="{["#0ea5e9", "#22c55e", "#f59e0b", "#a78bfa"][i]}22"/>')
        b += [t(20, y, a, "", "start"), t(220, y, d, "sm", "start"), t(345, y, s, "sm", "start", CYN), t(540, y, q, "b", "end", AMB)]
    b.append(t(280, 210, "Qancha qisqa jarayon bo‘lsa, shuncha aniq asbob kerak", "b", col=GRN))
    return fig("".join(b), "2-rasm. Asbob o‘lchanadigan vaqtga moslab tanlanadi: uzoq jarayonga analog soat yetarli, qisqa jarayonga raqamli yoki elektron taymer kerak.", h=222)


# ---------------- 3-rasm: Toshkent kurantlari (analog soat) ----------------
def f_analog():
    b = ['<rect x="0" y="232" width="560" height="28" fill="#4d7c0f" opacity=".55"/>',
         '<path d="M0 238 H560" stroke="#a3a3a3" stroke-width="3"/>']
    b += [tree(40, 236, 150), tree(118, 240, 120, "#15803d"), tree(470, 238, 140), tree(535, 240, 110, "#15803d")]
    cx = 250
    # minora: asos, ravoqli ustunlar, soatli qism, gumbaz va shpil
    b.append(f'<rect x="{cx - 56}" y="196" width="112" height="40" fill="#e7e0d0" stroke="#a8a29e"/>')
    for k in range(3):
        x0 = cx - 44 + k * 32
        b.append(f'<path d="M{x0} 236 V212 Q{x0 + 12} 198 {x0 + 24} 212 V236z" fill="#57534e"/>')
    b.append(f'<rect x="{cx - 44}" y="70" width="88" height="128" fill="#f5f0e6" stroke="#a8a29e"/>')
    b.append(f'<rect x="{cx - 50}" y="64" width="100" height="10" fill="#e7e0d0" stroke="#a8a29e"/><rect x="{cx - 50}" y="190" width="100" height="8" fill="#e7e0d0" stroke="#a8a29e"/>')
    for k in (-1, 1):
        b.append(f'<rect x="{cx + k * 40 - 3}" y="74" width="6" height="116" fill="#e2dccd"/>')
    b.append(clock_face(cx, 126, 32, 10, 9, roman=True, rim="#a16207"))
    b.append(f'<path d="M{cx - 40} 64 Q{cx} 20 {cx + 40} 64z" fill="#0e7490" stroke="#155e75"/>'
             f'<path d="M{cx} 30 V6" stroke="#ca8a04" stroke-width="3"/><circle cx="{cx}" cy="8" r="4" fill="#eab308"/>')
    b.append(person(352, 240, 62, "#be185d", hair="long", pants="#1e3a8a") + person(372, 240, 70, "#334155", sleeve="long"))
    # o‘qish izohi
    b.append(f'<path d="M286 116 Q340 100 378 92" fill="none" stroke="{AMB}" stroke-width="1.5" stroke-dasharray="4 3"/>')
    b.append(t(384, 72, "soat mili: 10 dan sal o‘tgan", "sm", "start") + t(384, 92, "minut mili: 9-minut", "sm", "start", AMB)
             + t(384, 112, "→ 10:09", "b", "start", GRN) + t(384, 132, "aniqlik — 1 minut", "sm", "start", CYN))
    return fig("".join(b), "3-rasm. Toshkentdagi Amir Temur xiyoboni yonidagi kurantlar — analog soat. Millar siferblat bo‘ylab aylanadi; vaqtni minut aniqligida o‘qiymiz.", h=262)


# ---------------- 4-rasm: raqamli sekundomer ----------------
def f_raqamli():
    b = ['<rect x="40" y="40" width="270" height="150" rx="34" fill="#1f2937" stroke="#0f172a" stroke-width="2"/>',
         '<rect x="64" y="64" width="222" height="76" rx="8" fill="#a7c4a0" stroke="#4b5563"/>',
         '<text x="175" y="118" text-anchor="middle" style="fill:#0f172a;font:700 40px \'JetBrains Mono\',monospace">0:09.58</text>',
         '<rect x="76" y="152" width="60" height="22" rx="11" fill="#22c55e"/><rect x="214" y="152" width="60" height="22" rx="11" fill="#ef4444"/>',
         '<rect x="62" y="22" width="40" height="22" rx="5" fill="#9ca3af"/><rect x="248" y="22" width="40" height="22" rx="5" fill="#9ca3af"/>']
    b += [t(106, 168, "START", "sm", col="#052e16"), t(244, 168, "STOP", "sm", col="#450a0a")]
    for x, y, s, c in [(100, 210, "minut", CYN), (175, 210, "sekund", GRN), (252, 210, "sekundning", AMB)]:
        b.append(t(x, y, s, "sm", col=c))
    b.append(t(252, 226, "yuzdan ulushi", "sm", col=AMB))
    b.append(f'<path d="M100 196 V146" stroke="{CYN}" stroke-width="1.2"/><path d="M168 196 V146" stroke="{GRN}" stroke-width="1.2"/><path d="M240 196 V146" stroke="{AMB}" stroke-width="1.2"/>')
    b.append(t(345, 60, "Raqamli asbob vaqtni raqamda", "", "start") + t(345, 80, "ko‘rsatadi — o‘qish oson.", "", "start"))
    b.append(t(345, 116, "Eng kichik qadam: 0,01 s", "b", "start", AMB))
    b.append(t(345, 152, "Olimpiada o‘yinlarida vaqt", "", "start") + t(345, 172, "faqat elektron qayd etiladi.", "", "start"))
    return fig("".join(b), "4-rasm. Raqamli sekundomer: 9,58 s — 100 m yugurishdagi jahon rekordi (2009-yil, Berlin). Raqamli asboblar sekundning kamida yuzdan bir ulushini ko‘rsatadi.", h=240)


# ---------------- 5-rasm: yorug‘lik darvozasi ----------------
def f_darvoza():
    b = ['<rect x="0" y="196" width="560" height="48" fill="#b45309" opacity=".5"/>']
    # start to‘pponchasi va sensor
    b.append(person(60, 214, 120, "#f8fafc", sleeve="long", pants="#111827", hcol="#52525b", arm_r=((19, -88), (21, -103))))
    b.append('<path d="M83 87 v-16 h5 v16z" fill="#1f2937"/><path d="M83 71 h9 v4 h-9z" fill="#334155"/><circle cx="91" cy="66" r="5" fill="#fbbf24" opacity=".8"/><path d="M96 60 l8 -6 M98 66 h10 M95 72 l8 5" stroke="#f59e0b" stroke-width="1.6"/>')
    b.append(t(60, 238, "start: o‘q uzildi", "sm", col=AMB))
    # yugurayotgan sportchi marra nuri oldida
    b.append(runner(380, 214, 140, "#dc2626", skin="#8d5a3b", num="1"))
    # darvoza ustunlari va nur
    for x in (420, 420):
        pass
    b.append('<rect x="414" y="86" width="12" height="128" rx="3" fill="#475569"/><rect x="414" y="114" width="14" height="14" rx="2" fill="#ef4444"/>')
    b.append('<rect x="520" y="86" width="12" height="128" rx="3" fill="#475569"/><rect x="518" y="114" width="14" height="14" rx="2" fill="#0ea5e9"/>')
    b.append('<path d="M428 121 H518" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="6 3"/>')
    b.append(t(474, 106, "nur", "sm", col=RED) + t(474, 238, "marra", "sm"))
    # taymer va simlar
    b.append('<rect x="190" y="26" width="160" height="56" rx="8" fill="#0b1220" stroke="#334155" stroke-width="2"/>'
             '<text x="270" y="66" text-anchor="middle" style="fill:#4ade80;font:700 28px \'JetBrains Mono\',monospace">10,21</text>')
    b.append(t(270, 18, "elektron taymer", "sm", col=CYN))
    b.append(f'<path d="M190 54 Q130 54 104 64" fill="none" stroke="{AMB}" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#ar)"/>'
             f'<path d="M350 54 Q420 54 420 84" fill="none" stroke="{CYN}" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#ar)"/>')
    b.append(t(140, 44, "yoqadi", "sm", col=AMB) + t(400, 44, "to‘xtatadi", "sm", col=CYN))
    return fig("".join(b), "5-rasm. Yorug‘lik darvozasi: start to‘pponchasi o‘q uzganda taymer ishga tushadi; sportchi ko‘kragi nurni to‘sganda u to‘xtaydi. Inson reaksiyasi aralashmaydi.", h=250)


# ---------------- 6-rasm: reaksiya xatosi ----------------
def f_reaksiya():
    b = [t(280, 20, "Qo‘l bilan o‘lchashda sekundomer har safar biroz kech bosiladi", "b")]
    x0, x1, y = 50, 510, 70
    b.append(f'<line x1="{x0}" y1="{y}" x2="{x1}" y2="{y}" stroke="#94a3b8" stroke-width="2"/>')
    b.append(f'<rect x="{x0 + 40}" y="{y - 10}" width="360" height="20" rx="4" fill="{GRN}55" stroke="{GRN}"/>' + t(x0 + 220, y + 4, "haqiqiy vaqt", "sm"))
    b.append(f'<rect x="{x0 + 62}" y="{y + 22}" width="352" height="16" rx="4" fill="{AMB}55" stroke="{AMB}"/>' + t(x0 + 238, y + 34, "sekundomer ko‘rsatgani", "sm"))
    b.append(t(x0 + 51, y + 58, "≈ 0,2 s", "sm", col=RED) + t(x0 + 407, y + 58, "≈ 0,2 s", "sm", col=RED))
    b.append(t(x0 + 40, y - 18, "hodisa boshlandi", "sm") + t(x0 + 400, y - 18, "hodisa tugadi", "sm"))
    # 1 tebranish va 20 tebranish
    y2 = 170
    b.append(t(150, y2, "1 ta tebranish (T ≈ 1,4 s)", "b") + t(410, y2, "20 ta tebranish (t ≈ 28 s)", "b"))
    b.append(f'<rect x="60" y="{y2 + 14}" width="180" height="18" rx="4" fill="{CYN}44" stroke="{CYN}"/><rect x="60" y="{y2 + 14}" width="26" height="18" fill="{RED}99"/>')
    b.append(f'<rect x="320" y="{y2 + 14}" width="180" height="18" rx="4" fill="{CYN}44" stroke="{CYN}"/><rect x="320" y="{y2 + 14}" width="2" height="18" fill="{RED}"/>')
    b.append(t(150, y2 + 52, "xato ulushi ≈ 0,2 : 1,4 ≈ 14 %", "sm", col=RED) + t(410, y2 + 52, "xato ulushi ≈ 0,2 : 28 < 1 %", "sm", col=GRN))
    return fig("".join(b), "6-rasm. Inson reaksiyasi taxminan 0,1–0,3 s. Bu xato bitta qisqa tebranish uchun juda katta, uzun vaqt (20 tebranish) uchun esa sezilarsiz.", h=236)


# ---------------- 7-rasm: laboratoriya mayatnigi ----------------
def pendulum_stand(px, py, L, ang, bob=11, ghost=()):
    """Shtativ, ikki yog‘och qisqich, ip va shoqul. (px, py) — osilish nuqtasi, L — ip (px), ang — og‘ish (gradus)."""
    o = [f'<rect x="{px - 120}" y="{py + L + 34}" width="150" height="12" rx="3" fill="#334155"/>',
         f'<rect x="{px - 104}" y="{py - 34}" width="8" height="{L + 70}" fill="#94a3b8" stroke="#64748b"/>',
         f'<rect x="{px - 104}" y="{py - 12}" width="{104 + 4}" height="7" fill="#94a3b8" stroke="#64748b"/>',
         f'<rect x="{px - 112}" y="{py - 16}" width="24" height="16" rx="2" fill="#475569"/>',
         f'<rect x="{px - 10}" y="{py - 18}" width="9" height="26" rx="1.5" fill="{WOOD}" stroke="{_dk(WOOD)}"/>',
         f'<rect x="{px + 1}" y="{py - 18}" width="9" height="26" rx="1.5" fill="{WOOD}" stroke="{_dk(WOOD)}"/>',
         f'<line x1="{px - 8}" y1="{py - 10}" x2="{px - 8}" y2="{py + 4}" stroke="#6b4423" stroke-width=".7"/><line x1="{px + 8}" y1="{py - 10}" x2="{px + 8}" y2="{py + 4}" stroke="#6b4423" stroke-width=".7"/>']
    for a, op in list(ghost) + [(ang, 1)]:
        r = math.radians(a)
        bx, by = px + L * math.sin(r), py + 8 + L * math.cos(r)
        o.append(f'<g opacity="{op}"><line x1="{px}" y1="{py + 8}" x2="{bx:.1f}" y2="{by:.1f}" stroke="#e2e8f0" stroke-width="1.2"/>'
                 f'<circle cx="{bx:.1f}" cy="{by + bob * .6:.1f}" r="{bob}" fill="url(#brass)" stroke="#78350f"/>'
                 f'<circle cx="{bx - bob * .35:.1f}" cy="{by + bob * .25:.1f}" r="{bob * .28}" fill="#fff" opacity=".45"/></g>')
    return "".join(o)


BRASS = ('<defs><radialGradient id="brass" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fde68a"/><stop offset=".6" stop-color="#b45309"/>'
         '<stop offset="1" stop-color="#78350f"/></radialGradient></defs>')


def f_mayatnik():
    px, py, L = 190, 40, 150
    b = [BRASS, pendulum_stand(px, py, L, 18, ghost=[(-18, .35), (0, .25)])]
    r = math.radians(18)
    arc = f'M{px - L * math.sin(r) - 4:.1f} {py + 8 + L * math.cos(r) + 26:.1f} Q{px} {py + L + 44} {px + L * math.sin(r) + 4:.1f} {py + 8 + L * math.cos(r) + 26:.1f}'
    b.append(f'<path d="{arc}" fill="none" stroke="{AMB}" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>')
    b.append(t(px + L * math.sin(r) + 18, py + L * math.cos(r) + 16, "A", "b", col=AMB) + t(px - L * math.sin(r) - 20, py + L * math.cos(r) + 16, "B", "b", col=AMB))
    b.append(f'<path d="M{px} {py + 40} A32 32 0 0 0 {px + 32 * math.sin(r):.1f} {py + 8 + 32 * math.cos(r):.1f}" fill="none" stroke="{CYN}" stroke-width="1.4"/>' + t(px + 18, py + 56, "α", "b", col=CYN))
    b.append(f'<line x1="{px}" y1="{py + 8}" x2="{px}" y2="{py + L + 20}" stroke="#94a3b8" stroke-dasharray="3 4"/>')
    lab = [("yog‘och qisqichlar", py - 4), ("ip (uzunligi L)", py + 80), ("shoqul (yuk)", py + L + 12)]
    for s, y in lab:
        b.append(t(344, y, s, "sm", "start"))
    b.append(f'<path d="M340 {py - 8} H{px + 14}" stroke="#94a3b8" stroke-width=".8"/><path d="M340 {py + 76} H{px + 30}" stroke="#94a3b8" stroke-width=".8"/><path d="M340 {py + L + 8} H{px + 62}" stroke="#94a3b8" stroke-width=".8"/>')
    b.append(t(344, py + L + 48, "1 to‘liq tebranish: A → B → A", "b", "start", AMB))
    b.append(t(344, py + L + 70, "davr T — shu harakat vaqti", "sm", "start", AMB))
    return fig("".join(b), "7-rasm. Laboratoriya mayatnigi: ipning yuqori uchi ikki yog‘och qisqich orasiga siqilgan, pastida shoqul osilgan. Kichik burchakka og‘dirib qo‘yib yuborsak, u tebrana boshlaydi.", h=268)


# ---------------- 8-rasm: sanash va hisoblash ----------------
def f_sanash():
    b = [t(280, 22, "Sekundomer «0» deganda yoqiladi va «20» deganda to‘xtatiladi", "b")]
    for i in range(21):
        x = 30 + i * 25
        big = i in (0, 20)
        b.append(f'<circle cx="{x}" cy="62" r="{9 if big else 6}" fill="{AMB if big else "#b45309"}" stroke="#78350f"/>')
        if i % 5 == 0:
            b.append(t(x, 92, str(i), "b" if big else "sm"))
    b.append(t(30, 112, "start", "sm", col=GRN) + t(530, 112, "stop", "sm", col=RED))
    b.append('<rect x="70" y="128" width="420" height="96" rx="10" fill="#1d4ed822" stroke="#22b8cf"/>')
    b.append(t(280, 152, "Namuna: 20 ta tebranish t = 28,4 s davom etdi.", "", col=None))
    b.append(t(280, 180, "T = t : N = 28,4 s : 20 = 1,42 s", "b", col=AMB))
    b.append(t(280, 206, "Sekundomer xatosi (≈ 0,2 s) ham 20 ga bo‘linadi: ≈ 0,01 s", "sm", col=GRN))
    return fig("".join(b), "8-rasm. Har gal sharcha bir chetki holatga qaytganda sanaymiz. Sanashni «bir» emas, «nol»dan boshlash kerak — aks holda bitta tebranish ortiqcha sanaladi.", h=236)


# ---------------- 9-rasm: T(L) grafigi ----------------
def f_grafik():
    X0, Y0, W, H = 70, 210, 420, 170
    sx, sy = W / 1.6, H / 2.6
    P = lambda L, T: (X0 + L * sx, Y0 - T * sy)
    b = [f'<line x1="{X0}" y1="{Y0}" x2="{X0 + W + 10}" y2="{Y0}" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#ar)"/>',
         f'<line x1="{X0}" y1="{Y0}" x2="{X0}" y2="{Y0 - H - 14}" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#ar)"/>']
    for k in range(1, 9):
        x = X0 + k * .2 * sx
        b.append(f'<line x1="{x:.1f}" y1="{Y0}" x2="{x:.1f}" y2="{Y0 - H}" stroke="#334155" stroke-width=".6"/>' + t(x, Y0 + 16, f"{k * .2:.1f}".replace(".", ","), "sm"))
    for k in range(1, 6):
        y = Y0 - k * .5 * sy
        b.append(f'<line x1="{X0}" y1="{y:.1f}" x2="{X0 + W}" y2="{y:.1f}" stroke="#334155" stroke-width=".6"/>' + t(X0 - 8, y + 4, f"{k * .5:.1f}".replace(".", ","), "sm", "end"))
    b.append(t(X0 + W, Y0 + 36, "ip uzunligi L, m", "sm", "end") + t(X0 + 6, Y0 - H - 18, "davr T, s", "sm", "start"))
    pts = " ".join(f"{P(L, 2 * math.pi * math.sqrt(L / 9.8))[0]:.1f},{P(L, 2 * math.pi * math.sqrt(L / 9.8))[1]:.1f}" for L in [i / 50 for i in range(0, 81)])
    b.append(f'<polyline points="{pts}" fill="none" stroke="{CYN}" stroke-width="2.4"/>')
    for L, T in [(.25, 1.01), (.5, 1.43), (.75, 1.72), (1.0, 2.02), (1.25, 2.23), (1.5, 2.44)]:
        x, y = P(L, T)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.5" fill="{AMB}" stroke="#78350f"/>')
    # o‘qish: T = 1 s → L ≈ 0,25 m
    x, y = P(.25, 1.0)
    b.append(f'<path d="M{X0} {y:.1f} H{x:.1f} V{Y0}" fill="none" stroke="{GRN}" stroke-width="1.6" stroke-dasharray="5 3"/>')
    b.append(t(x + 14, y + 26, "T = 1 s → L ≈ 0,25 m", "sm", "start", GRN))
    b.append(t(X0 + 14, Y0 - H + 12, "uzunlik 4 marta ortsa,", "sm", "start", AMB) + t(X0 + 14, Y0 - H + 30, "davr 2 marta ortadi", "sm", "start", AMB))
    return fig("".join(b), "9-rasm. Ip uzunligi va davr: nuqtalar — o‘lchash natijalari, egri chiziq — ular bo‘yicha o‘tkazilgan silliq chiziq. Grafikdan istalgan davrga mos uzunlikni o‘qish mumkin.", h=258)


# ---------------- 10-rasm: Gyuygens mayatnikli soati ----------------
def f_gyuygens():
    cx = 150
    b = [BRASS, '<rect x="0" y="246" width="560" height="14" fill="#78350f" opacity=".45"/>']
    # devor soati (uzun korpus)
    b.append(f'<path d="M{cx - 52} 70 Q{cx} 10 {cx + 52} 70z" fill="#7c2d12" stroke="#431407"/>')
    b.append(f'<rect x="{cx - 56}" y="68" width="112" height="100" rx="6" fill="#92400e" stroke="#431407"/>')
    b.append(clock_face(cx, 118, 38, 3, 42, 20, rim="#ca8a04"))
    b.append(f'<rect x="{cx - 44}" y="168" width="88" height="78" fill="#7c2d12" stroke="#431407"/><rect x="{cx - 34}" y="172" width="68" height="70" fill="#1c1917" opacity=".55"/>')
    b.append(f'<line x1="{cx}" y1="160" x2="{cx + 14}" y2="226" stroke="#ca8a04" stroke-width="2"/><circle cx="{cx + 15}" cy="228" r="11" fill="url(#brass)" stroke="#78350f"/>')
    b.append(f'<path d="M{cx - 30} 236 q10 -8 20 0" fill="none" stroke="{AMB}" stroke-width="1.2" marker-end="url(#ar)"/>')
    # olim qiyofasi — XVII asr kiyimi (uzun soch, oq yoqa)
    b.append(person(300, 246, 150, "#1f2937", hair="long", sleeve="long", pants="#111827", hcol="#3f2a1d"))
    b.append('<path d="M290 117 L310 117 L306 125 L294 125z" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".6"/>')
    b.append(t(300, 40, "Kristian Gyuygens, 1656", "b", col=AMB))
    b.append(t(372, 88, "• mayatnik har tebranishda", "sm", "start") + t(384, 106, "tishli g‘ildirakni bir «qadam»", "sm", "start") + t(384, 124, "buradi — millar yuradi;", "sm", "start"))
    b.append(t(372, 152, "• yukni pastga tushirsak,", "sm", "start") + t(384, 170, "davr ortadi — soat sekinlashadi;", "sm", "start"))
    b.append(t(372, 198, "• 1930-yillargacha eng aniq", "sm", "start") + t(384, 216, "soatlar shu edi.", "sm", "start"))
    return fig("".join(b), "10-rasm. Mayatnikli soat: mayatnikning davri o‘zgarmas bo‘lgani uchun u vaqtni bir tekis «sanaydi». Soatsoz yukni surib, soat yurishini sozlaydi.", h=262)


# ---------------- 11-rasm: video kadrlari ----------------
def f_kadr():
    b = ['<rect x="20" y="30" width="520" height="110" rx="6" fill="#111827" stroke="#334155"/>']
    for i in range(27):
        b.append(f'<rect x="{26 + i * 19.2:.1f}" y="35" width="10" height="7" rx="1.5" fill="#e5e7eb"/><rect x="{26 + i * 19.2:.1f}" y="128" width="10" height="7" rx="1.5" fill="#e5e7eb"/>')
    for k in range(5):
        x = 30 + k * 102
        b.append(f'<rect x="{x}" y="48" width="96" height="74" fill="#0c4a6e"/><rect x="{x}" y="104" width="96" height="18" fill="#b45309" opacity=".7"/>')
        b.append(f'<line x1="{x + 80}" y1="48" x2="{x + 80}" y2="122" stroke="#f8fafc" stroke-width="2"/>')
        b.append(runner(x + 16 + k * 13, 118, 62, "#16a34a", ph=k % 2))
        b.append(t(x + 48, 160, f"{k + 1}-kadr", "sm"))
    b.append(f'<path d="M78 176 h102" stroke="{AMB}" stroke-width="1.6" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(129, 196, "Δt = 1/60 s", "b", col=AMB))
    b.append(t(360, 186, "60 kadr/s: ketma-ket ikki kadr orasida", "sm") + t(360, 204, "sekundning oltmishdan bir ulushi o‘tadi", "sm"))
    return fig("".join(b), "11-rasm. Yuqori tezlikdagi kamera harakatni alohida kadrlarga «bo‘ladi». Kadrlar orasidagi vaqt Δt = 1 : (kadrlar soni sekundiga).", h=214)


# ---------------- 12-rasm: puls o‘lchash ----------------
def f_puls():
    b = [person(100, 236, 176, "#7c3aed", hair="long", sleeve="short", pants="#1e293b", skin="#e8b48a")]
    # bilak (kafti yuqoriga) va ikkinchi qo‘lning ikki barmog‘i — katta ko‘rinish
    sk, so = "#e8b48a", "#b07a52"
    b.append(f'<path d="M206 196 Q260 170 330 166 L338 200 Q270 206 214 228z" fill="{sk}" stroke="{so}"/>')
    b.append(f'<path d="M330 164 Q352 150 380 154 Q392 160 388 176 Q384 194 360 200 L338 202z" fill="{sk}" stroke="{so}"/>')
    for k, (dx, ln) in enumerate([(0, 34), (9, 38), (18, 36), (26, 28)]):
        b.append(f'<path d="M{380 + dx * .2:.1f} {160 + dx} q{ln * .8:.1f} -4 {ln:.1f} 2" fill="none" stroke="{so}" stroke-width="9.6" stroke-linecap="round"/>'
                 f'<path d="M{380 + dx * .2:.1f} {160 + dx} q{ln * .8:.1f} -4 {ln:.1f} 2" fill="none" stroke="{sk}" stroke-width="8" stroke-linecap="round"/>')
    b.append(f'<path d="M352 196 q8 14 26 16" fill="none" stroke="{so}" stroke-width="9.6" stroke-linecap="round"/><path d="M352 196 q8 14 26 16" fill="none" stroke="{sk}" stroke-width="8" stroke-linecap="round"/>')
    b.append(f'<path d="M262 186 Q266 200 312 196" fill="none" stroke="#3b82f6" stroke-opacity=".35" stroke-width="2"/>')
    for dx in (0, 13):  # ko‘rsatkich va o‘rta barmoq tomir ustida
        b.append(f'<path d="M{296 + dx} 112 Q{300 + dx} 150 {302 + dx} 180" fill="none" stroke="#a0704d" stroke-width="12.6" stroke-linecap="round"/>'
                 f'<path d="M{296 + dx} 112 Q{300 + dx} 150 {302 + dx} 180" fill="none" stroke="#dba67c" stroke-width="11" stroke-linecap="round"/>'
                 f'<ellipse cx="{302 + dx}" cy="{178}" rx="3.2" ry="2.4" fill="#f5d0b5"/>')
    b.append('<path d="M286 70 Q300 60 322 66 L324 112 L292 112z" fill="#e8b48a" stroke="#b07a52"/>')
    b.append(f'<path d="M290 180 q18 10 34 0" fill="none" stroke="{RED}" stroke-width="2" stroke-dasharray="3 2"/>' + t(300, 240, "puls: bilakdagi «urish»", "sm", col=RED))
    b.append(stopwatch(492, 66, 30, "8,4"))
    b.append(t(492, 120, "10 ta urish ≈ 8,4 s", "sm", col=AMB) + t(492, 140, "1 ta urish ≈ 0,84 s", "b", col=GRN))
    return fig("".join(b), "12-rasm. Puls bilan ham vaqt o‘lchash mumkin: 10 yoki 50 ta urish vaqtini o‘lchab, bitta urishning o‘rtacha vaqtini topamiz. Lekin puls bir tekis emas.", h=250)
