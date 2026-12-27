---
id: "homomorphism-theorem"
title: "Ядро и теорема о гомоморфизме"
question: "Ядро гомоморфизма, теорема о гомоморфизме алгебр."
category: "Структуры"
source: "Лекция 11, слайды 18–21. Для вывода из определений см. Лавров, Максимова (2002), ч. I, § 3, задача 13б и ч. II, с. 108."
summary: "Эпиморфизм алгебр раскладывается в естественный эпиморфизм на фактор по ядру и изоморфизм на целевую алгебру."
relations: [{"target":"structure-homomorphisms","type":"prerequisite"},{"target":"quotient-structure","type":"prerequisite"}]
---
## Ядро гомоморфизма {#section-1}

Пусть $f\colon\mathcal M\to\mathcal N$ — гомоморфизм структур сигнатуры $\sigma$. Его **ядро** — бинарное отношение на $M$:

$$
\ker(f)=\{(a,b)\in M^2\mid f(a)=f(b)\}.
$$

## Естественный эпиморфизм {#section-2}

Если $\sim_\theta$ — конгруэнция на $\mathcal M$, то отображение

$$
\nu_\theta\colon\mathcal M\to\mathcal M/{\sim_\theta},
\qquad \nu_\theta(a)=[a]_{\sim_\theta}
$$

называется **естественным эпиморфизмом**. Ядро гомоморфизма является конгруэнцией на $\mathcal M$, поэтому эту конструкцию можно применить к ядру.

## Теорема о гомоморфизме алгебр {#section-3}

Алгебра — структура, в сигнатуре которой нет предикатных символов.

Пусть $\varphi\colon\mathcal M\to\mathcal N$ — **эпиморфизм алгебр**. Тогда существует изоморфизм

$$
\psi\colon\mathcal M/{\sim_{\ker(\varphi)}}\xrightarrow{\simeq}\mathcal N,
$$

такой, что

$$
\boxed{\varphi=\nu_{\ker(\varphi)}\circ\psi}.
$$

В записи курса сначала применяется $\nu_{\ker(\varphi)}$, затем $\psi$.

## Вывод из определений {#proof}

Обозначим $\mathcal Q=\mathcal M/{\sim_{\ker(\varphi)}}$ и $[a]=[a]_{\sim_{\ker(\varphi)}}$. По свойству классов эквивалентности (Лавров, Максимова, ч. I, § 3, задача 13б)

$$
[a]=[b]\iff a\sim_{\ker(\varphi)} b\iff\varphi(a)=\varphi(b).
$$

**Построение.** Положим $\psi([a])=\varphi(a)$. Импликация слева направо гарантирует независимость от представителя. Для каждого $a\in M$ получаем

$$
\psi(\nu_{\ker(\varphi)}(a))=\psi([a])=\varphi(a).
$$

**Биективность.** Для любого $y\in N$ существует $a\in M$ с $\varphi(a)=y$, поскольку $\varphi$ сюръективно. Тогда $\psi([a])=y$. Если же $\psi([a])=\psi([b])$, то $\varphi(a)=\varphi(b)$ и по обратной импликации $[a]=[b]$.

**Сохранение операций и констант.** Проверим условия из определения гомоморфизма (Лавров, Максимова, ч. II, с. 108). Для каждого функционального символа $f^n\in\sigma$ по определению операции на классах и свойству $\varphi$ имеем

$$
\begin{aligned}
\psi(f^{\mathcal Q}([a_1],\ldots,[a_n]))
&=\psi([f^{\mathcal M}(a_1,\ldots,a_n)])\\
&=\varphi(f^{\mathcal M}(a_1,\ldots,a_n))\\
&=f^{\mathcal N}(\varphi(a_1),\ldots,\varphi(a_n))\\
&=f^{\mathcal N}(\psi([a_1]),\ldots,\psi([a_n])).
\end{aligned}
$$

Для константы $c$ получаем $\psi(c^{\mathcal Q})=\varphi(c^{\mathcal M})=c^{\mathcal N}$. Поскольку каждый $y_i\in N$ имеет вид $\psi([a_i])$, применение $\psi^{-1}$ к этим равенствам даёт сохранение операций и констант обратным отображением. Значит, $\psi$ — изоморфизм. $\square$

## Устный ответ {#oral}

Ядро связывает элементы с одинаковыми образами. Для эпиморфизма алгебр $\varphi\colon\mathcal M\to\mathcal N$ отображение $\psi([a])=\varphi(a)$ задаёт изоморфизм фактора по ядру на $\mathcal N$. При этом $\varphi=\nu_{\ker(\varphi)}\circ\psi$.
