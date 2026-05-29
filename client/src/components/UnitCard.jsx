import { Link } from 'react-router-dom';

export default function UnitCard({ unit }) {
  const actionLabel = unit.passed
    ? 'Review lesson'
    : unit.unlocked
      ? unit.attempts > 0
        ? 'Continue lesson'
        : 'Start lesson'
      : 'Preview lesson';

  return (
    <div className="unit-card">
      <div className="unit-card-header">
        <div>
          <h3>{unit.title}</h3>
          <p>{unit.overview}</p>
        </div>
        <span className={`badge ${unit.passed ? 'success' : unit.unlocked ? 'warning' : 'locked'}`}>
          {unit.passed ? 'Completed' : unit.unlocked ? 'Unlocked' : 'Locked'}
        </span>
      </div>

      <div className="unit-card-footer">
        <small>
          Best score: {unit.best_score}% | Avg: {unit.average_score}% | Attempts: {unit.total_attempts}
        </small>
        <div className="unit-card-actions">
          {unit.unlocked ? (
            <Link to={`/units/${unit.id}`}>
              <button className="primary">{actionLabel}</button>
            </Link>
          ) : (
            <button className="primary" type="button" disabled title="Complete the previous unit to unlock this lesson.">
              Locked lesson
            </button>
          )}
          {unit.unlocked ? (
            <Link to={`/units/${unit.id}/quiz`}>
              <button className="unit-quiz-link">Quiz</button>
            </Link>
          ) : (
            <span className="locked-pill">Locked</span>
          )}
        </div>
      </div>
      {!unit.unlocked && (
        <p className="unit-lock-message">Complete the previous unit to unlock this lesson.</p>
      )}
    </div>
  );
}
