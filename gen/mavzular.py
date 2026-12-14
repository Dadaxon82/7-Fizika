"""7-sinf fizika: boblar, mavzular, laboratoriya ishlari va yillik reja (68 soat, haftasiga 2 soat).
Mavzular ketma-ketligi umumiy o'rta ta'lim 7-sinf fizika o'quv dasturi (mexanika) asosida.
Har bir mavzu: n, sarlavha, maqsad, tayanch tushunchalar, xalqaro standart (NGSS kodi), PhET simulyatsiyalari.
Nazariya, misollar, testlar va boshqa bo'limlar keyingi bosqichda shu yerga qo'shiladi (maydonlar: theory, example, quiz ...)."""

# (rim raqami, nom, birinchi mavzu, oxirgi mavzu, qisqa tavsif)
BOBLAR = [
    ("I", "Kinematika: jismlarning harakati", 1, 16, "Harakatni tavsiflash: yo‘l, ko‘chish, tezlik, tezlanish, erkin tushish va aylanma harakat."),
    ("II", "Dinamika: kuch va harakat qonunlari", 17, 23, "Jismlarning o‘zaro ta’siri, Nyuton qonunlari, massa va elastiklik kuchi."),
    ("III", "Tortishish va ishqalanish", 24, 31, "Butun olam tortishish qonuni, og‘irlik, vaznsizlik, sun’iy yo‘ldoshlar va ishqalanish."),
    ("IV", "Saqlanish qonunlari: impuls va energiya", 32, 40, "Impuls, reaktiv harakat, mexanik ish, energiya, quvvat va FIK."),
]

PHET = {
    "vec": ("Vector Addition", "vector-addition"),
    "fmb": ("Forces and Motion: Basics", "forces-and-motion-basics"),
    "proj": ("Projectile Motion", "projectile-motion"),
    "ms": ("Masses and Springs", "masses-and-springs"),
    "hooke": ("Hooke’s Law", "hookes-law"),
    "grav": ("Gravity Force Lab", "gravity-force-lab"),
    "orbit": ("Gravity and Orbits", "gravity-and-orbits"),
    "coll": ("Collision Lab", "collision-lab"),
    "esp": ("Energy Skate Park: Basics", "energy-skate-park-basics"),
    "pend": ("Pendulum Lab", "pendulum-lab"),
}

