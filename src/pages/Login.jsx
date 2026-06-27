import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/format';

export default function Login() {
  const { login, isAuthenticating } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err));
      showToast(extractErrorMessage(err), 'error');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-side">
        <div className="auth-side-grid" aria-hidden="true" />
        <div className="auth-side-brand">
          <div className="sidebar-brand-mark">N</div>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 600 }}>NeoBank</span>
        </div>
        <div className="auth-side-quote">
          Money moves <span>quietly</span>, and the systems behind it should be just as deliberate.
        </div>
        <div className="auth-side-caption">NeoBank Pro — a microservices banking platform</div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-form-title">Welcome back</div>
          <div className="auth-form-subtitle">Sign in to access your accounts</div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="you@neobank.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {error && <div className="field-error" style={{ marginBottom: 14 }}>{error}</div>}

            <button type="submit" className="btn btn-accent btn-block" disabled={isAuthenticating}>
              {isAuthenticating ? <span className="spinner" /> : 'Sign in'}
            </button>
          </form>

          <div className="auth-form-footer">
            New to NeoBank? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
