import { useState } from "react";
import { Link } from "react-router-dom";
import Menu from "../components/Menu";
import { getFavorites } from "../lib/favorites";
import "./MyPage.css";

const MyPage = () => {
  const favorites = getFavorites();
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
      </main>
    </>
  );
};

export default MyPage;