T = [
    # ---- I bob. Kinematika ----
    dict(n=1, title="Mexanik harakat. Jismlarning harakati", goal="Mexanik harakat nisbiy ekanini tushunish va kundalik hayotdagi harakat turlarini farqlash.", terms=["mexanik harakat", "nisbiylik", "sanoq jismi"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=2, title="Fazo va vaqt. Fizik kattaliklarni o‘lchash", goal="Uzunlik va vaqtni SI birliklarida o‘lchash, o‘lchash aniqligini baholash.", terms=["metr", "sekund", "SI", "o‘lchash xatoligi"], std=["SI"], phet=[]),
    dict(n=3, title="Kinematikaning asosiy tushunchalari", goal="Moddiy nuqta, sanoq sistemasi, trayektoriya, yo‘l va ko‘chish tushunchalarini qo‘llash.", terms=["moddiy nuqta", "sanoq sistemasi", "trayektoriya", "yo‘l", "ko‘chish"], std=["MS-PS2-2"], phet=[]),
    dict(n=4, title="Skalyar va vektor kattaliklar, ular ustida amallar", goal="Skalyar va vektor kattaliklarni farqlash, vektorlarni qo‘shish va ayirish.", terms=["skalyar", "vektor", "vektor proyeksiyasi"], std=["MS-PS2-2"], phet=["vec"]),
    dict(n=5, title="To‘g‘ri chiziqli tekis harakat", goal="Tekis harakatni tanib olish va uning tenglamasini yozish.", terms=["tekis harakat", "harakat tenglamasi"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=6, title="To‘g‘ri chiziqli tekis harakat tezligi", goal="Tezlikni hisoblash va birliklarini (m/s, km/soat) o‘zaro o‘tkazish.", terms=["tezlik", "m/s", "km/soat"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=7, title="Tekis harakatning grafik tasviri", goal="Yo‘l–vaqt va tezlik–vaqt grafiklarini chizish va o‘qish.", terms=["x(t) grafigi", "v(t) grafigi", "qiyalik"], std=["MS-PS2-2"], phet=[]),
    dict(n=8, title="Notekis harakatda tezlik", goal="O‘rtacha va oniy tezlikni farqlash va hisoblash.", terms=["o‘rtacha tezlik", "oniy tezlik"], std=["MS-PS2-2"], phet=[]),
    dict(n=9, title="Tekis o‘zgaruvchan harakatda tezlanish", goal="Tezlanishni tezlik o‘zgarishining tezligi sifatida tushunish va hisoblash.", terms=["tezlanish", "m/s²"], std=["MS-PS2-2", "HS-PS2-1"], phet=["fmb"]),
    dict(n=10, title="Tekis o‘zgaruvchan harakat tezligi", goal="Tezlik formulasi \\(v=v_0+at\\) ni masalalarda qo‘llash.", terms=["boshlang‘ich tezlik", "tezlik tenglamasi"], std=["HS-PS2-1"], phet=[]),
    dict(n=11, title="Tekis o‘zgaruvchan harakatda bosib o‘tilgan yo‘l", goal="Yo‘l formulasini keltirib chiqarish va grafik ostidagi yuza bilan bog‘lash.", terms=["yo‘l formulasi", "grafik ostidagi yuza"], std=["HS-PS2-1"], phet=[]),
    dict(n=12, title="Jismlarning erkin tushishi", goal="Erkin tushish tezlanishi \\(g\\) bilan harakatni tavsiflash.", terms=["erkin tushish", "g ≈ 9,8 m/s²"], std=["MS-PS2-4"], phet=["proj"]),
    dict(n=13, title="Yuqoriga tik otilgan jismning harakati", goal="Ko‘tarilish balandligi va vaqtini hisoblash.", terms=["ko‘tarilish balandligi", "ko‘tarilish vaqti"], std=["MS-PS2-4"], phet=["proj"]),
    dict(n=14, title="Jismning tekis aylanma harakati", goal="Aylanma harakatni davr va chastota orqali tavsiflash.", terms=["davr", "chastota", "aylanish"], std=["MS-PS2-2"], phet=[]),
    dict(n=15, title="Aylanma harakat kattaliklari orasidagi munosabatlar", goal="Chiziqli va burchak tezlik orasidagi bog‘lanishni qo‘llash.", terms=["burchak tezlik", "chiziqli tezlik", "radian"], std=["MS-PS2-2"], phet=[]),
    dict(n=16, title="Markazga intilma tezlanish", goal="Aylanma harakatda tezlanish markazga yo‘nalganini tushuntirish.", terms=["markazga intilma tezlanish"], std=["HS-PS2-1"], phet=[]),
    # ---- II bob. Dinamika ----
    dict(n=17, title="Jismlarning o‘zaro ta’siri. Kuch", goal="Kuchni o‘zaro ta’sir o‘lchovi sifatida tushunish, dinamometr bilan o‘lchash.", terms=["kuch", "nyuton (N)", "dinamometr", "teng ta’sir etuvchi"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=18, title="Nyutonning birinchi qonuni — inersiya qonuni", goal="Inersiya hodisasini kundalik misollarda tushuntirish.", terms=["inersiya", "inersial sanoq sistemasi"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=19, title="Jism massasi", goal="Massani inertlik o‘lchovi sifatida tushunish, tarozida o‘lchash.", terms=["massa", "kilogramm", "inertlik"], std=["MS-PS2-2"], phet=[]),
    dict(n=20, title="Nyutonning ikkinchi qonuni", goal="\\(F=ma\\) qonunini masala va tajribalarda qo‘llash.", terms=["F = ma", "tezlanish va kuch"], std=["MS-PS2-2", "HS-PS2-1"], phet=["fmb"]),
    dict(n=21, title="Nyutonning uchinchi qonuni", goal="Ta’sir va aks ta’sir kuchlarini tanib olish.", terms=["ta’sir", "aks ta’sir"], std=["MS-PS2-1"], phet=["coll"]),
    dict(n=22, title="Harakat qonunlarining aylanma harakatga tatbiqi", goal="Aylanma harakatdagi jismga ta’sir etuvchi kuchlarni tahlil qilish.", terms=["markazga intilma kuch"], std=["HS-PS2-1"], phet=[]),
    dict(n=23, title="Elastiklik kuchi. Guk qonuni", goal="Deformatsiya va elastiklik kuchi orasidagi bog‘lanishni o‘rganish.", terms=["deformatsiya", "bikrlik", "Guk qonuni"], std=["MS-PS2-2"], phet=["hooke", "ms"]),
    # ---- III bob. Tortishish va ishqalanish ----
    dict(n=24, title="Butun olam tortishish qonuni", goal="Tortishish kuchining massa va masofaga bog‘liqligini tushuntirish.", terms=["gravitatsiya", "gravitatsion doimiy"], std=["MS-PS2-4", "HS-PS2-4"], phet=["grav"]),
    dict(n=25, title="Og‘irlik kuchi", goal="Og‘irlik kuchini \\(F=mg\\) orqali hisoblash.", terms=["og‘irlik kuchi", "erkin tushish tezlanishi"], std=["MS-PS2-4"], phet=[]),
    dict(n=26, title="Jism og‘irligi", goal="Og‘irlik kuchi va jism og‘irligini farqlash.", terms=["jism og‘irligi", "tayanch reaksiyasi"], std=["MS-PS2-4"], phet=[]),
    dict(n=27, title="Yuklama va vaznsizlik", goal="Liftda va kosmosda yuklama hamda vaznsizlik holatlarini tushuntirish.", terms=["yuklama", "vaznsizlik"], std=["MS-PS2-4"], phet=[]),
    dict(n=28, title="Yerning tortishish kuchi ta’sirida jismlar harakati", goal="Gorizontal otilgan jism trayektoriyasini tahlil qilish.", terms=["gorizontal otish", "uchish uzoqligi"], std=["MS-PS2-4"], phet=["proj"]),
    dict(n=29, title="Yerning sun’iy yo‘ldoshlari", goal="Birinchi kosmik tezlikni hisoblash va O‘zbekiston koinot tadqiqotlarini bilish.", terms=["birinchi kosmik tezlik", "orbita"], std=["MS-PS2-4", "HS-PS2-4"], phet=["orbit"]),
    dict(n=30, title="Ishqalanish kuchi. Tinchlikdagi ishqalanish", goal="Ishqalanishning sabablari va tinchlikdagi ishqalanishni tushuntirish.", terms=["ishqalanish kuchi", "tinchlikdagi ishqalanish"], std=["MS-PS2-2"], phet=["fmb"]),
    dict(n=31, title="Sirpanish va dumalanish ishqalanishi", goal="Ishqalanish koeffitsiyentini aniqlash va ishqalanishni kamaytirish usullarini baholash.", terms=["ishqalanish koeffitsiyenti", "dumalanish ishqalanishi"], std=["MS-PS2-2"], phet=["fmb"]),
    # ---- IV bob. Saqlanish qonunlari ----
    dict(n=32, title="Jism impulsi", goal="Impulsni \\(p=mv\\) vektor kattalik sifatida hisoblash.", terms=["impuls", "kuch impulsi"], std=["HS-PS2-2"], phet=["coll"]),
    dict(n=33, title="Impulsning saqlanish qonuni", goal="Yopiq sistemada impuls saqlanishini to‘qnashuvlarda qo‘llash.", terms=["yopiq sistema", "to‘qnashuv"], std=["MS-PS2-1", "HS-PS2-2"], phet=["coll"]),
    dict(n=34, title="Reaktiv harakat", goal="Raketa harakatini impulsning saqlanish qonuni bilan tushuntirish.", terms=["reaktiv harakat", "raketa"], std=["HS-PS2-2"], phet=[]),
    dict(n=35, title="Mexanik ish", goal="Ishni \\(A=Fs\\) orqali hisoblash, joul birligini qo‘llash.", terms=["mexanik ish", "joul (J)"], std=["MS-PS3-5"], phet=[]),
    dict(n=36, title="Potensial energiya", goal="Ko‘tarilgan jism va siqilgan prujina energiyasini hisoblash.", terms=["potensial energiya", "\\(E_p=mgh\\)"], std=["MS-PS3-2"], phet=["esp"]),
    dict(n=37, title="Kinetik energiya", goal="Kinetik energiyaning massa va tezlikka bog‘liqligini tahlil qilish.", terms=["kinetik energiya", "\\(E_k=mv^2/2\\)"], std=["MS-PS3-1"], phet=["esp"]),
    dict(n=38, title="Mexanik energiyaning saqlanish qonuni", goal="Energiya bir turdan boshqasiga aylanishini tajriba va masalada ko‘rsatish.", terms=["to‘liq mexanik energiya", "energiya aylanishi"], std=["MS-PS3-5"], phet=["esp", "pend"]),
    dict(n=39, title="Quvvat", goal="Quvvatni ish bajarish tezligi sifatida hisoblash.", terms=["quvvat", "vatt (W)"], std=["MS-PS3-5"], phet=[]),
    dict(n=40, title="Tabiatda energiyaning saqlanishi. Foydali ish koeffitsiyenti", goal="FIK ni hisoblash va energiyani tejash yo‘llarini muhokama qilish.", terms=["FIK", "energiya tejash"], std=["MS-PS3-5"], phet=[]),
]

# Laboratoriya ishlari (o'quv dasturidagi 5 ta ish). after — qaysi mavzudan keyin bajariladi.
LABS = [
    dict(n=1, title="Tekis tezlanuvchan harakatlanayotgan jism tezlanishini aniqlash", after=11, goal="Qiya novdan dumalayotgan sharcha tezlanishini yo‘l va vaqtni o‘lchab aniqlash.", equip=["qiya nov (tarnov)", "metall sharcha", "o‘lchov tasmasi", "sekundomer (yoki telefon)", "shtativ"], std=["HS-PS2-1"]),
    dict(n=2, title="Prujina bikrligini aniqlash", after=23, goal="Prujinaga osilgan yuklar yordamida Guk qonunini tekshirish va bikrlikni topish.", equip=["prujina", "yuklar to‘plami (har biri 100 g)", "chizg‘ich", "shtativ"], std=["MS-PS2-2"]),
    dict(n=3, title="Sirpanish ishqalanish koeffitsiyentini aniqlash", after=31, goal="Dinamometr bilan brusokni tekis tortib, ishqalanish koeffitsiyentini hisoblash.", equip=["yog‘och brusok", "dinamometr", "yuklar to‘plami", "taxta (gorizontal sirt)"], std=["MS-PS2-2"]),
    dict(n=4, title="Jismni tik ko‘tarishda va qiya tekislik bo‘ylab ko‘tarishda bajarilgan ishni taqqoslash", after=35, goal="Bir xil balandlikka ikki usulda ko‘tarishda bajarilgan ishni o‘lchab taqqoslash.", equip=["qiya tekislik (taxta)", "brusok yoki aravacha", "dinamometr", "o‘lchov tasmasi"], std=["MS-PS3-5"]),
    dict(n=5, title="Jism kinetik energiyasining tezligi va massasiga bog‘liqligini aniqlash", after=38, goal="Turli massali va tezlikli sharchalar urilib siljitgan jism masofasi bo‘yicha \\(E_k\\) ning bog‘liqligini aniqlash.", equip=["qiya nov", "turli massali sharchalar", "yengil quticha (nishon)", "chizg‘ich", "tarozi"], std=["MS-PS3-1"]),
]

# NGSS kodlari (o'rta va yuqori maktab) — mavzularni xalqaro standartlarga bog'lash uchun
STD = {
    "MS-PS2-1": "Ikki jism to‘qnashuvida Nyutonning III qonunini qo‘llash",
    "MS-PS2-2": "Jism harakatining o‘zgarishi unga ta’sir etuvchi kuchlar va massaga bog‘liqligini tadqiq qilish",
    "MS-PS2-4": "Gravitatsion o‘zaro ta’sir jismlar massasiga bog‘liqligini dalillash",
    "MS-PS3-1": "Kinetik energiyaning massa va tezlikka bog‘liqligini grafik ma’lumotlar bilan tushuntirish",
    "MS-PS3-2": "Masofa o‘zgarganda sistemadagi potensial energiya o‘zgarishini modellashtirish",
    "MS-PS3-5": "Kinetik energiya o‘zgarganda energiya uzatilishini dalillash",
    "HS-PS2-1": "Nyutonning II qonuni: kuch, massa va tezlanish bog‘lanishini ma’lumotlar bilan tahlil qilish",
    "HS-PS2-2": "Yopiq sistemada impuls saqlanishini matematik ifodalash",
    "HS-PS2-4": "Butun olam tortishish qonunini matematik qo‘llash",
    "SI": "Xalqaro birliklar sistemasi (BIPM SI Brochure)",
}

# Yillik reja: 68 soat. Har bir qator: ("m", mavzu n) | ("l", lab n) | ("q", "Masalalar yechish") | ("n", nazorat raqami) | ("x", matn)
REJA = [("x", "Kirish: mexanika nimani o‘rganadi? Mexanikaning rivojlanish tarixi")] + \
    [("m", 1), ("m", 2), ("m", 3), ("m", 4), ("q", None), ("m", 5), ("m", 6), ("q", None), ("n", 1),
     ("m", 7), ("m", 8), ("m", 9), ("m", 10), ("m", 11), ("q", None), ("n", 2), ("l", 1),
     ("m", 12), ("m", 13), ("m", 14), ("m", 15), ("q", None), ("m", 16), ("n", 3), ("q", None),
     ("m", 17), ("m", 18), ("m", 19), ("m", 20), ("n", 4), ("q", None), ("m", 21), ("m", 22), ("q", None), ("m", 23), ("q", None), ("l", 2),
     ("m", 24), ("m", 25), ("m", 26), ("m", 27), ("q", None), ("n", 5), ("m", 28), ("m", 29), ("m", 30), ("m", 31), ("q", None), ("l", 3), ("n", 6), ("q", None),
     ("m", 32), ("m", 33), ("m", 34), ("q", None), ("m", 35), ("l", 4), ("m", 36), ("m", 37), ("n", 7), ("m", 38), ("l", 5), ("m", 39), ("m", 40),
     ("x", "7-sinf bo‘yicha umumlashtiruvchi dars"), ("n", 8), ("x", "O‘quv sayohati (ekskursiya)")]
