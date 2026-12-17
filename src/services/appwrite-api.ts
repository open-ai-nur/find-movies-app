import { bestMatch } from "../../functions/movie-trends/match.mjs";
import { createLocalTrendsClient } from "./appwrite-dev-api";
import { appwriteEndpoint, executeMovieFunction } from "./appwrite-functions";
import type { Movie, TrendingTitle, TrendingPeriod } from "../types";

const localTrends = import.meta.env.DEV && !executeMovieFunction ? createLocalTrendsClient(appwriteEndpoint) : null;

export const isTrendingConfigured = executeMovieFunction !== null || localTrends !== null;

const cacheKey = (period: TrendingPeriod) => `trending:v1:${period}`;

export function readTrendingCache(period: TrendingPeriod): TrendingTitle[] | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(cacheKey(period)) ?? "null");
    if (saved?.expires > Date.now() && Array.isArray(saved.titles)) return saved.titles;
  } catch {
    return null;
  }
  return null;
}

export function saveTrendingCache(period: TrendingPeriod, titles: TrendingTitle[]) {
  try {
    sessionStorage.setItem(cacheKey(period), JSON.stringify({ titles, expires: Date.now() + 300_000 }));
  } catch {
    return;
  }
}

const pending = new Map<string, Promise<TrendingTitle[]>>();

export function getTrendingTitles(period: TrendingPeriod, language: string) {
  const key = `${period}:${language}`;
  const existing = pending.get(key);
  if (existing) return existing;
  const request = fetchTrends(period, language).finally(() => {
    if (pending.get(key) === request) pending.delete(key);
  });
  pending.set(key, request);
  return request;
}

async function fetchTrends(period: TrendingPeriod, language: string): Promise<TrendingTitle[]> {
  if (localTrends) return localTrends.getTrendingTitles(period);
  if (!executeMovieFunction) return [];

  const execution = await executeMovieFunction(`/trends?period=${period}&media=all&language=${language}`);

  if (execution.responseStatusCode === 429) throw new Error("rate_limit");
  if (execution.responseStatusCode !== 200) {
    throw new Error(`Appwrite trends request failed (${execution.responseStatusCode})`);
  }

  const response = JSON.parse(execution.responseBody) as { movies: TrendingTitle[] };
  if (!Array.isArray(response.movies)) throw new Error("Invalid trends response");
  return response.movies;
}

export async function recordSearch(query: string, results: readonly Movie[]): Promise<boolean> {
  const match = bestMatch(query, results);
  if (!match) return false;

  if (localTrends) {
    const saved = await localTrends.recordSearch(query, match);
    if (saved) pending.clear();
    return saved;
  }
  if (!executeMovieFunction) return false;

  const execution = await executeMovieFunction("/searches", { query, eventId: crypto.randomUUID() });

  if (execution.responseStatusCode !== 204 && execution.responseStatusCode !== 429) {
    throw new Error(`Appwrite search recording failed (${execution.responseStatusCode})`);
  }
  if (execution.responseStatusCode === 204) pending.clear();
  return execution.responseStatusCode === 204;
}
