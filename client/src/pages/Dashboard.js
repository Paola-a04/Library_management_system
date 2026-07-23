import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/api';
import BookSpine from '../components/BookSpine';
import BookModal from '../components/BookModal';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = [
  { value: 'all', label: 'All books' },
  { value: 'want_to_read', label: 'Want to read' },
  { value: 'reading', label: 'Reading' },
  { value: 'completed', label: 'Completed' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeBook, setActiveBook] = useState(null);
  const [prefill, setPrefill] = useState(null); 
  const [saving, setSaving] = useState(false);

  const [recs, setRecs] = useState([]);
  const [recBasis, setRecBasis] = useState(null);
  const [recLoading, setRecLoading] = useState(true);
  const [justAdded, setJustAdded] = useState(null); 

  const loadRecommendations = useCallback(() => {
    setRecLoading(true);
    api
      .get('/recommendations')
      .then(({ data }) => {
        setRecs(data.recommendations || []);
        setRecBasis(data.basis || null);
      })
      .catch(() => setRecs([]))
      .finally(() => setRecLoading(false));
  }, []);

  async function loadBooks() {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter !== 'all' ? { status: statusFilter } : {};
      const { data } = await api.get('/books', { params });
      setBooks(data.books);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your books.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, [statusFilter]);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations, books]);

  const shelves = useMemo(() => {
    const groups = {};
    books.forEach((book) => {
      const genre = book.genre?.trim() || 'Unsorted';
      if (!groups[genre]) groups[genre] = [];
      groups[genre].push(book);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [books]);

  function openFromRecommendation(r) {
    setPrefill({
      title: r.title,
      author: r.author,
      genre: r.genre || '',
      status: 'want_to_read',
      price: r.price ?? '',
      pages: r.pages ?? '',
    });
    setActiveBook({});
  }

  async function handleSave(form) {
    setSaving(true);
    const wasNewFromRec = !activeBook?.id && prefill && prefill.title === form.title && prefill.author === form.author;
    try {
      if (activeBook?.id) {
        await api.put(`/books/${activeBook.id}`, form);
      } else {
        await api.post('/books', form);
      }
      setActiveBook(null);
      setPrefill(null);
      await loadBooks();
      if (wasNewFromRec) {
        setJustAdded(form.title);
        setTimeout(() => setJustAdded(null), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save this book.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setSaving(true);
    try {
      await api.delete(`/books/${id}`);
      setActiveBook(null);
      setPrefill(null);
      await loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this book.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">{user?.name}'s shelf</h1>
          <p className="page__subtitle">
            {books.length} {books.length === 1 ? 'book' : 'books'} across {shelves.length}{' '}
            {shelves.length === 1 ? 'genre' : 'genres'}
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => { setPrefill(null); setActiveBook({}); }}>
          + Add a book
        </button>
      </div>

      <div className="filter-row">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            className={`filter-pill ${statusFilter === f.value ? 'filter-pill--active' : ''}`}
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="form__error">{error}</p>}

      {loading ? (
        <p className="page-loading">Loading your shelf…</p>
      ) : books.length === 0 ? (
        <div className="empty-state">
          <p>No books here yet. Add the first one to start your shelf.</p>
          <button className="btn btn--primary" onClick={() => { setPrefill(null); setActiveBook({}); }}>
            + Add a book
          </button>
        </div>
      ) : (
        <div className="shelves">
          {shelves.map(([genre, genreBooks]) => (
            <section key={genre} className="shelf">
              <h2 className="shelf__label">{genre}</h2>
              <div className="shelf__row">
                {genreBooks.map((book) => (
                  <BookSpine key={book.id} book={book} onClick={setActiveBook} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {!recLoading && recs.length > 0 && (
        <section className="recs">
          <h2 className="recs__label">✨ Suggested for you</h2>
          <span className="recs__basis">
            {recBasis === 'popular'
              ? 'Popular picks across the library - add a few books to get personalized suggestions'
              : 'Based on your genres and what similar readers enjoy'}
          </span>

          {justAdded && <p className="recs__added">"{justAdded}" added to your shelf ✓</p>}

          <div className="recs__row">
            {recs.map((r) => (
              <button
                key={`${r.title}::${r.author}`}
                type="button"
                className="rec-card rec-card--interactive"
                onClick={() => openFromRecommendation(r)}
                title="Click to add this to your shelf"
              >
                <p className="rec-card__title">{r.title}</p>
                <p className="rec-card__author">{r.author}</p>
                <div className="rec-card__footer">
                  {r.genre && <span className="rec-card__genre">{r.genre}</span>}
                  <span className="rec-card__add">+ Add</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {activeBook && (
        <BookModal
          book={activeBook.id ? activeBook : null}
          initialValues={activeBook.id ? undefined : prefill}
          onClose={() => { setActiveBook(null); setPrefill(null); }}
          onSave={handleSave}
          onDelete={handleDelete}
          saving={saving}
        />
      )}
    </div>
  );
}