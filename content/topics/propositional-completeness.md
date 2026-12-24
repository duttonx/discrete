---
id: "propositional-completeness"
title: "Полнота логики высказываний"
question: "Теорема о полноте для логики высказываний."
category: "Логика высказываний"
source: "Лекция 10, слайды 25–28. Конспект НГУ, билет 4, вопрос 3 · билет со с. 26."
summary: "Каждая семантически истинная формула выводима."
relations: [{"target":"propositional-formulas","type":"prerequisite"},{"target":"propositional-derivations","type":"prerequisite"}]
---
## Теорема (о полноте) {#section-1}

Если формула $\varphi$ семантически следует из $\Gamma$, то секвенция $\Gamma\vdash\varphi$ выводима в исчислении высказываний:

$$
\boxed{\Gamma\models\varphi \Rightarrow\triangleright(\Gamma\vdash\varphi)}
$$

В частности, любая тавтология выводима:

$$
\boxed{\models\varphi \Rightarrow\triangleright\varphi}
$$

Для доказательства нам понадобятся две вспомогательные леммы.

## Лемма 1 (о разборе случаев) {#section-2}

Следующее правило вывода является допустимым:

$$
\boxed{ \frac{\Gamma,v\vdash\varphi\qquad \Gamma,\neg v\vdash\varphi} {\Gamma\vdash\varphi} }
$$

**Доказательство.**

Прежде всего, покажем выводимость закона исключённого третьего:

$$
\triangleright\ \vdash(v\lor\neg v).
$$

Обозначим:

$$
\chi=v\lor\neg v.
$$

Из аксиомы $v\vdash v$ по правилу введения дизъюнкции и усиления получаем:

$$
\neg\chi,v\vdash\chi.
$$

Но по аксиоме и усилению:

$$
\neg\chi,v\vdash\neg\chi.
$$

Тогда по правилу введения противоречия:

$$
\neg\chi,v\vdash\bot.
$$

По правилу введения отрицания:

$$
\neg\chi\vdash\neg v.
$$

По правилу введения дизъюнкции:

$$
\neg\chi\vdash v\lor\neg v,
$$

т.е.

$$
\neg\chi\vdash\chi.
$$

Поскольку также выводима секвенция $\neg\chi\vdash\neg\chi$, получаем:

$$
\neg\chi\vdash\bot.
$$

Применяя классическое правило устранения отрицания:

$$
\vdash\chi,
$$

или:

$$
\vdash v\lor\neg v.
$$

Теперь рассмотрим вывод:

$$
\frac{ \Gamma,v\vdash\varphi \qquad \Gamma,\neg v\vdash\varphi \qquad \Gamma\vdash(v\lor\neg v)} {\Gamma\vdash\varphi}
$$

По правилу устранения дизъюнкции получаем искомую секвенцию. $\square$

## Лемма 2 (о выводимости при фиксированной интерпретации) {#section-3}

Пусть $\varphi$ — формула, причём:

$$
V(\varphi)\subseteq\{v_1,\ldots,v_n\},
$$

а $\gamma$ — некоторая интерпретация переменных $v_1,\ldots,v_n$.

Для каждой переменной определим формулу:

$$
v_i^\gamma\rightleftharpoons \begin{cases} v_i,&\gamma(v_i)=1,\\ \neg v_i,&\gamma(v_i)=0. \end{cases}
$$

Обозначим:

$$
\Gamma_\gamma= v_1^\gamma,\ldots,v_n^\gamma.
$$

Тогда:

$$
\gamma(\varphi)=1 \Rightarrow \triangleright(\Gamma_\gamma\vdash\varphi);
$$

$$
\gamma(\varphi)=0 \Rightarrow \triangleright(\Gamma_\gamma\vdash\neg\varphi).
$$

## Доказательство леммы 2 {#proof}

Индукция по глубине формулы $\varphi$.

**База индукции.** Пусть $d(\varphi)=0$.

Тогда $\varphi$ является атомарной формулой.

Если $\varphi=v_i$, то имеет место один из двух вариантов:

- $\gamma(v_i)=1$. Тогда $v_i$ входит в $\Gamma_\gamma$, поэтому секвенция $\Gamma_\gamma\vdash v_i$ выводится из аксиомы с помощью усиления и перестановки.
- $\gamma(v_i)=0$. Тогда в $\Gamma_\gamma$ входит $\neg v_i$, поэтому выводима секвенция $\Gamma_\gamma\vdash\neg v_i$.

Случай константы $\top$ следует из аксиомы $\vdash\top$. Для $\bot$ получаем $\vdash\neg\bot$ из аксиомы $\bot\vdash\bot$ по правилу введения отрицания.

