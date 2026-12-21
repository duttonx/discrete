---
id: "transitive-closure-12"
title: "Транзитивное замыкание"
question: "Транзитивное замыкание бинарного отношения."
category: "Отношения и порядки"
canonicalId: "transitive-closure"
source: "лекция 4, слайд 6. Конспект НГУ, билет 12, вопрос 1 · билет со с. 71."
summary: "Пути в отношении и наименьшее транзитивное надотношение."
relations: [{"target":"relation-closure","type":"prerequisite"},{"target":"relation-properties","type":"prerequisite"}]
---
## Основной ответ {#overview}

*Источник: лекция 4, слайд 6.*

Транзитивным замыканием отношения $r$ называется наименьшее транзитивное отношение, содержащее $r$.

## Теорема {#section-1}

Для любого отношения $r\subseteq A^2$ существует транзитивное замыкание:

$$
\boxed{r^*=\bigcup_{n\geq1}r^n}
$$

где:

$$
r^1=r,\qquad r^{n+1}=r^n\circ r.
$$

## Доказательство {#proof}

@canonical:proof

## Устный ответ {#oral}

@canonical:oral
