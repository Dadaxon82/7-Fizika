"""Mavzu mashqlari (N.N-mashq sahifalari) uchun qo‘shimcha ma'lumot.
Manba: «Fizika. 7-sinf. Mashq kitobi» (2023) — «Ushbu mashqda», «Tayanch tushunchalar», «Asosiy formulalar»
va «Eslatma» ruknlari. Matn o‘z so‘zlarimiz bilan qisqa bayon qilingan.
Tayanch tushunchalar va formulalar mavzudan (gen/b*.py: terms, formula) olinadi; bu yerda — maqsadlar (maq) va eslatmalar (es).
Mavzu raqami darslik bo‘limi bo‘yicha; mashq kitobidagi mos mashqlar mavzuning «wb» maydonida ko‘rsatilgan.
3.6-mavzu uchun alohida mashq sahifasi yo‘q (foydalanuvchi bergan mundarija bo‘yicha)."""

M = {
"1.1": dict(
    maq=["Xalqaro birliklar sistemasi (SI) birliklarini eslaysiz va ularni amalda qo‘llaysiz;",
         "ko‘paytuvchi old qo‘shimchalar (kilo-, santi-, milli-) bilan ishlaysiz;",
         "yuza va hajm birliklarini bir-biriga o‘tkazasiz."],
    es=["Uzunlik birligi metr (m), massa — kilogramm (kg), vaqt — sekund (s). Hajm birligi m³; 1 l = 1 dm³, 1 ml = 1 cm³.",
        "Kvadrat va kub birliklarni o‘tkazishda chiziqli o‘tkazishni darajaga oshiring: 1 m = 100 cm bo‘lsa, 1 m² = 100 × 100 cm² = 10 000 cm², 1 m³ = 100 × 100 × 100 cm³ = 1 000 000 cm³.",
        "Ko‘rsatishni o‘qishda ko‘zni shkalaga tik tuting, menzurkada esa menisk pastidan o‘qing."]),
"1.2": dict(
    maq=["bir birlikni boshqasiga o‘tkazasiz (kg/m³ ↔ g/cm³);",
         "zichlik formulasini qo‘llaysiz;",
         "jismning suzishi yoki cho‘kishini zichliklarni solishtirib tushuntirasiz."],
    es=["Birlikni o‘tkazganda natijani yoddan yozmang — har safar hisoblang. Masalan, 1 m = 1000 mm bo‘lgani uchun 1 m³ = 1000 × 1000 × 1000 mm³ = 10⁹ mm³.",
        "Zichlik ikki birlikda beriladi: kg/m³ va g/cm³; 1 g/cm³ = 1000 kg/m³ (suvning zichligi 1000 kg/m³ = 1 g/cm³).",
        "Zichligi suvnikidan kichik jism suvda suzadi, kattasi cho‘kadi. Aralashmaydigan suyuqliklarda zichrog‘i pastga tushadi."]),
"1.3": dict(
    maq=["vaqt oralig‘ini o‘lchashda puls (tomir urishi) qanchalik ishonchli ekanini tekshirasiz;",
         "takroriy o‘lchashlarning o‘rtacha qiymatini hisoblaysiz;",
         "mayatnik bilan puls «soati»ni taqqoslaysiz."],
    es=["Zarblarni sanashni noldan boshlang: 0, 1, 2, …, 10 — shunda 10 ta oraliq o‘lchanadi.",
        "Bitta qisqa oraliqni emas, ko‘p oraliqni birga o‘lchab, natijani oraliqlar soniga bo‘ling: sekundomerni bosishdagi kechikish ulushi kamayadi.",
        "O‘rtacha qiymat = o‘lchashlar yig‘indisi : o‘lchashlar soni. Bir-biridan keskin farq qiladigan natijani tekshirib, kerak bo‘lsa takrorlang."]),
"2.1": dict(
    maq=["harakatdagi jism tezligini qanday o‘lchash va hisoblashni o‘rganasiz;",
         "tezlik formulasidan masofa va vaqtni topish formulalarini keltirib chiqarasiz;",
         "tezlik (skalyar) va vektor tezlik farqini bilib olasiz."],
    es=["Hisoblashdagi uch xil xato: formulani noto‘g‘ri almashtirish, birliklarni o‘tkazmaslik yoki noto‘g‘ri o‘tkazish, javobga birlik yozmaslik.",
        "Formulani to‘g‘ri almashtirganingizni oddiy sonlar bilan tekshiring: 7 m/s tezlik — 5 s da 35 m demak; \\(s = vt\\) va \\(t = s/v\\) shu sonlarda tenglikni beradimi?",
        "1 km = 1000 m, 1 h = 3600 s; km/h dan m/s ga o‘tish uchun 3,6 ga bo‘ling.",
        "To‘lqin (radar, exo) bilan masofa o‘lchaganda signal borib-qaytadi: yo‘l ikki marta uzun, vaqt ikki marta ko‘p."]),
"2.2": dict(
    maq=["masofa-vaqt grafiklarini chizasiz va o‘qiysiz;",
         "grafik bo‘yicha tinch holat, tekis va o‘zgaruvchan harakatni ajratasiz;",
         "grafik gradiyentidan tezlikni hisoblaysiz."],
    es=["Masofa-vaqt grafigining gradiyenti (qiyaligi) tezlikka teng: qiyalik katta — tezlik katta, gorizontal chiziq — jism tinch turibdi.",
        "Gradiyentni topish uchun grafikda katta to‘g‘ri burchakli uchburchak chizing: gradiyent = vertikal katet (masofa o‘zgarishi) : gorizontal katet (vaqt o‘zgarishi).",
        "Grafikni chizishdan oldin masshtabni rejalang: nuqtalar katakning kamida yarmini egallasin, o‘qlarga kattalik va birlikni yozing."]),
"2.3": dict(
    maq=["tezlanish nima ekanini qanday tushunganingizni tekshirasiz;",
         "tezlanish formulasini eslaysiz va qo‘llaysiz;",
         "tezlik-vaqt grafigini o‘qiysiz va chizasiz."],
    es=["\\(\\Delta\\) (delta) belgisi «o‘zgarish» degani: \\(a = \\Delta v / \\Delta t\\) — tezlik o‘zgarishini shu o‘zgarishga ketgan vaqtga bo‘lamiz.",
        "Tezlanish birligi m/s² — tezlik har sekundda necha m/s ga o‘zgarishini bildiradi.",
        "Sekinlanishda tezlanish manfiy bo‘ladi (tezlik kamayadi)."]),
"2.4": dict(
    maq=["tezlik-vaqt grafiklarini chizasiz va izohlaysiz;",
         "tezlanishni grafik gradiyentidan hisoblaysiz;",
         "grafik ostidagi yuzadan bosib o‘tilgan masofani topasiz."],
    es=["Tezlik-vaqt grafigida: gradiyent = tezlanish, grafik ostidagi yuza = bosib o‘tilgan masofa.",
        "Grafik ostidagi yuzani bo‘laklarga ajrating: to‘g‘ri to‘rtburchak (asos × balandlik) va to‘g‘ri burchakli uchburchak (½ × asos × balandlik).",
        "Erkin tushayotgan jism tezligi havo qarshiligi og‘irlik kuchiga tenglashguncha ortadi, so‘ng o‘zgarmas — terminal tezlikka erishadi."]),
"3.1": dict(
    maq=["kuchlarni aniqlab, ularni yo‘nalishi va kattaligini ko‘rsatuvchi strelkalar bilan chizasiz;",
         "kuchning jism harakatiga ta’sirini baholaysiz;",
         "bir nechta kuchning teng ta’sir etuvchisini (natijaviy kuchni) topasiz."],
    es=["Kuch strelkasi uchta narsani ko‘rsatsin: kuch turi (og‘irlik, ishqalanish, tayanch reaksiyasi, havo qarshiligi…), kuchni hosil qilgan jism va kuch ta’sir etayotgan jism.",
        "Bir to‘g‘ri chiziq bo‘ylab bir tomonga yo‘nalgan kuchlar qo‘shiladi, qarama-qarshi yo‘nalganlari ayiriladi; natijaviy kuch kattasi tomonga yo‘naladi.",
        "Natijaviy kuch nolga teng bo‘lsa, jism tinch turadi yoki o‘zgarmas tezlik bilan harakatlanadi."]),
"3.2": dict(
    maq=["massa, og‘irlik kuchi va gravitatsiya haqidagi tushunchalaringizni tekshirasiz;",
         "\\(W = mg\\) formulasi bilan og‘irlik kuchini hisoblaysiz;",
         "turli osmon jismlaridagi og‘irlikni taqqoslaysiz."],
    es=["Massa (kg) jismning o‘zida, qayerda bo‘lmasin o‘zgarmaydi; og‘irlik kuchi (N) esa gravitatsiya maydoniga bog‘liq.",
        "Yerda \\(g \\approx 10\\ \\text{N/kg}\\) (aniqrog‘i 9,8 N/kg); Oyda taxminan 1,6 N/kg.",
        "Og‘irlik kuchi dinamometr bilan o‘lchanadi, massa — tarozi bilan."]),
"3.3": dict(
    maq=["gravitatsiya va havo qarshiligi kuchlarining tushayotgan jismga ta’sirini tavsiflaysiz;",
         "terminal tezlik qanday yuzaga kelishini tushuntirasiz;",
         "aylana bo‘ylab harakatda markazga yo‘nalgan kuch rolini bilib olasiz."],
    es=["Parashyut ochilganda parashyutchi yuqoriga ko‘tarilmaydi — u faqat sekinlashadi. Videoda «yuqoriga ketgandek» ko‘rinishi kamerali ikkinchi parashyutchining sekinlashmagani uchun.",
        "Havo bo‘lmasa, turli massali jismlar bir xil tezlanish bilan tushadi.",
        "Aylana bo‘ylab harakatda tezlik yo‘nalishi doim o‘zgaradi; buni markazga yo‘nalgan kuch (masalan, ip taranglik kuchi) ta’minlaydi."]),
"3.4": dict(
    maq=["natijaviy kuch, massa va tezlanishni bog‘lovchi \\(F = ma\\) munosabatidan foydalanasiz;",
         "formulani noma’lum kattalikka nisbatan almashtirasiz;",
         "jismga bir nechta kuch ta’sir etganda avval natijaviy kuchni topasiz."],
    es=["\\(F = ma\\) dagi \\(F\\) — natijaviy kuch. Masalan, tushayotgan toshda: natijaviy kuch = og‘irlik kuchi − havo qarshiligi.",
        "Birliklar: 1 N = 1 kg · m/s². Massani kg da, tezlanishni m/s² da yozing.",
        "Kuchni oshirsangiz tezlanish ortadi, massani oshirsangiz kamayadi."]),
"3.5": dict(
    maq=["jism impulsini hisoblaysiz;",
         "kuch impulsini aniqlaysiz;",
         "impulsning saqlanish qonunini to‘qnashuvlarga qo‘llaysiz."],
    es=["Impuls — vektor kattalik: hisoblashda tezliklar yo‘nalishini hisobga oling (qarama-qarshi yo‘nalishni manfiy deb oling).",
        "Kuch qancha katta bo‘lsa yoki qancha uzoq ta’sir etsa, tezlik shuncha ko‘p o‘zgaradi: \\(F\\Delta t = \\Delta(mv)\\).",
        "Impuls faqat tashqi kuchlar ta’sir etmaganda saqlanadi; masalalarda ishqalanish e’tiborga olinmaydi.",
        "To‘qnashuv vaqti uzaytirilsa (prujina, havo yostig‘i), xuddi shu impuls o‘zgarishi kichikroq kuch bilan yuz beradi."]),
"4.1": dict(
    maq=["aylanish effekti (kuch momenti) va muvozanat haqidagi tushunchangizni tekshirasiz;",
         "kuch momentining kuchga va masofaga bog‘liqligini tushuntirasiz."],
    es=["Muvozanatda natijaviy kuch ham, natijaviy kuch momenti ham nolga teng.",
        "Kuch tayanch nuqtadan qancha uzoqqa qo‘yilsa, aylantirish effekti shuncha katta: eshik dastasi shuning uchun ilgakdan uzoqda.",
        "Tayanch nuqtasidan o‘tuvchi kuch moment hosil qilmaydi."]),
"4.2": dict(
    maq=["kuch momentini hisoblashni tushunganingizni tekshirasiz;",
         "momentlar qoidasini muvozanatdagi balkalarga qo‘llaysiz."],
    es=["Masofa tayanch nuqtadan kuch yo‘nalishigacha bo‘lgan perpendikulyar bo‘yicha olinadi.",
        "Soat strelkasi bo‘yicha va unga teskari momentlarni alohida qo‘shing. Kuch tayanchning chap yoki o‘ng tomonida ekani muhim emas: chapda yuqoriga va o‘ngda pastga ta’sir etuvchi kuchlar ikkalasi ham soat strelkasi bo‘yicha aylantiradi.",
        "Muvozanat sharti: soat strelkasi bo‘yicha momentlar yig‘indisi = teskari momentlar yig‘indisi.",
        "Bir jinsli balkaning og‘irlik kuchi uning o‘rtasiga qo‘yilgan; tayanch o‘rtada bo‘lsa, bu kuch moment bermaydi."]),
"4.3": dict(
    maq=["muvozanat va unga ta’sir qiluvchi omillar haqidagi tushunchangizni tekshirasiz;",
         "jism qachon ag‘darilishini og‘irlik markazi orqali tushuntirasiz."],
    es=["Og‘irlik markazidan o‘tgan vertikal chiziq tayanch yuzasi ichiga tushsa, og‘irlik kuchining momenti jismni joyiga qaytaradi; tashqariga chiqsa — jism ag‘dariladi.",
        "Turg‘unlikni oshirish: og‘irlik markazini pasaytirish va tayanch yuzasini kengaytirish."]),
"5.1": dict(
    maq=["prujinaga qo‘yilgan yuklanish bilan uning cho‘zilishi orasidagi bog‘liqlikni tavsiflaysiz;",
         "tajriba natijalaridan grafik chizishni va xulosa chiqarishni o‘rganasiz."],
    es=["Kuch jism shaklini o‘zgartirishi (cho‘zishi, siqishi, egishi, buralishi) mumkin.",
        "Tajribani rejalashtirishda nimani o‘zgartirasiz (yuklanish), nimani o‘lchaysiz (uzunlik) va nimani o‘zgarmas qoldirasiz (o‘sha prujina) — oldindan yozib qo‘ying."]),
"5.2": dict(
    maq=["prujina cho‘zilishini uzunliklar ayirmasi sifatida hisoblaysiz;",
         "cho‘zilish-yuklanish grafigini chizasiz."],
    es=["Cho‘zilish = cho‘zilgan uzunlik − dastlabki (cho‘zilmagan) uzunlik. Uzunlikning o‘zini emas, cho‘zilishni grafikka qo‘ying.",
        "Grafik chizish — mashq talab qiladigan ko‘nikma: masshtabni oldindan rejalang va qalam bilan chizing, xatoni tuzatish oson bo‘lsin."]),
"5.3": dict(
    maq=["grafikning to‘g‘ri chiziqli qismidan prujina bikrligini topasiz;",
         "proporsionallik chegarasini grafikdan aniqlaysiz;",
         "\\(F = kx\\) formulasi bilan hisoblaysiz."],
    es=["Gradiyentni hisoblaganda uning birligini ham o‘ylang: N/m yoki N/cm — bu prujina bikrligi ekanini ko‘rsatadi.",
        "Proporsionallik chegarasigacha grafik to‘g‘ri chiziq; undan keyin egiladi va \\(F = kx\\) bajarilmaydi.",
        "Formulaga qo‘yishdan oldin cho‘zilishni metrga o‘tkazing (10 cm = 0,10 m)."]),
"5.4": dict(
    maq=["bosimni hisoblashni amalda bajarasiz;",
         "bosim formulasini hayotiy vaziyatlarga qo‘llaysiz."],
    es=["Bosim kuchga to‘g‘ri, yuzaga teskari proporsional: bir xil kuch kichik yuzaga katta bosim beradi (shuning uchun muz ustida bir oyoqda turish xavfliroq).",
        "1 Pa = 1 N/m². Yuzani m² da yozing: 1 cm² = 0,0001 m².",
        "Formulani almashtiring: \\(F = pA\\), \\(A = F/p\\)."]),
"5.5": dict(
    maq=["suyuqlikdagi bosim formulasini amalda qo‘llaysiz;",
         "chuqurlik ortishi bilan bosim qanday o‘zgarishini hisoblaysiz."],
    es=["Suyuqlik bosimi faqat zichlik, \\(g\\) va chuqurlikka bog‘liq; idish shakli va kengligi ta’sir qilmaydi.",
        "Zichlikni kg/m³ da, chuqurlikni m da oling; natija Pa da chiqadi. 1 kPa = 1000 Pa.",
        "Botirilgan jismning ostki yuzasiga yuqoridagidan katta bosim ta’sir etadi — itaruvchi kuch shundan kelib chiqadi."]),
"6.1": dict(
    maq=["energiya turlari va zaxiralarini aniqlaysiz;",
         "energiya saqlanadigan va uzatiladigan hayotiy vaziyatlarni ajratasiz."],
    es=["Energiya zaxiralari: kimyoviy, gravitatsiya potensial, elastik potensial, yadroviy, ichki (issiqlik), kinetik.",
        "Energiya yaratilmaydi va yo‘qolmaydi — faqat bir turdan boshqasiga o‘tadi yoki uzatiladi."]),
"6.2": dict(
    maq=["energiya uzatilishini energiya oqimi (Sankey) diagrammasida tasvirlaysiz;",
         "energiyaning saqlanish qonunini diagrammada qo‘llaysiz."],
    es=["Sankey diagrammasida strelka kengligi energiya miqdoriga mos: chiqqan strelkalar kengliklari yig‘indisi kirgan strelka kengligiga teng.",
        "Kirgan energiya = foydali energiya + isrof bo‘lgan energiya (odatda issiqlik)."]),
"6.3": dict(
    maq=["«foydali ish koeffitsiyenti» (FIK) tushunchasini o‘zlashtirasiz;",
         "qurilmalar va elektr stansiyalarining FIK ini hisoblaysiz va taqqoslaysiz."],
    es=["Nima foydali ekanini aniqlash uchun o‘zingizga savol bering: «Bu qurilma nima uchun ishlatiladi?» Lampochka yorug‘lik uchun, demak, uning issiqligi foydali emas.",
        "FIK hech qachon 100 % dan oshmaydi; ketma-ket ulangan qurilmalarning umumiy FIK i ularning FIK lari ko‘paytmasiga teng.",
        "FIK ni energiya orqali ham, quvvat orqali ham hisoblash mumkin."]),
"6.4": dict(
    maq=["kinetik va gravitatsiya potensial energiya o‘zgarishini hisoblash formulalarini eslaysiz;",
         "ularni energiyaning saqlanish qonuni bilan murakkabroq masalalarda qo‘llaysiz."],
    es=["Tezlik \\(v_1\\) dan \\(v_2\\) ga o‘zgarsa, kinetik energiya o‘zgarishi \\(\\tfrac12 m v_2^2 - \\tfrac12 m v_1^2\\); \\(\\tfrac12 m (v_2 - v_1)^2\\) emas!",
        "Yuqoriga otilgan jism: eng yuqori nuqtada kinetik energiya to‘liq potensial energiyaga o‘tadi: \\(mgh = \\tfrac12 mv^2\\), bundan \\(h = v^2/(2g)\\).",
        "Massa kg, tezlik m/s, balandlik m da bo‘lsa, energiya J da chiqadi."]),
"7.1": dict(
    maq=["qayta tiklanadigan va tiklanmaydigan energiya manbalarini eslaysiz;",
         "turli energiya manbalarining afzallik va kamchiliklarini muhokama qilasiz."],
    es=["Manbaning «qayta tiklanishi» — u ishlatilgach, tabiiy ravishda yana to‘ldirilishi (quyosh, shamol, suv, biologik yoqilg‘i).",
        "«Yadro bo‘linishi» (og‘ir yadro bo‘linadi — AES) va «termoyadro sintezi» (yengil yadrolar birlashadi — Quyosh) ni chalkashtirmang.",
        "Manbalarni solishtirishda: ishonchlilik, narx, atrof-muhitga ta’sir va qayta tiklanishni hisobga oling."]),
"7.2": dict(
    maq=["Quyoshdan bevosita va bilvosita olinadigan energiyani ta’riflaysiz;",
         "yadro bo‘linishi va termoyadro sintezi farqini tushuntirasiz."],
    es=["Ko‘pchilik manbalar asli Quyoshdan: qazib olinadigan yoqilg‘i (qadimgi o‘simliklar), shamol, gidroenergiya, biologik yoqilg‘i. Yadro, geotermal va suv ko‘tarilishi (Oy tortishi) energiyasi Quyoshdan emas.",
        "Quyosh energiyasi termoyadro sintezidan kelib chiqadi: vodorod yadrolari birlashib geliy hosil qiladi."]),
"8.1": dict(
    maq=["ish haqidagi tasavvurlaringizni tekshirasiz;",
         "hayotiy vaziyatlarda ish bajarilganda energiya qaysi turdan qaysi turga o‘tishini tushuntirasiz."],
    es=["Ish va energiya — bitta narsaning ikki nomi, ikkalasi ham joulda (J) o‘lchanadi. Bajarilgan ish = bir turdan boshqasiga o‘tgan energiya miqdori.",
        "Quvvat — ish bajarish tezligi, ya’ni energiyaning bir turdan boshqasiga o‘tish tezligi.",
        "Kuch ta’sir etsa-yu, jism kuch yo‘nalishida siljimasa, ish bajarilmaydi."]),
"8.2": dict(
    maq=["kuch bajargan ish formulasini qo‘llashni o‘rganasiz;",
         "qiya tekislik va oddiy mexanizmlarda ish va kuchni taqqoslaysiz."],
    es=["\\(W = Fd\\) dagi \\(d\\) — kuch yo‘nalishida bosib o‘tilgan masofa (yukni ko‘targanda — balandlik).",
        "Oddiy mexanizm (richag, qiya tekislik, domkrat) kuchdan yutuq beradi, lekin masofa shuncha uzayadi: ishdan yutuq yo‘q."]),
"8.3": dict(
    maq=["quvvat haqidagi tushunchangizni tekshirasiz;",
         "vatt (W) birligining ma’nosini tushuntirasiz."],
    es=["1 W = 1 J/s: 60 W lampochkada har sekundda 60 J energiya bir turdan boshqasiga o‘tadi.",
        "Quvvat — energiyaning o‘tish tezligi; «sekundiga quvvat» deyish ma’nosiz.",
        "Energiya hosil qilinmaydi, faqat bir turdan boshqasiga aylanadi."]),
"8.4": dict(
    maq=["quvvat bilan bog‘liq hisoblashlarni bajarasiz;",
         "o‘zgarmas tezlikdagi transport vositasining quvvatini \\(P = Fv\\) orqali topasiz."],
    es=["\\(P = W/t = \\Delta E/t\\). Vaqtni sekundga o‘tkazing: 1 min = 60 s, 1 h = 3600 s; 1 kW = 1000 W, 1 MJ = 10⁶ J.",
        "Jism o‘zgarmas tezlikda harakatlansa, tortish kuchi qarshilik kuchiga teng; har sekundda bajarilgan ish \\(Fv\\) ga teng.",
        "Javobni shartdagi aniqlikka yaxlitlang (masalan, 10 W gacha)."]),
}
