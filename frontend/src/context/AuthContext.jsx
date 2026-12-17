import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('rentnest-token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => {
      localStorage.removeItem('rentnest-token');
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => setUser(null);
    window.addEventListener('rentnest:session-expired', handleSessionExpired);
    return () => window.removeEventListener('rentnest:session-expired', handleSessionExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('rentnest-token', data.token);
    setUser(data.user);
    return data.user;
  }, []);
  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details);
    localStorage.setItem('rentnest-token', data.token);
    setUser(data.user);
    return data.user;
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem('rentnest-token');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
