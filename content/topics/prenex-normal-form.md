---
id: "prenex-normal-form"
title: "Пренексная нормальная форма"
question: "Пренексная нормальная форма формул логики предикатов, теорема о приведении к ПНФ."
category: "Логика предикатов"
source: "Лавров, Максимова, ч. II, § 5, задачи 18–19. Конспект НГУ, билет 14, вопрос 3 · билет со с. 85."
summary: "У формулы в ПНФ все кванторы вынесены в префикс, а матрица не содержит кванторов."
relations: [{"target":"predicate-semantics","type":"prerequisite"},{"target":"predicate-replacement","type":"prerequisite"}]
---
## Определение {#section-1}

Формула $\varphi$ сигнатуры $\sigma$ называется бескванторной, если в ней не встречаются символы:

$$
\forall,\quad\exists.
$$

Формула $\varphi$ находится в **пренексной нормальной форме (ПНФ)**, если она имеет вид:

$$
\boxed{ Q_1x_1Q_2x_2\ldots Q_nx_n\psi }
$$

где:

$$
Q_i\in\{\forall,\exists\},
$$

а $\psi$ — бескванторная формула.

Последовательность:

$$
Q_1x_1\ldots Q_nx_n
$$

называется кванторным префиксом, а бескванторная формула $\psi$ — матрицей формулы.

## Примеры {#section-2}

Формула:

$$
\forall x\exists y\forall z (p(x,y)\land q(y,z))
$$

находится в ПНФ.

Формула:

$$
(\forall xp(x))\lor(\exists yq(y))
$$

не находится в ПНФ, поскольку кванторы расположены внутри формулы.

## Лемма 1 (отрицание и кванторы) {#section-3}

Для любой формулы $\varphi$:

$$
\boxed{\neg\forall x\varphi \sim\exists x\neg\varphi}
$$

$$
\boxed{\neg\exists x\varphi \sim\forall x\neg\varphi}
$$

**Доказательство.**

Докажем первое утверждение.

Пусть $\mathcal M$ — произвольная структура, а $\gamma$ — произвольная интерпретация.

Тогда:

$$
\begin{aligned} \mathcal M\models\neg\forall x\varphi[\gamma] &\Leftrightarrow \mathcal M\not\models\forall x\varphi[\gamma]\\ &\Leftrightarrow \neg\big(\forall a\in M\ \mathcal M\models\varphi[\gamma_a^x]\big)\\ &\Leftrightarrow \exists a\in M\ \mathcal M\not\models\varphi[\gamma_a^x]\\ &\Leftrightarrow \exists a\in M\ \mathcal M\models\neg\varphi[\gamma_a^x]\\ &\Leftrightarrow \mathcal M\models\exists x\neg\varphi[\gamma]. \end{aligned}
$$

Следовательно:

$$
\neg\forall x\varphi\sim\exists x\neg\varphi.
$$

Второе утверждение доказывается аналогично. $\square$

## Лемма 2 (вынесение кванторов) {#section-4}

Пусть $\varphi,\psi$ — формулы и $x\notin FV(\psi)$.

Тогда выполняются следующие эквивалентности:

$$
(\forall x\varphi)\land\psi \sim\forall x(\varphi\land\psi);
$$

$$
(\exists x\varphi)\land\psi \sim\exists x(\varphi\land\psi);
$$

$$
(\forall x\varphi)\lor\psi \sim\forall x(\varphi\lor\psi);
$$

$$
(\exists x\varphi)\lor\psi \sim\exists x(\varphi\lor\psi).
$$

Или в общем виде:

$$
\boxed{ (Qx\varphi)\bullet\psi \sim Qx(\varphi\bullet\psi) }
$$

где:

$$
Q\in\{\forall,\exists\}, \qquad\bullet\in\{\land,\lor\}.
$$

**Доказательство.**

Докажем, например, эквивалентность:

$$
(\forall x\varphi)\land\psi \sim\forall x(\varphi\land\psi).
$$

Пусть $\mathcal M$ — произвольная структура, а $\gamma$ — интерпретация.

Поскольку $x\notin FV(\psi)$, по лемме о зависимости истинности формулы от свободных переменных:

$$
\mathcal M\models\psi[\gamma] \Leftrightarrow \mathcal M\models\psi[\gamma_a^x]
$$

для любого $a\in M$.

Тогда:

$$
\begin{aligned} &\mathcal M\models((\forall x\varphi)\land\psi)[\gamma]\\ &\Leftrightarrow (\forall a\in M\ \mathcal M\models\varphi[\gamma_a^x]) \land (\mathcal M\models\psi[\gamma])\\ &\Leftrightarrow \forall a\in M\ \big( \mathcal M\models\varphi[\gamma_a^x] \land \mathcal M\models\psi[\gamma_a^x] \big)\\ &\Leftrightarrow \forall a\in M\ \mathcal M\models(\varphi\land\psi)[\gamma_a^x]\\ &\Leftrightarrow \mathcal M\models\forall x(\varphi\land\psi)[\gamma]. \end{aligned}
$$

Остальные эквивалентности доказываются аналогично.

При этом используется условие $M\neq\varnothing$.

$\square$

