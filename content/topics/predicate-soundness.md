---
id: "predicate-soundness"
title: "Корректность исчисления предикатов"
question: "Теорема о корректности для исчисления предикатов."
category: "Логика предикатов"
source: "Лавров, Максимова, ч. II, § 6, задачи 33–34. Дополнение к лекции 7, слайды 30–44. Конспект НГУ, билет 15, вопрос 3 · билет со с. 93."
summary: "Каждый формальный вывод даёт семантическое следствие."
relations: [{"target":"predicate-derivations","type":"prerequisite"},{"target":"propositional-soundness","type":"prerequisite"}]
---
## Основной ответ {#overview}

*Дополнение к лекции 7, слайды 30–44.*

## Вспомогательная лемма (о подстановке) {#section-1}

Пусть $\mathcal M$ — структура сигнатуры $\sigma$, $\varphi$ — формула, $t$ — терм и $x$ — предметная переменная.

Предположим, что $t$ свободен для подстановки вместо $x$ в $\varphi$, т.е. никакие свободные переменные терма $t$ не становятся связанными при подстановке.

Тогда для любой интерпретации $\gamma$, определённой на необходимых переменных:

$$
\boxed{ \mathcal M\models(\varphi)^x_t[\gamma] \Leftrightarrow \mathcal M\models\varphi [\gamma^x_{t^{\mathcal M}[\gamma]}] }
$$

Иными словами, синтаксическая подстановка терма вместо переменной согласуется с присваиванием этой переменной значения терма.

**Доказательство.**

Сначала индукцией по глубине терма $s$ можно показать:

$$
((s)^x_t)^{\mathcal M}[\gamma] = s^{\mathcal M} [\gamma^x_{t^{\mathcal M}[\gamma]}].
$$

Действительно, если $s=x$, то обе части равны $t^{\mathcal M}[\gamma]$. Если $s=y\neq x$, то обе части равны $\gamma(y)$.

Для сложного терма:

$$
s=f(s_1,\ldots,s_n)
$$

утверждение следует из определения значения терма и предположения индукции.

Теперь проведём индукцию по глубине формулы $\varphi$.

Для атомарных формул:

$$
\varphi=(s_1=s_2)
$$

или

$$
\varphi=p(s_1,\ldots,s_n)
$$

утверждение следует из доказанного равенства значений термов и определения отношения истинности.

Случаи логических связок непосредственно следуют из предположения индукции.

Рассмотрим случай:

$$
\varphi=Qy\psi, \qquad Q\in\{\forall,\exists\}.
$$

Если $y=x$, то подстановка не производится под этим квантором, поскольку соответствующие вхождения $x$ связаны.

Если $y\neq x$, то при наличии свободных вхождений $x$ в $\psi$ условие корректности подстановки гарантирует, что $y\notin V(t)$. Поэтому значение $t^{\mathcal M}[\gamma]$ не изменяется при изменении интерпретации переменной $y$.

Следовательно, можно применить предположение индукции к формуле $\psi$ для каждого значения $y$.

Остаётся воспользоваться определением истинности кванторной формулы.

Лемма доказана. $\square$

## Теорема (о корректности для исчисления предикатов) {#section-2}

Пусть:

$$
\varphi_1,\ldots,\varphi_n\vdash\varphi_0
$$

— выводимая секвенция исчисления предикатов $PredC_\sigma$.

Тогда:

$$
\boxed{ \{\varphi_1,\ldots,\varphi_n\} \models\varphi_0 }
$$

Или, в общем виде:

$$
\boxed{ \triangleright(\Gamma\vdash\varphi) \Rightarrow\Gamma\models\varphi }
$$

В частности:

$$
\triangleright\varphi\Rightarrow\models\varphi.
$$

## Доказательство {#proof}

Доказательство проводится индукцией по длине вывода, аналогично доказательству теоремы о корректности исчисления высказываний.

Необходимо показать, что все аксиомы семантически истинны и все правила вывода сохраняют семантическую истинность.

## Проверка аксиом {#section-4}

**Аксиома 1.**

$$
\varphi\vdash\varphi.
$$

Очевидно:

$$
\varphi\models\varphi.
$$

**Аксиома равенства.**

$$
\vdash(x=x).
$$

Пусть $\mathcal M$ — произвольная структура, а $\gamma$ — интерпретация.

По определению:

$$
x^{\mathcal M}[\gamma]=\gamma(x).
$$

Поскольку:

$$
\gamma(x)=\gamma(x),
$$

получаем:

$$
\mathcal M\models(x=x)[\gamma].
$$

Следовательно:

$$
\models(x=x).
$$

**Аксиома подстановки равных.**

$$
(x=y),(\varphi)^z_x \vdash(\varphi)^z_y.
$$

Пусть:

$$
\mathcal M\models(x=y)[\gamma]
$$

и

$$
\mathcal M\models(\varphi)^z_x[\gamma].
$$

Из первого условия:

$$
\gamma(x)=\gamma(y).
$$

По лемме о подстановке:

$$
\mathcal M\models \varphi[\gamma^z_{\gamma(x)}].
$$

Но поскольку:

$$
\gamma(x)=\gamma(y),
$$

имеем:

$$
\gamma^z_{\gamma(x)} =\gamma^z_{\gamma(y)}.
$$

Следовательно:

$$
\mathcal M\models \varphi[\gamma^z_{\gamma(y)}].
$$

Снова применяя лемму о подстановке, получаем:

$$
\mathcal M\models(\varphi)^z_y[\gamma].
$$

Таким образом, аксиома семантически истинна.

## Проверка правил вывода {#section-5}

