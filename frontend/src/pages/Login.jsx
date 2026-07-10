import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not sign in. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-aside-content">
          <div className="brand">
            <div className="brand-mark">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 12l5 5 11-11" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="brand-name" style={{ color: 'var(--paper)' }}>
              Ledger
            </div>
          </div>
          <p className="auth-quote">
            "The bottleneck was never remembering what to do. It was remembering to look."
          </p>
          <p className="auth-quote-attribution">— on why reminders matter</p>
        </div>

        <ul className="auth-list">
          <li className="auth-list-item">✓ Unlimited tasks, organized by priority</li>
          <li className="auth-list-item">✓ Reminders that reach you on time</li>
          <li className="auth-list-item">✓ Your data, secured behind your account</li>
        </ul>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <span className="auth-eyebrow">Welcome back</span>
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Pick up your list right where you left it.</p>

          {error && <div className="form-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoFocus
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-switch">
            New to Ledger? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
