const STATUS_LABEL = {
  want_to_read: 'Want to read',
  reading: 'Reading',
  completed: 'Completed',
};

function spineTone(seed) {
  const tones = ['spine--tone-a', 'spine--tone-b', 'spine--tone-c', 'spine--tone-d'];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 1000;
  return tones[hash % tones.length];
}

export default function BookSpine({ book, onClick }) {
  const tone = spineTone(book.title + book.id);

  return (
    <button
      type="button"
      className={`spine ${tone} spine--${book.status}`}
      onClick={() => onClick(book)}
      title={`${book.title} — ${book.author}${book.price != null ? ` — $${Number(book.price).toFixed(2)}` : ''}`}
    >
      <span className="spine__status" aria-hidden="true" />
      <span className="spine__title">{book.title}</span>
      <span className="spine__author">{book.author}</span>
      <span className="spine__badge">
        {STATUS_LABEL[book.status]}
        {book.price != null && ` · $${Number(book.price).toFixed(2)}`}
      </span>
    </button>
  );
}