import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { connectSocket } from '../socket';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [refreshKey, setRefreshKey] = useState(0); // bumps on every live notification so pages can reload

  useEffect(() => {
    if (!token) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => logout());
    const socket = connectSocket(token);
    socket.on('notification', (n) => {
      toast(n.message, { icon: n.kind === 'match' ? '🔎' : '🔔', duration: 6000 });
      setRefreshKey((k) => k + 1);
    });
    return () => socket.disconnect();
    // eslint-disable-next-line
  }, [token]);

  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setToken(token);
    setUser(user);
  };
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, token, login, logout, refreshKey }}>{children}</AuthContext.Provider>;
}
