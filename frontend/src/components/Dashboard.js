import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Dashboard.css';

const icons = {
  compose: <svg viewBox="0 0 24 24" style={{width:15,height:15,stroke:'currentColor',fill:'none',strokeWidth:1.5}}><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>,
  import:  <svg viewBox="0 0 24 24" style={{width:15,height:15,stroke:'currentColor',fill:'none',strokeWidth:1.5}}><polyline points="8,17 12,21 16,17"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29"/></svg>,
  history: <svg viewBox="0 0 24 24" style={{width:15,height:15,stroke:'currentColor',fill:'none',strokeWidth:1.5}}><circle cx="12" cy="12" r="9"/><polyline points="12,6 12,12 16,14"/></svg>,
};

export default function Dashboard() {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/email/history?limit=6')
      .then(res => {
        const logs = res.data.logs || [];
        setRecent(logs);
        setStats({
          campaigns: res.data.total,
          sent:   logs.reduce((s, l) => s + l.successCount, 0),
          total:  logs.reduce((s, l) => s + l.totalRecipients, 0),
          failed: logs.reduce((s, l) => s + l.failCount, 0),
        });
      })
      .catch(() => setStats({ campaigns: 0, sent: 0, total: 0, failed: 0 }))
      .finally(() => setLoading(false));
  }, []);

  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  };

  const rate = log => log.totalRecipients
    ? Math.round((log.successCount / log.totalRecipients) * 100) : 0;

  const statCards = [
    { label: 'Campaigns',  value: stats?.campaigns, cls: 'gold-accent'  },
    { label: 'Delivered',  value: stats?.sent,       cls: 'green-accent' },
    { label: 'Recipients', value: stats?.total,      cls: 'blue-accent'  },
    { label: 'Failed',     value: stats?.failed,     cls: 'red-accent'   },
  ];

  const actions = [
    { to: '/compose', icon: icons.compose, title: 'Compose Email',    sub: 'Write and send a new campaign'     },
    { to: '/compose', icon: icons.import,  title: 'Import Contacts',  sub: 'Upload Excel or CSV file'          },
    { to: '/history', icon: icons.history, title: 'Campaign History', sub: 'Review past sends and statistics'  },
  ];

  return (
    <div className="dash anim-up">
      {/* Header */}
      <div className="dash-head">
        <div>
          <h1 className="dash-greeting">{greet()}, {user?.name?.split(' ')[0]}.</h1>
          <p className="dash-meta">
            {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })}
          </p>
        </div>
        <Link to="/compose" className="btn btn-primary btn-lg">
          New Campaign
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div className={`stat-card ${s.cls}`} key={i} style={{ animationDelay:`${i*0.06}s` }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">
              {loading
                ? <div className="skel" style={{ width:50, height:30, display:'inline-block' }} />
                : (s.value ?? 0).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="section">
        <div className="section-head">
          <span className="section-title">Quick Actions</span>
        </div>
        <div className="actions-grid">
          {actions.map((a, i) => (
            <Link to={a.to} className="action-card" key={i}>
              <div className="action-icon-wrap">{a.icon}</div>
              <div>
                <div className="action-title">{a.title}</div>
                <div className="action-sub">{a.sub}</div>
              </div>
              <span className="action-arrow">›</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent campaigns */}
      <div className="section">
        <div className="section-head">
          <span className="section-title">Recent Campaigns</span>
          <Link to="/history" className="btn btn-ghost btn-sm">View all</Link>
        </div>

        {loading ? (
          [1,2,3].map(i => <div key={i} className="skel loading-row" style={{ animationDelay:`${i*0.07}s` }} />)
        ) : recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">No campaigns sent yet</div>
            <p className="empty-sub">Your campaigns will appear here after your first send.</p>
            <Link to="/compose" className="btn btn-outline-gold" style={{ marginTop:8 }}>
              Send your first campaign
            </Link>
          </div>
        ) : (
          <div className="campaigns-wrap">
            {recent.map((log, i) => (
              <div className="campaign-row" key={log._id} style={{ animationDelay:`${i*0.05}s` }}>
                <span className="campaign-index">{String(i+1).padStart(2,'0')}</span>
                <div className="campaign-info">
                  <div className="campaign-subject">{log.subject}</div>
                  <div className="campaign-meta">
                    {new Date(log.sentAt).toLocaleString('en-US', { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' })}
                    {' · '}{log.totalRecipients} recipients
                  </div>
                </div>
                <div className="campaign-bar">
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width:`${rate(log)}%` }} />
                  </div>
                  <div className="bar-label">{rate(log)}%</div>
                </div>
                <div className="campaign-badges">
                  <span className="badge badge-green">{log.successCount} sent</span>
                  {log.failCount > 0 && <span className="badge badge-red">{log.failCount} failed</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}