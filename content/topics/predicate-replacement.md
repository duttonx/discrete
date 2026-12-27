---
id: "predicate-replacement"
title: "Эквивалентность и замена в логике предикатов"
question: "Семантическая эквивалентность в исчислении предикатов, теорема о замене."
category: "Логика предикатов"
source: "Лекция 7, слайды 28–29. Лавров, Максимова (2002), ч. II, § 5, задача 17."
summary: "Семантически эквивалентные формулы имеют одинаковую истинность во всех структурах и при всех оценках переменных."
relations: [{"target":"predicate-semantics","type":"prerequisite"}]
---
## Основной ответ {#overview}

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

В лекции 7, слайд 28, определена семантическая эквивалентность. Следующая теорема — задача 17 из части II, § 5.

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

Докажем задачу 17 для одного выбранного вхождения подформулы.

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

## Устный ответ {#oral}

Семантически эквивалентные формулы имеют одинаковую истинность во всех структурах и при всех оценках переменных. Замена эквивалентной подформулы сохраняет значение всей формулы. Это доказывается индукцией по формуле, а для квантора равенство проверяется при каждом значении связанной переменной.
