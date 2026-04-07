import { useState } from 'react';
const API = 'http://127.0.0.1:8000';
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:#fdf8f0}
.root{min-height:100vh;background:#fdf8f0;display:flex;align-items:center;justify-content:center;padding:24px;
  background-image:radial-gradient(ellipse 60% 50% at 50% 0%,rgba(186,117,23,.08) 0%,transparent 60%)}
.card{width:100%;max-width:440px;background:#fff;border:1.5px solid #e8dcc8;border-radius:20px;padding:40px 36px;box-shadow:0 4px 24px rgba(186,117,23,.08)}
.logo-row{display:flex;align-items:center;gap:10px;margin-bottom:28px}
.logo-box{width:40px;height:40px;background:#faeeda;border:1.5px solid #e8dcc8;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px}
.logo-name{font-size:15px;font-weight:700;color:#2c2a24}.logo-sub{font-size:11px;color:#9c8f7a}
.title{font-size:24px;font-weight:700;color:#2c2a24;letter-spacing:-.02em;margin-bottom:5px}
.subtitle{font-size:13px;color:#6b6254;margin-bottom:16px}
.role-badge{display:flex;align-items:center;gap:7px;background:#faeeda;border:1.5px solid #e8dcc8;border-radius:9px;padding:9px 14px;font-size:13px;color:#854f0b;font-weight:600;margin-bottom:20px}
.field{margin-bottom:14px}
.label{display:block;font-size:12px;font-weight:600;color:#6b6254;margin-bottom:6px;letter-spacing:.04em;text-transform:uppercase}
.input{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:10px;padding:11px 14px;font-size:14px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;outline:none;transition:all .2s}
.input:focus{border-color:#ba7517;background:#fff;box-shadow:0 0 0 3px rgba(186,117,23,.1)}
.input::placeholder{color:#c4b8a4}
.error{background:#fcebeb;border:1.5px solid #f7c1c1;border-radius:10px;padding:10px 14px;font-size:13px;color:#a32d2d;margin-bottom:14px}
.success{background:#eaf3de;border:1.5px solid #c0dd97;border-radius:10px;padding:10px 14px;font-size:13px;color:#3b6d11;margin-bottom:14px}
.btn{width:100%;background:#ba7517;border:none;border-radius:11px;padding:13px;font-size:14px;font-weight:700;color:#fff;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s;margin-top:6px}
.btn:hover{background:#9a6010}.btn:disabled{opacity:.6;cursor:not-allowed}
.divider{height:1px;background:#f0e8d8;margin:20px 0}
.switch{text-align:center;font-size:13px;color:#9c8f7a}
.switch-btn{background:none;border:none;color:#ba7517;font-weight:600;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;font-size:13px;margin-left:4px}
.switch-btn:hover{text-decoration:underline}
.note{font-size:11px;color:#b8a98e;text-align:center;margin-top:12px;line-height:1.5}
`;
export default function Register({ onGoLogin }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const handleRegister = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/register`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ name:form.name, email:form.email, password:form.password, role:'student' }) });
      const data = await res.json();
      if (res.ok) { setSuccess('Account created! Redirecting to login...'); setTimeout(() => onGoLogin(), 1800); }
      else setError(data.detail || 'Registration failed.');
    } catch { setError('Cannot connect to server.'); } finally { setLoading(false); }
  };
  return (<><style>{CSS}</style>
    <div className="root"><div className="card">
      <div className="logo-row"><div className="logo-box">🍽️</div><div><div className="logo-name">Smart Mess</div><div className="logo-sub">Management System</div></div></div>
      <div className="title">Create account</div>
      <div className="subtitle">Register as a student</div>
      <div className="role-badge">🎓 Registering as: Student</div>
      {error   && <div className="error">⚠ {error}</div>}
      {success && <div className="success">✓ {success}</div>}
      <form onSubmit={handleRegister}>
        <div className="field"><label className="label">Full Name</label><input className="input" placeholder="Your full name" value={form.name} onChange={set('name')} required /></div>
        <div className="field"><label className="label">Email</label><input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required /></div>
        <div className="field"><label className="label">Password</label><input className="input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required /></div>
        <div className="field"><label className="label">Confirm Password</label><input className="input" type="password" placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} required /></div>
        <button className="btn" type="submit" disabled={loading}>{loading?'Creating...':'Create Account →'}</button>
      </form>
      <div className="divider"/>
      <div className="switch">Already have an account? <button className="switch-btn" onClick={onGoLogin}>Sign in</button></div>
      <div className="note">Manager & Admin accounts are created by the system administrator.</div>
    </div></div>
  </>);
}
