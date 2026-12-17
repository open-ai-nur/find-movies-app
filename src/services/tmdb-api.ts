import { executeMovieFunction } from "./appwrite-functions";
import type { MediaDetails, MediaType, Movie, MovieDetails, SeriesDetails, SortOption, TMDBResponse } from "../types";
import { readCatalogPage, type CatalogCursor, type CatalogItem } from "./catalog-pagination";

type TMDBSeries<T> = Omit<T, "title" | "release_date" | "mediaType"> & {
  name: string;
  original_name?: string;
  first_air_date?: string | null;
};

type TMDBSearchResult =
  | (Movie & { media_type: "movie" })
  | (TMDBSeries<Movie> & { media_type: "tv" })
  | { media_type: "person" };

function normalizeSeries<T extends { name: string; original_name?: string; first_air_date?: string | null }>(series: T) {
  const { name, original_name, first_air_date, ...fields } = series;
  return { ...fields, title: name, original_title: original_name, release_date: first_air_date ?? "", mediaType: "tv" as const };
}

async function fetchMovieData<T>(path: string, failureMessage: string, payload?: Record<string, string>): Promise<T> {
  if (executeMovieFunction) {
    const execution = await executeMovieFunction(path, payload);
    if (execution.responseStatusCode === 200) return JSON.parse(execution.responseBody) as T;
    if (execution.responseStatusCode === 429) throw new Error("rate_limit");
    throw new Error(failureMessage);
  }

  if (import.meta.env.DEV && import.meta.env.VITE_TMDB_API_KEY) {
    const suffix = payload ? "?" + new URLSearchParams(payload) : "";
    const { getMedia } = await import("../../functions/movie-trends/tmdb.mjs");
    const url = new URL(`https://api.themoviedb.org/3${path}${suffix}`);
    return await getMedia(url, import.meta.env.VITE_TMDB_API_KEY) as T;
  }

  throw new Error("Movie service is not configured");
}

const recentDetails = new Map<string, Promise<MediaDetails>>();

export function fetchMovieDetails(id: number, mediaType: MediaType = "movie", locale = "en-US"): Promise<MediaDetails> {
  const key = `${locale}:${mediaType}:${id}`;
  const cached = recentDetails.get(key);
  if (cached) return cached;

  const request = requestMovieDetails(id, mediaType, locale);
  recentDetails.set(key, request);
  const expire = () => recentDetails.delete(key);
  request.then(() => setTimeout(expire, 60_000), expire);
  return request;
}

async function requestMovieDetails(id: number, mediaType: MediaType, locale: string): Promise<MediaDetails> {
  const path = `/${mediaType}/${id}?language=${locale}`;
  if (mediaType === "tv") {
    const series = await fetchMovieData<TMDBSeries<SeriesDetails>>(path, "Failed to fetch series details");
    return normalizeSeries(series);
  }
  const movie = await fetchMovieData<MovieDetails>(path, "Failed to fetch movie details");
  return { ...movie, mediaType };
}

export const SORT_OPTIONS: Record<string, SortOption> = {
  POPULAR: "popularity.desc",
  TOP_RATED: "vote_average.desc",
  NEWEST: "primary_release_date.desc",
};

export async function searchTitles(query: string, page: number, language: string): Promise<TMDBResponse> {
  const params = { page: String(page), query, language };
  const data = await fetchMovieData<TMDBResponse<TMDBSearchResult>>("/search/multi", "Failed to search movies and TV series", params);
  const results: Movie[] = [];
  for (const result of data.results) {
    if (result.media_type === "movie") results.push(result);
    if (result.media_type === "tv") results.push(normalizeSeries(result));
  }
  return { ...data, results };
}

async function fetchCatalogSource(mediaType: MediaType, page: number, sortBy: SortOption, language: string) {
  const releaseDate = mediaType === "tv" ? "first_air_date" : "primary_release_date";
  const newest = sortBy === SORT_OPTIONS.NEWEST;
  const params = new URLSearchParams({
    page: String(page),
    language,
    sort_by: newest ? `${releaseDate}.desc` : sortBy,
  });
  if (sortBy === SORT_OPTIONS.TOP_RATED) params.set("vote_count.gte", "10000");
  if (newest) {
    params.set("vote_count.gte", "100");
    params.set(`${releaseDate}.lte`, new Date().toISOString().slice(0, 10));
  }

  const path = `/discover/${mediaType}?${params}`;
  if (mediaType === "tv") {
    const data = await fetchMovieData<TMDBResponse<TMDBSeries<CatalogItem>>>(path, "Failed to load the TV catalog");
    return { ...data, results: data.results.map(normalizeSeries) };
  }
  return fetchMovieData<TMDBResponse<CatalogItem>>(path, "Failed to load the movie catalog");
}

export function fetchCatalogPage(sortBy: SortOption, language: string, cursor?: CatalogCursor) {
  return readCatalogPage((type, page, sort) => fetchCatalogSource(type, page, sort, language), sortBy, cursor);
}
