
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthSession, User } from "@/types";
import { showInfo } from "@/lib/alerts";
import { setNotificationHistoryUser } from "@/lib/notificationHistory";
import { authService } from "@/services/auth/authService";
import { chatHistory } from "@/services/chat/chatHistory";
import { AUTH_MOCK } from "@/config/api";

const STORAGE_KEY = "aula-auth-session";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (session: AuthSession) => void;
  /** Vuelve a pedir el perfil (p. ej. `hasPremiumAccess` después de donar) */
  refreshUser: () => Promise<User | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(): AuthSession | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return authService.isUsableSession(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setSession = useCallback((s: AuthSession) => {
    setNotificationHistoryUser(s.user.id);
    setSessionState(s);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const current = readSession();
    if (AUTH_MOCK || !current) return current?.user ?? null;

    const user = await authService.getProfile(current.token);
    // Mientras respondía el servidor pudo cerrarse o cambiar la sesión
    if (readSession()?.token !== current.token) return null;
    if (JSON.stringify(user) !== JSON.stringify(current.user)) {
      setSession({ token: current.token, user });
    }
    return user;
  }, [setSession]);

  // Restaurar sesión persistida y actualizar el perfil guardado
  useEffect(() => {
    void Promise.resolve().then(() => {
      const stored = readSession();
      setNotificationHistoryUser(stored?.user.id ?? null);
      if (stored) setSessionState(stored);
      else localStorage.removeItem(STORAGE_KEY);
      setIsLoading(false);
      // Si falla se sigue con los datos guardados
      if (stored) refreshUser().catch(() => {});
    });
  }, [refreshUser]);

  const logout = useCallback(() => {
    void authService.logout(session?.token);
    setSessionState(null);
    localStorage.removeItem(STORAGE_KEY);
    chatHistory.clear();
    void showInfo("Cerraste sesión correctamente.");
    setNotificationHistoryUser(null);
    router.replace("/login");
  }, [session, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: !!session,
      isLoading,
      setSession,
      refreshUser,
      logout,
    }),
    [session, isLoading, setSession, refreshUser, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return ctx;
}
