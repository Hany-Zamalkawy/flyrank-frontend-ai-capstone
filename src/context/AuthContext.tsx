"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getStoredUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/authService";
import type { User } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  login: (email: string, password: string) => User;
  register: (email: string, password: string, name?: string) => User;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    setUser(getStoredUser());
    setAuthLoading(false);
  }, []);

  const login = useCallback((email: string, password: string): User => {
    const loggedIn = loginUser(email, password);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = useCallback(
    (email: string, password: string, name?: string): User => {
      const created = registerUser(email, password, name);
      setUser(created);
      return created;
    },
    []
  );

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, authLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return context;
}
