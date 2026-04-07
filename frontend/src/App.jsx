import { useState } from 'react';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const handleLogout = () => { setUser(null); setPage('login'); };
  if (user) return <Dashboard user={user} onLogout={handleLogout} />;
  return page === 'login'
    ? <Login setUser={setUser} onGoRegister={() => setPage('register')} />
    : <Register onGoLogin={() => setPage('login')} />;
}
