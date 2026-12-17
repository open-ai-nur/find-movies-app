import { useLanguage } from "../contexts/LanguageContext";
import { useState, useEffect, useRef, useCallback } from "react";
import Search from "../components/Search";
import Spinner from "../components/Spinner";
import MovieCard from "../components/MovieCard";
import Trending from "../components/Trending";
import { fetchCatalogPage, searchTitles, SORT_OPTIONS } from "../services/tmdb-api";
import type { CatalogCursor } from "../services/catalog-pagination";
import { useDebounce } from "react-use";
import SortControls from "../components/SortControls";
import { isTrendingConfigured, recordSearch } from "../services/appwrite-api";
import { getMediaKey, type Movie, type SortOption } from "../types";

const Home = () => {
  const { locale, t } = useLanguage();
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [movieList, setMovieList] = useState<Movie[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [trendingRevision, setTrendingRevision] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(SORT_OPTIONS.POPULAR);
  const catalogCursor = useRef<CatalogCursor | undefined>(undefined);
  const [resultsLocale, setResultsLocale] = useState(locale);
  const pendingSearch = useRef(false);
  const nextPageRef = useRef<HTMLDivElement>(null);

  if (resultsLocale !== locale) {
    setResultsLocale(locale);
    setPage(1);
    setHasMore(false);
    setIsLoading(true);
    setMovieList([]);
  }

  useDebounce(() => {
    const nextTerm = searchTerm.trim();
    if (nextTerm === debouncedSearchTerm) return;
    setPage(1);
    setHasMore(false);
    setIsLoading(true);
    pendingSearch.current = !!nextTerm;
    setDebouncedSearchTerm(nextTerm);
    setMovieList([]);
  }, searchTerm.trim() ? 1000 : 0, [searchTerm]);

  const handleSortChange = useCallback((newSort: SortOption) => {
    if (newSort === sortBy) return;
    setSortBy(newSort);
    setMovieList([]);
    setPage(1);
    setHasMore(false);
    setIsLoading(true);
  }, [sortBy]);

  useEffect(() => {
    if (!isLoading) return;
    let cancelled = false;
    const fetchData = async () => {
      setErrorMessage("");
      try {
        const data = debouncedSearchTerm
          ? await searchTitles(debouncedSearchTerm, page, locale)
          : await fetchCatalogPage(sortBy, locale, page === 1 ? undefined : catalogCursor.current);
        if (cancelled) return;

        if ("cursor" in data) {
          catalogCursor.current = data.cursor;
          setHasMore(data.hasMore);
          setMovieList(data.results);
          return;
        }

        setHasMore(page < Math.min(data.total_pages, 500));

        setMovieList(prev => {
          const newList = page === 1 ? data.results : [...prev, ...data.results];
          return [...new Map(newList.map((item) => [getMediaKey(item), item])).values()];
        });

        if (page === 1 && pendingSearch.current) {
          pendingSearch.current = false;
          void recordSearch(debouncedSearchTerm, data.results)
            .then((affectsTrending) => {
              if (affectsTrending) setTrendingRevision((revision) => revision + 1);
            })
            .catch((error: unknown) => {
              console.error("Error recording search statistics", error);
            });
        }
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(error instanceof Error && error.message === "rate_limit" ? t.limit : t.error);
        if (page === 1) setMovieList([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchData();
    return () => { cancelled = true; };
  }, [debouncedSearchTerm, page, sortBy, isLoading, locale, t]);

  useEffect(() => {
    const target = nextPageRef.current;
    if (!target || isLoading || !hasMore || errorMessage || searchTerm.trim() !== debouncedSearchTerm) return;

    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (!active || !entry?.isIntersecting) return;
      active = false;
      observer.disconnect();
      setIsLoading(true);
      setPage((current) => current + 1);
    }, { rootMargin: "0px 0px 800px 0px" });
    observer.observe(target);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [isLoading, hasMore, errorMessage, searchTerm, debouncedSearchTerm]);

  return (
    <main className="main-content">
      <div className="pattern" />

      <div className="wrapper lg:pb-0 pb-3">
        <header className="mt-0">
          <img src={`${import.meta.env.BASE_URL}hero-img.png`} alt="" className="relative -z-1 lg:-mb-16 lg:-mt-16 -mb-8"/>
          <h1 className="sm:text-6xl">
            {t.heroStart} <span className="text-gradient">{t.heroMain}</span> {t.heroEnd}
          </h1>
        </header>
      </div>

      {isTrendingConfigured && <Trending revision={trendingRevision} />}

      <div className="wrapper pt-0">
        <section className="all-movies">
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="!mb-0">{debouncedSearchTerm ? t.results : t.catalog}</h2>
            <SortControls
              sortBy={sortBy}
              onSortChange={handleSortChange}
              disabled={!!debouncedSearchTerm}
            />
          </div>
          {!isLoading && !hasMore && !errorMessage && movieList.length === 0 && (
            <p className="text-gray-100">{t.empty}</p>
          )}

          <ul aria-busy={isLoading}>
            {movieList.map((movie) => <MovieCard key={getMediaKey(movie)} movie={movie} />)}
          </ul>

          {errorMessage && !isLoading && (
            <div className="flex flex-wrap items-center justify-center gap-3" role="alert">
              <p className="text-red-400">{errorMessage}</p>
              <button
                type="button"
                className="cursor-pointer rounded-full border border-light-100/30 px-4 py-2 text-light-100 hover:bg-light-100/15"
                onClick={() => setIsLoading(true)}
              >
                {t.retry}
              </button>
            </div>
          )}

          {hasMore && !isLoading && !errorMessage && (
            <div className="h-px" ref={nextPageRef} aria-hidden="true" />
          )}
          {isLoading && (
            <div className="mt-8 flex justify-center">
              <Spinner />
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Home;
