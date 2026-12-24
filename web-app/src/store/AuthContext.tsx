import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { AuthUser, LoginResponse, UserRole } from '../types/api';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginSuccess: (response: LoginResponse, role: UserRole) => void;
  logout: () => void;
}

const STORAGE_KEY = 'assetlab_auth_user';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const loginSuccess = useCallback((response: LoginResponse, role: UserRole) => {
    const authUser: AuthUser = {
      userId: response.user_id ?? 0,
      email: response.email ?? '',
      fullName: response.full_name || response.email || (role === 'admin' ? 'Administrator' : 'User'),
      age: response.age ?? null,
      isAdmin: role === 'admin' || Boolean(response.is_admin),
      role,
    };
    setUser(authUser);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        loginSuccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
