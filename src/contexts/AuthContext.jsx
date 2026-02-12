import { createContext, useContext, useState, useEffect } from 'react';
import api from '../config/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const USER_STORAGE_KEY = 'merchant_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('merchant_token');
    if (token) {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {
          localStorage.removeItem(USER_STORAGE_KEY);
        }
      }
      // Optionally refresh user from profile
      api.get('/api/v1/merchant/profile').then((res) => {
        const p = res.data;
        const u = {
          id: p.id,
          name: p.displayName || p.username,
          username: p.username,
          merchantId: p.merchantId,
          displayName: p.displayName,
          apiKey: p.apiKey
        };
        setUser(u);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
      }).catch(() => {});
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post('/api/v1/login', {
        username,
        password
      });

      const data = response.data;
      if (data && data.token) {
        localStorage.setItem('merchant_token', data.token);
        const userObject = {
          id: data.merchantId,
          name: data.displayName || data.username,
          username: data.username,
          merchantId: data.merchantId,
          displayName: data.displayName,
          apiKey: data.apiKey
        };
        setUser(userObject);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userObject));
        return { success: true };
      }
      return { success: false, error: 'Invalid response from server' };
    } catch (error) {
      if (error.response?.data?.error) {
        return { success: false, error: error.response.data.error };
      }
      if (error.response?.status === 401) {
        return { success: false, error: 'Invalid credentials' };
      }
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('merchant_token');
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, api }}>
      {children}
    </AuthContext.Provider>
  );
};
