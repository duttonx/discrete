---
id: "propositional-soundness"
title: "Корректность логики высказываний"
question: "Теорема о корректности для логики высказываний."
category: "Логика высказываний"
source: "Конспект НГУ, билет 3, вопрос 3 · билет со с. 19."
summary: "Если секвенция выводима, она семантически истинна."
relations: [{"target":"propositional-formulas","type":"prerequisite"},{"target":"propositional-derivations","type":"prerequisite"}]
---
## Основной ответ {#overview}

Для доказательства сначала введём несколько определений, необходимых для формального исчисления высказываний. Обозначения согласованы с лекцией 7.

## Определение секвенции {#section-1}

Расширим алфавит логики высказываний символами $\vdash$ и запятой.

**Секвенцией** называется выражение вида:

$$
\varphi_1,\ldots,\varphi_n\vdash\psi,
$$

где $\varphi_i,\psi\in L_{prop}$.

Конечную последовательность формул $\varphi_1,\ldots,\varphi_n$ для краткости будем обозначать через $\Gamma$.

## Семантическое следование {#section-2}

Пусть $\Gamma$ — множество формул, $\psi$ — некоторая формула.

Будем говорить, что $\psi$ семантически следует из $\Gamma$, если для любой интерпретации $\gamma$, при которой все формулы из $\Gamma$ истинны, формула $\psi$ также истинна.

Это обозначается как:

$$
\Gamma\models\psi.
$$

Формально:

$$
\Gamma\models\psi\Leftrightarrow
$$

$$
\forall\gamma\left( (\forall\varphi\in\Gamma\ \gamma(\varphi)=1) \Rightarrow\gamma(\psi)=1 \right).
$$

Если $\Gamma=\varnothing$, то запись $\models\psi$ означает, что $\psi$ является тавтологией.

## Исчисление высказываний {#section-3}

Восстановим систему правил исчисления высказываний по пропозициональной части предикатного исчисления из лекции 7.

Аксиома:

$$
\varphi\vdash\varphi.
$$

Для логической константы истины будем также использовать аксиому $\vdash\top$.

Основные правила вывода:

| Правило                             | Формальная запись                                                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 1. Введение конъюнкции                 | $\dfrac{\Gamma\vdash\varphi\quad\Gamma\vdash\psi}{\Gamma\vdash(\varphi\land\psi)}$                               |
| 2. Устранение конъюнкции               | $\dfrac{\Gamma\vdash(\varphi\land\psi)}{\Gamma\vdash\varphi}$                                                    |
| 3. Устранение конъюнкции               | $\dfrac{\Gamma\vdash(\varphi\land\psi)}{\Gamma\vdash\psi}$                                                       |
| 4. Введение дизъюнкции                 | $\dfrac{\Gamma\vdash\varphi}{\Gamma\vdash(\varphi\lor\psi)}$                                                     |
| 5. Введение дизъюнкции                 | $\dfrac{\Gamma\vdash\psi}{\Gamma\vdash(\varphi\lor\psi)}$                                                        |
| 6. Устранение дизъюнкции               | $\dfrac{\Gamma,\varphi\vdash\chi\quad\Gamma,\psi\vdash\chi\quad\Gamma\vdash(\varphi\lor\psi)}{\Gamma\vdash\chi}$ |
| 7. Введение отрицания                  | $\dfrac{\Gamma,\varphi\vdash\bot}{\Gamma\vdash\neg\varphi}$                                                      |
| 8. Устранение отрицания (классическое) | $\dfrac{\Gamma,\neg\varphi\vdash\bot}{\Gamma\vdash\varphi}$                                                      |
| 9. Устранение импликации               | $\dfrac{\Gamma\vdash\varphi\quad\Gamma\vdash(\varphi\to\psi)}{\Gamma\vdash\psi}$                                 |
| 10. Введение импликации                 | $\dfrac{\Gamma,\varphi\vdash\psi}{\Gamma\vdash(\varphi\to\psi)}$                                                 |
| 11. Введение противоречия               | $\dfrac{\Gamma\vdash\varphi\quad\Gamma\vdash\neg\varphi}{\Gamma\vdash\bot}$                                      |
| 12. Устранение противоречия             | $\dfrac{\Gamma\vdash\bot}{\Gamma\vdash\varphi}$                                                                  |
| 13. Усиление                            | $\dfrac{\Gamma\vdash\varphi}{\Gamma,\psi\vdash\varphi}$                                                          |
| 14. Перестановка                        | $\dfrac{\Gamma_1,\varphi,\psi,\Gamma_2\vdash\chi}{\Gamma_1,\psi,\varphi,\Gamma_2\vdash\chi}$                     |

## Теорема (о корректности) {#section-4}

Если секвенция $\Gamma\vdash\varphi$ выводима в исчислении высказываний, то $\varphi$ семантически следует из $\Gamma$.

$$
\boxed{ \triangleright(\Gamma\vdash\varphi) \Rightarrow\Gamma\models\varphi }
$$

В частности:

$$
\boxed{\triangleright\varphi \Rightarrow\models\varphi}
$$

То есть любая выводимая формула является тавтологией.

## Доказательство {#proof}

Прежде всего, заметим, что все аксиомы исчисления высказываний семантически истинны.

Действительно, для любой формулы $\varphi$ очевидно:

$$
\gamma(\varphi)=1 \Rightarrow\gamma(\varphi)=1.
$$