## Теорема (приведение к ПНФ) {#section-5}

Для любой формулы $\varphi$ сигнатуры $\sigma$ существует такая формула $\varphi'$ в пренексной нормальной форме, что:

$$
\boxed{\varphi\sim\varphi'}
$$

## Доказательство {#proof}

Прежде всего, используя эквивалентность:

$$
(\psi_1\to\psi_2) \sim(\neg\psi_1\lor\psi_2)
$$

и теорему о замене, мы можем предположить, что $\varphi$ не содержит символа импликации.

Далее, переименовав связанные переменные, можно предположить, что все кванторы связывают различные переменные, причём эти переменные не встречаются свободно вне области действия соответствующих кванторов.

Докажем утверждение теоремы индукцией по глубине $\varphi$.

**База индукции.**

Пусть $\varphi$ — атомарная формула.

Тогда $\varphi$ является бескванторной формулой, следовательно, уже находится в ПНФ с пустым кванторным префиксом.

**Шаг индукции.**

Предположим, что утверждение теоремы верно для всех формул глубины не более $n$.

Пусть $d(\varphi)=n+1$.

Рассмотрим возможные варианты построения $\varphi$.

**Вариант 1.**

Пусть:

$$
\varphi=Qx\psi, \qquad Q\in\{\forall,\exists\}.
$$

По предположению индукции для $\psi$ существует эквивалентная ей формула в ПНФ:

$$
\psi'=Q_1x_1\ldots Q_kx_k\chi,
$$

где $\chi$ — бескванторная формула.

Тогда по теореме о замене:

$$
\varphi\sim Qx\psi'.
$$

Следовательно:

$$
\varphi\sim QxQ_1x_1\ldots Q_kx_k\chi,
$$

а последняя формула находится в ПНФ.

**Вариант 2.**

Пусть:

$$
\varphi=\neg\psi.
$$

По предположению индукции:

$$
\psi\sim Q_1x_1\ldots Q_kx_k\chi.
$$

Тогда по теореме о замене:

$$
\varphi\sim \neg Q_1x_1\ldots Q_kx_k\chi.
$$

Применив $k$ раз лемму об отрицании кванторов, получаем:

$$
\varphi\sim \bar Q_1x_1\ldots\bar Q_kx_k\neg\chi,
$$

где:

$$
\bar Q_i= \begin{cases} \exists,&Q_i=\forall,\\ \forall,&Q_i=\exists. \end{cases}
$$

Поскольку $\neg\chi$ — бескванторная формула, полученная формула находится в ПНФ.

**Вариант 3.**

Пусть:

$$
\varphi=(\psi_1\bullet\psi_2),
$$

где $\bullet\in\{\land,\lor\}$.

По предположению индукции для формул $\psi_1,\psi_2$ существуют эквивалентные формулы в ПНФ:

$$
\psi_1'=Q_1x_1\ldots Q_kx_k\chi_1;
$$

$$
\psi_2'=R_1y_1\ldots R_my_m\chi_2.
$$

В силу предварительного переименования связанных переменных:

$$
x_i\notin FV(\psi_2'),
$$

$$
y_j\notin FV(\psi_1').
$$

По теореме о замене:

$$
\varphi\sim(\psi_1'\bullet\psi_2').
$$

Применяя лемму о вынесении кванторов, получаем:

$$
\begin{aligned} \varphi &\sim (Q_1x_1\ldots Q_kx_k\chi_1) \bullet (R_1y_1\ldots R_my_m\chi_2)\\ &\sim Q_1x_1\ldots Q_kx_k R_1y_1\ldots R_my_m (\chi_1\bullet\chi_2). \end{aligned}
$$

Поскольку $\chi_1,\chi_2$ — бескванторные формулы, формула $(\chi_1\bullet\chi_2)$ также бескванторна.

Следовательно, полученная формула находится в ПНФ.

Все возможные варианты построения $\varphi$ рассмотрены.

Теорема доказана. $\square$

## Пример приведения к ПНФ {#section-7}

Рассмотрим формулу:

$$
\varphi= (\forall xp(x))\to(\exists yq(y)).
$$

Устраним импликацию:

$$
\varphi\sim \neg\forall xp(x)\lor\exists yq(y).
$$

Используем лемму об отрицании кванторов:

$$
\varphi\sim (\exists x\neg p(x))\lor(\exists yq(y)).
$$

Вынесем кванторы:

$$
\varphi\sim \exists x\exists y(\neg p(x)\lor q(y)).
$$

Полученная формула находится в ПНФ.

*Внешний источник: Верещагин, Шень, «Языки и исчисления», раздел о предварённой нормальной форме. Доказательство адаптировано к индуктивному стилю лекций 5–7.*

**Литература к вопросу.** [Н. К. Верещагин, А. Шень. Языки и исчисления](https://ru.djvu.online/file/Woh1NDkHvpUBg)

## Устный ответ {#oral}

У формулы в ПНФ все кванторы вынесены в префикс, а матрица не содержит кванторов. Устраняем импликации, проталкиваем отрицания внутрь и переименовываем связанные переменные. Затем выносим кванторы, когда перенос не захватывает свободные переменные.
