import { invoke } from '@tauri-apps/api/core';
import { X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { defaultBindings, readingSizes, shortcutFor, shortcutLabel, shortcuts, type Preferences, type Shortcut } from './preferences';
import { desktop, useStudy, type Bookmark, type StudyBackup, type TopicState } from './study';
import styles from './App.module.css';

type SettingsProps = { preferences: Preferences; close: () => void };
const maxBackupSize = 10 * 1024 * 1024;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isId = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isTopic = (value: unknown): value is TopicState => isRecord(value)
  && isId(value.topicId) && typeof value.note === 'string'
  && (value.status === 0 || value.status === 1 || value.status === 2 || value.status === 3);
const isBookmark = (value: unknown): value is Bookmark => isRecord(value) && isId(value.topicId) && isId(value.sectionId);

function decodeBackup(text: string): StudyBackup {
  const value: unknown = JSON.parse(text);
  if (!isRecord(value) || value.format !== 'discrete-study' || value.version !== 1
    || !Array.isArray(value.topics) || !value.topics.every(isTopic)
    || !Array.isArray(value.bookmarks) || !value.bookmarks.every(isBookmark)
    || new Set(value.topics.map(({ topicId }) => topicId)).size !== value.topics.length) {
    throw new Error('Invalid study backup');
  }
  return {
    topics: value.topics.map(({ topicId, status, note }) => ({ topicId, status, note })),
    bookmarks: value.bookmarks.map(({ topicId, sectionId }) => ({ topicId, sectionId })),
  };
}

function BackupSettings() {
  const { ready, pending, save } = useStudy();
  const [backup, setBackup] = useState<{ fileName: string; data: StudyBackup }>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function exportBackup() {
    setMessage('');
    const { topics, bookmarks } = useStudy.getState().data;
    const json = JSON.stringify({ format: 'discrete-study', version: 1, topics, bookmarks }, null, 2);
    if (desktop) {
      setBusy(true);
      try {
        const path = await invoke<string | null>('save_backup', { json });
        if (path) setMessage('Копия сохранена в ' + path);
      } catch {
        setMessage('Не удалось сохранить копию. Проверьте права на запись или выберите другую папку.');
      } finally {
        setBusy(false);
      }
      return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'discrete-study.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function selectBackup(file?: File) {
    if (!file) return;
    setBackup(undefined);
    setMessage('');
    if (file.size > maxBackupSize) {
      setMessage('Выберите JSON-файл размером до 10 МБ.');
      return;
    }
    setBusy(true);
    try {
      setBackup({ fileName: file.name, data: decodeBackup((await file.text()).replace(/^\uFEFF/, '')) });
    } catch {
      setMessage('Не удалось прочитать файл. Выберите резервную копию Discrete.');
    } finally {
      setBusy(false);
    }
  }

  async function importBackup() {
    if (!backup) return;
    setBusy(true);
    if (await save({ type: 'importBackup', ...backup.data })) {
      setBackup(undefined);
      setMessage('Прогресс, заметки и избранное импортированы.');
    } else {
      setMessage('Не удалось импортировать данные.');
    }
    setBusy(false);
  }

  return <section className={styles.settingsSection} aria-labelledby="backup-title">
    <h3 id="backup-title">Резервная копия</h3>
    <p>Прогресс, сохранённые заметки и избранное в одном JSON-файле.</p>
    <div className={styles.settingsActions}>
      <button type="button" className={styles.secondary} disabled={!ready || pending > 0 || busy} onClick={exportBackup}>Экспортировать JSON</button>
      <button type="button" className={styles.secondary} disabled={!ready || busy} onClick={() => input.current?.click()}>Выбрать JSON для импорта</button>
      <input ref={input} type="file" accept=".json,application/json" hidden onChange={(event) => {
        void selectBackup(event.currentTarget.files?.[0]);
        event.currentTarget.value = '';
      }} />
    </div>
    {backup && <div className={styles.backupConfirmation}>
      <strong>{backup.fileName}</strong>
      <p>Тем с данными: {backup.data.topics.length}. Закладок: {backup.data.bookmarks.length}. Прогресс и сохранённые заметки для совпавших тем будут заменены, новые закладки будут добавлены.</p>
      <div className={styles.settingsActions}>
        <button type="button" className={styles.primary} onClick={() => void importBackup()} disabled={busy || pending > 0}>Импортировать</button>
        <button type="button" className={styles.secondary} onClick={() => setBackup(undefined)} disabled={busy}>Отмена</button>
      </div>
    </div>}
    {message && <p role="status">{message}</p>}
  </section>;
}

export function Settings({ preferences, close }: SettingsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { ready, save } = useStudy();
  const [tab, setTab] = useState<'general' | 'shortcuts'>('general');
  const [capture, setCapture] = useState<Shortcut>();
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function update(next: Preferences) {
    setWriting(true);
    setMessage('');
    const saved = await save({ type: 'preferences', value: JSON.stringify(next) });
    if (!saved) setMessage('Не удалось сохранить настройки.');
    setWriting(false);
    return saved;
  }

  function captureShortcut(event: KeyboardEvent<HTMLButtonElement>, action: Shortcut) {
    if (capture !== action || event.key === 'Tab') return;
    event.preventDefault();
    if (event.repeat || writing) return;
    const binding = shortcutFor(event.nativeEvent);
    if (!binding) {
      if (!['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) setMessage('Нажмите сочетание с Ctrl, Alt или Win либо клавишу Esc или F1–F12.');
      return;
    }
    const conflict = shortcuts.find((shortcut) => shortcut.action !== action && preferences.bindings[shortcut.action] === binding);
    if (conflict) {
      setMessage(`${shortcutLabel(binding)} уже назначено действию «${conflict.label}».`);
      return;
    }
    void update({ ...preferences, bindings: { ...preferences.bindings, [action]: binding } }).then((saved) => {
      if (saved) setCapture(undefined);
    });
  }

  function selectTab(next: typeof tab) {
    setTab(next);
    setCapture(undefined);
    setMessage('');
  }

  return <dialog ref={dialog} className={styles.settingsDialog} aria-labelledby="settings-title" onClose={close}
    onCancel={(event) => event.preventDefault()}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.settingsPanel}>
      <header className={styles.settingsHeader}>
        <h2 id="settings-title">Настройки</h2>
        <button type="button" className={styles.iconButton} aria-label="Закрыть настройки" onClick={close}><X size={20} /></button>
      </header>
      <div className={styles.switch} aria-label="Разделы настроек">
        <button type="button" aria-pressed={tab === 'general'} onClick={() => selectTab('general')}>Общие</button>
        <button type="button" aria-pressed={tab === 'shortcuts'} onClick={() => selectTab('shortcuts')}>Горячие клавиши</button>
      </div>
      {tab === 'general' ? <>
        <section className={styles.settingsSection}>
          <label className={styles.settingsRow}>
            <span>Размер текста и формул</span>
            <select className={styles.input} value={preferences.readingSize} disabled={!ready || writing}
              onChange={(event) => void update({ ...preferences, readingSize: Number(event.target.value) as Preferences['readingSize'] })}>
              {readingSizes.map((size) => <option key={size} value={size}>{size} пкс</option>)}
            </select>
          </label>
          <label className={styles.settingsRow}>
            <span>При запуске</span>
            <select className={styles.input} value={preferences.startup} disabled={!ready || writing}
              onChange={(event) => void update({ ...preferences, startup: event.target.value as Preferences['startup'] })}>
              <option value="overview">Открыть обзор</option>
              <option value="resume">Открыть последнюю тему</option>
            </select>
          </label>
        </section>
        <BackupSettings />
      </> : <section className={styles.settingsSection} aria-label="Назначения горячих клавиш">
        <ul className={styles.bindingList}>
          {shortcuts.map(({ action, label }) => <li key={action}>
            <span>{label}</span>
            <button type="button" className={styles.secondary} disabled={!ready || (writing && capture !== action)}
              data-hotkey-capture={capture === action ? '' : undefined}
              aria-label={capture === action ? label + ' — нажмите сочетание' : label + ' — изменить сочетание ' + shortcutLabel(preferences.bindings[action])}
              onKeyDown={(event) => captureShortcut(event, action)}
              onBlur={() => { if (capture === action) setCapture(undefined); }}
              onClick={() => {
                if (writing) return;
                setCapture(capture === action ? undefined : action);
                setMessage('');
              }}>
              {capture === action ? 'Нажмите сочетание…' : <kbd>{shortcutLabel(preferences.bindings[action])}</kbd>}
            </button>
          </li>)}
        </ul>
        <button type="button" className={styles.secondary} disabled={!ready || writing} onClick={() => {
          setCapture(undefined);
          void update({ ...preferences, bindings: defaultBindings });
        }}>Восстановить сочетания по умолчанию</button>
      </section>}
      {message && <p className={styles.settingsMessage} role="status">{message}</p>}
    </div>
  </dialog>;
}
