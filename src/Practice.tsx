import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { primaryTopicId, prompts, tickets, topicsById, topicPath, type Topic } from './content';
import { MathText } from './MathText';
import { drills } from './drills';
import { statuses, statusOf, useStudy } from './study';
import reference from '../content/reference.md?raw';
import extra from '../content/extra.md?raw';
import styles from './App.module.css';
export { Walkthrough } from './Walkthrough';

type Result = { attempts: number; errors: number; level: number; due: number };
type Results = Record<string, Result>;
const key = 'discrete.practice.v1';
function read<T>(name: string, initial: T): T {
  try { return JSON.parse(localStorage.getItem(name) ?? 'null') ?? initial; }
  catch { return initial; }
}
const results = () => read<Results>(key, {});
const pending = (data: Results) => Object.keys(data).filter(id => topicsById.has(id) && data[id].due <= Date.now())
  .sort((a,b) => data[a].due - data[b].due);

function grade(id: string, ok: boolean) {
  const data = results();
  const old = data[id] ?? { attempts: 0, errors: 0, level: -1, due: 0 };
  const level = ok ? Math.min(2, old.level + Number(old.due <= Date.now())) : 0;
  const due = new Date();
  due.setDate(due.getDate() + [1,3,7][level]);
  data[id] = { attempts: old.attempts+1, errors: old.errors+Number(!ok), level,
    due: ok && old.due > Date.now() ? old.due : due.getTime() };
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event(key));
  return data[id];
}

export function priority(topic: Topic, section: Topic['sections'][number]) {
  if ((topic.id === 'predicate-completeness' && section.title.includes('существовании модели')) ||
      (topic.id === 'lambda-normal-forms' && section.title.includes('Россера'))) return 'Без доказательства';
  if (section.optional) return 'Дополнительно';
  if (/Пример|Идея |Вспомогательная|по шагам|ошибки|Разобранный|Как строить/.test(section.title)) return 'Для понимания';
  return 'Обязательно';
}

function cards(topic: Topic) {
  return topic.sections.filter(s => !s.optional && s.id !== 'oral' && s.body.replace(/\*[^*]+\*/g, '').trim().length > 8);
}

export function Checklist({ topic }: { topic: Topic }) {
  const name = key + '.check.' + topic.id;
  const [checked, set] = useState(() => read<string[]>(name, []));
  const parts = cards(topic);
  return <div className={styles.practice}>
    <details><summary>Чек-лист устного ответа · {parts.filter(s => checked.includes(s.id)).length} / {parts.length}</summary>
      <small>Отметь то, что удалось воспроизвести без подсказки.</small>
      {parts.map(s => <label key={s.id}><input type="checkbox" checked={checked.includes(s.id)}
        onChange={e => {
          const next = e.target.checked ? [...checked, s.id] : checked.filter(id => id !== s.id);
          set(next);
          localStorage.setItem(name, JSON.stringify(next));
        }} />{s.title} <small>· {priority(topic,s)}</small></label>)}
    </details>
    <details><summary>Контрольные вопросы</summary>
      {[...new Set([...prompts].filter(([id]) => primaryTopicId(id) === primaryTopicId(topic.id)).map(([,q]) => q))]
        .map(q => <p key={q}>{q}</p>)}
    </details>
    <Link to={'/practice?id='+topic.id}>Карточки и самопроверка →</Link>
  </div>;
}

function Schedule() {
  const [open, setOpen] = useState(false);
  return <details className={styles.practice} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Расписание и статистика</summary>{open && <Dashboard />}
  </details>;
}

