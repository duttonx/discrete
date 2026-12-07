import { invoke, isTauri } from '@tauri-apps/api/core';
import { create } from 'zustand';

export const statuses = ['Не изучено', 'Изучаю', 'Понимаю', 'Готов ответить'] as const;
export type Status = 0 | 1 | 2 | 3;
export type TopicState = { topicId: string; status: Status; note: string };
export type Bookmark = { topicId: string; sectionId: string };
export type StudyBackup = { topics: TopicState[]; bookmarks: Bookmark[] };
type StudyData = StudyBackup & { lastPath: string | null; preferences: string | null };
type Change =
  | { type: 'status'; topicId: string; status: Status }
  | { type: 'note'; topicId: string; note: string }
  | ({ type: 'bookmark'; saved: boolean } & Bookmark)
  | { type: 'lastPath'; path: string }
  | { type: 'preferences'; value: string }
  | ({ type: 'importBackup' } & StudyBackup);

const empty: StudyData = { topics: [], bookmarks: [], lastPath: null, preferences: null };
const previewKey = 'discrete.study.v1';
export const desktop = isTauri();
const sameBookmark = (a: Bookmark, b: Bookmark) => a.topicId === b.topicId && a.sectionId === b.sectionId;

function previewData(): StudyData {
  const raw = localStorage.getItem(previewKey);
  return raw ? { ...empty, ...JSON.parse(raw) as Partial<StudyData> } : empty;
}

const repository = {
  async read(): Promise<StudyData> {
    return desktop ? invoke('read_study') : previewData();
  },
  async update(change: Change): Promise<StudyData> {
    if (desktop) return invoke('update_study', { change });
    const data = previewData();
    let updated: StudyData;
    if (change.type === 'lastPath') {
      updated = { ...data, lastPath: change.path };
    } else if (change.type === 'preferences') {
      updated = { ...data, preferences: change.value };
    } else if (change.type === 'importBackup') {
      const topics = new Map(data.topics.map((row) => [row.topicId, row]));
      for (const row of change.topics) topics.set(row.topicId, row);
      const bookmarks = [...data.bookmarks];
      for (const bookmark of change.bookmarks) {
        if (!bookmarks.some((saved) => sameBookmark(saved, bookmark))) bookmarks.unshift(bookmark);
      }
      updated = { ...data, topics: [...topics.values()], bookmarks };
    } else if (change.type === 'bookmark') {
      const bookmarks = data.bookmarks.filter((bookmark) => !sameBookmark(bookmark, change));
      const { topicId, sectionId } = change;
      updated = { ...data, bookmarks: change.saved ? [{ topicId, sectionId }, ...bookmarks] : bookmarks };
    } else {
      const current = data.topics.find(({ topicId }) => topicId === change.topicId)
        ?? { topicId: change.topicId, status: 0, note: '' };
      const next = change.type === 'status' ? { ...current, status: change.status } : { ...current, note: change.note };
      updated = { ...data, topics: [...data.topics.filter(({ topicId }) => topicId !== change.topicId), next] };
    }
    localStorage.setItem(previewKey, JSON.stringify(updated));
    return updated;
  },
};

type StudyStore = {
  data: StudyData;
  ready: boolean;
  pending: number;
  error: string | null;
  load: () => Promise<void>;
  save: (change: Change) => Promise<boolean>;
};

let writeQueue = Promise.resolve();

export const useStudy = create<StudyStore>((set, get) => ({
  data: empty,
  ready: false,
  pending: 0,
  error: null,
  async load() {
    set({ error: null });
    try {
      set({ data: await repository.read(), ready: true });
    } catch (error) {
      console.error(error);
      set({ error: 'Не удалось открыть хранилище.' });
    }
  },
  save(change) {
    if (!get().ready) return Promise.resolve(false);
    set(({ pending }) => ({ pending: pending + 1 }));
    const result = writeQueue.then(async () => {
      try {
        set({ data: await repository.update(change), error: null });
        return true;
      } catch (error) {
        console.error(error);
        set({ error: 'Не удалось сохранить изменение.' });
        return false;
      } finally {
        set(({ pending }) => ({ pending: pending - 1 }));
      }
    });
    writeQueue = result.then(() => {});
    return result;
  },
}));

export const statusOf = (data: StudyData, topicId: string) => data.topics.find((topic) => topic.topicId === topicId)?.status ?? 0;
