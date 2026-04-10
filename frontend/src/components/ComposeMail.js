import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import './ComposeMail.css';

const RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const parseEmails = txt =>
  [...new Set(txt.split(/[\s,;]+/).map(s => s.trim().toLowerCase()).filter(s => RE.test(s)))];

const UploadIcon = () => (
  <svg viewBox="0 0 24 24" style={{width:24,height:24,stroke:'currentColor',fill:'none',strokeWidth:1.5}}>
    <polyline points="16,16 12,12 8,16"/>
    <line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
  </svg>
);

export default function ComposeMail() {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [input, setInput] = useState('');
  const [recipients, setRecipients] = useState([]);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const addEmails = emails => setRecipients(prev => [...new Set([...prev, ...emails])]);
  const removeEmail = e => setRecipients(prev => prev.filter(x => x !== e));

  const onKeyDown = e => {
    if (['Enter', ',', ' ', 'Tab'].includes(e.key)) {
      e.preventDefault();
      const found = parseEmails(input);
      if (found.length) { addEmails(found); setInput(''); }
      else if (input.trim()) toast.error('Invalid email address');
    }
    if (e.key === 'Backspace' && !input && recipients.length)
      setRecipients(prev => prev.slice(0, -1));
  };

  const onPaste = e => {
    e.preventDefault();
    const found = parseEmails(e.clipboardData.getData('text'));
    if (found.length) { addEmails(found); setInput(''); toast.success(found.length + ' email(s) added'); }
  };

  const onBlur = () => {
    const found = parseEmails(input);
    if (found.length) { addEmails(found); setInput(''); }
  };

  const handleFile = async file => {
    if (!file) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) { toast.error('Only .xlsx, .xls, .csv files supported'); return; }
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.post('/email/parse-excel', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      addEmails(res.data.emails);
      toast.success(res.data.count + ' email address' + (res.data.count !== 1 ? 'es' : '') + ' imported');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not read file');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onDrop = e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };

  const handleSend = async () => {
    if (!subject.trim()) return toast.error('Subject line is required');
    if (!body.trim()) return toast.error('Email body is required');
    if (!recipients.length) return toast.error('Add at least one recipient');
    setSending(true); setResult(null);
    try {
      const res = await api.post('/email/send', { subject, body, recipients });
      setResult(res.data);
      toast.success(res.data.successCount + ' email' + (res.data.successCount !== 1 ? 's' : '') + ' delivered');
      setSubject(''); setBody(''); setRecipients([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Send failed');
    } finally { setSending(false); }
  };

  return (
    <div className="compose anim-up">
      <div className="page-head">
        <div>
          <h1 className="page-title">Compose Campaign</h1>
          <p className="page-sub">Write your message and specify recipients</p>
        </div>
      </div>

      <div className="compose-grid">
        {/* Left — Email content */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Message</span>
            <span className="badge badge-gray">{recipients.length} recipient{recipients.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="panel-body">
            <div className="field">
              <label className="field-label">Subject</label>
              <input
                className="field-input subject-field"
                type="text"
                placeholder="Enter subject line..."
                value={subject}
                onChange={e => setSubject(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="field">
              <label className="field-label">Body</label>
              <textarea
                className="field-input body-field"
                placeholder="Compose your email message here..."
                value={body}
                onChange={e => setBody(e.target.value)}
              />
              <div className="field-meta">
                <span>{body.length} characters</span>
                <span>{body.split(/\s+/).filter(Boolean).length} words</span>
              </div>
            </div>
          </div>

          <div className="panel-footer">
            <button
              className="btn btn-primary send-btn"
              onClick={handleSend}
              disabled={sending || !recipients.length || !subject.trim() || !body.trim()}
            >
              {sending
                ? <><span className="spinner" /> Sending...</>
                : <>Send Campaign <span className="send-pill">{recipients.length}</span></>
              }
            </button>
          </div>

          {result && (
            <div style={{ padding: '0 18px 18px' }}>
              <div className="result-panel">
                <div className="result-title">Delivery Report</div>
                <div className="result-row">
                  <span className="badge badge-green">{result.successCount} delivered</span>
                  {result.failCount > 0 && <span className="badge badge-red">{result.failCount} failed</span>}
                  <span className="badge badge-gray">{result.totalRecipients} total</span>
                </div>
                {result.failCount > 0 && (
                  <div className="failed-section">
                    <div className="failed-label">Failed Deliveries</div>
                    {result.results.filter(r => r.status === 'failed').map(r => (
                      <div className="failed-item" key={r.email}>
                        <span style={{ color: 'var(--red)' }}>{r.email}</span>
                        <span className="failed-reason">{r.error}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right — Recipients */}
        <div className="recip-stack">
          {/* Upload */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Import from File</span>
            </div>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])} />
            <div
              className={`dropzone ${dragOver ? 'dz-over' : ''} ${uploading ? 'dz-loading' : ''}`}
              onClick={() => !uploading && fileRef.current.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              {uploading ? (
                <><span className="spinner spinner-light" /> <span style={{ fontSize:13,color:'var(--text-3)' }}>Scanning for email addresses...</span></>
              ) : (
                <>
                  <div className="dz-icon"><UploadIcon /></div>
                  <div className="dz-title">Drop file here or <strong>browse</strong></div>
                  <div className="dz-sub">.xlsx · .xls · .csv — any column layout</div>
                </>
              )}
            </div>
          </div>

          {/* Manual */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Recipients</span>
            </div>
            <div className="tags-box">
              <div className="tags-inner">
                {recipients.map(email => (
                  <span className="email-chip" key={email}>
                    <span className="chip-text">{email}</span>
                    <button className="chip-del" onClick={() => removeEmail(email)}>×</button>
                  </span>
                ))}
                <input
                  className="tag-input"
                  type="text"
                  placeholder={recipients.length ? 'Add more...' : 'Enter email address...'}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  onPaste={onPaste}
                  onBlur={onBlur}
                />
              </div>
            </div>
            <div className="tags-footer">
              <span className="badge badge-gold">{recipients.length} added</span>
              {recipients.length > 0 && (
                <button className="clear-btn" onClick={() => { setRecipients([]); toast('Recipients cleared'); }}>
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="tips-panel">
            <div className="tips-title">How to add recipients</div>
            <div className="tips-list">
              {[
                'Press Enter, comma, or space after each email address',
                'Paste a list — commas, spaces, and semicolons all work',
                'Upload any Excel or CSV file — emails are auto-detected from all columns',
                'Duplicates are removed automatically',
              ].map((t, i) => (
                <div className="tip-row" key={i}>
                  <span className="tip-num">{String(i+1).padStart(2,'0')}</span>
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}