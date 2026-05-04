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
      <Link to={token ? '/dashboard' : '/login'} className="brand">EkpLog JS</Link>
      <div className="menu">
        {token ? (
          <button className="nav-logout" onClick={handleLogout}>Logout</button>
        ) : null}
      </div>
    </nav>
  );
}