export function Dashboard() {
  const [data, setData] = useState(results);
  useEffect(() => {
    const reload = () => setData(results());
    window.addEventListener(key, reload);
    window.addEventListener('focus', reload);
    return () => {
      window.removeEventListener(key, reload);
      window.removeEventListener('focus', reload);
    };
  }, []);
  const due = pending(data);
  const weak = Object.keys(data).filter(id => data[id].errors && topicsById.has(id))
    .sort((a,b) => data[b].errors-data[a].errors);
  return <section className={styles.practice}>
    <Link to={'/practice' + (due.length ? '?id='+due[0] : '')}><strong>К повторению сегодня · {due.length} →</strong></Link>
    {due.map(id => <div key={id}><Link to={'/practice?id='+id}>{topicsById.get(id)!.title}</Link></div>)}
    <details><summary>Темы с ошибками · {weak.length}</summary>
      {!weak.length && <small>Ошибок пока нет. Здесь появятся результаты самопроверки.</small>}
      {weak.map(id => <div key={id}><Link to={'/practice?id='+id}>{topicsById.get(id)!.title}</Link>
        {' · ошибок ' + data[id].errors + ' из ' + data[id].attempts + ' · повтор ' + new Date(data[id].due).toLocaleDateString('ru')}</div>)}
    </details>
    <small>После ошибки повтори тему через день. При успешном повторении интервал вырастет до 3, затем до 7 дней.</small>
  </section>;
}

