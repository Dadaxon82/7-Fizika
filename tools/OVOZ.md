# Ovozni yaratish: Azure kaliti va ishga tushirish

Ovoz matnlari, pleyer va skript tayyor. MP3 fayllarni yaratish uchun Microsoft Azure AI Speech kaliti kerak.
Kalit bo‘lmasa sayt qurilmaning shu tildagi ovozi bilan o‘qiydi (agar qurilmada bunday ovoz bo‘lsa).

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

## 2. Kalitni saqlash (repoga TUSHMAYDI)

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

Nomlar rasmiy ro‘yxatdan hali tekshirilmagan: `ovozlar` buyrug‘i ularni Azure ro‘yxati bilan solishtiradi,
`audio` esa nom topilmasa ishlamaydi. Microsoft qoidasiga ko‘ra sun’iy ovoz ekanligi ochiq aytiladi — pleyerda shu yozuv bor.
