# Uch tilli va ovozli darslik — ish holati

Sessiya uzilsa, ish shu fayldan davom ettiriladi. Belgilar: ✓ tayyor, ◐ qisman, ✗ qilinmagan, — kerak emas.

## Qanday ishlaydi (qisqa)

- Sayt generatordan chiqadi: `python3 -W error gen/build.py .` (HTML qo‘lda tahrirlanmaydi).
- Generator har sahifadagi matn bo‘laklariga `data-i` (o‘zbekcha matn xeshi) qo‘yadi va `i18n/<sahifa>.{uz,ru,en}.json` yozadi.
- Tarjimalar manbai: `i18n/src/*.tm.json` (sahifa matni), `i18n/src/ui.tsv` (JS matnlari), `glossary.json` (atamalar),
  `i18n/src/talaffuz.json` (talaffuz). Yetishmagan tarjimalar ro‘yxati: `i18n/src/_todo.json` (faqat to‘liq sahifalar uchun).
- Til, pleyer va ovoz — bitta umumiy modul `js/f7.js`.
- Ovoz: `tools/ovoz.py` (qo‘llanma: `tools/OVOZ.md`). Kalit faqat muhit o‘zgaruvchisida, `.env` da yoki GitHub sirida.
- MP3 ni GitHub da yaratish: «Ovoz yaratish» (`.github/workflows/ovoz.yml`) — main ga matn tushganda o‘zi ishlaydi. Kalitsiz: Microsoft Edge ovozi (edge-tts, Umumiy-fizika dagidek); `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` sirlari bo‘lsa — Azure.

## Sahifalar

