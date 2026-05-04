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
    <div className="auth-box">
      <div className="page-card">
        <h2>Εγγραφή</h2>
        <p>Δημιουργήστε λογαριασμό για να αποθηκεύετε την πρόοδο σας.</p>
        <form onSubmit={handleSubmit}>
          <label>Όνομα</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          <label>Ηλεκτρονική Διεύθυνση</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          <label>Κωδικός</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
          <button className="primary" type="submit">Εγγραφή</button>
        </form>
        <p style={{ marginTop: '1rem' }}>
          Έχεις λογαριασμό; <Link to="/login">Σύνδεση</Link>
        </p>
      </div>
    </div>
  );
}
