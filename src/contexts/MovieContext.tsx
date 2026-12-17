import { useLanguage } from "./LanguageContext";

import { createContext, useCallback, useState, useContext, useEffect, type ReactNode } from "react";
import { fetchMovieDetails } from "../services/tmdb-api";
import { getMediaKey, type MediaIdentity, type Movie, type MovieContextValue } from "../types";

const MovieContext = createContext<MovieContextValue | null>(null);

export const useMovieContext = (): MovieContextValue => {
  const ctx = useContext(MovieContext);
  if (!ctx) throw new Error("useMovieContext must be used within MovieProvider");
  return ctx;
};

export const MovieProvider = ({ children }: { children: ReactNode }) => {
  const { locale } = useLanguage();
  const [favorites, setFavorites] = useState<Movie[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("favorites:v1") ?? "[]") as unknown;
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("favorites:v1", JSON.stringify(favorites));
  }, [favorites]);

  const loadDetails = useCallback(async (media: MediaIdentity) => {
    const details = await fetchMovieDetails(media.id, media.mediaType, locale);
    const key = getMediaKey(media);
    setFavorites((prev) => {
      const index = prev.findIndex((item) => getMediaKey(item) === key);
      if (index < 0) return prev;
      const saved = prev[index];
      const count = details.vote_count ?? saved.vote_count;
      if (saved.vote_count === count && saved.vote_average === details.vote_average) return prev;

      const next = [...prev];
      next[index] = { ...saved, vote_count: count, vote_average: details.vote_average };
      return next;
    });
    return details;
  }, [locale]);

  const addToFavorites = (movie: Movie) => {
    const key = getMediaKey(movie);
    setFavorites((prev) => prev.some((item) => getMediaKey(item) === key) ? prev : [...prev, movie]);
  };

  const removeFromFavorites = (media: MediaIdentity) => {
    const key = getMediaKey(media);
    setFavorites((prev) => prev.filter((item) => getMediaKey(item) !== key));
  };
  const isFavorite = (media: MediaIdentity) => {
    const key = getMediaKey(media);
    return favorites.some((item) => getMediaKey(item) === key);
  };

  const value: MovieContextValue = {
    favorites,
    loadDetails,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  };

  return (
    <MovieContext.Provider value={value}>{children}</MovieContext.Provider>
  );
};
