// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

let isRegistering = false;

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(true);

  const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
  });

  const syncUserWithBackend = async (
    firebaseUser,
    fullName = "",
    extraData = {},
  ) => {
    try {
      const token = await firebaseUser.getIdToken();

      const payload = {
        email: firebaseUser.email,
        full_name: fullName || firebaseUser.displayName || "User",
        ...extraData,
      };

      const response = await api.post("/auth/sync-user", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUserRole(response.data.role);
      setIsActive(response.data.is_active);

      return response.data;
    } catch (error) {
      console.error("Backend sync failed:", error);
      throw error;
    }
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email, password, fullName, extraData = {}) => {
    isRegistering = true; // LOCK THE LISTENER
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await syncUserWithBackend(userCredential.user, fullName, extraData);

      setCurrentUser(userCredential.user);
      return userCredential;
    } finally {
      isRegistering = false;
    }
  };

  const logout = () => {
    setUserRole(null);
    setIsActive(false);
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (isRegistering) return;

      if (user) {
        setLoading(true);
        try {
          await syncUserWithBackend(user);
          setCurrentUser(user);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
        setIsActive(false);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    isActive,
    login,
    register,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
