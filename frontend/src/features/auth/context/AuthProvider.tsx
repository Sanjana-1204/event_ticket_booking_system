import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { registerUnauthorizedHandler } from '../../../shared/services/apiClient';
import { authApi } from '../services/authApi';
import type { LoginPayload, RegisterPayload, User } from '../types/auth.types';
import { AuthContext, type AuthContextValue } from './authContext';

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Manages authenticated user state in memory without storing JWTs in browser storage.
 * Note: Session rehydration on page refresh and server-side cookie clearing on logout
 * require backend `/auth/me` and `/auth/logout` endpoints (not currently implemented).
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const response = await authApi.login(payload);
    setUser(response.user);
    return response.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<User> => {
    const response = await authApi.register(payload);
    setUser(response.user);
    return response.user;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