| Sahifa | Matn (UZ) | Tarjima RU/EN | Ovoz matni | MP3 | Brauzerda tekshiruv |
|---|---|---|---|---|---|
| mavzu-1-1 | ✓ 12 bo‘limli nazariya, 11 rasm, 12 bandli Mundarija | ✓ 630/630 (rasm yorliqlari ham) | ✓ 424 bo‘lak × 3 til | ✗ kalit yo‘q | ✓ (2026-12-16) |
| mashq-1-1 | ✓ 8 bo‘limli boyitilgan sahifa, 8 rasm, 6 test savoli, 3 topshiriq | ✓ 321/321 | ✓ 186 bo‘lak × 3 til | main ga tushganda | ✓ (2026-12-16) |
| model-1-1 (3D) | ✓ 8 sahna | ✓ 8/8 + 3D matnlari | ✓ 10 bo‘lak × 3 til | ✗ kalit yo‘q | ✓ (2026-12-16) |
| mavzu-1-2 | ✓ 12 bo‘limli nazariya (zichlik), 11 rasm, 10 test, 19 topshiriq, 3D laboratoriya Topshiriqlar ichida | ✓ 869/869 | ✓ 554 bo‘lak × 3 til | main ga tushganda | ✓ (2026-12-17) |
| model-1-2 (3D) | ✓ 8 sahna: bir xil hajm, kub, tosh, suyuqlik, suzish (RK4), aysberg, zichlik minorasi, temir kema | ✓ 8/8 + 3D matnlari | ✓ 9 bo‘lak × 3 til | main ga tushganda | ✓ (2026-12-17) |
| mashq-1-2 | ✓ 8 bo‘limli boyitilgan sahifa (mashq kitobi 9–12-betlar), 8 rasm, 5 test savoli, 6 topshiriq (1a: 10 modda) | ✓ 370/370 | ✓ 214 bo‘lak × 3 til | main ga tushganda | — |
| mavzu-1-3 | ✓ 12 bo‘limli nazariya (vaqtni o‘lchash), 12 rasm, 10 test, 4 topshiriq, laboratoriya F7-L02 | ✓ 588/588 | ✓ 377 bo‘lak × 3 til | main ga tushganda | — |
| model-1-3 (3D) | ✓ 7 sahna: 100 m yugurish, kurantlar, yorug‘lik darvozasi, mayatnik (RK4), T(L) grafigi, Gyuygens soati, video kadrlari | ✓ 8/8 + 3D matnlari | ✓ 7 bo‘lak × 3 til | main ga tushganda | — |
| mashq-1-3 | ✓ mashq kitobi 12–14-betlar, jadvallar, xavfsizlik eslatmasi | ✓ | ✓ | qurilma ovozi | ✓ (2026-12-22) |
| mavzu-2-1 … 2-4, mashq-2-1 … 2-4 | ✓ 2-1 dagi tuzilma va tartib, grafiklar, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-2-1 … 2-4 (3D) | ✓ 7 + 4 + 5 + 5 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-3-1 … 3-6, mashq-3-1 … 3-5 | ✓ 2-1 dagi tuzilma va tartib, grafiklar, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-3-1 … 3-6 (3D) | ✓ 24 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-4-1 … 4-3, mashq-4-1 … 4-3 | ✓ 2-1 dagi tuzilma va tartib, richag sxemalari, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-4-1 … 4-3 (3D) | ✓ 12 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-5-1 … 5-5, mashq-5-1 … 5-5 | ✓ 2-1 dagi tuzilma va tartib, grafiklar va kuch–cho‘zilish jadvallari, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-5-1 … 5-5 (3D) | ✓ 20 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-6-1 … 6-4, mashq-6-1 … 6-4 | ✓ 2-1 dagi tuzilma va tartib, Sankey diagrammalari va blok-sxemalar, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-6-1 … 6-4 (3D) | ✓ 16 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-7-1 … 7-2, mashq-7-1 … 7-2 | ✓ 2-1 dagi tuzilma va tartib, Sankey diagrammalari va blok-sxemalar, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-7-1 … 7-2 (3D) | ✓ 8 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| mavzu-8-1 … 8-4, mashq-8-1 … 8-4 | ✓ 2-1 dagi tuzilma va tartib, grafik, richag va Sankey sxemalari, 10 tadan test | ✓ | ✓ | to‘liq matn qurilma ovozida | ✓ (2026-12-26) |
| model-8-1 … 8-4 (3D) | ✓ 16 sahna (`js/m3d.js` umumiy dvigatel) | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| masala-1-1 … 1-3 | ✓ har mavzuda 12 ta mualliflik masalasi (`gen/m11.py`–`m13.py`), sahnalari `js/model-1-m.js`; 1-bobning mavzu va mashq sahifalariga faqat uch tugmali o‘tish qatori qo‘shildi | ✓ | ✓ | ✓ masala shartlari × 3 til | tekshirilmoqda (2026-12-26) |
| masala-2-1 … 8-4 | ✓ har mavzuda 12 ta mualliflik masalasi, har birida 3D sahna, bosqichli tekshiruv | ✓ | ✓ | ✓ namoyish va masalalar × 3 til | ✓ (2026-12-26) |
| lab-*, bosh sahifa va yordamchi sahifalar | ✓ | ✓ 143 sahifaning hammasi 100 % | qurilma ovozi | qurilma ovozi | ✓ (2026-12-26) |
| annotatsiya (mezonlar jadvali) | ✗ (C bosqich) | ✗ | ✗ | ✗ | — |

## Pilotda tekshirilgan (Playwright, Chromium)

