import { useState } from 'react';

const STATUS_OPTIONS = [
  { value: 'want_to_read', label: 'Want to read' },
  { value: 'reading', label: 'Reading' },
  { value: 'completed', label: 'Completed' },
];

const EMPTY_FORM = { title: '', author: '', genre: '', status: 'want_to_read', price: '', pages: '' };


export default function BookModal({ book, initialValues, onClose, onSave, onDelete, saving }) {
  const isEdit = Boolean(book);
  const [form, setForm] = useState(
    book
      ? {
          title: book.title,
          author: book.author,
          genre: book.genre || '',
          status: book.status,
          price: book.price ?? '',
          pages: book.pages ?? '',
        }
      : { ...EMPTY_FORM, ...initialValues }
  );
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) {
      setError('Title and author are required.');
      return;
    }
    setError('');
    onSave(form);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">{isEdit ? 'Edit book' : 'Add a book'}</h2>

        <form onSubmit={handleSubmit} className="form">
          <label className="form__field">
            <span>Title</span>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Title" autoFocus />
          </label>

          <label className="form__field">
            <span>Author</span>
            <input name="author" value={form.author} onChange={handleChange} placeholder="Author" />
          </label>

          <label className="form__field">
            <span>Genre</span>
            <input name="genre" value={form.genre} onChange={handleChange} placeholder="Genre" />
          </label>

          <div className="form__row">
            <label className="form__field">
              <span>Price ($)</span>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 12.99"
              />
            </label>

            <label className="form__field">
              <span>Pages</span>
              <input
                name="pages"
                type="number"
                min="0"
                step="1"
                value={form.pages}
                onChange={handleChange}
                placeholder="e.g. 320"
              />
            </label>
          </div>

          <label className="form__field">
            <span>Reading status</span>
            <select name="status" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="form__error">{error}</p>}

          <div className="modal__actions">
            {isEdit && (
              <button type="button" className="btn btn--danger" onClick={() => onDelete(book.id)} disabled={saving}>
                Delete
              </button>
            )}
            <div className="modal__actions-right">
              <button type="button" className="btn btn--ghost" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add book'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}