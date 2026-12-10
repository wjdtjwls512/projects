import type { SavedMovie } from "./favorites";

interface WatchedMovie {
  id: number;
  title: string;
  watchedAt: string;
  note?: string;
}

const key = "cinefile:watched";

export const getWatched = (): WatchedMovie[] => {
  try {
    const records = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
};

export const toggleWatched = ({ id, title }: SavedMovie) => {
  const records = getWatched();
  const alreadyWatched = records.some((movie) => movie.id === id);
  const next = alreadyWatched
    ? records.filter((movie) => movie.id !== id)
    : [{ id, title, watchedAt: new Date().toISOString() }, ...records];
  localStorage.setItem(key, JSON.stringify(next));
  return !alreadyWatched;
};

export const saveWatchedNote = (id: number, note: string) => {
  const records = getWatched();
  if (!records.some((movie) => movie.id === id)) return false;
  localStorage.setItem(key, JSON.stringify(
    records.map((movie) => movie.id === id ? { ...movie, note: note.trim().slice(0, 120) } : movie),
  ));
  return true;
};
