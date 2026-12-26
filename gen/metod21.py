"""2.1 Tezlik — hayot va texnologiya, STEAM loyihasi, refleksiya (o‘quvchi uchun) hamda 20 bosqich, Blum va baholash (o‘qituvchi uchun)."""
from matn import L
from boyit import P
from common import ul, table
import m21

HAYOT = (L("Hayotda, texnologiyada va boshqa fanlarda", "В жизни, технике и других науках", "In life, technology and other subjects"),
 "<h4>" + L("Texnologiya: radar va GPS", "Техника: радар и GPS", "Technology: radar and GPS") + "</h4>"
 + P("Politsiya radari avtomobilga radioto‘lqin yuboradi va qaytgan to‘lqin chastotasining o‘zgarishidan tezlikni aniqlaydi. O‘rtacha tezlikni nazorat qiluvchi kameralar esa aynan bizning usulimizdan foydalanadi: ikki nuqta orasidagi masofani o‘tish vaqtiga bo‘ladi.",
     "Дорожный радар посылает к автомобилю радиоволну и определяет скорость по изменению частоты отражённой волны. Камеры средней скорости используют именно наш способ: делят расстояние между двумя точками на время проезда.",
     "A police radar sends a radio wave to a car and finds the speed from the change in frequency of the reflected wave. Average-speed cameras use exactly our method: they divide the distance between two points by the travel time.")
 + P("Telefondagi navigator sun’iy yo‘ldoshlardan kelgan radiosignal vaqtini o‘lchab, joyingizni topadi. Signal yorug‘lik tezligida, taxminan 300 000 km/s bilan tarqaladi, shuning uchun soniyaning milliondan bir ulushidagi xato ham joyni 300 m ga adashtiradi.",
     "Навигатор в телефоне находит ваше место, измеряя время прихода радиосигналов от спутников. Сигнал идёт со скоростью света, примерно 300 000 км/с, поэтому ошибка даже в миллионную долю секунды сдвигает место на 300 м.",
     "The navigator in a phone finds your position by timing radio signals from satellites. The signals travel at the speed of light, about 300 000 km/s, so an error of just one millionth of a second shifts the position by 300 m.")
 + "<h4>" + L("Boshqa fanlar bilan bog‘lanish", "Связь с другими предметами", "Links with other subjects") + "</h4>"
 + table([L("Fan", "Предмет", "Subject"), L("Tezlik qayerda kerak", "Где нужна скорость", "Where speed is used"), L("O‘ylab ko‘ring", "Подумайте", "Think about it")], [
   (L("Matematika", "Математика", "Mathematics"), L("Yo‘l vaqtga to‘g‘ri proporsional, tezlik proporsionallik koeffitsiyenti", "Путь прямо пропорционален времени, скорость — коэффициент пропорциональности", "Distance is directly proportional to time, and speed is the constant of proportionality"), L("Grafikdagi to‘g‘ri chiziqning tikligi nimani beradi?", "Что показывает наклон прямой на графике?", "What does the steepness of the straight line tell you?")),
   (L("Biologiya", "Биология", "Biology"), L("Nerv signali eng tez tolalarda taxminan 100 m/s tezlikda uzatiladi", "По самым быстрым волокнам нервный сигнал идёт со скоростью около 100 м/с", "In the fastest nerve fibres a signal travels at about 100 m/s"), L("Oyoqdan miyagacha 1,7 m yo‘lni signal qancha vaqtda bosadi?", "За какое время сигнал пройдёт 1,7 м от стопы до мозга?", "How long does a signal take to travel 1.7 m from foot to brain?")),
   (L("Geografiya", "География", "Geography"), L("Xarita masshtabi masofani, masofa va vaqt esa tezlikni beradi", "Масштаб карты даёт расстояние, а расстояние и время — скорость", "A map scale gives distance, and distance with time gives speed"), L("Nega xaritadagi to‘g‘ri chiziq yo‘ldan qisqa?", "Почему прямая на карте короче дороги?", "Why is a straight line on the map shorter than the road?")),
   (L("Informatika", "Информатика", "Computing"), L("Dastur ikki kadr orasidagi siljishni kadrlar oralig‘iga bo‘lib, tezlikni topadi", "Программа делит смещение между кадрами на интервал между ними", "A program divides the shift between two frames by the time between them"), L("Videoda 1 sekundda 25 kadr bo‘lsa, kadrlar oralig‘i qancha?", "Если в секунде 25 кадров, каков интервал между ними?", "At 25 frames per second, how long is the time between frames?")),
 ]))

