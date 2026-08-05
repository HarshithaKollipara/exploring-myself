import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  getIdToken,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const AuthContext = createContext(null);

/**
 * Token storage helpers.
 * Version 1 stores the Firebase ID token in localStorage.
 */
const TOKEN_KEY = "exploring_myself_token";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for Firebase auth state changes.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const token = await getIdToken(user, true);
          setStoredToken(token);
        } catch (error) {
          console.error("Failed to refresh token:", error);
        }
      } else {
        setCurrentUser(null);
        clearStoredToken();
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  /**
   * Sign in with a Google popup.
   * Stores the Firebase ID token locally for API requests.
   */
  const login = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const token = await getIdToken(result.user, true);
    setStoredToken(token);
    setCurrentUser(result.user);
    return result.user;
  };

  /**
   * Signs out the current user and clears the local token.
   */
  const logout = async () => {
    await signOut(auth);
    clearStoredToken();
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    loading,
    isAuthenticated: !!currentUser,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to consume the AuthContext easily.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

