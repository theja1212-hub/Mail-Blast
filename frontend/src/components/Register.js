import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Auth.css';

const MailIcon = () => (
  <svg viewBox="0 0 24 24" style={{width:18,height:18,stroke:'var(--gold)',fill:'none',strokeWidth:1.5}}>
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <polyline points="2,4 12,13 22,4"/>
  </svg>
);

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill in all fields');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
      login(res.data);
      toast.success('Account created. Welcome, ' + res.data.name.split(' ')[0]);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-mark"><MailIcon /></div>
          <span className="auth-brand-name">MailBlast</span>
        </div>
        <div className="auth-left-content">
          <h1 className="auth-tagline">
            Get started in<br />under <span>two minutes.</span>
          </h1>
          <p className="auth-tagline-sub">
            Create your free account and start sending professional bulk emails immediately. No setup required.
          </p>
          <div className="auth-divider-line" />
          <div className="auth-features">
            {[
              'Free to get started',
              'Upload any Excel or CSV format',
              'Automated email extraction from spreadsheets',
              'Delivery tracking for every recipient',
            ].map(f => (
              <div className="auth-feature" key={f}>
                <div className="auth-feature-line" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <div className="auth-brand-mark"><MailIcon /></div>
            <span className="auth-brand-name">MailBlast</span>
          </div>
          <h2 className="auth-form-title">Create account</h2>
          <p className="auth-form-sub">Fill in your details to get started</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">Full name</label>
              <input className="field-input" type="text" placeholder="Your full name"
                value={form.name} onChange={set('name')} required autoFocus />
            </div>
            <div className="field">
              <label className="field-label">Email address</label>
              <input className="field-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={set('email')} required />
            </div>
            <div className="field">
              <label className="field-label">Password</label>
              <input className="field-input" type="password" placeholder="At least 6 characters"
                value={form.password} onChange={set('password')} required />
            </div>
            <div className="field">
              <label className="field-label">Confirm password</label>
              <input className="field-input" type="password" placeholder="Repeat your password"
                value={form.confirm} onChange={set('confirm')} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full auth-submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating account</> : 'Create account'}
            </button>
          </form>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}