LOYIHA = ("loyiha", L("STEAM loyihasi va refleksiya", "STEAM-проект и рефлексия", "STEAM project and reflection"),
 P("Loyiha: maktab oldidagi yo‘lda avtomobillar qanday tezlikda o‘tadi? Guruhda 3–4 kishi, muddat bir hafta.", "Проект: с какой скоростью проезжают автомобили у школы? Группа 3–4 человека, срок одна неделя.", "Project: how fast do cars pass your school? Work in a group of 3–4 for one week.")
 + ul([L("Tabiiy fan: yo‘lakdagi ikki belgi orasini o‘lchang va o‘nta avtomobilning o‘tish vaqtini yozing.", "Естествознание: измерьте расстояние между двумя метками на тротуаре и запишите время проезда десяти автомобилей.", "Science: measure the distance between two marks on the pavement and time ten passing cars."),
       L("Texnologiya: telefon videosi yoki sekundomerdan foydalaning, qaysi biri aniqroq ekanini solishtiring.", "Технология: используйте видео на телефоне или секундомер и сравните, что точнее.", "Technology: use phone video or a stopwatch and compare which is more precise."),
       L("Muhandislik: haydovchini ogohlantiruvchi tablo maketini yasang.", "Инженерия: сделайте макет табло, предупреждающего водителя.", "Engineering: build a model of a sign that warns drivers."),
       L("San’at: piyodalar xavfsizligi haqida plakat tayyorlang.", "Искусство: подготовьте плакат о безопасности пешеходов.", "Arts: design a poster about pedestrian safety."),
       L("Matematika: o‘rtacha tezlikni hisoblab, natijalarni diagrammada ko‘rsating.", "Математика: вычислите среднюю скорость и покажите результаты на диаграмме.", "Mathematics: work out the average speed and show the results in a chart.")])
 + '<div class="callout warn"><b>Xavfsizlik</b><span>' + L("O‘lchashni faqat yo‘lakda, kattalar nazoratida bajaring. Qatnov qismiga chiqmang, odamlar va raqam belgilarini suratga olmang.", "Проводите измерения только с тротуара и под присмотром взрослых. Не выходите на проезжую часть, не снимайте людей и номера машин.", "Measure only from the pavement with an adult present. Never step onto the road, and do not film people or number plates.") + "</span></div>"
 + "<h3>" + L("Refleksiya", "Рефлексия", "Reflection") + "</h3>"
 + "".join(f'<p>{q}</p><textarea class="mtext" rows="2" aria-label="Javobingiz"></textarea>' for q in (
   L("Bugun nimani o‘zim, yordamsiz bajara oldim?", "Что сегодня я смог сделать сам, без помощи?", "What could I do today on my own, without help?"),
   L("Farazim o‘lchov natijasiga mos keldimi? Nega?", "Совпала ли моя гипотеза с измерениями? Почему?", "Did my prediction match the measurements? Why?"),
   L("Qaysi savolim hali javobsiz qoldi?", "Какой мой вопрос остался без ответа?", "Which of my questions is still unanswered?"))))

