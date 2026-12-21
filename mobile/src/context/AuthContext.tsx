import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

interface User {
  id: string;
  email: string;
  roles: string[];
  profile?: { full_name?: string };
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem("recommerce_access_token")
      .then(async (token) => {
        if (!token) return;
        const { data } = await api.get("/users/me/");
        setUser(data.data);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = async (payload: { user: User; tokens: { access: string; refresh: string } }) => {
    await AsyncStorage.setItem("recommerce_access_token", payload.tokens.access);
    await AsyncStorage.setItem("recommerce_refresh_token", payload.tokens.refresh);
    setUser(payload.user);
  };

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login/", { email, password });
    await saveSession(data.data);
  };

  const register = async (full_name: string, email: string, password: string) => {
    const { data } = await api.post("/auth/register/", { full_name, email, password });
    await saveSession(data.data);
  };

  const logout = async () => {
    await AsyncStorage.removeItem("recommerce_access_token");
    await AsyncStorage.removeItem("recommerce_refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
