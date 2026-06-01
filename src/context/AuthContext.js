import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, usersAPI } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const s = localStorage.getItem('hb_user');
        if (s) {
          const cached = JSON.parse(s);
          setUser(cached);
          // Re-fetch fresh user data from server to fix any cached corruption
          try {
            const r = await usersAPI.getById(cached.id);
            if (r.data) {
              setUser(r.data);
              localStorage.setItem('hb_user', JSON.stringify(r.data));
            }
          } catch(e) { /* keep cached if server unreachable */ }
        }
      } catch(e) {}
      setLoading(false);
    };
    init();
  }, []);

  const login = async (email, password) => {
    const u = await authAPI.login(email, password);
    setUser(u); localStorage.setItem('hb_user', JSON.stringify(u)); return u;
  };
  const register = async (data) => {
    const u = await authAPI.register(data);
    setUser(u); localStorage.setItem('hb_user', JSON.stringify(u)); return u;
  };
  const logout = () => { setUser(null); localStorage.removeItem('hb_user'); };
  const updateUser = (u) => { setUser(u); localStorage.setItem('hb_user', JSON.stringify(u)); };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