**Шаг индукции.** Пусть утверждение леммы верно для всех формул глубины не более $n$, и $d(\varphi)=n+1$.

Рассмотрим возможные варианты построения формулы $\varphi$.

**Вариант 1.** $\varphi=\neg\psi$.

Если $\gamma(\varphi)=1$, то $\gamma(\psi)=0$.

По предположению индукции:

$$
\triangleright(\Gamma_\gamma\vdash\neg\psi).
$$

Это и есть искомая секвенция.

Если $\gamma(\varphi)=0$, то $\gamma(\psi)=1$.

По предположению индукции выводима секвенция:

$$
\Gamma_\gamma\vdash\psi.
$$

Тогда можно построить вывод:

$$
\frac{ \frac{\Gamma_\gamma,\neg\psi\vdash\psi \quad \Gamma_\gamma,\neg\psi\vdash\neg\psi} {\Gamma_\gamma,\neg\psi\vdash\bot} } {\Gamma_\gamma\vdash\neg\neg\psi}.
$$

Следовательно, $\Gamma_\gamma\vdash\neg\varphi$ выводима.

**Вариант 2.** $\varphi=(\psi_1\land\psi_2)$.

Если $\gamma(\varphi)=1$, то:

$$
\gamma(\psi_1)=\gamma(\psi_2)=1.
$$

По предположению индукции выводимы секвенции:

$$
\Gamma_\gamma\vdash\psi_1,\qquad \Gamma_\gamma\vdash\psi_2.
$$

По правилу введения конъюнкции получаем:

$$
\Gamma_\gamma\vdash(\psi_1\land\psi_2).
$$

Если $\gamma(\varphi)=0$, то хотя бы одна из формул $\psi_1,\psi_2$ ложна при интерпретации $\gamma$.

Пусть для определённости $\gamma(\psi_1)=0$.

По предположению индукции:

$$
\Gamma_\gamma\vdash\neg\psi_1.
$$

Из аксиомы и правила устранения конъюнкции получаем:

$$
\Gamma_\gamma,(\psi_1\land\psi_2) \vdash\psi_1.
$$

С другой стороны, по усилению:

$$
\Gamma_\gamma,(\psi_1\land\psi_2) \vdash\neg\psi_1.
$$

Следовательно:

$$
\Gamma_\gamma,(\psi_1\land\psi_2)\vdash\bot.
$$

По правилу введения отрицания:

$$
\Gamma_\gamma\vdash\neg(\psi_1\land\psi_2).
$$

**Вариант 3.** $\varphi=(\psi_1\lor\psi_2)$.

Если $\gamma(\varphi)=1$, то хотя бы одна из формул $\psi_1,\psi_2$ истинна.

По индукции и правилу введения дизъюнкции получаем:

$$
\Gamma_\gamma\vdash(\psi_1\lor\psi_2).
$$

Если $\gamma(\varphi)=0$, то обе формулы ложны.

По предположению индукции:

$$
\Gamma_\gamma\vdash\neg\psi_1,\qquad \Gamma_\gamma\vdash\neg\psi_2.
$$

Тогда:

$$
\Gamma_\gamma,\psi_1\vdash\bot,
$$

$$
\Gamma_\gamma,\psi_2\vdash\bot.
$$

Используя усиление и устранение дизъюнкции, получаем:

$$
\Gamma_\gamma,(\psi_1\lor\psi_2)\vdash\bot.
$$

Следовательно:

$$
\Gamma_\gamma\vdash\neg(\psi_1\lor\psi_2).
$$

**Вариант 4.** $\varphi=(\psi_1\to\psi_2)$.

Если $\gamma(\varphi)=1$, то либо $\gamma(\psi_1)=0$, либо $\gamma(\psi_2)=1$.

В первом случае по индукции выводима $\Gamma_\gamma\vdash\neg\psi_1$. Тогда выводимы:

$$
\Gamma_\gamma,\psi_1\vdash\bot
$$

и

$$
\Gamma_\gamma,\psi_1\vdash\psi_2.
$$

По правилу введения импликации:

$$
\Gamma_\gamma\vdash(\psi_1\to\psi_2).
$$

Во втором случае по индукции выводима $\Gamma_\gamma\vdash\psi_2$, откуда по усилению и введению импликации получаем ту же секвенцию.

Если $\gamma(\varphi)=0$, то:

$$
\gamma(\psi_1)=1,\qquad \gamma(\psi_2)=0.
$$

По предположению индукции:

$$
\Gamma_\gamma\vdash\psi_1,\qquad \Gamma_\gamma\vdash\neg\psi_2.
$$

Добавим к посылкам формулу $(\psi_1\to\psi_2)$.

Тогда по устранению импликации получим $\psi_2$, а по усилению имеем $\neg\psi_2$.

