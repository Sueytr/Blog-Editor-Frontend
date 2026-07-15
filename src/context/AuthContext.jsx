import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  // Logout handler (defined early so initAuth can use it)
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  // Validate session on load
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data);
        } catch (error) {
          console.error('Session validation failed, logging out:', error.message);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token, logout]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: userToken, ...userData } = response.data;

      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      addToast('Successfully logged in!', 'success');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      addToast(msg, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (username, email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { username, email, password });
      const { token: userToken, ...userData } = response.data;

      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      addToast('Registration successful! Welcome!', 'success');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed. Please check your details.';
      addToast(msg, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout with toast
  const logoutWithToast = useCallback(() => {
    logout();
    addToast('Logged out successfully.', 'info');
  }, [logout, addToast]);

  // Update profile handler (supports both JSON and file uploads)
  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(profileData).forEach((key) => {
        if (profileData[key] !== undefined && profileData[key] !== null) {
          formData.append(key, profileData[key]);
        }
      });

      const response = await api.put('/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const { token: newToken, ...updatedUser } = response.data;

      if (newToken) {
        localStorage.setItem('token', newToken);
        setToken(newToken);
      }
      setUser(updatedUser);
      addToast('Profile updated successfully!', 'success');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update profile.';
      addToast(msg, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout: logoutWithToast,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
