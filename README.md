# Fizika 7 — interaktiv elektron darslik

7-sinf o‘quvchilari uchun Fizika fanidan xalqaro talablar asosidagi elektron darslik. Dizayn va tuzilma [«Umumiy fizika»](https://github.com/Dadaxon82/Umumiy-fizika) elektron darsligi asosida.

Sayt (GitHub Pages yoqilgach): https://dadaxon82.github.io/7-Fizika/

## Tarkibi

Tuzilma 2026–2027 o‘quv yili taqvim-mavzu rejasiga asoslangan: haftasiga 2 soat, 68 soat, 4 chorak, 40 mavzu, 8 ta BSB/CHSB.

| Bo‘lim | Fayllar |
|---|---|
| Bosh sahifa: choraklar, mavzular, laboratoriya ishlari, interaktiv model, 68 soatlik yillik reja | `index.html` |
| 40 ta mavzu. Har birida: maqsad va natijalar, tayanch tushunchalar, muammoli savol, nazariya (KaTeX), kundalik hayotda, ishlangan misollar, interaktiv model va PhET, saralash mashqi, tipik xatolar, test, uyga vazifa, o‘qituvchi uchun 5E dars rejasi | `mavzu1.html` … `mavzu40.html` |
| 4 ta laboratoriya va amaliy ish (11, 25, 33, 37-mavzular): jihozlar, gipoteza, tartib, jadval, hisob, savollar, baholash | `mavzu11.html` va boshq. |
| Laboratoriyaga kirish: o‘lchash, xatolik, jadval va grafik, hisobot, xavfsizlik | `laboratoriya.html` |
| BSB va CHSB tayyorgarlik testlari (8 ta) | `nazorat.html` |
| Annotatsiya, xalqaro standartlar (NGSS, Cambridge, PISA) matritsasi | `annotatsiya.html`, `standartlar.html` |

## Sahifalarni yaratish

Barcha HTML sahifalar generator orqali yaratiladi — HTML ni qo‘lda tahrirlamang:

```
python3 gen/build.py .
```

- `gen/q1.py` … `gen/q4.py` — choraklar bo‘yicha mavzular mazmuni
- `gen/mavzular.py` — choraklar, standartlar, PhET va yillik reja
- `gen/build.py` — sahifa shablonlari
- `gen/common.py` — sarlavha, menyu, footer, umumiy bloklar
- `css/`, `js/`, `vendor/`, `gen/tours.py` — «Umumiy fizika» darsligidan olingan dizayn, ovozli o‘qish, interaktiv modellar, KaTeX va shriftlar

## Litsenziya

Mazmun — CC BY-NC-SA 4.0, kod — MIT. Batafsil: `LICENSE`, `LICENSE-CODE`.
