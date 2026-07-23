function parseWithRules(rawQuestion) {
  const q = rawQuestion.toLowerCase().trim();

  if (
    /most books|owns the most|top reader|who reads the most|biggest (collection|library|shelf)|largest (collection|library)|who has the most|most active (reader|user)|top collector/.test(
      q
    )
  ) {
    return { intent: 'most_books_owner', params: {} };
  }
  if (
    /most (popular|read|common) genre|top genre|which genre.*(most|popular|read)|favou?rite genre/.test(
      q
    )
  ) {
    return { intent: 'most_popular_genre', params: {} };
  }

  if (
    /most popular|most copies|most common book|best[- ]?selling|which book (is|shows up) (the )?most|owned by (the )?most (people|users)/.test(
      q
    )
  ) {
    return { intent: 'most_popular_book', params: {} };
  }

  if (/expensive|priciest|costl(y|iest)|pricey|highest price|cost the most/.test(q)) {
    const numberMatch = q.match(/\b(\d+)\b/);
    const limit = numberMatch ? parseInt(numberMatch[1], 10) : 5;
    return { intent: 'most_expensive_books', params: { limit } };
  }

  if (
    /\b(reading|currently reading|in progress|what am i reading)\b/.test(q) &&
    !/expensive|price/.test(q)
  ) {
    return { intent: 'books_by_status', params: { status: 'reading' } };
  }
  if (/\b(completed|finished|done reading|already read)\b/.test(q)) {
    return { intent: 'books_by_status', params: { status: 'completed' } };
  }
  if (/want to read|to-?read|wishlist|plan(ning)? to read|haven't started|not started/.test(q)) {
    return { intent: 'books_by_status', params: { status: 'want_to_read' } };
  }

  const GENRE_STOPWORDS = /^(how many|do i have|are there|any|some|the|what|which|my)\s+/;
  function cleanGenre(candidate) {
    let c = candidate.trim();
    let prev;
    do {
      prev = c;
      c = c.replace(GENRE_STOPWORDS, '').trim();
    } while (c !== prev && c.length > 0);
    return c;
  }

  const genrePatterns = [
    /genre[: ]+(?<genre>[a-z\s-]+)/,
    /\bin (?:the )?(?<genre>[a-z\s-]+?) genre\b/,
    /\bshow (?:me )?(?:any |some )?(?<genre>[a-z\s-]+?) books\b/,
    /\bany (?<genre>[a-z\s-]+?) books\b/,
    /(?<genre>[a-z-]+(?:\s[a-z-]+){0,2}?) books (?:do i have|are there)\b/,
  ];
  for (const pattern of genrePatterns) {
    const match = q.match(pattern);
    const candidate = cleanGenre(match?.groups?.genre || '');
    if (candidate && candidate.length > 2 && candidate.length < 30) {
      return { intent: 'books_by_genre', params: { genre: candidate } };
    }
  }

  if (/how many users|total users|user count|number of users|how many people (use|are on)/.test(q)) {
    return { intent: 'total_users', params: {} };
  }

  if (/how many books|total books|book count|number of books|size of (the|my) library/.test(q)) {
    return { intent: 'total_books', params: {} };
  }

  return { intent: 'unknown', params: {} };
}

module.exports = { parseWithRules };