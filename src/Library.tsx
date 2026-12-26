import { Dashboard, Timer, Checklist } from './Practice';
import { ArrowRight, ArrowUpRight, Bookmark, BookOpen, CheckCircle2, Dices, MoveUpRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { categories, firstTopic, formatTicket, primaryTopicId, ticketPath, tickets, ticketsForTopic, topics, topicsById, topicPath, type Ticket } from './content';
import { LectureReferences } from './Lectures';
import { MathText } from './MathText';
import { statusOf, useStudy } from './study';
import styles from './App.module.css';

function TicketCard({ ticket }: { ticket: Ticket }) {
  const data = useStudy((state) => state.data);
  const complete = ticket.questions.filter((id) => statusOf(data, primaryTopicId(id)) === 3).length;
  return <Link to={ticketPath(ticket)} className={styles.ticketCard}>
    <div className={styles.ticketTop}>
      <span className={styles.ticketNumber}>{formatTicket(ticket.number)}</span>
      <ArrowUpRight size={17} />
    </div>
    <h3>{ticket.title}</h3>
    <div className={styles.ticketFoot}>
      <span>Билет №{ticket.number} <span aria-hidden="true">·</span> {ticket.questions.length} вопроса</span>
      <span title={'Готово вопросов: ' + complete} className={styles.ticketProgress} aria-label={complete + ' готово'}>
        {ticket.questions.map((id) => <i key={id} data-done={statusOf(data, primaryTopicId(id)) === 3} />)}
      </span>
    </div>
  </Link>;
}

export function Overview() {
  const data = useStudy((state) => state.data);
  const active = topics.filter((topic) => statusOf(data, topic.id) > 0).length;
  const completed = topics.filter((topic) => statusOf(data, topic.id) === 3).length;
  const lastTopic = data.lastPath ? topicsById.get(data.lastPath.split('/')[2]) : undefined;
  const nextTopic = lastTopic ?? firstTopic;
  const recentTicket = lastTopic && (tickets.find(({ questions }) => questions.includes(lastTopic.id)) ?? ticketsForTopic(lastTopic.id)[0]);
  const featuredTickets = recentTicket ? [recentTicket, ...tickets.filter(({ number }) => number !== recentTicket.number)] : tickets;

  return <div className={styles.page}>
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <div className={styles.heroLabel}><BookOpen size={15} /> Подготовка к экзамену</div>
        <h1>Дискретная<br />математика<span>.</span></h1>
        <p>Билеты, доказательства и связи между темами.</p>
        <Link className={styles.primary} to={topicPath(nextTopic.id)}>
          {lastTopic ? 'Продолжить изучение' : 'Начать изучение'} <ArrowRight size={17} />
        </Link>
      </div>
      <div className={styles.heroArt} aria-hidden="true">
        <span className={styles.formulaMain}>𝒫(A)</span>
        <span className={styles.formulaTop}>∈</span>
        <span className={styles.formulaBottom}>|𝒫(A)| = 2ⁿ</span>
        <span className={styles.crossTop}>+</span>
        <span className={styles.crossBottom}>+</span>
        <i className={styles.orbit} />
      </div>
    </section>

    <Dashboard />
    <div className={styles.overviewGrid}>
      <section>
        <div className={styles.sectionHeader}>
          <h2>Экзаменационные билеты</h2><Link to="/tickets">Все билеты <ArrowRight size={15} /></Link>
        </div>
        <div className={styles.ticketGrid}>{featuredTickets.slice(0, 2).map((ticket) => <TicketCard key={ticket.number} ticket={ticket} />)}</div>
        <Link to="/graph" className={styles.graphLink}><span><strong>Карта знаний</strong><small>Как темы связаны между собой</small></span><MoveUpRight size={18} /></Link>
      </section>

      <section className={styles.progressPanel}>
        <h2><CheckCircle2 size={17} /> Прогресс подготовки</h2>
        <div className={styles.total}><strong>{completed}<span> / {topics.length}</span></strong><small>тем готово к ответу</small></div>
        <div className={styles.meter} role="progressbar" aria-label="Готово к ответу" aria-valuenow={completed} aria-valuemax={topics.length}>
          <span style={{ width: completed / topics.length * 100 + '%' }} />
        </div>
        <ul className={styles.categoryList}>{categories.map((category) => {
          const group = topics.filter((topic) => topic.category === category);
          const ready = group.filter((topic) => statusOf(data, topic.id) === 3).length;
          return <li key={category}><span>{category}</span><span>{ready} / {group.length}</span></li>;
        })}</ul>
        <p className={styles.progressFoot}>Начато тем <strong>{active} из {topics.length}</strong></p>
      </section>
    </div>
  </div>;
}

export function Catalog() {
  return <div className={styles.page}>
    <div className={styles.pageHeading}><h1>Экзаменационные билеты</h1><p>{tickets.length} билета НГУ · {tickets.reduce((total, { questions }) => total + questions.length, 0)} вопросов</p></div>
    <div className={styles.ticketGrid}>{tickets.map((ticket) => <TicketCard key={ticket.number} ticket={ticket} />)}</div>
  </div>;
}

export function Bookmarks() {
  const bookmarks = useStudy((state) => state.data.bookmarks);
  const save = useStudy((state) => state.save);
  const [query, setQuery] = useState('');
  const entries = bookmarks.flatMap(({ topicId, sectionId }) => {
    const topic = topicsById.get(topicId);
    const section = topic?.sections.find(({ id }) => id === sectionId);
    return topic && section ? [{ topic, section }] : [];
  });
  const filtered = entries.filter(({ topic, section }) =>
    (topic.title + ' ' + section.title + ' ' + section.body).toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru')));
  return <div className={styles.page}>
    <div className={styles.pageHeading}><h1>Избранное</h1><p>Сохранённые определения, теоремы, доказательства и примеры.</p></div>
    {entries.length > 0 && <input className={styles.input} aria-label="Поиск по избранному" placeholder="Поиск по избранному"
      value={query} onChange={(event) => setQuery(event.target.value)} />}
    {filtered.length > 0 ? <ul className={styles.list}>{filtered.map(({ topic, section }) =>
      <li key={topic.id + ':' + section.id} className={styles.listRow}>
        <Link to={topicPath(topic.id) + '?section=' + section.id}><strong>{section.title}</strong><small>{topic.title}</small></Link>
        <button type="button" className={styles.iconButton} aria-label={'Убрать из избранного: ' + section.title}
          onClick={() => void save({ type: 'bookmark', topicId: topic.id, sectionId: section.id, saved: false })}>
          <Bookmark size={18} fill="currentColor" />
        </button>
      </li>)}</ul> : <div className={styles.empty}>
        <Bookmark size={24} /><p>{entries.length ? 'Ничего не найдено.' : 'Сохрани раздел темы, и он появится здесь.'}</p>
        {!entries.length && <Link to="/tickets">Перейти к билетам <ArrowRight size={15} /></Link>}
      </div>}
  </div>;
}

export function Exam() {
  const data = useStudy(state => state.data);
  const [readyOnly, setReadyOnly] = useState(false);
  const ready = tickets.filter(t => t.questions.every(id => statusOf(data, primaryTopicId(id)) === 3));
  const available = readyOnly ? ready : tickets;
  const [drawn, setTicket] = useState<Ticket>();
  const [round, setRound] = useState(0);
  const ticket = available.find(t => t === drawn);
  const [revealed, setRevealed] = useState(false);
  function draw() {
    const otherTickets = available.filter(t => t !== ticket);
    const pool = otherTickets.length ? otherTickets : available;
    setTicket(pool[Math.floor(Math.random() * pool.length)]);
    setRound(n => n + 1);
    setRevealed(false);
  }
  return <div className={styles.page}>
    <div className={styles.pageHeading}><h1>Режим экзамена</h1><p>Вытяни билет, ответь вслух и сверься с полным разбором.</p></div>
    <div className={styles.practice}>
      <label><input type="checkbox" checked={readyOnly} onChange={e => {
        setReadyOnly(e.target.checked);
        if (ticket && !ready.includes(ticket)) setTicket(undefined);
      }} />Только билеты, где все 3 вопроса отмечены «Готов ответить» · {ready.length} из {tickets.length}</label>
      {!available.length && <small role="status">Готовых билетов пока нет. <Link to="/practice">Перейти к самопроверке →</Link></small>}
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.primary} disabled={!available.length} onClick={draw}><Dices size={17} />{ticket ? available.length === 1 ? 'Повторить билет' : 'Вытянуть другой билет' : 'Вытянуть билет'}</button>
      {ticket && <button type="button" className={styles.secondary} aria-expanded={revealed} aria-controls="exam-questions"
        onClick={() => setRevealed(!revealed)}>{revealed ? 'Скрыть ответы' : 'Показать ответы'}</button>}
    </div>
    <Timer key={round} active={!!ticket && !revealed} />
    {ticket && <div className={styles.examQuestions}>
      <h2>Билет №{ticket.number}</h2>
      <ol id="exam-questions">{ticket.questions.map((id, index) => {
        const topic = topicsById.get(id)!;
        return <li key={id}>
          <h3 data-find-content>{ticket.questionTitles[index]}</h3>
          {revealed && <div className={styles.examAnswer}>
            {topic.sections.filter(({ id: sectionId, optional }) => !optional && sectionId !== 'oral').map((section) =>
              <section key={section.id}>
                <h4>{section.title}</h4>
                <MathText>{section.body}</MathText>
              </section>)}
            <Checklist topic={topic} />
            <p className={styles.examSource}>{topic.source}</p>
            <LectureReferences topic={topic} />
          </div>}
        </li>;
      })}</ol>
    </div>}
  </div>;
}
