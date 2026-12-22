"""Interaktiv 3D modellar (js/model-N-N.js, dvigatel js/m3d.js): sahifadagi nomi va tavsifi, uch tilda."""
from matn import L

M = {
    "2.1": (L("tezlik", "скорость", "speed"),
            L("Yetti sahna: ikki nurli darcha, bitta darcha va karta, yo‘ldagi tezlik detektori, stansiyadan o‘tayotgan poyezd, quvib yetish, orbita va shamol. Slayderni o‘zgartiring, tajribani boshlang, taymerdan vaqtni o‘qing va tezlikni o‘zingiz hisoblang.",
              "Семь сцен: двое световых ворот, одни ворота и карточка, дорожный датчик скорости, поезд у станции, погоня, орбита и ветер. Меняйте ползунки, запускайте опыт, считывайте время с таймера и сами вычисляйте скорость.",
              "Seven scenes: two light gates, one gate with a card, a road speed trap, a train passing a station, catching up, an orbit and the wind. Move the sliders, run the experiment, read the timer and work out the speed yourself.")),
    "2.2": (L("yo‘l–vaqt grafiklari", "графики «путь — время»", "distance–time graphs"),
            L("To‘rt sahna: avtobus safari, ikki avtomobil va qiyalik uchburchagi, laboratoriyada grafikni moslash, tog‘ marafoni. Grafik harakat bilan bir vaqtda chiziladi: chiziq qachon tik, qachon gorizontal bo‘lishini kuzating.",
              "Четыре сцены: поездка автобуса, два автомобиля и треугольник наклона, подбор графика в лаборатории, горный марафон. График строится одновременно с движением: наблюдайте, когда линия крутая, а когда горизонтальная.",
              "Four scenes: a bus journey, two cars with a gradient triangle, matching graphs in the laboratory, and a mountain race. Each graph is drawn as the object moves: watch when the line is steep and when it is horizontal.")),
    "2.3": (L("tezlanish va tezlik–vaqt grafigi", "ускорение и график «скорость — время»", "acceleration and speed–time graphs"),
            L("Besh sahna: avtomobil 0 dan 100 km/h gacha, poyezdning to‘rt bosqichi, chang‘ichi va grafik ostidagi yuza, to‘xtash masofasi, estafeta tayoqchasini almashish.",
              "Пять сцен: разгон автомобиля от 0 до 100 км/ч, четыре этапа движения поезда, лыжник и площадь под графиком, остановочный путь, передача эстафетной палочки.",
              "Five scenes: a car going from 0 to 100 km/h, four stages of a train journey, a skier and the area under a graph, stopping distance, and a relay baton change.")),
    "2.4": (L("tezlanishni hisoblash", "вычисление ускорения", "calculating acceleration"),
            L("Besh sahna: samolyotning uchib ko‘tarilishi, poyezd grafigidan tezlanish, nuqtali tasma, parashyutchi va urinma, Yer, Oy va Plutonda erkin tushish.",
              "Пять сцен: взлёт самолёта, ускорение по графику поезда, лента с точками, парашютист и касательная, свободное падение на Земле, Луне и Плутоне.",
              "Five scenes: an aircraft taking off, acceleration from a train graph, ticker tape, a parachutist with a tangent, and free fall on Earth, the Moon and Pluto.")),
}
