"""Yechim muharriri (js/yechim.js) va masala sahnasi (js/m3d.js, masala rejimi) uchun ma’lumot.
Y(...) — bitta band: giv — berilganlar {belgi: (son, birlik)}, rel — bog‘lanishlar (bo‘sh ro‘yxat: birlik o‘tkazish), find, ans.
SAHNA["2.1"] — har topshiriqning 3D sahnasi; ovozli shart matni shart va savollarning o‘zidan olinadi (ikki nusxa yo‘q).
Tekshirish: node tools/yechim.test.js har bandda rel dan javobni qayta hisoblaydi."""
import json, os, re
from matn import L, tarjima


def T3(uz, ru, en):
    return [uz, ru, en]


def Y(giv, rel, find, ans, conv=0, **k):
    """k: strict, alt, var, g (birinchi yordam), gt (berilganlar yozuvi), fm [past, yuqori, izoh], xul (namuna xulosa)."""
    return dict(giv={a: list(b) for a, b in giv.items()}, rel=[rel] if isinstance(rel, str) else rel, find=find, ans=list(ans), conv=conv, **k)


FM_ODAM = T3("Odam yugurish tezligi 12–13 m/s dan oshmaydi. Javobingiz hayotiymi?", "Человек бегает не быстрее 12–13 м/с. Реален ли ваш ответ?", "People do not run faster than 12–13 m/s. Is your answer realistic?")
FM_AVTO = T3("Shahar yo‘lida avtomobil tezligi odatda 5–40 m/s oralig‘ida. Javobingizni shu bilan solishtiring.", "Скорость автомобиля обычно 5–40 м/с. Сравните с этим свой ответ.", "Cars usually travel at 5–40 m/s. Compare your answer with this.")
sv = "v=s/t"
# {topshiriq oxirgi raqami: {band: Y}}
BAND = {"2.1": {
 "T01": {2: Y(dict(t=(1, "h")), [], "t", (3600, "s"), 1, strict=1, var=dict(t=2))},
 "T02": {1: Y(dict(s=(2.24, "m"), t=(.8, "s")), sv, "v", (2.8, "m/s"), var=dict(s=1.8, t=.75), xul=T3("Aravacha har sekundda o‘rtacha 2,8 m yo‘l bosgan.", "Тележка проходила в среднем 2,8 м за каждую секунду.", "The trolley covered 2.8 m every second on average."))},
 "T03": {1: Y(dict(s=(1.2, "m"), t=(.05, "s")), sv, "v", (24, "m/s"), var=dict(t=.04), fm=[5, 60, FM_AVTO], xul=T3("Tezlik 24 m/s, bu 25 m/s chegaradan kichik, demak, qoida buzilmagan.", "Скорость 24 м/с меньше предела 25 м/с, значит, правило не нарушено.", "The speed is 24 m/s, below the 25 m/s limit, so the driver is within the limit.")),
         2: Y(dict(s=(1.2, "m"), v=(25, "m/s")), "t=s/v", "t", (.048, "s"), var=dict(v=20), xul=T3("Vaqt 0,048 s dan qisqa bo‘lsa, avtomobil chegaradan tez ketayotgan bo‘ladi.", "Если время меньше 0,048 с, автомобиль превышает скорость.", "If the time is shorter than 0.048 s, the car is over the limit."))},
 "T05": {0: Y(dict(s=(100, "m"), t=(4.2, "s")), sv, "v", (100 / 4.2, "m/s"), fm=[5, 60, FM_AVTO]), 1: Y(dict(s=(100, "m"), t=(3.8, "s")), sv, "v", (100 / 3.8, "m/s"), fm=[5, 60, FM_AVTO]), 2: Y(dict(s=(100, "m"), t=(4.7, "s")), sv, "v", (100 / 4.7, "m/s"), fm=[5, 60, FM_AVTO])},
 "T06": {0: Y(dict(s=(1200, "km")), [], "s", (1200000, "m"), 1, strict=1), 1: Y(dict(t=(80, "min")), [], "t", (80, "min"), 1, strict=1, gt="t = 1 h 20 min"), 2: Y(dict(t=(80, "min")), [], "t", (4800, "s"), 1, strict=1, gt="t = 1 h 20 min"),
         3: Y(dict(s=(1200, "km"), t=(80, "min")), sv, "v", (250, "m/s"), 1, gt="s = 1200 km; t = 1 h 20 min", xul=T3("Samolyot har sekundda 250 m uchadi, bu tovushning havodagi tezligidan (taxminan 340 m/s) kichik.", "Самолёт пролетает 250 м каждую секунду, это меньше скорости звука в воздухе (примерно 340 м/с).", "The plane flies 250 m every second, which is less than the speed of sound in air (about 340 m/s)."))},
 "T07": {0: Y(dict(s=(20, "m"), t=(2, "s")), sv, "v", (10, "m/s")), 1: Y(dict(s1=(20, "m"), t1=(2, "s"), s2=(25, "m"), t2=(1, "s")), "v=(s1+s2)/(t1+t2)", "v", (15, "m/s"), g=T3("Butun yo‘l ikki qismdan iborat. Avval umumiy yo‘lni va umumiy vaqtni toping.", "Весь путь состоит из двух частей. Сначала найдите общий путь и общее время.", "The journey has two parts. Find the total distance and the total time first."), xul=T3("Tosh borgan sari tezroq tushgan, shuning uchun 3 s dagi o‘rtacha tezlik birinchi 2 s dagidan katta.", "Камень падал всё быстрее, поэтому средняя скорость за 3 с больше, чем за первые 2 с.", "The stone fell faster and faster, so the average over 3 s is greater than over the first 2 s."))},
 "T08": {0: Y(dict(v=(300000, "km/s"), s=(200, "m")), "t=2*s/v", "t", (400 / 3e8, "s"), 1, var=dict(s=600), g=T3("To‘lqin buyumgacha boradi va qaytib keladi. U hammasi bo‘lib qancha yo‘l bosadi?", "Волна идёт до предмета и возвращается. Какой путь она проходит всего?", "The wave goes to the object and comes back. How far does it travel altogether?"), xul=T3("Vaqt juda kichik, shuning uchun radar elektron soatdan foydalanadi.", "Время очень мало, поэтому радар использует электронные часы.", "The time is tiny, so a radar needs an electronic clock."))},
 "T09": {0: Y(dict(v=(22, "m/s"), t=(35, "s")), "s=v*t", "s", (770, "m")), 1: Y(dict(v=(25, "m/s"), s=(1, "km")), "t=s/v", "t", (40, "s"), 1)},
 "T10": {0: Y(dict(l=(180, "m"), v=(50, "m/s")), "t=l/v", "t", (3.6, "s")), 1: Y(dict(l=(180, "m"), s=(220, "m"), v=(50, "m/s")), "t=(l+s)/v", "t", (8, "s"), g=T3("Poyezd oxiri ham platformadan chiqishi kerak. Poyezd boshi qancha yo‘l bosadi?", "Хвост поезда тоже должен покинуть платформу. Какой путь пройдёт голова поезда?", "The rear of the train must clear the platform too. How far does the front travel?"), xul=T3("To‘liq o‘tish uchun poyezd o‘z uzunligini ham bosib o‘tadi, shuning uchun vaqt ortadi.", "Чтобы проехать полностью, поезд проходит и собственную длину, поэтому времени нужно больше.", "To clear the platform the train also travels its own length, so it takes longer."))},
 "T11": {0: Y(dict(s=(100, "m"), t1=(10, "s"), t2=(10.2, "s")), "d=s-s*t1/t2", "d", (100 - 1000 / 10.2, "m"), alt=[2], g=T3("Ikkinchi yuguruvchining tezligini toping. U 10,00 s da qayerda bo‘ladi?", "Найдите скорость второго бегуна. Где он будет через 10,00 с?", "Find the speed of the second runner. Where is this runner after 10.00 s?"), xul=T3("0,20 s farq marrada qariyb 2 m masofaga teng.", "Разница 0,20 с соответствует почти 2 м на финише.", "A difference of 0.20 s is almost 2 m at the finish."))},
 "T12": {0: Y(dict(s=(1500, "m"), t=(37.5, "s")), sv, "v", (40, "m/s"), var=dict(s=1000, t=40))},
 "T13": {0: Y(dict(v=(8, "km/s"), s=(44000, "km")), "t=s/v", "t", (5500, "s"), xul=T3("5500 s taxminan 92 minutga teng.", "5500 с — это примерно 92 минуты.", "5500 s is about 92 minutes."))},
 "T14": {0: Y(dict(s=(100, "m"), t=(9.58, "s")), sv, "v", (100 / 9.58, "m/s"), fm=[1, 13, FM_ODAM]), 2: Y(dict(s=(100, "m"), t=(3.11, "s")), sv, "v", (100 / 3.11, "m/s"), xul=T3("Qoplon eng tez odamdan taxminan uch marta tez yuguradi.", "Гепард бежит примерно втрое быстрее самого быстрого человека.", "The cheetah runs about three times as fast as the fastest person."))},
 "T15": {0: Y(dict(s=(900, "m"), t=(3, "s")), sv, "v", (300, "m/s"), var=dict(s=750)), 1: Y(dict(s=(400, "km"), t=(3.5, "h")), sv, "v", (400 / 3.5, "km/h"), strict=1), 2: Y(dict(s=(400, "km"), t=(3.5, "h")), sv, "v", (400 / 12.6, "m/s"), 1, strict=1),
         3: Y(dict(v=(17000, "m/s"), t=(31536000, "s")), "s=v*t", "s", (17 * 31536000, "km"), 1, gt="v = 17 000 m/s; t = 365 · 24 · 3600 s", g=T3("Bir yilda necha sekund borligini hisoblang: 365 kun, 24 soat, 3600 sekund.", "Вычислите, сколько секунд в году: 365 суток, 24 часа, 3600 секунд.", "Work out the number of seconds in a year: 365 days, 24 hours, 3600 seconds.")),
         4: Y(dict(v=(3e8, "m/s"), s=(149e6, "km")), "t=s/v", "t", (149e9 / 3e8, "s"), 1, gt="v = 3 × 10⁸ m/s; s = 149 000 000 km", xul=T3("Quyosh yorug‘ligi bizga 8 minutdan ortiq vaqtda yetib keladi.", "Солнечный свет идёт к нам больше 8 минут.", "Sunlight takes more than 8 minutes to reach us."))},
 "T16": {0: Y(dict(s=(100, "m"), v1=(31, "m/s")), "t=s/v1", "t", (100 / 31, "s")), 1: Y(dict(v1=(31, "m/s"), v2=(25, "m/s")), "v=v1-v2", "v", (6, "m/s")), 2: Y(dict(s=(100, "m"), v1=(31, "m/s"), v2=(25, "m/s")), "d=s-v2*s/v1", "d", (100 - 2500 / 31, "m"), g=T3("Qoplon 100 m yugurgan vaqtda kiyik qancha yo‘l bosadi?", "Какой путь пробежит антилопа, пока гепард бежит 100 м?", "How far does the antelope run while the cheetah runs 100 m?"))},
 "T17": {0: Y(dict(s=(22, "km"), v=(40, "km/h")), "t=s/v", "t", (33, "min"), 1), 1: Y(dict(s1=(.3, "km"), v1=(5, "km/h"), t1=(3, "min"), s2=(22, "km"), v2=(88, "km/h"), s3=(.7, "km")), "t=s1/v1+t1+s2/v2+s3/v1", "t", (30, "min"), 1, g=T3("Yo‘lni to‘rt qismga bo‘ling: piyoda, kutish, poyezd, yana piyoda. Har birining vaqtini minutda toping.", "Разделите путь на четыре части: пешком, ожидание, поезд, снова пешком. Найдите время каждой в минутах.", "Split the journey into four parts: walk, wait, train, walk. Find each time in minutes."), xul=T3("Husniya 30 minutda, Sindor 33 minutda yetadi: poyezd tez bo‘lgani uchun kutish vaqti qoplanadi.", "Хусния доедет за 30 минут, Синдор — за 33: быстрый поезд компенсирует ожидание.", "Husniya takes 30 minutes and Sindor 33: the fast train makes up for the waiting."))},
 "T18": {0: Y(dict(s=(180, "cm"), t=(7, "min")), sv, "v", (1.8 / 420, "m/s"), 1, xul=T3("Shilliqqurt sekundiga taxminan 4 mm yuradi.", "Улитка проползает примерно 4 мм в секунду.", "The snail moves about 4 mm every second."))},
}}
avto = lambda v, c, z, n, **k: dict(k="car", v=v, c=c, z=z, n=n, **k)
QIZIL, YASHIL, SARIQ = T3("qizil", "красный", "red"), T3("yashil", "зелёный", "green"), T3("sariq", "жёлтый", "yellow")
# s — sahna, P — parametrlar, h — ekranda ko‘rinadigan berilganlar, pm — variantda qaysi parametr qanday o‘zgaradi
SAHNA = {"2.1": {
 "T01": dict(s="darcha", P=dict(v=.8, d=1), h="v = s / t"),
 "T02": dict(s="darcha", P=dict(v=2.8, d=2.24), h="s = 2,24 m · t = 0,80 s", pm=dict(v="s/t", d="s")),
 "T03": dict(s="detektor", P=dict(v=24), h="s = 1,2 m · t = 0,050 s", pm=dict(v="s/t")),
 "T04": dict(s="detektor", P=dict(v=30), h="s = 1,2 m"),
 "T05": dict(s="yol", P=dict(L=100, r=17, mv=[avto(100 / 4.2, 0xc81e1e, -2.4, QIZIL), avto(100 / 3.8, 0x15803d, .2, YASHIL), avto(100 / 4.7, 0xeab308, 2.7, SARIQ)]), h="s = 100 m · t = 4,2 s; 3,8 s; 4,7 s"),
 "T06": dict(s="samolyot", P=dict(v=250), h="s = 1200 km · t = 1 h 20 min"),
 "T07": dict(s="tosh", P={}, h="0–2 s: 20 m · 2–3 s: 25 m"),
 "T08": dict(s="tolqin", P=dict(d=200, w="radio"), h="v = 300 000 km/s · s = 200 m", pm=dict(d="s")),
 "T09": dict(s="yol", P=dict(L=1000, r=17, mv=[avto(22, 0x1d4ed8, 1.6, T3("avtomobil", "автомобиль", "car")), dict(k="qush", v=25, z=-1.6, n=T3("qaldirg‘och (kattalashtirilgan)", "ласточка (увеличена)", "swallow (enlarged)"))]), h="22 m/s, 35 s · 25 m/s, 1,0 km"),
 "T10": dict(s="poyezd", P=dict(v=50, S=220, T=180), h="180 m · 50 m/s · 220 m"),
 "T11": dict(s="yol", P=dict(L=100, y="track", r=12, mv=[dict(k="yur", v=10, z=-1.2, n=T3("g‘olib", "победитель", "winner")), dict(k="yur", v=100 / 10.2, z=1.2, o=dict(top=0x2563eb, bot=0x111827, shorts=1, sleeve="vest", skin=0xb57a50), n=T3("ikkinchi", "второй", "second"))]), h="s = 100 m · 10,00 s · 10,20 s"),
 "T12": dict(s="yol", P=dict(L=1500, r=8, n=6, mv=[dict(k="bike", v=40, z=1, n=T3("velosipedchi", "велосипедист", "cyclist"))]), h="s = 1500 m · t = 37,5 s", pm={"mv.0.v": "s/t"}),
 "T13": dict(s="orbita", P=dict(v=8), h="v = 8,0 km/s · s = 44 000 km"),
 "T14": dict(s="yol", P=dict(L=100, y="track", r=12, mv=[dict(k="yur", v=100 / 9.58, z=1.2, n=T3("sprinter", "спринтер", "sprinter")), dict(k="gep", v=100 / 3.11, z=-1.4, n=T3("qoplon (foto)", "гепард (фото)", "cheetah (photo)"))]), h="s = 100 m · 9,58 s · 3,11 s"),
 "T15": dict(s="samolyot", P=dict(v=300), h="s = 900 m · t = 3,0 s", pm=dict(v="s/t")),
 "T16": dict(s="yol", P=dict(L=150, y="dala", r=16, mv=[dict(k="gep", v=31, z=0, n=T3("qoplon (foto)", "гепард (фото)", "cheetah (photo)")), dict(k="kiy", v=25, z=-1.3, x0=26, n=T3("kiyik (foto)", "антилопа (фото)", "antelope (photo)"))]), h="v₁ = 31 m/s · v₂ = 25 m/s"),
 "T17": dict(s="yol", P=dict(L=2000, r=13, mv=[avto(40 / 3.6, 0x1d4ed8, 1.6, T3("Sindor", "Синдор", "Sindor")), dict(k="pie", v=5 / 3.6, z=-3.4, x0=8, n=T3("Husniya", "Хусния", "Husniya"))]), h="40 km/h · 5 km/h · 88 km/h"),
 "T18": dict(s="shilliq", P=dict(v=.0043), h="s = 180 cm · t = 7,0 min"),
}}
TAKLIF = L("Endi berilganlarni yozing va masalani o‘zingiz bosqichma-bosqich yeching.", "Теперь запишите, что дано, и решите задачу самостоятельно по шагам.", "Now write down what is given and solve the problem yourself, step by step.")