A = lambda h, t: f'<a href="{h}">{t}</a>'
_x = L("Mavzu bayoni", "Объяснение темы", "Lesson")
B20 = [
 (L("Qiziqish uyg‘otish", "Пробуждение интереса", "Sparking interest"), "#kirish", L("Sprinter va velosipedchi savoli muhokama qilinadi.", "Обсуждается вопрос о спринтере и велосипедисте.", "Discuss the question about the sprinter and the cyclist.")),
 (L("Muammoli vaziyat", "Проблемная ситуация", "Problem situation"), "#nazariya", L("Bir xil masofa berilmagan bo‘lsa, kim tezroq ekanini qanday bilamiz?", "Как узнать, кто быстрее, если расстояния разные?", "How do we know who is faster if the distances differ?")),
 (L("O‘rganish maqsadi", "Цель обучения", "Learning objective"), "#kirish", L("O‘quvchi «Dars oxirida men» ro‘yxatidan o‘z maqsadini tanlaydi.", "Ученик выбирает свою цель из списка.", "Students choose their own goal from the list.")),
 (L("Avvalgi bilimlar", "Опорные знания", "Prior knowledge"), "mavzu-1-3.html", L("Vaqt va uzunlikni o‘lchash, birliklarni o‘tkazish takrorlanadi.", "Повторяются измерение времени и длины, перевод единиц.", "Review measuring time and length and converting units.")),
 (L("Kuzatish va faraz", "Наблюдение и гипотеза", "Observation and prediction"), "#model3d", L("Mustaqil tajribaning 1-qadami: faraz tanlanadi.", "Шаг 1 самостоятельного опыта: выбирается гипотеза.", "Step 1 of the independent experiment: choose a prediction.")),
 (L("Tajriba va tadqiqot", "Опыт и исследование", "Experiment and investigation"), "#model3d", L("Kamida to‘rt o‘lchash, faqat bitta shart o‘zgartiriladi.", "Не менее четырёх измерений, меняется одно условие.", "At least four readings, changing one condition only.")),
 (L("Ilmiy tushuntirish", "Научное объяснение", "Scientific explanation"), "#nazariya", L("Tezlik ta’rifi o‘quvchining o‘z o‘lchovlaridan chiqariladi.", "Определение скорости выводится из измерений ученика.", "Build the definition of speed from the students’ own readings.")),
 (L("Matematik model", "Математическая модель", "Mathematical model"), "#nazariya", L("Formula uch ko‘rinishda yoziladi va birliklar bilan tekshiriladi.", "Формула записывается в трёх видах и проверяется по единицам.", "Write the formula in three forms and check it with units.")),
 (L("Vizual model", "Визуальная модель", "Visual model"), "#model3d", L("Jadval qatori grafikdagi nuqta bilan bog‘lanadi.", "Строка таблицы связывается с точкой графика.", "Link each table row to a point on the graph.")),
 (L("Noto‘g‘ri tasavvurlar", "Ошибочные представления", "Misconceptions"), "#xatolar", L("O‘quvchi xato fikrni misol bilan rad etadi.", "Ученик опровергает ошибочную мысль примером.", "Students disprove a wrong idea with an example.")),
 (L("Hayotiy tatbiq", "Применение в жизни", "Real-life application"), "#nazariya", L("Haqiqiy spidometr, poyezd va xarita bilan ishlanadi.", "Работа с настоящим спидометром, поездом и картой.", "Work with a real speedometer, train and map.")),
 (L("Zamonaviy texnologiyalar", "Современные технологии", "Modern technology"), "#nazariya", L("Radar va GPS qanday o‘lchashi solishtiriladi.", "Сравнивается, как измеряют радар и GPS.", "Compare how radar and GPS measure.")),
 (L("Fanlararo integratsiya", "Межпредметная интеграция", "Cross-curricular links"), "#nazariya", L("Biologiya va geografiya savollari guruhlarga bo‘linadi.", "Вопросы по биологии и географии делятся между группами.", "Share the biology and geography questions among groups.")),
 (L("Interaktiv simulyatsiya", "Интерактивная симуляция", "Interactive simulation"), "#model3d", L("Avval ovozli namoyish, keyin mustaqil tajriba.", "Сначала озвученная демонстрация, затем самостоятельный опыт.", "First the narrated demonstration, then the independent experiment.")),
 (L("Masalalar va mashqlar", "Задачи и упражнения", "Problems and exercises"), "mashq-2-1.html", L("Mashq daftari, so‘ng mustaqil masalalar.", "Рабочая тетрадь, затем самостоятельные задачи.", "The workbook, then the independent problems.")),
 (L("PISA va TIMSS yo‘nalishlari", "Направления PISA и TIMSS", "PISA and TIMSS approaches"), "masala-2-1.html", L("Vaziyatli mualliflik masalalari: ular rasmiy PISA yoki TIMSS savollari emas.", "Авторские ситуационные задачи: это не официальные вопросы PISA или TIMSS.", "Original context-based problems: these are not official PISA or TIMSS questions.")),
 (L("STEAM loyihasi", "STEAM-проект", "STEAM project"), "#loyiha", L("Maktab oldidagi avtomobillar tezligi o‘rganiladi.", "Изучается скорость автомобилей у школы.", "Investigate the speed of cars near the school.")),
 (L("Bilimlar xaritasi", "Карта знаний", "Knowledge map"), "#kirish", L("Yo‘l, vaqt, tezlik va birliklar bitta sxemada bog‘lanadi.", "Путь, время, скорость и единицы связываются в одной схеме.", "Link distance, time, speed and units in one diagram.")),
 (L("Refleksiya", "Рефлексия", "Reflection"), "#loyiha", L("Uch savolga yozma javob beriladi.", "Письменные ответы на три вопроса.", "Students answer three questions in writing.")),
 (L("Baholash", "Оценивание", "Assessment"), "#test", L("10 savolli test va 8 balli mezon.", "Тест из 10 вопросов и критерии на 8 баллов.", "A 10-question test and an 8-mark rubric.")),
]
BLUM = [
 (L("Eslash", "Запоминание", "Remember"), L("Tezlik formulasi va birligini aytadi.", "Называет формулу и единицу скорости.", "States the formula and the unit of speed."), L("Blits-so‘rov", "Блиц-опрос", "Quick quiz")),
 (L("Tushunish", "Понимание", "Understand"), L("O‘rtacha tezlik nima uchun oniy tezlikdan farq qilishini tushuntiradi.", "Объясняет, чем средняя скорость отличается от мгновенной.", "Explains why average speed differs from instantaneous speed."), L("Reja bandlari", "Пункты плана", "Lesson steps")),
 (L("Qo‘llash", "Применение", "Apply"), L("Birliklarni moslab, yo‘l yoki vaqtni topadi.", "Согласует единицы и находит путь или время.", "Matches units and finds distance or time."), L("Mashq daftari", "Рабочая тетрадь", "Workbook")),
 (L("Tahlil qilish", "Анализ", "Analyse"), L("Jadval va grafikdan qonuniyatni, noto‘g‘ri qatorni topadi.", "Находит закономерность и ошибочную строку по таблице и графику.", "Finds the pattern and the faulty row from a table and a graph."), L("Mustaqil tajriba", "Самостоятельный опыт", "Independent experiment")),
 (L("Baholash va tanlash", "Оценка и выбор", "Evaluate"), L("O‘lchash usullarining aniqligini solishtiradi.", "Сравнивает точность способов измерения.", "Compares how precise different methods are."), L("O11-masala", "Задача O11", "Problem O11")),
 (L("Yaratish", "Создание", "Create"), L("Ogohlantiruvchi tablo loyihasini tuzadi.", "Создаёт проект предупреждающего табло.", "Designs a warning sign."), L("O12-masala", "Задача O12", "Problem O12")),
]
OQITUVCHI = (f'<details class="teacher"><summary>{L("20 bosqichli dars xaritasi", "Карта урока из 20 этапов", "20-stage lesson map")}</summary>'
 + table(["№", L("Bosqich", "Этап", "Stage"), L("Faoliyat", "Деятельность", "Activity"), L("Qayerda", "Где", "Where")], [(str(i), a, c, A(h, "→")) for i, (a, h, c) in enumerate(B20, 1)]) + "</details>"
 + f'<details class="teacher"><summary>{L("Blum bo‘yicha olti kognitiv daraja", "Шесть уровней по Блуму", "Bloom’s six levels")}</summary>'
 + table([L("Daraja", "Уровень", "Level"), L("O‘quvchi nima qiladi", "Что делает ученик", "What the student does"), L("Topshiriq", "Задание", "Task")], BLUM) + "</details>"
 + f'<details class="teacher"><summary>{L("Tajriba va loyihani baholash: 4 mezon, 8 ball", "Оценка опыта и проекта: 4 критерия, 8 баллов", "Marking the experiment and project: 4 criteria, 8 marks")}</summary>' + m21.RUBRIKA + m21.JAMI + "</details>")
