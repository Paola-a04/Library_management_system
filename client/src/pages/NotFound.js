import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page empty-state">
      <p>This page doesn't exist.</p>
      <Link to="/" className="btn btn--primary">
        Go home
      </Link>
    </div>
  );
}