import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import {
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
  Mail,
  Building2,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState('admin@vendorflow.demo');
  const [password, setPassword] = useState('VendorFlow@123');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Handle Login
  async function submit(e) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      await login({ email, password });
      nav('/dashboard');
    } catch (x) {
      setError(x.message || 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">

      {/* Left Side - Visual Section */}
      <section className="auth-visual">

        {/* Brand */}
        <div className="auth-brand">
          <div className="brand-mark">
            <ShieldCheck />
          </div>

          <b>
            vendorflow<span>.</span>
          </b>
        </div>

        {/* Main Content */}
        <div className="auth-copy">
          <div className="eyebrow light">
            PROCUREMENT, IN GOOD ORDER
          </div>

          <h1>
            Better decisions
            <br />
            start with <i>better
              <br />
              onboarding.
            </i>
          </h1>

          <p>
            One intelligent workspace to verify vendors, reduce risk,
            and keep every approval accountable.
          </p>

          {/* Statistics */}
          <div className="auth-stats">
            <div>
              <b>100%</b>
              <span>Traceable decisions</span>
            </div>

            <div>
              <b>24/7</b>
              <span>Workflow visibility</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="auth-visual-foot">
          BUILT FOR TEAMS THAT MOVE BUSINESS FORWARD
          <span>✳</span>
        </div>

        {/* Decorative Elements */}
        <div className="visual-orb orb-one" />
        <div className="visual-orb orb-two" />
      </section>

      {/* Right Side - Login Form */}
      <section className="auth-form-side">
        <div className="auth-form">

          {/* Mobile Brand */}
          <div className="mobile-brand">
            <ShieldCheck />
            vendorflow.
          </div>

          <div className="eyebrow">
            WELCOME BACK
          </div>

          <h2>Sign in to your workspace</h2>

          <p className="muted">
            Enter your credentials to access the procurement dashboard.
          </p>

          {/* Login Form */}
          <form onSubmit={submit}>

            {/* Email */}
            <label>Work email</label>

            <div className="input-icon">
              <Mail size={17} />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <label>Password</label>

            <div className="input-icon">
              <LockKeyhole size={17} />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="form-error">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              className="btn btn-primary full"
              disabled={busy}
            >
              {busy ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={17} />
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="demo-hint">
            <Building2 size={16} />

            <span>
              <b>Demo workspace</b>
              <br />
              admin@vendorflow.demo · VendorFlow@123
            </span>
          </div>

          {/* Footer */}
          <div className="auth-foot">
            Protected by VendorFlow secure access
          </div>
        </div>
      </section>
    </div>
  );
}