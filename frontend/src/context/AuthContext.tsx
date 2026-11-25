import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types/auth.types';
import { authService, LoginPayload, RegisterPayload, ProfileUpdatePayload } from '../services/auth.service';
import { getMemoryAccessToken, setMemoryAccessToken } from '../services/api.service';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<any>;
  logout: () => Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<User>;
  refreshSession: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Hydrate session on app mount via silent HttpOnly cookie refresh
  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      try {
        const response = await authService.refresh();
        if (isMounted) {
          setUser(response.user);
          setToken(response.access_token);
        }
      } catch (err) {
        // No active session cookie or expired
        if (isMounted) {
          setUser(null);
          setToken(null);
          setMemoryAccessToken(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    hydrateSession();

    // Listen for auth-expired broadcast from api interceptor
    const handleAuthExpired = () => {
      if (isMounted) {
        setUser(null);
        setToken(null);
        setMemoryAccessToken(null);
        setIsLoading(false);
      }
    };

    window.addEventListener('nutriscan:auth-expired', handleAuthExpired);

    return () => {
      isMounted = false;
      window.removeEventListener('nutriscan:auth-expired', handleAuthExpired);
    };
  }, []);

  const login = async (payload: LoginPayload): Promise<User> => {
    setIsLoading(true);
    try {
      const response = await authService.login(payload);
      setUser(response.user);
      setToken(response.access_token);
      return response.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      return await authService.register(payload);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setToken(null);
      setMemoryAccessToken(null);
    }
  };

  const updateProfile = async (payload: ProfileUpdatePayload): Promise<User> => {
    const updated = await authService.updateProfile(payload);
    setUser(updated);
    return updated;
  };

  const refreshSession = async () => {
    const response = await authService.refresh();
    setUser(response.user);
    setToken(response.access_token);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token: token || getMemoryAccessToken(),
        isAuthenticated,
        isAdmin,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        refreshSession,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
