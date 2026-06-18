
import React, { createContext, useState, useEffect } from 'react'; import axios from 'axios'; import toast from 'react-hot-toast';
export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) axios.get('http://localhost:5002/api/auth/profile', {headers:{Authorization:`Bearer ${token}`}})
      .then(res => setUser(res.data)).catch(() => localStorage.removeItem('token'));
  }, []);
  const login = async (email, password) => {
    try { const res = await axios.post('http://localhost:5002/api/auth/login', {email, password});
      localStorage.setItem('token', res.data.token); setUser(res.data.user); toast.success('Logged in!'); return true;
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); return false; }
  };
  const register = async (name, email, password) => {
    try { await axios.post('http://localhost:5002/api/auth/register', {name, email, password}); toast.success('Registered!'); return true; } 
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); return false; }
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); toast.success('Logged out'); };
  return <AuthContext.Provider value={{user, login, register, logout}}>{children}</AuthContext.Provider>;
};