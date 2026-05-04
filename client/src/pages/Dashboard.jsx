import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUnits, fetchDashboard, fetchProfile } from '../api';
import { getToken } from '../auth';
import UnitCard from '../components/UnitCard';
import ProgressCard from '../components/ProgressCard';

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

  return (
    <div>
      <div className="page-card">
        <p>Welcome, {user?.name || 'student'}!</p>
        <h1 className="hero-title">JavaScript Learning Dashboard</h1>
        <p className="hero-copy">Track your progress, take quizzes, and see recommendations based on your performance.</p>
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      <div className="grid-3" style={{ marginTop: '1.5rem' }}>
        <ProgressCard title="Completed units" value={dashboard?.summary.completedUnits || 0} description="Units you have passed." />
        <ProgressCard title="Average score" value={`${dashboard?.summary.averageScore || 0}%`} description="Average of your best performances." />
        <ProgressCard title="Progress rate" value={`${dashboard?.summary.completionRate || 0}%`} description="Overall completion percentage." />
      </div>

      <div className="grid-2" style={{ marginTop: '1.5rem' }}>
        <div className="page-card">
          <h3>Units</h3>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {units.map((unit) => <UnitCard key={unit.id} unit={unit} />)}
          </div>
        </div>
        <div className="page-card">
          <h3>Recommendations</h3>
          {dashboard?.recommendations.length ? (
            dashboard.recommendations.map((rec, index) => (
              <div key={index} className="recommendation-card" style={{ marginBottom: '1rem' }}>
                <h3>{rec.title}</h3>
                <p>{rec.message}</p>
              </div>
            ))
          ) : (
            <p>Keep taking quizzes to generate personalized recommendations.</p>
          )}
        </div>
      </div>
    </div>
  );
}
