import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import { useAuth } from '../context/AuthContext';


jest.mock('../context/AuthContext');

function renderProtected(adminOnly = false) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route
          path="/protected"
          element={
            <PrivateRoute adminOnly={adminOnly}>
              <div>Protected content</div>
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Login page</div>} />
        <Route path="/dashboard" element={<div>Dashboard page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('PrivateRoute', () => {
  test('shows a loading state while auth status is still resolving', () => {
    useAuth.mockReturnValue({ user: null, loading: true });
    renderProtected();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  test('redirects to /login when there is no logged-in user', () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    renderProtected();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  test('redirects a non-admin user away from an admin-only route', () => {
    useAuth.mockReturnValue({ user: { id: 1, role: 'user' }, loading: false });
    renderProtected(true);
    expect(screen.getByText('Dashboard page')).toBeInTheDocument();
  });

  test('renders the protected content for a regular user on a non-admin route', () => {
    useAuth.mockReturnValue({ user: { id: 1, role: 'user' }, loading: false });
    renderProtected(false);
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });

  test('renders the protected content for an admin on an admin-only route', () => {
    useAuth.mockReturnValue({ user: { id: 1, role: 'admin' }, loading: false });
    renderProtected(true);
    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});