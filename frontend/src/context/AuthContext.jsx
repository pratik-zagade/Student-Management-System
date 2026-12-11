import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('sms_user');

if (!savedUser || savedUser === 'undefined' || savedUser === 'null') {
  localStorage.removeItem('sms_user');
  return null;
}

try {
  return JSON.parse(savedUser);
} catch (error) {
  console.error('Invalid saved user data:', error);
  localStorage.removeItem('sms_user');
  return null;
}
  });
  const [token, setToken] = useState(() => localStorage.getItem('sms_token') || null);
  const [loading, setLoading] = useState(true);

  // Institution & System Settings State
  const [settings, setSettings] = useState({
    institution_name: 'Sandip University Nashik',
    admin_name: 'Pratik Zagade'
  });

  // Fetch Public Settings on initial mount
  useEffect(() => {
    fetchPublicSettings();
  }, []);

  const fetchPublicSettings = async () => {
    try {
      const res = await api.get('/settings/public');
      if (res.data) {
        setSettings(res.data);
      }
    } catch (err) {
      console.error('Error loading public settings:', err);
    }
  };

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => {
          const fetchedUser = res.data.user;
          setUser(prev => ({ ...prev, ...fetchedUser }));
          localStorage.setItem('sms_user', JSON.stringify(fetchedUser));
        })
        .catch(err => {
          console.error('Session validation error:', err);
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: jwtToken, user: userData } = response.data;
    
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('sms_token', jwtToken);
    localStorage.setItem('sms_user', JSON.stringify(userData));
    fetchPublicSettings();
    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sms_token');
    localStorage.removeItem('sms_user');
  };

  const updateSystemSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    if (newSettings.admin_name && user && user.role === 'admin') {
      setUser(prev => {
        const updated = { ...prev, name: newSettings.admin_name };
        localStorage.setItem('sms_user', JSON.stringify(updated));
        return updated;
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, settings, login, logout, updateSystemSettings, fetchPublicSettings }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
