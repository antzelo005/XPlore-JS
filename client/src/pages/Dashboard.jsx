import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUnits, fetchDashboard, fetchProfile } from '../api';
import { getToken } from '../auth';
import UnitCard from '../components/UnitCard';
import ProgressCard from '../components/ProgressCard';

function getPrimaryAction(units) {
  const unlockedUnpassed = units.find((unit) => unit.unlocked && !unit.passed);
  if (unlockedUnpassed) {
    return {
      label: unlockedUnpassed.attempts > 0 ? 'Continue Unit' : 'Start Unit',
      path: `/units/${unlockedUnpassed.id}`
    };
  }

  if (units.length) {
    return {
      label: 'Review Quiz',
      path: '/review-quiz'
    };
  }

  return null;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const token = getToken();
  const [units, setUnits] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    async function load() {
      try {
        const [unitsData, dashboardData, profileData] = await Promise.all([
          fetchUnits(token),
          fetchDashboard(token),
          fetchProfile(token)
        ]);
        setUnits(unitsData.units);
        setDashboard(dashboardData);
        setUser(profileData.user);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [token]);

  if (!token) {
    navigate('/login');
    return null;
  }

  const primaryAction = getPrimaryAction(units);

  return (
    <div>
      <div className="page-card hero-panel">
        <p className="hero-eyebrow">Welcome, {user?.name || 'student'}!</p>
        <h1 className="hero-title">JavaScript Learning Dashboard</h1>
        <p className="hero-copy">Track progress, focus on the next useful step, and build momentum without clutter.</p>
        {primaryAction && (
          <div className="hero-actions">
            <button className="primary" type="button" onClick={() => navigate(primaryAction.path)}>
              {primaryAction.label}
            </button>
          </div>
        )}
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      <div className="grid-3" style={{ marginTop: '1.25rem' }}>
        <ProgressCard featured title="Completed units" value={dashboard?.summary.completedUnits || 0} description="Units you have passed." />
        <ProgressCard title="Average score" value={`${dashboard?.summary.averageScore || 0}%`} description="Average of your best performances." />
        <ProgressCard title="Progress rate" value={`${dashboard?.summary.completionRate || 0}%`} description="Overall completion percentage." />
      </div>

      <div className="grid-2 dashboard-columns" style={{ marginTop: '1.5rem' }}>
        <div className="page-card">
          <h3>Units</h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {units.map((unit) => <UnitCard key={unit.id} unit={unit} />)}
          </div>
        </div>
        <div className="page-card">
          <h3>Recommendations</h3>
          {dashboard?.recommendations.length ? (
            <div className="recommendation-list">
              {dashboard.recommendations.map((rec, index) => (
                <div key={index} className="recommendation-card">
                  <h3>{rec.title}</h3>
                  <p>{rec.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="recommendation-empty">
              <h4>No urgent recommendations</h4>
              <p>You are in a good spot. Continue with the next unit or take a review quiz to keep improving.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
