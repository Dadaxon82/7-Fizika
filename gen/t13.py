"""1.3-mashq: puls bilan vaqt o‘lchash (mashq kitobi 12–14-betlar). Mavzu sahifasi alohida: gen/nazariya13.py."""
from matn import L
from boyit import P, bil, sina, misol, toldir, juft, foto
from rasm13 import f_puls

_puls = f_puls().replace("12-rasm. ", "")
MX = dict(
  rasm=_puls,
  misol=misol("Beshta o‘lchash natijasi: 8,2 s; 8,6 s; 8,4 s; 8,5 s; 8,3 s. O‘rtacha vaqt: (8,2 + 8,6 + 8,4 + 8,5 + 8,3) : 5 = 8,4 s. Bitta urish vaqti: 8,4 s : 10 = 0,84 s.",
              "Результаты пяти измерений: 8,2 с; 8,6 с; 8,4 с; 8,5 с; 8,3 с. Среднее время: (8,2 + 8,6 + 8,4 + 8,5 + 8,3) : 5 = 8,4 с. Время одного удара: 8,4 с : 10 = 0,84 с.",
              "Five readings: 8.2 s, 8.6 s, 8.4 s, 8.5 s and 8.3 s. Mean time: (8.2 + 8.6 + 8.4 + 8.5 + 8.3) ÷ 5 = 8.4 s. Time for one beat: 8.4 s ÷ 10 = 0.84 s."),
  diqqat=P("Bilagingizda, bosh barmoq tomonida ikki barmoq bilan pulsni toping. Sherigingiz sekundomerni «nol» deganingizda yoqadi, «o‘n» deganingizda to‘xtatadi. Natijalarni jadvalga yozing.",
           "Найдите пульс двумя пальцами на запястье со стороны большого пальца. Напарник включает секундомер на счёт «ноль» и останавливает на счёт «десять». Запишите результаты в таблицу.",
           "Find your pulse with two fingers on your wrist, on the thumb side. Your partner starts the stopwatch when you say “zero” and stops it when you say “ten”. Write the results in the table.")
    + toldir([L(f"{i}-o‘lchash", f"Измерение {i}", f"Reading {i}") for i in range(1, 6)] + [L("O‘rtacha", "Среднее", "Mean")],
             [L("O‘lchash", "Измерение", "Reading"), L("10 ta urish vaqti, s", "Время 10 ударов, с", "Time for 10 beats, s"), L("Bitta urish vaqti, s", "Время одного удара, с", "Time for one beat, s")],
             L("O‘lchash natijalari jadvali", "Таблица результатов измерений", "Table of results")),
  amaliy=P("Endi 50 ta urish vaqtini bir marta o‘lchang va 50 ga bo‘ling. Sekundomerni bosishdagi kechikish taxminan 0,2 s. U 10 ta urishda bitta urish vaqtiga 0,02 s xato qo‘shadi, 50 ta urishda esa atigi 0,004 s.",
           "Теперь один раз измерьте время 50 ударов и разделите на 50. Задержка при нажатии секундомера около 0,2 с. Для 10 ударов она даёт ошибку 0,02 с на один удар, а для 50 ударов всего 0,004 с.",
           "Now time 50 beats once and divide by 50. The delay in pressing the stopwatch is about 0.2 s. With 10 beats it adds an error of 0.02 s to the time for one beat, but with 50 beats only 0.004 s.")
    + bil("Tinch holatda o‘smirning yuragi minutiga taxminan 60–100 marta uradi, ya’ni bitta urish 0,6–1,0 s davom etadi.", "В покое сердце подростка бьётся примерно 60–100 раз в минуту, то есть один удар длится 0,6–1,0 с.", "At rest a teenager’s heart beats about 60–100 times a minute, so one beat lasts 0.6–1.0 s."),
  murakkab=P("Bir minut joyingizda yuguring va darhol 10 ta urish vaqtini o‘lchang. Keyin har minutda o‘lchashni takrorlang va puls qachon asl holiga qaytishini aniqlang. O‘zingizni yomon his qilsangiz yoki shifokor jismoniy mashqni cheklagan bo‘lsa, bu tajribani bajarmang: sherigingizning natijalaridan foydalaning.",
             "Пробегите минуту на месте и сразу измерьте время 10 ударов. Затем повторяйте измерение каждую минуту и определите, когда пульс вернётся к исходному. Если вы плохо себя чувствуете или врач ограничил нагрузку, не выполняйте этот опыт, а возьмите результаты напарника.",
             "Run on the spot for one minute and time 10 beats straight away. Then repeat every minute and find when your pulse returns to normal. If you feel unwell or a doctor has limited your exercise, do not do this experiment: use your partner’s results.")
    + toldir([L("Mashqdan oldin", "До нагрузки", "Before exercise"), L("Mashqdan keyin darhol", "Сразу после нагрузки", "Straight after exercise"), L("1 minutdan keyin", "Через 1 минуту", "After 1 minute"), L("3 minutdan keyin", "Через 3 минуты", "After 3 minutes")],
             [L("Vaziyat", "Ситуация", "Situation"), L("10 ta urish vaqti, s", "Время 10 ударов, с", "Time for 10 beats, s"), L("Bir minutdagi urishlar", "Ударов в минуту", "Beats per minute")],
             L("Yuklamadan keyingi puls", "Пульс после нагрузки", "Pulse after exercise")),
  model=L("Mayatnik sahnasida 20 ta tebranish vaqtini o‘lchang va bitta davrni toping. Keyin mayatnikni pulsingiz bilan solishtiring: qaysi biri bir tekisroq?", "В сцене с маятником измерьте время 20 колебаний и найдите период. Затем сравните маятник со своим пульсом: что равномернее?", "In the pendulum scene time 20 oscillations and find the period. Then compare the pendulum with your pulse: which one is more regular?"),
  hayot=(L("Hayotda puls va vaqt", "Пульс и время в жизни", "Pulse and time in real life"),
         P("Aqlli soat puls to‘lqinini yorug‘lik datchigi bilan sezadi va urishlar orasidagi vaqtni kvars generatori bilan o‘lchaydi. Shifokor esa ko‘pincha 30 s ichidagi urishlarni sanab, sonni 2 ga ko‘paytiradi.",
           "Умные часы чувствуют пульсовую волну световым датчиком и измеряют время между ударами кварцевым генератором. А врач часто считает удары за 30 с и умножает число на 2.",
           "A smartwatch senses the pulse wave with a light sensor and measures the time between beats with a quartz oscillator. A doctor often counts the beats in 30 s and multiplies by 2.")
         + sina("Pulsingizni 30 s davomida sanang va 2 ga ko‘paytiring. Natijani aqlli soat yoki telefon ilovasi ko‘rsatgan son bilan solishtiring.", "Сосчитайте свой пульс за 30 с и умножьте на 2. Сравните результат с показанием умных часов или приложения в телефоне.", "Count your pulse for 30 s and multiply by 2. Compare the result with the number shown by a smartwatch or a phone app.")),
)
