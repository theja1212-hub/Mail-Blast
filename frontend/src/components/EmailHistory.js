import React, { useState, useEffect, useCallback } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import './EmailHistory.css';

export default function EmailHistory() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/email/history?page=${page}&limit=10`);
      setLogs(res.data.logs);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load history'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const openDetail = async id => {
    if (selected?._id === id) { setSelected(null); return; }
    setDetailLoading(true);
    try {
      const res = await api.get(`/email/history/${id}`);
      setSelected(res.data);
    } catch { toast.error('Failed to load details'); }
    finally { setDetailLoading(false); }
  };

  const rate = log => log.totalRecipients
    ? Math.round((log.successCount / log.totalRecipients) * 100) : 0;

  return (
    <div className="history anim-up">
      <div className="page-head">
        <div>
          <h1 className="page-title">Campaign History</h1>
          <p className="page-sub">All sent campaigns with delivery statistics</p>
        </div>
      </div>

      <div className="history-layout">
        {/* List */}
        <div className="hist-list">
          <div className="hist-toolbar">
            <span className="hist-count">
              {loading ? 'Loading...' : `${total} campaign${total !== 1 ? 's' : ''} total`}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={load}>Refresh</button>
          </div>

          {loading ? (
            [1,2,3,4,5].map(i => (
              <div key={i} className="skel skel-row" style={{ animationDelay:`${i*0.06}s` }} />
            ))
          ) : logs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">No campaigns yet</div>
              <p className="empty-sub">Sent campaigns will appear here.</p>
            </div>
          ) : (
            <>
              <div className="hist-rows">
                {logs.map((log, i) => (
                  <div
                    key={log._id}
                    className={`hist-row ${selected?._id === log._id ? 'is-selected' : ''}`}
                    onClick={() => openDetail(log._id)}
                    style={{ animationDelay:`${i*0.05}s` }}
                  >
                    <div className="hist-row-top">
                      <span className="hist-subject">{log.subject}</span>
                      <div className="hist-tags">
                        <span className="badge badge-green">{log.successCount}</span>
                        {log.failCount > 0 && <span className="badge badge-red">{log.failCount}</span>}
                      </div>
                    </div>
                    <div className="hist-row-bot">
                      <span className="hist-date">
                        {new Date(log.sentAt).toLocaleString('en-US', {
                          month:'short', day:'numeric', year:'numeric',
                          hour:'2-digit', minute:'2-digit'
                        })}
                      </span>
                      <div className="hist-bar">
                        <div className="hist-bar-track">
                          <div className="hist-bar-fill" style={{ width:`${rate(log)}%` }} />
                        </div>
                        <div className="hist-bar-label">{rate(log)}% delivered</div>
                      </div>
                      <span className="hist-rcpt">{log.totalRecipients} rcpt</span>
                    </div>
                  </div>
                ))}
              </div>

              {pages > 1 && (
                <div className="pagination">
                  <button className="btn btn-secondary btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>
                  <span className="page-info">Page {page} of {pages}</span>
                  <button className="btn btn-secondary btn-sm" disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Detail */}
        <div className="detail-pane">
          {detailLoading ? (
            <div className="detail-empty">
              <span className="spinner spinner-light" style={{ width:24, height:24 }} />
              <span>Loading details...</span>
            </div>
          ) : !selected ? (
            <div className="detail-empty">
              <span style={{ fontSize:13, color:'var(--navy-5)', letterSpacing:'0.5px', fontFamily:'var(--font-mono)' }}>
                Select a campaign to view details
              </span>
            </div>
          ) : (
            <div className="detail-inner anim-scale">
              <div className="detail-head">
                <div>
                  <div className="detail-subject">{selected.subject}</div>
                  <div className="detail-date">
                    {new Date(selected.sentAt).toLocaleString('en-US', {
                      weekday:'short', month:'long', day:'numeric',
                      year:'numeric', hour:'2-digit', minute:'2-digit'
                    })}
                  </div>
                </div>
                <button className="detail-close" onClick={() => setSelected(null)}>✕</button>
              </div>

              <div className="detail-stats">
                {[
                  { val: selected.successCount,    label: 'Delivered', color: 'var(--green)' },
                  { val: selected.failCount,        label: 'Failed',    color: 'var(--red)'   },
                  { val: selected.totalRecipients,  label: 'Total',     color: 'var(--blue)'  },
                  { val: rate(selected) + '%',      label: 'Rate',      color: 'var(--gold)'  },
                ].map(s => (
                  <div className="ds-cell" key={s.label}>
                    <div className="ds-val" style={{ color: s.color }}>{s.val}</div>
                    <div className="ds-label">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="detail-scroll">
                <div className="detail-section">
                  <div className="detail-section-title">Message Body</div>
                  <div className="body-preview">{selected.body}</div>
                </div>

                <div className="detail-section">
                  <div className="detail-section-title">
                    Recipients ({selected.recipients.length})
                  </div>
                  <div className="recip-list">
                    {selected.recipients.map((r, i) => (
                      <div key={i} className={`recip-item ${r.status === 'failed' ? 'failed' : ''}`}>
                        <span className="recip-email">{r.email}</span>
                        <span className={`badge ${r.status === 'sent' ? 'badge-green' : 'badge-red'}`}
                          style={{ fontSize:10 }}>
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}