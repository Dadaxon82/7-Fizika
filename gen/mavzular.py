"""7-sinf fizika: choraklar, mavzular, yillik reja (68 soat, haftasiga 2 soat).
Tuzilma: 2026–2027 o'quv yili taqvim-mavzu rejasi (40 mavzu, 4 chorak, 8 ta BSB/CHSB).
Mavzular mazmuni: q1.py … q4.py (har chorak alohida fayl)."""
from q1 import T as T1
from q2 import T as T2
from q3 import T as T3
from q4 import T as T4

T = T1 + T2 + T3 + T4

# (rim raqami, nom, birinchi mavzu, oxirgi mavzu, qisqa tavsif)
CHORAKLAR = [
    ("I", "Fizika — tabiat haqidagi fan. O‘lchashlar", 1, 11, "Fizik hodisalar, ilmiy bilish usuli, laboratoriya va xavfsizlik, XBS, uzunlik va yuzani o‘lchash."),
    ("II", "O‘lchashlar va mexanik harakat", 12, 18, "Hajm, massa va vaqtni o‘lchash; mexanik harakat, tezlik va harakat grafiklari."),
    ("III", "Kuchlar, ish va energiya", 19, 30, "Kuch turlari, gravitatsiya, ishqalanish, elastiklik; mexanik ish, energiya turlari va aylanishi."),
    ("IV", "Energiya saqlanishi, quvvat va koinot", 31, 40, "Energiya saqlanishi, quvvat; Quyosh, Yer va Oy, Quyosh sistemasi, yulduzlar va koinotni o‘rganish."),
]

PHET = {
    "vec": ("Vector Addition", "vector-addition"),
    "fmb": ("Forces and Motion: Basics", "forces-and-motion-basics"),
    "proj": ("Projectile Motion", "projectile-motion"),
    "ms": ("Masses and Springs", "masses-and-springs"),
    "hooke": ("Hooke’s Law", "hookes-law"),
    "grav": ("Gravity Force Lab", "gravity-force-lab"),
    "orbit": ("Gravity and Orbits", "gravity-and-orbits"),
    "mss": ("My Solar System", "my-solar-system"),
    "esp": ("Energy Skate Park: Basics", "energy-skate-park-basics"),
    "pend": ("Pendulum Lab", "pendulum-lab"),
    "dens": ("Density", "density"),
    "fric": ("Friction", "friction"),
}

# Darslik modellari (js/sims.js, «Umumiy fizika» darsligidan)
SIMNAME = {
    "vernier": "Shtangensirkul (nonius) bilan o‘lchash", "kinem": "Harakat grafiklari: x(t) va v(t)", "projectile": "Turli sayyoralarda otilgan jism harakati",
    "newton": "Qiya tekislik: kuchlar va ishqalanish", "spring": "Guk qonuni: prujinaning cho‘zilishi", "oscill": "Mayatnik: tebranish va energiya",
}

# Xalqaro standartlar: NGSS (AQSh) kodlari, XBS va Cambridge «Thinking and Working Scientifically»
STD = {
    "MS-PS1-2": "Moddalar o‘zgarishida yangi modda hosil bo‘lganini (kimyoviy hodisa) xossalar orqali aniqlash",
    "MS-PS2-2": "Jism harakatining o‘zgarishi unga ta’sir etuvchi kuchlar va massaga bog‘liqligini tadqiq qilish",
    "MS-PS2-4": "Gravitatsion o‘zaro ta’sir jismlar massasiga bog‘liqligini dalillash",
    "MS-PS3-1": "Kinetik energiyaning massa va tezlikka bog‘liqligini ma’lumotlar bilan tushuntirish",
    "MS-PS3-2": "Jismlar vaziyati o‘zgarganda potensial energiya o‘zgarishini modellashtirish",
    "MS-PS3-5": "Energiya uzatilishi va aylanishini dalillar bilan tushuntirish",
    "MS-ESS1-1": "Yer–Quyosh–Oy modeli: kun va tun, Oy fazalari, tutilishlar, fasllar",
    "MS-ESS1-2": "Galaktikalar va Quyosh sistemasida gravitatsiyaning rolini modellashtirish",
    "MS-ESS1-3": "Quyosh sistemasi jismlarining masshtab xossalarini ma’lumotlar asosida tahlil qilish",
    "MS-ESS3-3": "Inson faoliyatining tabiatga ta’sirini kamaytirish yo‘llarini loyihalash",
    "MS-ETS1-1": "Muhandislik muammosini mezon va cheklovlar bilan aniqlash (muhandislik loyihalash)",
    "SI": "Xalqaro birliklar sistemasi (BIPM SI Brochure, 9-nashr)",
    "TWS": "Cambridge «Thinking and Working Scientifically»: savol, faraz, adolatli tajriba, o‘lchash, tahlil, xulosa",
}

# Yillik reja: 68 dars. ("m", mavzu) | ("b", chorak) — BSB | ("c", chorak) — CHSB | ("x", matn)
XATO = ("x", "Xatolar ustida ishlash")


def _reja():
    r = {}
    for t in T:
        for d in t["les"]:
            r[d] = ("m", t["n"])
    for q, (b, c) in enumerate([(10, 17), (25, 31), (41, 51), (60, 67)], 1):
        r[b] = ("b", q); r[c] = ("c", q)
    for d in (18, 32, 52, 68):
        r[d] = XATO
    return [r[d] for d in range(1, 69)]


REJA = _reja()
