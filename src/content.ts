import MiniSearch from 'minisearch';
import { parse } from 'yaml';
import examples from '../content/review.json';
import questions from '../content/questions.json';
import ticketData from '../content/tickets.json';

type RelationType = 'prerequisite' | 'uses' | 'generalizes' | 'special_case' | 'related';

export type Topic = {
  id: string;
  title: string;
  question?: string;
  canonicalId?: string;
  category: string;
  source: string;
  summary: string;
  relations: { target: string; type: RelationType }[];
  sections: { optional?: boolean; id: string; title: string; body: string }[];
};

function loadTopic(path: string, markdown: string): Topic {
  const file = markdown.replace(/\r\n/g, '\n');
  const frontmatter = file.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontmatter) throw new Error('В файле отсутствуют метаданные: ' + path);
  const metadata = parse(frontmatter[1]) as Omit<Topic, 'sections'>;
  const body = file.slice(frontmatter[0].length);
  const headings = [...body.matchAll(/^## (.+?) \{#([a-z0-9-]+)\}$/gm)];
  const sections = headings.map((heading, index) => ({
    id: heading[2],
    optional: heading[1].startsWith('Дополнительно · '),
    title: heading[1].replace(/^Дополнительно · /, ''),
    body: body.slice(heading.index + heading[0].length, headings[index + 1]?.index).trim(),
  }));
  if (!metadata.id || !metadata.title || !metadata.category || !metadata.source || !metadata.summary ||
      !Array.isArray(metadata.relations) || !sections.some(({ id }) => id === 'oral') ||
      new Set(sections.map(({ id }) => id)).size !== sections.length) {
    throw new Error('Некорректная структура темы: ' + path);
  }
  return { ...metadata, sections };
}

const files = import.meta.glob<string>('../content/topics/*.md', { eager: true, import: 'default', query: '?raw' });
const answers = Object.entries(files).map(([path, body]) => loadTopic(path, body));
export const topicsById = new Map(answers.map((topic) => [topic.id, topic]));
export const topics = answers.filter(({ canonicalId }) => !canonicalId);
export const tickets = ticketData;
export type Ticket = (typeof tickets)[number];
export const firstTopic = topicsById.get(tickets[0].questions[0])!;
export const prompts = new Map<string, string>();
for (const ticket of tickets) {
  ticket.questions.forEach((id, i) => {
    const key = (ticket.number + '.' + (i + 1)) as keyof typeof questions;
    if (!questions[key]) throw new Error('Нет контрольного вопроса ' + key);
    prompts.set(id, questions[key]);
  });
}

for (const topic of answers) {
  const parent = topicsById.get(topic.canonicalId ?? topic.id);
  if (!parent) throw new Error('Нет основной темы ' + topic.id);
  for (const section of topic.sections) {
    if (!section.body.startsWith('@canonical:')) continue;
    const key = section.body.slice('@canonical:'.length);
    const original = parent.sections.find(s => s.id === key);
    if (!original) throw new Error('Нет раздела ' + parent.id + '/' + key);
    section.body = original.body;
  }
  const review = examples[parent.id as keyof typeof examples];
  if (!review) throw new Error('Нет примера ' + topic.id);
  const position = topic.sections.findIndex(s => s.id === 'oral');
  topic.sections.splice(position, 0,
    { id: 'example-review', title: 'Разобранный пример', body: review.example },
    { id: 'pitfall', title: 'Типичные ошибки', body: review.mistake });
  if (parent.id === 'propositional-completeness') {
    const plan = topic.sections.splice(position, 1)[0];
    topic.sections.unshift({ ...plan, title: 'Идея доказательства' });
  }
}
export const categories = [...new Set(topics.map((topic) => topic.category))].sort((a, b) => b.localeCompare(a, 'ru'));

for (const topic of answers) {
  if (topic.relations.some(({ target }) => !topicsById.has(target))) {
    throw new Error('Не найдена связанная тема: ' + topic.id);
  }
  if (topic.canonicalId && (!topicsById.has(topic.canonicalId) || topicsById.get(topic.canonicalId)?.canonicalId)) {
    throw new Error('Не найдена основная тема: ' + topic.id);
  }
}
if (topicsById.size !== answers.length || new Set(tickets.map(({ number }) => number)).size !== tickets.length ||
    tickets.some(({ questions, questionTitles }) => questions.length !== questionTitles.length || questions.some((id) => !topicsById.has(id)))) {
  throw new Error('Некорректные идентификаторы тем в каталоге');
}

export const primaryTopicId = (id: string) => topicsById.get(id)?.canonicalId ?? id;
export const ticketsForTopic = (id: string) => tickets.filter(({ questions }) =>
  questions.some((question) => primaryTopicId(question) === primaryTopicId(id)));
export const ticketPath = (ticket: Ticket) => '/tickets/' + ticket.number;
export const topicPath = (topicId: string) => '/topics/' + topicId;
export const formatTicket = (number: number) => String(number).padStart(2, '0');
export const relationLabels: Record<RelationType, string> = {
  prerequisite: 'Предварительное знание',
  uses: 'Используется в доказательстве',
  generalizes: 'Обобщает',
  special_case: 'Частный случай',
  related: 'Связанная тема',
};

let index: MiniSearch | undefined;

export function searchTopics(query: string) {
  const term = query.trim();
  if (!term) return topics.slice(0, 15);
  if (!index) {
    index = new MiniSearch({
      fields: ['title', 'question', 'body', 'source', 'ticketNames'],
      searchOptions: { boost: { title: 4, question: 3, ticketNames: 2 }, prefix: true, fuzzy: 0.18, combineWith: 'AND' },
    });
    index.addAll(answers.map((topic) => ({
      ...topic,
      body: topic.summary + ' ' + topic.sections.map(({ title, body }) => title + ' ' + body).join(' '),
      ticketNames: tickets.filter(({ questions }) => questions.includes(topic.id))
        .map((ticket) => 'билет ' + ticket.number + ' билет ' + formatTicket(ticket.number) + ' ' + ticket.title).join(' '),
    })));
  }
  const unique = new Map<string, Topic>();
  for (const { id } of index.search(term)) {
    const key = primaryTopicId(id);
    if (!unique.has(key)) unique.set(key, topicsById.get(id)!);
    if (unique.size === 15) break;
  }
  return [...unique.values()];
}
