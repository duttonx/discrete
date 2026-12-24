import { ArrowUpRight, FileText, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Topic } from './content';
import { lectureHref, lectures, referencesFor, type Lecture } from './lectureData';
import { readPreferences } from './preferences';
import { useStudy } from './study';
import styles from './App.module.css';

type Pdf = { lecture: Lecture; href: string };
const LectureViewerContext = createContext<((pdf: Pdf) => void) | null>(null);

function LectureDialog({ pdf, close }: { pdf: Pdf; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dismiss = useStudy((state) => readPreferences(state.data.preferences).bindings.dismiss);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog ref={dialog} className={styles.lectureDialog} aria-labelledby="lecture-title" onClose={close}
    onCancel={(event) => { if (dismiss !== 'Escape') event.preventDefault(); }}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.lectureDialogBody}>
      <header>
        <h2 id="lecture-title">Лекция {pdf.lecture.number}. {pdf.lecture.title}</h2>
        <button type="button" autoFocus className={styles.iconButton} aria-label="Закрыть лекцию" onClick={close}><X size={20} /></button>
      </header>
      <iframe src={pdf.href} title={'PDF · ' + pdf.lecture.title} />
    </div>
  </dialog>;
}

export function LectureViewer({ children }: { children: ReactNode }) {
  const [pdf, setPdf] = useState<Pdf>();
  return <LectureViewerContext.Provider value={setPdf}>
    {children}
    {pdf && <LectureDialog pdf={pdf} close={() => setPdf(undefined)} />}
  </LectureViewerContext.Provider>;
}

export function LectureLink({ lecture, href = lectureHref(lecture), children }: {
  lecture: Lecture;
  href?: string;
  children: ReactNode;
}) {
  const showLecture = useContext(LectureViewerContext);
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={(event) => {
    if (!showLecture || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    showLecture({ lecture, href });
  }}>{children}</a>;
}

export function LectureReferences({ topic }: { topic: Topic }) {
  const refs = referencesFor(topic);
  return refs.length ? <ul className={styles.lectureReferences} aria-label="Лекции к вопросу">
    {refs.map(({ lecture, startPage, location }) => <li key={lectureHref(lecture, startPage)}>
      <LectureLink lecture={lecture} href={lectureHref(lecture, startPage)}>
        <FileText size={14} />
        <span>
          Лекция {lecture.number}{lecture.number >= 8 && ' · ' + lecture.language}
          {location && <small>{location}</small>}
        </span>
      </LectureLink>
    </li>)}
  </ul> : null;
}

export function LectureCatalog() {
  return <div className={styles.page}>
    <div className={styles.pageHeading}><h1>Лекции</h1></div>
    <ul className={styles.list}>
      {lectures.map((lecture) => <li key={lecture.id} className={styles.listRow}>
        <LectureLink lecture={lecture}>
          <strong>Лекция {lecture.number}. {lecture.title}</strong>
          <small>{lecture.language} · PDF</small>
        </LectureLink>
        <ArrowUpRight size={17} aria-hidden="true" />
      </li>)}
    </ul>
  </div>;
}
