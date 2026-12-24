---
id: "syntactic-equivalence"
title: "Синтаксическая и семантическая эквивалентность"
question: "Синтаксическая эквивалентность формул, ее согласованность с семантической. эквивалентностью."
category: "Логика высказываний"
source: "Лекция 10, слайды 2–4. Лекция 10, слайд 29. Конспект НГУ, билет 20, вопрос 2 · билет со с. 129."
summary: "Синтаксическая эквивалентность выражается взаимной выводимостью формул."
relations: [{"target":"propositional-completeness","type":"prerequisite"},{"target":"propositional-soundness","type":"prerequisite"}]
---
## Определение синтаксической эквивалентности {#section-1}

Пусть $\varphi,\psi$ — формулы логики высказываний.

Формулы $\varphi$ и $\psi$ называются синтаксически эквивалентными, если выводимы обе секвенции:

$$
\varphi\vdash\psi
$$

и

$$
\psi\vdash\varphi.
$$

Будем обозначать синтаксическую эквивалентность как:

$$
\boxed{ \varphi\equiv\psi \Leftrightarrow \triangleright(\varphi\vdash\psi) \land \triangleright(\psi\vdash\varphi) }
$$

## Лемма {#section-2}

Для любых формул $\varphi,\psi$:

$$
\varphi\equiv\psi \Leftrightarrow \triangleright((\varphi\to\psi)\land(\psi\to\varphi)).
$$

**Доказательство.**

Докажем две импликации.

Пусть $\varphi\equiv\psi$.

Тогда по определению выводимы секвенции:

$$
\varphi\vdash\psi,\qquad \psi\vdash\varphi.
$$

По правилу введения импликации выводимы:

$$
\vdash(\varphi\to\psi),
$$

$$
\vdash(\psi\to\varphi).
$$

По правилу введения конъюнкции:

$$
\vdash((\varphi\to\psi)\land(\psi\to\varphi)).
$$

Обратно, пусть выводима секвенция:

$$
\vdash((\varphi\to\psi)\land(\psi\to\varphi)).
$$

По правилу устранения конъюнкции выводимы:

$$
\vdash(\varphi\to\psi), \qquad \vdash(\psi\to\varphi).
$$

По правилу усиления получаем:

$$
\varphi\vdash(\varphi\to\psi).
$$

Но также имеется аксиома:

$$
\varphi\vdash\varphi.
$$

Тогда по правилу устранения импликации:

$$
\varphi\vdash\psi.
$$

Аналогично доказывается выводимость секвенции $\psi\vdash\varphi$.

Следовательно:

$$
\varphi\equiv\psi.
$$

Лемма доказана. $\square$

## Теорема (согласованность синтаксической и семантической эквивалентностей) {#section-3}

Для любых формул $\varphi,\psi$ логики высказываний выполняется:

$$
\boxed{\varphi\equiv\psi \Leftrightarrow\varphi\sim\psi}
$$

## Доказательство {#proof}

Докажем две импликации.

**Импликация** $\Rightarrow$**.**

Пусть:

$$
\varphi\equiv\psi.
$$

По определению синтаксической эквивалентности:

$$
\triangleright(\varphi\vdash\psi),
$$

$$
\triangleright(\psi\vdash\varphi).
$$

Тогда по теореме о корректности:

$$
\varphi\models\psi,\qquad \psi\models\varphi.
$$

Пусть $\gamma$ — произвольная интерпретация.

Из первого семантического следования:

$$
\gamma(\varphi)=1 \Rightarrow\gamma(\psi)=1.
$$

Из второго:

$$
\gamma(\psi)=1 \Rightarrow\gamma(\varphi)=1.
$$

Следовательно:

$$
\gamma(\varphi)=1 \Leftrightarrow\gamma(\psi)=1.
$$

Поскольку обе формулы принимают значения из множества $\{0,1\}$:

$$
\gamma(\varphi)=\gamma(\psi).
$$

Таким образом:

$$
\varphi\sim\psi.
$$

**Импликация** $\Leftarrow$**.**

Пусть:

$$
\varphi\sim\psi.
$$

По определению семантической эквивалентности для любой интерпретации $\gamma$:

$$
\gamma(\varphi)=\gamma(\psi).
$$

Следовательно:

$$
\varphi\models\psi,\qquad \psi\models\varphi.
$$

Тогда по теореме о полноте исчисления высказываний:

$$
\triangleright(\varphi\vdash\psi),
$$

$$
\triangleright(\psi\vdash\varphi).
$$

По определению синтаксической эквивалентности:

$$
\varphi\equiv\psi.
$$

Обе импликации доказаны. $\square$

## Следствие {#section-5}

Отношение синтаксической эквивалентности является отношением эквивалентности.

**Доказательство.**

По доказанной теореме оно совпадает с отношением семантической эквивалентности, которое рефлексивно, симметрично и транзитивно.

$\square$

## Следствие (синтаксическая теорема о замене) {#section-6}

Пусть $\psi$ — подформула формулы $\varphi$ и:

$$
\psi\equiv\psi'.
$$

Если $\varphi'$ получена заменой некоторого вхождения $\psi$ на $\psi'$, то:

$$
\varphi\equiv\varphi'.
$$

**Доказательство.**

По теореме о согласованности:

$$
\psi\equiv\psi'\Rightarrow\psi\sim\psi'.
$$

По семантической теореме о замене из лекции 5:

$$
\varphi\sim\varphi'.
$$

Снова применяя теорему о согласованности:

$$
\varphi\equiv\varphi'.
$$

$\square$

**Литература к вопросу.** [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg) · [В. Е. Плиско. Введение в математическую логику, МГУ](https://teach-in.ru/course/introduction-to-mathematical-logic-plisko)

## Устный ответ {#oral}

Синтаксическая эквивалентность выражается взаимной выводимостью формул. Корректность переводит оба формальных вывода в семантические следствия. Полнота позволяет пройти в обратную сторону, поэтому совпадение значений и взаимная выводимость согласованы.
