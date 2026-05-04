import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchUnit } from '../api';
import { getToken } from '../auth';

export default function UnitDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = getToken();
  const [unit, setUnit] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    async function load() {
      try {
        const data = await fetchUnit(id, token);
        setUnit(data.unit);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id, token, navigate]);

  if (!unit) {
    return <p>Loading unit...</p>;
  }

  return (
    <div className="page-card">
      <h1>{unit.title}</h1>
      <p>{unit.overview}</p>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Learning Material</h3>
        <p>{unit.content}</p>
      </div>
      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Code Example</h3>
        <pre className="code-sample">{unit.code_example}</pre>
      </div>
      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link to={`/units/${unit.id}/quiz`}><button className="primary">Start Quiz</button></Link>
        <Link to="/dashboard"><button className="secondary">Back to Dashboard</button></Link>
      </div>
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  );
}
