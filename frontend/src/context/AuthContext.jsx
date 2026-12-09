import React, { createContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('tpk_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('tpk_admin');
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('tpk_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('tpk_token');
      if (savedToken) {
        try {
          const res = await api.getMe();
          setAdmin(res.admin);
          localStorage.setItem('tpk_admin', JSON.stringify(res.admin));
        } catch (err) {
          // If token is invalid or expired (401), clear session
          const msg = (err && err.message) || '';
          if (msg.includes('401') || msg.includes('token') || msg.includes('Unauthorized')) {
            logout();
          }
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (username, password) => {
    const res = await api.login(username, password);
    setToken(res.token);
    setAdmin(res.admin);
    localStorage.setItem('tpk_token', res.token);
    localStorage.setItem('tpk_admin', JSON.stringify(res.admin));
    return res;
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem('tpk_token');
    localStorage.removeItem('tpk_admin');
  };

  return (
    <AuthContext.Provider value={{ admin, token, isAuthenticated: !!token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
