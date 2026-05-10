import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  addDoc,
  collection,
} from "firebase/firestore";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { db } from "../firebase";

type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  currentCnic: string | null;
  login: (cnic: string, password: string) => Promise<boolean>;
  register: (cnic: string, password: string) => Promise<boolean>;
  guestLogin: () => Promise<void>;
  logout: () => Promise<void>;
};

const SESSION_KEY = "auth_session_v1";
const LOCAL_USERS_KEY = "local_users_v1";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeCnic(value: string): string {
  return value.replace(/\D/g, "").slice(0, 13);
}

async function getLocalUsers(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === "object") return parsed;
    return {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCnic, setCurrentCnic] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (!mounted) return;
        if (raw) {
          const session = JSON.parse(raw) as { cnic: string } | null;
          if (session?.cnic) {
            setCurrentCnic(session.cnic);
            setIsAuthenticated(true);
          }
        }
      } catch {
        // ignore invalid persisted session
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (cnic: string, password: string) => {
    const cleanCnic = normalizeCnic(cnic);
    const cleanPassword = password.trim();
    if (cleanCnic.length !== 13 || !cleanPassword) return false;
    let remoteLoginOk = false;

    try {
      const userRef = doc(db, "user_accounts", cleanCnic);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await addDoc(collection(db, "login_events"), {
          cnic: cleanCnic,
          event: "login_failed_user_not_found",
          createdAt: serverTimestamp(),
          source: "mobile_app",
        });
      } else {
        const data = userSnap.data() as { password?: string };
        if (data.password !== cleanPassword) {
          await addDoc(collection(db, "login_events"), {
            cnic: cleanCnic,
            event: "login_failed_wrong_password",
            createdAt: serverTimestamp(),
            source: "mobile_app",
          });
        } else {
          await updateDoc(userRef, {
            lastLoginAt: serverTimestamp(),
          });

          await addDoc(collection(db, "login_events"), {
            cnic: cleanCnic,
            event: "login_success",
            createdAt: serverTimestamp(),
            source: "mobile_app",
          });
          remoteLoginOk = true;
        }
      }
    } catch (e) {
      console.warn("[auth] login firestore failed, trying local:", e);
    }

    if (!remoteLoginOk) {
      const localUsers = await getLocalUsers();
      if (localUsers[cleanCnic] !== cleanPassword) return false;
    }

    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ cnic: cleanCnic }));
    setCurrentCnic(cleanCnic);
    setIsAuthenticated(true);
    return true;
  };

  const register = async (cnic: string, password: string) => {
    const cleanCnic = normalizeCnic(cnic);
    const cleanPassword = password.trim();
    if (cleanCnic.length !== 13 || !cleanPassword) return false;

    let remoteRegistered = false;
    try {
      const userRef = doc(db, "user_accounts", cleanCnic);
      const exists = await getDoc(userRef);
      if (exists.exists()) return false;

      await setDoc(userRef, {
        cnic: cleanCnic,
        password: cleanPassword,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        source: "mobile_app",
      });
      remoteRegistered = true;
    } catch (e) {
      console.warn("[auth] register firestore failed, trying local:", e);
    }

    const localUsers = await getLocalUsers();
    if (localUsers[cleanCnic]) return false;
    localUsers[cleanCnic] = cleanPassword;
    await AsyncStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));

    if (remoteRegistered) {
      try {
        await addDoc(collection(db, "login_events"), {
          cnic: cleanCnic,
          event: "register_success",
          createdAt: serverTimestamp(),
          source: "mobile_app",
        });
      } catch (e) {
        console.warn("[auth] register event save failed:", e);
      }
    }

    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ cnic: cleanCnic }));
    setCurrentCnic(cleanCnic);
    setIsAuthenticated(true);
    return true;
  };

  const guestLogin = async () => {
    try {
      await addDoc(collection(db, "login_events"), {
        cnic: "guest",
        event: "guest_login",
        createdAt: serverTimestamp(),
        source: "mobile_app",
      });
    } catch (e) {
      console.warn("[auth] guest log save failed:", e);
    }
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ cnic: "guest" }));
    setCurrentCnic("guest");
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setCurrentCnic(null);
    setIsAuthenticated(false);
  };

  const value = useMemo(
    () => ({
      isAuthenticated,
      isLoading,
      currentCnic,
      login,
      register,
      guestLogin,
      logout,
    }),
    [isAuthenticated, isLoading, currentCnic]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
