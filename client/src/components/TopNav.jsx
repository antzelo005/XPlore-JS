import { Link, useNavigate, useLocation } from 'react-router-dom';
import { clearAuth, getUser, getToken } from '../auth';

export default function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const token = getToken();

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <nav className="top-nav">
      <div className="brand">EkpLog JS</div>
      <div className="menu">
        {token ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/review-quiz">Επαναληπτικό Quiz</Link>
            <button className="secondary" onClick={handleLogout}>Έξοδος</button>
          </>
        ) : (
          location.pathname === '/register' ? <Link to="/login">Σύνδεση</Link> : <Link to="/register">Εγγραφή</Link>
        )}
      </div>
    </nav>
  );
}
