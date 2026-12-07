---
id: "church-arithmetic"
title: "Сложение и умножение нумералов Черча"
question: "Числа Черча: сложение и умножение."
category: "λ-исчисление"
source: "Lambda Calculus, слайды 33–34. Конспект НГУ, билет 12, вопрос 2 · билет со с. 71."
summary: "Сложение и умножение через композицию итераций функций."
relations: [{"target":"church-numerals","type":"prerequisite"}]
---
## Основной ответ {#overview}

*Источник: Lambda Calculus, слайды 33–34.*

Напомним определение числа Черча:

$$
\overline n=\lambda fx.f^n(x).
$$

## Сложение {#section-1}

Комбинатор сложения определяется следующим образом:

$$
\boxed{PLUS=\lambda mnfx.mf(nfx)}
$$

Его свойство:

$$
PLUS\ \overline m\ \overline n \equiv\overline{m+n}.
$$

Смысл определения: сначала применяется функция $f$ к аргументу $x$ $n$ раз, затем к полученному результату она применяется ещё $m$ раз.

По правилу β-редукции:

$$
PLUS\ \overline m\ \overline n \Rightarrow \lambda fx.\overline m f(\overline nfx).
$$

Следовательно:

$$
\lambda fx.f^m(f^n(x)) =\lambda fx.f^{m+n}(x).
$$

## Умножение {#section-2}

Комбинатор умножения:

$$
\boxed{MULT=\lambda mnfx.m(nf)x}
$$

Его свойство:

$$
MULT\ \overline m\ \overline n \equiv\overline{mn}.
$$

Здесь число $\overline n$ применяется к функции $f$, в результате чего получается функция, применяющая $f$ $n$ раз.

Затем эта функция применяется $m$ раз к $x$:

$$
MULT\ \overline m\ \overline n \Rightarrow\lambda fx.(f^n)^m(x).
$$

Следовательно:

$$
\lambda fx.f^{mn}(x).
$$

Получен нумерал Черча для произведения $mn$.

## Устный ответ {#oral}

Чтобы сложить $m$ и $n$, применяем $f$ сначала $n$, затем ещё $m$ раз. Чтобы умножить, используем итерацию из $n$ применений $f$ как один шаг и повторяем её $m$ раз. После β-редукций получаются нумералы суммы и произведения.
