import type { SavedMovie } from "./favorites";

interface WatchedMovie {
  id: number;
  title: string;
  watchedAt: string;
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
