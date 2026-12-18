import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

// Helper to normalize role (e.g., "ROLE_ORGANIZER" -> "ORGANIZER")
const normalizeRole = (role) => {
  if (!role) return "";
  return String(role).replace(/^ROLE_/i, "").toUpperCase();
};

// Helper to decode role from JWT payload as a fallback
const getRoleFromToken = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return (
      payload.role ||
      payload.roles?.[0] ||
      payload.authorities?.[0]?.authority ||
      payload.authorities?.[0] ||
      ""
    );
  } catch {
    return "";
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    const parsed = savedUser ? JSON.parse(savedUser) : null;
    if (!parsed) return null;

    const savedToken = localStorage.getItem("token");
    const resolvedRole = normalizeRole(
      parsed.role || (savedToken ? getRoleFromToken(savedToken) : "")
    );

    return { ...parsed, role: resolvedRole };
  });

  // Login
  const login = async (email, password) => {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });

    const receivedToken = response.data.token || response.data.accessToken;

    if (!receivedToken) {
      throw new Error("JWT token was not found in login response.");
    }

    const rawRole =
      response.data.user?.role ||
      response.data.role ||
      getRoleFromToken(receivedToken);

    const loggedInUser = {
      ...(response.data.user || {}),
      name: response.data.user?.name || response.data.name,
      email: response.data.user?.email || response.data.email || email,
      role: normalizeRole(rawRole),
    };

    localStorage.setItem("token", receivedToken);
    localStorage.setItem("user", JSON.stringify(loggedInUser));

    setToken(receivedToken);
    setUser(loggedInUser);

    return response.data;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post("/api/auth/register", userData);
    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);