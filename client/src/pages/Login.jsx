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
    <section className="auth-layout">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />

      <div className="auth-showcase">
        <span className="auth-kicker">JavaScript Learning Space</span>
        <h1>Learn with structure, not chaos.</h1>
        <p>
          Track unit progress, unlock quizzes, and build a steady learning rhythm with a cleaner study dashboard.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature-card">
            <strong>6 guided units</strong>
            <span>From fundamentals to DOM and async workflows.</span>
          </div>
          <div className="auth-feature-card">
            <strong>Instant quiz feedback</strong>
            <span>See where you are strong and what needs review.</span>
          </div>
          <div className="auth-feature-card">
            <strong>Progress-driven flow</strong>
            <span>Recommendations adapt to your latest results.</span>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <span className="auth-kicker">Welcome back</span>
          <h2>Login</h2>
          <p className="auth-copy">Sign in to continue your JavaScript learning path.</p>
          <form onSubmit={handleSubmit}>
            <label>Email Address</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" required />
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Enter your password" required />
            {error && <p className="auth-error">{error}</p>}
            <button className="primary auth-submit" type="submit">Login</button>
          </form>
          <p className="auth-switch">
            Don't have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
