import { useState, useEffect } from 'react';
const API = 'http://127.0.0.1:8000';
const MEALS = [
  { id:'breakfast', label:'Breakfast', icon:'🌅', color:'#854f0b', bg:'#faeeda', border:'#e8c98a' },
  { id:'lunch',     label:'Lunch',     icon:'☀️', color:'#3b6d11', bg:'#eaf3de', border:'#b8d98a' },
  { id:'dinner',    label:'Dinner',    icon:'🌙', color:'#185fa5', bg:'#e6f1fb', border:'#9cc4f0' },
];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const PER_PERSON = { rice:150, dal:100, vegetables:120, roti:120, milk:200 };
const INGREDIENTS = [
  {name:'Rice',key:'rice',unit:'g'},{name:'Dal',key:'dal',unit:'g'},
  {name:'Vegetables',key:'vegetables',unit:'g'},{name:'Roti dough',key:'roti',unit:'g'},{name:'Milk',key:'milk',unit:'ml'},
];
function today() { return new Date().toISOString().split('T')[0]; }
function getWeekDates(ref) {
  const d=new Date(ref+'T00:00:00'),day=d.getDay(),diff=day===0?-6:1-day,mon=new Date(d);
  mon.setDate(d.getDate()+diff);
  return Array.from({length:7},(_,i)=>{ const x=new Date(mon); x.setDate(mon.getDate()+i); return x.toISOString().split('T')[0]; });
}
function addWeeks(s,n){const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n*7);return d.toISOString().split('T')[0];}
function fmt(d){return new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:#fdf8f0}
.md{min-height:100vh;background:#fdf8f0;font-family:'Plus Jakarta Sans',sans-serif;color:#2c2a24}
.nav{display:flex;align-items:center;justify-content:space-between;padding:14px 28px;background:#fff;border-bottom:1.5px solid #e8dcc8;position:sticky;top:0;z-index:10;box-shadow:0 2px 8px rgba(186,117,23,.06)}
.nav-logo{display:flex;align-items:center;gap:10px}
.nav-icon{width:36px;height:36px;background:#e6f1fb;border:1.5px solid #9cc4f0;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px}
.nav-title{font-size:14px;font-weight:700;color:#2c2a24}.nav-role{font-size:11px;color:#9c8f7a}
.nav-right{display:flex;align-items:center;gap:12px}
.nav-user{font-size:13px;color:#6b6254}.nav-user span{color:#185fa5;font-weight:600}
.nav-logout{background:#fff;border:1.5px solid #e8dcc8;color:#6b6254;font-size:12px;font-weight:500;padding:6px 14px;border-radius:8px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.nav-logout:hover{border-color:#a32d2d;color:#a32d2d;background:#fcebeb}
.body{padding:28px;max-width:1000px;margin:0 auto}
.page-title{font-size:22px;font-weight:700;color:#2c2a24;letter-spacing:-.02em;margin-bottom:4px}
.page-sub{font-size:13px;color:#9c8f7a;margin-bottom:26px}
.tabs{display:flex;gap:4px;background:#fff;border:1.5px solid #e8dcc8;border-radius:11px;padding:4px;width:fit-content;margin-bottom:26px;flex-wrap:wrap}
.tab{padding:7px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:none;background:transparent;color:#9c8f7a;transition:all .2s;font-family:'Plus Jakarta Sans',sans-serif}
.tab.on{background:#e6f1fb;color:#185fa5;border:1.5px solid #9cc4f0;font-weight:600}
.sec{font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:#b8a98e;margin-bottom:14px}
.datebar{display:flex;align-items:center;gap:12px;margin-bottom:22px;flex-wrap:wrap}
.date-input{background:#fff;border:1.5px solid #e8dcc8;border-radius:10px;padding:9px 14px;font-size:13px;color:#2c2a24;font-family:'DM Mono',monospace;outline:none;transition:all .2s}
.date-input:focus{border-color:#185fa5}
.fetch-btn{background:#185fa5;border:none;color:#fff;font-size:13px;font-weight:600;padding:9px 20px;border-radius:10px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.fetch-btn:hover{background:#0c447c}.fetch-btn:disabled{opacity:.5;cursor:not-allowed}
.demand-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin-bottom:26px}
.dcard{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;padding:18px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.dcard-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.dcard-icon{font-size:20px}.dcard-label{font-size:13px;font-weight:600;color:#9c8f7a}
.dcard-count{font-size:36px;font-weight:700;font-family:'DM Mono',monospace;line-height:1}
.dcard-sub{font-size:11px;color:#b8a98e;margin-top:4px}
.dcard-total{background:#faeeda;border-color:#e8c98a}
.dcard-total .dcard-count{color:#ba7517}
.qty-table{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;overflow:hidden;margin-bottom:26px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.qty-head{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;padding:11px 20px;border-bottom:1.5px solid #f0e8d8;background:#fdf8f0}
.qty-head span{font-size:11px;font-weight:600;color:#b8a98e;text-transform:uppercase;letter-spacing:.07em}
.qty-row{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;padding:13px 20px;border-bottom:1px solid #f5ede0;transition:background .15s}
.qty-row:last-child{border-bottom:none}.qty-row:hover{background:#fdf8f0}
.qty-cell{font-size:13px;color:#2c2a24}
.qty-cell.lbl{font-weight:500;color:#6b6254}
.qty-cell.mono{font-family:'DM Mono',monospace;color:#185fa5}
.qty-cell.total{font-family:'DM Mono',monospace;color:#ba7517;font-weight:600}
.notes-area{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:11px;padding:13px;font-size:13px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;resize:vertical;min-height:90px;outline:none;margin-bottom:12px}
.notes-area:focus{border-color:#185fa5}.notes-area::placeholder{color:#c4b8a4}
.blue-btn{background:#185fa5;border:none;border-radius:10px;padding:10px 24px;font-size:13px;font-weight:600;color:#fff;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.blue-btn:hover{background:#0c447c}
.amber-btn{background:#ba7517;border:none;border-radius:10px;padding:10px 24px;font-size:13px;font-weight:600;color:#fff;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.amber-btn:hover{background:#9a6010}
.empty{padding:32px;text-align:center;color:#b8a98e;font-size:13px}
.week-nav{display:flex;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.week-label{font-family:'DM Mono',monospace;font-size:13px;color:#6b6254}
.week-btn{background:#fff;border:1.5px solid #e8dcc8;color:#6b6254;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;transition:all .2s}
.week-btn:hover{border-color:#185fa5;color:#185fa5}
.this-week-btn{background:#e6f1fb;border:1.5px solid #9cc4f0;color:#185fa5;font-size:12px;font-weight:500;padding:5px 14px;border-radius:8px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif}
.menu-grid{display:grid;gap:10px}
.menu-day{background:#fff;border:1.5px solid #e8dcc8;border-radius:13px;overflow:hidden;box-shadow:0 1px 4px rgba(186,117,23,.05)}
.menu-day.today-hl{border-color:#ba7517}
.day-header{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;cursor:pointer;transition:background .15s}
.day-header:hover{background:#fdf8f0}
.day-header.open{border-bottom:1.5px solid #f0e8d8}
.day-name{font-size:14px;font-weight:600;color:#2c2a24}.day-date{font-family:'DM Mono',monospace;font-size:11px;color:#b8a98e;margin-top:1px}
.day-count{font-size:11px}.chevron{font-size:11px;color:#b8a98e;transition:transform .2s}
.chevron.open{transform:rotate(180deg)}
.today-dot{width:7px;height:7px;border-radius:50%;background:#ba7517;display:inline-block;margin-right:7px;vertical-align:middle}
.day-body{padding:16px 20px;display:grid;gap:11px}
.meal-row{display:flex;align-items:center;gap:10px}
.meal-lbl{min-width:88px;font-size:13px;font-weight:500;color:#9c8f7a;display:flex;align-items:center;gap:5px}
.meal-inp{flex:1;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:9px 12px;font-size:13px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;outline:none;transition:all .2s}
.meal-inp:focus{border-color:#185fa5;background:#fff}.meal-inp::placeholder{color:#c4b8a4;font-size:12px}
.msave-btn{background:#fff;border:1.5px solid #e8dcc8;color:#185fa5;font-size:12px;font-weight:600;padding:9px 14px;border-radius:9px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s;white-space:nowrap;min-width:64px}
.msave-btn:hover{background:#e6f1fb;border-color:#185fa5}
.msave-btn.saved{background:#eaf3de;border-color:#3b6d11;color:#3b6d11}
.msave-btn:disabled{opacity:.4;cursor:not-allowed}
.fb-summary{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:24px}
.fb-card{background:#fff;border:1.5px solid #e8dcc8;border-radius:13px;padding:18px;box-shadow:0 1px 4px rgba(186,117,23,.05)}
.fb-meal-name{font-size:14px;font-weight:600;color:#2c2a24;margin-bottom:8px}
.fb-stars{display:flex;gap:4px;margin-bottom:6px}
.fb-star{font-size:18px}
.fb-rating{font-family:'DM Mono',monospace;font-size:22px;font-weight:600;color:#ba7517}
.fb-count{font-size:11px;color:#b8a98e;margin-top:4px}
.notif-form{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;padding:24px;max-width:520px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.nf-field{margin-bottom:14px}
.nf-label{display:block;font-size:12px;font-weight:600;color:#6b6254;margin-bottom:6px;letter-spacing:.04em;text-transform:uppercase}
.nf-input{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:10px 13px;font-size:14px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;outline:none;transition:all .2s}
.nf-input:focus{border-color:#ba7517;background:#fff}
.nf-input::placeholder{color:#c4b8a4}
.nf-select{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:10px 13px;font-size:14px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;outline:none;cursor:pointer}
.nf-area{width:100%;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:10px 13px;font-size:13px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;resize:vertical;min-height:80px;outline:none}
.nf-area:focus{border-color:#ba7517;background:#fff}
.nf-area::placeholder{color:#c4b8a4}
.report-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:24px}
.report-card{background:#fff;border:1.5px solid #e8dcc8;border-radius:13px;padding:18px;box-shadow:0 1px 4px rgba(186,117,23,.05);text-align:center}
.report-val{font-size:32px;font-weight:700;font-family:'DM Mono',monospace;color:#ba7517;line-height:1;margin-bottom:4px}
.report-lbl{font-size:11px;color:#b8a98e;text-transform:uppercase;letter-spacing:.06em}
.toast{position:fixed;top:20px;right:20px;z-index:999;padding:11px 18px;border-radius:10px;font-size:13px;font-weight:600;border:1.5px solid;animation:toastIn .3s ease;box-shadow:0 4px 16px rgba(0,0,0,.1)}
.toast.ok{background:#eaf3de;border-color:#b8d98a;color:#3b6d11}
.toast.err{background:#fcebeb;border-color:#f7c1c1;color:#a32d2d}
@keyframes toastIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
`;

export default function ManagerDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('demand');
  const [demandDate, setDemandDate] = useState(today());
  const [demand, setDemand]         = useState(null);
  const [dLoading, setDLoading]     = useState(false);
  const [notes, setNotes]           = useState('');
  const [weekRef, setWeekRef]       = useState(today());
  const [weekDates, setWeekDates]   = useState(getWeekDates(today()));
  const [menuData, setMenuData]     = useState({});
  const [openDay, setOpenDay]       = useState(today());
  const [saving, setSaving]         = useState({});
  const [savedOk, setSavedOk]       = useState({});
  const [mLoading, setMLoading]     = useState(false);
  const [fbSummary, setFbSummary]   = useState(null);
  const [fbDate, setFbDate]         = useState(today());
  const [notifForm, setNotifForm]   = useState({ title:'', message:'', target_role:'all' });
  const [notifSending, setNotifSending] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (msg, type='ok') => { setToast({msg,type}); setTimeout(()=>setToast(null),2800); };

  useEffect(()=>{ fetchDemand(demandDate); },[]);
  useEffect(()=>{ const d=getWeekDates(weekRef); setWeekDates(d); fetchMenu(d[0]); },[weekRef]);

  const fetchDemand = async (d) => {
    setDLoading(true);
    try { const res=await fetch(`${API}/calculate-demand/${d}`); const data=await res.json(); setDemand(data.demand||{}); }
    catch{ setDemand({}); } finally{ setDLoading(false); }
  };

  const fetchMenu = async (monday) => {
    setMLoading(true);
    try { const res=await fetch(`${API}/menu/week?ref_date=${monday}`); const data=await res.json();
      const s={}; for(const e of data.menu){ if(!s[e.meal_date])s[e.meal_date]={}; s[e.meal_date][e.meal_type]=e.items; }
      setMenuData(s); } catch{} finally{ setMLoading(false); }
  };

  const saveMenuItem = async (date, mealType) => {
    const key=`${date}-${mealType}`, items=menuData[date]?.[mealType]||'';
    if(!items.trim()){ showToast('Enter menu items first.','err'); return; }
    setSaving(s=>({...s,[key]:true}));
    try {
      const res=await fetch(`${API}/menu`,{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({meal_date:date,meal_type:mealType,items:items.trim(),created_by:user.user_id}) });
      if(res.ok){ setSavedOk(s=>({...s,[key]:true})); setTimeout(()=>setSavedOk(s=>({...s,[key]:false})),2000); showToast(`${mealType} saved!`); }
      else showToast('Failed.','err');
    } catch{ showToast('Error.','err'); } finally{ setSaving(s=>({...s,[key]:false})); }
  };

  const fetchFeedback = async () => {
    try { const res=await fetch(`${API}/feedback/summary/${fbDate}`); const data=await res.json(); setFbSummary(data.summary||{}); }
    catch{ setFbSummary({}); }
  };

  const sendNotif = async () => {
    if(!notifForm.title.trim()||!notifForm.message.trim()){ showToast('Title and message required.','err'); return; }
    setNotifSending(true);
    try {
      const res=await fetch(`${API}/notifications`,{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...notifForm, created_by:user.user_id}) });
      if(res.ok){ showToast('Notification sent!'); setNotifForm({title:'',message:'',target_role:'all'}); }
      else showToast('Failed.','err');
    } catch{ showToast('Error.','err'); } finally{ setNotifSending(false); }
  };

  const totalStudents = demand?Object.values(demand).reduce((a,b)=>a+b,0):0;
  const maxMeal = demand?Math.max(0,...MEALS.map(m=>demand[m.id]||0)):0;
  const filledCount = (date)=>MEALS.filter(m=>menuData[date]?.[m.id]?.trim()).length;
  const renderStars = (rating)=>'★'.repeat(Math.round(rating))+'☆'.repeat(5-Math.round(rating));

  return (<><style>{CSS}</style>
    {toast&&<div className={`toast ${toast.type}`}>{toast.msg}</div>}
    <div className="md">
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-icon">📋</div>
          <div><div className="nav-title">Smart Mess</div><div className="nav-role">Manager Portal</div></div>
        </div>
        <div className="nav-right">
          <div className="nav-user">Hi, <span>{user.name}</span></div>
          <button className="nav-logout" onClick={onLogout}>Sign out</button>
        </div>
      </nav>
      <div className="body">
        <div className="page-title">Manager Dashboard</div>
        <div className="page-sub">Manage demand, menu, feedback and notifications</div>
        <div className="tabs">
          <button className={`tab ${tab==='demand'?'on':''}`}   onClick={()=>setTab('demand')}>📊 Demand</button>
          <button className={`tab ${tab==='menu'?'on':''}`}     onClick={()=>setTab('menu')}>🗓 Weekly Menu</button>
          <button className={`tab ${tab==='feedback'?'on':''}`} onClick={()=>{setTab('feedback');fetchFeedback();}}>⭐ Feedback</button>
          <button className={`tab ${tab==='notifs'?'on':''}`}   onClick={()=>setTab('notifs')}>🔔 Notifications</button>
        </div>

        {/* DEMAND */}
        {tab==='demand'&&(<>
          <div className="datebar">
            <input type="date" className="date-input" value={demandDate} onChange={e=>setDemandDate(e.target.value)} max={today()}/>
            <button className="fetch-btn" onClick={()=>fetchDemand(demandDate)} disabled={dLoading}>{dLoading?'Loading...':'↻ Load Demand'}</button>
          </div>
          {demand!==null&&(<>
            <div className="sec">Headcount · {demandDate}</div>
            <div className="demand-row">
              {MEALS.map(m=>(
                <div className="dcard" key={m.id} style={{borderColor:m.border}}>
                  <div className="dcard-top"><div className="dcard-icon">{m.icon}</div><div className="dcard-label">{m.label}</div></div>
                  <div className="dcard-count" style={{color:m.color}}>{demand[m.id]??0}</div>
                  <div className="dcard-sub">students opted in</div>
                </div>
              ))}
              <div className="dcard dcard-total">
                <div className="dcard-top"><div className="dcard-icon">👥</div><div className="dcard-label">Total</div></div>
                <div className="dcard-count">{totalStudents}</div>
                <div className="dcard-sub">all meals</div>
              </div>
            </div>
            {totalStudents>0?(<>
              <div className="sec">Estimated quantities (peak {maxMeal} students)</div>
              <div className="qty-table">
                <div className="qty-head"><span>Ingredient</span><span>Per person</span><span>Peak meal</span><span>All meals total</span></div>
                {INGREDIENTS.map(ing=>{
                  const pp=PER_PERSON[ing.key];
                  return(<div className="qty-row" key={ing.key}>
                    <div className="qty-cell lbl">{ing.name}</div>
                    <div className="qty-cell">{pp}{ing.unit}</div>
                    <div className="qty-cell mono">{(maxMeal*pp/1000).toFixed(2)} kg</div>
                    <div className="qty-cell total">{(totalStudents*pp/1000).toFixed(2)} kg</div>
                  </div>);
                })}
              </div>
            </>):<div className="empty">No preferences for this date yet.</div>}
            <div className="sec">Notes</div>
            <textarea className="notes-area" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Preparation notes, special instructions..."/>
            <button className="blue-btn" onClick={()=>showToast('Notes saved!')}>Save Notes</button>
          </>)}
        </>)}

        {/* MENU EDITOR */}
        {tab==='menu'&&(<>
          <div className="week-nav">
            <button className="week-btn" onClick={()=>setWeekRef(addWeeks(weekRef,-1))}>‹</button>
            <div className="week-label">{fmt(weekDates[0])} — {fmt(weekDates[6])}</div>
            <button className="week-btn" onClick={()=>setWeekRef(addWeeks(weekRef,1))}>›</button>
            <button className="this-week-btn" onClick={()=>setWeekRef(today())}>This week</button>
          </div>
          <div className="sec">{mLoading?'Loading...':'Click a day to expand and edit'}</div>
          <div className="menu-grid">
            {weekDates.map((date,i)=>{
              const isOpen=openDay===date, isTod=date===today(), filled=filledCount(date);
              return(<div key={date} className={`menu-day ${isTod?'today-hl':''}`}>
                <div className={`day-header ${isOpen?'open':''}`} onClick={()=>setOpenDay(isOpen?null:date)}>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    {isTod&&<span className="today-dot"/>}
                    <div><div className="day-name">{DAYS[i]}</div><div className="day-date">{fmt(date)}</div></div>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:14}}>
                    <div className="day-count" style={{color:filled===3?'#3b6d11':filled>0?'#ba7517':'#b8a98e'}}>
                      {filled===0?'No menu set':filled===3?'✓ All set':`${filled}/3 set`}
                    </div>
                    <div className={`chevron ${isOpen?'open':''}`}>▼</div>
                  </div>
                </div>
                {isOpen&&(<div className="day-body">
                  {MEALS.map(m=>{
                    const key=`${date}-${m.id}`;
                    return(<div className="meal-row" key={m.id}>
                      <div className="meal-lbl"><span>{m.icon}</span><span style={{color:m.color}}>{m.label}</span></div>
                      <input className="meal-inp"
                        placeholder={m.id==='breakfast'?'e.g. Poha, Chai, Banana':m.id==='lunch'?'e.g. Dal, Rice, Sabzi':'e.g. Chapati, Paneer, Rice'}
                        value={menuData[date]?.[m.id]||''}
                        onChange={e=>setMenuData(p=>({...p,[date]:{...(p[date]||{}),[m.id]:e.target.value}}))}
                        onKeyDown={e=>e.key==='Enter'&&saveMenuItem(date,m.id)}
                      />
                      <button className={`msave-btn ${savedOk[key]?'saved':''}`} onClick={()=>saveMenuItem(date,m.id)} disabled={saving[key]}>
                        {saving[key]?'...':savedOk[key]?'✓':'Save'}
                      </button>
                    </div>);
                  })}
                </div>)}
              </div>);
            })}
          </div>
        </>)}

        {/* FEEDBACK REPORTS */}
        {tab==='feedback'&&(<>
          <div className="datebar">
            <input type="date" className="date-input" value={fbDate} onChange={e=>setFbDate(e.target.value)} max={today()}/>
            <button className="fetch-btn" onClick={fetchFeedback}>↻ Load Feedback</button>
          </div>
          {fbSummary!==null&&(<>
            <div className="sec">Student ratings · {fbDate}</div>
            <div className="fb-summary">
              {MEALS.map(m=>{
                const fb=fbSummary[m.id];
                return(<div className="fb-card" key={m.id} style={{borderColor:m.border}}>
                  <div className="fb-meal-name">{m.icon} {m.label}</div>
                  {fb?(<>
                    <div className="fb-rating">{fb.avg_rating.toFixed(1)} / 5</div>
                    <div className="fb-stars">{renderStars(fb.avg_rating).split('').map((s,i)=><span key={i} className="fb-star">{s}</span>)}</div>
                    <div className="fb-count">{fb.count} rating{fb.count!==1?'s':''}</div>
                  </>):<div style={{fontSize:13,color:'#b8a98e',marginTop:8}}>No ratings yet</div>}
                </div>);
              })}
            </div>
          </>)}
        </>)}

        {/* NOTIFICATIONS */}
        {tab==='notifs'&&(<>
          <div className="sec">Send a notification to students/staff</div>
          <div className="notif-form">
            <div className="nf-field">
              <label className="nf-label">Title</label>
              <input className="nf-input" placeholder="e.g. Menu Updated for Tomorrow" value={notifForm.title} onChange={e=>setNotifForm(f=>({...f,title:e.target.value}))}/>
            </div>
            <div className="nf-field">
              <label className="nf-label">Message</label>
              <textarea className="nf-area" placeholder="Enter your notification message..." value={notifForm.message} onChange={e=>setNotifForm(f=>({...f,message:e.target.value}))}/>
            </div>
            <div className="nf-field">
              <label className="nf-label">Send To</label>
              <select className="nf-select" value={notifForm.target_role} onChange={e=>setNotifForm(f=>({...f,target_role:e.target.value}))}>
                <option value="all">Everyone</option>
                <option value="student">Students only</option>
                <option value="inventory">Inventory Staff only</option>
              </select>
            </div>
            <button className="amber-btn" onClick={sendNotif} disabled={notifSending} style={{width:'100%'}}>
              {notifSending?'Sending...':'🔔 Send Notification'}
            </button>
          </div>
        </>)}
      </div>
    </div>
  </>);
}
