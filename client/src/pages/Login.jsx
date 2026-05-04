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
        <h2>Login</h2>
        <p>Sign in to continue learning JavaScript.</p>
        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          <label>Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
          <button className="primary" type="submit">Login</button>
        </form>
        <p style={{ marginTop: '1rem' }}>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
