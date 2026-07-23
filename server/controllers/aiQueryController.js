const AppDataSource = require('../config/data-source');
const User = require('../entities/User');
const Book = require('../entities/Book');
const { parseWithRules } = require('../services/queryAgent');
const { classifyIntent, summarizeResult, answerGeneral } = require('../services/AiService');

const ADMIN_ONLY_INTENTS = new Set(['most_books_owner', 'total_users', 'all_users_book_counts']);
const KNOWN_INTENTS = new Set([
  'most_books_owner', 'most_popular_book', 'most_expensive_books',
  'books_by_status', 'books_by_genre', 'total_users', 'total_books',
  'most_popular_genre',
]);

const APP_HELP_TEXT = `Bookshelf is a personal book-tracking app. Each user has their own shelf: you add a
book with a title, author, genre, price, page count, and reading status (want to read / reading / completed).
Books are grouped into sections by genre. Click any book on your shelf to edit or delete it. A "Suggested for
you" section at the bottom of the shelf recommends books based on your genres and what similar readers own -
clicking a suggestion opens a pre-filled "add book" form so you just confirm the details. Admins additionally
have an Admin dashboard (manage all users and books, change roles, delete accounts) and a Library Insights page
(charts on genre and status breakdown, growth over time, price vs pages, top readers, plus auto-generated
insight sentences). This chat assistant can look up real data (e.g. "who owns the most books", admin-only,
or "what are my most expensive books") or answer general questions about how to use the app.`;

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'bot'))
    .slice(-8)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 300) }));
}

exports.askQuery = async (req, res) => {
  try {
    const { question, history } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Please provide a question.' });
    }
    const safeHistory = sanitizeHistory(history);

    let intent = parseWithRules(question);
    let usedGroq = false;

    if (intent.intent === 'unknown') {
      try {
        const classified = await classifyIntent(question);
        if (classified && KNOWN_INTENTS.has(classified.intent)) {
          intent = classified;
          usedGroq = true;
        }
      } catch (err) {
        console.error('Groq classify unavailable, staying with rule-based result:', err.message);
      }
    }

    if (intent.intent !== 'unknown') {
      if (ADMIN_ONLY_INTENTS.has(intent.intent) && req.user.role !== 'admin') {
        const msg = 'That question needs admin access. Try asking about your own books instead.';
        return res.json({ question, intent: intent.intent, usedGroq, result: { message: msg }, answer: msg });
      }

      const result = await runIntent(intent, req.user);

      let answer = null;
      try {
        answer = await summarizeResult(question, intent.intent, result);
      } catch (summErr) {
        console.error('Groq summary unavailable:', summErr.message);
      }

      return res.json({ question, intent: intent.intent, usedGroq, result, answer });
    }
    try {
      const context = await buildContext(req.user);
      const answer = await answerGeneral(question, context, safeHistory);
      return res.json({ question, intent: 'general', usedGroq: true, result: { message: answer }, answer });
    } catch (generalErr) {
      console.error('Groq general answer unavailable:', generalErr.message);
      const msg =
        "I didn't understand that question. Try asking about book owners, genres, reading status, or price - or ask me how to use the app.";
      return res.json({ question, intent: 'unknown', usedGroq: false, result: { message: msg }, answer: msg });
    }
  } catch (err) {
    console.error('AI query error:', err);
    res.status(500).json({ message: 'Could not process that question.' });
  }
};

function bookRepo() {
  return AppDataSource.getRepository(Book);
}
function userRepo() {
  return AppDataSource.getRepository(User);
}

async function buildContext(user) {
  let ctx = APP_HELP_TEXT;

  if (user.role === 'admin') {
    try {
      const [totalBooks, totalUsers, topGenreRow] = await Promise.all([
        bookRepo().count(),
        userRepo().count(),
        bookRepo()
          .createQueryBuilder('book')
          .select("COALESCE(NULLIF(TRIM(book.genre), ''), 'Unsorted')", 'genre')
          .addSelect('COUNT(*)', 'count')
          .groupBy('genre')
          .orderBy('"count"', 'DESC')
          .limit(1)
          .getRawOne(),
      ]);

      ctx += `\n\nLive snapshot: ${totalUsers} total users, ${totalBooks} total books`;
      if (topGenreRow) {
        ctx += `, most common genre is ${topGenreRow.genre} (${topGenreRow.count} books)`;
      }
      ctx += '. For deeper analytics, the Library Insights page has full charts and breakdowns.';
    } catch (err) {
      console.error('Could not build admin context snapshot:', err.message);
    }
  }

  return ctx;
}

