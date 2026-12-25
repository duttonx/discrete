import { Checklist, Walkthrough, priority } from './Practice';
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, ChevronRight, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { formatTicket, primaryTopicId, relationLabels, ticketPath, tickets, ticketsForTopic, topicsById, topicPath, type Topic } from './content';
import { LectureReferences } from './Lectures';
import { MathText } from './MathText';
import { statuses, statusOf, useStudy, type Status } from './study';
import styles from './App.module.css';

function BackLink({ path, children }: { path: string; children: string }) {
  return <Link to={path} className={styles.back}><ArrowLeft size={16} />{children}</Link>;
}

export function TicketPage() {
  const { number } = useParams();
  const data = useStudy((state) => state.data);
  const ticket = tickets.find((item) => String(item.number) === number);
  if (!ticket) return <div className={styles.page}><BackLink path="/tickets">Все билеты</BackLink><h1>Билет не найден</h1></div>;

  return <div className={styles.page}>
    <BackLink path="/tickets">Все билеты</BackLink>
    <div className={styles.pageHeading} data-find-content><h1>Билет {formatTicket(ticket.number)}</h1><p>{ticket.title}</p></div>
    <ol className={styles.questions}>{ticket.questions.map((id, index) => {
      const topic = topicsById.get(id)!;
      return <li key={id}><Link to={topicPath(id) + '?ticket=' + ticket.number}>
        <span className={styles.ticketNumber}>{formatTicket(index + 1)}</span>
        <span><strong data-find-content>{ticket.questionTitles[index]}</strong><small data-find-content>{topic.summary}</small></span>
        <span className={styles.questionStatus}>{statuses[statusOf(data, primaryTopicId(id))]}</span><ChevronRight size={17} />
      </Link></li>;
    })}</ol>
  </div>;
}

function Note({ topicId, existing }: { topicId: string; existing: string }) {
  const save = useStudy((state) => state.save);
  const pending = useStudy((state) => state.pending);
  const [draft, setDraft] = useState<string>();
  const note = draft ?? existing;
  return <section className={styles.note}>
    <label htmlFor="note">Личная заметка</label>
    <textarea id="note" rows={3} value={note} onChange={(event) => setDraft(event.target.value === existing ? undefined : event.target.value)} />
    <button type="button" className={styles.secondary} disabled={pending > 0 || note === existing}
      onClick={() => void save({ type: 'note', topicId, note }).then((saved) => {
        if (saved) setDraft((current) => current === note ? undefined : current);
      })}>Сохранить заметку</button>
  </section>;
}

function ReadingSection({ topic, section }: { topic: Topic; section: Topic['sections'][number] }) {
  const { ready, pending, data, save } = useStudy();
  const [proofOpen, setProofOpen] = useState(false);
  const saved = data.bookmarks.some(({ topicId, sectionId }) => topicId === topic.id && sectionId === section.id);
  const bookmark = <button type="button" className={styles.iconButton} aria-pressed={saved}
    aria-label={(saved ? 'Убрать из избранного: ' : 'В избранное: ') + section.title} disabled={!ready || pending > 0}
    onClick={() => void save({ type: 'bookmark', topicId: topic.id, sectionId: section.id, saved: !saved })}>
    <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
  </button>;
  if (section.id === 'proof') {
    return <section id={section.id} className={styles.proof}>
      <details data-find-proof onToggle={(event) => setProofOpen(event.currentTarget.open)}>
        <summary><ChevronRight size={17} /><strong data-find-content>{section.title} · {priority(topic, section)}</strong></summary>
        {proofOpen && <MathText>{section.body}</MathText>}
      </details>
      <div className={styles.proofBookmark}>{bookmark}</div>
    </section>;
  }
  return <section id={section.id} className={styles.readingSection}>
    <div><h2 data-find-content>{section.title}</h2><small className={styles.tag}>{priority(topic, section)}</small>{bookmark}</div>
    <MathText>{section.body}</MathText>
  </section>;
}

