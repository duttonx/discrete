import type { Topic } from './content';

const lectureNine = { id: 'lecture-9', number: 9, title: 'Propositional Calculus', language: 'Английский' } as const;

export const lectures = [
  { id: 'lecture-1', number: 1, title: 'Наивная теория множеств. Множества и отображения', language: 'Русский' },
  { id: 'lecture-2', number: 2, title: 'Наивная теория множеств. Бинарные отношения', language: 'Русский' },
  { id: 'lecture-3', number: 3, title: 'Частичные и линейные порядки, решётки', language: 'Русский' },
  { id: 'lecture-4', number: 4, title: 'Замыкания и мощности', language: 'Русский' },
  { id: 'lecture-5', number: 5, title: 'Логика высказываний', language: 'Русский' },
  { id: 'lecture-6', number: 6, title: 'Нормальные формы формул', language: 'Русский' },
  { id: 'lecture-7', number: 7, title: 'Логика предикатов', language: 'Русский' },
  { id: 'lecture-8', number: 8, title: 'λ-исчисление', language: 'Русский' },
  { id: 'lecture-8-en', number: 8, title: 'Lambda Calculus', language: 'Английский' },
  lectureNine,
] as const;

export type Lecture = (typeof lectures)[number];
type Reference = {
  lecture: Lecture;
  startPage?: number;
  location?: string;
};

const lectureNineSections: Partial<Record<string, [number, string]>> = {
  'propositional-soundness': [3, 'Аксиомы и правила вывода'],
  'propositional-completeness': [13, 'Закон исключённого третьего'],
  'propositional-derivations': [4, 'Линейный вывод и деревья'],
  'propositional-replacement': [16, 'Лемма и теорема о подстановке'],
  'syntactic-equivalence': [5, 'Выводимые секвенции'],
};

export function lectureHref(lecture: Lecture, page?: number) {
  return '/lectures/' + lecture.id + '.pdf' + (page ? '#page=' + page : '');
}

export function lectureFromHref(href?: string) {
  if (!href) return undefined;
  return lectures.find((lecture) => lectureHref(lecture) === href.split('#')[0]);
}

export function referencesFor({ id, source }: Pick<Topic, 'id' | 'source'>): Reference[] {
  const references: Reference[] = [];
  const lectureNumber = /Lambda Calculus/i.test(source) ? 8 : Number(source.match(/лекци[яи]\s+(\d+)/i)?.[1]);
  const slides = source.match(/слайд[ыа]?\s+([\d–—,\s-]*\d)/i);
  const startPage = slides ? Number(slides[1].match(/^\d+/)?.[0]) : undefined;
  const location = slides?.[0].trim();
  for (const lecture of lectures.filter(({ number }) => number === lectureNumber)) {
    references.push({ lecture, startPage, location });
  }
  const additional = lectureNineSections[id];
  if (additional) {
    references.push({ lecture: lectureNine, startPage: additional[0], location: additional[1] + ' · слайд ' + additional[0] });
  }
  return references;
}
