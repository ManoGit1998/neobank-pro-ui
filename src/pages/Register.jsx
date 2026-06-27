import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/format';

// Mirrors RegisterRequest's @Pattern on the backend: at least one uppercase,
// one lowercase, one digit, one special character, 8+ chars. Validating
// client-side too means the user gets instant feedback instead of a round
// trip to the server just to find out their password was too weak.
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export default function Register() {
  const { register, isAuthenticating } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', phoneNumber: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const errs = {};
    if (form.firstName.trim().length < 2) errs.firstName = 'At least 2 characters';
    if (form.lastName.trim().length < 2) errs.lastName = 'At least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!PASSWORD_PATTERN.test(form.password)) {
      errs.password = 'Min 8 chars, with uppercase, lowercase, digit & symbol';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      await register(form);
      showToast('Account created — welcome to NeoBank', 'success');
      navigate('/dashboard');
    } catch (err) {
      setSubmitError(extractErrorMessage(err));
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
          Built on the same patterns running behind <span>real</span> banking infrastructure.
        </div>
        <div className="auth-side-caption">JWT auth · role-based access · audited by design</div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-form-title">Create your account</div>
          <div className="auth-form-subtitle">Takes less than a minute</div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label className="field-label">First name</label>
                <input
                  className={`input${fieldErrors.firstName ? ' has-error' : ''}`}
                  value={form.firstName}
                  onChange={(e) => update('firstName', e.target.value)}
                  required
                />
                {fieldErrors.firstName && <div className="field-error">{fieldErrors.firstName}</div>}
              </div>
              <div className="field">
                <label className="field-label">Last name</label>
                <input
                  className={`input${fieldErrors.lastName ? ' has-error' : ''}`}
                  value={form.lastName}
                  onChange={(e) => update('lastName', e.target.value)}
                  required
                />
                {fieldErrors.lastName && <div className="field-error">{fieldErrors.lastName}</div>}
              </div>
            </div>

            <div className="field">
              <label className="field-label">Email</label>
              <input
                type="email"
                className={`input${fieldErrors.email ? ' has-error' : ''}`}
                placeholder="you@neobank.com"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                required
              />
              {fieldErrors.email && <div className="field-error">{fieldErrors.email}</div>}
            </div>

            <div className="field">
              <label className="field-label">Phone number</label>
              <input
                type="tel"
                className="input"
                placeholder="9876543210"
                value={form.phoneNumber}
                onChange={(e) => update('phoneNumber', e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label">Password</label>
              <input
                type="password"
                className={`input${fieldErrors.password ? ' has-error' : ''}`}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                required
              />
              {fieldErrors.password ? (
                <div className="field-error">{fieldErrors.password}</div>
              ) : (
                <div className="field-hint">Min 8 chars, with uppercase, lowercase, digit & symbol</div>
              )}
            </div>

            {submitError && <div className="field-error" style={{ marginBottom: 14 }}>{submitError}</div>}

            <button type="submit" className="btn btn-accent btn-block" disabled={isAuthenticating}>
              {isAuthenticating ? <span className="spinner" /> : 'Create account'}
            </button>
          </form>

          <div className="auth-form-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
