import { useLanguage } from "../contexts/LanguageContext";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import MovieDetailsModal from "./MovieDetailsModal";
import TrendingControls from "./TrendingControls";
import { getMediaKey, type TrendingTitle, type TrendingPeriod } from "../types";
import { getTrendingTitles, readTrendingCache, saveTrendingCache } from "../services/appwrite-api";
import Spinner from "./Spinner";

const fallbackPoster = `${import.meta.env.BASE_URL}No-Poster.png`;

const Trending = ({ revision }: { revision: number }) => {
  const { t, locale } = useLanguage();
  const [period, setPeriod] = useState<TrendingPeriod>("all");
  const [titles, setTitles] = useState(() => readTrendingCache("all"));
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selectedTitle, setSelectedTitle] = useState<TrendingTitle | null>(null);
  const [minimumCycleWidth, setMinimumCycleWidth] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let active = true;
    let timer: number;
    const load = async (attempt = 0) => {
      try {
        const next = await getTrendingTitles(period, locale);
        if (!active) return;
        saveTrendingCache(period, next);
        setTitles(next);
        setError(false);
      } catch (reason) {
        if (!active) return;
        if (attempt < 2) {
          const limited = reason instanceof Error && reason.message === "rate_limit";
          const delay = limited ? 61_000 - Date.now() % 60_000 : attempt ? 3000 : 800;
          timer = window.setTimeout(() => load(attempt + 1), delay);
          return;
        }
        console.error("Trending unavailable", reason);
        setError(true);
      }
    };
    setError(false);
    void load();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [period, locale, revision, retry]);

  const onPeriodChange = (next: TrendingPeriod) => {
    if (period === next) return;
    setPeriod(next);
    setTitles(readTrendingCache(next));
    setError(false);
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;
    if (!viewport || !list) return;

    const cards = Array.from(list.querySelectorAll("button"));
    const measure = () => {
      const widestCard = Math.max(...cards.map((card) => card.getBoundingClientRect().width));
      setMinimumCycleWidth(viewport.getBoundingClientRect().width + widestCard);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [titles]);

  const listStyle = { minWidth: minimumCycleWidth };

  const renderTitles = (duplicate = false) => titles?.map((title, index) => {
    const rank = index + 1;
    return (
      <li key={title.$id}>
        <button
          type="button"
          aria-label={`${title.media_type === "tv" ? t.tvDetails : t.movieDetails} №${rank}`}
          aria-haspopup="dialog"
          tabIndex={duplicate ? -1 : undefined}
          className="flex cursor-pointer items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          onMouseDown={duplicate ? (event) => event.preventDefault() : undefined}
          onClick={() => setSelectedTitle(title)}
        >
          <span className="trending-rank" aria-hidden="true">{rank}</span>
          <img
            src={title.poster_url ?? fallbackPoster}
            alt=""
            onError={(event) => {
              const poster = event.currentTarget;
              if (poster.getAttribute("src") !== fallbackPoster) poster.src = fallbackPoster;
            }}
          />
        </button>
      </li>
    );
  });

  return (
    <>
      <section className="trending relative z-10 w-full overflow-clip mt-0">
        <div className="wrapper !py-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>{t.trending}</h2>
            <TrendingControls period={period} onPeriodChange={onPeriodChange} />
          </div>
        </div>

        {!titles?.length ? (
          <div className="wrapper min-h-48 items-center justify-center gap-3 text-gray-100">
            {error ? (
              <>
                <p>{t.trendsError}</p>
                <button type="button" className="cursor-pointer text-light-100 underline" onClick={() => setRetry(value => value + 1)}>
                  {t.retry}
                </button>
              </>
            ) : titles ? (
              <p>{period === "daily" ? t.noDaily : t.noAll}</p>
            ) : <Spinner />}
          </div>
        ) : (
          <div ref={viewportRef} className="-mt-10 overflow-clip">
            <div className="flex w-max animate-[scroll-ticker_25s_linear_infinite]">
              <ul ref={listRef} style={listStyle}>{renderTitles()}</ul>
              <ul style={listStyle} aria-hidden="true">{renderTitles(true)}</ul>
            </div>
          </div>
        )}
      </section>

      {selectedTitle && (
        <MovieDetailsModal
          key={getMediaKey({ id: selectedTitle.movie_id, mediaType: selectedTitle.media_type })}
          movie={{ id: selectedTitle.movie_id, mediaType: selectedTitle.media_type, posterUrl: selectedTitle.poster_url }}
          onClose={() => setSelectedTitle(null)}
        />
      )}
    </>
  );
};

export default Trending;
