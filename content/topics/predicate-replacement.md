---
id: "predicate-replacement"
title: "Эквивалентность и замена в логике предикатов"
question: "Семантическая эквивалентность в исчислении предикатов, теорема о замене."
category: "Логика предикатов"
source: "лекция 7, слайды 28–29. Конспект НГУ, билет 13, вопрос 3 · билет со с. 77."
summary: "Семантически эквивалентные формулы имеют одинаковую истинность во всех структурах и при всех оценках переменных."
relations: [{"target":"predicate-semantics","type":"prerequisite"}]
---
## Основной ответ {#overview}

*Источник: лекция 7, слайды 28–29.*

Формулы $\varphi(\bar x)$ и $\psi(\bar x)$ сигнатуры $\sigma$ называются семантически эквивалентными, если для любой структуры $\mathcal M$ данной сигнатуры и любого кортежа $\bar a\in M^n$:

$$
\mathcal M\models\varphi(\bar a) \Leftrightarrow \mathcal M\models\psi(\bar a).
$$

Обозначение:

$$
\boxed{\varphi\sim\psi}
$$

Вводится обозначение:

$$
\varphi\leftrightarrow\psi \overset{def}{=} (\varphi\to\psi)\land(\psi\to\varphi).
$$

## Утверждение {#section-1}

Для любых формул $\varphi(\bar x)$, $\psi(\bar x)$:

$$
\varphi\sim\psi
$$

$$
\Leftrightarrow \models\forall x_1\ldots\forall x_n (\varphi\leftrightarrow\psi).
$$

Отношение семантической эквивалентности является отношением эквивалентности.

Оно рефлексивно, симметрично и транзитивно.

*Лекция 7 содержит определение эквивалентности. Теорема о замене ниже получена по аналогии с пропозициональной теоремой из лекции 5.*

## Лемма (эквивалентность и кванторы) {#section-2}

Пусть $\varphi\sim\psi$. Тогда для любой предметной переменной $x$:

$$
\boxed{\forall x\varphi\sim\forall x\psi}
$$

и

$$
\boxed{\exists x\varphi\sim\exists x\psi}
$$

**Доказательство.**

Пусть $\mathcal M$ — произвольная структура сигнатуры $\sigma$, а $\gamma$ — произвольная интерпретация свободных переменных рассматриваемых формул.

Тогда:

$$
\begin{aligned} \mathcal M\models\forall x\varphi[\gamma] &\overset{def}{\Leftrightarrow} \forall a\in M\ \mathcal M\models\varphi[\gamma_a^x]\\ &\overset{\varphi\sim\psi}{\Leftrightarrow} \forall a\in M\ \mathcal M\models\psi[\gamma_a^x]\\ &\overset{def}{\Leftrightarrow} \mathcal M\models\forall x\psi[\gamma]. \end{aligned}
$$

Следовательно:

$$
\forall x\varphi\sim\forall x\psi.
$$

Аналогично:

$$
\begin{aligned} \mathcal M\models\exists x\varphi[\gamma] &\Leftrightarrow \exists a\in M\ \mathcal M\models\varphi[\gamma_a^x]\\ &\Leftrightarrow \exists a\in M\ \mathcal M\models\psi[\gamma_a^x]\\ &\Leftrightarrow \mathcal M\models\exists x\psi[\gamma]. \end{aligned}
$$

Следовательно:

$$
\exists x\varphi\sim\exists x\psi.
$$

Лемма доказана. $\square$

## Теорема (о замене — семантическая версия) {#section-3}

Пусть $\varphi$ — формула сигнатуры $\sigma$, $\psi$ — её подформула и:

$$
\psi\sim\psi'.
$$

Пусть $\varphi'$ получена из $\varphi$ заменой некоторого вхождения подформулы $\psi$ на $\psi'$.

Тогда:

$$
\boxed{\varphi\sim\varphi'}
$$

## Доказательство {#proof}

Доказательство проводится аналогично доказательству теоремы о замене для логики высказываний из лекции 5.

Индукция по разности глубин:

$$
n=d(\varphi)-d(\psi).
$$

База индукции: $n=0$.

Тогда $\varphi=\psi$, а $\varphi'=\psi'$. Утверждение выполняется по условию.

Шаг индукции. Пусть утверждение теоремы верно для всех разностей глубин, не превосходящих $n$.

Рассмотрим случай:

$$
d(\varphi)-d(\psi)=n+1.
$$

Возможны следующие варианты построения формулы $\varphi$:

$$
\varphi=\neg\chi;
$$

$$
\varphi=(\chi_1\land\chi_2);
$$

$$
\varphi=(\chi_1\lor\chi_2);
$$

$$
\varphi=(\chi_1\to\chi_2);
$$

$$
\varphi=\forall x\chi;
$$

$$
\varphi=\exists x\chi.
$$

Первые четыре случая доказываются так же, как в теореме о замене для логики высказываний.

Рассмотрим случаи с кванторами.

Пусть:

$$
\varphi=\forall x\chi.
$$

Поскольку $\psi$ является собственной подформулой $\varphi$, она является подформулой $\chi$.

При этом:

$$
d(\chi)-d(\psi)=n.
$$

Пусть $\chi'$ получена из $\chi$ заменой рассматриваемого вхождения $\psi$ на $\psi'$.

По предположению индукции:

$$
\chi\sim\chi'.
$$

По предыдущей лемме:

$$
\forall x\chi\sim\forall x\chi'.
$$

Следовательно:

$$
\varphi\sim\varphi'.
$$

Случай $\varphi=\exists x\chi$ доказывается аналогично.

Таким образом, во всех случаях выполняется:

$$
\varphi\sim\varphi'.
$$

Теорема доказана. $\square$

**Литература к вопросу.** [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg) · [П. Е. Алаев, Л. Л. Максимова. Математическая логика](https://e-lib.nsu.ru/doc/info?key=RU%5CNSU%5Celcopy%5C2857)

## Устный ответ {#oral}

Семантически эквивалентные формулы имеют одинаковую истинность во всех структурах и при всех оценках переменных. Замена эквивалентной подформулы сохраняет значение всей формулы. Это доказывается индукцией по формуле, а для квантора равенство проверяется при каждом значении связанной переменной.
