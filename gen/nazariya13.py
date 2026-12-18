"""1.3 «Vaqtni o‘lchash» — batafsil nazariya, darslik ketma-ketligida (o‘z so‘zlarimiz va o‘z rasmlarimiz bilan)."""
from nazariya11 import m3, box, bil, sina
from rasm13 import (f_murabbiy, f_asbob, f_analog, f_raqamli, f_darvoza, f_reaksiya, f_mayatnik, f_sanash, f_grafik, f_gyuygens,
                    f_kadr, f_puls)

TH13 = [
 ("Vaqt nima uchun aniq o‘lchanadi?",
  "<p>Stadionda murabbiy qo‘lida sekundomer bilan sprinterning — qisqa masofaga yuguruvchi sportchining — natijasini yozib boradi. Sprinter uchun sekundning bir bo‘lagi, hatto <b>0,01 s</b> ham hal qiluvchi: u birinchi bo‘ladimi yoki ikkinchi, shu farqqa bog‘liq. Ikki soatdan ortiq davom etadigan <b>marafonda</b> esa yuguruvchilarning vaqti <b>sekund</b> aniqligida yozilsa yetarli.</p>"
  "<p>Laboratoriyada ham vaqt o‘lchash ko‘p kerak bo‘ladi: masalan, har minutda idishdagi suv haroratini yozib borish yoki elektr toki qancha vaqt oqqanini aniqlash. Bunday ishlarda <b>taymer</b> yoki start-stop tugmali <b>sekundomer</b> ishlatiladi. Vaqtning SI dagi birligi — <b>sekund (s)</b>; undan tashqari minut (1 min = 60 s) va soat (1 soat = 3600 s) ham qo‘llanadi.</p>"
  + f_murabbiy() + m3("sprint", 1) +
  "<p>Qaysi asbob kerakligi o‘lchanadigan vaqtga bog‘liq: jarayon qancha qisqa bo‘lsa, asbob shuncha aniq bo‘lishi kerak.</p>"
  + f_asbob()),

 ("Analog soat",
  "<p>Vaqt o‘lchash asboblari ikki turga bo‘linadi. Birinchisi — <b>analog soat</b>. U oddiy devor yoki qo‘l soatiga o‘xshaydi: siferblat bo‘ylab <b>millar</b> aylanadi, vaqtni esa millar ko‘rsatib turgan joyga qarab aniqlaymiz. Qisqa mil — soatni, uzun mil — minutni, ingichka mil (agar bo‘lsa) sekundni ko‘rsatadi.</p>"
  "<p>Siferblat aylanasi 60 ta kichik bo‘limga ajratilgan: minut mili bir bo‘limdan ikkinchisiga o‘tishi uchun 1 minut kerak. Shuning uchun analog soat bilan vaqt oralig‘ini odatda <b>minut aniqligida</b> o‘lchaymiz. Toshkentdagi Amir Temur xiyoboni yonida qad rostlagan kurantlar ham analog soatdir.</p>"
  + f_analog() + m3("analog", 2) +
  bil("Toshkent kurantlari 1947-yilda qurilgan va shaharning ramzlaridan biriga aylangan. Uning siferblati uzoqdan ko‘rinadigan darajada katta, ammo bunday ulkan soat ham vaqtni baribir minut aniqligida ko‘rsatadi: aniqlik soatning kattaligiga emas, shkalasiga bog‘liq.")),

 ("Raqamli soat va sekundomer",
  "<p>Ikkinchi tur — <b>raqamli soat</b> va start-stop tugmali <b>raqamli sekundomer</b>. Ular vaqtni to‘g‘ridan-to‘g‘ri raqamlarda ko‘rsatadi, masalan: <b>9,58 s</b>. Bunday asboblar vaqtni sekundning kamida <b>yuzdan bir ulushi</b> (0,01 s) aniqligida qayd etadi va o‘qishda adashish ehtimoli kam.</p>"
  "<p>Mashhur misol: 2009-yilgi jahon chempionatida Usain Bolt 100 m masofani <b>9,58 s</b> da yugurib o‘tib, jahon rekordini o‘rnatdi. Start o‘qi uzilgan zahoti raqamli soat ishga tushdi va sportchi marra chizig‘ini kesib o‘tganda to‘xtadi. Olimpiada o‘yinlarida vaqt hech qachon analog soat bilan o‘lchanmaydi.</p>"
  + f_raqamli() +
  bil("Yirik musobaqalarda marra «fotofinish» kamerasi bilan kuzatiladi: u marra chizig‘ini sekundiga ming martalab suratga oladi. Natijalar 0,01 s gacha e’lon qilinadi, lekin ikki sportchi teng kelsa, hakamlar sekundning mingdan bir ulushlarini ham solishtiradi.")),

 ("Yorug‘lik darvozasi va elektron taymer",
  "<p>Jismlar harakatini o‘rganganda tez harakatlanayotgan jism ikki nuqta orasini qancha vaqtda bosib o‘tishini o‘lchash kerak bo‘ladi. Buning uchun elektron taymerga ulangan <b>yorug‘lik darvozasi</b> ishlatiladi. Darvozaning bir tomonida nur chiqaruvchi, ikkinchi tomonida uni qabul qiluvchi bor. Jism nurni to‘sgan zahoti taymer yoqiladi yoki to‘xtaydi.</p>"
  "<p>Yengil atletika musobaqalarida ham shunday: elektron taymer start beruvchi to‘pponcha o‘q uzgan paytda ishga tushadi va sportchi marra chizig‘ini kesib o‘tganda to‘xtaydi. Bu yerda inson qo‘li ishtirok etmaydi, shuning uchun natija juda aniq bo‘ladi. Elektron vaqt o‘lchagichlardan foydalanishni 2-bobda batafsil o‘rganasiz.</p>"
  + f_darvoza() + m3("darvoza", 3)),

 ("Inson reaksiyasi va o‘lchash xatosi",
  "<p>Sekundomer qanchalik aniq bo‘lmasin, uni <b>odam qo‘li</b> bosadi. Ko‘z hodisani ko‘rgach, miya buyruq berib, barmoq tugmani bosguncha taxminan <b>0,1–0,3 s</b> o‘tadi — bu <b>reaksiya vaqti</b>. Shuning uchun qo‘lda o‘lchangan vaqt har gal biroz farq qiladi va raqamli sekundomer ko‘rsatgan 0,01 s aniqlik aslida «yolg‘on» bo‘lib qoladi.</p>"
  "<p>Reaksiya xatosi o‘lchanayotgan vaqtga bog‘liq emas: u har doim taxminan 0,2 s. Uzun vaqtni (masalan, 30 s ni) o‘lchasak, bu xato natijaning juda kichik qismi bo‘ladi. Qisqa vaqtni (1–2 s) o‘lchasak, xato natijaning sezilarli qismini tashkil qiladi.</p>"
  + f_reaksiya() +
  sina("Reaksiyangizni o‘lchang. Do‘stingiz 30 cm li chizg‘ichni barmoqlaringiz orasida, nol belgisi pastda bo‘ladigan qilib ushlab tursin va ogohlantirmasdan qo‘yib yuborsin. Chizg‘ich necha santimetr tushib ulgurgach ushladingiz? 5 cm ≈ 0,10 s, 10 cm ≈ 0,14 s, 20 cm ≈ 0,20 s. Besh marta takrorlab, o‘rtachasini toping.")),

 ("Mayatnik: tebranish va davr",
  "<p>Juda qisqa vaqt oraliqlarini qanday o‘lchash mumkin? Buni laboratoriya <b>mayatnigi</b> misolida ko‘ramiz. Ipning pastki uchiga kichik yuk — <b>shoqul</b> osilgan, yuqori uchi esa ikki yog‘och qisqich orasiga mahkam siqib qo‘yilgan. Ipni bir tomonga kichik burchakka og‘dirib qo‘yib yuborsak, mayatnik u yoqdan-bu yoqqa <b>tebrana</b> boshlaydi.</p>"
  "<p>Mayatnikning chapdan o‘ngga borib, yana orqaga qaytishi (yoki aksincha) — <b>bir to‘liq tebranish</b>. Bir to‘liq tebranish uchun ketgan vaqt <b>tebranish davri</b> deyiladi va \\(T\\) harfi bilan belgilanadi. Boshqacha aytganda, davr — jism o‘zining dastlabki holatiga qaytishi uchun ketadigan vaqt.</p>"
  + f_mayatnik() + m3("mayatnik", 4) +
  bil("Quruvchilar ham shoqul ishlatadi: ipga osilgan og‘ir yuk har doim tik (vertikal) yo‘nalishda turadi. Devor tik terilganini tekshirish uchun shoqul devor yonidan tushiriladi. «Shoqul» so‘zi shu asbobdan olingan.")),

 ("Qisqa vaqtni o‘lchash: ko‘p tebranish usuli",
  "<p>Bitta davr odatda juda qisqa — 1–2 s. Uni sekundomer bilan to‘g‘ridan-to‘g‘ri o‘lchasak, reaksiya xatosi natijaning katta qismini tashkil qiladi. Mayatnik to‘xtovsiz bir xil tebranib turgani uchun hiyla oddiy: <b>ko‘p tebranish</b> (20 yoki 50 ta) uchun ketgan umumiy vaqt \\(t\\) ni o‘lchaymiz va uni tebranishlar soni \\(N\\) ga bo‘lamiz:</p>"
  '<div class="formula">\\(T = \\dfrac{t}{N}\\)</div>'
  "<p>Sekundomerni yoqish va to‘xtatishdagi xato bir martagina kiradi, u ham \\(N\\) ga bo‘linadi. Natijada bitta davrning xatosi \\(N\\) marta kichrayadi. Bu usul 1.1-mavzudagi «ko‘p varaqni birga o‘lchash» usuliga o‘xshaydi.</p>"
  "<p><b>Qanday sanaladi?</b> Sharcha chetki holatdan o‘tgan paytda sekundomerni yoqib, «<b>nol</b>» deymiz. Har safar sharcha shu chetki holatga qaytganda «bir», «ikki», … deb sanaymiz va «yigirma»da sekundomerni to‘xtatamiz. Sanashni «bir»dan boshlash — eng ko‘p uchraydigan xato.</p>"
  + f_sanash() +
  '<div class="callout info"><b>Masala yechish namunasi.</b>O‘quvchi mayatnikning 20 ta tebranishi uchun 28,4 s vaqt o‘lchadi. Davr qancha?</div>'
  "<ol><li><b>Berilgan:</b> N = 20; t = 28,4 s. <b>Topish kerak:</b> T = ?</li><li><b>Formula:</b> \\(T = t/N\\).</li>"
  "<li><b>Hisoblash:</b> T = 28,4 s : 20 = 1,42 s.</li><li><b>Tekshirish:</b> laboratoriya mayatnigi uchun 1–2 s — mantiqiy natija. Sekundomer xatosi (≈ 0,2 s) bitta davrda atigi ≈ 0,01 s ga teng.</li></ol>"),

 ("Davr nimaga bog‘liq?",
  "<p>Agar ip uzunligini o‘zgartirsak, davr ham o‘zgaradi: <b>uzun mayatnik sekinroq</b> tebranadi. O‘quvchilar turli uzunlikdagi mayatniklarning davrini o‘lchab, natijalarni grafikda tasvirlashadi: gorizontal o‘qqa ip uzunligi \\(L\\), vertikal o‘qqa davr \\(T\\) qo‘yiladi. Nuqtalar orqali silliq chiziq o‘tkaziladi.</p>"
  "<p>Grafikdan ikki muhim xulosa chiqadi. Birinchidan, uzunlik <b>4 marta</b> ortsa, davr <b>2 marta</b> ortadi (ya’ni davr uzunlik bilan to‘g‘ri proporsional emas). Ikkinchidan, grafikdan istalgan davrga mos uzunlikni topish mumkin: masalan, davri 1 s bo‘lgan mayatnik uzunligi taxminan 0,25 m, davri 2 s bo‘lganiniki esa taxminan 1 m. Agar bitta nuqta chiziqdan keskin chetga chiqsa, o‘sha o‘lchashni qaytadan tekshirish kerak — ehtimol, tebranishlar noto‘g‘ri sanalgan.</p>"
  "<p>Qiziq tomoni: kichik og‘ish burchaklarida davr <b>burchakka deyarli bog‘liq emas</b>. Mayatnikni 5° yoki 10° ga og‘dirsak ham, u bir xil vaqtda tebranadi — kattaroq burchakda tezroq harakatlanadi, lekin yo‘li ham uzunroq bo‘ladi.</p>"
  + f_grafik() + m3("uzunlik", 5)),

 ("Mayatnikli soat: Gyuygens ixtirosi",
  "<p>Mayatnik davri o‘zgarmasligidan foydalanib, 1656-yilda gollandiyalik olim <b>Kristian Gyuygens</b> mayatnikli soatni ixtiro qildi. Mayatnik har tebranishda tishli g‘ildirakni bir «qadam» buradi, g‘ildiraklar esa millarni aylantiradi. Mayatnik «tik-tak» qilib vaqtni teng bo‘laklarga ajratib beradi. Bunday soatlar 1930-yillargacha dunyodagi eng aniq soatlar hisoblangan.</p>"
  "<p>Soat shoshayotgan bo‘lsa, soatsoz mayatnik yukini <b>pastga</b> suradi: mayatnik uzayadi, davri ortadi va soat sekinlashadi. Soat orqada qolayotgan bo‘lsa, yukni yuqoriga suradi.</p>"
  + f_gyuygens() + m3("gyuygens", 6) +
  bil("Bugungi kvars soatlarda mayatnik o‘rnini kichik kvars kristali egallaydi: u sekundiga 32 768 marta tebranadi. Eng aniq atom soatlari esa millionlab yillarda atigi bir sekundga adashadi.")),

 ("Video kadrlari: sekundning ulushlari",
  "<p>Sport musobaqalarini tasvirga olishda <b>yuqori tezlikdagi</b> videokameralar ishlatiladi. Ular harakatni alohida suratlarga — <b>kadrlarga</b> bo‘lib yozadi. Agar kamera sekundiga \\(n\\) ta kadr yozsa (kadr/s), ketma-ket ikki kadr orasidagi vaqt:</p>"
  '<div class="formula">\\(\\Delta t = \\dfrac{1\\ \\text{s}}{n}\\)</div>'
  "<p>Masalan, 30 kadr/s da yozuvchi telefon kamerasida kadrlar orasidagi vaqt 1 : 30 ≈ 0,033 s. Kadrlarni sanab, harakat qancha davom etganini aniqlash mumkin: 45 ta kadr — 45 × 0,033 ≈ 1,5 s. Inson ko‘zi sekundiga taxminan 24 ta va undan ko‘p kadrni uzluksiz harakat sifatida qabul qiladi — kino shunga asoslangan.</p>"
  + f_kadr() + m3("kadr", 7)),

 ("Faollashtiruvchi topshiriq va loyiha",
  "<p><b>Faollashtiruvchi topshiriq. Mayatnikdan soat sifatida foydalanish.</b> Boshqa o‘quvchilar uchun topshiriq varag‘i tuzing: ular mayatnik davrining ip uzunligiga bog‘liqligi grafigini chizib, undan <b>davri 1 s bo‘lgan</b> mayatnik uzunligini topsin (soat yasash uchun foydali). Topshiriq varag‘ingizda quyidagilar bo‘lsin:</p>"
  "<ul><li>bitta to‘liq tebranish qanday aniqlanadi — sekundomer qachon yoqiladi va qachon to‘xtatiladi;</li>"
  "<li>nima uchun bitta tebranish o‘rniga 10 yoki 20 ta tebranish o‘lchanadi;</li>"
  "<li>kerakli jihozlar ro‘yxati, qurilmani yig‘ish tartibi va uning chizmasi;</li>"
  "<li>tajribani bosqichma-bosqich o‘tkazish yo‘riqnomasi (algoritm).</li></ul>"
  "<p>Varaqlaringizni sinfdoshlar bilan almashing va qaytarishdan oldin uni yaxshilash bo‘yicha takliflar yozing.</p>"
  "<p><b>Loyiha (3–4 kishilik guruh).</b> Besh minutdan oshmaydigan «radio eshittirish» tayyorlang. <i>1-variant:</i> zichlik formulasini, to‘g‘ri va noto‘g‘ri shakldagi jism massasi va hajmini o‘lchashni hamda suzuvchi jism zichligini topishni tushuntiring; so‘ng «Titanik» kemasi nega cho‘kib ketganini yoki temir kema nega suzishini zichlik orqali izohlang. <i>2-variant:</i> suvosti kemasi yoki g‘avvos qanday qilib yuqoriga ko‘tarilishi va pastga tushishini yoki suyuqlik zichligidagi farq okean oqimlari va shamolni qanday hosil qilishini tushuntiring.</p>"
  + f_puls() +
  sina("Pulsingizni o‘lchang: bilagingizdagi tomirga ikki barmog‘ingizni qo‘ying. 10 ta urish vaqtini besh marta, so‘ng 50 ta urish vaqtini bir marta o‘lchang va bitta urishning o‘rtacha vaqtini hisoblang. Qaysi usul aniqroq? Bir necha marta o‘tirib-turgandan keyin pulsingiz qanday o‘zgaradi? (Mashq kitobi, 1.3-mashq.)")),

 ("Tayanch tushunchalar",
  box("Vaqt o‘lchash asboblari", [("Analog soat", "siferblatida millari bor, aniqligi uncha yuqori bo‘lmagan (odatda minutgacha) soat"),
                                   ("Raqamli soat", "natijani ekranda raqamlarda ko‘rsatuvchi, aniqroq (0,01 s gacha) soat"),
                                   ("Yorug‘lik darvozasi", "nur to‘silganda elektron taymerni yoqadigan yoki to‘xtatadigan qurilma")])
  + box("Tebranishlar", [("Shoqul", "tik chiziqni aniqlash uchun ipga osilgan yuk (odatda qo‘rg‘oshin)"),
                         ("Tebranish", "takrorlanuvchi borib-kelish harakati"),
                         ("Tebranish davri", "bir to‘liq tebranish uchun ketgan vaqt — jism dastlabki holatiga qaytishi uchun zarur vaqt: \\(T = t/N\\)")])),
]
