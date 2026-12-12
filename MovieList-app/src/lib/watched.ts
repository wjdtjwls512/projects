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

const csvCell = (value: string) => {
  const safe = /^\s*[=+@-]/u.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
};

export const downloadWatchedCsv = (records: WatchedMovie[]) => {
  const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" });
  const rows = [
    ["영화 제목", "기록 날짜", "한 줄 감상평"],
    ...records.map((movie) => [
      movie.title, dateFormat.format(new Date(movie.watchedAt)), movie.note ?? "",
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "movie-list-watched.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
