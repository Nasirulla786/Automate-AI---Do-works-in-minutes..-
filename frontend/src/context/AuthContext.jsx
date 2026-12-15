import { createContext, useContext, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import {
  getCurrentUser,
  loginWithFirebase,
  logoutFromApi,
} from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const signingIn = useRef(false);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (signingIn.current) return;

      if (!firebaseUser) {
        if (active) {
          setUser(null);
          setError("");
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError("");
      try {
        const currentUser = await getCurrentUser();
        if (active) setUser(currentUser);
      } catch (requestError) {
        if (active) {
          setUser(null);
          setError(requestError.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function login() {
    signingIn.current = true;
    setLoading(true);
    setError("");

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedInUser = await loginWithFirebase(credential.user);
      setUser(signedInUser);
      return signedInUser;
    } catch (loginError) {
      setError(loginError.message);
      throw loginError;
    } finally {
      signingIn.current = false;
      setLoading(false);
    }
  }

  async function logout() {
    setLoading(true);
    setError("");

    try {
      await logoutFromApi();
      await signOut(auth);
      setUser(null);
    } catch (logoutError) {
      setError(logoutError.message);
      throw logoutError;
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
