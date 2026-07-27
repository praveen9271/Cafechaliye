/* eslint-disable react-refresh/only-export-components */ import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api.js";

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("cafe-chaliye-user")) || null;
  } catch {
    localStorage.removeItem("cafe-chaliye-user");
    return null;
  }
};

const authError = (error, fallback) => {
  if (error.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
  if (!error.response) return "Cannot connect to the cafe server. Check your connection and try again.";
  return error.response?.data?.message || fallback;
};

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState(() =>
    localStorage.getItem("cafe-chaliye-token"),
  );
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("cafe-chaliye-token", token);
    } else {
      localStorage.removeItem("cafe-chaliye-token");
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("cafe-chaliye-user", JSON.stringify(user));
    } else {
      localStorage.removeItem("cafe-chaliye-user");
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await API.post("/auth/login", { email, password });
      setToken(response.data.token);
      setUser(response.data.user);
      navigate(response.data.user?.role === "admin" ? "/dashboard" : "/");
    } catch (error) {
      throw authError(error, "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const register = async ({ name, email, password }) => {
    setLoading(true);
    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
      });
      setToken(response.data.token);
      setUser(response.data.user);
      navigate("/");
    } catch (error) {
      throw authError(error, "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    navigate("/");
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);