async function runIntent(intent, user) {
  const isAdmin = user.role === 'admin';

  switch (intent.intent) {
    case 'most_books_owner': {
      const rows = await userRepo()
        .createQueryBuilder('user')
        .leftJoin('user.books', 'book')
        .select('user.name', 'Name')
        .addSelect('user.email', 'Email')
        .addSelect('COUNT(book.id)', 'Books')
        .groupBy('user.id')
        .orderBy('"Books"', 'DESC')
        .limit(1)
        .getRawMany();
      return rows.map((r) => ({ ...r, Books: Number(r.Books) }));
    }

    case 'most_popular_book': {
      const qb = bookRepo()
        .createQueryBuilder('book')
        .select('book.title', 'Title')
        .addSelect('book.author', 'Author')
        .addSelect('COUNT(*)', 'Copies')
        .groupBy('book.title')
        .addGroupBy('book.author')
        .orderBy('"Copies"', 'DESC')
        .limit(1);
      if (!isAdmin) qb.where('book.user_id = :uid', { uid: user.id });
      const rows = await qb.getRawMany();
      return rows.map((r) => ({ ...r, Copies: Number(r.Copies) }));
    }

    case 'most_popular_genre': {
      const qb = bookRepo()
        .createQueryBuilder('book')
        .select("COALESCE(NULLIF(TRIM(book.genre), ''), 'Unsorted')", 'Genre')
        .addSelect('COUNT(*)', 'Books')
        .groupBy('"Genre"')
        .orderBy('"Books"', 'DESC')
        .limit(1);
      if (!isAdmin) qb.where('book.user_id = :uid', { uid: user.id });
      const rows = await qb.getRawMany();
      return rows.map((r) => ({ ...r, Books: Number(r.Books) }));
    }

    case 'most_expensive_books': {
      const limit = Math.min(intent.params?.limit || 5, 50);
      const qb = bookRepo()
        .createQueryBuilder('book')
        .select('book.title', 'Title')
        .addSelect('book.author', 'Author')
        .addSelect('book.price', 'Price')
        .where('book.price IS NOT NULL')
        .orderBy('book.price', 'DESC')
        .limit(limit);
      if (!isAdmin) qb.andWhere('book.user_id = :uid', { uid: user.id });
      return qb.getRawMany();
    }

    case 'books_by_status': {
      const qb = bookRepo()
        .createQueryBuilder('book')
        .select('book.title', 'Title')
        .addSelect('book.author', 'Author')
        .addSelect('book.status', 'Status')
        .where('book.status = :status', { status: intent.params.status })
        .orderBy('book.title', 'ASC')
        .limit(20);
      if (!isAdmin) qb.andWhere('book.user_id = :uid', { uid: user.id });
      return qb.getRawMany();
    }

    case 'books_by_genre': {
      const qb = bookRepo()
        .createQueryBuilder('book')
        .select('book.title', 'Title')
        .addSelect('book.author', 'Author')
        .addSelect('book.genre', 'Genre')
        .where('book.genre ILIKE :genre', { genre: `%${intent.params.genre}%` })
        .orderBy('book.title', 'ASC')
        .limit(20);
      if (!isAdmin) qb.andWhere('book.user_id = :uid', { uid: user.id });
      return qb.getRawMany();
    }

    case 'total_users': {
      const count = await userRepo().count();
      return [{ 'Total users': count }];
    }

    case 'total_books': {
      const qb = bookRepo().createQueryBuilder('book');
      if (!isAdmin) qb.where('book.user_id = :uid', { uid: user.id });
      const count = await qb.getCount();
      return [{ 'Total books': count }];
    }

    default:
      return {
        message:
          "I didn't understand that question. Try asking about book owners, genres, reading status, or price.",
      };
  }
}