import { Link } from 'react-router-dom';

export default function UnitCard({ unit }) {
  return (
    <div className="unit-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div>
          <h3>{unit.title}</h3>
          <p>{unit.overview}</p>
        </div>
        <span className={`badge ${unit.passed ? 'success' : unit.unlocked ? 'warning' : 'locked'}`}>
          {unit.passed ? 'Ολοκληρώθηκε' : unit.unlocked ? 'Ανοιχτή' : 'Κλειδωμένη'}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '1rem', alignItems: 'center' }}>
        <small>Καλύτερο score: {unit.best_score}%</small>
        <div>
          <Link to={`/units/${unit.id}`}>
            <button className="secondary">Δες ενότητα</button>
          </Link>
          <Link to={`/units/${unit.id}/quiz`}>
            <button className="primary" disabled={!unit.unlocked}>Quiz</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