- UZ→RU→EN→UZ: sahifa qayta yuklanmaydi, yozilgan javob saqlanadi, 3D iframe tili ham almashadi, `<html lang>` yangilanadi; `?lang=en` havolasi ishlaydi; til boshqa sahifaga o‘tganda saqlanadi.
- RU va EN da tarjimasiz qolgan JS matni: 0 (barcha 3D sahnalar, tekshiruv xabarlari, pleyer bosib ko‘rildi).
- 1 m = ? cm: 100 qabul, 99 va 101 rad etiladi. «0,91 mm», «0.91 mm», «0,91 мм» — uchalasi qabul.
- Eski `localStorage` natijalari ochiladi. Konsolda xato yo‘q. 360 va 1280 px da gorizontal siljish yo‘q (uch tilda).
- Sonlar uch tilda bir xil (avtomatik solishtiruv).
- 1.2 (2026-12-17): RU va EN da tarjimasiz JS matni 0 (model-1-2 ning 8 sahnasi va 3D laboratoriya bosib ko‘rildi); 360/1280 px da siljish yo‘q; konsolda xato yo‘q.
- mashq-1-2 (2026-12-18): RU/EN da tarjimasiz matn 0; javob tekshiruvchisi (aniq javob) va 3D sahna tugmalari sinab ko‘rildi; konsolda xato yo‘q.
- 1.3 (2026-12-18): RU va EN da tarjimasiz JS matni 0 (model-1-3 ning 7 sahnasi bosib ko‘rildi); 360/1280 px da siljish yo‘q; konsolda xato yo‘q.
- Ovoz matni: ρ, π, Δ, kg/m³, g/cm³, kg/dm³, `\lt`, `\tfrac` so‘z bilan o‘qiladi (`python3 tools/ovoz.py test`).

## Keyingi qadam

Foydalanuvchi pilotni ko‘rib chiqishi: matn sifati, ovoz namunalari (kalit bo‘lgach), ayol/erkak ovoz tanlovi. Shundan so‘ng C bosqich: boblar bo‘yicha, har bobdan keyin alohida commit.

## 2-bobdan boshlab ish tartibi (2026-12-22)

- Mavzu matni `gen/bN.py`, boyitma `gen/tNN.py` (QOSH/TH2/X/MX), model `js/model-N-N.js` + `gen/modellar.py`, tarjima `i18n/src/boblar.tsv` (uz⇥ru⇥en) yoki matn ichida `L(uz, ru, en)`. Tayyor mavzu `matn.TAYYOR` ga qo‘shiladi.
- Tarjimasiz bo‘laklar: `i18n/src/_yoq.json` (build yozadi). 3D manzaralardan rasm: `node tools/kadr.js 2-2` (odamsiz sahnalar).
- MP3: 1-bob sahifalari, 2.1–8.4 namoyish va masala matnlari; 2–8-bob sahifalarining to‘liq matni qurilma ovozida (GitHub Pages 1 GB chegarasi).

## Uch sahifali andoza: 2.1–8.4, hamma mavzuda (2026-12-26)

- Andoza: mavzu bayoni (`mavzu-2-1`), mashq daftari (`mashq-2-1`), mustaqil masalalar (`masala-2-1`). Hamma 28 mavzuga o‘tkazildi (foydalanuvchi 2026-12-26 da tasdiqladi). O‘z masalalari `gen/yNN.py`, bir xil tartib `gen/yangi.py`. PR tasdiqsiz birlashtirilmaydi. 1-bob muzlatilgan (`gen/i18n.py` MUZ).
- Yangi mavzuga o‘tkazish: `gen/build.py` YANGI; masala shartlari va 3D sahnalar `gen/yech.py`; o‘z masalalari `gen/m21.py`; o‘qituvchi, texnologiya, STEAM `gen/metod21.py`; surat va xarita `gen/foto21.py`; tajriba sahnaning `exp` xossasi (`js/tajriba.js`); qadamli namoyish `tour` (`js/m3d.js`).
- Ovoz matni: `node tools/ovoz-matn.js` → `i18n/src/ovoz.json`; MP3: Actions → «Ovoz yaratish», `sahifalar` = `model-N-N yechim`. Sahifalarning to‘liq matni uchun MP3 yaratilmaydi (1 GB chegarasi), ular qurilma ovozida.
- Sinov: `node tools/yechim.test.js` (tekshiruvchi va saytdagi har bir masala kaliti).
