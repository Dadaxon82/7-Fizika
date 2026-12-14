# Fizika 7 — interaktiv elektron darslik

7-sinf o‘quvchilari uchun Fizika fanidan xalqaro talablar asosidagi elektron darslik. Dizayn va tuzilma [«Umumiy fizika»](https://github.com/Dadaxon82/Umumiy-fizika) elektron darsligi asosida.

Sayt (GitHub Pages yoqilgach): https://dadaxon82.github.io/7-Fizika/

## Tarkibi

| Bo‘lim | Fayllar |
|---|---|
| Bosh sahifa: boblar, mavzular, laboratoriya ishlari, 68 soatlik yillik reja | `index.html` |
| 40 ta mavzu, 4 bob (kinematika; dinamika; tortishish va ishqalanish; saqlanish qonunlari). Har bir sahifa: maqsad, tayanch tushunchalar, muammoli savol, nazariya, kundalik hayotda, ishlangan misollar, interaktiv model, tipik xatolar, test, uyga vazifa, o‘qituvchi uchun 5E dars rejasi | `mavzu1.html` … `mavzu40.html` |
| Laboratoriyaga kirish: o‘lchash, xatolik, jadval va grafik, hisobot, xavfsizlik | `laboratoriya.html` |
| 5 ta laboratoriya ishi: maqsad, jihozlar, gipoteza, tartib, jadval, hisoblash, virtual tajriba, xulosa, baholash mezonlari | `lab1.html` … `lab5.html` |
| Annotatsiya va darslik tuzilishi | `annotatsiya.html` |
| Xalqaro standartlar (NGSS, Cambridge Lower Secondary Science, PISA) va mavzular matritsasi | `standartlar.html` |

## Sahifalarni yaratish

Barcha HTML sahifalar generator orqali yaratiladi — HTML ni qo‘lda tahrirlamang:

```
python3 gen/build.py .
```

- `gen/mavzular.py` — boblar, mavzular, laboratoriya ishlari, standartlar va yillik reja (mazmun shu yerga qo‘shiladi)
- `gen/build.py` — sahifa shablonlari
- `gen/common.py` — sarlavha, menyu, footer, umumiy bloklar
- `css/`, `js/`, `vendor/` — «Umumiy fizika» darsligidan olingan dizayn, ovozli o‘qish, KaTeX va shriftlar

## Litsenziya

Mazmun — CC BY-NC-SA 4.0, kod — MIT. Batafsil: `LICENSE`, `LICENSE-CODE`.
