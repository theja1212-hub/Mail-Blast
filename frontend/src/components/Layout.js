import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Layout.css';

const icons = {
  dashboard: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  compose:   <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>,
  history:   <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12,6 12,12 16,14"/></svg>,
  mail:      <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>,
};

const NAV = [
  { to: '/',        label: 'Dashboard', icon: icons.dashboard, exact: true },
  { to: '/compose', label: 'Compose',   icon: icons.compose },
  { to: '/history', label: 'History',   icon: icons.history },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const initials = user?.name
    ?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="shell">
      {open && <div className="sb-overlay" onClick={close} />}

      {/* Sidebar */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sb-brand">
          <div className="sb-brand-inner">
            <div className="sb-mark">{icons.mail}</div>
            <span className="sb-name">MailBlast</span>
          </div>
          <button className="sb-close" onClick={close}>✕</button>
        </div>

        <nav className="sb-nav">
          <div className="sb-section-label">Navigation</div>
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `sb-link ${isActive ? 'active' : ''}`}
              onClick={close}
            >
              <span className="sb-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sb-footer">
          <div className="sb-user">
            <div className="sb-avatar">{initials}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div className="sb-user-name">{user?.name}</div>
              <div className="sb-user-email">{user?.email}</div>
            </div>
          </div>
          <button className="sb-logout btn" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-wrap">
        {/* Mobile topbar */}
        <header className="topbar">
          <button className="hamburger" onClick={() => setOpen(true)}>
            <div className="ham-lines"><span /><span /><span /></div>
          </button>
          <div className="topbar-brand">
            <div className="sb-mark" style={{ width:28, height:28 }}>{icons.mail}</div>
            <span className="sb-name" style={{ fontSize:16 }}>MailBlast</span>
          </div>
          <div className="topbar-avatar">{initials}</div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}