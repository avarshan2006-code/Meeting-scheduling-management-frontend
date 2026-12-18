
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Login
  const login = async (email, password) => {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });

    const receivedToken =
      response.data.token || response.data.accessToken;

    if (!receivedToken) {
      throw new Error("JWT token was not found in login response.");
    }

    const loggedInUser = {
  ...(response.data.user || {}),
  name: response.data.user?.name || response.data.name,
  email: response.data.user?.email || response.data.email || email,
  role: response.data.user?.role || response.data.role,
};

    localStorage.setItem("token", receivedToken);
    localStorage.setItem("user", JSON.stringify(loggedInUser));

    setToken(receivedToken);
    setUser(loggedInUser);

    return response.data;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post(
      "/api/auth/register",
      userData
    );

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
