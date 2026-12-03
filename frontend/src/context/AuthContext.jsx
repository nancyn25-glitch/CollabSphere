
import { createContext, useContext, useEffect, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    authService
      .getCurrentUser()
      .then((data) => {
        setUser(data.user || data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);

    if (!data.token) {
      throw new Error("Login response did not contain an authentication token.");
    }

    localStorage.setItem("token", data.token);
    setUser(data.user || null);

    if (!data.user) {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser.user || currentUser);
    }

    return data;
  };

  const register = async (userData) => {
    await authService.register(userData);

    // Log in after successful registration.
    return login({
      email: userData.email,
      password: userData.password,
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
