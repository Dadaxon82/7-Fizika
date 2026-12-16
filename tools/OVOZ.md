# Ovozni yaratish

## 0. Asosiy yo‘l: kalitsiz, Umumiy-fizika dagidek (Microsoft Edge ovozi)

Umumiy-fizika saytidagi ovoz bilan bir xil: Microsoft Edge brauzerining «Ovoz chiqarib o‘qish» neyron ovozlari,
`edge-tts` kutubxonasi orqali, GitHub Actions da. Kalit, Azure hisobi va pul kerak emas.
Erkak ovozlar: uz-UZ-SardorNeural (Umumiy-fizika dagi ovozning o‘zi), ru-RU-DmitryNeural, en-GB-RyanNeural.

- `main` ga matn o‘zgarishi tushganda (`i18n/**`, `tools/ovoz.py`) «Ovoz yaratish» workflow i o‘zi ishga tushadi,
  faqat o‘zgargan bo‘laklarning MP3 ini yaratadi, commit qiladi va saytni qayta yig‘diradi.
- Qo‘lda: Actions → «Ovoz yaratish» → Run workflow (audio, m).
- Kompyuterda: `pip install edge-tts beautifulsoup4`, ffmpeg, so‘ng `python3 tools/ovoz.py audio --jins m`.

Shartlar (ochiq aytamiz): bu Microsoft ning rasmiy API si emas — Edge brauzeri ishlatadigan bepul xizmat.
Microsoft uni istalgan payt cheklashi yoki o‘zgartirishi mumkin; SSML yo‘q, ya’ni formuladan keyingi aniq pauza
va harfma-harf o‘qish (⟦V⟧) qo‘llanmaydi — matn oddiy gap sifatida o‘qiladi. Ishlamay qolsa yoki rasmiy yo‘l kerak bo‘lsa,
quyidagi Azure kalitini qo‘shing: sirlar bo‘lsa skript Azure ni o‘zi tanlaydi (`OVOZ_ENGINE=edge|azure` bilan majburlash mumkin).
MP3 hali yaratilmagan bo‘lsa sayt qurilmaning shu tildagi ovozi bilan o‘qiydi.

# Ixtiyoriy: Azure kaliti

## 1. Kalit olish (bir marta)

1. https://portal.azure.com ga kiring (Microsoft hisobi; Azure obunasi kerak, bepul obuna ham bo‘ladi).
2. **Create a resource** → «Speech» deb qidiring → **Speech** (Azure AI services) → **Create**.
3. Maydonlar:
   - *Region* — masalan `westeurope` (yozib oling, bu `AZURE_SPEECH_REGION`).
   - *Pricing tier* — **Free F0** (oyiga 0,5 mln belgigacha neyron ovoz bepul) yoki **Standard S0** (pullik; narxni
     https://azure.microsoft.com/pricing/details/speech/ sahifasida tekshiring).
4. **Review + create** → **Create**. Resurs ochilgach: **Keys and Endpoint** → **KEY 1** ni nusxalang (bu `AZURE_SPEECH_KEY`).

Hajm: 1.1-mavzu pilot ≈ 90 ming belgi (uch til). Butun darslik ≈ 2 mln belgi — F0 ning bir oylik chegarasidan katta,
shuning uchun yo boblar bo‘yicha bir necha oyda, yo S0 tarifida yaratiladi.

## 2. Eng oson yo‘l: GitHub orqali (kompyuterga hech narsa o‘rnatilmaydi)

1. Repoda **Settings → Secrets and variables → Actions → New repository secret**:
   `AZURE_SPEECH_KEY` (KEY 1) va `AZURE_SPEECH_REGION` (masalan, `westeurope`) qo‘shing.
2. **Actions → «Ovoz yaratish» → Run workflow**:
   - avval `buyruq = namuna`: `audio/namuna/` ga har til uchun ayol va erkak ovoz namunasi tushadi, tinglab jinsni tanlang;
   - so‘ng `buyruq = audio`, `jins = m` (tanlangan: erkak ovoz — Sardor, Dmitry, Ryan): barcha to‘liq tarjima qilingan sahifalar uchun MP3 yaratiladi.
3. Workflow MP3 va manifestlarni o‘zi commit qiladi, GitHub Pages saytni yangilaydi.

Kalit faqat GitHub sirlarida turadi: repoga, saytga va jurnalga chiqmaydi.

## 2a. Kompyuterda ishga tushirish: kalitni saqlash (repoga TUSHMAYDI)

Loyiha papkasida `.env` fayli yarating (u `.gitignore` da, git uni ko‘rmaydi):

```
AZURE_SPEECH_KEY=bu-yerga-kalit
AZURE_SPEECH_REGION=westeurope
```

Yoki terminalda: `export AZURE_SPEECH_KEY=...` va `export AZURE_SPEECH_REGION=...`.
Kalitni hech qachon HTML, JS, commit yoki chatga yozmang.

## 3. Ishga tushirish

```
python3 gen/build.py .                 # sayt va tarjima fayllari
python3 tools/ovoz.py test             # ovoz matni qoidalarini tekshirish
python3 tools/ovoz.py ovozlar          # Azure dagi uz-UZ / ru-RU / en-GB ovozlari (nomlar to‘g‘rimi)
python3 tools/ovoz.py namuna           # audio/namuna/{uz,ru,en}-{f,m}.mp3 — ~30 soniyalik namunalar
python3 tools/ovoz.py matn             # voice/<sahifa>.<til>.json (ovoz matni)
python3 tools/ovoz.py audio --jins f   # MP3 + manifest (f — ayol, m — erkak; tanlangan jins butun loyihada bitta)
```

`audio` buyrug‘i faqat matni o‘zgargan bo‘laklarni qayta yaratadi (manifestdagi xesh bo‘yicha).
Fayllar: `audio/<sahifa>/<til>/<bo‘lak>.mp3`, mono, 48 kbit/s, ovoz balandligi ≈ −16 LUFS (ffmpeg kerak).
So‘ng `git add audio voice` va commit.

## Ovozlar

| Til | Ayol | Erkak |
|---|---|---|
| O‘zbek | uz-UZ-MadinaNeural | uz-UZ-SardorNeural |
| Rus | ru-RU-SvetlanaNeural | ru-RU-DmitryNeural |
| Ingliz (Britaniya) | en-GB-SoniaNeural | en-GB-RyanNeural |

Nomlar ochiq ro‘yxatlarda bor (masalan, json2video.com dagi Azure ovozlari ro‘yxati); `ovozlar` buyrug‘i ularni kalit bilan Azure ning jonli ro‘yxatiga solishtiradi,
`audio` esa nom topilmasa ishlamaydi. Microsoft qoidasiga ko‘ra sun’iy ovoz ekanligi ochiq aytiladi — pleyerda shu yozuv bor.

## Kalit bo‘lmaganda

Pleyer qurilmaning shu tildagi ovozidan foydalanadi va nomida «Natural», «Neural» yoki «Online» bo‘lgan ovozni afzal ko‘radi.
Microsoft Edge brauzerida o‘zbek, rus va ingliz tillari uchun shunday tabiiy (onlayn) ovozlar bor, shuning uchun Edge da sahifa
MP3 siz ham tabiiy ovozda o‘qiladi. Chrome va Safari da o‘zbek ovozi odatda yo‘q.
