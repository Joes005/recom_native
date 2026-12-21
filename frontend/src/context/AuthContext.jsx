import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem("recommerce_access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const me = await authService.getMe();
      setUser(me);
    } catch {
      localStorage.removeItem("recommerce_access_token");
      localStorage.removeItem("recommerce_refresh_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const setSession = (authData) => {
    localStorage.setItem("recommerce_access_token", authData.tokens.access);
    localStorage.setItem("recommerce_refresh_token", authData.tokens.refresh);
    setUser(authData.user);
  };

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    setSession(data);
    return data.user;
  };

  const logout = async () => {
    const refresh = localStorage.getItem("recommerce_refresh_token");
    try {
      if (refresh) await authService.logout(refresh);
    } catch {
      // Clear local session regardless
    } finally {
      localStorage.removeItem("recommerce_access_token");
      localStorage.removeItem("recommerce_refresh_token");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
