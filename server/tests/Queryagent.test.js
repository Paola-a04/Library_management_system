const { parseWithRules } = require('../services/queryAgent');

describe('parseWithRules (AI Query Agent - rule-based parser)', () => {
  test('detects "who owns the most books"', () => {
    expect(parseWithRules('Who owns the most books?')).toEqual({ intent: 'most_books_owner', params: {} });
  });

  test('detects "most popular book"', () => {
    expect(parseWithRules('What is the most popular book?')).toEqual({ intent: 'most_popular_book', params: {} });
  });

  test('detects "most expensive books" with an explicit limit', () => {
    expect(parseWithRules('Show the 5 most expensive books')).toEqual({
      intent: 'most_expensive_books',
      params: { limit: 5 },
    });
  });

  test('defaults limit to 5 when no number is given', () => {
    expect(parseWithRules('most expensive books')).toEqual({
      intent: 'most_expensive_books',
      params: { limit: 5 },
    });
  });

  test('detects reading status: reading', () => {
    expect(parseWithRules('what am I currently reading')).toEqual({
      intent: 'books_by_status',
      params: { status: 'reading' },
    });
  });

  test('detects reading status: completed', () => {
    expect(parseWithRules('show my completed books')).toEqual({
      intent: 'books_by_status',
      params: { status: 'completed' },
    });
  });

  test('detects reading status: want_to_read', () => {
    expect(parseWithRules('show my wishlist')).toEqual({
      intent: 'books_by_status',
      params: { status: 'want_to_read' },
    });
  });

  test('detects total_users', () => {
    expect(parseWithRules('how many total users are there')).toEqual({ intent: 'total_users', params: {} });
  });

  test('detects total_books', () => {
    expect(parseWithRules('total books')).toEqual({ intent: 'total_books', params: {} });
  });

  test('returns unknown for an unrelated question', () => {
    expect(parseWithRules('what is the weather today')).toEqual({ intent: 'unknown', params: {} });
  });
});