import { Link } from 'react-router-dom';

export default function UnitCard({ unit }) {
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
        <small>Best score: {unit.best_score}%</small>
        <div className="unit-card-actions">
          <Link to={`/units/${unit.id}`}>
            <button className="secondary">View Unit</button>
          </Link>
          {unit.unlocked ? (
            <Link to={`/units/${unit.id}/quiz`}>
              <button className="primary">Quiz</button>
            </Link>
          ) : (
            <span className="locked-pill">Locked</span>
          )}
        </div>
      </div>
    </div>
  );
}
