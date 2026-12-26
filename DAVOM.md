# Cheklovlar va keyingi ishlar

Halol holat: darslik 8 bob va 31 bo‘limning hammasini qamraydi, lekin quyidagilar hali to‘liq emas.

1. **Topshiriqlar qamrovi.** Har bir bo‘limdagi hisob masalalari va nazorat savollarining asosiy qismi kiritilgan (187 topshiriq, 456 band). Ba‘zi sifat savollari, guruh mashg‘ulotlari (masalan, «Sangera oroli», munozara) va faqat rasmga tayanadigan bandlar (masalan, takrorlashdagi mototsikl grafigi, prujina grafigi) loyiha yoki muhokama sifatida berilgan yoki kiritilmagan. To‘liq ro‘yxat: `MASALALAR.csv`.
2. **Kitob rasmlari** mualliflik huquqi sababli olinmagan; o‘rniga 3D modellar va so‘zli tavsif.
3. **3D modellar soddalashtirilgan**: ishqalanish va havo qarshiligi oddiy modelda, masshtablar ba’zan o‘zgartirilgan (sahnada yozilgan).
4. **Natijalar faqat brauzerda saqlanadi**; o‘qituvchi paneli (sinf bo‘yicha yig‘ma) yo‘q.
5. **To‘liq sahifa o‘qilishi** 93 sahifadan 5 tasida asosiy ombordagi tayyor MP3 bilan (mavzu-1-1, 1-2, 1-3, mashq-1-1, 1-2). Qolganlari uchun MP3 alohida omborlarda: `7-fizika-ovoz-uz`, `-ru`, `-en` (Pages chegarasi 1 GB bo‘lgani uchun). Ular ochiq qilinib, GitHub Pages yoqilgach, har birida «Ovoz yaratish» ishi ishga tushiriladi (`tools/ovoz.py audio --yangi --til=… --bob=…`). Fayl bo‘lmasa, sayt qurilma ovoziga o‘tadi.
6. **BSB**: 8 bobning har birida `bsb-N.html` (mazmun: `gen/bsb_a.py`, `gen/bsb_b.py`; tuzilishi `gen/bsb.py`; `js/bsb.js`). 8 test + 3 bosqichli masala = 20 ball, ochiq topshiriq o‘z-o‘zini baholashda. Mualliflik ishi, rasmiy variant emas. Ovozi boshqa sahifalar kabi alohida omborlarda yaratiladi.
7. **1-bob mustaqil tajribasi** masalalar sahifasida ochiladi: `tajriba-1-1 … 1-3.html` (`js/model-1-m.js` oxirida). Mavzu sahifalarida 3D model ostida unga bitta havola bor (administrator ruxsati bilan); mashq va model sahifalariga tegilmagan.
7. Muallif va taqrizchilar ma’lumotlari (annotatsiya sahifasi) tasdiqlanishi kerak.
8. Haqiqiy o‘quvchilar bilan sinov (foydalanish qulayligi, vaqt) hali o‘tkazilmagan.
