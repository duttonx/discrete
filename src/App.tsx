import { ArrowUpRight, BookOpen, Bookmark, ChevronRight, CircleAlert, CircleCheck, FileText, FlaskConical, LayoutGrid, Network, PanelLeft, Search } from 'lucide-react';
import { lazy, Suspense, useDeferredValue, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import { create } from 'zustand';
import { formatTicket, searchTopics, ticketPath, tickets, topicPath } from './content';
import { Bookmarks, Catalog, Exam, Overview } from './Library';
import { LectureCatalog, LectureViewer } from './Lectures';
import { TicketPage, TopicPage } from './Reading';
import { desktop, useStudy } from './study';
import styles from './App.module.css';

const KnowledgeMap = lazy(() => import('./KnowledgeMap').then(({ KnowledgeMap }) => ({ default: KnowledgeMap })));

const navigation = [
  { path: '/', label: 'Обзор', icon: LayoutGrid },
  { path: '/tickets', label: 'Билеты', icon: BookOpen },
  { path: '/lectures', label: 'Лекции', icon: FileText },
  { path: '/graph', label: 'Карта знаний', icon: Network },
  { path: '/bookmarks', label: 'Избранное', icon: Bookmark },
  { path: '/exam', label: 'Режим экзамена', icon: FlaskConical },
];

const useWorkspace = create<{ sidebar: boolean | null; search: boolean; toggleSidebar: () => void }>((set) => ({
  sidebar: null,
  search: false,
  toggleSidebar: () => set(({ sidebar }) => ({ sidebar: !(sidebar ?? matchMedia('(min-width: 801px)').matches) })),
}));

function SearchDialog() {
  const [query, setQuery] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => useWorkspace.setState({ search: false });
  const results = searchTopics(useDeferredValue(query));

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog ref={dialog} className={styles.searchDialog} onClose={close}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.searchPanel}>
      <label className={styles.searchField}>
        <Search size={19} />
        <input autoFocus aria-label="Поиск по материалам" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти тему, билет или определение…" />
        <button type="button" className={styles.key} onClick={close}>Esc</button>
      </label>
      <ul className={styles.searchResults}>
        {results.map((topic) => <li key={topic.id}><Link to={topicPath(topic.id)} onClick={close}>
          <div><strong>{topic.title}</strong><small>{topic.category}</small></div><ArrowUpRight size={16} />
        </Link></li>)}
      </ul>
      {results.length === 0 && <p className={styles.searchEmpty}>По этому запросу ничего не найдено.</p>}
    </div>
  </dialog>;
}

export function App() {
  return <LectureViewer><Workspace /></LectureViewer>;
}

function Workspace() {
  const location = useLocation();
  const { sidebar, search, toggleSidebar } = useWorkspace();
  const { ready, pending, error, load } = useStudy();
  const current = navigation.find(({ path }) => path === location.pathname);
  const activeSection = current?.label ?? (location.pathname.startsWith('/tickets/') ? 'Билеты' : 'Материалы');

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        useWorkspace.setState({ search: true });
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return <div className={styles.shell} data-sidebar={sidebar === null ? undefined : sidebar}>
    <aside className={styles.sidebar}>
      <Link to="/" className={styles.brand} aria-label="Discrete. Главная">
        <span className={styles.mark} aria-hidden="true">𝒟</span> <span>Discrete<span>.</span></span>
      </Link>
      <nav aria-label="Разделы приложения" className={styles.navigation}>
        <h2>Пространство</h2>
        {navigation.map(({ path, label, icon: Icon }) =>
          <NavLink key={path} to={path} className={styles.navLink} end={path === '/'}>
            <Icon size={17} strokeWidth={1.7} />{label}
          </NavLink>)}
        <h2 className={styles.libraryLabel}>Экзаменационные билеты</h2>
        {tickets.map((ticket) => <NavLink key={ticket.number} to={ticketPath(ticket)} className={styles.sideTicket}>
          <span>{formatTicket(ticket.number)}</span><span>{ticket.title}</span>
        </NavLink>)}
      </nav>
      <div className={styles.sideFooter}><span />{desktop ? 'Локальная библиотека' : 'Предпросмотр в браузере'}</div>
    </aside>
    <div className={styles.workArea}>
      <header className={styles.topbar}>
        <button type="button" onClick={toggleSidebar} className={styles.iconButton} aria-label="Переключить боковую панель">
          <PanelLeft size={17} />
        </button>
        <div className={styles.breadcrumb}><span>Дискретная математика</span><ChevronRight size={13} /><strong>{activeSection}</strong></div>
        <button type="button" className={styles.searchButton} onClick={() => useWorkspace.setState({ search: true })}>
          <Search size={16} /><span>Поиск</span><kbd>Ctrl K</kbd>
        </button>
      </header>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/tickets" element={<Catalog />} />
          <Route path="/tickets/:number" element={<TicketPage />} />
          <Route path="/lectures" element={<LectureCatalog />} />
          <Route path="/topics/:id" element={<TopicPage />} />
          <Route path="/graph" element={<Suspense fallback={<p className={styles.page}>Открываем карту знаний…</p>}><KnowledgeMap /></Suspense>} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className={styles.statusBar} role="status">
        {error ? <><CircleAlert size={14} />{error}{!ready && <button type="button" onClick={() => void load()}>Повторить</button>}</>
          : <><CircleCheck size={14} />{!ready ? 'Открываем хранилище…' : pending ? 'Сохраняем…' : 'Данные сохранены локально'}</>}
        <span>Discrete. 0.1.0</span>
      </footer>
    </div>
    {search && <SearchDialog />}
  </div>;
}
