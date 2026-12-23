import React, { createContext, useContext, useState, useCallback } from "react";
import { loginUser, registerUser } from "../api/propertyApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("propertyhub_user");
    return stored ? JSON.parse(stored) : null;
  });

  const persistSession = (authResponse) => {
    const { token, userId, name, email, role } = authResponse;
    const sessionUser = { userId, name, email, role };
    localStorage.setItem("propertyhub_token", token);
    localStorage.setItem("propertyhub_user", JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  };

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    return persistSession(res.data);
  }, []);

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    return persistSession(res.data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("propertyhub_token");
    localStorage.removeItem("propertyhub_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
