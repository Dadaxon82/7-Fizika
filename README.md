# Fizika 7 — 3D interaktiv elektron darslik

7-sinf o‘quvchilari uchun Fizika fanidan elektron darslik. Mazmun 2023-yilgi **«Fizika 7-sinf» darsligi** (Cambridge asosidagi milliy nashr, 8 bob, 31 bo‘lim) va unga mos **mashq daftari** asosida tuzilgan. Dizayn va tuzilma [«Umumiy fizika»](https://github.com/Dadaxon82/Umumiy-fizika) elektron darsligidan olingan.

Sayt (GitHub Pages yoqilgach): https://dadaxon82.github.io/7-Fizika/

## Tarkibi

| Bo‘lim | Soni | Fayllar |
|---|---|---|
| Boblar | 8 | `index.html` (bob kartalari) |
| Mavzular (darslik bo‘limlari) | 31 | `mavzu-1-1.html` … `mavzu-8-4.html` |
| 3D reja bandlari (har biri 7 qadam: qiziqtir → taxmin → bajar → kuzat → tushuntir → xatoni tekshir → yangi vaziyat) | 93 | mavzu sahifalari ichida |
| Topshiriqlar (darslik + mashq daftari, kitobdagi raqami va beti bilan) | 187 (456 band) | `masalalar.html` |
| 3D laboratoriya ishlari («Avval kuzataman» va «O‘zim bajaraman» rejimlari, 10 ballik baholash) | 10 | `lab-01.html` … `lab-10.html`, `laboratoriya.html` |
| O‘quvchi natijalari (brauzerda saqlanadi, CSV/chop etish) | — | `natijalarim.html` |
| O‘qituvchi uchun qo‘llanma | — | `oqituvchi.html`, [OQITUVCHI.md](OQITUVCHI.md) |
| Qamrov va masalalar jadvallari (avtomatik) | — | [QAMROV.csv](QAMROV.csv), [MASALALAR.csv](MASALALAR.csv) |

Boblar: 1) O‘lchash; 2) Harakatni tavsiflash; 3) Kuchlar va harakat; 4) Aylanish effektlari; 5) Kuchlar va modda; 6) Energiya turlari va uning o‘tishi; 7) Energiya manbalari; 8) Ish va quvvat (+ kurs bo‘yicha takrorlash).

## Asosiy imkoniyatlar

- **3D modellar** (Three.js r128, `vendor/three`): 16 ta sahna — o‘lchash, mayatnik, harakat va nurli darchalar, kuchlar, tushish (Yer, Oy, Mars, Yupiter), aylana harakat, impuls, vektorlar, richag, ag‘darilish, prujina, bosim, energiya (Sankey bilan), quyosh paneli, kran. WebGL bo‘lmasa, hisoblar va grafiklar baribir ishlaydi.
- **Javob tekshirgich**: son + birlik (m, cm, km/h, N·m, kg·m/s, g/cm³, %, °, …), birliklarni o‘zi o‘tkazadi, 10/100/1000 marta xato va ishora xatosini tushuntiradi.
- **Yechim 8 bosqichda**: berilgan → SI → topish → formula → ifodalash → hisob → tekshiruv → javob; «O‘zim yechaman» va «Yechish usulini o‘rganaman» rejimlari.
- **Laboratoriya**: jihoz tanlash, asbobdan o‘qish (ruxsat etilgan xatolik bilan), hisoblash, xulosa, 10 ballik rubrika, natijani saqlash va CSV.
- Lotin/yangi alifbo, yorug‘/qorong‘i rejim, ovozli o‘qish, klaviatura va ekran o‘quvchi uchun moslashuv, 360 px dan katta ekranlar.

## Sahifalarni yaratish

Barcha HTML sahifalar generator orqali yaratiladi — HTML ni qo‘lda tahrirlamang:

```
python3 -W error gen/build.py .
```

- `gen/kitob.py` — mazmun konstruktorlari (`T` mavzu, `R` reja bandi, `Q`/`S`/`Y` topshiriq va yechim, `LAB` laboratoriya)
- `gen/b1.py` … `gen/b8.py` — boblar mazmuni (har biri: `BOB`, `TOPICS`, `P`, `LABS`)
- `gen/build.py` — sahifa shablonlari, tekshiruvlar, `QAMROV.csv`, `MASALALAR.csv`
- `gen/common.py` — sarlavha, menyu, footer, kesh versiyasi `V`
- `js/lab3d.js` — 3D dvigatel (sahna, kamera, asboblar, grafik, Sankey); `js/sahna.js` — sahnalar fizikasi; `js/darslik7.js` — tekshirgich, reja bandlari, laboratoriya, natijalar

Sinovlar: [SINOVLAR.md](SINOVLAR.md). Manbalar va mualliflik: [MANBALAR.md](MANBALAR.md). Cheklovlar va keyingi ishlar: [DAVOM.md](DAVOM.md).

## Litsenziya

Mazmun — CC BY-NC-SA 4.0, kod — MIT. Batafsil: `LICENSE`, `LICENSE-CODE`.
