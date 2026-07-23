import api from './api';

function mockFetchOnce(status, body) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

describe('api client', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.resetAllMocks();
    window.location = originalLocation;
  });

  test('does not send an Authorization header when there is no stored token', async () => {
    mockFetchOnce(200, { books: [] });
    await api.get('/books');

    const [, options] = global.fetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  test('attaches a Bearer token from localStorage when present', async () => {
    localStorage.setItem('token', 'abc123');
    mockFetchOnce(200, { books: [] });
    await api.get('/books');

    const [, options] = global.fetch.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer abc123');
  });

  test('appends query params for GET requests', async () => {
    mockFetchOnce(200, { books: [] });
    await api.get('/books', { params: { status: 'reading' } });

    const [url] = global.fetch.mock.calls[0];
    expect(url).toContain('status=reading');
  });

  test('serializes the body as JSON for POST requests', async () => {
    mockFetchOnce(201, { book: { id: 1, title: 'Dune' } });
    await api.post('/books', { title: 'Dune' });

    const [, options] = global.fetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ title: 'Dune' });
  });

  test('throws an error carrying the response status and message on a non-OK response', async () => {
    mockFetchOnce(400, { message: 'Title and author are required.' });

    await expect(api.post('/books', {})).rejects.toMatchObject({
      message: 'Title and author are required.',
      response: { status: 400 },
    });
  });

  test('falls back to a generic message when the error response has no message field', async () => {
    mockFetchOnce(500, {});
    await expect(api.get('/books')).rejects.toMatchObject({ message: 'Request failed' });
  });

  test('on a 401, clears the stored session and redirects to /login', async () => {
    localStorage.setItem('token', 'abc123');
    localStorage.setItem('user', JSON.stringify({ id: 1 }));
    delete window.location;
    window.location = { href: '', pathname: '/dashboard' };

    mockFetchOnce(401, { message: 'Unauthorized' });
    await expect(api.get('/books')).rejects.toThrow();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(window.location.href).toBe('/login');
  });

  test('does not force a redirect loop when already on the /login page', async () => {
    delete window.location;
    window.location = { href: '', pathname: '/login' };

    mockFetchOnce(401, { message: 'Unauthorized' });
    await expect(api.post('/auth/login', {})).rejects.toThrow();

    expect(window.location.href).toBe('');
  });
});