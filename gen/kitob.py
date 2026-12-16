"""Darslik ma'lumotlari uchun qisqa konstruktorlar.

Manba (foydalanuvchi bergan nashr, boshqa nashr bilan aralashtirilmaydi):
  D — «Fizika. 7-sinf. Darslik» (David Sang, Mike Follows, Sheila Tarpey, Kusharbay Suyarov;
      Cambridge University Press & Assessment, o‘zbekcha mahalliylashtirilgan nashr, 2023), 208 bet.
  M — «Fizika. 7-sinf. Mashq kitobi» (David Sang, Darrell Hamilton; o‘zbekcha nashr, 2023), 96 bet.
Matnlar o‘z so‘zlarimiz bilan yozilgan; masalalarning sharti, sonlari va birliklari saqlangan, bet ko‘rsatilgan.

Identifikatorlar: F7-B01-M02 (bob, mavzu), F7-B01-M02-R1 (reja bandi), F7-B01-M02-T03 (topshiriq), F7-L03 (laboratoriya).
"""

TOL = 0.02  # javobni tekshirishda nisbiy ruxsat (±2 %)


def R(t, sc, p, ctl, q, tx, baj, kuz, tush, xato, yangi):
    """Reja bandi — 7 qadam: Qiziqtir, Taxmin qildir, Bajartir, Kuzattir, Tushuntir, Xatoni tekshirtir, Yangi vaziyatda qo‘llat.
    tx = (savol, [variantlar], to‘g‘ri_indeks, izoh); xato = (fikr, to‘g‘rimi(bool), izoh);
    yangi = (savol, javob_soni, birlik, yechim) — javob soni None bo‘lsa, namuna javob ko‘rsatiladi."""
    return dict(t=t, sc=sc, p=p, ctl=ctl, q=q, tx=tx, baj=baj, kuz=kuz, tush=tush, xato=xato, yangi=yangi)


def T(n, title, bet, wb, savol, out, terms, formula, th, reja, quiz, uy=""):
    """Mavzu (darslik bo‘limi). n — darslikdagi raqam ("2.1"), bet — darslik beti, wb — mashq kitobidagi mos mashqlar."""
    assert 2 <= len(out) <= 3, n
    assert 3 <= len(reja) <= 5, n
    return dict(n=n, title=title, bet=bet, wb=wb, savol=savol, out=out, terms=terms, formula=formula, th=th, reja=reja, quiz=quiz, uy=uy)


def Y(b, t, f, q, si=None, ifo=None, tek=None, g=None):
    """Yechim (8 bosqichga yoyiladi): b — berilgan, t — topish kerak, f — formula, q — sonlarni qo‘yish va hisob,
    si — birliklarni SI ga keltirish, ifo — noma'lumni ifodalash, tek — tekshiruv, g — 1-yordam (g‘oya)."""
    return dict(b=b, t=t, f=f, q=q, si=si, ifo=ifo, tek=tek, g=g)


def S(l, q, ans=None, sol=None, model=None, tol=TOL, aniq=None):
    """Topshiriqning bandi. ans — (son, birlik) yoki ularning ro‘yxati (bir nechta javob); model — sifat javob namunasi.
    aniq=True — aniq javobli savol (birlik o‘tkazish, sanoq, ta’rifiy qiymat): faqat aniq son qabul qilinadi (tol = 0);
    aniq=False — taqribiy (o‘lchash, yaxlitlash): ±tol; None — hali turi belgilanmagan (eski ±2 % qoidasi)."""
    if ans is not None and not isinstance(ans, list):
        ans = [ans]
    return dict(l=l, q=q, ans=ans, sol=sol, model=model, tol=0 if aniq else tol, aniq=aniq)


def Q(src, ref, bet, topic, daraja, cond, subs, tur="hisob", fig=None, extra=False):
    """Topshiriq. src: 'M' (mashq kitobi) | 'D' (darslik); ref — kitobdagi raqami ("2.1-mashq, 2" yoki "3-savol");
    daraja: Diqqat | Amaliy | Murakkab | Namuna | Savol | Nazorat; tur: hisob | sifat | grafik | tajriba;
    fig — kitobdagi rasm/grafikka tayanadigan bo‘lsa, rasm nomi (shart rasmni o‘z so‘zimiz bilan tasvirlaydi);
    extra=True — kitobda yo‘q, «Qo‘shimcha mashq»."""
    return dict(src=src, ref=ref, bet=bet, topic=topic, daraja=daraja, cond=cond, subs=subs, tur=tur, fig=fig, extra=extra)


def LAB(id, title, topic, bet, maqsad, sc, p, equip, demo, cols, rows, xulosa, savol, xavf="", ctl=None):
    """Laboratoriya ishi: «Avval kuzataman» (demo) va «O‘zim bajaraman» (mustaqil) rejimlari.
    equip = [(nomi, kerakmi, izoh)]; demo = [(parametrlar, matn)];
    cols = [(kalit, sarlavha, birlik, tur, qo‘shimcha)] — tur: set (beriladi), read (asbobdan o‘qiladi: qo‘shimcha = absolyut ruxsat),
           calc (hisoblanadi: qo‘shimcha = JS ifoda, qatordagi kalitlar bilan);
    rows = [parametrlar] — qiymat [min, max, qadam] bo‘lsa, har urinishda tasodifiy tanlanadi."""
    return dict(id=id, title=title, topic=topic, bet=bet, maqsad=maqsad, sc=sc, p=p, equip=equip, demo=demo, cols=cols, rows=rows, xulosa=xulosa, savol=savol, xavf=xavf, ctl=ctl)
