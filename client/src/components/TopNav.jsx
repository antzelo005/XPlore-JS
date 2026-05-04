import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getToken } from '../auth';

export default function TopNav() {
  const navigate = useNavigate();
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
            <Link to="/review-quiz">Review Quiz</Link>
            <button className="secondary" onClick={handleLogout}>Logout</button>
          </>
        ) : null}
      </div>
    </nav>
  );
}
