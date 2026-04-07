import { useState, useEffect, useRef } from 'react';
const API = 'http://127.0.0.1:8000';
const ROLE_STYLE = {
  student:   { bg:'#eaf3de', color:'#3b6d11', border:'#b8d98a' },
  manager:   { bg:'#e6f1fb', color:'#185fa5', border:'#9cc4f0' },
  inventory: { bg:'#faeeda', color:'#854f0b', border:'#e8c98a' },
  admin:     { bg:'#fcebeb', color:'#a32d2d', border:'#f7c1c1' },
};
const MEALS = [
  { id:'breakfast', label:'Breakfast', icon:'🌅', color:'#f59e0b' },
  { id:'lunch',     label:'Lunch',     icon:'☀️', color:'#3b6d11' },
  { id:'dinner',    label:'Dinner',    icon:'🌙', color:'#185fa5' },
];
export default function AdminDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [popularity, setPopularity] = useState(null);
  const [demandDays, setDemandDays] = useState(14);
  const [demand, setDemand] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [costDays, setCostDays] = useState(7);
  const [cost, setCost] = useState(null);
  const [topStudents, setTopStudents] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({name:'',email:'',password:'',role:'manager'});
  const [formErr, setFormErr] = useState('');
  const [formOk, setFormOk] = useState('');
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState({});
  const setL = (k,v) => setLoading(l=>({...l,[k]:v}));
  const showToast = (msg,type='ok') => { setToast({msg,type}); setTimeout(()=>setToast(null),2800); };
  const get = async (url) => { const r=await fetch(`${API}${url}`); return r.json(); };
  useEffect(()=>{
    get('/reports/overview').then(setOverview);
    get('/reports/meal-popularity').then(setPopularity);
  },[]);
  useEffect(()=>{ if(tab==='demand'){setL('d',true);get(`/reports/demand-trend?days=${demandDays}`).then(d=>{setDemand(d.trend);setL('d',false)});} },[tab,demandDays]);
  useEffect(()=>{ if(tab==='feedback'){setL('f',true);get('/reports/feedback-analytics').then(d=>{setFeedback(d);setL('f',false)});} },[tab]);
  useEffect(()=>{ if(tab==='cost'){setL('c',true);get(`/reports/cost-estimate?days=${costDays}`).then(d=>{setCost(d);setL('c',false)});} },[tab,costDays]);
  useEffect(()=>{ if(tab==='students'){setL('s',true);get('/reports/top-students?limit=15').then(d=>{setTopStudents(d);setL('s',false)});} },[tab]);
  useEffect(()=>{ if(tab==='users'||tab==='create'){setL('u',true);get('/admin/users').then(d=>{setUsers(d);setL('u',false)});} },[tab]);
  const deleteUser = async (id,name) => {
    if(!window.confirm(`Delete "${name}"?`))return;
    const r=await fetch(`${API}/admin/users/${id}`,{method:'DELETE'});
    if(r.ok){setUsers(u=>u.filter(x=>x.id!==id));showToast(`${name} deleted.`);}
    else showToast('Failed.','err');
  };
  const createUser = async (e) => {
    e.preventDefault();setFormErr('');setFormOk('');
    if(form.password.length<6){setFormErr('Min 6 characters.');return;}
    setCreating(true);
    const r=await fetch(`${API}/admin/create-user`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
    const data=await r.json();
    if(r.ok){setFormOk(`${data.name} (${data.role}) created!`);setForm({name:'',email:'',password:'',role:'manager'});get('/admin/users').then(setUsers);}
    else setFormErr(data.detail||'Failed.');
    setCreating(false);
  };
  const byRole = users.reduce((a,u)=>{a[u.role]=(a[u.role]||0)+1;return a;},{});
  const stars = (r) => '★'.repeat(Math.round(r))+'☆'.repeat(5-Math.round(r));

  // Canvas bar chart
  const BarChart = ({ data, keys, colors, xKey }) => {
    const ref = useRef(null);
    useEffect(() => {
      if (!data?.length || !ref.current) return;
      const canvas = ref.current;
      const ctx = canvas.getContext('2d');
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      canvas.width = W * devicePixelRatio; canvas.height = H * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      const pL=44,pR=12,pT=14,pB=36,cW=W-pL-pR,cH=H-pT-pB;
      const max = Math.max(...data.flatMap(d=>keys.map(k=>d[k]||0)),1);
      ctx.clearRect(0,0,W,H);
      for(let i=0;i<=5;i++){
        const y=pT+cH-(i/5)*cH;
        ctx.strokeStyle='#f0e8d8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pL,y);ctx.lineTo(pL+cW,y);ctx.stroke();
        ctx.fillStyle='#b8a98e';ctx.font='10px monospace';ctx.textAlign='right';
        ctx.fillText(Math.round((i/5)*max),pL-5,y+4);
      }
      const gW=cW/data.length, bW=Math.min((gW-4)/keys.length,20);
      const step=Math.max(1,Math.ceil(data.length/12));
      data.forEach((d,i)=>{
        const gx=pL+i*gW+gW/2-(keys.length*bW)/2;
        keys.forEach((k,ki)=>{
          const val=d[k]||0,bh=(val/max)*cH,bx=gx+ki*bW,by=pT+cH-bh;
          ctx.fillStyle=colors[ki];ctx.beginPath();ctx.roundRect(bx,by,bW-2,bh,[3,3,0,0]);ctx.fill();
        });
        if(i%step===0){
          ctx.fillStyle='#b8a98e';ctx.font='9px sans-serif';ctx.textAlign='center';
          ctx.fillText((d[xKey]||'').slice(5),pL+i*gW+gW/2,pT+cH+14);
        }
      });
    },[data,keys,colors]);
    return <canvas ref={ref} style={{width:'100%',height:'100%',display:'block'}}/>;
  };

  // Canvas line chart
  const LineChart = ({ data, keys, colors, xKey, prefix='' }) => {
    const ref = useRef(null);
    useEffect(() => {
      if (!data?.length || !ref.current) return;
      const canvas = ref.current;
      const ctx = canvas.getContext('2d');
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      canvas.width = W * devicePixelRatio; canvas.height = H * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      const pL=56,pR=12,pT=14,pB=36,cW=W-pL-pR,cH=H-pT-pB;
      const max = Math.max(...data.flatMap(d=>keys.map(k=>d[k]||0)),1);
      ctx.clearRect(0,0,W,H);
      for(let i=0;i<=5;i++){
        const y=pT+cH-(i/5)*cH;
        ctx.strokeStyle='#f0e8d8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pL,y);ctx.lineTo(pL+cW,y);ctx.stroke();
        ctx.fillStyle='#b8a98e';ctx.font='10px monospace';ctx.textAlign='right';
        ctx.fillText(prefix+Math.round((i/5)*max).toLocaleString(),pL-5,y+4);
      }
      const step=Math.max(1,Math.ceil(data.length/12));
      keys.forEach((k,ki)=>{
        ctx.beginPath();ctx.strokeStyle=colors[ki];ctx.lineWidth=2.5;ctx.lineJoin='round';
        data.forEach((d,i)=>{
          const x=pL+(i/(data.length-1||1))*cW,y=pT+cH-((d[k]||0)/max)*cH;
          i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
        });
        ctx.stroke();
        data.forEach((d,i)=>{
          if(i%step!==0)return;
          const x=pL+(i/(data.length-1||1))*cW,y=pT+cH-((d[k]||0)/max)*cH;
          ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fillStyle=colors[ki];ctx.fill();
          ctx.fillStyle='#b8a98e';ctx.font='9px sans-serif';ctx.textAlign='center';
          ctx.fillText((d[xKey]||'').slice(5),x,pT+cH+14);
        });
      });
    },[data,keys,colors,prefix]);
    return <canvas ref={ref} style={{width:'100%',height:'100%',display:'block'}}/>;
  };

  const s = {
    root:{minHeight:'100vh',background:'#fdf8f0',fontFamily:"'Plus Jakarta Sans',sans-serif",color:'#2c2a24'},
    nav:{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 28px',background:'#fff',borderBottom:'1.5px solid #e8dcc8',position:'sticky',top:0,zIndex:10,boxShadow:'0 2px 8px rgba(186,117,23,.06)'},
    body:{padding:28,maxWidth:1100,margin:'0 auto'},
    tabs:{display:'flex',gap:4,background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:11,padding:4,width:'fit-content',marginBottom:24,flexWrap:'wrap'},
    tab:(on)=>({padding:'7px 13px',borderRadius:8,fontSize:13,fontWeight:on?600:500,cursor:'pointer',border:on?'1.5px solid #f7c1c1':'none',background:on?'#fcebeb':'transparent',color:on?'#a32d2d':'#9c8f7a',fontFamily:"'Plus Jakarta Sans',sans-serif"}),
    sec:{fontSize:11,fontWeight:600,letterSpacing:'.09em',textTransform:'uppercase',color:'#b8a98e',marginBottom:14},
    card:{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:14,padding:22,marginBottom:16,boxShadow:'0 2px 8px rgba(186,117,23,.05)'},
    input:{width:'100%',background:'#fdf8f0',border:'1.5px solid #e8dcc8',borderRadius:9,padding:'10px 13px',fontSize:14,color:'#2c2a24',fontFamily:"'Plus Jakarta Sans',sans-serif",outline:'none'},
    label:{display:'block',fontSize:12,fontWeight:600,color:'#6b6254',marginBottom:6,letterSpacing:'.04em',textTransform:'uppercase'},
    redBtn:{background:'#a32d2d',border:'none',borderRadius:10,padding:'12px 24px',fontSize:14,fontWeight:700,color:'#fff',cursor:'pointer',width:'100%',marginTop:6,fontFamily:"'Plus Jakarta Sans',sans-serif"},
    dayBtn:(on)=>({background:on?'#faeeda':'#fff',border:on?'1.5px solid #e8c98a':'1.5px solid #e8dcc8',color:on?'#854f0b':'#9c8f7a',fontSize:12,fontWeight:on?600:500,padding:'5px 12px',borderRadius:7,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif"}),
    pill:(role)=>{ const s=ROLE_STYLE[role]||{bg:'#f5f5f5',color:'#666',border:'#ddd'}; return {display:'inline-block',fontSize:11,fontWeight:600,padding:'3px 10px',borderRadius:20,border:'1px solid',background:s.bg,color:s.color,borderColor:s.border}; },
  };

  return (
    <div style={{...s.root,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');`}</style>
      {toast&&<div style={{position:'fixed',top:20,right:20,zIndex:999,padding:'11px 18px',borderRadius:10,fontSize:13,fontWeight:600,border:'1.5px solid',background:toast.type==='ok'?'#eaf3de':'#fcebeb',borderColor:toast.type==='ok'?'#b8d98a':'#f7c1c1',color:toast.type==='ok'?'#3b6d11':'#a32d2d'}}>{toast.msg}</div>}

      <nav style={s.nav}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:36,height:36,background:'#fcebeb',border:'1.5px solid #f7c1c1',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:17}}>⚙️</div>
          <div><div style={{fontSize:14,fontWeight:700,color:'#2c2a24'}}>Smart Mess</div><div style={{fontSize:11,color:'#9c8f7a'}}>Admin Panel</div></div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{fontSize:13,color:'#6b6254'}}>Hi, <span style={{color:'#a32d2d',fontWeight:600}}>{user.name}</span></div>
          <button onClick={onLogout} style={{background:'#fff',border:'1.5px solid #e8dcc8',color:'#6b6254',fontSize:12,fontWeight:500,padding:'6px 14px',borderRadius:8,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Sign out</button>
        </div>
      </nav>

      <div style={s.body}>
        <div style={{fontSize:22,fontWeight:700,color:'#2c2a24',letterSpacing:'-.02em',marginBottom:4}}>Admin Dashboard</div>
        <div style={{fontSize:13,color:'#9c8f7a',marginBottom:22}}>System overview, reports and user management</div>

        <div style={s.tabs}>
          {[['overview','📊 Overview'],['demand','📈 Demand'],['feedback','⭐ Feedback'],['cost','💰 Cost'],['students','🏆 Top Students'],['users','👥 Users'],['create','➕ Create']].map(([k,l])=>(
            <button key={k} style={s.tab(tab===k)} onClick={()=>setTab(k)}>{l}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab==='overview'&&(<>
          <div style={s.sec}>System overview</div>
          {!overview?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading...</div>:(
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(170px,1fr))',gap:12,marginBottom:24}}>
              {[
                {val:overview.total_students,lbl:'Total Students',color:'#ba7517'},
                {val:overview.meals_today,lbl:'Meals Today',sub:'opt-ins',color:'#185fa5'},
                {val:overview.avg_rating+'★',lbl:'Avg Rating',color:'#f59e0b'},
                {val:overview.total_preferences.toLocaleString(),lbl:'Total Preferences',color:'#3b6d11'},
                {val:overview.total_feedback.toLocaleString(),lbl:'Total Feedback',color:'#7f77dd'},
                {val:overview.low_stock_count,lbl:'Low Stock',color:overview.low_stock_count>0?'#a32d2d':'#3b6d11'},
              ].map((o,i)=>(
                <div key={i} style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:14,padding:'18px 20px',boxShadow:'0 2px 8px rgba(186,117,23,.05)',position:'relative',overflow:'hidden'}}>
                  <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:o.color,borderRadius:'14px 14px 0 0'}}/>
                  <div style={{fontSize:30,fontWeight:700,fontFamily:'DM Mono,monospace',color:o.color,lineHeight:1,marginBottom:4}}>{o.val}</div>
                  <div style={{fontSize:12,color:'#9c8f7a',fontWeight:500}}>{o.lbl}</div>
                  {o.sub&&<div style={{fontSize:11,color:'#b8a98e',marginTop:2}}>{o.sub}</div>}
                </div>
              ))}
            </div>
          )}
          {popularity&&(<>
            <div style={s.sec}>Meal opt-in rates (all time)</div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:16}}>
              {popularity.map(p=>(
                <div key={p.meal_type} style={s.card}>
                  <div style={{fontSize:14,fontWeight:700,color:'#2c2a24',marginBottom:3}}>{MEALS.find(m=>m.id===p.meal_type)?.icon} {p.meal_type.charAt(0).toUpperCase()+p.meal_type.slice(1)}</div>
                  <div style={{fontSize:12,color:'#9c8f7a',marginBottom:10}}>{p.opted_in.toLocaleString()} / {p.total.toLocaleString()} opt-ins</div>
                  <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <div style={{flex:1,height:12,background:'#f0e8d8',borderRadius:6,overflow:'hidden'}}>
                      <div style={{height:'100%',width:`${p.opt_in_rate}%`,background:MEALS.find(m=>m.id===p.meal_type)?.color||'#ba7517',borderRadius:6,transition:'width .6s'}}/>
                    </div>
                    <div style={{fontFamily:'DM Mono,monospace',fontSize:17,fontWeight:700,color:'#ba7517',minWidth:48}}>{p.opt_in_rate}%</div>
                  </div>
                </div>
              ))}
            </div>
          </>)}
        </>)}

        {/* DEMAND */}
        {tab==='demand'&&(<>
          <div style={s.sec}>Meal demand trend</div>
          <div style={{display:'flex',gap:6,marginBottom:12}}>
            {[7,14,30].map(d=><button key={d} style={s.dayBtn(demandDays===d)} onClick={()=>setDemandDays(d)}>Last {d} days</button>)}
          </div>
          <div style={{display:'flex',gap:14,marginBottom:12,flexWrap:'wrap'}}>
            {MEALS.map(m=><div key={m.id} style={{display:'flex',alignItems:'center',gap:6,fontSize:12,color:'#6b6254'}}><div style={{width:10,height:10,borderRadius:'50%',background:m.color}}/>{m.icon} {m.label}</div>)}
          </div>
          <div style={s.card}>
            <div style={{fontSize:14,fontWeight:700,color:'#2c2a24',marginBottom:3}}>Daily opt-ins per meal</div>
            <div style={{fontSize:12,color:'#9c8f7a',marginBottom:14}}>Students who opted in — last {demandDays} days</div>
            {loading.d?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading chart...</div>:demand&&(
              <div style={{position:'relative',height:260,width:'100%'}}>
                <BarChart data={demand} keys={['breakfast','lunch','dinner']} colors={['#f59e0b','#3b6d11','#185fa5']} xKey="date"/>
              </div>
            )}
          </div>
        </>)}

        {/* FEEDBACK */}
        {tab==='feedback'&&(<>
          <div style={s.sec}>Student feedback analytics</div>
          {loading.f?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading...</div>:feedback&&(<>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:16}}>
              {MEALS.map(m=>{
                const fb=feedback[m.id]; if(!fb)return null;
                return(<div key={m.id} style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:13,padding:18,boxShadow:'0 1px 4px rgba(186,117,23,.05)'}}>
                  <div style={{fontSize:14,fontWeight:700,color:'#2c2a24',marginBottom:6}}>{m.icon} {m.label}</div>
                  <div style={{fontSize:34,fontWeight:700,fontFamily:'DM Mono,monospace',color:'#ba7517',lineHeight:1}}>{fb.avg_rating.toFixed(1)}</div>
                  <div style={{fontSize:17,color:'#ba7517',margin:'5px 0'}}>{stars(fb.avg_rating)}</div>
                  <div style={{fontSize:12,color:'#9c8f7a'}}>{fb.total.toLocaleString()} ratings</div>
                  <div style={{marginTop:10}}>
                    {[5,4,3,2,1].map(st=>{
                      const cnt=fb.distribution[st]||0,pct=fb.total>0?Math.round((cnt/fb.total)*100):0;
                      return(<div key={st} style={{display:'flex',alignItems:'center',gap:7,marginTop:4}}>
                        <div style={{fontSize:11,color:'#9c8f7a',minWidth:14,fontFamily:'DM Mono,monospace'}}>{st}★</div>
                        <div style={{flex:1,height:5,background:'#f0e8d8',borderRadius:3,overflow:'hidden'}}>
                          <div style={{height:'100%',width:`${pct}%`,background:st>=4?'#3b6d11':st===3?'#ba7517':'#a32d2d',borderRadius:3}}/>
                        </div>
                        <div style={{fontSize:10,color:'#b8a98e',minWidth:28,textAlign:'right',fontFamily:'DM Mono,monospace'}}>{pct}%</div>
                      </div>);
                    })}
                  </div>
                </div>);
              })}
            </div>
            <div style={s.card}>
              <div style={{fontSize:14,fontWeight:700,color:'#2c2a24',marginBottom:3}}>Rating comparison</div>
              <div style={{fontSize:12,color:'#9c8f7a',marginBottom:14}}>Average rating out of 5 per meal</div>
              <div style={{display:'flex',gap:24,alignItems:'flex-end',padding:'8px 0 0'}}>
                {MEALS.map(m=>{
                  const fb=feedback[m.id]; if(!fb)return null;
                  return(<div key={m.id} style={{flex:1,textAlign:'center'}}>
                    <div style={{fontSize:22,fontWeight:700,fontFamily:'DM Mono,monospace',color:'#ba7517',marginBottom:8}}>{fb.avg_rating.toFixed(1)}</div>
                    <div style={{height:140,background:'#f0e8d8',borderRadius:10,overflow:'hidden',display:'flex',alignItems:'flex-end'}}>
                      <div style={{width:'100%',height:`${(fb.avg_rating/5)*100}%`,background:m.color,borderRadius:10,transition:'height .6s'}}/>
                    </div>
                    <div style={{marginTop:8,fontSize:12,color:'#6b6254'}}>{m.icon} {m.label}</div>
                  </div>);
                })}
              </div>
            </div>
          </>)}
        </>)}

        {/* COST */}
        {tab==='cost'&&(<>
          <div style={s.sec}>Food cost estimation</div>
          <div style={{display:'flex',gap:6,marginBottom:14}}>
            {[7,14,30].map(d=><button key={d} style={s.dayBtn(costDays===d)} onClick={()=>setCostDays(d)}>Last {d} days</button>)}
          </div>
          {loading.c?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading...</div>:cost&&(<>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:16}}>
              {[
                {val:'₹'+cost.total_cost.toLocaleString(),lbl:`Total (${costDays} days)`},
                {val:'₹'+cost.avg_daily.toLocaleString(),lbl:'Avg per day'},
                {val:`₹${cost.cost_per_person.breakfast} / ₹${cost.cost_per_person.lunch} / ₹${cost.cost_per_person.dinner}`,lbl:'B / L / D per person'},
              ].map((c,i)=>(
                <div key={i} style={{background:'#faeeda',border:'1.5px solid #e8c98a',borderRadius:12,padding:16,textAlign:'center'}}>
                  <div style={{fontSize:22,fontWeight:700,fontFamily:'DM Mono,monospace',color:'#854f0b'}}>{c.val}</div>
                  <div style={{fontSize:11,color:'#b8a98e',textTransform:'uppercase',letterSpacing:'.06em',marginTop:3}}>{c.lbl}</div>
                </div>
              ))}
            </div>
            <div style={s.card}>
              <div style={{fontSize:14,fontWeight:700,color:'#2c2a24',marginBottom:3}}>Daily food cost (₹)</div>
              <div style={{fontSize:12,color:'#9c8f7a',marginBottom:14}}>Estimated based on student opt-ins · Breakfast ₹35, Lunch ₹65, Dinner ₹55</div>
              <div style={{position:'relative',height:260,width:'100%'}}>
                <LineChart data={cost.daily} keys={['cost']} colors={['#ba7517']} xKey="date" prefix="₹"/>
              </div>
            </div>
          </>)}
        </>)}

        {/* TOP STUDENTS */}
        {tab==='students'&&(<>
          <div style={s.sec}>Most active students (last 30 days)</div>
          {loading.s?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading...</div>:topStudents&&(
            <div style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:14,overflow:'hidden',boxShadow:'0 2px 8px rgba(186,117,23,.05)'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{background:'#fdf8f0'}}>
                    {['Rank','Name','Email','Meals opted','Participation'].map(h=>(
                      <th key={h} style={{fontSize:11,fontWeight:600,color:'#b8a98e',textTransform:'uppercase',letterSpacing:'.07em',padding:'10px 16px',textAlign:'left',borderBottom:'1.5px solid #f0e8d8'}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {topStudents.map((st,i)=>(
                    <tr key={st.email} style={{borderBottom:'1px solid #f5ede0'}}>
                      <td style={{padding:'12px 16px',fontSize:13,fontFamily:'DM Mono,monospace',color:'#b8a98e'}}>#{i+1}</td>
                      <td style={{padding:'12px 16px',fontSize:13,fontWeight:500,color:'#2c2a24'}}>{st.name}</td>
                      <td style={{padding:'12px 16px',fontSize:12,color:'#9c8f7a'}}>{st.email}</td>
                      <td style={{padding:'12px 16px',fontSize:13,fontFamily:'DM Mono,monospace',fontWeight:600,color:'#ba7517'}}>{st.total_opted}</td>
                      <td style={{padding:'12px 16px'}}>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <div style={{flex:1,height:6,background:'#f0e8d8',borderRadius:3,overflow:'hidden'}}>
                            <div style={{height:'100%',width:`${st.participation_pct}%`,background:'#ba7517',borderRadius:3}}/>
                          </div>
                          <div style={{fontFamily:'DM Mono,monospace',fontSize:12,color:'#ba7517',minWidth:38}}>{st.participation_pct}%</div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>)}

        {/* USERS */}
        {tab==='users'&&(<>
          <div style={{display:'flex',gap:10,marginBottom:18,flexWrap:'wrap'}}>
            {[{val:users.length,lbl:'Total',color:'#ba7517'},...Object.entries(byRole).map(([role,count])=>({val:count,lbl:role+'s',color:(ROLE_STYLE[role]||{color:'#9c8f7a'}).color}))].map((b,i)=>(
              <div key={i} style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:10,padding:'13px 20px',minWidth:100,textAlign:'center'}}>
                <div style={{fontSize:22,fontWeight:700,fontFamily:'DM Mono,monospace',color:b.color}}>{b.val}</div>
                <div style={{fontSize:11,color:'#9c8f7a',textTransform:'uppercase',letterSpacing:'.06em',marginTop:2}}>{b.lbl}</div>
              </div>
            ))}
          </div>
          <div style={s.sec}>All registered users</div>
          <div style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:14,overflow:'hidden',boxShadow:'0 2px 8px rgba(186,117,23,.05)'}}>
            <div style={{display:'grid',gridTemplateColumns:'40px 1fr 1.4fr 100px 90px',padding:'11px 20px',borderBottom:'1.5px solid #f0e8d8',background:'#fdf8f0',gap:12}}>
              {['ID','Name','Email','Role','Action'].map(h=><span key={h} style={{fontSize:11,fontWeight:600,color:'#b8a98e',textTransform:'uppercase',letterSpacing:'.07em'}}>{h}</span>)}
            </div>
            {loading.u?<div style={{padding:28,textAlign:'center',color:'#b8a98e'}}>Loading...</div>:
              users.map(u=>(
                <div key={u.id} style={{display:'grid',gridTemplateColumns:'40px 1fr 1.4fr 100px 90px',padding:'12px 20px',borderBottom:'1px solid #f5ede0',gap:12,alignItems:'center'}}>
                  <div style={{fontFamily:'DM Mono,monospace',fontSize:12,color:'#b8a98e'}}>#{u.id}</div>
                  <div style={{fontSize:13,color:'#2c2a24',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{u.name}</div>
                  <div style={{fontSize:12,color:'#9c8f7a',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{u.email}</div>
                  <div><span style={s.pill(u.role)}>{u.role}</span></div>
                  <div>{u.id!==user.user_id&&<button onClick={()=>deleteUser(u.id,u.name)} style={{background:'#fff',border:'1.5px solid #f7c1c1',color:'#a32d2d',fontSize:11,fontWeight:600,padding:'5px 10px',borderRadius:7,cursor:'pointer',fontFamily:"'Plus Jakarta Sans',sans-serif"}}>Delete</button>}</div>
                </div>
              ))
            }
          </div>
        </>)}

        {/* CREATE */}
        {tab==='create'&&(<>
          <div style={s.sec}>Create a new staff account</div>
          <div style={{background:'#fff',border:'1.5px solid #e8dcc8',borderRadius:14,padding:26,maxWidth:480,boxShadow:'0 2px 8px rgba(186,117,23,.05)'}}>
            {formErr&&<div style={{background:'#fcebeb',border:'1.5px solid #f7c1c1',borderRadius:9,padding:'9px 13px',fontSize:13,color:'#a32d2d',marginBottom:14}}>⚠ {formErr}</div>}
            {formOk &&<div style={{background:'#eaf3de',border:'1.5px solid #b8d98a',borderRadius:9,padding:'9px 13px',fontSize:13,color:'#3b6d11',marginBottom:14}}>✓ {formOk}</div>}
            <form onSubmit={createUser}>
              {[['Full Name','name','text','Staff member name'],['Email','email','email','staff@mess.in'],['Password','password','password','Min. 6 characters']].map(([lbl,key,type,ph])=>(
                <div key={key} style={{marginBottom:14}}>
                  <label style={s.label}>{lbl}</label>
                  <input type={type} placeholder={ph} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} required style={s.input}/>
                </div>
              ))}
              <div style={{marginBottom:14}}>
                <label style={s.label}>Role</label>
                <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} style={{...s.input,cursor:'pointer'}}>
                  <option value="manager">Manager</option>
                  <option value="inventory">Inventory Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button type="submit" disabled={creating} style={s.redBtn}>{creating?'Creating...':'➕ Create Account'}</button>
            </form>
          </div>
        </>)}
      </div>
    </div>
  );
}
