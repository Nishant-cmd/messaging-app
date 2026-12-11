import { useState, useEffect, useCallback } from "react";
import { authService } from "../api/authService";
import { userService } from "../api/userService";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const updateUser = useCallback((userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  // Restore session from localStorage and refresh profile from backend
  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      if (!token) {
        if (active) setLoading(false);
        return;
      }

      if (storedUser) {
        try {
          if (active) setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error("Failed to parse stored user", err);
        }
      }

      try {
        const res = await userService.getMe();
        if (active && res.data?.user) {
          updateUser(res.data.user);
        }
      } catch (err) {
        if (err.response?.status === 401 && active) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initAuth();

    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [logout, updateUser]);

  const login = async (username, password) => {
    const res = await authService.login({ username, password });
    const { token, user: userData } = res.data;
    localStorage.setItem("token", token);
    updateUser(userData);
    return userData;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    return res.data;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: Boolean(user && localStorage.getItem("token")),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
