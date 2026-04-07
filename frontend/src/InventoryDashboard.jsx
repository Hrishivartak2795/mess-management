import { useState, useEffect } from 'react';
const API = 'http://127.0.0.1:8000';
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:#fdf8f0}
.inv{min-height:100vh;background:#fdf8f0;font-family:'Plus Jakarta Sans',sans-serif;color:#2c2a24}
.nav{display:flex;align-items:center;justify-content:space-between;padding:14px 28px;background:#fff;border-bottom:1.5px solid #e8dcc8;position:sticky;top:0;z-index:10;box-shadow:0 2px 8px rgba(186,117,23,.06)}
.nav-logo{display:flex;align-items:center;gap:10px}
.nav-icon{width:36px;height:36px;background:#faeeda;border:1.5px solid #e8c98a;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px}
.nav-title{font-size:14px;font-weight:700;color:#2c2a24}.nav-role{font-size:11px;color:#9c8f7a}
.nav-right{display:flex;align-items:center;gap:12px}
.nav-user{font-size:13px;color:#6b6254}.nav-user span{color:#ba7517;font-weight:600}
.nav-logout{background:#fff;border:1.5px solid #e8dcc8;color:#6b6254;font-size:12px;font-weight:500;padding:6px 14px;border-radius:8px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.nav-logout:hover{border-color:#a32d2d;color:#a32d2d;background:#fcebeb}
.body{padding:28px;max-width:960px;margin:0 auto}
.page-title{font-size:22px;font-weight:700;color:#2c2a24;letter-spacing:-.02em;margin-bottom:4px}
.page-sub{font-size:13px;color:#9c8f7a;margin-bottom:26px}
.stats{display:flex;gap:12px;margin-bottom:26px;flex-wrap:wrap}
.stat{background:#fff;border:1.5px solid #e8dcc8;border-radius:12px;padding:16px 22px;min-width:120px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.stat-val{font-size:26px;font-weight:700;font-family:'DM Mono',monospace}
.stat-lbl{font-size:11px;color:#9c8f7a;text-transform:uppercase;letter-spacing:.06em;margin-top:2px}
.alert-banner{background:#fcebeb;border:1.5px solid #f7c1c1;border-radius:12px;padding:14px 18px;margin-bottom:22px;display:flex;align-items:center;gap:10px}
.alert-icon{font-size:18px}
.alert-text{font-size:13px;color:#a32d2d;font-weight:500}
.tabs{display:flex;gap:4px;background:#fff;border:1.5px solid #e8dcc8;border-radius:11px;padding:4px;width:fit-content;margin-bottom:24px}
.tab{padding:7px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:none;background:transparent;color:#9c8f7a;transition:all .2s;font-family:'Plus Jakarta Sans',sans-serif}
.tab.on{background:#faeeda;color:#854f0b;border:1.5px solid #e8c98a;font-weight:600}
.sec{font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:#b8a98e;margin-bottom:14px}
.inv-table{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;overflow:hidden;margin-bottom:24px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.inv-head{display:grid;grid-template-columns:1.5fr .8fr .8fr 1fr 80px;padding:11px 20px;border-bottom:1.5px solid #f0e8d8;background:#fdf8f0;gap:12px}
.inv-head span{font-size:11px;font-weight:600;color:#b8a98e;text-transform:uppercase;letter-spacing:.07em}
.inv-row{display:grid;grid-template-columns:1.5fr .8fr .8fr 1fr 80px;padding:13px 20px;border-bottom:1px solid #f5ede0;gap:12px;align-items:center;transition:background .15s}
.inv-row:last-child{border-bottom:none}
.inv-row:hover{background:#fdf8f0}
.inv-row.low{background:#fef8f0}
.inv-cell{font-size:13px;color:#2c2a24}
.inv-cell.name{font-weight:500}
.inv-cell.qty{font-family:'DM Mono',monospace;font-weight:600}
.inv-cell.qty.ok{color:#3b6d11}
.inv-cell.qty.low{color:#a32d2d}
.low-badge{background:#fcebeb;color:#a32d2d;border:1px solid #f7c1c1;font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px}
.ok-badge{background:#eaf3de;color:#3b6d11;border:1px solid #b8d98a;font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px}
.edit-btn{background:#faeeda;border:1.5px solid #e8c98a;color:#854f0b;font-size:11px;font-weight:600;padding:5px 12px;border-radius:7px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.edit-btn:hover{background:#f0d8a0}
.qty-input{width:80px;background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:7px;padding:5px 9px;font-size:13px;color:#2c2a24;font-family:'DM Mono',monospace;outline:none}
.qty-input:focus{border-color:#ba7517}
.save-inline{background:#ba7517;border:none;color:#fff;font-size:11px;font-weight:600;padding:5px 10px;border-radius:7px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;margin-left:4px}
.save-inline:hover{background:#9a6010}
.add-form{background:#fff;border:1.5px solid #e8dcc8;border-radius:14px;padding:24px;max-width:480px;box-shadow:0 2px 8px rgba(186,117,23,.05)}
.af-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
.af-field{display:flex;flex-direction:column;gap:6px}
.af-label{font-size:12px;font-weight:600;color:#6b6254;text-transform:uppercase;letter-spacing:.04em}
.af-input{background:#fdf8f0;border:1.5px solid #e8dcc8;border-radius:9px;padding:10px 12px;font-size:13px;color:#2c2a24;font-family:'Plus Jakarta Sans',sans-serif;outline:none;transition:all .2s}
.af-input:focus{border-color:#ba7517;background:#fff}
.af-input::placeholder{color:#c4b8a4}
.amber-btn{background:#ba7517;border:none;border-radius:10px;padding:10px 24px;font-size:13px;font-weight:600;color:#fff;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s;width:100%;margin-top:8px}
.amber-btn:hover{background:#9a6010}.amber-btn:disabled{opacity:.5;cursor:not-allowed}
.empty{padding:32px;text-align:center;color:#b8a98e;font-size:13px}
.del-btn{background:#fff;border:1.5px solid #f7c1c1;color:#a32d2d;font-size:11px;font-weight:600;padding:5px 10px;border-radius:7px;cursor:pointer;font-family:'Plus Jakarta Sans',sans-serif;transition:all .2s}
.del-btn:hover{background:#fcebeb}
.action-cell{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.toast{position:fixed;top:20px;right:20px;z-index:999;padding:11px 18px;border-radius:10px;font-size:13px;font-weight:600;border:1.5px solid;animation:toastIn .3s ease;box-shadow:0 4px 16px rgba(0,0,0,.1)}
.toast.ok{background:#eaf3de;border-color:#b8d98a;color:#3b6d11}
.toast.err{background:#fcebeb;border-color:#f7c1c1;color:#a32d2d}
@keyframes toastIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
`;
export default function InventoryDashboard({ user, onLogout }) {
  const [tab, setTab]       = useState('stock');
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState({});
  const [newItem, setNewItem] = useState({ item_name:'', quantity:'', unit:'', min_threshold:'' });
  const [adding, setAdding]   = useState(false);
  const [toast, setToast]     = useState(null);
  const showToast = (msg,type='ok') => { setToast({msg,type}); setTimeout(()=>setToast(null),2800); };

  useEffect(()=>{ fetchItems(); },[]);
  const fetchItems = async () => {
    setLoading(true);
    try { const res=await fetch(`${API}/inventory`); const data=await res.json(); setItems(data); }
    catch{ setItems([]); } finally{ setLoading(false); }
  };

  const updateQty = async (id, qty) => {
    try {
      const res=await fetch(`${API}/inventory/${id}`,{ method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({quantity:parseFloat(qty)}) });
      if(res.ok){ showToast('Quantity updated!'); setEditing(e=>({...e,[id]:undefined})); fetchItems(); }
      else showToast('Failed.','err');
    } catch{ showToast('Error.','err'); }
  };

  const addItem = async () => {
    if(!newItem.item_name||!newItem.quantity||!newItem.unit){ showToast('Fill all fields.','err'); return; }
    setAdding(true);
    try {
      const res=await fetch(`${API}/inventory`,{ method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...newItem, quantity:parseFloat(newItem.quantity), min_threshold:parseFloat(newItem.min_threshold||0)}) });
      if(res.ok){ showToast('Item added!'); setNewItem({item_name:'',quantity:'',unit:'',min_threshold:''}); fetchItems(); }
      else{ const d=await res.json(); showToast(d.detail||'Failed.','err'); }
    } catch{ showToast('Error.','err'); } finally{ setAdding(false); }
  };

  const deleteItem = async (id, name) => {
    if(!window.confirm(`Delete "${name}"?`)) return;
    try {
      const res=await fetch(`${API}/inventory/${id}`,{method:'DELETE'});
      if(res.ok){ showToast(`${name} deleted.`); fetchItems(); } else showToast('Failed.','err');
    } catch{ showToast('Error.','err'); }
  };

  const lowItems  = items.filter(i=>i.low_stock);
  const okItems   = items.filter(i=>!i.low_stock);
  const viewItems = tab==='stock'?items:lowItems;

  return (<><style>{CSS}</style>
    {toast&&<div className={`toast ${toast.type}`}>{toast.msg}</div>}
    <div className="inv">
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-icon">📦</div>
          <div><div className="nav-title">Smart Mess</div><div className="nav-role">Inventory Portal</div></div>
        </div>
        <div className="nav-right">
          <div className="nav-user">Hi, <span>{user.name}</span></div>
          <button className="nav-logout" onClick={onLogout}>Sign out</button>
        </div>
      </nav>
      <div className="body">
        <div className="page-title">Inventory Management</div>
        <div className="page-sub">Track stock levels and manage restock alerts</div>
        <div className="stats">
          <div className="stat"><div className="stat-val" style={{color:'#ba7517'}}>{items.length}</div><div className="stat-lbl">Total items</div></div>
          <div className="stat"><div className="stat-val" style={{color:'#3b6d11'}}>{okItems.length}</div><div className="stat-lbl">In stock</div></div>
          <div className="stat"><div className="stat-val" style={{color:'#a32d2d'}}>{lowItems.length}</div><div className="stat-lbl">Low stock</div></div>
        </div>
        {lowItems.length>0&&(
          <div className="alert-banner">
            <div className="alert-icon">⚠️</div>
            <div className="alert-text">{lowItems.length} item{lowItems.length>1?'s are':' is'} running low: {lowItems.map(i=>i.item_name).join(', ')}</div>
          </div>
        )}
        <div className="tabs">
          <button className={`tab ${tab==='stock'?'on':''}`}  onClick={()=>setTab('stock')}>📦 All Stock</button>
          <button className={`tab ${tab==='alerts'?'on':''}`} onClick={()=>setTab('alerts')}>⚠️ Low Stock {lowItems.length>0&&`(${lowItems.length})`}</button>
          <button className={`tab ${tab==='add'?'on':''}`}    onClick={()=>setTab('add')}>➕ Add Item</button>
        </div>

        {(tab==='stock'||tab==='alerts')&&(<>
          <div className="sec">{tab==='alerts'?`Low stock items (${lowItems.length})`:`All inventory (${items.length} items)`}</div>
          {loading?<div className="empty">Loading...</div>:viewItems.length===0?<div className="empty">{tab==='alerts'?'No low stock items! All good ✓':'No items found.'}</div>:(
            <div className="inv-table">
              <div className="inv-head"><span>Item</span><span>Quantity</span><span>Unit</span><span>Status</span><span>Actions</span></div>
              {viewItems.map(item=>(
                <div key={item.id} className={`inv-row ${item.low_stock?'low':''}`}>
                  <div className="inv-cell name">{item.item_name}</div>
                  <div className={`inv-cell qty ${item.low_stock?'low':'ok'}`}>
                    {editing[item.id]!==undefined?(
                      <span style={{display:'flex',alignItems:'center',gap:4}}>
                        <input className="qty-input" type="number" value={editing[item.id]} min="0" step="0.1"
                          onChange={e=>setEditing(ed=>({...ed,[item.id]:e.target.value}))}/>
                        <button className="save-inline" onClick={()=>updateQty(item.id,editing[item.id])}>✓</button>
                      </span>
                    ):item.quantity}
                  </div>
                  <div className="inv-cell">{item.unit}</div>
                  <div className="inv-cell">
                    {item.low_stock
                      ?<span className="low-badge">⚠ Low (min: {item.min_threshold}{item.unit})</span>
                      :<span className="ok-badge">✓ OK</span>
                    }
                  </div>
                  <div className="inv-cell action-cell">
                    {editing[item.id]===undefined
                      ?<button className="edit-btn" onClick={()=>setEditing(e=>({...e,[item.id]:item.quantity}))}>Edit Qty</button>
                      :<button className="del-btn" onClick={()=>setEditing(e=>({...e,[item.id]:undefined}))}>Cancel</button>
                    }
                    <button className="del-btn" onClick={()=>deleteItem(item.id,item.item_name)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>)}

        {tab==='add'&&(<>
          <div className="sec">Add new inventory item</div>
          <div className="add-form">
            <div className="af-grid">
              <div className="af-field" style={{gridColumn:'1/-1'}}>
                <label className="af-label">Item Name</label>
                <input className="af-input" placeholder="e.g. Basmati Rice" value={newItem.item_name} onChange={e=>setNewItem(f=>({...f,item_name:e.target.value}))}/>
              </div>
              <div className="af-field">
                <label className="af-label">Quantity</label>
                <input className="af-input" type="number" placeholder="0" min="0" step="0.1" value={newItem.quantity} onChange={e=>setNewItem(f=>({...f,quantity:e.target.value}))}/>
              </div>
              <div className="af-field">
                <label className="af-label">Unit</label>
                <input className="af-input" placeholder="kg / L / pcs" value={newItem.unit} onChange={e=>setNewItem(f=>({...f,unit:e.target.value}))}/>
              </div>
              <div className="af-field" style={{gridColumn:'1/-1'}}>
                <label className="af-label">Min. Threshold (low stock alert below this)</label>
                <input className="af-input" type="number" placeholder="0" min="0" step="0.1" value={newItem.min_threshold} onChange={e=>setNewItem(f=>({...f,min_threshold:e.target.value}))}/>
              </div>
            </div>
            <button className="amber-btn" onClick={addItem} disabled={adding}>{adding?'Adding...':'➕ Add Item'}</button>
          </div>
        </>)}
      </div>
    </div>
  </>);
}
