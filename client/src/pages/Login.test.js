import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import api from '../api/api';
import { AuthProvider } from '../context/AuthContext';


jest.mock('../api/api');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

function fillAndSubmit(email, password) {
  fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: email } });
  fireEvent.change(screen.getByPlaceholderText('password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: /log in/i }));
}

describe('Login page', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('shows the server error message when login fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Invalid credentials' } } });

    renderLogin();
    fillAndSubmit('a@a.com', 'wrongpass');

    await waitFor(() => expect(screen.getByText('Invalid credentials')).toBeInTheDocument());
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('logs in and navigates to /dashboard for a regular user', async () => {
    api.post.mockResolvedValue({ data: { user: { id: 1, name: 'Alice', role: 'user' }, token: 'tok' } });

    renderLogin();
    fillAndSubmit('alice@example.com', 'password123');

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/dashboard'));
    expect(localStorage.getItem('token')).toBe('tok');
  });

  test('logs in and navigates to /admin for an admin user', async () => {
    api.post.mockResolvedValue({ data: { user: { id: 2, name: 'Admin', role: 'admin' }, token: 'tok' } });

    renderLogin();
    fillAndSubmit('admin@example.com', 'password123');

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/admin'));
  });

  test('disables the submit button while the request is in flight', async () => {
    let resolveRequest;
    api.post.mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));

    renderLogin();
    fillAndSubmit('alice@example.com', 'password123');

    expect(screen.getByRole('button', { name: /logging in/i })).toBeDisabled();

    resolveRequest({ data: { user: { id: 1, name: 'Alice', role: 'user' }, token: 'tok' } });
    await waitFor(() => expect(mockNavigate).toHaveBeenCalled());
  });
});