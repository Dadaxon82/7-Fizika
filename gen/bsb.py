"""Bob yakunidagi BSB sahifasi: 8 ta test (1 balldan) + 3 ta bosqichli masala (4 balldan) = 20 ball, yana bitta ochiq topshiriq (o‘z-o‘zini baholash). Mazmun: gen/bsb_a.py, gen/bsb_b.py."""
import random
from matn import L
from yangi import l3
import yech, bsb_a, bsb_b

BSB = {**bsb_a.B, **bsb_b.B}


def nom(b):
    return L(f"{b}-bob bo‘yicha BSB", f"Итоговая работа по главе {b}", f"Chapter {b} summative test")


def tekshir(b, B, mavzular):
    T, M = B["TEST"], B["MASALA"]
    assert len(T) == 8 and len(M) == 3, b
    assert {t[0] for t in T} == set(mavzular) and {m[0] for m in M} | {B["OCHIQ"][0]} <= set(mavzular), (b, "mavzu qamrovi")
    for _, q, o, w in T:
        assert len(q) == len(w) == 3 and len(o) == 4 and len({str(x) for x in o}) == 4, (b, q[0])


def bolimlar(b, mavzular):
    """[(id, sarlavha, html)]; to‘g‘ri variant belgisi data-t="1": natija topshirilgandan keyin js/bsb.js ko‘rsatadi."""
    B = BSB[b]; tekshir(b, B, mavzular)
    joy = [0, 1, 2, 3] * 2; random.Random(b).shuffle(joy); q = []
    for i, ((m, s, o, w), a) in enumerate(zip(B["TEST"], joy)):
        t = [(x if isinstance(x, str) else l3(x), k == 0) for k, x in enumerate(o)]; t.insert(a, t.pop(0))
        q.append(f'<div class="q" role="group" aria-labelledby="b{b}q{i}" data-m="{m}"><p id="b{b}q{i}">{i + 1}. {l3(s)}</p>' + "".join(f'<label><input type="radio" name="b{b}-{i}"{" data-t=1" if r else ""}> <span>{x}</span></label>' for x, r in t) + f'<div class="fb"><p>{l3(w)}</p></div></div>')
    ms = []
    for i, (m, sh, s, y) in enumerate(B["MASALA"]):
        y = dict(y); sol = y.pop("_sol")
        ms.append(f'<article class="mcard bsb-m" data-m="{m}"><div class="mh"><b>{i + 9}</b></div><p class="cond">{l3(sh)}</p><p>{l3(s)}</p><div data-y=\'{yech.jat(y)}\' data-imt data-key="b:{b}:{i}"></div><details class="sol" hidden><summary>{L("Yechimni ko‘rish", "Посмотреть решение", "Show the solution")}</summary><p>{sol}</p></details></article>')
    om, os_, mez = B["OCHIQ"]
    ochiq = (f'<div class="callout"><b>12</b><span>{l3(os_)}</span></div><textarea class="mtext" rows="5" data-ochiq aria-label="Javobingiz"></textarea>'
             f'<div data-mezon hidden><p>{L("Javobingizni uchta mezon bilan solishtiring. Bu ball umumiy natijaga qo‘shilmaydi.", "Сравните ответ с тремя критериями. Эти баллы не входят в общий результат.", "Compare your answer with the three criteria. These marks are not part of the total.")}</p>'
             + "".join(f'<label class="bsb-mz"><input type="checkbox"> <span>{l3(x)}</span></label>' for x in mez) + "</div>")
    return [("test", L("Test: 8 savol, har biri 1 ball", "Тест: 8 вопросов по 1 баллу", "Test: 8 questions, 1 mark each"), f'<div class="quiz bsb">{"".join(q)}</div>'),
            ("masala", L("Masalalar: 3 ta, har biri 4 ball", "Задачи: 3, каждая 4 балла", "Problems: 3, 4 marks each"), f'<p>{L("Har bir bosqich 1 ball: berilganlar, formula, sonlarni qo‘yish, birligi bilan javob.", "За каждый шаг 1 балл: дано, формула, подстановка чисел, ответ с единицей.", "Each step is worth 1 mark: given values, formula, substitution, answer with its unit.")}</p>' + "".join(ms)),
            ("ochiq", L("Tushuntiring", "Объясните", "Explain"), ochiq),
            ("natija", L("Natija va keyingi qadam", "Результат и следующий шаг", "Result and next step"),
             f'<p>{L("Javoblar faqat topshirganingizdan keyin tekshiriladi. Topshiriqlarni muallif tuzgan, bu rasmiy variant emas.", "Ответы проверяются только после отправки. Задания авторские, это не официальный вариант.", "Your answers are checked only after you submit. The author wrote these tasks; this is not an official paper.")}</p><div class="ans-row"><button class="primary" type="button" data-top>{L("Topshirish", "Сдать работу", "Submit")}</button></div><div data-nat aria-live="polite" translate="no"></div>')]
