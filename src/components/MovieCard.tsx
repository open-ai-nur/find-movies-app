import { useLanguage } from "../contexts/LanguageContext";
import { useEffect, useRef, useState } from "react"
import { useMovieContext } from "../contexts/MovieContext"
import type { Movie } from "../types"
import MovieDetailsModal from "./MovieDetailsModal"
import FavoriteButton from "./FavoriteButton"
import VoteCount from "./VoteCount"

interface MovieCardProps {
  movie: Movie;
  refreshVotes?: boolean;
}

const MovieCard = ({ movie, refreshVotes = false }: MovieCardProps) => {
  const { t, locale } = useLanguage();
  const [localized, setLocalized] = useState<{ locale: string; title: string; poster_path: string | null }>();
  const cardRef = useRef<HTMLLIElement>(null);
  const { loadDetails } = useMovieContext();
  const { id, mediaType } = movie;

  useEffect(() => {
    if (!refreshVotes || !cardRef.current) return;
    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void loadDetails({ id, mediaType }).then(({ title, poster_path }) => {
        if (active) setLocalized({ locale, title, poster_path });
      }).catch(() => undefined);
    });
    observer.observe(cardRef.current);
    return () => { active = false; observer.disconnect(); };
  }, [refreshVotes, id, mediaType, loadDetails, locale]);

  const preview = localized?.locale === locale
    ? { ...movie, title: localized.title || movie.title, poster_path: localized.poster_path || movie.poster_path }
    : movie;
  const { title, vote_average, vote_count, poster_path, release_date, original_language } = preview;

  const [detailsOpen, setDetailsOpen] = useState(false);

  return (
    <li ref={cardRef}>
      <div
        className="movie-card group cursor-pointer"
        onClick={() => setDetailsOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            setDetailsOpen(true);
          }
        }}
      >
        <img
          loading="lazy"
          className="aspect-2/3 object-cover"
          src={poster_path ? `https://image.tmdb.org/t/p/w500${poster_path}` : `${import.meta.env.BASE_URL}No-Poster.png`}
          alt={title}
        />
        <FavoriteButton movie={movie} />
        <div className="movie-overlay"></div>
        <div className="mt-4">
          <h3>{title}</h3>
          {movie.mediaType === "tv" && <p className="mt-1 text-xs font-medium text-light-200">{t.series}</p>}
          <div className="content">
            <div className="rating">
              <img src={`${import.meta.env.BASE_URL}star-img.svg`} alt="" />
              <p>{vote_average ? vote_average.toFixed(2) : t.na}</p>
              <VoteCount count={vote_count} />
            </div>
            <span>•</span>
            <p className="lang">{original_language}</p>
            <span>•</span>
            <p className="year">{release_date ? release_date.split('-')[0] : t.na}</p>
          </div>
        </div>
      </div>

      {detailsOpen && (
        <MovieDetailsModal movie={preview} onClose={() => setDetailsOpen(false)} />
      )}
    </li>
  )
}

export default MovieCard
