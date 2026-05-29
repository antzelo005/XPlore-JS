import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchUnits, fetchDashboard, fetchProfile } from '../api';
import { getToken } from '../auth';
import UnitCard from '../components/UnitCard';
import ProgressCard from '../components/ProgressCard';

const DEFAULT_VISIBLE_UNITS = 4;
const DEFAULT_VISIBLE_CHART_ROWS = 6;

function getRecommendationAction(rec) {
  if (!rec) return null;
  if (rec.type === 'review-quiz') {
    return { label: 'Open review quiz', path: '/review-quiz' };
  }
  if (rec.unitId) {
    return { label: 'Open unit', path: `/units/${rec.unitId}` };
  }
  return null;
}

function getPrimaryAction(units) {
  const unlockedUnpassed = units.find((unit) => unit.unlocked && !unit.passed);
  if (unlockedUnpassed) {
    return {
      label: unlockedUnpassed.total_attempts > 0 ? 'Continue Unit' : 'Start Unit',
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
  const sectionParams = new URLSearchParams(location.search);
  const activeSection = sectionParams.get('section') === 'units' ? 'units' : 'overview';
  const token = getToken();
  const [units, setUnits] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [showAllUnits, setShowAllUnits] = useState(false);
  const [showFullChart, setShowFullChart] = useState(false);
  const [resultNotice, setResultNotice] = useState(location.state?.quizResult || null);
  const [recommendationDrawerOpen, setRecommendationDrawerOpen] = useState(false);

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
  const chartRows = dashboard?.stats || [];
  const visibleChartRows = showFullChart ? chartRows : chartRows.slice(0, DEFAULT_VISIBLE_CHART_ROWS);
  const hiddenChartCount = Math.max(chartRows.length - DEFAULT_VISIBLE_CHART_ROWS, 0);
  const recommendations = dashboard?.recommendations || [];
  const weakTopics = dashboard?.weakTopics || [];
  const frequentMistakes = dashboard?.frequentMistakes || [];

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
            </p>
            {resultNotice.recommendationReason && <p className="result-banner-reason">{resultNotice.recommendationReason}</p>}
            {resultNotice.weakTopics?.length > 0 && (
              <p className="result-banner-reason">Weak topics: {resultNotice.weakTopics.join(', ')}</p>
            )}
          </div>
          <button className="result-banner-close" type="button" onClick={() => setResultNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div className="page-card hero-panel">
        <p className="hero-eyebrow">Welcome, {user?.name || 'student'}!</p>
        <h1 className="hero-title">JavaScript Learning Dashboard</h1>
        <p className="hero-copy">Track progress, inspect weak topics, and follow adaptive recommendations based on your own activity.</p>
        {primaryAction && (
          <div className="hero-actions">
            <button className="primary" type="button" onClick={() => navigate(primaryAction.path)}>
              {primaryAction.label}
            </button>
          </div>
        )}
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      <div className={recommendationDrawerOpen ? 'recommendation-drawer open' : 'recommendation-drawer'}>
        <button
          type="button"
          className="recommendation-drawer-handle"
          onClick={() => setRecommendationDrawerOpen((current) => !current)}
          aria-expanded={recommendationDrawerOpen}
          aria-controls="recommendation-drawer-panel"
        >
          <span className="drawer-handle-arrow">{recommendationDrawerOpen ? '>' : '<'}</span>
          <span className="drawer-handle-text">Recommendations</span>
          <span className="drawer-handle-count">{recommendations.length}</span>
        </button>
        <div className="recommendation-drawer-panel" id="recommendation-drawer-panel">
          <div className="recommendation-drawer-header">
            <div>
              <p className="workspace-kicker">Adaptive guidance</p>
              <h3>Recommendations</h3>
            </div>
            <button
              type="button"
              className="recommendation-drawer-close"
              onClick={() => setRecommendationDrawerOpen(false)}
            >
              Close
            </button>
          </div>
          {recommendations.length ? (
            <div className="recommendation-list recommendation-drawer-list">
              {recommendations.map((rec, index) => {
                const action = getRecommendationAction(rec);

                return (
                  <div key={index} className="recommendation-card recommendation-card-strong">
                    <div>
                      <p className="recommendation-label">Recommended next step</p>
                      <h3>{rec.title}</h3>
                      <p>{rec.message}</p>
                      {rec.reason && <p className="recommendation-reason">{rec.reason}</p>}
                    </div>
                    {action && (
                      <button className="secondary" type="button" onClick={() => navigate(action.path)}>
                        {action.label}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="recommendation-empty">
              <h4>No urgent recommendations</h4>
              <p>You are in a good spot. Continue with the next unit or take a review quiz to keep improving.</p>
            </div>
          )}
        </div>
      </div>

      {activeSection === 'overview' && (
        <>
          <div className="grid-3" style={{ marginTop: '1.25rem' }}>
            <ProgressCard featured title="Completed units" value={dashboard?.summary.completedUnits || 0} description="Units you have passed." />
            <ProgressCard title="Average score" value={`${dashboard?.summary.averageScore || 0}%`} description="Average of your best performances." />
            <ProgressCard title="Progress rate" value={`${dashboard?.summary.completionRate || 0}%`} description="Overall completion percentage." />
          </div>

          <div className="grid-3" style={{ marginTop: '1.25rem' }}>
            <ProgressCard title="Total attempts" value={dashboard?.summary.totalAttempts || 0} description="Submitted quiz attempts across all units." />
            <ProgressCard title="Learning time" value={dashboard?.summary.totalLearningTimeLabel || '0m'} description="Tracked reading and lesson time across visits." />
            <ProgressCard title="Unit visits" value={dashboard?.summary.totalVisits || 0} description="Tracked lesson openings and returns." />
          </div>

          <div className="page-card progress-chart-panel" style={{ marginTop: '1.5rem' }}>
            <div className="section-heading">
              <div>
                <h3>Progress by unit</h3>
                <p>Compare best score, average score, attempts, and time spent per lesson.</p>
              </div>
              <div className="chart-legend" aria-hidden="true">
                <span><i className="legend-swatch passed"></i>Best score</span>
                <span><i className="legend-swatch active"></i>Average score</span>
                <span><i className="legend-swatch locked"></i>Locked</span>
              </div>
            </div>
            {chartRows.length ? (
              <div className="progress-chart">
                {visibleChartRows.map((row) => {
                  const barClass = row.passed ? 'passed' : row.unlocked ? 'active' : 'locked';

                  return (
                    <div key={row.id} className="progress-chart-row progress-chart-row-rich">
                      <div className="progress-chart-meta">
                        <strong>{row.title}</strong>
                        <span>{row.total_attempts} attempts | {Math.round(row.learning_time_seconds / 60)}m spent</span>
                      </div>
                      <div className="progress-chart-track-group">
                        <div className="progress-chart-track" role="img" aria-label={`${row.title}: ${row.best_score}% best score`}>
                          <div className={`progress-chart-fill ${barClass}`} style={{ width: `${row.best_score}%` }}></div>
                        </div>
                        <div className="progress-chart-track average">
                          <div className="progress-chart-fill average-fill" style={{ width: `${row.average_score}%` }}></div>
                        </div>
                      </div>
                      <div className="progress-chart-value">
                        <span>Best {row.best_score}%</span>
                        <span>Avg {row.average_score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="chart-empty">Your unit scores will appear here after your first quiz attempt.</p>
            )}
            {hiddenChartCount > 0 && (
              <div className="chart-toggle-row">
                <button
                  className="secondary chart-toggle"
                  type="button"
                  onClick={() => setShowFullChart((current) => !current)}
                >
                  {showFullChart ? 'Show fewer units' : `Show ${hiddenChartCount} more units`}
                </button>
              </div>
            )}
          </div>

          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            <div className="page-card">
              <div className="section-heading compact">
                <div>
                  <h3>Weak topics</h3>
                  <p>Topics where your answers show lower accuracy.</p>
                </div>
              </div>
              {weakTopics.length ? (
                <div className="insight-list">
                  {weakTopics.map((topic) => (
                    <div key={`${topic.unit_id}-${topic.topic}`} className="insight-card">
                      <div className="insight-card-header">
                        <strong>{topic.topic}</strong>
                        <span>{topic.accuracy}% accuracy</span>
                      </div>
                      <div className="mini-bar-track">
                        <div className="mini-bar-fill" style={{ width: `${topic.accuracy}%` }}></div>
                      </div>
                      <p>{topic.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="chart-empty">Weak-topic analysis will appear after you answer a few quiz questions.</p>
              )}
            </div>

            <div className="page-card">
              <div className="section-heading compact">
                <div>
                  <h3>Frequent mistakes</h3>
                  <p>Questions that have produced the most incorrect answers.</p>
                </div>
              </div>
              {frequentMistakes.length ? (
                <div className="insight-list">
                  {frequentMistakes.map((item) => (
                    <div key={item.questionId} className="insight-card">
                      <div className="insight-card-header">
                        <strong>{item.topic}</strong>
                        <span>{item.misses} misses</span>
                      </div>
                      <p>{item.question}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="chart-empty">Frequent mistakes will appear after multiple attempts reveal a pattern.</p>
              )}
            </div>
          </div>
        </>
      )}

      {activeSection === 'units' && (
        <div className="page-card workspace-panel" style={{ marginTop: '1.5rem' }}>
          <div className="workspace-section-heading">
            <div>
              <p className="workspace-kicker">Course path</p>
              <h3>Units</h3>
            </div>
          </div>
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
      )}
    </div>
  );
}