Следовательно:

$$
\varphi\models\varphi.
$$

Для завершения доказательства достаточно показать, что все правила вывода сохраняют семантическую истинность секвенций.

Проверим основные случаи.

**Случай 1. Введение конъюнкции.**

Пусть:

$$
\Gamma\models\varphi,\qquad \Gamma\models\psi.
$$

Возьмём произвольную интерпретацию $\gamma$, при которой все формулы из $\Gamma$ истинны.

Тогда по предположению:

$$
\gamma(\varphi)=\gamma(\psi)=1.
$$

По определению конъюнкции:

$$
\gamma(\varphi\land\psi) =\gamma(\varphi)\cap\gamma(\psi) =1.
$$

Следовательно:

$$
\Gamma\models(\varphi\land\psi).
$$

Устранение конъюнкции и введение дизъюнкции проверяются аналогично.

**Случай 2. Устранение дизъюнкции.**

Пусть:

$$
\Gamma,\varphi\models\chi,\qquad \Gamma,\psi\models\chi,
$$

$$
\Gamma\models(\varphi\lor\psi).
$$

Возьмём произвольную интерпретацию $\gamma$, при которой истинны все формулы из $\Gamma$.

Тогда:

$$
\gamma(\varphi\lor\psi)=1.
$$

Следовательно, имеет место хотя бы один из вариантов:

$$
\gamma(\varphi)=1 \quad\text{или}\quad \gamma(\psi)=1.
$$

В обоих случаях по предположению:

$$
\gamma(\chi)=1.
$$

Значит, $\Gamma\models\chi$.

**Случай 3. Введение импликации.**

Пусть:

$$
\Gamma,\varphi\models\psi.
$$

Возьмём произвольную интерпретацию $\gamma$, при которой все формулы из $\Gamma$ истинны.

Если $\gamma(\varphi)=0$, то:

$$
\gamma(\varphi\to\psi)=1.
$$

Если $\gamma(\varphi)=1$, то по условию:

$$
\gamma(\psi)=1.
$$

Следовательно, снова:

$$
\gamma(\varphi\to\psi)=1.
$$

В обоих случаях получаем:

$$
\Gamma\models(\varphi\to\psi).
$$

**Случай 4. Устранение импликации.**

Пусть:

$$
\Gamma\models\varphi,\qquad \Gamma\models(\varphi\to\psi).
$$

Для произвольной интерпретации $\gamma$, при которой истинны все формулы из $\Gamma$, имеем:

$$
\gamma(\varphi)=1,
$$

$$
\gamma(\varphi\to\psi)=1.
$$

Но:

$$
\gamma(\varphi\to\psi) =(1\setminus\gamma(\varphi))\cup\gamma(\psi) =\gamma(\psi).
$$

Следовательно, $\gamma(\psi)=1$, т.е. $\Gamma\models\psi$.

**Случай 5. Введение отрицания.**

Пусть:

$$
\Gamma,\varphi\models\bot.
$$

Предположим, что существует такая интерпретация $\gamma$, при которой истинны все формулы из $\Gamma$, но:

$$
\gamma(\neg\varphi)=0.
$$

Тогда:

$$
\gamma(\varphi)=1.
$$

По условию должно выполняться:

$$
\gamma(\bot)=1.
$$

Это противоречит определению константы $\bot$.

Следовательно:

$$
\Gamma\models\neg\varphi.
$$

**Случай 6. Устранение отрицания.**

Пусть:

$$
\Gamma,\neg\varphi\models\bot.
$$

Если некоторая интерпретация $\gamma$, при которой истинны все формулы из $\Gamma$, удовлетворяет условию $\gamma(\varphi)=0$, то:

$$
\gamma(\neg\varphi)=1.
$$

Тогда по условию $\gamma(\bot)=1$ — противоречие.

Следовательно, $\Gamma\models\varphi$.

**Остальные случаи.** Введение противоречия корректно, поскольку никакая интерпретация не делает одновременно истинными $\varphi$ и $\neg\varphi$. Устранение противоречия корректно, поскольку из $\Gamma\models\bot$ следует отсутствие интерпретаций, удовлетворяющих всем формулам из $\Gamma$.

Правила усиления и перестановки также, очевидно, сохраняют истинность секвенций.

Теперь докажем утверждение теоремы индукцией по длине линейного доказательства:

$$
(s_1,\ldots,s_n).
$$

База индукции: $n=1$. В этом случае $s_1$ является аксиомой, а все аксиомы истинны.

Шаг индукции. Предположим, что все секвенции $s_i$, где $i\leq n$, истинны.

Секвенция $s_{n+1}$ является либо аксиомой, либо получена из предыдущих секвенций с помощью некоторого правила вывода.

Поскольку все правила вывода сохраняют истинность, $s_{n+1}$ также истинна.

Следовательно, любая выводимая секвенция семантически истинна.

Теорема доказана. $\square$

*Внешние источники: курс математической логики В. Е. Плиско, МГУ; стандартное доказательство корректности натурального исчисления.*

**Литература к вопросу.** [В. Е. Плиско. Введение в математическую логику, МГУ](https://teach-in.ru/course/introduction-to-mathematical-logic-plisko) · [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg)

## Устный ответ {#oral}

Если секвенция выводима, она семантически истинна. Доказательство идёт индукцией по выводу. Аксиомы истинны, а каждое правило сохраняет истинность при переходе от посылок к заключению.
