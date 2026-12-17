function normalize(text) {
  return typeof text === "string" ? text.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase() : "";
}

export function bestMatch(query, results) {
  const term = normalize(query);
  if (!term) return;
  let best;
  for (const item of results) {
    if (!Number.isSafeInteger(item?.id) || item.id <= 0) continue;
    const type = item.media_type ?? item.mediaType ?? "movie";
    if (type !== "movie" && type !== "tv") continue;
    const names = [item.title ?? item.name, item.original_title ?? item.original_name, item.matched_title];
    const matches = names.some((name) => {
      const title = normalize(name);
      return title === term || (title.startsWith(term) && /^(?:[.:]\s+|\s+[-–—]\s+)\S/u.test(title.slice(term.length)));
    });
    if (matches && (!best || (item.vote_count ?? 0) > (best.vote_count ?? 0))) best = item;
  }
  return best;
}
