"""1.1 «Uzunlik va hajmni o‘lchash» — batafsil nazariya, darslik ketma-ketligida (o‘z so‘zlarimiz va o‘z rasmlarimiz bilan)."""
from rasm11 import f_standart, f_aniqlik, f_nol, f_paralaks, f_varaq, f_ip, f_brusok, f_menisk, f_siqib, f_suzuvchi, f_birlik


def m3(scn, n):
    return f'<p class="m3d-go"><a class="btn secondary" href="#model3d" data-m3d-scene="{scn}">▶ 3D modelda sinab ko‘ring: {n}-sahna</a></p>'


def box(title, items):
    return '<div class="callout info tayanch"><b>' + title + '</b>' + "<br>".join(f"<b>{a}</b> — {b}" for a, b in items) + '</div>'


def bil(txt):
    return f'<div class="callout ok"><b>Bilasizmi?</b>{txt}</div>'


def sina(txt):
    return f'<div class="callout warn"><b>Sinab ko‘ring</b>{txt}</div>'


TH11 = [
 ("Nega aniq o‘lchash kerak?",
  "<p>Tikuvchi ko‘ylak bichishdan oldin yelka kengligini, duradgor esa eshik o‘rnatishdan oldin devor o‘yig‘ini o‘lchaydi. Bir necha millimetr xato bo‘lsa, ko‘ylak tor keladi, eshik yopilmaydi. Sport musobaqalarida rekordlar santimetr, hatto millimetr farq bilan qayd etiladi. Fizikada ham har bir tajriba <b>o‘lchashdan</b> boshlanadi.</p>"
  "<p>O‘lchash — kattalikni shu turdagi namunaviy kattalik bilan solishtirish. Butun dunyoda bir xil natija chiqishi uchun asboblar bitta <b>standart</b>ga moslab yasaladi. Zavodda har bir chizg‘ich shkalasi standart bilan solishtiriladi va belgilar to‘g‘rilanadi — bu <b>kalibrlash</b> deyiladi.</p>"
  + f_standart() +
  bil("Bugun metr yorug‘lik tezligi orqali aniqlanadi: yorug‘lik vakuumda 1 sekundda roppa-rosa 299 792 458 m masofani bosib o‘tadi. Shuning uchun metr har qanday laboratoriyada bir xil.")),

 ("Chizg‘ichning aniqligi",
  "<p>Maktab chizg‘ichini yaqindan qarang: har santimetr 10 ta kichik bo‘limga ajratilgan. Eng kichik bo‘lim — <b>1 mm</b>. Bu chizg‘ichning <b>bo‘lim qiymati</b> va u o‘lchash aniqligini belgilaydi: natijani millimetrgacha yozamiz, undan mayda qismlarni chizg‘ich ko‘rsatmaydi.</p>"
  "<p>Uzunlikni o‘qish tartibi: avval butun santimetrlarni, so‘ng ulardan keyingi millimetrlarni sanaymiz. Masalan, qalam uchi 7 dan keyingi 3-millimetr chizig‘ida tursa, uzunlik <b>7,3 cm = 73 mm</b>. Natija doim <b>birligi bilan</b> yoziladi: «7,3» emas, «7,3 cm».</p>"
  + f_aniqlik() + m3("chizgich", 1)),

 ("Nol belgisidan boshlang",
  "<p>Ko‘p chizg‘ichlarda nol chizig‘i chetdan biroz ichkarida turadi, eski chizg‘ichning cheti esa yeyilib ketgan bo‘ladi. Agar jismni chizg‘ich chetidan qo‘ysak, uning bir qismi shkaladan tashqarida qoladi va natija haqiqiydan <b>kichik</b> chiqadi.</p>"
  "<p>Qoida: jism boshi aniq <b>nol belgisiga</b> to‘g‘rilanadi. Nol ko‘rinmasa, jismni istalgan butun belgidan (masalan, 1 cm dan) boshlash mumkin — u holda oxirgi ko‘rsatishdan boshlang‘ich ko‘rsatish ayiriladi: 8,3 cm − 1,0 cm = 7,3 cm.</p>"
  + f_nol()),

 ("Ko‘zni tik tuting: paralaks",
  "<p>Chizg‘ich shkalasi bilan jism uchi orasida ozgina masofa bor (chizg‘ichning qalinligi). Agar shkalaga yon tomondan qiya qarasak, jism uchi qo‘shni chiziqqa «tushganday» ko‘rinadi — ko‘rsatish 1–2 mm siljiydi. Bu <b>paralaks xatosi</b>.</p>"
  "<p>Xatodan qutulish oson: ko‘zni jism uchining <b>tik ustiga</b> keltiramiz. Chizg‘ichni qirrasi bilan qo‘yish ham yordam beradi: shunda shkala chiziqlari jismga tegib turadi.</p>"
  + f_paralaks() +
  sina("Bir ko‘zingizni yumib, barmog‘ingizni yuzingiz oldida tik tuting. Navbat bilan chap va o‘ng ko‘zingiz bilan qarang: barmoq orqadagi narsalarga nisbatan «sakraydi». Bu ham paralaks.")),

 ("Juda yupqa jismlar: 500 varaq usuli",
  "<p>Bitta qog‘oz varag‘ining qalinligi chizg‘ichning 1 mm li bo‘limidan ham kichik — uni to‘g‘ridan-to‘g‘ri o‘lchab bo‘lmaydi. Hiyla oddiy: <b>ko‘p nusxani birga</b> o‘lchaymiz. 500 varaqli qog‘oz to‘plamining qalinligi 50 mm bo‘lsa, bitta varaq 50 mm : 500 = <b>0,1 mm</b>.</p>"
  "<p>Ingichka simning diametri ham shunday topiladi: simni qalamga zich (oraliqsiz) o‘raymiz, o‘ramlar qatori uzunligini o‘lchab, o‘ramlar soniga bo‘lamiz. Nusxa qancha ko‘p bo‘lsa, bitta nusxaning qalinligi shuncha aniq chiqadi, chunki o‘lchash xatosi ham ularning hammasiga bo‘linadi.</p>"
  + f_varaq() + m3("varaq", 2) +
  bil("Odam sochining yo‘g‘onligi taxminan 0,05–0,1 mm, ya’ni 50–100 mikrometr. Uni ham shu usul bilan baholash mumkin: 20 ta sochni qalamga yonma-yon tizib o‘lchang.")),

 ("Egri chiziq uzunligi: ip yordamida",
  "<p>Xaritadagi daryo yoki yo‘l egri — chizg‘ichni unga bukib bo‘lmaydi. Buning uchun ip olamiz: ipni chiziq bo‘ylab egilishlarini takrorlab yotqizamiz, boshlanish va tugash joylarini belgilaymiz. Keyin ipni to‘g‘rilab, belgilar orasini chizg‘ichda o‘lchaymiz. Ip cho‘zilmaydigan bo‘lishi kerak, aks holda natija o‘zgaradi.</p>"
  + f_ip() + m3("egri", 3) +
  sina("Xaritada uyingizdan maktabgacha bo‘lgan yo‘lni ip bilan o‘lchang va xarita masshtabi yordamida haqiqiy masofani toping.")),

 ("To‘g‘ri burchakli jism hajmi",
  "<p><b>Hajm</b> — jism egallagan fazo miqdori. Gugurt qutisi, g‘isht yoki akvarium kabi to‘g‘ri burchakli jismning hajmini topish uchun uchta o‘lchamini o‘lchab — uzunlik <i>a</i>, en <i>b</i> va balandlik <i>c</i> — ularni ko‘paytiramiz: \\(V = a \\cdot b \\cdot c\\).</p>"
  "<p>Nega ko‘paytiramiz? Jismni 1 cm li kubchalarga bo‘lib chiqaylik: bir qatlamda \\(a \\cdot b\\) ta kubcha, qatlamlar soni \\(c\\) ta. Har bir kubcha — <b>1 kubik santimetr (1 cm³)</b>. Uchala o‘lcham bir xil birlikda bo‘lishi shart: santimetrda bo‘lsa, hajm cm³ da, metrda bo‘lsa — m³ da chiqadi.</p>"
  + f_brusok() + m3("brusok", 4)),

 ("Suyuqlik hajmi: menzurka va menisk",
  "<p>Suyuqlikning o‘z shakli yo‘q, u idish shaklini oladi. Shuning uchun uning hajmi shkalali shisha idish — <b>menzurka</b> (o‘lchov silindri) bilan o‘lchanadi. Suv sirti devor yonida biroz ko‘tarilib, botiq egri sirt hosil qiladi — bu <b>menisk</b>.</p>"
  "<p>To‘g‘ri o‘qish uchun uch qoida bor: 1) menzurka tekis stolda tursin; 2) ko‘z menisk bilan <b>bir sathda</b> bo‘lsin; 3) ko‘rsatish meniskning <b>pastki</b> qismi bo‘yicha olinsin. Bo‘lim qiymatini topish uchun ikki raqamli belgi farqini ular orasidagi bo‘limlar soniga bo‘lamiz.</p>"
  "<p>Menzurka o‘lchanadigan hajmga mos tanlanadi. 1 litrli menzurkada 5 cm³ (bir choy qoshiq) suv tubda yupqa qatlam bo‘lib qoladi va uni o‘qib bo‘lmaydi; 10 cm³ li menzurkada esa aniq o‘qiladi. Esda tuting: <b>1 ml = 1 cm³</b>, <b>1 l = 1 dm³ = 1000 cm³</b>.</p>"
  + f_menisk() + m3("menzurka", 5)),

 ("Siqib chiqarish usuli",
  "<p>Toshning yoki kalitning shakli noto‘g‘ri — uning o‘lchamlarini ko‘paytirib bo‘lmaydi. Bunda qadimiy usul yordam beradi: jismni suvga to‘liq botirsak, u o‘z hajmiga teng suvni chetga <b>siqib chiqaradi</b> va sath ko‘tariladi.</p>"
  "<p>Tartib: 1) menzurkaga jismni yopadigan, lekin toshib ketmaydigan miqdorda suv quyamiz va \\(V_1\\) ni o‘qiymiz; 2) jismni ipga bog‘lab, sekin to‘liq botiramiz (sachratmaslik uchun); 3) yangi ko‘rsatish \\(V_2\\) ni o‘qiymiz. Jism hajmi: \\(V = V_2 - V_1\\).</p>"
  + f_siqib() + m3("siqib", 6) +
  bil("Rivoyat qilishlaricha, Arximed vannaga tushganda suv sathi ko‘tarilganini ko‘rib, toj hajmini shu yo‘l bilan aniqlash mumkinligini tushungan va «Evrika!» (Topdim!) deb xitob qilgan.")),

 ("Suvda suzuvchi jism: cho‘ktirgich bilan",
  "<p>Yog‘och yoki po‘kak suvda suzadi: uning faqat bir qismi botadi, demak siqib chiqargan suv uning hajmidan kam. Uni to‘liq botirish uchun og‘ir jism — <b>cho‘ktirgich</b> (masalan, po‘lat brusok) dan foydalanamiz.</p>"
  "<p>Avval menzurkaga faqat cho‘ktirgichni botirib, ko‘rsatish \\(V_1\\) ni yozamiz. So‘ng cho‘ktirgichni yog‘ochga bog‘lab, ikkalasini birga to‘liq botiramiz va \\(V_2\\) ni o‘qiymiz. Ayirma faqat yog‘ochning hajmi: \\(V = V_2 - V_1\\). Barmoq bilan bosib botirish yaramaydi: barmoqning botgan qismi ham suvni siqib chiqaradi.</p>"
  + f_suzuvchi() + m3("suzuvchi", 7)),

 ("Uzunlik va hajm birliklari",
  "<p>Olimlar bir-birini tushunishi uchun <b>Xalqaro birliklar sistemasi (SI)</b> qabul qilingan. Unda uzunlik birligi — <b>metr (m)</b>, hajm birligi — <b>kubik metr (m³)</b>. Kundalik hayotda ulardan hosil bo‘lgan birliklar qulay: daftar o‘lchami santimetrda, shaharlar orasidagi masofa kilometrda, dori miqdori millilitrda.</p>"
  '<table class="t birlik"><thead><tr><th>Uzunlik birligi</th><th>Metrda</th></tr></thead><tbody>'
  "<tr><td>1 kilometr (km)</td><td>1000 m</td></tr><tr><td>1 metr (m)</td><td>1 m</td></tr><tr><td>1 detsimetr (dm)</td><td>0,1 m</td></tr>"
  "<tr><td>1 santimetr (cm)</td><td>0,01 m</td></tr><tr><td>1 millimetr (mm)</td><td>0,001 m</td></tr><tr><td>1 mikrometr (µm)</td><td>0,000 001 m</td></tr></tbody></table>"
  '<table class="t birlik"><thead><tr><th>Hajm birligi</th><th>Kubik metrda</th></tr></thead><tbody>'
  "<tr><td>1 kubik metr (m³)</td><td>1 m³</td></tr><tr><td>1 kubik detsimetr (dm³) = 1 litr (l)</td><td>0,001 m³</td></tr>"
  "<tr><td>1 kubik santimetr (cm³) = 1 millilitr (ml)</td><td>0,000 001 m³</td></tr></tbody></table>"
  "<p>E’tibor bering: 1 m = 10 dm bo‘lsa ham, 1 m³ = 10 · 10 · 10 = <b>1000 dm³</b>, chunki kubning uchala qirrasi ham 10 marta katta. Xuddi shunday 1 dm³ = <b>1000 cm³</b> va 1 m³ = <b>1 000 000 cm³</b>.</p>"
  + f_birlik() + m3("birlik", 8) +
  bil("Olimpiya suzish havzasining hajmi kamida 50 m × 25 m × 2 m = 2500 m³, ya’ni 2,5 million litr. Shuncha suvni 1 litrli shishalarda tashish uchun 2 500 000 ta shisha kerak bo‘lardi!")),

 ("Tayanch tushunchalar",
  box("Uzunlikni o‘lchash", [("Standart", "boshqa o‘lchovlar solishtiriladigan namunaviy o‘lchov (etalon)"),
                             ("O‘lchash aniqligi", "takroriy o‘lchash natijalarining bir-biriga yaqinligi; asbobning bo‘lim qiymatiga bog‘liq"),
                             ("Kalibrlash", "asbob ko‘rsatishini standartga moslash")])
  + box("Hajmni o‘lchash", [("Hajm", "jism egallagan fazo miqdori; SI dagi birligi — kubik metr (m³)"), ("Menisk", "idishdagi suyuqlikning egilgan ustki sirti"),
                           ("Siqib chiqarish usuli", "jism botirilganda suyuqlik sathining ko‘tarilishi bo‘yicha hajmni topish"),
                           ("Botirish", "jismni suyuqlikka to‘liq tushirish")])),
]
