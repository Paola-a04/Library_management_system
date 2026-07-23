import { useState, useRef, useEffect } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const ADMIN_EXAMPLES = [
  'Who owns the most books?',
  'How many total users are there?',
  'Show the 5 most expensive books',
  'Summarize how the library is doing',
];
const USER_EXAMPLES = [
  'How many books do I own?',
  'Show my most expensive books',
  'What books am I currently reading?',
  'How do I add a book to my shelf?',
];

function msgKey(userId) {
  return `ai_messages_${userId}`;
}
function loadMessages(userId) {
  try {
    const raw = sessionStorage.getItem(msgKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function saveMessages(userId, messages) {
  try {
    sessionStorage.setItem(msgKey(userId), JSON.stringify(messages));
  } catch {

  }
}

function ResultView({ result }) {
  if (result == null) return null;
  if (Array.isArray(result)) {
    if (result.length === 0) return <p className="table__muted">No results found.</p>;
    const columns = Object.keys(result[0]);
    return (
      <table className="ai-msg__table">
        <thead>
          <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {result.map((row, i) => (
            <tr key={i}>{columns.map((c) => <td key={c}>{String(row[c])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (result.message) return <p>{result.message}</p>;
  return <p>{JSON.stringify(result)}</p>;
}

function messageToText(m) {
  if (m.text) return m.text;
  if (m.answer) return m.answer;
  if (m.result?.message) return m.result.message;
  if (Array.isArray(m.result)) {
    return m.result.map((row) => Object.entries(row).map(([k, v]) => `${k}: ${v}`).join(', ')).join(' | ');
  }
  return '';
}

export default function AiAssistant() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const skipSmoothScrollRef = useRef(true);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: skipSmoothScrollRef.current ? 'auto' : 'smooth',
    });
    skipSmoothScrollRef.current = false;
  }, [messages, sending]);

  useEffect(() => {
    if (!user?.id) {
      setMessages([]);
      return;
    }
    skipSmoothScrollRef.current = true;
    setMessages(loadMessages(user.id));
    setQuestion('');
    setOpen(false);
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    saveMessages(user.id, messages);
  }, [messages, user?.id]);

  if (!user) return null;

  async function ask(text) {
    const q = (text ?? question).trim();
    if (!q || sending) return;

    const history = messages.slice(-8).map((m) => ({ role: m.role, text: messageToText(m) }));

    setMessages((m) => [...m, { role: 'user', text: q }]);
    setQuestion('');
    setSending(true);
    try {
      const { data } = await api.post('/ai/query', { question: q, history });
      setMessages((m) => [...m, { role: 'bot', result: data.result, answer: data.answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: err.response?.data?.message || 'Something went wrong.' }]);
    } finally {
      setSending(false);
    }
  }

  const examples = isAdmin ? ADMIN_EXAMPLES : USER_EXAMPLES;

  return (
    <>
      <button
        className="ai-bubble"
        onClick={() => setOpen((o) => !o)}
        aria-label="Ask the library assistant"
      >
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <div className="ai-panel">
          <div className="ai-panel__header">
            <span>Ask about the library</span>
            {isAdmin && <span className="ai-panel__badge">Admin</span>}
          </div>

          <div className="ai-panel__messages" ref={listRef}>
            {messages.length === 0 && (
              <p className="table__muted">
                👋 Ask me anything about the library — try one of the suggestions below, or type your own question.
              </p>
            )}
            {messages.map((m, i) => {
              const showTable = Array.isArray(m.result) && m.result.length > 1;
              return (
                <div key={i} className={`ai-msg ai-msg--${m.role}`}>
                  {m.text ? (
                    m.text
                  ) : m.answer ? (
                    <>
                      <p style={{ margin: showTable ? '0 0 0.4rem' : 0 }}>{m.answer}</p>
                      {showTable && <ResultView result={m.result} />}
                    </>
                  ) : (
                    <ResultView result={m.result} />
                  )}
                </div>
              );
            })}
            {sending && (
              <div className="ai-msg ai-msg--bot ai-msg--thinking">
                Thinking…
              </div>
            )}
          </div>

          {messages.length === 0 && (
            <div className="ai-panel__suggestions">
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  className="ai-panel__suggestion"
                  onClick={() => ask(ex)}
                  disabled={sending}
                >
                  {ex}
                </button>
              ))}
            </div>
          )}

          <form
            className="ai-panel__input-row"
            onSubmit={(e) => {
              e.preventDefault();
              ask();
            }}
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Who owns the most books?"
              disabled={sending}
            />
            <button type="submit" className="btn btn--primary btn--small" disabled={sending || !question.trim()}>
              Ask
            </button>
          </form>
        </div>
      )}
    </>
  );
}