import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { OidcConfig } from "../components/ProviderLoginModal";
import { apiFetch } from "../lib/api";

export interface AuthInfo {
  authenticated: boolean;
  public_guest_mode_enabled?: boolean;
  display_name?: string;
  provider?: string;
  role?: string;
  avatar_url?: string;
  oidc?: OidcConfig;
}

interface AuthContextValue {
  auth: AuthInfo | null;
  loading: boolean;
  loginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  refreshAuth: () => Promise<AuthInfo | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const me = await apiFetch<AuthInfo>("/api/v1/auth/me");
      setAuth(me);
      setLoginModalOpen(!me.authenticated);
      return me;
    } catch {
      setAuth({ authenticated: false });
      setLoginModalOpen(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await apiFetch("/api/v1/auth/logout", { method: "POST" }).catch(() => undefined);
    await refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  return (
    <AuthContext.Provider value={{ auth, loading, loginModalOpen, setLoginModalOpen, refreshAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
