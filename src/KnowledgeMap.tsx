import { ArrowRight, BookOpen, ChevronRight } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router';
import { categories, firstTopic, formatTicket, primaryTopicId, ticketPath, ticketsForTopic, topics, topicsById, topicPath, type Topic } from './content';
import { useStudy } from './study';
import styles from './App.module.css';

const SectionGraph = lazy(() => import('./SectionGraph'));
const sortedTopics = [...topics].sort((a, b) => a.title.localeCompare(b.title, 'ru'));

function relatedTo(topic: Topic) {
  const prerequisites = topic.relations.filter(({ type }) => type === 'prerequisite').map(({ target }) => target);
  const follows = sortedTopics.filter((other) =>
    other.relations.some(({ target, type }) => target === topic.id && type === 'prerequisite'));
  const related = new Set(topic.relations.filter(({ type }) => type !== 'prerequisite').map(({ target }) => target));
  for (const other of sortedTopics) {
    if (other.relations.some(({ target, type }) => target === topic.id && type !== 'prerequisite')) related.add(other.id);
  }
  return {
    prerequisites: sortedTopics.filter(({ id }) => prerequisites.includes(id)),
    follows,
    related: sortedTopics.filter(({ id }) => related.has(id)),
  };
}

function TopicList({ entries, onSelect }: { entries: Topic[]; onSelect: (id: string) => void }) {
  return <ul className={styles.roadmapTopics}>
    {entries.map((topic) => <li key={topic.id}>
      <button type="button" onClick={() => onSelect(topic.id)}>
        <span>{topic.title}</span><ChevronRight size={16} aria-hidden="true" />
      </button>
    </li>)}
  </ul>;
}

function ActiveTopic({ topic }: { topic: Topic }) {
  const tickets = ticketsForTopic(topic.id);
  return <div className={styles.roadmapActive}>
    <span className={styles.roadmapCategory}>{topic.category}</span>
    <h3>{topic.title}</h3>
    <p>{topic.summary}</p>
    <Link className={styles.primary} to={topicPath(topic.id)}><BookOpen size={15} /> Открыть тему</Link>
    {tickets.length > 0 && <ul className={styles.roadmapTickets} aria-label="Билеты по теме">
      {tickets.map((ticket) => <li key={ticket.number}><Link to={ticketPath(ticket)}>Билет {formatTicket(ticket.number)}</Link></li>)}
    </ul>}
  </div>;
}

export function KnowledgeMap() {
  const [selected, setSelected] = useState(() => {
    const lastId = useStudy.getState().data.lastPath?.split('/')[2];
    return (lastId && topicsById.get(primaryTopicId(lastId))?.id) || firstTopic.id;
  });
  const [filter, setFilter] = useState('');
  const [mode, setMode] = useState<'path' | 'graph'>('path');
  const topic = topicsById.get(selected)!;
  const available = filter ? sortedTopics.filter((item) => item.category === filter) : sortedTopics;
  const { prerequisites, follows, related } = relatedTo(topic);

  function chooseTopic(id: string) {
    const nextCategory = topicsById.get(id)!.category;
    if (filter && nextCategory !== filter) setFilter(nextCategory);
    setSelected(id);
  }

  function chooseCategory(category: string) {
    setFilter(category);
    if (category && topic.category !== category) setSelected(sortedTopics.find((item) => item.category === category)!.id);
  }

  return <div className={styles.page}>
    <div className={styles.pageHeading}>
      <h1>Карта знаний</h1>
      <p>Выбери тему, чтобы увидеть, что нужно знать до неё и что можно изучить дальше.</p>
    </div>
    <div className={styles.roadmapControls}>
      <label>Раздел
        <select value={filter} onChange={(event) => chooseCategory(event.target.value)}>
          <option value="">Все разделы</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label>Тема
        <select value={selected} onChange={(event) => chooseTopic(event.target.value)}>
          {available.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>
      <div className={styles.switch} role="group" aria-label="Представление карты">
        <button type="button" aria-pressed={mode === 'path'} onClick={() => setMode('path')}>Маршрут темы</button>
        <button type="button" aria-pressed={mode === 'graph'} onClick={() => setMode('graph')}>Граф раздела</button>
      </div>
    </div>
    {mode === 'path' ? <div className={styles.roadmapColumns}>
      <section className={styles.roadmapColumn}>
        <h2>Что нужно знать <ArrowRight size={15} aria-hidden="true" /></h2>
        {prerequisites.length ? <TopicList entries={prerequisites} onSelect={chooseTopic} />
          : <p className={styles.roadmapEmpty}>Можешь начать с этой темы.</p>}
      </section>
      <section className={styles.roadmapCurrent}>
        <h2>Выбранная тема</h2>
        <ActiveTopic topic={topic} />
      </section>
      <section className={styles.roadmapColumn}>
        <h2>Что изучить дальше</h2>
        {follows.length ? <TopicList entries={follows} onSelect={chooseTopic} />
          : <p className={styles.roadmapEmpty}>В карте пока нет тем, которые опираются на эту.</p>}
      </section>
    </div> : <div className={styles.mapLayout}>
      <Suspense fallback={<p role="status">Открываем граф раздела…</p>}>
        <SectionGraph key={topic.category} category={topic.category} selected={selected} onSelect={setSelected} />
      </Suspense>
      <ActiveTopic topic={topic} />
    </div>}
    {related.length > 0 && <section className={styles.roadmapRelated}>
      <h2>Связанные темы</h2><TopicList entries={related} onSelect={chooseTopic} />
    </section>}
  </div>;
}