export function Timer({ active }: { active: boolean }) {
  const [end, setEnd] = useState(0);
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((end-now)/1000));
  const running = seconds > 0;
  useEffect(() => {
    if (!active) setEnd(0);
    if (!active || !running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active, running]);
  if (!active) return null;
  return <div className={styles.practice}>
    {end ? <div className={styles.actions}><strong role="timer">{seconds ? Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0') : 'Время вышло. Переходи к ответу.'}</strong>
      <button className={styles.secondary} onClick={() => setEnd(0)}>Сбросить</button></div>
      : <div className={styles.actions}>Таймер подготовки
        {[5,10,15,20,30].map(n => <button key={n} className={styles.secondary} onClick={() => {
          const start = Date.now(); setNow(start); setEnd(start+n*60000);
        }}>{n} мин</button>)}</div>}
  </div>;
}

const allEntries = tickets.flatMap(t => t.questions.map((id,i) => ({ id, label: t.number + '.' + (i+1) })));
const modes = ['Вопросы PDF', 'Карточки', ...new Set(drills.map(d => d[1]))];

export function Practice() {
  const data = useStudy(state => state.data);
  const [studied, setStudied] = useState(false);
  const [mode, change] = useState(0);
  const include = (id: string) => !studied || statusOf(data, primaryTopicId(id)) >= 2;
  const entries = allEntries.filter(item => include(item.id));
  const exercises = drills.filter(row => row[1] === modes[mode] && include(row[0]));
  const count = mode < 2 ? entries.length : exercises.length;
  return <div className={styles.page}>
    <div className={styles.pageHeading}><h1>Самопроверка</h1><p>23 билета · 69 вопросов · повторение по памяти</p></div>
    <section className={styles.practice}>
      <label><input type="checkbox" checked={studied} onChange={e => setStudied(e.target.checked)} />
        Только изученные темы («Понимаю» и «Готов ответить»)</label>
      <small>После верного ответа статус «Понимаю» сменится на «Готов ответить».</small>
      <div className={styles.actions}>{modes.map((m,i) => <button key={m} className={styles.secondary} aria-pressed={i===mode}
        onClick={() => change(i)}>{m}</button>)}</div>
      {count ? <Round key={mode + '-' + studied} {...{mode, entries, exercises}} /> :
        <p role="status">Для этого режима пока нет изученных тем. <Link to="/tickets">Открой билеты</Link> и отметь темы или отключи фильтр.</p>}
    </section>
    <Schedule />
    <div className={styles.practice}>
      <details><summary>Справочник обозначений</summary><MathText>{reference}</MathText></details>
      <details><summary>Вне экзаменационных билетов</summary><small>Дополнительная тема · не влияет на прогресс · PDF, с. 72</small><MathText>{extra}</MathText></details>
    </div>
  </div>;
}

function Round({mode, entries, exercises}: {mode: number; entries: typeof allEntries; exercises: typeof drills}) {
  const [params, setParams] = useSearchParams();
  const index = Math.max(0, entries.findIndex(item => item.id === params.get('id') && (!params.get('q') || item.label === params.get('q'))));
  const [cursor, flip] = useState(0);
  const [attempt, restart] = useState(0);
  const id = entries[index]?.id ?? exercises[0][0];
  const topic = topicsById.get(id)!;
  const deck = cards(topic);
  const part = cursor % (exercises.length || deck.length);
  const drill = exercises[part];
  const target = drill ? topicsById.get(drill[0])! : topic;
  const question = drill ? drill[2] : mode === 1 ? deck[part].title : prompts.get(id)!;
  const solution = drill ? drill[6] : mode === 1 ? deck[part].body :
    target.sections.find(s => s.id === (id === 'cardinality-classes' ? 'section-7' : 'example-review'))!.body;
  function go(i: number) {
    flip(0);
    setParams({id: entries[i].id, q: entries[i].label}, {replace: true});
  }
  function next() {
    restart(n => n + 1);
    if (drill) flip((part+1)%exercises.length);
    else if (mode === 1 && part+1 < deck.length) flip(part+1);
    else go((index+1)%entries.length);
  }
  return <>
      {drill ? <small>Задание {part+1} из {exercises.length}</small> :
        <label>Вопрос <select value={index} onChange={e => go(Number(e.target.value))}>
          {entries.map((item,i) => <option key={item.label} value={i}>{item.label}</option>)}
        </select> · {index+1} из {entries.length}{mode === 1 && ' · Карточка '+(part+1)+' из '+deck.length}</label>}
      <Exercise key={[index,target.id,attempt].join('-')} {...{question, solution, drill, target, next}} />
  </>;
}

function Exercise({question, solution, drill, target, next}: {
  question: string; solution: string; drill?: string[]; target: Topic; next: () => void;
}) {
  const [answer, reveal] = useState('');
  const [score, setScore] = useState<Result>();
  const topicId = primaryTopicId(target.id);
  const status = useStudy(state => statusOf(state.data, topicId));
  const save = useStudy(state => state.save);
  const [order] = useState(() => {
    const choices = drill?.slice(3,6) ?? [];
    for (let i=choices.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]] = [choices[j],choices[i]];
    }
    return choices;
  });
  function mark(ok: boolean) {
    setScore(grade(topicId,ok));
    if (ok && status === 2) void save({ type: 'status', topicId, status: 3 });
  }
  return <>
    <small role="status">{statuses[status]}</small>
    <MathText>{question}</MathText>
    {drill ? <div className={styles.actions}>{order.map(choice => <button className={styles.secondary} key={choice}
      disabled={!!answer} data-correct={answer && (choice === answer || choice === drill[3]) ? choice === drill[3] : undefined}
      onClick={() => {reveal(choice); mark(choice === drill[3]);}}>{choice}</button>)}</div>
      : !answer && <button className={styles.primary} onClick={() => reveal('open')}>Сверить ответ</button>}
    {answer && <>
      {drill && <p role="status">{answer === drill[3] ? 'Верно' : 'Правильный вариант — ' + drill[3]}</p>}
      <MathText>{solution}</MathText>
      <Link to={topicPath(target.id)}>Открыть разбор · {target.title} →</Link>
      {score ? <p role="status">Следующее повторение · {new Date(score.due).toLocaleDateString('ru')}</p> :
        <div className={styles.actions}>
          <button className={styles.secondary} onClick={() => mark(false)}>Нужно повторить</button>
          <button className={styles.primary} onClick={() => mark(true)}>Вспомнил</button>
        </div>}
    </>}
    <div className={styles.actions}><button className={styles.secondary} onClick={next}>{score ? 'Дальше →' : 'Пропустить →'}</button></div>
  </>;
}
