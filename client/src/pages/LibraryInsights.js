import { useEffect, useState } from 'react';
import api from '../api/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid,
  LineChart, Line,
  ScatterChart, Scatter, ZAxis,
} from 'recharts';

const PIE_COLORS = ['#b08d57', '#6b4226', '#7d3c3c', '#35524a', '#4a3b5c', '#8c6d3f'];
const STATUS_LABEL = { want_to_read: 'Want to read', reading: 'Reading', completed: 'Completed' };

export default function LibraryInsights() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/insights')
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load insights.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page-loading">Loading insights…</p>;
  if (error) return <p className="form__error">{error}</p>;
  if (!data) return null;

  const statusData = data.status_breakdown.map((s) => ({ name: STATUS_LABEL[s.status] || s.status, count: s.count }));
  const genreData = data.genre_breakdown.slice(0, 8);
  const growthData = data.monthly_growth || [];
  const scatterData = data.price_vs_pages || [];
  const topReaders = data.top_readers || [];

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Library Insights</h1>
          <p className="page__subtitle">
            {data.totals.users} users · {data.totals.books} books
          </p>
        </div>
      </div>

      <div className="insights-grid">
        <div className="insight-card">
          <h3>Books by status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#b08d57" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="insight-card">
          <h3>Top genres</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={genreData} dataKey="count" nameKey="genre" outerRadius={80} label>
                {genreData.map((entry, i) => (
                  <Cell key={entry.genre} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="insight-card">
          <h3>Library growth over time</h3>
          {growthData.length > 1 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total" name="Total books" stroke="#35524a" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="added" name="Added that month" stroke="#b08d57" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="page-loading">Not enough history yet to chart a trend.</p>
          )}
        </div>

        <div className="insight-card">
          <h3>Price vs. page count</h3>
          {scatterData.length >= 4 ? (
            <ResponsiveContainer width="100%" height={220}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis type="number" dataKey="pages" name="Pages" tick={{ fontSize: 12 }} />
                <YAxis type="number" dataKey="price" name="Price ($)" tick={{ fontSize: 12 }} />
                <ZAxis range={[60, 60]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(value, name) => [value, name]} />
                <Scatter data={scatterData} fill="#7d3c3c" />
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <p className="page-loading">Add prices and page counts to more books to see this chart.</p>
          )}
        </div>

        <div className="insight-card insight-card--wide">
          <h3>Averages</h3>
          <div className="insight-stats">
            <div><strong>{data.averages.books_per_user}</strong><span>books / user</span></div>
            <div><strong>${data.averages.price}</strong><span>avg. price</span></div>
            <div><strong>{data.averages.pages}</strong><span>avg. pages</span></div>
            <div><strong>{data.averages.completion_rate}%</strong><span>completion rate</span></div>
            <div><strong>{data.averages.genre_diversity}</strong><span>distinct genres</span></div>
            {data.top_reader && (
              <div><strong>{data.top_reader.name}</strong><span>top reader ({data.top_reader.books} books)</span></div>
            )}
          </div>
        </div>

        {topReaders.length > 0 && (
          <div className="insight-card insight-card--wide">
            <h3>Top readers</h3>
            <ResponsiveContainer width="100%" height={Math.max(120, topReaders.length * 40)}>
              <BarChart data={topReaders} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={100} />
                <Tooltip />
                <Bar dataKey="books" fill="#8c6d3f" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="insight-card insight-card--wide">
          <h3>Generated insights</h3>
          <ul className="insight-list">
            {data.insights.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}