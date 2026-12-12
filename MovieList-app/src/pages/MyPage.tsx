import { useState } from "react";
import { Link } from "react-router-dom";
import Menu from "../components/Menu";
import { getFavorites } from "../lib/favorites";
import { downloadWatchedCsv, getWatched } from "../lib/watched";
import "./MyPage.css";

const watchedDate = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" });

const MyPage = () => {
  const favorites = getFavorites();
  const watched = getWatched();
  const [watchQuery, setWatchQuery] = useState("");
  const [watchOrder, setWatchOrder] = useState("newest");
  const query = watchQuery.trim().normalize("NFC").toLowerCase();
  const visibleWatched = watched.filter((movie) =>
    [movie.title, movie.note ?? ""].some((value) =>
      value.normalize("NFC").toLowerCase().includes(query),
    ),
  ).sort((first, second) => {
    if (watchOrder === "title") return first.title.localeCompare(second.title, "ko");
    if (watchOrder === "oldest") return first.watchedAt.localeCompare(second.watchedAt);
    return second.watchedAt.localeCompare(first.watchedAt);
  });
  const [pickedId, setPickedId] = useState<number>();
  const picked = favorites.find((movie) => movie.id === pickedId);

  const pickMovie = () => {
    const candidates = favorites.filter((movie) => movie.id !== pickedId);
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    if (next) setPickedId(next.id);
  };

  return (
    <>
      <Menu />
      <main className="my-cinema">
        <header className="cinema-banner">
          <div>
            <p className="eyebrow">MY CINEFILE</p>
            <h1>나의 영화 기록</h1>
            <p>보고 싶은 이야기와 취향을 차곡차곡 쌓아보세요.</p>
          </div>
          <div className="cinema-total">
            <span>찜한 영화</span>
            <strong>{favorites.length}<small>편</small></strong>
          </div>
        </header>
        <section className="cinema-picker" aria-labelledby="cinema-picker-title">
          <div>
            <h2 id="cinema-picker-title">오늘 뭐 볼까?</h2>
            <p aria-live="polite">
              {picked ? `오늘의 영화는 ‘${picked.title}’!` : "찜한 영화 중 한 편을 무작위로 골라드려요."}
            </p>
          </div>
          <div className="cinema-picker-actions">
            {picked && <Link to={`/movie/${picked.id}`}>영화 상세 보기</Link>}
            {favorites.length === 0 ? (
              <Link to="/">영화 둘러보기</Link>
            ) : (
              (!picked || favorites.length > 1) && (
                <button type="button" onClick={pickMovie}>
                  {picked ? "다른 영화 뽑기" : "한 편 뽑기"}
                </button>
              )
            )}
          </div>
        </section>
        <section className="cinema-shelf" aria-labelledby="cinema-shelf-title">
          <div className="cinema-shelf-heading">
            <h2 id="cinema-shelf-title">최근 찜한 영화</h2>
            {favorites.length > 0 && <Link to="/heart">전체 보기 →</Link>}
          </div>
          {favorites.length > 0 ? (
            <ul className="cinema-posters">
              {favorites.slice(0, 4).map((movie) => (
                <li key={movie.id}>
                  <Link to={`/movie/${movie.id}`}>
                    {movie.poster_path ? (
                      <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} alt="" loading="lazy" />
                    ) : (
                      <span className="cinema-placeholder" aria-hidden="true">포스터 없음</span>
                    )}
                    <span>{movie.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="cinema-empty">
              <span aria-hidden="true">♡</span>
              <h3>마음에 드는 영화를 모아보세요</h3>
              <p>영화 상세 화면에서 찜하면 여기에 표시돼요.</p>
              <Link to="/">영화 둘러보기 →</Link>
            </div>
          )}
        </section>
        <section className="cinema-shelf" aria-labelledby="cinema-watched-title">
          <div className="cinema-shelf-heading">
            <h2 id="cinema-watched-title">본 영화 기록</h2>
            <span role="status">{query ? `검색 결과 ${visibleWatched.length}편` : `${watched.length}편`}</span>
          </div>
          {watched.length > 0 && (
            <div className="cinema-watch-tools">
              <div className="cinema-watch-search">
                <label htmlFor="cinema-watch-query">관람 기록 검색</label>
                <input
                  id="cinema-watch-query"
                  type="search"
                  placeholder="영화 제목 또는 감상평"
                  value={watchQuery}
                  onChange={(event) => setWatchQuery(event.target.value)}
                />
              </div>
              <div className="cinema-watch-search">
                <label htmlFor="cinema-watch-order">정렬</label>
                <select id="cinema-watch-order" value={watchOrder}
                  onChange={(event) => setWatchOrder(event.target.value)}>
                  <option value="newest">최신 기록순</option>
                  <option value="oldest">오래된 기록순</option>
                  <option value="title">제목순</option>
                </select>
              </div>
              <button className="cinema-watch-export" type="button"
                disabled={visibleWatched.length === 0}
                onClick={() => downloadWatchedCsv(visibleWatched)}>
                {query ? "검색 결과 CSV 다운로드" : "CSV 다운로드"}
              </button>
            </div>
          )}
          {visibleWatched.length > 0 ? (
            <ul className="cinema-watched-list">
              {visibleWatched.map((movie) => (
                <li key={movie.id}>
                  <Link to={`/movie/${movie.id}`}>{movie.title}</Link>
                  <time dateTime={movie.watchedAt}>{watchedDate.format(new Date(movie.watchedAt))}</time>
                  {movie.note && <p className="cinema-watch-note">{movie.note}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="cinema-empty">
              <p>{watched.length > 0
                ? "검색어와 일치하는 관람 기록이 없어요."
                : "영화 상세 화면에서 ‘봤어요’를 누르면 여기에 기록돼요."}</p>
            </div>
          )}
        </section>
      </main>
    </>
  );
};

export default MyPage;
