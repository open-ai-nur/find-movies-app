import { useLanguage } from "../contexts/LanguageContext";
import { useMovieContext } from "../contexts/MovieContext";
import MovieCard from "../components/MovieCard";
import { getMediaKey } from "../types";

function Favorites() {
  const { t } = useLanguage();
  const { favorites } = useMovieContext();

  if (favorites.length > 0) {
    return (
      <div>
        <div className="pattern"></div>
        <div className="wrapper">
          <div className="all-movies favorites">
            <h2 className="mt-9">{t.yourFavorites}</h2>
            <ul>
              {favorites.map((movie) => <MovieCard key={getMediaKey(movie)} movie={movie} refreshVotes />)}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="pattern"></div>
      <div className="wrapper">
        <div className="all-movies favorites-empty">
          <h2>{t.emptyFavorites}</h2>
          <p>{t.hint}</p>
        </div>
      </div>
    </div>
  );
}

export default Favorites;
