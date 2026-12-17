"""1.2 «Zichlik» — batafsil nazariya, darslik ketma-ketligida (o‘z so‘zlarimiz va o‘z rasmlarimiz bilan)."""
from nazariya11 import m3, box, bil, sina
from rasm12 import f_bir_hajm, f_uchburchak, f_birlik, f_jadval, f_suzish, f_aysberg, f_kub_tarozi, f_tosh, f_suyuqlik, f_minora, f_kema

TH12 = [
 ("Ko‘zlar aldashi mumkin: massa va hajm",
  "<p>Do‘stingiz sumkasini ko‘tarib turishni so‘radi. Sumka kichkina, lekin qo‘lingizga olgach, uning ichida og‘ir kitoblar borligini sezasiz. Katta quti shokolad esa bor-yo‘g‘i 200 g chiqishi mumkin. Biz jismga qarab uning <b>hajmini</b> ko‘ramiz, ammo <b>massasini</b> faqat taxmin qilamiz — va ko‘pincha adashamiz.</p>"
  "<p><b>Massa</b> — jismdagi modda miqdori, u kilogrammda (kg) o‘lchanadi. Kundalik hayotda «qo‘rg‘oshin yog‘ochdan og‘ir» deymiz. To‘g‘rirog‘i: <b>bir xil hajmdagi</b> qo‘rg‘oshin bo‘lagi yog‘och bo‘lagidan og‘ir. Katta yog‘och g‘o‘la kichik qo‘rg‘oshin o‘qdan og‘irroq bo‘lishi mumkin-ku! Moddalarni solishtirish uchun yangi kattalik kerak — <b>zichlik</b>.</p>"
  + f_bir_hajm() + m3("hajm", 1)),

 ("Zichlik nima?",
  "<p><b>Zichlik</b> — moddaning xossasi: u moddaning massasi qanchalik «zich joylashganini», ya’ni <b>hajm birligida</b> qancha massa borligini ko‘rsatadi. Zichlik massaning hajmga nisbatiga teng:</p>"
  '<div class="formula">\\(\\rho = \\dfrac{m}{V}\\)</div>'
  "<p>Bu yerda \\(\\rho\\) — zichlik, \\(m\\) — massa, \\(V\\) — hajm. Zichlik yunoncha \\(\\rho\\) (<b>ro</b>) harfi bilan belgilanadi. Formuladan massa va hajmni ham topish mumkin: \\(m = \\rho V\\), \\(V = m/\\rho\\).</p>"
  "<p>Muhim: zichlik <b>moddaga</b> bog‘liq, jismning o‘lchamiga emas. Alyuminiy qoshiq ham, alyuminiy qozon ham bir xil zichlikka ega: qozonning massasi ham, hajmi ham katta, ularning nisbati esa bir xil.</p>"
  + f_uchburchak() +
  bil("«Zichlik» so‘zi kundalik «zich» so‘zi bilan bog‘liq: avtobusda odamlar zich turishi — bir xil joyda ko‘p odam borligini anglatadi. Moddada ham shunday: zich moddada 1 cm³ ga ko‘p massa «joylashgan».")),

 ("Zichlik birliklari",
  "<p>SI da massa kilogrammda, hajm kubik metrda o‘lchanadi, shuning uchun zichlik birligi — <b>kilogramm bo‘lingan kubik metr (kg/m³)</b>. Laboratoriyada kichik jismlar bilan ishlaganda boshqa birliklar qulay:</p>"
  '<table class="t birlik"><thead><tr><th>Massa birligi</th><th>Hajm birligi</th><th>Zichlik birligi</th><th>Suv zichligi</th></tr></thead><tbody>'
  "<tr><td>kilogramm (kg)</td><td>kubik metr (m³)</td><td>kg/m³</td><td>1000 kg/m³</td></tr>"
  "<tr><td>kilogramm (kg)</td><td>kubik detsimetr (dm³)</td><td>kg/dm³</td><td>1,0 kg/dm³</td></tr>"
  "<tr><td>gramm (g)</td><td>kubik santimetr (cm³)</td><td>g/cm³</td><td>1,0 g/cm³</td></tr></tbody></table>"
  "<p>Nega 1 g/cm³ = 1000 kg/m³? 1 m³ da 1 000 000 cm³ bor. Har bir cm³ suvning massasi 1 g bo‘lsa, 1 m³ suv 1 000 000 g = <b>1000 kg</b>. Demak, g/cm³ dan kg/m³ ga o‘tish uchun <b>1000 ga ko‘paytiramiz</b>, teskarisiga — 1000 ga bo‘lamiz. Masalan, alyuminiy: 2,7 g/cm³ = 2700 kg/m³.</p>"
  + f_birlik() +
  bil("Suv zichligini yod olib qo‘ying: <b>1000 kg/m³ = 1,0 g/cm³</b>. Bu son masalalarda juda ko‘p kerak bo‘ladi va boshqa moddalarni solishtirish uchun «o‘lchov tayoqchasi» vazifasini bajaradi.")),

 ("Moddalar zichligi jadvali",
  "<p>Atrofimizdagi moddalar zichligi juda har xil. Gazlar qattiq jism va suyuqliklardan <b>ming marta</b> siyrak: 1 m³ havoning massasi atigi 1,29 kg. Eng zich moddalardan biri — oltin: 1 m³ oltin 19 300 kg, ya’ni 19 tonnadan ortiq!</p>"
  '<table class="t birlik"><thead><tr><th>Holati</th><th>Modda</th><th>Zichlik, kg/m³</th></tr></thead><tbody>'
  "<tr><td>gazlar (0 °C, normal bosim)</td><td>vodorod · geliy · havo · karbonat angidrid</td><td>0,09 · 0,18 · 1,29 · 1,98</td></tr>"
  "<tr><td>suyuqliklar</td><td>spirt (etanol) · suv · simob</td><td>790 · 1000 · 13 600</td></tr>"
  "<tr><td>qattiq jismlar</td><td>muz · polietilen · yog‘och</td><td>920 · 910–970 · 400–1200</td></tr>"
  "<tr><td>qattiq jismlar</td><td>shisha · po‘lat · kumush · qo‘rg‘oshin · oltin</td><td>2500–4200 · 7500–8100 · 10 500 · 11 340 · 19 300</td></tr></tbody></table>"
  "<p>Ba’zi moddalar zichligi oraliq bilan berilgan: yog‘och, shisha va po‘latning turlari ko‘p, tarkibi har xil. Ko‘p yog‘och turlari suvdan siyrak va suvda suzadi. Ammo qizil daraxt (maxagoni) va O‘rta Osiyo cho‘llarida o‘sadigan <b>saksovul</b> yog‘ochi suvdan zich — u suvda cho‘kadi!</p>"
  "<p>Sof oltin yumshoq metall, shuning uchun zargarlar uni qattiqroq qilish uchun kumush yoki mis qo‘shadi. Oltin kumushdan zich, demak, buyumning zichligini o‘lchab, unga qancha kumush qo‘shilganini baholash mumkin.</p>"
  + f_jadval() +
  bil("Saksovul yog‘ochi shunchalik zich va qattiqki, uni «temir daraxt» deb ham atashadi. Cho‘l aholisi undan uzoq yonadigan o‘tin sifatida foydalangan. Bugun esa saksovul qumni to‘xtatib, Orolbo‘yida o‘rmonlar barpo etish uchun ekilmoqda.")),

 ("Suzish va cho‘kish",
  "<p>Jismning suvda suzish-suzmasligini oldindan aytish oson: uning zichligini suvnikiga solishtiramiz.</p>"
  "<ul><li>\\(\\rho_\\text{jism} < \\rho_\\text{suv}\\) — jism <b>suzadi</b> (po‘kak, ko‘p yog‘ochlar, muz);</li>"
  "<li>\\(\\rho_\\text{jism} > \\rho_\\text{suv}\\) — jism <b>cho‘kadi</b> (tosh, temir, saksovul);</li>"
  "<li>\\(\\rho_\\text{jism} = \\rho_\\text{suv}\\) — jism suv ichida «muallaq» turadi.</li></ul>"
  "<p>Suzayotgan jismning hammasi suv ustida bo‘lmaydi. Uning <b>botgan qismi ulushi</b> taxminan \\(\\rho_\\text{jism} : \\rho_\\text{suv}\\) ga teng. Po‘kak (250 kg/m³) chorak qismi bilan botadi, qarag‘ay yog‘ochi (500 kg/m³) — yarmi bilan. Aksincha, agar jismning biror qismi suv ustida tursa, demak uning zichligi suvnikidan kichik.</p>"
  + f_suzish() + m3("suzish", 5) +
  "<p>Muzning zichligi (920 kg/m³) suvnikidan biroz kichik — shuning uchun aysberglar dengiz tubiga cho‘kmay, sirtda suzib yuradi. Ammo ularning faqat <b>o‘ndan bir qismi</b> suv ustida ko‘rinadi, qolgan to‘qqiz qismi suv ostida yashiringan. Kemalar uchun eng xavflisi aynan shu ko‘rinmas qism.</p>"
  + f_aysberg() + m3("aysberg", 6) +
  bil("Qishda ko‘l va daryolar ustdan muzlaydi: muz suvdan siyrak bo‘lgani uchun yuqorida qoladi va pastdagi suvni sovuqdan to‘sib turadi. Shu tufayli baliqlar qish bo‘yi tirik qoladi.")),

 ("Zichlikni hisoblash: masala yechish namunasi",
  "<p>Jism zichligini topish uchun undan olingan namunaning <b>massasi</b> va <b>hajmi</b> kerak. Masalani bosqichma-bosqich yechamiz.</p>"
  '<div class="callout info"><b>Masala.</b>Spirt namunasining hajmi 240 cm³, massasi 190,0 g. Spirtning zichligi qancha?</div>'
  "<ol><li><b>1-bosqich. Berilganlar va qidirilgan kattalikni yozing:</b> m = 190,0 g; V = 240 cm³; ρ = ?</li>"
  "<li><b>2-bosqich. Formulani yozing:</b> \\(\\rho = m/V\\).</li>"
  "<li><b>3-bosqich. Sonlarni birliklari bilan qo‘ying va hisoblang:</b> ρ = 190 g : 240 cm³ ≈ 0,79 g/cm³.</li>"
  "<li><b>4-bosqich. Javobni tekshiring:</b> 0,79 g/cm³ = 790 kg/m³ — jadvaldagi spirt zichligi bilan mos. Spirt suvdan siyrak, demak u suv ustida turadi.</li></ol>"
  "<p>Birliklarga e’tibor bering: massa grammda, hajm kubik santimetrda bo‘lsa, zichlik g/cm³ da chiqadi; kg va m³ da bo‘lsa — kg/m³ da. Turli birliklarni aralashtirmang!</p>"),

 ("To‘g‘ri shakldagi jism zichligi",
  "<p>Kub yoki brusok kabi to‘g‘ri burchakli jismning zichligini topish uchun ikki asbob yetarli — <b>tarozi</b> va <b>chizg‘ich</b>:</p>"
  "<ol><li>Tarozini «nol»ga keltirib, jism massasi \\(m\\) ni o‘lchaymiz.</li><li>Chizg‘ich bilan uzunlik, en va balandlikni o‘lchab, hajmni hisoblaymiz: \\(V = a \\cdot b \\cdot c\\) (kub uchun \\(V = a^3\\)) — 1.1-mavzudagidek.</li>"
  "<li>Zichlikni hisoblaymiz: \\(\\rho = m/V\\) va jadval bilan solishtirib, moddani aniqlaymiz.</li></ol>"
  + f_kub_tarozi() + m3("kub", 2) +
  sina("Uyingizdagi sovun yoki yog‘och brusokning massasini oshxona tarozisida, o‘lchamlarini chizg‘ich bilan o‘lchang. Zichligini hisoblab, uning suvda suzishini oldindan ayting — keyin tekshirib ko‘ring.")),

 ("Noto‘g‘ri shakldagi jism zichligi",
  "<p>Tosh, kalit yoki bolt kabi noto‘g‘ri shakldagi jismning o‘lchamlarini ko‘paytirib bo‘lmaydi. Uning massasini avvalgidek tarozida o‘lchaymiz, hajmini esa <b>siqib chiqarish usulida</b> topamiz: menzurkadagi suvga jismni to‘liq botirib, sath ko‘tarilishini o‘qiymiz: \\(V = V_2 - V_1\\).</p>"
  "<p>Menzurka jismga mos bo‘lishi kerak: jism unga sig‘sin va suv uni to‘liq yopsin, lekin bo‘lim qiymati iloji boricha kichik bo‘lsin. Katta jism uchun <b>evrika idishi</b> (to‘kish nayi bor idish) ishlatiladi: siqib chiqarilgan suv nay orqali menzurkaga oqib tushadi. Suvda suzadigan jism hajmi cho‘ktirgich yordamida topiladi (1.1-mavzu).</p>"
  + f_tosh() + m3("tosh", 3)),

 ("Suyuqlik zichligini topish",
  "<p>Suyuqlikning massasini to‘g‘ridan-to‘g‘ri tortib bo‘lmaydi — u idishda turadi. Hiyla oddiy:</p>"
  "<ol><li>Bo‘sh menzurkani elektron taroziga qo‘yamiz va tarozini <b>«nol»ga keltiramiz</b> (tara).</li><li>Menzurkaga suyuqlik quyamiz. Endi tarozi faqat <b>suyuqlik massasini</b> ko‘rsatadi.</li>"
  "<li>Suyuqlik hajmini menzurka shkalasidan menisk bo‘yicha o‘qiymiz.</li><li>\\(\\rho = m/V\\).</li></ol>"
  "<p>Tarozi nolga keltirilmasa, menzurkani avval bo‘sh, keyin suyuqlik bilan tortib, ayirmani olamiz: \\(m = m_2 - m_1\\).</p>"
  + f_suyuqlik() + m3("suyuqlik", 4)),

 ("Zichlik minorasi: aralashmaydigan suyuqliklar",
  "<p>Turli zichlikdagi, bir-biri bilan aralashmaydigan suyuqliklarni bitta idishga quysak, ular o‘z-o‘zidan qatlamlarga ajraladi: <b>eng zichi pastda</b>, eng siyragi yuqorida. Zichroq suyuqlik pastga tushib, siyrakrog‘ini yuqoriga siqib chiqaradi. Har bir suyuqlikka boshqa rang bersak, bu «zichlik minorasi» juda chiroyli ko‘rinadi.</p>"
  "<p>Suyuqliklar orasida aniq chegara (tiniq qatlam) hosil bo‘lsa, ular <b>aralashmaydi</b>. Shuning uchun neft va moy suv ustida suzadi. Ammo hamma suyuqliklar ham shunday emas: sharbatga suv qo‘shsak, ular aralashib ketadi — bir suyuqlik ikkinchisida eriydi.</p>"
  "<p>Qattiq jismni minoraga tashlasak, u o‘zidan siyrak qatlamlardan o‘tib cho‘kadi va o‘zidan zich qatlam ustida to‘xtaydi — ya’ni ikki qatlam chegarasida «osilib» qoladi.</p>"
  + f_minora() + m3("minora", 7) +
  bil("Okeanlarda sovuq va sho‘r suv zichroq — u pastga tushadi, iliq va chuchuk suvni yuqoriga siqib chiqaradi. Shunday hosil bo‘ladigan ulkan oqimlar <b>termoxalin aylanish</b> deyiladi: ular butun sayyora bo‘ylab issiqlik tashiydi. Bu haqda 8-sinfda konveksiya mavzusida ko‘proq bilib olasiz.")),

 ("Nega temir kema suzadi? O‘rtacha zichlik",
  "<p>Temirning zichligi (7900 kg/m³) suvnikidan qariyb 8 marta katta — temir mix suvda darhol cho‘kadi. Unda ulkan temir kemalar qanday suzadi? Sir — kema ichidagi <b>havoda</b>. Kema uchun temir, havo va yukni birga olib, <b>o‘rtacha zichlikni</b> hisoblaymiz:</p>"
  '<div class="formula">\\(\\rho_\\text{o‘rt} = \\dfrac{m_\\text{butun kema}}{V_\\text{butun kema}}\\)</div>'
  "<p>Ichi bo‘sh kemaning hajmi juda katta, massasi esa nisbatan kichik, shuning uchun o‘rtacha zichlik suvnikidan kichik va kema suzadi. Yuk ortilsa, massa ortadi — kema chuqurroq botadi. Agar teshikdan suv kirsa, havo o‘rnini suv egallaydi, o‘rtacha zichlik suvnikidan oshadi va kema cho‘kadi.</p>"
  + f_kema() + m3("kema", 8) +
  sina("Bir bo‘lak plastilinni suvga tashlang — u cho‘kadi. Endi xuddi shu plastilindan kichik qayiqcha yasang. U suzadi! Qayiqchaga tangalar qo‘yib, u qachon cho‘kishini kuzating.")
  + "<p><b>Siz qanchalik zichsiz?</b> Odam tanasining o‘rtacha zichligi suvnikiga juda yaqin (taxminan 1000–1060 kg/m³). Shuning uchun nafasni to‘liq olsak, suvda yengil suzamiz, nafas chiqarsak — sekin cho‘ka boshlaymiz. O‘z zichligingizni ikki usulda baholash mumkin: «quruq» — massani tarozida o‘lchab, hajmni tana o‘lchamlaridan taxmin qilish; «nam» — vannaga to‘liq botib, suv sathi ko‘tarilishidan hajmni topish.</p>"),

 ("Tayanch tushunchalar",
  box("Zichlik", [("Massa", "jismdagi modda miqdori; SI dagi birligi — kilogramm (kg)"), ("Zichlik", "moddaning hajm birligidagi massasi: \\(\\rho = m/V\\); SI dagi birligi — kg/m³"),
                  ("O‘rtacha zichlik", "butun jism (masalan, kema: temir + havo) massasining uning umumiy hajmiga nisbati")])
  + box("Suzish va qatlamlanish", [("Suzish sharti", "jism zichligi suyuqlik zichligidan kichik"), ("Aralashmaydigan suyuqliklar", "orasida aniq chegara hosil qiladigan suyuqliklar (moy va suv)"),
                                   ("Og‘irlik kuchi", "jismga uning massasi tufayli ta’sir etuvchi tortishish kuchi (3-bobda)")])),
]
