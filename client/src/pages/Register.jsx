import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../api';
import { saveToken, getToken } from '../auth';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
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
      const data = await registerUser({ name, email, password });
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
        <span className="auth-kicker">Get Started</span>
        <h1>Build a sharper JavaScript study routine.</h1>
        <p>
          Create your account to save results, revisit weak spots, and unlock the next units as you improve.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature-card">
            <strong>Saved progress</strong>
            <span>Your scores and completions stay attached to your account.</span>
          </div>
          <div className="auth-feature-card">
            <strong>Review quizzes</strong>
            <span>Reinforce concepts from multiple units in one place.</span>
          </div>
          <div className="auth-feature-card">
            <strong>Clear learning path</strong>
            <span>Move from basics to more advanced topics step by step.</span>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <span className="auth-kicker">Create account</span>
          <h2>Register</h2>
          <p className="auth-copy">Start tracking your progress and unlock the full learning flow.</p>
          <form onSubmit={handleSubmit}>
            <label>Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
            <label>Email Address</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" required />
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Create a password" required />
            {error && <p className="auth-error">{error}</p>}
            <button className="primary auth-submit" type="submit">Register</button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