plain = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h)).strip()
jat = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("&", "&amp;").replace("'", "&#39;").replace("<", "&lt;")


def karta(pid, chips, cond, subs, attrs="", fig="", sahna=()):
    """subs: [(harf, savol, Y | None, yechim yoki namuna HTML)]"""
    f = dict(sahna).get("f") or "-".join(str(int(x[1:])) for x in pid.split("-")[1:3]); model = f"model-{f}.html"; o = []
    for i, (l, q, y, sol) in enumerate(subs):
        lab = f"<b>{l})</b> " if l else ""
        if y:
            o.append(f'<div class="ysub"><p>{lab}{q}</p><div data-y=\'{jat(y)}\' data-key="m:{pid}:{i}"></div><details class="sol"><summary>Yechish usuli (8 bosqich)</summary>{sol}</details></div>')
        else:
            o.append(f'<div class="sub" data-model="1"><p>{lab}{q}</p><textarea class="mtext" rows="2" aria-label="Javobingiz"></textarea><details class="sol"><summary>Namuna javob bilan solishtirish</summary><p>{sol}</p>'
                     '<div class="ans-row"><button class="secondary" type="button" data-self="ok">Javobim mos</button><button class="secondary" type="button" data-self="re">Qayta o‘ylab ko‘raman</button></div></details></div>')
    return (f'<article class="mcard" id="{pid}" data-id="{pid}" {attrs}><div class="mh"><b>{pid}</b>{chips}</div><p class="cond">{cond}</p>{fig}'
            f'<div class="ans-row"><button class="secondary" type="button" data-y3d translate="no">🔊 <span>Ovozli shartni tinglash (3D)</span></button></div><div class="y3d" data-src="{model}" hidden></div>{"".join(o)}</article>')


SHART = {}  # sahifa -> {id: (sahna, shart, [savollar])}


def shart(n, pid, sahna, cond, qs, ys=()):
    giv = {}
    for y in ys:
        giv.update(y["giv"] if y else {})
    SHART.setdefault(n, {})[pid] = (dict(sahna, giv=giv), cond, qs)


def yoz(out):
    """data/masala-N-N.json: sahna, berilganlar va uch tilli ovoz matni (tarjima ro‘yxati to‘lgandan keyin chaqiriladi)."""
    os.makedirs(os.path.join(out, "data"), exist_ok=True)
    for n, M in SHART.items():
        d = {}
        for pid, (s, cond, qs) in M.items():
            say = []
            for blok in ([cond], qs, [TAKLIF]):
                t = [blok] + [[tarjima(x, til) for x in blok] for til in ("ru", "en")]
                assert all(all(x) for x in t), ("masala tarjimasi yo‘q", pid, blok)
                say.append([" ".join(plain(x) for x in q) for q in t])
            d[pid] = dict(s, say=say)
        with open(os.path.join(out, "data", f"masala-{n.replace('.', '-')}.json"), "w", encoding="utf-8", newline="\n") as f:
            json.dump(d, f, ensure_ascii=False, indent=0); f.write("\n")
