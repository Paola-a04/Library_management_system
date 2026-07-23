import { useEffect, useState } from 'react';
import api from '../api/api';
import BookModal from '../components/BookModal';
import { useAuth } from '../context/AuthContext';


const STATUS_LABEL = {
  want_to_read: 'Want to read',
  reading: 'Reading',
  completed: 'Completed',
};

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeBook, setActiveBook] = useState(null);
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [usersRes, booksRes] = await Promise.all([api.get('/admin/users'), api.get('/admin/books')]);
      setUsers(usersRes.data.users);
      setBooks(booksRes.data.books);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleRoleChange(id, role) {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role.');
    }
  }

  async function handleDeleteUser(id) {
    if (!window.confirm('Delete this user and all of their books? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete user.');
    }
  }

  async function handleSaveBook(form) {
    setSaving(true);
    try {
      await api.put(`/admin/books/${activeBook.id}`, form);
      setActiveBook(null);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save this book.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBook(id) {
    setSaving(true);
    try {
      await api.delete(`/admin/books/${id}`);
      setActiveBook(null);
      await loadAll();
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
          <h1 className="page__title">Admin dashboard</h1>
          <p className="page__subtitle">Manage every user and book across the library.</p>
        </div>
      </div>

      <div className="tab-row">
        <button className={`tab ${tab === 'users' ? 'tab--active' : ''}`} onClick={() => setTab('users')}>
          Users ({users.length})
        </button>
        <button className={`tab ${tab === 'books' ? 'tab--active' : ''}`} onClick={() => setTab('books')}>
          Books ({books.length})
        </button>
      </div>

      {error && <p className="form__error">{error}</p>}

      {loading ? (
        <p className="page-loading">Loading…</p>
      ) : tab === 'users' ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th># Books</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      disabled={u.id === currentUser.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{u.book_count}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn--danger btn--small"
                      disabled={u.id === currentUser.id}
                      onClick={() => handleDeleteUser(u.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Genre</th>
                <th>Status</th>
                <th>Price</th>
                <th>Owner</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.genre || '—'}</td>
                  <td>{STATUS_LABEL[b.status]}</td>
                  <td>{b.price != null ? `$${Number(b.price).toFixed(2)}` : '—'}</td>
                  <td>
                    {b.owner_name} <span className="table__muted">({b.owner_email})</span>
                  </td>
                  <td>
                    <button className="btn btn--ghost btn--small" onClick={() => setActiveBook(b)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeBook && (
        <BookModal
          book={activeBook}
          onClose={() => setActiveBook(null)}
          onSave={handleSaveBook}
          onDelete={handleDeleteBook}
          saving={saving}
        />
      )}
    </div>
  );
}