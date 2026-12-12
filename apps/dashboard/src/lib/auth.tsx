"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "./api";

type Status = "checking" | "signed-in" | "signed-out";

interface AuthValue {
  user: client.AdminUser | null;
  status: Status;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<client.AdminUser | null>(null);
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    client.setSessionLostHandler(() => {
      setUser(null);
      setStatus("signed-out");
    });
    // Restore the session from the refresh cookie on first load.
    client.refreshSession().then((s) => {
      setUser(s?.user ?? null);
      setStatus(s ? "signed-in" : "signed-out");
    });
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await client.login(email, password);
    setUser(u);
    setStatus("signed-in");
  }, []);

  const signOut = useCallback(async () => {
    await client.logout();
    setUser(null);
    setStatus("signed-out");
    router.replace("/login");
  }, [router]);

  const value = useMemo(() => ({ user, status, signIn, signOut }), [user, status, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
