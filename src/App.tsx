import { Practice } from './Practice';
import { invoke } from '@tauri-apps/api/core';
import { Layers, ArrowUpRight, BookOpen, Bookmark, ChevronRight, CircleAlert, CircleCheck, FileText, FlaskConical, LayoutGrid, Network, PanelLeft, Search, Settings as SettingsIcon, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { version } from '../package.json';
import { formatTicket, searchTopics, ticketPath, tickets, topicPath, topicsById } from './content';
import { FindBar } from './FindBar';
import { Bookmarks, Catalog, Exam, Overview } from './Library';
import { LectureCatalog, LectureViewer } from './Lectures';
import { readPreferences, shortcutFor, shortcutLabel, shortcuts } from './preferences';
import { TicketPage, TopicPage } from './Reading';
import { Settings } from './Settings';
import { desktop, useStudy } from './study';
import styles from './App.module.css';

const KnowledgeMap = lazy(() => import('./KnowledgeMap').then(({ KnowledgeMap }) => ({ default: KnowledgeMap })));

const navigation = [
  { path: '/', label: 'Обзор', icon: LayoutGrid },
  { path: '/tickets', label: 'Билеты', icon: BookOpen },
  { path: '/lectures', label: 'Лекции', icon: FileText },
  { path: '/graph', label: 'Карта знаний', icon: Network },
  { path: '/bookmarks', label: 'Избранное', icon: Bookmark },
  { path: '/practice', label: 'Самопроверка', icon: Layers },
  { path: '/exam', label: 'Режим экзамена', icon: FlaskConical },
];

function SearchDialog({ close, dismissKey }: { close: () => void; dismissKey: string }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => searchTopics(query), [query]);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog ref={dialog} className={styles.searchDialog} aria-label="Поиск по материалам" onClose={close}
    onCancel={(event) => event.preventDefault()}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.searchPanel}>
      <label className={styles.searchField}>
        <Search size={19} />
        <input autoFocus aria-label="Поиск по материалам" value={query} onChange={(event) => {
          setQuery(event.target.value);
          setSelected(0);
        }} onKeyDown={(event) => {
          if (event.defaultPrevented || !results.length || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            const next = (selected + step + results.length) % results.length;
            setSelected(next);
            dialog.current?.querySelectorAll('li')[next]?.scrollIntoView({ block: 'nearest' });
          } else if (event.key === 'Enter' && results[selected]) {
            event.preventDefault();
            navigate(topicPath(results[selected].id));
            close();
          }
        }}
          placeholder="Найти тему, билет или определение…" />
        <button type="button" className={styles.key} onClick={close} aria-label="Закрыть поиск">{shortcutLabel(dismissKey)}</button>
      </label>
      <ul className={styles.searchResults}>
        {results.map((topic, index) => <li key={topic.id}><Link to={topicPath(topic.id)} onClick={close}
          data-selected={index === selected} aria-current={index === selected ? 'true' : undefined}>
          <div><strong>{topic.title}</strong><small>{topic.category}</small></div><ArrowUpRight size={16} />
        </Link></li>)}
      </ul>
      {results.length === 0 && <p className={styles.searchEmpty}>По этому запросу ничего не найдено.</p>}
    </div>
  </dialog>;
}

export function App() {
  return <LectureViewer><Workspace />{desktop && <UpdateNotice />}</LectureViewer>;
}

function UpdateNotice() {
  const [latest, setLatest] = useState<string | null>(null);
  const [openFailed, setOpenFailed] = useState(false);

  useEffect(() => {
    void invoke<string | null>('check_update').then(setLatest).catch((error) => {
      console.warn('Не удалось проверить обновления Discrete', error);
    });
  }, []);

  if (!latest) return null;
  return <aside className={styles.updateNotice} role="status">
    <div>
      <strong>Доступна версия Discrete {latest}</strong>
      {openFailed
        ? <p>Откройте github.com/duttonx/discrete/releases/latest в браузере.</p>
        : <button className={styles.primary} onClick={() => {
            void invoke('open_release').catch(() => setOpenFailed(true));
          }}>Открыть релиз на GitHub</button>}
    </div>
    <button className={styles.iconButton} aria-label="Закрыть уведомление" onClick={() => setLatest(null)}>
      <X size={17} />
    </button>
  </aside>;
}

