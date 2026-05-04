import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchUnits, fetchDashboard, fetchProfile } from '../api';
import { getToken } from '../auth';
import UnitCard from '../components/UnitCard';
import ProgressCard from '../components/ProgressCard';

const DEFAULT_VISIBLE_UNITS = 4;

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
  const location = useLocation();
  const token = getToken();
  const [units, setUnits] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [showAllUnits, setShowAllUnits] = useState(false);
  const [resultNotice, setResultNotice] = useState(location.state?.quizResult || null);

  useEffect(() => {
    if (location.state?.quizResult) {
      setResultNotice(location.state.quizResult);
      window.scrollTo({ top: 0, behavior: 'auto' });
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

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
  const visibleUnits = useMemo(
    () => (showAllUnits ? units : units.slice(0, DEFAULT_VISIBLE_UNITS)),
    [showAllUnits, units]
  );
  const hiddenCount = Math.max(units.length - DEFAULT_VISIBLE_UNITS, 0);

  return (
    <div>
      {resultNotice && (
        <div className={`result-banner ${resultNotice.passed ? 'passed' : 'failed'}`}>
          <div>
            <p className="result-banner-label">{resultNotice.type === 'review' ? 'Review quiz result' : 'Unit quiz result'}</p>
            <h3>{resultNotice.passed ? 'You passed the quiz.' : 'You did not pass the quiz.'}</h3>
            <p>
              Score: {resultNotice.score}/{resultNotice.maxScore} ({resultNotice.percent}%)
              {resultNotice.unitTitle ? ` in ${resultNotice.unitTitle}` : ''}.
              {resultNotice.passed ? ' Keep going.' : ' Retry after reviewing the material.'}
            </p>
          </div>
          <button className="result-banner-close" type="button" onClick={() => setResultNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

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
          <div className="units-list">
            {visibleUnits.map((unit) => <UnitCard key={unit.id} unit={unit} />)}
          </div>
          {units.length > DEFAULT_VISIBLE_UNITS && (
            <div className="units-toggle-row">
              <button
                className="secondary units-toggle"
                type="button"
                onClick={() => setShowAllUnits((current) => !current)}
              >
                {showAllUnits ? 'Hide extra units' : `Show ${hiddenCount} more units`}
              </button>
            </div>
          )}
        </div>

        <div className="sticky-sidebar">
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
    </div>
  );
}
