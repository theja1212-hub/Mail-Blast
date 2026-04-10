import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Auth.css';

const MailIcon = () => (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <polyline points="2,4 12,13 22,4"/>
  </svg>
);

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill in all fields');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data);
      toast.success('Welcome back, ' + res.data.name.split(' ')[0]);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const Brand = ({ size = 'md' }) => (
    <div className={size === 'sm' ? 'auth-mobile-brand' : 'auth-brand'}>
      <div className="auth-brand-mark"><MailIcon /></div>
      <span className="auth-brand-name">MailBlast</span>
    </div>
  );

  return (
    <div className="auth-page">
      {/* Left */}
      <div className="auth-left">
        <Brand />
        <div className="auth-left-content">
          <h1 className="auth-tagline">
            Professional<br />email campaigns,<br /><span>simplified.</span>
          </h1>
          <p className="auth-tagline-sub">
            Send bulk emails with precision. Import contacts from spreadsheets and track every delivery.
          </p>
          <div className="auth-divider-line" />
          <div className="auth-features">
            {[
              'Bulk email delivery with detailed tracking',
              'Excel and CSV contact import',
              'Full campaign history and analytics',
              'Secure authentication and data storage',
            ].map(f => (
              <div className="auth-feature" key={f}>
                <div className="auth-feature-line" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <Brand size="sm" />
          <h2 className="auth-form-title">Sign in</h2>
          <p className="auth-form-sub">Enter your credentials to access your account</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">Email address</label>
              <input className="field-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={set('email')} required autoFocus />
            </div>
            <div className="field">
              <label className="field-label">Password</label>
              <input className="field-input" type="password" placeholder="Enter your password"
                value={form.password} onChange={set('password')} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing in</> : 'Sign in'}
            </button>
          </form>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}