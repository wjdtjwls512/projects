import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import Menu from "../components/Menu";
import "./MovieInfo.css";
import { isFavorite, toggleFavorite } from "../lib/favorites";

import { getWatched, saveWatchedNote, toggleWatched } from "../lib/watched";

const API_KEY = import.meta.env.VITE_API_KEY;

interface MovieItem {
  id: number;
  title: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
  overview: string;
}

const MovieInfo = () => {
  const nav = useNavigate();
  const { id } = useParams();
  const [movieInfo, setMovieInfo] = useState<MovieItem | null>(null);
  const [favorite, setFavorite] = useState(false);

  const [watched, setWatched] = useState(false);
  const [note, setNote] = useState("");
  const [noteStatus, setNoteStatus] = useState("");

  useEffect(() => {
    const url = `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=ko-KR`;
    const getMovieInfoData = async () => {
      try {
        const movieInfo = await axios.get(url);
        setMovieInfo(movieInfo.data);
        setFavorite(isFavorite(movieInfo.data.id));
        const record = getWatched().find((movie) => movie.id === movieInfo.data.id);
        setWatched(Boolean(record));
        setNote(record?.note ?? "");
        setNoteStatus("");
      } catch (error) {
        console.log(error);
      }
    };
    getMovieInfoData();
  }, [id]);
  if (!movieInfo) {
    return <div>로딩 중...</div>;
  }

  return (
    <>
      <Menu />
      <main className="Info">
        <div className="info-section">
          <div className="detail-poster">
            <img
              src={
                movieInfo.poster_path
                  ? `https://image.tmdb.org/t/p/w500${movieInfo.poster_path}`
                  : `https://placehold.co/500x750/222/fff?text=No+Poster`
              }
              alt={`${movieInfo.title} 포스터`}
            />
          </div>
          <div className="detail-copy">
            <p className="eyebrow">FILM DETAIL</p>
            <h1>{movieInfo.title}</h1>
            <div className="film-meta">
              <span>★ {movieInfo.vote_average.toFixed(1)}</span>
              <span>{movieInfo.release_date || "개봉일 미정"}</span>
            </div>
            <p className="overview">{movieInfo.overview || "아직 등록된 줄거리가 없습니다."}</p>
            <div className="detail-actions">
              <button type="button" onClick={() => setFavorite(toggleFavorite(movieInfo))}>
                {favorite ? "♥ 찜한 영화" : "♡ 찜하기"}
              </button>
              <button
                type="button"
                aria-pressed={watched}
                onClick={() => {
                  if (watched && note.trim() && !window.confirm("관람 기록과 감상평을 함께 삭제할까요?")) return;
                  setWatched(toggleWatched(movieInfo));
                  setNote("");
                  setNoteStatus("");
                }}
              >
                {watched ? "✓ 봤어요" : "봤어요"}
              </button>
              <button type="button" onClick={() => nav(-1)}>← 목록으로 돌아가기</button>
            </div>
            {watched && (
              <form className="watch-note" onSubmit={(event) => {
                event.preventDefault();
                try {
                  const saved = saveWatchedNote(movieInfo.id, note);
                  setNoteStatus(saved ? "저장했어요." : "먼저 관람 기록을 추가해 주세요.");
                } catch {
                  setNoteStatus("감상평을 저장할 수 없어요.");
                }
              }}>
                <label htmlFor="watch-note">한 줄 감상평</label>
                <input id="watch-note" type="text" maxLength={120} value={note}
                  placeholder="가장 기억에 남는 장면이나 느낌"
                  onChange={(event) => {
                    setNote(event.target.value);
                    setNoteStatus("");
                  }}
                />
                <button type="submit">저장</button>
                <small>{note.length}/120<span role="status">{noteStatus && ` · ${noteStatus}`}</span></small>
              </form>
            )}
          </div>
        </div>
      </main>
    </>
  );
};

export default MovieInfo;
