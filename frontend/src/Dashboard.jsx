import StudentDashboard   from './StudentDashboard';
import ManagerDashboard   from './ManagerDashboard';
import InventoryDashboard from './InventoryDashboard';
import AdminDashboard     from './AdminDashboard';

export default function Dashboard({ user, onLogout }) {
  if (user.role === 'student')   return <StudentDashboard   user={user} onLogout={onLogout} />;
  if (user.role === 'manager')   return <ManagerDashboard   user={user} onLogout={onLogout} />;
  if (user.role === 'inventory') return <InventoryDashboard user={user} onLogout={onLogout} />;
  if (user.role === 'admin')     return <AdminDashboard     user={user} onLogout={onLogout} />;
  return <div style={{padding:40,fontFamily:'sans-serif',color:'#a32d2d'}}>Unknown role: {user.role}</div>;
}
