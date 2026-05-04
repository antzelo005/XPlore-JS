import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getToken } from '../auth';

export default function TopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = getToken();
  const isDashboard = token && location.pathname === '/dashboard';
  const params = new URLSearchParams(location.search);
  const activeSection = params.get('section') === 'units' ? 'units' : 'overview';

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <nav className="top-nav">
      <Link to={token ? '/dashboard' : '/login'} className="brand">EkpLog JS</Link>
      {isDashboard ? (
        <div className="top-nav-section-tabs" role="tablist" aria-label="Dashboard sections">
          <button
            type="button"
            className={activeSection === 'overview' ? 'top-nav-section-tab active' : 'top-nav-section-tab'}
            onClick={() => navigate('/dashboard?section=overview')}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={activeSection === 'units' ? 'top-nav-section-tab active' : 'top-nav-section-tab'}
            onClick={() => navigate('/dashboard?section=units')}
          >
            Units
          </button>
        </div>
      ) : (
        <div className="top-nav-spacer" aria-hidden="true"></div>
      )}
      <div className="menu">
        {token ? (
          <button className="nav-logout" onClick={handleLogout}>Logout</button>
        ) : null}
      </div>
    </nav>
  );
}
