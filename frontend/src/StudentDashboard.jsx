import { useState, useEffect } from 'react';
const API = 'http://127.0.0.1:8000';
const MEALS = [
  { id:'breakfast', label:'Breakfast', time:'7:30–9:00 AM',  icon:'🌅', color:'#854f0b', bg:'#faeeda', border:'#e8c98a' },
  { id:'lunch',     label:'Lunch',     time:'12:30–2:00 PM', icon:'☀️', color:'#3b6d11', bg:'#eaf3de', border:'#b8d98a' },
  { id:'dinner',    label:'Dinner',    time:'7:30–9:00 PM',  icon:'🌙', color:'#185fa5', bg:'#e6f1fb', border:'#9cc4f0' },
];
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const STARS = [1,2,3,4,5];
function today() { return new Date().toISOString().split('T')[0]; }
function greeting() { const h=new Date().getHours(); return h<12?'Good Morning':h<17?'Good Afternoon':'Good Evening'; }
function getWeekDates(ref) {
  const d=new Date(ref+'T00:00:00'), day=d.getDay(), diff=day===0?-6:1-day, mon=new Date(d);
  mon.setDate(d.getDate()+diff);
  return Array.from({length:7},(_,i)=>{ const x=new Date(mon); x.setDate(mon.getDate()+i); return x.toISOString().split('T')[0]; });
}
function addWeeks(s,n) { const d=new Date(s+'T00:00:00'); d.setDate(d.getDate()+n*7); return d.toISOString().split('T')[0]; }
function fmt(d) { return new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:#fdf8f0}
.sd{min-height:100vh;background:#fdf8f0;font-family:'Plus Jakarta Sans',sans-serif;color:#2c2a24}
.nav{display:flex;align-items:center;justify-content:space-between;padding:14px 28px;background:#fff;border-bottom:1.5px solid #e8dcc8;position:sticky;top:0;z-index:10;box-shadow:0 2px 8px rgba(186,117,23,.06)}
.nav-logo{display:flex;align-items:center;gap:10px}
.nav-icon{width:36px;height:36px;background:#faeeda;border:1.5px solid #e8dcc8;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px}
.nav-title{font-size:14px;font-weight:700;color:#2c2a24}.nav-role{font-size:11px;color:#9c8f7a}
.nav-right{display:flex;align-items:center;gap:12px}
.nav-user{font-size:13px;color:#6b6254}.nav-user span{color:#ba7517;font-weight:600}
.nav-notif{position:relative;background:#faeeda;border:1.5px solid #e8dcc8;border-radius:8px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px}
.notif-dot{position:absolute;top:-3px;right:-3px;width:8px;height:8px;background:#a32d2d;border-radius:50%;border:2px solid #fff}
.nav-logout{background:#fff;border:1.5px solid #e8dcc8;color:#6b6254;font-size:12px;font-weight:500;padding:6px 14px;border-radius:8px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.nav-logout:hover{border-color:#a32d2d;color:#a32d2d;background:#fcebeb}
.body{padding:28px;max-width:920px;margin:0 auto}
.greet{font-size:11px;color:#9c8f7a;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
.name{font-size:26px;font-weight:700;color:#2c2a24;letter-spacing:-.02em;margin-bottom:22px}
.strip{display:flex;background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;overflow:hidden;margin-bottom:26px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.strip-item{flex:1;padding:16px 20px;text-align:center;border-right:1.5px solid #f0e8d8}
.strip-item:last-child{border-right:none}
.strip-val{font-size:22px;font-weight:700;font-family:'DM Mono',monospace;color:#ba7517}
.strip-lbl{font-size:11px;color:#9c8f7a;text-transform:uppercase;letter-spacing:.06em;margin-top:2px}
.tabs{display:flex;gap:4px;background:#fff;border:1.5px solid #e8dcc8;border-radius:11px;padding:4px;width:fit-content;margin-bottom:24px;flex-wrap:wrap}
.tab{padding:7px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:none;background:transparent;color:#9c8f7a;transition:all .2s;font-family:'Plus Jakarta Sans',sans-serif}
.tab.on{background:#faeeda;color:#854f0b;border:1.5px solid #e8c98a;font-weight:600}
.sec{font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:#b8a98e;margin-bottom:14px}
.meal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(256px,1fr));gap:14px;margin-bottom:28px}
.meal-card{border-radius:16px;padding:22px;border:1.5px solid;position:relative;overflow:hidden;transition:transform .2s,box-shadow .2s;background:#fff}
.meal-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(186,117,23,.12)}
.meal-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px}
.meal-icon{font-size:26px}
.pill{font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px}
.pill.in{background:#eaf3de;color:#3b6d11;border:1.5px solid #b8d98a}
.pill.out{background:#fcebeb;color:#a32d2d;border:1.5px solid #f7c1c1}
.pill.pend{background:#fdf8f0;color:#9c8f7a;border:1.5px solid #e8dcc8}
.meal-name{font-size:18px;font-weight:700;color:#2c2a24}
.meal-time{font-family:'DM Mono',monospace;font-size:11px;color:#9c8f7a;margin-top:2px}
.meal-btns{display:flex;gap:8px;margin-top:16px}
.mbtn{flex:1;padding:9px;border-radius:9px;font-size:12px;font-weight:600;cursor:pointer;border:1.5px solid;font-family:'Plus Jakarta Sans',sans-serif;transition:all .18s;background:#fff}
.mbtn:disabled{opacity:.4;cursor:not-allowed}
.mbtn.yes{border-color:#b8d98a;color:#3b6d11}.mbtn.yes:hover:not(:disabled){background:#eaf3de}
.mbtn.yes.sel{background:#eaf3de;border-color:#3b6d11;box-shadow:0 0 0 2px rgba(59,109,17,.15)}
.mbtn.no{border-color:#f7c1c1;color:#a32d2d}.mbtn.no:hover:not(:disabled){background:#fcebeb}
.mbtn.no.sel{background:#fcebeb;border-color:#a32d2d;box-shadow:0 0 0 2px rgba(163,45,45,.15)}
.saved{position:absolute;bottom:12px;right:14px;font-size:11px;color:#3b6d11;font-weight:600;animation:fadeIn .3s}
.week-nav{display:flex;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.week-label{font-family:'DM Mono',monospace;font-size:13px;color:#6b6254}
.week-btn{background:#fff;border:1.5px solid #e8dcc8;color:#6b6254;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;transition:all .2s}
.week-btn:hover{border-color:#ba7517;color:#ba7517}
.this-week{background:#faeeda;border:1.5px solid #e8c98a;color:#854f0b;font-size:12px;font-weight:500;padding:5px 14px;border-radius:8px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif}
.menu-table{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;overflow:hidden;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.menu-head{display:grid;grid-template-columns:90px repeat(3,1fr);padding:12px 20px;border-bottom:1.5px solid #f0e8d8;gap:10px;background:#fdf8f0}
.menu-head span{font-size:11px;font-weight:600;color:#b8a98e;text-transform:uppercase;letter-spacing:.07em}
.menu-row{display:grid;grid-template-columns:90px repeat(3,1fr);padding:14px 20px;border-bottom:1px solid #f5ede0;gap:10px;align-items:start;transition:background .15s}
.menu-row:last-child{border-bottom:none}
.menu-row:hover{background:#fdf8f0}
.menu-row.today-row{background:#fef8ec;border-left:3px solid #ba7517}
.day-name{font-size:13px;font-weight:600;color:#2c2a24}
.day-date{font-family:'DM Mono',monospace;font-size:10px;color:#b8a98e;margin-top:2px}
.menu-items{font-size:12px;color:#6b6254;line-height:1.6}
.menu-empty{font-size:12px;color:#c4b8a4;font-style:italic}
.hist-list{display:grid;gap:10px}
.hist-card{background:#fff;border:1.5px solid #e8dcc8;border-radius:12px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.hist-left{display:flex;align-items:center;gap:12px}
.hist-icon{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.hist-meal{font-size:13px;font-weight:600;color:#2c2a24}
.hist-date{font-family:'DM Mono',monospace;font-size:11px;color:#9c8f7a;margin-top:2px}
.hist-badge{font-size:11px;font-weight:600;padding:4px 12px;border-radius:20px}
.hist-badge.in{background:#eaf3de;color:#3b6d11;border:1px solid #b8d98a}
.hist-badge.out{background:#fcebeb;color:#a32d2d;border:1px solid #f7c1c1}
.feedback-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(256px,1fr));gap:14px}
.fb-card{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;padding:20px}
.fb-meal{font-size:15px;font-weight:700;color:#2c2a24;margin-bottom:4px}
.fb-date{font-family:'DM Mono',monospace;font-size:11px;color:#9c8f7a;margin-bottom:14px}
.stars{display:flex;gap:6px;margin-bottom:12px}
.star{font-size:22px;cursor:pointer;transition:transform .15s;filter:grayscale(1);opacity:.4}
.star.on{filter:none;opacity:1}
.star:hover{transform:scale(1.2)}
.fb-comment{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:9px 13px;font-size:13px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;resize:none;outline:none;height:70px;margin-bottom:10px}
.fb-comment:focus{border-color:#ba7517}
.fb-comment::placeholder{color:#c4b8a4}
.fb-btn{width:100%;background:#ba7517;border:none;border-radius:9px;padding:9px;font-size:13px;font-weight:600;color:#fff;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:background .2s}
.fb-btn:hover{background:#9a6010}
.fb-btn:disabled{opacity:.5;cursor:not-allowed}
.fb-done{text-align:center;font-size:12px;color:#3b6d11;font-weight:500;padding:6px 0}
.notif-panel{position:fixed;top:64px;right:20px;width:320px;background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;box-shadow:0 8px 32px rgba(186,117,23,.15);z-index:100;animation:slideIn .2s ease}
.notif-header{padding:14px 18px;border-bottom:1px solid #f0e8d8;font-size:13px;font-weight:600;color:#2c2a24}
.notif-item{padding:12px 18px;border-bottom:1px solid #f5ede0}
.notif-item:last-child{border-bottom:none}
.notif-title{font-size:13px;font-weight:600;color:#2c2a24;margin-bottom:3px}
.notif-msg{font-size:12px;color:#6b6254;line-height:1.5}
.notif-time{font-size:10px;color:#b8a98e;margin-top:4px;font-family:'DM Mono',monospace}
.notif-empty{padding:20px;text-align:center;font-size:13px;color:#b8a98e}
.profile-card{background:#fff;border:1.5px solid #e8dcc8;border-radius:16px;padding:28px;max-width:440px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.avatar{width:60px;height:60px;border-radius:50%;background:#faeeda;border:2px solid #e8c98a;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:20px}
.prow{margin-bottom:14px}
.plbl{font-size:10px;color:#b8a98e;text-transform:uppercase;letter-spacing:.08em;margin-bottom:3px}
.pval{font-size:15px;color:#2c2a24;font-weight:500}
.pval.mono{font-family:'DM Mono',monospace;font-size:13px;color:#ba7517}
.toast{position:fixed;top:20px;right:20px;z-index:999;padding:11px 18px;border-radius:10px;font-size:13px;font-weight:600;border:1.5px solid;animation:toastIn .3s ease;box-shadow:0 4px 16px rgba(0,0,0,.1)}
.toast.ok{background:#eaf3de;border-color:#b8d98a;color:#3b6d11}
.toast.err{background:#fcebeb;border-color:#f7c1c1;color:#a32d2d}
.muted{font-size:13px;color:#b8a98e;padding:20px 0;text-align:center}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes toastIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
`;

export default function StudentDashboard({ user, onLogout }) {
  const date = today();
  const [tab, setTab]       = useState('prefs');
  const [prefs, setPrefs]   = useState({ breakfast:null, lunch:null, dinner:null });
  const [saving, setSaving] = useState({});
  const [saved,  setSaved]  = useState({});
  const [toast,  setToast]  = useState(null);
  const [weekRef, setWeekRef]       = useState(today());
  const [weekDates, setWeekDates]   = useState(getWeekDates(today()));
  const [menuData, setMenuData]     = useState({});
  const [mLoading, setMLoading]     = useState(false);
  const [history, setHistory]       = useState([]);
  const [hLoading, setHLoading]     = useState(false);
  const [ratings, setRatings]       = useState({});
  const [comments, setComments]     = useState({});
  const [fbDone, setFbDone]         = useState({});
  const [fbSaving, setFbSaving]     = useState({});
  const [notifs, setNotifs]         = useState([]);
  const [showNotif, setShowNotif]   = useState(false);

  useEffect(() => { fetchNotifs(); }, []);
  useEffect(() => { const d=getWeekDates(weekRef); setWeekDates(d); fetchMenu(d[0]); }, [weekRef]);

  const showToast = (msg, type='ok') => { setToast({msg,type}); setTimeout(()=>setToast(null),2800); };

  const fetchMenu = async (monday) => {
    setMLoading(true);
    try { const res=await fetch(`${API}/menu/week?ref_date=${monday}`); const data=await res.json();
      const s={}; for(const e of data.menu){ if(!s[e.meal_date])s[e.meal_date]={}; s[e.meal_date][e.meal_type]=e.items; }
      setMenuData(s); } catch{} finally{setMLoading(false);}
  };

  const fetchHistory = async () => {
    setHLoading(true);
    try { const res=await fetch(`${API}/meal-history/${user.user_id}`); const data=await res.json(); setHistory(data); }
    catch{ setHistory([]); } finally{ setHLoading(false); }
  };

  const fetchNotifs = async () => {
    try { const res=await fetch(`${API}/notifications?role=student`); const data=await res.json(); setNotifs(data); }
    catch{ setNotifs([]); }
  };

  const submitPref = async (mealType, optedIn) => {
    setSaving(s=>({...s,[mealType]:true}));
    try {
      const res=await fetch(`${API}/submit-preference`,{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({user_id:user.user_id,meal_type:mealType,opted_in:optedIn,meal_date:date}) });
      if(res.ok){ setPrefs(p=>({...p,[mealType]:optedIn})); setSaved(s=>({...s,[mealType]:true}));
        setTimeout(()=>setSaved(s=>({...s,[mealType]:false})),2000);
        showToast(`${mealType.charAt(0).toUpperCase()+mealType.slice(1)} preference saved!`);
      } else showToast('Failed to save.','err');
    } catch{ showToast('Server error.','err'); } finally{ setSaving(s=>({...s,[mealType]:false})); }
  };

  const submitFeedback = async (mealType) => {
    const key=`${date}-${mealType}`;
    if(!ratings[key]){ showToast('Please select a star rating.','err'); return; }
    setFbSaving(s=>({...s,[key]:true}));
    try {
      const res=await fetch(`${API}/feedback`,{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({user_id:user.user_id,meal_date:date,meal_type:mealType,rating:ratings[key],comment:comments[key]||''}) });
      if(res.ok){ setFbDone(s=>({...s,[key]:true})); showToast('Feedback submitted!'); }
      else showToast('Failed.','err');
    } catch{ showToast('Error.','err'); } finally{ setFbSaving(s=>({...s,[key]:false})); }
  };

  const optedCount     = Object.values(prefs).filter(v=>v===true).length;
  const submittedCount = Object.values(prefs).filter(v=>v!==null).length;

  return (<><style>{CSS}</style>
    {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    {showNotif && (
      <div className="notif-panel">
        <div className="notif-header">🔔 Notifications</div>
        {notifs.length===0 ? <div className="notif-empty">No notifications</div> :
          notifs.map(n=>(
            <div className="notif-item" key={n.id}>
              <div className="notif-title">{n.title}</div>
              <div className="notif-msg">{n.message}</div>
              <div className="notif-time">{new Date(n.created_at).toLocaleDateString('en-IN')}</div>
            </div>
          ))
        }
      </div>
    )}
    <div className="sd" onClick={()=>showNotif&&setShowNotif(false)}>
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-icon">🍽️</div>
          <div><div className="nav-title">Smart Mess</div><div className="nav-role">Student Portal</div></div>
        </div>
        <div className="nav-right">
          <div className="nav-user">Hi, <span>{user.name}</span></div>
          <div className="nav-notif" onClick={e=>{e.stopPropagation();setShowNotif(s=>!s)}}>
            🔔{notifs.length>0&&<span className="notif-dot"/>}
          </div>
          <button className="nav-logout" onClick={onLogout}>Sign out</button>
        </div>
      </nav>
      <div className="body">
        <div className="greet">{greeting()}</div>
        <div className="name">{user.name} 👋</div>
        <div className="strip">
          <div className="strip-item"><div className="strip-val">{optedCount}/3</div><div className="strip-lbl">Opted today</div></div>
          <div className="strip-item"><div className="strip-val">{submittedCount}/3</div><div className="strip-lbl">Submitted</div></div>
          <div className="strip-item"><div className="strip-val">{date}</div><div className="strip-lbl">Today</div></div>
        </div>
        <div className="tabs">
          <button className={`tab ${tab==='prefs'?'on':''}`}    onClick={()=>setTab('prefs')}>🍽 Preferences</button>
          <button className={`tab ${tab==='menu'?'on':''}`}     onClick={()=>setTab('menu')}>🗓 Weekly Menu</button>
          <button className={`tab ${tab==='feedback'?'on':''}`} onClick={()=>setTab('feedback')}>⭐ Feedback</button>
          <button className={`tab ${tab==='history'?'on':''}`}  onClick={()=>{setTab('history');fetchHistory();}}>📋 History</button>
          <button className={`tab ${tab==='profile'?'on':''}`}  onClick={()=>setTab('profile')}>👤 Profile</button>
        </div>

        {/* PREFERENCES */}
        {tab==='prefs'&&(<>
          <div className="sec">Your meal choices for today · {date}</div>
          <div className="meal-grid">
            {MEALS.map(m=>(
              <div key={m.id} className="meal-card" style={{borderColor:m.border}}>
                <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:m.border,borderRadius:'14px 14px 0 0'}}/>
                <div className="meal-head">
                  <div className="meal-icon">{m.icon}</div>
                  <span className={`pill ${prefs[m.id]===true?'in':prefs[m.id]===false?'out':'pend'}`}>
                    {prefs[m.id]===true?'✓ Opted In':prefs[m.id]===false?'✗ Skipping':'· Pending'}
                  </span>
                </div>
                <div className="meal-name">{m.label}</div>
                <div className="meal-time">{m.time}</div>
                <div className="meal-btns">
                  <button className={`mbtn yes ${prefs[m.id]===true?'sel':''}`} onClick={()=>submitPref(m.id,true)} disabled={saving[m.id]}>{saving[m.id]?'...':'✓ Yes'}</button>
                  <button className={`mbtn no ${prefs[m.id]===false?'sel':''}`} onClick={()=>submitPref(m.id,false)} disabled={saving[m.id]}>{saving[m.id]?'...':'✗ No'}</button>
                </div>
                {saved[m.id]&&<div className="saved">✓ Saved</div>}
              </div>
            ))}
          </div>
        </>)}

        {/* WEEKLY MENU */}
        {tab==='menu'&&(<>
          <div className="week-nav">
            <button className="week-btn" onClick={()=>setWeekRef(addWeeks(weekRef,-1))}>‹</button>
            <div className="week-label">{fmt(weekDates[0])} — {fmt(weekDates[6])}</div>
            <button className="week-btn" onClick={()=>setWeekRef(addWeeks(weekRef,1))}>›</button>
            <button className="this-week" onClick={()=>setWeekRef(today())}>This week</button>
          </div>
          <div className="sec">What's being served</div>
          {mLoading?<div className="muted">Loading menu...</div>:(
            <div className="menu-table">
              <div className="menu-head"><span>Day</span><span>🌅 Breakfast</span><span>☀️ Lunch</span><span>🌙 Dinner</span></div>
              {weekDates.map((d,i)=>(
                <div key={d} className={`menu-row ${d===today()?'today-row':''}`}>
                  <div><div className="day-name">{d===today()?'⭐ ':''}{DAYS[i]}</div><div className="day-date">{fmt(d)}</div></div>
                  {MEALS.map(m=>(
                    <div key={m.id}>{menuData[d]?.[m.id]?<div className="menu-items">{menuData[d][m.id]}</div>:<div className="menu-empty">Not set</div>}</div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </>)}

        {/* FEEDBACK */}
        {tab==='feedback'&&(<>
          <div className="sec">Rate today's meals · {date}</div>
          <div className="feedback-grid">
            {MEALS.map(m=>{
              const key=`${date}-${m.id}`;
              return(
                <div className="fb-card" key={m.id} style={{borderColor:m.border}}>
                  <div style={{height:3,background:m.border,borderRadius:'12px 12px 0 0',margin:'-20px -20px 16px'}}/>
                  <div className="fb-meal">{m.icon} {m.label}</div>
                  <div className="fb-date">{date}</div>
                  <div className="stars">
                    {STARS.map(s=>(
                      <span key={s} className={`star ${(ratings[key]||0)>=s?'on':''}`}
                        onClick={()=>setRatings(r=>({...r,[key]:s}))}>★</span>
                    ))}
                  </div>
                  <textarea className="fb-comment" placeholder="Any comments? (optional)"
                    value={comments[key]||''} onChange={e=>setComments(c=>({...c,[key]:e.target.value}))} />
                  {fbDone[key]?<div className="fb-done">✓ Feedback submitted!</div>:(
                    <button className="fb-btn" onClick={()=>submitFeedback(m.id)} disabled={fbSaving[key]}>
                      {fbSaving[key]?'Submitting...':'Submit Feedback'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>)}

        {/* HISTORY */}
        {tab==='history'&&(<>
          <div className="sec">Your meal preference history</div>
          {hLoading?<div className="muted">Loading...</div>:history.length===0?<div className="muted">No history found.</div>:(
            <div className="hist-list">
              {history.map(h=>{
                const m=MEALS.find(x=>x.id===h.meal_type)||MEALS[0];
                return(
                  <div className="hist-card" key={h.id}>
                    <div className="hist-left">
                      <div className="hist-icon" style={{background:m.bg}}>{m.icon}</div>
                      <div><div className="hist-meal">{m.label}</div><div className="hist-date">{h.meal_date}</div></div>
                    </div>
                    <span className={`hist-badge ${h.opted_in?'in':'out'}`}>{h.opted_in?'Opted In':'Skipped'}</span>
                  </div>
                );
              })}
            </div>
          )}
        </>)}

        {/* PROFILE */}
        {tab==='profile'&&(<>
          <div className="sec">Your account</div>
          <div className="profile-card">
            <div className="avatar">🎓</div>
            <div className="prow"><div className="plbl">Full Name</div><div className="pval">{user.name}</div></div>
            <div className="prow"><div className="plbl">Email</div><div className="pval">{user.email||'—'}</div></div>
            <div className="prow"><div className="plbl">Student ID</div><div className="pval mono">#{user.user_id}</div></div>
            <div className="prow"><div className="plbl">Role</div><div className="pval mono">{user.role}</div></div>
          </div>
        </>)}
      </div>
    </div>
  </>);
}