Следовательно:

$$
\Gamma_\gamma,(\psi_1\to\psi_2)\vdash\bot.
$$

По введению отрицания:

$$
\Gamma_\gamma\vdash\neg(\psi_1\to\psi_2).
$$

Все возможные варианты построения формулы рассмотрены. Лемма доказана. $\square$

## Доказательство теоремы о полноте {#section-5}

Пусть $\varphi$ является тавтологией и:

$$
V(\varphi)=\{v_1,\ldots,v_n\}.
$$

Поскольку $\varphi$ — тавтология, для любой интерпретации $\gamma$:

$$
\gamma(\varphi)=1.
$$

Тогда по лемме 2 для любой интерпретации $\gamma$ выводима секвенция:

$$
v_1^\gamma,\ldots,v_n^\gamma\vdash\varphi.
$$

Всего существует $2^n$ таких секвенций.

Зафиксируем значения всех переменных, кроме $v_n$.

Тогда выводимы две секвенции:

$$
v_1^\gamma,\ldots,v_{n-1}^\gamma, v_n\vdash\varphi;
$$

$$
v_1^\gamma,\ldots,v_{n-1}^\gamma, \neg v_n\vdash\varphi.
$$

По лемме 1 получаем:

$$
v_1^\gamma,\ldots,v_{n-1}^\gamma \vdash\varphi.
$$

Повторяя этот процесс для остальных переменных, в конце концов получаем:

$$
\vdash\varphi.
$$

Последовательное устранение переменных с помощью леммы о разборе случаев. Здесь показан случай двух пропозициональных переменных.

Следовательно, формула $\varphi$ выводима.

Для общего случая, когда:

$$
\varphi_1,\ldots,\varphi_n\models\psi,
$$

достаточно заметить, что формула:

$$
\varphi_1\to(\varphi_2\to \ldots(\varphi_n\to\psi)\ldots)
$$

является тавтологией.

По доказанному она выводима. Применяя аксиомы, усиление и правило устранения импликации, получаем вывод секвенции:

$$
\varphi_1,\ldots,\varphi_n\vdash\psi.
$$

Теорема доказана. $\square$

## Доказательство через КНФ по лекции 10 {#cnf-proof}

Секвенцию с непустым контекстом сводим к формуле $(\varphi_1\land\cdots\land\varphi_n)\to\psi$. По леммам на слайдах 25–26 их выводимость равносильна. Для пустого контекста достаточно рассмотреть саму $\psi$.

Пусть $A$ — тавтология. По синтаксической теореме о приведении к КНФ выберем $B=D_1\land\cdots\land D_m$, взаимно выводимую с $A$. По корректности $B$ тоже тавтология. Константы можно предварительно заменить соответственно на $q\lor\neg q$ и $q\land\neg q$.

Каждый дизъюнкт $D_i$ содержит пару $p,\neg p$. Иначе можно присвоить всем его положительным переменным 0, а переменным под отрицанием 1. Остальные значения произвольны. Тогда $D_i$ ложен, а вместе с ним ложна и вся КНФ.

Из закона исключённого третьего выводим каждый $D_i$, затем введением конъюнкции получаем $B$. Из $B\vdash A$ по правилу сечения получаем вывод $A$.

**К слайду 12.** Лемму о включении множеств дизъюнктивных частей удобно доказывать индукцией по строению исходной формулы. Число различных частей при переходе к подформуле может остаться прежним, как у $p\lor p$ и $p$. Если исходная формула сама служит частью целевой, применяем введение дизъюнкции по пути к корню. Для $U\lor V$ выводим цель отдельно из $U$ и из $V$ по индукции и применяем разбор случаев.

## Следствие из теорем о корректности и полноте {#section-6}

Для любой секвенции:

$$
\boxed{ \triangleright(\Gamma\vdash\varphi) \Leftrightarrow \Gamma\models\varphi }
$$

В частности:

$$
\boxed{ \triangleright\varphi\Leftrightarrow \models\varphi }
$$

Таким образом, синтаксическое понятие выводимости согласуется с семантическим понятием истинности.

*Внешние источники: Верещагин, Шень, «Языки и исчисления»; курс математической логики В. Е. Плиско.*

**Литература к вопросу.** [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg) · [В. Е. Плиско. Введение в математическую логику, МГУ](https://teach-in.ru/course/introduction-to-mathematical-logic-plisko)

## Устный ответ {#oral}

Каждая семантически истинная формула выводима. При фиксированной интерпретации выводим формулу или её отрицание из литералов, описывающих эту интерпретацию. Для тавтологии во всех случаях выходит сама формула. Убираем допущения по одной переменной леммой о разборе случаев.
