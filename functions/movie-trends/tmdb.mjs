const base = "https://api.themoviedb.org/3";
const detailsPath = /^\/(?:movie|tv)\/[1-9]\d{0,9}$/;
const searchPaths = new Set(["/search/movie", "/search/multi"]);
const discoverPaths = new Set(["/discover/movie", "/discover/tv"]);
const sortOptions = new Set(["popularity.desc", "vote_average.desc"]);

export function normalizeSearchTerm(value) {
  if (typeof value !== "string") return null;
  const query = value.trim().normalize("NFC");
  return query && query.length <= 150 && !/\p{Cc}/u.test(query) ? query : null;
}

export function isMediaPath(path) {
  return searchPaths.has(path) || discoverPaths.has(path) || detailsPath.test(path);
}

export function getMediaUrl(path, query = {}, now) {
  const url = new URL(`${base}${path}`);
  url.searchParams.set("language", query.language === "ru-RU" ? "ru-RU" : "en-US");
  if (detailsPath.test(path)) return url;

  const page = query.page ?? "1";
  if (typeof page !== "string" || !/^[1-9]\d{0,2}$/.test(page) || Number(page) > 500) return null;
  url.searchParams.set("page", page);

  if (searchPaths.has(path)) {
    const search = normalizeSearchTerm(query.query);
    if (!search) return null;
    url.searchParams.set("query", search);
    return url;
  }

  const sort = query.sort_by ?? "popularity.desc";
  const releaseDate = path === "/discover/tv" ? "first_air_date" : "primary_release_date";
  const newest = sort === `${releaseDate}.desc`;
  if (!newest && !sortOptions.has(sort)) return null;
  url.searchParams.set("sort_by", sort);
  if (sort === "vote_average.desc") url.searchParams.set("vote_count.gte", "10000");
  if (newest) {
    url.searchParams.set("vote_count.gte", "100");
    url.searchParams.set(`${releaseDate}.lte`, new Date(now).toISOString().slice(0, 10));
  }
  return url;
}

export function searchLanguage(query) {
  return /\p{Script=Cyrillic}/u.test(query) ? "ru-RU" : "en-US";
}

function withFallback(item, english) {
  if (!english) return item;
  const merged = { ...item };
  for (const field of ["name", "title", "overview", "tagline", "poster_path", "backdrop_path"]) {
    if (!item[field] && english[field]) merged[field] = english[field];
  }
  return merged;
}

export async function getMedia(url, token) {
  const language = url.searchParams.get("language");
  const multi = url.pathname.endsWith("/search/multi");
  const primary = new URL(url);
  if (multi) primary.searchParams.set("language", searchLanguage(url.searchParams.get("query")));
  const data = await fetchTmdb(primary, token);
  if (multi && !Array.isArray(data?.results)) throw new Error("Invalid TMDB search response");
  if (data.results) {
    const results = multi ? data.results.filter(item => ["movie", "tv"].includes(item?.media_type)) : data.results;
    const crossLanguage = primary.searchParams.get("language") !== language;
    const needEnglish = language === "ru-RU" && results.some(item => !(item.title || item.name) || !item.poster_path);
    if (!results.length || (!crossLanguage && !needEnglish)) return { ...data, results };
    const other = new URL(url);
    if (!crossLanguage) other.searchParams.set("language", "en-US");
    const localized = await fetchTmdb(other, token).catch(() => null);
    return { ...data, results: results.map(item => {
      const alt = localized?.results?.find(x => x.id === item.id && x.media_type === item.media_type);
      if (!crossLanguage) return withFallback(item, alt);
      return { ...(alt ? withFallback(alt, item) : item), matched_title: item.title ?? item.name };
    }) };
  }
  if (language !== "ru-RU" || (data.overview && data.poster_path && data.tagline && (data.name || data.title))) return data;
  const english = new URL(url);
  english.searchParams.set("language", "en-US");
  return withFallback(data, await fetchTmdb(english, token).catch(() => null));
}

export async function fetchTmdb(url, token, timeout = 5000) {
  const response = await fetch(url, {
    headers: { accept: "application/json", authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) throw new Error("TMDB request failed");
  return response.json();
}

const posters = new Map();

export async function localizedPoster(title, language, token) {
  const url = getMediaUrl(`/${title.media_type}/${title.movie_id}`, { language });
  const cached = posters.get(url.href);
  if (cached?.expires > Date.now()) return cached.poster;
  const data = await fetchTmdb(url, token, 2000).catch(() => null);
  if (!data) return title.poster_url;
  const poster = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : title.poster_url;
  if (posters.size >= 100) posters.delete(posters.keys().next().value);
  posters.set(url.href, { poster, expires: Date.now() + 3600000 });
  return poster;
}
