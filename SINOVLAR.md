# Sinov natijalari

Sana: 2026-12-15. Muhit: Chromium (Playwright, SwiftShader WebGL), lokal `python3 -m http.server`.

| Tekshiruv | Natija |
|---|---|
| Generator `python3 -W error gen/build.py .` | OK: 8 bob, 31 mavzu, 93 reja bandi, 10 laboratoriya, 187 topshiriq (456 band) |
| 48 ta HTML sahifa: JS xatolari (`pageerror`) | 0 |
| KaTeX xatolari (`.katex-error`), ekranda qolgan xom `\(` | 0 / 0 |
| Barcha kutilgan javoblar o‘z tekshirgichidan o‘tadimi (birlik tahlili bilan) | 687 / 687 |
| Ichki havolalar | buzilgan havola yo‘q |
| 3D sahnalar ochilishi (mavzu va laboratoriya sahifalarida) | 104 sahna ochildi |
| Laboratoriyalar: haqiqiy qiymatlar bilan jadval to‘ldirildi, «Tekshirish» | L01–L10: barcha kataklar «to‘g‘ri», xato 0 |
| Laboratoriyalar: asbob/panel ko‘rsatishi = tekshirgichdagi haqiqiy qiymat | L03 taymer, L05 aravacha tezligi, L06 yelka chizg‘ichi, L07 prujina chizg‘ichi, L08 tezlik, L09 quvvat, L10 vaqt — mos |
| Gorizontal siljish 360 px va 768 px da (bosh sahifa, mavzular, masalalar, laboratoriya) | yo‘q |
| Avvalgi integratsion sinov (taxmin, xato fikr, yangi vaziyat, jihoz tanlash, saqlash, natijalarim) | o‘tdi |

`404.html` sahifasi o‘zi 404 holat kodi bilan qaytadi — bu kutilgan holat.

Sinovda tuzatilganlar: 3D sahna ostida qorong‘i bo‘shliq (sahna balandligi qo‘shni ustunga cho‘zilardi), kran grafigining shkalasi, birliksiz javoblarda «marta/ta» so‘zlari.

## Yakuniy audit (2026-12-26)

Muhit: Chromium (Playwright), 360 × 740, 320 px va 1280 px; haqiqiy telefonda sinalmagan.

| Tekshiruv | Natija |
|---|---|
| 90 mavzu/mashq/masala sahifasi va yordamchi sahifalar × UZ/RU/EN × 320/360/1280 px (993 yozuv) | JS xatosi 0, KaTeX xatosi 0, buzilgan ichki havola 0; gorizontal siljish faqat bosh sahifada, 320 px (tuzatildi) |
| Tarjima qamrovi | 143 sahifa, RU 100 %, EN 100 % |
| Testlar: hammasi to‘g‘ri va bitta xato javob bilan, 90 sahifa × 3 til (963 savol) | o‘tdi |
| Masala tekshiruvi brauzerda: 686 band × 3 til = 2058; to‘g‘ri yechim, xato formula, birliksiz, xato son, bo‘sh, yordam | xabarlar tanlangan tilda; topilgan 2 kamchilik (jadvalli masalada formula, burchakda ° belgisi) tuzatildi, 42 sahifadagi 471 band qayta o‘tdi |
| `node tools/yechim.test.js` | 4203 / 4203 |
| `python3 tools/ovoz.py test` | 75 / 75 |
| Mustaqil tajriba, 28 model: faraz, 4 o‘lchov, noto‘g‘ri o‘qish rad etilishi, jadval, grafik, xatoni topish, xulosa | 28 / 28 |
| 3D namoyish: qadam, subtitr va MP3 tili, 31 model × 3 til | 93 / 93; oxirida mustaqil tajriba ochiladi (2–8-boblar) |
| MP3 fayllar: 9063 ta, ffprobe bilan ochish, matn bilan mosligi | buzilgan 0, eskirgan 0 |
| Laboratoriyalar L01–L10, natijalarim, masalalar (RU, EN) | tarjimasiz matn 0 |

## 1.1–1.3 masalalar sahifalari (2026-12-26, PR 30)

Muhit o‘sha: Chromium (Playwright); haqiqiy telefonda sinalmagan.

| Tekshiruv | Natija |
|---|---|
| `node tools/yechim.test.js` | 4469 / 4469 |
| `python3 tools/ovoz.py test` | 75 / 75 |
| Masala tekshiruvi brauzerda, 49 band × 3 til: to‘g‘ri yechim, xato formula, birliksiz, xato son, bo‘sh, yordam | 147 / 147 |
| Navigatsiya va siljish: 1-bobning 9 sahifasi × 3 til × 320/360/1280 px | 81 / 81 |
| 36 masala sahnasi, 640 va 330 px kenglikda ko‘zdan kechirildi | yozuvlar tarjima qilingan, tugmalar bir-birini yopmaydi (tor ekranda tuzatildi) |

## 8 bob uchun BSB va 1-bob mustaqil tajribasi (2026-12-26)

Muhit o‘sha: Chromium (Playwright), WebGL chizishi dasturiy; haqiqiy telefonda sinalmagan.

| Tekshiruv | Natija |
|---|---|
| `node tools/yechim.test.js` (24 ta yangi BSB masalasi va ularning yangi sonli variantlari bilan) | 4701 / 4701 |
| BSB, 8 bob × 3 til, 320/360/1280 px: javob oldindan ko‘rinmasligi, to‘liqsiz topshirishda ogohlantirish, xatoli ish 17/20 va izohlari, yangi sonlar bilan to‘g‘ri ish 20/20, havolalar, natija saqlanishi | 372 / 372 |
| Tajriba 1.1–1.3 × 3 til: faraz, 6 o‘lchov, noto‘g‘ri o‘qish rad etilishi, jadval, grafik, xatoni topish, xulosa | o‘tdi |
| Namoyish masalalar sahifasidan ishga tushirildi, 4 qadam, oxirida mustaqil tajriba ochildi (1.1 UZ, 1.2 RU, 1.3 EN) | 3 / 3 |
