"""2.1 Tezlik — haqiqiy fotosuratlar va ular ustidagi o‘lchov chiziqlari. Fayllar: img/2-1/ (tools/foto21.py kesadi). Manba va litsenziya: MANBA."""
from matn import L

C = "https://commons.wikimedia.org/wiki/File:"
MANBA = {  # kalit: (Commons fayli, muallif, yil, litsenziya)
 "spidometr": ("Speedometer-in-driving-car.jpg", "MikeRun", "2017", "CC BY-SA 4.0"),
 "afrosiyob": ("Talgo_250_Afrosiyob.jpg", "Sergey Bolashenko", "2016", "CC BY-SA 3.0"),
 "vodiy": ("Ferganadall_(Satellitebild).jpg", "NASA Visible Earth", "2002", "public domain"),
 "gepard": ("Cheetah_chase.jpg", "Hein waschefort", "2010", "CC BY-SA 3.0"),
 "kiyik": ("Springbok_(Antidorcas_marsupialis)_pronking_2.jpg", "Charles J. Sharp", "2014", "CC BY-SA 4.0"),
 "xks": ("The_station_pictured_from_the_SpaceX_Crew_Dragon_1.jpg", "NASA", "2021", "public domain"),
}
ch = lambda x, y, X, Y, c="#ffe08a", w=4: f'<path d="M{x} {y}L{X} {Y}" stroke="#0b1326" stroke-width="{w + 4}" stroke-linecap="round"/><path d="M{x} {y}L{X} {Y}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'


def uch_(x, y, dx, dy, c="#ffe08a", k=16):  # (x, y) da tugaydigan strelka uchi, yo‘nalishi (dx, dy)
    n = (dx * dx + dy * dy) ** .5; a, b = dx / n * k, dy / n * k
    return f'<path d="M{x} {y}L{x - a - b * .5:.1f} {y - b + a * .5:.1f}L{x - a + b * .5:.1f} {y - b - a * .5:.1f}Z" fill="{c}" stroke="#0b1326" stroke-width="2"/>'


def yoz(x, y, t, w, c="#ffe08a", s=26):
    return f'<rect x="{x - w / 2}" y="{y - s}" width="{w}" height="{s * 1.5:.0f}" rx="9" fill="#0b1326" opacity=".88"/><text x="{x}" y="{y + 2}" text-anchor="middle" font-size="{s}" font-weight="700" fill="{c}">{t}</text>'


def fig(k, W, H, ust, uz, ru, en, src=None):
    f, a, y, l = MANBA[k]
    lic = L("jamoat mulki", "общественное достояние", "public domain") if l == "public domain" else l
    return (f'<figure class="foto"><svg viewBox="0 0 {W} {H}" role="img" aria-label="{L(uz, ru, en)}"><image href="img/2-1/{src or k}.webp" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice"/>{ust}</svg>'
            f'<figcaption><p>{uz}</p><div class="manba novoice"><span>{L("Haqiqiy surat, chiziqlar bizniki. Manba:", "Настоящее фото, линии наши. Источник:", "Real photo, with our lines added. Source:") if ust else L("Haqiqiy surat. Manba:", "Настоящее фото. Источник:", "Real photo. Source:")}</span> <a href="{C}{f}" target="_blank" rel="noopener" translate="no">Wikimedia Commons</a> · <span translate="no">{a.replace("h", "&#104;")}, {y}</span> · <span>{lic}</span></div></figcaption></figure>')


FOTO = {
 "spidometr": fig("spidometr", 960, 720, '<rect x="296" y="548" width="126" height="92" rx="14" fill="none" stroke="#0b1326" stroke-width="9"/><rect x="296" y="548" width="126" height="92" rx="14" fill="none" stroke="#ffe08a" stroke-width="5"/>'
                  + ch(560, 130, 372, 540) + uch_(372, 544, -188, 410) + yoz(560, 128, L("shu paytdagi tezlik: 45 km/h", "скорость сейчас: 45 км/ч", "speed now: 45 km/h"), 420),
                  "Harakatdagi avtomobil paneli. Raqamli ko‘rsatkich ham, o‘ngdagi strelka ham taxminan 45 km/h ni ko‘rsatmoqda.", "Панель движущегося автомобиля. И цифровой указатель, и стрелка справа показывают примерно 45 км/ч.", "The dashboard of a moving car. Both the digital display and the needle on the right read about 45 km/h."),
 "afrosiyob": fig("afrosiyob", 960, 552, ch(22, 398, 946, 300) + uch_(18, 398, -924, 98) + uch_(950, 300, 924, -98) + yoz(520, 420, L("poyezd uzunligi l", "длина поезда l", "train length l"), 260),
                  "«Afrosiyob» tezyurar poyezdi. Poyezd biror nuqtadan to‘liq o‘tishi uchun o‘z uzunligi l ga teng yo‘l bosadi.", "Скоростной поезд «Афросиаб». Чтобы полностью проехать мимо точки, поезд проходит путь, равный своей длине l.", "The Afrosiyob high-speed train. To pass a point completely, the train travels a distance equal to its own length l."),
 "xarita": fig("vodiy", 940, 460, '<path d="M272 238C330 236 400 262 444 274S560 280 618 316" fill="none" stroke="#0b1326" stroke-width="9"/><path d="M272 238C330 236 400 262 444 274S560 280 618 316" fill="none" stroke="#ffe08a" stroke-width="5"/>'
               + '<path d="M272 238L618 316" stroke="#fff" stroke-width="3" stroke-dasharray="9 8"/><circle cx="272" cy="238" r="9" fill="#1d4ed8" stroke="#fff" stroke-width="3"/><circle cx="618" cy="316" r="9" fill="#15803d" stroke="#fff" stroke-width="3"/>'
               + yoz(212, 206, L("Qo‘qon", "Коканд", "Kokand"), 110, "#fff") + yoz(706, 352, L("Farg‘ona", "Фергана", "Fergana"), 130, "#fff") + yoz(560, 196, L("to‘g‘ri chiziq ≈ 73 km", "по прямой ≈ 73 км", "straight line ≈ 73 km"), 310) + ch(540, 210, 470, 278, "#fff", 2) + uch_(468, 281, -70, 68, "#fff", 13)
               + '<path d="M40 420h123.4" stroke="#fff" stroke-width="4"/><path d="M40 410v20M163.4 410v20" stroke="#fff" stroke-width="3"/>' + yoz(102, 398, "25 km", 90, "#fff", 22),
               "Farg‘ona vodiysining sun’iy yo‘ldosh surati. Oq uzuq chiziq — shaharlar orasidagi eng qisqa masofa, u koordinatalardan hisoblangan. Sariq chiziq yo‘lni sxema tarzida ko‘rsatadi.", "Спутниковый снимок Ферганской долины. Белый пунктир — кратчайшее расстояние между городами, рассчитанное по координатам. Жёлтая линия показывает дорогу схематично.", "Satellite image of the Fergana Valley. The white dashed line is the shortest distance between the cities, worked out from coordinates. The yellow line shows the road schematically."),
}
