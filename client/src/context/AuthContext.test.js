import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import api from '../api/api';

jest.mock('../api/api');

function TestConsumer() {
  const { user, loading, isAdmin, login, logout } = useAuth();
  if (loading) return <div>Loading…</div>;
  return (
    <div>
      <div data-testid="user">{user ? user.name : 'no user'}</div>
      <div data-testid="isAdmin">{isAdmin ? 'admin' : 'not admin'}</div>
      <button onClick={() => login({ id: 1, name: 'Alice', role: 'admin' }, 'tok123')}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

function renderConsumer() {
  return render(
    <AuthProvider>
      <TestConsumer />
    </AuthProvider>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.resetAllMocks();
  });

  test('starts with no user and stops loading when there is no stored token', async () => {
    renderConsumer();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('no user'));
    expect(api.get).not.toHaveBeenCalled();
  });

  test('restores the session by fetching /auth/me when a token is stored', async () => {
    localStorage.setItem('token', 'tok123');
    api.get.mockResolvedValue({ data: { user: { id: 2, name: 'Bob', role: 'user' } } });

    renderConsumer();

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('Bob'));
    expect(api.get).toHaveBeenCalledWith('/auth/me');
    expect(JSON.parse(localStorage.getItem('user')).name).toBe('Bob');
  });

  test('clears the session when the stored token is rejected by the server', async () => {
    localStorage.setItem('token', 'expired');
    localStorage.setItem('user', JSON.stringify({ id: 2, name: 'Bob' }));
    api.get.mockRejectedValue(new Error('unauthorized'));

    renderConsumer();

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('no user'));
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  test('login() stores the token/user and updates isAdmin', async () => {
    renderConsumer();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('no user'));

    act(() => screen.getByText('Login').click());

    expect(screen.getByTestId('user')).toHaveTextContent('Alice');
    expect(screen.getByTestId('isAdmin')).toHaveTextContent('admin');
    expect(localStorage.getItem('token')).toBe('tok123');
  });

  test('logout() clears the user from context and storage', async () => {
    renderConsumer();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('no user'));
    act(() => screen.getByText('Login').click());
    expect(screen.getByTestId('user')).toHaveTextContent('Alice');

    act(() => screen.getByText('Logout').click());

    expect(screen.getByTestId('user')).toHaveTextContent('no user');
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});