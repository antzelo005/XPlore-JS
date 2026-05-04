import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../api';
import { saveToken, getToken } from '../auth';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (getToken()) {
    navigate('/dashboard');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    try {
      const data = await loginUser({ email, password });
      saveToken(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-box">
      <div className="page-card">
        <h2>Σύνδεση</h2>
        <p>Συνδεθείτε για να συνεχίσετε την εκμάθηση JavaScript.</p>
        <form onSubmit={handleSubmit}>
          <label>Ηλεκτρονική Διεύθυνση</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          <label>Κωδικός</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
          <button className="primary" type="submit">Σύνδεση</button>
        </form>
        <p style={{ marginTop: '1rem' }}>
          Δεν έχεις λογαριασμό; <Link to="/register">Εγγραφή</Link>
        </p>
      </div>
    </div>
  );
}