Правила вывода, относящиеся к логическим связкам $\land,\lor,\to,\neg$, проверяются аналогично соответствующим правилам исчисления высказываний.

Рассмотрим правила вывода для кванторов, приведённые на слайде 32 лекции 7.

## Правило введения квантора всеобщности {#section-6}

$$
\frac{\Gamma\vdash\varphi} {\Gamma\vdash\forall x\varphi}, \qquad x\notin FV(\Gamma).
$$

Пусть:

$$
\Gamma\models\varphi.
$$

Возьмём произвольную структуру $\mathcal M$ и интерпретацию $\gamma$, для которой:

$$
\mathcal M\models\Gamma[\gamma].
$$

Поскольку:

$$
x\notin FV(\Gamma),
$$

по лемме о зависимости истинности формулы от свободных переменных для любого $a\in M$:

$$
\mathcal M\models\Gamma[\gamma_a^x].
$$

По предположению:

$$
\mathcal M\models\varphi[\gamma_a^x].
$$

Это выполняется для любого $a\in M$, следовательно:

$$
\forall a\in M\ \mathcal M\models\varphi[\gamma_a^x].
$$

По определению квантора всеобщности:

$$
\mathcal M\models\forall x\varphi[\gamma].
$$

Следовательно:

$$
\Gamma\models\forall x\varphi.
$$

## Правило устранения квантора всеобщности в посылках {#section-7}

$$
\frac{\Gamma,(\varphi)^x_t\vdash\psi} {\Gamma,\forall x\varphi\vdash\psi}.
$$

Пусть:

$$
\Gamma,(\varphi)^x_t\models\psi.
$$

Рассмотрим произвольную структуру $\mathcal M$ и интерпретацию $\gamma$, для которой:

$$
\mathcal M\models\Gamma[\gamma],
$$

$$
\mathcal M\models\forall x\varphi[\gamma].
$$

По определению квантора всеобщности:

$$
\forall a\in M\ \mathcal M\models\varphi[\gamma_a^x].
$$

В частности, это выполняется для элемента:

$$
a=t^{\mathcal M}[\gamma].
$$

Тогда по лемме о подстановке:

$$
\mathcal M\models(\varphi)^x_t[\gamma].
$$

Поскольку по предположению:

$$
\Gamma,(\varphi)^x_t\models\psi,
$$

получаем:

$$
\mathcal M\models\psi[\gamma].
$$

Следовательно:

$$
\Gamma,\forall x\varphi\models\psi.
$$

## Правило введения квантора существования {#section-8}

$$
\frac{\Gamma\vdash(\varphi)^x_t} {\Gamma\vdash\exists x\varphi}.
$$

Пусть:

$$
\Gamma\models(\varphi)^x_t.
$$

Возьмём произвольную структуру $\mathcal M$ и интерпретацию $\gamma$, при которой:

$$
\mathcal M\models\Gamma[\gamma].
$$

Тогда:

$$
\mathcal M\models(\varphi)^x_t[\gamma].
$$

По лемме о подстановке:

$$
\mathcal M\models \varphi[\gamma^x_{t^{\mathcal M}[\gamma]}].
$$

Следовательно, существует некоторый элемент:

$$
a=t^{\mathcal M}[\gamma]\in M,
$$

для которого:

$$
\mathcal M\models\varphi[\gamma_a^x].
$$

По определению квантора существования:

$$
\mathcal M\models\exists x\varphi[\gamma].
$$

Значит:

$$
\Gamma\models\exists x\varphi.
$$

## Правило устранения квантора существования в посылках {#section-9}

$$
\frac{\Gamma,\varphi\vdash\psi} {\Gamma,\exists x\varphi\vdash\psi}, \qquad x\notin FV(\Gamma,\psi).
$$

Пусть:

$$
\Gamma,\varphi\models\psi.
$$

Возьмём произвольную структуру $\mathcal M$ и интерпретацию $\gamma$, для которой:

$$
\mathcal M\models\Gamma[\gamma],
$$

$$
\mathcal M\models\exists x\varphi[\gamma].
$$

По определению квантора существования имеется некоторый элемент $a\in M$, для которого:

$$
\mathcal M\models\varphi[\gamma_a^x].
$$

Поскольку:

$$
x\notin FV(\Gamma),
$$

по лемме о свободных переменных:

$$
\mathcal M\models\Gamma[\gamma_a^x].
$$

Тогда по предположению:

$$
\mathcal M\models\psi[\gamma_a^x].
$$

Но:

$$
x\notin FV(\psi).
$$

Следовательно, снова по лемме о свободных переменных:

$$
\mathcal M\models\psi[\gamma].
$$

Значит:

$$
\Gamma,\exists x\varphi\models\psi.
$$

## Завершение доказательства {#section-10}

Поскольку все аксиомы семантически истинны и все правила вывода сохраняют истинность секвенций, индукцией по длине линейного доказательства получаем, что любая выводимая секвенция семантически истинна.

Следовательно:

$$
\triangleright(\Gamma\vdash\varphi) \Rightarrow\Gamma\models\varphi.
$$

Теорема доказана. $\square$

*Внешний источник: стандартная теорема о корректности классического исчисления предикатов. В данном доказательстве проверены именно кванторные правила из лекции 7.*

**Литература к вопросу.** [Stanford Encyclopedia of Philosophy. Classical Logic](https://plato.stanford.edu/entries/logic-classical/) · [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg)

## Устный ответ {#oral}

Каждый формальный вывод даёт семантическое следствие. Доказательство проверяет истинность аксиом и сохранение истинности каждым правилом вывода. Для кванторов существенны корректность подстановки и ограничения на свободные переменные.