function Workspace() {
  const location = useLocation();
  const navigate = useNavigate();
  const { ready, pending, error, load, data } = useStudy();
  const preferences = useMemo(() => readPreferences(data.preferences), [data.preferences]);
  const [sidebar, setSidebar] = useState<boolean | null>(null);
  const [modal, setModal] = useState<'search' | 'settings'>();
  const [findRoute, setFindRoute] = useState<string>();
  const resumed = useRef(false);
  const main = useRef<HTMLElement>(null);
  const find = findRoute === location.key;
  const toggleSidebar = () => setSidebar((value) => !(value ?? matchMedia('(min-width: 801px)').matches));
  const current = navigation.find(({ path }) => path === location.pathname);
  const activeSection = current?.label ?? (location.pathname.startsWith('/tickets/') ? 'Билеты' : 'Материалы');

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!ready || resumed.current) return;
    resumed.current = true;
    const lastTopic = data.lastPath?.match(/^\/topics\/([^/]+)$/)?.[1];
    if (preferences.startup === 'resume' && location.pathname === '/' && lastTopic && topicsById.has(lastTopic)) {
      void navigate(topicPath(lastTopic), { replace: true });
    }
  }, [ready, data.lastPath, preferences.startup, location.pathname, navigate]);

  useEffect(() => {
    setFindRoute(undefined);
  }, [location.key]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element) || event.target.closest('[data-hotkey-capture]')) return;
      const binding = shortcutFor(event);
      const action = shortcuts.find((shortcut) => preferences.bindings[shortcut.action] === binding)?.action;
      if (!action) return;
      const dialog = document.querySelector<HTMLDialogElement>('dialog[open]');
      if (dialog) {
        if (action === 'dismiss') {
          event.preventDefault();
          if (!event.repeat) {
            if (modal) setModal(undefined);
            else dialog.close();
          }
        }
        return;
      }
      const editable = event.target.closest('input, textarea, select, [contenteditable="true"]');
      if (editable && ['sidebar', 'previousTicket', 'nextTicket'].includes(action)) return;
      const { pathname, search } = location;
      switch (action) {
        case 'search':
        case 'settings':
          event.preventDefault();
          if (!event.repeat) setModal(action);
          break;
        case 'find':
          event.preventDefault();
          if (/^\/(?:topics|tickets)\//.test(pathname) || pathname === '/exam') {
            if (find) main.current?.previousElementSibling?.querySelector('input')?.select();
            else setFindRoute(location.key);
          }
          break;
        case 'sidebar':
          event.preventDefault();
          if (!event.repeat) toggleSidebar();
          break;
        case 'previousTicket':
        case 'nextTicket': {
          const number = pathname.match(/^\/tickets\/(\d+)$/)?.[1];
          const topic = pathname.match(/^\/topics\/([^/]+)$/)?.[1];
          const from = topic ? new URLSearchParams(search).get('ticket') : null;
          const index = tickets.findIndex((ticket) => String(ticket.number) === number
            || (topic && String(ticket.number) === from && ticket.questions.includes(topic)));
          if (index < 0) break;
          event.preventDefault();
          const ticket = tickets[index + (action === 'previousTicket' ? -1 : 1)];
          if (ticket && !event.repeat) void navigate(ticketPath(ticket));
          break;
        }
        case 'dismiss':
          if (find) {
            event.preventDefault();
            setFindRoute(undefined);
          }
          break;
      }
    }
    window.addEventListener('keydown', handleShortcut, true);
    return () => window.removeEventListener('keydown', handleShortcut, true);
  }, [find, location, modal, navigate, preferences.bindings]);

  return <div className={styles.shell} data-sidebar={sidebar === null ? undefined : sidebar} data-finding={find}
    style={{ '--reading-text-size': preferences.readingSize + 'px' } as CSSProperties}>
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
    </aside>
    <div className={styles.workArea}>
      <header className={styles.topbar}>
        <button type="button" onClick={toggleSidebar} className={styles.iconButton} aria-label="Переключить боковую панель"
          title={shortcutLabel(preferences.bindings.sidebar)}>
          <PanelLeft size={17} />
        </button>
        <div className={styles.breadcrumb}><span>Дискретная математика</span><ChevronRight size={13} /><strong>{activeSection}</strong></div>
        <button type="button" className={styles.searchButton} onClick={() => setModal('search')}>
          <Search size={16} /><span>Поиск</span><kbd>{shortcutLabel(preferences.bindings.search)}</kbd>
        </button>
        <button type="button" className={styles.iconButton} onClick={() => setModal('settings')} aria-label="Настройки"
          title={'Настройки · ' + shortcutLabel(preferences.bindings.settings)}>
          <SettingsIcon size={18} />
        </button>
      </header>
      {find && <FindBar main={main} close={() => setFindRoute(undefined)} />}
      <main ref={main} className={styles.main}>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/tickets" element={<Catalog />} />
          <Route path="/tickets/:number" element={<TicketPage />} />
          <Route path="/lectures" element={<LectureCatalog />} />
          <Route path="/topics/:id" element={<TopicPage />} />
          <Route path="/graph" element={<Suspense fallback={<p className={styles.page}>Открываем карту знаний…</p>}><KnowledgeMap /></Suspense>} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className={styles.statusBar} role="status">
        {error ? <><CircleAlert size={14} />{error}{!ready && <button type="button" onClick={() => void load()}>Повторить</button>}</>
          : <><CircleCheck size={14} />{!ready ? 'Открываем хранилище…' : pending ? 'Сохраняем…' : 'Данные сохранены локально'}</>}
        <span>Discrete. {version}</span>
      </footer>
    </div>
    {modal === 'search' && <SearchDialog close={() => setModal(undefined)} dismissKey={preferences.bindings.dismiss} />}
    {modal === 'settings' && <Settings preferences={preferences} close={() => setModal(undefined)} />}
  </div>;
}