function Reader({ topic }: { topic: Topic }) {
  const [params] = useSearchParams();
  const highlighted = params.get('section');
  const { data, ready, pending, save } = useStudy();
  const [oral, setOral] = useState(highlighted === 'oral');
  const studyId = primaryTopicId(topic.id);
  const topicState = data.topics.find(({ topicId }) => topicId === studyId);
  const path = topicPath(topic.id);
  const from = tickets.find((ticket) => String(ticket.number) === params.get('ticket') && ticket.questions.includes(topic.id));
  const relatedTickets = ticketsForTopic(topic.id);
  const optional = topic.sections.filter(s => s.optional);

  useEffect(() => {
    if (ready && useStudy.getState().data.lastPath !== path) void save({ type: 'lastPath', path });
  }, [path, ready, save]);

  useEffect(() => {
    if (!highlighted) return;
    const section = document.getElementById(highlighted);
    const group = section?.closest('details');
    if (group) group.open = true;
    const details = section?.querySelector('details');
    if (details) details.open = true;
    section?.scrollIntoView({ block: 'start' });
  }, [highlighted, oral]);

  return <div className={styles.page}>
    <BackLink path={from ? ticketPath(from) : '/tickets'}>{from ? 'Билет ' + formatTicket(from.number) : 'Все билеты'}</BackLink>
    <div className={styles.pageHeading}>
      <p className={styles.topicCategory}>{topic.category}</p>
      <h1 data-find-content>{topic.title}</h1>
      <p data-find-content><strong>Интуиция</strong> · {topic.summary}</p>
    </div>
    <div className={styles.readingLayout}>
      <article>
        <div className={styles.readingTools}>
          <div className={styles.switch} aria-label="Режим чтения">
            <button type="button" aria-pressed={!oral} onClick={() => setOral(false)}>Подробно</button>
            <button type="button" aria-pressed={oral} onClick={() => setOral(true)}>Устный ответ</button>
          </div>
          <Link className={styles.secondary} to={'/practice?id=' + topic.id + (from ? '&q=' + from.number + '.' + (from.questions.indexOf(topic.id)+1) : '')}>Самопроверка</Link>
          <label className={styles.progressLabel}>Статус
            <select value={topicState?.status ?? 0} disabled={!ready || pending > 0}
              onChange={(event) => void save({ type: 'status', topicId: studyId, status: Number(event.target.value) as Status })}>
              {statuses.map((status, index) => <option key={status} value={index}>{status}</option>)}
            </select>
          </label>
        </div>
        {!oral && <p className={styles.task}><strong>Что требуется в билете</strong><br />{from ? from.questionTitles[from.questions.indexOf(topic.id)] : topic.question ?? topic.title}</p>}
        {topic.sections.filter(({ id, optional }) => !optional && oral === (id === 'oral')).map((section) =>
          <ReadingSection key={section.id} topic={topic} section={section} />)}
        {!oral && <Walkthrough id={studyId} />}
        {!oral && optional.length > 0 && <details className={styles.supplement} data-find-proof>
          <summary data-find-content>Дополнительный материал · {optional.length}</summary>
          {optional.map(section => <ReadingSection key={section.id} topic={topic} section={section} />)}
        </details>}
        <Checklist topic={topic} />
        {ready && <Note topicId={studyId} existing={topicState?.note ?? ''} />}
      </article>
      <aside className={styles.sourcePanel}>
        <h2><BookOpen size={16} /> Источник</h2><p>{topic.source}</p>
        <LectureReferences topic={topic} />
        <h2>В билетах</h2>
        {relatedTickets.map((ticket) => <Link key={ticket.number} to={ticketPath(ticket)}>Билет {formatTicket(ticket.number)} <ExternalLink size={13} /></Link>)}
        {topic.relations.length > 0 && <><h2>Связанные темы</h2>
          {topic.relations.map(({ target, type }) => <Link key={target + type} to={topicPath(target)} title={relationLabels[type]}>
            {topicsById.get(target)!.title}<ArrowRight size={14} />
          </Link>)}</>}
      </aside>
    </div>
  </div>;
}

export function TopicPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const topic = id ? topicsById.get(id) : undefined;
  return topic ? <Reader key={topic.id + ':' + (params.get('section') ?? '')} topic={topic} />
    : <div className={styles.page}><BackLink path="/tickets">Все билеты</BackLink><h1>Тема не найдена</h1></div>;
}
